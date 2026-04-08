// src/services/helper.js
import axios from "axios";

// ✅ Use local backend for development
export const myAxios = axios.create({
  baseURL: process.env.REACT_APP_API_URL || "http://localhost:8080",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

myAxios.interceptors.request.use(
  config => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`;
    }
    return config;
  },
  error => Promise.reject(error)
);

myAxios.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("userId");
      window.location.href = "/";
    }
    return Promise.reject(error);
  }
);

export const apiHelper = {
  postJsonData: (url, data) => {
    return myAxios.post(url, data);
  },

  postMultipartData: (url, file, jsonData) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append(
      "data",
      new Blob([JSON.stringify(jsonData)], {
        type: "application/json",
      })
    );
    return myAxios.post(url, formData);
  },
};

export default myAxios;
