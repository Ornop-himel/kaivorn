import { useEffect, useRef, useState } from "react";
import { X, ShieldCheck, Download } from "lucide-react";
import QRCode from "qrcode";
import { ApiOrder } from "../lib/api";
import kvLogo from "../../imports/ChatGPT_Image_Feb_21__2026__02_22_14_AM-removebg-preview.png";

export function AuthenticityCertificate({ order, onClose }: { order: ApiOrder; onClose: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [qrReady, setQrReady] = useState(false);
  const verifyUrl = `${window.location.origin}/verify/${order.id}`;

  useEffect(() => {
    document.body.style.overflow = "hidden";
    if (canvasRef.current) {
      QRCode.toCanvas(canvasRef.current, verifyUrl, { width: 160, margin: 1, color: { dark: "#000000", light: "#F5F0E8" } })
        .then(() => setQrReady(true))
        .catch(() => setQrReady(false));
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [verifyUrl]);

  function handleDownload() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `kaivorn-certificate-${order.id}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/85" onClick={onClose} />
      <div className="relative bg-[#0D0D0D] border border-[#C9A84C]/25 w-full max-w-md p-8 text-center">
        <button onClick={onClose} className="absolute top-4 right-4 text-white/40 hover:text-white transition-colors">
          <X size={18} />
        </button>

        <img src={kvLogo} alt="KAIVORN" className="h-10 mx-auto mb-4 opacity-90" />
        <div className="flex items-center justify-center gap-1.5 mb-1">
          <ShieldCheck size={13} className="text-[#C9A84C]" />
          <p className="text-[#C9A84C] text-[10px] tracking-[0.3em] uppercase">Certificate of Authenticity</p>
        </div>
        <h2 className="text-white font-bold mb-6" style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "1.5rem" }}>
          Order #{order.id}
        </h2>

        <div className="bg-[#F5F0E8] p-4 inline-block mb-6">
          <canvas ref={canvasRef} />
        </div>

        <div className="text-left border-t border-white/8 pt-5 space-y-2 mb-6">
          {order.items.map((item, i) => (
            <div key={i} className="flex justify-between text-xs">
              <span className="text-white/60">{item.name}{item.variant ? ` (${item.variant})` : ""}</span>
              <span className="text-white/40">×{item.qty}</span>
            </div>
          ))}
        </div>

        <p className="text-white/30 text-[11px] leading-relaxed mb-6">
          Scan this code to verify this order's authenticity, or share it as proof of purchase.
          Verifiable at <span className="text-white/50">{verifyUrl}</span>
        </p>

        <button
          onClick={handleDownload}
          disabled={!qrReady}
          className="w-full flex items-center justify-center gap-2 bg-[#C9A84C] text-black font-bold tracking-[0.15em] uppercase text-xs py-3.5 hover:bg-white transition-colors disabled:opacity-40"
        >
          <Download size={13} /> Download Certificate
        </button>
      </div>
    </div>
  );
}
