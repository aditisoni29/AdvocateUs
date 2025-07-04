import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../AuthContext';

// Legal practice areas
const LEGAL_PRACTICE_AREAS = [
  'Family Law', 'Criminal Defense', 'Personal Injury', 'Estate Planning',
  'Corporate Law', 'Intellectual Property', 'Immigration', 'Tax Law',
  'Real Estate', 'Labor & Employment', 'Bankruptcy', 'Civil Litigation'
];

// Firm size options
const FIRM_SIZE_OPTIONS = [
  { value: '', label: 'Select size' },
  { value: '1', label: 'Solo Practitioner' },
  { value: '2-5', label: '2-5 attorneys' },
  { value: '6-10', label: '6-10 attorneys' },
  { value: '11-20', label: '11-20 attorneys' },
  { value: '21-50', label: '21-50 attorneys' },
  { value: '51-100', label: '51-100 attorneys' },
  { value: '101+', label: '101+ attorneys' }
];

// US states for jurisdiction selection
const US_STATES = [
  'Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California', 'Colorado',
  'Connecticut', 'Delaware', 'Florida', 'Georgia', 'Hawaii', 'Idaho',
  'Illinois', 'Indiana', 'Iowa', 'Kansas', 'Kentucky', 'Louisiana',
  'Maine', 'Maryland', 'Massachusetts', 'Michigan', 'Minnesota',
  'Mississippi', 'Missouri', 'Montana', 'Nebraska', 'Nevada',
  'New Hampshire', 'New Jersey', 'New Mexico', 'New York',
  'North Carolina', 'North Dakota', 'Ohio', 'Oklahoma', 'Oregon',
  'Pennsylvania', 'Rhode Island', 'South Carolina', 'South Dakota',
  'Tennessee', 'Texas', 'Utah', 'Vermont', 'Virginia', 'Washington',
  'West Virginia', 'Wisconsin', 'Wyoming'
];

// Simplified firm sizes for checkbox groups
const FIRM_SIZES_SIMPLE = ['Solo', '2-5', '6-10', '11-50', '51-100', '100+'];

const Signup = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  
  // Form configuration
  const formConfig = {
    validation: {
      firstName: { required: true, message: 'First name is required' },
      lastName: { required: true, message: 'Last name is required' },
      email: { 
        required: true, 
        pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        message: 'Valid email is required' 
      },
      password: { 
        required: true, 
        minLength: 8,
        message: 'Password must be at least 8 characters' 
      },
      confirmPassword: {
        validate: (value, formData) => value === formData.password,
        message: 'Passwords do not match'
      },
      adminBarNumber: { required: true, message: 'Bar number is required' },
      barNumber: { required: true, message: 'Bar number is required' },
      firmName: { required: true, message: 'Firm name is required' },
      firmSize: { required: true, message: 'Firm size is required' },
      practiceAreas: { 
        validate: (value) => value.length > 0,
        message: 'Select at least one practice area' 
      },
      specialties: { 
        validate: (value) => value.length > 0,
        message: 'Select at least one specialty' 
      },
      yearsOfExperience: { required: true, message: 'Years of experience is required' }
    }
  };

  // Form state
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    userType: 'admin',
    barNumber: '',
    adminBarNumber: '',
    adminPosition: '',
    adminEmail: '',
    practiceAreas: [],
    yearsOfExperience: '',
    bio: '',
    firmName: '',
    firmStructure: '',
    firmSize: '',
    foundedYear: '',
    jurisdictions: '',
    specialties: [],
    mainOfficeLocation: '',
    firmDescription: '',
    billingInfo: ''
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [step, setStep] = useState(1);
  const [showPassword, setShowPassword] = useState(false);

  // Handle form changes
  const handleChange = useCallback((e) => {
    const { name, value, type, checked } = e.target;
    
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  }, [errors]);

  // Handle checkbox array changes
  const handleArrayChange = useCallback((e, field) => {
    const { value, checked } = e.target;
    
    setFormData(prev => {
      const currentArray = prev[field] || [];
      return {
        ...prev,
        [field]: checked 
          ? [...currentArray, value] 
          : currentArray.filter(item => item !== value)
      };
    });
    
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  }, [errors]);

  // Validate form fields
  const validateFields = useCallback((fields) => {
    const newErrors = {};
    
    fields.forEach(field => {
      const config = formConfig.validation[field];
      if (!config) return;
      
      const value = formData[field];
      let isValid = true;
      
      if (config.required && !value) {
        isValid = false;
      }
      
      if (config.pattern && !config.pattern.test(value)) {
        isValid = false;
      }
      
      if (config.minLength && value.length < config.minLength) {
        isValid = false;
      }
      
      if (typeof config.validate === 'function' && !config.validate(value, formData)) {
        isValid = false;
      }
      
      if (!isValid) {
        newErrors[field] = config.message;
      }
    });
    
    return newErrors;
  }, [formData]);

  // Handle next step
  const handleNextStep = useCallback(() => {
    const basicFields = ['firstName', 'lastName', 'email', 'password', 'confirmPassword', 'userType'];
    const validationErrors = validateFields(basicFields);
    
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    
    if (formData.userType !== 'admin' || step === 2) {
      setStep(2);
    } else {
      handleSubmit();
    }
  }, [step, formData.userType, validateFields]);

  // Handle form submission
  const handleSubmit = useCallback(async (e) => {
    e?.preventDefault();
    setIsSubmitting(true);
    
    try {
      let validationErrors = {};
      const basicFields = ['firstName', 'lastName', 'email', 'password', 'confirmPassword', 'userType'];
      
      if (step === 1) {
        validationErrors = validateFields(basicFields);
      } else {
        const typeFields = {
          admin: ['adminBarNumber', 'adminPosition', 'firmName', 'firmSize', 'specialties'],
          attorney: ['barNumber', 'yearsOfExperience', 'practiceAreas'],
          firm: ['firmName', 'firmSize', 'specialties']
        }[formData.userType];
        
        validationErrors = validateFields(typeFields);
      }
      
      if (Object.keys(validationErrors).length > 0) {
        setErrors(validationErrors);
        setIsSubmitting(false);
        return;
      }
      
      await register(formData);
      navigate('/profile');
    } catch (error) {
      setErrors({ submit: error.message });
    } finally {
      setIsSubmitting(false);
    }
  }, [step, formData, validateFields, register, navigate]);

  // Animation variants
  const formVariants = {
    hidden: { opacity: 0, x: -50 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.5 } },
    exit: { opacity: 0, x: 50, transition: { duration: 0.5 } }
  };

  // Form sections
  const renderBasicInfo = () => (
    <>
      <div className="form-row">
        <FormField
          label="First Name"
          name="firstName"
          value={formData.firstName}
          onChange={handleChange}
          error={errors.firstName}
          required
        />
        <FormField
          label="Last Name"
          name="lastName"
          value={formData.lastName}
          onChange={handleChange}
          error={errors.lastName}
          required
        />
      </div>
      
      <FormField
        label="Email Address"
        name="email"
        type="email"
        value={formData.email}
        onChange={handleChange}
        error={errors.email}
        required
      />
      
      <FormField
        label="Password"
        name="password"
        type={showPassword ? 'text' : 'password'}
        value={formData.password}
        onChange={handleChange}
        error={errors.password}
        required
        icon={
          <button 
            type="button" 
            className="password-toggle"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? '👁️' : '👁️‍🗨️'}
          </button>
        }
      />
      
      <FormField
        label="Confirm Password"
        name="confirmPassword"
        type={showPassword ? 'text' : 'password'}
        value={formData.confirmPassword}
        onChange={handleChange}
        error={errors.confirmPassword}
        required
      />
      
      <div className="form-group user-type-selection">
        <p className="selection-label">I am a:</p>
        <div className="selection-options">
          {[
            { value: 'attorney', label: 'Solo Attorney', icon: 'attorney' },
            { value: 'firm', label: 'Law Firm', icon: 'firm' },
            { value: 'admin', label: 'Law Firm Admin', icon: 'admin' }
          ].map(option => (
            <UserTypeOption
              key={option.value}
              value={option.value}
              label={option.label}
              icon={option.icon}
              checked={formData.userType === option.value}
              onChange={handleChange}
            />
          ))}
        </div>
      </div>
    </>
  );

  const renderAdminInfo = () => (
    <>
      <h2 className="form-section-title">Firm Administrator Information</h2>
      <div className="form-row">
        <FormField
          label="Your Bar Number"
          name="adminBarNumber"
          value={formData.adminBarNumber}
          onChange={handleChange}
          error={errors.adminBarNumber}
          required
          placeholder="Required for verification"
        />
        
        <FormSelect
          label="Your Position"
          name="adminPosition"
          value={formData.adminPosition}
          onChange={handleChange}
          options={[
            { value: '', label: 'Select your position' },
            { value: 'Managing Partner', label: 'Managing Partner' },
            { value: 'Administrative Partner', label: 'Administrative Partner' },
            { value: 'Firm Administrator', label: 'Firm Administrator' },
            { value: 'Operations Manager', label: 'Operations Manager' },
            { value: 'Other', label: 'Other' }
          ]}
        />
      </div>
      
      <FormField
        label="Administrative Email"
        name="adminEmail"
        type="email"
        value={formData.adminEmail}
        onChange={handleChange}
        placeholder="Firm administrative contact email"
      />
      
      <h2 className="form-section-title">Firm Information</h2>
      <FormField
        label="Firm Legal Name"
        name="firmName"
        value={formData.firmName}
        onChange={handleChange}
        error={errors.firmName}
        required
        placeholder="As registered with state bar"
      />
      
      <div className="form-row">
        <FormSelect
          label="Firm Structure"
          name="firmStructure"
          value={formData.firmStructure}
          onChange={handleChange}
          options={[
            { value: '', label: 'Select structure' },
            { value: 'Sole Proprietorship', label: 'Sole Proprietorship' },
            { value: 'Partnership', label: 'Partnership' },
            { value: 'LLP', label: 'Limited Liability Partnership (LLP)' },
            { value: 'PC', label: 'Professional Corporation (PC)' },
            { value: 'LLC', label: 'Limited Liability Company (LLC)' }
          ]}
        />
        
        <FormSelect
          label="Number of Attorneys"
          name="firmSize"
          value={formData.firmSize}
          onChange={handleChange}
          error={errors.firmSize}
          required
          options={FIRM_SIZE_OPTIONS}
        />
      </div>
      
      <div className="form-row">
        <FormField
          label="Year Established"
          name="foundedYear"
          type="number"
          min="1800"
          max={new Date().getFullYear()}
          value={formData.foundedYear}
          onChange={handleChange}
        />
        
        <FormField
          label="Primary Jurisdiction(s)"
          name="jurisdictions"
          value={formData.jurisdictions}
          onChange={handleChange}
          placeholder="States/countries where licensed"
        />
      </div>
      
      <FormField
        label="Main Office Address"
        name="mainOfficeLocation"
        value={formData.mainOfficeLocation}
        onChange={handleChange}
        placeholder="Street address, City, State, ZIP"
      />
      
      <CheckboxGroup
        label="Firm Practice Areas"
        hint="Select all that apply (used for client matching)"
        name="specialties"
        options={LEGAL_PRACTICE_AREAS}
        selected={formData.specialties}
        onChange={(e) => handleArrayChange(e, 'specialties')}
        error={errors.specialties}
        columns={3}
      />
      
      <FormField
        label="Firm Overview"
        name="firmDescription"
        type="textarea"
        rows={5}
        value={formData.firmDescription}
        onChange={handleChange}
        placeholder="Brief description of your firm's history, philosophy, and notable achievements..."
      />
      
      <FormField
        label="Billing Information"
        name="billingInfo"
        type="textarea"
        rows={3}
        value={formData.billingInfo}
        onChange={handleChange}
        placeholder="Standard billing rates, payment terms, etc."
      />
    </>
  );

  const renderAttorneyInfo = () => (
    <>
      <div className="form-row">
        <FormField
          label="Bar Number"
          name="barNumber"
          value={formData.barNumber}
          onChange={handleChange}
          error={errors.barNumber}
          required
        />
        
        <FormField
          label="Years of Experience"
          name="yearsOfExperience"
          type="number"
          min="0"
          max="70"
          value={formData.yearsOfExperience}
          onChange={handleChange}
          error={errors.yearsOfExperience}
          required
        />
      </div>
      
      <CheckboxGroup
        label="Practice Areas"
        name="practiceAreas"
        options={LEGAL_PRACTICE_AREAS}
        selected={formData.practiceAreas}
        onChange={(e) => handleArrayChange(e, 'practiceAreas')}
        error={errors.practiceAreas}
      />
      
      <FormField
        label="Professional Bio"
        name="bio"
        type="textarea"
        rows={4}
        value={formData.bio}
        onChange={handleChange}
        placeholder="Tell potential clients about your background and expertise..."
      />
    </>
  );

  const renderFirmInfo = () => (
    <>
      <FormField
        label="Firm Name"
        name="firmName"
        value={formData.firmName}
        onChange={handleChange}
        error={errors.firmName}
        required
      />
      
      <div className="form-row">
        <FormSelect
          label="Firm Size"
          name="firmSize"
          value={formData.firmSize}
          onChange={handleChange}
          error={errors.firmSize}
          required
          options={FIRM_SIZE_OPTIONS}
        />
        
        <FormField
          label="Founded Year"
          name="foundedYear"
          type="number"
          min="1800"
          max={new Date().getFullYear()}
          value={formData.foundedYear}
          onChange={handleChange}
        />
      </div>
      
      <FormField
        label="Main Office Location"
        name="mainOfficeLocation"
        value={formData.mainOfficeLocation}
        onChange={handleChange}
        placeholder="City, State"
      />
      
      <CheckboxGroup
        label="Firm Specialties"
        name="specialties"
        options={LEGAL_PRACTICE_AREAS}
        selected={formData.specialties}
        onChange={(e) => handleArrayChange(e, 'specialties')}
        error={errors.specialties}
      />
    </>
  );

  return (
    <div className="auth-page signup-page">
      <motion.div 
        className="auth-container"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="auth-content">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
            <h1>Create Your Account</h1>
            <p className="auth-subtitle">
              {step === 1 
                ? 'Join AdvocateUs to connect with top legal professionals' 
                : `Complete your ${formData.userType} profile`}
            </p>
          </motion.div>
          
          <AnimatePresence mode="wait">
            <motion.form
              key={step}
              variants={formVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="auth-form"
              onSubmit={step === 2 || formData.userType === 'admin' ? handleSubmit : handleNextStep}
            >
              {step === 1 ? (
                renderBasicInfo()
              ) : (
                <>
                  {formData.userType === 'admin' && renderAdminInfo()}
                  {formData.userType === 'attorney' && renderAttorneyInfo()}
                  {formData.userType === 'firm' && renderFirmInfo()}
                </>
              )}
              
              {errors.submit && <div className="error-message error-banner">{errors.submit}</div>}
              
              <div className="form-buttons">
                {step === 2 && (
                  <motion.button 
                    type="button" 
                    className="btn btn-secondary"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setStep(1)}
                  >
                    Back
                  </motion.button>
                )}
                
                <motion.button 
                  type={step === 1 ? 'button' : 'submit'}
                  className="btn btn-primary"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.98 }}
                  disabled={isSubmitting}
                  onClick={step === 1 ? handleNextStep : null}
                >
                  {isSubmitting && <span className="spinner"></span>}
                  {step === 1 ? 'Continue' : 'Create Account'}
                </motion.button>
              </div>
            </motion.form>
          </AnimatePresence>
          
          <div className="auth-redirect">
            <p>Already have an account? <Link to="/login">Log In</Link></p>
          </div>
        </div>
        
        <div className="auth-image">
          <div className="overlay">
            <h2>Your Journey to Justice Starts Here</h2>
            <p>Join thousands of clients who have found the perfect legal representation through AdvocateUs</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

// Reusable Form Components
const FormField = ({ 
  label, 
  name, 
  type = 'text', 
  value, 
  onChange, 
  error, 
  required = false, 
  placeholder = '', 
  icon = null,
  ...props 
}) => (
  <div className={`form-group ${error ? 'has-error' : ''}`}>
    <label htmlFor={name}>
      {label}
      {required && <span className="required">*</span>}
    </label>
    {type === 'textarea' ? (
      <textarea
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        {...props}
      />
    ) : (
      <div className="input-with-icon">
        <input
          type={type}
          id={name}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          {...props}
        />
        {icon}
      </div>
    )}
    {error && <span className="error-message">{error}</span>}
  </div>
);

const FormSelect = ({ 
  label, 
  name, 
  value, 
  onChange, 
  options, 
  error, 
  required = false 
}) => (
  <div className={`form-group ${error ? 'has-error' : ''}`}>
    <label htmlFor={name}>
      {label}
      {required && <span className="required">*</span>}
    </label>
    <select
      id={name}
      name={name}
      value={value}
      onChange={onChange}
    >
      {options.map(option => (
        <option key={option.value || option} value={option.value || option}>
          {option.label || option}
        </option>
      ))}
    </select>
    {error && <span className="error-message">{error}</span>}
  </div>
);

const CheckboxGroup = ({ 
  label, 
  name, 
  options, 
  selected = [], 
  onChange, 
  error, 
  hint = '', 
  columns = 2 
}) => (
  <div className={`form-group checkbox-group ${error ? 'has-error' : ''}`}>
    <label>{label}</label>
    {hint && <p className="form-hint">{hint}</p>}
    <div className={`checkbox-grid cols-${columns}`}>
      {options.map(option => (
        <label key={option} className="checkbox-label">
          <input
            type="checkbox"
            name={name}
            value={option}
            checked={selected.includes(option)}
            onChange={onChange}
          />
          <span>{option}</span>
        </label>
      ))}
    </div>
    {error && <span className="error-message">{error}</span>}
  </div>
);

const UserTypeOption = ({ value, label, icon, checked, onChange }) => {
  const icons = {
    attorney: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
      </svg>
    ),
    firm: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
        <polyline points="9 22 9 12 15 12 15 22"/>
      </svg>
    ),
    admin: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
        <circle cx="8.5" cy="7" r="4"/>
        <line x1="20" y1="8" x2="20" y2="14"/>
        <line x1="23" y1="11" x2="17" y2="11"/>
      </svg>
    )
  };

  return (
    <motion.label 
      className={`selection-option ${checked ? 'selected' : ''}`}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <input
        type="radio"
        name="userType"
        value={value}
        checked={checked}
        onChange={onChange}
      />
      <div className="option-content">
        <div className={`option-icon ${icon}-icon`}>
          {icons[icon]}
        </div>
        <span>{label}</span>
      </div>
    </motion.label>
  );
};

export default Signup;









// import React, { useState, useEffect } from 'react';
// import { Link, useNavigate } from 'react-router-dom';
// import { motion, AnimatePresence } from 'framer-motion';
// import { useAuth } from '../AuthContext';

// function Signup() {
//   const { register } = useAuth();
//   const navigate = useNavigate();
  
//   // Basic user data
//   const [formData, setFormData] = useState({
//     firstName: '',
//     lastName: '',
//     email: '',
//     password: '',
//     confirmPassword: '',
//     userType: 'admin' // Changed default to 'admin'
//   });
  
//   // Attorney data
//   const [attorneyData, setAttorneyData] = useState({
//     barNumber: '',
//     practiceAreas: [],
//     yearsOfExperience: '',
//     bio: ''
//   });
  
//   // Firm data
//   const [firmData, setFirmData] = useState({
//     firmName: '',
//     firmSize: '',
//     foundedYear: '',
//     specialties: [],
//     mainOfficeLocation: ''
//   });
  
//   // Admin data (combines attorney and firm info)
//   const [adminData, setAdminData] = useState({
//     barNumber: '',
//     practiceAreas: [],
//     yearsOfExperience: '',
//     bio: '',
//     firmName: '',
//     firmSize: '',
//     foundedYear: '',
//     specialties: [],
//     mainOfficeLocation: ''
//   });

//   const [errors, setErrors] = useState({});
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [step, setStep] = useState(1);
  
//   // Practice area and specialties options
//   const practiceAreas = [
//     'Family Law', 'Criminal Defense', 'Personal Injury', 'Estate Planning',
//     'Corporate Law', 'Intellectual Property', 'Immigration', 'Tax Law',
//     'Real Estate', 'Labor & Employment', 'Bankruptcy', 'Civil Litigation'
//   ];
  
//   const firmSizes = ['Solo', '2-5', '6-10', '11-50', '51-100', '100+'];

//   // Handle basic form changes
//   const handleChange = (e) => {
//     const { name, value, type, checked } = e.target;
//     setFormData({
//       ...formData,
//       [name]: type === 'checkbox' ? checked : value
//     });
    
//     if (errors[name]) {
//       setErrors({
//         ...errors,
//         [name]: ''
//       });
//     }
//   };
  
//   // Handle checkbox changes for arrays
//   const handleCheckboxChange = (e, setter, field) => {
//     const { value, checked } = e.target;
//     setter(prev => {
//       if (checked) {
//         return { ...prev, [field]: [...prev[field], value] };
//       } else {
//         return { ...prev, [field]: prev[field].filter(item => item !== value) };
//       }
//     });
//   };
  
//   // Handle change for type-specific data
//   const handleTypeDataChange = (e, setter) => {
//     const { name, value } = e.target;
//     setter(prev => ({
//       ...prev,
//       [name]: value
//     }));
    
//     if (errors[name]) {
//       setErrors({
//         ...errors,
//         [name]: ''
//       });
//     }
//   };
  
//   // Update step based on user type
//   useEffect(() => {
//     if (step === 1 && formData.userType !== 'admin') {
//       setStep(1);
//     }
//   }, [formData.userType, step]);
  
//   // Validate the basic info form (step 1)
//   const validateBasicInfo = () => {
//     const newErrors = {};
    
//     if (!formData.firstName.trim()) {
//       newErrors.firstName = 'First name is required';
//     }
    
//     if (!formData.lastName.trim()) {
//       newErrors.lastName = 'Last name is required';
//     }
    
//     const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
//     if (!formData.email.trim() || !emailRegex.test(formData.email)) {
//       newErrors.email = 'Valid email is required';
//     }
    
//     if (formData.password.length < 8) {
//       newErrors.password = 'Password must be at least 8 characters';
//     }
    
//     if (formData.password !== formData.confirmPassword) {
//       newErrors.confirmPassword = 'Passwords do not match';
//     }
    
//     return newErrors;
//   };
  
//   // Validate the type-specific form (step 2)
//   const validateTypeSpecificInfo = () => {
//     const newErrors = {};
    
//     if (formData.userType === 'attorney') {
//       if (!attorneyData.barNumber) {
//         newErrors.barNumber = 'Bar number is required';
//       }
//       if (attorneyData.practiceAreas.length === 0) {
//         newErrors.practiceAreas = 'Select at least one practice area';
//       }
//       if (!attorneyData.yearsOfExperience) {
//         newErrors.yearsOfExperience = 'Years of experience is required';
//       }
//     } else if (formData.userType === 'firm') {
//       if (!firmData.firmName.trim()) {
//         newErrors.firmName = 'Firm name is required';
//       }
//       if (!firmData.firmSize) {
//         newErrors.firmSize = 'Firm size is required';
//       }
//       if (firmData.specialties.length === 0) {
//         newErrors.specialties = 'Select at least one specialty';
//       }
//     } else if (formData.userType === 'admin') {
//       if (!adminData.barNumber) {
//         newErrors.barNumber = 'Bar number is required';
//       }
//       if (adminData.practiceAreas.length === 0) {
//         newErrors.practiceAreas = 'Select at least one practice area';
//       }
//       if (!adminData.firmName.trim()) {
//         newErrors.firmName = 'Firm name is required';
//       }
//       if (!adminData.firmSize) {
//         newErrors.firmSize = 'Firm size is required';
//       }
//     }
    
//     return newErrors;
//   };
  
//   // Handle next step
//   const handleNextStep = () => {
//     const validationErrors = validateBasicInfo();
    
//     if (Object.keys(validationErrors).length > 0) {
//       setErrors(validationErrors);
//       return;
//     }
    
//     setStep(2);
//   };
  
//   // Handle submission
//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setIsSubmitting(true);
    
//     try {
//       let validationErrors = {};
      
//       if (step === 1) {
//         validationErrors = validateBasicInfo();
//         if (Object.keys(validationErrors).length > 0) {
//           setErrors(validationErrors);
//           setIsSubmitting(false);
//           return;
//         }
        
//         if (formData.userType !== 'admin') {
//           setStep(2);
//           setIsSubmitting(false);
//           return;
//         }
//       } else if (step === 2) {
//         validationErrors = validateTypeSpecificInfo();
//         if (Object.keys(validationErrors).length > 0) {
//           setErrors(validationErrors);
//           setIsSubmitting(false);
//           return;
//         }
//       }
      
//       // Combine all data based on user type
//       let userData = { ...formData };
      
//       if (formData.userType === 'admin') {
//         userData = { ...userData, ...adminData };
//       } else if (formData.userType === 'attorney') {
//         userData = { ...userData, ...attorneyData };
//       } else if (formData.userType === 'firm') {
//         userData = { ...userData, ...firmData };
//       }
      
//       // Register the user
//       await register(userData);
      
//       // Navigate to the appropriate profile
//       navigate('/profile');
      
//     } catch (error) {
//       setErrors({ submit: error.message });
//       setIsSubmitting(false);
//     }
//   };
  
//   // Animation variants
//   const formVariants = {
//     hidden: { opacity: 0, x: -50 },
//     visible: { opacity: 1, x: 0, transition: { duration: 0.5 } },
//     exit: { opacity: 0, x: 50, transition: { duration: 0.5 } }
//   };
  
//   return (
//     <div className="auth-page signup-page">
//       <motion.div 
//         className="auth-container"
//         initial={{ opacity: 0, y: 20 }}
//         animate={{ opacity: 1, y: 0 }}
//         transition={{ duration: 0.6 }}
//       >
//         <div className="auth-content">
//           <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
//             <h1>Create Your Account</h1>
//             <p className="auth-subtitle">
//               {step === 1 
//                 ? 'Join AdvocateUs to connect with top legal professionals' 
//                 : `Complete your ${formData.userType === 'attorney' ? 'attorney' : 
//                    formData.userType === 'firm' ? 'law firm' : 'law firm admin'} profile`}
//             </p>
//           </motion.div>
          
//           <AnimatePresence mode="wait">
//             {step === 1 ? (
//               <motion.form 
//                 key="step1"
//                 variants={formVariants}
//                 initial="hidden"
//                 animate="visible"
//                 exit="exit"
//                 className="auth-form"
//               >
//                 <div className="form-row">
//                   <div className="form-group">
//                     <label htmlFor="firstName">First Name</label>
//                     <input
//                       type="text"
//                       id="firstName"
//                       name="firstName"
//                       value={formData.firstName}
//                       onChange={handleChange}
//                       className={errors.firstName ? 'error' : ''}
//                     />
//                     {errors.firstName && <span className="error-message">{errors.firstName}</span>}
//                   </div>
                  
//                   <div className="form-group">
//                     <label htmlFor="lastName">Last Name</label>
//                     <input
//                       type="text"
//                       id="lastName"
//                       name="lastName"
//                       value={formData.lastName}
//                       onChange={handleChange}
//                       className={errors.lastName ? 'error' : ''}
//                     />
//                     {errors.lastName && <span className="error-message">{errors.lastName}</span>}
//                   </div>
//                 </div>
                
//                 <div className="form-group">
//                   <label htmlFor="email">Email Address</label>
//                   <input
//                     type="email"
//                     id="email"
//                     name="email"
//                     value={formData.email}
//                     onChange={handleChange}
//                     className={errors.email ? 'error' : ''}
//                   />
//                   {errors.email && <span className="error-message">{errors.email}</span>}
//                 </div>
                
//                 <div className="form-group">
//                   <label htmlFor="password">Password</label>
//                   <input
//                     type="password"
//                     id="password"
//                     name="password"
//                     value={formData.password}
//                     onChange={handleChange}
//                     className={errors.password ? 'error' : ''}
//                   />
//                   {errors.password && <span className="error-message">{errors.password}</span>}
//                 </div>
                
//                 <div className="form-group">
//                   <label htmlFor="confirmPassword">Confirm Password</label>
//                   <input
//                     type="password"
//                     id="confirmPassword"
//                     name="confirmPassword"
//                     value={formData.confirmPassword}
//                     onChange={handleChange}
//                     className={errors.confirmPassword ? 'error' : ''}
//                   />
//                   {errors.confirmPassword && <span className="error-message">{errors.confirmPassword}</span>}
//                 </div>
                
//                 <div className="form-group user-type-selection">
//                   <p className="selection-label">I am a:</p>
//                   <div className="selection-options">

                    
//                     <motion.label 
//                       className={`selection-option ${formData.userType === 'attorney' ? 'selected' : ''}`}
//                       whileHover={{ scale: 1.02 }}
//                       whileTap={{ scale: 0.98 }}>
//                       <input
//                         type="radio"
//                         name="userType"
//                         value="attorney"
//                         checked={formData.userType === 'attorney'}
//                         onChange={handleChange}
//                       />
//                       <div className="option-content">
//                         <div className="option-icon attorney-icon">
//                           <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//                             <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
//                           </svg>
//                         </div>
//                         <span>Solo Attorney</span>
//                       </div>
//                     </motion.label>
                    
//                     <motion.label 
//                       className={`selection-option ${formData.userType === 'firm' ? 'selected' : ''}`}
//                       whileHover={{ scale: 1.02 }}
//                       whileTap={{ scale: 0.98 }}
//                     >
//                       <input
//                         type="radio"
//                         name="userType"
//                         value="firm"
//                         checked={formData.userType === 'firm'}
//                         onChange={handleChange}
//                       />
//                       <div className="option-content">
//                         <div className="option-icon firm-icon">
//                           <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//                             <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
//                             <polyline points="9 22 9 12 15 12 15 22"></polyline>
//                           </svg>
//                         </div>
//                         <span>Law Firm</span>
//                       </div>
//                     </motion.label>
//                                         <motion.label 
//                       className={`selection-option ${formData.userType === 'admin' ? 'selected' : ''}`}
//                       whileHover={{ scale: 1.02 }}
//                       whileTap={{ scale: 0.98 }}>
//                       <input
//                         type="radio"
//                         name="userType"
//                         value="admin"
//                         checked={formData.userType === 'admin'}
//                         onChange={handleChange}/>
//                       <div className="option-content">
//                         <div className="option-icon admin-icon">
//                           <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//                             <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
//                             <circle cx="8.5" cy="7" r="4"></circle>
//                             <line x1="20" y1="8" x2="20" y2="14"></line>
//                             <line x1="23" y1="11" x2="17" y2="11"></line>
//                           </svg>
//                         </div>
//                         <span>Law Firm Admin</span>
//                       </div>
//                     </motion.label>
//                   </div>
//                 </div>
                
//                 {errors.submit && <div className="error-message error-banner">{errors.submit}</div>}
                
//                 <motion.button 
//                   type="button" 
//                   className="btn btn-primary btn-full"
//                   whileHover={{ scale: 1.03 }}
//                   whileTap={{ scale: 0.98 }}
//                   onClick={formData.userType === 'admin' ? handleNextStep : handleNextStep}
//                   disabled={isSubmitting}
//                 >
//                   {isSubmitting && <span className="spinner"></span>}
//                   Continue
//                 </motion.button>
//               </motion.form>
//             ) : (
//               <motion.form 
//                 key="step2"
//                 variants={formVariants}
//                 initial="hidden"
//                 animate="visible"
//                 exit="exit"
//                 className="auth-form"
//                 onSubmit={handleSubmit}
//               >



//                 {formData.userType === 'admin' && (
//                   <>




// <h2 className="form-section-title">Firm Administrator Information</h2>
// <div className="form-row">
//   <div className="form-group">
//     <label htmlFor="adminBarNumber">Your Bar Number</label>
//     <input
//       type="text"
//       id="adminBarNumber"
//       name="adminBarNumber"
//       value={adminData.adminBarNumber}
//       onChange={(e) => handleTypeDataChange(e, setAdminData)}
//       className={errors.adminBarNumber ? 'error' : ''}
//       placeholder="Required for verification"
//     />
//     {errors.adminBarNumber && <span className="error-message">{errors.adminBarNumber}</span>}
//   </div>
  
//   <div className="form-group">
//     <label htmlFor="adminPosition">Your Position</label>
//     <select
//       id="adminPosition"
//       name="adminPosition"
//       value={adminData.adminPosition}
//       onChange={(e) => handleTypeDataChange(e, setAdminData)}
//       className={errors.adminPosition ? 'error' : ''}
//     >
//       <option value="">Select your position</option>
//       <option value="Managing Partner">Managing Partner</option>
//       <option value="Administrative Partner">Administrative Partner</option>
//       <option value="Firm Administrator">Firm Administrator</option>
//       <option value="Operations Manager">Operations Manager</option>
//       <option value="Other">Other</option>
//     </select>
//     {errors.adminPosition && <span className="error-message">{errors.adminPosition}</span>}
//   </div>
// </div>

// <div className="form-group">
//   <label htmlFor="adminEmail">Administrative Email</label>
//   <input
//     type="email"
//     id="adminEmail"
//     name="adminEmail"
//     value={adminData.adminEmail}
//     onChange={(e) => handleTypeDataChange(e, setAdminData)}
//     className={errors.adminEmail ? 'error' : ''}
//     placeholder="Firm administrative contact email"
//   />
//   {errors.adminEmail && <span className="error-message">{errors.adminEmail}</span>}
// </div>

// <h2 className="form-section-title">Firm Information</h2>
// <div className="form-group">
//   <label htmlFor="firmName">Firm Legal Name</label>
//   <input
//     type="text"
//     id="firmName"
//     name="firmName"
//     value={adminData.firmName}
//     onChange={(e) => handleTypeDataChange(e, setAdminData)}
//     className={errors.firmName ? 'error' : ''}
//     placeholder="As registered with state bar"
//   />
//   {errors.firmName && <span className="error-message">{errors.firmName}</span>}
// </div>

// <div className="form-row">
//   <div className="form-group">
//     <label htmlFor="firmStructure">Firm Structure</label>
//     <select
//       id="firmStructure"
//       name="firmStructure"
//       value={adminData.firmStructure}
//       onChange={(e) => handleTypeDataChange(e, setAdminData)}
//     >
//       <option value="">Select structure</option>
//       <option value="Sole Proprietorship">Sole Proprietorship</option>
//       <option value="Partnership">Partnership</option>
//       <option value="Limited Liability Partnership (LLP)">Limited Liability Partnership (LLP)</option>
//       <option value="Professional Corporation (PC)">Professional Corporation (PC)</option>
//       <option value="Limited Liability Company (LLC)">Limited Liability Company (LLC)</option>
//     </select>
//   </div>
  
//   <div className="form-group">
//     <label htmlFor="firmSize">Number of Attorneys</label>
//     <select
//       id="firmSize"
//       name="firmSize"
//       value={adminData.firmSize}
//       onChange={(e) => handleTypeDataChange(e, setAdminData)}
//       className={errors.firmSize ? 'error' : ''}
//     >
//       <option value="">Select size</option>
//       <option value="1">Solo Practitioner</option>
//       <option value="2-5">2-5 attorneys</option>
//       <option value="6-10">6-10 attorneys</option>
//       <option value="11-20">11-20 attorneys</option>
//       <option value="21-50">21-50 attorneys</option>
//       <option value="51-100">51-100 attorneys</option>
//       <option value="101+">101+ attorneys</option>
//     </select>
//     {errors.firmSize && <span className="error-message">{errors.firmSize}</span>}
//   </div>
// </div>

// <div className="form-row">
//   <div className="form-group">
//     <label htmlFor="foundedYear">Year Established</label>
//     <input
//       type="number"
//       id="foundedYear"
//       name="foundedYear"
//       min="1800"
//       max={new Date().getFullYear()}
//       value={adminData.foundedYear}
//       onChange={(e) => handleTypeDataChange(e, setAdminData)}
//     />
//   </div>
  
//   <div className="form-group">
//     <label htmlFor="jurisdictions">Primary Jurisdiction(s)</label>
//     <input
//       type="text"
//       id="jurisdictions"
//       name="jurisdictions"
//       value={adminData.jurisdictions}
//       onChange={(e) => handleTypeDataChange(e, setAdminData)}
//       placeholder="States/countries where licensed"
//     />
//   </div>
// </div>

// <div className="form-group">
//   <label htmlFor="mainOfficeLocation">Main Office Address</label>
//   <input
//     type="text"
//     id="mainOfficeLocation"
//     name="mainOfficeLocation"
//     value={adminData.mainOfficeLocation}
//     onChange={(e) => handleTypeDataChange(e, setAdminData)}
//     placeholder="Street address, City, State, ZIP"
//   />
// </div>

// <div className="form-group">
//   <label>Firm Practice Areas</label>
//   <p className="form-hint">Select all that apply (used for client matching)</p>
//   <div className="checkbox-grid cols-3">
//     {practiceAreas.map(area => (
//       <label key={area} className="checkbox-label">
//         <input
//           type="checkbox"
//           name="specialties"
//           value={area}
//           checked={adminData.specialties.includes(area)}
//           onChange={(e) => handleCheckboxChange(e, setAdminData, 'specialties')}
//         />
//         <span>{area}</span>
//       </label>
//     ))}
//   </div>
//   {errors.specialties && <span className="error-message">{errors.specialties}</span>}
// </div>

// <div className="form-group">
//   <label htmlFor="firmDescription">Firm Overview</label>
//   <textarea
//     id="firmDescription"
//     name="firmDescription"
//     rows="5"
//     value={adminData.firmDescription}
//     onChange={(e) => handleTypeDataChange(e, setAdminData)}
//     placeholder="Brief description of your firm's history, philosophy, and notable achievements..."
//   ></textarea>
// </div>

// <div className="form-group">
//   <label htmlFor="billingInfo">Billing Information</label>
//   <textarea
//     id="billingInfo"
//     name="billingInfo"
//     rows="3"
//     value={adminData.billingInfo}
//     onChange={(e) => handleTypeDataChange(e, setAdminData)}
//     placeholder="Standard billing rates, payment terms, etc."
//   ></textarea>
// </div>




//                   </>
//                 )}



//                 {formData.userType === 'attorney' && (
//                   <>
//                                       <div className="form-row">
//                       <div className="form-group">
//                         <label htmlFor="barNumber">Bar Number</label>
//                         <input
//                           type="text"
//                           id="barNumber"
//                           name="barNumber"
//                           value={attorneyData.barNumber}
//                           onChange={(e) => handleTypeDataChange(e, setAttorneyData)}
//                           className={errors.barNumber ? 'error' : ''}
//                         />
//                         {errors.barNumber && <span className="error-message">{errors.barNumber}</span>}
//                       </div>
                      
//                       <div className="form-group">
//                         <label htmlFor="yearsOfExperience">Years of Experience</label>
//                         <input
//                           type="number"
//                           id="yearsOfExperience"
//                           name="yearsOfExperience"
//                           min="0"
//                           max="70"
//                           value={attorneyData.yearsOfExperience}
//                           onChange={(e) => handleTypeDataChange(e, setAttorneyData)}
//                           className={errors.yearsOfExperience ? 'error' : ''}
//                         />
//                         {errors.yearsOfExperience && <span className="error-message">{errors.yearsOfExperience}</span>}
//                       </div>
//                     </div>
                    
//                     <div className="form-group">
//                       <label>Practice Areas</label>
//                       <div className="checkbox-grid">
//                         {practiceAreas.map(area => (
//                           <label key={area} className="checkbox-label">
//                             <input
//                               type="checkbox"
//                               name="practiceAreas"
//                               value={area}
//                               checked={attorneyData.practiceAreas.includes(area)}
//                               onChange={(e) => handleCheckboxChange(e, setAttorneyData, 'practiceAreas')}
//                             />
//                             <span>{area}</span>
//                           </label>
//                         ))}
//                       </div>
//                       {errors.practiceAreas && <span className="error-message">{errors.practiceAreas}</span>}
//                     </div>
                    
//                     <div className="form-group">
//                       <label htmlFor="bio">Professional Bio</label>
//                       <textarea
//                         id="bio"
//                         name="bio"
//                         rows="4"
//                         value={attorneyData.bio}
//                         onChange={(e) => handleTypeDataChange(e, setAttorneyData)}
//                         placeholder="Tell potential clients about your background and expertise..."
//                       ></textarea>
//                     </div>
//                   </>
//                 )}



//                 {formData.userType === 'firm' && (
//                   <>
//                                       <div className="form-group">
//                       <label htmlFor="firmName">Firm Name</label>
//                       <input
//                         type="text"
//                         id="firmName"
//                         name="firmName"
//                         value={firmData.firmName}
//                         onChange={(e) => handleTypeDataChange(e, setFirmData)}
//                         className={errors.firmName ? 'error' : ''}
//                       />
//                       {errors.firmName && <span className="error-message">{errors.firmName}</span>}
//                     </div>
                    
//                     <div className="form-row">
//                       <div className="form-group">
//                         <label htmlFor="firmSize">Firm Size</label>
//                         <select
//                           id="firmSize"
//                           name="firmSize"
//                           value={firmData.firmSize}
//                           onChange={(e) => handleTypeDataChange(e, setFirmData)}
//                           className={errors.firmSize ? 'error' : ''}
//                         >
//                           <option value="">Select size</option>
//                           {firmSizes.map(size => (
//                             <option key={size} value={size}>{size} attorneys</option>
//                           ))}
//                         </select>
//                         {errors.firmSize && <span className="error-message">{errors.firmSize}</span>}
//                       </div>
                      
//                       <div className="form-group">
//                         <label htmlFor="foundedYear">Founded Year</label>
//                         <input
//                           type="number"
//                           id="foundedYear"
//                           name="foundedYear"
//                           min="1800"
//                           max={new Date().getFullYear()}
//                           value={firmData.foundedYear}
//                           onChange={(e) => handleTypeDataChange(e, setFirmData)}
//                         />
//                       </div>
//                     </div>
                    
//                     <div className="form-group">
//                       <label htmlFor="mainOfficeLocation">Main Office Location</label>
//                       <input
//                         type="text"
//                         id="mainOfficeLocation"
//                         name="mainOfficeLocation"
//                         value={firmData.mainOfficeLocation}
//                         onChange={(e) => handleTypeDataChange(e, setFirmData)}
//                         placeholder="City, State"
//                       />
//                     </div>
                    
//                     <div className="form-group">
//                       <label>Firm Specialties</label>
//                       <div className="checkbox-grid">
//                         {practiceAreas.map(area => (
//                           <label key={area} className="checkbox-label">
//                             <input
//                               type="checkbox"
//                               name="specialties"
//                               value={area}
//                               checked={firmData.specialties.includes(area)}
//                               onChange={(e) => handleCheckboxChange(e, setFirmData, 'specialties')}
//                             />
//                             <span>{area}</span>
//                           </label>
//                         ))}
//                       </div>
//                       {errors.specialties && <span className="error-message">{errors.specialties}</span>}
//                     </div>
//                   </>
//                 )}
                
//                 {errors.submit && <div className="error-message error-banner">{errors.submit}</div>}
                
//                 <div className="form-buttons">
//                   <motion.button 
//                     type="button" 
//                     className="btn btn-secondary"
//                     whileHover={{ scale: 1.03 }}
//                     whileTap={{ scale: 0.98 }}
//                     onClick={() => setStep(1)}
//                   >
//                     Back
//                   </motion.button>
                  
//                   <motion.button 
//                     type="submit" 
//                     className="btn btn-primary"
//                     whileHover={{ scale: 1.03 }}
//                     whileTap={{ scale: 0.98 }}
//                     disabled={isSubmitting}
//                   >
//                     {isSubmitting && <span className="spinner"></span>}
//                     Create Account
//                   </motion.button>
//                 </div>
//               </motion.form>
//             )}
//           </AnimatePresence>
          
//           <div className="auth-redirect">
//             <p>Already have an account? <Link to="/login">Log In</Link></p>
//           </div>
//         </div>
        
//         <div className="auth-image">
//           <div className="overlay">
//             <h2>Your Journey to Justice Starts Here</h2>
//             <p>Join thousands of clients who have found the perfect legal representation through AdvocateUs</p>
//           </div>
//         </div>
//       </motion.div>
//     </div>
//   );
// }

// export default Signup;