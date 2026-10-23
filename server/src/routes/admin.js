import { Router } from "express";
import { db } from "../db/index.js";
import { requireAdmin } from "../middleware/auth.js";
import { serializeCoupon } from "./coupons.js";

export const adminRouter = Router();
adminRouter.use(requireAdmin);

// GET /api/admin/stats — overview numbers for the dashboard
adminRouter.get("/stats", (req, res) => {
  const totals = db.prepare(`
    SELECT
      COALESCE(SUM(total), 0) AS revenue,
      COUNT(*) AS orderCount
    FROM orders WHERE status != 'Cancelled'
  `).get();

  const customerCount = db.prepare("SELECT COUNT(*) AS c FROM users WHERE role = 'customer'").get().c;
  const productCount = db.prepare("SELECT COUNT(*) AS c FROM products").get().c;

  const revenueByMonth = db.prepare(`
    SELECT strftime('%Y-%m', placed_at) AS month, SUM(total) AS revenue, COUNT(*) AS orders
    FROM orders
    WHERE status != 'Cancelled'
    GROUP BY month
    ORDER BY month ASC
    LIMIT 12
  `).all();

  const categoryBreakdown = db.prepare(`
    SELECT p.category AS name, COUNT(oi.id) AS unitsSold
    FROM order_items oi
    LEFT JOIN products p ON p.id = oi.product_id
    GROUP BY p.category
    ORDER BY unitsSold DESC
  `).all();

  const lowStock = db.prepare("SELECT id, name, stock_count AS stockCount FROM products WHERE stock_count <= 12 ORDER BY stock_count ASC").all();

  res.json({
    revenue: totals.revenue,
    orderCount: totals.orderCount,
    customerCount,
    productCount,
    revenueByMonth,
    categoryBreakdown,
    lowStock,
  });
});

// GET /api/admin/customers — customer list with order aggregates
adminRouter.get("/customers", (req, res) => {
  const rows = db.prepare(`
    SELECT u.id, u.name, u.email, u.created_at AS joinedAt,
      COUNT(o.id) AS orderCount,
      COALESCE(SUM(o.total), 0) AS totalSpent
    FROM users u
    LEFT JOIN orders o ON o.user_id = u.id AND o.status != 'Cancelled'
    WHERE u.role = 'customer'
    GROUP BY u.id
    ORDER BY totalSpent DESC
  `).all();
  res.json({ customers: rows });
});

// ---------- Coupons ----------
adminRouter.get("/coupons", (_req, res) => {
  const rows = db.prepare("SELECT * FROM coupons ORDER BY created_at DESC").all();
  res.json({ coupons: rows.map(serializeCoupon) });
});

function readCouponBody(b, existing) {
  const type = b.type ?? existing?.type ?? "percent";
  const value = Number(b.value ?? existing?.value);
  if (!["percent", "fixed"].includes(type)) return { error: "type must be 'percent' or 'fixed'." };
  if (!Number.isFinite(value) || value <= 0) return { error: "value must be a positive number." };
  if (type === "percent" && value > 100) return { error: "Percent discount can't exceed 100." };
  const minOrder = Number(b.minOrderValue ?? existing?.min_order_value ?? 0) || 0;
  const maxUses = b.maxUses === "" || b.maxUses == null ? (b.maxUses === undefined ? existing?.max_uses ?? null : null) : Number(b.maxUses);
  const expiresAt = b.expiresAt === "" ? null : b.expiresAt ?? existing?.expires_at ?? null;
  const active = b.active === undefined ? (existing ? existing.active : 1) : b.active ? 1 : 0;
  return { type, value, minOrder, maxUses, expiresAt, active };
}

adminRouter.post("/coupons", (req, res) => {
  const code = String(req.body?.code || "").trim().toUpperCase();
  if (!/^[A-Z0-9_-]{3,20}$/.test(code)) return res.status(400).json({ error: "Code must be 3–20 letters, numbers, - or _." });
  if (db.prepare("SELECT 1 FROM coupons WHERE code = ?").get(code)) return res.status(409).json({ error: "A coupon with this code already exists." });
  const r = readCouponBody(req.body || {}, null);
  if (r.error) return res.status(400).json({ error: r.error });
  db.prepare("INSERT INTO coupons (code, type, value, min_order_value, max_uses, expires_at, active) VALUES (?, ?, ?, ?, ?, ?, ?)")
    .run(code, r.type, r.value, r.minOrder, r.maxUses, r.expiresAt, r.active);
  res.status(201).json({ coupon: serializeCoupon(db.prepare("SELECT * FROM coupons WHERE code = ?").get(code)) });
});

adminRouter.put("/coupons/:code", (req, res) => {
  const code = req.params.code.toUpperCase();
  const existing = db.prepare("SELECT * FROM coupons WHERE code = ?").get(code);
  if (!existing) return res.status(404).json({ error: "Coupon not found." });
  const r = readCouponBody(req.body || {}, existing);
  if (r.error) return res.status(400).json({ error: r.error });
  db.prepare("UPDATE coupons SET type=?, value=?, min_order_value=?, max_uses=?, expires_at=?, active=? WHERE code=?")
    .run(r.type, r.value, r.minOrder, r.maxUses, r.expiresAt, r.active, code);
  res.json({ coupon: serializeCoupon(db.prepare("SELECT * FROM coupons WHERE code = ?").get(code)) });
});

adminRouter.delete("/coupons/:code", (req, res) => {
  const info = db.prepare("DELETE FROM coupons WHERE code = ?").run(req.params.code.toUpperCase());
  if (!info.changes) return res.status(404).json({ error: "Coupon not found." });
  res.json({ ok: true });
});

// ---------- CSV export ----------
function csvCell(v) {
  if (v == null) return "";
  let s = String(v);
  // Neutralise spreadsheet formula injection (=, +, -, @ at the start of a text cell).
  if (typeof v === "string" && /^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
function toCsv(headers, rows) {
  return [headers.join(","), ...rows.map((r) => headers.map((h) => csvCell(r[h])).join(","))].join("\r\n");
}
function sendCsv(res, filename, csv) {
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", `attachment; filename="${filename}-${new Date().toISOString().slice(0, 10)}.csv"`);
  res.send("\ufeff" + csv); // BOM so Excel opens UTF-8 (৳, Bangla names) correctly
}

adminRouter.get("/export/orders", (_req, res) => {
  const rows = db.prepare(`
    SELECT o.id AS order_id, o.placed_at, o.status, o.customer_name, o.customer_email, o.customer_phone,
      o.destination_city AS city, o.destination_country AS country, o.payment_method,
      o.subtotal, o.coupon_code, o.coupon_discount, o.points_redeemed, o.shipping_fee, o.total,
      (SELECT GROUP_CONCAT(name || ' x' || qty, '; ') FROM order_items WHERE order_id = o.id) AS items
    FROM orders o ORDER BY o.placed_at DESC
  `).all();
  sendCsv(res, "kaivorn-orders", toCsv(
    ["order_id","placed_at","status","customer_name","customer_email","customer_phone","city","country","payment_method","items","subtotal","coupon_code","coupon_discount","points_redeemed","shipping_fee","total"], rows));
});

adminRouter.get("/export/customers", (_req, res) => {
  const rows = db.prepare(`
    SELECT u.id, u.name, u.email, u.created_at AS joined_at, u.loyalty_points, u.referral_code,
      COUNT(o.id) AS orders, COALESCE(SUM(o.total), 0) AS total_spent
    FROM users u LEFT JOIN orders o ON o.user_id = u.id AND o.status != 'Cancelled'
    WHERE u.role = 'customer' GROUP BY u.id ORDER BY total_spent DESC
  `).all();
  sendCsv(res, "kaivorn-customers", toCsv(
    ["id","name","email","joined_at","loyalty_points","referral_code","orders","total_spent"], rows));
});

adminRouter.get("/export/products", (_req, res) => {
  const rows = db.prepare(`
    SELECT id, sku, name, category, subcategory, price, original_price, stock_count, in_stock, rating, review_count
    FROM products ORDER BY category, name
  `).all();
  sendCsv(res, "kaivorn-products", toCsv(
    ["id","sku","name","category","subcategory","price","original_price","stock_count","in_stock","rating","review_count"], rows));
});
