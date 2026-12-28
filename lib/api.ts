// lib/api.ts — Fixed timeout, smarter cold-start retry, memoized selectors
import axios, { AxiosError, AxiosRequestConfig } from 'axios';

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  'https://vastu-arya-backend-1.onrender.com/api';

if (typeof window !== 'undefined' && !process.env.NEXT_PUBLIC_API_URL) {
  console.warn('[Vastu Arya] NEXT_PUBLIC_API_URL not set. Falling back to: ' + API_URL);
}

// 25 s — long enough for Render cold-start (≈20 s), short enough to fail fast
const api = axios.create({
  baseURL: API_URL,
  timeout: 25_000,
  headers: { 'Content-Type': 'application/json' },
});

type RetryConfig = AxiosRequestConfig & { _retry?: boolean };

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('vastu_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (r) => r,
  async (error: AxiosError) => {
    const cfg = error.config as RetryConfig | undefined;

    // Only retry on genuine cold-start / transient errors — never 4xx
    const status = error.response?.status ?? 0;
    const isNetworkError =
      error.code === 'ECONNABORTED' || error.code === 'ERR_NETWORK';
    const isColdStart =
      (isNetworkError && status === 0) || status === 502 || status === 503;

    if (isColdStart && cfg && !cfg._retry) {
      cfg._retry = true;
      console.info('[api] Render cold-start, retrying once in 3 s…');
      await new Promise((r) => setTimeout(r, 3000));
      return api(cfg);
    }

    if (status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('vastu_token');
      localStorage.removeItem('vastu_user');
      if (!window.location.pathname.includes('/login') &&
          !window.location.pathname.includes('/admin')) {
        window.location.href = '/login';
      }
    }

    return Promise.reject(error);
  }
);

export default api;

// ── Lightweight GET deduplicator + short TTL cache ───────────────────────────
// Prevents Navbar, Footer, and HomeClient from firing identical concurrent
// requests to Render on every page load.
const GET_CACHE_TTL_MS = 30_000;
const getCache = new Map<string, { ts: number; data: any }>();
const inFlight = new Map<string, Promise<any>>();

function cachedGet(key: string, fetcher: () => Promise<any>) {
  const now = Date.now();
  const hit = getCache.get(key);
  if (hit && now - hit.ts < GET_CACHE_TTL_MS) {
    return Promise.resolve(hit.data);
  }
  const existing = inFlight.get(key);
  if (existing) return existing;

  const p = fetcher()
    .then((res) => {
      getCache.set(key, { ts: Date.now(), data: res });
      return res;
    })
    .finally(() => {
      inFlight.delete(key);
    });
  inFlight.set(key, p);
  return p;
}

function invalidateCache(prefix: string) {
  getCache.forEach((_, k) => {
    if (k.startsWith(prefix)) getCache.delete(k);
  });
}

// ── API modules ───────────────────────────────────────────────────────────────

export const authAPI = {
  login:         (d: any) => api.post('/auth/login', d),
  register:      (d: any) => api.post('/auth/register', d),
  getMe:         () => api.get('/auth/me'),
  updateProfile: (d: any) => api.put('/auth/profile', d),
};

export const servicesAPI = {
  getAll:    (p?: any) => api.get('/services', { params: p }),
  getBySlug: (slug: string) => api.get(`/services/${slug}`),
  create:    (d: any) => api.post('/services', d),
  update:    (id: string, d: any) => api.put(`/services/${id}`, d),
  delete:    (id: string) => api.delete(`/services/${id}`),
};

export const productsAPI = {
  getAll:      (p?: any) => api.get('/products', { params: p }),
  getBySlug:   (slug: string) => api.get(`/products/${slug}`),
  getAdminAll: (p?: any) => api.get('/products/admin/all', { params: p }),
  create:      (d: any) => api.post('/products', d),
  update:      (id: string, d: any) => api.put(`/products/${id}`, d),
  delete:      (id: string) => api.delete(`/products/${id}`),
};

export const paymentAPI = {
  createOrder:   (d: any) => api.post('/payment/create-order', d),
  verifyPayment: (d: any) => api.post('/payment/verify', d),
};

export const ordersAPI = {
  getAll:       (p?: any) => api.get('/orders', { params: p }),
  getById:      (id: string) => api.get(`/orders/${id}`),
  updateStatus: (id: string, d: any) => api.put(`/orders/${id}`, d),
};

export const bookingsAPI = {
  getAll:       (p?: any) => api.get('/bookings', { params: p }),
  getById:      (id: string) => api.get(`/bookings/${id}`),
  updateStatus: (id: string, d: any) => api.put(`/bookings/${id}`, d),
};

export const blogsAPI = {
  getAll:    (p?: any) => api.get('/blogs', { params: p }),
  getBySlug: (slug: string) => api.get(`/blogs/${slug}`),
  create:    (d: any) => api.post('/blogs', d),
  update:    (id: string, d: any) => api.put(`/blogs/${id}`, d),
  delete:    (id: string) => api.delete(`/blogs/${id}`),
};

export const settingsAPI = {
  get:          () => api.get('/settings'),
  update:       (d: any) => api.put('/settings', d),
  getPopups:    (p?: any) => api.get('/settings/popups', { params: p }),
  createPopup:  (d: any) => api.post('/settings/popups', d),
  updatePopup:  (id: string, d: any) => api.put(`/settings/popups/${id}`, d),
  deletePopup:  (id: string) => api.delete(`/settings/popups/${id}`),
  getSliders:   () => cachedGet('sliders', () => api.get('/settings/sliders')),
  getAllSliders: () => api.get('/settings/sliders/all'),
  createSlider: (d: any) => api.post('/settings/sliders', d).then(r => { invalidateCache('sliders'); return r; }),
  updateSlider: (id: string, d: any) => api.put(`/settings/sliders/${id}`, d).then(r => { invalidateCache('sliders'); return r; }),
  deleteSlider: (id: string) => api.delete(`/settings/sliders/${id}`).then(r => { invalidateCache('sliders'); return r; }),
};

export const adminAPI = {
  getDashboard:  () => api.get('/admin/dashboard'),
  getUsers:      (p?: any) => api.get('/admin/users', { params: p }),
  updateUser:    (id: string, d: any) => api.put(`/admin/users/${id}`, d),
  seedProducts:  () => api.post('/admin/seed-products'),
  seedServices:  () => api.post('/admin/seed-services'),
};

export const contentAPI = {
  getPage:    (page: string) => api.get(`/content/${page}`),
  getAll:     () => api.get('/content'),
  update:     (d: any) => api.put('/content', d),
  bulkUpdate: (items: any[]) => api.post('/content/bulk', { items }),
};

export const configAPI = {
  get:    () => cachedGet('config', () => api.get('/config')),
  getAll: () => cachedGet('config', () => api.get('/config')),
  update: (d: Record<string, any>) => api.put('/config', d).then(r => { invalidateCache('config'); return r; }),
};

export const uploadAPI = {
  status: () => api.get('/upload/status'),
  single: (fd: FormData) =>
    api.post('/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } }),
};

export const reviewsAPI = {
  getAll: (p?: any) => api.get('/reviews', { params: p }),
  create: (d: any) => api.post('/reviews', d),
  update: (id: string, d: any) => api.put(`/reviews/${id}`, d),
  delete: (id: string) => api.delete(`/reviews/${id}`),
};

export const homepageSettingsAPI = {
  get:    () => cachedGet('homepageSettings', () => api.get('/homepage/settings')),
  update: (d: any) => api.put('/homepage/settings', d).then(r => { invalidateCache('homepageSettings'); return r; }),
};

export const testimonialsAPI = {
  getAll:  (p?: any) => cachedGet(`testimonials:${JSON.stringify(p || {})}`, () => api.get('/homepage/testimonials', { params: p })),
  create:  (d: any) => api.post('/homepage/testimonials', d).then(r => { invalidateCache('testimonials:'); return r; }),
  update:  (id: string, d: any) => api.put(`/homepage/testimonials/${id}`, d).then(r => { invalidateCache('testimonials:'); return r; }),
  delete:  (id: string) => api.delete(`/homepage/testimonials/${id}`).then(r => { invalidateCache('testimonials:'); return r; }),
};

export const themeSettingsAPI = {
  get:    () => api.get('/homepage/theme'),
  update: (d: any) => api.put('/homepage/theme', d),
};

export const postsAPI = {
  getAll:     (p?: any) => api.get('/posts', { params: p }),
  getById:    (id: string) => api.get(`/posts/${id}`),
  like:       (id: string, sessionId: string) =>
    api.post(`/posts/${id}/like`, {}, { headers: { 'x-session-id': sessionId } }),
  getComments: (id: string) => api.get(`/posts/${id}/comments`),
  addComment:  (id: string, d: any) => api.post(`/posts/${id}/comments`, d),
  create:      (d: any) => api.post('/posts', d),
  update:      (id: string, d: any) => api.put(`/posts/${id}`, d),
  delete:      (id: string) => api.delete(`/posts/${id}`),
};

export const searchAPI = {
  search:   (q: string, limit = 8) => api.get('/search', { params: { q, limit } }),
  trending: () => api.get('/search/trending'),
  logClick: (query: string, clickedSlug: string, clickedType: string) =>
    api.post('/search/log-click', { query, clickedSlug, clickedType }),
  analytics: () => api.get('/search/analytics'),
};

export const aiAPI = {
  vastuAnalysis: (d: { concern: string; roomType?: string; direction?: string }) =>
    api.post('/ai/vastu-analysis', d),
};

export const aiSettingsAPI = {
  get:       () => api.get('/ai-settings'),
  getPublic: () => api.get('/ai-settings/public'),
  update:    (d: any) => api.put('/ai-settings', d),
  reset:     () => api.post('/ai-settings/reset'),
};

export const aiStatusAPI = {
  check: () => api.get('/ai/status'),
};

export const productGeneratorAPI = {
  generate: (d: { input: string; category: string }) =>
    api.post('/product-generator/generate', d),
};

// ── Notifications (FCM) ───────────────────────────────────────────────────────
//
// Frontend integration lives in hooks/useFcmToken.ts.
//
// BACKEND CONTRACT (required — endpoint currently returns 404 on production):
//   POST /api/notifications/fcm-token
//     Bearer JWT (existing vastu_token)
//     body: { token: string; platform: 'web' | 'android' | 'ios'; userAgent?: string }
//     response: { success: true }
//
// The hook silently stashes the token in localStorage under
// `vastu_fcm_pending_token` when the endpoint 404s so the next visit (once
// the backend implements it) retries automatically. No user-facing error.
export const notificationsAPI = {
  registerFcmToken: (d: { token: string; platform: 'web' | 'android' | 'ios'; userAgent?: string }) =>
    api.post('/notifications/fcm-token', d),
  unregisterFcmToken: (token: string) =>
    api.delete(`/notifications/fcm-token/${encodeURIComponent(token)}`),
};
