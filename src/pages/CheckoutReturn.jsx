import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { completeHostedCheckout } from '../lib/services/checkout';
import { CHECKOUT_PROVIDER_LABEL, IS_MOCK_CHECKOUT } from '../lib/config';
import useDocumentTitle from '../hooks/useDocumentTitle';
import Logomark from '../components/Logomark';

const VERIFY_STEPS = [
  'Checking your payment session',
  'Contacting the payment provider',
  'Confirming authorization',
  'Creating your receipt',
];

function StatusPanel({ icon, label, title, children }) {
  return (
    <main className="page-shell relative z-10 pb-28 pt-32 md:pt-40">
      <div className="panel mx-auto max-w-2xl p-10 text-center md:p-14 animate-fade-up">
        <span className="material-symbols-outlined mb-5 text-4xl text-outline">{icon}</span>
        <p className="eyebrow">{label}</p>
        <h1 className="mb-4 mt-3 font-display text-3xl text-on-surface md:text-4xl">{title}</h1>
        {children}
      </div>
    </main>
  );
}

export default function CheckoutReturn() {
  useDocumentTitle('Confirming payment | Runekrest');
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
        notify(`Order confirmed. Receipt ${order.id} is ready.`, { tone: 'success' });
        navigate(`/order/${order.id}`, { replace: true });
      })
      .catch((err) => {
        setStatus('error');
        setErrorMessage(
          err?.message || 'We couldn’t verify this payment session. If you were charged, contact the studio with your receipt.',
        );
      });

    return undefined;
  }, [sessionId, attempt, isInvalidSession, clearCart, closeCart, notify, navigate]);

  // Advance the checklist while verification is in flight.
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
      <StatusPanel icon="science" label="Demo mode" title="No payment session to verify">
        <p className="mb-8 text-base leading-relaxed text-on-surface-variant">
          Demo checkout completes on this site and never redirects to a payment provider. If you were sent here by
          mistake, head back to your cart or browse the shop.
        </p>
        <div className="flex flex-col justify-center gap-3 sm:flex-row">
          <Link to="/shop" className="btn-primary">
            Browse the shop
          </Link>
          <Link to="/cart" className="btn-ghost">
            View cart
          </Link>
        </div>
      </StatusPanel>
    );
  }

  if (!sessionId) {
    return (
      <StatusPanel icon="link_off" label="Missing session" title="No checkout session was provided">
        <p className="mb-8 text-base leading-relaxed text-on-surface-variant">
          The return link didn’t include a checkout session ID. If you left payment early, your cart is still saved.
        </p>
        <div className="flex flex-col justify-center gap-3 sm:flex-row">
          <Link to="/checkout" className="btn-primary">
            Back to checkout
          </Link>
          <Link to="/cart" className="btn-ghost">
            View cart
          </Link>
        </div>
      </StatusPanel>
    );
  }

  if (status === 'success') {
    return (
      <StatusPanel icon="check_circle" label="Payment confirmed" title="Order confirmed">
        <p className="mb-8 text-base leading-relaxed text-on-surface-variant">
          Opening your receipt{orderId ? ` (${orderId})` : ''}…
        </p>
        {orderId ? (
          <Link to={`/order/${orderId}`} className="btn-primary">
            Open receipt
          </Link>
        ) : null}
      </StatusPanel>
    );
  }

  if (status === 'error') {
    return (
      <StatusPanel icon="error" label="Verification interrupted" title="We couldn’t confirm payment yet">
        <div
          role="alert"
          className="mb-8 flex items-start gap-3 rounded-lg border border-danger/40 bg-danger/10 px-4 py-3.5 text-left"
        >
          <span className="material-symbols-outlined shrink-0 text-lg text-danger">error</span>
          <p className="text-sm leading-relaxed text-danger">{errorMessage}</p>
        </div>
        <p className="mb-8 text-base leading-relaxed text-on-surface-variant">
          If payment completed with {CHECKOUT_PROVIDER_LABEL}, the confirmation may take a moment to arrive. Try
          again below — your cart stays untouched until the order is confirmed.
        </p>
        <div className="flex flex-col justify-center gap-3 sm:flex-row">
          <button type="button" onClick={handleRetry} className="btn-primary">
            Try again
          </button>
          <Link to="/support" className="btn-ghost">
            Read the field manual
          </Link>
        </div>
        <p className="meta mt-6 text-xs text-outline">
          Session {sessionId} · {CHECKOUT_PROVIDER_LABEL}
        </p>
      </StatusPanel>
    );
  }

  return (
    <main className="page-shell relative z-10 pb-28 pt-32 md:pt-40">
      <div className="panel mx-auto max-w-2xl p-10 md:p-12 animate-scale-in" role="status" aria-live="polite">
        <div className="flex flex-col items-center text-center">
          <div className="relative mb-7 h-20 w-20">
            <div className="absolute inset-0 rounded-full border border-glass-stroke"></div>
            <div className="absolute inset-0 animate-spin rounded-full border-t-2 border-primary"></div>
            <div className="absolute inset-3 flex items-center justify-center rounded-full border border-glass-stroke bg-obsidian-deep">
              <Logomark className="h-8 w-8 text-primary" />
            </div>
          </div>

          <p className="eyebrow">Verifying payment</p>
          <h1 className="mb-6 mt-2 font-display text-3xl text-on-surface">Confirming your order</h1>

          <ul className="mb-7 w-full max-w-sm space-y-3 text-left text-sm">
            {VERIFY_STEPS.map((step, index) => {
              const done = index < stepIndex;
              const current = index === stepIndex;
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
            Please keep this page open. Payment is verified with {CHECKOUT_PROVIDER_LABEL} before your receipt is
            issued.
          </p>
        </div>
      </div>
    </main>
  );
}
