// src/services/tokenService.js
export const getToken = () => localStorage.getItem("token");

export const setToken = token => {
  localStorage.setItem("token", token);
};

export const clearTokens = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("username");
  localStorage.removeItem("dbname");
};

export const getAuthHeader = () => {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const isAuthenticated = async () => {
  const token = getToken();
  if (!token) return false;

  try {
    const response = await myAxios.get("/api/user/validateToken");
    return response.data?.valid || false;
  } catch (error) {
    console.error("Authentication check failed:", error);
    return false;
  }
};
