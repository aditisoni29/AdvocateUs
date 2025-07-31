import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/client/AuthContext';
import SignupLawFirmStep1 from './SignupLawFirmStep1';
import SignupLawFirmStep2 from './SignupLawFirmStep2';
import SignupLawFirmStep3 from './SignupLawFirmStep3';

const initialStep1 = {
  fullName: '',
  email: '',
  phone: '',
  password: '',
  confirmPassword: '',
  userType: 'firm',
};

const initialStep2 = {
  firmName: '',
  firmAddress: '',
  regNumber: '',
  cityState: '',
  website: '',
};

const initialStep3 = {
  barId: '',
  years: '',
  specialization: '',
  profilePic: null,
};

const SignupLawFirm = () => {
  const { signup } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    ...initialStep1,
    ...initialStep2,
    ...initialStep3,
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Step navigation
  const handleNext = () => setStep(s => s + 1);
  const handleBack = () => setStep(s => s - 1);

  // Final submit
  const handleFinalSubmit = async () => {
    setIsSubmitting(true);
    setErrors({});
    try {
      const parts = formData.fullName.trim().split(/\s+/);
      const firstName = parts[0];
      const lastName = parts.length > 1 ? parts.slice(1).join(' ') : parts[0];

      const payload = new FormData();
      payload.append('firstName', firstName);
      payload.append('lastName', lastName);
      payload.append('email', formData.email);
      payload.append('password', formData.password);
      payload.append('userType', 'firm');
      payload.append('contact_phone', formData.phone);

      payload.append('firmName', formData.firmName);
      payload.append('firmAddress', formData.firmAddress);
      payload.append('regNumber', formData.regNumber);
      payload.append('cityState', formData.cityState);
      if (formData.website) payload.append('website', formData.website);

      payload.append('barNumber', formData.barId);
      payload.append('yearsOfExperience', formData.years);
      payload.append('practiceAreas', JSON.stringify([formData.specialization]));
      if (formData.profilePic) payload.append('profilePic', formData.profilePic);

      await signup(payload);
      navigate('/login');
    } catch (err) {
      setErrors({ general: err.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      {step === 1 && (
        <SignupLawFirmStep1
          onNext={handleNext}
          formData={formData}
          setFormData={setFormData}
          errors={errors}
          setErrors={setErrors}
          isSubmitting={isSubmitting}
          setIsSubmitting={setIsSubmitting}
        />
      )}
      {step === 2 && (
        <SignupLawFirmStep2
          onNext={handleNext}
          onBack={handleBack}
          lawFirmData={formData}
          setLawFirmData={setFormData}
          errors={errors}
          setErrors={setErrors}
          isSubmitting={isSubmitting}
        />
      )}
      {step === 3 && (
        <SignupLawFirmStep3
          onBack={handleBack}
          onSubmit={handleFinalSubmit}
          lawFirmData={formData}
          setLawFirmData={setFormData}
          errors={errors}
          setErrors={setErrors}
          isSubmitting={isSubmitting}
        />
      )}
      {errors.general && (
        <div className="signup-error-main" style={{ textAlign: 'center', marginBottom: 12 }}>
          {errors.general}
        </div>
      )}
    </div>
  );
};

export default SignupLawFirm;