// src/contexts/client/AuthContext.jsx
import axios from 'axios';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { handleApiError } from '../../utils/client/errorHandler';
import clientAuthService from '../../services/client/authService';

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
        console.log('[Axios] Request with token:', config.url);
      } else {
        console.log('[Axios] Request without token:', config.url);
      }
      return config;
    });

    // On 401: logout and reject
    instance.interceptors.response.use(
      res => res,
      err => {
        if (err.response?.status === 401) {
          console.log('[Axios] 401 error, logging out user');
          // Only clear auth data if we're not in initialization phase
          if (!loading) {
            localStorage.removeItem('token');
            localStorage.removeItem('userData');
            setCurrentUser(null);
            setToken(null);
          }
        }
        return Promise.reject(handleApiError(err));
      }
    );
    return instance;
  }, []);

  // Logout helper
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userData');
    setCurrentUser(null);
    setToken(null);
  };

  // Verify token on initial mount
  useEffect(() => {
    const initializeAuth = async () => {
      setLoading(true);
      const token = localStorage.getItem('token');
      setToken(token);
      
      if (token) {
        try {
          console.log('[Init] Testing token first...');
          // First test if token is valid
          const testResp = await api.get('/auth/test-token');
          console.log('[Init] Token test response:', testResp.data);
          
          if (!testResp.data.valid) {
            throw new Error('Token is invalid: ' + testResp.data.error);
          }
          
          console.log('[Init] Token is valid, verifying user...');
          const resp = await api.get('/auth/verify');
          console.log('[Init] Verify response:', resp.data);
          
          // resp.data contains { user }
          const payload = resp.data.user;
          if (!payload) {
            console.error('[Init] No user data in verify response:', resp.data);
            throw new Error('Invalid verify response - no user data');
          }
          
          console.log('[Init] Setting current user:', payload);
          setCurrentUser(payload);
          localStorage.setItem('userData', JSON.stringify(payload));
        } catch (err) {
          console.error('[Init] Token verification failed:', err);
          // Don't call logout() here as it might cause issues
          localStorage.removeItem('token');
          localStorage.removeItem('userData');
          setCurrentUser(null);
          setToken(null);
          setError('Session expired. Please log in again.');
        }
      } else {
        console.log('[Init] No token found, user not authenticated');
      }
      
      setLoading(false);
      setInitialized(true);
    };
    initializeAuth();
  }, []);

  // Sign up
  const signup = async formData => {
    setLoading(true);
    setError('');
    try {
      console.log('[Signup] Calling clientAuthService.signup with FormData:', formData);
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
      console.log('[Login] Attempting login for:', email);
      const resp = await api.post('/auth/login', { email, password });
      console.log('[Login] Response received:', resp.data);
      
      // Backend returns { message, accessToken, user }
      const token = resp.data.accessToken;
      const user = resp.data.user;
      
      if (!token || !user) {
        console.error('[Login] Invalid response structure:', resp.data);
        throw new Error('Invalid login response from server');
      }
      
      console.log('[Login] Setting token and user data');
      localStorage.setItem('token', token);
      localStorage.setItem('userData', JSON.stringify(user));
      setCurrentUser(user);
      setToken(token);
      
      console.log('[Login] Login successful for user:', user.email, 'role:', user.role);
      return user;
    } catch (err) {
      console.error('[Login] Error:', err);
      const msg = err.response?.data?.message || 'Invalid email or password';
      setError(msg);
      throw new Error(msg);
    } finally {
      setLoading(false);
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
        setToken
      }}
    >
      {!loading && children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;