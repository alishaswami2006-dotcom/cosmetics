const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  health: () => request('/health'),
  getProducts: ({ category, search, sort } = {}) => {
    const params = new URLSearchParams();
    if (category && category !== 'All') params.set('category', category);
    if (search) params.set('search', search);
    if (sort) params.set('sort', sort);
    const qs = params.toString();
    return request(`/products${qs ? `?${qs}` : ''}`);
  },
  getProductDetail: (id) => request(`/products/${id}`),
  submitReview: (productId, payload) =>
    request(`/products/${productId}/reviews`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getReviews: () => request('/reviews'),
  getFaqs: () => request('/faqs'),
  validatePromo: (code) =>
    request('/promo/validate', {
      method: 'POST',
      body: JSON.stringify({ code }),
    }),
  recommendRoutine: (payload) =>
    request('/quiz/recommend', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  createOrder: (payload) =>
    request('/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  trackOrder: (orderId) => request(`/orders/${encodeURIComponent(orderId)}`),
  subscribeNewsletter: (email) =>
    request('/newsletter', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),
};
