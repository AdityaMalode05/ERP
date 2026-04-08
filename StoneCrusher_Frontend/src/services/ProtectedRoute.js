import React, { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { myAxios } from "../services/helper";

const ProtectedRoute = () => {
  const [isValid, setIsValid] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const validate = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        setIsValid(false);
        setIsLoading(false);
        return;
      }

      try {
        const res = await myAxios.get("/api/user/validateToken");
        setIsValid(res.data?.valid);
      } catch (error) {
        console.error("Token validation failed", error);
        localStorage.clear();
        setIsValid(false);
      } finally {
        setIsLoading(false);
      }
    };

    validate();
  }, []);

  if (isLoading) {
    return <div className="loading">🔐 Validating session...</div>;
  }

  return isValid ? <Outlet /> : <Navigate to="/login?sessionExpired=true" replace />;
};

export default ProtectedRoute;
