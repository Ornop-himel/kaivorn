import { LegalLayout, LegalSection } from "../components/LegalLayout";

export function PrivacyPolicyPage() {
  return (
    <LegalLayout title="Privacy Policy" eyebrow="Legal" lastUpdated="September 2026">
      <p>
        KAIVORN ("we", "us", "our") respects your privacy. This policy explains what information
        we collect when you use our website, how we use it, and the choices you have.
      </p>

      <LegalSection heading="1. Information We Collect">
        <p>When you browse, register, or place an order with us, we may collect:</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>Account details — name, email address, and password (stored as a secure hash, never in plain text).</li>
          <li>Order details — shipping address, phone number, and items purchased.</li>
          <li>Usage data — recently viewed products, wishlist items, and cart contents, stored locally in your browser.</li>
          <li>Reviews you submit — including any photo you choose to upload with a product review.</li>
        </ul>
      </LegalSection>

      <LegalSection heading="2. How We Use Your Information">
        <ul className="list-disc pl-5 space-y-1.5">
          <li>To process and deliver your orders, and to keep you updated on their status.</li>
          <li>To manage your account, including your loyalty points balance.</li>
          <li>To personalize your experience, such as outfit suggestions and size recommendations.</li>
          <li>To respond to support requests sent via WhatsApp or our contact channels.</li>
        </ul>
      </LegalSection>

      <LegalSection heading="3. Data Storage & Security">
        <p>
          Passwords are hashed using industry-standard encryption (bcrypt) and are never stored or
          transmitted in plain text. Your session is authenticated using a signed token (JWT).
          We take reasonable technical measures to protect your data, but no online service can
          guarantee absolute security.
        </p>
      </LegalSection>

      <LegalSection heading="4. Sharing of Information">
        <p>
          We do not sell your personal information. We may share order details with our delivery
          courier partners solely for the purpose of fulfilling your shipment, and with payment
          processors to complete transactions.
        </p>
      </LegalSection>

      <LegalSection heading="5. Your Rights">
        <p>
          You may request access to, correction of, or deletion of your personal data at any time
          by contacting us. You may also close your account, which will deactivate your access
          while retaining order records as required for legal and accounting purposes.
        </p>
      </LegalSection>

      <LegalSection heading="6. Cookies & Local Storage">
        <p>
          We use your browser's local storage to keep you signed in and to remember your cart and
          wishlist between visits. We do not use third-party advertising cookies.
        </p>
      </LegalSection>

      <LegalSection heading="7. Contact Us">
        <p>
          Questions about this policy can be sent to our support team via the WhatsApp button on
          this site, or through our Contact page.
        </p>
      </LegalSection>
    </LegalLayout>
  );
}
