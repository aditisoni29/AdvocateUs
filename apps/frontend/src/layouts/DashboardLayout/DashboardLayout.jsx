import React, { useState, Suspense, useEffect, useRef } from 'react';
import { Link, useLocation, Navigate } from 'react-router-dom';
import { useAuth } from '../../context/client/AuthContext';
import LoadingSpinner from '../../components/client/LoadingSpinner';
import ErrorBoundary from '../../components/client/shared/ErrorBoundary/ErrorBoundary';
import './dashboardlayout.css';
import {
  FiHome,
  FiCalendar,
  FiUser,
  FiFolder,
  FiSearch,
  FiMessageSquare,
  FiLogOut,
  FiBell,
  FiMenu,
  FiX,
  FiSettings,
  FiHelpCircle,
  FiFileText,
  FiCreditCard,
} from 'react-icons/fi';
import AU_Logo from '../../assets/client assets/images/AU-Logo.png';

const DashboardLayout = ({ children }) => {
  const { currentUser, isAuthenticated, logout, loading } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const location = useLocation();

  const userMenuRef = useRef(null);

  // Close menus when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setUserMenuOpen(false);
      }
      // Add similar logic for notifications menu if needed
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [userMenuRef]);

  // Fallback avatar URL
  const defaultAvatar = '/default-avatar.png'; // Place a default avatar image in your public folder

  if (loading) {
    return <LoadingSpinner />;
  }

  // If not authenticated or user is missing, redirect to login
  if (!isAuthenticated || !currentUser) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Mock notifications data
  const notifications = [
    {
      id: 1,
      type: 'appointment',
      message: 'Your appointment with Adv. Sarah Johnson is confirmed for tomorrow at 10:00 AM',
      time: '2 hours ago',
      read: false,
    },
    {
      id: 2,
      type: 'case',
      message: 'New document uploaded for case #LC-2023-789',
      time: '1 day ago',
      read: true,
    },
    {
      id: 3,
      type: 'payment',
      message: 'Payment of $450 for consultation has been processed',
      time: '3 days ago',
      read: true,
    },
  ];

  // Navigation items
  const navItems = [
    { name: 'Home', path: '/home', icon: <FiHome size={20} /> },
    { name: 'Dashboard', path: '/dashboard', icon: <FiHome size={20} /> },
    { name: 'My Cases', path: '/dashboard/cases', icon: <FiFolder size={20} /> },
    { name: 'Appointments', path: '/dashboard/appointments', icon: <FiCalendar size={20} /> },
    { name: 'Calendar', path: '/dashboard/calendar', icon: <FiCalendar size={20} /> },
    { name: 'Cause List', path: '/causelist', icon: <FiFileText size={20} /> },
    { name: 'Messages', path: '/dashboard/messages', icon: <FiMessageSquare size={20} /> },
    { name: 'Payments', path: '/dashboard/payments', icon: <FiCreditCard size={20} /> },
    { name: 'Billing & Invoice', path: '/dashboard/billing', icon: <FiCreditCard size={20} /> },
  ];

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const handleLogout = () => {
    logout();
  };

  const shouldShowSidebar = !location.pathname.startsWith('/profile');

  return (
    <ErrorBoundary>
      <Suspense fallback={<LoadingSpinner />}>
        <div className="dashboard-layout">
          {/* Sidebar */}
          {shouldShowSidebar && (
            <div className={`dashboard-sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
              <div className="sidebar-header">
                <Link to="/" className="sidebar-logo">
                  <img
                    src={AU_Logo}
                    alt="AdvocateUs Logo"
                    style={{
                      width: '36px',
                      height: '36px',
                      marginRight: '0.7rem',
                      verticalAlign: 'middle',
                    }}
                  />
                  <h2>AdvocateUs</h2>
                </Link>
                <button className="sidebar-toggle" onClick={toggleSidebar}>
                  {sidebarOpen ? <FiX size={24} /> : <FiMenu size={24} />}
                </button>
              </div>

              <div className="sidebar-content">
                <nav className="sidebar-nav">
                  <ul>
                    {navItems.map(item => (
                      <li key={item.path}>
                        <Link to={item.path} className={location.pathname === item.path ? 'active' : ''}>
                          <span className="nav-icon">{item.icon}</span>
                          <span className="nav-text">{item.name}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>

                <div className="sidebar-footer">
                  <Link to="/contact" className="sidebar-help">
                    <FiHelpCircle size={20} />
                    <span>Help & Support</span>
                  </Link>
                  <button className="sidebar-logout" onClick={handleLogout}>
                    <FiLogOut size={20} />
                    <span>Logout</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Main Content */}
          <div className={`dashboard-main ${shouldShowSidebar && sidebarOpen ? '' : 'expanded'}`}>
            {/* Top Navigation */}
            <header className="dashboard-header">
              <div className="header-left">
                {location.pathname !== '/profile' && (
                  <button className="mobile-sidebar-toggle" onClick={toggleSidebar}>
                    <FiMenu size={24} />
                  </button>
                )}
                <div className="page-title-group">
                  {location.pathname === '/profile' ? (
                    <Link to="/home" style={{ display: 'flex', alignItems: 'center', textDecoration: 'none', color: 'inherit' }}>
                      <FiHome size={24} className="page-title-icon" />
                      <h2 className="page-title">Home</h2>
                    </Link>
                  ) : (
                    <h2 className="page-title">
                      {navItems.find(item => item.path === location.pathname)?.name || 'Dashboard'}
                    </h2>
                  )}
                </div>
              </div>

              <div className="header-right">
                {/* Notifications dropdown */}
                <div className="notifications-dropdown">
                  <button
                    className="notifications-button"
                    onClick={() => {
                      setNotificationsOpen(!notificationsOpen);
                      setUserMenuOpen(false);
                    }}
                    style={{ position: 'relative' }}
                  >
                    <FiBell size={22} />
                    {notifications.some(n => !n.read) && (
                      <span
                        style={{
                          position: 'absolute',
                          top: '-4px',
                          right: '-4px',
                          background: '#E53E3E',
                          color: '#fff',
                          borderRadius: '50%',
                          minWidth: '18px',
                          height: '18px',
                          fontSize: '0.8rem',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          border: '2px solid #fff',
                          fontWeight: 700,
                          zIndex: 2,
                          boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
                        }}
                      >
                        {notifications.filter(n => !n.read).length}
                      </span>
                    )}
                  </button>

                  {notificationsOpen && (
                    <div className="notifications-menu">
                      <div className="notifications-header">
                        <h3>Notifications</h3>
                        <button className="mark-all-read">Mark all as read</button>
                      </div>

                      <div className="notifications-list">
                        {notifications.length > 0 ? (
                          notifications.map(notification => (
                            <div
                              key={notification.id}
                              className={`notification-item ${notification.read ? 'read' : 'unread'}`}
                            >
                              <div className="notification-content">
                                <p>{notification.message}</p>
                                <span className="notification-time">{notification.time}</span>
                              </div>
                            </div>
                          ))
                        ) : (
                          <div className="empty-notifications">
                            <p>No notifications</p>
                          </div>
                        )}
                      </div>

                      <div className="notifications-footer">
                        <Link to="/notifications">View all notifications</Link>
                      </div>
                    </div>
                  )}
                </div>

                {/* User menu dropdown */}
                <div className="user-dropdown" ref={userMenuRef}>
                  <button
                    className="user-dropdown-button"
                    onClick={() => {
                      setUserMenuOpen(!userMenuOpen);
                      setNotificationsOpen(false);
                    }}
                  >
                    <div className="user-avatar">
                      {currentUser.avatar ? (
                        <img src={currentUser.avatar} alt={currentUser.name} />
                      ) : (
                        <img src={defaultAvatar} alt={currentUser.name} />
                      )}
                    </div>
                    <div className="user-info">
                      <span className="user-name">{currentUser.name}</span>
                    </div>
                  </button>

                  {userMenuOpen && (
                    <div className="user-menu">
                      <div className="user-menu-header">
                        <div className="user-menu-avatar">
                          {currentUser.avatar ? (
                            <img src={currentUser.avatar} alt={currentUser.name} />
                          ) : (
                            <img src={defaultAvatar} alt={currentUser.name} />
                          )}
                        </div>
                        <div>
                          <h4>{currentUser.name}</h4>
                          <p>{currentUser.email}</p>
                        </div>
                      </div>

                      <div className="user-menu-body">
                        <Link to="/profile">
                          <FiUser size={18} />
                          <span>My Profile</span>
                        </Link>
                        <Link to="/dashboard/settings">
                          <FiSettings size={18} />
                          <span>Account Settings</span>
                        </Link>
                      </div>

                      <div className="user-menu-footer">
                        <button onClick={handleLogout}>
                          <FiLogOut size={18} />
                          <span>Logout</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </header>

            {/* Main Content Area */}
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
