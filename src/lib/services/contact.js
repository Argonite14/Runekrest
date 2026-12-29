import { API_BASE_URL } from '../config';
import { apiRequest } from '../api/client';

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Remote: POST /contact { name, email, message } */
export async function sendContactMessage({ name, email, message }) {
  if (API_BASE_URL) {
    return apiRequest('/contact', { method: 'POST', body: { name, email, message } });
  }
  await delay(900);
  return { ok: true, simulated: true };
}

/** Remote: POST /newsletter { email } */
export async function subscribeNewsletter(email) {
  if (API_BASE_URL) {
    return apiRequest('/newsletter', { method: 'POST', body: { email } });
  }
  await delay(500);
  return { ok: true, simulated: true };
}
