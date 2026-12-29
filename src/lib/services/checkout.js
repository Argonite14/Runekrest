import { IS_MOCK_CHECKOUT } from '../config';
import { ApiError, apiRequest } from '../api/client';
import { normalizeDiscount } from '../totals';
import { createMockOrder } from './mockVault';

/**
 * Payload sent to the backend when starting a hosted checkout
 * (Stripe Checkout, Paddle, Lemon Squeezy, ...). No secret keys ever live here.
 */
export function buildCheckoutPayload({ items = [], customer = {}, shippingAddress = {}, shippingMethodId, discount = null }) {
  return {
    items: items.map((item) => ({
      productId: item.productId,
      variantId: item.variantId,
      quantity: item.quantity,
    })),
    customer: {
      name: String(customer.name || '').trim(),
      email: String(customer.email || '').trim(),
      phone: String(customer.phone || '').trim(),
    },
    shippingAddress: { ...shippingAddress },
    shippingMethodId,
    discountCode: discount?.code || null,
  };
}

/**
 * Starts an acquisition.
 *
 * mock   -> creates a simulated order locally and returns { type: 'order', order }
 * hosted -> POST /checkout/session, expects { url, sessionId } and returns
 *           { type: 'redirect', url, sessionId } so the caller can redirect.
 */
export async function beginCheckout(input) {
  if (IS_MOCK_CHECKOUT) {
    const order = await createMockOrder({
      ...buildCheckoutPayload(input),
      discount: normalizeDiscount(input.discount),
    });
    return { type: 'order', order };
  }

  const payload = buildCheckoutPayload(input);
  const data = await apiRequest('/checkout/session', { method: 'POST', body: payload });
  if (!data || typeof data.url !== 'string' || !data.url) {
    throw new ApiError('The checkout provider did not return a redirect URL.', { code: 'INVALID_SESSION' });
  }
  return { type: 'redirect', url: data.url, sessionId: data.sessionId || null };
}

/**
 * Called on /checkout/return?session_id=... after the hosted payment page
 * redirects back. The backend retrieves the session from the payment provider,
 * confirms payment (or waits for its webhook), and returns the finalized order.
 *
 * POST /checkout/session/:sessionId/complete -> { order, alreadyFulfilled? }
 */
export async function completeHostedCheckout({ sessionId }) {
  if (IS_MOCK_CHECKOUT) {
    throw new ApiError('No hosted checkout session to verify in demo mode.', { code: 'MOCK_MODE' });
  }
  if (!sessionId) {
    throw new ApiError('Missing checkout session reference.', { code: 'MISSING_SESSION' });
  }
  const data = await apiRequest(`/checkout/session/${encodeURIComponent(sessionId)}/complete`, {
    method: 'POST',
    body: { sessionId },
  });
  const order = data?.order ?? data;
  if (!order || !order.id) {
    throw new ApiError('The payment provider has not confirmed this acquisition yet.', { code: 'ORDER_PENDING' });
  }
  return { order, alreadyFulfilled: Boolean(data?.alreadyFulfilled) };
}
