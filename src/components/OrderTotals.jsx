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
    <dl className={`space-y-3 font-label-technical text-[11px] text-on-surface-variant tracking-wide ${className}`}>
      <div className="flex justify-between gap-4">
        <dt>SUBTOTAL</dt>
        <dd className="text-on-surface">{formatMoney(subtotal)}</dd>
      </div>

      {discountAmount > 0 ? (
        <div className="flex justify-between gap-4 text-primary">
          <dt className="truncate">DISCOUNT{discountText ? ` // ${discountText}` : ''}</dt>
          <dd className="whitespace-nowrap">−{formatMoney(discountAmount)}</dd>
        </div>
      ) : null}

      <div className="flex justify-between gap-4">
        <dt>SHIPPING{shippingLabel ? ` // ${shippingLabel.toUpperCase()}` : ''}</dt>
        <dd className={shipping === 0 ? 'text-primary' : 'text-on-surface'}>
          {shipping === 0 ? 'COMPLIMENTARY' : formatMoney(shipping)}
        </dd>
      </div>

      <div className="flex justify-between gap-4">
        <dt>
          {taxRate === undefined || taxRate === null ? 'TAX' : `ESTIMATED TAX (${Math.round(taxRate * 100)}%)`}
        </dt>
        <dd className="text-on-surface">{formatMoney(tax)}</dd>
      </div>

      <div className="technical-divider my-4 opacity-60"></div>

      <div className="flex justify-between gap-4 items-baseline">
        <dt className="font-label-technical text-xs uppercase tracking-[0.25em] text-on-surface">TOTAL</dt>
        <dd className="font-headline-lg text-2xl md:text-3xl text-primary tracking-normal">
          {formatMoney(total)}
        </dd>
      </div>
    </dl>
  );
}
