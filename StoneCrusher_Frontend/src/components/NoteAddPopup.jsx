import React, { useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "react-toastify";
import "./css/profile-popup.css";
import "./css/Note-popup.css";

const NoteAddPopup = ({ onClose, onSuccess }) => {
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [quoteNo, setQuoteNo] = useState("");
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [contact, setContact] = useState("");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!date || !name || !amount) {
      toast.error("Please fill required fields: Date, Customer, Amount");
      return;
    }
    try {
      setSaving(true);
      // TODO: wire to backend when API is ready
      toast.success("Note saved");
      onClose?.();
      onSuccess?.({ date, quoteNo, name, city, contact, amount: Number(amount), description });
    } catch (e) {
      toast.error("Failed to save note");
    } finally {
      setSaving(false);
    }
  };

  return createPortal(
    <div className="profile-fullscreen-wrapper" role="dialog" aria-modal="true" aria-label="New Note">
      <div className="profile-backdrop" onClick={onClose} />
      <div className="profile-card note-add-card">
        <button className="profile-close-button" aria-label="Close" onClick={onClose}>×</button>
        <div className="profile-header">
          <div className="profile-logo"><span className="profile-icon">📝</span></div>
          <h2 className="profile-title">New Note</h2>
          <p className="profile-subtitle">Create a new note entry</p>
        </div>

        <div className="profile-form">
          <div className="profile-row">
            <div className="profile-input-group">
              <label className="profile-label" htmlFor="note-date">Date</label>
              <input id="note-date" type="date" className="profile-input" value={date} onChange={e => setDate(e.target.value)} />
            </div>
            <div className="profile-input-group">
              <label className="profile-label" htmlFor="note-quote">Quote No.</label>
              <input id="note-quote" className="profile-input" placeholder="Enter Quote No." value={quoteNo} onChange={e => setQuoteNo(e.target.value)} />
            </div>
          </div>

          <div className="profile-row">
            <div className="profile-input-group">
              <label className="profile-label" htmlFor="note-name">Customer Name</label>
              <input id="note-name" className="profile-input" placeholder="Enter Name" value={name} onChange={e => setName(e.target.value)} />
            </div>
            <div className="profile-input-group">
              <label className="profile-label" htmlFor="note-city">City</label>
              <input id="note-city" className="profile-input" placeholder="Enter City" value={city} onChange={e => setCity(e.target.value)} />
            </div>
          </div>

          <div className="profile-row">
            <div className="profile-input-group">
              <label className="profile-label" htmlFor="note-contact">Mobile No.</label>
              <input id="note-contact" className="profile-input" placeholder="Enter Mobile No." value={contact} onChange={e => setContact(e.target.value)} />
            </div>
            <div className="profile-input-group">
              <label className="profile-label" htmlFor="note-amount">Amount</label>
              <input id="note-amount" type="number" className="profile-input" placeholder="Enter Amount" value={amount} onChange={e => setAmount(e.target.value)} />
            </div>
          </div>

          <div className="profile-row">
            <div className="profile-input-group" style={{ flex: 1 }}>
              <label className="profile-label" htmlFor="note-desc">Description</label>
              <textarea id="note-desc" className="profile-input" rows={3} placeholder="Enter Description" value={description} onChange={e => setDescription(e.target.value)} />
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

export default NoteAddPopup;
