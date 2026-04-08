import { myAxios } from './helper';

// Delete an existing PO by its PO number
export const deletePo = async (poNumber) => {
  try {
    const response = await myAxios.delete(`/api/purchaseorder/delete/po/${poNumber}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting PO:', error);
    throw error;
  }
};

// Update PO
export const updatePo = async (poNumber, purchaseOrderData) => {
  try {
    const response = await myAxios.put(`/api/purchaseorder/update/po/${poNumber}`, purchaseOrderData);
    return response.data;
  } catch (error) {
    console.error('Error updating PO:', error);
    throw error;
  }
};

// Download PO PDF
export const downloadPoPdf = async (poNumber) => {
  try {
    const response = await myAxios.get(`/api/purchaseorder/pdf/po/${poNumber}`, { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `PO_${poNumber}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
    return response.data;
  } catch (error) {
    console.error('Error downloading PO PDF:', error);
    throw error;
  }
};

// Fetch paginated PO list
export const fetchPoData = async (page = 0, size = 10) => {
  try {
    const response = await myAxios.get(`/api/purchaseorder/all?page=${page}&size=${size}`);
    if (response.status !== 200) throw new Error('Failed to fetch purchase orders');
    return response.data; // Page object
  } catch (error) {
    console.error('Error fetching purchase orders:', error);
    throw error;
  }
};

// Search Quotation for generating PO
export const searchQuotationInPo = async (quotationNumber) => {
  // Allow user-entered formats like 24-01/003; backend variant expects hyphen or path segment
  const sanitized = quotationNumber.replace(/\//g, '-');
  try {
    const response = await myAxios.get(`/api/quotation/salesfind/${encodeURIComponent(sanitized)}`);
    return response.data;
  } catch (error) {
    console.error('Error searching quotation for PO:', error.response?.data?.message || error.message);
    throw error;
  }
};

export const fetchPoNumber = async (quotationNumber) => {
  const formatted = quotationNumber.replace(/\//g, '-');
  try {
    const response = await myAxios.get(`/api/quotation/${formatted}/po`);
    return response.data.poNumber || '';
  } catch (error) {
    console.error('Error fetching PO number:', error);
    throw new Error('Failed to fetch PO number. Please try again.');
  }
};

// Save full PO data for a quotation
export const savePoNumber = async (quotationNumber, poFormData) => {
  const formatted = quotationNumber.replace(/\//g, '-');
  try {
    const response = await myAxios.post(`/api/quotation/${formatted}/po`, poFormData);
    return response.data;
  } catch (error) {
    console.error('Error saving PO data:', error.response?.data?.message || error.message);
    throw error;
  }
};
