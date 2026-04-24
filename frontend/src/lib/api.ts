import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor: attach JWT
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Response interceptor: handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refreshToken');
        const userId = localStorage.getItem('userId');

        if (refreshToken && userId) {
          const { data } = await axios.post(`${API_URL}/auth/refresh`, {
            userId,
            refreshToken,
          });

          localStorage.setItem('accessToken', data.accessToken);
          localStorage.setItem('refreshToken', data.refreshToken);

          originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
          return api(originalRequest);
        }
      } catch (refreshError) {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('userId');
        if (typeof window !== 'undefined') {
          window.location.href = '/login';
        }
      }
    }

    return Promise.reject(error);
  }
);

export default api;

// ==================== AUTH API ====================
export const authApi = {
  register: (data: { name: string; email: string; password: string; phone?: string }) =>
    api.post('/auth/register', data),
  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data),
  getProfile: () => api.get('/auth/profile'),
  logout: () => api.post('/auth/logout'),
};

// ==================== CATEGORIES API ====================
export const categoriesApi = {
  getAll: (activeOnly = false) =>
    api.get(`/categories?activeOnly=${activeOnly}`),
  getOne: (id: string) => api.get(`/categories/${id}`),
  getBySlug: (slug: string) => api.get(`/categories/slug/${slug}`),
  create: (data: any) => api.post('/categories', data),
  update: (id: string, data: any) => api.put(`/categories/${id}`, data),
  delete: (id: string) => api.delete(`/categories/${id}`),
};

// ==================== PRODUCTS API ====================
export const productsApi = {
  getAll: (params?: Record<string, any>) =>
    api.get('/products', { params }),
  getOne: (id: string) => api.get(`/products/${id}`),
  getBySlug: (slug: string) => api.get(`/products/slug/${slug}`),
  getPopular: (limit = 8) => api.get(`/products/popular?limit=${limit}`),
  create: (data: any) => api.post('/products', data),
  update: (id: string, data: any) => api.put(`/products/${id}`, data),
  delete: (id: string) => api.delete(`/products/${id}`),
  uploadImage: (id: string, file: File) => {
    const formData = new FormData();
    formData.append('image', file);
    return api.post(`/products/${id}/image`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

// ==================== ORDERS API ====================
export const ordersApi = {
  create: (data: any) => api.post('/orders', data),
  getAll: (params?: Record<string, any>) =>
    api.get('/orders', { params }),
  getOne: (id: string) => api.get(`/orders/${id}`),
  updateStatus: (id: string, status: string) =>
    api.put(`/orders/${id}/status`, { status }),
  getStats: () => api.get('/orders/stats'),
  getRevenueChart: () => api.get('/orders/revenue-chart'),
};

// ==================== PAYMENTS API ====================
export const paymentsApi = {
  createCheckout: (orderId: string) =>
    api.post(`/payments/checkout/${orderId}`),
  verifyPayment: (sessionId: string) =>
    api.get(`/payments/verify/${sessionId}`),
};

// ==================== USERS API ====================
export const usersApi = {
  getAll: (params?: Record<string, any>) =>
    api.get('/users', { params }),
  getOne: (id: string) => api.get(`/users/${id}`),
  toggleActive: (id: string) => api.put(`/users/${id}/toggle-active`),
  getCount: () => api.get('/users/count'),
};
