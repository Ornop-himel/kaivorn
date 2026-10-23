import { useState, useEffect } from "react";
import { X, Plus, Trash2, AlertTriangle } from "lucide-react";
import { productsApi, ApiProduct, ApiError } from "../lib/api";

const CATEGORIES = ["Outerwear", "Knitwear", "Suiting", "Streetwear", "Bottoms", "Tops"];
const BADGES = ["", "New", "Best Seller", "Trending", "Sale"];

interface ProductFormModalProps {
  product?: ApiProduct | null; // pass an existing product to edit, omit/null to create
  onClose: () => void;
  onSaved: (product: ApiProduct) => void;
}

function slugify(name: string) {
  return (
    "kv-" +
    name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")
      .slice(0, 40) +
    "-" +
    Math.floor(Math.random() * 900 + 100)
  );
}

export function ProductFormModal({ product, onClose, onSaved }: ProductFormModalProps) {
  const isEdit = !!product;
  const [name, setName] = useState(product?.name || "");
  const [subtitle, setSubtitle] = useState(product?.subtitle || "");
  const [price, setPrice] = useState(product?.price?.toString() || "");
  const [originalPrice, setOriginalPrice] = useState(product?.originalPrice?.toString() || "");
  const [category, setCategory] = useState(product?.category || CATEGORIES[0]);
  const [subcategory, setSubcategory] = useState(product?.subcategory || "");
  const [badge, setBadge] = useState(product?.badge || "");
  const [sku, setSku] = useState(product?.sku || "");
  const [stockCount, setStockCount] = useState(product?.stockCount?.toString() || "0");
  const [description, setDescription] = useState(product?.description || "");
  const [material, setMaterial] = useState(product?.material || "");
  const [fit, setFit] = useState(product?.fit || "");
  const [care, setCare] = useState(product?.care || "");
  const [images, setImages] = useState<string[]>(product?.images?.length ? product.images : [""]);
  const [sizes, setSizes] = useState<string[]>(product?.sizes?.length ? product.sizes : ["S", "M", "L"]);
  const [colors, setColors] = useState<{ name: string; hex: string }[]>(
    product?.colors?.length ? product.colors : [{ name: "Black", hex: "#000000" }]
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  function updateImage(i: number, v: string) {
    setImages((prev) => prev.map((img, idx) => (idx === i ? v : img)));
  }
  function addImageField() {
    setImages((prev) => [...prev, ""]);
  }
  function removeImageField(i: number) {
    setImages((prev) => prev.filter((_, idx) => idx !== i));
  }

  function toggleSize(s: string) {
    setSizes((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));
  }

  function updateColor(i: number, field: "name" | "hex", v: string) {
    setColors((prev) => prev.map((c, idx) => (idx === i ? { ...c, [field]: v } : c)));
  }
  function addColorField() {
    setColors((prev) => [...prev, { name: "", hex: "#000000" }]);
  }
  function removeColorField(i: number) {
    setColors((prev) => prev.filter((_, idx) => idx !== i));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!name.trim() || !price) {
      setError("Name and price are required.");
      return;
    }
    const cleanImages = images.map((i) => i.trim()).filter(Boolean);
    const cleanColors = colors.filter((c) => c.name.trim());

    setSubmitting(true);
    try {
      const payload: Partial<ApiProduct> = {
        name: name.trim(),
        subtitle: subtitle.trim() || undefined,
        price: Number(price),
        originalPrice: originalPrice ? Number(originalPrice) : undefined,
        category,
        subcategory: subcategory.trim() || undefined,
        badge: (badge || undefined) as ApiProduct["badge"],
        sku: sku.trim() || undefined,
        stockCount: Number(stockCount) || 0,
        inStock: (Number(stockCount) || 0) > 0,
        description: description.trim(),
        material: material.trim(),
        fit: fit.trim(),
        care: care.trim(),
        images: cleanImages.length ? cleanImages : ["https://images.unsplash.com/photo-1603189343302-e603f7add05a?w=800&h=1000&fit=crop&auto=format"],
        sizes,
        colors: cleanColors.length ? cleanColors : [{ name: "Black", hex: "#000000" }],
      };

      let saved: ApiProduct;
      if (isEdit && product) {
        const res = await productsApi.update(product.id, payload);
        saved = res.product;
      } else {
        const res = await productsApi.create({ ...payload, id: slugify(name) });
        saved = res.product;
      }
      onSaved(saved);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not save product — is the backend running?");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/80" onClick={onClose} />
      <div className="relative bg-[#0D0D0D] border border-white/10 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-5 border-b border-white/8 sticky top-0 bg-[#0D0D0D] z-10">
          <h2 className="text-white font-bold" style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "1.4rem" }}>
            {isEdit ? "Edit Product" : "Add New Product"}
          </h2>
          <button onClick={onClose} className="text-white/40 hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="text-white/40 text-[11px] tracking-[0.15em] uppercase block mb-1.5">Product Name *</label>
              <input value={name} onChange={(e) => setName(e.target.value)} required
                className="w-full bg-[#111] border border-white/10 px-3.5 py-2.5 text-white text-sm outline-none focus:border-[#C9A84C]/50 transition-colors" />
            </div>
            <div className="col-span-2">
              <label className="text-white/40 text-[11px] tracking-[0.15em] uppercase block mb-1.5">Subtitle</label>
              <input value={subtitle} onChange={(e) => setSubtitle(e.target.value)} placeholder="e.g. Premium Wool Blend"
                className="w-full bg-[#111] border border-white/10 px-3.5 py-2.5 text-white text-sm outline-none focus:border-[#C9A84C]/50 transition-colors" />
            </div>

            <div>
              <label className="text-white/40 text-[11px] tracking-[0.15em] uppercase block mb-1.5">Base Price (USD) *</label>
              <p className="text-white/25 text-[10px] mb-1.5 -mt-1">Stored as a base value; shown to customers in Taka (auto-converted), or Dollars for international orders.</p>
              <input type="number" min="0" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} required
                className="w-full bg-[#111] border border-white/10 px-3.5 py-2.5 text-white text-sm outline-none focus:border-[#C9A84C]/50 transition-colors" />
            </div>
            <div>
              <label className="text-white/40 text-[11px] tracking-[0.15em] uppercase block mb-1.5">Original Price (optional)</label>
              <input type="number" min="0" step="0.01" value={originalPrice} onChange={(e) => setOriginalPrice(e.target.value)}
                className="w-full bg-[#111] border border-white/10 px-3.5 py-2.5 text-white text-sm outline-none focus:border-[#C9A84C]/50 transition-colors" />
            </div>

            <div>
              <label className="text-white/40 text-[11px] tracking-[0.15em] uppercase block mb-1.5">Category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-[#111] border border-white/10 px-3.5 py-2.5 text-white text-sm outline-none focus:border-[#C9A84C]/50 transition-colors">
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="text-white/40 text-[11px] tracking-[0.15em] uppercase block mb-1.5">Subcategory</label>
              <input value={subcategory} onChange={(e) => setSubcategory(e.target.value)} placeholder="e.g. Coats"
                className="w-full bg-[#111] border border-white/10 px-3.5 py-2.5 text-white text-sm outline-none focus:border-[#C9A84C]/50 transition-colors" />
            </div>

            <div>
              <label className="text-white/40 text-[11px] tracking-[0.15em] uppercase block mb-1.5">Badge</label>
              <select value={badge} onChange={(e) => setBadge(e.target.value)}
                className="w-full bg-[#111] border border-white/10 px-3.5 py-2.5 text-white text-sm outline-none focus:border-[#C9A84C]/50 transition-colors">
                {BADGES.map((b) => <option key={b} value={b}>{b || "None"}</option>)}
              </select>
            </div>
            <div>
              <label className="text-white/40 text-[11px] tracking-[0.15em] uppercase block mb-1.5">Stock Count</label>
              <input type="number" min="0" value={stockCount} onChange={(e) => setStockCount(e.target.value)}
                className="w-full bg-[#111] border border-white/10 px-3.5 py-2.5 text-white text-sm outline-none focus:border-[#C9A84C]/50 transition-colors" />
            </div>

            <div className="col-span-2">
              <label className="text-white/40 text-[11px] tracking-[0.15em] uppercase block mb-1.5">SKU</label>
              <input value={sku} onChange={(e) => setSku(e.target.value)} placeholder="e.g. KV-OC-009-BLK"
                className="w-full bg-[#111] border border-white/10 px-3.5 py-2.5 text-white text-sm outline-none focus:border-[#C9A84C]/50 transition-colors" />
            </div>
          </div>

          {/* Images */}
          <div>
            <label className="text-white/40 text-[11px] tracking-[0.15em] uppercase block mb-1.5">Image URLs</label>
            <div className="space-y-2">
              {images.map((img, i) => (
                <div key={i} className="flex gap-2">
                  <input value={img} onChange={(e) => updateImage(i, e.target.value)} placeholder="https://..."
                    className="flex-1 bg-[#111] border border-white/10 px-3.5 py-2.5 text-white text-xs outline-none focus:border-[#C9A84C]/50 transition-colors" />
                  {images.length > 1 && (
                    <button type="button" onClick={() => removeImageField(i)} className="text-white/30 hover:text-red-400 transition-colors px-2">
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              ))}
              <button type="button" onClick={addImageField} className="flex items-center gap-1.5 text-[11px] text-[#C9A84C] hover:text-white transition-colors tracking-widest uppercase">
                <Plus size={12} /> Add Image URL
              </button>
            </div>
          </div>

          {/* Sizes */}
          <div>
            <label className="text-white/40 text-[11px] tracking-[0.15em] uppercase block mb-2">Available Sizes</label>
            <div className="flex flex-wrap gap-2">
              {["XS", "S", "M", "L", "XL", "XXL", "28", "30", "32", "34", "36", "38"].map((s) => (
                <button key={s} type="button" onClick={() => toggleSize(s)}
                  className={`w-10 h-9 text-xs border transition-all ${sizes.includes(s) ? "bg-white text-black border-white" : "border-white/15 text-white/50 hover:border-white/40"}`}>
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Colors */}
          <div>
            <label className="text-white/40 text-[11px] tracking-[0.15em] uppercase block mb-2">Colors</label>
            <div className="space-y-2">
              {colors.map((c, i) => (
                <div key={i} className="flex gap-2 items-center">
                  <input type="color" value={c.hex} onChange={(e) => updateColor(i, "hex", e.target.value)}
                    className="w-9 h-9 bg-[#111] border border-white/10 cursor-pointer" />
                  <input value={c.name} onChange={(e) => updateColor(i, "name", e.target.value)} placeholder="Color name"
                    className="flex-1 bg-[#111] border border-white/10 px-3.5 py-2 text-white text-xs outline-none focus:border-[#C9A84C]/50 transition-colors" />
                  {colors.length > 1 && (
                    <button type="button" onClick={() => removeColorField(i)} className="text-white/30 hover:text-red-400 transition-colors px-1">
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              ))}
              <button type="button" onClick={addColorField} className="flex items-center gap-1.5 text-[11px] text-[#C9A84C] hover:text-white transition-colors tracking-widest uppercase">
                <Plus size={12} /> Add Color
              </button>
            </div>
          </div>

          <div>
            <label className="text-white/40 text-[11px] tracking-[0.15em] uppercase block mb-1.5">Description</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3}
              className="w-full bg-[#111] border border-white/10 px-3.5 py-2.5 text-white text-sm outline-none focus:border-[#C9A84C]/50 transition-colors resize-none" />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="text-white/40 text-[11px] tracking-[0.15em] uppercase block mb-1.5">Material</label>
              <input value={material} onChange={(e) => setMaterial(e.target.value)}
                className="w-full bg-[#111] border border-white/10 px-3.5 py-2.5 text-white text-xs outline-none focus:border-[#C9A84C]/50 transition-colors" />
            </div>
            <div>
              <label className="text-white/40 text-[11px] tracking-[0.15em] uppercase block mb-1.5">Fit</label>
              <input value={fit} onChange={(e) => setFit(e.target.value)}
                className="w-full bg-[#111] border border-white/10 px-3.5 py-2.5 text-white text-xs outline-none focus:border-[#C9A84C]/50 transition-colors" />
            </div>
            <div>
              <label className="text-white/40 text-[11px] tracking-[0.15em] uppercase block mb-1.5">Care</label>
              <input value={care} onChange={(e) => setCare(e.target.value)}
                className="w-full bg-[#111] border border-white/10 px-3.5 py-2.5 text-white text-xs outline-none focus:border-[#C9A84C]/50 transition-colors" />
            </div>
          </div>

          {error && (
            <div className="flex items-start gap-2 bg-red-500/5 border border-red-500/20 px-4 py-3">
              <AlertTriangle size={14} className="text-red-400 flex-shrink-0 mt-0.5" />
              <p className="text-red-400 text-xs">{error}</p>
            </div>
          )}

          <div className="flex gap-3 pt-2 sticky bottom-0 bg-[#0D0D0D] pb-1">
            <button type="button" onClick={onClose} className="px-6 py-3 border border-white/20 text-white text-xs font-bold tracking-widest uppercase hover:border-white transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={submitting}
              className="flex-1 py-3 bg-[#C9A84C] text-black font-bold tracking-[0.15em] uppercase text-xs hover:bg-white transition-colors disabled:opacity-50">
              {submitting ? "Saving..." : isEdit ? "Save Changes" : "Create Product"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
