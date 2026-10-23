import { LegalLayout, LegalSection } from "../components/LegalLayout";

export function AboutPage() {
  return (
    <LegalLayout title="Our Story" eyebrow="About KAIVORN">
      <LegalSection heading="Aura That Speaks Elegance">
        <p>
          KAIVORN was founded on a simple idea: luxury and streetwear don't have to live in
          separate worlds. Based in Dhaka, we design pieces that carry architectural precision —
          structured silhouettes, premium fabrics, and quiet, confident detailing — for a
          generation that wants both comfort and presence.
        </p>
      </LegalSection>

      <LegalSection heading="What We Stand For">
        <ul className="list-disc pl-5 space-y-1.5">
          <li><strong className="text-white/80">Craft over trend.</strong> Every piece is developed with attention to fabric, fit, and finish, not just fast seasonal drops.</li>
          <li><strong className="text-white/80">Honest quality.</strong> Every order ships with a digital Certificate of Authenticity, verifiable by anyone.</li>
          <li><strong className="text-white/80">A local brand, global standard.</strong> Proudly built in Bangladesh, designed to compete with the world's fashion houses.</li>
        </ul>
      </LegalSection>

      <LegalSection heading="The Collections">
        <p>
          Our seasonal drops — Void, Silhouette, and Aura — each explore a different mood: raw
          minimalism, tailored precision, and relaxed luxury. Together, they form the KAIVORN
          wardrobe: pieces meant to be worn for years, not just one season.
        </p>
      </LegalSection>

      <LegalSection heading="Get In Touch">
        <p>
          Have a question about a collection, a collaboration idea, or just want to say hello?
          Reach us anytime through our{" "}
          <a href="/contact" className="text-[#C9A84C] hover:underline">Contact page</a> or the
          WhatsApp button on this site.
        </p>
      </LegalSection>
    </LegalLayout>
  );
}
