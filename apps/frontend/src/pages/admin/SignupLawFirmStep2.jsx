import React, { useState } from 'react';
import '../../styles/pages/SignupGlobal.css';
import { LAW_FIRM_STEP2_VALIDATION_RULES, validateForm } from '../../utils/validation';
import CityStateDropdown from '../../components/common/CityStateDropdown';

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
    
    // Safety check: ensure validation rules exist for this field
    if (!LAW_FIRM_STEP2_VALIDATION_RULES[name]) {
      return;
    }
    
    const fieldErrors = validateForm({ [name]: formData[name] }, { [name]: LAW_FIRM_STEP2_VALIDATION_RULES[name] });
    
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
    const validationErrors = validateForm(formData, LAW_FIRM_STEP2_VALIDATION_RULES);
    
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setIsSubmitting(false);
      return;
    }
    
    // Save data to parent state before moving to next step
    setLawFirmData(prev => ({
      ...prev,
      ...formData
    }));
    
    setErrors({});
    if (onNext) onNext();
    setIsSubmitting(false);
  };

  return (
    <div>
      <h2 className="signup-heading" style={{ textAlign: 'center', marginBottom: 4 }}>Law Firm Details</h2>
      <p className="signup-desc" style={{ textAlign: 'center', marginBottom: 24, color: '#3b4252', fontWeight: 500 }}>
        Enter your law firm's details to continue registration and unlock advanced features.
      </p>
      
      <form onSubmit={handleSubmit} className="signup-form-main">
        {/* Firm Name */}
        <div>
          <label className="signup-label-main">Firm Name <span style={{color:'red'}}>*</span></label>
          <input
            className={`signup-input-main ${errors.firmName ? 'signup-input-error' : ''}`}
            type="text"
            name="firmName"
            value={formData.firmName}
            onChange={handleInputChange}
            onBlur={handleBlur}
            placeholder="Enter your law firm name"
            required
          />
          {errors.firmName && <div className="signup-error-main">{errors.firmName}</div>}
        </div>
        
        <div>
          <label className="signup-label-main">Firm Address <span style={{color:'red'}}>*</span></label>
          <input 
            className={`signup-input-main ${errors.firmAddress ? 'signup-input-error' : ''}`}
            type="text" 
            name="firmAddress"
            value={formData.firmAddress} 
            onChange={handleInputChange}
            onBlur={handleBlur}
            required 
            placeholder="Enter complete firm address"
          />
          {errors.firmAddress && <div className="signup-error-main">{errors.firmAddress}</div>}
        </div>
        
        <div>
          <label className="signup-label-main">Firm Registration Number <span style={{color:'red'}}>*</span></label>
          <input 
            className={`signup-input-main ${errors.regNumber ? 'signup-input-error' : ''}`}
            type="text" 
            name="regNumber"
            value={formData.regNumber} 
            onChange={handleInputChange}
            onBlur={handleBlur}
            required 
            placeholder="Enter firm registration number"
          />
          {errors.regNumber && <div className="signup-error-main">{errors.regNumber}</div>}
        </div>
        
        <div>
          <label className="signup-label-main">City / State <span style={{color:'red'}}>*</span></label>
          <CityStateDropdown
            value={formData.cityState}
            onChange={handleInputChange}
            onBlur={handleBlur}
            error={errors.cityState}
          />
          {errors.cityState && <div className="signup-error-main">{errors.cityState}</div>}
        </div>
        
        <div>
          <label className="signup-label-main">Website / LinkedIn (optional)</label>
          <input 
            className={`signup-input-main ${errors.website ? 'signup-input-error' : ''}`}
            type="text" 
            name="website"
            value={formData.website} 
            onChange={handleInputChange}
            onBlur={handleBlur}
            placeholder="https://www.yourfirm.com"
          />
          {errors.website && <div className="signup-error-main">{errors.website}</div>}
        </div>
        
        <button 
          type="submit" 
          className="btn btn-primary btn-large"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Validating...' : 'Next'}
        </button>
      </form>
    </div>
  );
};

export default SignupLawFirmStep2; 