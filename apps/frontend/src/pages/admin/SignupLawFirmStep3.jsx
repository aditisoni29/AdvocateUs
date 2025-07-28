
// src/pages/admin/SignupLawFirmStep3.jsx

import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/client/AuthContext';
import '../../styles/pages/SignupGlobal.css';
import { LAW_FIRM_STEP3_VALIDATION_RULES, validateForm } from '../../utils/validation';

// Global variable to store error message
let globalError = '';

const specializations = [
  'Criminal', 'Civil', 'Corporate', 'Family', 'Tax', 'Intellectual Property', 'Other'
];

const SignupLawFirmStep3 = ({ lawFirmData, setLawFirmData, onSuccess, onBack }) => {
  const { signup, login } = useAuth();
  const [formData, setFormData] = useState({
    firmName: lawFirmData.firmName || '',
    address: lawFirmData.address || '',
    city: lawFirmData.city || '',
    state: lawFirmData.state || '',
    zipCode: lawFirmData.zipCode || '',
    website: lawFirmData.website || '',
    description: lawFirmData.description || ''
  });
  const [errors, setErrors] = useState({});
  const [generalError, setGeneralError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const errorRef = useRef('');
  const [forceUpdate, setForceUpdate] = useState(0);
  const formRef = useRef(null);
  const navigate                    = useNavigate();

  // Force re-render when error states change
  useEffect(() => {
    // Error states changed - component will re-render
    console.log('🔍 Law Firm Form Debug - useEffect triggered');
    console.log('🔍 Form ref current:', formRef.current);
    console.log('🔍 Form element exists:', !!formRef.current);
  }, [globalError, generalError, forceUpdate]);

  // Debug form ref on mount
  useEffect(() => {
    console.log('🔍 Law Firm Form Debug - Component mounted');
    console.log('🔍 Form ref current:', formRef.current);
  }, []);

  const handleInputChange = (e) => {
    const { name, value, type, files } = e.target;
    setLawFirmData(prev => ({
      ...prev,
      [name]: type === 'file' ? files[0] : value
    }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  const handleBlur = (e) => {
    const allErrors = validateForm(
      { [e.target.name]: lawFirmData[e.target.name] },
      { [e.target.name]: LAW_FIRM_STEP3_VALIDATION_RULES[e.target.name] }
    );
    if (allErrors[e.target.name]) {
      setErrors(prev => ({ ...prev, [e.target.name]: allErrors[e.target.name] }));
    } else {
      setErrors(prev => {
        const c = { ...prev };
        delete c[e.target.name];
        return c;
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Clear only field-specific errors, not general errors
    setErrors(prev => {
      const newErrors = { ...prev };
      // Remove field-specific errors but keep general error
      Object.keys(newErrors).forEach(key => {
        if (key !== 'general') {
          delete newErrors[key];
        }
      });
      return newErrors;
    });

    // run full-step3 validation
    const validationErrors = validateForm(lawFirmData, LAW_FIRM_STEP3_VALIDATION_RULES);
    if (Object.keys(validationErrors).length) {
      setErrors(validationErrors);
      setIsSubmitting(false);
      return;
    }

    // Build JSON payload for backend
    const [firstName, ...lastArr] = (lawFirmData.fullName || '').trim().split(' ');
    const lastName = lastArr.join(' ');
    const payload = {
      fullName: lawFirmData.fullName,
      email: lawFirmData.email,
      phone: lawFirmData.phone,
      password: lawFirmData.password,
      firmName: lawFirmData.firmName,
      firmAddress: lawFirmData.firmAddress,
      regNumber: lawFirmData.regNumber,
      cityState: lawFirmData.cityState,
      barId: lawFirmData.barId, // Backend expects barId, not barNumber
      years: lawFirmData.years, // Backend expects years, not yearsOfExperience
      specialization: lawFirmData.specialization, // Backend expects specialization, not specialties
      website: lawFirmData.website || '',
      userType: 'firm'
    };

    // Debug: Log what's being sent
    console.log('🔍 SignupLawFirmStep3: lawFirmData being sent:', lawFirmData);
    console.log('🔍 SignupLawFirmStep3: userType in data:', lawFirmData.userType);

    try {
      // Use the signup function from useAuth which handles CSRF tokens properly
      await signup(payload);
      setSuccessMsg('Law firm registered successfully! Logging you in...');
      try {
        // Attempt to log in the user automatically
        await login(lawFirmData.email, lawFirmData.password);
        // Use onSuccess prop instead of direct navigation
        if (onSuccess) {
          onSuccess();
        } else {
          navigate('/admin-dashboard', { replace: true });
        }
      } catch (loginErr) {
        setErrors({ general: 'Signup succeeded, but auto-login failed. Please log in manually.' });
      }
    } catch (err) {
      // Handle different types of errors
      let errorMessage = 'Registration failed. Please try again.';
      
      // Check multiple possible error message locations
      const errorMsg = err.message || 
                      err.response?.data?.message || 
                      err.data?.message ||
                      err.originalError?.response?.data?.message ||
                      err.response?.data?.error || 
                      err.response?.data?.msg ||
                      '';
      
      if (errorMsg) {
        // Check for various duplicate email error patterns
        if (errorMsg.toLowerCase().includes('duplicate') || 
            errorMsg.toLowerCase().includes('already exists') ||
            errorMsg.toLowerCase().includes('email already') ||
            errorMsg.toLowerCase().includes('email already registered') ||
            errorMsg.toLowerCase().includes('e11000') ||
            errorMsg.toLowerCase().includes('unique constraint') ||
            errorMsg.toLowerCase().includes('email is already')) {
          errorMessage = 'An account with this email already exists. Please sign in or use a different email.';
        } else if (errorMsg.toLowerCase().includes('validation')) {
          errorMessage = 'Please check your information and try again.';
        } else if (errorMsg.toLowerCase().includes('network') || errorMsg.toLowerCase().includes('connection')) {
          errorMessage = 'Network error. Please check your connection and try again.';
        } else if (errorMsg.toLowerCase().includes('firm') || errorMsg.toLowerCase().includes('firm name')) {
          errorMessage = 'Please provide a valid firm name.';
        } else if (errorMsg.toLowerCase().includes('bar') || errorMsg.toLowerCase().includes('bar number')) {
          errorMessage = 'Please provide a valid bar number.';
        } else if (errorMsg.toLowerCase().includes('phone') || errorMsg.toLowerCase().includes('contact')) {
          errorMessage = 'Please provide a valid phone number.';
        } else {
          errorMessage = errorMsg;
        }
      }
      
      // Store error in global variable for immediate access
      globalError = errorMessage;
      
      // Set ref and state for consistency
      errorRef.current = errorMessage;
      setGeneralError(errorMessage);
      setForceUpdate(prev => prev + 1);
      
      // Create error element and append it to the form immediately
      const errorDiv = document.createElement('div');
      errorDiv.className = 'signup-error-main';
      errorDiv.style.cssText = `
        text-align: center;
        margin-bottom: 16px;
        padding: 12px;
        background-color: #fef2f2;
        border: 1px solid #fecaca;
        border-radius: 8px;
        color: #dc2626;
        font-size: 14px;
        font-weight: bold;
      `;
      errorDiv.textContent = errorMessage;
      
      // Find the form and insert the error at the top
      const form = formRef.current;
      console.log('🔍 Law Firm Error Debug - Form ref:', !!form);
      console.log('🔍 Law Firm Error Debug - Form element:', form);
      if (form) {
        form.insertBefore(errorDiv, form.firstChild);
        console.log('🔍 Law Firm Error Debug - Error div inserted');
      } else {
        // If form not found, try querySelector as fallback
        const queryForm = document.querySelector('.signup-form-main');
        console.log('🔍 Law Firm Error Debug - QuerySelector form:', !!queryForm);
        if (queryForm) {
          queryForm.insertBefore(errorDiv, queryForm.firstChild);
          console.log('🔍 Law Firm Error Debug - Error div inserted via querySelector');
        } else {
          // If form not found, try again after a longer delay
          setTimeout(() => {
            const retryForm = formRef.current || document.querySelector('.signup-form-main');
            console.log('🔍 Law Firm Error Debug - Retry form ref:', !!retryForm);
            if (retryForm) {
              retryForm.insertBefore(errorDiv, retryForm.firstChild);
              console.log('🔍 Law Firm Error Debug - Error div inserted on retry');
            } else {
              console.log('🔍 Law Firm Error Debug - Form still not found after retry');
              // As a last resort, try to append to body
              document.body.appendChild(errorDiv);
              console.log('🔍 Law Firm Error Debug - Error div appended to body');
            }
          }, 500); // Increased timeout
        }
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <h2 className="signup-heading" style={{ textAlign: 'center', marginBottom: 4 }}>
        Law Firm Admin Setup
      </h2>
      <p className="signup-desc" style={{ textAlign: 'center', marginBottom: 24, color: '#3b4252', fontWeight: 500 }}>
        Set up your law firm admin profile to complete registration and start managing your team.
      </p>

      <form ref={formRef} onSubmit={handleSubmit} className="signup-form-main">
        {/* General Error Display */}
        {(globalError || errorRef.current || generalError) && (
          <div className="signup-error-main" style={{ 
            textAlign: 'center', 
            marginBottom: 16, 
            padding: '12px', 
            backgroundColor: '#fef2f2', 
            border: '1px solid #fecaca', 
            borderRadius: '8px',
            color: '#dc2626',
            fontSize: '14px',
            fontWeight: 'bold'
          }}>
            {globalError || errorRef.current || generalError}
          </div>
        )}
        {/* Bar Council ID */}
        <div>
          <label className="signup-label-main">
            Bar Council ID <span style={{ color: 'red' }}>*</span>
          </label>
          <input
            className={`signup-input-main ${errors.barId ? 'signup-input-error' : ''}`}
            type="text"
            name="barId"
            value={lawFirmData.barId}
            onChange={handleInputChange}
            onBlur={handleBlur}
            placeholder="Enter your Bar Council ID"
            required
          />
          {errors.barId && <div className="signup-error-main">{errors.barId}</div>}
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
            value={lawFirmData.years}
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
            value={lawFirmData.specialization}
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

        {/* ID Proof */}
        <div>
          <label className="signup-label-main">Upload ID Proof (optional)</label>
          <input
            className="signup-input-main"
            type="file"
            name="idProof"
            accept="image/*,.pdf"
            onChange={handleInputChange}
          />
        </div>

        {errors.general && (
          <div className="signup-error-main" style={{ textAlign: 'center', marginBottom: 12 }}>
            {errors.general}
          </div>
        )}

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
            {isSubmitting ? 'Creating Account…' : 'Sign Up'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default SignupLawFirmStep3;

