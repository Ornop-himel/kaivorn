import { Router } from "express";
import { db } from "../db/index.js";

export const couponsRouter = Router();

export function serializeCoupon(c) {
  return {
    code: c.code,
    type: c.type,
    value: c.value,
    minOrderValue: c.min_order_value,
    maxUses: c.max_uses,
    usedCount: c.used_count,
    expiresAt: c.expires_at,
    active: !!c.active,
    createdAt: c.created_at,
  };
}

export function computeDiscount(coupon, subtotal) {
  const raw = coupon.type === "percent" ? (subtotal * coupon.value) / 100 : coupon.value;
  return Math.round(Math.min(raw, subtotal) * 100) / 100;
}

// Returns { coupon, discount } or { error }.
export function validateCouponForSubtotal(code, subtotal) {
  const c = db.prepare("SELECT * FROM coupons WHERE code = ?").get(String(code || "").trim().toUpperCase());
  if (!c || !c.active) return { error: "Invalid promo code." };
  if (c.expires_at && new Date(c.expires_at).getTime() < Date.now()) return { error: "This promo code has expired." };
  if (c.max_uses != null && c.used_count >= c.max_uses) return { error: "This promo code has reached its usage limit." };
  if (subtotal < c.min_order_value) return { error: `Minimum order of $${c.min_order_value} required for this code.` };
  return { coupon: c, discount: computeDiscount(c, subtotal) };
}

// POST /api/coupons/validate { code, subtotal }
couponsRouter.post("/validate", (req, res) => {
  const { code, subtotal } = req.body || {};
  const r = validateCouponForSubtotal(code, Number(subtotal) || 0);
  if (r.error) return res.status(400).json({ error: r.error });
  res.json({ valid: true, code: r.coupon.code, type: r.coupon.type, value: r.coupon.value, discount: r.discount });
});
