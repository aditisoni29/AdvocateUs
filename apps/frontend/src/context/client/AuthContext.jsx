import React, { createContext, useState, useEffect, useContext, useMemo } from 'react';
import axios from 'axios';
import { handleApiError, getUserFriendlyMessage, AppError } from '../../utils/client/errorHandler';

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
  const [error, setError] = useState('');

  // Create and configure Axios instance within the provider
  const api = useMemo(() => {
    const axiosInstance = axios.create({
      baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5001/api',
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json'
      }
    });

    // Request interceptor to add token
    axiosInstance.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('authToken');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(handleApiError(error));
      }
    );

    // Response interceptor to handle 401 errors and trigger logout
    axiosInstance.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          logout(); // Call the logout function
          return Promise.reject(handleApiError(error));
        }

        // Handle network errors or other API errors
        if (!error.response) {
           return Promise.reject(handleApiError({
            ...error,
            response: { status: 0, data: { message: 'Network error. Please check your connection.' } }
          }));
        }

        return Promise.reject(handleApiError(error)); // Propagate other handled errors
      }
    );

    return axiosInstance;
  }, []); // Memoize the api instance so it's only created once

  // Define logout function here so interceptor can access it
  const logout = () => {
    setCurrentUser(null);
    // Optional: Redirect to login page
    // window.location.href = '/login'; // Use React Router navigate if inside a component
  };

  useEffect(() => {
    const initializeAuth = async () => {
      setLoading(true); // Ensure loading is true during initialization
      try {
        const token = localStorage.getItem('authToken');
        const userData = localStorage.getItem('userData');

        if (token && userData) {
          try {
            const response = await api.get('/auth/verify');
            if (response.data.user) {
              setCurrentUser(response.data.user);
              localStorage.setItem('userData', JSON.stringify(response.data.user));
            } else {
              throw new Error('Invalid user data received');
            }
          } catch (error) {
            logout(); // Explicitly call logout on verification failure
            setError(error.message || 'Session expired or invalid. Please log in again.');
          }
        } else {
          setCurrentUser(null); // Ensure currentUser is null if no stored token
        }
      } catch (error) {
        logout(); // Ensure logout is called for any initialization error
        setError(error.message || 'An error occurred during authentication initialization.');
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, [api]); // Add api to dependency array because it's used inside initializeAuth

  const signup = async (formData) => {
    setLoading(true);
    setError('');

    try {
      const response = await api.post('/auth/signup', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const { token, user } = response.data;

      localStorage.setItem('authToken', token);
      localStorage.setItem('userData', JSON.stringify(user));

      setCurrentUser(user);
      return user;
    } catch (err) {
      let errorMessage = 'Signup failed. Please try again.';
      
      if (err.response) {
        switch (err.response.status) {
          case 409:
            errorMessage = 'This email is already registered. Please use a different email or login.';
            break;
          case 400:
            errorMessage = err.response.data.message || 'Invalid registration data.';
            break;
          default:
            errorMessage = err.response.data.message || errorMessage;
        }
      }
      
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    setLoading(true);
    setError('');

    try {
      const response = await api.post('/auth/login', { email, password });
      const { token, user } = response.data;

      localStorage.setItem('authToken', token);
      localStorage.setItem('userData', JSON.stringify(user));

      setCurrentUser(user);
      return user;
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Invalid email or password';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const requestPasswordReset = async email => {
    setLoading(true);
    setError('');

    try {
      await api.post('/auth/forgot-password', { email });
      return true;
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to request password reset';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (token, newPassword) => {
    setLoading(true);
    setError('');

    try {
      await api.post('/auth/reset-password', { token, newPassword });
      return true;
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to reset password';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const value = {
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
  };

  return <AuthContext.Provider value={value}>{!loading && children}</AuthContext.Provider>;
};

export default AuthProvider;
