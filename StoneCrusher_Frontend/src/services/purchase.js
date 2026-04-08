import { myAxios } from "./helper";

export const createPurchase = async data => {
  try {
    const response = await myAxios.post("/api/purchase/save",data);
      
   return response.data;

  } catch (error) {
    throw error;
  }
};

export const getAllPurchase = async ()=> {
  try {
    
    const response = await myAxios.get("/api/purchase/view-purchases");
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getPurchaseByVoucherNumber = async ()=> {
  try {
    
    const response = await myAxios.get("/api/purchase/voucherNumber");
    return response.data;
  } catch (error) {
    throw error;
  }
};
export const findBySupplierNameOrContactNumberOrLocation = async ()=> {
  try {
    
    const response = await myAxios.get("/api/purchase/fetchPurchase");
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const findByVoucherNumberOrSupplierNameOrLocation = async ()=> {
  try {
    
    const response = await myAxios.get("/api/purchase/fetch");
    return response.data;
  } catch (error) {
    throw error;
  }
};
export const updatePurchaseByVoucherNumber = async (voucherNumber, updatedData) => {
  try {
    const response = await myAxios.put(`/api/purchase/updateVoucher?voucherNumber=${encodeURIComponent(voucherNumber)}`,
      updatedData
    );

    return response.data; 
  } catch (error) {
    console.error("Error updating purchase by voucher number:", error);
    throw error;
  }
};

// export const updatePurchase = async(input,purchaseData) => {
//   try {
    
//     const response = await myAxios.put(`/api/purchase/update?input=${encodeURIComponent(input)}`,purchaseData);
  
   

//     return response.data;
//   } catch (error) {
//     throw error;
//   }
// };

export const findByInvoiceDateBetween = async ()=> {
  try {
    
    const response = await myAxios.get("/api/purchase/invoiceDate");
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const deletePurchaseByVoucherNumber = async (voucherNumber) => {
  try {
    const response = await myAxios.delete(`/api/purchase/delete/${encodeURIComponent(voucherNumber)}`);
    return response.data;
  } catch (error) {
    console.error("Error deleting purchase:", error);
    throw error;
  }
};

  