const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

async function request(path, options = {}) {
  const { headers: extraHeaders, ...rest } = options;
  
  // Extract CSRF token from cookie
  const match = document.cookie.match(/(?:^|;\s*)alamanca_csrf=([^;]*)/);
  const csrfToken = match ? decodeURIComponent(match[1]) : '';
  
  const isStateChanging = rest.method && !['GET', 'HEAD', 'OPTIONS'].includes(rest.method.toUpperCase());
  
  const res = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    ...rest,
    headers: {
      'Content-Type': 'application/json',
      ...(isStateChanging && csrfToken ? { 'x-csrf-token': csrfToken } : {}),
      ...(extraHeaders || {}),
    },
  });

  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!res.ok) {
    const err = new Error(data?.message || data?.error || res.statusText || 'Request failed');
    err.status = res.status;
    err.data = data;
    throw err;
  }

  return data;
}

export const api = {
  health: () => request('/api/health'),

  getProducts: () => request('/api/products'),
  getProduct: (idOrSlug) => request(`/api/products/${encodeURIComponent(idOrSlug)}`),
  createProduct: (body) => request('/api/products', { method: 'POST', body: JSON.stringify(body) }),
  updateProduct: (id, body) => request(`/api/products/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteProduct: (id) => request(`/api/products/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  syncCatalog: () => request('/api/products/sync', { method: 'POST', body: '{}' }),
  eraseProducts: () => request('/api/products/erase', { method: 'DELETE' }),

  getSettings: () => request('/api/settings'),
  updateSettings: (body) => request('/api/settings', { method: 'PATCH', body: JSON.stringify(body) }),

  createOrder: (body) => request('/api/orders', { method: 'POST', body: JSON.stringify(body) }),
  trackOrder: (q) => request(`/api/orders/track?q=${encodeURIComponent(q)}`),
  getMyOrders: () => request('/api/orders/mine'),
  getOrder: (id) => request(`/api/orders/${encodeURIComponent(id)}`),
  getOrders: () => request('/api/orders'),
  updateOrder: (id, body) => request(`/api/orders/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(body) }),

  login: (email, password) => request('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  signup: (email, password) => request('/api/auth/signup', { method: 'POST', body: JSON.stringify({ email, password }) }),
  logout: () => request('/api/auth/logout', { method: 'POST', body: '{}' }),
  me: () => request('/api/auth/me'),
};

export function jomashopUrl(product) {
  const raw = product?.joma?.trim();
  if (raw) {
    if (raw.startsWith('http')) return raw;
    return `https://www.${raw.replace(/^www\./, '')}`;
  }
  return `https://www.jomashop.com/search?q=${encodeURIComponent(`${product.brand} ${product.name}`)}`;
}
