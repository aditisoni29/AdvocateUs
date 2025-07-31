// src/components/client/features/auth/SignupLawFirmStep1.jsx

import React, { useState } from 'react';
import '../../styles/pages/SignupGlobal.css';

const SignupLawFirmStep1 = ({ onNext, setLawFirmData }) => {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    userType: 'firm',
  });

  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    let validationErrors = {};

    if (!formData.fullName.trim()) validationErrors.fullName = 'Full Name is required';
    if (!formData.email.trim()) validationErrors.email = 'Email is required';
    if (!formData.phone.trim()) validationErrors.phone = 'Phone is required';
    if (!formData.password.trim()) validationErrors.password = 'Password is required';
    if (formData.password !== formData.confirmPassword)
      validationErrors.confirmPassword = 'Passwords do not match';

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    // ✅ Fix: merge instead of overwrite
    setLawFirmData((prev) => ({
      ...prev,
      ...formData,
    }));

    onNext();
  };

  return (
    <div>
      <h2 className="signup-heading" style={{ textAlign: 'center', marginBottom: 4 }}>
        Step 1 of 3: Contact Details
      </h2>
      <p className="signup-desc" style={{ textAlign: 'center', marginBottom: 24 }}>
        Please provide your contact information to begin your law firm registration.
      </p>

      <form onSubmit={handleSubmit} className="signup-form-main">
        {/* Full Name */}
        <div>
          <label className="signup-label-main">Full Name</label>
          <input
            className={`signup-input-main ${errors.fullName ? 'signup-input-error' : ''}`}
            type="text"
            name="fullName"
            value={formData.fullName}
            onChange={handleChange}
            placeholder="e.g. John Doe"
          />
          {errors.fullName && <div className="signup-error-main">{errors.fullName}</div>}
        </div>

        {/* Email */}
        <div>
          <label className="signup-label-main">Email</label>
          <input
            className={`signup-input-main ${errors.email ? 'signup-input-error' : ''}`}
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="you@example.com"
          />
          {errors.email && <div className="signup-error-main">{errors.email}</div>}
        </div>

        {/* Phone */}
        <div>
          <label className="signup-label-main">Phone</label>
          <input
            className={`signup-input-main ${errors.phone ? 'signup-input-error' : ''}`}
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            placeholder="+91 98765 43210"
          />
          {errors.phone && <div className="signup-error-main">{errors.phone}</div>}
        </div>

        {/* Password */}
        <div>
          <label className="signup-label-main">Password</label>
          <div style={{ position: 'relative' }}>
            <input
              className={`signup-input-main ${errors.password ? 'signup-input-error' : ''}`}
              type={showPassword ? 'text' : 'password'}
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter password"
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
                cursor: 'pointer',
                fontWeight: 600,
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
              onChange={handleChange}
              placeholder="Confirm password"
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
                cursor: 'pointer',
                fontWeight: 600,
              }}
            >
              {showConfirmPassword ? 'Hide' : 'Show'}
            </button>
          </div>
          {errors.confirmPassword && (
            <div className="signup-error-main">{errors.confirmPassword}</div>
          )}
        </div>

        <button type="submit" className="btn btn-primary btn-large">
          Next: Firm Details
        </button>
      </form>
    </div>
  );
};

export default SignupLawFirmStep1;
