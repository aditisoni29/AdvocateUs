import React from 'react';
import { useAuth } from '../context/client/AuthContext'; // ✅ correct file

import AdminFooter from './admin/footer';
import EmployeeFooter from './employee/footer';
import AttorneyFooter from './attorney/footer';
import ClientFooter from './client/layout/Footer/Footer';

const RoleBasedFooter = () => {
  const { user } = useAuth() || {};

  if (!user) return <ClientFooter />;

  switch (user.role) {
    case 'admin':
      return <AdminFooter />;
    case 'employee':
      return <EmployeeFooter />;
    case 'attorney':
      return <AttorneyFooter />;
    case 'client':
    default:
      return <ClientFooter />;
  }
};

export default RoleBasedFooter; 