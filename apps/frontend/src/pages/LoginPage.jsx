import React, { useState } from 'react';
import './styles/pages/SignupGlobal.css'; 
import { validateForm, LOGIN_VALIDATION_RULES } from '../utils/validation';

const LoginPage = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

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
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    const fieldErrors = validateForm({ [name]: formData[name] }, { [name]: LOGIN_VALIDATION_RULES[name] });
    
    if (fieldErrors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: fieldErrors[name]
      }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Validate all fields
    const validationErrors = validateForm(formData, LOGIN_VALIDATION_RULES);
    
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setIsSubmitting(false);
      return;
    }
    
    setErrors({});
    // TODO: Implement login logic
    console.log('Login attempt with:', formData);
    setIsSubmitting(false);
  };

  return (
    <div className="signup-split-container">
      <div className="signup-split-left">
        <div className="signup-form-outer-center">
          <form onSubmit={handleSubmit} className="signup-form-main">
            <h2 className="signup-heading" style={{ textAlign: 'center', marginBottom: 8 }}>Sign In</h2>
            <p className="signup-desc" style={{ textAlign: 'center', marginBottom: 24, color: '#6b7280', fontWeight: 500, fontSize: 16 }}>
              Welcome back! Please log in to your account.
            </p>
            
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
                onClick={() => setShowPassword(!showPassword)}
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
            
            <label className="signup-label-main" style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 500, fontSize: 15 }}>
              <input type="checkbox" checked={rememberMe} onChange={e => setRememberMe(e.target.checked)} style={{ width: 16, height: 16 }} />
              Remember me
            </label>
            
            <button 
              type="submit" 
              className="signup-btn-primary-main"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Signing In...' : 'Login'}
            </button>
            
            <div className="signup-login-link">
              Don&apos;t have an account? <a href="/signupPage">Sign up</a>
            </div>
          </form>
        </div>
      </div>
      <div className="signup-split-right">
        <div className="signup-split-overlay">
          <h2>Welcome Back to AdvocateUS</h2>
          <p>Sign in to access your personalized legal dashboard and services.</p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage; 