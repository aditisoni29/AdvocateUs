import React, { useState } from 'react';

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email) {
      setError('Please enter your email.');
      return;
    }
    setError('');
    setMessage('OTP sent to your email (mock).');
    // TODO: Implement send OTP logic
  };

  return (
    <div className="auth-container">
      <h2>Forgot Password</h2>
      <form onSubmit={handleSubmit}>
        <div>
          <label>Email</label>
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} required />
        </div>
        {error && <div className="error">{error}</div>}
        {message && <div className="message">{message}</div>}
        <button type="submit">Send OTP</button>
      </form>
    </div>
  );
};

export default ForgotPasswordPage; 