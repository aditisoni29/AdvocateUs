import React, { Suspense, useEffect, useRef, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import LoadingSpinner from '../../components/client/LoadingSpinner';
import ErrorBoundary from '../../components/client/shared/ErrorBoundary/ErrorBoundary';
import AdminNavbar from '../../components/navbars/AdminNavbar';
import AttorneyNavbar from '../../components/navbars/AttorneyNavbar';
import EmployeeNavbar from '../../components/navbars/EmployeeNavbar';
import ClientNavbar from '../../components/navbars/ClientNavbar';
import { useAuth } from '../../context/client/AuthContext';
import './dashboardlayout.css';

const DashboardLayout = ({ children }) => {
  const { currentUser, isAuthenticated, logout, loading } = useAuth();
  const location = useLocation();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef(null);

  // ✅ Moved here early so it's available where needed
  const shouldShowSidebar = !location.pathname.startsWith('/profile');

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (loading) return <LoadingSpinner />;

  if (!isAuthenticated || !currentUser) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  const simpleLayout = (NavbarComponent) => (
    <>
      <NavbarComponent />
      <main className="dashboard-attorney-content">
        <ErrorBoundary>
          <Suspense fallback={<LoadingSpinner />}>{children}</Suspense>
        </ErrorBoundary>
      </main>
    </>
  );

  // Role-based layout logic
  if (currentUser.role === 'admin' || currentUser.role === 'firm') {
    return simpleLayout(AdminNavbar);
  }

  if (currentUser.role === 'attorney' || currentUser.role === 'lawyer') {
    return simpleLayout(AttorneyNavbar);
  }

  if (currentUser.role === 'employee') {
    return simpleLayout(EmployeeNavbar);
  }

  if (currentUser.role === 'client') {
    return (
      <ErrorBoundary>
        <Suspense fallback={<LoadingSpinner />}>
          <>
            <ClientNavbar />
            <div className="dashboard-layout">
              {shouldShowSidebar && (
                <div className={`dashboard-sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
                  {/* Optional: client sidebar */}
                </div>
              )}
              <div className={`dashboard-main ${shouldShowSidebar && sidebarOpen ? '' : 'expanded'}`}>
                <main className="dashboard-content">
                  <ErrorBoundary>
                    <Suspense fallback={<LoadingSpinner />}>{children}</Suspense>
                  </ErrorBoundary>
                </main>
              </div>
            </div>
          </>
        </Suspense>
      </ErrorBoundary>
    );
  }

  // Fallback: Unknown role
  return (
    <div style={{ padding: '2rem', textAlign: 'center' }}>
      <h2>Unauthorized or unknown user role: {currentUser.role}</h2>
      <button onClick={logout} className="btn btn-danger mt-3">
        Logout
      </button>
    </div>
  );
};

export default DashboardLayout;
