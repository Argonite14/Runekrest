import { useCallback, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Logomark from './Logomark';
import { useCart } from '../context/CartContext';
import useLockBodyScroll from '../hooks/useLockBodyScroll';
import useEscapeKey from '../hooks/useEscapeKey';

const navLinks = [
  { name: 'Shop', path: '/shop' },
  { name: 'About', path: '/about' },
  { name: 'Support', path: '/support' },
  { name: 'Contact', path: '/contact' },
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

  const desktopLinkClass = (path) => {
    const active = isLinkActive(pathname, path);
    return `inline-flex h-8 items-center border-b text-sm transition-colors duration-150 ${
      active
        ? 'border-primary font-medium text-on-surface'
        : 'border-transparent text-on-surface-variant hover:text-on-surface'
    }`;
  };

  const mobileLinkClass = (path) => {
    const active = isLinkActive(pathname, path);
    return `text-lg transition-colors duration-150 ${
      active ? 'font-medium text-primary' : 'text-on-surface-variant hover:text-on-surface'
    }`;
  };

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 border-b border-glass-stroke bg-background/85 backdrop-blur-md">
        <nav aria-label="Primary" className="page-shell flex h-16 items-center justify-between gap-4">
          <Link
            to="/"
            onClick={closeMobileMenu}
            className="flex shrink-0 items-center gap-2.5 text-on-surface"
          >
            <Logomark className="h-6 w-6 text-primary" />
            <span className="font-display text-xl font-medium leading-none tracking-tight md:text-2xl">Runekrest</span>
          </Link>

          <div className="hidden items-center gap-8 md:flex">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                aria-current={isLinkActive(pathname, link.path) ? 'page' : undefined}
                className={desktopLinkClass(link.path)}
              >
                {link.name}
              </Link>
            ))}
          </div>

          <div className="flex shrink-0 items-center gap-1 md:gap-2">
            <button
              type="button"
              onClick={handleOpenCart}
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-lg text-on-surface-variant transition-colors duration-150 hover:bg-surface-container hover:text-on-surface"
              aria-label={`Open cart, ${itemCount} ${itemCount === 1 ? 'item' : 'items'}`}
            >
              <span className="material-symbols-outlined text-xl">shopping_bag</span>
              {itemCount > 0 ? (
                <span className="meta absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded bg-primary px-1 text-[10px] font-medium leading-none text-on-primary">
                  {itemCount > 99 ? '99+' : itemCount}
                </span>
              ) : null}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-on-surface-variant transition-colors duration-150 hover:bg-surface-container hover:text-on-surface md:hidden"
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-menu"
            >
              <span className="material-symbols-outlined text-xl">{mobileMenuOpen ? 'close' : 'menu'}</span>
            </button>
          </div>
        </nav>
      </header>

      {/*
        Mobile drawer is rendered outside <header> on purpose: the header's
        backdrop-filter creates a containing block that would clip a fixed child.
      */}
      {mobileMenuOpen && (
        <div
          id="mobile-menu"
          className="fixed inset-x-0 bottom-0 top-16 z-40 overflow-y-auto border-t border-glass-stroke bg-background/95 backdrop-blur-lg animate-fade-in md:hidden"
        >
          <div className="page-shell flex min-h-full flex-col justify-center items-start gap-6 py-10">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={closeMobileMenu}
                aria-current={isLinkActive(pathname, link.path) ? 'page' : undefined}
                className={mobileLinkClass(link.path)}
              >
                {link.name}
              </Link>
            ))}

            <button
              type="button"
              onClick={handleOpenCart}
              className="btn-ghost mt-4 w-full px-5 py-3"
            >
              <span className="material-symbols-outlined text-lg">shopping_bag</span>
              Cart{itemCount > 0 ? ` (${itemCount})` : ''}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
