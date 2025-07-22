import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/legal/axios';
import { useNavigate } from 'react-router-dom';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token')); // ✅ fixed
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }

    api.get('/auth/me', {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
      .then(res => {
        setCurrentUser(res.data.user);
      })
      .catch(err => {
        console.error("Error fetching user:", err);
        setCurrentUser(null);
        setToken(null);
        localStorage.removeItem('token');
      })
      .finally(() => setLoading(false));
  }, [token]);

  const login = async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.post('/auth/login', { email, password });
      const token = res.data.token;
      const user = res.data.user;

      localStorage.setItem('token', token);
      setToken(token);
      setCurrentUser(user);

      switch (user.role) {
        case 'client':
          navigate('/dashboard');
          break;
        case 'attorney':
        case 'lawyer':
          navigate('/attorney-dashboard');
          break;
        case 'employee':
          navigate('/employee-dashboard');
          break;
        case 'admin':
        case 'firm':
          navigate('/admin-dashboard');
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

  const register = async (role, data) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.post(`/auth/register/${role}`, data);
      const token = res.data.token;
      const user = res.data.user;

      localStorage.setItem('token', token);
      setToken(token);
      setCurrentUser(user);

      switch (user.role) {
        case 'client':
          navigate('/dashboard');
          break;
        case 'attorney':
        case 'lawyer':
          navigate('/attorney-dashboard');
          break;
        case 'employee':
          navigate('/employee-dashboard');
          break;
        case 'admin':
        case 'firm':
          navigate('/admin-dashboard');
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

  const logout = async () => {
    localStorage.removeItem('token');
    setToken(null);
    setCurrentUser(null);
    setLoading(false);
    navigate('/login');
    try {
      await api.post('/auth/logout');
    } catch {}
  };

  return (
    <AuthContext.Provider value={{
      currentUser,
      loading,
      error,
      login,
      register,
      logout,
      setError,
      setCurrentUser,
      token // ✅ fixed
    }}>
      {children}
    </AuthContext.Provider>
  );
};
