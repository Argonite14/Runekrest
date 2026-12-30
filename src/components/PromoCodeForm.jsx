import { useState } from 'react';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { IS_MOCK_CHECKOUT } from '../lib/config';

/**
 * Rune code (promo code) form. Uses CartContext.applyDiscount so codes are
 * validated by the backend when configured, or by the demo vault locally.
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
      notify(`Rune code ${applied.code} applied — ${applied.label || 'discount active'}.`, { tone: 'success' });
      setCode('');
      setOpen(false);
    } catch (err) {
      setError(err?.message || 'That rune code could not be applied.');
    } finally {
      setBusy(false);
    }
  };

  if (discountActive) {
    return (
      <div
        className={`flex items-center justify-between gap-3 border border-primary/30 bg-primary/5 px-3.5 py-2.5 ${className}`}
      >
        <div className="min-w-0">
          <p className="font-label-technical text-[10px] text-primary uppercase tracking-[0.18em] truncate">
            {discountActive.code} applied
          </p>
          <p className="font-label-technical text-[9px] text-on-surface-variant tracking-wide truncate mt-0.5">
            {discountActive.label || 'Rune code active'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            removeDiscount();
            notify(`Rune code ${discountActive.code} removed.`, { tone: 'info' });
          }}
          className="text-outline hover:text-danger transition-colors shrink-0"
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
          className="font-label-technical text-[10px] uppercase tracking-[0.18em] text-primary hover:opacity-80 transition-opacity inline-flex items-center gap-1.5"
        >
          <span className="material-symbols-outlined text-sm">sell</span>
          Have a rune code?
        </button>
      ) : (
        <form onSubmit={handleSubmit} noValidate>
          <label
            htmlFor="promo-code-input"
            className="font-label-technical text-[10px] text-primary uppercase tracking-[0.18em] block mb-1.5"
          >
            Rune Code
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
              className="flex-1 min-w-0 bg-transparent border-0 border-b border-outline/30 px-0 py-2 font-label-technical text-[11px] uppercase tracking-widest text-on-surface placeholder:text-outline/40 focus:outline-none focus:border-primary transition-colors disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={busy || !code.trim()}
              className="btn-ghost px-4 py-2 font-label-technical text-[10px] uppercase tracking-[0.18em] disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
            >
              {busy ? 'Checking' : 'Apply'}
            </button>
          </div>
          {error ? (
            <p id="promo-code-error" role="alert" className="mt-2 font-label-technical text-[10px] text-danger tracking-wide">
              {error}
            </p>
          ) : IS_MOCK_CHECKOUT ? (
            <p className="mt-2 font-label-technical text-[9px] text-outline/70 tracking-wide">
              Demo vault codes: RUNE10 // NORTH50
            </p>
          ) : null}
        </form>
      )}

      {discount && !discountActive ? (
        <p className="mt-2 font-label-technical text-[10px] text-outline tracking-wide">
          Code {discount.code} saved — order minimum not met yet.
        </p>
      ) : null}
    </div>
  );
}
