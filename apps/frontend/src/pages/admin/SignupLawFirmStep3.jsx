// src/components/client/features/auth/SignupLawFirmStep3.jsx

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../../styles/pages/SignupGlobal.css';
import { LAW_FIRM_STEP3_VALIDATION_RULES, validateForm } from '../../utils/validation';
const specializations = [
  'Criminal',
  'Civil',
  'Corporate',
  'Family',
  'Tax',
  'Intellectual Property',
  'Other'
];

const SignupLawFirmStep3 = ({ formData, setFormData, onBack }) => {
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleChange = e => {
    const { name, value, type, files } = e.target;
    setFormData(fd => ({
      ...fd,
      [name]: type === 'file' ? files[0] : value
    }));
    if (errors[name]) {
      setErrors(errs => ({ ...errs, [name]: undefined }));
    }
  };

  const handleBlur = e => {
    const field = e.target.name;
    const fieldErrs = validateForm(
      { [field]: formData[field] },
      { [field]: LAW_FIRM_STEP3_VALIDATION_RULES[field] }
    );
    if (fieldErrs[field]) {
      setErrors(errs => ({ ...errs, [field]: fieldErrs[field] }));
    } else {
      setErrors(errs => {
        const c = { ...errs };
        delete c[field];
        return c;
      });
    }
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setIsSubmitting(true);

    // 1) Full‐form validation
    const allErrs = validateForm(formData, LAW_FIRM_STEP3_VALIDATION_RULES);
    if (Object.keys(allErrs).length) {
      setErrors(allErrs);
      setIsSubmitting(false);
      return;
    }

    // 2) Build multipart/form-data payload
    const payload = new FormData();
    Object.entries(formData).forEach(([key, val]) => {
      if (val !== undefined && val !== null) {
        payload.append(key, val);
      }
    });

    try {
      const res = await fetch(
        // adjust if your API lives under /api
        `${process.env.REACT_APP_API_URL || 'http://localhost:5001'}/auth/register`,
        {
          method: 'POST',
          body: payload
        }
      );

      if (!res.ok) {
        // if your API returns JSON { message: "…" }
        const errJson = await res.json().catch(() => null);
        throw new Error(
          (errJson && errJson.message) || `Signup failed (${res.status})`
        );
      }

      const { token, user } = await res.json();

      // 3) Persist and redirect
      localStorage.setItem('authToken', token);
      localStorage.setItem('userData', JSON.stringify(user));

      if (user.role === 'lawyer' || user.role === 'attorney') {
        navigate('/attorney-dashboard', { replace: true });
      } else if (user.role === 'client') {
        navigate('/client-dashboard', { replace: true });
      } else {
        navigate('/home', { replace: true });
      }
    } catch (err) {
      setErrors({ general: err.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="signup-form-main">
      <h2 className="signup-heading">
        Law Firm Admin Setup
      </h2>
      <p className="signup-desc">
        Set up your admin profile to complete registration.
      </p>

      <label>Bar Council ID *</label>
      <input
        name="barId"
        value={formData.barId || ''}
        onChange={handleChange}
        onBlur={handleBlur}
        className={`signup-input-main ${
          errors.barId ? 'signup-input-error' : ''
        }`}
        placeholder="e.g. BC12345"
        required
      />
      {errors.barId && (
        <div className="signup-error-main">{errors.barId}</div>
      )}

      <label>Years of Experience *</label>
      <input
        name="years"
        type="number"
        min="0"
        max="50"
        value={formData.years || ''}
        onChange={handleChange}
        onBlur={handleBlur}
        className={`signup-input-main ${
          errors.years ? 'signup-input-error' : ''
        }`}
        placeholder="e.g. 5"
        required
      />
      {errors.years && (
        <div className="signup-error-main">{errors.years}</div>
      )}

      <label>Specialization *</label>
      <select
        name="specialization"
        value={formData.specialization || ''}
        onChange={handleChange}
        onBlur={handleBlur}
        className={`signup-input-main ${
          errors.specialization ? 'signup-input-error' : ''
        }`}
        required
      >
        <option value="">Select one…</option>
        {specializations.map(spec => (
          <option key={spec} value={spec}>
            {spec}
          </option>
        ))}
      </select>
      {errors.specialization && (
        <div className="signup-error-main">{errors.specialization}</div>
      )}

      <label>Profile Picture (optional)</label>
      <input
        name="profilePic"
        type="file"
        accept="image/*"
        className="signup-input-main"
        onChange={handleChange}
      />

      {errors.general && (
        <div className="signup-error-main" style={{ marginTop: 12 }}>
          {errors.general}
        </div>
      )}

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginTop: 24
        }}
      >
        <button
          type="button"
          className="btn btn-secondary btn-large"
          onClick={onBack}
          disabled={isSubmitting}
        >
          Back
        </button>
        <button
          type="submit"
          className="btn btn-primary btn-large"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Creating Account…' : 'Sign Up'}
        </button>
      </div>
    </form>
  );
};

export default SignupLawFirmStep3;
