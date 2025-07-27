import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "../../styles/pages/email-sent.css"; // Create this CSS file

const EmailSent = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const email = location?.state?.email;

  return (
    <div className="email-sent-container">
      <div className="email-sent-card">
        <h2>Check Your Email</h2>
        <p>
          We’ve sent a verification link to{" "}
          <strong>{email || "your email address"}</strong>.
        </p>
        <p>Please click the link in your inbox to verify your account.</p>
        <button className="email-sent-button" onClick={() => navigate("/login")}>
          Go to Login
        </button>
      </div>
    </div>
  );
};

export default EmailSent;
