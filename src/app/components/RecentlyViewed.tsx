import { Link } from "react-router";
import { Clock } from "lucide-react";
import { useProducts } from "../lib/useProducts";
import { useRecentlyViewedIds } from "../lib/recentlyViewed";
import { formatPrice } from "../lib/currency";

export function RecentlyViewed({ excludeId }: { excludeId?: string }) {
  const ids = useRecentlyViewedIds(excludeId);
  const { products } = useProducts();

  const items = ids
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))
    .slice(0, 6);

  if (items.length === 0) return null;

  return (
    <div className="border-t border-white/8 pt-10 mt-10">
      <div className="flex items-center gap-2 mb-6">
        <Clock size={14} className="text-white/30" />
        <h2 className="text-white font-bold tracking-wide" style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "1.3rem" }}>
          Recently Viewed
        </h2>
      </div>
      <div className="flex gap-4 overflow-x-auto pb-2">
        {items.map((p) => (
          <Link key={p.id} to={`/product/${p.id}`} className="group flex-shrink-0 w-32 md:w-40">
            <div className="aspect-[4/5] bg-[#111] overflow-hidden mb-2">
              <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
            </div>
            <p className="text-white text-xs font-semibold truncate group-hover:text-[#C9A84C] transition-colors">{p.name}</p>
            <p className="text-white/40 text-[11px]">{formatPrice(p.price)}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
