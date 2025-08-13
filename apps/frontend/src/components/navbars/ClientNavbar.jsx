import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FaBell } from 'react-icons/fa';
import logo from '../../assets/images/logo.png';
import { useAuth } from '../../context/client/AuthContext';
import api from '../../services/legal/axios';
import './Navbar.css';

const ClientNavbar = ({ onSidebarToggle, sidebarOpen }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const location = useLocation();
  const { currentUser, logout } = useAuth();

  const isActive = (path) => location.pathname === path;
  const isBillingPage = location.pathname.startsWith('/dashboard/billing');
  const isDashboardPage = location.pathname.startsWith('/dashboard');

  const navLinks = [
    { to: '/home', label: 'Home' },
    { to: '/services', label: 'Services' },
    { to: '/find-lawyers', label: 'Find Lawyers' },
    { to: '/dashboard', label: 'Dashboard' },
    //{ to: '/dashboard/billing', label: 'Invoices' }, // Billing tab stays as one top-level link
  ];

  const billingLinks = [
    { to: '/dashboard/billing', label: 'Overview' },
    { to: '/dashboard/billing/invoices', label: 'Invoices' },
    { to: '/dashboard/billing/payments', label: 'Payments' },
    { to: '/dashboard/billing/history', label: 'History' },
  ];

  const handleLogout = () => {
    logout();
    setUserMenuOpen(false);
  };

  // Fetch notifications
  const fetchNotifications = async () => {
    try {
      const response = await api.get('/notifications');
      setNotifications(response.data || []);
    } catch (err) {
      console.error('Error fetching notifications:', err);
      setNotifications([]);
    }
  };

  // Fetch notifications on component mount
  useEffect(() => {
    if (currentUser) {
      fetchNotifications();
    }
  }, [currentUser]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const markNotificationAsRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications(prev =>
        prev.map(notification =>
          notification._id === id ? { ...notification, read: true } : notification
        )
      );
    } catch (err) {
      console.error('Error marking notification as read:', err);
    }
  };

  // Ensure navbar is always visible with proper styling
  return (
    <nav className="navbar" style={{ 
      display: 'block', 
      visibility: 'visible', 
      opacity: 1,
      position: 'sticky',
      top: 0,
      zIndex: 9999,
      background: 'white',
      borderBottom: '1px solid #e5e7eb',
      boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
      width: '100%',
      minHeight: '64px'
    }}>
      <div className="navbar-container" style={{ 
        maxWidth: '1280px',
        margin: '0 auto',
        padding: '0 1.5rem',
        position: 'relative'
      }}>
        <div className="navbar-content" style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '0.75rem 0',
          minHeight: '64px',
          gap: '2.5rem',
          paddingLeft: '3rem'
        }}>
          {/* Sidebar Toggle Button - Only show on dashboard pages */}
          {isDashboardPage && (
            <button
              onClick={onSidebarToggle}
              className="navbar-sidebar-toggle"
              aria-label={sidebarOpen ? 'Close sidebar' : 'Open sidebar'}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: '#ffffff',
                border: '1px solid #e5e7eb',
                color: '#6b7280',
                cursor: 'pointer',
                padding: '0.5rem',
                borderRadius: '8px',
                marginRight: '1rem',
                minWidth: '40px',
                minHeight: '40px',
                position: 'absolute',
                left: 0,
                zIndex: 10
              }}
            >
              <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" style={{ width: '20px', height: '20px' }}>
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          )}

          {/* Logo */}
          <Link to="/home" className="navbar-logo" style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            textDecoration: 'none',
            color: 'inherit',
            marginRight: '2.5rem',
            marginLeft: 0
          }}>
            <img src={logo} alt="AdvocateUs Logo" style={{ height: '2rem', width: 'auto' }} />
            <span className="navbar-logo-text" style={{
              fontSize: '1.25rem',
              fontWeight: 700,
              color: '#1f2937',
              fontFamily: 'Cormorant Garamond, serif'
            }}>AdvocateUs</span>
          </Link>

          {/* Desktop Navigation */}
          <ul className="navbar-links" style={{
            display: 'flex',
            alignItems: 'center',
            gap: '2rem',
            listStyle: 'none',
            margin: 0,
            padding: 0
          }}>
            {navLinks.map((link) => (
              <li key={link.to}>
                <Link
                  to={link.to}
                  className={`navbar-link ${isActive(link.to) ? 'active' : ''}`}
                  style={{
                    color: isActive(link.to) ? '#2563eb' : '#374151',
                    textDecoration: 'none',
                    fontWeight: isActive(link.to) ? 600 : 500,
                    fontSize: '0.875rem',
                    padding: '0.5rem 0'
                  }}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          {/* User Menu */}
          <div className="navbar-user" style={{
            display: 'flex',
            alignItems: 'center',
            gap: '1rem'
          }}>
            {/* Notification Icon - Moved here */}
            <div className="navbar-notification" style={{ position: 'relative' }}>
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="navbar-notification-btn"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '0.5rem',
                  borderRadius: '0.375rem',
                  color: '#6b7280',
                  transition: 'color 0.2s ease',
                  position: 'relative'
                }}
              >
                <FaBell style={{ width: '1.25rem', height: '1.25rem' }} />
                {unreadCount > 0 && (
                  <span style={{
                    position: 'absolute',
                    top: '0.25rem',
                    right: '0.25rem',
                    backgroundColor: '#ef4444',
                    color: 'white',
                    borderRadius: '50%',
                    width: '1rem',
                    height: '1rem',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    minWidth: '1rem'
                  }}>
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div style={{
                  position: 'absolute',
                  top: '100%',
                  right: 0,
                  marginTop: '0.5rem',
                  backgroundColor: 'white',
                  border: '1px solid #e5e7eb',
                  borderRadius: '0.375rem',
                  boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                  zIndex: 50,
                  minWidth: '20rem',
                  maxHeight: '24rem',
                  overflow: 'hidden'
                }}>
                  <div style={{
                    padding: '1rem',
                    borderBottom: '1px solid #e5e7eb',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: 600 }}>Notifications</h4>
                    <Link 
                      to="/notifications" 
                      onClick={() => setShowNotifications(false)}
                      style={{ 
                        color: '#2563eb', 
                        textDecoration: 'none', 
                        fontSize: '0.875rem' 
                      }}
                    >
                      View All
                    </Link>
                  </div>
                  <div style={{ maxHeight: '16rem', overflowY: 'auto' }}>
                    {notifications.length > 0 ? (
                      notifications.slice(0, 5).map(notification => (
                        <div
                          key={notification._id}
                          onClick={() => markNotificationAsRead(notification._id)}
                          style={{
                            padding: '0.75rem 1rem',
                            borderBottom: '1px solid #f3f4f6',
                            cursor: 'pointer',
                            backgroundColor: !notification.read ? '#f0f9ff' : 'white',
                            transition: 'background-color 0.2s ease'
                          }}
                        >
                          <h5 style={{ 
                            margin: '0 0 0.25rem 0', 
                            fontSize: '0.875rem', 
                            fontWeight: 600,
                            color: '#1f2937'
                          }}>
                            {notification.title}
                          </h5>
                          <p style={{ 
                            margin: '0 0 0.25rem 0', 
                            fontSize: '0.75rem', 
                            color: '#6b7280',
                            lineHeight: '1.4'
                          }}>
                            {notification.message}
                          </p>
                          <span style={{ 
                            fontSize: '0.625rem', 
                            color: '#9ca3af' 
                          }}>
                            {new Date(notification.createdAt).toLocaleString()}
                          </span>
                        </div>
                      ))
                    ) : (
                      <div style={{ 
                        padding: '2rem 1rem', 
                        textAlign: 'center', 
                        color: '#6b7280',
                        fontSize: '0.875rem'
                      }}>
                        No notifications
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="navbar-user-menu" style={{ position: 'relative' }}>
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="navbar-user-button"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '0.5rem',
                  borderRadius: '0.375rem',
                  transition: 'background-color 0.2s ease'
                }}
              >
                <div className={`navbar-user-avatar client`} style={{
                  width: '2rem',
                  height: '2rem',
                  borderRadius: '50%',
                  backgroundColor: '#059669',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 600,
                  fontSize: '0.875rem'
                }}>
                  {currentUser?.fullName?.charAt(0) || currentUser?.firstName?.charAt(0) || currentUser?.name?.charAt(0) || 'C'}
                </div>
                <span className="navbar-user-name" style={{
                  color: '#374151',
                  fontWeight: 500,
                  fontSize: '0.875rem'
                }}>
                  {(currentUser?.name || currentUser?.fullName || currentUser?.firstName || currentUser?.email || 'Client')}
                </span>
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ width: '1rem', height: '1rem' }}>
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {userMenuOpen && (
                <div className="navbar-user-dropdown" style={{
                  position: 'absolute',
                  top: '100%',
                  right: 0,
                  marginTop: '0.5rem',
                  backgroundColor: 'white',
                  border: '1px solid #e5e7eb',
                  borderRadius: '0.375rem',
                  boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                  zIndex: 50,
                  minWidth: '12rem'
                }}>
                  <Link
                    to="/profile"
                    className="navbar-dropdown-item"
                    onClick={() => setUserMenuOpen(false)}
                    style={{
                      display: 'block',
                      padding: '0.5rem 1rem',
                      color: '#374151',
                      textDecoration: 'none',
                      fontSize: '0.875rem'
                    }}
                  >
                    Profile
                  </Link>
                  <Link
                    to="/settings"
                    className="navbar-dropdown-item"
                    onClick={() => setUserMenuOpen(false)}
                    style={{
                      display: 'block',
                      padding: '0.5rem 1rem',
                      color: '#374151',
                      textDecoration: 'none',
                      fontSize: '0.875rem'
                    }}
                  >
                    Settings
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="navbar-dropdown-item"
                    style={{
                      display: 'block',
                      width: '100%',
                      padding: '0.5rem 1rem',
                      color: '#374151',
                      textDecoration: 'none',
                      fontSize: '0.875rem',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      textAlign: 'left'
                    }}
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="navbar-mobile-button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle navigation menu"
            style={{
              display: 'none',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: '0.5rem'
            }}
          >
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" style={{ width: '1.5rem', height: '1.5rem' }}>
              {mobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="navbar-mobile-menu" style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            backgroundColor: 'white',
            borderTop: '1px solid #e5e7eb',
            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
            zIndex: 50
          }}>
            <ul className="navbar-mobile-links" style={{
              listStyle: 'none',
              margin: 0,
              padding: '1rem'
            }}>
              {navLinks.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className={`navbar-mobile-link ${isActive(link.to) ? 'active' : ''}`}
                    onClick={() => setMobileMenuOpen(false)}
                    style={{
                      display: 'block',
                      padding: '0.5rem 0',
                      color: isActive(link.to) ? '#2563eb' : '#374151',
                      textDecoration: 'none',
                      fontWeight: isActive(link.to) ? 600 : 500,
                      fontSize: '1rem'
                    }}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="navbar-mobile-auth" style={{
              borderTop: '1px solid #e5e7eb',
              padding: '1rem'
            }}>
              <Link
                to="/profile"
                className="navbar-mobile-auth-link"
                onClick={() => setMobileMenuOpen(false)}
                style={{
                  display: 'block',
                  padding: '0.5rem 0',
                  color: '#374151',
                  textDecoration: 'none',
                  fontWeight: 500,
                  fontSize: '1rem'
                }}
              >
                Profile
              </Link>
              <Link
                to="/settings"
                className="navbar-mobile-auth-link"
                onClick={() => setMobileMenuOpen(false)}
                style={{
                  display: 'block',
                  padding: '0.5rem 0',
                  color: '#374151',
                  textDecoration: 'none',
                  fontWeight: 500,
                  fontSize: '1rem'
                }}
              >
                Settings
              </Link>
              <button
                onClick={handleLogout}
                className="navbar-mobile-auth-link"
                style={{
                  display: 'block',
                  width: '100%',
                  padding: '0.5rem 0',
                  color: '#374151',
                  textDecoration: 'none',
                  fontWeight: 500,
                  fontSize: '1rem',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  textAlign: 'left'
                }}
              >
                Logout
              </button>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default ClientNavbar;
