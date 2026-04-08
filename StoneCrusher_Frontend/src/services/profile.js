import { fetchProfile as fetchProfileSvc, updateProfile as updateProfileSvc } from "./bankGstService";
import { myAxios } from "../services/helper";

// Fetch profile data by ID
export const fetchProfileData = async id => {
  try {
    // Delegate to normalized fetch to ensure consistent GST keys
    const data = await fetchProfileSvc(id);
    return data;
  } catch (error) {
    console.error(
      "Error fetching profile data:",
      error.response ? error.response.data : error.message
    );
    throw error;
  }
};

// Update profile data
export const updateProfileData = async (id, profileData) => {
  try {
    // Ensure qrCodeScanner is base64 (strip possible data URL prefix if provided)
    let payload = { ...profileData };
    if (payload.qrCodeScanner && typeof payload.qrCodeScanner === "string") {
      const idx = payload.qrCodeScanner.indexOf(",");
      if (idx > -1 && payload.qrCodeScanner.startsWith("data:")) {
        payload.qrCodeScanner = payload.qrCodeScanner.substring(idx + 1);
      }
    }

    console.log("Updating profile (delegated) with:", {
      ...payload,
      qrCodeScanner: payload.qrCodeScanner
        ? `base64 string (${payload.qrCodeScanner.length} chars)`
        : null,
    });

    const data = await updateProfileSvc(id, payload);
    return data;
  } catch (error) {
    console.error("Error updating profile:", {
      error: error.response ? error.response.data : error.message,
      requestData: profileData,
    });
    throw error;
  }
};
