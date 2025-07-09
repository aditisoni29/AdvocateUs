import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/client/AuthContext';
import { LAWYER_REGISTRATION_VALIDATION_RULES, LAWYER_STEP2_VALIDATION_RULES, validateForm } from '../../utils/validation';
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

const SignupLawyer = ({ onSuccess }) => {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({ ...initialStep1, ...initialStep2 });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleNext = () => {
    // Validate step 1 fields
    const validationErrors = validateForm(formData, LAWYER_REGISTRATION_VALIDATION_RULES);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});
    setStep(2);
  };

  const handleSubmit = async () => {
    console.log('[SignupLawyer] handleSubmit called');
    // Validate step 2 fields
    const validationErrors = validateForm(formData, LAWYER_STEP2_VALIDATION_RULES);
    console.log('[SignupLawyer] validationErrors:', validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      console.log('[SignupLawyer] Validation failed, not submitting');
      return;
    }
    setErrors({});
    setIsSubmitting(true);
    try {
      // Map frontend fields to backend fields
      const [firstName, ...lastNameArr] = formData.fullName.trim().split(' ');
      const lastName = lastNameArr.join(' ');
      const payload = new FormData();
      payload.append('firstName', firstName);
      payload.append('lastName', lastName);
      payload.append('email', formData.email);
      payload.append('password', formData.password);
      payload.append('userType', 'attorney');
      payload.append('contact_phone', formData.phone);
      payload.append('barNumber', formData.barId);
      payload.append('yearsOfExperience', formData.years);
      payload.append('specialties', formData.specialization ? JSON.stringify([formData.specialization]) : '');
      payload.append('mainOfficeLocation', formData.cityState);
      payload.append('Fullname', formData.fullName);
      // Removed avatar, now using idProof only
      if (formData.idProof) {
        payload.append('idProof', formData.idProof);
      }
      console.log('[SignupLawyer] Submitting payload:', Object.fromEntries(payload.entries()));
      await signup(payload);
      if (onSuccess) {
        onSuccess();
      } else {
        navigate('/attorney-dashboard');
      }
      console.log('[SignupLawyer] Registration successful');
    } catch (error) {
      console.error('[SignupLawyer] Registration error:', error);
      // error handled in context
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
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
        />
      )}
    </div>
  );
};

export default SignupLawyer; 