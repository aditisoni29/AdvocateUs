import React, { useState } from 'react';
import '../../../styles/pages/settings.css';
import ClientNavbar from '../../../components/navbars/ClientNavbar';
import { 
  Users, 
  Bell, 
  Shield, 
  CreditCard, 
  Check,
  Trash2,
  Plus,
  Eye,
  EyeOff,
  Smartphone,
  Mail,
  Lock,
  History
} from 'lucide-react';

const SettingsPage = () => {
  const [settings, setSettings] = useState({
    // Data Sharing Settings
    allowThirdParty: false,
    visibleToPartners: false,
    caseVisibility: 'private',
    
    // Notification Settings
    caseUpdates: true,
    appointments: true,
    lawyerMessages: true,
    documentUpdates: true,
    emailPromotions: false,
    emailInformational: true,
    
    // Security Settings
    twoFA: false,
    showLoginHistory: false
  });

  // Payment Methods
  const [paymentMethods, setPaymentMethods] = useState([
    { id: 1, type: 'Visa', last4: '4242', expiry: '12/25', isDefault: true },
    { id: 2, type: 'Mastercard', last4: '8888', expiry: '03/26', isDefault: false }
  ]);

  // Login History (mock data)
  const loginHistory = [
    { id: 1, device: 'Chrome on Windows', location: 'New York, NY', time: '2 hours ago', current: true },
    { id: 2, device: 'Safari on iPhone', location: 'New York, NY', time: '1 day ago', current: false },
    { id: 3, device: 'Firefox on MacOS', location: 'Boston, MA', time: '3 days ago', current: false }
  ];

  const handleToggle = (key) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleRadio = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const removePaymentMethod = (id) => {
    setPaymentMethods(prev => prev.filter(method => method.id !== id));
  };

  const setDefaultPaymentMethod = (id) => {
    setPaymentMethods(prev => prev.map(method => ({
      ...method,
      isDefault: method.id === id
    })));
  };

  // Reusable components
  const ToggleOption = ({ label, checked, onChange }) => (
    <div className="toggle-option">
      <label>
        <input 
          type="checkbox" 
          checked={checked} 
          onChange={() => onChange(!checked)} 
          className="visually-hidden"
        />
        <span className="toggle-switch">
          <span className={`toggle-thumb ${checked ? 'toggle-thumb-active' : ''}`} />
        </span>
        <span className="toggle-label">{label}</span>
      </label>
    </div>
  );

  const RadioOption = ({ label, checked, onChange, name }) => (
    <div className="radio-option">
      <label>
        <input 
          type="radio" 
          name={name} 
          checked={checked} 
          onChange={onChange} 
          className="visually-hidden"
        />
        <span className="radio-button">
          {checked && <span className="radio-dot"></span>}
        </span>
        <span className="radio-label">{label}</span>
      </label>
    </div>
  );

  return (
    <>
      <ClientNavbar />
      <div className="settings-page">
        <div className="settings-header">
          <h1>Account Settings</h1>
          <p>Manage your account preferences and security settings</p>
        </div>

        <div className="settings-sections">
          {/* Privacy Section */}
          <section className="settings-section">
            <h2>Privacy</h2>
            <div className="settings-card">
              <ToggleOption
                label="Allow sharing with third parties (other law firms, partners)"
                checked={settings.allowThirdParty}
                onChange={() => handleToggle('allowThirdParty')}
              />
              <ToggleOption
                label="Make profile visible to law firm partners"
                checked={settings.visibleToPartners}
                onChange={() => handleToggle('visibleToPartners')}
              />
              <div className="form-group">
                <label>Case Visibility Level</label>
                <div className="radio-group">
                  <RadioOption
                    label="Private - Only my assigned lawyer"
                    checked={settings.caseVisibility === 'private'}
                    onChange={() => handleRadio('caseVisibility', 'private')}
                    name="caseVisibility"
                  />
                  <RadioOption
                    label="Firm - All lawyers in the firm"
                    checked={settings.caseVisibility === 'firm'}
                    onChange={() => handleRadio('caseVisibility', 'firm')}
                    name="caseVisibility"
                  />
                  <RadioOption
                    label="Network - Associated law firms"
                    checked={settings.caseVisibility === 'network'}
                    onChange={() => handleRadio('caseVisibility', 'network')}
                    name="caseVisibility"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Notifications Section */}
          <section className="settings-section">
            <h2>Notifications</h2>
            <div className="settings-card">
              <h3>Case Notifications</h3>
              <ToggleOption
                label="Case status updates"
                checked={settings.caseUpdates}
                onChange={() => handleToggle('caseUpdates')}
              />
              <ToggleOption
                label="Appointment and meeting reminders"
                checked={settings.appointments}
                onChange={() => handleToggle('appointments')}
              />
              <ToggleOption
                label="Lawyer messages"
                checked={settings.lawyerMessages}
                onChange={() => handleToggle('lawyerMessages')}
              />
              <ToggleOption
                label="Document updates"
                checked={settings.documentUpdates}
                onChange={() => handleToggle('documentUpdates')}
              />
              
              <div className="divider"></div>
              
              <h3>Email Preferences</h3>
              <ToggleOption
                label="Promotional emails"
                checked={settings.emailPromotions}
                onChange={() => handleToggle('emailPromotions')}
              />
              <ToggleOption
                label="Informational emails"
                checked={settings.emailInformational}
                onChange={() => handleToggle('emailInformational')}
              />
            </div>
          </section>

          {/* Security Section */}
          <section className="settings-section">
            <h2>Security</h2>
            <div className="settings-card">
              <ToggleOption
                label="Two-Factor Authentication (2FA)"
                checked={settings.twoFA}
                onChange={() => handleToggle('twoFA')}
              />
              {settings.twoFA && (
                <div className="security-status">
                  <Check className="status-icon" size={16} />
                  <span>2FA is enabled and protecting your account</span>
                </div>
              )}
              
              <div className="divider"></div>
              
              <div className="form-group">
                <label>Account Recovery</label>
                <div className="recovery-option">
                  <div className="recovery-info">
                    <Mail size={18} />
                    <div>
                      <p className="recovery-title">Recovery Email</p>
                      <p className="recovery-value">john.doe@email.com</p>
                    </div>
                  </div>
                  <button className="btn btn-secondary">Update</button>
                </div>
                <div className="recovery-option">
                  <div className="recovery-info">
                    <Smartphone size={18} />
                    <div>
                      <p className="recovery-title">Recovery Phone</p>
                      <p className="recovery-value">+1 (555) 123-4567</p>
                    </div>
                  </div>
                  <button className="btn btn-secondary">Update</button>
                </div>
              </div>
              
              <div className="divider"></div>
              
              <div className="section-header">
                <label>Login History</label>
                <button
                  onClick={() => handleToggle('showLoginHistory')}
                  className="btn btn-text"
                >
                  {settings.showLoginHistory ? <EyeOff size={16} /> : <Eye size={16} />}
                  {settings.showLoginHistory ? 'Hide' : 'Show'} History
                </button>
              </div>
              {settings.showLoginHistory && (
                <div className="login-history">
                  {loginHistory.map((login) => (
                    <div key={login.id} className="login-history-item">
                      <div className="login-info">
                        <Smartphone className="device-icon" size={16} />
                        <div>
                          <p className="device-name">{login.device}</p>
                          <p className="device-details">{login.location} • {login.time}</p>
                        </div>
                      </div>
                      <div className="login-actions">
                        {login.current ? (
                          <span className="current-session-badge">Current Session</span>
                        ) : (
                          <button className="btn btn-danger-text">End Session</button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* Payment Methods Section */}
          <section className="settings-section">
            <h2>Payment Methods</h2>
            <div className="settings-card">
              <div className="section-header">
                <h3>Saved Payment Methods</h3>
                <button className="btn btn-primary">
                  <Plus size={16} />
                  Add Method
                </button>
              </div>
              
              <div className="payment-methods">
                {paymentMethods.map((method) => (
                  <div key={method.id} className="payment-method-item">
                    <div className="payment-info">
                      <CreditCard className="payment-icon" size={20} />
                      <div>
                        <p className="payment-title">
                          {method.type} ending in {method.last4}
                        </p>
                        <p className="payment-details">Expires {method.expiry}</p>
                      </div>
                      {method.isDefault && (
                        <span className="default-badge">Default</span>
                      )}
                    </div>
                    <div className="payment-actions">
                      {!method.isDefault && (
                        <button
                          onClick={() => setDefaultPaymentMethod(method.id)}
                          className="btn btn-secondary"
                        >
                          Set Default
                        </button>
                      )}
                      <button
                        onClick={() => removePaymentMethod(method.id)}
                        className="btn btn-icon btn-danger"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>

        {/* Save Changes Button */}
        <div className="settings-actions">
          <button className="btn btn-primary btn-large">
            Save Changes
          </button>
        </div>
      </div>
    </>
  );
};

export default SettingsPage;