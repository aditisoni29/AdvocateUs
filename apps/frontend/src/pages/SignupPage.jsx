import React, { useState } from 'react';
import { GoogleLogin } from '@react-oauth/google';
import SignupClient from './pages/client/SignupClient'; 
import SignupLawyerStep1 from './pages/attorney/SignupLawyerStep1'; 
import SignupLawyerStep2 from './pages/attorney/SignupLawyerStep2';
import SignupLawFirmStep1 from './pages/admin/SignupLawFirmStep1'; 
import SignupLawFirmStep2 from './pages/admin/SignupLawFirmStep2';
import SignupLawFirmStep3 from './pages/admin/SignupLawFirmStep3';


import './styles/pages/SignupGlobal.css'; 
// import './pages/Signup.css';

const roleOptions = [
  { value: 'client', label: 'Client' },
  { value: 'lawyer', label: 'Lawyer/Attorney' },
  { value: 'lawfirm', label: 'Law Firm' },
];

const SignupPage = () => {
  const [role, setRole] = useState('client');
  // Step state for multi-step flows
  const [lawyerStep, setLawyerStep] = useState(1);
  const [lawFirmStep, setLawFirmStep] = useState(1);

  // Reset steps if role changes
  const handleRoleChange = (selectedRole) => {
    setRole(selectedRole);
    setLawyerStep(1);
    setLawFirmStep(1);
  };

  // Render the correct form based on role and step
  let formContent = null;
  if (role === 'client') {
    formContent = <SignupClient />;
  } else if (role === 'lawyer') {
    if (lawyerStep === 1) {
      formContent = <SignupLawyerStep1 onNext={() => setLawyerStep(2)} />;
    } else {
      formContent = <SignupLawyerStep2 onBack={() => setLawyerStep(1)} />;
    }
  } else if (role === 'lawfirm') {
    if (lawFirmStep === 1) {
      formContent = <SignupLawFirmStep1 onNext={() => setLawFirmStep(2)} />;
    } else if (lawFirmStep === 2) {
      formContent = <SignupLawFirmStep2 onNext={() => setLawFirmStep(3)} onBack={() => setLawFirmStep(1)} />;
    } else {
      formContent = <SignupLawFirmStep3 onBack={() => setLawFirmStep(2)} />;
    }
  }

  // Card styles
  const cardContainerStyle = {
    display: 'flex',
    gap: '1rem',
    marginTop: 4,
    marginBottom: 16,
  };
  const cardStyle = (selected) => ({
    padding: '1rem 2rem',
    border: `2px solid ${selected ? '#2563eb' : '#ccc'}`,
    borderRadius: 8,
    cursor: 'pointer',
    background: selected ? '#f4f8ff' : '#fff',
    color: selected ? '#2563eb' : '#222',
    fontWeight: 500,
    boxShadow: selected ? '0 0 8px #2563eb33' : 'none',
    transition: 'border-color 0.2s, box-shadow 0.2s',
  });

  return (
    <div className="signup-split-container">
      <div className="signup-split-left">
        <div className="signup-form-outer-center">
          <div style={{ marginBottom: 24 }}>
            <label className="signup-label-main" htmlFor="role-select" style={{ fontWeight: 600 }}>Role</label>
            <div style={cardContainerStyle}>
              {roleOptions.map(opt => (
                <div
                  key={opt.value}
                  style={cardStyle(role === opt.value)}
                  onClick={() => handleRoleChange(opt.value)}
                  tabIndex={0}
                  role="button"
                  aria-pressed={role === opt.value}
                >
                  {opt.label}
                </div>
              ))}
            </div>
          </div>
          {/* Step indicator for multi-step roles */}
          {role === "lawyer" && (
            <div style={{ marginBottom: 16, fontWeight: 500 }}>
              Step {lawyerStep} of 2
            </div>
          )}
          {role === "lawfirm" && (
            <div style={{ marginBottom: 16, fontWeight: 500 }}>
              Step {lawFirmStep} of 3
            </div>
          )}
          {formContent}
          {/* Social sign-in buttons for all roles - now at the bottom */}
          <div style={{ width: '100%', margin: '24px 0 0 0' }}>
            <GoogleLogin
              onSuccess={credentialResponse => {
                console.log('Google credential:', credentialResponse);
                // TODO: Send credentialResponse.credential to backend for signup/login
              }}
              onError={() => {
                console.log('Google Sign In Failed');
              }}
              width="100%"
            />
            <button type="button" className="signup-btn-main" style={{ width: '100%', background: '#f4f8ff', color: '#2563eb', border: '1.5px solid #3b82f6', marginTop: 8 }} disabled>
              Sign up with Apple (Coming Soon)
            </button>
          </div>
          <div className="signup-login-link">
            Already have an account? <a href="/loginPage">Sign in</a>
          </div>
        </div>
      </div>
      <div className="signup-split-right" style={{ backgroundImage: 'url(/signup%20image.jpg)', backgroundSize: 'cover', backgroundPosition: 'center' }}>
        <div className="signup-split-overlay" style={{ background: 'rgba(30, 41, 59, 0.32)', color: '#fff', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
          <h2 style={{ color: '#fff', textShadow: '0 2px 8px rgba(0,0,0,0.35)' }}>Welcome to AdvocateUS Law Firm Portal</h2>
          <p style={{ color: '#fff', textShadow: '0 2px 8px rgba(0,0,0,0.35)' }}>Register as a client, lawyer, or law firm to access your personalized legal dashboard and services.</p>
        </div>
      </div>
    </div>
  );
};

export default SignupPage; 
