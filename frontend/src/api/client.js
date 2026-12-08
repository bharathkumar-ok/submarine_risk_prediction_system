import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('ds_access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && !err.config?.url?.includes('/auth/login')) {
      localStorage.removeItem('ds_access_token');
      localStorage.removeItem('ds_refresh_token');
      if (window.location.pathname !== '/login' && window.location.pathname !== '/') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(err);
  }
);

export const authAPI = {
  login: (credentials) => api.post('/auth/login/', credentials),
  register: (payload) => api.post('/auth/register/', payload),
  profile: () => api.get('/auth/profile/'),
  updateProfile: (data) => api.patch('/auth/profile/', data),
};

export const dashboardAPI = {
  overview: () => api.get('/dashboard/overview/'),
  modelMetrics: () => api.get('/ml/metrics/'),
};

export const submarineAPI = {
  list: () => api.get('/submarines/'),
  create: (data) => api.post('/submarines/', data),
};

export const componentAPI = {
  list: (params) => api.get('/components/', { params }),
  create: (data) => api.post('/components/', data),
  update: (id, data) => api.patch(`/components/${id}/`, data),
  remove: (id) => api.delete(`/components/${id}/`),
};

export const assessmentAPI = {
  list: () => api.get('/predictions/'),
  run: (data) => api.post('/assessments/run/', data),
};

export const simulationAPI = {
  list: () => api.get('/scenarios/'),
  run: (data) => api.post('/simulations/run/', data),
};

export const anomalyAPI = {
  list: () => api.get('/anomalies/'),
  resolve: (id) => api.post(`/anomalies/${id}/resolve/`),
};

export const maintenanceAPI = {
  list: () => api.get('/maintenance/'),
  update: (id, data) => api.patch(`/maintenance/${id}/`, data),
  create: (data) => api.post('/maintenance/', data),
};

export const notificationAPI = {
  list: () => api.get('/notifications/'),
  markRead: (id) => api.post(`/notifications/${id}/mark_read/`),
  markAllRead: () => api.post('/notifications/mark_all_read/'),
};

export const reportAPI = {
  list: () => api.get('/reports/'),
  downloadPDF: async (id, reportCode) => {
    const res = await api.get(`/reports/${id}/pdf/`, { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `DeepShield_${reportCode}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },
};

export default api;
