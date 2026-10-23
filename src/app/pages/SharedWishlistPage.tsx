import { useState } from "react";
import { useParams, Link } from "react-router";
import { Heart } from "lucide-react";
import { PRODUCTS, Product } from "../data/products";
import { ProductCard } from "../components/ProductCard";
import { QuickView } from "../components/QuickView";

export function SharedWishlistPage() {
  const { ids } = useParams();
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  const idList = (ids || "").split(",").filter(Boolean);
  const products = PRODUCTS.filter((p) => idList.includes(p.id));

  return (
    <div className="min-h-screen bg-black pt-16 md:pt-20">
      <QuickView product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />

      <div className="bg-[#0D0D0D] border-b border-white/8 py-10 text-center">
        <Heart size={22} className="text-[#C9A84C] mx-auto mb-3" />
        <p className="text-[#C9A84C] text-[10px] tracking-[0.35em] uppercase mb-2">Shared Wishlist</p>
        <h1 className="text-white font-bold" style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "1.8rem" }}>
          Someone shared their KAIVORN picks with you
        </h1>
      </div>

      <div className="max-w-screen-xl mx-auto px-6 md:px-10 py-10">
        {products.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-white/30 text-sm mb-4">This wishlist link looks empty or invalid.</p>
            <Link to="/shop" className="text-xs text-[#C9A84C] hover:text-white transition-colors tracking-widest uppercase">Browse KAIVORN</Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5 md:gap-6">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} onQuickView={setQuickViewProduct} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
