import React, { useState, useEffect } from "react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { sendOtp, verifyOtp, updateCredential } from "../services/forgotService";
import "./css/login.css";

const Forgot = ({ onClose }) => {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [maskedUsername, setMaskedUsername] = useState("");
  const [credentialType, setCredentialType] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [timer, setTimer] = useState(120);
  const [otpTimeout, setOtpTimeout] = useState(false);
  const [showSecondModal, setShowSecondModal] = useState(false);

  const handleSelectChange = e => {
    setCredentialType(e.target.value);
  };

  const handleSendOtp = async () => {
    if (!email) {
      toast.error("Please enter your email.");
      return;
    }
    try {
      const data = await sendOtp(email);
      console.log("Otp Sent", data);
      toast.success("OTP sent to your email.");
      setOtpSent(true);
      setOtpTimeout(false);
      setTimer(120);
    } catch (error) {
      console.error(error);
      toast.error("Failed to send OTP. Please try again.");
    }
  };

  const handleVerifyOtp = async () => {
    if (!otp) {
      toast.error("Please enter the OTP.");
      return;
    }
    try {
      const data = await verifyOtp(email, otp);
      console.log("Otp Verified", data);
      toast.success("OTP verified successfully.");
      setOtpVerified(true);
      if (credentialType === "username") {
        const username = data.username;
        const masked = username
          .split("")
          .map((char, idx) => (idx % 2 === 0 ? char : "*"))
          .join("");
        setMaskedUsername(masked);
      }
      setShowSecondModal(true);
    } catch (error) {
      console.error(error);
      toast.error("Invalid OTP or OTP expired.");
    }
  };

  const handleUpdatePassword = async () => {
    if (!newPassword) {
      toast.error(`Please enter your new password.`);
      return;
    }
    try {
      const data = await updateCredential(email, newPassword, "password");
      console.log("Updated Password", data);
      toast.success("Password updated successfully.");
      setShowSecondModal(false);
    } catch (error) {
      console.error(error);
      toast.error("Error updating password. Please try again later.");
    }
  };

  useEffect(() => {
    let interval;
    if (otpSent && timer > 0 && !otpVerified) {
      interval = setInterval(() => {
        setTimer(prev => prev - 1);
      }, 1000);
    } else if (timer === 0) {
      setOtpTimeout(true);
    }

    return () => clearInterval(interval);
  }, [otpSent, timer, otpVerified]);

  const handleResendOtp = () => {
    setOtpSent(false);
    setOtpTimeout(false);
    setTimer(120);
    handleSendOtp();
  };

  return (
    <div className="login-card" role="dialog" aria-modal="true" aria-labelledby="forgotTitle">
      <button
        className="login-close-button"
        onClick={onClose}
        aria-label="Close forgot popup"
      >
        ×
      </button>
      <header className="login-header">
        <h1 id="forgotTitle" className="login-title">
          Zerlak<span className="highlight"> Technology</span>
        </h1>
        <p className="login-subtitle">
          {!showSecondModal ? "Reset your credentials" : "Set new password"}
        </p>
      </header>
      
      {!showSecondModal ? (
        <form className="login-form" onSubmit={(e) => e.preventDefault()}>
          <div className="login-input-group">
            <label htmlFor="credentialType" className="login-label">
              Select Option
            </label>
            <select
              id="credentialType"
              value={credentialType}
              onChange={handleSelectChange}
              className="login-input"
              required
            >
              <option value="">Choose Username/Password</option>
              <option value="username">Username</option>
              <option value="password">Password</option>
            </select>
          </div>
          
          <div className="login-input-group">
            <label htmlFor="email" className="login-label">
              Email Address
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="login-input"
              autoComplete="email"
              required
            />
          </div>

          {!otpSent ? (
            <>
              <button
                type="button"
                onClick={handleSendOtp}
                className="login-button"
                disabled={!email || !credentialType}
              >
                Send OTP
              </button>
              <button
                type="button"
                onClick={onClose}
                className="login-forgot-link"
              >
                Back to Login
              </button>
            </>
          ) : (
            <>
              <div className="login-input-group">
                <label htmlFor="otp" className="login-label">
                  Enter OTP
                </label>
                <input
                  id="otp"
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="Enter 6-digit OTP"
                  className="login-input"
                  maxLength="6"
                  required
                />
                {timer > 0 && !otpTimeout && (
                  <small className="login-timer">
                    OTP expires in: {Math.floor(timer / 60)}:
                    {(timer % 60).toString().padStart(2, "0")}
                  </small>
                )}
                {otpTimeout && (
                  <small className="login-error">OTP has expired</small>
                )}
              </div>
              
              <button
                type="button"
                onClick={handleVerifyOtp}
                className="login-button"
                disabled={!otp}
              >
                Verify OTP
              </button>
              
              {otpTimeout && (
                <button
                  type="button"
                  onClick={handleResendOtp}
                  className="login-forgot-link"
                >
                  Resend OTP
                </button>
              )}
            </>
          )}
        </form>
      ) : (
        <form className="login-form" onSubmit={(e) => e.preventDefault()}>
          {credentialType === "username" ? (
            <div className="login-result">
              <div className="login-input-group">
                <label className="login-label">Your Username</label>
                <div className="login-username-display">
                  {maskedUsername}
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="login-button"
              >
                Done
              </button>
            </div>
          ) : (
            <div className="login-input-group">
              <label htmlFor="newPassword" className="login-label">
                New Password
              </label>
              <input
                id="newPassword"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password"
                className="login-input"
                autoComplete="new-password"
                required
              />
              <button
                type="button"
                onClick={handleUpdatePassword}
                className="login-button"
                disabled={!newPassword}
              >
                Update Password
              </button>
            </div>
          )}
        </form>
      )}
      
      <ToastContainer position="top-center" autoClose={3000} hideProgressBar pauseOnHover />
    </div>
  );
};

export default Forgot;
