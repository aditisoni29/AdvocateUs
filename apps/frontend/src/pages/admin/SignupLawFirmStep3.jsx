
// src/pages/admin/SignupLawFirmStep3.jsx

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/client/AuthContext';
import '../../styles/pages/SignupGlobal.css';
import { LAW_FIRM_STEP3_VALIDATION_RULES, validateForm } from '../../utils/validation';

const specializations = [
  'Criminal', 'Civil', 'Corporate', 'Family', 'Tax', 'Intellectual Property', 'Other'
];

const SignupLawFirmStep3 = ({ lawFirmData, setLawFirmData, onBack }) => {
  const [errors, setErrors]         = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const { signup, login } = useAuth();
  const navigate                    = useNavigate();

  const handleInputChange = (e) => {
    const { name, value, type, files } = e.target;
    setLawFirmData(prev => ({
      ...prev,
      [name]: type === 'file' ? files[0] : value
    }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  const handleBlur = (e) => {
    const allErrors = validateForm(
      { [e.target.name]: lawFirmData[e.target.name] },
      { [e.target.name]: LAW_FIRM_STEP3_VALIDATION_RULES[e.target.name] }
    );
    if (allErrors[e.target.name]) {
      setErrors(prev => ({ ...prev, [e.target.name]: allErrors[e.target.name] }));
    } else {
      setErrors(prev => {
        const c = { ...prev };
        delete c[e.target.name];
        return c;
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    // run full-step3 validation
    const validationErrors = validateForm(lawFirmData, LAW_FIRM_STEP3_VALIDATION_RULES);
    if (Object.keys(validationErrors).length) {
      setErrors(validationErrors);
      setIsSubmitting(false);
      return;
    }

    // Build JSON payload for backend
    const [firstName, ...lastArr] = (lawFirmData.fullName || '').trim().split(' ');
    const lastName = lastArr.join(' ');
    const payload = {
      name: lawFirmData.firmName, // Backend expects 'name' for LawFirm
      firmName: lawFirmData.firmName,
      adminName: lawFirmData.fullName,
      firstName,
      lastName,
      email: lawFirmData.email,
      phone: lawFirmData.phone,
      contact_phone: lawFirmData.phone,
      password: lawFirmData.password,
      userType: 'firm',
      role: 'firm',
      barNumber: lawFirmData.barId, // Map barId to barNumber
      yearsOfExperience: Number(lawFirmData.years), // Ensure number
      specialties: [lawFirmData.specialization], // Array
      firmAddress: lawFirmData.firmAddress,
      regNumber: lawFirmData.regNumber,
      cityState: lawFirmData.cityState,
      website: lawFirmData.website || '',
    };

    // Debug: Log what's being sent
    console.log('🔍 SignupLawFirmStep3: lawFirmData being sent:', lawFirmData);
    console.log('🔍 SignupLawFirmStep3: userType in data:', lawFirmData.userType);

    try {
      const res = await fetch('/api/v1/lawfirms/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) {
        const errJson = await res.json().catch(() => null);
        throw new Error((errJson && errJson.message) || `Signup failed (${res.status})`);
      }
      // Only redirect if the backend returns a valid law firm object
      const data = await res.json();
      if ((res.status === 200 || res.status === 201) && data && data.user && data.token) {
        setSuccessMsg('Law firm registered successfully! Logging you in...');
        try {
          // Attempt to log in the user automatically
          await login(lawFirmData.email, lawFirmData.password);
          navigate('/admin-dashboard', { replace: true });
        } catch (loginErr) {
          setErrors({ general: 'Signup succeeded, but auto-login failed. Please log in manually.' });
        }
      } else {
        throw new Error('Signup failed: Invalid response from server');
      }
    } catch (err) {
      setErrors({ general: err.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <h2 className="signup-heading" style={{ textAlign: 'center', marginBottom: 4 }}>
        Law Firm Admin Setup
      </h2>
      <p className="signup-desc" style={{ textAlign: 'center', marginBottom: 24, color: '#3b4252', fontWeight: 500 }}>
        Set up your law firm admin profile to complete registration and start managing your team.
      </p>

      <form onSubmit={handleSubmit} className="signup-form-main">
        {/* Bar Council ID */}
        <div>
          <label className="signup-label-main">
            Bar Council ID <span style={{ color: 'red' }}>*</span>
          </label>
          <input
            className={`signup-input-main ${errors.barId ? 'signup-input-error' : ''}`}
            type="text"
            name="barId"
            value={lawFirmData.barId}
            onChange={handleInputChange}
            onBlur={handleBlur}
            placeholder="Enter your Bar Council ID"
            required
          />
          {errors.barId && <div className="signup-error-main">{errors.barId}</div>}
        </div>

        {/* Years of Experience */}
        <div>
          <label className="signup-label-main">
            Years of Experience <span style={{ color: 'red' }}>*</span>
          </label>
          <input
            className={`signup-input-main ${errors.years ? 'signup-input-error' : ''}`}
            type="number"
            name="years"
            min="0"
            max="50"
            value={lawFirmData.years}
            onChange={handleInputChange}
            onBlur={handleBlur}
            placeholder="Enter years of experience"
            required
          />
          {errors.years && <div className="signup-error-main">{errors.years}</div>}
        </div>

        {/* Specialization */}
        <div>
          <label className="signup-label-main">
            Specialization <span style={{ color: 'red' }}>*</span>
          </label>
          <select
            className={`signup-input-main ${errors.specialization ? 'signup-input-error' : ''}`}
            name="specialization"
            value={lawFirmData.specialization}
            onChange={handleInputChange}
            onBlur={handleBlur}
            required
          >
            <option value="">Select specialization</option>
            {specializations.map(spec => (
              <option key={spec} value={spec}>{spec}</option>
            ))}
          </select>
          {errors.specialization && <div className="signup-error-main">{errors.specialization}</div>}
        </div>

        {/* ID Proof */}
        <div>
          <label className="signup-label-main">Upload ID Proof (optional)</label>
          <input
            className="signup-input-main"
            type="file"
            name="idProof"
            accept="image/*,.pdf"
            onChange={handleInputChange}
          />
        </div>

        {errors.general && (
          <div className="signup-error-main" style={{ textAlign: 'center', marginBottom: 12 }}>
            {errors.general}
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 16 }}>
          <button
            type="button"
            className="btn btn-secondary btn-large"
            onClick={onBack}
            disabled={isSubmitting}
          >
            Back
          </button>
          <button
            type="submit"
            className="btn btn-primary btn-large"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Creating Account…' : 'Sign Up'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default SignupLawFirmStep3;

