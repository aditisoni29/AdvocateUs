import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import logo from '../../assets/images/logo.png';
import { useAuth } from '../../context/client/AuthContext';
import './Navbar.css';

const EmployeeNavbar = ({ onSidebarToggle, sidebarOpen }) => {
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const location = useLocation();
  const { currentUser, logout } = useAuth();

  const isActive = (path) => location.pathname === path;

  const isDashboardPage = location.pathname.startsWith('/employee-dashboard');

  const navLinks = [
    { to: '/employee-dashboard', label: 'Dashboard' },
    { to: '/employee/my-firm', label: 'My Firm' },
    { to: '/attorney/clients', label: 'My Clients' },
    { to: '/attorney/cases', label: 'Cases' },
    { to: '/attorney/elibrary', label: 'E-Library' },
    { to: '/attorney/causelist', label: 'Cause List' },
  ];

  const handleLogout = () => {
    logout();
    setUserMenuOpen(false);
  };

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
          <Link
            to="/employee-dashboard"
            className="navbar-logo"
          >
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
                <div
                  className={`navbar-user-avatar employee`}
                  style={{
                    width: '2rem',
                    height: '2rem',
                    borderRadius: '50%',
                    backgroundColor: '#059669',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 600,
                    fontSize: '0.875rem',
                  }}
                >
                  {currentUser?.fullName?.charAt(0) ||
                    currentUser?.firstName?.charAt(0) ||
                    currentUser?.name?.charAt(0) ||
                    'E'}
                </div>
                <span className="navbar-user-name">
                  {currentUser?.name ||
                    currentUser?.fullName ||
                    currentUser?.firstName ||
                    currentUser?.email ||
                    'Employee'}
                </span>
                <svg
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  style={{ width: '1rem', height: '1rem' }}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>

              {userMenuOpen && (
                <div
                  className="navbar-user-dropdown"
                  style={{
                    position: 'absolute',
                    top: '100%',
                    right: 0,
                    marginTop: '0.5rem',
                    backgroundColor: 'white',
                    border: '1px solid #e5e7eb',
                    borderRadius: '0.375rem',
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                    zIndex: 50,
                    minWidth: '12rem',
                  }}
                >
                  <Link
                    to="/attorney/profile"
                    className="navbar-dropdown-item"
                    onClick={() => setUserMenuOpen(false)}
                    style={{
                      display: 'block',
                      padding: '0.5rem 1rem',
                      color: '#374151',
                      textDecoration: 'none',
                      fontSize: '0.875rem',
                    }}
                  >
                    Profile
                  </Link>
                  <Link
                    to="/attorney/settings"
                    className="navbar-dropdown-item"
                    onClick={() => setUserMenuOpen(false)}
                    style={{
                      display: 'block',
                      padding: '0.5rem 1rem',
                      color: '#374151',
                      textDecoration: 'none',
                      fontSize: '0.875rem',
                    }}
                  >
                    Settings
                  </Link>
                  <Link
                    to="/attorney/availability"
                    className="navbar-dropdown-item"
                    onClick={() => setUserMenuOpen(false)}
                    style={{
                      display: 'block',
                      padding: '0.5rem 1rem',
                      color: '#374151',
                      textDecoration: 'none',
                      fontSize: '0.875rem',
                    }}
                  >
                    Availability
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
                      textAlign: 'left',
                    }}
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

export default EmployeeNavbar;
