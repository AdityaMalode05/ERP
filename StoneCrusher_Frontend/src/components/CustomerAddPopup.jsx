import React, { useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "react-toastify";
import { addCustomer } from "../services/customer";
import "./css/profile-popup.css";
import "./css/Customer-popup.css";


const CustomerAddPopup = ({ onClose, onSuccess }) => {
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [city, setCity] = useState("");
  const [openingDues, setOpeningDues] = useState("");
  const [address, setAddress] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!name || !contact || !city) {
      toast.error("Please fill required fields: Name, Contact, City");
      return;
    }
    const payload = {
      name,
      contact,
      city,
      openingDues: openingDues || 0,
      address,
    };
    try {
      setSaving(true);
      await addCustomer(payload);
      toast.success("Customer added successfully");
      onClose?.();
      onSuccess?.();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to add customer");
    } finally {
      setSaving(false);
    }
  };

  return createPortal(
    <div className="profile-fullscreen-wrapper" role="dialog" aria-modal="true" aria-label="New Customer">
      <div className="profile-backdrop" onClick={onClose} />
      <div className="profile-card customer-add-card">
        <button className="profile-close-button" aria-label="Close" onClick={onClose}>×</button>
        <div className="profile-header">
          <div className="profile-logo"><span className="profile-icon">👤</span></div>
          <h2 className="profile-title">New Customer</h2>
          <p className="profile-subtitle">Add a new customer to your records</p>
        </div>

        <div className="profile-form">
          <div className="profile-row">
            <div className="profile-input-group">
              <label className="profile-label" htmlFor="cust-name">Customer Name</label>
              <input id="cust-name" className="profile-input" placeholder="Enter Name" value={name} onChange={e => setName(e.target.value)} />
            </div>
            <div className="profile-input-group">
              <label className="profile-label" htmlFor="cust-contact">Contact Number</label>
              <input id="cust-contact" className="profile-input" placeholder="Enter Number" value={contact} onChange={e => setContact(e.target.value)} />
            </div>
          </div>

          <div className="profile-row">
            <div className="profile-input-group">
              <label className="profile-label" htmlFor="cust-city">City</label>
              <input id="cust-city" className="profile-input" placeholder="Enter City" value={city} onChange={e => setCity(e.target.value)} />
            </div>
            <div className="profile-input-group">
              <label className="profile-label" htmlFor="cust-dues">Opening Dues</label>
              <input id="cust-dues" type="number" className="profile-input" placeholder="Opening Dues" value={openingDues} onChange={e => setOpeningDues(e.target.value)} />
            </div>
          </div>

          <div className="profile-row">
            <div className="profile-input-group" style={{ flex: 1 }}>
              <label className="profile-label" htmlFor="cust-address">Address</label>
              <textarea id="cust-address" className="profile-input" rows={3} placeholder="Enter Address" value={address} onChange={e => setAddress(e.target.value)} />
            </div>
          </div>

          <div className="profile-actions">
            <button type="button" className="profile-button profile-secondary" onClick={onClose} disabled={saving}>Close</button>
            <button type="button" className="profile-button profile-primary" onClick={handleSave} disabled={saving}>Save</button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default CustomerAddPopup;
