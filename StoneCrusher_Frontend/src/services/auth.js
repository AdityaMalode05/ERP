import myAxios from "./helper";

// Get Authorization header
const getAuthHeader = () => {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

// User Login API
export const loginApi = async data => {
  try {
    const response = await myAxios.post("/api/user/login", data);
    const { token, user } = response.data;

    // Store all necessary data
    localStorage.setItem("token", token);
    localStorage.setItem("userId", user.id);
    localStorage.setItem("username", user.username);
    localStorage.setItem("dbname", user.dbName); // For multi-tenancy

    return user;
  } catch (error) {
    console.error("Login Error:", error.response?.data || error.message);
    throw error;
  }
};

// Token Validation API
export const validateToken = async () => {
  try {
    const response = await myAxios.post(
      "/api/user/validateToken",
      {},
      {
        headers: getAuthHeader(),
      }
    );
    return response.data.valid;
  } catch (error) {
    console.error("Token validation failed:", error);
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
    }
    return false;
  }
};

// User Logout
export const logout = () => {
  localStorage.removeItem("token");
  window.location.href = "/"; // Redirect to login page
};
