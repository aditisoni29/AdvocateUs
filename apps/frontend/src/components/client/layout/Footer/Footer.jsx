import React from 'react';
import { Link } from 'react-router-dom';
import { FaGavel, FaFacebookF, FaTwitter, FaLinkedinIn, FaInstagram } from 'react-icons/fa';
import AU_Logo from '../../../../assets/client assets/images/AU-Logo.png';
import './footer.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-content">
          <div className="footer-brand">
            <Link to="/" className="footer-logo">
              <h3>
                <img
                  src={AU_Logo}
                  style={{
                    width: '32px',
                    height: '32px',
                    marginRight: '0.5rem',
                    verticalAlign: 'middle',
                  }}
                  alt="AdvocateUs Logo"
                />
                AdvocateUs
              </h3>
            </Link>
            <p>
              Your trusted partner for navigating legal challenges with confidence and ease.
            </p>
            <div className="social-icons">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
              >
                <FaFacebookF />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Twitter"
              >
                <FaTwitter />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
              >
                <FaLinkedinIn />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
              >
                <FaInstagram />
              </a>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} AdvocateUs. All rights reserved.</p>
          <div className="footer-legal">
            <Link to="/accessibility">Accessibility</Link>
            <Link to="/sitemap">Sitemap</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
