
import { myAxios } from "./helper";

export const saveSupplier = async data => {
  try {
    const response = await myAxios.post("/api/suppliers/save",data);
      
   return response.data;

  } catch (error) {
    throw error;
  }
};

export const  getAllSuppliers = async ()=> {
  try {
    
    const response = await myAxios.get("/api/suppliers/view-suppliers");
    return response.data;
  } catch (error) {
    throw error;
  }
};