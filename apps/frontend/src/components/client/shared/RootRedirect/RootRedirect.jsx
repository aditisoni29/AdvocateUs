import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../../../context/client/AuthContext';
import LoadingSpinner from '../../LoadingSpinner';

const RootRedirect = () => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner />;
  }

  // If user is authenticated, redirect to dashboard
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  // If user is not authenticated, redirect to home
  return <Navigate to="/home" replace />;
};

export default RootRedirect; 