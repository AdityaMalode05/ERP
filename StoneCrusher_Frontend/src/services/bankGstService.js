// src/services/bankGstService.js
import { myAxios } from "./helper";

// Helpers to ensure Bank/GST use identical payloads and tolerate backend key variants
const normalizeProfile = (data = {}) => {
  // Map possible backend GST key variants into our canonical keys
  const gstName =
    data.gstName ?? data.gstname ?? data.gst_name ?? data.GSTName ?? data.gst ?? "";
  const gstNumber =
    data.gstNumber ?? data.gstNo ?? data.gst_no ?? data.gstnumber ?? data.GSTNumber ?? "";

  return {
    ...data,
    gstName,
    gstNumber,
  };
};

const buildUpdatePayload = (data = {}) => {
  const payload = { ...data };

  // Align QR code key (frontend may keep base64 in qrCodeBase64)
  if (payload.qrCodeBase64 && !payload.qrCodeScanner) {
    payload.qrCodeScanner = payload.qrCodeBase64;
  }
  if (payload.qrCodeBase64) delete payload.qrCodeBase64;

  // Add GST synonyms to match various backend expectations
  if (payload.gstName) {
    payload.gstname = payload.gstName; // snake-less lowercase
    payload.gst_name = payload.gstName; // snake_case
    payload.GSTName = payload.gstName; // Pascal-like
  }
  if (payload.gstNumber) {
    payload.gstNo = payload.gstNumber; // common alt
    payload.gst_no = payload.gstNumber; // snake_case
    payload.gstnumber = payload.gstNumber; // lowercase
    payload.GSTNumber = payload.gstNumber; // Pascal-like
  }

  return payload;
};

// ======================= BANK DETAILS =======================

export const updateBankDetails = async (profileId, bankData) => {
  try {
  console.log("🏦 Bank Update - Updating bank details with:", bankData);
  const payload = buildUpdatePayload(bankData);
    
  const response = await myAxios.put(`/api/profiles/update/${profileId}`, payload, {
      headers: {
        "Content-Type": "application/json",
      },
    });
    
    console.log("🏦 Bank Update - API response:", response.data);
    return response.data;
  } catch (error) {
    console.error("🏦 Bank Update - Error updating bank details:", {
      error: error.response ? error.response.data : error.message,
      requestData: bankData,
    });
    throw error;
  }
};

// ======================= GST DETAILS =======================

export const updateGstDetails = async (profileId, gstData) => {
  try {
    console.log("📋 GST Update - Updating GST details with:", gstData);
    const payload = buildUpdatePayload(gstData);
    // Log the GST-related keys we are sending for visibility
    console.log("📋 GST Update - Payload keys:", {
      gstName: payload.gstName,
      gstname: payload.gstname,
      gst_name: payload.gst_name,
      GSTName: payload.GSTName,
      gstNumber: payload.gstNumber,
      gstNo: payload.gstNo,
      gst_no: payload.gst_no,
      gstnumber: payload.gstnumber,
      GSTNumber: payload.GSTNumber,
    });
    
    const response = await myAxios.put(`/api/profiles/update/${profileId}`, payload, {
      headers: {
        "Content-Type": "application/json",
      },
    });
    
    console.log("📋 GST Update - API response:", response.data);
    return response.data;
  } catch (error) {
    console.error("📋 GST Update - Error updating GST details:", {
      error: error.response ? error.response.data : error.message,
      requestData: gstData,
    });
    throw error;
  }
};

// ======================= FETCH PROFILE =======================

export const fetchProfile = async (profileId) => {
  try {
    console.log("📥 Fetching profile data for ID:", profileId);
    
    const response = await myAxios.get(`/api/profiles/getById/${profileId}`);
    const normalized = normalizeProfile(response.data);
    console.log("📥 Profile fetch response (normalized):", {
      ...normalized,
      qrCodeScanner:
        normalized.qrCodeScanner && typeof normalized.qrCodeScanner === "string"
          ? `base64(${normalized.qrCodeScanner.length})`
          : normalized.qrCodeScanner,
    });
    return normalized;
  } catch (error) {
    console.error("📥 Error fetching profile data:", {
      error: error.response ? error.response.data : error.message,
      profileId,
    });
    throw error;
  }
};

// ======================= PROFILE UPDATE =======================

export const updateProfile = async (profileId, profileData) => {
  try {
  console.log("👤 Profile Update - Updating profile with:", profileData);
  const payload = buildUpdatePayload(profileData);
    
  const response = await myAxios.put(`/api/profiles/update/${profileId}`, payload, {
      headers: {
        "Content-Type": "application/json",
      },
    });
    
    console.log("👤 Profile Update - API response:", response.data);
    return response.data;
  } catch (error) {
    console.error("👤 Profile Update - Error updating profile:", {
      error: error.response ? error.response.data : error.message,
      requestData: profileData,
    });
    throw error;
  }
};
