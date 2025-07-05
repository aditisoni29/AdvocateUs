import React, { useState } from 'react';
import { GoogleLogin } from '@react-oauth/google';
import '../../styles/pages/SignupGlobal.css';

const LawIcon = () => (
  <svg width="44" height="44" viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ display: 'block', margin: '0 auto 12px auto' }}>
    <rect x="10" y="18" width="24" height="18" rx="3" fill="#2563eb"/>
    <rect x="16" y="10" width="12" height="8" rx="2" fill="#3b82f6"/>
    <rect x="20" y="6" width="4" height="4" rx="1.5" fill="#60a5fa"/>
    <rect x="18" y="24" width="2" height="8" rx="1" fill="#fff"/>
    <rect x="24" y="24" width="2" height="8" rx="1" fill="#fff"/>
  </svg>
);

const SignupClient = () => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!fullName || !email || !phone || !password) {
      setError('All fields are required.');
      return;
    }
    setError('');
    setSuccess(true);
    // TODO: Implement actual signup logic
  };

  return (
    <div>
      <LawIcon />
      <h2 className="signup-heading" style={{ textAlign: 'center', marginBottom: 4 }}>Client Registration</h2>
      <p className="signup-desc" style={{ textAlign: 'center', marginBottom: 24, color: '#3b4252', fontWeight: 500 }}>
        Register as a client to securely access legal services and manage your cases with confidence.
      </p>
      <form onSubmit={handleSubmit} className="signup-form-main">
        <label className="signup-label-main">Full Name</label>
        <input className="signup-input-main" type="text" value={fullName} onChange={e => setFullName(e.target.value)} required placeholder="e.g. John Doe" />
        <label className="signup-label-main">Email</label>
        <input className="signup-input-main" type="email" value={email} onChange={e => setEmail(e.target.value)} required placeholder="you@email.com" />
        <label className="signup-label-main">Phone</label>
        <input className="signup-input-main" type="tel" value={phone} onChange={e => setPhone(e.target.value)} required placeholder="+1 555 123 4567" />
        <label className="signup-label-main">Password</label>
        <input className="signup-input-main" type="password" value={password} onChange={e => setPassword(e.target.value)} required placeholder="Password" />
        {error && <div className="signup-error-main">{error}</div>}
        <button type="submit" className="signup-btn-primary-main">Sign Up</button>
      </form>
      {success && (
        <div className="signup-success-main">
          Signup successful! Proceeding to dashboard...
        </div>
      )}
    </div>
  );
};

export default SignupClient; 