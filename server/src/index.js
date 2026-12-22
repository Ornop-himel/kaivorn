import "dotenv/config";
import express from "express";
import cors from "cors";
import morgan from "morgan";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { db } from "./db/index.js";
import { attachUser } from "./middleware/auth.js";
import { authRouter } from "./routes/auth.js";
import { productsRouter } from "./routes/products.js";
import { ordersRouter } from "./routes/orders.js";
import { adminRouter } from "./routes/admin.js";
import { reviewsRouter } from "./routes/reviews.js";
import { couponsRouter } from "./routes/coupons.js";
import fs from "node:fs";
import { rateLimit } from "./middleware/rateLimit.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 4000;

if (process.env.TRUST_PROXY) app.set("trust proxy", Number(process.env.TRUST_PROXY) || 1); // set when behind nginx/Render/etc.
app.disable("x-powered-by");
app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  next();
});

// CORS: restrict to your real frontend origin(s) in production, e.g. CORS_ORIGIN=https://kaivorn.com
// Unset: "*" in local dev; none in production (the site and API share one origin, so CORS isn't needed).
const rawCors = process.env.CORS_ORIGIN ?? (process.env.NODE_ENV === "production" ? "" : "*");
const corsOrigins = rawCors.split(",").map((s) => s.trim()).filter(Boolean);
if (process.env.NODE_ENV === "production" && corsOrigins.includes("*")) {
  console.warn("[security] CORS_ORIGIN is '*' in production — set it to your frontend URL.");
}
app.use(cors({ origin: corsOrigins.length === 0 ? false : corsOrigins.includes("*") ? "*" : corsOrigins }));
app.use(express.json({ limit: "100kb" }));
app.use(morgan("dev"));
app.use(attachUser);

// Serves uploaded review photos, e.g. GET /uploads/review-123.jpg
app.use("/uploads", express.static(path.join(__dirname, "..", "uploads")));

// If the frontend has been built (npm run build), this server also serves the storefront,
// so the whole site runs as ONE service (no CORS, one URL). Otherwise "/" shows an API notice.
const distDir = path.join(__dirname, "..", "..", "dist");
const hasFrontend = fs.existsSync(path.join(distDir, "index.html"));

if (!hasFrontend) app.get("/", (_req, res) => {
  res.json({
    message: "KAIVORN API is running.",
    frontend: "This is the backend API only — open the storefront at http://localhost:5173",
    health: "/api/health",
    docs: "See server/README.md for the full API reference.",
  });
});

app.get("/api/health", (_req, res) => {
  const productCount = db.prepare("SELECT COUNT(*) AS c FROM products").get().c;
  res.json({ status: "ok", productCount, time: new Date().toISOString() });
});

// Brute-force / abuse protection
app.use("/api/auth/login", rateLimit({ windowMs: 15 * 60 * 1000, max: 15, message: "Too many login attempts. Try again in 15 minutes." }));
app.use("/api/auth/register", rateLimit({ windowMs: 60 * 60 * 1000, max: 10, message: "Too many sign-ups from this network. Try again later." }));
app.use("/api/coupons/validate", rateLimit({ windowMs: 60 * 1000, max: 20, message: "Too many promo code checks. Slow down." }));
app.use("/api/orders/track", rateLimit({ windowMs: 60 * 1000, max: 30, message: "Too many tracking lookups. Slow down." }));

app.use("/api/auth", authRouter);
app.use("/api/products", productsRouter);
app.use("/api/orders", ordersRouter);
app.use("/api/coupons", couponsRouter);
app.use("/api/admin", adminRouter);
app.use("/api", reviewsRouter);

if (hasFrontend) {
  app.use(express.static(distDir, { index: false, maxAge: "1h" }));
  // Single-page app fallback: /shop, /product/kv-001 etc. are handled by react-router in the browser.
  app.use((req, res, next) => {
    if (req.method !== "GET" || req.path.startsWith("/api") || req.path.startsWith("/uploads")) return next();
    res.sendFile(path.join(distDir, "index.html"));
  });
}

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: `No route: ${req.method} ${req.path}` });
});

// Error handler
app.use((err, _req, res, _next) => {
  console.error(err);
  const status = err.status || (err.name === "MulterError" ? 400 : 500);
  // Never leak internal error details for server faults.
  res.status(status).json({ error: status >= 500 ? "Internal server error." : err.message });
});

app.listen(PORT, () => {
  console.log(`KAIVORN API running on http://localhost:${PORT}${hasFrontend ? " (serving the built storefront too)" : ""}`);
});
