// src/services/QuotationService.js

import myAxios from "./helper";

const toApiFormat = number => (number ? number.replace(/\//g, "-") : "");
const toDisplayFormat = number => {
  if (!number) return "";
  const i = number.lastIndexOf("-");
  return i === -1 ? number : number.substring(0, i) + "/" + number.substring(i + 1);
};

// Quotation number generation
export const generateNewQuotationNumber = async () => {
  try {
    const prevResponse = await myAxios.get("/api/quotation/previous-number");
    let previousNumber = prevResponse.data;

    if (!previousNumber) {
      return {
        quotationNumber: "25-26/001",
        quotationDate: new Date().toISOString().split("T")[0],
      };
    }

    previousNumber = toDisplayFormat(previousNumber);
    const newNumber = incrementQuotationNumber(previousNumber);

    return {
      quotationNumber: newNumber,
      quotationDate: new Date().toISOString().split("T")[0],
    };
  } catch (error) {
    console.error("Error generating new quotation number:", error);
    return {
      quotationNumber: "25-26/001",
      quotationDate: new Date().toISOString().split("T")[0],
    };
  }
};

const incrementQuotationNumber = currentNumber => {
  if (!currentNumber) return "25-26/001";
  try {
    const separator = currentNumber.includes("/") ? "/" : "-";
    const parts = currentNumber.split(separator);
    if (parts.length < 2) return "25-26/001";

    const prefix = parts.slice(0, -1).join("-");
    const numberStr = parts[parts.length - 1];
    const number = parseInt(numberStr, 10);
    if (isNaN(number)) return "25-26/001";

    const nextNumber = (number + 1).toString().padStart(numberStr.length, "0");
    return `${prefix}/${nextNumber}`;
  } catch (error) {
    console.error("Error incrementing quotation number:", error);
    return "25-26/001";
  }
};

export const submitQuotation = async quotationData => {
  try {
    const formattedData = {
      ...quotationData,
      quotationNumber: toApiFormat(quotationData.quotationNumber),
    };

    const response = await myAxios.post("/api/quotation/create", formattedData);

    if (response.data.error?.includes("duplicate")) {
      const newNumberData = await generateNewQuotationNumber();
      return await submitQuotation({
        ...quotationData,
        quotationNumber: newNumberData.quotationNumber,
      });
    }

    return {
      success: true,
      data: response.data,
      quotationNumber: formattedData.quotationNumber,
    };
  } catch (error) {
    console.error("Error submitting quotation:", error);
    throw error;
  }
};

// Update existing quotation
export const updateQuotationApi = async quotationData => {
  try {
    if (!quotationData || !quotationData.quotationNumber) {
      throw new Error("Quotation number required for update");
    }
    const payload = {
      ...quotationData,
      quotationNumber: toApiFormat(quotationData.quotationNumber),
    };
    const response = await myAxios.post("/api/quotation/update", payload);
    return {
      success: true,
      data: response.data,
      quotationNumber: toDisplayFormat(response.data.quotationNumber || quotationData.quotationNumber)
    };
  } catch (error) {
    console.error("Error updating quotation:", error.response?.data || error.message);
    throw error;
  }
};

export const searchQuotation = async quotationNumber => {
  try {
    const response = await myAxios.get(`/api/quotation/${toApiFormat(quotationNumber)}`);
    return {
      ...response.data,
      quotationNumber: toDisplayFormat(response.data.quotationNumber),
      items: response.data.items || [],
      withGST: response.data.withGST !== false,
    };
  } catch (error) {
    if (error.response?.status === 404) return null;
    if (error.response?.status === 401) throw new Error("Unauthorized: Please login again.");
    console.error("Error searching quotation:", error);
    throw new Error("Failed to search quotation. Please try again.");
  }
};

export const fetchMaterials = async () => {
  try {
    const response = await myAxios.get("/api/materials/GetAllMaterial");
    return response.data.map(material => ({
      name: material.name,
      rate: material.rate,
      unit: material.unit,
      materialCode: material.materialCode,
      hsnCode: material.hsnCode,
    }));
  } catch (error) {
    console.error("Error fetching materials:", error);
    throw new Error("Failed to fetch materials. Please try again.");
  }
};

export const searchMaterials = async input => {
  try {
    const response = await myAxios.get(
      `/api/materials/byCodeOrName?input=${encodeURIComponent(input)}`
    );
    return response.data.map(material => ({
      materialCode: material.materialCode,
      name: material.name,
      rate: parseFloat(material.rate) || 0,
      unit: material.unit || "Ton",
      stock: parseFloat(material.stock) || 0,
      type: material.type || "Sales",
      hsnCode: material.hsnCode,
    }));
  } catch (error) {
    console.error("Material search error:", error);
    throw new Error("Failed to search materials. Please try again.");
  }
};

export const generateQuotationPdf = async quotationNumber => {
  try {
    console.log("Current token:", localStorage.getItem("token"));

    const response = await myAxios.get("/api/quotation/print/pdf", {
      params: { quotationNumber },
      responseType: "blob",
      headers: {
        "Cache-Control": "no-cache", // Ensure fresh request
        Authorization: `Bearer ${localStorage.getItem("token")}`, // Explicit header
      },
    });

    if (!response.data) {
      throw new Error("Empty response received");
    }

    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `quotation_${quotationNumber}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.remove();

    return { success: true };
  } catch (error) {
    console.error("PDF Download Error:", {
      message: error.message,
      response: error.response,
      config: error.config,
    });
    throw error;
  }
};

// Fetch all quotations
export const fetchAllQuotations = async (page = 0, size = 10, filters = {}) => {
  try {
    const params = new URLSearchParams({
      page,
      size,
      ...(filters.number && { number: filters.number }),
      ...(filters.party && { party: filters.party }),
      ...(filters.fromDate && { fromDate: filters.fromDate }),
      ...(filters.toDate && { toDate: filters.toDate }),
    });

    const response = await myAxios.get(`/api/quotation/view-quotations?${params.toString()}`);
    return response.data;
  } catch (error) {
    console.error("Error fetching all quotations:", error.response?.data?.message || error.message);
    throw error;
  }
};

export const downloadQuotationPdf = async quotationNumber => {
  try {
    const encodedQuotationNumber = encodeURIComponent(quotationNumber);
    const response = await myAxios.get(
      `/api/quotation/print/pdf?quotationNumber=${encodedQuotationNumber}`,
      {
        responseType: "blob", // Important: tells Axios to treat the response as a binary Blob
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`, // if needed
        },
      }
    );

    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `Quotation_${quotationNumber}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.remove();

    return { success: true };
  } catch (error) {
    console.error("Error downloading PDF:", error.message);
    throw new Error("PDF download failed");
  }
};

export const deleteQuotation = async quotationNumber => {
  try {
    const [year, number] = quotationNumber.split("/");

    await myAxios.delete(`/api/quotation/deleteQuotation/${year}-${number}`);

    return { success: true };
  } catch (error) {
    console.error("Error deleting quotation:", error.response?.data?.message || error.message);
    throw error;
  }
};

// Format helpers
export const formatQuotationNumberForDisplay = number => toDisplayFormat(number);
export const formatQuotationNumberForApi = number => toApiFormat(number);

// In ../services/Quotations.js
export const savePoNumber = async (quotationNumber, poNumber) => {
  // Example API call, adjust as per your backend
  return fetch(`/api/quotations/${quotationNumber}/po`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ poNumber }),
  }).then(res => {
    if (!res.ok) throw new Error("Failed to save PO number");
    return res.json();
  });
};

export const fetchPoNumber = async quotationNumber => {
  const formatted = quotationNumber.replace(/\//g, "-");
  try {
    const response = await myAxios.get(`/api/quotation/${formatted}/po`);
    return response.data.poNumber || "";
  } catch (error) {
    console.error("Error fetching PO number:", error);
    throw new Error("Failed to fetch PO number. Please try again.");
  }
};

// Search Quotation for PO Generator (using /api/quotation/salesfind)
export const searchQuotationInPo = async quotationNumber => {
  try {
    const response = await myAxios.get(
      `/api/quotation/salesfind?quotationNumber=${encodeURIComponent(quotationNumber)}`
    );
    return response.data;
  } catch (error) {
    console.error(
      "Error searching quotation for PO:",
      error.response?.data?.message || error.message
    );
    throw error;
  }
};
