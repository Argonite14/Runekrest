import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { beginCheckout } from '../lib/services/checkout';
import { CHECKOUT_PROVIDER_LABEL, IS_MOCK_CHECKOUT, STORE } from '../lib/config';
import ProductImagePlaceholder from '../components/ProductImagePlaceholder';
import { formatMoney } from '../lib/format';
import { getShippingCost } from '../lib/totals';
import useDocumentTitle from '../hooks/useDocumentTitle';
import useLockBodyScroll from '../hooks/useLockBodyScroll';
import Field from '../components/Field';
import OrderTotals from '../components/OrderTotals';
import PromoCodeForm from '../components/PromoCodeForm';
import Logomark from '../components/Logomark';

const COUNTRIES = [
  'Norway',
  'United States',
  'United Kingdom',
  'Canada',
  'Germany',
  'Sweden',
  'Denmark',
  'Finland',
  'France',
  'Netherlands',
  'Australia',
  'Japan',
  'Singapore',
];

const INITIAL_FORM = {
  email: '',
  name: '',
  phone: '',
  address1: '',
  address2: '',
  city: '',
  region: '',
  postalCode: '',
  country: 'Norway',
};

function validateCheckout(form) {
  const errors = {};
  const email = form.email.trim();
  if (!email) errors.email = 'Enter your email address for the receipt.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errors.email = 'Enter a valid email address.';

  if (!form.name.trim()) errors.name = 'Enter your full name.';
  else if (form.name.trim().length < 2) errors.name = 'Enter your full name.';

  if (form.phone.trim() && !/^[+()\d\s.-]{6,20}$/.test(form.phone.trim())) {
    errors.phone = 'Enter a valid phone number or leave this blank.';
  }

  if (!form.address1.trim()) errors.address1 = 'Enter your street address.';
  if (!form.city.trim()) errors.city = 'Enter your city.';
  if (!form.postalCode.trim()) errors.postalCode = 'Enter your postal code.';
  if (!form.country) errors.country = 'Select a country.';
  return errors;
}

function AuthorizationOverlay({ steps, activeStep }) {
  useLockBodyScroll(true);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-obsidian-deep/95 px-6 backdrop-blur-xl animate-fade-in"
      role="alertdialog"
      aria-modal="true"
      aria-label="Placing your order"
    >
      <div className="panel w-full max-w-md p-8 text-center animate-scale-in md:p-10">
        <div className="relative mx-auto mb-7 h-20 w-20">
          <div className="absolute inset-0 rounded-full border border-glass-stroke"></div>
          <div className="absolute inset-0 animate-spin rounded-full border-t-2 border-primary"></div>
          <div className="absolute inset-3 flex items-center justify-center rounded-full border border-glass-stroke bg-obsidian-deep">
            <Logomark className="h-8 w-8 text-primary" />
          </div>
        </div>

        <p className="eyebrow">Checkout</p>
        <h2 className="mb-6 mt-2 font-display text-2xl text-on-surface">
          {IS_MOCK_CHECKOUT ? 'Placing your order' : 'Opening secure checkout'}
        </h2>

        <ul className="mb-7 space-y-3 text-left text-sm">
          {steps.map((step, index) => {
            const done = index < activeStep;
            const current = index === activeStep;
            return (
              <li
                key={step}
                className={`flex items-center gap-3 ${
                  done ? 'text-primary' : current ? 'text-on-surface' : 'text-outline'
                }`}
              >
                <span className="material-symbols-outlined text-base">
                  {done ? 'check_circle' : current ? 'progress_activity' : 'radio_button_unchecked'}
                </span>
                <span>{step}</span>
              </li>
            );
          })}
        </ul>

        <p className="text-xs leading-relaxed text-outline">
          Please keep this page open.{' '}
          {IS_MOCK_CHECKOUT
            ? 'This is a demo order — no payment will be taken.'
            : 'You may be redirected to our payment partner.'}
        </p>
      </div>
    </div>
  );
}

export default function Checkout() {
  useDocumentTitle('Checkout | Runekrest');
  const navigate = useNavigate();
  const {
    items,
    itemCount,
    subtotal,
    totals,
    discount,
    discountActive,
    shippingMethodId,
    shippingMethod,
    setShippingMethod,
    clearCart,
    closeCart,
  } = useCart();
  const { notify } = useToast();

  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [phase, setPhase] = useState('idle'); // idle | authorizing
  const [activeStep, setActiveStep] = useState(0);
  const [submitError, setSubmitError] = useState('');

  const authSteps = useMemo(
    () =>
      IS_MOCK_CHECKOUT
        ? ['Confirming order details', 'Checking delivery and totals', 'Creating your receipt']
        : ['Confirming order details', 'Opening a secure session', 'Redirecting to payment partner'],
    [],
  );

  const updateField = (field) => (event) => {
    const { value } = event.target;
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (phase === 'authorizing') return;

    const nextErrors = validateCheckout(form);
    setErrors(nextErrors);
    const errorFields = Object.keys(nextErrors);
    if (errorFields.length > 0) {
      setSubmitError('Some fields need attention before you can continue.');
      const firstField = document.getElementById(`checkout-${errorFields[0]}`);
      if (firstField) firstField.focus();
      return;
    }
    if (items.length === 0) return;

    setSubmitError('');
    setPhase('authorizing');
    setActiveStep(0);
    const stepTimer = setInterval(() => {
      setActiveStep((prev) => Math.min(prev + 1, authSteps.length - 1));
    }, 520);

    try {
      const result = await beginCheckout({
        items,
        customer: { name: form.name, email: form.email, phone: form.phone },
        shippingAddress: {
          address1: form.address1,
          address2: form.address2,
          city: form.city,
          region: form.region,
          postalCode: form.postalCode,
          country: form.country,
        },
        shippingMethodId,
        discount,
      });

      if (result.type === 'redirect') {
        // Hosted checkout: the backend created a session with the payment provider.
        window.location.assign(result.url);
        return;
      }

      const { order } = result;
      closeCart();
      clearCart();
      notify(`Order placed. Receipt ${order.id} is ready.`, { tone: 'success' });
      navigate(`/order/${order.id}`, { replace: true });
    } catch (err) {
      setPhase('idle');
      const message = err?.message || 'Payment could not be completed. Check your connection and try again.';
      setSubmitError(message);
      notify(message, { tone: 'error' });
    } finally {
      clearInterval(stepTimer);
    }
  };

  const isAuthorizing = phase === 'authorizing';

  return (
    <div className="relative">
      <main className="page-shell pb-24 pt-28 md:pt-36">
        {/* Header */}
        <section className="mb-10 border-b border-glass-stroke pb-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="eyebrow">Checkout</p>
            <ol className="flex items-center gap-2 text-sm text-outline">
              <li>
                <Link to="/cart" className="transition-colors duration-150 hover:text-on-surface">
                  Cart
                </Link>
              </li>
              <li aria-hidden="true">
                <span className="material-symbols-outlined text-base">chevron_right</span>
              </li>
              <li className="text-primary" aria-current="step">
                Details
              </li>
              <li aria-hidden="true">
                <span className="material-symbols-outlined text-base">chevron_right</span>
              </li>
              <li>{IS_MOCK_CHECKOUT ? 'Confirmation' : 'Payment'}</li>
            </ol>
          </div>
          <div className="mt-4 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <h1 className="font-display text-4xl leading-[1.05] text-on-surface md:text-6xl">Checkout</h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-on-surface-variant">
                Confirm your details and choose a delivery method. Payment is completed through{' '}
                <span className="text-on-surface">{CHECKOUT_PROVIDER_LABEL}</span>
                {IS_MOCK_CHECKOUT ? ' — this is demo mode, so nothing is charged.' : ' when you continue.'}
              </p>
            </div>
            <Link
              to="/cart"
              className="inline-flex items-center gap-2 self-start pb-1 text-sm text-on-surface-variant transition-colors duration-150 hover:text-on-surface md:self-auto"
            >
              <span className="material-symbols-outlined text-base">arrow_back</span>
              Back to cart
            </Link>
          </div>
        </section>

        {items.length === 0 ? (
          <section className="panel mx-auto max-w-2xl p-10 text-center md:p-16">
            <span className="material-symbols-outlined mb-4 text-4xl text-outline">shopping_bag</span>
            <h2 className="mb-3 font-display text-2xl text-on-surface md:text-3xl">Your cart is empty</h2>
            <p className="mx-auto mb-8 max-w-md text-base leading-relaxed text-on-surface-variant">
              Add at least one item to your cart before checking out.
            </p>
            <Link to="/shop" className="btn-primary">
              Browse the shop
            </Link>
          </section>
        ) : (
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 xl:gap-10">
            {/* Form column */}
            <form onSubmit={handleSubmit} noValidate className="space-y-6 lg:col-span-7">
              {/* Contact */}
              <section className="panel p-6 md:p-8" aria-labelledby="checkout-contact-heading">
                <div className="mb-2 flex items-baseline justify-between gap-4">
                  <h2 id="checkout-contact-heading" className="font-display text-2xl text-on-surface">
                    Contact
                  </h2>
                  <span className="meta text-xs text-outline">01</span>
                </div>
                <p className="mb-7 text-sm text-on-surface-variant">
                  We’ll send your receipt and tracking updates here.
                </p>
                <div className="grid grid-cols-1 gap-x-6 gap-y-6 md:grid-cols-2">
                  <Field
                    id="checkout-email"
                    name="email"
                    label="Email address"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={updateField('email')}
                    error={errors.email}
                    className="md:col-span-2"
                  />
                  <Field
                    id="checkout-name"
                    name="name"
                    label="Full name"
                    type="text"
                    required
                    autoComplete="name"
                    placeholder="Your name"
                    value={form.name}
                    onChange={updateField('name')}
                    error={errors.name}
                  />
                  <Field
                    id="checkout-phone"
                    name="phone"
                    label="Phone (optional)"
                    type="tel"
                    autoComplete="tel"
                    placeholder="+47 400 00 000"
                    value={form.phone}
                    onChange={updateField('phone')}
                    error={errors.phone}
                  />
                </div>
              </section>

              {/* Shipping address */}
              <section className="panel p-6 md:p-8" aria-labelledby="checkout-address-heading">
                <div className="mb-2 flex items-baseline justify-between gap-4">
                  <h2 id="checkout-address-heading" className="font-display text-2xl text-on-surface">
                    Shipping address
                  </h2>
                  <span className="meta text-xs text-outline">02</span>
                </div>
                <p className="mb-7 text-sm text-on-surface-variant">Where should we deliver your order?</p>
                <div className="grid grid-cols-1 gap-x-6 gap-y-6 md:grid-cols-2">
                  <Field
                    id="checkout-address1"
                    name="address1"
                    label="Street address"
                    required
                    autoComplete="address-line1"
                    placeholder="Street and number"
                    value={form.address1}
                    onChange={updateField('address1')}
                    error={errors.address1}
                    className="md:col-span-2"
                  />
                  <Field
                    id="checkout-address2"
                    name="address2"
                    label="Apartment, suite, etc. (optional)"
                    autoComplete="address-line2"
                    placeholder="Apartment, floor, unit"
                    value={form.address2}
                    onChange={updateField('address2')}
                    error={errors.address2}
                    className="md:col-span-2"
                  />
                  <Field
                    id="checkout-city"
                    name="city"
                    label="City"
                    required
                    autoComplete="address-level2"
                    placeholder="City"
                    value={form.city}
                    onChange={updateField('city')}
                    error={errors.city}
                  />
                  <Field
                    id="checkout-postalCode"
                    name="postalCode"
                    label="Postal code"
                    required
                    autoComplete="postal-code"
                    placeholder="0000"
                    value={form.postalCode}
                    onChange={updateField('postalCode')}
                    error={errors.postalCode}
                  />
                  <Field
                    id="checkout-region"
                    name="region"
                    label="Region / state (optional)"
                    autoComplete="address-level1"
                    placeholder="County, state or province"
                    value={form.region}
                    onChange={updateField('region')}
                    error={errors.region}
                  />
                  <Field
                    id="checkout-country"
                    name="country"
                    as="select"
                    label="Country"
                    required
                    autoComplete="country-name"
                    value={form.country}
                    onChange={updateField('country')}
                    error={errors.country}
                  >
                    {COUNTRIES.map((country) => (
                      <option key={country} value={country}>
                        {country}
                      </option>
                    ))}
                  </Field>
                </div>
              </section>

              {/* Delivery method */}
              <section className="panel p-6 md:p-8" aria-labelledby="checkout-delivery-heading">
                <div className="mb-2 flex items-baseline justify-between gap-4">
                  <h2 id="checkout-delivery-heading" className="font-display text-2xl text-on-surface">
                    Delivery method
                  </h2>
                  <span className="meta text-xs text-outline">03</span>
                </div>
                <p className="mb-7 text-sm text-on-surface-variant">
                  Standard shipping is free on orders over {formatMoney(STORE.freeShippingThreshold)}.
                </p>
                <div className="grid gap-4 sm:grid-cols-2" role="radiogroup" aria-label="Delivery method">
                  {STORE.shippingMethods.map((method) => {
                    const selected = shippingMethodId === method.id;
                    const cost = subtotal > 0 ? getShippingCost(method.id, subtotal) : method.price;
                    return (
                      <label
                        key={method.id}
                        className={`relative flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition-colors duration-150 ${
                          selected
                            ? 'border-primary bg-primary/[0.06]'
                            : 'border-glass-stroke hover:border-outline'
                        }`}
                      >
                        <input
                          type="radio"
                          name="shippingMethod"
                          value={method.id}
                          checked={selected}
                          onChange={() => setShippingMethod(method.id)}
                          className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-primary"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="flex items-start justify-between gap-3">
                            <span className="text-sm font-medium text-on-surface">{method.name}</span>
                            <span
                              className={`meta whitespace-nowrap text-sm ${
                                cost === 0 ? 'text-primary' : 'text-on-surface'
                              }`}
                            >
                              {cost === 0 ? 'Free' : formatMoney(cost)}
                            </span>
                          </span>
                          <span className="mt-1 block text-sm leading-relaxed text-on-surface-variant">
                            {method.description}
                          </span>
                          <span className="mt-2 block text-sm text-outline">Estimated delivery: {method.eta}</span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </section>

              {/* Payment */}
              <section className="panel p-6 md:p-8" aria-labelledby="checkout-payment-heading">
                <div className="mb-2 flex items-baseline justify-between gap-4">
                  <h2 id="checkout-payment-heading" className="font-display text-2xl text-on-surface">
                    Payment
                  </h2>
                  <span className="meta text-xs text-outline">04</span>
                </div>
                <p className="mb-7 text-sm text-on-surface-variant">
                  {IS_MOCK_CHECKOUT
                    ? 'No payment details are required in demo mode.'
                    : 'Payment is completed on our payment partner’s secure page.'}
                </p>

                <div className="flex flex-col gap-5 rounded-lg border border-glass-stroke bg-obsidian-deep/50 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-glass-stroke text-outline">
                      <span className="material-symbols-outlined text-xl">
                        {IS_MOCK_CHECKOUT ? 'science' : 'lock'}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-on-surface">{CHECKOUT_PROVIDER_LABEL}</p>
                      <p className="mt-1 max-w-md text-sm leading-relaxed text-on-surface-variant">
                        {IS_MOCK_CHECKOUT
                          ? 'Demo mode is active. Placing an order creates a sample receipt stored only on this device — no card details are requested and no payment is taken.'
                          : 'When you continue, you will be redirected to our payment partner to complete payment. Card details never touch Runekrest servers.'}
                      </p>
                    </div>
                  </div>
                </div>

                {submitError ? (
                  <div
                    role="alert"
                    className="mt-6 flex items-start gap-3 rounded-lg border border-danger/40 bg-danger/10 px-4 py-3.5"
                  >
                    <span className="material-symbols-outlined shrink-0 text-lg text-danger">error</span>
                    <p className="text-sm leading-relaxed text-danger">{submitError}</p>
                  </div>
                ) : null}

                <div className="mt-7 space-y-3">
                  <button type="submit" disabled={isAuthorizing} className="btn-primary w-full disabled:pointer-events-none">
                    <span className="material-symbols-outlined text-base">lock</span>
                    {IS_MOCK_CHECKOUT
                      ? `Place order · ${formatMoney(totals.total)}`
                      : `Continue to payment · ${formatMoney(totals.total)}`}
                  </button>
                  <p className="text-center text-xs leading-relaxed text-outline">
                    By placing your order you agree to the{' '}
                    <Link
                      to="/support#terms"
                      className="text-primary underline decoration-primary/40 underline-offset-2 transition-colors duration-150 hover:decoration-primary"
                    >
                      Terms
                    </Link>
                    .{' '}
                    {IS_MOCK_CHECKOUT
                      ? 'Demo order — nothing will be charged.'
                      : 'Payment is processed by our payment partner.'}
                  </p>
                </div>
              </section>
            </form>

            {/* Summary column */}
            <aside className="lg:sticky lg:top-24 lg:col-span-5">
              <div className="panel p-6 md:p-7">
                <div className="mb-6 flex items-center justify-between gap-4">
                  <h2 className="font-display text-2xl text-on-surface">Order summary</h2>
                  <span className="text-sm text-outline">
                    {itemCount} {itemCount === 1 ? 'item' : 'items'}
                  </span>
                </div>

                <ul className="-mr-1 max-h-[320px] divide-y divide-glass-stroke overflow-y-auto pr-1">
                  {items.map((item) => (
                    <li key={item.key} className="flex gap-4 py-3.5 first:pt-0">
                      <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-lg border border-glass-stroke bg-obsidian-deep">
                        <ProductImagePlaceholder compact />
                        <span className="meta absolute right-1 top-1 flex h-5 min-w-5 items-center justify-center rounded bg-primary px-1 text-xs font-medium leading-none text-on-primary">
                          {item.quantity}
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-display text-base leading-snug text-on-surface">{item.title}</p>
                        {item.variantLabel && item.optionName ? (
                          <p className="mt-1 text-sm text-outline">
                            {item.optionName}: {item.variantLabel}
                          </p>
                        ) : null}
                        <p className="meta mt-1 text-xs text-outline">
                          {item.quantity} × {formatMoney(item.unitPrice)}
                        </p>
                      </div>
                      <span className="meta whitespace-nowrap pt-1 text-xs text-primary">
                        {formatMoney(item.unitPrice * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mb-6 mt-5 border-t border-glass-stroke pt-5">
                  <PromoCodeForm />
                </div>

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

                <div className="mt-6 space-y-2 border-t border-glass-stroke pt-5 text-sm text-on-surface-variant">
                  <p className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-base text-outline">local_shipping</span>
                    Delivery estimate: {shippingMethod.eta}
                  </p>
                  <p className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-base text-outline">lock</span>
                    {IS_MOCK_CHECKOUT ? 'Demo checkout — no charge' : `Payment via ${CHECKOUT_PROVIDER_LABEL}`}
                  </p>
                  <p className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-base text-outline">support_agent</span>
                    Need help?{' '}
                    <Link to="/contact" className="text-primary hover:underline underline-offset-4">
                      Contact the studio
                    </Link>
                  </p>
                </div>
              </div>
            </aside>
          </div>
        )}
      </main>

      {isAuthorizing ? <AuthorizationOverlay steps={authSteps} activeStep={activeStep} /> : null}
    </div>
  );
}
