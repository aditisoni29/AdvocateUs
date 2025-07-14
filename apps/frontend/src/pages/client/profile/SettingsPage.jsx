import React from 'react';
import '../../../styles/pages/settings.css';
import ClientNavbar from '../../../components/navbars/ClientNavbar';

const SettingsPage = () => (
  <>
    <ClientNavbar />
    <div className="settings-page container">
      <h1>Settings</h1>
      <div className="settings-card">
        <h2>Account Settings</h2>
        <p>
          This is a placeholder for the main Settings page. Use the sidebar to access Settings &
          Privacy.
        </p>
      </div>
    </div>
  </>
);

export default SettingsPage;
