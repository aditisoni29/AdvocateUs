import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import SignupClient from './client/SignupClient'; 
import SignupLawyerStep1 from './attorney/SignupLawyerStep1'; 
import SignupLawyerStep2 from './attorney/SignupLawyerStep2';
import SignupLawFirmStep1 from './admin/SignupLawFirmStep1'; 
import SignupLawFirmStep2 from './admin/SignupLawFirmStep2';
import SignupLawFirmStep3 from './admin/SignupLawFirmStep3';


import '../styles/pages/SignupGlobal.css'; 
// import './pages/Signup.css';

// SignupPage now gets accountType from URL parameters
const SignupPage = () => {
  const { accountType } = useParams();
  const navigate = useNavigate();
  
  // Step state for multi-step flows (Lawyer, Law Firm)
  const [lawyerStep, setLawyerStep] = useState(1);
  const [lawFirmStep, setLawFirmStep] = useState(1);

  // Reset steps if the accountType changes
  useEffect(() => {
    setLawyerStep(1);
    setLawFirmStep(1);
  }, [accountType]);

  // Handle back to type selection
  const handleBackToTypeSelection = () => {
    navigate('/signup');
  };

  let formContent = null;
  let progressIndicator = null;
  let pageTitle = "Create Your Account"; // Default title

  // Dynamically render the form based on the received accountType prop
  switch (accountType) {
    case 'client':
      formContent = <SignupClient />;
      pageTitle = "Create Your User Account";
      break;
    case 'lawyer':
      if (lawyerStep === 1) {
        formContent = <SignupLawyerStep1 onNext={() => setLawyerStep(2)} />;
        progressIndicator = "Step 1 of 2";
      } else {
        formContent = <SignupLawyerStep2 onBack={() => setLawyerStep(1)} />;
        progressIndicator = "Step 2 of 2";
      }
      pageTitle = "Create Your Admin Account (Attorney/Lawyer)";
      break;
    case 'lawfirm':
      if (lawFirmStep === 1) {
        formContent = <SignupLawFirmStep1 onNext={() => setLawFirmStep(2)} />;
        progressIndicator = "Step 1 of 3";
      } else if (lawFirmStep === 2) {
        formContent = <SignupLawFirmStep2 onNext={() => setLawFirmStep(3)} onBack={() => setLawFirmStep(1)} />;
        progressIndicator = "Step 2 of 3";
      } else {
        formContent = <SignupLawFirmStep3 onBack={() => setLawFirmStep(2)} />;
        progressIndicator = "Step 3 of 3";
      }
      pageTitle = "Create Your Business Account (Law Firm)";
      break;
    default:
      // This case should ideally not be reached if SignupUserType.jsx is working correctly
      formContent = <p>No account type selected. Please go back and select one.</p>;
      break;
  }

  // Card styles are no longer needed here as type selection is on a different page
  // const cardContainerStyle = {...};
  // const cardStyle = (selected) => ({...});

  return (
    <div className="signup-split-container">
      <div className="signup-split-left">
        <div className="signup-form-outer-center">
          {/* Dynamically updated page title */}
          <h2 className="signup-heading">{pageTitle}</h2>

          {/* Step indicator for multi-step roles */}
          {progressIndicator && (
            <div style={{ marginBottom: 16, fontWeight: 500 }}>
              {progressIndicator}
            </div>
          )}

          {formContent}

          {/* Back to Account Type button */}
          <div style={{ marginTop: '24px', textAlign: 'center' }}>
            <button
              type="button"
              className="signup-btn-main"
              style={{ background: '#f0f0f0', color: '#333', border: '1px solid #ccc', marginRight: '10px' }}
              onClick={handleBackToTypeSelection}
            >
              Back to Account Type
            </button>
          </div>

          {/* Social sign-in buttons for all roles */}
          <div style={{ width: '100%', margin: '24px 0 0 0' }}>
            <GoogleLogin
              onSuccess={credentialResponse => {
                console.log('Google credential:', credentialResponse);
                // TODO: Send credentialResponse.credential to backend for signup/login
                // On successful signup, provide clear feedback (e.g., "Account created! Redirecting...")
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
