// src/context/AuthContext.js
import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios'; // Axios instance with baseURL and headers
import { useNavigate } from 'react-router-dom';
// import socket from "@/services/api/socket"; // Removed - not used in this context

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  // Check if user is authenticated (computed property)
  const isAuthenticated = !!currentUser;

  // Fetch user profile if token exists
  useEffect(() => {
    if (token) {
      api.get('/auth/me')
        .then(res => setCurrentUser(res.data.user))
        .catch(() => {
          // If token is invalid, remove it
          localStorage.removeItem('token');
          setCurrentUser(null);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [token]);

  // Login function
  const login = async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.post('/auth/login', { email, password });
      localStorage.setItem('token', res.data.token);
      setCurrentUser(res.data.user);

      // Redirect based on role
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
      throw new Error(errorMessage); // Re-throw so Login component can handle it
    } finally {
      setLoading(false);
    }
  };

  // Register function
  const register = async (role, data) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.post(`/auth/register/${role}`, data);
      localStorage.setItem('token', res.data.token);
      setCurrentUser(res.data.user);

      console.log("Token:", res.data.token);
      console.log("User Role:", res.data.user.role);

      // Redirect based on role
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
      throw new Error(errorMessage); // Re-throw so components can handle it
    } finally {
      setLoading(false);
    }
  };

  // Logout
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
    isAuthenticated, // Add this for easier checking
    login,
    register,
    logout,
    setError,
    setCurrentUser,
  };
  return (
    <AuthContext.Provider value={{ currentUser, token, login, logout, isAuthenticated, loading, error, setError, register, setCurrentUser }}>
      {children}
    </AuthContext.Provider>
  );
};
