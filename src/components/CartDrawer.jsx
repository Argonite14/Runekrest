import { useCallback, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { formatMoney } from '../lib/format';
import { IS_MOCK_CHECKOUT } from '../lib/config';
import ProductImagePlaceholder from './ProductImagePlaceholder';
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
      <div className="fixed inset-0 z-[400] bg-ink/60 animate-fade-in" onClick={closeCart} aria-hidden="true"></div>

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Cart"
        id="cart-drawer"
        className="fixed inset-y-0 right-0 z-[410] flex w-full flex-col border-l border-rule bg-paper animate-slide-in-right sm:w-[440px]"
      >
        <div className="flex items-start justify-between gap-4 border-b border-rule px-6 py-5">
          <div>
            <h2 className="font-display text-3xl font-medium leading-tight text-ink">Cart</h2>
            <p className="mt-1 text-sm text-muted">
              {itemCount} {itemCount === 1 ? 'item' : 'items'}
            </p>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={closeCart}
            className="inline-flex h-10 items-center border border-rule px-3 text-sm text-ink transition-colors duration-150 hover:border-ink"
          >
            Close
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 py-16 text-center">
            <h3 className="font-display text-2xl text-ink">Your cart is empty</h3>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted">
              Nothing here yet. Browse the collection and find something built to last.
            </p>
            <Link to="/shop" onClick={closeCart} className="btn-primary mt-6">
              Browse the collection
            </Link>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-6">
              <ul className="divide-y divide-rule">
                {items.map((item) => (
                  <li key={item.key} className="flex gap-4 py-5">
                    <Link
                      to={`/product/${item.slug}`}
                      onClick={closeCart}
                      className="h-24 w-20 shrink-0 overflow-hidden border border-rule"
                      tabIndex={-1}
                      aria-hidden="true"
                    >
                      <ProductImagePlaceholder compact />
                    </Link>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="font-display text-lg leading-snug text-ink">
                          <Link
                            to={`/product/${item.slug}`}
                            onClick={closeCart}
                            className="transition-colors duration-150 hover:text-accent"
                          >
                            {item.title}
                          </Link>
                        </h3>
                        <span className="meta whitespace-nowrap text-ink">
                          {formatMoney(item.unitPrice * item.quantity)}
                        </span>
                      </div>

                      {item.variantLabel && item.optionName ? (
                        <p className="mt-1 text-xs text-muted">
                          {item.optionName}: {item.variantLabel}
                        </p>
                      ) : null}

                      <div className="mt-3 flex items-center justify-between gap-3">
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
                          className="text-xs text-muted underline underline-offset-4 transition-colors duration-150 hover:text-danger"
                          aria-label={`Remove ${item.title} from cart`}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-5 border-t border-rule bg-paper-2 px-6 py-6">
              <div className="space-y-2 text-sm">
                <div className="flex justify-between gap-4 text-muted">
                  <span>Subtotal</span>
                  <span className="tabular-nums text-ink">{formatMoney(subtotal)}</span>
                </div>
                {discountActive ? (
                  <div className="flex justify-between gap-4 text-accent">
                    <span>Discount ({discountActive.code})</span>
                    <span className="tabular-nums">−{formatMoney(totals.discountAmount)}</span>
                  </div>
                ) : null}
                <div className="flex justify-between gap-4 text-muted">
                  <span>Shipping and tax</span>
                  <span>Calculated at checkout</span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 border-t border-rule pt-4">
                <span className="text-sm font-medium text-ink">Estimated total</span>
                <span className="font-display text-2xl font-medium tabular-nums text-ink">
                  {formatMoney(totals.total)}
                </span>
              </div>

              <div className="space-y-3">
                <Link to="/checkout" onClick={closeCart} className="btn-primary w-full">
                  Checkout
                </Link>
                <div className="grid grid-cols-2 gap-3">
                  <Link to="/cart" onClick={closeCart} className="btn-ghost text-sm">
                    View cart
                  </Link>
                  <button type="button" onClick={closeCart} className="btn-ghost text-sm">
                    Keep shopping
                  </button>
                </div>
              </div>

              <p className="text-center text-xs leading-relaxed text-muted">
                {IS_MOCK_CHECKOUT
                  ? 'Demo mode. No real charges.'
                  : 'Secure checkout handled by our payment partner'}
              </p>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
