// src/pages/SignupPage.jsx
import { GoogleLogin } from '@react-oauth/google';
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import SignupLawFirmStep1 from './admin/SignupLawFirmStep1';
import SignupLawFirmStep2 from './admin/SignupLawFirmStep2';
import SignupLawFirmStep3 from './admin/SignupLawFirmStep3';
import SignupLawyer from './attorney/SignupLawyer';
import SignupClient from './client/SignupClient';
import PublicNavbar from '../components/navbars/PublicNavbar';

import '../styles/pages/SignupGlobal.css';

const SignupPage = () => {
  const { accountType } = useParams(); // "client" | "lawyer" | "lawfirm"
  const navigate        = useNavigate();

  // track steps for multi-step roles
  const [lawyerStep, setLawyerStep]   = useState(1);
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

  // reset step counters whenever the role changes
  useEffect(() => {
    setLawyerStep(1);
    setLawFirmStep(1);
  }, [accountType]);

  const handleBackToTypeSelection = () => {
    navigate('/signup');
  };

  let formContent    = null;
  let progressIndicator = null;
  let pageTitle      = "Create Your Account";

  switch (accountType) {
    case 'client':
      pageTitle   = "Create Your User Account";
      formContent = (
        <SignupClient
          role="client"
          onSuccess={() => navigate('/client/dashboard')}
        />
      );
      break;

    case 'lawyer':
      pageTitle = "Create Your Attorney/Lawyer Account";
      formContent = (
        <SignupLawyer onSuccess={() => navigate('/attorney-dashboard')} />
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
                onSuccess={credentialResponse => {
                  console.log('Google credential:', credentialResponse);
                  // TODO: send credentialResponse.credential + accountType to your backend
                }}
                onError={() => {
                  console.log('Google Sign In Failed');
                }}
                width="100%"
              />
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