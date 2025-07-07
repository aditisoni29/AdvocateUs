import React, { useState } from 'react';
import '../../styles/pages/SignupGlobal.css';
import { validateForm, LAWYER_STEP2_VALIDATION_RULES } from '../../utils/validation';

const specializations = [
  'Criminal', 'Civil', 'Corporate', 'Family', 'Tax', 'Intellectual Property', 'Other'
];

const SignupLawyerStep2 = () => {
  const [formData, setFormData] = useState({
    barId: '',
    years: '',
    specialization: '',
    cityState: '',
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
    const fieldErrors = validateForm({ [name]: formData[name] }, { [name]: LAWYER_STEP2_VALIDATION_RULES[name] });
    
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
    const validationErrors = validateForm(formData, LAWYER_STEP2_VALIDATION_RULES);
    
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setIsSubmitting(false);
      return;
    }
    
    setErrors({});
    setSuccess(true);
    // TODO: Implement actual signup logic
    console.log('Lawyer step 2 registration with:', formData);
    setIsSubmitting(false);
  };

  return (
    <div className="signup-form-outer-center">
      <div className="signup-form-wrapper">
        <h2 className="signup-heading" style={{ textAlign: 'center', marginBottom: 8, fontWeight: 700, fontSize: 28 }}>Lawyer/Attorney Registration - Step 2</h2>
        <p className="signup-desc" style={{ textAlign: 'center', marginBottom: 24, color: '#6b7280', fontWeight: 500, fontSize: 16 }}>
          Enter your professional details to complete your registration.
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
            <label className="signup-label-main">City / State <span style={{color:'red'}}>*</span></label>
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
            style={{ marginTop: 16 }}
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
    </div>
  );
};

export default SignupLawyerStep2; 