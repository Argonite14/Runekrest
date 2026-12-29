function clampRate(value) {
  const rate = Number(value);
  if (!Number.isFinite(rate)) return 0.08;
  return Math.min(1, Math.max(0, rate));
}

/**
 * Backend base URL. When empty the app runs against the local seed catalog
 * and the simulated payment vault (no network required).
 */
export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

const rawProvider = String(import.meta.env.VITE_CHECKOUT_PROVIDER || '').trim().toLowerCase();

/**
 * "mock"   -> local simulated payment vault (demo / development)
 * "hosted" -> backend creates a hosted checkout session (Stripe Checkout,
 *             Paddle, Lemon Squeezy, etc.) and the browser is redirected to it.
 */
export const CHECKOUT_PROVIDER = rawProvider || (API_BASE_URL ? 'hosted' : 'mock');
export const IS_MOCK_CHECKOUT = CHECKOUT_PROVIDER === 'mock';
export const CHECKOUT_PROVIDER_LABEL =
  import.meta.env.VITE_CHECKOUT_PROVIDER_LABEL ||
  (IS_MOCK_CHECKOUT ? 'Simulated Payment Vault' : 'Secure Payment Partner');

export const STORE = {
  name: 'Runekrest',
  tagline: 'Modern Precision. Ancient Soul.',
  email: 'nexus@runekrest.no',
  currency: 'USD',
  locale: 'en-US',
  /** Estimated tax rate used for client-side totals. A real backend / tax provider overrides this. */
  taxRate: clampRate(import.meta.env.VITE_TAX_RATE ?? 0.08),
  freeShippingThreshold: 25000,
  shippingMethods: [
    {
      id: 'standard',
      name: 'Standard Courier',
      description: 'Tracked dispatch // 4–7 business days',
      eta: '4–7 business days',
      price: 1800,
      freeOverThreshold: true,
    },
    {
      id: 'express',
      name: 'Express Dispatch',
      description: 'Priority courier // signature on delivery',
      eta: '1–2 business days',
      price: 3600,
      freeOverThreshold: false,
    },
  ],
};

export const STORAGE_KEYS = {
  cart: 'runekrest.cart.v1',
  orders: 'runekrest.orders.v1',
  lastOrder: 'runekrest.lastOrder.v1',
  authToken: 'runekrest.authToken',
};

/**
 * Resolve a public asset path (e.g. "/images/product-watch.jpg") against the
 * Vite base URL so the store works when hosted under a sub-path.
 */
export function assetUrl(path) {
  if (!path) return '';
  if (/^(https?:)?\/\//i.test(path) || path.startsWith('data:') || path.startsWith('blob:')) return path;
  return `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`;
}
