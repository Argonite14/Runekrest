import { useCallback, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { formatMoney } from '../lib/format';
import { assetUrl, IS_MOCK_CHECKOUT } from '../lib/config';
import QuantityStepper from './QuantityStepper';
import useLockBodyScroll from '../hooks/useLockBodyScroll';
import useEscapeKey from '../hooks/useEscapeKey';

export default function CartDrawer() {
  const {
    isCartOpen,
    closeCart,
    items,
    itemCount,
    subtotal,
    discountActive,
    totals,
    updateQuantity,
    removeItem,
  } = useCart();
  const closeButtonRef = useRef(null);

  const handleEscape = useCallback(() => closeCart(), [closeCart]);
  useLockBodyScroll(isCartOpen);
  useEscapeKey(handleEscape, isCartOpen);

  useEffect(() => {
    if (isCartOpen) {
      const timer = setTimeout(() => closeButtonRef.current?.focus(), 60);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [isCartOpen]);

  if (!isCartOpen) return null;

  return (
    <>
      <div
        className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-sm animate-fade-in"
        onClick={closeCart}
        aria-hidden="true"
      ></div>

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Acquisition manifest"
        id="cart-drawer"
        className="fixed inset-y-0 right-0 z-[70] w-full sm:w-[440px] bg-surface-container-lowest/95 backdrop-blur-xl border-l border-glass-stroke flex flex-col animate-slide-in-right shadow-2xl shadow-black/60"
      >
        <div className="relative flex items-start justify-between gap-4 px-6 py-5 border-b border-glass-stroke">
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent"></div>
          <div>
            <span className="font-label-technical text-[9px] text-outline uppercase tracking-[0.3em] block mb-1">
              Vault // {String(itemCount).padStart(2, '0')} {itemCount === 1 ? 'artifact' : 'artifacts'}
            </span>
            <h2 className="font-headline-lg text-2xl text-on-surface leading-tight">Acquisition Manifest</h2>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={closeCart}
            className="inline-flex items-center justify-center w-9 h-9 border border-glass-stroke text-primary hover:bg-primary hover:text-obsidian-deep transition-colors"
            aria-label="Close manifest"
          >
            <span className="material-symbols-outlined text-xl">close</span>
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center px-8 py-16">
            <div className="w-20 h-20 rounded-full border border-glass-stroke flex items-center justify-center mb-6">
              <span className="material-symbols-outlined text-3xl text-outline/50">shopping_bag</span>
            </div>
            <h3 className="font-headline-lg text-2xl text-on-surface mb-3">The vault is empty</h3>
            <p className="font-body-md text-sm text-on-surface-variant leading-relaxed mb-8 max-w-xs">
              No artifacts secured yet. Explore the archives and claim something built to outlast the season.
            </p>
            <Link
              to="/shop"
              onClick={closeCart}
              className="btn-primary px-8 py-3.5 font-label-technical text-xs uppercase tracking-[0.2em]"
            >
              Enter the Archives
            </Link>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-6">
              <ul className="divide-y divide-glass-stroke/15">
                {items.map((item) => (
                  <li key={item.key} className="flex gap-4 py-5">
                    <Link
                      to={`/product/${item.slug}`}
                      onClick={closeCart}
                      className="shrink-0 w-20 h-24 overflow-hidden border border-glass-stroke/40 bg-obsidian-deep"
                      tabIndex={-1}
                      aria-hidden="true"
                    >
                      {item.image ? (
                        <img
                          src={assetUrl(item.image)}
                          alt=""
                          className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-500"
                        />
                      ) : null}
                    </Link>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="font-headline-lg text-base leading-snug text-on-surface">
                          <Link
                            to={`/product/${item.slug}`}
                            onClick={closeCart}
                            className="hover:text-primary transition-colors"
                          >
                            {item.title}
                          </Link>
                        </h3>
                        <span className="font-label-technical text-xs text-primary whitespace-nowrap">
                          {formatMoney(item.unitPrice * item.quantity)}
                        </span>
                      </div>

                      {item.variantLabel && item.optionName ? (
                        <p className="font-label-technical text-[10px] text-outline uppercase tracking-wider mt-1">
                          {item.optionName} // {item.variantLabel}
                        </p>
                      ) : null}

                      <div className="flex items-center justify-between gap-3 mt-3">
                        <QuantityStepper
                          size="sm"
                          value={item.quantity}
                          max={item.maxQuantity}
                          onChange={(next) => updateQuantity(item.key, next)}
                          label={`${item.title} quantity`}
                        />
                        <button
                          type="button"
                          onClick={() => removeItem(item.key)}
                          className="inline-flex items-center gap-1 font-label-technical text-[9px] uppercase tracking-widest text-outline hover:text-danger transition-colors"
                          aria-label={`Remove ${item.title} from manifest`}
                        >
                          <span className="material-symbols-outlined text-sm">delete</span>
                          Remove
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t border-glass-stroke bg-obsidian-deep/70 px-6 py-6 space-y-5">
              <div className="space-y-2 font-label-technical text-[11px] tracking-wide">
                <div className="flex justify-between gap-4 text-on-surface-variant">
                  <span>SUBTOTAL</span>
                  <span className="text-on-surface">{formatMoney(subtotal)}</span>
                </div>
                {discountActive ? (
                  <div className="flex justify-between gap-4 text-primary">
                    <span>DISCOUNT // {discountActive.code}</span>
                    <span>−{formatMoney(totals.discountAmount)}</span>
                  </div>
                ) : null}
                <div className="flex justify-between gap-4 text-on-surface-variant">
                  <span>SHIPPING &amp; TAX</span>
                  <span className="text-outline">CALCULATED AT CHECKOUT</span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 border-t border-glass-stroke/40 pt-4">
                <span className="font-label-technical text-[10px] uppercase tracking-[0.25em] text-on-surface-variant">
                  Estimated Total
                </span>
                <span className="font-headline-lg text-2xl text-primary">
                  {formatMoney(totals.total)}
                </span>
              </div>

              <div className="space-y-3">
                <Link
                  to="/checkout"
                  onClick={closeCart}
                  className="btn-primary w-full py-4 font-label-technical text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-2"
                >
                  <span className="material-symbols-outlined text-base">lock</span>
                  Proceed to Checkout
                </Link>
                <div className="grid grid-cols-2 gap-3">
                  <Link
                    to="/cart"
                    onClick={closeCart}
                    className="btn-ghost py-3 text-center font-label-technical text-[10px] uppercase tracking-[0.18em]"
                  >
                    Review Manifest
                  </Link>
                  <button
                    type="button"
                    onClick={closeCart}
                    className="btn-ghost py-3 text-center font-label-technical text-[10px] uppercase tracking-[0.18em]"
                  >
                    Keep Exploring
                  </button>
                </div>
              </div>

              <p className="font-label-technical text-[9px] text-outline/60 tracking-wide text-center">
                {IS_MOCK_CHECKOUT
                  ? 'SIMULATED PAYMENT VAULT // DEMO MODE — NO CHARGE'
                  : 'SECURE CHECKOUT // PAYMENT HANDLED BY OUR PAYMENT PARTNER'}
              </p>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
