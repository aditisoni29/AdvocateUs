import React, { useState } from 'react';
import '../../styles/pages/SignupGlobal.css';
import { validateForm, LAW_FIRM_REGISTRATION_VALIDATION_RULES } from '../../utils/validation';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/client/AuthContext';

const LawFirmIcon = () => (
  <svg width="44" height="44" viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ display: 'block', margin: '0 auto 12px auto' }}>
    <rect x="6" y="18" width="32" height="18" rx="3" fill="#2563eb"/>
    <rect x="12" y="10" width="20" height="8" rx="2" fill="#3b82f6"/>
    <rect x="18" y="6" width="8" height="4" rx="1.5" fill="#60a5fa"/>
    <rect x="14" y="24" width="4" height="8" rx="1.5" fill="#fff"/>
    <rect x="26" y="24" width="4" height="8" rx="1.5" fill="#fff"/>
  </svg>
);

const SignupLawFirmStep1 = ({ onNext }) => {
  const { register } = useAuth();
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    userType: 'firm'
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const navigate = useNavigate();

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
    const fieldErrors = validateForm({ [name]: formData[name] }, { [name]: LAW_FIRM_REGISTRATION_VALIDATION_RULES[name] });
    
    if (fieldErrors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: fieldErrors[name]
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      console.log('Registration data:', formData);
      const response = await register(formData);
      console.log('Registration response:', response);
      alert('Registration successful! Please log in.');
      navigate('/login');
    } catch (error) {
      // ... existing error handling ...
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <LawFirmIcon />
      <h2 className="signup-heading" style={{ textAlign: 'center', marginBottom: 4 }}>Law Firm Registration</h2>
      <p className="signup-desc" style={{ textAlign: 'center', marginBottom: 24, color: '#3b4252', fontWeight: 500 }}>
        Register your law firm to access advanced legal management tools and collaborate securely with your team.
      </p>
      
      <form onSubmit={handleSubmit} className="signup-form-main">
        <div>
          <label className="signup-label-main">Contact Person's Full Name</label>
          <input 
            className={`signup-input-main ${errors.fullName ? 'signup-input-error' : ''}`}
            type="text" 
            name="fullName"
            value={formData.fullName} 
            onChange={handleInputChange}
            onBlur={handleBlur}
            required 
            placeholder="e.g. Jane Doe" 
          />
          {errors.fullName && <div className="signup-error-main">{errors.fullName}</div>}
        </div>
        
        <div>
          <label className="signup-label-main">Contact Email</label>
          <input 
            className={`signup-input-main ${errors.email ? 'signup-input-error' : ''}`}
            type="email" 
            name="email"
            value={formData.email} 
            onChange={handleInputChange}
            onBlur={handleBlur}
            required 
            placeholder="firm@email.com" 
          />
          {errors.email && <div className="signup-error-main">{errors.email}</div>}
        </div>
        
        <div>
          <label className="signup-label-main">Contact Phone</label>
          <input 
            className={`signup-input-main ${errors.phone ? 'signup-input-error' : ''}`}
            type="tel" 
            name="phone"
            value={formData.phone} 
            onChange={handleInputChange}
            onBlur={handleBlur}
            required 
            placeholder="+1 555 123 4567" 
          />
          {errors.phone && <div className="signup-error-main">{errors.phone}</div>}
        </div>
        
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
              required 
              placeholder="Password" 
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
                fontWeight: 600,
                cursor: 'pointer',
                fontSize: 14
              }}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>
          {errors.password && <div className="signup-error-main">{errors.password}</div>}
        </div>
        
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
              required 
              placeholder="Confirm Password" 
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
                fontWeight: 600,
                cursor: 'pointer',
                fontSize: 14
              }}
            >
              {showConfirmPassword ? 'Hide' : 'Show'}
            </button>
          </div>
          {errors.confirmPassword && <div className="signup-error-main">{errors.confirmPassword}</div>}
        </div>
        
        <button 
          type="submit" 
          className="btn btn-primary btn-large"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Next...' : 'Next: Firm Details'}
        </button>
      </form>
    </div>
  );
};

export default SignupLawFirmStep1; 