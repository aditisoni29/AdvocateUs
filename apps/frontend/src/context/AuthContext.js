// src/context/AuthContext.js
import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios'; // Axios instance with baseURL and headers
import { useNavigate } from 'react-router-dom';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  // Fetch user profile if token exists
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      api.get('/auth/me')
        .then(res => setCurrentUser(res.data.user))
        .catch(() => setCurrentUser(null))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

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
      setError(err.response?.data?.message || 'Login failed');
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

// console.log("Decoded user:", req.user);  // will help confirm role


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
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  // Logout
  const logout = async () => {
    localStorage.removeItem('token');
    setCurrentUser(null);
    setLoading(false);
    navigate('/login');
    try {
      await api.post('/auth/logout');
    } catch {}
  };

  const value = {
    currentUser,
    loading,
    error,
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
