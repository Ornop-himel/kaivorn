import { Router } from "express";
import { db } from "../db/index.js";
import { requireAdmin } from "../middleware/auth.js";
import { getRuleBasedSuggestions } from "../utils/styleEngine.js";
import { getAiStyleSuggestions, aiStylingAvailable } from "../utils/anthropicStyling.js";

export const productsRouter = Router();

function serialize(row) {
  return {
    id: row.id,
    name: row.name,
    subtitle: row.subtitle,
    price: row.price,
    originalPrice: row.original_price ?? undefined,
    images: JSON.parse(row.images || "[]"),
    category: row.category,
    subcategory: row.subcategory,
    colors: JSON.parse(row.colors || "[]"),
    sizes: JSON.parse(row.sizes || "[]"),
    badge: row.badge ?? undefined,
    rating: row.rating,
    reviewCount: row.review_count,
    description: row.description,
    material: row.material,
    fit: row.fit,
    care: row.care,
    sku: row.sku,
    inStock: !!row.in_stock,
    stockCount: row.stock_count,
  };
}

// GET /api/products?search=&category=&badge=
productsRouter.get("/", (req, res) => {
  const { search, category, badge } = req.query;
  let sql = "SELECT * FROM products WHERE 1=1";
  const params = [];

  if (category) {
    sql += " AND category = ?";
    params.push(category);
  }
  if (badge) {
    sql += " AND badge = ?";
    params.push(badge);
  }
  if (search) {
    sql += " AND (name LIKE ? OR category LIKE ? OR subtitle LIKE ?)";
    const term = `%${search}%`;
    params.push(term, term, term);
  }
  sql += " ORDER BY created_at DESC";

  const rows = db.prepare(sql).all(...params);
  res.json({ products: rows.map(serialize) });
});

productsRouter.get("/:id", (req, res) => {
  const row = db.prepare("SELECT * FROM products WHERE id = ?").get(req.params.id);
  if (!row) return res.status(404).json({ error: "Product not found." });
  res.json({ product: serialize(row) });
});

// GET /api/products/:id/style-suggestions — the "Complete The Look" outfit builder.
// Uses Claude to pick pairings if ANTHROPIC_API_KEY is set; otherwise falls back to a
// built-in rule-based matcher (category + color + price compatibility) so this feature
// always works, with or without an AI key configured.
productsRouter.get("/:id/style-suggestions", async (req, res) => {
  const anchorRow = db.prepare("SELECT * FROM products WHERE id = ?").get(req.params.id);
  if (!anchorRow) return res.status(404).json({ error: "Product not found." });

  const anchor = serialize(anchorRow);
  const catalog = db.prepare("SELECT * FROM products").all().map(serialize);

  let source = "rules";
  let picks = null;

  if (aiStylingAvailable()) {
    const aiResult = await getAiStyleSuggestions(anchor, catalog);
    if (aiResult && aiResult.length > 0) {
      source = "ai";
      picks = aiResult
        .map(({ id, reason }) => {
          const p = catalog.find((c) => c.id === id);
          return p ? { id: p.id, name: p.name, image: p.images?.[0], price: p.price, reason } : null;
        })
        .filter(Boolean);
    }
  }

  if (!picks || picks.length === 0) {
    picks = getRuleBasedSuggestions(anchor, catalog, 4);
    source = "rules";
  }

  res.json({ suggestions: picks, source });
});

// POST /api/products (admin only)
productsRouter.post("/", requireAdmin, (req, res) => {
  const b = req.body || {};
  if (!b.id || !b.name || b.price == null || !b.category) {
    return res.status(400).json({ error: "id, name, price and category are required." });
  }
  const exists = db.prepare("SELECT id FROM products WHERE id = ?").get(b.id);
  if (exists) return res.status(409).json({ error: "A product with this id already exists." });

  db.prepare(`
    INSERT INTO products (id, name, subtitle, price, original_price, images, category, subcategory, colors, sizes, badge, rating, review_count, description, material, fit, care, sku, in_stock, stock_count)
    VALUES (@id, @name, @subtitle, @price, @originalPrice, @images, @category, @subcategory, @colors, @sizes, @badge, @rating, @reviewCount, @description, @material, @fit, @care, @sku, @inStock, @stockCount)
  `).run({
    id: b.id,
    name: b.name,
    subtitle: b.subtitle ?? null,
    price: b.price,
    originalPrice: b.originalPrice ?? null,
    images: JSON.stringify(b.images ?? []),
    category: b.category,
    subcategory: b.subcategory ?? null,
    colors: JSON.stringify(b.colors ?? []),
    sizes: JSON.stringify(b.sizes ?? []),
    badge: b.badge ?? null,
    rating: b.rating ?? 0,
    reviewCount: b.reviewCount ?? 0,
    description: b.description ?? null,
    material: b.material ?? null,
    fit: b.fit ?? null,
    care: b.care ?? null,
    sku: b.sku ?? null,
    inStock: b.inStock === false ? 0 : 1,
    stockCount: b.stockCount ?? 0,
  });

  const row = db.prepare("SELECT * FROM products WHERE id = ?").get(b.id);
  res.status(201).json({ product: serialize(row) });
});

// PUT /api/products/:id (admin only) — partial update
productsRouter.put("/:id", requireAdmin, (req, res) => {
  const row = db.prepare("SELECT * FROM products WHERE id = ?").get(req.params.id);
  if (!row) return res.status(404).json({ error: "Product not found." });

  const b = req.body || {};
  const merged = {
    name: b.name ?? row.name,
    subtitle: b.subtitle ?? row.subtitle,
    price: b.price ?? row.price,
    originalPrice: b.originalPrice ?? row.original_price,
    images: b.images ? JSON.stringify(b.images) : row.images,
    category: b.category ?? row.category,
    subcategory: b.subcategory ?? row.subcategory,
    colors: b.colors ? JSON.stringify(b.colors) : row.colors,
    sizes: b.sizes ? JSON.stringify(b.sizes) : row.sizes,
    badge: b.badge ?? row.badge,
    rating: b.rating ?? row.rating,
    reviewCount: b.reviewCount ?? row.review_count,
    description: b.description ?? row.description,
    material: b.material ?? row.material,
    fit: b.fit ?? row.fit,
    care: b.care ?? row.care,
    sku: b.sku ?? row.sku,
    inStock: b.inStock === undefined ? row.in_stock : b.inStock ? 1 : 0,
    stockCount: b.stockCount ?? row.stock_count,
    id: req.params.id,
  };

  db.prepare(`
    UPDATE products SET name=@name, subtitle=@subtitle, price=@price, original_price=@originalPrice,
      images=@images, category=@category, subcategory=@subcategory, colors=@colors, sizes=@sizes,
      badge=@badge, rating=@rating, review_count=@reviewCount, description=@description, material=@material,
      fit=@fit, care=@care, sku=@sku, in_stock=@inStock, stock_count=@stockCount, updated_at=datetime('now')
    WHERE id=@id
  `).run(merged);

  const updated = db.prepare("SELECT * FROM products WHERE id = ?").get(req.params.id);
  res.json({ product: serialize(updated) });
});

// DELETE /api/products/:id (admin only)
productsRouter.delete("/:id", requireAdmin, (req, res) => {
  const info = db.prepare("DELETE FROM products WHERE id = ?").run(req.params.id);
  if (info.changes === 0) return res.status(404).json({ error: "Product not found." });
  res.status(204).send();
});
