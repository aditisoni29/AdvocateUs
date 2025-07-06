import React, { useState } from 'react';
import SignupPage from './SignupPage'; 
import './styles/pages/SignupGlobal.css'; 

const SignupUserType = () => {
  const [selectedAccountType, setSelectedAccountType] = useState(null); // State to manage the selected type

  // Function to handle the selection of an account type
  const handleSelectType = (type) => {
    setSelectedAccountType(type);
  };

  // Function to go back to the account type selection page
  const handleBackToTypeSelection = () => {
    setSelectedAccountType(null); // Reset selected type to go back to page 1
  };

  // If an account type has been selected, render the SignupPage (Page 2)
  if (selectedAccountType) {
    return (
      <SignupPage
        accountType={selectedAccountType} // Pass the selected type to SignupPage
        onBackToTypeSelection={handleBackToTypeSelection} // Pass the back function
      />
    );
  }

  // Otherwise, render the account type selection interface (Page 1)
  return (
    <div className="signup-main">
      <h2 className="signup-heading">Select Your Account Type</h2> {/* Updated Page Title */}
      <p className="signup-desc">Select your account type to continue to the relevant registration form.</p> {/* Explanation */}
      <div className="signup-btn-row-main">
        <button onClick={() => handleSelectType('client')} className="signup-btn-main">User (Client)</button>
        <button onClick={() => handleSelectType('lawyer')} className="signup-btn-main">Admin (Attorney / Lawyer)</button>
        <button onClick={() => handleSelectType('lawfirm')} className="signup-btn-main">Business (Law Firm)</button>
      </div>
      <div className="signup-login-link" style={{ marginTop: '20px' }}>
        Already have an account? <a href="/loginPage">Sign in</a>
        {/* The login link is now present on the first signup page */}
      </div>
    </div>
  );
};

export default SignupUserType;
