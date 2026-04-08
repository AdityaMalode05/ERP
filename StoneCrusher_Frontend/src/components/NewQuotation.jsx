import React, { useState, useEffect } from "react";
import "./css/Quotation.css";
import "./css/dashboard.css";
import { FaEdit, FaTrash } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import Sidebar from "./SideBar";
import Header from "./Header";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  generateNewQuotationNumber,
  submitQuotation,
  fetchMaterials,
  searchQuotation,
  generateQuotationPdf,
} from "../services/Quotations";

function NewQuotation() {
  const navigate = useNavigate();
  const [quotationNumber, setQuotationNumber] = useState("");
  const [quotationDate, setQuotationDate] = useState(new Date().toISOString().substr(0, 10));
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
  const [items, setItems] = useState([]);
  const [withGST, setWithGST] = useState(""); // string: '' | 'With GST' | 'Without GST'
  const [gstNumber, setGstNumber] = useState();
  const [km, setKm] = useState();
  const [transportOption, setTransportOption] = useState(); // Updated to combined options
  // Removed deliveryOrPickup and deliveryPickupLocation states
  const [description, setDescription] = useState("");
  const [message, setMessage] = useState("");
  const [editIndex, setEditIndex] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [materialsList, setMaterialsList] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [initialNumberLoaded, setInitialNumberLoaded] = useState(false);
  const [materialOptions, setMaterialOptions] = useState([]);
  const [error, setError] = useState({});
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  // Handle sidebar state changes
  const handleSidebarCollapse = (collapsed) => {
    setIsSidebarCollapsed(collapsed);
    // Apply CSS class to body for global sidebar state
    if (collapsed) {
      document.body.classList.add('sidebar-collapsed');
      document.body.classList.remove('sidebar-expanded');
    } else {
      document.body.classList.add('sidebar-expanded');
      document.body.classList.remove('sidebar-collapsed');
    }
  };

  // Add quotation-page class to body on mount
  useEffect(() => {
    document.body.classList.add('quotation-page');
    return () => {
      document.body.classList.remove('quotation-page', 'sidebar-collapsed', 'sidebar-expanded');
    };
  }, []);

  // Format currency for display
  const formatCurrency = amount => {
    return (
      "₹" +
      (parseFloat(amount) || 0).toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })
    );
  };

  // Handle description change with character limit
  const handleDescriptionChange = (e) => {
    const text = e.target.value;
    
    if (text.length <= 252) {
      setDescription(text);
    } else {
      // Keep only first 252 characters
      setDescription(text.slice(0, 252));
    }
  };

  // Get current character count
  const getCharCount = () => {
    return description.length;
  };

  // Initialize form with new quotation number when component mounts
  useEffect(() => {
    const initializeForm = async () => {
      setIsLoading(true);
      try {
        const newNumber = await generateNewQuotationNumber();
        setQuotationNumber(newNumber.quotationNumber);
        setInitialNumberLoaded(true);
        const materials = await fetchMaterials();
        setMaterialsList(materials);
        setMaterialOptions(materials);
        toast.success("Form initialized successfully", {
          position: "top-right",
          autoClose: 2000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
        });
      } catch (error) {
        if (error.message === "Unauthorized: Please login again.") {
          setErrorMessage("Unauthorized: Please login again.");
          toast.error("Session expired. Please login again.", {
            position: "top-right",
            autoClose: 3000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
          });
          setTimeout(() => navigate("/login"), 3000);
        } else {
          console.error("Initialization error:", error);
          setErrorMessage("Failed to initialize form. Please refresh the page.");
          toast.error("Failed to initialize form. Please refresh the page.", {
            position: "top-right",
            autoClose: 3000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
          });
        }
      } finally {
        setIsLoading(false);
      }
    };

    if (!initialNumberLoaded) {
      initializeForm();
    }
  }, [initialNumberLoaded, navigate]);

  // Calculate amount when qty or rate changes
  useEffect(() => {
    const calculatedAmount = qty && rate ? (parseFloat(qty) * parseFloat(rate)).toFixed(2) : "";
    setAmount(calculatedAmount);
  }, [qty, rate]);

  const resetFormFields = () => {
    setQuotationDate(new Date().toISOString().substr(0, 10));
    setReference("");
    setPartyName("");
    setContactNumber("");
    setDeliveryPlace("");
    setTripSelection("");
    setItems([]);
  setDescription("");
  setWithGST("");
  setGstNumber("");
  };

  const handleEdit = index => {
    const itemToEdit = items[index];
    setMaterial(itemToEdit.material);
    setMaterialCode(itemToEdit.materialList?.materialCode || "");
    setQty(itemToEdit.qty || "");
    setRate(itemToEdit.rate || "");
    setUnit(itemToEdit.unit || "");
    setAmount(itemToEdit.amount || "");
    setEditIndex(index);
    toast.info("Editing material item", {
      position: "top-right",
      autoClose: 2000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
    });
  };

  const handleDelete = index => {
    setItems(items.filter((_, i) => i !== index));
    toast.success("Material deleted successfully", {
      position: "top-right",
      autoClose: 2000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
    });
  };

  const addItem = () => {
    const newError = {};

    if (!material) newError.material = "required*";
    if (!qty) newError.qty = "required*";
    if (!rate) newError.rate = "required*";
    if (!unit) newError.unit = "required*";

    if (Object.keys(newError).length > 0) {
      setError(newError);
      Object.keys(newError).forEach(field => {
        toast.error(`${field} is required`, {
          position: "top-right",
          autoClose: 3000,
          hideProgressBar: false,
          closeOnClick: true,   
          pauseOnHover: true,
          draggable: true,
        });
      });
      setTimeout(() => setError({}), 3000);
      return;
    }

    const selectedMaterial = materialOptions.find(m => String(m.materialCode) === materialCode);

    const newItem = {
      material,
      codeWithName: `${materialCode} - ${material}`,
      qty: parseFloat(qty),
      rate: parseFloat(rate),
      unit,
      amount: (parseFloat(qty) * parseFloat(rate)).toFixed(2),
      materialList: {
        materialCode: parseInt(materialCode),
        hsnCode: selectedMaterial?.hsnCode || "",
      },
      materialCode: parseInt(materialCode),
      hsnCode: selectedMaterial?.hsnCode || "",
    };

    if (editIndex !== null) {
      const updatedItems = [...items];
      updatedItems[editIndex] = newItem;
      setItems(updatedItems);
      setEditIndex(null);
      toast.success("Material updated successfully!", {
        position: "top-right",
        autoClose: 2000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
      });
    } else {
      setItems([...items, newItem]);
      toast.success("Material added successfully!", {
        position: "top-right",
        autoClose: 2000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
      });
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

  const resetAll = async () => {
    resetFormFields();
    setMaterialCode("");
    setMaterial("");
    setQty("");
    setRate("");
    setUnit("");   
    setAmount("");
    setEditIndex(null);

    try {
      const newNumber = await generateNewQuotationNumber();
      setQuotationNumber(newNumber.quotationNumber);
      toast.success("Form reset successfully", {
        position: "top-right",
        autoClose: 2000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
      });
    } catch (error) {
      console.error("Reset error:", error);
      toast.error("Error resetting form", {
        position: "top-right",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
      });
    }
  };

  const calculateTotals = () => {
    const total = items.reduce((sum, item) => sum + parseFloat(item.amount), 0);
  const gstAmount = withGST === 'With GST' ? total * 0.05 : 0;
  const totalAmountWithGST = withGST === 'With GST' ? total + gstAmount : total;

    return {
      total: total.toFixed(2),
      gstAmount: gstAmount.toFixed(2),
      totalAmountWithGST: totalAmountWithGST.toFixed(2),
    };
  };

  const handleSubmit = async event => {
    event.preventDefault();

    if (!partyName || partyName.trim() === "") {
      toast.error("Valid party name is required", {
        position: "top-right",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
      });
      return;
    }

    if (items.length === 0) {
      toast.error("At least one material item is required", {
        position: "top-right",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
      });
      return;
    }

    if (withGST === "") {
      toast.error("Please select GST option", {
        position: "top-right",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
      });
      return;
    }

    const validItems = items.filter(
      item =>
        item.material &&
        item.material.trim() !== "" &&
        !isNaN(item.qty) &&
        item.qty > 0 &&
        !isNaN(item.rate) &&
        item.rate > 0
    );

    if (validItems.length === 0) {
      toast.error("Please add valid material items", {
        position: "top-right",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
      });
      return;
    }

    const { total, gstAmount, totalAmountWithGST } = calculateTotals();

    const quotationData = {
      quotationNumber,
      quotationDate,
      reference,
      partyName,
      contactNumber,
      deliveryPlace,
      tripSelection,
      withGST: withGST === 'With GST', // convert string to boolean for backend
      gstNumber: withGST === 'With GST' ? gstNumber : null,
      km,
      transportOption,
      description,
      items: validItems.map(it => ({
        material: it.material,
        qty: it.qty,
        rate: it.rate,
        unit: it.unit,
        amount: it.amount,
        materialList: it.materialList,
        materialCode: it.materialCode,
        hsnCode: it.hsnCode,
      })),
      totals: {
        subtotal: parseFloat(total),
        gstAmount: parseFloat(gstAmount),
        total: parseFloat(totalAmountWithGST),
      },
    };

    setIsLoading(true);
    try {
      await submitQuotation(quotationData);
      toast.success("Quotation saved successfully!", {
        position: "top-right",
        autoClose: 2000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
      });

      try {
        await generateQuotationPdf(quotationNumber);
        toast.success("PDF generated successfully!", {
          position: "top-right",
          autoClose: 3000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
        });
      } catch (pdfError) {
        console.error("PDF generation failed:", pdfError);
        toast.error("Quotation saved but PDF download failed", {
          position: "top-right",
          autoClose: 3000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
        });
      }

      const newNumber = await generateNewQuotationNumber();
      setQuotationNumber(newNumber.quotationNumber);
      resetFormFields();
      setMaterial("");
      setMaterialCode("");
      setQty("");
      setRate("");
      setUnit("");
      setAmount("");
      setEditIndex(null);
    } catch (error) {
      if (error.message === "Unauthorized: Please login again.") {
        setErrorMessage("Unauthorized: Please login again.");
        toast.error("Session expired. Please login again.", {
          position: "top-right",
          autoClose: 3000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
        });
        setTimeout(() => navigate("/login"), 3000);
      } else if (error.response?.status === 409) {
        toast.error("This quotation number already exists", {
          position: "top-right",
          autoClose: 3000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
        });
      } else {
        toast.error(error.message || "Error submitting quotation", {
          position: "top-right",
          autoClose: 3000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
        });
        console.error("Submission error:", error);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleMaterialChange = e => {
    const selectedCode = e.target.value;
    const selectedMaterial = materialOptions.find(m => String(m.materialCode) === selectedCode);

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
      <div className="quoation-container">
        <Sidebar onCollapsedChange={handleSidebarCollapse} />
        <div className="quoation-main">
          <div className={`quoation-content ${isSidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
            <div className="quoation-card">
              <div className="quoation-header">
                <div className="quoation-header-row">
                  <h1 className="quoation-title">Add Quotation</h1>
                  <button type="button" className="quoation-close-btn" onClick={() => navigate('/dashboard')}>
                    Close
                  </button>
                </div>

                <div className="quoation-gst-row">
                  <div className="quoation-radio-row">
                    <div className="quoation-gst-controls" style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                      <label htmlFor="gst-checkbox" style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', gap: '8px' }}>
                        <input
                          id="gst-checkbox"
                          type="checkbox"
                          className="quoation-checkbox"
                          checked={withGST === 'With GST'}
                          onChange={(e) => {
                            const checked = e.target.checked;
                            setWithGST(checked ? 'With GST' : 'Without GST');
                            if (!checked) setGstNumber('');
                          }}
                        />
                        <span style={{ userSelect: 'none' }}>Generate Invoice</span>
                      </label>

                      <label htmlFor="transport-checkbox" style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', gap: '8px' }}>
                        <input
                          id="transport-checkbox"
                          type="checkbox"
                          className="quoation-checkbox"
                          checked={transportOption === 'Including Transport'}
                          onChange={(e) => {
                            const checked = e.target.checked;
                            setTransportOption(checked ? 'Including Transport' : 'Excluding Transport');
                            if (!checked) setKm('');
                          }}
                        />
                        <span style={{ userSelect: 'none' }}>Including Transport</span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              <div className="quoation-row quoation-row-top">
                <div className="quoation-quotation-no">
                  <input className="quoation-input" type="text" placeholder="Quotation Number" value={quotationNumber} readOnly />
                </div>
                <div className="quoation-quotation-date">
                  <input className="quoation-input" type="date" value={quotationDate} onChange={(e) => setQuotationDate(e.target.value)} />
                </div>
                <div className="quoation-reference-name">
                  <input className="quoation-input-ref" type="text" placeholder="Reference Name" value={reference} onChange={(e) => setReference(e.target.value)} />
                </div>
                <div className="quoation-gst-number">
                  <input 
                    className="quoation-input-gst" 
                    type="text" 
                    placeholder="GST No" 
                    value={gstNumber || ''} 
                    onChange={(e) => setGstNumber(e.target.value)} 
                    disabled={withGST !== 'With GST'}
                    title={withGST !== 'With GST' ? 'Please select "With GST" to enable this field' : ''}
                  />
                </div>
                <div className="quoation-km">
                  <input 
                    className="quoation-input-km" 
                    type="text" 
                    placeholder="Enter Del Km" 
                    value={km || ''} 
                    onChange={(e) => setKm(e.target.value)} 
                    disabled={transportOption !== 'Including Transport'}
                    title={transportOption !== 'Including Transport' ? 'Please select "Including Transport" to enable this field' : ''}
                  />
                </div>
              </div>

              <div className="quoation-row quoation-party-row">
                <div className="quoation-party-name">
                  <input className="quoation-input" type="text" placeholder="Party Name" value={partyName} onChange={(e) => setPartyName(e.target.value)} required />
                </div>
                <div className="quoation-contact-no">
                  <input cla  ssName="quoation-input" type="text" placeholder="Contact Number" value={contactNumber} onChange={(e) => setContactNumber(e.target.value)} />
                </div>
                <div className="quoation-delivery-place">
                  <input className="quoation-input" type="text" placeholder="Delivery Place" value={deliveryPlace} onChange={(e) => setDeliveryPlace(e.target.value)} />
                </div>
                <div className="quoation-trip">
                  <input className="quoation-input" type="text" placeholder="Trip" value={tripSelection} onChange={(e) => setTripSelection(e.target.value)} />
                </div>
              </div>

              <div className="quoation-row quoation-material-row">
                <div className="quoation-material">
                  <select className="quoation-input" id="material" value={materialCode} onChange={handleMaterialChange}>
                    <option value="" disabled hidden>Choose Material</option>
                    {materialOptions.map((material, index) => (
                      <option key={index} value={String(material.materialCode)}>{material.name}</option>
                    ))}
                  </select>
                </div>
                <div className="quoation-qty">
                  <input className="quoation-input" type="number" placeholder="Qty" value={qty} onChange={(e) => setQty(e.target.value)} min="0" step="0.01" required />
                </div>
                <div className="quoation-rate">
                  <input className="quoation-input" type="number" placeholder="Rate" value={rate} onChange={(e) => setRate(e.target.value)} min="0" step="0.01" required />
                </div>
                <div className="quoation-unit">
                  <select className="quoation-input" value={unit} onChange={(e) => setUnit(e.target.value)} required>
                    <option value="" disabled hidden>Choose Unit</option>
                    <option value="Brass">Brass</option>
                    <option value="Ton">Ton</option>
                  </select>
                </div>
                <div className="quoation-amount">
                  <input className="quoation-input quoation-amount-display" type="text" placeholder="Amount" value={amount ? formatCurrency(amount) : ''} readOnly />
                </div>
              </div>
              <div className="quoation-add-row">
                <div className="quoation-add-actions">
                  <button type="button" className="quoation-add-btn" onClick={addItem}>{editIndex !== null ? 'Update' : 'Add'}</button>
                </div>
              </div>
            </div>
             {/* Row 2: Table spanning full width */}
              <div className="quoation-table-card" style={{ gridColumn: '1 / -1' }}>
                <div className="quoation-table-header">
                  <h3 className="quoation-table-title">Material Items</h3>
                  <span className="quoation-table-count">{items.length} Items</span>
                </div>
                <div className="quoation-table-wrapper">
                  <div className="quoation-overflow-x-auto">
                    <table className="quoation-table">
                      <thead className="quoation-thead">
                        <tr className="quoation-tr">
                          <th className="quoation-th">Material</th>
                          <th className="quoation-th">HSN Code</th>
                          <th className="quoation-th">Qty</th>
                          <th className="quoation-th">Rate</th>
                          <th className="quoation-th">Unit</th>
                          <th className="quoation-th">Amount</th>
                          <th className="quoation-th quoation-th-action">Action</th>
                        </tr>
                      </thead>
                      <tbody className="quoation-tbody">
                        {items.map((item, index) => (
                          <tr className="quoation-tr-alt" key={index}>
                            <td className="quoation-td">{item.material}</td>
                            <td className="quoation-td">{item.materialList?.hsnCode || item.hsnCode}</td>
                            <td className="quoation-td">{item.qty}</td>
                            <td className="quoation-td">{item.rate}</td>
                            <td className="quoation-td">{item.unit}</td>
                            <td className="quoation-td">{formatCurrency(item.amount)}</td>
                            <td className="quoation-td quoation-td-action">
                              <div className="quoation-action-buttons">
                                <button type="button" onClick={() => handleEdit(index)} className="quoation-edit-btn" aria-label="Edit"><FaEdit /></button>
                                <button type="button" onClick={() => handleDelete(index)} className="quoation-delete-btn" aria-label="Delete"><FaTrash /></button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

            <div className="quoation-section">
              {/* Row 1: Description (left) + Summary (right) */}
              <div className="quoation-desc-card">
                <div className="quoation-desc-header">
                  <p className="quoation-desc-text">Description:</p>
                  <span className="quoation-word-count" style={{ fontSize: '12px', color: getCharCount() >= 252 ? '#dc3545' : '#6c757d' }}>
                    {getCharCount()} / 252 characters
                  </span>
                </div>
                <textarea 
                  className="quoation-desc-input" 
                  placeholder="Enter Description" 
                  value={description} 
                  onChange={handleDescriptionChange} 
                  rows={6} 
                />
              </div>

              <div className="quoation-summary-card">
                <div className="quoation-summary-header">
                  <h3 className="quoation-summary-title">Order Summary</h3>
                </div>
                <div className="quoation-summary-content">
                  <div className="quoation-summary-row"><span className="quoation-summary-label">Subtotal:</span><span className="quoation-summary-value">{formatCurrency(total)}</span></div>
                  <div className="quoation-summary-row"><span className="quoation-summary-label">GST(5%):</span><span className="quoation-summary-value">{formatCurrency(gstAmount)}</span></div>
                  <div className="quoation-summary-row"><span className="quoation-summary-label">Total Amount:</span><span className="quoation-summary-value">{formatCurrency(totalAmountWithGST)}</span></div>
                </div>
              </div>

             

             

              {/* Row 3: Footer buttons */}
              <div className="quoation-buttons" style={{ gridColumn: '1 / -1' }}>
                <div className="quoation-actions">
                  <div className="quoation-button-wrapper"><button type="button" onClick={resetAll} className="quoation-reset-btn">Reset</button></div>
                  <div className="quoation-button-wrapper"><button type="button" onClick={handleSubmit} className="quoation-submit-btn" disabled={isLoading}>{isLoading ? 'Processing...' : 'Submit'}</button></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default NewQuotation;
