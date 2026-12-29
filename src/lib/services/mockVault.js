import { getProductById, getVariant } from '../../data/products';
import { STORE, STORAGE_KEYS } from '../config';
import { readStorage, writeStorage } from '../storage';
import { ApiError } from '../api/client';
import { computeDiscountAmount, computeTotals, getShippingMethod, normalizeDiscount } from '../totals';

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function readOrders() {
  const orders = readStorage(STORAGE_KEYS.orders, []);
  return Array.isArray(orders) ? orders : [];
}

function createOrderId() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 5; i += 1) {
    suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return `RK-${String(new Date().getFullYear()).slice(-2)}-${suffix}`;
}

/**
 * DEMO PAYMENT VAULT
 * Mirrors what a real backend does when a hosted payment succeeds:
 * re-price the cart from trusted catalog data, validate stock/promo codes,
 * persist an order, and return it. Orders are stored in localStorage only.
 */
export async function createMockOrder(payload = {}) {
  await delay(1400);

  const requestedItems = Array.isArray(payload.items) ? payload.items : [];
  if (requestedItems.length === 0) {
    throw new ApiError('Your acquisition manifest is empty.', { code: 'EMPTY_CART' });
  }

  const lines = requestedItems.map((line) => {
    const product = getProductById(line.productId);
    if (!product) {
      throw new ApiError('One of the selected artifacts is no longer in the archives.', { code: 'PRODUCT_UNAVAILABLE' });
    }
    const variant = getVariant(product, line.variantId);
    if (!variant) {
      throw new ApiError(`The selected configuration of ${product.title} is no longer available.`, {
        code: 'VARIANT_UNAVAILABLE',
      });
    }
    const quantity = Math.max(1, Math.floor(Number(line.quantity) || 0));
    if (variant.stock < quantity) {
      throw new ApiError(
        `Only ${variant.stock} remaining of ${product.title}${variant.label ? ` (${variant.label})` : ''}.`,
        { code: 'INSUFFICIENT_STOCK' },
      );
    }
    return {
      productId: product.id,
      slug: product.slug,
      title: product.title,
      variantId: variant.id,
      variantLabel: variant.label || '',
      sku: variant.sku || '',
      image: product.images?.[0] || '',
      unitPrice: variant.price,
      quantity,
      lineTotal: variant.price * quantity,
    };
  });

  const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);

  const candidateDiscount = normalizeDiscount(payload.discount);
  const eligibleDiscount =
    candidateDiscount && computeDiscountAmount(candidateDiscount, subtotal) > 0 ? candidateDiscount : null;

  const amounts = computeTotals({
    subtotal,
    discount: eligibleDiscount,
    shippingMethodId: payload.shippingMethodId,
  });

  const method = getShippingMethod(payload.shippingMethodId);
  const shippingAddress = payload.shippingAddress || {};
  const customer = payload.customer || {};

  const order = {
    id: createOrderId(),
    createdAt: new Date().toISOString(),
    status: 'confirmed',
    simulated: true,
    items: lines,
    amounts: {
      currency: STORE.currency,
      subtotal: amounts.subtotal,
      discount: amounts.discountAmount,
      shipping: amounts.shipping,
      tax: amounts.tax,
      total: amounts.total,
    },
    promo: eligibleDiscount
      ? { code: eligibleDiscount.code, label: eligibleDiscount.label || `${eligibleDiscount.code} applied` }
      : null,
    customer: {
      name: String(customer.name || '').trim(),
      email: String(customer.email || '').trim(),
      phone: String(customer.phone || '').trim(),
    },
    shippingAddress: {
      address1: String(shippingAddress.address1 || '').trim(),
      address2: String(shippingAddress.address2 || '').trim(),
      city: String(shippingAddress.city || '').trim(),
      region: String(shippingAddress.region || '').trim(),
      postalCode: String(shippingAddress.postalCode || '').trim(),
      country: String(shippingAddress.country || '').trim(),
    },
    shippingMethod: {
      id: method.id,
      name: method.name,
      eta: method.eta,
      price: amounts.shipping,
    },
    payment: {
      provider: 'mock',
      label: 'Simulated Payment Vault',
      status: 'authorized',
      reference: `SIM-${Date.now().toString(36).toUpperCase()}`,
    },
  };

  const orders = readOrders();
  orders.unshift(order);
  writeStorage(STORAGE_KEYS.orders, orders.slice(0, 25));
  writeStorage(STORAGE_KEYS.lastOrder, order.id);

  return order;
}

export function findMockOrder(orderId) {
  if (!orderId) return null;
  return readOrders().find((order) => order.id === orderId) || null;
}

export function listMockOrders() {
  return readOrders();
}
