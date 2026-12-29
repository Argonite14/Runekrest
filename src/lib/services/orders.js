import { API_BASE_URL } from '../config';
import { apiRequest } from '../api/client';
import { findMockOrder } from './mockVault';

/**
 * Look up a finalized order for the confirmation page.
 * Remote: GET /orders/:id -> Order | { order: Order }
 * Local:  reads the demo vault in localStorage.
 */
export async function getOrder(orderId) {
  if (!orderId) return null;
  if (!API_BASE_URL) return findMockOrder(orderId);
  const data = await apiRequest(`/orders/${encodeURIComponent(orderId)}`);
  return data?.order ?? data ?? null;
}
