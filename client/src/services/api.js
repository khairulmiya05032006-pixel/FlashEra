import axios from 'axios';

function normalizeBaseUrl(raw) {
  const trimmed = (raw || '').trim().replace(/\/+$/, '');
  if (!trimmed || trimmed === '/') return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.startsWith('/')) return trimmed;
  return `https://${trimmed}`;
}

const rawApiUrl = normalizeBaseUrl(import.meta.env.VITE_API_URL);
const rawSocketUrl = normalizeBaseUrl(import.meta.env.VITE_SOCKET_URL);

export const API_BASE_URL = rawApiUrl
  ? (rawApiUrl.endsWith('/api') ? rawApiUrl : `${rawApiUrl}/api`)
  : '/api';

export const SOCKET_URL = rawSocketUrl
  || (rawApiUrl && !rawApiUrl.startsWith('/') ? rawApiUrl.replace(/\/api$/, '') : '/');

/**
 * Resolve a relative API endpoint path against the configured backend origin.
 */
export function buildApiUrl(path = '') {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  const withoutPrefix = cleanPath === '/api' || cleanPath.startsWith('/api/')
    ? cleanPath.slice(4)
    : cleanPath;
  return `${API_BASE_URL}${withoutPrefix}`;
}

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Check if error is 401 Unauthorized
    if (error.response && error.response.status === 401) {
      // Dispatch a custom event so the AuthContext can listen and logout
      window.dispatchEvent(new Event('auth-unauthorized'));
    }
    return Promise.reject(error);
  }
);

export default api;
