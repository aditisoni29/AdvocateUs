import React, { Suspense, useEffect, useRef, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import LoadingSpinner from '../../components/client/LoadingSpinner';
import ErrorBoundary from '../../components/client/shared/ErrorBoundary/ErrorBoundary';
import AdminNavbar from '../../components/navbars/AdminNavbar';
import AttorneyNavbar from '../../components/navbars/AttorneyNavbar';
import EmployeeNavbar from '../../components/navbars/EmployeeNavbar';
import ClientNavbar from '../../components/navbars/ClientNavbar';
import FirmNavbar from '../../components/navbars/AdminNavbar'; // ✅ Add this line
import AttorneySidebar from '../../components/attorney/AttorneySidebar';
import { useAuth } from '../../context/client/AuthContext';
import './dashboardlayout.css';

const DashboardLayout = ({ children }) => {
  const { currentUser, isAuthenticated, logout, loading } = useAuth();
  const location = useLocation();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [attorneySidebarOpen, setAttorneySidebarOpen] = useState(true);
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

  // ✅ Handle each role with proper navbar and layout
  if (currentUser.role === 'admin') {
    return simpleLayout(AdminNavbar);
  }

  if (currentUser.role === 'firm') {
    return simpleLayout(FirmNavbar); // ✅ Use separate navbar/layout for firm
  }

  if (currentUser.role === 'attorney' || currentUser.role === 'lawyer') {
    return (
      <>
        <AttorneyNavbar
          onSidebarToggle={() => setAttorneySidebarOpen(!attorneySidebarOpen)}
          sidebarOpen={attorneySidebarOpen}
        />
        <div className="dashboard-layout attorney-layout">
          <AttorneySidebar
            isOpen={attorneySidebarOpen}
            onToggle={() => setAttorneySidebarOpen(!attorneySidebarOpen)}
          />
          <div className={`dashboard-main ${attorneySidebarOpen ? 'with-sidebar' : 'without-sidebar'}`}>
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
    );
  }
  
  if (currentUser.role === 'employee') {
    return simpleLayout(EmployeeNavbar);
  }

  // ✅ Default layout for client
  const toggleSidebar = () => setSidebarOpen(open => !open);
  const shouldShowSidebar = !location.pathname.startsWith('/profile');

  return (
    <ErrorBoundary>
      <Suspense fallback={<LoadingSpinner />}>
        <>
          <ClientNavbar />
          <div className="dashboard-layout">
            {shouldShowSidebar && (
              <div className={`dashboard-sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
                {/* Add client sidebar items if needed */}
              </div>
            )}
            <div className={`dashboard-main ${shouldShowSidebar && sidebarOpen ? '' : 'expanded'}`}>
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
