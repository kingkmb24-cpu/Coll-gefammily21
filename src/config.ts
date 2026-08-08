// Centralized Backend & API URL configuration
// Allows dynamic backend configuration via import.meta.env.VITE_BACKEND_URL

export const BACKEND_URL = (import.meta.env.VITE_BACKEND_URL || '').trim().replace(/\/$/, '');

/**
 * Returns a full API endpoint URL taking into account VITE_BACKEND_URL if set.
 * @param endpoint - path such as '/api/posts' or 'api/messages'
 */
export const getApiUrl = (endpoint: string): string => {
  const path = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  return BACKEND_URL ? `${BACKEND_URL}${path}` : path;
};


