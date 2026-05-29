import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8080/api',
  headers: { 'Content-Type': 'application/json' }
});

// Attach JWT token to every request automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('remitflow_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('remitflow_token');
      localStorage.removeItem('remitflow_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
};

// Exchange Rates
export const ratesAPI = {
  getPublicRates: () => api.get('/rates/public'),
  convert: (from, to, amount) => api.get(`/rates/convert?from=${from}&to=${to}&amount=${amount}`),
};

// Transactions
export const transactionAPI = {
  create: (data) => api.post('/transactions', data),
  getMy: () => api.get('/transactions/my'),
  getRecent: () => api.get('/transactions/recent'),
  getDashboardStats: () => api.get('/transactions/dashboard'),
};

export default api;
