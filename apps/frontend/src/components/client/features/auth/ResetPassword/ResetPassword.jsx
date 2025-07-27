import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { FaEye, FaEyeSlash } from 'react-icons/fa';
import { validatePassword, validateConfirmPassword } from '../../../../../utils/validation';
import api from '../../../../../api/axios';
import './resetpassword.css';

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!token) {
      setMessage('Invalid reset link. Please request a new password reset.');
      setMessageType('error');
    }
  }, [token]);

  const validatePasswordField = (value) => {
    if (!value) return '';
    return validatePassword(value);
  };

  const validateConfirmPasswordField = (value) => {
    if (!value) return '';
    return validateConfirmPassword(value, password);
  };

  const handlePasswordChange = (e) => {
    const value = e.target.value;
    setPassword(value);
    
    // Clear password error when user starts typing
    if (errors.password) {
      setErrors(prev => ({ ...prev, password: '' }));
    }
    
    // Validate password in real-time
    const passwordError = validatePasswordField(value);
    if (passwordError) {
      setErrors(prev => ({ ...prev, password: passwordError }));
    }
    
    // Re-validate confirm password if it exists
    if (confirmPassword) {
      const confirmError = validateConfirmPasswordField(confirmPassword);
      setErrors(prev => ({ ...prev, confirmPassword: confirmError }));
    }
  };

  const handleConfirmPasswordChange = (e) => {
    const value = e.target.value;
    setConfirmPassword(value);
    
    // Clear confirm password error when user starts typing
    if (errors.confirmPassword) {
      setErrors(prev => ({ ...prev, confirmPassword: '' }));
    }
    
    // Validate confirm password in real-time
    const confirmError = validateConfirmPasswordField(value);
    if (confirmError) {
      setErrors(prev => ({ ...prev, confirmPassword: confirmError }));
    }
  };

  const handlePasswordBlur = () => {
    const passwordError = validatePasswordField(password);
    setErrors(prev => ({ ...prev, password: passwordError }));
  };

  const handleConfirmPasswordBlur = () => {
    const confirmError = validateConfirmPasswordField(confirmPassword);
    setErrors(prev => ({ ...prev, confirmPassword: confirmError }));
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const toggleConfirmPasswordVisibility = () => {
    setShowConfirmPassword(!showConfirmPassword);
  };

  const handleSubmit = async e => {
    e.preventDefault();
    
    if (!token) {
      setMessage('Invalid reset link. Please request a new password reset.');
      setMessageType('error');
      return;
    }

    // Validate all fields
    const passwordError = validatePasswordField(password);
    const confirmError = validateConfirmPasswordField(confirmPassword);
    
    const newErrors = {};
    if (passwordError) newErrors.password = passwordError;
    if (confirmError) newErrors.confirmPassword = confirmError;
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsSubmitting(true);
    setMessage('');
    setMessageType('');
    setErrors({});
    
    try {
      console.log('[ResetPassword] Sending reset request with token:', token ? token.substring(0, 10) + '...' : 'MISSING');
      
      const response = await api.post(
        '/auth/reset-password',
        { token, password }
      );
      setMessage(response.data.message);
      setMessageType('success');
      setTimeout(() => {
        navigate('/login');
      }, 3000);
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Error resetting password. Please try again.';
      setMessage(errorMessage);
      setMessageType('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="reset-password-container">
      <div className="reset-password-card">
        <div className="card-header">
          <h2>Reset Password</h2>
          <p>Enter your new password below</p>
        </div>
        
        {message && <div className={`message ${messageType}`}>{message}</div>}
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="password">New Password</label>
            <div className="input-group">
              <input
                type={showPassword ? 'text' : 'password'}
                id="password"
                placeholder="Enter new password"
                value={password}
                onChange={handlePasswordChange}
                onBlur={handlePasswordBlur}
                className={errors.password ? 'error' : ''}
                required
                minLength="8"
              />
              <button
                type="button"
                className="toggle-password"
                onClick={togglePasswordVisibility}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
            {errors.password && <div className="error-message">{errors.password}</div>}
          </div>
          
          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <div className="input-group">
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                id="confirmPassword"
                placeholder="Confirm new password"
                value={confirmPassword}
                onChange={handleConfirmPasswordChange}
                onBlur={handleConfirmPasswordBlur}
                className={errors.confirmPassword ? 'error' : ''}
                required
                minLength="8"
              />
              <button
                type="button"
                className="toggle-password"
                onClick={toggleConfirmPasswordVisibility}
                aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
              >
                {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
            {errors.confirmPassword && <div className="error-message">{errors.confirmPassword}</div>}
          </div>
          
          <button
            type="submit"
            className={`btn btn-primary btn-full ${isSubmitting ? 'loading' : ''}`}
            disabled={isSubmitting || !token}
          >
            {isSubmitting ? (
              <>
                <span className="spinner"></span>
                Resetting...
              </>
            ) : (
              'Reset Password'
            )}
          </button>
        </form>
        
        <div className="reset-password-footer">
          <p>
            Remember your password? <Link to="/login">Log In</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;