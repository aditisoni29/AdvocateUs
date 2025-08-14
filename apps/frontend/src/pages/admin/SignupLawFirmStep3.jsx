// src/pages/admin/SignupLawFirmStep3.jsx

import React from 'react';
import '../../styles/pages/SignupGlobal.css';
import { LAW_FIRM_STEP3_VALIDATION_RULES, validateForm } from '../../utils/validation';

const specializations = [
  'Criminal', 'Civil', 'Corporate', 'Family', 'Tax', 'Intellectual Property', 'Other'
];
const SignupLawFirmStep3 = ({ formData = {}, setFormData, errors = {}, setErrors, isSubmitting, onSubmit, onBack }) => {
  
  // DEBUG: Log all props
  console.log('=== STEP 3 PROPS DEBUG ===');
  console.log('onSubmit type:', typeof onSubmit);
  console.log('onSubmit value:', onSubmit);
  console.log('onBack type:', typeof onBack);
  console.log('formData:', formData);
  const lawFirmData = formData; // Define lawFirmData as an alias for formData
  console.log('lawFirmData:', lawFirmData);
  console.log('errors:', errors);
  console.log('isSubmitting:', isSubmitting);
  console.log('========================');
  
  const handleInputChange = (e) => {
  const { name, value, type, files } = e.target;
  
  if (type === 'file') {
    setFormData(prev => ({          // ← Changed
      ...prev,
      [name]: files[0]
    }));
  } else {
    setFormData(prev => ({          // ← Changed
      ...prev,
      [name]: value
    }));
  }
  
  // Real-time validation for non-file fields
  if (name !== 'barIdFile' && name !== 'idProof') {
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  }
};

  const handleBlur = (e) => {
    const { name } = e.target;
    if (!LAW_FIRM_STEP3_VALIDATION_RULES[name]) return;

    const fieldErrors = validateForm(
      { [name]: formData[name] || '' },
      { [name]: LAW_FIRM_STEP3_VALIDATION_RULES[name] }
    );

    if (fieldErrors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: fieldErrors[name]
      }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // DEBUG: Check onSubmit before calling
    console.log('=== HANDLE SUBMIT DEBUG ===');
    console.log('About to call onSubmit');
    console.log('onSubmit type:', typeof onSubmit);
    console.log('onSubmit exists:', !!onSubmit);
    
    if (typeof onSubmit !== 'function') {
      console.error('ERROR: onSubmit is not a function!');
      console.error('Received onSubmit:', onSubmit);
      return;
    }
    
    onSubmit();
  };

  // Rest of your component JSX stays the same...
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
            <input
              className="signup-input-main"
              type="file"
              name="barIdFile"
              accept="image/jpeg,image/png,application/pdf"
              onChange={handleInputChange}
              required
            />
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
              onBlur={handleBlur}
              placeholder="Enter years of experience"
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
              onBlur={handleBlur}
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
            <input
              className="signup-input-main"
              type="file"
              name="idProof"
              accept="image/jpeg,image/png,application/pdf"
              onChange={handleInputChange}
              required
            />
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
};

export default SignupLawFirmStep3;