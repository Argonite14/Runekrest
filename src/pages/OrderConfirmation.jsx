import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getOrder } from '../lib/services/orders';
import ProductImagePlaceholder from '../components/ProductImagePlaceholder';
import { formatDateTime, formatMoney } from '../lib/format';
import useDocumentTitle from '../hooks/useDocumentTitle';
import OrderTotals from '../components/OrderTotals';

function ReceiptNotice({ icon, label, title, children }) {
  return (
    <main className="page-shell relative z-10 pb-28 pt-32 md:pt-40">
      <div className="panel mx-auto max-w-2xl p-10 text-center md:p-14 animate-fade-up">
        <span className="material-symbols-outlined mb-5 text-4xl text-outline">{icon}</span>
        <h1 className="font-display text-3xl text-ink md:text-4xl">{title}</h1>
        <p className="lede-small mb-4 mt-2">{label}</p>
        {children}
      </div>
    </main>
  );
}

export default function OrderConfirmation() {
  const { id } = useParams();
  const [state, setState] = useState({ status: 'loading', order: null, error: '' });
  const [attempt, setAttempt] = useState(0);

  useDocumentTitle(state.order ? `Order ${state.order.id} | Runekrest` : 'Order confirmation | Runekrest');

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
          error: err?.message || 'The order could not be loaded.',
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
      <main className="page-shell relative z-10 pb-28 pt-32 md:pt-40">
        <div className="mx-auto max-w-3xl space-y-6" aria-busy="true" aria-label="Loading receipt">
          <div className="h-4 w-40 rounded bg-surface-container"></div>
          <div className="h-12 w-2/3 rounded bg-surface-container"></div>
          <div className="panel space-y-4 p-8">
            <div className="h-20 w-full rounded bg-surface-container"></div>
            <div className="h-20 w-full rounded bg-surface-container"></div>
          </div>
        </div>
      </main>
    );
  }

  if (state.status === 'error') {
    return (
      <ReceiptNotice icon="cloud_off" label="Something went wrong" title="Couldn’t load your order">
        <p className="mb-8 text-base leading-relaxed text-on-surface-variant">{state.error}</p>
        <div className="flex flex-col justify-center gap-3 sm:flex-row">
          <button type="button" onClick={handleRetry} className="btn-primary">
            Try again
          </button>
          <Link to="/contact" className="btn-ghost">
            Contact the studio
          </Link>
        </div>
      </ReceiptNotice>
    );
  }

  if (state.status === 'missing' || !state.order) {
    return (
      <ReceiptNotice icon="receipt_long" label={id ? `Reference ${id}` : 'Not found'} title="Order not found">
        <p className="mb-8 text-base leading-relaxed text-on-surface-variant">
          No order with that reference exists in this browser. Demo orders are stored only in the browser that
          placed them. Clearing site data or switching devices will hide them. If you completed a hosted payment,
          contact the studio with your confirmation email and we’ll trace the order.
        </p>
        <div className="flex flex-col justify-center gap-3 sm:flex-row">
          <Link to="/shop" className="btn-primary">
            Browse the shop
          </Link>
          <Link to="/contact" className="btn-ghost">
            Contact the studio
          </Link>
        </div>
      </ReceiptNotice>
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
    <main className="page-shell relative z-10 pb-24 pt-28 md:pt-36">
      {/* Receipt header */}
      <section className="mb-10 border-b border-glass-stroke pb-10">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <h1 className="font-display text-display font-medium leading-[1.02] text-ink">Order confirmed</h1>
            <p className="lede-small mt-3">
              Order {order.id}
              {order.simulated ? ' · Demo order' : ''}
            </p>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-on-surface-variant">
              Thank you for your order. A receipt is on its way to{' '}
              <span className="text-on-surface">{customer.email || 'your inbox'}</span>.
            </p>
          </div>

          <div className="flex shrink-0 flex-col gap-1 text-sm text-outline md:items-end">
            <span className="text-primary">{String(order.status || 'confirmed').replace(/_/g, ' ')}</span>
            <span>{formatDateTime(order.createdAt)}</span>
            <span>
              {itemCount} {itemCount === 1 ? 'item' : 'items'}
            </span>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 xl:gap-10">
        {/* Left column */}
        <div className="space-y-6 lg:col-span-8">
          {/* Line items */}
          <section className="panel overflow-hidden" aria-labelledby="receipt-items-heading">
            <div className="flex items-center justify-between gap-4 border-b border-glass-stroke px-5 py-4 md:px-6">
              <h2 id="receipt-items-heading" className="text-sm font-medium text-on-surface">
                Items
              </h2>
              <span className="text-xs text-outline">Order {order.id}</span>
            </div>

            <ul className="divide-y divide-glass-stroke">
              {items.map((item) => (
                <li key={`${item.productId}-${item.variantId}`} className="flex gap-4 p-5 md:gap-6 md:p-6">
                  <Link
                    to={item.slug ? `/product/${item.slug}` : '/shop'}
                    className="aspect-[4/5] w-20 shrink-0 overflow-hidden rounded-lg border border-glass-stroke bg-obsidian-deep md:w-24"
                    aria-label={`View ${item.title}`}
                  >
                    <ProductImagePlaceholder compact />
                  </Link>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <h3 className="font-display text-lg leading-snug text-on-surface md:text-xl">
                          {item.slug ? (
                            <Link
                              to={`/product/${item.slug}`}
                              className="transition-colors duration-150 hover:text-primary"
                            >
                              {item.title}
                            </Link>
                          ) : (
                            item.title
                          )}
                        </h3>
                        {item.variantLabel ? (
                          <p className="mt-1 text-sm text-outline">{item.variantLabel}</p>
                        ) : null}
                        {item.sku ? <p className="meta mt-1 text-xs text-outline">SKU {item.sku}</p> : null}
                        <p className="meta mt-2 text-xs text-outline">
                          {item.quantity} × {formatMoney(item.unitPrice)}
                        </p>
                      </div>
                      <span className="meta whitespace-nowrap text-sm text-primary md:text-base">
                        {formatMoney(item.lineTotal ?? item.unitPrice * item.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          {/* Shipping + payment */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <section className="panel p-6 md:p-7" aria-labelledby="receipt-shipping-heading">
              <div className="mb-5 flex items-center gap-3">
                <span className="material-symbols-outlined text-xl text-outline">local_shipping</span>
                <h2 id="receipt-shipping-heading" className="text-sm font-medium text-on-surface">
                  Shipping
                </h2>
              </div>
              <p className="mb-1 font-display text-lg text-on-surface">{customer.name || 'Customer'}</p>
              {addressLines.length > 0 ? (
                <address className="text-sm not-italic leading-relaxed text-on-surface-variant">
                  {addressLines.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </address>
              ) : (
                <p className="text-sm text-on-surface-variant">No address recorded.</p>
              )}

              <div className="my-5 border-t border-glass-stroke"></div>

              {method ? (
                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between gap-4">
                    <dt className="text-outline">Method</dt>
                    <dd className="text-right text-on-surface">{method.name}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-outline">Estimated delivery</dt>
                    <dd className="text-right text-on-surface">{method.eta}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-outline">Shipping</dt>
                    <dd className={method.price === 0 ? 'text-right text-primary' : 'text-right text-on-surface'}>
                      {method.price === 0 ? 'Free' : formatMoney(method.price)}
                    </dd>
                  </div>
                </dl>
              ) : null}
            </section>

            <section className="panel p-6 md:p-7" aria-labelledby="receipt-payment-heading">
              <div className="mb-5 flex items-center gap-3">
                <span className="material-symbols-outlined text-xl text-outline">verified_user</span>
                <h2 id="receipt-payment-heading" className="text-sm font-medium text-on-surface">
                  Payment
                </h2>
              </div>

              <dl className="space-y-3 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="shrink-0 text-outline">Email</dt>
                  <dd className="break-all text-right text-on-surface">{customer.email || 'Not provided'}</dd>
                </div>
                {customer.phone ? (
                  <div className="flex justify-between gap-4">
                    <dt className="shrink-0 text-outline">Phone</dt>
                    <dd className="text-right text-on-surface">{customer.phone}</dd>
                  </div>
                ) : null}
                <div className="flex justify-between gap-4">
                  <dt className="shrink-0 text-outline">Method</dt>
                  <dd className="text-right text-on-surface">{payment.label || 'Payment partner'}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="shrink-0 text-outline">Reference</dt>
                  <dd className="break-all text-right text-primary">{payment.reference || order.id}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="shrink-0 text-outline">Status</dt>
                  <dd className="text-right capitalize text-primary">{payment.status || 'authorized'}</dd>
                </div>
              </dl>

              <div className="my-5 border-t border-glass-stroke"></div>

              <p className="text-xs leading-relaxed text-outline">
                {order.simulated
                  ? 'Demo order: no payment was taken and no card details were collected. This receipt is stored only in this browser.'
                  : 'Payment was processed by our payment partner. Card details never touch Runekrest servers.'}
              </p>
            </section>
          </div>
        </div>

        {/* Right column: totals */}
        <aside className="space-y-5 lg:sticky lg:top-24 lg:col-span-4">
          <div className="panel p-6 md:p-7">
            <h2 className="mb-6 font-display text-2xl text-on-surface">Order total</h2>

            <OrderTotals
              subtotal={amounts.subtotal || 0}
              discountAmount={amounts.discount || 0}
              discountLabel={promo?.code || ''}
              shipping={amounts.shipping || 0}
              shippingLabel={method?.name || ''}
              tax={amounts.tax || 0}
              total={amounts.total || 0}
            />

            <div className="mt-6 space-y-3">
              <Link to="/shop" className="btn-primary w-full">
                Continue shopping
                <span className="material-symbols-outlined text-base">arrow_forward</span>
              </Link>
              <div className="grid grid-cols-2 gap-3">
                <button type="button" onClick={() => window.print()} className="btn-ghost">
                  <span className="material-symbols-outlined text-base">print</span>
                  Print
                </button>
                <Link to="/support" className="btn-ghost">
                  <span className="material-symbols-outlined text-base">menu_book</span>
                  Support
                </Link>
              </div>
            </div>

            <div className="mt-6 space-y-2 border-t border-glass-stroke pt-5 text-sm text-on-surface-variant">
              <p className="flex items-center gap-2">
                <span className="material-symbols-outlined text-base text-outline">inventory_2</span>
                Dispatched within 48 hours
              </p>
              <p className="flex items-center gap-2">
                <span className="material-symbols-outlined text-base text-outline">assignment_return</span>
                30-day returns · Two-year warranty
              </p>
              <p className="flex items-center gap-2">
                <span className="material-symbols-outlined text-base text-outline">support_agent</span>
                Questions?{' '}
                <Link to="/contact" className="text-primary hover:underline underline-offset-4">
                  Contact the studio
                </Link>
              </p>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
