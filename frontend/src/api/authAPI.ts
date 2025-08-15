import api from '../services/api';
import {
  LoginCredentials,
  AuthResponse,
  UserData,
  ChangePasswordData,
  ForgotPasswordEmail,
  ResetPasswordData,
} from '../services/api';

export const authAPI = {
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    console.log('🌐 API: Making login request...', {
      url: '/auth/login',
      credentials: { email: credentials.email, password: '***' },
    });
    try {
      const response = await api.post<AuthResponse>('/auth/login', credentials);
      console.log('🌐 API: Login response received:', response);
      return response; // Assumes `api` is configured to return data directly
    } catch (error) {
      console.error('🌐 API: Login request failed:', error);
      throw error;
    }
  },

  register: (userData: UserData): Promise<AuthResponse> =>
    api.post<AuthResponse>('/auth/register', userData),

  logout: (): Promise<void> =>
    api.post<void>('/auth/logout'),

  getProfile: (): Promise<AuthResponse> =>
    api.get<AuthResponse>('/auth/me'),

  changePassword: (passwordData: ChangePasswordData): Promise<void> =>
    api.put<void>('/auth/change-password', passwordData),

  forgotPassword: (email: string): Promise<void> =>
    api.post<void>('/auth/forgot-password', { email }),

  resetPassword: (token: string, password: string): Promise<void> =>
    api.post<void>('/auth/reset-password', { token, password }),
};
