// src/pages/LoginPage.jsx
import { GoogleLogin } from '@react-oauth/google';
import { motion } from 'framer-motion';
import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import PublicNavbar from '../components/navbars/PublicNavbar';
import api from '../config/api';
import { useAuth } from '../context/client/AuthContext';
import '../styles/pages/SignupGlobal.css';
import { LOGIN_VALIDATION_RULES, validateForm } from '../utils/validation';
import FacebookLogin from '../components/auth/FacebookLogin';

const LoginPage = () => {
  const { login, setUserData, isAuthenticated, currentUser, facebookLogin } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false
  });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isFacebookLoading, setIsFacebookLoading] = useState(false);

  // Redirect away if already logged in
  if (isAuthenticated && currentUser) {
    const roleToDashboardPath = {
      client: '/dashboard',
      lawyer: '/attorney-dashboard',
      firm: '/admin-dashboard',
      admin: '/admin-dashboard',
      employee: '/employee-dashboard',
    };
    const dashboardPath = roleToDashboardPath[currentUser.role] || '/dashboard';
    return <Navigate to={dashboardPath} replace />;
  }

  const handleInputChange = e => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleBlur = e => {
    const { name } = e.target;
    const fieldErrors = validateForm(
      { [name]: formData[name] },
      { [name]: LOGIN_VALIDATION_RULES[name] }
    );
    if (fieldErrors[name]) {
      setErrors(prev => ({ ...prev, [name]: fieldErrors[name] }));
    } else {
      setErrors(prev => { const copy = { ...prev }; delete copy[name]; return copy; });
    }
  };

  const handleSubmit = async e => {
    e?.preventDefault();
    setIsSubmitting(true);

    const validationErrors = validateForm(formData, LOGIN_VALIDATION_RULES);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setIsSubmitting(false);
      return;
    }
    setErrors({});

    try {
      const user = await login(formData.email, formData.password);

      console.log('🔍 Login successful, user data:', user);
      console.log('🔍 User role:', user.role);

      // Role-based redirect
      const roleToDashboardPath = {
        client: '/dashboard',
        lawyer: '/attorney-dashboard',
        firm: '/admin-dashboard',
        admin: '/admin-dashboard',
        employee: '/employee-dashboard',
      };
      const dashboardPath = roleToDashboardPath[user.role] || '/home';
      console.log('🔍 Redirecting to:', dashboardPath);
      navigate(dashboardPath);
    } catch (apiError) {
      setErrors({ general: apiError.message || 'An unexpected error occurred. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    setIsGoogleLoading(true);
    try {
      console.log('🔍 Google OAuth login success:', credentialResponse.credential);
      console.log('🔍 Making request to:', '/v1/auth/google/login');
      console.log('🔍 Request payload:', { credential: credentialResponse.credential });

      // Use the configured api instance instead of direct fetch
      const response = await api.post('/v1/auth/google/login', {
        credential: credentialResponse.credential
      });

      console.log('🔍 Response received:', response);
      const data = response.data;

      if (response.status === 200) {
        console.log('🔍 Login successful, user data:', data.user);
        
        // Use setUserData instead of login to avoid API calls
        const token = data.accessToken || data.token;
        const user = data.user;
        
        if (token && user) {
          setUserData(user, token);
        }
        
        // Role-based redirect
        const roleToDashboardPath = {
          client: '/dashboard',
          lawyer: '/attorney-dashboard',
          firm: '/admin-dashboard',
          admin: '/admin-dashboard',
          employee: '/employee-dashboard',
        };
        const dashboardPath = roleToDashboardPath[user.role] || '/dashboard';
        console.log('🔍 Redirecting to:', dashboardPath);
        navigate(dashboardPath);
      } else {
        console.log('🔍 Login failed:', data.message);
        setErrors({ general: data.message || 'Google login failed. Please try again.' });
      }
    } catch (error) {
      console.error('🔍 Google login error:', error);
      console.error('🔍 Error response:', error.response);
      console.error('🔍 Error config:', error.config);
      setErrors({ general: error.response?.data?.message || 'Google login failed. Please try again.' });
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const handleGoogleError = () => {
    setErrors({ general: 'Google login failed. Please try again.' });
    setIsGoogleLoading(false);
  };

  const handleFacebookSuccess = async (facebookData) => {
    setIsFacebookLoading(true);
    try {
      console.log('🔍 Facebook OAuth login success:', facebookData);
      
      const user = await facebookLogin(facebookData);
      
      console.log('🔍 Login successful, user data:', user);
      console.log('🔍 User role:', user.role);

      // Role-based redirect
      const roleToDashboardPath = {
        client: '/dashboard',
        lawyer: '/attorney-dashboard',
        firm: '/admin-dashboard',
        admin: '/admin-dashboard',
        employee: '/employee-dashboard',
      };
      const dashboardPath = roleToDashboardPath[user.role] || '/home';
      console.log('🔍 Redirecting to:', dashboardPath);
      navigate(dashboardPath);
    } catch (error) {
      console.error('🔍 Facebook login error:', error);
      setErrors({ general: error.message || 'Facebook login failed. Please try again.' });
    } finally {
      setIsFacebookLoading(false);
    }
  };

  const handleFacebookError = (error) => {
    console.error('🔍 Facebook login error:', error);
    setErrors({ general: error || 'Facebook login failed. Please try again.' });
    setIsFacebookLoading(false);
  };

  return (
    <>
      <PublicNavbar />
      <div className="signup-split-container">
        <div className="signup-split-left">
          <motion.div
            className="signup-form-outer-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            {/* Force form not to navigate away */}
            <form action="#" onSubmit={handleSubmit} className="signup-form-main">
              <h2 className="signup-heading" style={{ textAlign: 'center', marginBottom: 8 }}>
                Sign In
              </h2>
              <p className="signup-desc" style={{ textAlign: 'center', marginBottom: 24, color: '#6b7280', fontWeight: 500, fontSize: 16 }}>
                Welcome back! Please log in to your account.
              </p>

              {errors.general && <div className="signup-error-main" style={{ textAlign: 'center', marginBottom: 16 }}>{errors.general}</div>}

              {/* Google OAuth Button */}
              <div style={{ marginBottom: 24 }}>
                <GoogleLogin
                  onSuccess={handleGoogleSuccess}
                  onError={handleGoogleError}
                  disabled={isGoogleLoading}
                  size="large"
                  width="100%"
                />
              </div>

              {/* Facebook OAuth Button */}
              <div style={{ marginBottom: 24 }}>
                <FacebookLogin
                  onSuccess={handleFacebookSuccess}
                  onError={handleFacebookError}
                  isLoading={isFacebookLoading}
                  setIsLoading={setIsFacebookLoading}
                />
              </div>

              <div style={{ textAlign: 'center', marginBottom: 24 }}>
                <span style={{ color: '#64748b', fontSize: '14px' }}>OR</span>
              </div>

              <label className="signup-label-main">Email</label>
              <input
                className={`signup-input-main ${errors.email ? 'signup-input-error' : ''}`}
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                onBlur={handleBlur}
                required
                placeholder="you@email.com"
              />
              {errors.email && <div className="signup-error-main">{errors.email}</div>}

              <label className="signup-label-main">Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  className={`signup-input-main ${errors.password ? 'signup-input-error' : ''}`}
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  onBlur={handleBlur}
                  required
                  placeholder="Password"
                  style={{ paddingRight: 80 }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(prev => !prev)}
                  style={{
                    position: 'absolute',
                    right: 10,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: '#2563eb',
                    fontWeight: 600,
                    cursor: 'pointer',
                    fontSize: 14
                  }}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
              {errors.password && <div className="signup-error-main">{errors.password}</div>}

              <div className="password-options" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12, marginBottom: 20 }}>
                <label className="signup-label-main" style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 500, fontSize: 15, margin: 0 }}>
                  <input
                    type="checkbox"
                    name="rememberMe"
                    checked={formData.rememberMe}
                    onChange={handleInputChange}
                    style={{ width: 16, height: 16 }}
                  />
                  <span>Remember me</span>
                </label>
                <Link to="/auth/reset-password" className="forgot-password" style={{ color: '#2563eb', fontWeight: 600, fontSize: 14, textDecoration: 'none' }}>
                  Forgot Password?
                </Link>
              </div>

              {/* now just a normal button, so never do a full form submit */}
              <motion.button
                type="button"
                onClick={handleSubmit}
                className="btn btn-primary btn-large"
                disabled={isSubmitting || isGoogleLoading}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
              >
                {isSubmitting ? 'Signing In...' : 'Login'}
              </motion.button>

              <div className="signup-login-link">
                Don&apos;t have an account? <Link to="/auth/signup-type">Sign up</Link>
              </div>
            </form>
          </motion.div>
        </div>

        <div
          className="signup-split-right"
          style={{
            backgroundImage: "url('/high-angle-man-working-as-lawyer.jpg')",
            backgroundSize: 'cover',
            backgroundPosition: 'center'
          }}
        >
          <div
            className="signup-split-overlay"
            style={{
              background: 'rgba(30, 41, 59, 0.32)',
              color: '#fff',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              textAlign: 'center'
            }}
          >
            <h2 style={{ color: '#fff', textShadow: '0 2px 8px rgba(0,0,0,0.35)' }}>
              Expert Legal Support Awaits
            </h2>
            <p style={{ color: '#fff', textShadow: '0 2px 8px rgba(0,0,0,0.35)' }}>
              Access your personalized legal dashboard and connect with your attorneys
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default LoginPage;
