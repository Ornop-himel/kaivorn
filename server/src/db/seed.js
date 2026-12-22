import "dotenv/config";
import bcrypt from "bcryptjs";
import { db } from "./index.js";

const PRODUCTS = [
  {
    id: "kv-001", name: "Obsidian Overcoat", subtitle: "Premium Wool Blend", price: 890,
    images: [
      "https://images.unsplash.com/photo-1603189343302-e603f7add05a?w=800&h=1000&fit=crop&auto=format",
      "https://images.unsplash.com/photo-1767175620484-1ed37931a0d1?w=800&h=1000&fit=crop&auto=format",
      "https://images.unsplash.com/photo-1618987532706-91c8ba78bfff?w=800&h=1000&fit=crop&auto=format",
    ],
    category: "Outerwear", subcategory: "Coats",
    colors: [{ name: "Obsidian", hex: "#1A1A1A" }, { name: "Ivory", hex: "#F5F0E8" }, { name: "Slate", hex: "#4A5568" }],
    sizes: ["XS", "S", "M", "L", "XL", "XXL"], badge: "Best Seller", rating: 0, reviewCount: 0,
    description: "The Obsidian Overcoat is the pinnacle of modern luxury outerwear. Crafted from a premium Italian wool blend with a structured silhouette that commands attention. Fully lined with KAIVORN's signature satin lining embossed with the KV monogram.",
    material: "85% Merino Wool, 15% Cashmere", fit: "Tailored Fit — size up for a relaxed look", care: "Dry Clean Only",
    sku: "KV-OC-001-BLK", inStock: true, stockCount: 12,
  },
  {
    id: "kv-002", name: "Monogram Turtleneck", subtitle: "Ribbed Cashmere", price: 340,
    images: [
      "https://images.unsplash.com/photo-1618987532706-91c8ba78bfff?w=800&h=1000&fit=crop&auto=format",
      "https://images.unsplash.com/photo-1530904655194-92d55d4a006b?w=800&h=1000&fit=crop&auto=format",
    ],
    category: "Knitwear", subcategory: "Sweaters",
    colors: [{ name: "Charcoal", hex: "#1A1A1A" }, { name: "Ecru", hex: "#F5F0E8" }, { name: "Camel", hex: "#C19A6B" }],
    sizes: ["XS", "S", "M", "L", "XL"], badge: "New", rating: 0, reviewCount: 0,
    description: "A KAIVORN icon. The Monogram Turtleneck is knit from pure Grade-A cashmere with a deep ribbed texture. The elongated cuff features a subtle KV embroidery in tone-on-tone thread.",
    material: "100% Grade-A Cashmere", fit: "Slim Fit", care: "Hand Wash Cold, Dry Flat",
    sku: "KV-KN-002-CHR", inStock: true, stockCount: 34,
  },
  {
    id: "kv-003", name: "Silhouette Blazer", subtitle: "Structured Suiting", price: 620, originalPrice: 790,
    images: [
      "https://images.unsplash.com/photo-1767175620484-1ed37931a0d1?w=800&h=1000&fit=crop&auto=format",
      "https://images.unsplash.com/photo-1603189343302-e603f7add05a?w=800&h=1000&fit=crop&auto=format",
    ],
    category: "Suiting", subcategory: "Blazers",
    colors: [{ name: "Midnight", hex: "#0D0D0D" }, { name: "Charcoal", hex: "#1A1A1A" }, { name: "Navy", hex: "#1B2A4A" }],
    sizes: ["S", "M", "L", "XL", "XXL"], badge: "Sale", rating: 0, reviewCount: 0,
    description: "Redefining modern suiting. The Silhouette Blazer features a sharp, architectural cut with pronounced shoulders and a nipped waist. Woven from Japanese technical fabric with stretch comfort.",
    material: "72% Wool, 24% Polyester, 4% Elastane", fit: "Structured Fit", care: "Dry Clean Only",
    sku: "KV-BL-003-MID", inStock: true, stockCount: 8,
  },
  {
    id: "kv-004", name: "Void Cargo Pant", subtitle: "Technical Twill", price: 290,
    images: [
      "https://images.unsplash.com/photo-1576188973526-0e5d7047b0cf?w=800&h=1000&fit=crop&auto=format",
      "https://images.unsplash.com/photo-1761896904104-334cad0f5d3b?w=800&h=1000&fit=crop&auto=format",
    ],
    category: "Bottoms", subcategory: "Pants",
    colors: [{ name: "Black", hex: "#000000" }, { name: "Olive", hex: "#4A4A2A" }, { name: "Stone", hex: "#8A8A7A" }],
    sizes: ["28", "30", "32", "34", "36"], badge: "Trending", rating: 0, reviewCount: 0,
    description: "Urban utility meets luxury. The Void Cargo Pant is constructed from Japanese technical twill with subtle cargo utility pockets. Tapered leg with a relaxed seat for modern proportions.",
    material: "98% Cotton, 2% Elastane", fit: "Relaxed Tapered Fit", care: "Machine Wash Cold",
    sku: "KV-PT-004-BLK", inStock: true, stockCount: 45,
  },
  {
    id: "kv-005", name: "Aura Hoodie", subtitle: "Heavy-Weight Fleece", price: 280,
    images: [
      "https://images.unsplash.com/photo-1632469188022-b5db09a70fbc?w=800&h=1000&fit=crop&auto=format",
      "https://images.unsplash.com/photo-1576188973526-0e5d7047b0cf?w=800&h=1000&fit=crop&auto=format",
    ],
    category: "Streetwear", subcategory: "Hoodies",
    colors: [{ name: "Black", hex: "#000000" }, { name: "Fog", hex: "#C8C8C8" }, { name: "Slate", hex: "#4A5568" }],
    sizes: ["XS", "S", "M", "L", "XL", "XXL"], badge: "Best Seller", rating: 0, reviewCount: 0,
    description: "The definitive KAIVORN hoodie. 450gsm heavyweight fleece with a boxy cut and dropped shoulders. Finished with a rubberized KV logo print and tonal embroidery at the back neck.",
    material: "100% Organic Cotton Fleece, 450gsm", fit: "Oversized Fit", care: "Machine Wash Cold, Tumble Dry Low",
    sku: "KV-HD-005-BLK", inStock: true, stockCount: 89,
  },
  {
    id: "kv-006", name: "Phantom Shirt", subtitle: "Silk-Cotton Blend", price: 195,
    images: [
      "https://images.unsplash.com/photo-1613915617430-8ab0fd7c6baf?w=800&h=1000&fit=crop&auto=format",
      "https://images.unsplash.com/photo-1664076458686-3449062080ac?w=800&h=1000&fit=crop&auto=format",
    ],
    category: "Tops", subcategory: "Shirts",
    colors: [{ name: "White", hex: "#FFFFFF" }, { name: "Black", hex: "#000000" }, { name: "Beige", hex: "#F5F0E8" }],
    sizes: ["XS", "S", "M", "L", "XL"], badge: "New", rating: 0, reviewCount: 0,
    description: "A deconstructed statement shirt. The Phantom Shirt uses a 60/40 silk-cotton blend with an elongated back hem, french seams, and a subtle KV collar embroidery. Effortlessly bridges formal and casual.",
    material: "60% Silk, 40% Supima Cotton", fit: "Relaxed Fit", care: "Hand Wash or Dry Clean",
    sku: "KV-SH-006-WHT", inStock: true, stockCount: 23,
  },
  {
    id: "kv-007", name: "Noir Denim", subtitle: "Japanese Selvedge", price: 320,
    images: [
      "https://images.unsplash.com/photo-1664076458686-3449062080ac?w=800&h=1000&fit=crop&auto=format",
      "https://images.unsplash.com/photo-1632469188022-b5db09a70fbc?w=800&h=1000&fit=crop&auto=format",
    ],
    category: "Bottoms", subcategory: "Denim",
    colors: [{ name: "Black Wash", hex: "#1A1A1A" }, { name: "Indigo", hex: "#2B3A6B" }],
    sizes: ["28", "30", "32", "34", "36", "38"], badge: "Trending", rating: 0, reviewCount: 0,
    description: "Cut from 13oz Japanese selvedge denim with a slim straight silhouette. The Noir Denim undergoes a proprietary over-dyeing process for a deep, saturated black that resists fading.",
    material: "100% Japanese Selvedge Denim, 13oz", fit: "Slim Straight Fit", care: "Machine Wash Cold Inside Out",
    sku: "KV-DN-007-BLK", inStock: true, stockCount: 31,
  },
  {
    id: "kv-008", name: "Veil Windbreaker", subtitle: "Technical Shell", price: 450,
    images: [
      "https://images.unsplash.com/photo-1613915617430-8ab0fd7c6baf?w=800&h=1000&fit=crop&auto=format",
      "https://images.unsplash.com/photo-1618987532706-91c8ba78bfff?w=800&h=1000&fit=crop&auto=format",
    ],
    category: "Outerwear", subcategory: "Jackets",
    colors: [{ name: "Black", hex: "#000000" }, { name: "Silver", hex: "#B0B0B0" }],
    sizes: ["S", "M", "L", "XL", "XXL"], badge: "New", rating: 0, reviewCount: 0,
    description: "Technical precision meets luxury aesthetics. The Veil Windbreaker is crafted from a proprietary 3-layer bonded shell fabric with taped seams and a waterproof YKK zipper system.",
    material: "100% Recycled Nylon Shell, Bonded Fleece Lining", fit: "Athletic Fit", care: "Machine Wash Cold, Do Not Iron",
    sku: "KV-WB-008-BLK", inStock: true, stockCount: 18,
  },
];

function seedProducts() {
  const insert = db.prepare(`
    INSERT INTO products (id, name, subtitle, price, original_price, images, category, subcategory, colors, sizes, badge, rating, review_count, description, material, fit, care, sku, in_stock, stock_count)
    VALUES (@id, @name, @subtitle, @price, @originalPrice, @images, @category, @subcategory, @colors, @sizes, @badge, @rating, @reviewCount, @description, @material, @fit, @care, @sku, @inStock, @stockCount)
    ON CONFLICT(id) DO NOTHING
  `);
  const tx = db.transaction((rows) => {
    for (const p of rows) {
      insert.run({
        ...p,
        subtitle: p.subtitle ?? null,
        originalPrice: p.originalPrice ?? null,
        images: JSON.stringify(p.images),
        subcategory: p.subcategory ?? null,
        colors: JSON.stringify(p.colors),
        sizes: JSON.stringify(p.sizes),
        badge: p.badge ?? null,
        inStock: p.inStock ? 1 : 0,
      });
    }
  });
  tx(PRODUCTS);
  console.log(`Seeded ${PRODUCTS.length} products (skips existing).`);
}

function seedUsers() {
  const insert = db.prepare(`
    INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)
    ON CONFLICT(email) DO NOTHING
  `);
  // Set ADMIN_PASSWORD in the environment for any real deployment; "admin123" is a local-demo default only.
  const isProd = process.env.NODE_ENV === "production";
  if (isProd && !process.env.ADMIN_PASSWORD) {
    throw new Error("Set ADMIN_PASSWORD in the environment before seeding in production (the default demo password is not allowed).");
  }
  const adminPassword = process.env.ADMIN_PASSWORD || "admin123";
  const adminHash = bcrypt.hashSync(adminPassword, 10);
  const demoHash = bcrypt.hashSync("password123", 10);
  insert.run("KAIVORN Admin", "admin@kaivorn.com", adminHash, "admin");
  // Demo customer account: always locally; in production only if SEED_DEMO_USER=true (handy for recruiters to try the site).
  if (!isProd || process.env.SEED_DEMO_USER === "true") insert.run("Demo Customer", "demo@kaivorn.com", demoHash, "customer");
  console.log(`Seeded admin@kaivorn.com${process.env.ADMIN_PASSWORD ? " (password from ADMIN_PASSWORD)" : " / admin123"}${!isProd || process.env.SEED_DEMO_USER === "true" ? ", demo@kaivorn.com / password123" : ""}`);
}

function resetRatingsWithoutRealReviews() {
  // Products created before the real review system existed had made-up rating/reviewCount
  // numbers baked in for design purposes. This resets any product that has zero actual rows
  // in the reviews table back to rating 0 / reviewCount 0 — safe to run every time, since it
  // never touches a product that has genuine customer reviews.
  const info = db.prepare(`
    UPDATE products
    SET rating = 0, review_count = 0
    WHERE (rating != 0 OR review_count != 0)
      AND id NOT IN (SELECT DISTINCT product_id FROM reviews)
  `).run();
  if (info.changes > 0) {
    console.log(`Reset placeholder ratings on ${info.changes} product(s) with no real reviews yet.`);
  }
}

seedProducts();
seedUsers();
resetRatingsWithoutRealReviews();
console.log("Seed complete.");
