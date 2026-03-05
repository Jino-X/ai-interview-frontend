import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('accessToken');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (!refreshToken) throw new Error('No refresh token');
        const { data } = await axios.post(`${API_URL}/auth/refresh`, { refreshToken });
        localStorage.setItem('accessToken', data.accessToken);
        localStorage.setItem('refreshToken', data.refreshToken);
        original.headers.Authorization = `Bearer ${data.accessToken}`;
        return api(original);
      } catch {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        if (typeof window !== 'undefined') window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;

export const authAPI = {
  register: (data: any) => api.post('/auth/register', data),
  login: (data: any) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/auth/me'),
  refresh: (refreshToken: string) => api.post('/auth/refresh', { refreshToken }),
};

export const userAPI = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data: any) => api.put('/users/profile', data),
  changePassword: (data: any) => api.put('/users/change-password', data),
  getAll: (params?: any) => api.get('/users', { params }),
  updateUser: (id: string, data: any) => api.put(`/users/${id}`, data),
  deleteUser: (id: string) => api.delete(`/users/${id}`),
};

export const interviewAPI = {
  create: (data: any) => api.post('/interviews', data),
  getAll: (params?: any) => api.get('/interviews', { params }),
  getById: (id: string) => api.get(`/interviews/${id}`),
  getByRoom: (roomId: string) => api.get(`/interviews/room/${roomId}`),
  update: (id: string, data: any) => api.put(`/interviews/${id}`, data),
  start: (id: string) => api.post(`/interviews/${id}/start`),
  complete: (id: string) => api.post(`/interviews/${id}/complete`),
  delete: (id: string) => api.delete(`/interviews/${id}`),
};

export const questionAPI = {
  create: (data: any) => api.post('/questions', data),
  createBulk: (questions: any[]) => api.post('/questions/bulk', { questions }),
  getAll: (params?: any) => api.get('/questions', { params }),
  getById: (id: string) => api.get(`/questions/${id}`),
  update: (id: string, data: any) => api.put(`/questions/${id}`, data),
  delete: (id: string) => api.delete(`/questions/${id}`),
};

export const submissionAPI = {
  create: (data: any) => api.post('/submissions', data),
  getByInterview: (interviewId: string) => api.get(`/submissions/interview/${interviewId}`),
  getById: (id: string) => api.get(`/submissions/${id}`),
};

export const resumeAPI = {
  upload: (formData: FormData) =>
    api.post('/resume/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  getParsed: () => api.get('/resume/parsed'),
};

export const analyticsAPI = {
  getDashboard: () => api.get('/analytics/dashboard'),
  getInterviewer: () => api.get('/analytics/interviewer'),
  getCandidate: () => api.get('/analytics/candidate'),
};

export const aiAPI = {
  generateQuestions: (data: any) => api.post('/ai/generate-questions', data),
  evaluateCode: (data: any) => api.post('/ai/evaluate-code', data),
  evaluateAnswer: (data: any) => api.post('/ai/evaluate-answer', data),
};
