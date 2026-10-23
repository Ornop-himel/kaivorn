import { useState } from "react";
import { Link } from "react-router";
import { ChevronRight, Mail, MapPin, MessageCircle, Check } from "lucide-react";

export function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    // No backend endpoint for contact messages yet — this is a front-end-only confirmation.
    // Wire this up to a real /api/contact endpoint (e.g. emailing support) before production use.
    setSubmitted(true);
  }

  return (
    <div className="min-h-screen bg-black pt-16 md:pt-20">
      <div className="bg-[#0D0D0D] border-b border-white/8 py-12 md:py-16">
        <div className="max-w-screen-md mx-auto px-6 md:px-10 text-center">
          <div className="flex items-center justify-center gap-2 text-white/30 text-xs mb-4">
            <Link to="/" className="hover:text-white transition-colors">Home</Link>
            <ChevronRight size={12} />
            <span className="text-white/50">Contact Us</span>
          </div>
          <p className="text-[#C9A84C] text-[10px] tracking-[0.35em] uppercase mb-3">Get In Touch</p>
          <h1 className="text-white font-bold" style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "clamp(2rem, 5vw, 3rem)" }}>
            Contact Us
          </h1>
          <p className="text-white/40 text-sm mt-3">We usually respond within 24 hours.</p>
        </div>
      </div>

      <div className="max-w-screen-lg mx-auto px-6 md:px-10 py-14 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-12">
          {/* Info column */}
          <div className="md:col-span-2 space-y-6">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 bg-[#C9A84C]/10 border border-[#C9A84C]/30 flex items-center justify-center flex-shrink-0">
                <MessageCircle size={15} className="text-[#C9A84C]" />
              </div>
              <div>
                <p className="text-white text-sm font-semibold">WhatsApp</p>
                <p className="text-white/40 text-xs mt-0.5">Fastest way to reach us — tap the chat button anywhere on this site.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 bg-[#C9A84C]/10 border border-[#C9A84C]/30 flex items-center justify-center flex-shrink-0">
                <Mail size={15} className="text-[#C9A84C]" />
              </div>
              <div>
                <p className="text-white text-sm font-semibold">Email</p>
                <p className="text-white/40 text-xs mt-0.5">support@kaivorn.com</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 bg-[#C9A84C]/10 border border-[#C9A84C]/30 flex items-center justify-center flex-shrink-0">
                <MapPin size={15} className="text-[#C9A84C]" />
              </div>
              <div>
                <p className="text-white text-sm font-semibold">Studio</p>
                <p className="text-white/40 text-xs mt-0.5">Gulshan-2, Dhaka 1212, Bangladesh</p>
              </div>
            </div>
          </div>

          {/* Form column */}
          <div className="md:col-span-3">
            {submitted ? (
              <div className="bg-[#0D0D0D] border border-[#C9A84C]/20 p-8 text-center">
                <div className="w-12 h-12 bg-[#C9A84C]/10 border border-[#C9A84C]/30 flex items-center justify-center mx-auto mb-4">
                  <Check size={20} className="text-[#C9A84C]" />
                </div>
                <p className="text-white font-semibold mb-1">Message Sent</p>
                <p className="text-white/40 text-sm">Thanks for reaching out — our team will get back to you soon.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-white/40 text-xs tracking-[0.15em] uppercase block mb-1.5">Name</label>
                    <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name"
                      className="w-full bg-[#111] border border-white/10 px-4 py-3 text-white text-sm placeholder-white/20 outline-none focus:border-[#C9A84C]/50 transition-colors" />
                  </div>
                  <div>
                    <label className="text-white/40 text-xs tracking-[0.15em] uppercase block mb-1.5">Email</label>
                    <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com"
                      className="w-full bg-[#111] border border-white/10 px-4 py-3 text-white text-sm placeholder-white/20 outline-none focus:border-[#C9A84C]/50 transition-colors" />
                  </div>
                </div>
                <div>
                  <label className="text-white/40 text-xs tracking-[0.15em] uppercase block mb-1.5">Message</label>
                  <textarea required value={message} onChange={(e) => setMessage(e.target.value)} rows={5} placeholder="How can we help?"
                    className="w-full bg-[#111] border border-white/10 px-4 py-3 text-white text-sm placeholder-white/20 outline-none focus:border-[#C9A84C]/50 transition-colors resize-none" />
                </div>
                <button type="submit" className="bg-white text-black px-8 py-3.5 text-xs font-bold tracking-[0.2em] uppercase hover:bg-[#C9A84C] transition-colors">
                  Send Message
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
