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
    return `font-label-technical text-xs uppercase tracking-widest transition-colors duration-300 py-1 border-b ${
      active
        ? 'text-primary font-bold border-primary'
        : 'text-on-surface-variant hover:text-primary border-transparent'
    }`;
  };

  const mobileLinkClass = (path) => {
    const active = isLinkActive(pathname, path);
    return `font-label-technical text-lg uppercase tracking-[0.2em] transition-colors duration-300 ${
      active ? 'text-primary font-bold' : 'text-on-surface-variant hover:text-primary'
    }`;
  };

  return (
    <>
      <header className="fixed top-0 inset-x-0 z-50 bg-background/60 backdrop-blur-md border-b border-glass-stroke shadow-none">
        <nav
          aria-label="Primary"
          className="flex items-center justify-between gap-4 px-6 md:px-margin-desktop h-16 md:h-20 max-w-container-max mx-auto"
        >
          <Link
            to="/"
            onClick={closeMobileMenu}
            className="flex items-center gap-2 shrink-0 font-headline-lg font-semibold text-2xl leading-8 md:text-[40px] md:leading-[48px] text-primary select-none group"
          >
            <Logomark className="w-6 h-6 md:w-7 md:h-7 text-primary transition-transform duration-500 group-hover:rotate-180" />
            <span className="tracking-tight whitespace-nowrap">Runekrest</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex gap-8 items-center">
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

          {/* Action Controls */}
          <div className="flex items-center gap-2 md:gap-4 shrink-0">
            <button
              type="button"
              onClick={handleOpenCart}
              className="relative inline-flex items-center justify-center w-10 h-10 text-primary hover:opacity-75 transition-opacity"
              aria-label={`Open acquisition manifest, ${itemCount} ${itemCount === 1 ? 'artifact' : 'artifacts'}`}
            >
              <span className="material-symbols-outlined text-2xl select-none">shopping_bag</span>
              {itemCount > 0 ? (
                <span className="absolute top-0.5 right-0 min-w-[18px] h-[18px] px-1 rounded-full bg-primary text-on-primary font-label-technical text-[9px] font-bold flex items-center justify-center leading-none">
                  {itemCount > 99 ? '99+' : itemCount}
                </span>
              ) : null}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="inline-flex items-center justify-center w-10 h-10 text-primary hover:opacity-75 transition-opacity md:hidden"
              aria-label="Toggle Menu"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-menu"
            >
              <span className="material-symbols-outlined text-3xl select-none">
                {mobileMenuOpen ? 'close' : 'menu'}
              </span>
            </button>
          </div>
        </nav>
      </header>

      {/*
        Mobile Drawer
        Rendered outside <header> on purpose: the header's backdrop-filter creates a
        containing block, which would make this fixed drawer size to the header instead
        of the viewport and clip the nav links.
      */}
      {mobileMenuOpen && (
        <div
          id="mobile-menu"
          className="md:hidden fixed inset-x-0 top-16 bottom-0 z-40 bg-background/95 backdrop-blur-lg border-t border-glass-stroke overflow-y-auto animate-fade-in"
        >
          <div className="relative min-h-full flex flex-col justify-center items-center gap-8 px-6 py-10">
            <div className="absolute inset-0 noise-bg pointer-events-none"></div>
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
              className="mt-4 inline-flex items-center gap-3 border border-glass-stroke px-6 py-3 font-label-technical text-xs uppercase tracking-[0.2em] text-primary hover:bg-primary/10 transition-colors"
            >
              <span className="material-symbols-outlined text-lg">shopping_bag</span>
              Manifest // {String(itemCount).padStart(2, '0')}
            </button>

            <div className="mt-4 font-label-technical text-[10px] text-outline/40 tracking-widest text-center">
              SYSTEM_PROTOCOL_STABLE // VERSION: 1.1.0
            </div>
          </div>
        </div>
      )}
    </>
  );
}
