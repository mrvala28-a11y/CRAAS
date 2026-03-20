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
  register: (data) => api.post('/user/register', data),
  login: (data) => api.post('/user/login', data),
  logout: () => api.post('/user/logout'),
  getProfile: () => api.get('/user/profile'),
  updateProfile: (data) => api.put('/user/profile', data)
};

export const courseService = {
  getCourses: (params) => api.get('/user/courses', { params }),
  enrollCourse: (courseId) => api.post('/user/courses/enroll', { courseId }),
  getEnrolledCourses: () => api.get('/user/courses/enrolled')
};

export const jobService = {
  getJobs: (params) => api.get('/user/jobs', { params })
};

export const interviewService = {
  getQuestions: (params) => api.get('/user/interview/questions', { params }),
  startPractice: (data) => api.post('/user/interview/start', data),
  submitAnswer: (data) => api.put('/user/interview/answer', data),
  completePractice: (practiceId) => api.post('/user/interview/complete', { practiceId }),
  getHistory: () => api.get('/user/interview/history')
};

export const dashboardService = {
  getDashboard: () => api.get('/user/dashboard')
};

export default api;
