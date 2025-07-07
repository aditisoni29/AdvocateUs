import React from 'react';
import { useAuth } from '../../context/client/AuthContext';
import PublicNavbar from './PublicNavbar';
import ClientNavbar from './ClientNavbar';
import AttorneyNavbar from './AttorneyNavbar';
import EmployeeNavbar from './EmployeeNavbar';
import AdminNavbar from './AdminNavbar';
import './Navbar.css';

const RoleBasedNavbar = () => {
  const { currentUser } = useAuth();

  // If no user is logged in, show public navbar
  if (!currentUser) {
    return <PublicNavbar />;
  }

  // Return role-specific navbar based on currentUser.role
  switch (currentUser.role) {
    case 'admin':
      return <AdminNavbar />;
    case 'client':
      return <ClientNavbar />;
    case 'attorney':
      return <AttorneyNavbar />;
    case 'employee':
      return <EmployeeNavbar />;
    default:
      return <PublicNavbar />;
  }
};

export default RoleBasedNavbar; 