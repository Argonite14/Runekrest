import { STORE } from '../lib/config';
import { formatMoney } from '../lib/format';

/**
 * Free standard-shipping progress meter used in the cart drawer and cart page.
 */
export default function FreeShippingMeter({ subtotal, className = '' }) {
  if (!subtotal || subtotal <= 0) return null;
  const threshold = STORE.freeShippingThreshold;
  const remaining = Math.max(0, threshold - subtotal);
  const progress = Math.min(100, Math.round((subtotal / threshold) * 100));

  return (
    <div className={className}>
      <p className="font-label-technical text-[10px] tracking-wide text-on-surface-variant mb-2">
        {remaining > 0 ? (
          <>
            Add <span className="text-primary">{formatMoney(remaining)}</span> for complimentary standard courier
          </>
        ) : (
          <span className="text-primary">Complimentary standard courier unlocked</span>
        )}
      </p>
      <div
        className="h-1.5 w-full bg-surface-container border border-glass-stroke/40 overflow-hidden"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress}
        aria-label="Progress toward complimentary shipping"
      >
        <div
          className="h-full bg-gradient-to-r from-burnished-gold to-primary transition-all duration-700 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
