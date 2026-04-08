// src/services/ViewQuotation.js
import { myAxios } from "./helper";

export const fetchAllQuotations = async () => {
  try {
    const response = await myAxios.get("/api/quotation/view-quotations");
    return response.data;
  } catch (error) {
    console.error("Error fetching all quotations:", error.response?.data?.message || error.message);
    throw error;
  }
};
