export interface Product {
  id: string;
  name: string;
  subtitle: string;
  price: number;
  originalPrice?: number;
  images: string[];
  category: string;
  subcategory: string;
  colors: { name: string; hex: string }[];
  sizes: string[];
  badge?: "New" | "Best Seller" | "Trending" | "Sale";
  rating: number;
  reviewCount: number;
  description: string;
  material: string;
  fit: string;
  care: string;
  sku: string;
  inStock: boolean;
  stockCount: number;
}

export const PRODUCTS: Product[] = [
  {
    id: "kv-001",
    name: "Obsidian Overcoat",
    subtitle: "Premium Wool Blend",
    price: 890,
    images: [
      "https://images.unsplash.com/photo-1603189343302-e603f7add05a?w=800&h=1000&fit=crop&auto=format",
      "https://images.unsplash.com/photo-1767175620484-1ed37931a0d1?w=800&h=1000&fit=crop&auto=format",
      "https://images.unsplash.com/photo-1618987532706-91c8ba78bfff?w=800&h=1000&fit=crop&auto=format",
    ],
    category: "Outerwear",
    subcategory: "Coats",
    colors: [{ name: "Obsidian", hex: "#1A1A1A" }, { name: "Ivory", hex: "#F5F0E8" }, { name: "Slate", hex: "#4A5568" }],
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    badge: "Best Seller",
    rating: 4.9,
    reviewCount: 284,
    description: "The Obsidian Overcoat is the pinnacle of modern luxury outerwear. Crafted from a premium Italian wool blend with a structured silhouette that commands attention. Fully lined with KAIVORN's signature satin lining embossed with the KV monogram.",
    material: "85% Merino Wool, 15% Cashmere",
    fit: "Tailored Fit — size up for a relaxed look",
    care: "Dry Clean Only",
    sku: "KV-OC-001-BLK",
    inStock: true,
    stockCount: 12,
  },
  {
    id: "kv-002",
    name: "Monogram Turtleneck",
    subtitle: "Ribbed Cashmere",
    price: 340,
    images: [
      "https://images.unsplash.com/photo-1618987532706-91c8ba78bfff?w=800&h=1000&fit=crop&auto=format",
      "https://images.unsplash.com/photo-1530904655194-92d55d4a006b?w=800&h=1000&fit=crop&auto=format",
    ],
    category: "Knitwear",
    subcategory: "Sweaters",
    colors: [{ name: "Charcoal", hex: "#1A1A1A" }, { name: "Ecru", hex: "#F5F0E8" }, { name: "Camel", hex: "#C19A6B" }],
    sizes: ["XS", "S", "M", "L", "XL"],
    badge: "New",
    rating: 4.8,
    reviewCount: 156,
    description: "A KAIVORN icon. The Monogram Turtleneck is knit from pure Grade-A cashmere with a deep ribbed texture. The elongated cuff features a subtle KV embroidery in tone-on-tone thread.",
    material: "100% Grade-A Cashmere",
    fit: "Slim Fit",
    care: "Hand Wash Cold, Dry Flat",
    sku: "KV-KN-002-CHR",
    inStock: true,
    stockCount: 34,
  },
  {
    id: "kv-003",
    name: "Silhouette Blazer",
    subtitle: "Structured Suiting",
    price: 620,
    originalPrice: 790,
    images: [
      "https://images.unsplash.com/photo-1767175620484-1ed37931a0d1?w=800&h=1000&fit=crop&auto=format",
      "https://images.unsplash.com/photo-1603189343302-e603f7add05a?w=800&h=1000&fit=crop&auto=format",
    ],
    category: "Suiting",
    subcategory: "Blazers",
    colors: [{ name: "Midnight", hex: "#0D0D0D" }, { name: "Charcoal", hex: "#1A1A1A" }, { name: "Navy", hex: "#1B2A4A" }],
    sizes: ["S", "M", "L", "XL", "XXL"],
    badge: "Sale",
    rating: 4.7,
    reviewCount: 203,
    description: "Redefining modern suiting. The Silhouette Blazer features a sharp, architectural cut with pronounced shoulders and a nipped waist. Woven from Japanese technical fabric with stretch comfort.",
    material: "72% Wool, 24% Polyester, 4% Elastane",
    fit: "Structured Fit",
    care: "Dry Clean Only",
    sku: "KV-BL-003-MID",
    inStock: true,
    stockCount: 8,
  },
  {
    id: "kv-004",
    name: "Void Cargo Pant",
    subtitle: "Technical Twill",
    price: 290,
    images: [
      "https://images.unsplash.com/photo-1576188973526-0e5d7047b0cf?w=800&h=1000&fit=crop&auto=format",
      "https://images.unsplash.com/photo-1761896904104-334cad0f5d3b?w=800&h=1000&fit=crop&auto=format",
    ],
    category: "Bottoms",
    subcategory: "Pants",
    colors: [{ name: "Black", hex: "#000000" }, { name: "Olive", hex: "#4A4A2A" }, { name: "Stone", hex: "#8A8A7A" }],
    sizes: ["28", "30", "32", "34", "36"],
    badge: "Trending",
    rating: 4.6,
    reviewCount: 318,
    description: "Urban utility meets luxury. The Void Cargo Pant is constructed from Japanese technical twill with subtle cargo utility pockets. Tapered leg with a relaxed seat for modern proportions.",
    material: "98% Cotton, 2% Elastane",
    fit: "Relaxed Tapered Fit",
    care: "Machine Wash Cold",
    sku: "KV-PT-004-BLK",
    inStock: true,
    stockCount: 45,
  },
  {
    id: "kv-005",
    name: "Aura Hoodie",
    subtitle: "Heavy-Weight Fleece",
    price: 280,
    images: [
      "https://images.unsplash.com/photo-1632469188022-b5db09a70fbc?w=800&h=1000&fit=crop&auto=format",
      "https://images.unsplash.com/photo-1576188973526-0e5d7047b0cf?w=800&h=1000&fit=crop&auto=format",
    ],
    category: "Streetwear",
    subcategory: "Hoodies",
    colors: [{ name: "Black", hex: "#000000" }, { name: "Fog", hex: "#C8C8C8" }, { name: "Slate", hex: "#4A5568" }],
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    badge: "Best Seller",
    rating: 4.9,
    reviewCount: 542,
    description: "The definitive KAIVORN hoodie. 450gsm heavyweight fleece with a boxy cut and dropped shoulders. Finished with a rubberized KV logo print and tonal embroidery at the back neck.",
    material: "100% Organic Cotton Fleece, 450gsm",
    fit: "Oversized Fit",
    care: "Machine Wash Cold, Tumble Dry Low",
    sku: "KV-HD-005-BLK",
    inStock: true,
    stockCount: 89,
  },
  {
    id: "kv-006",
    name: "Phantom Shirt",
    subtitle: "Silk-Cotton Blend",
    price: 195,
    images: [
      "https://images.unsplash.com/photo-1613915617430-8ab0fd7c6baf?w=800&h=1000&fit=crop&auto=format",
      "https://images.unsplash.com/photo-1664076458686-3449062080ac?w=800&h=1000&fit=crop&auto=format",
    ],
    category: "Tops",
    subcategory: "Shirts",
    colors: [{ name: "White", hex: "#FFFFFF" }, { name: "Black", hex: "#000000" }, { name: "Beige", hex: "#F5F0E8" }],
    sizes: ["XS", "S", "M", "L", "XL"],
    badge: "New",
    rating: 4.7,
    reviewCount: 127,
    description: "A deconstructed statement shirt. The Phantom Shirt uses a 60/40 silk-cotton blend with an elongated back hem, french seams, and a subtle KV collar embroidery. Effortlessly bridges formal and casual.",
    material: "60% Silk, 40% Supima Cotton",
    fit: "Relaxed Fit",
    care: "Hand Wash or Dry Clean",
    sku: "KV-SH-006-WHT",
    inStock: true,
    stockCount: 23,
  },
  {
    id: "kv-007",
    name: "Noir Denim",
    subtitle: "Japanese Selvedge",
    price: 320,
    images: [
      "https://images.unsplash.com/photo-1664076458686-3449062080ac?w=800&h=1000&fit=crop&auto=format",
      "https://images.unsplash.com/photo-1632469188022-b5db09a70fbc?w=800&h=1000&fit=crop&auto=format",
    ],
    category: "Bottoms",
    subcategory: "Denim",
    colors: [{ name: "Black Wash", hex: "#1A1A1A" }, { name: "Indigo", hex: "#2B3A6B" }],
    sizes: ["28", "30", "32", "34", "36", "38"],
    badge: "Trending",
    rating: 4.8,
    reviewCount: 234,
    description: "Cut from 13oz Japanese selvedge denim with a slim straight silhouette. The Noir Denim undergoes a proprietary over-dyeing process for a deep, saturated black that resists fading.",
    material: "100% Japanese Selvedge Denim, 13oz",
    fit: "Slim Straight Fit",
    care: "Machine Wash Cold Inside Out",
    sku: "KV-DN-007-BLK",
    inStock: true,
    stockCount: 31,
  },
  {
    id: "kv-008",
    name: "Veil Windbreaker",
    subtitle: "Technical Shell",
    price: 450,
    images: [
      "https://images.unsplash.com/photo-1613915617430-8ab0fd7c6baf?w=800&h=1000&fit=crop&auto=format",
      "https://images.unsplash.com/photo-1618987532706-91c8ba78bfff?w=800&h=1000&fit=crop&auto=format",
    ],
    category: "Outerwear",
    subcategory: "Jackets",
    colors: [{ name: "Black", hex: "#000000" }, { name: "Silver", hex: "#B0B0B0" }],
    sizes: ["S", "M", "L", "XL", "XXL"],
    badge: "New",
    rating: 4.6,
    reviewCount: 98,
    description: "Technical precision meets luxury aesthetics. The Veil Windbreaker is crafted from a proprietary 3-layer bonded shell fabric with taped seams and a waterproof YKK zipper system.",
    material: "100% Recycled Nylon Shell, Bonded Fleece Lining",
    fit: "Athletic Fit",
    care: "Machine Wash Cold, Do Not Iron",
    sku: "KV-WB-008-BLK",
    inStock: true,
    stockCount: 18,
  },
];

export const COLLECTIONS = [
  {
    id: "col-1",
    name: "Void",
    subtitle: "AW 2025",
    description: "Darkness as luxury. The Void collection explores the beauty of negative space.",
    image: "https://images.unsplash.com/photo-1603189343302-e603f7add05a?w=800&h=1100&fit=crop&auto=format",
    productCount: 24,
  },
  {
    id: "col-2",
    name: "Silhouette",
    subtitle: "SS 2026",
    description: "Form-defining pieces built on architectural geometry.",
    image: "https://images.unsplash.com/photo-1767175620484-1ed37931a0d1?w=800&h=1100&fit=crop&auto=format",
    productCount: 18,
  },
  {
    id: "col-3",
    name: "Aura",
    subtitle: "Resort 2026",
    description: "Everyday luxury for those who move through the world with intention.",
    image: "https://images.unsplash.com/photo-1613915617430-8ab0fd7c6baf?w=800&h=1100&fit=crop&auto=format",
    productCount: 31,
  },
];

export const REVIEWS = [
  { id: 1, name: "Alexander M.", rating: 5, date: "March 2026", text: "The Obsidian Overcoat is genuinely the finest coat I've ever owned. The construction quality is extraordinary — every detail is considered. Worth every penny.", product: "Obsidian Overcoat", avatar: "AM" },
  { id: 2, name: "Sofia L.", rating: 5, date: "February 2026", text: "KAIVORN doesn't just sell clothes, they sell a feeling. The Monogram Turtleneck drapes perfectly and the cashmere quality is unmatched at this price point.", product: "Monogram Turtleneck", avatar: "SL" },
  { id: 3, name: "James T.", rating: 5, date: "April 2026", text: "Received more compliments wearing the Silhouette Blazer in one day than I've gotten in years. The cut is architectural, precise — this is what modern luxury looks like.", product: "Silhouette Blazer", avatar: "JT" },
  { id: 4, name: "Naomi K.", rating: 4, date: "January 2026", text: "The Aura Hoodie is impossibly soft. It's the first luxury streetwear piece I've owned that actually justifies the price. The 450gsm weight is incredible.", product: "Aura Hoodie", avatar: "NK" },
  { id: 5, name: "Marcus D.", rating: 5, date: "March 2026", text: "Exceptional packaging, exceptional product. The Noir Denim fits like it was made for me. Japanese selvedge at its finest.", product: "Noir Denim", avatar: "MD" },
];
