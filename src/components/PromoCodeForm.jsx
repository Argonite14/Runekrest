import { useState } from 'react';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { IS_MOCK_CHECKOUT } from '../lib/config';

/**
 * Promo code form. Uses CartContext.applyDiscount so codes are validated by
 * the backend when configured, or by the demo vault locally.
 */
export default function PromoCodeForm({ className = '' }) {
  const { discount, discountActive, applyDiscount, removeDiscount } = useCart();
  const { notify } = useToast();
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(Boolean(discount && !discountActive));

  const handleSubmit = async (event) => {
    event.preventDefault();
    const cleaned = code.trim().toUpperCase();
    if (!cleaned || busy) return;
    setBusy(true);
    setError('');
    try {
      const applied = await applyDiscount(cleaned);
      notify(`Promo code ${applied.code} applied${applied.label ? ` — ${applied.label}` : ''}.`, { tone: 'success' });
      setCode('');
      setOpen(false);
    } catch (err) {
      setError(err?.message || 'That promo code could not be applied.');
    } finally {
      setBusy(false);
    }
  };

  if (discountActive) {
    return (
      <div
        className={`flex items-center justify-between gap-3 rounded-lg border border-glass-stroke bg-surface-container px-3.5 py-2.5 ${className}`}
      >
        <div className="min-w-0">
          <p className="meta truncate text-primary">{discountActive.code} applied</p>
          <p className="mt-0.5 truncate text-xs text-on-surface-variant">{discountActive.label || 'Discount active'}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            removeDiscount();
            notify(`Promo code ${discountActive.code} removed.`, { tone: 'info' });
          }}
          className="shrink-0 text-outline transition-colors duration-150 hover:text-danger"
          aria-label={`Remove promo code ${discountActive.code}`}
        >
          <span className="material-symbols-outlined text-base">close</span>
        </button>
      </div>
    );
  }

  return (
    <div className={className}>
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-1.5 text-sm text-primary transition-colors duration-150 hover:text-on-surface"
        >
          <span className="material-symbols-outlined text-base">sell</span>
          Have a promo code?
        </button>
      ) : (
        <form onSubmit={handleSubmit} noValidate>
          <label htmlFor="promo-code-input" className="field-label">
            Promo code
          </label>
          <div className="flex gap-2">
            <input
              id="promo-code-input"
              type="text"
              value={code}
              onChange={(event) => {
                setCode(event.target.value);
                if (error) setError('');
              }}
              placeholder="RUNE10"
              disabled={busy}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              aria-invalid={error ? 'true' : undefined}
              aria-describedby={error ? 'promo-code-error' : undefined}
              className="input meta min-w-0 flex-1"
            />
            <button
              type="submit"
              disabled={busy || !code.trim()}
              className="btn-ghost shrink-0 px-4 py-2 text-sm"
            >
              {busy ? 'Checking' : 'Apply'}
            </button>
          </div>
          {error ? (
            <p id="promo-code-error" role="alert" className="mt-1.5 text-xs text-danger">
              {error}
            </p>
          ) : IS_MOCK_CHECKOUT ? (
            <p className="mt-1.5 text-xs text-outline">Demo codes: RUNE10 or NORTH50</p>
          ) : null}
        </form>
      )}

      {discount && !discountActive ? (
        <p className="mt-2 text-xs text-outline">Code {discount.code} saved — order minimum not met yet.</p>
      ) : null}
    </div>
  );
}
