import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { formatMoney } from '../lib/format';
import { assetUrl, IS_MOCK_CHECKOUT, STORE } from '../lib/config';
import useDocumentTitle from '../hooks/useDocumentTitle';
import QuantityStepper from '../components/QuantityStepper';
import OrderTotals from '../components/OrderTotals';
import FreeShippingMeter from '../components/FreeShippingMeter';
import PromoCodeForm from '../components/PromoCodeForm';

export default function Cart() {
  useDocumentTitle('Your Manifest | Runekrest');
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
    <div className="relative">
      <div className="absolute inset-0 noise-bg pointer-events-none"></div>

      <main className="pt-28 md:pt-36 pb-24 px-6 md:px-margin-desktop max-w-container-max mx-auto relative z-10">
        {/* Page header */}
        <section className="mb-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              <span className="font-label-technical text-xs text-primary uppercase tracking-[0.3em] block mb-4">
                Manifest // In Review
              </span>
              <h1 className="font-display-lg text-4xl md:text-6xl text-on-surface leading-none select-none">
                Acquisition Manifest
              </h1>
            </div>
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 font-label-technical text-[10px] uppercase tracking-[0.2em] text-on-surface-variant hover:text-primary transition-colors self-start md:self-auto pb-1"
            >
              <span className="material-symbols-outlined text-base">arrow_back</span>
              Continue exploring
            </Link>
          </div>
          <div className="technical-ruler"></div>
        </section>

        {items.length === 0 ? (
          <section className="glass-panel corner-brackets max-w-2xl mx-auto p-10 md:p-16 text-center">
            <div className="w-20 h-20 rounded-full border border-glass-stroke flex items-center justify-center mx-auto mb-6">
              <span className="material-symbols-outlined text-3xl text-outline/50">shopping_bag</span>
            </div>
            <h2 className="font-headline-lg text-2xl md:text-3xl text-on-surface mb-4">The vault is empty</h2>
            <p className="font-body-md text-sm md:text-base text-on-surface-variant leading-relaxed max-w-md mx-auto mb-9">
              Nothing has been secured yet. Walk the archives and choose an artifact built to outlast the
              season.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/shop" className="btn-primary px-8 py-3.5 font-label-technical text-xs uppercase tracking-[0.2em]">
                Enter the Archives
              </Link>
              <Link to="/support" className="btn-ghost px-8 py-3.5 font-label-technical text-xs uppercase tracking-[0.2em]">
                Read the Field Manual
              </Link>
            </div>
          </section>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 xl:gap-10 items-start">
            {/* Line items */}
            <section className="lg:col-span-8 glass-panel overflow-hidden" aria-label="Artifacts in your manifest">
              <div className="flex items-center justify-between gap-4 px-5 md:px-7 py-4 border-b border-glass-stroke">
                <span className="font-label-technical text-[10px] uppercase tracking-[0.2em] text-on-surface-variant">
                  {String(itemCount).padStart(2, '0')} {itemCount === 1 ? 'artifact' : 'artifacts'} secured
                </span>
                <button
                  type="button"
                  onClick={() => {
                    clearCart();
                    notify('Manifest cleared.', { tone: 'info' });
                  }}
                  className="font-label-technical text-[9px] uppercase tracking-[0.18em] text-outline hover:text-danger transition-colors inline-flex items-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-sm">delete_sweep</span>
                  Clear manifest
                </button>
              </div>

              <ul className="divide-y divide-glass-stroke/15">
                {items.map((item) => (
                  <li key={item.key} className="flex gap-4 md:gap-6 p-5 md:p-7">
                    <Link
                      to={`/product/${item.slug}`}
                      className="shrink-0 w-24 md:w-28 aspect-[4/5] overflow-hidden border border-glass-stroke/40 bg-obsidian-deep"
                      aria-label={`View ${item.title}`}
                    >
                      {item.image ? (
                        <img
                          src={assetUrl(item.image)}
                          alt=""
                          className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-500"
                        />
                      ) : null}
                    </Link>

                    <div className="flex-1 min-w-0 flex flex-col">
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <h2 className="font-headline-lg text-lg md:text-xl text-on-surface leading-snug">
                            <Link to={`/product/${item.slug}`} className="hover:text-primary transition-colors">
                              {item.title}
                            </Link>
                          </h2>
                          {item.variantLabel && item.optionName ? (
                            <p className="font-label-technical text-[10px] text-outline uppercase tracking-[0.18em] mt-1.5">
                              {item.optionName} // {item.variantLabel}
                            </p>
                          ) : null}
                          <p className="font-label-technical text-[10px] text-outline/80 tracking-wide mt-1">
                            UNIT {formatMoney(item.unitPrice)}
                          </p>
                        </div>
                        <span className="font-label-technical text-sm md:text-base text-primary whitespace-nowrap">
                          {formatMoney(item.unitPrice * item.quantity)}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 mt-4 md:mt-auto md:pt-4">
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
                            notify(`${item.title} removed from manifest.`, { tone: 'info' });
                          }}
                          className="inline-flex items-center gap-1.5 font-label-technical text-[9px] uppercase tracking-[0.18em] text-outline hover:text-danger transition-colors"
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

              <div className="px-5 md:px-7 py-6 border-t border-glass-stroke/40 bg-obsidian-deep/40">
                <div className="flex items-start gap-3">
                  <span className="material-symbols-outlined text-primary text-lg mt-0.5">sell</span>
                  <div className="flex-1">
                    <PromoCodeForm />
                  </div>
                </div>
              </div>
            </section>

            {/* Summary */}
            <aside className="lg:col-span-4 lg:sticky lg:top-28">
              <div className="glass-panel p-6 md:p-7">
                <div className="flex items-center justify-between gap-4 mb-6">
                  <h2 className="font-headline-lg text-2xl text-on-surface">Order Summary</h2>
                  <span className="font-label-technical text-[9px] text-outline uppercase tracking-[0.2em]">
                    Vault // 01
                  </span>
                </div>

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

                <div className="mt-7 space-y-3">
                  <Link
                    to="/checkout"
                    className="btn-primary w-full py-4 font-label-technical text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-2"
                  >
                    <span className="material-symbols-outlined text-base">lock</span>
                    Proceed to Checkout
                  </Link>
                  <p className="font-label-technical text-[9px] text-outline/70 tracking-wide text-center leading-relaxed">
                    {IS_MOCK_CHECKOUT
                      ? 'SIMULATED PAYMENT VAULT // DEMO — NOTHING WILL BE CHARGED'
                      : 'SECURE CHECKOUT // PAYMENT HANDLED BY OUR PAYMENT PARTNER'}
                  </p>
                </div>

                <div className="mt-6 pt-5 border-t border-glass-stroke/30 space-y-2.5 font-label-technical text-[9px] text-outline/80 uppercase tracking-wider">
                  <p className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-sm text-primary">local_shipping</span>
                    {shippingMethod.name} // {shippingMethod.eta}
                  </p>
                  <p className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-sm text-primary">verified_user</span>
                    30-day returns // 2-year forge warranty
                  </p>
                </div>
              </div>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}
