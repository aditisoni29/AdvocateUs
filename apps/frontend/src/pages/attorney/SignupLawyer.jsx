// src/pages/admin/SignupLawyer.jsx

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/client/AuthContext';
import {
    LAWYER_REGISTRATION_VALIDATION_RULES,
    LAWYER_STEP2_VALIDATION_RULES,
    validateForm
} from '../../utils/validation';
import SignupLawyerStep1 from './SignupLawyerStep1';
import SignupLawyerStep2 from './SignupLawyerStep2';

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
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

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
      setErrors({ general: error.message });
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
    </>
  );
};

export default SignupLawyer;
