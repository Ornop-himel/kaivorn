import { useState } from "react";
import { Link } from "react-router";
import { Heart, Eye, ShoppingBag, Star } from "lucide-react";
import { Product } from "../data/products";
import { useCart } from "../store/CartContext";
import { useWishlist } from "../store/WishlistContext";
import { formatPrice } from "../lib/currency";

interface ProductCardProps {
  product: Product;
  onQuickView?: (product: Product) => void;
  layout?: "grid" | "list";
}

const BADGE_STYLES: Record<string, string> = {
  "New": "bg-white text-black",
  "Best Seller": "bg-[#C9A84C] text-black",
  "Trending": "bg-white/10 text-white border border-white/20",
  "Sale": "bg-red-600 text-white",
};

export function ProductCard({ product, onQuickView, layout = "grid" }: ProductCardProps) {
  const [imgIdx, setImgIdx] = useState(0);
  const [hovered, setHovered] = useState(false);
  const { addItem } = useCart();
  const { toggle, isWishlisted } = useWishlist();
  const wishlisted = isWishlisted(product.id);

  function handleAddToCart(e: React.MouseEvent) {
    e.preventDefault();
    addItem(product, product.sizes[0], product.colors[0].name);
  }

  if (layout === "list") {
    return (
      <Link to={`/product/${product.id}`} className="flex gap-5 bg-[#0D0D0D] border border-white/8 hover:border-white/20 transition-all duration-300 p-4 group">
        <div className="w-32 h-40 flex-shrink-0 overflow-hidden bg-[#111]">
          <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        </div>
        <div className="flex-1 flex flex-col justify-between">
          <div>
            {product.badge && (
              <span className={`inline-block text-[9px] tracking-[0.15em] uppercase px-2 py-0.5 mb-2 ${BADGE_STYLES[product.badge]}`}>
                {product.badge}
              </span>
            )}
            <h3 className="text-white font-bold text-base">{product.name}</h3>
            <p className="text-white/40 text-xs mt-0.5">{product.subtitle}</p>
            <p className="text-white/30 text-xs mt-2 line-clamp-2">{product.description}</p>
          </div>
          <div className="flex items-center justify-between mt-3">
            <div className="flex items-center gap-2">
              <span className="text-white font-bold">{formatPrice(product.price)}</span>
              {product.originalPrice && <span className="text-white/30 line-through text-sm">{formatPrice(product.originalPrice)}</span>}
            </div>
            <button onClick={handleAddToCart} className="text-xs bg-white text-black px-4 py-2 font-bold tracking-widest uppercase hover:bg-[#C9A84C] transition-colors">
              Add to Bag
            </button>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <div
      className="group relative"
      onMouseEnter={() => { setHovered(true); setImgIdx(product.images.length > 1 ? 1 : 0); }}
      onMouseLeave={() => { setHovered(false); setImgIdx(0); }}
    >
      {/* Image */}
      <Link to={`/product/${product.id}`} className="block relative overflow-hidden bg-[#111] aspect-[3/4]">
        <img
          src={product.images[imgIdx]}
          alt={product.name}
          className="w-full h-full object-cover transition-all duration-700 group-hover:scale-105"
        />

        {/* Badge */}
        {product.badge && (
          <span className={`absolute top-3 left-3 text-[9px] tracking-[0.15em] uppercase px-2.5 py-1 font-bold ${BADGE_STYLES[product.badge]}`}>
            {product.badge}
          </span>
        )}

        {/* Hover actions */}
        <div className={`absolute inset-0 flex flex-col justify-end p-3 transition-opacity duration-300 ${hovered ? "opacity-100" : "opacity-0"}`}>
          <div className="flex gap-2">
            <button
              onClick={handleAddToCart}
              className="flex-1 bg-white text-black text-xs font-bold tracking-[0.15em] uppercase py-2.5 hover:bg-[#C9A84C] transition-colors flex items-center justify-center gap-2"
            >
              <ShoppingBag size={12} /> Add to Bag
            </button>
            <button
              onClick={e => { e.preventDefault(); onQuickView?.(product); }}
              className="w-10 bg-black/70 backdrop-blur-sm text-white hover:bg-white hover:text-black transition-colors flex items-center justify-center border border-white/20"
            >
              <Eye size={14} />
            </button>
          </div>
        </div>

        {/* Wishlist */}
        <button
          onClick={e => { e.preventDefault(); toggle(product.id); }}
          className={`absolute top-3 right-3 w-8 h-8 flex items-center justify-center transition-all duration-200 ${
            hovered || wishlisted ? "opacity-100" : "opacity-0"
          }`}
        >
          <Heart
            size={16}
            className={`transition-colors ${wishlisted ? "fill-[#C9A84C] text-[#C9A84C]" : "text-white fill-none"}`}
          />
        </button>
      </Link>

      {/* Info */}
      <div className="mt-3 px-0.5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <Link to={`/product/${product.id}`}>
              <h3 className="text-white text-sm font-semibold truncate hover:text-white/70 transition-colors">{product.name}</h3>
            </Link>
            <p className="text-white/40 text-xs mt-0.5">{product.subtitle}</p>
          </div>
          <div className="flex flex-col items-end flex-shrink-0">
            <span className="text-white text-sm font-bold">{formatPrice(product.price)}</span>
            {product.originalPrice && (
              <span className="text-white/30 text-xs line-through">{formatPrice(product.originalPrice)}</span>
            )}
          </div>
        </div>
        {/* Rating + colors */}
        <div className="flex items-center justify-between mt-2">
          <div className="flex items-center gap-1">
            {[...Array(5)].map((_, i) => (
              <Star key={i} size={9} className={i < Math.round(product.rating) ? "fill-[#C9A84C] text-[#C9A84C]" : "text-white/20"} />
            ))}
            <span className="text-white/30 text-[10px] ml-1">({product.reviewCount})</span>
          </div>
          <div className="flex items-center gap-1">
            {product.colors.map(c => (
              <span key={c.name} title={c.name}
                className="w-3 h-3 rounded-full border border-white/20"
                style={{ background: c.hex }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
