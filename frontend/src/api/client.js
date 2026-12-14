import { handleFirebaseApi } from './firebaseStore';

const TOKEN_KEY = 'smartview_cctv_token';
const USER_KEY = 'smartview_cctv_user';
const API_BASE = import.meta.env.VITE_API_URL || '/api';

export function resolveImageUrl(url) {
  if (!url) return '';
  if (url.startsWith('data:') || url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }
  const base = import.meta.env.BASE_URL || '/';
  if (url.startsWith('/Smart-View-CCTV-Solutions/uploads/') && base === '/') {
    return url.replace('/Smart-View-CCTV-Solutions', '');
  }
  if (url.startsWith('/uploads/')) {
    if (import.meta.env.VITE_API_URL) {
      const origin = import.meta.env.VITE_API_URL.replace(/\/api\/?$/, '');
      return `${origin}${url}`;
    }
    return `${base}uploads/${url.slice('/uploads/'.length)}`;
  }
  return url;
}

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveAuthSession(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearAuthSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export async function apiRequest(path, options = {}) {
  if (!import.meta.env.VITE_API_URL) {
    return handleFirebaseApi(path, options);
  }

  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    });

    const data = await response.json().catch(() => ({}));
    if (
      (response.status === 404 || response.status === 405) &&
      !data.error
    ) {
      return handleFirebaseApi(path, options);
    }

    if (!response.ok) {
      throw new Error(data.error || `Request failed (${response.status})`);
    }
    return data;
  } catch (err) {
    if (err instanceof TypeError) {
      return handleFirebaseApi(path, options);
    }
    throw err;
  }
}

export const COMPANY_DETAILS = {
  name: 'SmartView Cctv Solution',
  email: 'smartviewcctvsolution07@gmail.com',
  phone: '078 8939 927',
  address: 'Chavakachcheri',
};
