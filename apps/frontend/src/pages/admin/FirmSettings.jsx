import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/client/AuthContext';
import { FaBuilding, FaUsers, FaCreditCard, FaShieldAlt, FaSave, FaEdit, FaPlus, FaTrash } from 'react-icons/fa';
import firmSettingsService from '../../services/firmSettingsService';
import './FirmSettings.css';

const FirmSettings = () => {
  const { currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  const [isEditing, setIsEditing] = useState(false);
  const [saveStatus, setSaveStatus] = useState('idle');
  const [loading, setLoading] = useState(false);

  // Firm profile state
  const [firmProfile, setFirmProfile] = useState({
    firmName: '',
    firmAddress: '',
    regNumber: '',
    cityState: '',
    website: '',
    contactPhone: '',
    email: '',
    description: '',
    specialties: [],
    yearsOfExperience: 0,
    barNumber: ''
  });

  // Team members state
  const [teamMembers, setTeamMembers] = useState([]);
  const [newMember, setNewMember] = useState({
    name: '',
    email: '',
    role: 'lawyer',
    phone: ''
  });

  // Billing state
  const [billingInfo, setBillingInfo] = useState({
    subscriptionPlan: 'Professional',
    billingCycle: 'Monthly',
    paymentMethod: 'Credit Card',
    nextBillingDate: '',
    totalUsers: 0,
    monthlyFee: 0
  });

  // Security settings state
  const [securitySettings, setSecuritySettings] = useState({
    twoFactorAuth: false,
    sessionTimeout: 30,
    passwordPolicy: 'strong',
    dataRetention: '7 years',
    auditLogging: true
  });

  // Load firm data on component mount
  useEffect(() => {
    loadFirmData();
  }, []);

  const loadFirmData = async () => {
    setLoading(true);
    try {
      // Load firm profile from current user data
      if (currentUser) {
        setFirmProfile({
          firmName: currentUser.firmName || '',
          firmAddress: currentUser.firmAddress || '',
          regNumber: currentUser.regNumber || '',
          cityState: currentUser.cityState || '',
          website: currentUser.website || '',
          contactPhone: currentUser.contact_phone || '',
          email: currentUser.email || '',
          description: currentUser.description || '',
          specialties: currentUser.specialties || [],
          yearsOfExperience: currentUser.yearsOfExperience || 0,
          barNumber: currentUser.barNumber || ''
        });

        // Load additional data from API if firm ID is available
        if (currentUser.firmId || currentUser._id) {
          const firmId = currentUser.firmId || currentUser._id;
          
          try {
            // Load team members
            const teamResponse = await firmSettingsService.getTeamMembers(firmId);
            setTeamMembers(teamResponse.data || []);

            // Load billing info
            const billingResponse = await firmSettingsService.getBillingInfo(firmId);
            setBillingInfo(prev => ({
              ...prev,
              ...billingResponse.data
            }));

            // Load security settings
            const securityResponse = await firmSettingsService.getSecuritySettings(firmId);
            setSecuritySettings(prev => ({
              ...prev,
              ...securityResponse.data
            }));
          } catch (apiError) {
            console.warn('Some API calls failed, using default data:', apiError);
          }
        }
      }
    } catch (error) {
      console.error('Error loading firm data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaveStatus('saving');
    try {
      if (currentUser && (currentUser.firmId || currentUser._id)) {
        const firmId = currentUser.firmId || currentUser._id;
        
        // Update firm profile
        await firmSettingsService.updateFirmProfile(firmId, firmProfile);
        
        // Update security settings
        await firmSettingsService.updateSecuritySettings(firmId, securitySettings);
        
        setSaveStatus('saved');
        setIsEditing(false);
        setTimeout(() => setSaveStatus('idle'), 2000);
      } else {
        throw new Error('No firm ID available');
      }
    } catch (error) {
      console.error('Error saving firm settings:', error);
      setSaveStatus('error');
      setTimeout(() => setSaveStatus('idle'), 2000);
    }
  };

  const handleInputChange = (field, value) => {
    setFirmProfile(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSpecialtyAdd = (specialty) => {
    if (specialty && !firmProfile.specialties.includes(specialty)) {
      setFirmProfile(prev => ({
        ...prev,
        specialties: [...prev.specialties, specialty]
      }));
    }
  };

  const handleSpecialtyRemove = (index) => {
    setFirmProfile(prev => ({
      ...prev,
      specialties: prev.specialties.filter((_, i) => i !== index)
    }));
  };

  const handleInviteMember = async (memberData) => {
    try {
      if (currentUser && (currentUser.firmId || currentUser._id)) {
        const firmId = currentUser.firmId || currentUser._id;
        await firmSettingsService.inviteUserToFirm(firmId, memberData);
        // Reload team members
        const teamResponse = await firmSettingsService.getTeamMembers(firmId);
        setTeamMembers(teamResponse.data || []);
      }
    } catch (error) {
      console.error('Error inviting member:', error);
    }
  };

  const handleRemoveMember = async (userId) => {
    try {
      if (currentUser && (currentUser.firmId || currentUser._id)) {
        const firmId = currentUser.firmId || currentUser._id;
        await firmSettingsService.removeUserFromFirm(firmId, userId);
        // Reload team members
        const teamResponse = await firmSettingsService.getTeamMembers(firmId);
        setTeamMembers(teamResponse.data || []);
      }
    } catch (error) {
      console.error('Error removing member:', error);
    }
  };

  const tabs = [
    { id: 'profile', label: 'Firm Profile', icon: <FaBuilding /> },
    { id: 'team', label: 'Team Management', icon: <FaUsers /> },
    { id: 'billing', label: 'Billing & Plans', icon: <FaCreditCard /> },
    { id: 'security', label: 'Security & Compliance', icon: <FaShieldAlt /> }
  ];

  const renderProfileTab = () => (
    <div className="firm-settings-content">
      <div className="settings-header">
        <h3>Firm Profile</h3>
        <button
          className={`btn ${isEditing ? 'btn-secondary' : 'btn-primary'}`}
          onClick={() => setIsEditing(!isEditing)}
        >
          {isEditing ? 'Cancel' : <><FaEdit /> Edit</>}
        </button>
      </div>

      <div className="form-grid">
        <div className="form-group">
          <label>Firm Name *</label>
          <input
            type="text"
            value={firmProfile.firmName}
            onChange={(e) => handleInputChange('firmName', e.target.value)}
            disabled={!isEditing}
            required
          />
        </div>

        <div className="form-group">
          <label>Registration Number *</label>
          <input
            type="text"
            value={firmProfile.regNumber}
            onChange={(e) => handleInputChange('regNumber', e.target.value)}
            disabled={!isEditing}
            required
          />
        </div>

        <div className="form-group full-width">
          <label>Firm Address *</label>
          <textarea
            value={firmProfile.firmAddress}
            onChange={(e) => handleInputChange('firmAddress', e.target.value)}
            disabled={!isEditing}
            rows={3}
            required
          />
        </div>

        <div className="form-group">
          <label>City & State *</label>
          <input
            type="text"
            value={firmProfile.cityState}
            onChange={(e) => handleInputChange('cityState', e.target.value)}
            disabled={!isEditing}
            required
          />
        </div>

        <div className="form-group">
          <label>Website</label>
          <input
            type="url"
            value={firmProfile.website}
            onChange={(e) => handleInputChange('website', e.target.value)}
            disabled={!isEditing}
            placeholder="https://example.com"
          />
        </div>

        <div className="form-group">
          <label>Contact Phone *</label>
          <input
            type="tel"
            value={firmProfile.contactPhone}
            onChange={(e) => handleInputChange('contactPhone', e.target.value)}
            disabled={!isEditing}
            required
          />
        </div>

        <div className="form-group">
          <label>Email *</label>
          <input
            type="email"
            value={firmProfile.email}
            onChange={(e) => handleInputChange('email', e.target.value)}
            disabled={!isEditing}
            required
          />
        </div>

        <div className="form-group">
          <label>Years of Experience</label>
          <input
            type="number"
            value={firmProfile.yearsOfExperience}
            onChange={(e) => handleInputChange('yearsOfExperience', parseInt(e.target.value))}
            disabled={!isEditing}
            min="0"
          />
        </div>

        <div className="form-group">
          <label>Bar Number</label>
          <input
            type="text"
            value={firmProfile.barNumber}
            onChange={(e) => handleInputChange('barNumber', e.target.value)}
            disabled={!isEditing}
          />
        </div>

        <div className="form-group full-width">
          <label>Firm Description</label>
          <textarea
            value={firmProfile.description}
            onChange={(e) => handleInputChange('description', e.target.value)}
            disabled={!isEditing}
            rows={4}
            placeholder="Describe your law firm's expertise and services..."
          />
        </div>

        <div className="form-group full-width">
          <label>Specialties</label>
          <div className="specialties-container">
            {firmProfile.specialties.map((specialty, index) => (
              <span key={index} className="specialty-tag">
                {specialty}
                {isEditing && (
                  <button
                    type="button"
                    onClick={() => handleSpecialtyRemove(index)}
                    className="remove-specialty"
                  >
                    ×
                  </button>
                )}
              </span>
            ))}
            {isEditing && (
              <input
                type="text"
                placeholder="Add specialty..."
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    handleSpecialtyAdd(e.target.value);
                    e.target.value = '';
                  }
                }}
                className="add-specialty-input"
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );

  const renderTeamTab = () => (
    <div className="firm-settings-content">
      <div className="settings-header">
        <h3>Team Management</h3>
        <button className="btn btn-primary">
          <FaPlus /> Invite Member
        </button>
      </div>

      <div className="team-members">
        <div className="member-card">
          <div className="member-info">
            <div className="member-avatar">
              {currentUser?.firstName?.[0]}{currentUser?.lastName?.[0]}
            </div>
            <div>
              <h4>{currentUser?.firstName} {currentUser?.lastName}</h4>
              <p>{currentUser?.email}</p>
              <span className="role-badge admin">Admin</span>
            </div>
          </div>
        </div>

        {teamMembers.map((member, index) => (
          <div key={index} className="member-card">
            <div className="member-info">
              <div className="member-avatar">
                {member.name ? member.name.split(' ').map(n => n[0]).join('') : 'U'}
              </div>
              <div>
                <h4>{member.name || member.firstName + ' ' + member.lastName}</h4>
                <p>{member.email}</p>
                <span className={`role-badge ${member.role}`}>{member.role}</span>
              </div>
            </div>
            <button 
              className="btn btn-danger btn-sm"
              onClick={() => handleRemoveMember(member._id || member.id)}
            >
              <FaTrash />
            </button>
          </div>
        ))}
      </div>
    </div>
  );

  const renderBillingTab = () => (
    <div className="firm-settings-content">
      <div className="settings-header">
        <h3>Billing & Subscription</h3>
      </div>

      <div className="billing-info">
        <div className="billing-card">
          <h4>Current Plan</h4>
          <div className="plan-details">
            <span className="plan-name">{billingInfo.subscriptionPlan}</span>
            <span className="plan-price">${billingInfo.monthlyFee}/month</span>
          </div>
          <p>Billing Cycle: {billingInfo.billingCycle}</p>
          <p>Next Billing Date: {billingInfo.nextBillingDate}</p>
          <p>Total Users: {billingInfo.totalUsers}</p>
        </div>

        <div className="payment-method">
          <h4>Payment Method</h4>
          <p>{billingInfo.paymentMethod} ending in ****4242</p>
          <button className="btn btn-secondary">Update Payment Method</button>
        </div>
      </div>
    </div>
  );

  const renderSecurityTab = () => (
    <div className="firm-settings-content">
      <div className="settings-header">
        <h3>Security & Compliance</h3>
      </div>

      <div className="security-settings">
        <div className="setting-item">
          <label>
            <input
              type="checkbox"
              checked={securitySettings.twoFactorAuth}
              onChange={(e) => setSecuritySettings(prev => ({
                ...prev,
                twoFactorAuth: e.target.checked
              }))}
            />
            Enable Two-Factor Authentication for all users
          </label>
        </div>

        <div className="setting-item">
          <label>
            Session Timeout (minutes):
            <select
              value={securitySettings.sessionTimeout}
              onChange={(e) => setSecuritySettings(prev => ({
                ...prev,
                sessionTimeout: parseInt(e.target.value)
              }))}
            >
              <option value={15}>15 minutes</option>
              <option value={30}>30 minutes</option>
              <option value={60}>1 hour</option>
              <option value={120}>2 hours</option>
            </select>
          </label>
        </div>

        <div className="setting-item">
          <label>
            Password Policy:
            <select
              value={securitySettings.passwordPolicy}
              onChange={(e) => setSecuritySettings(prev => ({
                ...prev,
                passwordPolicy: e.target.value
              }))}
            >
              <option value="basic">Basic (8+ characters)</option>
              <option value="strong">Strong (12+ chars, mixed case, numbers)</option>
              <option value="enterprise">Enterprise (16+ chars, special chars)</option>
            </select>
          </label>
        </div>

        <div className="setting-item">
          <label>
            Data Retention Policy:
            <select
              value={securitySettings.dataRetention}
              onChange={(e) => setSecuritySettings(prev => ({
                ...prev,
                dataRetention: e.target.value
              }))}
            >
              <option value="1 year">1 year</option>
              <option value="3 years">3 years</option>
              <option value="7 years">7 years</option>
              <option value="indefinite">Indefinite</option>
            </select>
          </label>
        </div>

        <div className="setting-item">
          <label>
            <input
              type="checkbox"
              checked={securitySettings.auditLogging}
              onChange={(e) => setSecuritySettings(prev => ({
                ...prev,
                auditLogging: e.target.checked
              }))}
            />
            Enable Audit Logging
          </label>
        </div>
      </div>
  </div>
);

  if (loading) {
    return (
      <div className="firm-settings-loading">
        <div className="loading-spinner"></div>
        <p>Loading firm settings...</p>
      </div>
    );
  }

  return (
    <div className="firm-settings">
      <div className="firm-settings-header">
        <h1>Firm Settings</h1>
        <p>Manage your law firm's profile, team, billing, and security settings</p>
      </div>

      <div className="firm-settings-tabs">
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={`tab ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      <div className="firm-settings-body">
        {activeTab === 'profile' && renderProfileTab()}
        {activeTab === 'team' && renderTeamTab()}
        {activeTab === 'billing' && renderBillingTab()}
        {activeTab === 'security' && renderSecurityTab()}
      </div>

      {isEditing && (
        <div className="firm-settings-footer">
          <button
            className={`btn btn-primary ${saveStatus === 'saving' ? 'loading' : ''}`}
            onClick={handleSave}
            disabled={saveStatus === 'saving'}
          >
            {saveStatus === 'saving' ? (
              <>Saving...</>
            ) : saveStatus === 'saved' ? (
              <>Saved!</>
            ) : (
              <><FaSave /> Save Changes</>
            )}
          </button>
        </div>
      )}
    </div>
  );
};

export default FirmSettings;
