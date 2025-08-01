import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../../../../api/axios';
import './forgotpassword.css';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [showOTPInput, setShowOTPInput] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);

  const handleSubmit = async e => {
    e.preventDefault();
    if (!email) {
      setMessage('Please enter your email address');
      setMessageType('error');
      return;
    }

    setIsSubmitting(true);
    setMessage('');
    setMessageType('');

    try {
      // Fetch CSRF token
      const csrfResp = await api.get('/csrf-token');
      const csrfToken = csrfResp.data.csrfToken;
      const response = await api.post(
        '/auth/forgot-password',
        { email },
        {
          headers: { 'X-CSRF-Token': csrfToken }
        }
      );
      
      if (response.data.requiresOTP) {
        setOtpSent(true);
        setShowOTPInput(true);
        setMessage('OTP sent to your email. Please check your inbox and enter the OTP below.');
        setMessageType('success');
      } else {
        setMessage(response.data.message);
        setMessageType('success');
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Error sending OTP. Please try again.';
      setMessage(errorMessage);
      setMessageType('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOTPSubmit = async e => {
    e.preventDefault();
    if (!otp) {
      setMessage('Please enter the OTP');
      setMessageType('error');
      return;
    }

    setIsSubmitting(true);
    setMessage('');
    setMessageType('');

    try {
      // Fetch CSRF token
      const csrfResp = await api.get('/csrf-token');
      const csrfToken = csrfResp.data.csrfToken;
      const response = await api.post(
        '/auth/verify-otp',
        { email, otp },
        {
          headers: { 'X-CSRF-Token': csrfToken }
        }
      );
      
      setMessage('OTP verified successfully! Password reset link has been sent to your email.');
      setMessageType('success');
      setIsCompleted(true);
      setShowOTPInput(false);
      setOtp('');
    } catch (error) {
      let errorMessage = error.response?.data?.message || 'Invalid OTP. Please try again.';
      
      // Handle lockout messages
      if (error.response?.status === 423) {
        const lockoutTime = error.response?.data?.lockoutTime;
        errorMessage = `Account temporarily locked. Please try again in ${lockoutTime} minutes.`;
        setMessageType('error');
      } else if (error.response?.data?.remainingAttempts) {
        const remainingAttempts = error.response.data.remainingAttempts;
        errorMessage = `${errorMessage} ${remainingAttempts} attempts remaining.`;
        setMessageType('error');
      } else {
        setMessageType('error');
      }
      
      setMessage(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendOTP = async () => {
    setIsSubmitting(true);
    setMessage('');
    setMessageType('');

    try {
      // Fetch CSRF token
      const csrfResp = await api.get('/csrf-token');
      const csrfToken = csrfResp.data.csrfToken;
      const response = await api.post(
        '/auth/forgot-password',
        { email },
        {
          headers: { 'X-CSRF-Token': csrfToken }
        }
      );
      
      setMessage('New OTP sent to your email. Please check your inbox.');
      setMessageType('success');
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Error sending OTP. Please try again.';
      setMessage(errorMessage);
      setMessageType('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setEmail('');
    setOtp('');
    setMessage('');
    setMessageType('');
    setShowOTPInput(false);
    setOtpSent(false);
    setIsCompleted(false);
  };

  // Show completion state
  if (isCompleted) {
    return (
      <div className="forgot-password-container">
        <div className="forgot-password-card">
          <div className="card-header">
            <h2>Password Reset Link Sent</h2>
            <p>Check your email for the password reset link</p>
          </div>

          <div className="message success">
            <p>✅ Password reset link has been sent to <strong>{email}</strong></p>
            <p>Please check your inbox and click the link to reset your password.</p>
            <p>The link will expire in 1 hour.</p>
          </div>

          <div className="forgot-password-footer">
            <p>
              <button 
                type="button" 
                className="btn-link" 
                onClick={handleReset}
                style={{ marginRight: '1rem' }}
              >
                Try another email
              </button>
              <Link to="/login">Back to Login</Link>
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="forgot-password-container">
      <div className="forgot-password-card">
        <div className="card-header">
          <h2>Forgot Password</h2>
          <p>
            {!showOTPInput 
              ? "Enter your email and we'll send you an OTP to verify your request"
              : "Enter the OTP sent to your email to proceed with password reset"
            }
          </p>
        </div>

        {message && <div className={`message ${messageType}`}>{message}</div>}

        {!showOTPInput ? (
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input
                type="email"
                id="email"
                placeholder="Enter your email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className={`btn btn-primary btn-full ${isSubmitting ? 'loading' : ''}`}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <span className="spinner"></span>
                  Sending OTP...
                </>
              ) : (
                'Send OTP'
              )}
            </button>
          </form>
        ) : (
          <form onSubmit={handleOTPSubmit}>
            <div className="form-group">
              <label htmlFor="otp">OTP Code</label>
              <input
                type="text"
                id="otp"
                placeholder="Enter 6-digit OTP"
                value={otp}
                onChange={e => setOtp(e.target.value)}
                maxLength={6}
                pattern="[0-9]{6}"
                required
              />
            </div>

            <button
              type="submit"
              className={`btn btn-primary btn-full ${isSubmitting ? 'loading' : ''}`}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <span className="spinner"></span>
                  Verifying...
                </>
              ) : (
                'Verify OTP'
              )}
            </button>

            <div className="otp-actions">
              <button
                type="button"
                className="btn btn-secondary btn-full"
                onClick={handleResendOTP}
                disabled={isSubmitting}
              >
                Resend OTP
              </button>
              
              <button
                type="button"
                className="btn btn-link"
                onClick={() => {
                  setShowOTPInput(false);
                  setOtp('');
                  setMessage('');
                }}
                disabled={isSubmitting}
              >
                Back to Email
              </button>
            </div>
          </form>
        )}

        <div className="forgot-password-footer">
          <p>
            Remember your password? <Link to="/login">Log In</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;