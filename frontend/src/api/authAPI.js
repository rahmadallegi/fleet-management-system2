// src/api/authAPI.js
import api from '../services/api'; // Adjust the path to your axios instance

export const authAPI = {
  login: async (credentials) => {
    console.log('🌐 API: Making login request...', {
      url: '/auth/login',
      credentials: { email: credentials.email, password: '***' }
    });
    try {
      const response = await api.post('/auth/login', credentials);
      console.log('🌐 API: Login response received:', response);
      return response; // response is already response.data due to interceptor
    } catch (error) {
      console.error('🌐 API: Login request failed:', error);
      throw error;
    }
  },
  register: (userData) => api.post('/auth/register', userData),
  logout: () => api.post('/auth/logout'),
  getProfile: () => api.get('/auth/me'),
  changePassword: (passwordData) => api.put('/auth/change-password', passwordData),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token, password) => api.post('/auth/reset-password', { token, password }),
};
