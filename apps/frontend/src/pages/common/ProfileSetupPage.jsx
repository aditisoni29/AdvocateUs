import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  User, 
  Briefcase, 
  MapPin, 
  Phone, 
  Mail, 
  Camera,
  CheckCircle,
  ChevronRight,
  ChevronLeft,
  Building2,
  GraduationCap,
  Award,
  Globe,
  DollarSign,
  Clock,
  FileText
} from 'lucide-react';
import { useAuth } from '../../hooks/client/useAuth';
import api from '../../services/legal/axios';
import toast from 'react-hot-toast';
import './ProfileSetupPage.css';

const ProfileSetupPage = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [profileImage, setProfileImage] = useState(null);
  const [profileImagePreview, setProfileImagePreview] = useState(null);

  // Determine user role
  const userRole = currentUser?.role || currentUser?.userType || 'client';
  const isClient = userRole === 'client';
  const isAttorney = userRole === 'lawyer' || userRole === 'attorney';
  const isFirm = userRole === 'firm' || userRole === 'admin';
  const isEmployee = userRole === 'employee';

  // Total steps based on role
  const totalSteps = isFirm ? 4 : isAttorney ? 3 : 2;

  // Form data state
  const [formData, setFormData] = useState({
    // Common fields
    phone: currentUser?.phone || currentUser?.contact_phone || '',
    address: currentUser?.address || '',
    cityState: currentUser?.cityState || '',
    
    // Attorney specific
    specialization: currentUser?.specialization || '',
    yearsOfExperience: currentUser?.yearsOfExperience || '',
    consultationFee: currentUser?.consultationFee || '',
    location: currentUser?.location || '',
    language: currentUser?.language || '',
    bio: currentUser?.bio || '',
    barId: currentUser?.barId || '',
    practiceAreas: currentUser?.practiceAreas || [],
    education: currentUser?.education || [],
    certifications: currentUser?.certifications || [],
    
    // Firm specific
    firmName: currentUser?.firmName || '',
    firmAddress: currentUser?.firmAddress || '',
    website: currentUser?.website || '',
    numberOfAttorneys: currentUser?.numberOfAttorneys || '',
    regNumber: currentUser?.regNumber || '',
    
    // Client specific
    preferredCommunication: 'email',
    legalInterests: [],
    budget: '',
    
    // Employee specific
    department: '',
    position: '',
    employeeId: currentUser?.employeeId || '',
  });

  // Practice area options
  const practiceAreasOptions = [
    'Criminal Law',
    'Civil Law',
    'Corporate Law',
    'Family Law',
    'Tax Law',
    'Intellectual Property',
    'Immigration Law',
    'Real Estate Law',
    'Estate Planning',
    'Labor & Employment',
    'Bankruptcy Law',
    'Personal Injury',
    'Environmental Law',
    'Healthcare Law',
    'Other'
  ];

  // Language options
  const languageOptions = [
    'English',
    'Hindi',
    'Spanish',
    'French',
    'Chinese',
    'German',
    'Arabic',
    'Portuguese',
    'Japanese',
    'Marathi',
    'Telugu',
    'Tamil',
    'Kannada',
    'Gujarati',
    'Bengali',
    'Urdu',
    'Punjabi',
    'Malayalam',
    'Odia'
  ];

  // Handle input changes
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (type === 'checkbox') {
      if (name === 'practiceAreas' || name === 'legalInterests') {
        const currentArray = formData[name] || [];
        const updatedArray = checked
          ? [...currentArray, value]
          : currentArray.filter(item => item !== value);
        setFormData(prev => ({ ...prev, [name]: updatedArray }));
      } else {
        setFormData(prev => ({ ...prev, [name]: checked }));
      }
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
    
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  // Handle profile image upload
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Image size must be less than 5MB');
        return;
      }
      setProfileImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Add education entry
  const addEducation = () => {
    setFormData(prev => ({
      ...prev,
      education: [...(prev.education || []), { institution: '', degree: '', year: '' }]
    }));
  };

  // Update education entry
  const updateEducation = (index, field, value) => {
    const updatedEducation = [...formData.education];
    updatedEducation[index][field] = value;
    setFormData(prev => ({ ...prev, education: updatedEducation }));
  };

  // Remove education entry
  const removeEducation = (index) => {
    setFormData(prev => ({
      ...prev,
      education: prev.education.filter((_, i) => i !== index)
    }));
  };

  // Add certification entry
  const addCertification = () => {
    setFormData(prev => ({
      ...prev,
      certifications: [...(prev.certifications || []), { name: '', issuingBody: '', year: '' }]
    }));
  };

  // Update certification entry
  const updateCertification = (index, field, value) => {
    const updatedCertifications = [...formData.certifications];
    updatedCertifications[index][field] = value;
    setFormData(prev => ({ ...prev, certifications: updatedCertifications }));
  };

  // Remove certification entry
  const removeCertification = (index) => {
    setFormData(prev => ({
      ...prev,
      certifications: prev.certifications.filter((_, i) => i !== index)
    }));
  };

  // Validate current step
  const validateStep = (step) => {
    const newErrors = {};
    
    if (step === 1) {
      if (!formData.phone || formData.phone.trim() === '') {
        newErrors.phone = 'Phone number is required';
      }
      if (!formData.address || formData.address.trim() === '') {
        newErrors.address = 'Address is required';
      }
    }
    
    if (step === 2) {
      if (isAttorney) {
        if (!formData.specialization || formData.specialization.trim() === '') {
          newErrors.specialization = 'Specialization is required';
        }
        if (!formData.yearsOfExperience || formData.yearsOfExperience.trim() === '') {
          newErrors.yearsOfExperience = 'Years of experience is required';
        }
      } else if (isFirm) {
        if (!formData.firmName || formData.firmName.trim() === '') {
          newErrors.firmName = 'Firm name is required';
        }
        if (!formData.firmAddress || formData.firmAddress.trim() === '') {
          newErrors.firmAddress = 'Firm address is required';
        }
      }
    }
    
    if (step === 3 && isAttorney) {
      if (!formData.bio || formData.bio.trim() === '') {
        newErrors.bio = 'Bio is required';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle next step
  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, totalSteps));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Handle previous step
  const handlePrevious = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Handle form submission
  const handleSubmit = async () => {
    if (!validateStep(currentStep)) {
      return;
    }

    setIsSubmitting(true);
    try {
      const updatePayload = new FormData();
      
      // Add profile image if uploaded
      if (profileImage) {
        updatePayload.append('idProof', profileImage);
      }
      
      // Add common fields
      updatePayload.append('phone', formData.phone);
      updatePayload.append('address', formData.address);
      if (formData.cityState) {
        updatePayload.append('cityState', formData.cityState);
      }
      
      // Add role-specific fields
      if (isAttorney) {
        updatePayload.append('specialization', formData.specialization);
        updatePayload.append('yearsOfExperience', formData.yearsOfExperience);
        if (formData.consultationFee) {
          updatePayload.append('consultationFee', formData.consultationFee);
        }
        if (formData.location) {
          updatePayload.append('location', formData.location);
        }
        if (formData.language) {
          updatePayload.append('language', formData.language);
        }
        if (formData.bio) {
          updatePayload.append('bio', formData.bio);
        }
        if (formData.barId) {
          updatePayload.append('barId', formData.barId);
        }
        if (formData.practiceAreas.length > 0) {
          updatePayload.append('practiceAreas', JSON.stringify(formData.practiceAreas));
        }
        if (formData.education.length > 0) {
          updatePayload.append('education', JSON.stringify(formData.education));
        }
        if (formData.certifications.length > 0) {
          updatePayload.append('certifications', JSON.stringify(formData.certifications));
        }
      }
      
      if (isFirm) {
        updatePayload.append('firmName', formData.firmName);
        updatePayload.append('firmAddress', formData.firmAddress);
        if (formData.website) {
          updatePayload.append('website', formData.website);
        }
        if (formData.numberOfAttorneys) {
          updatePayload.append('numberOfAttorneys', formData.numberOfAttorneys);
        }
        if (formData.regNumber) {
          updatePayload.append('regNumber', formData.regNumber);
        }
      }
      
      // Update profile
      const response = await api.patch('/auth/me', updatePayload, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      toast.success('Profile setup completed successfully!');
      
      // Redirect based on role
      const redirectPath = {
        client: '/dashboard',
        lawyer: '/attorney-dashboard',
        attorney: '/attorney-dashboard',
        firm: '/admin-dashboard',
        admin: '/admin-dashboard',
        employee: '/employee-dashboard'
      };
      
      navigate(redirectPath[userRole] || '/dashboard');
    } catch (error) {
      console.error('Profile setup error:', error);
      toast.error(error.response?.data?.message || 'Failed to update profile. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Render step indicator
  const renderStepIndicator = () => {
    return (
      <div className="step-indicator">
        {Array.from({ length: totalSteps }, (_, index) => {
          const stepNum = index + 1;
          const isActive = stepNum === currentStep;
          const isCompleted = stepNum < currentStep;
          
          return (
            <React.Fragment key={stepNum}>
              <div className={`step-item ${isActive ? 'active' : ''} ${isCompleted ? 'completed' : ''}`}>
                <div className="step-number">
                  {isCompleted ? <CheckCircle size={20} /> : stepNum}
                </div>
                <div className="step-label">
                  {stepNum === 1 && 'Basic Info'}
                  {stepNum === 2 && (isAttorney ? 'Professional' : isFirm ? 'Firm Details' : 'Preferences')}
                  {stepNum === 3 && (isAttorney ? 'Additional Info' : 'Additional Details')}
                  {stepNum === 4 && 'Final Details'}
                </div>
              </div>
              {stepNum < totalSteps && <div className={`step-connector ${isCompleted ? 'completed' : ''}`} />}
            </React.Fragment>
          );
        })}
      </div>
    );
  };

  // Render Step 1: Basic Information
  const renderStep1 = () => {
    return (
      <div className="setup-step">
        <div className="step-header">
          <User className="step-icon" size={32} />
          <h2>Basic Information</h2>
          <p>Let's start with your basic contact information</p>
        </div>
        
        <div className="form-section">
          <div className="profile-image-upload">
            <label>Profile Picture</label>
            <div className="image-upload-container">
              {profileImagePreview ? (
                <div className="image-preview">
                  <img src={profileImagePreview} alt="Profile preview" />
                  <button
                    type="button"
                    className="remove-image-btn"
                    onClick={() => {
                      setProfileImage(null);
                      setProfileImagePreview(null);
                    }}
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <label className="image-upload-label">
                  <Camera size={24} />
                  <span>Upload Photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    style={{ display: 'none' }}
                  />
                </label>
              )}
            </div>
            <p className="field-hint">Optional: Upload a professional profile picture (max 5MB)</p>
          </div>
          
          <div className="form-group">
            <label htmlFor="phone">
              <Phone size={18} /> Phone Number <span className="required">*</span>
            </label>
            <input
              type="tel"
              id="phone"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="+1 (555) 123-4567"
              className={errors.phone ? 'error' : ''}
            />
            {errors.phone && <span className="error-message">{errors.phone}</span>}
          </div>
          
          <div className="form-group">
            <label htmlFor="address">
              <MapPin size={18} /> Address <span className="required">*</span>
            </label>
            <input
              type="text"
              id="address"
              name="address"
              value={formData.address}
              onChange={handleChange}
              placeholder="123 Main Street"
              className={errors.address ? 'error' : ''}
            />
            {errors.address && <span className="error-message">{errors.address}</span>}
          </div>
          
          <div className="form-group">
            <label htmlFor="cityState">
              <MapPin size={18} /> City, State
            </label>
            <input
              type="text"
              id="cityState"
              name="cityState"
              value={formData.cityState}
              onChange={handleChange}
              placeholder="New York, NY"
            />
          </div>
        </div>
      </div>
    );
  };

  // Render Step 2: Professional/Firm Details
  const renderStep2 = () => {
    if (isAttorney) {
      return (
        <div className="setup-step">
          <div className="step-header">
            <Briefcase className="step-icon" size={32} />
            <h2>Professional Details</h2>
            <p>Tell us about your legal expertise and qualifications</p>
          </div>
          
          <div className="form-section">
            <div className="form-group">
              <label htmlFor="specialization">
                <Award size={18} /> Specialization <span className="required">*</span>
              </label>
              <select
                id="specialization"
                name="specialization"
                value={formData.specialization}
                onChange={handleChange}
                className={errors.specialization ? 'error' : ''}
              >
                <option value="">Select specialization</option>
                {['Criminal', 'Civil', 'Corporate', 'Family', 'Tax', 'Intellectual Property', 'Other'].map(opt => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
              {errors.specialization && <span className="error-message">{errors.specialization}</span>}
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="yearsOfExperience">
                  <Clock size={18} /> Years of Experience <span className="required">*</span>
                </label>
                <input
                  type="number"
                  id="yearsOfExperience"
                  name="yearsOfExperience"
                  value={formData.yearsOfExperience}
                  onChange={handleChange}
                  placeholder="5"
                  min="0"
                  className={errors.yearsOfExperience ? 'error' : ''}
                />
                {errors.yearsOfExperience && <span className="error-message">{errors.yearsOfExperience}</span>}
              </div>
              
              <div className="form-group">
                <label htmlFor="consultationFee">
                  <DollarSign size={18} /> Consultation Fee ($)
                </label>
                <input
                  type="number"
                  id="consultationFee"
                  name="consultationFee"
                  value={formData.consultationFee}
                  onChange={handleChange}
                  placeholder="100"
                  min="0"
                />
              </div>
            </div>
            
            <div className="form-group">
              <label htmlFor="location">
                <MapPin size={18} /> Location
              </label>
              <input
                type="text"
                id="location"
                name="location"
                value={formData.location}
                onChange={handleChange}
                placeholder="New York, NY"
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="language">
                <Globe size={18} /> Primary Language
              </label>
              <select
                id="language"
                name="language"
                value={formData.language}
                onChange={handleChange}
              >
                <option value="">Select language</option>
                {languageOptions.map(lang => (
                  <option key={lang} value={lang}>{lang}</option>
                ))}
              </select>
            </div>
            
            <div className="form-group">
              <label htmlFor="barId">
                <FileText size={18} /> Bar ID
              </label>
              <input
                type="text"
                id="barId"
                name="barId"
                value={formData.barId}
                onChange={handleChange}
                placeholder="Bar Association ID"
              />
            </div>
            
            <div className="form-group">
              <label>Practice Areas</label>
              <div className="checkbox-grid">
                {practiceAreasOptions.map(area => (
                  <label key={area} className="checkbox-label">
                    <input
                      type="checkbox"
                      name="practiceAreas"
                      value={area}
                      checked={formData.practiceAreas.includes(area)}
                      onChange={handleChange}
                    />
                    <span>{area}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>
      );
    }
    
    if (isFirm) {
      return (
        <div className="setup-step">
          <div className="step-header">
            <Building2 className="step-icon" size={32} />
            <h2>Firm Details</h2>
            <p>Provide information about your law firm</p>
          </div>
          
          <div className="form-section">
            <div className="form-group">
              <label htmlFor="firmName">
                <Building2 size={18} /> Firm Name <span className="required">*</span>
              </label>
              <input
                type="text"
                id="firmName"
                name="firmName"
                value={formData.firmName}
                onChange={handleChange}
                placeholder="Smith & Associates Law Firm"
                className={errors.firmName ? 'error' : ''}
              />
              {errors.firmName && <span className="error-message">{errors.firmName}</span>}
            </div>
            
            <div className="form-group">
              <label htmlFor="firmAddress">
                <MapPin size={18} /> Firm Address <span className="required">*</span>
              </label>
              <input
                type="text"
                id="firmAddress"
                name="firmAddress"
                value={formData.firmAddress}
                onChange={handleChange}
                placeholder="123 Legal Avenue, Suite 100"
                className={errors.firmAddress ? 'error' : ''}
              />
              {errors.firmAddress && <span className="error-message">{errors.firmAddress}</span>}
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="regNumber">
                  <FileText size={18} /> Registration Number
                </label>
                <input
                  type="text"
                  id="regNumber"
                  name="regNumber"
                  value={formData.regNumber}
                  onChange={handleChange}
                  placeholder="REG-12345"
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="numberOfAttorneys">
                  <User size={18} /> Number of Attorneys
                </label>
                <input
                  type="number"
                  id="numberOfAttorneys"
                  name="numberOfAttorneys"
                  value={formData.numberOfAttorneys}
                  onChange={handleChange}
                  placeholder="10"
                  min="1"
                />
              </div>
            </div>
            
            <div className="form-group">
              <label htmlFor="website">
                <Globe size={18} /> Website
              </label>
              <input
                type="url"
                id="website"
                name="website"
                value={formData.website}
                onChange={handleChange}
                placeholder="https://www.yourfirm.com"
              />
            </div>
          </div>
        </div>
      );
    }
    
    // Client preferences
    return (
      <div className="setup-step">
        <div className="step-header">
          <User className="step-icon" size={32} />
          <h2>Preferences</h2>
          <p>Help us understand your legal needs</p>
        </div>
        
        <div className="form-section">
          <div className="form-group">
            <label>Legal Interests</label>
            <div className="checkbox-grid">
              {practiceAreasOptions.map(area => (
                <label key={area} className="checkbox-label">
                  <input
                    type="checkbox"
                    name="legalInterests"
                    value={area}
                    checked={formData.legalInterests.includes(area)}
                    onChange={handleChange}
                  />
                  <span>{area}</span>
                </label>
              ))}
            </div>
          </div>
          
          <div className="form-group">
            <label htmlFor="budget">Budget Range</label>
            <input
              type="text"
              id="budget"
              name="budget"
              value={formData.budget}
              onChange={handleChange}
              placeholder="$1,000 - $5,000"
            />
          </div>
        </div>
      </div>
    );
  };

  // Render Step 3: Additional Information (Attorney only)
  const renderStep3 = () => {
    if (!isAttorney) return null;
    
    return (
      <div className="setup-step">
        <div className="step-header">
          <GraduationCap className="step-icon" size={32} />
          <h2>Additional Information</h2>
          <p>Add your education, certifications, and professional background</p>
        </div>
        
        <div className="form-section">
          <div className="form-group">
            <label htmlFor="bio">
              <FileText size={18} /> Professional Bio <span className="required">*</span>
            </label>
            <textarea
              id="bio"
              name="bio"
              value={formData.bio}
              onChange={handleChange}
              placeholder="Tell us about your professional background, experience, and expertise..."
              rows="5"
              className={errors.bio ? 'error' : ''}
            />
            {errors.bio && <span className="error-message">{errors.bio}</span>}
          </div>
          
          <div className="dynamic-section">
            <div className="section-header">
              <h3>Education</h3>
              <button type="button" className="add-btn" onClick={addEducation}>
                + Add Education
              </button>
            </div>
            {formData.education.map((edu, index) => (
              <div key={index} className="dynamic-item">
                <div className="form-row">
                  <div className="form-group">
                    <label>Institution</label>
                    <input
                      type="text"
                      value={edu.institution}
                      onChange={(e) => updateEducation(index, 'institution', e.target.value)}
                      placeholder="Harvard Law School"
                    />
                  </div>
                  <div className="form-group">
                    <label>Degree</label>
                    <input
                      type="text"
                      value={edu.degree}
                      onChange={(e) => updateEducation(index, 'degree', e.target.value)}
                      placeholder="J.D."
                    />
                  </div>
                  <div className="form-group">
                    <label>Year</label>
                    <input
                      type="text"
                      value={edu.year}
                      onChange={(e) => updateEducation(index, 'year', e.target.value)}
                      placeholder="2015"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  className="remove-btn"
                  onClick={() => removeEducation(index)}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
          
          <div className="dynamic-section">
            <div className="section-header">
              <h3>Certifications</h3>
              <button type="button" className="add-btn" onClick={addCertification}>
                + Add Certification
              </button>
            </div>
            {formData.certifications.map((cert, index) => (
              <div key={index} className="dynamic-item">
                <div className="form-row">
                  <div className="form-group">
                    <label>Certification Name</label>
                    <input
                      type="text"
                      value={cert.name}
                      onChange={(e) => updateCertification(index, 'name', e.target.value)}
                      placeholder="Board Certified in Family Law"
                    />
                  </div>
                  <div className="form-group">
                    <label>Issuing Body</label>
                    <input
                      type="text"
                      value={cert.issuingBody}
                      onChange={(e) => updateCertification(index, 'issuingBody', e.target.value)}
                      placeholder="State Bar Association"
                    />
                  </div>
                  <div className="form-group">
                    <label>Year</label>
                    <input
                      type="text"
                      value={cert.year}
                      onChange={(e) => updateCertification(index, 'year', e.target.value)}
                      placeholder="2018"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  className="remove-btn"
                  onClick={() => removeCertification(index)}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  if (!currentUser) {
    return (
      <div className="profile-setup-loading">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="profile-setup-page">
      <div className="setup-container">
        <div className="setup-header">
          <h1>Complete Your Profile</h1>
          <p>Let's set up your profile to get started</p>
        </div>
        
        {renderStepIndicator()}
        
        <div className="setup-content">
          {currentStep === 1 && renderStep1()}
          {currentStep === 2 && renderStep2()}
          {currentStep === 3 && renderStep3()}
          
          <div className="setup-actions">
            {currentStep > 1 && (
              <button
                type="button"
                className="btn-secondary"
                onClick={handlePrevious}
                disabled={isSubmitting}
              >
                <ChevronLeft size={20} />
                Previous
              </button>
            )}
            
            {currentStep < totalSteps ? (
              <button
                type="button"
                className="btn-primary"
                onClick={handleNext}
                disabled={isSubmitting}
              >
                Next
                <ChevronRight size={20} />
              </button>
            ) : (
              <button
                type="button"
                className="btn-primary"
                onClick={handleSubmit}
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Saving...' : 'Complete Setup'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileSetupPage;

