import { formatMoney } from '../lib/format';

/**
 * Shared order totals block (subtotal, discount, shipping, estimated tax, total).
 * All amounts are integer cents.
 */
export default function OrderTotals({
  subtotal = 0,
  discountAmount = 0,
  discountLabel = '',
  shipping = 0,
  shippingLabel = '',
  tax = 0,
  taxRate,
  total = 0,
  className = '',
}) {
  const discountText = discountLabel ? `${discountLabel}` : '';

  return (
    <dl className={`space-y-3 text-sm text-on-surface-variant ${className}`}>
      <div className="flex justify-between gap-4">
        <dt>Subtotal</dt>
        <dd className="tabular-nums text-on-surface">{formatMoney(subtotal)}</dd>
      </div>

      {discountAmount > 0 ? (
        <div className="flex justify-between gap-4 text-primary">
          <dt className="truncate">Discount{discountText ? ` (${discountText})` : ''}</dt>
          <dd className="whitespace-nowrap tabular-nums">−{formatMoney(discountAmount)}</dd>
        </div>
      ) : null}

      <div className="flex justify-between gap-4">
        <dt>Shipping{shippingLabel ? ` · ${shippingLabel}` : ''}</dt>
        <dd className={`tabular-nums ${shipping === 0 ? 'text-primary' : 'text-on-surface'}`}>
          {shipping === 0 ? 'Free' : formatMoney(shipping)}
        </dd>
      </div>

      <div className="flex justify-between gap-4">
        <dt>
          {taxRate === undefined || taxRate === null ? 'Tax' : `Estimated tax (${Math.round(taxRate * 100)}%)`}
        </dt>
        <dd className="tabular-nums text-on-surface">{formatMoney(tax)}</dd>
      </div>

      <div className="!my-4 border-t border-glass-stroke"></div>

      <div className="flex items-baseline justify-between gap-4">
        <dt className="text-sm font-medium text-on-surface">Total</dt>
        <dd className="font-display text-2xl font-medium tabular-nums text-primary">{formatMoney(total)}</dd>
      </div>
    </dl>
  );
}
