// src/pages/admin/SignupLawyer.jsx

import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/client/AuthContext';
import '../../styles/pages/SignupGlobal.css';
import {
    LAWYER_REGISTRATION_VALIDATION_RULES,
    LAWYER_STEP2_VALIDATION_RULES,
    validateForm
} from '../../utils/validation';
import SignupLawyerStep1 from './SignupLawyerStep1';
import SignupLawyerStep2 from './SignupLawyerStep2';

// Global variable to store error message
let globalError = '';

const initialStep1 = {
  fullName: '',
  email: '',
  phone: '',
  password: '',
  confirmPassword: '',
  userType: 'attorney',
};

const initialStep2 = {
  barId: '',
  years: '',
  specialization: '',
  cityState: '',
  idProof: null,
};

const SignupLawyer = ({ onSuccess, googlePrefill }) => {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({ ...initialStep1, ...initialStep2 });
  const [errors, setErrors] = useState({});
  const [generalError, setGeneralError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const errorRef = useRef('');
  const [forceUpdate, setForceUpdate] = useState(0);

  // Watch for Google prefill data
  useEffect(() => {
    if (googlePrefill) {
      setFormData(prev => ({
        ...prev,
        fullName: googlePrefill.fullName || prev.fullName,
        email: googlePrefill.email || prev.email
      }));
    }
  }, [googlePrefill]);

  const handleNext = () => {
    const validationErrors = validateForm(formData, LAWYER_REGISTRATION_VALIDATION_RULES);
    if (Object.keys(validationErrors).length) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});
    setStep(2);
  };

  const handleSubmit = async () => {
    // Step-2 validation
    const validationErrors = validateForm(formData, LAWYER_STEP2_VALIDATION_RULES);
    if (Object.keys(validationErrors).length) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      // Split fullName into firstName & lastName (fallback to firstName)
      const parts = formData.fullName.trim().split(/\s+/);
      const firstName = parts[0];
      const lastName = parts.length > 1 ? parts.slice(1).join(' ') : parts[0];

      // Build FormData
      const payload = new FormData();
      payload.append('firstName', firstName);
      payload.append('lastName', lastName);
      payload.append('email', formData.email);
      payload.append('password', formData.password);
      payload.append('userType', 'attorney');
      payload.append('contact_phone', formData.phone); // correct field name
      payload.append('barNumber', formData.barId); // correct field name
      payload.append('yearsOfExperience', formData.years); // correct field name
      payload.append('specialties', JSON.stringify([formData.specialization])); // correct type
      if (formData.idProof) {
        payload.append('idProof', formData.idProof);
      }

      await signup(payload);
      if (onSuccess) {
        onSuccess();
      } else {
        navigate('/attorney-dashboard');
      }
      console.log('[SignupLawyer] Registration successful');
    } catch (error) {
      // Handle different types of errors
      let errorMessage = 'Registration failed. Please try again.';
      
      // Check multiple possible error message locations
      const errorMsg = error.message || 
                      error.response?.data?.message || 
                      error.data?.message ||
                      error.originalError?.response?.data?.message ||
                      error.response?.data?.error || 
                      error.response?.data?.msg ||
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
      const form = document.querySelector('.signup-form-main');
      if (form) {
        form.insertBefore(errorDiv, form.firstChild);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      {step === 1 ? (
        <SignupLawyerStep1
          formData={formData}
          setFormData={setFormData}
          errors={errors}
          setErrors={setErrors}
          isSubmitting={isSubmitting}
          showPassword={showPassword}
          setShowPassword={setShowPassword}
          showConfirmPassword={showConfirmPassword}
          setShowConfirmPassword={setShowConfirmPassword}
          onNext={handleNext}
        />
      ) : (
        <SignupLawyerStep2
          formData={formData}
          setFormData={setFormData}
          errors={errors}
          setErrors={setErrors}
          isSubmitting={isSubmitting}
          onSubmit={handleSubmit}
          onBack={() => setStep(1)}
        />
      )}
      
      {/* General Error Display */}
      {(globalError || errorRef.current || generalError) && (
        <div className="signup-error-main" style={{ 
          textAlign: 'center', 
          marginTop: 16, 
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
    </>
  );
};

export default SignupLawyer;
