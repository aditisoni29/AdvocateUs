// src/api/axios.js

import axios from 'axios';

const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001/api/v1';

const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ✅ Attach JWT token to every request
api.interceptors.request.use(
  (config) => {
    // Check both possible token keys
    const token = localStorage.getItem('token') || localStorage.getItem('authToken');
    console.log('=== API REQUEST DEBUG ===');
    console.log('Request URL:', config.url);
    console.log('Token from localStorage:', token ? 'exists' : 'missing');
    console.log('Authorization header:', config.headers['Authorization']);
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
      console.log('Set Authorization header:', config.headers['Authorization']);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ✅ Handle 401 errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('authToken'); // Correct key
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
