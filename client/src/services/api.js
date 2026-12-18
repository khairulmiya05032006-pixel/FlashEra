import axios from 'axios';

const rawApiUrl = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
const rawSocketUrl = (import.meta.env.VITE_SOCKET_URL || '').trim().replace(/\/+$/, '');

export const API_BASE_URL = rawApiUrl
  ? (rawApiUrl.endsWith('/api') ? rawApiUrl : `${rawApiUrl}/api`)
  : '/api';

export const SOCKET_URL = rawSocketUrl
  || (rawApiUrl ? rawApiUrl.replace(/\/api$/, '') : '/');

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
