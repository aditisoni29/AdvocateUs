import React from 'react';
import '../../styles/pages/SignupGlobal.css';
import { LAWYER_STEP2_VALIDATION_RULES, validateForm } from '../../utils/validation';
import CityStateDropdown from '../../components/common/CityStateDropdown';

const specializations = [
  'Criminal', 'Civil', 'Corporate', 'Family', 'Tax', 'Intellectual Property', 'Other'
];

const SignupLawyerStep2 = ({ formData, setFormData, errors, setErrors, isSubmitting, onSubmit }) => {
  const handleInputChange = (e) => {
  const { name, value, type, files } = e.target;
  
  if (type === 'file') {
    setFormData(prev => ({
      ...prev,
      [name]: files[0]
    }));
  } else {
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  }

    // Real-time validation for non-file fields
    if (name !== 'barIdFile') {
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
    if (!LAWYER_STEP2_VALIDATION_RULES[name]) return;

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
    onSubmit();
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
            <label className="signup-label-main">Upload Bar Council ID <span style={{color:'red'}}>*</span></label>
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
            <CityStateDropdown
              value={formData.cityState}
              onChange={handleInputChange}
              onBlur={handleBlur}
              error={errors.cityState}
            />
            {errors.cityState && <div className="signup-error-main">{errors.cityState}</div>}
          </div>
          
          <div>
            <label className="signup-label-main">Upload Profile Picture <span style={{color:'red'}}>*</span></label>
            <input 
              className="signup-input-main"
              type="file" 
              name="idProof"
              accept="image/jpeg,image/png,application/pdf" 
              onChange={handleInputChange}
            />
            {errors.idProof && <div className="signup-error-main">{errors.idProof}</div>}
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
      </div>
    </div>
  );
};

export default SignupLawyerStep2;
