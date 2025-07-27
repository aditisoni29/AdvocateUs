import React, { useState } from 'react';
import { FaEye, FaEyeSlash } from 'react-icons/fa';
import { validatePassword, validateConfirmPassword } from '../utils/validation';
import '../styles/pages/auth.css';

const ResetPasswordPage = () => {
  const [formData, setFormData] = useState({
    password: '',
    confirmPassword: ''
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const validatePasswordField = (value) => {
    if (!value) return '';
    return validatePassword(value);
  };

  const validateConfirmPasswordField = (value) => {
    if (!value) return '';
    return validateConfirmPassword(value, formData.password);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
    
    // Real-time validation
    if (name === 'password') {
      const passwordError = validatePasswordField(value);
      if (passwordError) {
        setErrors(prev => ({ ...prev, password: passwordError }));
      }
      
      // Re-validate confirm password if it exists
      if (formData.confirmPassword) {
        const confirmError = validateConfirmPasswordField(formData.confirmPassword);
        setErrors(prev => ({ ...prev, confirmPassword: confirmError }));
      }
    } else if (name === 'confirmPassword') {
      const confirmError = validateConfirmPasswordField(value);
      if (confirmError) {
        setErrors(prev => ({ ...prev, confirmPassword: confirmError }));
      }
    }
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    if (name === 'password') {
      const passwordError = validatePasswordField(formData.password);
      setErrors(prev => ({ ...prev, password: passwordError }));
    } else if (name === 'confirmPassword') {
      const confirmError = validateConfirmPasswordField(formData.confirmPassword);
      setErrors(prev => ({ ...prev, confirmPassword: confirmError }));
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const toggleConfirmPasswordVisibility = () => {
    setShowConfirmPassword(!showConfirmPassword);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Validate all fields
    const passwordError = validatePasswordField(formData.password);
    const confirmError = validateConfirmPasswordField(formData.confirmPassword);
    
    const newErrors = {};
    if (passwordError) newErrors.password = passwordError;
    if (confirmError) newErrors.confirmPassword = confirmError;
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setIsSubmitting(false);
      return;
    }
    
    setErrors({});
    setMessage('Password reset successful (mock).');
    // TODO: Implement reset password logic
    console.log('Password reset with:', formData);
    setIsSubmitting(false);
  };

  return (
    <div className="auth-container">
      <div style={{
        background: 'white',
        borderRadius: '8px',
        boxShadow: '0 8px 16px rgba(0, 0, 0, 0.1)',
        width: '100%',
        maxWidth: '450px',
        minWidth: '400px',
        padding: '2.5rem',
        boxSizing: 'border-box'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem', minHeight: '60px' }}>
          <h2 style={{ 
            color: '#0f2942', 
            marginBottom: '0.8rem', 
            fontSize: '1.8rem',
            lineHeight: '1.2',
            margin: '0 0 0.8rem 0'
          }}>
            Reset Password
          </h2>
          <p style={{ 
            color: '#4a5568', 
            fontSize: '0.95rem', 
            lineHeight: '1.5',
            margin: '0'
          }}>
            Enter your new password below
          </p>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '1.5rem', minHeight: '80px' }}>
            <label style={{ 
              display: 'block', 
              marginBottom: '0.5rem', 
              fontWeight: '500', 
              color: '#2d3748',
              fontSize: '0.95rem'
            }}>
              New Password
            </label>
            <div style={{ position: 'relative', height: '48px' }}>
              <input 
                type={showPassword ? 'text' : 'password'} 
                name="password"
                value={formData.password} 
                onChange={handleInputChange}
                onBlur={handleBlur}
                required 
                style={{
                  width: '100%',
                  height: '48px',
                  padding: '0.8rem 1rem',
                  paddingRight: '3rem',
                  border: errors.password ? '1px solid #e53e3e' : '1px solid #e2e8f0',
                  borderRadius: '4px',
                  fontSize: '1rem',
                  boxSizing: 'border-box',
                  outline: 'none',
                  transition: 'all 0.3s ease'
                }}
                placeholder="Enter new password"
              />
              <button
                type="button"
                onClick={togglePasswordVisibility}
                style={{
                  position: 'absolute',
                  right: '1rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: '#4a5568',
                  cursor: 'pointer',
                  fontSize: '1.1rem',
                  padding: '0.25rem',
                  borderRadius: '4px',
                  transition: 'all 0.3s ease',
                  width: '32px',
                  height: '32px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
                onMouseEnter={(e) => {
                  e.target.style.color = '#1a365d';
                  e.target.style.backgroundColor = 'rgba(26, 54, 93, 0.1)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.color = '#4a5568';
                  e.target.style.backgroundColor = 'transparent';
                }}
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
            {errors.password && (
              <div style={{
                color: '#e53e3e',
                fontSize: '0.85rem',
                marginTop: '0.4rem',
                padding: '0.5rem 0.75rem',
                backgroundColor: 'rgba(229, 62, 62, 0.1)',
                border: '1px solid rgba(229, 62, 62, 0.2)',
                borderRadius: '4px',
                minHeight: '20px',
                lineHeight: '1.4'
              }}>
                {errors.password}
              </div>
            )}
          </div>
          
          <div style={{ marginBottom: '1.5rem', minHeight: '80px' }}>
            <label style={{ 
              display: 'block', 
              marginBottom: '0.5rem', 
              fontWeight: '500', 
              color: '#2d3748',
              fontSize: '0.95rem'
            }}>
              Confirm Password
            </label>
            <div style={{ position: 'relative', height: '48px' }}>
              <input 
                type={showConfirmPassword ? 'text' : 'password'} 
                name="confirmPassword"
                value={formData.confirmPassword} 
                onChange={handleInputChange}
                onBlur={handleBlur}
                required 
                style={{
                  width: '100%',
                  height: '48px',
                  padding: '0.8rem 1rem',
                  paddingRight: '3rem',
                  border: errors.confirmPassword ? '1px solid #e53e3e' : '1px solid #e2e8f0',
                  borderRadius: '4px',
                  fontSize: '1rem',
                  boxSizing: 'border-box',
                  outline: 'none',
                  transition: 'all 0.3s ease'
                }}
                placeholder="Confirm new password"
              />
              <button
                type="button"
                onClick={toggleConfirmPasswordVisibility}
                style={{
                  position: 'absolute',
                  right: '1rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: '#4a5568',
                  cursor: 'pointer',
                  fontSize: '1.1rem',
                  padding: '0.25rem',
                  borderRadius: '4px',
                  transition: 'all 0.3s ease',
                  width: '32px',
                  height: '32px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
                onMouseEnter={(e) => {
                  e.target.style.color = '#1a365d';
                  e.target.style.backgroundColor = 'rgba(26, 54, 93, 0.1)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.color = '#4a5568';
                  e.target.style.backgroundColor = 'transparent';
                }}
              >
                {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
            {errors.confirmPassword && (
              <div style={{
                color: '#e53e3e',
                fontSize: '0.85rem',
                marginTop: '0.4rem',
                padding: '0.5rem 0.75rem',
                backgroundColor: 'rgba(229, 62, 62, 0.1)',
                border: '1px solid rgba(229, 62, 62, 0.2)',
                borderRadius: '4px',
                minHeight: '20px',
                lineHeight: '1.4'
              }}>
                {errors.confirmPassword}
              </div>
            )}
          </div>
          
          {message && (
            <div style={{
              padding: '0.8rem 1rem',
              borderRadius: '4px',
              marginBottom: '1.5rem',
              fontSize: '0.95rem',
              minHeight: '20px',
              backgroundColor: 'rgba(56, 161, 105, 0.1)',
              color: '#38a169',
              border: '1px solid rgba(56, 161, 105, 0.2)'
            }}>
              {message}
            </div>
          )}
          
          <button 
            type="submit"
            disabled={isSubmitting}
            style={{
              width: '100%',
              height: '48px',
              padding: '0.8rem 1.5rem',
              border: 'none',
              borderRadius: '4px',
              fontSize: '1rem',
              fontWeight: '500',
              cursor: isSubmitting ? 'not-allowed' : 'pointer',
              transition: 'all 0.3s ease',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              backgroundColor: isSubmitting ? '#e2e8f0' : '#9c4221',
              color: 'white'
            }}
            onMouseEnter={(e) => {
              if (!isSubmitting) {
                e.target.style.backgroundColor = '#c05621';
              }
            }}
            onMouseLeave={(e) => {
              if (!isSubmitting) {
                e.target.style.backgroundColor = '#9c4221';
              }
            }}
          >
            {isSubmitting ? 'Resetting Password...' : 'Reset Password'}
          </button>
        </form>
        
        <div style={{ 
          textAlign: 'center', 
          marginTop: '2rem', 
          color: '#4a5568', 
          fontSize: '0.95rem',
          minHeight: '20px'
        }}>
          <p style={{ margin: '0' }}>
            Remember your password?{' '}
            <a href="/login" style={{
              color: '#9c4221',
              fontWeight: '500',
              textDecoration: 'none',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.target.style.color = '#c05621';
              e.target.style.textDecoration = 'underline';
            }}
            onMouseLeave={(e) => {
              e.target.style.color = '#9c4221';
              e.target.style.textDecoration = 'none';
            }}>
              Log In
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default ResetPasswordPage; 