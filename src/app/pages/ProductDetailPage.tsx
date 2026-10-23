import { useState, useEffect } from "react";
import { useParams, Link } from "react-router";
import { Star, Heart, ShoppingBag, ArrowRight, ChevronLeft, ChevronRight, Minus, Plus, Truck, RefreshCw, Shield, Ruler, Sparkles } from "lucide-react";
import { useProducts } from "../lib/useProducts";
import { ProductCard } from "../components/ProductCard";
import { CompleteTheLook } from "../components/CompleteTheLook";
import { ReviewsSection } from "../components/ReviewsSection";
import { RecentlyViewed } from "../components/RecentlyViewed";
import { recordProductView } from "../lib/recentlyViewed";
import { recommendSize } from "../lib/sizeRecommendation";
import { formatPrice } from "../lib/currency";
import { Product } from "../data/products";
import { useCart } from "../store/CartContext";
import { useWishlist } from "../store/WishlistContext";
import { QuickView } from "../components/QuickView";

const BADGE_STYLES: Record<string, string> = {
  "New": "bg-white text-black",
  "Best Seller": "bg-[#C9A84C] text-black",
  "Trending": "bg-white/10 text-white border border-white/20",
  "Sale": "bg-red-600 text-white",
};

export function ProductDetailPage() {
  const { id } = useParams();
  const { products: PRODUCTS } = useProducts();
  const product = PRODUCTS.find(p => p.id === id) || PRODUCTS[0];
  const [activeImg, setActiveImg] = useState(0);
  const [selectedSize, setSelectedSize] = useState(product.sizes[1] ?? product.sizes[0]);
  const [selectedColor, setSelectedColor] = useState(product.colors[0].name);
  const [qty, setQty] = useState(1);
  const [activeTab, setActiveTab] = useState<"details" | "specs" | "reviews">("details");
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [sizeFinderOpen, setSizeFinderOpen] = useState(false);
  const [heightCm, setHeightCm] = useState("");
  const [weightKg, setWeightKg] = useState("");
  const [recommendedSize, setRecommendedSize] = useState<string | null>(null);
  const { addItem } = useCart();
  const { toggle, isWishlisted } = useWishlist();
  const wishlisted = isWishlisted(product.id);

  useEffect(() => {
    recordProductView(product.id);
  }, [product.id]);

  function handleFindSize() {
    const h = Number(heightCm);
    const w = Number(weightKg);
    if (!h || !w) return;
    const rec = recommendSize(h, w, product.sizes);
    setRecommendedSize(rec);
    if (rec) setSelectedSize(rec);
  }

  const related = PRODUCTS.filter(p => p.id !== product.id && p.category === product.category).slice(0, 4);

  function handleAddToCart() {
    addItem(product, selectedSize, selectedColor, qty);
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2500);
  }

  return (
    <div className="min-h-screen bg-black pt-16 md:pt-20">
      <QuickView product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />

      {/* Breadcrumb */}
      <div className="border-b border-white/8">
        <div className="max-w-screen-xl mx-auto px-6 md:px-10 py-3">
          <div className="flex items-center gap-2 text-xs text-white/30">
            <Link to="/" className="hover:text-white transition-colors">Home</Link>
            <span>/</span>
            <Link to="/shop" className="hover:text-white transition-colors">Shop</Link>
            <span>/</span>
            <Link to={`/shop?category=${product.category}`} className="hover:text-white transition-colors">{product.category}</Link>
            <span>/</span>
            <span className="text-white/60">{product.name}</span>
          </div>
        </div>
      </div>

      {/* Main grid */}
      <div className="max-w-screen-xl mx-auto px-6 md:px-10 py-10 md:py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-20">

          {/* Gallery */}
          <div className="flex flex-col-reverse md:flex-row gap-4">
            {/* Thumbnails */}
            <div className="flex md:flex-col gap-3 overflow-x-auto md:overflow-visible">
              {product.images.map((img, i) => (
                <button key={i} onClick={() => setActiveImg(i)}
                  className={`flex-shrink-0 w-16 h-20 md:w-20 md:h-24 overflow-hidden border-2 transition-all ${activeImg === i ? "border-white" : "border-transparent opacity-50 hover:opacity-80"}`}>
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>

            {/* Main image */}
            <div className="flex-1 relative aspect-[3/4] overflow-hidden bg-[#111]">
              <img src={product.images[activeImg]} alt={product.name} className="w-full h-full object-cover" />
              {product.badge && (
                <span className={`absolute top-4 left-4 text-[9px] tracking-[0.15em] uppercase px-2.5 py-1 font-bold ${BADGE_STYLES[product.badge]}`}>
                  {product.badge}
                </span>
              )}
              <button onClick={() => setActiveImg(i => (i - 1 + product.images.length) % product.images.length)}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-black/60 text-white flex items-center justify-center hover:bg-black transition-colors">
                <ChevronLeft size={16} />
              </button>
              <button onClick={() => setActiveImg(i => (i + 1) % product.images.length)}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-black/60 text-white flex items-center justify-center hover:bg-black transition-colors">
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          {/* Info panel */}
          <div className="flex flex-col gap-6">
            <div>
              <p className="text-[#C9A84C] text-[10px] tracking-[0.3em] uppercase mb-2">{product.category} · {product.subcategory}</p>
              <h1 className="text-white leading-tight mb-1" style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "clamp(1.8rem, 3vw, 2.5rem)", fontWeight: 600 }}>
                {product.name}
              </h1>
              <p className="text-white/40 text-sm">{product.subtitle}</p>

              <div className="flex items-center gap-4 mt-4">
                <div className="flex items-center gap-1.5">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={12} className={i < Math.round(product.rating) ? "fill-[#C9A84C] text-[#C9A84C]" : "text-white/20"} />
                  ))}
                  <span className="text-white/40 text-xs ml-1">{product.rating} ({product.reviewCount})</span>
                </div>
                <span className="text-white/15">|</span>
                <span className={`text-xs ${product.stockCount > 10 ? "text-green-400" : product.stockCount > 0 ? "text-[#C9A84C]" : "text-red-400"}`}>
                  {product.stockCount > 10 ? "In Stock" : product.stockCount > 0 ? `Only ${product.stockCount} left` : "Out of Stock"}
                </span>
              </div>

              <div className="flex items-baseline gap-3 mt-4">
                <span className="text-white text-3xl font-bold" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
                  {formatPrice(product.price)}
                </span>
                {product.originalPrice && (
                  <span className="text-white/30 line-through text-lg">{formatPrice(product.originalPrice)}</span>
                )}
                {product.originalPrice && (
                  <span className="text-red-400 text-xs font-bold">
                    -{Math.round((1 - product.price / product.originalPrice) * 100)}%
                  </span>
                )}
              </div>
            </div>

            {/* Color */}
            <div>
              <p className="text-white/60 text-xs tracking-[0.2em] uppercase mb-3">Colour — <span className="text-white">{selectedColor}</span></p>
              <div className="flex gap-3">
                {product.colors.map(c => (
                  <button key={c.name} onClick={() => setSelectedColor(c.name)} title={c.name}
                    className={`w-8 h-8 rounded-full border-2 transition-all ${selectedColor === c.name ? "border-white scale-110" : "border-white/25 hover:border-white/60"}`}
                    style={{ background: c.hex }}
                  />
                ))}
              </div>
            </div>

            {/* Size */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <p className="text-white/60 text-xs tracking-[0.2em] uppercase">Size</p>
                <div className="flex items-center gap-3">
                  <button onClick={() => setSizeFinderOpen(v => !v)} className="flex items-center gap-1 text-xs text-white/40 hover:text-[#C9A84C] transition-colors">
                    <Sparkles size={11} /> Find My Size
                  </button>
                  <button onClick={() => setSizeGuideOpen(v => !v)} className="flex items-center gap-1 text-xs text-white/40 hover:text-white transition-colors">
                    <Ruler size={11} /> Size Guide
                  </button>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map(s => (
                  <button key={s} onClick={() => setSelectedSize(s)}
                    className={`min-w-[44px] h-11 px-2 text-xs font-semibold border transition-all relative ${selectedSize === s ? "bg-white text-black border-white" : "border-white/20 text-white/60 hover:border-white/50 hover:text-white"}`}>
                    {s}
                    {recommendedSize === s && (
                      <span className="absolute -top-1.5 -right-1.5 w-3 h-3 bg-[#C9A84C] rounded-full border border-black" title="Recommended for you" />
                    )}
                  </button>
                ))}
              </div>
              {sizeFinderOpen && (
                <div className="mt-4 p-4 bg-[#111] border border-[#C9A84C]/20">
                  <p className="text-white font-semibold mb-3 tracking-wider uppercase text-[10px] flex items-center gap-1.5">
                    <Sparkles size={11} className="text-[#C9A84C]" /> Find Your Size
                  </p>
                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <div>
                      <label className="text-white/40 text-[10px] uppercase tracking-wider block mb-1">Height (cm)</label>
                      <input type="number" value={heightCm} onChange={(e) => setHeightCm(e.target.value)} placeholder="175"
                        className="w-full bg-black border border-white/15 px-3 py-2 text-white text-xs outline-none focus:border-[#C9A84C]/50" />
                    </div>
                    <div>
                      <label className="text-white/40 text-[10px] uppercase tracking-wider block mb-1">Weight (kg)</label>
                      <input type="number" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} placeholder="70"
                        className="w-full bg-black border border-white/15 px-3 py-2 text-white text-xs outline-none focus:border-[#C9A84C]/50" />
                    </div>
                  </div>
                  <button onClick={handleFindSize} className="w-full bg-[#C9A84C] text-black text-[11px] font-bold tracking-widest uppercase py-2.5 hover:bg-white transition-colors">
                    Get Recommendation
                  </button>
                  {recommendedSize && (
                    <p className="text-[#C9A84C] text-xs mt-3 text-center">
                      Recommended size: <span className="font-bold">{recommendedSize}</span> — already selected above.
                    </p>
                  )}
                  <p className="text-white/20 text-[10px] mt-2 leading-relaxed">
                    A general estimate based on typical fit — for a precise fit, check the Size Guide.
                  </p>
                </div>
              )}
              {sizeGuideOpen && (
                <div className="mt-4 p-4 bg-[#111] border border-white/10 text-xs text-white/60">
                  <p className="text-white font-semibold mb-2 tracking-wider uppercase text-[10px]">Size Guide (cm)</p>
                  <table className="w-full text-center">
                    <thead><tr className="border-b border-white/10">{["Size", "Chest", "Waist", "Hip"].map(h => <th key={h} className="pb-2 font-normal text-white/40">{h}</th>)}</tr></thead>
                    <tbody>
                      {[["XS","86–91","71–76","89–94"],["S","91–96","76–81","94–99"],["M","96–102","81–86","99–104"],["L","102–108","86–91","104–109"],["XL","108–114","91–97","109–114"]].map(row => (
                        <tr key={row[0]} className="border-b border-white/6">{row.map((cell, i) => <td key={i} className="py-2">{cell}</td>)}</tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Qty */}
            <div className="flex items-center gap-4">
              <p className="text-white/60 text-xs tracking-[0.2em] uppercase">Qty</p>
              <div className="flex items-center border border-white/20">
                <button onClick={() => setQty(q => Math.max(1, q - 1))} className="w-10 h-10 flex items-center justify-center text-white/60 hover:text-white hover:bg-white/5 transition-colors">
                  <Minus size={13} />
                </button>
                <span className="w-10 text-center text-sm text-white font-semibold">{qty}</span>
                <button onClick={() => setQty(q => q + 1)} className="w-10 h-10 flex items-center justify-center text-white/60 hover:text-white hover:bg-white/5 transition-colors">
                  <Plus size={13} />
                </button>
              </div>
            </div>

            {/* CTA buttons */}
            <div className="flex flex-col gap-3">
              <button
                onClick={handleAddToCart}
                className={`w-full py-4 text-sm font-bold tracking-[0.15em] uppercase flex items-center justify-center gap-2 transition-all duration-300 ${
                  addedToCart ? "bg-[#C9A84C] text-black" : "bg-white text-black hover:bg-[#C9A84C]"
                }`}
              >
                <ShoppingBag size={15} /> {addedToCart ? "Added to Bag!" : "Add to Bag"}
              </button>
              <button className="w-full py-4 text-sm font-bold tracking-[0.15em] uppercase border border-white text-white hover:bg-white hover:text-black transition-all duration-300">
                Buy Now
              </button>
              <button onClick={() => toggle(product.id)}
                className={`w-full py-3.5 text-xs font-semibold tracking-widest uppercase border flex items-center justify-center gap-2 transition-all duration-300 ${wishlisted ? "border-[#C9A84C] text-[#C9A84C]" : "border-white/20 text-white/60 hover:border-white hover:text-white"}`}>
                <Heart size={13} className={wishlisted ? "fill-[#C9A84C]" : ""} />
                {wishlisted ? "Saved to Wishlist" : "Save to Wishlist"}
              </button>
            </div>

            {/* Trust badges */}
            <div className="grid grid-cols-3 gap-3 border-t border-white/8 pt-5">
              {[
                { icon: Truck, label: "Free Shipping", sub: `On orders over ${formatPrice(300)}` },
                { icon: RefreshCw, label: "30-Day Returns", sub: "Hassle-free returns" },
                { icon: Shield, label: "Authentic", sub: "Guaranteed genuine" },
              ].map(({ icon: Icon, label, sub }) => (
                <div key={label} className="text-center">
                  <Icon size={16} className="text-[#C9A84C] mx-auto mb-1.5" />
                  <p className="text-white text-[10px] font-semibold tracking-wide">{label}</p>
                  <p className="text-white/30 text-[9px] mt-0.5">{sub}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Tabs section */}
        <div className="mt-16 md:mt-20 border-t border-white/8">
          <div className="flex border-b border-white/8">
            {(["details", "specs", "reviews"] as const).map(tab => (
              <button key={tab} onClick={() => setActiveTab(tab)}
                className={`py-4 px-6 text-xs font-semibold tracking-[0.18em] uppercase border-b-2 transition-all ${activeTab === tab ? "border-white text-white" : "border-transparent text-white/35 hover:text-white/60"}`}>
                {tab === "reviews" ? `Reviews (${product.reviewCount})` : tab === "specs" ? "Specifications" : "Details"}
              </button>
            ))}
          </div>

          <div className="py-8 md:py-10 max-w-2xl">
            {activeTab === "details" && (
              <div className="text-white/60 text-sm leading-loose space-y-4">
                <p>{product.description}</p>
                <ul className="space-y-2 mt-4">
                  {["Handfinished KV monogram on interior", "Fully lined with signature satin", "Structured, architecturally-cut silhouette", "Premium YKK hardware throughout"].map(f => (
                    <li key={f} className="flex items-start gap-2">
                      <span className="text-[#C9A84C] mt-0.5">—</span> {f}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {activeTab === "specs" && (
              <div className="space-y-4">
                {[["Material", product.material], ["Fit", product.fit], ["Care", product.care], ["SKU", product.sku], ["Stock", `${product.stockCount} units available`]].map(([k, v]) => (
                  <div key={k} className="flex gap-8 border-b border-white/6 pb-4">
                    <span className="text-white/30 text-xs uppercase tracking-widest w-24 flex-shrink-0">{k}</span>
                    <span className="text-white/70 text-sm">{v}</span>
                  </div>
                ))}
              </div>
            )}
            {activeTab === "reviews" && (
              <ReviewsSection productId={product.id} rating={product.rating} reviewCount={product.reviewCount} />
            )}
          </div>
        </div>

        <CompleteTheLook productId={product.id} />
        <RecentlyViewed excludeId={product.id} />

        {/* Related */}
        {related.length > 0 && (
          <div className="mt-16 md:mt-20 pt-10 border-t border-white/8">
            <div className="flex items-end justify-between mb-10">
              <div>
                <p className="text-[#C9A84C] text-[10px] tracking-[0.35em] uppercase mb-2">You Might Also Like</p>
                <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "clamp(1.6rem, 3vw, 2.2rem)", fontWeight: 600 }}>Related Pieces</h2>
              </div>
              <Link to={`/shop?category=${product.category}`} className="hidden sm:flex items-center gap-2 text-white/50 text-xs tracking-widest uppercase hover:text-white transition-colors">
                View All <ArrowRight size={12} />
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-5 md:gap-7">
              {related.map(p => <ProductCard key={p.id} product={p} onQuickView={setQuickViewProduct} />)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
