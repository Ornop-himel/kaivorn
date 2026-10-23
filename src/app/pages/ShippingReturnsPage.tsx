import { Truck, RefreshCw, Clock, MapPin } from "lucide-react";
import { LegalLayout, LegalSection } from "../components/LegalLayout";

function InfoCard({ icon: Icon, title, desc }: { icon: any; title: string; desc: string }) {
  return (
    <div className="bg-[#0D0D0D] border border-white/8 p-5 text-center">
      <Icon size={20} className="text-[#C9A84C] mx-auto mb-3" />
      <p className="text-white text-sm font-semibold mb-1">{title}</p>
      <p className="text-white/40 text-xs">{desc}</p>
    </div>
  );
}

export function ShippingReturnsPage() {
  return (
    <LegalLayout title="Shipping & Returns" eyebrow="Customer Care" lastUpdated="September 2026">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 not-prose mb-8">
        <InfoCard icon={Truck} title="Free Shipping" desc="On orders over ৳36,600" />
        <InfoCard icon={Clock} title="5–7 Days" desc="Standard delivery, Dhaka & nationwide" />
        <InfoCard icon={RefreshCw} title="7-Day Returns" desc="On unworn items with tags" />
        <InfoCard icon={MapPin} title="Nationwide COD" desc="Cash on Delivery available everywhere" />
      </div>

      <LegalSection heading="Shipping Methods & Timelines">
        <p>We currently offer three shipping speeds at checkout:</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li><strong className="text-white/80">Standard Shipping</strong> — 5–7 business days, free on orders over ৳36,600 (otherwise a flat fee applies).</li>
          <li><strong className="text-white/80">Express Shipping</strong> — 2–3 business days.</li>
          <li><strong className="text-white/80">Overnight Shipping</strong> — next business day, subject to location.</li>
        </ul>
        <p>
          Once your order ships, you'll receive an order ID you can use on our{" "}
          <a href="/track-order" className="text-[#C9A84C] hover:underline">Track Order</a> page to
          follow its journey in real time, from processing to delivery.
        </p>
      </LegalSection>

      <LegalSection heading="Cash on Delivery (COD)">
        <p>
          COD is available on all domestic orders. Please have the exact order total ready in cash
          for our courier upon delivery. The total is shown on your order confirmation and
          tracking page.
        </p>
      </LegalSection>

      <LegalSection heading="International Shipping">
        <p>
          We ship internationally to select countries. For international orders, prices are shown
          in US Dollars at checkout, and delivery times may vary based on customs processing in
          your destination country.
        </p>
      </LegalSection>

      <LegalSection heading="Returns & Exchanges">
        <p>
          If you're not satisfied with your order, you may request a return or exchange within{" "}
          <strong className="text-white/80">7 days</strong> of delivery, provided the item is
          unworn, unwashed, and has its original tags attached. To start a return:
        </p>
        <ol className="list-decimal pl-5 space-y-1.5">
          <li>Go to your Dashboard → Order History and locate the order.</li>
          <li>Contact our support team via WhatsApp with your order ID and reason for return.</li>
          <li>We'll arrange a pickup or provide a drop-off address.</li>
          <li>Once inspected, your refund or exchange will be processed within 5–7 business days.</li>
        </ol>
      </LegalSection>

      <LegalSection heading="Non-Returnable Items">
        <p>
          For hygiene reasons, innerwear and worn/altered items cannot be returned. Sale items are
          final sale unless defective.
        </p>
      </LegalSection>

      <LegalSection heading="Damaged or Incorrect Items">
        <p>
          If you receive a damaged, defective, or incorrect item, please contact us within 48
          hours of delivery with photos of the issue, and we'll arrange a free replacement or
          refund.
        </p>
      </LegalSection>
    </LegalLayout>
  );
}
