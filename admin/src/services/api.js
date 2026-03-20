import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authService = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (data) => api.post('/auth/register', data),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
  changePassword: (currentPassword, newPassword) => 
    api.put('/auth/password', { currentPassword, newPassword })
};

export const userService = {
  getUsers: (params) => api.get('/users', { params }),
  getUser: (id) => api.get(`/users/${id}`),
  createUser: (data) => api.post('/users', data),
  updateUser: (id, data) => api.put(`/users/${id}`, data),
  deleteUser: (id) => api.delete(`/users/${id}`),
  toggleUserStatus: (id) => api.patch(`/users/${id}/toggle-status`),
  getUserStats: () => api.get('/users/stats')
};

export const notificationService = {
  getNotifications: (params) => api.get('/notifications', { params }),
  getUnreadNotifications: () => api.get('/notifications/unread'),
  createNotification: (data) => api.post('/notifications/create', data),
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
  markAllAsRead: () => api.put('/notifications/mark-all-read'),
  deleteNotification: (id) => api.delete(`/notifications/${id}`)
};

export const activityService = {
  getActivityLogs: (params) => api.get('/activities', { params }),
  getMyActivityLogs: (params) => api.get('/activities/my-activity', { params }),
  getActivityStats: () => api.get('/activities/stats'),
  getDashboardStats: () => api.get('/activities/dashboard')
};

export const companyService = {
  getPendingRequests: () => api.get('/company/admin/requests'),
  getAllCompanies: (params) => api.get('/company/admin/companies', { params }),
  getCompany: (id) => api.get(`/company/admin/company/${id}`),
  createCompany: (data) => api.post('/company/register', data),
  updateCompany: (id, data) => api.put(`/company/admin/company/${id}`, data),
  approveCompany: (id) => api.put(`/company/admin/approve/${id}`),
  rejectCompany: (id, reason) => api.put(`/company/admin/reject/${id}`, { reason }),
  deleteCompany: (id) => api.delete(`/company/admin/delete/${id}`),
  toggleCompanyStatus: (id) => api.patch(`/company/admin/toggle-status/${id}`)
};

export const employeeAdminService = {
  getPendingEmployees: () => api.get('/admin/employees/pending'),
  getAllEmployees: (params) => api.get('/admin/employees/all', { params }),
  approveEmployee: (id) => api.put(`/admin/employees/approve/${id}`),
  rejectEmployee: (id, reason) => api.put(`/admin/employees/reject/${id}`, { reason }),
  deleteEmployee: (id) => api.delete(`/admin/employees/delete/${id}`)
};

export const adminUserService = {
  getUsers: (params) => api.get('/admin/users', { params })
};

export default api;
