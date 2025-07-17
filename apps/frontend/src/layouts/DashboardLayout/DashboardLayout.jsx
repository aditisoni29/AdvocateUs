import React, { Suspense, useEffect, useRef, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import LoadingSpinner from '../../components/client/LoadingSpinner';
import ErrorBoundary from '../../components/client/shared/ErrorBoundary/ErrorBoundary';
import AdminNavbar from '../../components/navbars/AdminNavbar';
import AttorneyNavbar from '../../components/navbars/AttorneyNavbar';
import EmployeeNavbar from '../../components/navbars/EmployeeNavbar';
import { useAuth } from '../../context/client/AuthContext';
import './dashboardlayout.css';

const DashboardLayout = ({ children }) => {
  const { currentUser, isAuthenticated, logout, loading } = useAuth();
  const location = useLocation();

  // Always initialize these hooks
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef(null);

  // Close user menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // While auth status loading
  if (loading) {
    return <LoadingSpinner />;
  }

  // Not authenticated
  if (!isAuthenticated || !currentUser) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Role-based only-navbar layouts (no sidebar)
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

  // Debug logging
  console.log('DashboardLayout - Current user role:', currentUser?.role);
  console.log('DashboardLayout - Current user:', currentUser);

  if (currentUser.role === 'admin' || currentUser.role === 'firm') {
    console.log('DashboardLayout - Rendering AdminNavbar');
    return simpleLayout(AdminNavbar);
  }
  if (currentUser.role === 'attorney' || currentUser.role === 'lawyer') {
    console.log('DashboardLayout - Rendering AttorneyNavbar');
    return simpleLayout(AttorneyNavbar);
  }
  if (currentUser.role === 'employee') {
    console.log('DashboardLayout - Rendering EmployeeNavbar');
    return simpleLayout(EmployeeNavbar);
  }

  // Default: client
  // Mock notifications for client
  const notifications = [
    { id: 1, type: 'appointment', message: 'Your appointment is confirmed.', time: '2h ago', read: false },
    { id: 2, type: 'case', message: 'New document uploaded.', time: '1d ago', read: true },
    { id: 3, type: 'payment', message: 'Payment processed.', time: '3d ago', read: true },
  ];

  // Client navigation items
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

  // Hide sidebar on profile routes
  const shouldShowSidebar = !location.pathname.startsWith('/profile');

  return (
    <ErrorBoundary>
      <Suspense fallback={<LoadingSpinner />}>
        <div className="dashboard-layout">
          {/* Client Sidebar */}
          {shouldShowSidebar && (
            <div className={`dashboard-sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
              {/* --- keep your existing sidebar header, nav links and footer JSX here --- */}
            </div>
          )}

          <div className={`dashboard-main ${shouldShowSidebar && sidebarOpen ? '' : 'expanded'}`}>
            <header className="dashboard-header">
              {/* --- keep your existing header left (toggle/title) and right (notifications/user menu) JSX here --- */}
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
      </Suspense>
    </ErrorBoundary>
  );
};

export default DashboardLayout;
