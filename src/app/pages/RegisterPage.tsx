import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { Lock, ArrowRight, Gift } from "lucide-react";
import { useAuth } from "../store/AuthContext";
import kvLogo from "../../imports/ChatGPT_Image_Feb_21__2026__02_22_14_AM-removebg-preview.png";

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [referralCode, setReferralCode] = useState((searchParams.get("ref") || "").toUpperCase());
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await register(name, email, password, referralCode.trim());
      navigate("/dashboard", { replace: true });
    } catch (err: any) {
      setError(err?.message || "Could not create your account. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-black flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-sm">
        <div className="text-center mb-10">
          <Link to="/" className="inline-flex items-center gap-2 mb-8">
            <img src={kvLogo} alt="KAIVORN" className="h-10 w-auto" />
          </Link>
          <p className="text-[#C9A84C] text-[10px] tracking-[0.35em] uppercase mb-2">Join the Circle</p>
          <h1 className="text-white font-bold" style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "2rem" }}>
            Create Account
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-white/40 text-xs tracking-[0.15em] uppercase block mb-1.5">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Alexander Marchetti"
              className="w-full bg-[#111] border border-white/10 px-4 py-3 text-white text-sm placeholder-white/20 outline-none focus:border-[#C9A84C]/50 transition-colors"
              style={{ fontFamily: "'Jost', sans-serif" }}
            />
          </div>
          <div>
            <label className="text-white/40 text-xs tracking-[0.15em] uppercase block mb-1.5">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full bg-[#111] border border-white/10 px-4 py-3 text-white text-sm placeholder-white/20 outline-none focus:border-[#C9A84C]/50 transition-colors"
              style={{ fontFamily: "'Jost', sans-serif" }}
            />
          </div>
          <div>
            <label className="text-white/40 text-xs tracking-[0.15em] uppercase block mb-1.5">Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="w-full bg-[#111] border border-white/10 px-4 py-3 text-white text-sm placeholder-white/20 outline-none focus:border-[#C9A84C]/50 transition-colors"
              style={{ fontFamily: "'Jost', sans-serif" }}
            />
          </div>

          <div>
            <label className="text-white/40 text-xs tracking-[0.15em] uppercase mb-1.5 flex items-center gap-1.5">
              <Gift size={11} className="text-[#C9A84C]" /> Referral Code <span className="normal-case tracking-normal text-white/20">(optional)</span>
            </label>
            <input
              type="text"
              value={referralCode}
              onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
              placeholder="e.g. KAIV1234"
              maxLength={20}
              className="w-full bg-[#111] border border-white/10 px-4 py-3 text-white text-sm placeholder-white/20 outline-none focus:border-[#C9A84C]/50 transition-colors tracking-widest"
              style={{ fontFamily: "'Jost', sans-serif" }}
            />
            <p className="text-white/25 text-[11px] mt-1.5">Use a friend's code — you both earn bonus points after your first delivered order.</p>
          </div>

          {error && <p className="text-red-400 text-xs">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 bg-white text-black font-bold tracking-[0.15em] uppercase text-xs hover:bg-[#C9A84C] transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Lock size={13} /> {submitting ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        <p className="text-white/30 text-xs text-center mt-6">
          Already have an account?{" "}
          <Link to="/login" className="text-[#C9A84C] hover:underline inline-flex items-center gap-1">
            Sign in <ArrowRight size={11} />
          </Link>
        </p>
      </div>
    </div>
  );
}
