import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse, AxiosError } from 'axios';

const API_URL = 'http://localhost:5000/api'; // Change to your backend URL if needed

// Create Axios instance
const api: AxiosInstance = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add Authorization header if token exists
api.interceptors.request.use(
  (config: AxiosRequestConfig) => {
    const token = localStorage.getItem('token');
    if (token) {
      if (!config.headers) {
        config.headers = {};
      }
      (config.headers as Record<string, string>).Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error: AxiosError) => Promise.reject(error)
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      console.warn('Unauthorized - redirecting to login');
      // Example: window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Example API call functions
export const getData = async <T>(endpoint: string): Promise<T> => {
  const response = await api.get<T>(endpoint);
  return response.data;
};

export const postData = async <T>(endpoint: string, data: unknown): Promise<T> => {
  const response = await api.post<T>(endpoint, data);
  return response.data;
};

export const putData = async <T>(endpoint: string, data: unknown): Promise<T> => {
  const response = await api.put<T>(endpoint, data);
  return response.data;
};

export const deleteData = async <T>(endpoint: string): Promise<T> => {
  const response = await api.delete<T>(endpoint);
  return response.data;
};

export default api;
