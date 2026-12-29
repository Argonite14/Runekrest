import { API_BASE_URL } from '../config';
import { ApiError, apiRequest } from '../api/client';
import { findLocalDiscount, normalizeDiscount } from '../totals';

/**
 * Validates a promo code and returns a normalized discount:
 * { code, type: 'percent' | 'fixed', value, minSubtotal, label }
 *
 * Remote: POST /discounts/validate { code } -> discount | { discount }
 * Local:  in-memory demo codes (see DEMO_DISCOUNT_CODES in lib/totals.js)
 */
export async function validateDiscountCode(code) {
  const cleaned = String(code || '').trim().toUpperCase();
  if (!cleaned) {
    throw new ApiError('Enter a rune code to apply.', { code: 'EMPTY_CODE' });
  }

  if (API_BASE_URL) {
    const data = await apiRequest('/discounts/validate', { method: 'POST', body: { code: cleaned } });
    const discount = normalizeDiscount(data?.discount ?? data);
    if (!discount) {
      throw new ApiError('That rune code is not recognized.', { code: 'INVALID_CODE' });
    }
    return discount;
  }

  const local = findLocalDiscount(cleaned);
  if (!local) {
    throw new ApiError('That rune code is not recognized by the vault.', { code: 'INVALID_CODE' });
  }
  return normalizeDiscount(local);
}
