import { Router } from "express";
import multer from "multer";
import path from "node:path";
import { fileURLToPath } from "node:url";
import fs from "node:fs";
import { db } from "../db/index.js";
import { requireAuth } from "../middleware/auth.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadsDir = path.join(__dirname, "..", "..", "uploads");
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).slice(0, 10);
    const safeExt = /^\.(jpg|jpeg|png|webp|gif)$/i.test(ext) ? ext : ".jpg";
    cb(null, `review-${Date.now()}-${Math.round(Math.random() * 1e9)}${safeExt}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (_req, file, cb) => {
    if (/^image\/(jpeg|png|webp|gif)$/.test(file.mimetype)) cb(null, true);
    else cb(new Error("Only image files (jpg, png, webp, gif) are allowed."));
  },
});

export const reviewsRouter = Router();

function serialize(row) {
  return {
    id: row.id,
    productId: row.product_id,
    userName: row.user_name,
    rating: row.rating,
    comment: row.comment,
    photoUrl: row.photo_url,
    createdAt: row.created_at,
  };
}

function recalculateProductRating(productId) {
  const agg = db
    .prepare("SELECT COUNT(*) AS count, AVG(rating) AS avg FROM reviews WHERE product_id = ?")
    .get(productId);
  const reviewCount = agg.count || 0;
  const rating = reviewCount > 0 ? Math.round(agg.avg * 10) / 10 : 0;
  db.prepare("UPDATE products SET rating = ?, review_count = ? WHERE id = ?").run(rating, reviewCount, productId);
}

// GET /api/products/:productId/reviews — public, newest first
reviewsRouter.get("/products/:productId/reviews", (req, res) => {
  const product = db.prepare("SELECT id FROM products WHERE id = ?").get(req.params.productId);
  if (!product) return res.status(404).json({ error: "Product not found." });

  const rows = db
    .prepare("SELECT * FROM reviews WHERE product_id = ? ORDER BY created_at DESC")
    .all(req.params.productId);
  res.json({ reviews: rows.map(serialize) });
});

// POST /api/products/:productId/reviews — logged-in users only, optional single photo upload
reviewsRouter.post("/products/:productId/reviews", requireAuth, upload.single("photo"), (req, res) => {
  const product = db.prepare("SELECT id FROM products WHERE id = ?").get(req.params.productId);
  if (!product) return res.status(404).json({ error: "Product not found." });

  const rating = Number(req.body?.rating);
  const comment = (req.body?.comment || "").toString().trim();

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return res.status(400).json({ error: "rating must be an integer from 1 to 5." });
  }
  if (!comment) {
    return res.status(400).json({ error: "A comment is required." });
  }

  const photoUrl = req.file ? `/uploads/${req.file.filename}` : null;

  const info = db
    .prepare(`
      INSERT INTO reviews (product_id, user_id, user_name, rating, comment, photo_url)
      VALUES (?, ?, ?, ?, ?, ?)
    `)
    .run(req.params.productId, req.user.id, req.user.name, rating, comment, photoUrl);

  recalculateProductRating(req.params.productId);

  const row = db.prepare("SELECT * FROM reviews WHERE id = ?").get(info.lastInsertRowid);
  res.status(201).json({ review: serialize(row) });
});

// DELETE /api/products/:productId/reviews/:reviewId — the review's own author only
reviewsRouter.delete("/products/:productId/reviews/:reviewId", requireAuth, (req, res) => {
  const row = db.prepare("SELECT * FROM reviews WHERE id = ? AND product_id = ?").get(req.params.reviewId, req.params.productId);
  if (!row) return res.status(404).json({ error: "Review not found." });
  if (row.user_id !== req.user.id && req.user.role !== "admin") {
    return res.status(403).json({ error: "You can only delete your own reviews." });
  }

  db.prepare("DELETE FROM reviews WHERE id = ?").run(row.id);
  if (row.photo_url) {
    const filePath = path.join(uploadsDir, path.basename(row.photo_url));
    fs.unlink(filePath, () => {}); // best-effort cleanup, ignore errors
  }
  recalculateProductRating(req.params.productId);
  res.status(204).send();
});
