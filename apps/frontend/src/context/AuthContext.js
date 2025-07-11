import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios';
import { useNavigate } from 'react-router-dom';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  // Fetch user profile if token exists
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      api.get('/auth/me')
        .then(res => setUser(res.data.user))
        .catch(() => setUser(null))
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
      setUser(res.data.user);
      // Redirect based on role
      switch (res.data.user.role) {
        case 'client':
          navigate('/client/dashboard');
          break;
        case 'attorney':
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

  // Register function (role-specific)
  const register = async (role, data) => {
    setLoading(true);
    setError(null);
    try {
      let endpoint = `/auth/register/${role}`;
      const res = await api.post(endpoint, data);
      localStorage.setItem('token', res.data.token);
      setUser(res.data.user);
      // Redirect based on role
      switch (res.data.user.role) {
        case 'client':
          navigate('/client/dashboard');
          break;
        case 'attorney':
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

  // Logout function
  const logout = async () => {
    localStorage.removeItem('token');
    setUser(null);
    setLoading(false);
    navigate('/login');
    try {
      await api.post('/auth/logout');
    } catch {}
  };

  const value = {
    user,
    loading,
    error,
    login,
    register,
    logout,
    setError,
    setUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}; 