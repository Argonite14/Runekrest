import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getOrder } from '../lib/services/orders';
import { assetUrl } from '../lib/config';
import { formatDateTime, formatMoney } from '../lib/format';
import useDocumentTitle from '../hooks/useDocumentTitle';
import OrderTotals from '../components/OrderTotals';

function ReceiptNotice({ icon, kicker, title, children }) {
  return (
    <main className="relative z-10 pt-32 md:pt-40 pb-28 px-6 md:px-margin-desktop max-w-container-max mx-auto">
      <div className="glass-panel corner-brackets max-w-2xl mx-auto p-10 md:p-14 text-center animate-fade-up">
        <span className="material-symbols-outlined text-5xl text-primary/80 mb-5">{icon}</span>
        <p className="font-label-technical text-[10px] text-primary uppercase tracking-[0.3em] mb-3">{kicker}</p>
        <h1 className="font-headline-lg text-3xl md:text-4xl text-on-surface mb-4">{title}</h1>
        {children}
      </div>
    </main>
  );
}

export default function OrderConfirmation() {
  const { id } = useParams();
  const [state, setState] = useState({ status: 'loading', order: null, error: '' });
  const [attempt, setAttempt] = useState(0);

  useDocumentTitle(state.order ? `Receipt ${state.order.id} | Runekrest` : 'Acquisition Receipt | Runekrest');

  useEffect(() => {
    let active = true;
    getOrder(id)
      .then((order) => {
        if (!active) return;
        if (!order) setState({ status: 'missing', order: null, error: '' });
        else setState({ status: 'ready', order, error: '' });
      })
      .catch((err) => {
        if (!active) return;
        setState({
          status: 'error',
          order: null,
          error: err?.message || 'The receipt vault could not be reached.',
        });
      });
    return () => {
      active = false;
    };
  }, [id, attempt]);

  const handleRetry = () => {
    setState({ status: 'loading', order: null, error: '' });
    setAttempt((prev) => prev + 1);
  };

  if (state.status === 'loading') {
    return (
      <div className="relative">
        <div className="absolute inset-0 noise-bg pointer-events-none"></div>
        <main className="relative z-10 pt-32 md:pt-40 pb-28 px-6 md:px-margin-desktop max-w-container-max mx-auto">
          <div className="max-w-3xl mx-auto animate-pulse space-y-6" aria-label="Loading receipt">
            <div className="h-4 w-40 bg-surface-container"></div>
            <div className="h-12 w-2/3 bg-surface-container"></div>
            <div className="glass-panel p-8 space-y-4">
              <div className="h-20 w-full bg-surface-container"></div>
              <div className="h-20 w-full bg-surface-container"></div>
              <div className="h-20 w-full bg-surface-container"></div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (state.status === 'error') {
    return (
      <div className="relative">
        <div className="absolute inset-0 noise-bg pointer-events-none"></div>
        <ReceiptNotice icon="cloud_off" kicker="CONNECTION_INTERRUPTED" title="Receipt vault out of reach">
          <p className="font-body-md text-sm md:text-base text-on-surface-variant leading-relaxed mb-8">{state.error}</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              type="button"
              onClick={handleRetry}
              className="btn-primary px-8 py-3.5 font-label-technical text-xs uppercase tracking-widest"
            >
              Retry Lookup
            </button>
            <Link to="/contact" className="btn-ghost px-8 py-3.5 font-label-technical text-xs uppercase tracking-widest">
              Contact the Studio
            </Link>
          </div>
        </ReceiptNotice>
      </div>
    );
  }

  if (state.status === 'missing' || !state.order) {
    return (
      <div className="relative">
        <div className="absolute inset-0 noise-bg pointer-events-none"></div>
        <ReceiptNotice icon="receipt_long" kicker={`RECEIPT_NOT_FOUND // ${String(id || 'UNKNOWN').toUpperCase()}`} title="Receipt not located">
          <p className="font-body-md text-sm md:text-base text-on-surface-variant leading-relaxed mb-8">
            No receipt with that reference exists in this vault. Demo orders are stored only in the browser that placed
            them — clearing site data or switching devices will hide them. If you completed a hosted payment, contact
            the studio with your confirmation email and we will trace the order.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/shop" className="btn-primary px-8 py-3.5 font-label-technical text-xs uppercase tracking-widest">
              Enter the Archives
            </Link>
            <Link to="/contact" className="btn-ghost px-8 py-3.5 font-label-technical text-xs uppercase tracking-widest">
              Contact the Studio
            </Link>
          </div>
        </ReceiptNotice>
      </div>
    );
  }

  const { order } = state;
  const items = Array.isArray(order.items) ? order.items : [];
  const amounts = order.amounts || {};
  const promo = order.promo || null;
  const method = order.shippingMethod || null;
  const address = order.shippingAddress || {};
  const customer = order.customer || {};
  const payment = order.payment || {};
  const itemCount = items.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);

  const addressLines = [
    address.address1,
    address.address2,
    [address.postalCode, address.city].filter(Boolean).join(' '),
    [address.region, address.country].filter(Boolean).join(', '),
  ].filter(Boolean);

  return (
    <div className="relative">
      <div className="absolute inset-0 noise-bg pointer-events-none"></div>

      <main className="relative z-10 pt-28 md:pt-36 pb-24 px-6 md:px-margin-desktop max-w-container-max mx-auto">
        {/* Receipt header */}
        <section className="mb-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-6">
            <div>
              <span className="font-label-technical text-xs text-primary uppercase tracking-[0.3em] flex flex-wrap items-center gap-x-3 gap-y-1 mb-4">
                <span>Receipt // {order.id}</span>
                {order.simulated ? <span className="text-outline">// Simulated Acquisition</span> : null}
              </span>
              <h1 className="font-display-lg text-4xl md:text-6xl text-on-surface leading-none select-none">
                Acquisition Confirmed
              </h1>
              <p className="mt-5 font-body-md text-sm md:text-base text-on-surface-variant leading-relaxed max-w-xl">
                Your manifest has been sealed and queued for dispatch from the Iron Vault. A receipt is on its way to{' '}
                <span className="text-primary">{customer.email || 'your inbox'}</span>.
              </p>
            </div>

            <div className="flex flex-col md:items-end gap-2 shrink-0">
              <span className="inline-flex items-center gap-2 border border-primary/40 bg-primary/10 px-3.5 py-1.5 rounded-full font-label-technical text-[10px] text-primary uppercase tracking-[0.2em]">
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"></span>
                {String(order.status || 'confirmed').replace(/_/g, ' ')}
              </span>
              <span className="font-label-technical text-[10px] text-outline tracking-[0.15em] uppercase">
                {formatDateTime(order.createdAt)}
              </span>
              <span className="font-label-technical text-[10px] text-outline tracking-[0.15em] uppercase">
                {String(itemCount).padStart(2, '0')} {itemCount === 1 ? 'artifact' : 'artifacts'} secured
              </span>
            </div>
          </div>
          <div className="technical-ruler"></div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 xl:gap-10 items-start">
          {/* Left column */}
          <div className="lg:col-span-8 space-y-8">
            {/* Line items */}
            <section className="glass-panel overflow-hidden" aria-labelledby="receipt-items-heading">
              <div className="flex items-center justify-between gap-4 px-5 md:px-7 py-4 border-b border-glass-stroke">
                <h2
                  id="receipt-items-heading"
                  className="font-label-technical text-[10px] uppercase tracking-[0.2em] text-on-surface-variant"
                >
                  Secured Artifacts
                </h2>
                <span className="font-label-technical text-[9px] text-outline uppercase tracking-[0.2em]">
                  Manifest // {order.id}
                </span>
              </div>

              <ul className="divide-y divide-glass-stroke/15">
                {items.map((item) => (
                  <li key={`${item.productId}-${item.variantId}`} className="flex gap-4 md:gap-6 p-5 md:p-7">
                    <Link
                      to={item.slug ? `/product/${item.slug}` : '/shop'}
                      className="shrink-0 w-20 md:w-24 aspect-[4/5] overflow-hidden border border-glass-stroke/40 bg-obsidian-deep"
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

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <h3 className="font-headline-lg text-lg md:text-xl text-on-surface leading-snug">
                            {item.slug ? (
                              <Link to={`/product/${item.slug}`} className="hover:text-primary transition-colors">
                                {item.title}
                              </Link>
                            ) : (
                              item.title
                            )}
                          </h3>
                          {item.variantLabel ? (
                            <p className="font-label-technical text-[10px] text-outline uppercase tracking-[0.18em] mt-1.5">
                              Configuration // {item.variantLabel}
                            </p>
                          ) : null}
                          {item.sku ? (
                            <p className="font-label-technical text-[9px] text-outline/70 uppercase tracking-[0.18em] mt-1">
                              SKU // {item.sku}
                            </p>
                          ) : null}
                          <p className="font-label-technical text-[10px] text-outline/80 tracking-wide mt-2">
                            {String(item.quantity).padStart(2, '0')} × {formatMoney(item.unitPrice)}
                          </p>
                        </div>
                        <span className="font-label-technical text-sm md:text-base text-primary whitespace-nowrap">
                          {formatMoney(item.lineTotal ?? item.unitPrice * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            {/* Coordinates + payment */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <section className="glass-panel p-6 md:p-7" aria-labelledby="receipt-dispatch-heading">
                <div className="flex items-center gap-3 mb-5">
                  <span className="material-symbols-outlined text-primary text-xl">local_shipping</span>
                  <h2
                    id="receipt-dispatch-heading"
                    className="font-label-technical text-[10px] text-primary uppercase tracking-[0.25em]"
                  >
                    Dispatch Coordinates
                  </h2>
                </div>
                <p className="font-headline-lg text-lg text-on-surface mb-1">{customer.name || 'Operator'}</p>
                {addressLines.length > 0 ? (
                  <address className="not-italic font-body-md text-sm text-on-surface-variant leading-relaxed">
                    {addressLines.map((line) => (
                      <span key={line} className="block">
                        {line}
                      </span>
                    ))}
                  </address>
                ) : (
                  <p className="font-body-md text-sm text-on-surface-variant">No address recorded.</p>
                )}

                <div className="technical-divider my-5 opacity-50"></div>

                {method ? (
                  <dl className="space-y-2 font-label-technical text-[10px] uppercase tracking-wide">
                    <div className="flex justify-between gap-4">
                      <dt className="text-outline">Carrier</dt>
                      <dd className="text-on-surface text-right">{method.name}</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-outline">ETA</dt>
                      <dd className="text-on-surface text-right">{method.eta}</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-outline">Freight</dt>
                      <dd className={method.price === 0 ? 'text-primary text-right' : 'text-on-surface text-right'}>
                        {method.price === 0 ? 'Complimentary' : formatMoney(method.price)}
                      </dd>
                    </div>
                  </dl>
                ) : null}
              </section>

              <section className="glass-panel p-6 md:p-7" aria-labelledby="receipt-payment-heading">
                <div className="flex items-center gap-3 mb-5">
                  <span className="material-symbols-outlined text-primary text-xl">verified_user</span>
                  <h2
                    id="receipt-payment-heading"
                    className="font-label-technical text-[10px] text-primary uppercase tracking-[0.25em]"
                  >
                    Signal &amp; Payment
                  </h2>
                </div>

                <dl className="space-y-3 font-label-technical text-[10px] uppercase tracking-wide">
                  <div className="flex justify-between gap-4">
                    <dt className="text-outline shrink-0">Email</dt>
                    <dd className="text-on-surface text-right break-all normal-case">{customer.email || '—'}</dd>
                  </div>
                  {customer.phone ? (
                    <div className="flex justify-between gap-4">
                      <dt className="text-outline shrink-0">Phone</dt>
                      <dd className="text-on-surface text-right">{customer.phone}</dd>
                    </div>
                  ) : null}
                  <div className="flex justify-between gap-4">
                    <dt className="text-outline shrink-0">Vault</dt>
                    <dd className="text-on-surface text-right">{payment.label || 'Payment partner'}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-outline shrink-0">Reference</dt>
                    <dd className="text-primary text-right break-all">{payment.reference || order.id}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-outline shrink-0">Status</dt>
                    <dd className="text-primary text-right">{String(payment.status || 'authorized').toUpperCase()}</dd>
                  </div>
                </dl>

                <div className="technical-divider my-5 opacity-50"></div>

                <p className="font-label-technical text-[9px] text-outline/80 tracking-wide leading-relaxed">
                  {order.simulated
                    ? 'Simulated acquisition // demo mode. No funds moved and no card details were collected. This receipt is stored only in this browser.'
                    : 'Payment was processed by our hosted payment partner. Card details never touch Runekrest servers.'}
                </p>
              </section>
            </div>
          </div>

          {/* Right column: totals */}
          <aside className="lg:col-span-4 lg:sticky lg:top-28 space-y-5">
            <div className="glass-panel p-6 md:p-7">
              <div className="flex items-center justify-between gap-4 mb-6">
                <h2 className="font-headline-lg text-2xl text-on-surface">Receipt Total</h2>
                <span className="font-label-technical text-[9px] text-outline uppercase tracking-[0.2em]">
                  Paid // 01
                </span>
              </div>

              <OrderTotals
                subtotal={amounts.subtotal || 0}
                discountAmount={amounts.discount || 0}
                discountLabel={promo?.code || ''}
                shipping={amounts.shipping || 0}
                shippingLabel={method?.name || ''}
                tax={amounts.tax || 0}
                total={amounts.total || 0}
              />

              <div className="mt-7 space-y-3">
                <Link
                  to="/shop"
                  className="btn-primary w-full py-4 font-label-technical text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-2"
                >
                  Continue Exploring
                  <span className="material-symbols-outlined text-base">arrow_forward</span>
                </Link>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="btn-ghost py-3 text-center font-label-technical text-[10px] uppercase tracking-[0.18em] inline-flex items-center justify-center gap-1.5"
                  >
                    <span className="material-symbols-outlined text-sm">print</span>
                    Print
                  </button>
                  <Link
                    to="/support"
                    className="btn-ghost py-3 text-center font-label-technical text-[10px] uppercase tracking-[0.18em] inline-flex items-center justify-center gap-1.5"
                  >
                    <span className="material-symbols-outlined text-sm">menu_book</span>
                    Field Manual
                  </Link>
                </div>
              </div>

              <div className="mt-6 pt-5 border-t border-glass-stroke/30 space-y-2.5 font-label-technical text-[9px] text-outline/80 uppercase tracking-wider">
                <p className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-sm text-primary">inventory_2</span>
                  Sealed &amp; dispatched within 48 hours
                </p>
                <p className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-sm text-primary">assignment_return</span>
                  30-day return protocol // 2-year forge warranty
                </p>
                <p className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-sm text-primary">support_agent</span>
                  Questions?{' '}
                  <Link to="/contact" className="text-primary hover:underline underline-offset-4">
                    Signal the studio
                  </Link>
                </p>
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
