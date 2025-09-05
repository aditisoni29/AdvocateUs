// src/pages/admin/SignupLawFirmStep3.jsx

import React, { useState } from 'react';
import '../../styles/pages/SignupGlobal.css';
import { LAW_FIRM_STEP3_VALIDATION_RULES, validateForm } from '../../utils/validation';

const specializations = [
  'Criminal', 'Civil', 'Corporate', 'Family', 'Tax', 'Intellectual Property', 'Other'
];

function SignupLawFirmStep3({ formData = {}, setFormData, errors = {}, setErrors, isSubmitting, onSubmit, onBack }) {
  const [fileNames, setFileNames] = useState({
    barIdFile: '',
    idProof: ''
  });

  const handleInputChange = (e) => {
    const { name, value, type, files } = e.target;

    if (type === 'file') {
      const file = files[0];
      if (file) {
        // Validate file type
        const validTypes = ['image/jpeg', 'image/png', 'application/pdf'];
        if (!validTypes.includes(file.type)) {
          setErrors(prev => ({
            ...prev,
            [name]: 'Invalid file type. Please upload a JPG, PNG or PDF file.'
          }));
          return;
        }

        // Validate file size (5MB)
        if (file.size > 5 * 1024 * 1024) {
          setErrors(prev => ({
            ...prev,
            [name]: 'File is too large. Maximum size is 5MB.'
          }));
          return;
        }

        setFormData(prev => ({
          ...prev,
          [name]: file
        }));
        setFileNames(prev => ({
          ...prev,
          [name]: file.name
        }));

        // Clear any previous errors
        if (errors[name]) {
          setErrors(prev => ({
            ...prev,
            [name]: ''
          }));
        }
      }
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate required fields
    const requiredFields = ['years', 'specialization'];
    const missingFields = requiredFields.filter(field => !formData[field]);
    
    // Validate files
    if (!formData.barIdFile) {
      missingFields.push('barIdFile');
    }
    if (!formData.idProof) {
      missingFields.push('idProof');
    }

    if (missingFields.length > 0) {
      setErrors(prev => ({
        ...prev,
        ...missingFields.reduce((acc, field) => ({
          ...acc,
          [field]: 'This field is required'
        }), {})
      }));
      return;
    }

    // Create FormData object
    const formDataToSend = new FormData();
    Object.keys(formData).forEach(key => {
      if (key === 'barIdFile' || key === 'idProof') {
        if (formData[key] instanceof File) {
          formDataToSend.append(key, formData[key]);
        }
      } else {
        formDataToSend.append(key, formData[key]);
      }
    });

    try {
      await onSubmit(formDataToSend);
    } catch (error) {
      console.error('Form submission error:', error);
      setErrors(prev => ({
        ...prev,
        submit: error.message || 'An error occurred during submission'
      }));
    }
  };

  return (
    <div className="signup-form-outer-center">
      <div className="signup-form-wrapper">
        <h2 className="signup-heading" style={{ textAlign: 'center', marginBottom: 8, fontWeight: 700, fontSize: 28 }}>
          Law Firm Registration - Step 3
        </h2>
        <p className="signup-desc" style={{ textAlign: 'center', marginBottom: 24, color: '#6b7280', fontWeight: 500, fontSize: 16 }}>
          Enter professional details to complete your law firm registration.
        </p>

        <form onSubmit={handleSubmit} className="signup-form-main">
          {/* Bar Council ID File Upload */}
          <div>
            <label className="signup-label-main">
              Upload Bar Council ID <span style={{ color: 'red' }}>*</span>
            </label>
            <div className="file-input-wrapper">
              <input
                type="file"
                name="barIdFile"
                onChange={handleInputChange}
                accept="image/jpeg,image/png,application/pdf"
                style={{ display: 'none' }}
                id="barIdFile"
              />
              <label 
                htmlFor="barIdFile" 
                className="signup-input-main file-input-label"
              >
                {fileNames.barIdFile || 'Choose Bar ID File'}
              </label>
            </div>
            {errors.barIdFile && <div className="signup-error-main">{errors.barIdFile}</div>}
          </div>

          {/* Years of Experience */}
          <div>
            <label className="signup-label-main">
              Years of Experience <span style={{ color: 'red' }}>*</span>
            </label>
            <input
              className={`signup-input-main ${errors.years ? 'signup-input-error' : ''}`}
              type="number"
              name="years"
              min="0"
              max="50"
              value={formData.years}
              onChange={handleInputChange}
              required
            />
            {errors.years && <div className="signup-error-main">{errors.years}</div>}
          </div>

          {/* Specialization */}
          <div>
            <label className="signup-label-main">
              Specialization <span style={{ color: 'red' }}>*</span>
            </label>
            <select
              className={`signup-input-main ${errors.specialization ? 'signup-input-error' : ''}`}
              name="specialization"
              value={formData.specialization}
              onChange={handleInputChange}
              required
            >
              <option value="">Select specialization</option>
              {specializations.map(spec => (
                <option key={spec} value={spec}>{spec}</option>
              ))}
            </select>
            {errors.specialization && <div className="signup-error-main">{errors.specialization}</div>}
          </div>

          {/* ID Proof Upload */}
          <div>
            <label className="signup-label-main">
              Upload ID Proof <span style={{ color: 'red' }}>*</span>
            </label>
            <div className="file-input-wrapper">
              <input
                type="file"
                name="idProof"
                onChange={handleInputChange}
                accept="image/jpeg,image/png,application/pdf"
                style={{ display: 'none' }}
                id="idProof"
              />
              <label 
                htmlFor="idProof" 
                className="signup-input-main file-input-label"
              >
                {fileNames.idProof || 'Choose ID Proof File'}
              </label>
            </div>
            {errors.idProof && <div className="signup-error-main">{errors.idProof}</div>}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 16 }}>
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
              {isSubmitting ? 'Creating Account...' : 'Complete Registration'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default SignupLawFirmStep3;

// In your AuthContext.js or wherever your signup function is defined
const signup = async (formData) => {
  try {
    const response = await fetch('/api/auth/register', {
      method: 'POST',
      body: formData, // Don't set Content-Type header, browser will set it with boundary
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Registration failed');
    }

    return await response.json();
  } catch (error) {
    console.error('Signup error:', error);
    throw error;
  }
};