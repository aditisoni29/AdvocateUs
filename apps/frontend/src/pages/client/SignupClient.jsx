import React, { useState } from 'react';
import { GoogleLogin } from '@react-oauth/google';
import '../../styles/pages/SignupGlobal.css';
import { validateForm, CLIENT_REGISTRATION_VALIDATION_RULES } from '../../utils/validation';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/client/AuthContext';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import EmailSent from './EmailSent';



const LawIcon = () => (
  <svg width="44" height="44" viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ display: 'block', margin: '0 auto 12px auto' }}>
    <rect x="10" y="18" width="24" height="18" rx="3" fill="#2563eb" />
    <rect x="16" y="10" width="12" height="8" rx="2" fill="#3b82f6" />
    <rect x="20" y="6" width="4" height="4" rx="1.5" fill="#60a5fa" />
    <rect x="18" y="24" width="2" height="8" rx="1" fill="#fff" />
    <rect x="24" y="24" width="2" height="8" rx="1" fill="#fff" />
  </svg>
);

const SignupClient = () => {
  const { signup } = useAuth();
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    userType: 'client'
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [idProofFile, setIdProofFile] = useState(null);
  const [verificationSent, setVerificationSent] = useState(false);
  const [signupEmail, setSignupEmail] = useState("");
  const [emailSent, setEmailSent] = useState(false);

  const navigate = useNavigate();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    const fieldErrors = validateForm(formData, { [name]: CLIENT_REGISTRATION_VALIDATION_RULES[name] });
    if (fieldErrors[name]) {
      setErrors(prev => ({ ...prev, [name]: fieldErrors[name] }));
    }
  };

  const handleFileChange = (e) => {
    setIdProofFile(e.target.files[0]);
  };

const handleSubmit = async (e) => {
  e.preventDefault();
  setIsSubmitting(true);

  try {
    const payload = { ...formData, name: formData.fullName };
    delete payload.fullName;
    delete payload.firstName;
    delete payload.lastName;
    delete payload.confirmPassword;

    const formPayload = new FormData();
    Object.entries(payload).forEach(([key, value]) => {
      formPayload.append(key, value);
    });

    if (idProofFile) {
      formPayload.append("idProof", idProofFile);
    }

    const response = await signup(formPayload);
    console.log("Registration response:", response);

    setEmailSent(true);
    toast.success("Verification email sent!");

    navigate("/verify-email"); // ✅ this will now run if signup succeeded

  } catch (error) {
  console.log("error in signup client", error.response?.data || error.message || error);
  
  toast.error("Something went wrong during registration!");

  } finally {
    setIsSubmitting(false);
  }
};




if (emailSent) {
  return <EmailSent email={formData.email} />;
}


  return (
    <div>
      
      <LawIcon />
      <h2 className="signup-heading" style={{ textAlign: 'center', marginBottom: 4 }}>
        Client Registration
      </h2>
      <p className="signup-desc" style={{ textAlign: 'center', marginBottom: 24, color: '#3b4252', fontWeight: 500 }}>
        Register as a client to securely access legal services and manage your cases with confidence.
      </p>

      {verificationSent ? (
        <div className="verification-success" style={{ textAlign: 'center', padding: '20px', backgroundColor: '#e8f0fe', borderRadius: '8px', border: '1px solid #b3d4fc' }}>
          <h2 style={{ color: '#1a73e8', marginBottom: '10px' }}>📧 Verification Email Sent</h2>
          <p>A verification link has been sent to <strong>{signupEmail}</strong>.</p>
          <p>Please check your inbox and click the link to verify your email address.</p>
          <p style={{ marginTop: '16px', fontSize: '14px', color: '#5f6368' }}>
            Didn’t receive it? Try checking your spam folder.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="signup-form-main">
          <label className="signup-label-main">Full Name</label>
          <input
            className={`signup-input-main ${errors.fullName ? 'signup-input-error' : ''}`}
            type="text"
            name="fullName"
            value={formData.fullName}
            onChange={handleInputChange}
            onBlur={handleBlur}
            required
            placeholder="e.g. John Doe"
          />
          {errors.fullName && <div className="signup-error-main">{errors.fullName}</div>}

          <label className="signup-label-main">Email</label>
          <input
            className={`signup-input-main ${errors.email ? 'signup-input-error' : ''}`}
            type="email"
            name="email"
            value={formData.email}
            onChange={handleInputChange}
            onBlur={handleBlur}
            required
            placeholder="you@email.com"
          />
          {errors.email && <div className="signup-error-main">{errors.email}</div>}

          <label className="signup-label-main">Phone</label>
          <input
            className={`signup-input-main ${errors.phone ? 'signup-input-error' : ''}`}
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={handleInputChange}
            onBlur={handleBlur}
            required
            placeholder="+1 555 123 4567"
          />
          {errors.phone && <div className="signup-error-main">{errors.phone}</div>}

          <label className="signup-label-main">Password</label>
          <div style={{ position: 'relative' }}>
            <input
              className={`signup-input-main ${errors.password ? 'signup-input-error' : ''}`}
              type={showPassword ? 'text' : 'password'}
              name="password"
              value={formData.password}
              onChange={handleInputChange}
              onBlur={handleBlur}
              required
              placeholder="Password"
              style={{ paddingRight: 80 }}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              style={{
                position: 'absolute',
                right: 10,
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'none',
                border: 'none',
                color: '#2563eb',
                fontWeight: 600,
                cursor: 'pointer',
                fontSize: 14
              }}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>
          {errors.password && <div className="signup-error-main">{errors.password}</div>}

          <label className="signup-label-main">Confirm Password</label>
          <div style={{ position: 'relative' }}>
            <input
              className={`signup-input-main ${errors.confirmPassword ? 'signup-input-error' : ''}`}
              type={showConfirmPassword ? 'text' : 'password'}
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleInputChange}
              onBlur={handleBlur}
              required
              placeholder="Confirm Password"
              style={{ paddingRight: 80 }}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              style={{
                position: 'absolute',
                right: 10,
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'none',
                border: 'none',
                color: '#2563eb',
                fontWeight: 600,
                cursor: 'pointer',
                fontSize: 14
              }}
            >
              {showConfirmPassword ? 'Hide' : 'Show'}
            </button>
          </div>
          {errors.confirmPassword && <div className="signup-error-main">{errors.confirmPassword}</div>}

          <label className="signup-label-main">ID Proof</label>
          <input
            type="file"
            name="idProof"
            accept="image/*,application/pdf"
            onChange={handleFileChange}
          />

          <button type="submit" className="btn btn-primary btn-large" disabled={isSubmitting}>
            {isSubmitting ? 'Creating Account...' : 'Sign Up'}
          </button>
        </form>
      )}

      <ToastContainer />
    </div>
  );
};

export default SignupClient;
