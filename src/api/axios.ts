import axios from 'axios';
import { useAuthStore } from '../store/authStore';

// Access the Vite environment variables correctly
// (Using a proxy in development, so the base URL is just /api for local dev, or the env var)
const baseURL = import.meta.env.VITE_API_URL || '/api';

export const apiClient = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
  // Sanctum needs withCredentials for stateful domains (cookie based auth) if we use it, 
  // but since we are using Bearer tokens, it's not strictly necessary, though good to have for CSRF.
  withCredentials: true,
});

// Request Interceptor to add Bearer Token
apiClient.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor to handle global errors (like 401 Unauthorized)
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      // Clear auth state if unauthorized (token expired/invalid)
      useAuthStore.getState().logout();
    }
    return Promise.reject(error);
  }
);
