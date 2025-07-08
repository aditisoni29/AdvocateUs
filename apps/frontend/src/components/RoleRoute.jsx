import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/client/AuthContext';

const RoleRoute = ({ allowedRoles, children }) => {
  const { currentUser } = useAuth();
  if (!currentUser) return <Navigate to="/login" />;
  if (!allowedRoles.includes(currentUser.role)) return <Navigate to="/not-authorized" />;
  return children;
};

export default RoleRoute; 