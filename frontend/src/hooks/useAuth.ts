// src/hooks/useAuth.ts
import { authAPI } from '../api/authAPI';

interface LoginCredentials {
  email: string;
  password: string;
}

interface LoginResponse {
  success: boolean;
  token?: string;
  user?: {
    id: string;
    email: string;
    firstName?: string;
    lastName?: string;
    role?: string;
  };
  message?: string;
}

export const useAuth = () => {
  const login = async (credentials: LoginCredentials): Promise<LoginResponse> => {
    try {
      const response = await authAPI.login(credentials);
      console.log('Login API response:', response);
      if (response && (response.success || response.token)) {
        if (response.token) {
          localStorage.setItem('token', response.token);
        }
        return { success: true, user: response.user || undefined };
      } else {
        console.error('Login failed, response:', response);
        return { success: false, message: response.message || 'Login failed' };
      }
    } catch (error: any) {
      console.error('Login error (catch):', error);
      return { success: false, message: error?.message || 'Login failed' };
    }
  };

  return { login };
};