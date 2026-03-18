import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

export const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor - add auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor - handle 401
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      const refreshToken = localStorage.getItem('refreshToken');
      if (refreshToken) {
        try {
          const { data } = await axios.post(`${BASE_URL}/auth/refresh-token`, { refreshToken });
          localStorage.setItem('accessToken', data.accessToken);
          localStorage.setItem('refreshToken', data.refreshToken);
          original.headers.Authorization = `Bearer ${data.accessToken}`;
          return api(original);
        } catch {
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const authApi = {
  register: (data: object) => api.post('/auth/register', data),
  login: (data: object) => api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
};

// Doctor APIs
export const doctorApi = {
  getAll: (params?: object) => api.get('/doctors', { params }),
  getById: (id: string) => api.get(`/doctors/${id}`),
  getSlots: (id: string, date: string) => api.get(`/doctors/${id}/slots`, { params: { date } }),
  create: (data: object) => api.post('/doctors', data),
  update: (id: string, data: object) => api.put(`/doctors/${id}`, data),
  delete: (id: string) => api.delete(`/doctors/${id}`),
};

// Appointment APIs
export const appointmentApi = {
  book: (data: object) => api.post('/appointments', data),
  getAll: (params?: object) => api.get('/appointments', { params }),
  getById: (id: string) => api.get(`/appointments/${id}`),
  updateStatus: (id: string, data: object) => api.patch(`/appointments/${id}/status`, data),
  cancel: (id: string) => api.delete(`/appointments/${id}`),
};

// Patient APIs
export const patientApi = {
  getAll: (params?: object) => api.get('/patients', { params }),
  getById: (id: string) => api.get(`/patients/${id}`),
  getHistory: (id: string) => api.get(`/patients/${id}/history`),
  update: (data: object) => api.put('/patients/me', data),
};

// Prescription APIs
export const prescriptionApi = {
  create: (data: object) => api.post('/prescriptions', data),
  getAll: () => api.get('/prescriptions'),
  getByAppointment: (appointmentId: string) => api.get(`/prescriptions/${appointmentId}`),
};

// Dashboard APIs
export const dashboardApi = {
  getStats: () => api.get('/dashboard/stats'),
  getRecentActivity: () => api.get('/dashboard/recent-activity'),
  getRevenue: (period?: string) => api.get('/dashboard/revenue', { params: { period } }),
};

// Notification APIs
export const notificationApi = {
  getAll: () => api.get('/notifications'),
  markRead: (id: string) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.patch('/notifications/read-all'),
};

// Specialty APIs
export const specialtyApi = {
  getAll: () => api.get('/specialties'),
  create: (data: object) => api.post('/specialties', data),
  update: (id: string, data: object) => api.put(`/specialties/${id}`, data),
  delete: (id: string) => api.delete(`/specialties/${id}`),
};

// Review APIs
export const reviewApi = {
  create: (data: object) => api.post('/reviews', data),
};
