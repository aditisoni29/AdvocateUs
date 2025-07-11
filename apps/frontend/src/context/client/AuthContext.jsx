// src/contexts/client/AuthContext.jsx

import axios from 'axios';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { handleApiError } from '../../utils/client/errorHandler';


// Create Authentication Context
export const AuthContext = createContext();

// Custom hook to use the auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading]         = useState(true);
  const [initialized, setInitialized] = useState(false);
  const [error, setError]             = useState('');
  const navigate = useNavigate();

  // Create axios instance
  const api = useMemo(() => {
    const instance = axios.create({
      baseURL: 'http://localhost:5001/api',
      timeout: 10000,
      headers: { 'Content-Type': 'application/json' },
    });

    // Attach token from localStorage
    instance.interceptors.request.use(config => {
<<<<<<< HEAD
      const token = localStorage.getItem('token');
      if (token) config.headers.Authorization = `Bearer ${token}`;
=======
      const token = localStorage.getItem('authToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
>>>>>>> 6e4d705b812bc5c994885a6b3814b1ee07c0e724
      return config;
    });

    // On 401: logout and reject
    instance.interceptors.response.use(
      res => res,
      err => {
        if (err.response?.status === 401) logout();
        return Promise.reject(handleApiError(err));
      }
    );

    return instance;
  }, []);

  // Logout helper
  const logout = () => {
<<<<<<< HEAD
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
=======
    localStorage.removeItem('authToken');
>>>>>>> 6e4d705b812bc5c994885a6b3814b1ee07c0e724
    localStorage.removeItem('userData');
    setCurrentUser(null);
  };

  // Verify token on initial mount by fetching profile
  useEffect(() => {
    const initializeAuth = async () => {
      setLoading(true);
<<<<<<< HEAD

      const token = localStorage.getItem('token');
      const storedUser = localStorage.getItem('userData');

=======
      const token = localStorage.getItem('authToken');
>>>>>>> 6e4d705b812bc5c994885a6b3814b1ee07c0e724
      if (token) {
        try {
          const resp = await api.get('/auth/profile');
          const payload = resp.data.user || resp.data.data?.user;
          if (!payload) throw new Error('Invalid profile response');
          setCurrentUser(payload);
          localStorage.setItem('userData', JSON.stringify(payload));
        } catch {
          // fallback to cached user if API fails
          if (storedUser) {
            setCurrentUser(JSON.parse(storedUser));
          } else {
            logout();
          }
        }
      }

      setLoading(false);
      setInitialized(true);
    };
    initializeAuth();
  }, [api]);

  // Sign up
  const signup = async formData => {
    setLoading(true);
    setError('');
    try {
<<<<<<< HEAD
      const resp = await api.post(
        '/auth/register',
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' } }
      );

      const accessToken  = resp.data.accessToken  || resp.data.token;
      const refreshToken = resp.data.refreshToken || resp.data.data?.refreshToken;
      const user         = resp.data.user         || resp.data.data?.user;
      if (!accessToken || !user) throw new Error('Invalid signup response');

      localStorage.setItem('token', accessToken);
      if (refreshToken) localStorage.setItem('refreshToken', refreshToken);
=======
      const resp = await api.post('/auth/signup', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      const token = resp.data.accessToken || resp.data.token || resp.data.data?.token;
      const user = resp.data.user || resp.data.data?.user;
      if (!token || !user) {
        throw new Error('Invalid signup response');
      }
      localStorage.setItem('authToken', token);
>>>>>>> 6e4d705b812bc5c994885a6b3814b1ee07c0e724
      localStorage.setItem('userData', JSON.stringify(user));
      setCurrentUser(user);
      navigate('/login');

      return user;
    } catch (err) {
      const msg = err.response?.data?.error 
               || err.response?.data?.message 
               || 'Signup failed. Please try again.';
      setError(msg);
      throw new Error(msg);
    } finally {
      setLoading(false);
    }
  };

  // Login
  const login = async (email, password) => {
    setLoading(true);
    setError('');
    try {
      const resp = await api.post('/auth/login', { email, password });
<<<<<<< HEAD
      const accessToken  = resp.data.accessToken  || resp.data.token;
      const refreshToken = resp.data.refreshToken || resp.data.data?.refreshToken;
      const user         = resp.data.user         || resp.data.data?.user;
      if (!accessToken || !user) throw new Error('Invalid login response');

      localStorage.setItem('token', accessToken);
      if (refreshToken) localStorage.setItem('refreshToken', refreshToken);
=======
      const token = resp.data.accessToken || resp.data.token || resp.data.data?.token;
      const user = resp.data.user || resp.data.data?.user;
      if (!token || !user) {
        throw new Error('Invalid login response');
      }
      console.log('🔍 AuthContext: Login successful, user:', user);
      console.log('🔍 AuthContext: User role:', user.role);
      localStorage.setItem('authToken', token);
>>>>>>> 6e4d705b812bc5c994885a6b3814b1ee07c0e724
      localStorage.setItem('userData', JSON.stringify(user));
      setCurrentUser(user);
      return user;
    } catch (err) {
      const msg = err.response?.data?.error 
               || err.response?.data?.message 
               || 'Invalid email or password';
      setError(msg);
      throw new Error(msg);
    } finally {
      setLoading(false);
    }
  };

  // placeholders
  const requestPasswordReset = async email => {};
  const resetPassword        = async (t, p)   => {};

  // Don't render children until auth is initialized
  if (!initialized) return null;

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        loading,
        error,
        signup,
        login,
        logout,
        requestPasswordReset,
        resetPassword,
        isAuthenticated: !!currentUser,
        api,
      }}
    >
      {!loading && children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;
