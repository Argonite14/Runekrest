import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { formatMoney } from '../lib/format';
import { IS_MOCK_CHECKOUT, STORE } from '../lib/config';
import ProductImagePlaceholder from '../components/ProductImagePlaceholder';
import useDocumentTitle from '../hooks/useDocumentTitle';
import QuantityStepper from '../components/QuantityStepper';
import OrderTotals from '../components/OrderTotals';
import FreeShippingMeter from '../components/FreeShippingMeter';
import PromoCodeForm from '../components/PromoCodeForm';

export default function Cart() {
  useDocumentTitle('Your cart | Runekrest');
  const {
    items,
    itemCount,
    subtotal,
    totals,
    discountActive,
    shippingMethod,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();
  const { notify } = useToast();

  return (
    <main className="page-shell relative z-10 pb-24 pt-28 md:pt-36">
      {/* Page header */}
      <section className="mb-10 border-b border-glass-stroke pb-10">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="eyebrow">Your selection</p>
            <h1 className="mt-4 font-display text-4xl leading-[1.05] text-on-surface md:text-6xl">Cart</h1>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 self-start pb-1 text-sm text-on-surface-variant transition-colors duration-150 hover:text-on-surface md:self-auto"
          >
            <span className="material-symbols-outlined text-base">arrow_back</span>
            Continue shopping
          </Link>
        </div>
      </section>

      {items.length === 0 ? (
        <section className="panel mx-auto max-w-2xl p-10 text-center md:p-16">
          <span className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full border border-glass-stroke text-outline">
            <span className="material-symbols-outlined text-2xl">shopping_bag</span>
          </span>
          <h2 className="mb-3 font-display text-2xl text-on-surface md:text-3xl">Your cart is empty</h2>
          <p className="mx-auto mb-8 max-w-md text-sm leading-relaxed text-on-surface-variant md:text-base">
            Nothing here yet. Browse the shop and find something built to last.
          </p>
          <div className="flex flex-col justify-center gap-3 sm:flex-row">
            <Link to="/shop" className="btn-primary">
              Browse the shop
            </Link>
            <Link to="/support" className="btn-ghost">
              Read the field manual
            </Link>
          </div>
        </section>
      ) : (
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 xl:gap-10">
          {/* Line items */}
          <section className="panel overflow-hidden lg:col-span-8" aria-label="Items in your cart">
            <div className="flex items-center justify-between gap-4 border-b border-glass-stroke px-5 py-4 md:px-6">
              <span className="text-sm text-on-surface-variant">
                {itemCount} {itemCount === 1 ? 'item' : 'items'}
              </span>
              <button
                type="button"
                onClick={() => {
                  clearCart();
                  notify('Cart cleared.', { tone: 'info' });
                }}
                className="inline-flex items-center gap-1.5 text-sm text-outline transition-colors duration-150 hover:text-danger"
              >
                <span className="material-symbols-outlined text-base">delete_sweep</span>
                Clear cart
              </button>
            </div>

            <ul className="divide-y divide-glass-stroke">
              {items.map((item) => (
                <li key={item.key} className="flex gap-4 p-5 md:gap-6 md:p-6">
                  <Link
                    to={`/product/${item.slug}`}
                    className="aspect-[4/5] w-24 shrink-0 overflow-hidden rounded-lg border border-glass-stroke bg-obsidian-deep md:w-28"
                    aria-label={`View ${item.title}`}
                  >
                    <ProductImagePlaceholder compact />
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <h2 className="font-display text-lg leading-snug text-on-surface md:text-xl">
                          <Link to={`/product/${item.slug}`} className="transition-colors duration-150 hover:text-primary">
                            {item.title}
                          </Link>
                        </h2>
                        {item.variantLabel && item.optionName ? (
                          <p className="mt-1 text-sm text-outline">
                            {item.optionName}: {item.variantLabel}
                          </p>
                        ) : null}
                        <p className="mt-1 text-sm text-outline">Unit price {formatMoney(item.unitPrice)}</p>
                      </div>
                      <span className="meta whitespace-nowrap text-sm text-primary md:text-base">
                        {formatMoney(item.unitPrice * item.quantity)}
                      </span>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 md:mt-auto md:pt-4">
                      <QuantityStepper
                        size="sm"
                        value={item.quantity}
                        max={item.maxQuantity}
                        onChange={(next) => updateQuantity(item.key, next)}
                        label={`${item.title} quantity`}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          removeItem(item.key);
                          notify(`${item.title} removed from cart.`, { tone: 'info' });
                        }}
                        className="inline-flex items-center gap-1.5 text-sm text-outline transition-colors duration-150 hover:text-danger"
                        aria-label={`Remove ${item.title} from cart`}
                      >
                        <span className="material-symbols-outlined text-base">delete</span>
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="border-t border-glass-stroke bg-obsidian-deep/40 px-5 py-6 md:px-6">
              <PromoCodeForm />
            </div>
          </section>

          {/* Summary */}
          <aside className="lg:sticky lg:top-24 lg:col-span-4">
            <div className="panel p-6 md:p-7">
              <h2 className="mb-6 font-display text-2xl text-on-surface">Order summary</h2>

              <FreeShippingMeter subtotal={subtotal} className="mb-6" />

              <OrderTotals
                subtotal={subtotal}
                discountAmount={totals.discountAmount}
                discountLabel={discountActive?.code || ''}
                shipping={totals.shipping}
                shippingLabel={shippingMethod.name}
                tax={totals.tax}
                taxRate={STORE.taxRate}
                total={totals.total}
              />

              <div className="mt-6 space-y-3">
                <Link to="/checkout" className="btn-primary w-full">
                  <span className="material-symbols-outlined text-base">lock</span>
                  Proceed to checkout
                </Link>
                <p className="text-center text-xs leading-relaxed text-outline">
                  {IS_MOCK_CHECKOUT
                    ? 'Demo checkout — nothing will be charged.'
                    : 'Secure checkout handled by our payment partner.'}
                </p>
              </div>

              <div className="mt-6 space-y-2 border-t border-glass-stroke pt-5 text-sm text-on-surface-variant">
                <p className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-base text-outline">local_shipping</span>
                  {shippingMethod.name} · {shippingMethod.eta}
                </p>
                <p className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-base text-outline">verified_user</span>
                  30-day returns · Two-year warranty
                </p>
              </div>
            </div>
          </aside>
        </div>
      )}
    </main>
  );
}
