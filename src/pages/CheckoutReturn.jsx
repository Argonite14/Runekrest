import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { completeHostedCheckout } from '../lib/services/checkout';
import { CHECKOUT_PROVIDER_LABEL, IS_MOCK_CHECKOUT } from '../lib/config';
import useDocumentTitle from '../hooks/useDocumentTitle';
import Logomark from '../components/Logomark';

const VERIFY_STEPS = [
  'Verifying session reference',
  'Contacting payment partner',
  'Confirming authorization',
  'Sealing order receipt',
];

function StatusPanel({ icon, kicker, title, children }) {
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

export default function CheckoutReturn() {
  useDocumentTitle('Confirming Payment | Runekrest');
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { clearCart, closeCart } = useCart();
  const { notify } = useToast();

  const sessionId = searchParams.get('session_id') || searchParams.get('sessionId') || '';
  const isInvalidSession = IS_MOCK_CHECKOUT || !sessionId;

  const [status, setStatus] = useState('verifying'); // verifying | error | success
  const [errorMessage, setErrorMessage] = useState('');
  const [orderId, setOrderId] = useState(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const startedRef = useRef('');

  // Verify the hosted session with the backend. The ref guard prevents a
  // duplicate verification when React StrictMode re-runs effects in dev.
  useEffect(() => {
    if (isInvalidSession) return undefined;
    const key = `${sessionId}:${attempt}`;
    if (startedRef.current === key) return undefined;
    startedRef.current = key;

    completeHostedCheckout({ sessionId })
      .then(({ order }) => {
        setOrderId(order.id);
        setStatus('success');
        closeCart();
        clearCart();
        notify(`Acquisition confirmed. Receipt ${order.id} sealed.`, { tone: 'success' });
        navigate(`/order/${order.id}`, { replace: true });
      })
      .catch((err) => {
        setStatus('error');
        setErrorMessage(
          err?.message || 'We could not verify this payment session. If you were charged, contact the studio with your receipt.',
        );
      });

    return undefined;
  }, [sessionId, attempt, isInvalidSession, clearCart, closeCart, notify, navigate]);

  // Animate the progress checklist while verification is in flight.
  useEffect(() => {
    if (isInvalidSession || status !== 'verifying') return undefined;
    const timer = setInterval(() => {
      setStepIndex((prev) => Math.min(prev + 1, VERIFY_STEPS.length - 1));
    }, 900);
    return () => clearInterval(timer);
  }, [isInvalidSession, status]);

  const handleRetry = () => {
    setStatus('verifying');
    setErrorMessage('');
    setStepIndex(0);
    setAttempt((prev) => prev + 1);
  };

  if (IS_MOCK_CHECKOUT) {
    return (
      <div className="relative">
        <div className="absolute inset-0 noise-bg pointer-events-none"></div>
        <StatusPanel
          icon="science"
          kicker="DEMO_MODE // SIMULATED VAULT"
          title="No hosted session to verify"
        >
          <p className="font-body-md text-sm md:text-base text-on-surface-variant leading-relaxed mb-8">
            Demo mode completes checkout locally and never redirects to a payment partner. If you were sent here by
            mistake, return to your manifest or the archives and continue exploring.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/shop" className="btn-primary px-8 py-3.5 font-label-technical text-xs uppercase tracking-widest">
              Enter the Archives
            </Link>
            <Link to="/cart" className="btn-ghost px-8 py-3.5 font-label-technical text-xs uppercase tracking-widest">
              Review Manifest
            </Link>
          </div>
        </StatusPanel>
      </div>
    );
  }

  if (!sessionId) {
    return (
      <div className="relative">
        <div className="absolute inset-0 noise-bg pointer-events-none"></div>
        <StatusPanel
          icon="link_off"
          kicker="ERROR // MISSING_SESSION_REFERENCE"
          title="No session reference was supplied"
        >
          <p className="font-body-md text-sm md:text-base text-on-surface-variant leading-relaxed mb-8">
            The return link did not include a checkout session ID. If you abandoned payment, your manifest is still
            waiting in the vault.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/checkout" className="btn-primary px-8 py-3.5 font-label-technical text-xs uppercase tracking-widest">
              Return to Checkout
            </Link>
            <Link to="/cart" className="btn-ghost px-8 py-3.5 font-label-technical text-xs uppercase tracking-widest">
              Review Manifest
            </Link>
          </div>
        </StatusPanel>
      </div>
    );
  }

  if (status === 'success') {
    return (
      <div className="relative">
        <div className="absolute inset-0 noise-bg pointer-events-none"></div>
        <StatusPanel icon="check_circle" kicker="AUTHORIZATION_CONFIRMED" title="Receipt sealed">
          <p className="font-body-md text-sm md:text-base text-on-surface-variant leading-relaxed mb-8">
            Opening your acquisition receipt{orderId ? ` (${orderId})` : ''}…
          </p>
          {orderId ? (
            <Link
              to={`/order/${orderId}`}
              className="btn-primary inline-flex px-8 py-3.5 font-label-technical text-xs uppercase tracking-widest"
            >
              Open Receipt
            </Link>
          ) : null}
        </StatusPanel>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="relative">
        <div className="absolute inset-0 noise-bg pointer-events-none"></div>
        <StatusPanel
          icon="error"
          kicker="VERIFICATION_INTERRUPTED"
          title="We could not confirm payment yet"
        >
          <div
            role="alert"
            className="mb-8 flex items-start gap-3 border border-danger/40 bg-danger/10 px-4 py-3.5 text-left"
          >
            <span className="material-symbols-outlined text-danger text-lg shrink-0">error</span>
            <p className="font-label-technical text-[10px] text-danger leading-relaxed tracking-wide">{errorMessage}</p>
          </div>
          <p className="font-body-md text-sm text-on-surface-variant leading-relaxed mb-8">
            If authorization completed on {CHECKOUT_PROVIDER_LABEL}, the receipt may take a moment to propagate. Retry
            verification below — your manifest stays untouched until the order is confirmed.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              type="button"
              onClick={handleRetry}
              className="btn-primary px-8 py-3.5 font-label-technical text-xs uppercase tracking-widest"
            >
              Retry Verification
            </button>
            <Link to="/support" className="btn-ghost px-8 py-3.5 font-label-technical text-xs uppercase tracking-widest">
              Read the Field Manual
            </Link>
          </div>
          <p className="mt-6 font-label-technical text-[9px] text-outline/70 tracking-wide">
            Session // {sessionId} // {CHECKOUT_PROVIDER_LABEL}
          </p>
        </StatusPanel>
      </div>
    );
  }

  return (
    <div className="relative">
      <div className="absolute inset-0 noise-bg pointer-events-none"></div>
      <main className="relative z-10 pt-32 md:pt-40 pb-28 px-6 md:px-margin-desktop max-w-container-max mx-auto">
        <div
          className="glass-panel corner-brackets max-w-2xl mx-auto p-10 md:p-12 animate-scale-in"
          role="status"
          aria-live="polite"
        >
          <div className="flex flex-col items-center text-center">
            <div className="relative w-24 h-24 mb-7">
              <div className="absolute inset-0 rounded-full border border-primary/20"></div>
              <div className="absolute inset-0 rounded-full border-t-2 border-primary animate-spin"></div>
              <div className="absolute inset-3 flex items-center justify-center rounded-full bg-obsidian-deep border border-glass-stroke">
                <Logomark className="w-8 h-8" />
              </div>
            </div>

            <p className="font-label-technical text-[10px] text-primary uppercase tracking-[0.35em] mb-2">
              Secure Protocol // Verifying
            </p>
            <h1 className="font-headline-lg text-3xl text-on-surface mb-6">Confirming Acquisition</h1>

            <ul className="w-full max-w-sm space-y-3 text-left font-label-technical text-[10px] uppercase tracking-[0.15em] mb-7">
              {VERIFY_STEPS.map((step, index) => {
                const done = index < stepIndex;
                const current = index === stepIndex;
                return (
                  <li
                    key={step}
                    className={`flex items-center gap-3 ${
                      done ? 'text-primary' : current ? 'text-on-surface' : 'text-outline/50'
                    }`}
                  >
                    <span className={`material-symbols-outlined text-base ${current ? 'animate-spin' : ''}`}>
                      {done ? 'check_circle' : current ? 'progress_activity' : 'radio_button_unchecked'}
                    </span>
                    <span>{step}</span>
                  </li>
                );
              })}
            </ul>

            <p className="font-label-technical text-[9px] text-outline/70 tracking-wide leading-relaxed">
              Do not close this terminal. Payment is verified with {CHECKOUT_PROVIDER_LABEL} before your receipt is
              issued.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
