import { Router } from "express";
import bcrypt from "bcryptjs";
import { db } from "../db/index.js";
import { signToken, requireAuth } from "../middleware/auth.js";

export const authRouter = Router();

function publicUser(u) {
  return { id: u.id, name: u.name, email: u.email, role: u.role, loyaltyPoints: u.loyalty_points ?? 0, referralCode: u.referral_code ?? null, createdAt: u.created_at };
}

function generateReferralCode(name) {
  const base = (String(name).replace(/[^a-zA-Z]/g, "").toUpperCase() || "KV").slice(0, 4).padEnd(4, "K");
  for (let i = 0; i < 20; i++) {
    const code = `${base}${Math.floor(1000 + Math.random() * 9000)}`;
    if (!db.prepare("SELECT 1 FROM users WHERE referral_code = ?").get(code)) return code;
  }
  return `KV${Date.now().toString(36).toUpperCase()}`;
}

// Gives older accounts (created before referrals existed) a code the first time they're seen.
function ensureReferralCode(user) {
  if (user.referral_code) return user;
  const code = generateReferralCode(user.name);
  db.prepare("UPDATE users SET referral_code = ? WHERE id = ?").run(code, user.id);
  return { ...user, referral_code: code };
}

authRouter.post("/register", (req, res) => {
  const { name, email, password, referralCode } = req.body || {};
  if (![name, email, password].every((v) => typeof v === "string")) {
    return res.status(400).json({ error: "name, email and password are required." });
  }
  if (name.length > 80 || email.length > 120 || password.length > 72 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: "Please enter a valid name, email and a password of 6–72 characters." });
  }
  if (!name.trim() || !password) {
    return res.status(400).json({ error: "name, email and password are required." });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: "Password must be at least 6 characters." });
  }

  const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(email.toLowerCase());
  if (existing) return res.status(409).json({ error: "An account with this email already exists." });

  let referrer = null;
  if (referralCode && String(referralCode).trim()) {
    referrer = db.prepare("SELECT id FROM users WHERE referral_code = ?").get(String(referralCode).trim().toUpperCase());
    if (!referrer) return res.status(400).json({ error: "That referral code doesn't exist." });
  }

  const hash = bcrypt.hashSync(password, 10);
  const info = db
    .prepare("INSERT INTO users (name, email, password_hash, role, referral_code, referred_by) VALUES (?, ?, ?, 'customer', ?, ?)")
    .run(name, email.toLowerCase(), hash, generateReferralCode(name), referrer ? referrer.id : null);
  if (referrer) {
    db.prepare("INSERT INTO referrals (referrer_id, referred_id) VALUES (?, ?)").run(referrer.id, info.lastInsertRowid);
  }

  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(info.lastInsertRowid);
  const token = signToken(user);
  res.status(201).json({ token, user: publicUser(user) });
});

authRouter.post("/login", (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== "string" || typeof password !== "string" || !email || !password) return res.status(400).json({ error: "email and password are required." });

  let user = db.prepare("SELECT * FROM users WHERE email = ?").get(email.toLowerCase());
  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    return res.status(401).json({ error: "Invalid email or password." });
  }

  user = ensureReferralCode(user);
  const token = signToken(user);
  res.json({ token, user: publicUser(user) });
});

authRouter.get("/me", requireAuth, (req, res) => {
  let user = db.prepare("SELECT * FROM users WHERE id = ?").get(req.user.id);
  if (!user) return res.status(404).json({ error: "User not found." });
  user = ensureReferralCode(user);
  res.json({ user: publicUser(user) });
});

// GET /api/auth/referrals — the signed-in user's referral code and who they've referred
authRouter.get("/referrals", requireAuth, (req, res) => {
  let user = db.prepare("SELECT * FROM users WHERE id = ?").get(req.user.id);
  if (!user) return res.status(404).json({ error: "User not found." });
  user = ensureReferralCode(user);
  const rows = db.prepare(`
    SELECT u.name, r.bonus_awarded AS bonusAwarded, r.created_at AS joinedAt
    FROM referrals r JOIN users u ON u.id = r.referred_id
    WHERE r.referrer_id = ? ORDER BY r.created_at DESC
  `).all(user.id);
  const bonusPer = Number(process.env.REFERRAL_BONUS_POINTS) || 50;
  res.json({
    referralCode: user.referral_code,
    bonusPoints: bonusPer,
    totalReferred: rows.length,
    totalBonusEarned: rows.filter((r) => r.bonusAwarded).length * bonusPer,
    referrals: rows.map((r) => ({ name: r.name, bonusAwarded: !!r.bonusAwarded, joinedAt: r.joinedAt })),
  });
});
