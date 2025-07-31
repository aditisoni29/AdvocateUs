// src/contexts/client/AuthContext.jsx
import axios from 'axios';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import clientAuthService from '../../services/client/authService';
import { handleApiError } from '../../utils/client/errorHandler';

// Create Authentication Context
export const AuthContext = createContext();

// Custom hook to use the auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [initialized, setInitialized] = useState(false);
  const [error, setError] = useState('');
  // Add token state, initialized from localStorage
  const [token, setToken] = useState(() => localStorage.getItem('token'));

  // Create axios instance
  const api = useMemo(() => {
    const instance = axios.create({
      baseURL: 'http://localhost:5001/api',
      timeout: 10000,
      headers: { 'Content-Type': 'application/json' }
    });

    // Attach token from localStorage
    instance.interceptors.request.use(config => {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    // On 401: logout and reject
    instance.interceptors.response.use(
      res => res,
      err => {
        if (err.response?.status === 401) {
          logout();
        }
        return Promise.reject(handleApiError(err));
      }
    );
    return instance;
  }, []);

  // Logout helper
  const logout = () => {
    // Clear all authentication-related localStorage items
    localStorage.removeItem('token');
    localStorage.removeItem('authToken');
    localStorage.removeItem('userData');
    localStorage.removeItem('rememberedEmail');
    localStorage.removeItem('csrfToken');
    
    // Clear any login attempt tracking
    const keysToRemove = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && (key.startsWith('login_attempts:') || key.startsWith('login_lockout:'))) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach(key => localStorage.removeItem(key));
    
    setCurrentUser(null);
    setToken(null);
    setError('');
  };

  // Verify token on initial mount
  useEffect(() => {
    const initializeAuth = async () => {
      setLoading(true);
      const token = localStorage.getItem('token');
      setToken(token);
      if (token) {
        try {
          const resp = await api.get('/auth/verify');
          // resp.data may contain { user } or nested data
          const payload = resp.data.user || resp.data.data?.user || resp.data.data;
          if (!payload) {
            throw new Error('Invalid verify response');
          }
          setCurrentUser(payload);
          localStorage.setItem('userData', JSON.stringify(payload));
        } catch (err) {
          logout();
          setError('Session expired. Please log in again.');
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
      const resp = await clientAuthService.signup(formData);
      const token = resp.token;
      const user = resp.user;
      if (!token || !user) {
        throw new Error('Invalid signup response');
      }
      localStorage.setItem('token', token); // Standardized
      localStorage.setItem('userData', JSON.stringify(user));
      setCurrentUser(user);
      setToken(token);
      return user;
    } catch (err) {
      let msg = 'Signup failed. Please try again.';
      if (err.response) {
        if (err.response.status === 409) msg = 'Email already registered.';
        else msg = err.response.data.message || msg;
      }
      setError(msg);
      
      // Preserve the original error structure
      const enhancedError = new Error(err.response?.data?.message || 'An unexpected error occurred');
      enhancedError.response = err.response;
      enhancedError.status = err.response?.status;
      enhancedError.data = err.response?.data;
      enhancedError.originalError = err;
      
      throw enhancedError;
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
      const token = resp.data.accessToken || resp.data.token || resp.data.data?.token;
      const user = resp.data.user || resp.data.data?.user;
      if (!token || !user) {
        throw new Error('Invalid login response');
      }
      localStorage.setItem('token', token); // Standardized
      localStorage.setItem('userData', JSON.stringify(user));
      setCurrentUser(user);
      setToken(token);
      return user;
    } catch (err) {
      const msg = err.response?.data?.message || 'Invalid email or password';
      setError(msg);
      throw new Error(msg);
    } finally {
      setLoading(false);
    }
  };

  // Set user data directly (for Google OAuth login)
  const setUserData = (user, token) => {
    if (token && user) {
      localStorage.setItem('token', token);
      localStorage.setItem('userData', JSON.stringify(user));
      setCurrentUser(user);
      setToken(token);
      setError('');
    }
  };

  // Refresh authentication state by verifying token
  const refreshAuth = async () => {
    const token = localStorage.getItem('token');
    setToken(token);
    if (token) {
      try {
        const resp = await api.get('/auth/verify');
        const payload = resp.data.user || resp.data.data?.user || resp.data.data;
        if (!payload) throw new Error('Invalid verify response');
        setCurrentUser(payload);
        localStorage.setItem('userData', JSON.stringify(payload));
      } catch (err) {
        logout();
        setError('Session expired. Please log in again.');
      }
    } else {
      setCurrentUser(null);
    }
  };

  // placeholders
  const requestPasswordReset = async email => {};
  const resetPassword = async (t, p) => {};

  // Don't render children until auth is initialized
  if (!initialized) {
    return null;
  }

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
        token,
        setToken,
        setUserData,
        refreshAuth // Expose refreshAuth
      }}
    >
      {!loading && children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;