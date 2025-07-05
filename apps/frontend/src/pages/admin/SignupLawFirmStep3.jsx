import React, { useState } from 'react';
import '../../styles/pages/SignupGlobal.css'; 

const specializations = [
  'Criminal', 'Civil', 'Corporate', 'Family', 'Tax', 'Intellectual Property', 'Other'
];

const SignupLawFirmStep3 = ({ onBack }) => {
  const [barId, setBarId] = useState('');
  const [years, setYears] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [profilePic, setProfilePic] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!barId || !years || !specialization) {
      setError('All fields except profile picture are required.');
      return;
    }
    setError('');
    setSuccess(true);
    // TODO: Implement actual signup logic
  };

  return (
    <div>
      <h2 className="signup-heading" style={{ textAlign: 'center', marginBottom: 4 }}>Law Firm Admin Setup</h2>
      <p className="signup-desc" style={{ textAlign: 'center', marginBottom: 24, color: '#3b4252', fontWeight: 500 }}>
        Set up your law firm admin profile to complete registration and start managing your team.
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
          <label className="signup-label-main">Upload Profile Picture (optional)</label>
          <input className="signup-input-main" type="file" accept="image/*" onChange={e => setProfilePic(e.target.files[0])} />
        </div>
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

export default SignupLawFirmStep3; 