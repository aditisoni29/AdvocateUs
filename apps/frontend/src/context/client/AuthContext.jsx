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
      console.log('=== AUTH INITIALIZATION ===');
      setLoading(true);
      const token = localStorage.getItem('token');
      console.log('Token from localStorage:', token ? 'exists' : 'missing');
      setToken(token);
      
      if (token) {
        try {
          console.log('Making /auth/verify API call...');
          const resp = await api.get('/auth/verify');
          console.log('Verify response:', resp.data);
          // resp.data may contain { user } or nested data
          const payload = resp.data.user || resp.data.data?.user || resp.data.data;
          console.log('Extracted payload:', payload);
          if (!payload) {
            throw new Error('Invalid verify response');
          }
                 console.log('Setting currentUser:', payload);
       setCurrentUser(payload);
       localStorage.setItem('userData', JSON.stringify(payload));
       console.log('✅ User data saved to localStorage');
     } catch (err) {
       console.error('Auth verification failed:', err);
       logout();
       setError('Session expired. Please log in again.');
     }
   } else {
     console.log('No token found, setting currentUser to null');
     setCurrentUser(null);
   }
   
   try {
     console.log('Setting loading to false...');
     setLoading(false);
     console.log('Setting initialized to true...');
     setInitialized(true);
     console.log('=== AUTH INITIALIZATION COMPLETE ===');
   } catch (error) {
     console.error('Error in final auth setup:', error);
   }
    };
    initializeAuth();
  }, []);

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
    console.log('=== REFRESH AUTH CALLED ===');
    const token = localStorage.getItem('token');
    console.log('Token for refresh:', token ? 'exists' : 'missing');
    setToken(token);
    if (token) {
      try {
        console.log('Making refresh /auth/verify API call...');
        const resp = await api.get('/auth/verify');
        console.log('Refresh verify response:', resp.data);
        const payload = resp.data.user || resp.data.data?.user || resp.data.data;
        console.log('Refresh extracted payload:', payload);
        if (!payload) throw new Error('Invalid verify response');
        console.log('Setting currentUser in refresh:', payload);
        setCurrentUser(payload);
        localStorage.setItem('userData', JSON.stringify(payload));
      } catch (err) {
        console.error('Refresh auth verification failed:', err);
        logout();
        setError('Session expired. Please log in again.');
      }
    } else {
      console.log('No token for refresh, setting currentUser to null');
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