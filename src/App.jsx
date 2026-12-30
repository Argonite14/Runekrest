import { useEffect } from 'react';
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
  useEffect(() => {
    const prefersReducedMotion =
      typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return undefined;

    const handleMouseMove = (e) => {
      const cursorGlow = document.getElementById('cursor-glow');
      if (cursorGlow) {
        cursorGlow.style.left = `${e.clientX}px`;
        cursorGlow.style.top = `${e.clientY}px`;
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    // Astryx scope boundary: keeps Astryx's raw heading/paragraph typography from
    // overriding the storefront's inherited Tailwind styles, while tokens and
    // Astryx components remain available inside.
    <div
      data-astryx-theme="runekrest"
      className="flex flex-col min-h-screen relative overflow-x-hidden bg-background text-on-surface font-body-md text-base"
    >
      <a
        href="#main-content"
        className="sr-only-focusable fixed top-3 left-3 z-[120] bg-primary text-on-primary px-5 py-3 font-label-technical text-xs uppercase tracking-widest"
      >
        Skip to content
      </a>

      {/* Global Navbar */}
      <Navbar />

      {/* Main Pages */}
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

      {/* Global Footer */}
      <Footer />

      {/* Slide-in acquisition manifest */}
      <CartDrawer />

      {/* Atmospheric Cursor Glow overlay */}
      <div
        id="cursor-glow"
        aria-hidden="true"
        className="fixed pointer-events-none w-96 h-96 -translate-x-1/2 -translate-y-1/2 bg-primary/5 rounded-full blur-[100px] z-0 hidden sm:block"
        style={{ left: '-500px', top: '-500px', transition: 'left 0.1s ease-out, top 0.1s ease-out' }}
      ></div>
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
