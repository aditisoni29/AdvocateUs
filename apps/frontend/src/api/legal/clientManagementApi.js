// src/api/clientManagementApi.js
import axios from 'axios';

const ROOT_URL = process.env.REACT_APP_API_URL;

const api = axios.create({
  baseURL: '/api/v1',
  headers: {
    'Content-Type': 'application/json',
    // if you store a token in localStorage:
    Authorization: `Bearer ${localStorage.getItem('authToken') || ''}`
  },
  // if your backend uses cookie‐based auth:
  withCredentials: true,
});

export default {
  get:    () => api.get('/clients'),
  getById: id => api.get(`/clients/${id}`),
  create: data => api.post('/clients', data),
  update: (id, data) => api.put(`/clients/${id}`, data),
  delete: id => api.delete(`/clients/${id}`)
};