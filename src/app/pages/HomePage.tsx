import { useState, useEffect, useRef } from "react";
import { Link } from "react-router";
import { ArrowRight, Star } from "lucide-react";
import { COLLECTIONS, REVIEWS } from "../data/products";
import { useProducts } from "../lib/useProducts";
import { ProductCard } from "../components/ProductCard";
import { QuickView } from "../components/QuickView";
import { HeroCarousel, HeroSlide } from "../components/HeroCarousel";
import { Product } from "../data/products";
import heroImg from "../../imports/mintosko-Ro0PNXcpCus-unsplash.jpg";
import storeImg from "../../imports/max-harlynking-CDLBz2lPpLM-unsplash.jpg";
import fashionImg from "../../imports/fenghua-VNOu_52t1Yo-unsplash.jpg";
import kvBrandImg from "../../imports/ChatGPT_Image_Jun_5__2026__07_00_49_PM.png";
import kvLogo from "../../imports/ChatGPT_Image_Feb_21__2026__02_22_14_AM-removebg-preview.png";

function useInView(threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [threshold]);
  return { ref, visible };
}

function Section({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const { ref, visible } = useInView();
  return (
    <div ref={ref} className={`transition-all duration-700 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"} ${className}`}>
      {children}
    </div>
  );
}

const HERO_SLIDES: HeroSlide[] = [
  {
    image: heroImg,
    eyebrow: "KAIVORN · SS 2026",
    titleLines: ["Aura That", { text: "Speaks", accent: true }, "Elegance."],
    subtitle: "The new collection. Where luxury streetwear meets architectural precision.",
    primaryCta: { label: "Shop Collection", to: "/shop" },
    secondaryCta: { label: "View Lookbook", to: "/shop?category=collections" },
  },
  {
    image: storeImg,
    eyebrow: "The Flagship Edit",
    titleLines: ["Crafted For", { text: "Presence", accent: true }, "Not Noise."],
    subtitle: "Considered silhouettes built from premium wool, cashmere, and technical fabric.",
    primaryCta: { label: "Explore New In", to: "/shop?badge=New" },
    secondaryCta: { label: "Our Story", to: "/shop" },
  },
  {
    image: fashionImg,
    eyebrow: "Best Sellers",
    titleLines: ["Icons Of The", { text: "Wardrobe", accent: true }, "Reimagined."],
    subtitle: "The pieces our community keeps coming back for — reworked for this season.",
    primaryCta: { label: "Shop Best Sellers", to: "/shop?badge=Best Seller" },
  },
];

export function HomePage() {
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [reviewIdx, setReviewIdx] = useState(0);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const { products: PRODUCTS } = useProducts();
  const newArrivals = PRODUCTS.filter(p => p.badge === "New");
  const bestSellers = PRODUCTS.filter(p => p.badge === "Best Seller");
  const trending = PRODUCTS.filter(p => p.badge === "Trending");

  return (
    <div className="bg-black text-white">
      <QuickView product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />

      {/* ── 1. HERO ──────────────────────────────────────────────── */}
      <HeroCarousel slides={HERO_SLIDES} intervalMs={4000} />

      {/* ── 2. FEATURED COLLECTIONS ─────────────────────────────── */}
      <Section>
        <div className="max-w-screen-xl mx-auto px-6 md:px-10 py-24 md:py-32">
          <div className="flex items-end justify-between mb-12">
            <div>
              <p className="text-[#C9A84C] text-[10px] tracking-[0.35em] uppercase mb-2">Featured</p>
              <h2 className="text-white" style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "clamp(2rem, 5vw, 3.5rem)", fontWeight: 600 }}>
                Collections
              </h2>
            </div>
            <Link to="/shop" className="hidden sm:flex items-center gap-2 text-white/50 text-xs tracking-widest uppercase hover:text-white transition-colors">
              View All <ArrowRight size={12} />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {COLLECTIONS.map((col, i) => (
              <Link key={col.id} to={`/shop?collection=${col.id}`}
                className="relative overflow-hidden group"
                style={{ aspectRatio: i === 0 ? "3/4" : "3/4" }}
              >
                <img src={col.image} alt={col.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
                <div className="absolute bottom-0 left-0 p-6 md:p-8">
                  <p className="text-[#C9A84C] text-[10px] tracking-[0.25em] uppercase mb-1">{col.subtitle}</p>
                  <h3 className="text-white text-2xl font-bold leading-tight mb-1" style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "1.8rem" }}>
                    {col.name}
                  </h3>
                  <p className="text-white/50 text-xs leading-relaxed mb-4 max-w-xs">{col.description}</p>
                  <div className="flex items-center gap-2 text-white text-xs tracking-widest uppercase group-hover:text-[#C9A84C] transition-colors">
                    Explore {col.productCount} pieces <ArrowRight size={11} />
                  </div>
                </div>
                {/* Gold corner accent */}
                <div className="absolute top-4 right-4 w-8 h-8 border-t-2 border-r-2 border-[#C9A84C]/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </Link>
            ))}
          </div>
        </div>
      </Section>

      {/* ── 3. NEW ARRIVALS ──────────────────────────────────────── */}
      <Section>
        <div className="py-24 md:py-28 border-t border-white/6">
          <div className="max-w-screen-xl mx-auto px-6 md:px-10">
            <div className="flex items-end justify-between mb-12">
              <div>
                <p className="text-[#C9A84C] text-[10px] tracking-[0.35em] uppercase mb-2">Just Dropped</p>
                <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "clamp(2rem, 5vw, 3.5rem)", fontWeight: 600 }}>New Arrivals</h2>
              </div>
              <Link to="/shop?badge=New" className="hidden sm:flex items-center gap-2 text-white/50 text-xs tracking-widest uppercase hover:text-white transition-colors">
                Shop All <ArrowRight size={12} />
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-5 md:gap-7">
              {newArrivals.map(p => (
                <ProductCard key={p.id} product={p} onQuickView={setQuickViewProduct} />
              ))}
            </div>
          </div>
        </div>
      </Section>

      {/* ── 4. BEST SELLERS ──────────────────────────────────────── */}
      <Section>
        <div className="py-24 md:py-28 bg-[#0D0D0D]">
          <div className="max-w-screen-xl mx-auto px-6 md:px-10">
            <div className="flex items-end justify-between mb-12">
              <div>
                <p className="text-[#C9A84C] text-[10px] tracking-[0.35em] uppercase mb-2">Community Favourites</p>
                <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "clamp(2rem, 5vw, 3.5rem)", fontWeight: 600 }}>Best Sellers</h2>
              </div>
              <Link to="/shop?badge=Best+Seller" className="hidden sm:flex items-center gap-2 text-white/50 text-xs tracking-widest uppercase hover:text-white transition-colors">
                Shop All <ArrowRight size={12} />
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-2 gap-5 md:gap-7">
              {bestSellers.map((p, i) => (
                <div key={p.id} className={i === 0 ? "col-span-2 md:col-span-1" : ""}>
                  <ProductCard product={p} onQuickView={setQuickViewProduct} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </Section>

      {/* ── 5. TRENDING ──────────────────────────────────────────── */}
      <Section>
        <div className="py-24 md:py-28 border-t border-white/6">
          <div className="max-w-screen-xl mx-auto px-6 md:px-10">
            <div className="flex items-end justify-between mb-12">
              <div>
                <p className="text-[#C9A84C] text-[10px] tracking-[0.35em] uppercase mb-2">Right Now</p>
                <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "clamp(2rem, 5vw, 3.5rem)", fontWeight: 600 }}>Trending</h2>
              </div>
              <Link to="/shop?badge=Trending" className="hidden sm:flex items-center gap-2 text-white/50 text-xs tracking-widest uppercase hover:text-white transition-colors">
                Shop All <ArrowRight size={12} />
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-5 md:gap-7">
              {trending.map(p => (
                <ProductCard key={p.id} product={p} onQuickView={setQuickViewProduct} />
              ))}
            </div>
          </div>
        </div>
      </Section>

      {/* ── 6. BRAND STORY ───────────────────────────────────────── */}
      <Section>
        <div className="py-24 md:py-32 bg-[#0D0D0D]">
          <div className="max-w-screen-xl mx-auto px-6 md:px-10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-20 items-center">
              {/* Images */}
              <div className="relative">
                <div className="aspect-[4/5] overflow-hidden">
                  <img src={storeImg} alt="KAIVORN store interior" className="w-full h-full object-cover" />
                </div>
                <div className="absolute -bottom-6 -right-4 md:-right-8 w-2/5 aspect-square overflow-hidden border-4 border-black">
                  <img src={fashionImg} alt="KAIVORN fashion" className="w-full h-full object-cover" />
                </div>
                {/* Gold accent line */}
                <div className="absolute -left-4 top-10 w-px h-24 bg-[#C9A84C]" />
              </div>

              {/* Text */}
              <div className="md:pl-6 pt-8 md:pt-0">
                <p className="text-[#C9A84C] text-[10px] tracking-[0.35em] uppercase mb-4">Our Story</p>
                <h2 className="mb-6" style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "clamp(2.2rem, 5vw, 3.5rem)", fontWeight: 600, lineHeight: 1.05 }}>
                  Forged in the<br />
                  <em>intersection</em> of<br />
                  street and luxury.
                </h2>
                <p className="text-white/50 text-sm leading-loose mb-5">
                  KAIVORN was born from a singular conviction: that the most powerful garments exist at the edge — where the precision of haute couture meets the freedom of streetwear.
                </p>
                <p className="text-white/50 text-sm leading-loose mb-8">
                  Every piece is an act of intention. We work with legacy mills in Italy and Japan, pairing their extraordinary fabrics with a design language shaped by architecture, minimal art, and the quiet confidence of those who move through the world on their own terms.
                </p>
                <div className="flex flex-wrap gap-10 mb-10">
                  {[["2018", "Founded"], ["43", "Countries"], ["100%", "Ethical"], ["12", "Collections"]].map(([val, label]) => (
                    <div key={label}>
                      <p className="text-2xl font-bold text-white" style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "2rem" }}>{val}</p>
                      <p className="text-white/30 text-xs tracking-[0.2em] uppercase mt-0.5">{label}</p>
                    </div>
                  ))}
                </div>
                <Link to="/shop" className="inline-flex items-center gap-3 border border-white/30 text-white px-7 py-3.5 text-xs font-bold tracking-[0.2em] uppercase hover:bg-white hover:text-black transition-all duration-300">
                  Discover More <ArrowRight size={12} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </Section>

      {/* ── 7. BRAND IDENTITY / KV ───────────────────────────────── */}
      <Section>
        <div className="py-20 md:py-28 overflow-hidden relative">
          <div className="absolute inset-0 flex items-center justify-center opacity-5">
            <img src={kvLogo} alt="" className="w-[600px] object-contain" />
          </div>
          <div className="max-w-screen-xl mx-auto px-6 md:px-10 relative z-10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
              <div>
                <p className="text-[#C9A84C] text-[10px] tracking-[0.35em] uppercase mb-4">The Monogram</p>
                <h2 className="mb-5" style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "clamp(2rem, 5vw, 3.5rem)", fontWeight: 600 }}>
                  The KV Mark.<br />A Symbol of Craft.
                </h2>
                <p className="text-white/50 text-sm leading-loose mb-8">
                  The KAIVORN monogram is hand-finished on every piece — woven into linings, embossed on hardware, and stitched into collar labels. It is our promise of provenance.
                </p>
                <div className="grid grid-cols-2 gap-4">
                  {["Italian Fabrics", "Japanese Mills", "Ethical Production", "KV Monogram"].map(item => (
                    <div key={item} className="flex items-center gap-2.5 text-white/60 text-xs tracking-wider">
                      <span className="w-4 h-px bg-[#C9A84C] flex-shrink-0" />
                      {item}
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex justify-center">
                <div className="relative">
                  <img src={kvBrandImg} alt="KAIVORN brand identity sheet" className="w-full max-w-sm object-contain rounded" />
                  <div className="absolute -inset-4 border border-[#C9A84C]/20 -z-10" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </Section>

      {/* ── 8. REVIEWS ──────────────────────────────────────────── */}
      <Section>
        <div className="py-24 md:py-32 bg-[#0D0D0D] border-t border-white/6">
          <div className="max-w-screen-xl mx-auto px-6 md:px-10">
            <div className="text-center mb-14">
              <p className="text-[#C9A84C] text-[10px] tracking-[0.35em] uppercase mb-2">Testimonials</p>
              <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "clamp(2rem, 5vw, 3.5rem)", fontWeight: 600 }}>
                What Our Clients Say
              </h2>
              <div className="flex justify-center items-center gap-1 mt-4">
                {[...Array(5)].map((_, i) => <Star key={i} size={14} className="fill-[#C9A84C] text-[#C9A84C]" />)}
                <span className="text-white/40 text-xs ml-2">4.9 · 1,400+ reviews</span>
              </div>
            </div>

            {/* Review cards grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
              {REVIEWS.slice(0, 3).map(r => (
                <div key={r.id} className="bg-black border border-white/8 p-7 relative">
                  <div className="flex items-center gap-1 mb-4">
                    {[...Array(r.rating)].map((_, i) => <Star key={i} size={11} className="fill-[#C9A84C] text-[#C9A84C]" />)}
                  </div>
                  <p className="text-white/70 text-sm leading-relaxed mb-6 italic" style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "1rem" }}>
                    "{r.text}"
                  </p>
                  <div className="flex items-center gap-3 border-t border-white/8 pt-5">
                    <div className="w-9 h-9 bg-[#C9A84C]/20 border border-[#C9A84C]/30 flex items-center justify-center text-[#C9A84C] text-xs font-bold">
                      {r.avatar}
                    </div>
                    <div>
                      <p className="text-white text-xs font-semibold">{r.name}</p>
                      <p className="text-white/30 text-[10px] tracking-wider">{r.product} · {r.date}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Remaining 2 reviews side-scrollable on mobile */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {REVIEWS.slice(3).map(r => (
                <div key={r.id} className="bg-black border border-white/8 p-7">
                  <div className="flex items-center gap-1 mb-4">
                    {[...Array(r.rating)].map((_, i) => <Star key={i} size={11} className="fill-[#C9A84C] text-[#C9A84C]" />)}
                  </div>
                  <p className="text-white/70 text-sm leading-relaxed mb-6 italic" style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "1rem" }}>
                    "{r.text}"
                  </p>
                  <div className="flex items-center gap-3 border-t border-white/8 pt-5">
                    <div className="w-9 h-9 bg-[#C9A84C]/20 border border-[#C9A84C]/30 flex items-center justify-center text-[#C9A84C] text-xs font-bold">
                      {r.avatar}
                    </div>
                    <div>
                      <p className="text-white text-xs font-semibold">{r.name}</p>
                      <p className="text-white/30 text-[10px] tracking-wider">{r.product} · {r.date}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Section>

      {/* ── 9. NEWSLETTER ───────────────────────────────────────── */}
      <Section>
        <div className="relative py-32 overflow-hidden">
          <div className="absolute inset-0">
            <img src={storeImg} alt="" className="w-full h-full object-cover opacity-20" />
            <div className="absolute inset-0 bg-black/60" />
          </div>
          <div className="relative z-10 max-w-2xl mx-auto px-6 text-center">
            <img src={kvLogo} alt="KV" className="h-20 w-auto object-contain mx-auto mb-8 opacity-80" />
            <p className="text-[#C9A84C] text-[10px] tracking-[0.35em] uppercase mb-3">Exclusive Access</p>
            <h2 className="text-white mb-4" style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "clamp(2.2rem, 6vw, 3.5rem)", fontWeight: 600 }}>
              Enter the Circle
            </h2>
            <p className="text-white/40 text-sm leading-relaxed mb-10 max-w-sm mx-auto">
              Private drops, curated edits, and first access to limited pieces. For those who appreciate the exceptional.
            </p>
            {subscribed ? (
              <p className="text-[#C9A84C] tracking-[0.2em] uppercase text-sm">Welcome to the circle.</p>
            ) : (
              <form onSubmit={e => { e.preventDefault(); if (newsletterEmail) setSubscribed(true); }} className="flex flex-col sm:flex-row gap-3 justify-center">
                <input
                  type="email"
                  value={newsletterEmail}
                  onChange={e => setNewsletterEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="bg-white/5 border border-white/20 text-white placeholder-white/30 px-6 py-4 text-sm outline-none focus:border-[#C9A84C]/50 transition-colors w-full sm:w-72"
                  style={{ fontFamily: "'Jost', sans-serif" }}
                />
                <button type="submit" className="bg-[#C9A84C] text-black px-8 py-4 text-xs font-bold tracking-[0.2em] uppercase hover:bg-white transition-colors whitespace-nowrap">
                  Join Now
                </button>
              </form>
            )}
            <p className="text-white/20 text-[10px] mt-5 tracking-wider">No spam. Unsubscribe anytime. By subscribing you agree to our privacy policy.</p>
          </div>
        </div>
      </Section>
    </div>
  );
}
