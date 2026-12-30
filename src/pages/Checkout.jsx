import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { beginCheckout } from '../lib/services/checkout';
import { CHECKOUT_PROVIDER_LABEL, IS_MOCK_CHECKOUT, STORE, assetUrl } from '../lib/config';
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
  if (!email) errors.email = 'Email address is required for the dispatch receipt.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errors.email = 'Enter a valid email address.';

  if (!form.name.trim()) errors.name = 'Full name is required.';
  else if (form.name.trim().length < 2) errors.name = 'Enter your full name.';

  if (form.phone.trim() && !/^[+()\d\s.-]{6,20}$/.test(form.phone.trim())) {
    errors.phone = 'Enter a valid phone number or leave this blank.';
  }

  if (!form.address1.trim()) errors.address1 = 'Street address is required.';
  if (!form.city.trim()) errors.city = 'City is required.';
  if (!form.postalCode.trim()) errors.postalCode = 'Postal code is required.';
  if (!form.country) errors.country = 'Select a country.';
  return errors;
}

function AuthorizationOverlay({ steps, activeStep }) {
  useLockBodyScroll(true);

  return (
    <div
      className="fixed inset-0 z-[100] bg-obsidian-deep/95 backdrop-blur-xl flex items-center justify-center px-6 animate-fade-in"
      role="alertdialog"
      aria-modal="true"
      aria-label="Authorizing acquisition"
    >
      <div className="w-full max-w-md glass-panel corner-brackets p-8 md:p-10 text-center animate-scale-in">
        <div className="relative w-24 h-24 mx-auto mb-7">
          <div className="absolute inset-0 rounded-full border border-primary/20"></div>
          <div className="absolute inset-0 rounded-full border-t-2 border-primary animate-spin"></div>
          <div className="absolute inset-3 flex items-center justify-center rounded-full bg-obsidian-deep border border-glass-stroke">
            <Logomark className="w-8 h-8" />
          </div>
        </div>

        <p className="font-label-technical text-[10px] text-primary uppercase tracking-[0.35em] mb-2">
          Secure Protocol // Active
        </p>
        <h2 className="font-headline-lg text-2xl text-on-surface mb-6">Authorizing Acquisition</h2>

        <ul className="space-y-3 text-left font-label-technical text-[10px] uppercase tracking-[0.15em] mb-7">
          {steps.map((step, index) => {
            const done = index < activeStep;
            const current = index === activeStep;
            return (
              <li
                key={step}
                className={`flex items-center gap-3 ${
                  done ? 'text-primary' : current ? 'text-on-surface' : 'text-outline/50'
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

        <p className="font-label-technical text-[9px] text-outline/70 tracking-wide leading-relaxed">
          Do not close this terminal.{' '}
          {IS_MOCK_CHECKOUT
            ? 'Simulated vault — no funds will move.'
            : 'You may be redirected to our payment partner.'}
        </p>
      </div>
    </div>
  );
}

export default function Checkout() {
  useDocumentTitle('Secure Checkout | Runekrest');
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
        ? ['Encrypting manifest', 'Contacting payment vault', 'Authorizing total', 'Sealing order record']
        : ['Encrypting manifest', 'Opening secure session', 'Redirecting to payment partner'],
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
      setSubmitError('Some fields need attention before authorization can begin.');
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
      notify(`Acquisition authorized. Receipt ${order.id} sealed.`, { tone: 'success' });
      navigate(`/order/${order.id}`, { replace: true });
    } catch (err) {
      setPhase('idle');
      const message = err?.message || 'Authorization failed. Check your connection and try again.';
      setSubmitError(message);
      notify(message, { tone: 'error' });
    } finally {
      clearInterval(stepTimer);
    }
  };

  const isAuthorizing = phase === 'authorizing';

  return (
    <div className="relative">
      <div className="absolute inset-0 noise-bg pointer-events-none"></div>

      <main className="pt-28 md:pt-36 pb-24 px-6 md:px-margin-desktop max-w-container-max mx-auto relative z-10">
        {/* Header */}
        <section className="mb-10">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <span className="font-label-technical text-xs text-primary uppercase tracking-[0.3em] block">
              Checkout_Protocol // Secure
            </span>
            <ol className="hidden md:flex items-center gap-2.5 font-label-technical text-[9px] uppercase tracking-[0.2em] text-outline">
              <li>
                <Link to="/cart" className="hover:text-primary transition-colors">
                  01 Manifest
                </Link>
              </li>
              <li aria-hidden="true">
                <span className="material-symbols-outlined text-xs">chevron_right</span>
              </li>
              <li className="text-primary" aria-current="step">
                02 Details
              </li>
              <li aria-hidden="true">
                <span className="material-symbols-outlined text-xs">chevron_right</span>
              </li>
              <li>03 {IS_MOCK_CHECKOUT ? 'Authorization' : 'Payment'}</li>
            </ol>
          </div>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              <h1 className="font-display-lg text-4xl md:text-6xl text-on-surface leading-none select-none">
                Secure Checkout
              </h1>
              <p className="mt-5 font-body-md text-sm md:text-base text-on-surface-variant leading-relaxed max-w-xl">
                Confirm your coordinates and choose a delivery method. Payment is completed through{' '}
                <span className="text-primary">{CHECKOUT_PROVIDER_LABEL}</span>
                {IS_MOCK_CHECKOUT ? ' — a simulated vault, so nothing is charged.' : ' when you authorize.'}
              </p>
            </div>
            <Link
              to="/cart"
              className="inline-flex items-center gap-2 font-label-technical text-[10px] uppercase tracking-[0.2em] text-on-surface-variant hover:text-primary transition-colors self-start md:self-auto pb-1"
            >
              <span className="material-symbols-outlined text-base">arrow_back</span>
              Back to manifest
            </Link>
          </div>
          <div className="technical-ruler"></div>
        </section>

        {items.length === 0 ? (
          <section className="glass-panel corner-brackets max-w-2xl mx-auto p-10 md:p-16 text-center">
            <span className="material-symbols-outlined text-5xl text-outline/50 mb-4">shopping_bag</span>
            <h2 className="font-headline-lg text-2xl md:text-3xl text-on-surface mb-4">Nothing to authorize</h2>
            <p className="font-body-md text-sm md:text-base text-on-surface-variant leading-relaxed max-w-md mx-auto mb-9">
              Your acquisition manifest is empty. Secure at least one artifact before entering checkout.
            </p>
            <Link to="/shop" className="btn-primary px-8 py-3.5 font-label-technical text-xs uppercase tracking-[0.2em]">
              Enter the Archives
            </Link>
          </section>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 xl:gap-10 items-start">
            {/* Form column */}
            <form onSubmit={handleSubmit} noValidate className="lg:col-span-7 space-y-7">
              {/* 01 Contact */}
              <section className="glass-panel p-6 md:p-8" aria-labelledby="checkout-contact-heading">
                <div className="flex items-baseline justify-between gap-4 mb-2">
                  <h2 id="checkout-contact-heading" className="font-headline-lg text-2xl text-on-surface">
                    Contact
                  </h2>
                  <span className="font-label-technical text-[9px] text-outline uppercase tracking-[0.25em]">
                    01 // Signal
                  </span>
                </div>
                <p className="font-body-md text-sm text-on-surface-variant mb-7">
                  Your dispatch receipt and tracking telemetry are sent here.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-7">
                  <Field
                    id="checkout-email"
                    name="email"
                    label="Email Address"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="operator@domain.sys"
                    value={form.email}
                    onChange={updateField('email')}
                    error={errors.email}
                    className="md:col-span-2"
                  />
                  <Field
                    id="checkout-name"
                    name="name"
                    label="Full Name"
                    type="text"
                    required
                    autoComplete="name"
                    placeholder="Identity string"
                    value={form.name}
                    onChange={updateField('name')}
                    error={errors.name}
                  />
                  <Field
                    id="checkout-phone"
                    name="phone"
                    label="Phone"
                    type="tel"
                    autoComplete="tel"
                    placeholder="+47 400 00 000"
                    value={form.phone}
                    onChange={updateField('phone')}
                    error={errors.phone}
                  />
                </div>
              </section>

              {/* 02 Shipping address */}
              <section className="glass-panel p-6 md:p-8" aria-labelledby="checkout-address-heading">
                <div className="flex items-baseline justify-between gap-4 mb-2">
                  <h2 id="checkout-address-heading" className="font-headline-lg text-2xl text-on-surface">
                    Shipping Address
                  </h2>
                  <span className="font-label-technical text-[9px] text-outline uppercase tracking-[0.25em]">
                    02 // Coordinates
                  </span>
                </div>
                <p className="font-body-md text-sm text-on-surface-variant mb-7">
                  Where the courier should deliver your artifact.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-7">
                  <Field
                    id="checkout-address1"
                    name="address1"
                    label="Street Address"
                    required
                    autoComplete="address-line1"
                    placeholder="Vault lane 12"
                    value={form.address1}
                    onChange={updateField('address1')}
                    error={errors.address1}
                    className="md:col-span-2"
                  />
                  <Field
                    id="checkout-address2"
                    name="address2"
                    label="Apartment, Suite (Optional)"
                    autoComplete="address-line2"
                    placeholder="Forge number, floor, unit"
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
                    label="Postal Code"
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
                    label="Region / State (Optional)"
                    autoComplete="address-level1"
                    placeholder="County / state / province"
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

              {/* 03 Delivery method */}
              <section className="glass-panel p-6 md:p-8" aria-labelledby="checkout-delivery-heading">
                <div className="flex items-baseline justify-between gap-4 mb-2">
                  <h2 id="checkout-delivery-heading" className="font-headline-lg text-2xl text-on-surface">
                    Delivery Method
                  </h2>
                  <span className="font-label-technical text-[9px] text-outline uppercase tracking-[0.25em]">
                    03 // Dispatch
                  </span>
                </div>
                <p className="font-body-md text-sm text-on-surface-variant mb-7">
                  Standard courier is complimentary on orders over {formatMoney(STORE.freeShippingThreshold)}.
                </p>
                <div className="grid sm:grid-cols-2 gap-4" role="radiogroup" aria-label="Delivery method">
                  {STORE.shippingMethods.map((method) => {
                    const selected = shippingMethodId === method.id;
                    const cost = subtotal > 0 ? getShippingCost(method.id, subtotal) : method.price;
                    return (
                      <label
                        key={method.id}
                        className={`relative flex items-start gap-3 p-4 border cursor-pointer transition-all duration-300 ${
                          selected
                            ? 'border-primary bg-primary/[0.06]'
                            : 'border-glass-stroke/50 hover:border-primary/50'
                        }`}
                      >
                        <input
                          type="radio"
                          name="shippingMethod"
                          value={method.id}
                          checked={selected}
                          onChange={() => setShippingMethod(method.id)}
                          className="mt-0.5 w-4 h-4 shrink-0 accent-[#e6c364] cursor-pointer"
                        />
                        <span className="flex-1 min-w-0">
                          <span className="flex items-start justify-between gap-3">
                            <span className="font-label-technical text-[11px] text-on-surface uppercase tracking-[0.15em]">
                              {method.name}
                            </span>
                            <span
                              className={`font-label-technical text-[11px] whitespace-nowrap ${
                                cost === 0 ? 'text-primary' : 'text-on-surface'
                              }`}
                            >
                              {cost === 0 ? 'FREE' : formatMoney(cost)}
                            </span>
                          </span>
                          <span className="block font-label-technical text-[9px] text-outline uppercase tracking-wider mt-2 leading-relaxed">
                            {method.description}
                          </span>
                          <span className="block font-label-technical text-[9px] text-primary/80 uppercase tracking-wider mt-1.5">
                            ETA // {method.eta}
                          </span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </section>

              {/* 04 Payment */}
              <section className="glass-panel p-6 md:p-8" aria-labelledby="checkout-payment-heading">
                <div className="flex items-baseline justify-between gap-4 mb-2">
                  <h2 id="checkout-payment-heading" className="font-headline-lg text-2xl text-on-surface">
                    Payment
                  </h2>
                  <span className="font-label-technical text-[9px] text-outline uppercase tracking-[0.25em]">
                    04 // Vault
                  </span>
                </div>
                <p className="font-body-md text-sm text-on-surface-variant mb-7">
                  {IS_MOCK_CHECKOUT
                    ? 'No payment details are required in demo mode.'
                    : 'Authorization is completed on our payment partner’s secure page.'}
                </p>

                <div className="flex flex-col sm:flex-row sm:items-center gap-5 justify-between border border-glass-stroke/50 bg-obsidian-deep/50 p-5">
                  <div className="flex items-start gap-4">
                    <div className="w-11 h-11 border border-glass-stroke flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-primary text-xl">
                        {IS_MOCK_CHECKOUT ? 'science' : 'lock'}
                      </span>
                    </div>
                    <div>
                      <p className="font-label-technical text-[11px] text-on-surface uppercase tracking-[0.18em]">
                        {CHECKOUT_PROVIDER_LABEL}
                      </p>
                      <p className="font-body-md text-sm text-on-surface-variant leading-relaxed mt-1.5 max-w-md">
                        {IS_MOCK_CHECKOUT
                          ? 'Demo mode is active. Authorizing creates a simulated order stored only on this device — no card details are requested and no funds move.'
                          : 'When you authorize, you will be redirected to our payment partner to complete the acquisition. Card details never touch Runekrest servers.'}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-row sm:flex-col gap-2 sm:items-end shrink-0">
                    {(IS_MOCK_CHECKOUT ? ['SIMULATED_VAULT', 'NO_CHARGE'] : ['PCI_DSS', 'TLS_1.3', '3D_SECURE']).map(
                      (tag) => (
                        <span
                          key={tag}
                          className="font-label-technical text-[8px] uppercase tracking-[0.2em] text-outline border border-glass-stroke/50 px-2 py-1 whitespace-nowrap"
                        >
                          {tag}
                        </span>
                      ),
                    )}
                  </div>
                </div>

                {submitError ? (
                  <div
                    role="alert"
                    className="mt-6 flex items-start gap-3 border border-danger/40 bg-danger/10 px-4 py-3.5"
                  >
                    <span className="material-symbols-outlined text-danger text-lg shrink-0">error</span>
                    <p className="font-label-technical text-[10px] text-danger leading-relaxed tracking-wide">
                      {submitError}
                    </p>
                  </div>
                ) : null}

                <div className="mt-7 space-y-3">
                  <button
                    type="submit"
                    disabled={isAuthorizing}
                    className="btn-primary w-full py-4 px-6 font-label-technical text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-3 disabled:pointer-events-none"
                  >
                    <span className="material-symbols-outlined text-base">lock</span>
                    {IS_MOCK_CHECKOUT
                      ? `Authorize Acquisition // ${formatMoney(totals.total)}`
                      : `Continue to Secure Payment // ${formatMoney(totals.total)}`}
                  </button>
                  <p className="font-label-technical text-[9px] text-outline/70 tracking-wide text-center leading-relaxed">
                    By authorizing you agree to the{' '}
                    <Link to="/support#terms" className="text-primary underline decoration-primary/40 underline-offset-2 hover:decoration-primary">
                      Terms of Acquisition
                    </Link>
                    . {IS_MOCK_CHECKOUT ? 'Demo order — nothing will be charged.' : 'Payment is processed by our payment partner.'}
                  </p>
                </div>
              </section>
            </form>

            {/* Summary column */}
            <aside className="lg:col-span-5 lg:sticky lg:top-28">
              <div className="glass-panel p-6 md:p-7">
                <div className="flex items-center justify-between gap-4 mb-6">
                  <h2 className="font-headline-lg text-2xl text-on-surface">Manifest Summary</h2>
                  <span className="font-label-technical text-[9px] text-outline uppercase tracking-[0.2em]">
                    {String(itemCount).padStart(2, '0')} {itemCount === 1 ? 'artifact' : 'artifacts'}
                  </span>
                </div>

                <ul className="divide-y divide-glass-stroke/15 max-h-[320px] overflow-y-auto pr-1 -mr-1">
                  {items.map((item) => (
                    <li key={item.key} className="flex gap-4 py-3.5 first:pt-0">
                      <div className="relative shrink-0 w-16 h-20 overflow-hidden border border-glass-stroke/40 bg-obsidian-deep">
                        {item.image ? (
                          <img src={assetUrl(item.image)} alt="" className="w-full h-full object-cover" />
                        ) : null}
                        <span className="absolute -top-0 -right-0 min-w-[18px] h-[18px] px-1 bg-primary text-on-primary font-label-technical text-[9px] font-bold flex items-center justify-center leading-none">
                          {item.quantity}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-headline-lg text-base text-on-surface leading-snug truncate">
                          {item.title}
                        </p>
                        {item.variantLabel && item.optionName ? (
                          <p className="font-label-technical text-[9px] text-outline uppercase tracking-wider mt-1">
                            {item.optionName} // {item.variantLabel}
                          </p>
                        ) : null}
                        <p className="font-label-technical text-[9px] text-outline/80 tracking-wide mt-1">
                          {item.quantity} × {formatMoney(item.unitPrice)}
                        </p>
                      </div>
                      <span className="font-label-technical text-xs text-primary whitespace-nowrap pt-1">
                        {formatMoney(item.unitPrice * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="border-t border-glass-stroke/30 mt-5 pt-5 mb-6">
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

                <div className="mt-6 pt-5 border-t border-glass-stroke/30 space-y-2.5 font-label-technical text-[9px] text-outline/80 uppercase tracking-wider">
                  <p className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-sm text-primary">local_shipping</span>
                    Delivery estimate // {shippingMethod.eta}
                  </p>
                  <p className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-sm text-primary">lock</span>
                    {IS_MOCK_CHECKOUT ? 'Simulated payment vault // demo mode' : `Payment partner // ${CHECKOUT_PROVIDER_LABEL}`}
                  </p>
                  <p className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-sm text-primary">support_agent</span>
                    Need help?{' '}
                    <Link to="/contact" className="text-primary hover:underline underline-offset-4">
                      Open a support terminal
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
