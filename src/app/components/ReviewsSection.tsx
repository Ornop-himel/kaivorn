import { useState, useEffect } from "react";
import { Star, Camera, X, Loader2 } from "lucide-react";
import { Link } from "react-router";
import { reviewsApi, ApiReview, ApiError } from "../lib/api";
import { useAuth } from "../store/AuthContext";

export function ReviewsSection({ productId, rating, reviewCount }: { productId: string; rating: number; reviewCount: number }) {
  const { user } = useAuth();
  const [reviews, setReviews] = useState<ApiReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formRating, setFormRating] = useState(5);
  const [comment, setComment] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    reviewsApi
      .list(productId)
      .then(({ reviews }) => setReviews(reviews))
      .catch(() => setReviews([]))
      .finally(() => setLoading(false));
  }, [productId]);

  function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] || null;
    setPhoto(file);
    setPhotoPreview(file ? URL.createObjectURL(file) : null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!comment.trim()) {
      setError("Please write a short comment.");
      return;
    }
    setSubmitting(true);
    try {
      const { review } = await reviewsApi.create(productId, { rating: formRating, comment: comment.trim(), photo });
      setReviews((prev) => [review, ...prev]);
      setShowForm(false);
      setComment("");
      setPhoto(null);
      setPhotoPreview(null);
      setFormRating(5);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not submit your review — is the backend running?");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 pb-6 border-b border-white/8 flex-wrap">
        <div className="flex items-center gap-4">
          <p className="text-5xl font-bold text-white" style={{ fontFamily: "'Cormorant Garamond', serif" }}>{rating || "—"}</p>
          <div>
            <div className="flex gap-1 mb-1">{[...Array(5)].map((_, i) => <Star key={i} size={14} className={i < Math.round(rating) ? "fill-[#C9A84C] text-[#C9A84C]" : "text-white/20"} />)}</div>
            <p className="text-white/40 text-xs">{reviewCount} review{reviewCount === 1 ? "" : "s"}</p>
          </div>
        </div>
        {user ? (
          <button onClick={() => setShowForm((v) => !v)} className="text-xs font-bold tracking-widest uppercase border border-white/20 text-white px-4 py-2.5 hover:border-[#C9A84C] hover:text-[#C9A84C] transition-colors">
            {showForm ? "Cancel" : "Write a Review"}
          </button>
        ) : (
          <Link to="/login" className="text-xs text-white/40 hover:text-white transition-colors tracking-widest uppercase">
            Sign in to write a review
          </Link>
        )}
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-[#0D0D0D] border border-white/8 p-5 space-y-4">
          <div>
            <label className="text-white/40 text-[11px] tracking-[0.15em] uppercase block mb-2">Your Rating</label>
            <div className="flex gap-1.5">
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} type="button" onClick={() => setFormRating(n)}>
                  <Star size={22} className={n <= formRating ? "fill-[#C9A84C] text-[#C9A84C]" : "text-white/20"} />
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-white/40 text-[11px] tracking-[0.15em] uppercase block mb-2">Your Review</label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={3}
              placeholder="What did you think of the fit, fabric, and quality?"
              className="w-full bg-[#111] border border-white/10 px-4 py-3 text-white text-sm placeholder-white/20 outline-none focus:border-[#C9A84C]/50 transition-colors resize-none"
            />
          </div>
          <div>
            <label className="text-white/40 text-[11px] tracking-[0.15em] uppercase block mb-2">Add a Photo (optional)</label>
            {photoPreview ? (
              <div className="relative w-24 h-24">
                <img src={photoPreview} alt="preview" className="w-full h-full object-cover" />
                <button type="button" onClick={() => { setPhoto(null); setPhotoPreview(null); }} className="absolute -top-2 -right-2 w-5 h-5 bg-black border border-white/20 rounded-full flex items-center justify-center">
                  <X size={11} className="text-white" />
                </button>
              </div>
            ) : (
              <label className="flex items-center gap-2 w-fit text-xs text-white/40 border border-white/15 px-4 py-2.5 cursor-pointer hover:border-white/30 hover:text-white transition-colors">
                <Camera size={14} /> Choose Photo
                <input type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
              </label>
            )}
          </div>
          {error && <p className="text-red-400 text-xs">{error}</p>}
          <button type="submit" disabled={submitting} className="flex items-center gap-2 bg-[#C9A84C] text-black text-xs font-bold tracking-widest uppercase px-6 py-3 hover:bg-white transition-colors disabled:opacity-50">
            {submitting && <Loader2 size={13} className="animate-spin" />} {submitting ? "Submitting..." : "Submit Review"}
          </button>
        </form>
      )}

      {loading ? (
        <div className="space-y-4">{[...Array(2)].map((_, i) => <div key={i} className="h-20 bg-white/5 animate-pulse" />)}</div>
      ) : reviews.length === 0 ? (
        <p className="text-white/30 text-sm py-6">No reviews yet — be the first to share your thoughts.</p>
      ) : (
        reviews.map((r) => (
          <div key={r.id} className="border-b border-white/8 pb-5">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-[#C9A84C]/15 border border-[#C9A84C]/30 flex items-center justify-center text-[#C9A84C] text-xs font-bold">
                  {r.userName.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                </div>
                <span className="text-white text-xs font-semibold">{r.userName}</span>
              </div>
              <span className="text-white/25 text-[10px]">{new Date(r.createdAt).toLocaleDateString()}</span>
            </div>
            <div className="flex gap-0.5 mb-2 pl-11">
              {[...Array(r.rating)].map((_, i) => <Star key={i} size={10} className="fill-[#C9A84C] text-[#C9A84C]" />)}
            </div>
            <p className="text-white/60 text-sm pl-11">{r.comment}</p>
            {r.photoUrl && (
              <img
                src={`${(import.meta as any).env?.VITE_API_URL || "http://localhost:4000"}${r.photoUrl}`}
                alt="Review"
                className="mt-3 ml-11 w-20 h-20 object-cover border border-white/10"
              />
            )}
          </div>
        ))
      )}
    </div>
  );
}
