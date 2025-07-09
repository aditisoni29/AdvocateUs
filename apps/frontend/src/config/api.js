import axios from 'axios';
import { handleApiError } from '../utils/client/errorHandler';

// Create axios instance with default config
const api = axios.create({
  baseURL: 'http://localhost:5001/api', // Updated to match client auth routes
  timeout: 10000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json'
  }
});

let csrfToken = null;

// Function to get CSRF token
const getCsrfToken = async () => {
  if (!csrfToken) {
    try {
      const response = await axios.get('/auth/csrf-token', {
        baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5001/api',
        withCredentials: true
      });
      csrfToken = response.data.token;
    } catch (error) {
      console.error('Failed to get CSRF token:', error);
      throw error;
    }
  }
  return csrfToken;
};

// Request interceptor
api.interceptors.request.use(
  async (config) => {
    // Get token from localStorage
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Add CSRF token for non-GET requests that are not auth routes
    if (config.method !== 'get' && !config.url.startsWith('/auth/')) {
      try {
        const token = await getCsrfToken();
        config.headers['X-CSRF-Token'] = token;
      } catch (error) {
        console.error('Failed to get CSRF token:', error);
      }
    }

    return config;
  },
  (error) => {
    return Promise.reject(handleApiError(error));
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    // Handle CSRF token errors
    if (error.response?.status === 403 && error.response?.data?.message?.includes('CSRF')) {
      console.log('CSRF token expired, refreshing...');
      csrfToken = null; // Clear the token
      try {
        // Try to get a new token
        await getCsrfToken();
        // Retry the original request
        const config = error.config;
        return api(config);
      } catch (refreshError) {
        console.error('Failed to refresh CSRF token:', refreshError);
        window.location.reload();
        return Promise.reject(new Error('CSRF token expired. Refreshing page...'));
      }
    }

    // Handle token expiration or invalid tokens (401 status)
    if (error.response?.status === 401) {
      console.warn('API call returned 401 Unauthorized.', error.config.url);
    }
    
    // Handle network errors
    if (!error.response) {
      return Promise.reject(handleApiError({
        ...error,
        response: { status: 0, data: { message: 'Network error. Please check your connection.' } }
      }));
    }
    
    return Promise.reject(handleApiError(error));
  }
);

// Add request cancellation support
const pendingRequests = new Map();

api.interceptors.request.use(
  (config) => {
    const requestKey = `${config.method}-${config.url}`;
    if (pendingRequests.has(requestKey)) {
      const controller = pendingRequests.get(requestKey);
      controller.abort();
    }
    const controller = new AbortController();
    config.signal = controller.signal;
    pendingRequests.set(requestKey, controller);
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => {
    const requestKey = `${response.config.method}-${response.config.url}`;
    pendingRequests.delete(requestKey);
    return response;
  },
  (error) => {
    if (axios.isCancel(error)) {
      return Promise.reject(handleApiError({
        ...error,
        response: { status: 499, data: { message: 'Request cancelled' } }
      }));
    }
    return Promise.reject(error);
  }
);

console.log('REACT_APP_API_URL at runtime:', process.env.REACT_APP_API_URL);

export default api;
