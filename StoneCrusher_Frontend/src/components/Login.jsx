// src/components/Login.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { loginApi } from "../services/loginApi";
import "./css/login.css";

const Login = ({ onForgot, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({ username: "", password: "" });
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = e => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleLogin = async credentials => {
    setIsLoading(true);
    try {
      console.log("Attempting login...");
      const result = await loginApi(credentials);
      console.log("Login result:", result);

      if (result.token) {
        // Check for token instead of success flag
        // Store token and user data
        localStorage.setItem("token", result.token);
        if (result.dbname) {
          localStorage.setItem("dbname", result.dbname);
        }
        if (result.username) {
          localStorage.setItem("username", result.username);
        }

        toast.success(result.message || "Login successful");
        // optional external success handler
        if (onSuccess) onSuccess(result);
        navigate("/dashboard"); // Redirect to dashboard
        // No need for window.location.reload() - React will handle the navigation
      } else {
        throw new Error(result.message || "Login failed - no token received");
      }
    } catch (error) {
      console.error("Login error:", error);
      toast.error(error.message || "Login failed");
      localStorage.clear();
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async e => {
    e.preventDefault();
    if (!formData.username.trim()) return toast.error("Username is required");
    if (!formData.password.trim()) return toast.error("Password is required");
    await handleLogin(formData);
  };

  return (
    <div className="login-card" role="dialog" aria-modal="true" aria-labelledby="loginTitle">
      <ToastContainer position="top-center" autoClose={3000} hideProgressBar pauseOnHover />
      <button
        className="login-close-button"
        onClick={onClose}
        disabled={isLoading}
        aria-label="Close login popup"
      >
        ×
      </button>
      <header className="login-header">
        <h1 id="loginTitle" className="login-title">
          Zerlak<span className="highlight"> Technology</span>
        </h1>
        <p className="login-subtitle">Sign in to continue</p>
      </header>
      <form onSubmit={handleSubmit} className="login-form" noValidate>
        <div className="login-input-group">
          <label htmlFor="username" className="login-label">Username</label>
          <input
            id="username"
            name="username"
            type="text"
            value={formData.username}
            onChange={handleChange}
            disabled={isLoading}
            placeholder="Enter your username"
            autoComplete="username"
            className="login-input"
          />
        </div>
        <div className="login-input-group">
          <label htmlFor="password" className="login-label">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            value={formData.password}
            onChange={handleChange}
            disabled={isLoading}
            placeholder="Enter your password"
            autoComplete="current-password"
            className="login-input"
          />
        </div>
        <button
          type="submit"
          disabled={isLoading}
          className={`login-button ${isLoading ? "loading" : ""}`}
        >
          {isLoading ? "Logging in..." : "Login"}
        </button>
        <button
          type="button"
          className="login-forgot-link"
          onClick={!isLoading ? onForgot : undefined}
          disabled={isLoading}
        >
          Forgot Username or Password?
        </button>
      </form>
    </div>
  );
};

export default Login;
