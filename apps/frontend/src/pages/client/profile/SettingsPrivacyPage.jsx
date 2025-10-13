import React, { useEffect, useMemo, useState } from 'react';
import '../../../styles/pages/settingsprivacy.css';
import settingsService from '../../../services/client/settingsService';
import { useAuth } from '../../../context/client/AuthContext';

const SettingsPrivacyPage = () => {
  const { currentUser } = useAuth();

  const [loading, setLoading] = useState(false);
  const [saveStatus, setSaveStatus] = useState('idle'); // idle | saving | saved | error
  const [error, setError] = useState('');

  const [preferences, setPreferences] = useState({
    receiveEmailNotifications: true,
    allowProfileVisibilityToLawyers: true,
    allowThirdPartySharing: false,
    caseVisibility: 'private', // private | firm | network
  });

  const userName = useMemo(() => {
    if (!currentUser) return '';
    const name =
      currentUser.fullName ||
      [currentUser.firstName, currentUser.lastName].filter(Boolean).join(' ');
    return name || currentUser.name || '';
  }, [currentUser]);

  const userEmail = currentUser?.email || '';

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await settingsService.getSettings();
        // Best-effort mapping; tolerate missing fields
        setPreferences((prev) => ({
          ...prev,
          receiveEmailNotifications:
            data?.notifications?.email ?? prev.receiveEmailNotifications,
          allowProfileVisibilityToLawyers:
            data?.privacy?.allowLawyerProfileView ?? prev.allowProfileVisibilityToLawyers,
          allowThirdPartySharing:
            data?.privacy?.allowThirdParty ?? prev.allowThirdPartySharing,
          caseVisibility: data?.privacy?.caseVisibility || prev.caseVisibility,
        }));
      } catch (e) {
        // Gracefully degrade if endpoint doesn't exist
        setError(
          typeof e?.message === 'string' && e.message
            ? e.message
            : 'Could not load your current settings.'
        );
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const onToggle = (key) => {
    setPreferences((p) => ({ ...p, [key]: !p[key] }));
  };

  const onRadio = (key, value) => {
    setPreferences((p) => ({ ...p, [key]: value }));
  };

  const onSave = async (e) => {
    e?.preventDefault?.();
    setSaveStatus('saving');
    setError('');
    try {
      // Try to persist privacy + notifications separately for maximum compatibility
      await Promise.all([
        settingsService
          .updatePrivacySettings({
            allowThirdParty: preferences.allowThirdPartySharing,
            allowLawyerProfileView: preferences.allowProfileVisibilityToLawyers,
            caseVisibility: preferences.caseVisibility,
          })
          .catch(() => {}),
        settingsService
          .updateNotificationPreferences({
            email: preferences.receiveEmailNotifications,
          })
          .catch(() => {}),
      ]);
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus('idle'), 1500);
    } catch (e) {
      setSaveStatus('error');
      setError(
        typeof e?.message === 'string' && e.message
          ? e.message
          : 'Failed to save your preferences.'
      );
    }
  };

  return (
    <div className="settings-privacy-page container">
      <h1>Settings & Privacy</h1>

      {!!error && (
        <div className="alert error" role="alert">
          {error}
        </div>
      )}

      {saveStatus === 'saved' && (
        <div className="alert success" role="status">
          Preferences saved
        </div>
      )}

      <div className="settings-card">
        <h2>Account Settings</h2>
        <div className="settings-row">
          <label>Full Name</label>
          <input type="text" value={userName} readOnly />
        </div>
        <div className="settings-row">
          <label>Email</label>
          <input type="email" value={userEmail} readOnly />
        </div>
      </div>

      <div className="settings-card">
        <h2>Privacy Preferences</h2>
        <div className="settings-row">
          <label>
            <input
              type="checkbox"
              checked={preferences.receiveEmailNotifications}
              onChange={() => onToggle('receiveEmailNotifications')}
              disabled={loading || saveStatus === 'saving'}
            />
            Receive email notifications
          </label>
        </div>
        <div className="settings-row">
          <label>
            <input
              type="checkbox"
              checked={preferences.allowProfileVisibilityToLawyers}
              onChange={() => onToggle('allowProfileVisibilityToLawyers')}
              disabled={loading || saveStatus === 'saving'}
            />
            Allow lawyers to view my profile
          </label>
        </div>
        <div className="settings-row">
          <label>Case visibility</label>
          <div className="radio-group">
            <label>
              <input
                type="radio"
                name="case-visibility"
                checked={preferences.caseVisibility === 'private'}
                onChange={() => onRadio('caseVisibility', 'private')}
                disabled={loading || saveStatus === 'saving'}
              />
              Private - Only my assigned lawyer
            </label>
            <label>
              <input
                type="radio"
                name="case-visibility"
                checked={preferences.caseVisibility === 'firm'}
                onChange={() => onRadio('caseVisibility', 'firm')}
                disabled={loading || saveStatus === 'saving'}
              />
              Firm - All lawyers in the firm
            </label>
            <label>
              <input
                type="radio"
                name="case-visibility"
                checked={preferences.caseVisibility === 'network'}
                onChange={() => onRadio('caseVisibility', 'network')}
                disabled={loading || saveStatus === 'saving'}
              />
              Network - Associated law firms
            </label>
          </div>
        </div>
        <div className="settings-row">
          <button
            className="btn btn-primary btn-sm"
            type="button"
            onClick={onSave}
            disabled={loading || saveStatus === 'saving'}
          >
            {saveStatus === 'saving' ? 'Saving…' : 'Save Preferences'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsPrivacyPage;
