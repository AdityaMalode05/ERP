
// Correct import: myAxios is exported from services/helper.js
import myAxios from "./helper";

export const addMaterial = async data => {
  try {
    const response = await myAxios.post("/api/materials/add",data);
      
   return response.data;

  } catch (error) {
    throw error;
  }
};

export const getMaterial = async ()=> {
  try {
    
    const response = await myAxios.get("/api/materials/GetAllMaterial");
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const updateMaterial = async ()=> {
  try {
    
    const response = await myAxios.get("/api/materials/update");
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const deleteMaterial = async ()=> {
  try {
    
    const response = await myAxios.get("/api/materials/delete");
    return response.data;
  } catch (error) {
    throw error;
  }
};