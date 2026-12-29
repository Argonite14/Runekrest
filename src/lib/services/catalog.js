import { API_BASE_URL } from '../config';
import { apiRequest } from '../api/client';
import { CATEGORIES, PRODUCTS } from '../../data/products';

/** "remote" once VITE_API_BASE_URL is configured, otherwise the bundled seed catalog. */
export const catalogSource = API_BASE_URL ? 'remote' : 'local';

/**
 * GET /products -> Product[] | { products: Product[] }
 * Product shape matches src/data/products.js.
 */
export async function listProducts({ signal } = {}) {
  if (API_BASE_URL) {
    const data = await apiRequest('/products', { signal });
    const products = Array.isArray(data) ? data : data?.products;
    if (!Array.isArray(products)) {
      throw new Error('Unexpected catalog response from GET /products.');
    }
    return products;
  }
  return PRODUCTS;
}

export function listCategories() {
  return CATEGORIES;
}
