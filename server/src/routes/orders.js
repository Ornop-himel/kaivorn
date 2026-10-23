import { Router } from "express";
import { db } from "../db/index.js";
import { requireAuth, requireAdmin } from "../middleware/auth.js";
import { TRACKING_STEPS, stepIndexForStatus } from "../utils/tracking.js";
import { validateCouponForSubtotal } from "./coupons.js";

export const ordersRouter = Router();

const VALID_PAYMENT_METHODS = ["Card", "PayPal", "Apple Pay", "Cash on Delivery"];
const REFERRAL_BONUS_POINTS = Number(process.env.REFERRAL_BONUS_POINTS) || 50; // each, on the referred user's first delivered order
const CANCELLABLE_STATUSES = ["Processing", "Packed"]; // customers can self-cancel only before it ships
const LOYALTY_EARN_RATE = 0.05; // 5% of subtotal (in base currency units) is earned back as points

function genOrderId() {
  const n = Math.floor(10000 + Math.random() * 90000);
  return `KV-${n}`;
}

function serializeOrder(row, items, events) {
  return {
    id: row.id,
    status: row.status,
    subtotal: row.subtotal,
    shippingFee: row.shipping_fee,
    total: row.total,
    paymentMethod: row.payment_method,
    pointsEarned: row.points_earned,
    pointsRedeemed: row.points_redeemed,
    couponCode: row.coupon_code,
    couponDiscount: row.coupon_discount ?? 0,
    canCancel: CANCELLABLE_STATUSES.includes(row.status),
    customerName: row.customer_name,
    customerEmail: row.customer_email,
    customerPhone: row.customer_phone,
    shippingAddress: row.shipping_address,
    destination: row.destination_city,
    destinationCountry: row.destination_country,
    courier: row.courier,
    courierPhone: row.courier_phone,
    currentLocation: row.current_location,
    eta: row.eta,
    placedAt: row.placed_at,
    updatedAt: row.updated_at,
    items: items.map((i) => ({
      productId: i.product_id,
      name: i.name,
      variant: i.variant,
      qty: i.qty,
      price: i.price,
      image: i.image,
    })),
    steps: events.map((e) => ({
      label: e.label,
      description: e.description,
      timestamp: e.timestamp,
      done: !!e.done,
      current: !!e.is_current,
    })),
  };
}

function getOrderBundle(orderId) {
  const order = db.prepare("SELECT * FROM orders WHERE id = ?").get(orderId);
  if (!order) return null;
  const items = db.prepare("SELECT * FROM order_items WHERE order_id = ?").all(orderId);
  const events = db
    .prepare("SELECT * FROM order_tracking_events WHERE order_id = ? ORDER BY step_order ASC")
    .all(orderId);
  return { order, items, events };
}


// Undoes everything an order did: points redeemed/earned, stock held, and the coupon redemption.
function reverseOrderEffects(order) {
  if (order.user_id) {
    const user = db.prepare("SELECT * FROM users WHERE id = ?").get(order.user_id);
    if (user) {
      const restored = user.loyalty_points + order.points_redeemed - order.points_earned;
      db.prepare("UPDATE users SET loyalty_points = ? WHERE id = ?").run(Math.max(0, restored), user.id);
    }
  }
  const items = db.prepare("SELECT product_id, qty FROM order_items WHERE order_id = ?").all(order.id);
  const restoreStock = db.prepare("UPDATE products SET stock_count = stock_count + ?, in_stock = 1 WHERE id = ?");
  for (const item of items) {
    if (item.product_id) restoreStock.run(item.qty, item.product_id);
  }
  if (order.coupon_code) {
    db.prepare("UPDATE coupons SET used_count = MAX(0, used_count - 1) WHERE code = ?").run(order.coupon_code);
  }
}

// When a referred customer's FIRST order is delivered, both sides get bonus points (once only).
function maybeAwardReferralBonus(order) {
  if (!order.user_id) return;
  const ref = db.prepare("SELECT * FROM referrals WHERE referred_id = ? AND bonus_awarded = 0").get(order.user_id);
  if (!ref) return;
  const earlier = db.prepare("SELECT 1 FROM orders WHERE user_id = ? AND status = 'Delivered' AND id != ?").get(order.user_id, order.id);
  if (earlier) return;
  const bump = db.prepare("UPDATE users SET loyalty_points = loyalty_points + ? WHERE id = ?");
  bump.run(REFERRAL_BONUS_POINTS, ref.referrer_id);
  bump.run(REFERRAL_BONUS_POINTS, ref.referred_id);
  db.prepare("UPDATE referrals SET bonus_awarded = 1 WHERE id = ?").run(ref.id);
}

// POST /api/orders — create an order (from checkout). Works for logged-in users or guests.
ordersRouter.post("/", (req, res) => {
  const b = req.body || {};
  const {
    items,
    customerName,
    customerEmail,
    customerPhone,
    shippingAddress,
    destination,
    destinationCountry,
    paymentMethod,
    redeemPoints,
    couponCode,
  } = b;

  // Identity comes from the verified JWT, never from the request body (prevents ordering as,
  // or redeeming points of, another customer). Guests (no token) have userId = null.
  const userId = req.user?.id ?? null;

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: "Order must include at least one item." });
  }
  if (!customerName || !customerEmail || !shippingAddress) {
    return res.status(400).json({ error: "customerName, customerEmail and shippingAddress are required." });
  }
  const method = VALID_PAYMENT_METHODS.includes(paymentMethod) ? paymentMethod : "Card";

  // Build trusted line items: price/name/image come from the database, never from the client,
  // and quantities must be whole numbers 1-99 (blocks $0 orders and negative-quantity tricks).
  const lines = [];
  const wanted = new Map();
  for (const i of items) {
    const qty = Number(i?.qty ?? 1);
    if (!i?.productId || !Number.isInteger(qty) || qty < 1 || qty > 99) {
      return res.status(400).json({ error: "Each item needs a valid productId and a quantity from 1 to 99." });
    }
    const product = db.prepare("SELECT * FROM products WHERE id = ?").get(String(i.productId));
    if (!product) return res.status(400).json({ error: `Product ${i.productId} no longer exists.` });
    wanted.set(product.id, (wanted.get(product.id) || 0) + qty);
    const image = (() => { try { return JSON.parse(product.images || "[]")[0] ?? null; } catch { return null; } })();
    lines.push({
      productId: product.id,
      name: product.name,
      variant: i.variant ? String(i.variant).slice(0, 80) : null,
      qty,
      price: product.price,
      image,
    });
  }

  // Verify stock for the combined quantity per product BEFORE creating anything.
  for (const [productId, requestedQty] of wanted) {
    const product = db.prepare("SELECT id, name, stock_count, in_stock FROM products WHERE id = ?").get(productId);
    if (!product.in_stock || product.stock_count < requestedQty) {
      return res.status(409).json({
        error: product.stock_count === 0
          ? `"${product.name}" is out of stock.`
          : `Only ${product.stock_count} of "${product.name}" left in stock (you requested ${requestedQty}).`,
      });
    }
  }

  const subtotal = lines.reduce((sum, i) => sum + i.price * i.qty, 0);
  const ALLOWED_SHIPPING_FEES = [0, 25, 45]; // standard / express / overnight
  const shippingFee = ALLOWED_SHIPPING_FEES.includes(Number(b.shippingFee)) ? Number(b.shippingFee) : (subtotal > 300 ? 0 : 15);

  // Promo code — validated server-side against the real subtotal (never trust a client discount).
  let coupon = null;
  let couponDiscount = 0;
  if (couponCode && String(couponCode).trim()) {
    const r = validateCouponForSubtotal(couponCode, subtotal);
    if (r.error) return res.status(400).json({ error: r.error });
    coupon = r.coupon;
    couponDiscount = r.discount;
  }
  const subtotalAfterCoupon = subtotal - couponDiscount;

  // Loyalty points redemption — 1 point = 1 base-currency unit off, capped by the user's
  // balance and by the subtotal itself (can't take an order below its shipping fee).
  let pointsToRedeem = 0;
  let user = null;
  if (userId) {
    user = db.prepare("SELECT * FROM users WHERE id = ?").get(userId);
  }
  if (user && redeemPoints) {
    const requested = Math.max(0, Math.floor(Number(redeemPoints) || 0));
    pointsToRedeem = Math.min(requested, user.loyalty_points, Math.floor(subtotalAfterCoupon));
  }

  const total = Math.max(0, subtotalAfterCoupon - pointsToRedeem) + shippingFee;
  const pointsEarned = Math.floor(subtotalAfterCoupon * LOYALTY_EARN_RATE);

  let orderId = genOrderId();
  while (db.prepare("SELECT id FROM orders WHERE id = ?").get(orderId)) {
    orderId = genOrderId();
  }

  const etaDate = new Date();
  etaDate.setDate(etaDate.getDate() + (method === "Cash on Delivery" ? 5 : 4));
  const eta = etaDate.toISOString().slice(0, 10);

  const tx = db.transaction(() => {
    db.prepare(`
      INSERT INTO orders (id, user_id, status, subtotal, shipping_fee, total, payment_method, points_earned, points_redeemed, coupon_code, coupon_discount, customer_name, customer_email, customer_phone, shipping_address, destination_city, destination_country, current_location, eta)
      VALUES (?, ?, 'Processing', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'KAIVORN Warehouse, Dhaka', ?)
    `).run(
      orderId, userId ?? null, subtotal, shippingFee, total, method, pointsEarned, pointsToRedeem,
      coupon ? coupon.code : null, couponDiscount,
      customerName, customerEmail, customerPhone ?? null, shippingAddress, destination ?? null,
      destinationCountry ?? "Bangladesh", eta
    );

    const insertItem = db.prepare(`
      INSERT INTO order_items (order_id, product_id, name, variant, qty, price, image) VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    const decrementStock = db.prepare(`
      UPDATE products SET stock_count = stock_count - ?, in_stock = CASE WHEN stock_count - ? <= 0 THEN 0 ELSE in_stock END
      WHERE id = ?
    `);
    for (const i of lines) {
      insertItem.run(orderId, i.productId, i.name, i.variant, i.qty, i.price, i.image);
      decrementStock.run(i.qty, i.qty, i.productId);
    }

    const insertEvent = db.prepare(`
      INSERT INTO order_tracking_events (order_id, step_order, label, description, done, is_current, timestamp) VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    TRACKING_STEPS.forEach((step, idx) => {
      const done = idx === 0 ? 1 : 0;
      const current = idx === 0 ? 1 : 0;
      const timestamp = idx === 0 ? new Date().toISOString() : null;
      insertEvent.run(orderId, idx, step.label, step.description, done, current, timestamp);
    });

    if (coupon) {
      // Conditional increment closes the race where two checkouts use the last remaining redemption.
      const upd = db.prepare("UPDATE coupons SET used_count = used_count + 1 WHERE code = ? AND (max_uses IS NULL OR used_count < max_uses)").run(coupon.code);
      if (!upd.changes) throw Object.assign(new Error("This promo code has reached its usage limit."), { status: 400 });
    }

    // Update the customer's points balance: subtract what they redeemed, add what they earned.
    if (user) {
      const newBalance = user.loyalty_points - pointsToRedeem + pointsEarned;
      db.prepare("UPDATE users SET loyalty_points = ? WHERE id = ?").run(newBalance, user.id);
    }
  });
  try {
    tx();
  } catch (e) {
    if (e.status) return res.status(e.status).json({ error: e.message });
    throw e;
  }

  const bundle = getOrderBundle(orderId);
  res.status(201).json({
    order: serializeOrder(bundle.order, bundle.items, bundle.events),
    loyaltyPointsBalance: user ? user.loyalty_points - pointsToRedeem + pointsEarned : undefined,
  });
});

// GET /api/orders — logged-in user's own orders, or all orders if admin (?all=true)
ordersRouter.get("/", requireAuth, (req, res) => {
  let rows;
  if (req.user.role === "admin" && req.query.all === "true") {
    rows = db.prepare("SELECT * FROM orders ORDER BY placed_at DESC").all();
  } else {
    rows = db.prepare("SELECT * FROM orders WHERE user_id = ? ORDER BY placed_at DESC").all(req.user.id);
  }
  const result = rows.map((order) => {
    const items = db.prepare("SELECT * FROM order_items WHERE order_id = ?").all(order.id);
    const events = db.prepare("SELECT * FROM order_tracking_events WHERE order_id = ? ORDER BY step_order ASC").all(order.id);
    return serializeOrder(order, items, events);
  });
  res.json({ orders: result });
});

// GET /api/orders/track/:id — public lookup, no auth required (like a real courier tracking page).
// Order IDs are short, so this returns tracking info ONLY: no name, email, phone or street address.
ordersRouter.get("/track/:id", (req, res) => {
  const bundle = getOrderBundle(req.params.id.toUpperCase());
  if (!bundle) return res.status(404).json({ error: "No order found with this ID." });
  const o = serializeOrder(bundle.order, bundle.items, bundle.events);
  res.json({
    order: {
      ...o,
      customerName: undefined,
      customerEmail: undefined,
      customerPhone: undefined,
      shippingAddress: undefined,
      courierPhone: undefined,
      items: o.items.map(({ name, variant, qty, image, productId }) => ({ name, variant, qty, image, productId, price: undefined })),
    },
  });
});

// GET /api/orders/:id — full detail, owner or admin only
ordersRouter.get("/:id", requireAuth, (req, res) => {
  const bundle = getOrderBundle(req.params.id.toUpperCase());
  if (!bundle) return res.status(404).json({ error: "Order not found." });
  if (req.user.role !== "admin" && bundle.order.user_id !== req.user.id) {
    return res.status(403).json({ error: "You do not have access to this order." });
  }
  res.json({ order: serializeOrder(bundle.order, bundle.items, bundle.events) });
});


// PUT /api/orders/:id/cancel — customer self-service cancel (owner or admin), only before shipping
ordersRouter.put("/:id/cancel", requireAuth, (req, res) => {
  const order = db.prepare("SELECT * FROM orders WHERE id = ?").get(req.params.id.toUpperCase());
  if (!order) return res.status(404).json({ error: "Order not found." });
  if (req.user.role !== "admin" && order.user_id !== req.user.id) {
    return res.status(403).json({ error: "You do not have access to this order." });
  }
  if (!CANCELLABLE_STATUSES.includes(order.status)) {
    return res.status(409).json({
      error: order.status === "Cancelled" ? "This order is already cancelled." : `This order is already ${order.status} and can no longer be cancelled.`,
    });
  }
  db.transaction(() => {
    db.prepare("UPDATE orders SET status = 'Cancelled', updated_at = datetime('now') WHERE id = ?").run(order.id);
    reverseOrderEffects(order);
  })();
  const bundle = getOrderBundle(order.id);
  const user = order.user_id ? db.prepare("SELECT loyalty_points FROM users WHERE id = ?").get(order.user_id) : null;
  res.json({ order: serializeOrder(bundle.order, bundle.items, bundle.events), loyaltyPointsBalance: user?.loyalty_points });
});

// PUT /api/orders/:id/status — admin only, advances the shipment status + tracking timeline
ordersRouter.put("/:id/status", requireAdmin, (req, res) => {
  const { status, location } = req.body || {};
  if (!status || !(status in { Processing: 1, Packed: 1, Shipped: 1, "In Transit": 1, "Out for Delivery": 1, Delivered: 1, Cancelled: 1 })) {
    return res.status(400).json({ error: "Invalid status value." });
  }
  const order = db.prepare("SELECT * FROM orders WHERE id = ?").get(req.params.id.toUpperCase());
  if (!order) return res.status(404).json({ error: "Order not found." });

  const tx = db.transaction(() => {
    db.prepare("UPDATE orders SET status = ?, current_location = COALESCE(?, current_location), updated_at = datetime('now') WHERE id = ?")
      .run(status, location ?? null, order.id);

    if (status === "Cancelled" && order.status !== "Cancelled") reverseOrderEffects(order);
    if (status === "Delivered" && order.status !== "Delivered") maybeAwardReferralBonus(order);

    if (status !== "Cancelled") {
      const targetIdx = stepIndexForStatus(status);
      const now = new Date().toISOString();
      const events = db.prepare("SELECT * FROM order_tracking_events WHERE order_id = ? ORDER BY step_order ASC").all(order.id);
      for (const e of events) {
        const done = e.step_order <= targetIdx ? 1 : 0;
        const current = e.step_order === targetIdx ? 1 : 0;
        const timestamp = e.step_order <= targetIdx ? (e.timestamp || now) : null;
        db.prepare("UPDATE order_tracking_events SET done = ?, is_current = ?, timestamp = ? WHERE id = ?")
          .run(done, current, timestamp, e.id);
      }
    }
  });
  tx();

  const bundle = getOrderBundle(order.id);
  res.json({ order: serializeOrder(bundle.order, bundle.items, bundle.events) });
});
