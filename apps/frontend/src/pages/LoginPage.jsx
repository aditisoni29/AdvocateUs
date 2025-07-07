import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom'; // Import Link and useNavigate
import { motion } from 'framer-motion'; // Import motion for animations
import '../styles/pages/SignupGlobal.css'; 
import { validateForm, LOGIN_VALIDATION_RULES } from '../utils/validation';

const LoginPage = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false // Added rememberMe to formData
  });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target; // Destructure type and checked
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value // Handle checkbox input
    }));
    
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    // Validate the single field on blur using the rules for that field
    const fieldErrors = validateForm({ [name]: formData[name] }, { [name]: LOGIN_VALIDATION_RULES[name] });
    
    if (fieldErrors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: fieldErrors[name]
      }));
    } else {
      // Clear error if valid on blur (in case it was set previously)
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Validate all fields on submit
    const validationErrors = validateForm(formData, LOGIN_VALIDATION_RULES);
    
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setIsSubmitting(false);
      return;
    }
    
    setErrors({}); // Clear all errors if validation passes

    // TODO: Implement actual login logic with your backend API
    console.log('Login attempt with:', formData);
    try {
      // Example: Replace with your actual API call
      // const response = await axios.post('/api/v1/auth/login', {
      //   email: formData.email,
      //   password: formData.password,
      //   rememberMe: formData.rememberMe,
      // });

      // if (response.data.success) {
      //   alert('Login successful!');
      //   navigate('/dashboard'); // Redirect to dashboard or home
      // } else {
      //   setErrors({ general: response.data.message || 'Login failed.' });
      // }

      // Simulating API call for demonstration
      await new Promise(resolve => setTimeout(resolve, 1500));
      // alert('Login successful! (Demo)');
      navigate('/dashboard'); // Example redirect
    } catch (apiError) {
      console.error('Login API error:', apiError.response?.data || apiError.message);
      setErrors({ general: apiError.response?.data?.message || 'An unexpected error occurred. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="signup-split-container">
      {/* Left Split - Form Content */}
      <div className="signup-split-left">
        <motion.div // Apply framer-motion to the form container
          className="signup-form-outer-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <form onSubmit={handleSubmit} className="signup-form-main">
            <h2 className="signup-heading" style={{ textAlign: 'center', marginBottom: 8 }}>Sign In</h2>
            <p className="signup-desc" style={{ textAlign: 'center', marginBottom: 24, color: '#6b7280', fontWeight: 500, fontSize: 16 }}>
              Welcome back! Please log in to your account.
            </p>
            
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
            
            <div className="password-options" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12, marginBottom: 20 }}>
                <label className="signup-label-main" style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 500, fontSize: 15, margin: 0 }}>
                    <input 
                        type="checkbox" 
                        name="rememberMe" // Changed name to rememberMe
                        checked={formData.rememberMe} 
                        onChange={handleInputChange} // Use handleInputChange
                        style={{ width: 16, height: 16 }} 
                    />
                    <span>Remember me</span>
                </label>
                <Link to="/auth/reset-password" className="forgot-password" style={{ color: '#2563eb', fontWeight: 600, fontSize: 14, textDecoration: 'none' }}>Forgot Password?</Link>
            </div>
            
            {errors.general && <div className="signup-error-main" style={{ textAlign: 'center' }}>{errors.general}</div>} {/* General error message from API */}

            <motion.button // Apply framer-motion to the button
              type="submit"
              className="btn btn-primary btn-large"
              disabled={isSubmitting}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
            >
              {isSubmitting ? 'Signing In...' : 'Login'}
            </motion.button>
            
            <div className="signup-login-link">
              Don&apos;t have an account? <Link to="/auth/signup-type">Sign up</Link>
            </div>
          </form>
        </motion.div>
      </div>
      
      {/* Right Split - Image and Overlay Text */}
      <div 
        className="signup-split-right" 
        style={{ 
          backgroundImage: "url('/high-angle-man-working-as-lawyer.jpg')", 
          backgroundSize: 'cover', 
          backgroundPosition: 'center' 
        }}
      >
        <div 
          className="signup-split-overlay" 
          style={{ 
            background: 'rgba(30, 41, 59, 0.32)', 
            color: '#fff', 
            height: '100%', 
            display: 'flex', 
            flexDirection: 'column', 
            justifyContent: 'center', 
            alignItems: 'center', 
            textAlign: 'center' 
          }}
        >
          {/* Content from Login.jsx's auth-image overlay */}
          <h2 style={{ color: '#fff', textShadow: '0 2px 8px rgba(0,0,0,0.35)' }}>Expert Legal Support Awaits</h2>
          <p style={{ color: '#fff', textShadow: '0 2px 8px rgba(0,0,0,0.35)' }}>Access your personalized legal dashboard and connect with your attorneys</p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;