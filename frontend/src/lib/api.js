/**
 * Centralized API fetch helper for Synapse.
 *
 * - Auto-injects the Bearer token from localStorage.
 * - Handles 401 responses by clearing the session and reloading.
 * - Normalizes the base URL from environment variables.
 *
 * Usage:
 *   import { apiFetch, API_BASE } from '../lib/api';
 *   const res = await apiFetch('/api/books');
 *   const data = await res.json();
 */

export const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export function toAbsoluteUrl(url) {
  if (!url) return null;
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  if (url.startsWith('/')) return `${API_BASE}${url}`;
  return url;
}

export async function apiFetch(path, options = {}) {
  const token = localStorage.getItem('synapse_token');

  const isFormData = options.body instanceof FormData;
  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  // If the server says our token is invalid, clear it and reload
  if (res.status === 401) {
    localStorage.removeItem('synapse_token');
    // Only reload if we thought we were logged in
    if (token) {
      window.location.reload();
    }
  }

  return res;
}
