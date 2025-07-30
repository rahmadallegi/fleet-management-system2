// src/hooks/useAuth.js
import { authAPI } from '../api/authAPI';

export const useAuth = () => {
  const login = async (credentials) => {
    try {
      const response = await authAPI.login(credentials);
      console.log('Login API response:', response);
      // Accept both response.data and direct response
      if (response && (response.success || response.token)) {
        // Store token if present
        if (response.token) {
          localStorage.setItem('token', response.token);
        }
        return { success: true, user: response.user || null };
      } else {
        // Log error details for debugging
        console.error('Login failed, response:', response);
        return { success: false, message: response.message || 'Login failed' };
      }
    } catch (error) {
      console.error('Login error (catch):', error);
      return { success: false, message: error?.message || 'Login failed' };
    }
  };

  return { login };
};
