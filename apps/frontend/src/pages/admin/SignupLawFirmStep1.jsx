import React, { useState } from 'react';
import '../../styles/pages/SignupGlobal.css';

const LawFirmIcon = () => (
  <svg width="44" height="44" viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ display: 'block', margin: '0 auto 12px auto' }}>
    <rect x="6" y="18" width="32" height="18" rx="3" fill="#2563eb"/>
    <rect x="12" y="10" width="20" height="8" rx="2" fill="#3b82f6"/>
    <rect x="18" y="6" width="8" height="4" rx="1.5" fill="#60a5fa"/>
    <rect x="14" y="24" width="4" height="8" rx="1.5" fill="#fff"/>
    <rect x="26" y="24" width="4" height="8" rx="1.5" fill="#fff"/>
  </svg>
);

const SignupLawFirmStep1 = ({ onNext }) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!fullName || !email || !phone || !password) {
      setError('All fields are required.');
      return;
    }
    setError('');
    if (onNext) onNext();
  };

  return (
    <div>
      <LawFirmIcon />
      <h2 className="signup-heading" style={{ textAlign: 'center', marginBottom: 4 }}>Law Firm Registration</h2>
      <p className="signup-desc" style={{ textAlign: 'center', marginBottom: 24, color: '#3b4252', fontWeight: 500 }}>
        Register your law firm to access advanced legal management tools and collaborate securely with your team.
      </p>
      <form onSubmit={handleSubmit} className="signup-form-main">
        <div>
          <label className="signup-label-main">Contact Person's Full Name</label>
          <input className="signup-input-main" type="text" value={fullName} onChange={e => setFullName(e.target.value)} required placeholder="e.g. Jane Doe" />
        </div>
        <div>
          <label className="signup-label-main">Contact Email</label>
          <input className="signup-input-main" type="email" value={email} onChange={e => setEmail(e.target.value)} required placeholder="firm@email.com" />
        </div>
        <div>
          <label className="signup-label-main">Contact Phone</label>
          <input className="signup-input-main" type="tel" value={phone} onChange={e => setPhone(e.target.value)} required placeholder="+1 555 123 4567" />
        </div>
        <div>
          <label className="signup-label-main">Create Password</label>
          <input className="signup-input-main" type="password" value={password} onChange={e => setPassword(e.target.value)} required placeholder="Password" />
        </div>
        {error && <div className="signup-error-main">{error}</div>}
        <button type="submit" className="signup-btn-primary-main">Next: Firm Details</button>
      </form>
    </div>
  );
};

export default SignupLawFirmStep1; 