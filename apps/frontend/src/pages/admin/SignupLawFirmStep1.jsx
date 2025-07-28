// src/components/client/features/auth/SignupLawFirmStep1.jsx

import React, { useEffect, useState } from 'react';
import '../../styles/pages/SignupGlobal.css';
import { LAW_FIRM_REGISTRATION_VALIDATION_RULES, validateForm } from '../../utils/validation';

const LawFirmIcon = () => (
  <svg width="44" height="44" viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ display: 'block', margin: '0 auto 12px auto' }}>
    <rect x="6" y="18" width="32" height="18" rx="3" fill="#2563eb"/>
    <rect x="12" y="10" width="20" height="8" rx="2" fill="#3b82f6"/>
    <rect x="18" y="6" width="8" height="4" rx="1.5" fill="#60a5fa"/>
    <rect x="14" y="24" width="4" height="8" rx="1.5" fill="#fff"/>
    <rect x="26" y="24" width="4" height="8" rx="1.5" fill="#fff"/>
  </svg>
);

const SignupLawFirmStep1 = ({ lawFirmData, setLawFirmData, onNext, googlePrefill }) => {
  
  const [formData, setFormData] = useState({
    fullName: lawFirmData.fullName || '',
    email: lawFirmData.email || '',
    phone: lawFirmData.phone || '',
    password: lawFirmData.password || '',
    confirmPassword: lawFirmData.confirmPassword || '',
    userType: 'firm'
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Watch for Google prefill data
  useEffect(() => {
    if (googlePrefill) {
      setFormData(prev => ({
        ...prev,
        fullName: googlePrefill.fullName || prev.fullName,
        email: googlePrefill.email || prev.email
      }));
    }
  }, [googlePrefill]);

  const handleInputChange = e => {
    const { name, value } = e.target;
    setFormData(fd => ({ ...fd, [name]: value }));
    // clear any existing error on this field
    if (errors[name]) {
      setErrors(errs => ({ ...errs, [name]: undefined }));
    }
  };

  const handleBlur = e => {
    const fieldName = e.target.name;
    // run full form validation so confirmPassword sees password, etc.
    const allErrors = validateForm(formData, LAW_FIRM_REGISTRATION_VALIDATION_RULES);
    // pick out only our single field's error
    if (allErrors[fieldName]) {
      setErrors(errs => ({ ...errs, [fieldName]: allErrors[fieldName] }));
    } else {
      setErrors(errs => {
        const copy = { ...errs };
        delete copy[fieldName];
        return copy;
      });
    }
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setIsSubmitting(true);

    // full validation on submit
    const validationErrors = validateForm(formData, LAW_FIRM_REGISTRATION_VALIDATION_RULES);
    if (Object.keys(validationErrors).length) {
      setErrors(validationErrors);
      setIsSubmitting(false);
      return;
    }

    // Save data to parent state before moving to next step
    setLawFirmData(prev => ({
      ...prev,
      ...formData
    }));

    // advance to Step 2
    onNext?.();
    setIsSubmitting(false);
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
    setFormData(fd => ({
      ...fd,
      fullName: info.name || fd.fullName,
      email: info.email || fd.email
    }));
  };

  return (
    <div>
      <LawFirmIcon />
      <h2 className="signup-heading" style={{ textAlign: 'center', marginBottom: 4 }}>
        Law Firm Registration
      </h2>
      <p className="signup-desc" style={{ textAlign: 'center', marginBottom: 24, color: '#3b4252', fontWeight: 500 }}>
        Register your law firm to access advanced legal management tools and collaborate securely with your team.
      </p>

      <form onSubmit={handleSubmit} className="signup-form-main">
        {/* Full Name */}
        <div>
          <label className="signup-label-main">Contact Person's Full Name</label>
          <input
            className={`signup-input-main ${errors.fullName ? 'signup-input-error' : ''}`}
            type="text"
            name="fullName"
            value={formData.fullName}
            onChange={handleInputChange}
            onBlur={handleBlur}
            placeholder="e.g. Jane Doe"
            required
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

        {/* Email */}
        <div>
          <label className="signup-label-main">Contact Email</label>
          <input
            className={`signup-input-main ${errors.email ? 'signup-input-error' : ''}`}
            type="email"
            name="email"
            value={formData.email}
            onChange={handleInputChange}
            onBlur={handleBlur}
            placeholder="firm@email.com"
            required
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

        {/* Phone */}
        <div>
          <label className="signup-label-main">Contact Phone</label>
          <input
            className={`signup-input-main ${errors.phone ? 'signup-input-error' : ''}`}
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={handleInputChange}
            onBlur={handleBlur}
            placeholder="+1 555 123 4567"
            required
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

        {/* Password */}
        <div>
          <label className="signup-label-main">Create Password</label>
          <div style={{ position: 'relative' }}>
            <input
              className={`signup-input-main ${errors.password ? 'signup-input-error' : ''}`}
              type={showPassword ? 'text' : 'password'}
              name="password"
              value={formData.password}
              onChange={handleInputChange}
              onBlur={handleBlur}
              placeholder="Password"
              required
              style={{ paddingRight: 80 }}
            />
            <button
              type="button"
              onClick={() => setShowPassword(v => !v)}
              style={{
                position: 'absolute', right: 10, top: '50%',
                transform: 'translateY(-50%)', background: 'none',
                border: 'none', color: '#2563eb', fontWeight: 600,
                cursor: 'pointer', fontSize: 14
              }}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>
          {errors.password && <div className="signup-error-main">{errors.password}</div>}
        </div>

        {/* Confirm Password */}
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
              placeholder="Confirm Password"
              required
              style={{ paddingRight: 80 }}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(v => !v)}
              style={{
                position: 'absolute', right: 10, top: '50%',
                transform: 'translateY(-50%)', background: 'none',
                border: 'none', color: '#2563eb', fontWeight: 600,
                cursor: 'pointer', fontSize: 14
              }}
            >
              {showConfirmPassword ? 'Hide' : 'Show'}
            </button>
          </div>
          {errors.confirmPassword && <div className="signup-error-main">{errors.confirmPassword}</div>}
        </div>

        <button type="submit" className="btn btn-primary btn-large" disabled={isSubmitting}>
          {isSubmitting ? 'Next…' : 'Next: Firm Details'}
        </button>
      </form>
    </div>
  );
};

export default SignupLawFirmStep1;
