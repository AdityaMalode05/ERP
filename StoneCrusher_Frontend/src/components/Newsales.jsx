import React, { useState, useEffect } from "react";
import "./css/dashboard.css";
import "./css/Newsales.css"; // all styles for NewSales (container + components)
import { FaEdit, FaTrash } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Sidebar from "./SideBar";
import Header from "./Header";
import PaymentUpdatePopup from "./PaymentUpdatePopup";
import {
  fetchPreviousQuotationNumber,
  generateNewQuotationNumber,
  downloadSalesPdf,
  fetchQuotationByNumber,
  saveSales,
  syncQuotationFromSales,
} from "../services/sales";
import { fetchMaterials as fetchQuotationMaterials } from "../services/Quotations";
import { fetchMaterials as fetchSalesMaterials } from "../services/sales";

function NewSales() {
  const navigate = useNavigate();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [quotationNumber, setQuotationNumber] = useState("");
  const [quotationSearch, setQuotationSearch] = useState("");
  const [poSearch, setPoSearch] = useState("");
  // Unified handler for PO search (placeholder logic)
  const handleHeaderSearch = (type) => {
    if (type === 'po') {
      // TODO: Implement PO search logic
      toast.info(`Searching PO Number: ${poSearch}`);
    }
    // Add other types if needed
  };
  const [salesDate, setSalesDate] = useState(new Date().toISOString().split("T")[0]);
  const [reference, setReference] = useState("");
  const [partyName, setPartyName] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [deliveryPlace, setDeliveryPlace] = useState("");
  const [tripSelection, setTripSelection] = useState("");
  const [material, setMaterial] = useState("");
  const [materialCode, setMaterialCode] = useState("");
  const [qty, setQty] = useState("");
  const [rate, setRate] = useState("");
  const [unit, setUnit] = useState("");
  const [amount, setAmount] = useState("");
  const [error, setError] = useState({});
  const [items, setItems] = useState([]);
  const [withGST, setWithGST] = useState(true);
  const [description, setDescription] = useState("");
  const [message, setMessage] = useState("");
  const [editIndex, setEditIndex] = useState(null);
  const [materialOptions, setMaterialOptions] = useState([]);
  const [previousDue, setPreviousDue] = useState("");
  const [receiveAmount, setReceiveAmount] = useState("");
  const [finalDues, setFinalDues] = useState("");
  const [centerSelect, setCenterSelect] = useState("");
  
  const [isLoading, setIsLoading] = useState(false);
  const [showPaymentPopup, setShowPaymentPopup] = useState(false);
  const [lastPayableAmount, setLastPayableAmount] = useState(0);

  // Handle sidebar state changes
  const handleSidebarCollapse = (collapsed) => {
    setIsSidebarCollapsed(collapsed);
    if (collapsed) {
      document.body.classList.add('sidebar-collapsed');
      document.body.classList.remove('sidebar-expanded');
    } else {
      document.body.classList.add('sidebar-expanded');
      document.body.classList.remove('sidebar-collapsed');
    }
  };

  // Add sales-page class to body on mount
  useEffect(() => {
    document.body.classList.add('sales-page');
    return () => {
      document.body.classList.remove('sales-page', 'sidebar-collapsed', 'sidebar-expanded');
    };
  }, []);

  const formatCurrency = (amount) => {
    return "₹" + (parseFloat(amount) || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const [numRes, qMatRes, sMatRes] = await Promise.allSettled([
          generateNewQuotationNumber(),
          fetchQuotationMaterials(),
          fetchSalesMaterials(),
        ]);

        const latestQuotationNumber = numRes.status === "fulfilled" ? numRes.value : { quotationNumber: "" };
        const matsQ = qMatRes.status === "fulfilled" && Array.isArray(qMatRes.value) ? qMatRes.value : [];
        const matsS = sMatRes.status === "fulfilled" && Array.isArray(sMatRes.value) ? sMatRes.value : [];
        const materials = matsQ.length ? matsQ : matsS;

        setQuotationNumber(latestQuotationNumber.quotationNumber || "");
        setMaterialOptions(materials);

        if (!materials.length) {
          toast.warn("No materials found. Please add materials first.");
        }
      } catch (error) {
        console.error("Error initializing data:", error);
        toast.error("Failed to initialize form data");
      }
    };
    fetchInitialData();
  }, []);

  useEffect(() => {
    const calculatedAmount = qty && rate ? (parseFloat(qty) * parseFloat(rate)).toFixed(2) : "";
    setAmount(calculatedAmount);
  }, [qty, rate]);

  const handleQuotationNumberChange = (input) => {
    input = String(input);
    let cleaned = input.replace(/[^0-9]/g, "");
    let formatted = "";
    if (cleaned.length <= 2) {
      formatted = cleaned;
    } else if (cleaned.length <= 4) {
      formatted = `${cleaned.slice(0, 2)}-${cleaned.slice(2)}`;
    } else {
      formatted = `${cleaned.slice(0, 2)}-${cleaned.slice(2, 4)}/${cleaned.slice(4)}`;
    }
    setQuotationNumber(formatted);
  };

  const handleMaterialChange = (e) => {
    const selectedCode = e.target.value;
    const selectedMaterial = materialOptions.find(
      (m) => String(m.materialCode) === selectedCode
    );

    if (selectedMaterial) {
      setMaterialCode(String(selectedMaterial.materialCode));
      setMaterial(selectedMaterial.name);
      setRate(selectedMaterial.rate || "");
      setUnit(selectedMaterial.unit || "");
    } else {
      setMaterialCode("");
      setMaterial("");
      setRate("");
      setUnit("");
    }
  };

  // Fetch quotation by number and populate form fields
  const fetchAndPopulateQuotation = async (quoteNo) => {
    if (!quoteNo) return;
    setIsLoading(true);
    try {
      const quotation = await fetchQuotationByNumber(quoteNo);
      if (quotation) {
        setPartyName(quotation.partyName || "");
        setDeliveryPlace(quotation.deliveryPlace || quotation.location || "");
        // Map items into our items state shape
        const mapped = Array.isArray(quotation.items) ? quotation.items.map(item => ({
          material: item.material || item.name || "",
          qty: item.qty || "",
          rate: item.rate || "",
          unit: item.unit || "",
          amount: item.amount || "",
          materialList: { materialCode: item.materialCode || item.materialCode }
        })) : [];
        setItems(mapped);
        toast.success('Quotation details loaded!');
      } else {
        toast.error('Quotation not found');
      }
    } catch (err) {
      console.error('Fetch quotation failed', err);
      toast.error('Failed to fetch quotation');
    } finally {
      setIsLoading(false);
    }
  };

  const addItem = () => {
    const newError = {};

    if (!material) newError.material = "required*";
    if (!qty) newError.qty = "required*";
    if (!rate) newError.rate = "required*";
    if (!unit) newError.unit = "required*";

    if (Object.keys(newError).length > 0) {
      setError(newError);
      setTimeout(() => setError({}), 3000);
      return;
    }

    const newItem = {
      material,
      qty: parseFloat(qty),
      rate: parseFloat(rate),
      unit,
      amount: (parseFloat(qty) * parseFloat(rate)).toFixed(2),
      materialList: {
        materialCode: parseInt(materialCode),
      },
    };

    if (editIndex !== null) {
      const updatedItems = [...items];
      updatedItems[editIndex] = newItem;
      setItems(updatedItems);
      setEditIndex(null);
      toast.success("Material updated successfully!");
    } else {
      setItems([...items, newItem]);
      toast.success("Material added successfully!");
    }

    resetForm();
  };

  const resetForm = () => {
    setMaterial("");
    setMaterialCode("");
    setQty("");
    setRate("");
    setUnit("");
    setAmount("");
    setEditIndex(null);
  };

  const calculateTotals = () => {
    const total = items.reduce((sum, item) => sum + parseFloat(item.amount), 0);
    const gstAmount = withGST ? total * 0.05 : 0;
    const totalAmountWithGST = total + gstAmount;
    return {
      total: total.toFixed(2),
      gstAmount: gstAmount.toFixed(2),
      totalAmountWithGST: totalAmountWithGST.toFixed(2),
    };
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!partyName || partyName.trim() === "") {
      toast.error("Valid party name is required");
      return;
    }

    if (items.length === 0) {
      toast.error("At least one material item is required");
      return;
    }

  const { total, gstAmount, totalAmountWithGST } = calculateTotals();
  // Ensure numeric values for submission and formatting
  const totalNum = parseFloat(total) || 0;
  const gstNum = parseFloat(gstAmount) || 0;
  const totalWithGstNum = parseFloat(totalAmountWithGST) || 0;

    const salesData = {
      quotationNumber,
      salesDate,
      reference,
      partyName,
      contactNumber,
      deliveryPlace,
      tripSelection,
      items: items.map((item) => ({
        material: item.material,
        codeWithName: `${item.materialList?.materialCode || item.materialCode} - ${item.material}`,
        qty: Number(item.qty),
        rate: Number(item.rate),
        unit: item.unit,
        amount: Number(item.amount),
        materialCode: item.materialList?.materialCode || item.materialCode,
      })),
      description,
      withGST,
      previousDue: Number(previousDue) || 0,
      receiveAmount: Number(receiveAmount) || 0,
      finalDues: Number(finalDues) || 0,
  // paymentMode moved to post-submit popup
      status: "Completed",
  amountInWords: `Rupees ${totalWithGstNum.toFixed(2)} Only`,
  payableAmount: totalWithGstNum,
    };

    try {
      setIsLoading(true);
      await saveSales(salesData);
      toast.success("Sales submitted successfully!");
      setLastPayableAmount(totalWithGstNum);
      setShowPaymentPopup(true);
      resetForm();
    } catch (error) {
      toast.error(error.message || "Failed to save sales");
    } finally {
      setIsLoading(false);
    }
  };

  const handlePaymentSave = ({ receiveAmount, paymentMode }) => {
    // TODO: call API to record payment update, for now just show toast
    toast.success(`Payment updated: ₹${receiveAmount.toFixed(2)} via ${paymentMode}`);
    setShowPaymentPopup(false);
  };

  const handleClose = () => navigate("/dashboard");

  const handleEdit = (index) => {
    const itemToEdit = items[index];
    setMaterial(itemToEdit.material || "");
    setMaterialCode(itemToEdit.materialList?.materialCode || "");
    setQty(itemToEdit.qty || "");
    setRate(itemToEdit.rate || "");
    setUnit(itemToEdit.unit || "");
    setAmount(itemToEdit.amount || "");
    setEditIndex(index);
  };

  const handleDelete = (index) => {
    const newItems = [...items];
    newItems.splice(index, 1);
    setItems(newItems);
    toast.success("Item removed successfully!");
  };

  const { total, gstAmount, totalAmountWithGST } = calculateTotals();

  return (
    <>
      <Header />
      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
  <div className="newsales-container sales-page">
        <Sidebar onCollapsedChange={handleSidebarCollapse} />
        <div className="newsales-main">
          <div className={`newsales-content ${isSidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
            <div className="newsales-card">
              <div className="newsales-header">
                <div className="newsales-header-row">
                  <h1 className="newsales-title">Add Sales</h1>
                  <div style={{flex:1}}></div>
                  <button
                    type="button"
                    className="newsales-close-btn"
                    style={{marginLeft:'auto'}}
                    onClick={handleClose}
                  >
                    Close
                  </button>
              </div>

                <div className="newsales-gst-row">
                  <div className="newsales-header-row newsales-header-row-combined" style={{display:'flex',alignItems:'center',gap:'18px',marginBottom:'10px'}}>
                    {/* Quotation Search */}
                    <div style={{position:'relative',display:'flex',alignItems:'center',width:300,marginLeft:0}}>
                      <input
                        className="newsales-input newsales-quotation-search"
                        type="text"
                        placeholder="Search Quotation "
                        value={quotationSearch}
                        onChange={e => setQuotationSearch(e.target.value)}
                        onKeyDown={e => { if (e.key === 'Enter') fetchAndPopulateQuotation(quotationSearch); }}
                        style={{flex:1,padding:'10px 40px 10px 12px',borderRadius:'6px',border:'1px solid var(--border-1)'}}
                      />
                      <button type="button" className="newsales-search-icon" onClick={() => fetchAndPopulateQuotation(quotationSearch)} aria-label="Search quotation" style={{position:'absolute',right:6,top:'50%',transform:'translateY(-50%)',background:'transparent',border:'none',padding:6,cursor:'pointer',color:'var(--accent)'}}>
                        <svg width="18" height="18" fill="currentColor" viewBox="0 0 20 20"><path d="M12.9 14.32a8 8 0 111.414-1.414l4.387 4.387a1 1 0 01-1.414 1.414l-4.387-4.387zM14 8a6 6 0 11-12 0 6 6 0 0112 0z"/></svg>
                      </button>
                    </div>
                    {/* PO Number Search */}
                    <div style={{position:'relative',display:'flex',alignItems:'center',width:300,marginLeft:0}}>
                      <input
                        className="newsales-input newsales-po-search"
                        type="text"
                        placeholder="Search PO Number "
                        value={poSearch}
                        onChange={e => setPoSearch(e.target.value)}
                        onKeyDown={e => { if (e.key === 'Enter') handleHeaderSearch('po'); }}
                        style={{flex:1,padding:'10px 40px 10px 12px',borderRadius:'6px',border:'1px solid var(--border-1)'}}
                      />
                      <button type="button" className="newsales-search-icon" onClick={() => handleHeaderSearch('po')} aria-label="Search PO" style={{position:'absolute',right:6,top:'50%',transform:'translateY(-50%)',background:'transparent',border:'none',padding:6,cursor:'pointer',color:'var(--accent)'}}>
                        <svg width="18" height="18" fill="currentColor" viewBox="0 0 20 20"><path d="M12.9 14.32a8 8 0 111.414-1.414l4.387 4.387a1 1 0 01-1.414 1.414l-4.387-4.387zM14 8a6 6 0 11-12 0 6 6 0 0112 0z"/></svg>
                      </button>
                    </div>
                    {/* GST Dropdown */}
                    <label htmlFor="gst-select" style={{ fontWeight: "bold", marginRight: "10px", marginLeft: "8px", alignSelf: "center" }}>GST</label>
                    <select
                      id="gst-select"
                      className="newsales-input newsales-select"
                      style={{ width: "18%", height: "40%" }}
                      value={withGST ? "With GST" : "Without GST"}
                      onChange={(e) => setWithGST(e.target.value === "With GST")}
                    >
                      <option value="With GST">With GST</option>
                      <option value="Without GST">Without GST</option>
                    </select>
                    {/* Center dropdown inserted after GST */}
                    <div style={{flex:1, display:'flex', justifyContent:'center'}}>
                      <select className="newsales-input newsales-select" style={{width:240}} value={centerSelect} onChange={e => setCenterSelect(e.target.value)}>
                        <option value="">Choose Option</option>
                        <option value="opt1">Option 1</option>
                        <option value="opt2">Option 2</option>
                      </select>
                    </div>
                    </div>
                  <div className="newsales-header-row newsales-header-row2" style={{display:'flex',alignItems:'center',gap:'18px'}}>
                  </div>
                </div>
            </div>

            <div className="newsales-row newsales-row-top">
                <div className="newsales-reference-name">
                  <input
                    className="newsales-input-ref"
                    type="text"
                    placeholder="Reference Name"
                    value={reference}
                    onChange={(e) => setReference(e.target.value)}
                  />
                </div>
                <div className="newsales-party-name">
                  <input
                    className="newsales-input"
                    type="text"
                    placeholder="Party Name"
                    value={partyName}
                    onChange={(e) => setPartyName(e.target.value)}
                    required
                  />
                </div>
                <div className="newsales-contact-no">
                  <input
                    className="newsales-input"
                    type="text"
                    placeholder="Contact No."
                    value={contactNumber}
                    onChange={(e) => setContactNumber(e.target.value)}
                  />
                </div>
              </div>

              <div className="newsales-row">
                <div className="newsales-delivery-place">
                  <input
                    className="newsales-input"
                    type="text"
                    placeholder="Delivery Place"
                    value={deliveryPlace}
                    onChange={(e) => setDeliveryPlace(e.target.value)}
                  />
                </div>
                <div className="newsales-trip">
                  <input
                    className="newsales-input"
                    type="text"
                    placeholder="Trip"
                    value={tripSelection}
                    onChange={(e) => setTripSelection(e.target.value)}
                  />
                </div>
                <div className="newsales-previous-due">
                  <input
                    className="newsales-input"
                    type="text"
                    placeholder="Previous Due"
                    value={previousDue}
                    onChange={(e) => setPreviousDue(e.target.value)}
                  />
                </div>
                <div className="newsales-receive-amount">
                  <input
                    className="newsales-input"
                    type="text"
                    placeholder="Receive Amount"
                    value={receiveAmount}
                    onChange={(e) => setReceiveAmount(e.target.value)}
                  />
                </div>
                <div className="newsales-final-dues">
                  <input
                    className="newsales-input"
                    type="text"
                    placeholder="Final Dues"
                    value={finalDues}
                    onChange={(e) => setFinalDues(e.target.value)}
                  />
                </div>
              </div>

              <div className="newsales-row">
                <div className="newsales-material">
                  <select
                    className="newsales-input"
                    id="material"
                    value={materialCode}
                    onChange={handleMaterialChange}
                  >
                    <option value="" disabled hidden>
                      Choose Material
                    </option>
                    {materialOptions.map((material, index) => (
                      <option key={index} value={String(material.materialCode)}>
                        {material.name}
                      </option>
                    ))}
                  </select>
                  {error.material && <span style={{ color: "red" }}>{error.material}</span>}
                </div>
                <div className="newsales-qty">
                  <input
                    className="newsales-input"
                    type="text"
                    placeholder="Qty"
                    value={qty}
                    onChange={(e) => setQty(e.target.value)}
                    min="0"
                    step="0.01"
                    required
                  />
                  {error.qty && <span style={{ color: "red" }}>{error.qty}</span>}
                </div>

                <div className="newsales-rate">
                  <input
                    className="newsales-input"
                    type="text"
                    id="rate"
                    placeholder="Rate"
                    value={rate}
                    onChange={(e) => setRate(e.target.value)}
                    min="0"
                    step="0.01"
                    required
                  />
                  {error.rate && <span style={{ color: "red" }}>{error.rate}</span>}
                </div>

                <div className="newsales-unit">
                  <select
                    className="newsales-input"
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    required
                  >
                    <option value="" disabled>
                      Select Unit
                    </option>
                    <option value="KG">KG</option>
                    <option value="LTR">LTR</option>
                    <option value="PCS">PCS</option>
                    <option value="BOX">BOX</option>
                  </select>
                  {error.unit && <span style={{ color: "red" }}>{error.unit}</span>}
                </div>

                <div className="newsales-amount">
                  <input
                    className="newsales-input newsales-amount-display"
                    type="text"
                    id="amount"
                    placeholder="Amount"
                    value={formatCurrency(amount)}
                    readOnly
                  />
                </div>

                <div className="newsales-add-actions">
                  <button type="button" className="newsales-add-btn" onClick={addItem}>
                    {editIndex !== null ? "Update" : "Add"}
                  </button>
                </div>
              </div>
            </div>

            <div className="newsales-section">
              {/* Summary card */}
              <div className="newsales-summary-card">
                <div className="newsales-summary-header">
                  <h3 className="newsales-summary-title">Order Summary</h3>
                </div>
                <div className="newsales-summary-content">
                  <div className="newsales-summary-row">
                    <span className="newsales-summary-label">Subtotal:</span>
                    <span className="newsales-summary-value">{formatCurrency(total)}</span>
                  </div>
                  <div className="newsales-summary-row">
                    <span className="newsales-summary-label">GST(5%):</span>
                    <span className="newsales-summary-value">{formatCurrency(gstAmount)}</span>
                  </div>
                  <div className="newsales-summary-row">
                    <span className="newsales-summary-label">Total Amount:</span>
                    <span className="newsales-summary-value">{formatCurrency(totalAmountWithGST)}</span>
                  </div>
                </div>
              </div>

              {/* Description card */}
              <div className="newsales-desc-card">
                <div className="newsales-desc-header">
                  <p className="newsales-desc-text">Description:</p>
                </div>
                <textarea
                  className="newsales-desc-input"
                  placeholder="Enter Description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={4}
                />
              </div>

              {/* Table spanning full width (now below Summary and Description) */}
              <div className="newsales-table-card" style={{ gridColumn: '1 / -1' }}>
                <div className="newsales-table-header">
                  <h3 className="newsales-table-title">Material Items</h3>
                  <span className="newsales-table-count">{items.length} Items</span>
                </div>
                <div className="newsales-table-wrapper">
                  <div className="newsales-overflow-x-auto">
                    <table className="newsales-table">
                      <thead className="newsales-thead">
                        <tr className="newsales-tr">
                          <th className="newsales-th">Material</th>
                          <th className="newsales-th">Qty</th>
                          <th className="newsales-th">Rate</th>
                          <th className="newsales-th">Unit</th>
                          <th className="newsales-th">Amount</th>
                          <th className="newsales-th">Action</th>
                        </tr>
                      </thead>
                      <tbody className="newsales-tbody">
                        {items.map((item, index) => (
                          <tr className="newsales-tr-alt" key={index}>
                            <td className="newsales-td">
                              {`${item.materialList?.materialCode || item.materialCode} - ${item.material}`}
                            </td>
                            <td className="newsales-td">{item.qty}</td>
                            <td className="newsales-td">{item.rate}</td>
                            <td className="newsales-td">{item.unit}</td>
                            <td className="newsales-td">{formatCurrency(item.amount)}</td>
                            <td className="newsales-td">
                              <div style={{ display: "flex", justifyContent: "center", gap: "20px" }}>
                                <button
                                  type="button"
                                  onClick={() => handleEdit(index)}
                                  className="newsales-edit-btn"
                                  aria-label="Edit"
                                >
                                  <FaEdit />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDelete(index)}
                                  className="newsales-delete-btn"
                                  aria-label="Delete"
                                >
                                  <FaTrash />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Footer buttons */}
              <div className="newsales-buttons" style={{ gridColumn: '1 / -1' }}>
                <div className="newsales-actions">
                  <div className="newsales-button-wrapper">
                    <button type="button" onClick={resetForm} className="newsales-reset-btn">
                      Reset
                    </button>
                  </div>
                  <div className="newsales-button-wrapper">
                    <button
                      type="button"
                      onClick={handleSubmit}
                      className="newsales-submit-btn"
                      disabled={isLoading}
                    >
                      {isLoading ? "Processing..." : "Submit Sales"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <PaymentUpdatePopup show={showPaymentPopup} payableAmount={lastPayableAmount} onClose={() => setShowPaymentPopup(false)} onSave={handlePaymentSave} />
    </>
  );
}

export default NewSales;
