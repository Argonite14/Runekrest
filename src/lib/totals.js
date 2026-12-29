import { STORE } from './config';

/**
 * Local promo codes used by the demo vault. A real backend validates codes
 * via POST /discounts/validate and returns the same normalized shape.
 */
export const DEMO_DISCOUNT_CODES = [
  { code: 'RUNE10', type: 'percent', value: 10, minSubtotal: 0, label: '10% off merchandise' },
  { code: 'NORTH50', type: 'fixed', value: 5000, minSubtotal: 50000, label: '$50 off orders over $500' },
];

export function normalizeDiscount(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const type = raw.type === 'fixed' ? 'fixed' : raw.type === 'percent' ? 'percent' : null;
  if (!type) return null;
  const value = Number(raw.value);
  if (!Number.isFinite(value) || value <= 0) return null;
  return {
    code: String(raw.code || '').trim().toUpperCase(),
    type,
    value,
    minSubtotal: Number.isFinite(Number(raw.minSubtotal)) ? Math.max(0, Number(raw.minSubtotal)) : 0,
    label: typeof raw.label === 'string' ? raw.label : '',
  };
}

export function findLocalDiscount(code) {
  const cleaned = String(code || '').trim().toUpperCase();
  return DEMO_DISCOUNT_CODES.find((entry) => entry.code === cleaned) || null;
}

export function computeDiscountAmount(discount, subtotal) {
  if (!discount || subtotal <= 0) return 0;
  if (discount.minSubtotal && subtotal < discount.minSubtotal) return 0;
  const raw = discount.type === 'percent' ? Math.round(subtotal * (discount.value / 100)) : discount.value;
  return Math.max(0, Math.min(subtotal, Math.round(raw)));
}

export function isValidShippingMethod(id) {
  return STORE.shippingMethods.some((method) => method.id === id);
}

export function getShippingMethod(id) {
  return STORE.shippingMethods.find((method) => method.id === id) || STORE.shippingMethods[0];
}

export function getShippingCost(methodId, subtotal) {
  const method = getShippingMethod(methodId);
  if (method.freeOverThreshold && subtotal >= STORE.freeShippingThreshold) return 0;
  return method.price;
}

/**
 * Single source of truth for client-side totals. The backend / payment
 * provider must always recompute these amounts before charging.
 */
export function computeTotals({ subtotal = 0, discount = null, shippingMethodId = 'standard' } = {}) {
  const safeSubtotal = Math.max(0, Math.round(Number(subtotal) || 0));
  const discountAmount = computeDiscountAmount(discount, safeSubtotal);
  const discountedSubtotal = Math.max(0, safeSubtotal - discountAmount);
  const shipping = safeSubtotal === 0 ? 0 : getShippingCost(shippingMethodId, safeSubtotal);
  const tax = Math.round(discountedSubtotal * STORE.taxRate);
  return {
    subtotal: safeSubtotal,
    discountAmount,
    shipping,
    tax,
    total: discountedSubtotal + shipping + tax,
  };
}
