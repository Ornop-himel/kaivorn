import { LegalLayout, LegalSection } from "../components/LegalLayout";

export function TermsOfServicePage() {
  return (
    <LegalLayout title="Terms of Service" eyebrow="Legal" lastUpdated="September 2026">
      <p>
        By accessing or using the KAIVORN website, you agree to be bound by these Terms of
        Service. Please read them carefully before placing an order.
      </p>

      <LegalSection heading="1. Use of Our Site">
        <p>
          You must be at least 18 years old, or have a parent/guardian's permission, to create an
          account or place an order. You agree to provide accurate information and to keep your
          login credentials confidential.
        </p>
      </LegalSection>

      <LegalSection heading="2. Products & Pricing">
        <p>
          Prices are displayed in Bangladeshi Taka (৳) for domestic orders, and in US Dollars ($)
          for international shipments, at the exchange rate shown at checkout. We reserve the
          right to correct pricing errors and to modify prices without prior notice. All products
          are subject to availability.
        </p>
      </LegalSection>

      <LegalSection heading="3. Orders & Payment">
        <p>We currently accept the following payment methods:</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>Cash on Delivery (COD) — pay in cash when your order arrives.</li>
          <li>Card, PayPal, and Apple Pay — processed securely at checkout.</li>
        </ul>
        <p>
          An order is confirmed once you receive an order ID. We reserve the right to cancel any
          order suspected of fraud, error, or unauthorized activity.
        </p>
      </LegalSection>

      <LegalSection heading="4. Loyalty Points">
        <p>
          Registered customers earn loyalty points on eligible orders, which may be redeemed for a
          discount on future purchases. Points have no cash value, cannot be transferred between
          accounts, and may be forfeited if an order is cancelled or returned.
        </p>
      </LegalSection>

      <LegalSection heading="5. Shipping & Delivery">
        <p>
          Estimated delivery times are provided at checkout and on the Track Order page. KAIVORN
          is not liable for delays caused by courier partners, weather, or circumstances beyond
          our reasonable control.
        </p>
      </LegalSection>

      <LegalSection heading="6. Returns & Cancellations">
        <p>
          Please refer to our Shipping &amp; Returns page for our full return policy. Orders may
          be cancelled before they are shipped by contacting support.
        </p>
      </LegalSection>

      <LegalSection heading="7. Product Reviews">
        <p>
          By submitting a review or photo, you confirm it is your own genuine experience and grant
          KAIVORN permission to display it on the site. We reserve the right to remove reviews
          that are abusive, fraudulent, or unrelated to the product.
        </p>
      </LegalSection>

      <LegalSection heading="8. Intellectual Property">
        <p>
          All content on this site — including the KAIVORN name, logo, product photography, and
          descriptions — is the property of KAIVORN and may not be reproduced without permission.
        </p>
      </LegalSection>

      <LegalSection heading="9. Limitation of Liability">
        <p>
          KAIVORN provides this site "as is." To the fullest extent permitted by law, we are not
          liable for indirect or consequential damages arising from your use of the site or your
          purchase of our products.
        </p>
      </LegalSection>

      <LegalSection heading="10. Changes to These Terms">
        <p>
          We may update these Terms from time to time. Continued use of the site after changes
          are posted constitutes acceptance of the revised Terms.
        </p>
      </LegalSection>
    </LegalLayout>
  );
}
