// src/context/AuthContext.js
<<<<<<< HEAD
import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios'; // Axios instance with baseURL and headers
import { useNavigate } from 'react-router-dom';
// import socket from "@/services/api/socket"; // Removed - not used in this context
=======
import React, { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/axios'; // Axios instance with baseURL and headers
// import socket from "@/services/api/socket"; // Removed - not used in this context
import { useNavigate } from 'react-router-dom';
>>>>>>> upstream/main

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

<<<<<<< HEAD
  // Check if user is authenticated (computed property)
=======
>>>>>>> upstream/main
  const isAuthenticated = !!currentUser;

  // Fetch user profile if token exists
  useEffect(() => {
    if (token) {
      api.get('/auth/me')
        .then(res => setCurrentUser(res.data.user))
        .catch(() => {
<<<<<<< HEAD
          // If token is invalid, remove it
=======
>>>>>>> upstream/main
          localStorage.removeItem('token');
          setCurrentUser(null);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [token]);

<<<<<<< HEAD
  // Login function
=======
>>>>>>> upstream/main
  const login = async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.post('/auth/login', { email, password });
      localStorage.setItem('token', res.data.token);
      setCurrentUser(res.data.user);

<<<<<<< HEAD
      // Redirect based on role
=======
>>>>>>> upstream/main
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
<<<<<<< HEAD
      throw new Error(errorMessage); // Re-throw so Login component can handle it
=======
      throw new Error(errorMessage);
>>>>>>> upstream/main
    } finally {
      setLoading(false);
    }
  };

<<<<<<< HEAD
  // Register function
=======
>>>>>>> upstream/main
  const register = async (role, data) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.post(`/auth/register/${role}`, data);
      localStorage.setItem('token', res.data.token);
      setCurrentUser(res.data.user);

<<<<<<< HEAD
      console.log("Token:", res.data.token);
      console.log("User Role:", res.data.user.role);

      // Redirect based on role
=======
>>>>>>> upstream/main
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
<<<<<<< HEAD
      throw new Error(errorMessage); // Re-throw so components can handle it
=======
      throw new Error(errorMessage);
>>>>>>> upstream/main
    } finally {
      setLoading(false);
    }
  };

<<<<<<< HEAD
  // Logout
=======
>>>>>>> upstream/main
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
<<<<<<< HEAD
=======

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
>>>>>>> upstream/main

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
<<<<<<< HEAD
    <AuthContext.Provider value={{ currentUser, token, login, logout, isAuthenticated, loading, error, setError, register, setCurrentUser }}>
=======
    <AuthContext.Provider value={value}>
>>>>>>> upstream/main
      {children}
    </AuthContext.Provider>
  );
};
