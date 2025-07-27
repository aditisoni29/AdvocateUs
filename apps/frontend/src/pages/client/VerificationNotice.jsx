import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";

const VerifyNotice = () => {
  const [timeLeft, setTimeLeft] = useState(180); // 3 minutes
  const location = useLocation();
  const navigate = useNavigate();
  const email = new URLSearchParams(location.search).get("email");

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const formatTime = (s) => {
    const min = Math.floor(s / 60);
    const sec = s % 60;
    return `${min}:${sec.toString().padStart(2, "0")}`;
  };

  const checkVerification = async () => {
    try {
      const res = await fetch(`${process.env.REACT_APP_API_URL}/auth/check-verification?email=${email}`, {
        credentials: "include",
      });
      const data = await res.json();
      if (data.verified) {
        navigate("/client/dashboard");
      } else {
        alert("Email not verified yet.");
      }
    } catch (err) {
      console.error("Verification check failed:", err);
    }
  };

  return (
    <div style={{ padding: "2rem", textAlign: "center" }}>
      <h2>Email Verification Sent</h2>
      <p>We’ve sent a verification email to <strong>{email}</strong></p>
      <p>Please check your inbox and verify your account.</p>
      <p>Waiting for verification... {formatTime(timeLeft)}</p>
      <button onClick={checkVerification}>I’ve Verified My Email</button>
    </div>
  );
};

export default VerifyNotice;
