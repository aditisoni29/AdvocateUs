import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const EmailVerificationNotice = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email || '';

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.icon}>📧</h2>
        <h3>Verify Your Email</h3>
        <p>
          A verification email has been sent to <strong>{email}</strong>. Please check your
          inbox and follow the link to activate your account.
        </p>
        <button style={styles.button} onClick={() => navigate('/login')}>
          Go to Login
        </button>
      </div>
    </div>
  );
};

const styles = {
  container: {
    height: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f4f4f4',
  },
  card: {
    padding: '30px',
    borderRadius: '10px',
    backgroundColor: '#fff',
    textAlign: 'center',
    width: '90%',
    maxWidth: '400px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
  },
  icon: {
    fontSize: '48px',
    marginBottom: '10px',
  },
  button: {
    marginTop: '20px',
    padding: '10px 20px',
    border: 'none',
    backgroundColor: '#007bff',
    color: '#fff',
    borderRadius: '5px',
    cursor: 'pointer',
  },
};

export default EmailVerificationNotice;
