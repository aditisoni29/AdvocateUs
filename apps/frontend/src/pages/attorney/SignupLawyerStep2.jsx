import React, { useState } from 'react';
import '../../styles/pages/SignupGlobal.css';

const specializations = [
  'Criminal', 'Civil', 'Corporate', 'Family', 'Tax', 'Intellectual Property', 'Other'
];

const SignupLawyerStep2 = () => {
  const [barId, setBarId] = useState('');
  const [years, setYears] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [cityState, setCityState] = useState('');
  const [profilePic, setProfilePic] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!barId || !years || !specialization || !cityState) {
      setError('All fields except profile picture are required.');
      return;
    }
    setError('');
    setSuccess(true);
    // TODO: Implement actual signup logic
  };

  return (
    <div className="signup-form-outer-center">
      <div className="signup-form-wrapper">
        <h2 className="signup-heading" style={{ textAlign: 'center', marginBottom: 8, fontWeight: 700, fontSize: 28 }}>Lawyer/Attorney Registration - Step 2</h2>
        <p className="signup-desc" style={{ textAlign: 'center', marginBottom: 24, color: '#6b7280', fontWeight: 500, fontSize: 16 }}>
          Enter your professional details to complete your registration.
        </p>
        <form onSubmit={handleSubmit} className="signup-form-main">
          <div>
            <label className="signup-label-main">Bar Council ID <span style={{color:'red'}}>*</span></label>
            <input className="signup-input-main" type="text" value={barId} onChange={e => setBarId(e.target.value)} required />
          </div>
          <div>
            <label className="signup-label-main">Years of Experience <span style={{color:'red'}}>*</span></label>
            <input className="signup-input-main" type="number" min="0" value={years} onChange={e => setYears(e.target.value)} required />
          </div>
          <div>
            <label className="signup-label-main">Specialization <span style={{color:'red'}}>*</span></label>
            <select className="signup-input-main" value={specialization} onChange={e => setSpecialization(e.target.value)} required>
              <option value="">Select</option>
              {specializations.map(spec => <option key={spec} value={spec}>{spec}</option>)}
            </select>
          </div>
          <div>
            <label className="signup-label-main">City / State <span style={{color:'red'}}>*</span></label>
            <input className="signup-input-main" type="text" value={cityState} onChange={e => setCityState(e.target.value)} required />
          </div>
          <div>
            <label className="signup-label-main">Upload Profile Picture (optional)</label>
            <input className="signup-input-main" type="file" accept="image/*" onChange={e => setProfilePic(e.target.files[0])} />
          </div>
          {error && <div className="signup-error-main">{error}</div>}
          <button type="submit" className="signup-btn-primary-main" style={{ marginTop: 16 }}>Sign Up</button>
        </form>
        {success && (
          <div className="signup-success-main">
            Signup successful! Proceeding to dashboard...
          </div>
        )}
      </div>
    </div>
  );
};

export default SignupLawyerStep2; 