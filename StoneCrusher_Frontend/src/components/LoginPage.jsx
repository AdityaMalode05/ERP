import React from "react";
import { useNavigate } from "react-router-dom";
import Login from "./Login";

// Fullscreen login route wrapper so direct /login shows popup style
const LoginPage = () => {
  const navigate = useNavigate();
  return (
    <div className="login-fullscreen-wrapper" role="dialog" aria-modal="true">
      <div className="login-backdrop" aria-hidden />
      <Login onClose={() => navigate("/", { replace: true })} />
    </div>
  );
};

export default LoginPage;
