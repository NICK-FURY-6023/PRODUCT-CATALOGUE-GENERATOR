import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 120000,
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.response?.data?.error ||
      error.message ||
      'Request failed';
    return Promise.reject(new Error(message));
  }
);

export const productApi = {
  list: (params) => api.get('/products', { params }),
  get: (id) => api.get(`/products/${id}`),
  create: (data) => api.post('/products', data),
  update: (id, data) => api.put(`/products/${id}`, data),
  remove: (id) => api.delete(`/products/${id}`),
  duplicate: (id) => api.post(`/products/${id}/duplicate`),
  parse: (pastedText) => api.post('/products/parse', { pastedText }),
  verify: (payload) => api.post('/products/verify', payload),
};

export const warrantyApi = {
  verify: (payload) => api.post('/warranty/verify', payload),
  list: () => api.get('/warranty'),
  categories: () => api.get('/warranty/categories'),
};

export const posterApi = {
  generate: (productId) => api.post('/posters/generate', { productId }),
  exportPdf: (posterId) => api.post('/posters/export/pdf', { posterId }),
  exportPng: (posterId) => api.post('/posters/export/png', { posterId }),
  list: () => api.get('/posters'),
  get: (id) => api.get(`/posters/${id}`),
  remove: (id) => api.delete(`/posters/${id}`),
};

export const settingsApi = {
  get: () => api.get('/settings'),
  update: (data) => api.put('/settings', data),
};

export const logoApi = {
  upload: (file) => {
    const form = new FormData();
    form.append('logo', file);
    return api.post('/logo/upload', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  list: () => api.get('/logo'),
  remove: (filename) => api.delete(`/logo/${encodeURIComponent(filename)}`),
};

export default api;