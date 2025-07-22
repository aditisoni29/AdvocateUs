import React, { Suspense, useEffect, useRef, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import LoadingSpinner from '../../components/client/LoadingSpinner';
import ErrorBoundary from '../../components/client/shared/ErrorBoundary/ErrorBoundary';
import AdminNavbar from '../../components/navbars/AdminNavbar';
import AttorneyNavbar from '../../components/navbars/AttorneyNavbar';
import EmployeeNavbar from '../../components/navbars/EmployeeNavbar';
import ClientNavbar from '../../components/navbars/ClientNavbar'; // ✅ Import ClientNavbar
import { useAuth } from '../../context/client/AuthContext';
import './dashboardlayout.css';

const DashboardLayout = ({ children }) => {
  const { currentUser, isAuthenticated, logout, loading } = useAuth();
  const location = useLocation();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!isAuthenticated || !currentUser) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  const simpleLayout = (NavbarComponent) => (
    <>
      <NavbarComponent />
      <main className="dashboard-attorney-content">
        <ErrorBoundary>
          <Suspense fallback={<LoadingSpinner />}>
            {children}
          </Suspense>
        </ErrorBoundary>
      </main>
    </>
  );

  if (currentUser.role === 'admin' || currentUser.role === 'firm') {
    return simpleLayout(AdminNavbar);
  }
  if (currentUser.role === 'attorney' || currentUser.role === 'lawyer') {
    return simpleLayout(AttorneyNavbar);
  }
  if (currentUser.role === 'employee') {
    return simpleLayout(EmployeeNavbar);
  }

  // ✅ Default layout for client users (with ClientNavbar)
  const notifications = [
    { id: 1, type: 'appointment', message: 'Your appointment is confirmed.', time: '2h ago', read: false },
    { id: 2, type: 'case', message: 'New document uploaded.', time: '1d ago', read: true },
    { id: 3, type: 'payment', message: 'Payment processed.', time: '3d ago', read: true },
  ];

  const navItems = [
    { name: 'Home', path: '/home', icon: 'FiHome' },
    { name: 'Dashboard', path: '/dashboard', icon: 'FiHome' },
    { name: 'My Cases', path: '/dashboard/cases', icon: 'FiFolder' },
    { name: 'Appointments', path: '/dashboard/appointments', icon: 'FiCalendar' },
    { name: 'Calendar', path: '/dashboard/calendar', icon: 'FiCalendar' },
    { name: 'Cause List', path: '/causelist', icon: 'FiFileText' },
    { name: 'Messages', path: '/dashboard/messages', icon: 'FiMessageSquare' },
    { name: 'Payments', path: '/dashboard/payments', icon: 'FiCreditCard' },
    { name: 'Billing & Invoice', path: '/dashboard/billing', icon: 'FiCreditCard' },
  ];

  const toggleSidebar = () => setSidebarOpen(open => !open);
  const handleLogout = () => logout();

  const shouldShowSidebar = !location.pathname.startsWith('/profile');

  return (
    <ErrorBoundary>
      <Suspense fallback={<LoadingSpinner />}>
        <>
          <ClientNavbar /> {/* ✅ Always render navbar on top for client */}
          <div className="dashboard-layout">
            {shouldShowSidebar && (
              <div className={`dashboard-sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
                {/* You can add client-specific sidebar items here if needed */}
              </div>
            )}
            <div className={`dashboard-main ${shouldShowSidebar && sidebarOpen ? '' : 'expanded'}`}>
              <header className="dashboard-header">
                {/* Optional: header content */}
              </header>
              <main className="dashboard-content">
                <ErrorBoundary>
                  <Suspense fallback={<LoadingSpinner />}>
                    {children}
                  </Suspense>
                </ErrorBoundary>
              </main>
            </div>
          </div>
        </>
      </Suspense>
    </ErrorBoundary>
  );
};

export default DashboardLayout;
