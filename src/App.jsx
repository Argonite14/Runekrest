import { BrowserRouter as Router, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { CatalogProvider } from './context/CatalogContext';
import { CartProvider } from './context/CartContext';
import { ToastProvider } from './context/ToastContext';
import { ALL_CATALOG_ENTRIES } from './data/products';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import ScrollToTop from './components/ScrollToTop';
import Home from './pages/Home';
import Shop from './pages/Shop';
import Product from './pages/Product';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import CheckoutReturn from './pages/CheckoutReturn';
import OrderConfirmation from './pages/OrderConfirmation';
import Support from './pages/Support';
import About from './pages/About';
import Contact from './pages/Contact';
import NotFound from './pages/NotFound';

/**
 * Legacy route: the old site linked to /archives?id=watch|tee|case and
 * /archives?category=apparel|technology. Product ids redirect to their new
 * canonical product page; everything else is forwarded to /shop with the
 * remaining query parameters intact.
 */
function LegacyArchivesRedirect() {
  const { search } = useLocation();
  const params = new URLSearchParams(search);
  const legacyId = params.get('id');

  if (legacyId) {
    const match = ALL_CATALOG_ENTRIES.find((entry) => entry.id === legacyId);
    if (match?.slug) {
      return <Navigate to={`/product/${match.slug}`} replace />;
    }
  }

  params.delete('id');
  const qs = params.toString();
  return <Navigate to={`/shop${qs ? `?${qs}` : ''}`} replace />;
}

function AppContent() {
  return (
    // Astryx scope boundary: keeps Astryx's raw heading/paragraph typography from
    // overriding the storefront's inherited Tailwind styles, while tokens and
    // Astryx components remain available inside.
    <div
      data-astryx-theme="runekrest"
      className="relative flex min-h-screen flex-col overflow-x-clip bg-background font-sans text-base text-on-surface"
    >
      <a
        href="#main-content"
        className="sr-only-focusable fixed left-3 top-3 z-[120] rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-on-primary"
      >
        Skip to content
      </a>

      <Navbar />

      <div id="main-content" tabIndex={-1} className="flex-grow outline-none">
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/archives" element={<LegacyArchivesRedirect />} />
          <Route path="/product/:slug" element={<Product />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/checkout/return" element={<CheckoutReturn />} />
          <Route path="/order/:id" element={<OrderConfirmation />} />
          <Route path="/support" element={<Support />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>

      <Footer />
      <CartDrawer />
    </div>
  );
}

export default function App() {
  return (
    <Router basename={import.meta.env.BASE_URL}>
      <CatalogProvider>
        <CartProvider>
          <ToastProvider>
            <AppContent />
          </ToastProvider>
        </CartProvider>
      </CatalogProvider>
    </Router>
  );
}
