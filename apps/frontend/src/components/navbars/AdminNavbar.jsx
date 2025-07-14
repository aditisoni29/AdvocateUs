import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import logo from '../../assets/images/logo.png';
import { useAuth } from '../../context/client/AuthContext';
import './Navbar.css';

const AdminNavbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const location = useLocation();
  const { currentUser, logout } = useAuth();

  const isActive = (path) => location.pathname === path;

  const navLinks = [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/manage-users', label: 'Manage Users' },
    { to: '/invite-employee', label: 'Invite Employee' },
    { to: '/elibrary', label: 'E-Library' },
    { to: '/reports', label: 'Reports' },
    { to: '/LMD', label: 'Lawyer Management Dashboard' }
  ];

  const handleLogout = () => {
    logout();
    setUserMenuOpen(false);
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-content">
          {/* Logo */}
          <Link to="/dashboard" className="navbar-logo">
            <img src={logo} alt="AdvocateUs Logo" />
            <span className="navbar-logo-text">AdvocateUs</span>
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
            <div className="navbar-user-menu">
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="navbar-user-button"
              >
                <div className={`navbar-user-avatar admin`}>
                  {currentUser?.fullName?.charAt(0) || 'A'}
                </div>
                <span className="navbar-user-name">{currentUser?.fullName || 'Admin'}</span>
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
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
                    to="/settings"
                    className="navbar-dropdown-item"
                    onClick={() => setUserMenuOpen(false)}
                  >
                    Settings
                  </Link>
                  <Link
                    to="/firm-settings"
                    className="navbar-dropdown-item"
                    onClick={() => setUserMenuOpen(false)}
                  >
                    Firm Settings
                  </Link>
                  <Link
                    to="/billing"
                    className="navbar-dropdown-item"
                    onClick={() => setUserMenuOpen(false)}
                  >
                    Billing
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

          {/* Mobile Menu Button */}
          <button
            className="navbar-mobile-button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle navigation menu"
          >
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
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
          <div className="navbar-mobile-menu">
            <ul className="navbar-mobile-links">
              {navLinks.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className={`navbar-mobile-link ${isActive(link.to) ? 'active' : ''}`}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="navbar-mobile-auth">
              <Link
                to="/profile"
                className="navbar-mobile-auth-link"
                onClick={() => setMobileMenuOpen(false)}
              >
                Profile
              </Link>
              <Link
                to="/settings"
                className="navbar-mobile-auth-link"
                onClick={() => setMobileMenuOpen(false)}
              >
                Settings
              </Link>
              <Link
                to="/firm-settings"
                className="navbar-mobile-auth-link"
                onClick={() => setMobileMenuOpen(false)}
              >
                Firm Settings
              </Link>
              <Link
                to="/billing"
                className="navbar-mobile-auth-link"
                onClick={() => setMobileMenuOpen(false)}
              >
                Billing
              </Link>
              <button
                onClick={handleLogout}
                className="navbar-mobile-auth-link"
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

export default AdminNavbar; 