import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Sparkles, ArrowRight } from "lucide-react";
import { productsApi } from "../lib/api";
import { formatPrice } from "../lib/currency";

interface Suggestion {
  id: string;
  name: string;
  image?: string;
  price: number;
  reason: string;
}

export function CompleteTheLook({ productId }: { productId: string }) {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [source, setSource] = useState<"ai" | "rules">("rules");
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setFailed(false);
    productsApi
      .styleSuggestions(productId)
      .then(({ suggestions, source }) => {
        if (cancelled) return;
        setSuggestions(suggestions);
        setSource(source);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [productId]);

  // Silently disappear if the backend is unreachable or has nothing to suggest —
  // this is a nice-to-have, not something that should ever block the page.
  if (failed || (!loading && suggestions.length === 0)) return null;

  return (
    <div className="border-t border-white/8 pt-10 mt-10">
      <div className="flex items-center gap-2 mb-1">
        <Sparkles size={15} className="text-[#C9A84C]" />
        <h2 className="text-white font-bold tracking-wide" style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "1.5rem" }}>
          Complete The Look
        </h2>
      </div>
      <p className="text-white/30 text-xs mb-6">
        {source === "ai" ? "Styled by AI, just for this piece." : "Pairings picked to match category, color, and price."}
      </p>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="aspect-[4/5] bg-white/5 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {suggestions.map((s) => (
            <Link
              key={s.id}
              to={`/product/${s.id}`}
              className="group block"
            >
              <div className="aspect-[4/5] bg-[#111] overflow-hidden mb-3 relative">
                {s.image && (
                  <img
                    src={s.image}
                    alt={s.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                )}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
              </div>
              <p className="text-white text-xs font-semibold mb-1 group-hover:text-[#C9A84C] transition-colors">{s.name}</p>
              <p className="text-white/30 text-[11px] leading-snug mb-1.5">{s.reason}</p>
              <div className="flex items-center justify-between">
                <span className="text-white text-xs font-bold">{formatPrice(s.price)}</span>
                <ArrowRight size={12} className="text-white/30 group-hover:text-[#C9A84C] group-hover:translate-x-0.5 transition-all" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
