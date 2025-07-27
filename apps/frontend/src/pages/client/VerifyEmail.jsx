import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "../../utils/legal/axiosInstance.js"; // Adjust as needed
import "../../styles/pages/verify-email.css"; // Add this CSS file

const VerifyEmail = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState("verifying"); // 'verifying', 'success', 'error'
  const [message, setMessage] = useState("Verifying your email...");

  useEffect(() => {
    const verify = async () => {
      try {
        const res = await axios.get(`/auth/verify-email/${token}`);
        if (res.data?.message) {
          setStatus("success");
          setMessage("Your email has been verified! Redirecting to login...");
          setTimeout(() => navigate("/login"), 3000);
        } else {
          setStatus("error");
          setMessage("Invalid or expired verification link.");
        }
      } catch (err) {
        setStatus("error");
        setMessage(
          err?.response?.data?.message ||
            "Verification failed. Please try again later."
        );
      }
    };

    if (token) verify();
    else {
      setStatus("error");
      setMessage("No token found in URL.");
    }
  }, [token, navigate]);

  return (
    <div className="verify-container">
      <div className="verify-card">
        <h2>Email Verification</h2>

        {status === "verifying" && <div className="spinner" />}
        <p className={`verify-message ${status}`}>{message}</p>
      </div>
    </div>
  );
};

export default VerifyEmail;
