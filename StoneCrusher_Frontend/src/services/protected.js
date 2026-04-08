import { useNavigate } from "react-router-dom";
import myAxios from "./helper";

export const useFetchProtectedData = () => {
  const navigate = useNavigate();

  const fetchProtectedData = async () => {
    try {
      const response = await myAxios.get("/api/protected-endpoint");
      return response.data;
    } catch (error) {
      console.error("Error fetching protected data:", error);
      navigate("/");
      throw error;
    }
  };
  return fetchProtectedData;
};
