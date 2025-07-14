import React, { useEffect, useState } from 'react';
import { Outlet, useLocation, Link } from 'react-router-dom';
import RoleBasedFooter from '../../components/RoleBasedFooter';
import './mainlayout.css';
import { useTheme } from '../../context/client/ThemeContext';
import PublicNavbar from '../../components/navbars/PublicNavbar';
import AdminNavbar from '../../components/navbars/AdminNavbar';
import AttorneyNavbar from '../../components/navbars/AttorneyNavbar';
import ClientNavbar from '../../components/navbars/ClientNavbar';
import EmployeeNavbar from '../../components/navbars/EmployeeNavbar';
import { useAuth } from '../../hooks/client/useAuth';

const MainLayout = ({ children }) => {
  const location = useLocation();
  const { theme } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const { isAuthenticated, currentUser } = useAuth();

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  useEffect(() => {
    const handleScroll = () => {
      const isScrolled = window.scrollY > 50;
      if (isScrolled !== scrolled) {
        setScrolled(isScrolled);
      }
    };

    window.addEventListener('scroll', handleScroll);

    // Cleanup
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [scrolled]);

  // Check if we're on a page that shouldn't have the footer
  const noFooterPages = ['/chat', '/video-call', '/payment'];
  const hideFooter = noFooterPages.some(path => location.pathname.includes(path));

  // Determine which navbar to show
  let NavbarComponent = PublicNavbar;
  if (isAuthenticated && currentUser) {
    switch (currentUser.role) {
      case 'admin':
        NavbarComponent = AdminNavbar;
        break;
      case 'lawyer':
      case 'attorney':
        NavbarComponent = AttorneyNavbar;
        break;
      case 'client':
        NavbarComponent = ClientNavbar;
        break;
      case 'employee':
        NavbarComponent = EmployeeNavbar;
        break;
      default:
        NavbarComponent = PublicNavbar;
    }
  }

  return (
    <div className={`main-layout ${theme}`}>
      <NavbarComponent />
      <main className="main-content">
        {children}
      </main>
      {!hideFooter && <RoleBasedFooter />}

     

    </div>
  );
};

export default MainLayout;
