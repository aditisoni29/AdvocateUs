import React, { useState } from 'react';
import './styles/pages/SignupGlobal.css'; 

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please enter both email and password.');
      return;
    }
    setError('');
    // TODO: Implement login logic
  };

  return (
    <div className="signup-split-container">
      <div className="signup-split-left">
        <div className="signup-form-outer-center">
          <form onSubmit={handleSubmit} className="signup-form-main">
            <h2 className="signup-heading" style={{ textAlign: 'center', marginBottom: 8 }}>Sign In</h2>
            <p className="signup-desc" style={{ textAlign: 'center', marginBottom: 24, color: '#6b7280', fontWeight: 500, fontSize: 16 }}>
              Welcome back! Please log in to your account.
            </p>
            <label className="signup-label-main">Email</label>
            <input className="signup-input-main" type="email" value={email} onChange={e => setEmail(e.target.value)} required placeholder="you@email.com" />
            <label className="signup-label-main">Password</label>
            <div style={{ position: 'relative' }}>
              <input
                className="signup-input-main"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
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
            <label className="signup-label-main" style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 500, fontSize: 15 }}>
              <input type="checkbox" checked={rememberMe} onChange={e => setRememberMe(e.target.checked)} style={{ width: 16, height: 16 }} />
              Remember me
            </label>
            {error && <div className="signup-error-main">{error}</div>}
            <button type="submit" className="signup-btn-primary-main">Login</button>
            <div className="signup-login-link">
              Don&apos;t have an account? <a href="/signupPage">Sign up</a>
            </div>
          </form>
        </div>
      </div>
      <div className="signup-split-right">
        <div className="signup-split-overlay">
          <h2>Welcome Back to AdvocateUS</h2>
          <p>Sign in to access your personalized legal dashboard and services.</p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage; 