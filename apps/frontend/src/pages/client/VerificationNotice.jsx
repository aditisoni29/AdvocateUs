import React from 'react';
import { useNavigate } from 'react-router-dom';
// import '../../styles/pages/VerificationPending.css';

const VerificationPendingScreen = () => {
  const navigate = useNavigate();

  const handleResend = () => {
    // Call your resend email API here
    alert('Verification email resent. Please check your inbox.');
  };

  return (
    <div className="verification-container">
      <h2>Email Verification Required</h2>
      <p>
        A verification link has been sent to your email. Please check your inbox and follow the link to verify your account.
      </p>
      <p>If you didn’t receive the email:</p>
      <button onClick={handleResend} className="resend-button">
        Resend Email
      </button>
    </div>
  );
};

export default VerificationPendingScreen;
