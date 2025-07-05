import React, { useState, useEffect } from 'react';

const OTP_LENGTH = 6;
const RESEND_TIME = 30; // seconds

const OtpVerificationPage = () => {
  const [otp, setOtp] = useState('');
  const [timer, setTimer] = useState(RESEND_TIME);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => setTimer(t => t - 1), 1000);
      return () => clearInterval(interval);
    }
  }, [timer]);

  const handleChange = (e) => {
    const value = e.target.value.replace(/\D/g, '');
    if (value.length <= OTP_LENGTH) setOtp(value);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (otp.length !== OTP_LENGTH) {
      setError(`Please enter a ${OTP_LENGTH}-digit OTP.`);
      return;
    }
    setError('');
    setMessage('OTP verified (mock).');
    // TODO: Implement OTP verification logic
  };

  const handleResend = () => {
    setTimer(RESEND_TIME);
    setMessage('OTP resent (mock).');
    // TODO: Implement resend OTP logic
  };

  return (
    <div className="auth-container">
      <h2>OTP Verification</h2>
      <form onSubmit={handleSubmit}>
        <div>
          <label>Enter OTP</label>
          <input type="text" value={otp} onChange={handleChange} maxLength={OTP_LENGTH} required />
        </div>
        {error && <div className="error">{error}</div>}
        {message && <div className="message">{message}</div>}
        <button type="submit">Verify OTP</button>
      </form>
      <div style={{ marginTop: '1em' }}>
        <button onClick={handleResend} disabled={timer > 0}>
          Resend OTP {timer > 0 ? `(${timer}s)` : ''}
        </button>
      </div>
    </div>
  );
};

export default OtpVerificationPage; 