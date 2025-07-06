import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import useAuth from '../../hooks/client/useAuth';
import '../../components/client/features/auth/Auth.css';

/**
 * Layout component for authentication pages (login, register, forgot password)
 * Redirects to dashboard if user is already authenticated
 */
const AuthLayout = () => {
  const { isAuthenticated, loading } = useAuth();

  // Show loading state
  if (loading) {
    return (
      <div className="auth-loading">
        <div className="spinner-large"></div>
        <p>Loading authentication status...</p>
      </div>
    );
  }

  // Redirect to dashboard if user is already logged in
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="auth-container">
      <Outlet />
    </div>
  );
};

export default AuthLayout;
