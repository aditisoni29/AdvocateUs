import React, { useState } from 'react';
import '../../styles/pages/SignupGlobal.css';
import { LAW_FIRM_STEP2_VALIDATION_RULES, validateForm } from '../../utils/validation';

const SignupLawFirmStep2 = ({ lawFirmData, setLawFirmData, onNext, onBack }) => {
  const [formData, setFormData] = useState({
    firmName: lawFirmData.firmName || '',
    firmAddress: lawFirmData.firmAddress || '',
    regNumber: lawFirmData.regNumber || '',
    cityState: lawFirmData.cityState || '',
    website: lawFirmData.website || ''
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    const fieldErrors = validateForm(
      { [name]: formData[name] },
      { [name]: LAW_FIRM_STEP2_VALIDATION_RULES[name] }
    );
    if (fieldErrors[name]) {
      setErrors(prev => ({ ...prev, [name]: fieldErrors[name] }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const validationErrors = validateForm(formData, LAW_FIRM_STEP2_VALIDATION_RULES);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setIsSubmitting(false);
      return;
    }

    setLawFirmData(prev => ({ ...prev, ...formData }));
    setErrors({});
    if (onNext) onNext();
    setIsSubmitting(false);
  };

  return (
    <div>
      <h2 className="signup-heading" style={{ textAlign: 'center', marginBottom: 4 }}>
        Step 2 of 3: Law Firm Details
      </h2>
      <p
        className="signup-desc"
        style={{
          textAlign: 'center',
          marginBottom: 24,
          color: '#3b4252',
          fontWeight: 500
        }}
      >
        Please provide your law firm's details. This information will appear on your professional profile.
      </p>

      <form onSubmit={handleSubmit} className="signup-form-main">

        {/* Firm Name */}
        <div>
          <label className="signup-label-main">
            Firm Name <span style={{ color: 'red' }}>*</span>
          </label>
          <input
            className={`signup-input-main ${errors.firmName ? 'signup-input-error' : ''}`}
            type="text"
            name="firmName"
            value={formData.firmName}
            onChange={handleInputChange}
            onBlur={handleBlur}
            placeholder="e.g. Supreme Legal Associates"
            required
          />
          {errors.firmName && <div className="signup-error-main">{errors.firmName}</div>}
        </div>

        {/* Firm Address */}
        <div>
          <label className="signup-label-main">
            Firm Address <span style={{ color: 'red' }}>*</span>
          </label>
          <input
            className={`signup-input-main ${errors.firmAddress ? 'signup-input-error' : ''}`}
            type="text"
            name="firmAddress"
            value={formData.firmAddress}
            onChange={handleInputChange}
            onBlur={handleBlur}
            required
            placeholder="123 MG Road, New Delhi, India"
          />
          {errors.firmAddress && <div className="signup-error-main">{errors.firmAddress}</div>}
        </div>

        {/* Registration Number */}
        <div>
          <label className="signup-label-main">
            Firm Registration Number <span style={{ color: 'red' }}>*</span>
          </label>
          <input
            className={`signup-input-main ${errors.regNumber ? 'signup-input-error' : ''}`}
            type="text"
            name="regNumber"
            value={formData.regNumber}
            onChange={handleInputChange}
            onBlur={handleBlur}
            required
            placeholder="FRM123456"
          />
          {errors.regNumber && <div className="signup-error-main">{errors.regNumber}</div>}
        </div>

        {/* City / State */}
        <div>
          <label className="signup-label-main">
            City / State <span style={{ color: 'red' }}>*</span>
          </label>
          <input
            className={`signup-input-main ${errors.cityState ? 'signup-input-error' : ''}`}
            type="text"
            name="cityState"
            value={formData.cityState}
            onChange={handleInputChange}
            onBlur={handleBlur}
            required
            placeholder="e.g. New York, NY"
          />
          {errors.cityState && <div className="signup-error-main">{errors.cityState}</div>}
        </div>

        {/* Website */}
        <div>
          <label className="signup-label-main">Website / LinkedIn (optional)</label>
          <input
            className={`signup-input-main ${errors.website ? 'signup-input-error' : ''}`}
            type="url"
            name="website"
            value={formData.website}
            onChange={handleInputChange}
            onBlur={handleBlur}
            placeholder="https://www.yourfirm.com"
          />
          {errors.website && <div className="signup-error-main">{errors.website}</div>}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 20 }}>
          <button type="button" onClick={onBack} className="btn btn-secondary">
            Back
          </button>
          <button
            type="submit"
            className="btn btn-primary btn-large"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Validating...' : 'Next'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default SignupLawFirmStep2;
