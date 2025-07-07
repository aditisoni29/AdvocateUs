import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FaGavel, FaUserCircle } from 'react-icons/fa';
import { FiSettings, FiLogOut } from 'react-icons/fi';
import AU_Logo from '../../../../assets/client assets/images/AU-Logo.png';
import { useAuth } from '../../../../context/client/AuthContext';
import './navbar.css';

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const location = useLocation();
  const { isAuthenticated, currentUser, logout } = useAuth();

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return (
    <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
      <div className="navbar-brand">
        <Link to="/">
          <img
            src={AU_Logo}
            alt="AdvocateUs Logo"
            style={{
              width: '40px',
              height: '40px',
              marginRight: '0.5rem',
              verticalAlign: 'middle',
            }}
          />
          <h2>AdvocateUs</h2>
        </Link>
      </div>

      <ul className="nav-links">
        <li>
          <Link to="/home" className={location.pathname === '/home' ? 'active' : ''}>
            Home
          </Link>
        </li>
        <li>
          <Link to="/services" className={location.pathname === '/services' ? 'active' : ''}>
            Services
          </Link>
        </li>
        <li>
          <Link
            to="/find-lawyers"
            className={location.pathname === '/find-lawyers' ? 'active' : ''}
          >
            Find Lawyers
          </Link>
        </li>
      </ul>

      <div className="auth-buttons">
        {isAuthenticated ? (
          <>
            <Link to="/dashboard" className="btn btn-primary">
              Dashboard
            </Link>
            <div className="user-menu-container">
              <button className="user-menu-button" onClick={() => setUserMenuOpen(!userMenuOpen)}>
                <FaUserCircle size={22} />
              </button>
               {/* dropdown login profile*/}
              {userMenuOpen && (
                <div className="user-dropdown-menu">
                  <div className="user-info-section">
                    <div className="user-avatar-small">
                      <FaUserCircle size={30} />
                    </div>
                    <div className="user-details">
                      <h4>{currentUser?.name || 'User'}</h4>
                      <p>{currentUser?.email || 'N/A'}</p>
                    </div>
                   {/* dropdown login profile options*/}
                  </div>
                  <Link to="/profile" onClick={() => setUserMenuOpen(false)} className="dropdown-item">
                    <FaUserCircle size={30} />
                    <span>My Profile</span>
                  </Link>
                  <Link to="/dashboard/settings" onClick={() => setUserMenuOpen(false)} className="dropdown-item">
                    <FiSettings size={25} />
                    <span>Account Settings</span>
                  </Link>
                  <button onClick={() => { setUserMenuOpen(false); logout(); }} className="dropdown-item">
                    <FiLogOut size={20} />
                    <span>Logout</span>
                  </button>
                </div> 
              )}
            </div>
          </>
        ) : (
          <>
            <Link to="/login" className="btn btn-primary btn-large">
              Login
            </Link>
            <Link to="/signup" className="btn btn-primary btn-large">
              Sign Up
            </Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
