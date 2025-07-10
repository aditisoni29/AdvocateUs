import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import logo from '../../assets/images/logo.png';
import { useAuth } from '../../context/client/AuthContext';
import './Navbar.css';

const PublicNavbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const { currentUser } = useAuth();

  const isActive = (path) => location.pathname === path;

  const navLinks = [
    { to: '/home', label: 'Home' },
    { to: '/services', label: 'Services' },
    { to: '/find-lawyers', label: 'Find Lawyers' }, // CORRECTED: Changed from '/lawyers' to '/find-lawyers'
  ];

  // Determine dashboard link based on role
  let dashboardLink = '/home';
  if (currentUser) {
    if (currentUser.role === 'lawyer' || currentUser.role === 'attorney') {
      dashboardLink = '/attorney-dashboard'; // CORRECTED: Changed from '/attorney/dashboard' to '/attorney-dashboard'
    } else if (currentUser.role === 'client') {
      dashboardLink = '/dashboard'; // CORRECTED: Changed from '/client-dashboard' to '/dashboard'
    } else if (currentUser.role === 'admin') {
      dashboardLink = '/admin-dashboard';
    }
  }

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-content">
          {/* Logo */}
          <Link to="/home" className="navbar-logo">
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

          {/* Auth Buttons or User Menu */}
          <div className="navbar-auth">
            {!currentUser ? (
              <>
                <Link to="/login" className="btn btn-primary btn-large">
                  Login
                </Link>
                <Link to="/signup" className="btn btn-primary btn-large">
                  Sign Up
                </Link>
              </>
            ) : (
              <Link to={dashboardLink} className="btn btn-primary btn-large">
                Dashboard
              </Link>
            )}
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
              {!currentUser ? (
                <>
                  <Link
                    to="/login"
                    className="btn btn-primary btn-large"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Login
                  </Link>
                  <Link
                    to="/signup"
                    className="btn btn-primary btn-large"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Sign Up
                  </Link>
                </>
              ) : (
                <Link
                  to={dashboardLink}
                  className="btn btn-primary btn-large"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Dashboard
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default PublicNavbar;
