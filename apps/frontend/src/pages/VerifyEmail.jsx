import React, { useEffect, useState } from "react";
import axios from "axios";
import { useSearchParams, useNavigate } from "react-router-dom";

const VerifyEmail = () => {
  const [status, setStatus] = useState("verifying"); // 'verifying' | 'success' | 'error'
  const [message, setMessage] = useState("");
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    const token = searchParams.get("token");

    if (!token) {
      setStatus("error");
      setMessage("Invalid or missing verification token.");
      return;
    }

    const verify = async () => {
      try {
        const res = await axios.post(
          `${process.env.REACT_APP_API_URL}/auth/verify-email`,
          { token },
          { withCredentials: true }
        );
        setStatus("success");
        setMessage(res.data?.message || "Email verified successfully.");
        setTimeout(() => {
          navigate("/login");
        }, 3000);
      } catch (err) {
        setStatus("error");
        setMessage(err.response?.data?.message || "Email verification failed.");
      }
    };

    verify();
  }, [searchParams, navigate]);

  return (
    <div style={styles.container}>
      <div style={styles.box}>
        <h2>Email Verification</h2>
        {status === "verifying" && <p>Verifying your email...</p>}
        {status === "success" && <p style={{ color: "green" }}>{message}</p>}
        {status === "error" && <p style={{ color: "red" }}>{message}</p>}
      </div>
    </div>
  );
};

const styles = {
  container: {
    height: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f0f2f5",
  },
  box: {
    padding: "2rem",
    background: "#fff",
    borderRadius: "8px",
    boxShadow: "0 0 10px rgba(0,0,0,0.1)",
    textAlign: "center",
  },
};

export default VerifyEmail;
