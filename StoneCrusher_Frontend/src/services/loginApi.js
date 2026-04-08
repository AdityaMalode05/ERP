import { myAxios } from "./helper";
import { useNavigate } from "react-router-dom";

export const loginApi = async credentials => {
  try {
    const response = await myAxios.post("/api/user/login", credentials);

    if (!response.data) {
      throw new Error("Invalid server response");
    }

    const { token, username, id, dbname, message } = response.data;

    if (!token || !username) {
      throw new Error("Missing required auth data");
    }

    // Store auth data
    localStorage.setItem("token", token);
    localStorage.setItem("username", username);
    localStorage.setItem("userId", id);
    if (dbname) localStorage.setItem("dbname", dbname);

    // Set default axios headers
    myAxios.defaults.headers.common["Authorization"] = `Bearer ${token}`;

    return {
      success: true,
      message: message || "✅ Login successful",
      username,
      id,
      dbname,
      token,
    };
  } catch (error) {
    console.error("Login error:", error);
    // Clear any partial auth data on failure
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    localStorage.removeItem("userId");
    localStorage.removeItem("dbname");
    delete myAxios.defaults.headers.common["Authorization"];

    throw error;
  }
};

export const logoutApi = async () => {
  try {
    const token = localStorage.getItem("token");

    if (!token) {
      console.warn("No token found during logout");
      return { success: false, message: "No active session" };
    }

    const response = await myAxios.post(
      "/api/user/logout",
      {},
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    // Clear storage regardless of API response
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    localStorage.removeItem("userId");
    localStorage.removeItem("dbname");
    delete myAxios.defaults.headers.common["Authorization"];

    return response.data || { success: true, message: "✅ Logout successful" };
  } catch (error) {
    console.error("Logout API error:", error);
    // Even if API fails, clear client-side storage
    localStorage.clear();
    delete myAxios.defaults.headers.common["Authorization"];
    throw error;
  }
};

// Hook version for components
export const useAuthActions = () => {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logoutApi();
      console.log("User logged out successfully");
      navigate("/login");
    } catch (error) {
      console.error("Logout error:", error);
      // Consider using a toast notification instead of alert
      alert(error.response?.data?.message || "Error logging out");
    }
  };

  return { handleLogout };
};
