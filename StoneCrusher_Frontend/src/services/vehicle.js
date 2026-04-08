
import { myAxios } from "./helper";

export const addVehicle = async(formdata) => {
  try {
    const response = await myAxios.post("/api/vehicles/save",formdata,{

        headers:{"Content-Type":"multipart/form-data",

        },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const checkVehicleExists= async (vehicleNumber) => {
  try {
    
    const response = await myAxios.get(`/api/vehicles/check/${vehicleNumber}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getVehicle = async ()=> {
  try {
    
    const response = await myAxios.get("/api/vehicles/view-vehicles");
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const deleteVehicle = async(id) => {
  try {
    
    const response = await myAxios.get(`/api/vehicles/delete/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Get RC Book
export const getRcBook = async (id) => {
  try {
    const response = await myAxios.get(`/api/vehicles/rcbook/${id}`, { responseType: "blob" });
    console.log(response);
   
    const file = new Blob([response.data], { type: response.headers["content-type"] });
 
    console.log(file);
   
    return window.URL.createObjectURL(file); // return URL for iframe
  } catch (error) {
    console.error("Error fetching RC book:", error);
    throw error;
  }
};
 

export const updateVehicle = async (id, formData, config) => {
  try {
    const axiosConfig = {
      headers: { "Content-Type": "multipart/form-data" },
      ...(config || {}),
    };
    const response = await myAxios.put(`/api/vehicles/update/${id}`, formData, axiosConfig);
    return response.data;
  } catch (error) {
    throw error;
  }
};

