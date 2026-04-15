import axios from 'axios';

const API_URL = 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const user = JSON.parse(localStorage.getItem('user'));
  if (user) {
    config.headers.Authorization = `Bearer ${user.access_token}`;
  }
  return config;
});

export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
};

export const productsAPI = {
  getAll: () => api.get('/products'),
  create: (data) => api.post('/products', data),
  update: (id, data) => api.put(`/products/${id}`, data),
  delete: (id) => api.delete(`/products/${id}`),
};

export const ordersAPI = {
  getAll: (params) => api.get('/orders', { params }),
  getPending: () => api.get('/orders/pending'),
  create: (data) => api.post('/orders', data),
  approve: (id) => api.put(`/orders/${id}/approve`),
};

export const billsAPI = {
  getAll: (params) => api.get('/bills', { params }),
  generate: (orderId) => api.post('/bills', { order_id: orderId }),
};

export const dealersAPI = {
  getAll: () => api.get('/users'),
  create: (data) => api.post('/dealers', data),
};

export const suppliersAPI = {
  getAll: () => api.get('/suppliers'),
  create: (data) => api.post('/suppliers', data),
};

export const rawMaterialsAPI = {
  getAll: () => api.get('/raw-materials'),
  create: (data) => api.post('/raw-materials', data),
  update: (id, data) => api.put(`/raw-materials/${id}`, data),
};

export const quotationsAPI = {
  getAll: (params) => api.get('/quotations', { params }),
  getPending: () => api.get('/quotations/pending'),
  create: (data) => api.post('/quotations', data),
  approve: (id) => api.put(`/quotations/${id}/approve`),
};

export const reportsAPI = {
  getOrders: () => api.get('/reports/orders'),
  getBills: () => api.get('/reports/bills'),
  getInventory: () => api.get('/reports/inventory'),
};

export default api;