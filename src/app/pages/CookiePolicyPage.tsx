import { LegalLayout, LegalSection } from "../components/LegalLayout";

export function CookiePolicyPage() {
  return (
    <LegalLayout title="Cookie Policy" eyebrow="Legal" lastUpdated="September 2026">
      <p>
        KAIVORN uses your browser's local storage to make your shopping experience smoother. This
        page explains what we store and why.
      </p>

      <LegalSection heading="What We Store">
        <ul className="list-disc pl-5 space-y-1.5">
          <li><strong className="text-white/80">Session token</strong> — keeps you signed in between visits.</li>
          <li><strong className="text-white/80">Cart & wishlist</strong> — remembered locally so items aren't lost when you navigate the site.</li>
          <li><strong className="text-white/80">Recently viewed products</strong> — shown on product pages to help you find items again.</li>
        </ul>
      </LegalSection>

      <LegalSection heading="What We Don't Use">
        <p>
          We do not use third-party advertising or tracking cookies, and we do not sell browsing
          data to advertisers.
        </p>
      </LegalSection>

      <LegalSection heading="Managing Local Storage">
        <p>
          You can clear this stored data at any time through your browser's settings. Doing so
          will sign you out and clear your cart, wishlist, and recently viewed items.
        </p>
      </LegalSection>
    </LegalLayout>
  );
}
