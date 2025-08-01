// src/context/AuthContext.js
import React, { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/axios'; // Axios instance with baseURL and headers
// import socket from "@/services/api/socket"; // Removed - not used in this context
import { useNavigate } from 'react-router-dom';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(true);

  const isAuthenticated = !!currentUser;

  useEffect(() => {
    if (token) {
      api.get('/auth/me')
        .then(res => setCurrentUser(res.data.user))
        .catch(() => {
          localStorage.removeItem('token');
          setCurrentUser(null);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [token]);

  const login = async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.post('/auth/login', { email, password });
      localStorage.setItem('token', res.data.token);
      setCurrentUser(res.data.user);

      const { role } = res.data.user;
      switch (role) {
        case 'client':
          navigate('/client/dashboard');
          break;
        case 'attorney':
        case 'lawyer':
          navigate('/attorney/dashboard');
          break;
        case 'employee':
          navigate('/employee/dashboard');
          break;
        case 'admin':
          navigate('/admin/dashboard');
          break;
        default:
          navigate('/');
      }
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Login failed';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const register = async (role, data) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.post(`/auth/register/${role}`, data);
      localStorage.setItem('token', res.data.token);
      setCurrentUser(res.data.user);

      const { role: userRole } = res.data.user;
      switch (userRole) {
        case 'client':
          navigate('/client/dashboard');
          break;
        case 'attorney':
        case 'lawyer':
          navigate('/attorney/dashboard');
          break;
        case 'employee':
          navigate('/employee/dashboard');
          break;
        case 'admin':
          navigate('/admin/dashboard');
          break;
        default:
          navigate('/');
      }
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Registration failed';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (err) {
      console.error('Logout API call failed:', err);
    } finally {
      localStorage.removeItem('token');
      setCurrentUser(null);
      setLoading(false);
      navigate('/login');
    }
  };

  const value = {
    currentUser,
    loading,
    error,
    isAuthenticated,
    login,
    register,
    logout,
    setError,
    setCurrentUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
