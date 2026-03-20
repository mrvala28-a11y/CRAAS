import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('employeeToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('employeeToken');
      localStorage.removeItem('employeeData');
      window.location.href = '/employee/login';
    }
    return Promise.reject(error);
  }
);

export const employeeService = {
  register: async (data) => {
    const response = await api.post('/employee/register', data);
    return response.data;
  },

  login: async (email, password) => {
    const response = await api.post('/employee/login', { email, password });
    return response.data;
  },

  getStatus: async (email) => {
    const response = await api.get(`/employee/status?email=${email}`);
    return response.data;
  },

  getProfile: async () => {
    const response = await api.get('/employee/profile');
    return response.data;
  },

  logout: async () => {
    const response = await api.post('/employee/logout');
    return response.data;
  }
};

export const adminEmployeeService = {
  getPending: async () => {
    const response = await api.get('/admin/employees/pending');
    return response.data;
  },

  getAll: async (params = {}) => {
    const response = await api.get('/admin/employees/all', { params });
    return response.data;
  },

  approve: async (id) => {
    const response = await api.put(`/admin/employees/approve/${id}`);
    return response.data;
  },

  reject: async (id, reason) => {
    const response = await api.put(`/admin/employees/reject/${id}`, { reason });
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/admin/employees/delete/${id}`);
    return response.data;
  }
};

export default api;
