import { createBrowserRouter } from "react-router";
import { Root } from "./layout/Root";
import { HomePage } from "./pages/HomePage";
import { ShopPage } from "./pages/ShopPage";
import { ProductDetailPage } from "./pages/ProductDetailPage";
import { CartPage } from "./pages/CartPage";
import { CheckoutPage } from "./pages/CheckoutPage";
import { DashboardPage } from "./pages/DashboardPage";
import { AdminPage } from "./pages/AdminPage";
import { TrackOrderPage } from "./pages/TrackOrderPage";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import { VerifyOrderPage } from "./pages/VerifyOrderPage";
import { SharedWishlistPage } from "./pages/SharedWishlistPage";
import { PrivacyPolicyPage } from "./pages/PrivacyPolicyPage";
import { TermsOfServicePage } from "./pages/TermsOfServicePage";
import { ShippingReturnsPage } from "./pages/ShippingReturnsPage";
import { AboutPage } from "./pages/AboutPage";
import { FAQPage } from "./pages/FAQPage";
import { ContactPage } from "./pages/ContactPage";
import { CookiePolicyPage } from "./pages/CookiePolicyPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { AdminRoute } from "./components/AdminRoute";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Root,
    children: [
      { index: true, Component: HomePage },
      { path: "shop", Component: ShopPage },
      { path: "product/:id", Component: ProductDetailPage },
      { path: "cart", Component: CartPage },
      { path: "checkout", Component: CheckoutPage },
      { path: "dashboard", Component: DashboardPage },
      { path: "login", Component: LoginPage },
      { path: "register", Component: RegisterPage },
      { path: "admin", Component: () => <AdminRoute><AdminPage /></AdminRoute> },
      { path: "track-order", Component: TrackOrderPage },
      { path: "verify/:id", Component: VerifyOrderPage },
      { path: "wishlist/:ids", Component: SharedWishlistPage },
      { path: "privacy", Component: PrivacyPolicyPage },
      { path: "terms", Component: TermsOfServicePage },
      { path: "cookies", Component: CookiePolicyPage },
      { path: "shipping-returns", Component: ShippingReturnsPage },
      { path: "about", Component: AboutPage },
      { path: "faq", Component: FAQPage },
      { path: "contact", Component: ContactPage },
      { path: "*", Component: NotFoundPage },
    ],
  },
]);
