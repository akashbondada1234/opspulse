import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

const fallbackMessages = {
  ERR_NETWORK: 'Unable to reach the OpsPulse API. Check that the server is running.',
  ECONNABORTED: 'The request timed out. Please try again.',
  ERR_CANCELED: 'The request was cancelled.',
};

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (axios.isCancel(error)) {
      return Promise.reject(error);
    }

    const responseBody = error.response?.data;
    const message =
      responseBody?.message ||
      fallbackMessages[error.code] ||
      'Something went wrong while contacting the OpsPulse API.';

    const normalized = new Error(message);
    normalized.status = error.response?.status;
    normalized.errors = Array.isArray(responseBody?.errors) ? responseBody.errors : [];
    return Promise.reject(normalized);
  }
);

export const healthApi = {
  get: () => api.get('/health'),
};

export const incidentsApi = {
  list: (params) => api.get('/incidents', { params }),
  get: (id) => api.get(`/incidents/${id}`),
  create: (payload) => api.post('/incidents', payload),
  update: (id, payload) => api.put(`/incidents/${id}`, payload),
  remove: (id) => api.delete(`/incidents/${id}`),
};

export const servicesApi = {
  list: (params) => api.get('/services', { params }),
  get: (id) => api.get(`/services/${id}`),
  create: (payload) => api.post('/services', payload),
  update: (id, payload) => api.put(`/services/${id}`, payload),
  remove: (id) => api.delete(`/services/${id}`),
};

export const deploymentsApi = {
  list: (params) => api.get('/deployments', { params }),
  get: (id) => api.get(`/deployments/${id}`),
  create: (payload) => api.post('/deployments', payload),
  update: (id, payload) => api.put(`/deployments/${id}`, payload),
  remove: (id) => api.delete(`/deployments/${id}`),
};

export const dashboardApi = {
  getStats: () => api.get('/dashboard/stats'),
};

export default api;
