// src/components/SessionTimeoutHandler.js
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { myAxios } from "../services/helper";

const SessionTimeoutHandler = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const interceptor = myAxios.interceptors.response.use(
      response => response,
      error => {
        if (error.response?.status === 401) {
          localStorage.clear();
          navigate("/login", { state: { sessionExpired: true } });
        }
        return Promise.reject(error);
      }
    );

    return () => {
      myAxios.interceptors.response.eject(interceptor);
    };
  }, [navigate]);

  return null;
};

export default SessionTimeoutHandler;
