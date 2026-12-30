import { useCallback, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Logomark from './Logomark';
import { useCart } from '../context/CartContext';
import useLockBodyScroll from '../hooks/useLockBodyScroll';
import useEscapeKey from '../hooks/useEscapeKey';

const navLinks = [
  { name: 'Collection', path: '/shop' },
  { name: 'Craft', path: '/craft' },
  { name: 'Studio', path: '/about' },
  { name: 'Support', path: '/support' },
];

function isLinkActive(pathname, path) {
  if (path === '/shop') {
    return pathname.startsWith('/shop') || pathname.startsWith('/product');
  }
  return pathname === path;
}

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const { itemCount, openCart } = useCart();
  const [lastPathname, setLastPathname] = useState(pathname);

  const closeMobileMenu = useCallback(() => setMobileMenuOpen(false), []);

  // Close the mobile drawer whenever the route changes (adjusting state during
  // render is the recommended alternative to a setState-in-effect sync).
  if (lastPathname !== pathname) {
    setLastPathname(pathname);
    if (mobileMenuOpen) setMobileMenuOpen(false);
  }

  useLockBodyScroll(mobileMenuOpen);
  useEscapeKey(closeMobileMenu, mobileMenuOpen);

  const handleOpenCart = () => {
    setMobileMenuOpen(false);
    openCart();
  };

  const linkClass = (path) =>
    `inline-flex h-full items-center border-b-2 text-sm transition-colors duration-150 ${
      isLinkActive(pathname, path)
        ? 'border-accent font-medium text-ink'
        : 'border-transparent text-muted hover:text-ink'
    }`;

  return (
    <>
      <header className="site-header border-b border-rule bg-paper">
        <nav aria-label="Primary" className="page-shell flex h-full items-center justify-between gap-4">
          <Link to="/" onClick={closeMobileMenu} className="flex shrink-0 items-center gap-3 text-ink">
            <Logomark className="h-6 w-6 text-accent" />
            <span className="font-display text-2xl font-medium leading-none tracking-tight">Runekrest</span>
          </Link>

          <div className="hidden h-full items-center gap-8 md:flex">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                aria-current={isLinkActive(pathname, link.path) ? 'page' : undefined}
                className={linkClass(link.path)}
              >
                {link.name}
              </Link>
            ))}
          </div>

          <div className="flex shrink-0 items-center gap-1 md:gap-2">
            <button
              type="button"
              onClick={handleOpenCart}
              className="inline-flex h-11 items-center gap-2 border border-rule px-3 text-sm text-ink transition-colors duration-150 hover:border-ink"
              aria-label={`Open cart, ${itemCount} ${itemCount === 1 ? 'item' : 'items'}`}
            >
              <span>Cart</span>
              <span className="meta text-muted" aria-hidden="true">
                ({itemCount > 99 ? '99+' : itemCount})
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="inline-flex h-11 items-center border border-rule px-3 text-sm text-ink transition-colors duration-150 hover:border-ink md:hidden"
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-menu"
            >
              {mobileMenuOpen ? 'Close' : 'Menu'}
            </button>
          </div>
        </nav>
      </header>

      {/*
        Mobile drawer is rendered outside <header> on purpose: the header's
        stacking context would otherwise clip the fixed panel.
      */}
      {mobileMenuOpen && (
        <div
          id="mobile-menu"
          className="menu-panel overflow-y-auto border-t border-rule bg-paper animate-fade-in md:hidden"
        >
          <div className="page-shell flex min-h-full flex-col justify-center items-start gap-2 py-10">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={closeMobileMenu}
                aria-current={isLinkActive(pathname, link.path) ? 'page' : undefined}
                className="w-full border-b border-rule py-5 font-display text-3xl text-ink transition-colors duration-150 hover:text-accent"
              >
                {link.name}
              </Link>
            ))}

            <Link
              to="/contact"
              onClick={closeMobileMenu}
              className="w-full border-b border-rule py-5 font-display text-3xl text-ink transition-colors duration-150 hover:text-accent"
            >
              Contact
            </Link>

            <button type="button" onClick={handleOpenCart} className="btn-ghost mt-8 w-full">
              View cart{itemCount > 0 ? ` (${itemCount})` : ''}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
