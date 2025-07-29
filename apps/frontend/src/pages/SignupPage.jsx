// src/pages/SignupPage.jsx
import { GoogleLogin } from '@react-oauth/google';
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import PublicNavbar from '../components/navbars/PublicNavbar';
import SignupLawFirmStep1 from './admin/SignupLawFirmStep1';
import SignupLawFirmStep2 from './admin/SignupLawFirmStep2';
import SignupLawFirmStep3 from './admin/SignupLawFirmStep3';
import SignupLawyer from './attorney/SignupLawyer';
import SignupClient from './client/SignupClient';

import '../styles/pages/SignupGlobal.css';

const SignupPage = () => {
  const { accountType } = useParams(); // "client" | "lawyer" | "lawfirm"
  const navigate = useNavigate();
  
  // Add loading state for Google OAuth
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  // track steps for multi-step roles
  const [lawyerStep, setLawyerStep] = useState(1);
  const [lawFirmStep, setLawFirmStep] = useState(1);

  // LIFTED STATE: Always define hooks at the top level!
  const [lawFirmData, setLawFirmData] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    userType: 'firm',
    firmName: '',
    firmAddress: '',
    regNumber: '',
    cityState: '',
    website: '',
    barId: '',
    years: '',
    specialization: '',
    idProof: null,
  });

  // Prefill state for Google autofill
  const [clientGooglePrefill, setClientGooglePrefill] = useState(null);
  const [lawyerGooglePrefill, setLawyerGooglePrefill] = useState(null);

  // reset step counters whenever the role changes
  useEffect(() => {
    setLawyerStep(1);
    setLawFirmStep(1);
  }, [accountType]);

  const handleBackToTypeSelection = () => {
    navigate('/signup');
  };

  // Google OAuth Success Handler for prefill only
  const handleGoogleSuccess = (credentialResponse) => {
    const decodeJwt = (token) => {
      try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
          return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));
        return JSON.parse(jsonPayload);
      } catch (e) {
        return {};
      }
    };
    const info = decodeJwt(credentialResponse.credential);
    switch (accountType) {
      case 'client':
        setClientGooglePrefill({ fullName: info.name, email: info.email });
        break;
      case 'lawyer':
        setLawyerGooglePrefill({ fullName: info.name, email: info.email });
        break;
      case 'lawfirm':
        setLawFirmData(prev => ({ ...prev, fullName: info.name || prev.fullName, email: info.email || prev.email }));
        break;
      default:
        break;
    }
  };

  const handleGoogleError = (error) => {
    console.error('Google Sign In Failed:', error);
    setIsGoogleLoading(false);
    alert('Google Sign In Failed. Please try again.');
  };

  let formContent = null;
  let progressIndicator = null;
  let pageTitle = "Create Your Account";

  switch (accountType) {
    case 'client':
      pageTitle = "Create Your User Account";
      formContent = (
        <SignupClient
          role="client"
          onSuccess={() => navigate('/client/dashboard')}
          googlePrefill={clientGooglePrefill}
        />
      );
      break;

    case 'lawyer':
      pageTitle = "Create Your Attorney/Lawyer Account";
      formContent = (
        <SignupLawyer
          onSuccess={() => navigate('/attorney-dashboard')}
          googlePrefill={lawyerGooglePrefill}
        />
      );
      break;

    case 'lawfirm':
      pageTitle = "Create Your Business Account (Law Firm)";
      if (lawFirmStep === 1) {
        progressIndicator = "Step 1 of 3";
        formContent = (
          <SignupLawFirmStep1
            lawFirmData={lawFirmData}
            setLawFirmData={setLawFirmData}
            onNext={() => setLawFirmStep(2)}
            googlePrefill={lawFirmData.fullName && lawFirmData.email ? { fullName: lawFirmData.fullName, email: lawFirmData.email } : null}
          />
        );
      } else if (lawFirmStep === 2) {
        progressIndicator = "Step 2 of 3";
        formContent = (
          <SignupLawFirmStep2
            lawFirmData={lawFirmData}
            setLawFirmData={setLawFirmData}
            onNext={() => setLawFirmStep(3)}
            onBack={() => setLawFirmStep(1)}
          />
        );
      } else {
        progressIndicator = "Step 3 of 3";
        formContent = (
          <SignupLawFirmStep3
            lawFirmData={lawFirmData}
            setLawFirmData={setLawFirmData}
            onBack={() => setLawFirmStep(2)}
            onSuccess={() => navigate('/admin-dashboard')}
          />
        );
      }
      break;

    default:
      formContent = (
        <p>
          No account type selected. Please go back and select one.
        </p>
      );
  }

  return (
    <>
      <PublicNavbar />
      <div className="signup-split-container">
        <div className="signup-split-left">
          <div className="signup-form-outer-center">
            <h2 className="signup-heading">{pageTitle}</h2>

            {progressIndicator && (
              <div style={{ marginBottom: 16, fontWeight: 500 }}>
                {progressIndicator}
              </div>
            )}

            {formContent}

            <div style={{ marginTop: '24px', textAlign: 'center' }}>
              <button
                type="button"
                className="btn btn-primary btn-large"
                style={{ marginRight: '10px' }}
                onClick={handleBackToTypeSelection}
              >
                Back to Account Type
              </button>
              
            </div>

            <div style={{ width: '100%', margin: '24px 0 0 0' }}>
              <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={handleGoogleError}
                width="100%"
                text="signup_with"
                disabled={isGoogleLoading}
                // Add theme and other props if desired
                theme="outline"
                size="large"
              />
              
              {isGoogleLoading && (
                <div style={{ 
                  textAlign: 'center', 
                  marginTop: '8px', 
                  fontSize: '14px', 
                  color: '#666' 
                }}>
                  Processing Google authentication...
                </div>
              )}
              
              <button
                type="button"
                className="signup-btn-main"
                style={{
                  width: '100%',
                  background: '#f4f8ff',
                  color: '#2563eb',
                  border: '1.5px solid #3b82f6',
                  marginTop: 8
                }}
                disabled
              >
                Sign up with Apple (Coming Soon)
              </button>
            </div>

            <div className="signup-login-link">
              Already have an account? <a href="/loginPage">Sign in</a>
            </div>
          </div>
        </div>

        <div
          className="signup-split-right"
          style={{
            backgroundImage: "url('/high-angle-man-working-as-lawyer.jpg')",
            backgroundSize: 'cover',
            backgroundPosition: 'center'
          }}
        >
          <div
            className="signup-split-overlay"
            style={{
              background: 'rgba(30, 41, 59, 0.32)',
              color: '#fff',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              textAlign: 'center'
            }}
          >
            <h2 style={{ color: '#fff', textShadow: '0 2px 8px rgba(0,0,0,0.35)' }}>
              Welcome to AdvocateUS Law Firm Portal
            </h2>
            <p style={{ color: '#fff', textShadow: '0 2px 8px rgba(0,0,0,0.35)' }}>
              Register as a client, lawyer, or law firm to access your personalized legal dashboard and services.
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default SignupPage;