import { useState, useEffect } from "react";
import { X, Star, ShoppingBag, Heart, ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";
import { Link } from "react-router";
import { Product } from "../data/products";
import { useCart } from "../store/CartContext";
import { useWishlist } from "../store/WishlistContext";
import { formatPrice } from "../lib/currency";

interface QuickViewProps {
  product: Product | null;
  onClose: () => void;
}

export function QuickView({ product, onClose }: QuickViewProps) {
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [selectedColor, setSelectedColor] = useState<string>("");
  const [imgIdx, setImgIdx] = useState(0);
  const { addItem } = useCart();
  const { toggle, isWishlisted } = useWishlist();

  useEffect(() => {
    if (product) {
      setSelectedSize(product.sizes[1] ?? product.sizes[0]);
      setSelectedColor(product.colors[0].name);
      setImgIdx(0);
    }
  }, [product]);

  useEffect(() => {
    const fn = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, [onClose]);

  if (!product) return null;

  const wishlisted = isWishlisted(product.id);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />

      {/* Modal */}
      <div className="relative z-10 bg-[#0D0D0D] border border-white/10 w-full max-w-3xl max-h-[90vh] overflow-y-auto grid grid-cols-1 md:grid-cols-2">
        {/* Close */}
        <button onClick={onClose} className="absolute top-4 right-4 z-20 w-8 h-8 flex items-center justify-center text-white/60 hover:text-white transition-colors bg-black/50">
          <X size={16} />
        </button>

        {/* Image */}
        <div className="relative aspect-square md:aspect-auto bg-[#111] overflow-hidden">
          <img src={product.images[imgIdx]} alt={product.name} className="w-full h-full object-cover" />
          {product.images.length > 1 && (
            <>
              <button onClick={() => setImgIdx(i => (i - 1 + product.images.length) % product.images.length)}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 bg-black/60 text-white flex items-center justify-center hover:bg-black transition-colors">
                <ChevronLeft size={14} />
              </button>
              <button onClick={() => setImgIdx(i => (i + 1) % product.images.length)}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 bg-black/60 text-white flex items-center justify-center hover:bg-black transition-colors">
                <ChevronRight size={14} />
              </button>
            </>
          )}
          {product.badge && (
            <span className="absolute top-3 left-3 text-[9px] tracking-[0.15em] uppercase px-2.5 py-1 font-bold bg-[#C9A84C] text-black">
              {product.badge}
            </span>
          )}
        </div>

        {/* Details */}
        <div className="p-6 md:p-8 flex flex-col gap-5">
          <div>
            <p className="text-[#C9A84C] text-[10px] tracking-[0.25em] uppercase mb-1">{product.category} · {product.subcategory}</p>
            <h2 className="text-white text-xl font-bold leading-tight">{product.name}</h2>
            <p className="text-white/40 text-sm mt-0.5">{product.subtitle}</p>
            <div className="flex items-center gap-3 mt-3">
              <span className="text-white text-xl font-bold">{formatPrice(product.price)}</span>
              {product.originalPrice && <span className="text-white/30 line-through text-sm">{formatPrice(product.originalPrice)}</span>}
            </div>
            <div className="flex items-center gap-1.5 mt-2">
              {[...Array(5)].map((_, i) => (
                <Star key={i} size={10} className={i < Math.round(product.rating) ? "fill-[#C9A84C] text-[#C9A84C]" : "text-white/20"} />
              ))}
              <span className="text-white/30 text-xs ml-1">{product.rating} ({product.reviewCount} reviews)</span>
            </div>
          </div>

          {/* Color */}
          <div>
            <p className="text-white/60 text-xs tracking-[0.15em] uppercase mb-2.5">Colour — <span className="text-white">{selectedColor}</span></p>
            <div className="flex gap-2">
              {product.colors.map(c => (
                <button key={c.name} onClick={() => setSelectedColor(c.name)} title={c.name}
                  className={`w-7 h-7 rounded-full border-2 transition-all ${selectedColor === c.name ? "border-white scale-110" : "border-transparent hover:border-white/40"}`}
                  style={{ background: c.hex }}
                />
              ))}
            </div>
          </div>

          {/* Size */}
          <div>
            <p className="text-white/60 text-xs tracking-[0.15em] uppercase mb-2.5">Size</p>
            <div className="flex flex-wrap gap-2">
              {product.sizes.map(s => (
                <button key={s} onClick={() => setSelectedSize(s)}
                  className={`w-10 h-10 text-xs font-semibold border transition-all ${selectedSize === s ? "bg-white text-black border-white" : "border-white/20 text-white/60 hover:border-white/50 hover:text-white"}`}>
                  {s}
                </button>
              ))}
            </div>
          </div>

          <p className="text-white/50 text-xs leading-relaxed line-clamp-3">{product.description}</p>

          {/* Actions */}
          <div className="flex flex-col gap-3 mt-auto">
            <button
              onClick={() => { addItem(product, selectedSize, selectedColor); onClose(); }}
              disabled={!selectedSize}
              className="w-full py-3.5 bg-white text-black font-bold tracking-[0.15em] uppercase text-sm hover:bg-[#C9A84C] transition-colors flex items-center justify-center gap-2 disabled:opacity-40"
            >
              <ShoppingBag size={15} /> Add to Bag
            </button>
            <div className="flex gap-3">
              <button onClick={() => toggle(product.id)}
                className="flex-1 py-3 border border-white/20 text-white text-xs font-semibold tracking-widest uppercase hover:border-white/50 transition-colors flex items-center justify-center gap-2">
                <Heart size={13} className={wishlisted ? "fill-[#C9A84C] text-[#C9A84C]" : ""} />
                {wishlisted ? "Wishlisted" : "Wishlist"}
              </button>
              <Link to={`/product/${product.id}`} onClick={onClose}
                className="flex-1 py-3 border border-white/20 text-white text-xs font-semibold tracking-widest uppercase hover:border-white/50 transition-colors flex items-center justify-center gap-2">
                Full Details <ArrowRight size={12} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
