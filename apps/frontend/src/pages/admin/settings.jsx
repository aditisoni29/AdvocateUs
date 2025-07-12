// src/pages/admin/settings.jsx
import React from 'react';

const AdminSettings = () => {
  return (
    <div className="admin-settings-page" style={{ maxWidth: 800, margin: "0 auto", padding: "2rem" }}>
      <h1>Admin Settings</h1>
      <p>
        This is the admin settings page. Here you will be able to configure account, security, and application preferences.
      </p>
      {/* Example settings sections */}
      <div style={{ marginTop: "2rem" }}>
        <h2>Account</h2>
        <p>Update your admin account information here.</p>
        {/* Add your account update form here */}
      </div>
      <div style={{ marginTop: "2rem" }}>
        <h2>Security</h2>
        <p>Manage password, 2FA, and other security settings.</p>
        {/* Add your security settings form here */}
      </div>
      <div style={{ marginTop: "2rem" }}>
        <h2>Notifications</h2>
        <p>Set your notification preferences.</p>
        {/* Add your notification settings form here */}
      </div>
    </div>
  );
};

export default AdminSettings;
