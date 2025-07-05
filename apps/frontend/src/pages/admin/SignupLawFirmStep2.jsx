import React, { useState } from 'react';
import '../../styles/pages/SignupGlobal.css';

const SignupLawFirmStep2 = ({ onNext, onBack }) => {
  const [firmName, setFirmName] = useState('');
  const [firmAddress, setFirmAddress] = useState('');
  const [regNumber, setRegNumber] = useState('');
  const [cityState, setCityState] = useState('');
  const [website, setWebsite] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!firmName || !firmAddress || !regNumber || !cityState) {
      setError('All fields except website/LinkedIn are required.');
      return;
    }
    setError('');
    if (onNext) onNext();
  };

  return (
    <div>
      <h2 className="signup-heading" style={{ textAlign: 'center', marginBottom: 4 }}>Law Firm Details</h2>
      <p className="signup-desc" style={{ textAlign: 'center', marginBottom: 24, color: '#3b4252', fontWeight: 500 }}>
        Enter your law firm's details to continue registration and unlock advanced features.
      </p>
      <form onSubmit={handleSubmit} className="signup-form-main">
        <div>
          <label className="signup-label-main">Firm Name <span style={{color:'red'}}>*</span></label>
          <input className="signup-input-main" type="text" value={firmName} onChange={e => setFirmName(e.target.value)} required />
        </div>
        <div>
          <label className="signup-label-main">Firm Address <span style={{color:'red'}}>*</span></label>
          <input className="signup-input-main" type="text" value={firmAddress} onChange={e => setFirmAddress(e.target.value)} required />
        </div>
        <div>
          <label className="signup-label-main">Firm Registration Number <span style={{color:'red'}}>*</span></label>
          <input className="signup-input-main" type="text" value={regNumber} onChange={e => setRegNumber(e.target.value)} required />
        </div>
        <div>
          <label className="signup-label-main">City / State <span style={{color:'red'}}>*</span></label>
          <input className="signup-input-main" type="text" value={cityState} onChange={e => setCityState(e.target.value)} required />
        </div>
        <div>
          <label className="signup-label-main">Website / LinkedIn (optional)</label>
          <input className="signup-input-main" type="text" value={website} onChange={e => setWebsite(e.target.value)} />
        </div>
        {error && <div className="signup-error-main">{error}</div>}
        <button type="submit" className="signup-btn-primary-main">Next</button>
      </form>
    </div>
  );
};

export default SignupLawFirmStep2; 