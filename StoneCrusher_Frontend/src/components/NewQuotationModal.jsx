import React, { useEffect, useMemo, useState } from "react";
import "./css/Quotation.css";
import { FaEdit, FaTrash } from "react-icons/fa";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  generateNewQuotationNumber,
  submitQuotation,
  fetchMaterials,
} from "../services/Quotations";

// Contract
// props: { isOpen: boolean, onClose: () => void, onCreated?: () => void }
export default function NewQuotationModal({ isOpen, onClose, onCreated }) {
  const [quotationNumber, setQuotationNumber] = useState("");
  const [quotationDate, setQuotationDate] = useState(new Date().toISOString().substr(0, 10));
  const [reference, setReference] = useState("");
  const [partyName, setPartyName] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [deliveryPlace, setDeliveryPlace] = useState("");
  const [tripSelection, setTripSelection] = useState("");
  const [withGST, setWithGST] = useState("With GST");
  const [description, setDescription] = useState("");

  // line item fields
  const [materialOptions, setMaterialOptions] = useState([]);
  const [materialCode, setMaterialCode] = useState("");
  const [material, setMaterial] = useState("");
  const [qty, setQty] = useState("");
  const [rate, setRate] = useState("");
  const [unit, setUnit] = useState("");
  const [amount, setAmount] = useState("");
  const [items, setItems] = useState([]);
  const [editIndex, setEditIndex] = useState(null);
  const [error, setError] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      // initialize number and materials when the modal opens
      (async () => {
        try {
          setIsLoading(true);
          const num = await generateNewQuotationNumber();
          setQuotationNumber(num.quotationNumber || "");
          const mats = await fetchMaterials();
          setMaterialOptions(Array.isArray(mats) ? mats : []);
        } catch (e) {
          toast.error(e?.message || "Failed to init quotation form");
        } finally {
          setIsLoading(false);
        }
      })();
    } else {
      // reset when closed
      resetAllLocal();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  useEffect(() => {
    const calculatedAmount = qty && rate ? (parseFloat(qty) * parseFloat(rate)).toFixed(2) : "";
    setAmount(calculatedAmount);
  }, [qty, rate]);

  const formatCurrency = (val) =>
    "₹" + (parseFloat(val) || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const handleMaterialChange = (e) => {
    const code = e.target.value;
    const sel = materialOptions.find((m) => String(m.materialCode) === code);
    setMaterialCode(code);
    setMaterial(sel?.name || "");
    setRate(sel?.rate || "");
    setUnit(sel?.unit || "");
  };

  const addItem = () => {
    const newError = {};
    if (!material) newError.material = "required*";
    if (!qty) newError.qty = "required*";
    if (!rate) newError.rate = "required*";
    if (!unit) newError.unit = "required*";
    if (Object.keys(newError).length) {
      setError(newError);
      setTimeout(() => setError({}), 3000);
      return;
    }

    const selectedMaterial = materialOptions.find((m) => String(m.materialCode) === materialCode);
    const newItem = {
      material,
      codeWithName: `${materialCode} - ${material}`,
      qty: parseFloat(qty),
      rate: parseFloat(rate),
      unit,
      amount: (parseFloat(qty) * parseFloat(rate)).toFixed(2),
      materialList: { materialCode: parseInt(materialCode), hsnCode: selectedMaterial?.hsnCode || "" },
      materialCode: parseInt(materialCode),
      hsnCode: selectedMaterial?.hsnCode || "",
    };

    if (editIndex !== null) {
      const copy = [...items];
      copy[editIndex] = newItem;
      setItems(copy);
      setEditIndex(null);
      toast.success("Material updated successfully!");
    } else {
      setItems((prev) => [...prev, newItem]);
      toast.success("Material added successfully!");
    }
    resetLineItem();
  };

  const resetLineItem = () => {
    setMaterialCode("");
    setMaterial("");
    setQty("");
    setRate("");
    setUnit("");
    setAmount("");
    setEditIndex(null);
  };

  const resetAllLocal = () => {
    setQuotationDate(new Date().toISOString().substr(0, 10));
    setReference("");
    setPartyName("");
    setContactNumber("");
    setDeliveryPlace("");
    setTripSelection("");
    setWithGST("With GST");
    setDescription("");
    setItems([]);
    resetLineItem();
  };

  const calculateTotals = useMemo(() => {
    const total = items.reduce((sum, it) => sum + (parseFloat(it.amount) || 0), 0);
    const gstAmount = withGST === "With GST" ? total * 0.05 : 0;
    const totalAmountWithGST = withGST === "With GST" ? total + gstAmount : total;
    return {
      total: total.toFixed(2),
      gstAmount: gstAmount.toFixed(2),
      totalAmountWithGST: totalAmountWithGST.toFixed(2),
    };
  }, [items, withGST]);

  const handleEdit = (index) => {
    const it = items[index];
    setMaterial(it.material);
    setMaterialCode(String(it.materialList?.materialCode || it.materialCode || ""));
    setQty(String(it.qty || ""));
    setRate(String(it.rate || ""));
    setUnit(String(it.unit || ""));
    setAmount(String(it.amount || ""));
    setEditIndex(index);
  };

  const handleDelete = (index) => {
    const copy = [...items];
    copy.splice(index, 1);
    setItems(copy);
    toast.success("Item removed successfully!");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!partyName || partyName.trim() === "") {
      toast.error("Valid party name is required");
      return;
    }
    if (items.length === 0) {
      toast.error("At least one material item is required");
      return;
    }

    const data = {
      quotationNumber,
      quotationDate,
      reference,
      partyName,
      contactNumber,
      deliveryPlace,
      tripSelection,
      withGST,
      description,
      items: items.map((it) => ({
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
        subtotal: parseFloat(calculateTotals.total),
        gstAmount: parseFloat(calculateTotals.gstAmount),
        total: parseFloat(calculateTotals.totalAmountWithGST),
      },
    };

    try {
      setIsLoading(true);
      await submitQuotation(data);
      toast.success("Quotation saved successfully!");
      if (onCreated) onCreated();
    } catch (err) {
      toast.error(err?.message || "Failed to save quotation");
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <ToastContainer position="top-right" autoClose={3000} />
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">New Quotation</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        <div className="quoation-section" style={{ padding: 0 }}>
          {/* Top Row: Number, Date, Reference, Party, Contact */}
          <div className="quoation-row quoation-row-top">
            <div className="quoation-quotation-no">
              <input className="quoation-input" type="text" value={quotationNumber} readOnly />
            </div>
            <div className="quoation-quotation-date">
              <input className="quoation-input" type="date" value={quotationDate} onChange={(e) => setQuotationDate(e.target.value)} />
            </div>
            <div className="quoation-reference-name">
              <input className="quoation-input-ref" type="text" placeholder="Reference Name" value={reference} onChange={(e) => setReference(e.target.value)} />
            </div>
            <div className="quoation-party-name">
              <input className="quoation-input" type="text" placeholder="Party Name" value={partyName} onChange={(e) => setPartyName(e.target.value)} />
            </div>
            <div className="quoation-contact-no">
              <input className="quoation-input" type="text" placeholder="Contact No." value={contactNumber} onChange={(e) => setContactNumber(e.target.value)} />
            </div>
          </div>

          {/* Second Row: Delivery, Trip, GST, Description */}
          <div className="quoation-row">
            <div className="quoation-delivery-place">
              <input className="quoation-input" type="text" placeholder="Delivery Place" value={deliveryPlace} onChange={(e) => setDeliveryPlace(e.target.value)} />
            </div>
            <div className="quoation-trip">
              <input className="quoation-input" type="text" placeholder="Trip" value={tripSelection} onChange={(e) => setTripSelection(e.target.value)} />
            </div>
            <div className="quoation-with-gst">
              <select className="quoation-input" value={withGST} onChange={(e) => setWithGST(e.target.value)}>
                <option>With GST</option>
                <option>Without GST</option>
              </select>
            </div>
            <div className="quoation-desc-card">
              <textarea className="quoation-desc-input" placeholder="Enter Description" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
          </div>

          {/* Line Item Entry */}
          <div className="quoation-row">
            <div className="quoation-material">
              <select className="quoation-input" id="material" value={materialCode} onChange={handleMaterialChange}>
                <option value="" disabled hidden>Choose Material</option>
                {materialOptions.map((m, i) => (
                  <option key={i} value={String(m.materialCode)}>{m.name}</option>
                ))}
              </select>
              {error.material && <span style={{ color: "red" }}>{error.material}</span>}
            </div>
            <div className="quoation-qty">
              <input className="quoation-input" type="text" placeholder="Qty" value={qty} onChange={(e) => setQty(e.target.value)} />
              {error.qty && <span style={{ color: "red" }}>{error.qty}</span>}
            </div>
            <div className="quoation-rate">
              <input className="quoation-input" type="text" placeholder="Rate" value={rate} onChange={(e) => setRate(e.target.value)} />
              {error.rate && <span style={{ color: "red" }}>{error.rate}</span>}
            </div>
            <div className="quoation-unit">
              <select className="quoation-input" value={unit} onChange={(e) => setUnit(e.target.value)}>
                <option value="" disabled>Select Unit</option>
                <option value="KG">KG</option>
                <option value="LTR">LTR</option>
                <option value="PCS">PCS</option>
                <option value="BOX">BOX</option>
              </select>
              {error.unit && <span style={{ color: "red" }}>{error.unit}</span>}
            </div>
            <div className="quoation-amount">
              <input className="quoation-input quoation-amount-display" type="text" placeholder="Amount" value={formatCurrency(amount)} readOnly />
            </div>
            <div className="quoation-add-actions">
              <button type="button" className="quoation-add-btn" onClick={addItem}>{editIndex !== null ? "Update" : "Add"}</button>
            </div>
          </div>

          {/* Summary & Description */}
          <div className="quoation-summary-card">
            <div className="quoation-summary-header"><h3 className="quoation-summary-title">Order Summary</h3></div>
            <div className="quoation-summary-content">
              <div className="quoation-summary-row"><span className="quoation-summary-label">Subtotal:</span><span className="quoation-summary-value">{formatCurrency(calculateTotals.total)}</span></div>
              <div className="quoation-summary-row"><span className="quoation-summary-label">GST(5%):</span><span className="quoation-summary-value">{formatCurrency(calculateTotals.gstAmount)}</span></div>
              <div className="quoation-summary-row"><span className="quoation-summary-label">Total Amount:</span><span className="quoation-summary-value">{formatCurrency(calculateTotals.totalAmountWithGST)}</span></div>
            </div>
          </div>

          {/* Items Table */}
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
                      <th className="quoation-th">Qty</th>
                      <th className="quoation-th">Rate</th>
                      <th className="quoation-th">Unit</th>
                      <th className="quoation-th">Amount</th>
                      <th className="quoation-th">Action</th>
                    </tr>
                  </thead>
                  <tbody className="quoation-tbody">
                    {items.map((it, idx) => (
                      <tr className="quoation-tr-alt" key={idx}>
                        <td className="quoation-td">{`${it.materialList?.materialCode || it.materialCode} - ${it.material}`}</td>
                        <td className="quoation-td">{it.qty}</td>
                        <td className="quoation-td">{it.rate}</td>
                        <td className="quoation-td">{it.unit}</td>
                        <td className="quoation-td">{formatCurrency(it.amount)}</td>
                        <td className="quoation-td">
                          <div style={{ display: "flex", justifyContent: "center", gap: 20 }}>
                            <button type="button" onClick={() => handleEdit(idx)} className="quoation-edit-btn" aria-label="Edit"><FaEdit /></button>
                            <button type="button" onClick={() => handleDelete(idx)} className="quoation-delete-btn" aria-label="Delete"><FaTrash /></button>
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
          <div className="quoation-buttons" style={{ gridColumn: '1 / -1' }}>
            <div className="quoation-actions">
              <div className="quoation-button-wrapper">
                <button type="button" className="quoation-reset-btn" onClick={resetAllLocal}>Reset</button>
              </div>
              <div className="quoation-button-wrapper">
                <button type="button" className="quoation-submit-btn" onClick={handleSubmit} disabled={isLoading}>
                  {isLoading ? "Processing..." : "Submit Quotation"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
