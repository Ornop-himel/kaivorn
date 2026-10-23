import { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "react-router";
import { Search, SlidersHorizontal, X, Grid3X3, List, ChevronDown, ChevronUp } from "lucide-react";
import { Product } from "../data/products";
import { useProducts } from "../lib/useProducts";
import { ProductCard } from "../components/ProductCard";
import { QuickView } from "../components/QuickView";

const CATEGORIES = ["All", "Outerwear", "Knitwear", "Suiting", "Streetwear", "Bottoms", "Tops"];
const SIZES = ["XS", "S", "M", "L", "XL", "XXL", "28", "30", "32", "34", "36", "38"];
const COLORS_FILTER = [
  { name: "Black", hex: "#000000" }, { name: "White", hex: "#FFFFFF" }, { name: "Charcoal", hex: "#1A1A1A" },
  { name: "Ivory", hex: "#F5F0E8" }, { name: "Camel", hex: "#C19A6B" }, { name: "Navy", hex: "#1B2A4A" },
  { name: "Olive", hex: "#4A4A2A" }, { name: "Stone", hex: "#8A8A7A" },
];
const SORT_OPTIONS = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "newest", label: "Newest" },
  { value: "rating", label: "Highest Rated" },
];

function FilterSection({ title, children, defaultOpen = true }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-white/8 pb-5 mb-5">
      <button onClick={() => setOpen(o => !o)} className="flex items-center justify-between w-full text-left mb-4">
        <span className="text-white text-xs font-bold tracking-[0.18em] uppercase">{title}</span>
        {open ? <ChevronUp size={13} className="text-white/40" /> : <ChevronDown size={13} className="text-white/40" />}
      </button>
      {open && children}
    </div>
  );
}

export function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [layout, setLayout] = useState<"grid" | "list">("grid");
  const [sortBy, setSortBy] = useState("featured");
  const [searchQ, setSearchQ] = useState(searchParams.get("q") || "");

  // Filter state
  const [selectedCat, setSelectedCat] = useState(searchParams.get("category") || "All");
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 1000]);
  const [selectedBadge, setSelectedBadge] = useState(searchParams.get("badge") || "");

  // Re-sync filters whenever the URL's query params change (e.g. clicking a nav link
  // like "New Arrivals" while already on /shop doesn't remount this component, so we
  // can't rely on useState's initial value alone — it would keep the stale filters).
  useEffect(() => {
    setSelectedCat(searchParams.get("category") || "All");
    setSelectedBadge(searchParams.get("badge") || "");
    setSearchQ(searchParams.get("q") || "");
  }, [searchParams]);

  const { products: PRODUCTS, loading: productsLoading } = useProducts();

  const filtered = useMemo(() => {
    let ps = [...PRODUCTS];
    if (searchQ) ps = ps.filter(p => p.name.toLowerCase().includes(searchQ.toLowerCase()) || p.category.toLowerCase().includes(searchQ.toLowerCase()));
    if (selectedCat !== "All") ps = ps.filter(p => p.category === selectedCat);
    if (selectedBadge) ps = ps.filter(p => p.badge === selectedBadge);
    if (selectedSizes.length) ps = ps.filter(p => p.sizes.some(s => selectedSizes.includes(s)));
    if (selectedColors.length) ps = ps.filter(p => p.colors.some(c => selectedColors.includes(c.name)));
    ps = ps.filter(p => p.price >= priceRange[0] && p.price <= priceRange[1]);

    if (sortBy === "price-asc") ps.sort((a, b) => a.price - b.price);
    else if (sortBy === "price-desc") ps.sort((a, b) => b.price - a.price);
    else if (sortBy === "rating") ps.sort((a, b) => b.rating - a.rating);
    else if (sortBy === "newest") ps.sort((a, b) => (a.badge === "New" ? -1 : 1));
    return ps;
  }, [PRODUCTS, searchQ, selectedCat, selectedBadge, selectedSizes, selectedColors, priceRange, sortBy]);

  function toggleSize(s: string) {
    setSelectedSizes(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]);
  }
  function toggleColor(c: string) {
    setSelectedColors(prev => prev.includes(c) ? prev.filter(x => x !== c) : [...prev, c]);
  }
  function clearFilters() {
    setSelectedCat("All"); setSelectedSizes([]); setSelectedColors([]); setPriceRange([0, 1000]); setSelectedBadge(""); setSearchQ("");
  }

  const hasFilters = selectedCat !== "All" || selectedSizes.length > 0 || selectedColors.length > 0 || selectedBadge || searchQ;

  const Sidebar = () => (
    <aside className="w-full">
      {/* Search */}
      <div className="relative mb-6">
        <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
        <input
          type="text"
          placeholder="Search products..."
          value={searchQ}
          onChange={e => setSearchQ(e.target.value)}
          className="w-full bg-[#111] border border-white/10 pl-9 pr-4 py-2.5 text-white text-xs placeholder-white/25 outline-none focus:border-white/25 transition-colors"
          style={{ fontFamily: "'Jost', sans-serif" }}
        />
      </div>

      <FilterSection title="Category">
        <div className="flex flex-col gap-1.5">
          {CATEGORIES.map(cat => (
            <button key={cat} onClick={() => setSelectedCat(cat)}
              className={`text-left text-xs py-1 px-2 transition-colors ${selectedCat === cat ? "text-white bg-white/8" : "text-white/40 hover:text-white"}`}
              style={{ fontFamily: "'Jost', sans-serif" }}
            >
              {cat}
            </button>
          ))}
        </div>
      </FilterSection>

      <FilterSection title="Size">
        <div className="flex flex-wrap gap-2">
          {SIZES.map(s => (
            <button key={s} onClick={() => toggleSize(s)}
              className={`w-10 h-9 text-xs border transition-all ${selectedSizes.includes(s) ? "bg-white text-black border-white" : "border-white/15 text-white/50 hover:border-white/40 hover:text-white"}`}>
              {s}
            </button>
          ))}
        </div>
      </FilterSection>

      <FilterSection title="Colour">
        <div className="flex flex-wrap gap-2.5">
          {COLORS_FILTER.map(c => (
            <button key={c.name} onClick={() => toggleColor(c.name)} title={c.name}
              className={`w-7 h-7 rounded-full border-2 transition-all ${selectedColors.includes(c.name) ? "border-[#C9A84C] scale-110" : "border-white/20 hover:border-white/50"}`}
              style={{ background: c.hex }}
            />
          ))}
        </div>
      </FilterSection>

      <FilterSection title="Price Range">
        <div className="px-1">
          <div className="flex justify-between text-xs text-white/40 mb-3">
            <span>${priceRange[0]}</span>
            <span>${priceRange[1]}</span>
          </div>
          <input type="range" min={0} max={1000} value={priceRange[1]}
            onChange={e => setPriceRange([priceRange[0], Number(e.target.value)])}
            className="w-full accent-[#C9A84C]"
          />
        </div>
      </FilterSection>

      {hasFilters && (
        <button onClick={clearFilters} className="flex items-center gap-2 text-xs text-white/40 hover:text-white transition-colors mt-2">
          <X size={11} /> Clear all filters
        </button>
      )}
    </aside>
  );

  return (
    <div className="min-h-screen bg-black pt-20">
      <QuickView product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />

      {/* Hero band */}
      <div className="bg-[#0D0D0D] border-b border-white/8">
        <div className="max-w-screen-xl mx-auto px-6 md:px-10 py-12 md:py-16">
          <p className="text-[#C9A84C] text-[10px] tracking-[0.35em] uppercase mb-2">KAIVORN</p>
          <h1 className="text-white" style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "clamp(2rem, 5vw, 4rem)", fontWeight: 600 }}>
            {selectedBadge || selectedCat !== "All" ? (selectedBadge || selectedCat) : "The Collection"}
          </h1>
          <p className="text-white/30 text-sm mt-2">{filtered.length} pieces</p>
        </div>
      </div>

      {/* Category tabs */}
      <div className="border-b border-white/8 overflow-x-auto">
        <div className="max-w-screen-xl mx-auto px-6 md:px-10">
          <div className="flex gap-8 py-0">
            {CATEGORIES.map(cat => (
              <button key={cat} onClick={() => setSelectedCat(cat)}
                className={`py-4 text-xs font-semibold tracking-[0.15em] uppercase whitespace-nowrap border-b-2 transition-all ${selectedCat === cat ? "border-white text-white" : "border-transparent text-white/35 hover:text-white/70"}`}>
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-screen-xl mx-auto px-6 md:px-10 py-10">
        <div className="flex gap-10">
          {/* Desktop sidebar */}
          <div className="hidden lg:block w-56 flex-shrink-0">
            <Sidebar />
          </div>

          {/* Product grid */}
          <div className="flex-1 min-w-0">
            {/* Toolbar */}
            <div className="flex items-center justify-between mb-8 pb-5 border-b border-white/8">
              <div className="flex items-center gap-4">
                <button onClick={() => setFiltersOpen(v => !v)}
                  className="lg:hidden flex items-center gap-2 text-xs text-white/60 border border-white/15 px-3 py-2 hover:border-white/35 transition-colors">
                  <SlidersHorizontal size={13} /> Filters {hasFilters && `(${[selectedSizes, selectedColors].flat().length})`}
                </button>
                <span className="text-white/30 text-xs hidden sm:block">{filtered.length} results</span>
              </div>
              <div className="flex items-center gap-4">
                {/* Sort */}
                <div className="relative">
                  <select
                    value={sortBy}
                    onChange={e => setSortBy(e.target.value)}
                    className="appearance-none bg-transparent text-white/60 text-xs border border-white/15 pl-3 pr-8 py-2 outline-none hover:border-white/30 transition-colors cursor-pointer"
                    style={{ fontFamily: "'Jost', sans-serif" }}
                  >
                    {SORT_OPTIONS.map(o => <option key={o.value} value={o.value} className="bg-black text-white">{o.label}</option>)}
                  </select>
                  <ChevronDown size={12} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/40 pointer-events-none" />
                </div>
                {/* Layout toggle */}
                <div className="flex border border-white/15">
                  <button onClick={() => setLayout("grid")} className={`p-2 transition-colors ${layout === "grid" ? "bg-white text-black" : "text-white/40 hover:text-white"}`}>
                    <Grid3X3 size={13} />
                  </button>
                  <button onClick={() => setLayout("list")} className={`p-2 transition-colors ${layout === "list" ? "bg-white text-black" : "text-white/40 hover:text-white"}`}>
                    <List size={13} />
                  </button>
                </div>
              </div>
            </div>

            {/* Active filters */}
            {hasFilters && (
              <div className="flex flex-wrap gap-2 mb-6">
                {selectedCat !== "All" && <span className="flex items-center gap-1.5 text-xs bg-white/8 text-white px-3 py-1.5 border border-white/15">{selectedCat} <button onClick={() => setSelectedCat("All")}><X size={10} /></button></span>}
                {selectedBadge && <span className="flex items-center gap-1.5 text-xs bg-white/8 text-white px-3 py-1.5 border border-white/15">{selectedBadge} <button onClick={() => setSelectedBadge("")}><X size={10} /></button></span>}
                {selectedSizes.map(s => <span key={s} className="flex items-center gap-1.5 text-xs bg-white/8 text-white px-3 py-1.5 border border-white/15">Size {s} <button onClick={() => toggleSize(s)}><X size={10} /></button></span>)}
                {selectedColors.map(c => <span key={c} className="flex items-center gap-1.5 text-xs bg-white/8 text-white px-3 py-1.5 border border-white/15">{c} <button onClick={() => toggleColor(c)}><X size={10} /></button></span>)}
              </div>
            )}

            {filtered.length === 0 ? (
              <div className="text-center py-24">
                <p className="text-white/20 text-4xl mb-4">—</p>
                <p className="text-white/40 text-sm">No products match your filters.</p>
                <button onClick={clearFilters} className="mt-4 text-xs text-[#C9A84C] hover:text-white transition-colors tracking-widest uppercase">Clear filters</button>
              </div>
            ) : layout === "grid" ? (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-5 md:gap-7">
                {filtered.map(p => <ProductCard key={p.id} product={p} onQuickView={setQuickViewProduct} />)}
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {filtered.map(p => <ProductCard key={p.id} product={p} onQuickView={setQuickViewProduct} layout="list" />)}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile filter drawer */}
      {filtersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/70" onClick={() => setFiltersOpen(false)} />
          <div className="absolute right-0 top-0 bottom-0 w-80 bg-[#0D0D0D] border-l border-white/10 p-6 overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <span className="text-white font-bold text-sm tracking-widest uppercase">Filters</span>
              <button onClick={() => setFiltersOpen(false)}><X size={18} className="text-white/60" /></button>
            </div>
            <Sidebar />
          </div>
        </div>
      )}
    </div>
  );
}
