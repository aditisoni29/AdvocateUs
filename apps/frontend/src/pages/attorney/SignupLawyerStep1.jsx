import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/client/AuthContext';
import GoogleLogin from '../../components/auth/GoogleLogin';
import FacebookLogin from '../../components/auth/FacebookLogin';
import '../../styles/pages/SignupGlobal.css';
import { LAWYER_REGISTRATION_VALIDATION_RULES, validateForm } from '../../utils/validation';

const LawIcon = () => (
  <svg width="44" height="44" viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ display: 'block', margin: '0 auto 12px auto' }}>
    <rect x="10" y="18" width="24" height="18" rx="3" fill="#2563eb"/>
    <rect x="16" y="10" width="12" height="8" rx="2" fill="#3b82f6"/>
    <rect x="20" y="6" width="4" height="4" rx="1.5" fill="#60a5fa"/>
    <rect x="18" y="24" width="2" height="8" rx="1" fill="#fff"/>
    <rect x="24" y="24" width="2" height="8" rx="1" fill="#fff"/>
  </svg>
);

const SignupLawyerStep1 = ({ formData, setFormData, errors, setErrors, isSubmitting, showPassword, setShowPassword, showConfirmPassword, setShowConfirmPassword, onNext }) => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isFacebookLoading, setIsFacebookLoading] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    const fieldErrors = validateForm(formData, { [name]: LAWYER_REGISTRATION_VALIDATION_RULES[name] });
    if (fieldErrors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: fieldErrors[name]
      }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onNext();
  };

  const handleGoogleSuccess = (credentialResponse) => {
    const decodeJwt = (token) => {
      try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
          return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));
        return JSON.parse(jsonPayload);
      } catch (e) {
        return {};
      }
    };
    const info = decodeJwt(credentialResponse.credential);
    setFormData(prev => ({
      ...prev,
      fullName: info.name || prev.fullName,
      email: info.email || prev.email
    }));
  };

  const handleGoogleError = (error) => {
    console.error('Google Sign In Failed:', error);
    setIsGoogleLoading(false);
    alert('Google Sign In Failed. Please try again.');
  };

  const handleFacebookSuccess = (facebookData) => {
    setFormData(prev => ({
      ...prev,
      fullName: facebookData.name || prev.fullName,
      email: facebookData.email || prev.email
    }));
  };

  const handleFacebookError = (error) => {
    console.error('Facebook Sign In Failed:', error);
    setIsFacebookLoading(false);
    alert('Facebook Sign In Failed. Please try again.');
  };

  return (
    <div>
      <LawIcon />
      <h2 className="signup-heading" style={{ textAlign: 'center', marginBottom: 4 }}>Lawyer/Attorney Registration</h2>
      <p className="signup-desc" style={{ textAlign: 'center', marginBottom: 24, color: '#3b4252', fontWeight: 500 }}>
        Register as a legal professional to access your dashboard and manage your cases efficiently.
      </p>
      
      <form onSubmit={handleSubmit} className="signup-form-main">
        <div>
          <label className="signup-label-main">Full Name</label>
          <input 
            className={`signup-input-main ${errors.fullName ? 'signup-input-error' : ''}`}
            type="text" 
            name="fullName"
            value={formData.fullName} 
            onChange={handleInputChange}
            onBlur={handleBlur}
            required 
            placeholder="e.g. Jane Smith" 
          />
          {errors.fullName && (
            <div className="signup-error-main" style={{ 
              color: '#dc2626', 
              fontSize: '13px', 
              marginTop: '4px',
              fontWeight: '500'
            }}>
              {errors.fullName}
            </div>
          )}
        </div>
        
        <div>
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
          {errors.email && (
            <div className="signup-error-main" style={{ 
              color: '#dc2626', 
              fontSize: '13px', 
              marginTop: '4px',
              fontWeight: '500'
            }}>
              {errors.email}
            </div>
          )}
        </div>
        
        <div>
          <label className="signup-label-main">Phone</label>
          <input 
            className={`signup-input-main ${errors.phone ? 'signup-input-error' : ''}`}
            type="tel" 
            name="phone"
            value={formData.phone} 
            onChange={handleInputChange}
            onBlur={handleBlur}
            required 
            placeholder="+1 555 123 4567" 
          />
          {errors.phone && (
            <div className="signup-error-main" style={{ 
              color: '#dc2626', 
              fontSize: '13px', 
              marginTop: '4px',
              fontWeight: '500'
            }}>
              {errors.phone}
            </div>
          )}
        </div>
        
        <div>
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
        </div>
        
        <div>
          <label className="signup-label-main">Confirm Password</label>
          <div style={{ position: 'relative' }}>
            <input 
              className={`signup-input-main ${errors.confirmPassword ? 'signup-input-error' : ''}`}
              type={showConfirmPassword ? 'text' : 'password'}
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleInputChange}
              onBlur={handleBlur}
              required
              placeholder="Confirm Password"
              style={{ paddingRight: 80 }}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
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
              {showConfirmPassword ? 'Hide' : 'Show'}
            </button>
          </div>
          {errors.confirmPassword && <div className="signup-error-main">{errors.confirmPassword}</div>}
        </div>
        <button 
          type="submit" 
          className="btn btn-primary btn-large"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Registering...' : 'Register'}
        </button>
      </form>
      
      {/* Social Login Buttons - Below the form */}
      <div style={{ textAlign: 'center', marginTop: 24 }}>
        <div style={{ color: '#64748b', fontSize: '14px', marginBottom: 16 }}>or continue with</div>
        
                 {/* Google OAuth Button */}
         <div style={{ marginBottom: 12 }}>
           <GoogleLogin 
             onSuccess={handleGoogleSuccess} 
             onError={handleGoogleError}
             isLoading={isGoogleLoading}
             setIsLoading={setIsGoogleLoading}
           />
         </div>
        
        {/* Facebook OAuth Button */}
        <div style={{ marginBottom: 16 }}>
          <FacebookLogin
            onSuccess={handleFacebookSuccess}
            onError={handleFacebookError}
            isLoading={isFacebookLoading}
            setIsLoading={setIsFacebookLoading}
          />
        </div>
      </div>
    </div>
  );
};

export default SignupLawyerStep1;