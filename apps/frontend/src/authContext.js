// src/authContext.js
import React, { createContext, useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import authService from './services/authService';

export const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const token = localStorage.getItem('token');
  const navigate = useNavigate();

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        setLoading(true);

        if (authService.isAuthenticated()) {
          try {
            const user = await authService.getUser();
            setCurrentUser(user);
            authService.storeUser(user);

            // 🔐 Auto-redirect if not verified
            if (!user.isVerified) {
              navigate('/signup/client/verification');
            }

          } catch (profileError) {
            console.error('Failed to get user profile:', profileError);
            const storedUser = authService.getStoredUser();
            if (storedUser) {
              setCurrentUser(storedUser);
            } else {
              authService.clearAuth();
            }
          }
        } else {
          const storedUser = authService.getStoredUser();
          if (storedUser) {
            setCurrentUser(storedUser);
          }
        }
      } catch (err) {
        console.error('Auth init error:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, [navigate]);

  const register = async (userData) => {
    try {
      setError(null);
      const response = await authService.register(userData);
      const user = response.user;

      setCurrentUser(user);
      authService.storeUser(user);

      // ✅ REDIRECT AFTER REGISTER
      if (!user.isVerified) {
        navigate('/signup/client/verification');
      } else {
        navigate('/client/dashboard'); // Optional fallback
      }

      return user;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const login = async (email, password) => {
    try {
      setError(null);
      const response = await authService.login(email, password);
      const user = response.user;
      setCurrentUser(user);
      authService.storeUser(user);
      return user;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const logout = async () => {
    authService.clearAuth();
    setCurrentUser(null);
    setError(null);
    authService.logout().catch(err => {
      console.error('Logout error:', err);
    });
    window.location.replace('/login');
  };

  const updateUser = (userData) => {
    const updatedUser = { ...currentUser, ...userData };
    setCurrentUser(updatedUser);
    authService.storeUser(updatedUser);
  };

  const refreshProfile = async () => {
    try {
      if (authService.isAuthenticated()) {
        const response = await authService.getProfile();
        setCurrentUser(response.user);
        authService.storeUser(response.user);
        return response.user;
      }
    } catch (err) {
      console.error('Profile refresh error:', err);
      throw err;
    }
  };

  const isAuthenticated = () => {
    return authService.isAuthenticated() && !!currentUser;
  };

  const hasRole = (role) => {
    return currentUser && currentUser.role === role;
  };

  const hasUserType = (userType) => {
    return currentUser && currentUser.userType === userType;
  };

  const value = {
    currentUser,
    loading,
    error,
    register,
    login,
    logout,
    updateUser,
    refreshProfile,
    isAuthenticated,
    hasRole,
    hasUserType,
    token
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
t