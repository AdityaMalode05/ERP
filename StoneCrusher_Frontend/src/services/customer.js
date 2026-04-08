import { myAxios } from "./helper";

// =====================
// Customer APIs
// =====================

// Create customer
export const addCustomer = async (data) => {
  const response = await myAxios.post(`/api/customers/save`, data);
  return response.data;
};

// Get all customers
export const getCustomers = async () => {
  const response = await myAxios.get(`/api/customers/getAll`);
  return response.data;
};

// Backward-compatible alias
export const getAllCustomers = async () => {
  return await getCustomers();
};

// Get one customer for view/edit
export const getCustomer = async (id) => {
  try {
    // backend has GET /api/customers/edit/{id}
    const response = await myAxios.get(`/api/customers/edit/${id}`);
    return response.data;
  } catch (error) {
    console.error("Error fetching customer:", error);
    throw error;
  }
};

// Update customer
export const updateCustomer = async (id, customerData) => {
  try {
    const response = await myAxios.put(
      `/api/customers/edit/${id}`,
      customerData
    );
    return response.data;
  } catch (error) {
    console.error("Error updating customer:", error);
    throw error;
  }
};

// Delete customer
export const deleteCustomer = async (id) => {
  try {
    const response = await myAxios.delete(`/api/customers/delete/${id}`);
    return response.data;
  } catch (error) {
    console.error("Error deleting customer:", error);
    throw error;
  }
};

// Update payment (dues) for a customer
export const updatePayment = async (id, paymentData) => {
  try {
    // backend expects customerId as query param + JSON body at /api/customers/payment
    const response = await myAxios.post(`/api/customers/payment`, paymentData, {
      params: { customerId: id },
    });
    return response.data;
  } catch (error) {
    console.error("Error updating payment:", error);
    throw error;
  }
};

// =====================
// Transaction APIs
// =====================

// Get all transactions for a customer
export const getCustomerTransactions = async (customerId) => {
  try {
    // matches @GetMapping("/transactions/{customerId}")
    const response = await myAxios.get(
      `/api/customers/transactions/${customerId}`
    );
    return response.data ?? [];
  } catch (error) {
    console.error("Error fetching customer transactions:", error);
    return [];
  }
};

// Save a transaction (Transaction JSON body)
export const saveTransaction = async (txnData) => {
  try {
    // matches @PostMapping("/transactions/save")
    const response = await myAxios.post(
      `/api/customers/transactions/save`,
      txnData
    );
    return response.data;
  } catch (error) {
    console.error("Error saving transaction:", error);
    throw error;
  }
};

// Delete a transaction
export const deleteTransaction = async (transactionId) => {
  try {
    const response = await myAxios.delete(
      `/api/customers/transactions/${transactionId}`
    );
    return response.data;
  } catch (error) {
    console.error("Error deleting transaction:", error);
    throw error;
  }
};

// Update a transaction
export const updateTransaction = async (transactionId, updatedData) => {
  try {
    const response = await myAxios.put(
      `/api/customers/transactions/update/${transactionId}`,
      updatedData
    );
    return response.data;
  } catch (error) {
    console.error("Error updating transaction:", error);
    throw error;
  }
};

// =====================
// Sales by contact
// =====================

export const getSalesByContact = async (contact) => {
  try {
    const response = await myAxios.get(`/api/sales/by-contact`, {
      params: { contactNumber: contact },
    });
    const data = response.data || {};
    const materialNames = Object.values(data.materials || {});
    return { ...data, materials: materialNames };
  } catch (error) {
    console.error("Error fetching sales by contact:", error);
    throw error;
  }
};

// =====================
// Customer PDF
// =====================

// Download PDF and trigger browser download
export const downloadCustomerPDF = async (customerId) => {
  try {
    const resp = await myAxios.get(
      `/api/customers/${customerId}/statement/pdf`,
      { responseType: "blob" }
    );
    const url = window.URL.createObjectURL(
      new Blob([resp.data], { type: "application/pdf" })
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = `Customer_${customerId}_Statement.pdf`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
    return true;
  } catch (error) {
    console.error("Error downloading PDF:", error);
    return false;
  }
};

// Get PDF blob (if you want to embed in viewer)
export const getCustomerPDFBlob = async (customerId) => {
  try {
    const resp = await myAxios.get(
      `/api/customers/${customerId}/statement/pdf`,
      { responseType: "blob" }
    );
    return resp.data;
  } catch (error) {
    console.error("Error fetching PDF blob:", error);
    throw error;
  }
};

// =====================
// Debit notes (unchanged)
// =====================

export const saveDebitNote = async (noteData) => {
  try {
    const response = await myAxios.post(`/api/debit/save`, noteData);
    return response.data;
  } catch (error) {
    console.error("Error saving debit note:", error);
    throw error;
  }
};

export const getAllDebitNotes = async () => {
  try {
    const response = await myAxios.get(`/api/debit/all`);
    return response.data;
  } catch (error) {
    console.error("Error fetching debit notes:", error);
    throw error;
  }
};
