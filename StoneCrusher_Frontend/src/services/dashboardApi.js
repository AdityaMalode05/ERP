import myAxios from "./helper";

// ✅ Fetch Dashboard data from backend
export const fetchDashboardData = async () => {
  try {
    const response = await myAxios.get("/api/dashboard", {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching dashboard data:", error);
    throw error;
  }
};
