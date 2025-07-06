import React, { useEffect, useState } from 'react';
import { Outlet, useLocation, Link } from 'react-router-dom';
import Navbar from '../../components/client/layout/Navbar/Navbar';
import Footer from '../../components/client/layout/Footer/Footer';
import './mainlayout.css';
import { useTheme } from '../../context/client/ThemeContext';

const MainLayout = ({ children }) => {
  const location = useLocation();
  const { theme } = useTheme();
  const [scrolled, setScrolled] = useState(false);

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

  return (
    <div className={`main-layout ${theme}`}>
      <Navbar scrolled={scrolled} />
      <main className="main-content">
        {children}
      </main>
      {!hideFooter && <Footer />}

     

    </div>
  );
};

export default MainLayout;
