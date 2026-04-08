import React, { useState,useEffect } from "react";
// import "./css/dashboard.css";
import "./css/Purchase.css";
// import Header from "./Header";
// import Sidebar from "./SideBar";
import { Link } from "react-router-dom";
import { FaTrash, FaEdit, FaWhatsapp, FaPrint } from "react-icons/fa";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { getAllPurchase,updatePurchaseByVoucherNumber ,updatePurchase,  deletePurchaseByVoucherNumber} from "../services/purchase"
import { getMaterial } from "../services/materials";
import { FaEye } from "react-icons/fa";
import { CiSquareRemove } from "react-icons/ci";



const Purchase = () => {
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [showPrintModal, setShowPrintModal] = useState(false); 
  const [purchaseToDelete, setPurchaseToDelete] = useState(null);
  const [selectedPurchase, setSelectedPurchase] = useState(null); 
  const [showPaymentModal, setShowPaymentModal] = useState(false); 
  const [selectedPurchaseForPayment, setSelectedPurchaseForPayment] = useState(null); 

   const[purchases,setPurchases]=useState([]);
   const[materials,setMaterials]=useState([]);

   const [showEditModal,setShowEditModal]=useState(false);
   const[editItem,setEditItem]=useState(null);

   const [isSearchMode, setIsSearchMode] = useState(false);

    const[openDropdown,setOpenDropdown]=useState(null);
// Pagination states
const [currentPage, setCurrentPage] = useState(1);

const[itemsPerPage,setItemsPerPage]=useState(5);
const [goToPage, setGoToPage] = useState("");

const [viewItem, setViewItem] = useState(null); // holds selected record
const [showViewModal, setShowViewModal] = useState(false);
  // Dummy data for the table
   
  // 🟢 Fetch purchases from backend
 const fetchPurchase=async()=>{
  try{
    const data=await getAllPurchase();
    console.log("Fetched purchases:",data);

     setPurchases(Array.isArray(data)?data: data.content || []);
  }catch (error) {
    console.error("Error fetching materials:", error);
    setPurchases([]);

  }
 }

//Fetch material
      const fetchMaterials = async () => {
  try {
    let data = await getMaterial();
    console.log("Fetched Materials:", data);

    // ✅ Always make sure data is array
    if (!Array.isArray(data)) data = [];

    // ✅ Only Purchase type materials allowed
    const purchaseMaterials = data.filter(m => m.type !== "Sales");

    setMaterials(purchaseMaterials);
  } catch (error) {
    console.error("Error fetching materials:", error);
    setMaterials([]);
  }
};

useEffect(() => {
         fetchMaterials();
         fetchPurchase();
  }, []);

const onlyPurchase = (items = []) =>
  items.filter(it => {
    const m = materials.find(x => x.name === it.materialName);
    return m?.type === "Purchase";
  });

 // 🟢 1️⃣ Search by Date (Triggered by "Go" button)
const handleDateSearch = async () => {
  try {
    const data = await getAllPurchase();
    const allPurchases = Array.isArray(data.content) ? data.content : [];

    if (!fromDate || !toDate) {
      toast.info("Please select both From and To dates");
      setPurchases(allPurchases);
      setIsSearchMode(false);
      return;
    }

    const startDate = new Date(fromDate);
    const endDate = new Date(toDate);

    const filtered = allPurchases.filter((purchase) => {
      const purchaseDate = new Date(purchase.invoiceDate);
      return purchaseDate >= startDate && purchaseDate <= endDate;
    });

    setPurchases(filtered);
    setIsSearchMode(true);
    setCurrentPage(1);
  } catch (error) {
    console.error("Error filtering by date:", error);
    toast.error("Failed to filter purchases by date");
  }
};

// 🟢 2️⃣ Search by Supplier or voucher Name (Triggered by Enter key)
const handlePurchaseSearch = async () => {
  try {
    const data = await getAllPurchase();
    const allPurchases = Array.isArray(data.content) ? data.content : [];

    const query=searchQuery.trim().toLowerCase();

    if (!query) {
      setPurchases(allPurchases);
      setIsSearchMode(false);
      toast.info("Showing all purchases");
      return;
    }
    const filtered = allPurchases.filter((purchase) =>{
      const supplierName= purchase.supplierName?.toLowerCase() || "";
    const voucherNumber=purchase.voucherNumber?.toString().toLowerCase() || "";
    return(
      supplierName.includes(query) || voucherNumber.includes(query)
    );
     });

    setPurchases(filtered);
    setIsSearchMode(true);
    setCurrentPage(1);
    } catch (error) {
    console.error("Error filtering by supplier name:", error);
    toast.error("Failed to search purchases by supplier name");
  }
};

// Reset
const handleReset=async()=>{
  try{
  setFromDate("");
  setToDate("");
  setSearchQuery("");
  setIsSearchMode(false);
  setCurrentPage(1);

   // Re-fetch all purchases
    const data = await getAllPurchase();
    const allPurchases = Array.isArray(data.content) ? data.content : [];
    setPurchases(allPurchases);

    toast.info("Filters reset — showing all purchases");
  } catch (error) {
    console.error("Error resetting filters:", error);
    toast.error("Failed to reset filters");
  }
};

// Group purchases by supplier name (and optionally by voucher number)
const groupedPurchases = Object.values(
  purchases.reduce((acc, purchase) => {
    const key = `${purchase.supplierName}-${purchase.voucherNumber}`;
    if (!acc[key]) {
      acc[key] = { ...purchase, items: [...purchase.items] };
    } else {
      // Merge material items if supplier already exists
      acc[key].items = [...acc[key].items, ...purchase.items];

      // acc[key].totalAmount=(acc[key].totalAmount || 0) +(purchase.totalAmount || 0);
    }
    return acc;
  }, {})
);

// Custom pagination
   const handleItemsPerPageChange = (e) => {
    setItemsPerPage(Number(e.target.value));
    setCurrentPage(1); // reset to first page
  };
 
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;

  const currentPurchase = groupedPurchases.slice(indexOfFirstItem, indexOfLastItem);

  const totalPages = Math.ceil(groupedPurchases.length / itemsPerPage);

  const paginate = (page) => page >= 1 && page <= totalPages && setCurrentPage(page);
 
  const getPageNumbers = () => {
    const pages = [];
    const maxPages = 5;
    if (totalPages <= maxPages) for (let i = 1; i <= totalPages; i++) pages.push(i);
    else if (currentPage <= 3) pages.push(1,2,3,4,'...',totalPages);
    else if (currentPage > totalPages - 3) pages.push(1,'...',totalPages-3,totalPages-2,totalPages-1,totalPages);
    else pages.push(1,'...',currentPage-1,currentPage,currentPage+1,'...',totalPages);
    return pages;
  };

  // Go to page
    const handleGoToPage = () => {
  const pageNumber = parseInt(goToPage, 20);
  if (pageNumber >= 1 && pageNumber <= totalPages) {
    setCurrentPage(pageNumber);
  } else {
    alert(`Enter a number between 1 and ${totalPages}`);
  }
};
// for dropdown
useEffect(() => {
  const handleClickOutside = () => setOpenDropdown(null);
  document.addEventListener("click", handleClickOutside);
  return () => document.removeEventListener("click", handleClickOutside);
}, []);


 //handle view modal
    const handleView = (item) => {
      console.log("Viewing items purchase",item);
      console.log("Modal state:", showViewModal);

     setViewItem(item);
      setShowViewModal(true);
};


    // Handle Print button click
  const handlePrintClick = (purchase) => {
    setSelectedPurchase(purchase);
    setShowPrintModal(true);
    console.log("Printing purchase:", purchase);
    // Add print functionality here
  };

  // Handle Payment button click
  const handlePaymentClick = (purchase) => {
    setSelectedPurchaseForPayment(purchase);
    setShowPaymentModal(true);
    console.log("Processing payment for:", purchase);
    // Add payment functionality here
  };
  
 // Handle Delete button click
  const handleDeleteClick = (voucherNumber) => {
    setPurchaseToDelete(voucherNumber);
    setShowModal(true);
    console.log("Deleting purchase with voucher Number:", voucherNumber);
    // Add delete functionality here
  };

  // Confirm delete action
  const confirmDelete = async () => {
  try {
    if (!purchaseToDelete) {
      toast.error("No voucher selected for deletion");
      return;
    }
     console.log("Deleting purchase:", purchaseToDelete);

    await deletePurchaseByVoucherNumber(purchaseToDelete);

    toast.success("Purchase deleted successfully!");
    setShowModal(false);
    fetchPurchase(); // refresh the table
  } catch (error) {
    console.error("Error deleting purchase:", error);
    toast.error("Failed to delete purchase");
  }
};
  // Cancel delete action
  const cancelDelete = () => {
    setShowModal(false);
  };
 
const handleEditClick = (purchase) => {
  let formattedInvoiceDate = "";

  if (purchase.invoiceDate) {
    try {
      formattedInvoiceDate = purchase.invoiceDate.split("T")[0];
    } catch {
      formattedInvoiceDate = purchase.invoiceDate;
    }
  }

  setEditItem({
    ...purchase,
    invoiceDate: formattedInvoiceDate,

    // ⭐ FIX: Add flags for existing items
    items: (purchase.items || []).map(it => ({
      ...it,
      isEditing: false,  // row locked initially
      isNew: false       // existing row
    }))
  });

  setShowEditModal(true);
};



const handleEditItemChange = (index, field, value) => {
  setEditItem(prev => {
    if (!prev) return prev;
    const items = Array.isArray(prev.items) ? [...prev.items] : [];
    const item = { ...(items[index] || {}) };

    // set value (for quantity/rate keep numeric)
    if (field === "quantity") {
      item.quantity = value === "" ? "" : Number(value);
    } else if (field === "rate") {
      item.rate = value === "" ? "" : Number(value);
    } else {
      item[field] = value;
    }
     // If materialName changed, try to auto-fill rate from materials list
    if (field === "materialName") {

       
      const mat = materials.find(m => m.name === value);
      if (mat && (mat.rate || mat.rate === 0)) {
        item.rate = Number(mat.rate);
      }
    }
    // Recompute amount (if rate or quantity present)
    const qty = Number(item.quantity || 0);
    const rate = Number(item.rate || 0);
    if (!Number.isNaN(qty) && !Number.isNaN(rate)) {
      item.amount = +(qty * rate); // numeric
    }

    items[index] = item;
    return { ...prev, items };
  });
};

const enableMaterialRowEdit = (index) => {
  setEditItem(prev => {
    const items = [...prev.items];
    items[index].isEditing = true;   // row becomes editable
    return { ...prev, items };
  });
};



// Remove material row
const removeMaterialRow = (index) => {
  setEditItem(prev => {
    const items = Array.isArray(prev.items) ? [...prev.items] : [];
    items.splice(index, 1);
    return { ...prev, items };
  });
};

// Add Material
const addMaterialRow = () => {
  setEditItem(prev => ({
    ...prev,
    items: [
      ...(prev.items || []),
      {
        materialName: "",
        quantity: 0,
        rate: 0,
        amount: 0,
        vehicleNumber: "",
        isNew: true,     // ⭐ new row
        isEditing: true  // ⭐ editable immediately
      }
    ]
  }));
};




const handleUpdatePurchase = async () => {
  try {
    if (!editItem) {
      toast.error("No item to update");
      return;
    }
    const voucherNumber = editItem.voucherNumber;
    if (!voucherNumber) {
      toast.error("Voucher number missing — cannot update");
      return;
    }

    // Ensure number fields are numbers
    const normalized = {
      ...editItem,
      items: (editItem.items || []).map(it => ({
        ...it,
        quantity: it.quantity === "" ? 0 : Number(it.quantity || 0),
        rate: it.rate === "" ? 0 : Number(it.rate || 0),
        amount: it.amount === "" ? ((Number(it.quantity || 0) * Number(it.rate || 0)) || 0) : Number(it.amount || 0),
      })),
    };

    await updatePurchaseByVoucherNumber(voucherNumber, normalized);

    toast.success("Purchase updated successfully!");
    setShowEditModal(false);
    await fetchPurchase(); // refresh table
  } catch (error) {
    console.error("Error updating purchase:", error);
    toast.error("Failed to update purchase");
  }
};


  //  const currentData=purchases || [];
  
  return (
    <div className="dashboard-root">
      {/* <Header /> */}
      <div className="main-d">
        {/* <Sidebar /> */}
        <div className="purchase-container">
          <div className="purchase-header">
            <h2>Purchase</h2>
            <Link to="/new-purchase" className="new-purchase-btn">New Purchase</Link>
            </div>

            <div className="search-filters">
              <div className="date-range">
                <div className="date-field">
                  <label>From</label>
                  <input
                    type="date"
                    value={fromDate}
                    onChange={(e) => setFromDate(e.target.value)}
                  />
                </div>
                <div className="date-field">
                  <label>To</label>
                  <input
                    type="date"
                    value={toDate}
                    onChange={(e) => setToDate(e.target.value)}
                  />
                </div>

                 <button className="go-btn-cal" onClick={handleDateSearch}>
                    Go
                  </button>
                  </div>
                    
              <div className="supplier-search">
                <label>Search Supplier/Voucher name</label>
                <div className="search-wrapper1">
                <span className="search-icon1">🔍</span>    
                <input
                  type="text"
                  placeholder="Enter name"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handlePurchaseSearch()}
                />
                
                  <button className="reset-cal" onClick={handleReset}>
                     Reset
                     </button>              
              </div>
            </div>
            </div>

                   {/* Items Per Page */}
    <div className="rows-per-page">
      <label >Rows per page</label>
      <select
        value={itemsPerPage}
        onChange={handleItemsPerPageChange}
        className="rows-select" >
        <option value="" disabled>Select</option>
        <option value="5">5</option>
        <option value="10">10</option>
        <option value="15">15</option>
        <option value="20">20</option>
      </select>
    </div>

          <div className="purchase-table-container">
          <table className="purchase-table">
            <thead className="table-thead1">
              <tr>
                <th>Sr No.</th>
                <th>Supplier Name</th>
                <th> Invoice Date</th>
                <th>Voucher Number</th>
                <th>Location</th>
                <th>Vehicle Number</th>
                {/* <th>Amount</th> */}
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
               {currentPurchase.length > 0 ? (
                currentPurchase.map((row, index) => (
                <tr key={row.id || index}>
                  <td>{(currentPage-1)* itemsPerPage + index+1}</td>
                  <td>{row.supplierName}</td>
                  <td>{row.invoiceDate}</td>
                  <td>{row.voucherNumber}</td>
                  <td>{row.location}</td>
                 {/* <td>{row.items && row.items.length > 0 ? row.items[0].vehicleNumber : "N/A"}</td> */}
                  <td>
  {row.items && row.items.length > 0
    ? [...new Set(row.items.map(it => it.vehicleNumber).filter(Boolean))].join(", ")
    : "N/A"}
</td>

                                           <td>   
                   <div className="Action-button" >
                      <button className="View-btn"  onClick={() => handleView(row)}
                      style={{ color: "green", margin: "0 5px" }}
                        >
                          {/* <FaEye /> */}
                          👁️
                          </button>
                    <button  className="action-desktop"
                      style={{ color: "green", margin: "0 5px" }}
                      onClick={() => handlePaymentClick(row)}
                    >
                      <FaWhatsapp />
                    </button>

                    <button  className="action-desktop"
                      style={{ color: "black", margin: "0 5px" }}
                      onClick={() => handlePrintClick(row)}
                    >
                      <FaPrint />
                    </button>
                    <button  className="action-desktop"
                      style={{ color: "red", margin: "0 5px" }}
                      onClick={() => handleDeleteClick(row.voucherNumber)}
                    >
                      <FaTrash />
                    </button>
            
                      <button  className="action-desktop" 
                      style={{ color: "#007bff", margin: "0 5px" }}  onClick={() => handleEditClick(row)} >
                        <FaEdit />
                      </button>
                    

                   <div className="more-menu"
                   onClick={(e) => {
                     e.stopPropagation(); // Prevent global click from closing immediately
                    setOpenDropdown(openDropdown === row.id ?null: row.id);
                     }} >
                      ⋮
                       {openDropdown === row.id && (
                        <div className="dropdown">            
                        <button onClick={() => handlePaymentClick(row)}>
                        <FaWhatsapp /> WhatsApp
                        </button>

                      <button onClick={() => handlePrintClick(row)}>
                       <FaPrint /> Print
                      </button>

                   <button onClick={() => handleDeleteClick(row.voucherNumber)}>
                    <FaTrash /> Delete
                     </button>

                   <button  onClick={() => handleEditClick(row)}  >
                   <FaEdit /> Edit
                   </button>
      
                </div>
                 )}
                </div>

                </div>
                  </td>
                </tr>
              ))
            ):(
              <tr>
                <td colSpan="9" style={{ textAlign: "center" }}>
                    No purchases found.
                  </td>
                </tr>
             )}
            </tbody>
          </table>
          </div>

            
        {/* Pagination */}
        {/* {totalPages > 1 && ( */}
          <div className="pagination-wrapper1">
         
             <div className="Go-to-page1">
              <label >Go to page</label>
              <div style={{ position: "relative" }}>
              <input type="text" min="1" max="totalPages" value={goToPage} onChange={(e)=>setGoToPage(e.target.value)} className="gotoinput1" /> 
               <button onClick={handleGoToPage} className="go1">Go</button>
                </div>         
            </div>
             <div className="pagination1">
            <button onClick={() => paginate(1)} disabled={currentPage === 1} className="page-btn1">«</button>
            <button onClick={() => paginate(currentPage-1)} disabled={currentPage === 1} className="page-btn1">‹</button>

            {getPageNumbers().map((p, idx) => typeof p === 'number' ? (
              <button key={idx} className={`page-btn1 ${currentPage===p?'active':''}`} onClick={()=>paginate(p)}>{p}</button>
            ) : <span key={idx} className="page-ellipsis1">{p}</span>)}
            <button onClick={() => paginate(currentPage+1)} disabled={currentPage===totalPages} className="page-btn1">›</button>
            <button onClick={() => paginate(totalPages)} disabled={currentPage===totalPages} className="page-btn1">»</button>
            </div>
            </div>
        {/* )}  */}

        </div>
      </div>
      
      {/* Delete Confirmation Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="large-modal">
            <h3>Are you sure you want to delete this purchase?</h3>
            <div className="modal-buttons">
              <button onClick={confirmDelete}>Yes</button>
              <button onClick={cancelDelete}>No</button>
            </div>
          </div>
        </div>
      )}

      {/* Print Modal */}
      {showPrintModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Print Purchase Details</h3>
            <p>Quote No: {selectedPurchase?.quoteNo}</p>
            <p>Party Name: {selectedPurchase?.partyName}</p>
            <p>Amount: {selectedPurchase?.amount}</p>
            <button onClick={() => setShowPrintModal(false)}>Close</button>
          </div>
        </div>
      )}

      {/* Payment Modal */}
      {showPaymentModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Process Payment</h3>
            <p>Party Name: {selectedPurchaseForPayment?.partyName}</p>
            <p>Amount: {selectedPurchaseForPayment?.amount}</p>
            <button onClick={() => setShowPaymentModal(false)}>Close</button>
          </div>
        </div>
      )}

        {/* View Modal */}
{showViewModal && viewItem && (
  <div className="modal-overlay">
    <div className="large-modal">
      <h3>Purchase Details</h3>

      <div className="modal-content1">
        <div className="input-row">
          <label>Supplier Name:</label>
          <input
            type="text"
            value={viewItem.supplierName || ""}
            readOnly
          />
        </div>

        <div className="input-row">
          <label>Voucher Number:</label>
          <input
            type="text"
            value={viewItem.voucherNumber || ""}
            readOnly
          />
        </div>

        <h3 style={{ marginTop: "10px",textAlign:"left" }}>Materials Details</h3>

         {Array.isArray(viewItem.items) && onlyPurchase(viewItem.items).length > 0 ? (
        <table className="modal-table">
          <thead>
            <tr>
              {/* <th>SR.No</th> */}
              <th>MATERIAL NAME</th>
              <th>QUANTITY</th>
              <th>AMOUNT</th>
              
            </tr>
          </thead>
          <tbody>
            {onlyPurchase(viewItem.items).map((item, index) => (
              <tr key={index}>
                {/* <td>{index + 1}</td> */}
                <td>{item.materialName}</td>
                <td>{item.quantity}</td>
                <td>{item.amount}</td>
                            
              </tr>
            ))}
{/* total */}
            <tr style={{ fontWeight: "bold", background: "#252a3d" }}>
    <td colSpan="2" style={{ textAlign: "right" }}>TOTAL:</td>
    <td>
      {
        onlyPurchase(viewItem.items).reduce(
          (sum, item) => sum + Number(item.amount || 0),
          0
        )
      }
    </td>
  </tr>
          </tbody>
        </table>
          ) : (
          <p>No purchase-type materials found for this supplier.</p>
        )}
      </div>
      
      <div className="modal-buttons1">
        <button onClick={() => setShowViewModal(false)}>Close</button>
      </div>
    </div>
  </div>
)}


{/* Edit Modal */}
{showEditModal && editItem && (
  <div className="modal-overlay">
    <div className="large-modal">
      <h3>Edit Purchase</h3>

      <div className="edit-content">
        <div className="input-row">
          <label>Supplier Name:</label>
          <input
            type="text"
            value={editItem.supplierName || ""}
            onChange={(e) => setEditItem({ ...editItem, supplierName: e.target.value })}
          />
        </div>

        <div className="input-row">
          <label>Contact Number:</label>
          <input
            type="text"
            value={editItem.contactNumber || ""}
            onChange={(e) => setEditItem({ ...editItem, contactNumber: e.target.value })}
          />
        </div>
        
        <div className="input-row">
          <label>Invoice Date:</label>
          <input
            type="date"
            value={editItem.invoiceDate ? editItem.invoiceDate.split("T")[0] : ""}
            onChange={(e) => setEditItem({ ...editItem, invoiceDate: e.target.value })}
          />
        </div>

        <div className="input-row">
          <label>Voucher Number:</label>
          <input
            type="text"
            value={editItem.voucherNumber || ""} readOnly
            onChange={(e) => setEditItem({ ...editItem, voucherNumber: e.target.value })}
          />
        </div>
        
         <div className="input-row">
          <label>Location:</label>
          <input
            type="text"
            value={editItem.location || ""}
            onChange={(e) => setEditItem({ ...editItem, location: e.target.value })}
          />
        </div>

         <div className="input-row">
          <label>Privious Dues:</label>
          <input
            type="text"
            value={editItem.previousDues || ""} 
            onChange={(e) => setEditItem({ ...editItem, previousDues: e.target.value })}
          />
        </div>
            
              
         <div className="input-row">
          <label>Trip Rent:</label>
          <input
            type="text"
            value={editItem.tripRent || ""} 
            onChange={(e) => setEditItem({ ...editItem,tripRent: e.target.value })}
          />
        </div>

        <div className="input-row">
          <label>Payment Mode:</label>
          <input
            type="text"
            value={editItem.paymentMode || ""}
            onChange={(e) => setEditItem({ ...editItem, paymentMode: e.target.value })}
          />
        </div>
        </div>  
         

         <h3 style={{ marginTop: "10px", textAlign: "left" }}>Material Items</h3>

<table className="modal-table">
  <thead>
    <tr>
      <th>Material</th>
      <th>Quantity</th>
      <th>Rate</th>
      <th>Amount</th>
      <th>Action</th>
    </tr>
  </thead>
  <tbody>
    {Array.isArray(editItem.items) &&
      editItem.items.map((item, index) => (
        <tr key={index}>
  
  {/* MATERIAL NAME */}
  <td>
    {!item.isNew ? (
      <span>{item.materialName}</span>   // existing row → text only
    ) : (
      <select
        value={item.materialName || ""}
        onChange={(e) =>
          handleEditItemChange(index, "materialName", e.target.value)
        }
      >
        <option value="">Select Material</option>
        {materials
          .filter(m => m.type !== "Sales")
          .map((mat, i) => (
            <option key={i} value={mat.name}>{mat.name}</option>
          ))}
      </select>
    )}
  </td>

  {/* QUANTITY */}
  <td>
    <input
      type="number"
      value={item.quantity || ""}
      readOnly={!item.isEditing && !item.isNew}
      onChange={(e) =>
        handleEditItemChange(index, "quantity", e.target.value)
      }
      style={{
        background: (item.isEditing || item.isNew) ? "#374151" : "#1a1d2e",
        cursor: (item.isEditing || item.isNew) ? "text" : "not-allowed"
      }}
    />
  </td>

  {/* RATE */}
  <td>
    <input
      type="number"
      value={item.rate || ""}
      readOnly={!item.isEditing && !item.isNew}
      onChange={(e) =>
        handleEditItemChange(index, "rate", e.target.value)
      }
      style={{
        background: (item.isEditing || item.isNew) ? "#374151" : "#1a1d2e",
        cursor: (item.isEditing || item.isNew) ? "text" : "not-allowed"
      }}
    />
  </td>

  {/* AMOUNT */}
  <td>
    <input
      type="number"
      value={item.amount || 0}
      readOnly
      style={{ background: "#252a3d" }}
    />
  </td>

  {/* ACTIONS */}
  <td style={{ display: "flex", alignItems: "center", gap: "5px" }}>

    {/* DELETE */}
    <button
    disabled={editItem.items.length === 1} 
      onClick={() => removeMaterialRow(index)}
      style={{ color: "red", fontSize: "10px", marginRight: "5px" }}
    >
      <CiSquareRemove />
    </button>

    {/* EDIT ICON ONLY FOR EXISTING ROWS */}
    {!item.isNew && !item.isEditing && (
      <button
        onClick={() => enableMaterialRowEdit(index)}
        style={{ color: "blue", fontSize: "10px" }}
      >
        <FaEdit /> 
      </button>
    )}
  </td>
</tr>


      ))}
  </tbody>
</table>

      {/* Add Material Button BELOW the table */}
<div style={{ marginTop: "10px", textAlign: "left" }} >
  <button
    onClick={addMaterialRow}
  >
    + Add Material
  </button>
</div>
   

      <div className="edit-buttons">
        <button onClick={handleUpdatePurchase}>Update</button>
        <button onClick={() => setShowEditModal(false)}>Cancel</button>
      </div>
    </div>
        </div>
)}


     </div> 
  );
};

export default Purchase;