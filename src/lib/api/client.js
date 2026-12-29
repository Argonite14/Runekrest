import { API_BASE_URL, STORAGE_KEYS } from '../config';
import { readStorage } from '../storage';

export class ApiError extends Error {
  constructor(message, { status = 0, code = 'API_ERROR', details = null } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

/**
 * Minimal JSON fetch wrapper for the Runekrest backend.
 * - Prefixes VITE_API_BASE_URL
 * - Attaches a bearer token if one is stored (future account support)
 * - Normalizes errors into ApiError
 * - Supports timeouts + external AbortSignal
 */
export async function apiRequest(path, { method = 'GET', body, headers = {}, signal, timeoutMs = 20000 } = {}) {
  if (!API_BASE_URL) {
    throw new ApiError('Backend API is not configured. Set VITE_API_BASE_URL to enable remote requests.', {
      code: 'API_NOT_CONFIGURED',
    });
  }

  const url = `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  const abortHandler = () => controller.abort();

  if (signal) {
    if (signal.aborted) controller.abort();
    else signal.addEventListener('abort', abortHandler, { once: true });
  }

  const token = readStorage(STORAGE_KEYS.authToken, null);

  try {
    const response = await fetch(url, {
      method,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    const text = await response.text();
    let data = null;
    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = text;
      }
    }

    if (!response.ok) {
      const message =
        (data && typeof data === 'object' && (data.message || data.error)) ||
        `Request failed with status ${response.status}.`;
      throw new ApiError(message, {
        status: response.status,
        code: (data && typeof data === 'object' && data.code) || 'HTTP_ERROR',
        details: data,
      });
    }

    return data;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if (err?.name === 'AbortError') {
      throw new ApiError('The request timed out. Please try again.', { code: 'TIMEOUT' });
    }
    throw new ApiError('Unable to reach the server. Check your connection and try again.', { code: 'NETWORK_ERROR' });
  } finally {
    clearTimeout(timeout);
    if (signal) signal.removeEventListener('abort', abortHandler);
  }
}
