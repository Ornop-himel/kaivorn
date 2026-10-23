import { MessageCircle } from "lucide-react";

// Replace with your real WhatsApp Business number (with country code, no + or spaces),
// e.g. "8801XXXXXXXXX" for a Bangladesh number.
const WHATSAPP_NUMBER = "8801XXXXXXXXX";
const DEFAULT_MESSAGE = "Hi KAIVORN! I have a question about ";

export function WhatsAppButton() {
  const href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(DEFAULT_MESSAGE)}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed bottom-6 right-6 z-40 w-14 h-14 rounded-full bg-[#25D366] flex items-center justify-center shadow-lg shadow-black/40 hover:scale-105 transition-transform duration-200"
    >
      <MessageCircle size={26} className="text-white" fill="white" strokeWidth={0} />
      <span className="absolute inset-0 rounded-full bg-[#25D366] animate-ping opacity-20" />
    </a>
  );
}
