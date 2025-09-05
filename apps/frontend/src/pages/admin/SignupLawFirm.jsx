import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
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
  years: '',
  specialization: '',
  barIdFile: null,
  idProof: null,
};

const SignupLawFirm = (props) => {
  const { accountType } = useParams();
  const { signup } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
  // Step 1 fields
  fullName: '',
  email: '',
  phone: '',
  password: '',
  confirmPassword: '',
  userType: 'firm',
  // Step 2 fields
  firmName: '',
  firmAddress: '',
  regNumber: '',
  cityState: '',
  website: '',
  // Step 3 fields
  years: '',
  specialization: '',
  barIdFile: null,
  idProof: null,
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

payload.append('yearsOfExperience', formData.years);
payload.append('practiceAreas', JSON.stringify([formData.specialization]));

// Add both files
if (formData.barIdFile) {
  payload.append('barIdFile', formData.barIdFile);  // Bar Council ID file
}
if (formData.idProof) {
  payload.append('idProof', formData.idProof);      // ID Proof file
}
      const user = await signup(payload); // get user from signup
      // Redirect based on role
      if (user.role === 'lawfirm' || user.role === 'firm') {
        navigate('/lawfirm-dashboard');
      } else if (user.role === 'lawyer' || user.role === 'attorney') {
        navigate('/attorney-dashboard');
      } else if (user.role === 'client') {
        navigate('/dashboard');
      } else if (user.role === 'employee') {
        navigate('/employee-dashboard');
      } else {
        navigate('/');
      }
      console.log('[SignupLawFirm] Registration successful');
    } catch (err) {
      setErrors({ general: err.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      const response = await fetch('http://localhost:5001/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          token: credentialResponse.credential,
          accountType: accountType || 'lawfirm'
        })
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Google authentication failed');
      }
      const data = await response.json();
      localStorage.setItem('token', data.token);
      localStorage.setItem('userData', JSON.stringify(data.user));
      const role = data.user?.role;
      if (role === 'lawfirm' || role === 'firm') {
        navigate('/lawfirm-dashboard', { replace: true });
      } else if (role === 'lawyer' || role === 'attorney') {
        navigate('/attorney-dashboard', { replace: true });
      } else if (role === 'client') {
        navigate('/dashboard', { replace: true });
      } else if (role === 'employee') {
        navigate('/employee-dashboard', { replace: true });
      } else {
        navigate('/', { replace: true });
      }
    } catch (error) {
      alert(error.message || 'Google authentication failed. Please try again.');
    }
  };

  console.log('=== PARENT COMPONENT DEBUG ===');
console.log('Current step:', step);
console.log('handleFinalSubmit type:', typeof handleFinalSubmit);
console.log('handleFinalSubmit exists:', !!handleFinalSubmit);
console.log('handleBack type:', typeof handleBack);
console.log('formData:', formData);
console.log('==============================');

  return (
    <div>
      {/* Google OAuth Button */}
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
    formData={formData}          // ← Changed
    setFormData={setFormData}    // ← Changed
    errors={errors}
    setErrors={setErrors}
    isSubmitting={isSubmitting}
  />
)}
{step === 3 && (
  <SignupLawFirmStep3
    onBack={handleBack}
    onSubmit={handleFinalSubmit}
    formData={formData}          // ← Changed
    setFormData={setFormData}    // ← Changed
    errors={errors}
    setErrors={setErrors}
    isSubmitting={isSubmitting}
  />
)}   {errors.general && (
        <div className="signup-error-main" style={{ textAlign: 'center', marginBottom: 12 }}>
          {errors.general}
        </div>
      )}
    </div>
  );
};

export default SignupLawFirm;