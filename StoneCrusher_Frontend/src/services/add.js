import { myAxios } from "./helper";

export const addEmployee = async data => {
  try {
    const response = await myAxios.post("/api/employee/add", data);
    return response.data;
  } catch (error) {
    throw error;
  }
};
