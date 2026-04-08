// src/service/sales.js
import myAxios from "./helper";

// ======================= AUTH HEADERS (Optional) =======================
const getAuthHeaders = () => ({
  headers: {
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  },
});

// ======================= QUOTATION =======================

export const fetchQuotationByNumber = async quotationNumber => {
  try {
    const response = await myAxios.get(
      `/api/quotation/salesfind/${encodeURIComponent(quotationNumber)}`
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching quotation:", error);
    throw error;
  }
};

export const generateNewQuotationNumber = async () => {
  try {
    const response = await myAxios.get("/api/quotation/generate-new-quotation-number");
    return response.data;
  } catch (error) {
    console.error("Error generating new quotation number:", error);
    throw error;
  }
};

export const fetchPreviousQuotationNumber = async () => {
  try {
    const response = await myAxios.get("/api/quotation/latest-quotation-number");
    return response.data;
  } catch (error) {
    console.error("Error fetching latest quotation number:", error);
    throw error;
  }
};

// ======================= SALES =======================

export const saveSales = async salesData => {
  try {
    const response = await myAxios.post("/api/sales/save", salesData);
    return response.data;
  } catch (error) {
    console.error("Error saving sales:", {
      message: error.message,
      response: error.response?.data,
      config: error.config,
    });

    // Create a more informative error message
    let errorMessage = "Failed to save sales";
    if (error.response?.data?.message) {
      errorMessage += `: ${error.response.data.message}`;
    } else if (error.message) {
      errorMessage += `: ${error.message}`;
    }

    throw new Error(errorMessage);
  }
};

export const getAllSales = async (page = 0, size = 1000) => {
  try {
    // Prefer paginated fetch if backend supports it; else fall back to /all
    let response;
    try {
      response = await myAxios.get(`/api/sales/all?page=${page}&size=${size}`);
    } catch (e) {
      response = await myAxios.get("/api/sales/all");
    }

    const data = response?.data;
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.content)) return data.content;
    if (Array.isArray(data?.data)) return data.data;
    // If it's an object with values array-like
    if (data && typeof data === "object") {
      const maybeArray = Object.values(data).find(Array.isArray);
      if (Array.isArray(maybeArray)) return maybeArray;
    }
    return [];
  } catch (error) {
    console.error("Error fetching sales data:", error);
    return [];
  }
};

export const deleteSale = async id => {
  try {
    await myAxios.delete(`/api/sales/${id}`);
  } catch (error) {
    console.error("Error deleting sale:", error);
    throw error;
  }
};

export const updateSale = async (id, updatedSale) => {
  try {
    const response = await myAxios.put(`/api/sales/update/${id}`, updatedSale);
    return response.data;
  } catch (error) {
    console.error("Error updating sale:", error);
    throw error;
  }
};

export const syncQuotationFromSales = async (quotationNumber, items) => {
  try {
    const response = await myAxios.put(`/api/quotation/sync-from-sales/${quotationNumber}`, items, {
      headers: {
        "Content-Type": "application/json",
      },
      timeout: 10000,
    });
    return response.data;
  } catch (error) {
    console.error("Error syncing quotation from sales:", error);
    throw error;
  }
};

// ======================= DELIVERY =======================

export const getDeliveryPlace = async salesId => {
  try {
    const response = await myAxios.get(`/api/sales/delivery-place/${salesId}`);
    return response.data;
  } catch (error) {
    console.error("Error fetching delivery place:", error);
    throw error;
  }
};

export const updateVehicleAndPlace = async (saleId, vehicleNo, finalPlace) => {
  try {
    await myAxios.put(`/api/sales/update-delivery-info/${saleId}`, {
      vehicleNumber: vehicleNo,
      deliveryPlace: finalPlace,
    });
    alert("Delivery info updated successfully!");
  } catch (error) {
    alert("Error updating: " + error.message);
    throw error;
  }
};

// ======================= VEHICLES =======================

export const getAllVehicles = async () => {
  try {
    const response = await myAxios.get("/api/vehicles/view-vehicles");
    return response.data;
  } catch (error) {
    console.error("Error fetching vehicles:", error);
    throw error;
  }
};

// ======================= MATERIALS =======================

export const fetchMaterials = async () => {
  try {
    const response = await myAxios.get(
      `/api/materials/findByCodeWithName?input=s`,
      getAuthHeaders()
    );
    return response.data.filter(Boolean);
  } catch (error) {
    console.error("Error fetching materials:", error);
    return [];
  }
};

// ======================= PDF DOWNLOAD =======================

export const downloadSalesPdf = async quotationNumber => {
  const endpoint = `/api/sales/print/SalesPdf?quotationNumber=${encodeURIComponent(quotationNumber)}`;

  try {
    console.log("Starting PDF download for:", quotationNumber);

    const response = await myAxios.get(endpoint, {
      responseType: "blob",
      timeout: 30000,
      onDownloadProgress: progressEvent => {
        const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        console.log(`Download progress: ${percentCompleted}%`);
      },
    });

    // Verify response
    if (!response.data || response.data.size === 0) {
      throw new Error("Received empty PDF blob");
    }

    console.log("PDF download successful, size:", response.data.size);

    // Create download link
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement("a");
    link.href = url;

    // Extract filename from content disposition or use default
    let filename = `TaxInvoice_${quotationNumber.replace(/\//g, "_")}.pdf`;
    const contentDisposition = response.headers["content-disposition"];
    if (contentDisposition) {
      const filenameMatch = contentDisposition.match(/filename="?([^"]+)"?/);
      if (filenameMatch && filenameMatch[1]) {
        filename = filenameMatch[1];
      }
    }

    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();

    // Cleanup
    setTimeout(() => {
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    }, 100);

    return {
      blob: response.data,
      filename: filename,
    };
  } catch (error) {
    console.error("PDF download error:", {
      error: error.message,
      response: error.response,
      stack: error.stack,
      timestamp: new Date().toISOString(),
    });
    throw new Error(`PDF download failed: ${error.message}`);
  }
};
