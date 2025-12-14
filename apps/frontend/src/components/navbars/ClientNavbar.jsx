import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import logo from '../../assets/images/logo.png';
import { useAuth } from '../../context/client/AuthContext';
import './Navbar.css';

const ClientNavbar = ({ onSidebarToggle, sidebarOpen }) => {
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const location = useLocation();
  const { currentUser, logout } = useAuth();

  const isActive = (path) => location.pathname === path;

  const isDashboardPage = location.pathname.startsWith('/dashboard');

  const navLinks = [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/dashboard/cases', label: 'My Cases' },
    { to: '/dashboard/appointments', label: 'Appointments' },
    { to: '/dashboard/messages', label: 'Messages' },
    { to: '/dashboard/documents', label: 'Documents' },
    { to: '/find-lawyers', label: 'Find Lawyers' },
  ];

  const handleLogout = () => {
    logout();
    setUserMenuOpen(false);
  };

  // Ensure navbar is always visible with proper styling
  return (
    <nav className={`navbar ${sidebarOpen && isDashboardPage ? 'sidebar-open' : ''}`}>
      <div className="navbar-container">
        <div className="navbar-content">
          {/* Sidebar Toggle Button - Only show on dashboard pages */}
          {isDashboardPage && (
            <button
              onClick={onSidebarToggle}
              className="navbar-sidebar-toggle"
              aria-label={sidebarOpen ? 'Close sidebar' : 'Open sidebar'}
            >
              <svg
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                style={{ width: '20px', height: '20px' }}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </button>
          )}

          {/* Logo */}
          <Link to="/dashboard" className="navbar-logo">
            <img
              src={logo}
              alt="AdvocateUs Logo"
              className="navbar-logo-img"
            />
            <span className="navbar-logo-text">
              AdvocateUs
            </span>
          </Link>

          {/* Desktop Navigation */}
          <ul className="navbar-links">
            {navLinks.map((link) => (
              <li key={link.to}>
                <Link
                  to={link.to}
                  className={`navbar-link ${isActive(link.to) ? 'active' : ''}`}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          {/* User Menu */}
          <div className="navbar-user">
            <div className="navbar-user-menu" style={{ position: 'relative' }}>
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="navbar-user-button"
              >
                <div className={`navbar-user-avatar client`}>
                  {currentUser?.fullName?.charAt(0) ||
                    currentUser?.firstName?.charAt(0) ||
                    currentUser?.name?.charAt(0) ||
                    'C'}
                </div>
                <span className="navbar-user-name">
                  {currentUser?.name ||
                    currentUser?.fullName ||
                    currentUser?.firstName ||
                    currentUser?.email ||
                    'Client'}
                </span>
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>

              {userMenuOpen && (
                <div className="navbar-user-dropdown">
                  <Link
                    to="/profile"
                    className="navbar-dropdown-item"
                    onClick={() => setUserMenuOpen(false)}
                  >
                    Profile
                  </Link>
                  <Link
                    to="/dashboard/settings"
                    className="navbar-dropdown-item"
                    onClick={() => setUserMenuOpen(false)}
                  >
                    Settings
                  </Link>
                  <Link
                    to="/dashboard/billing"
                    className="navbar-dropdown-item"
                    onClick={() => setUserMenuOpen(false)}
                  >
                    Billing
                  </Link>
                  <Link
                    to="/dashboard/feedback"
                    className="navbar-dropdown-item"
                    onClick={() => setUserMenuOpen(false)}
                  >
                    Feedback
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="navbar-dropdown-item"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default ClientNavbar;
