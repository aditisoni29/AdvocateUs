import React, { useState } from 'react';
import '../../styles/pages/SignupGlobal.css'; 
import { validateForm, LAW_FIRM_STEP3_VALIDATION_RULES } from '../../utils/validation';

const specializations = [
  'Criminal', 'Civil', 'Corporate', 'Family', 'Tax', 'Intellectual Property', 'Other'
];

const SignupLawFirmStep3 = ({ onBack }) => {
  const [formData, setFormData] = useState({
    barId: '',
    years: '',
    specialization: '',
    profilePic: null
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleInputChange = (e) => {
    const { name, value, type, files } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'file' ? files[0] : value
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
    const fieldErrors = validateForm({ [name]: formData[name] }, { [name]: LAW_FIRM_STEP3_VALIDATION_RULES[name] });
    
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
    const validationErrors = validateForm(formData, LAW_FIRM_STEP3_VALIDATION_RULES);
    
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setIsSubmitting(false);
      return;
    }
    
    setErrors({});
    setSuccess(true);
    // TODO: Implement actual signup logic
    console.log('Law firm step 3 registration with:', formData);
    setIsSubmitting(false);
  };

  return (
    <div>
      <h2 className="signup-heading" style={{ textAlign: 'center', marginBottom: 4 }}>Law Firm Admin Setup</h2>
      <p className="signup-desc" style={{ textAlign: 'center', marginBottom: 24, color: '#3b4252', fontWeight: 500 }}>
        Set up your law firm admin profile to complete registration and start managing your team.
      </p>
      
      <form onSubmit={handleSubmit} className="signup-form-main">
        <div>
          <label className="signup-label-main">Bar Council ID <span style={{color:'red'}}>*</span></label>
          <input 
            className={`signup-input-main ${errors.barId ? 'signup-input-error' : ''}`}
            type="text" 
            name="barId"
            value={formData.barId} 
            onChange={handleInputChange}
            onBlur={handleBlur}
            required 
            placeholder="Enter your Bar Council ID"
          />
          {errors.barId && <div className="signup-error-main">{errors.barId}</div>}
        </div>
        
        <div>
          <label className="signup-label-main">Years of Experience <span style={{color:'red'}}>*</span></label>
          <input 
            className={`signup-input-main ${errors.years ? 'signup-input-error' : ''}`}
            type="number" 
            name="years"
            min="0" 
            max="50"
            value={formData.years} 
            onChange={handleInputChange}
            onBlur={handleBlur}
            required 
            placeholder="Enter years of experience"
          />
          {errors.years && <div className="signup-error-main">{errors.years}</div>}
        </div>
        
        <div>
          <label className="signup-label-main">Specialization <span style={{color:'red'}}>*</span></label>
          <select 
            className={`signup-input-main ${errors.specialization ? 'signup-input-error' : ''}`}
            name="specialization"
            value={formData.specialization} 
            onChange={handleInputChange}
            onBlur={handleBlur}
            required
          >
            <option value="">Select specialization</option>
            {specializations.map(spec => <option key={spec} value={spec}>{spec}</option>)}
          </select>
          {errors.specialization && <div className="signup-error-main">{errors.specialization}</div>}
        </div>
        
        <div>
          <label className="signup-label-main">Upload Profile Picture (optional)</label>
          <input 
            className="signup-input-main"
            type="file" 
            name="profilePic"
            accept="image/*" 
            onChange={handleInputChange}
          />
        </div>
        
        <button 
          type="submit" 
          className="btn btn-primary btn-large"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Creating Account...' : 'Sign Up'}
        </button>
      </form>
      
      {success && (
        <div className="signup-success-main">
          Signup successful! Proceeding to dashboard...
        </div>
      )}
    </div>
  );
};

export default SignupLawFirmStep3; 