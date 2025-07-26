import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../../../../../api/axios';
import './resetpassword.css';

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');

  useEffect(() => {
    if (!token) {
      setMessage('Invalid reset link. Please request a new password reset.');
      setMessageType('error');
    }
  }, [token]);

  const handleSubmit = async e => {
    e.preventDefault();
    if (!token) {
      setMessage('Invalid reset link. Please request a new password reset.');
      setMessageType('error');
      return;
    }
    if (!password || !confirmPassword) {
      setMessage('Please enter and confirm your new password');
      setMessageType('error');
      return;
    }
    if (password !== confirmPassword) {
      setMessage('Passwords do not match');
      setMessageType('error');
      return;
    }
    if (password.length < 8) {
      setMessage('Password must be at least 8 characters long');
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
      // Send reset password request with CSRF token
      const response = await api.post(
        '/auth/reset-password',
        { token, password },
        { headers: { 'X-CSRF-Token': csrfToken } }
      );
      setMessage(response.data.message);
      setMessageType('success');
      setTimeout(() => {
        navigate('/login');
      }, 3000);
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Error resetting password. Please try again.';
      setMessage(errorMessage);
      setMessageType('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="reset-password-container">
      <div className="reset-password-card">
        <div className="card-header">
          <h2>Reset Password</h2>
          <p>Enter your new password below</p>
        </div>
        {message && <div className={`message ${messageType}`}>{message}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="password">New Password</label>
            <input
              type="password"
              id="password"
              placeholder="Enter new password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              minLength="8"
            />
          </div>
          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <input
              type="password"
              id="confirmPassword"
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              required
              minLength="8"
            />
          </div>
          <button
            type="submit"
            className={`btn btn-primary btn-full ${isSubmitting ? 'loading' : ''}`}
            disabled={isSubmitting || !token}
          >
            {isSubmitting ? (
              <>
                <span className="spinner"></span>
                Resetting...
              </>
            ) : (
              'Reset Password'
            )}
          </button>
        </form>
        <div className="reset-password-footer">
          <p>
            Remember your password? <Link to="/login">Log In</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
