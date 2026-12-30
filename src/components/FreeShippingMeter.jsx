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
      <p className="mb-2 text-sm text-on-surface-variant">
        {remaining > 0 ? (
          <>
            Add <span className="tabular-nums text-primary">{formatMoney(remaining)}</span> for free standard shipping
          </>
        ) : (
          <span className="text-primary">Free standard shipping unlocked</span>
        )}
      </p>
      <div
        className="h-2 w-full overflow-hidden rounded-full bg-surface-container"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress}
        aria-label="Progress toward free shipping"
      >
        <div className="h-full rounded-full bg-burnished-gold" style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
}
