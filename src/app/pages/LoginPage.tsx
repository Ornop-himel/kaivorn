import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router";
import { Lock, ArrowRight } from "lucide-react";
import { useAuth } from "../store/AuthContext";
import kvLogo from "../../imports/ChatGPT_Image_Feb_21__2026__02_22_14_AM-removebg-preview.png";

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const from = (location.state as any)?.from || "/dashboard";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch (err: any) {
      setError(err?.message || "Could not log in. Check your credentials and try again.");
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
          <p className="text-[#C9A84C] text-[10px] tracking-[0.35em] uppercase mb-2">Welcome Back</p>
          <h1 className="text-white font-bold" style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "2rem" }}>
            Sign In
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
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
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-[#111] border border-white/10 px-4 py-3 text-white text-sm placeholder-white/20 outline-none focus:border-[#C9A84C]/50 transition-colors"
              style={{ fontFamily: "'Jost', sans-serif" }}
            />
          </div>

          {error && <p className="text-red-400 text-xs">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 bg-white text-black font-bold tracking-[0.15em] uppercase text-xs hover:bg-[#C9A84C] transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Lock size={13} /> {submitting ? "Signing In..." : "Sign In"}
          </button>
        </form>

        <p className="text-white/30 text-xs text-center mt-6">
          Don't have an account?{" "}
          <Link to="/register" className="text-[#C9A84C] hover:underline inline-flex items-center gap-1">
            Create one <ArrowRight size={11} />
          </Link>
        </p>

        <div className="mt-8 pt-6 border-t border-white/8 text-center">
          <p className="text-white/20 text-[11px]">
            Demo accounts — Admin: admin@kaivorn.com / admin123 · Customer: demo@kaivorn.com / password123
          </p>
        </div>
      </div>
    </div>
  );
}
