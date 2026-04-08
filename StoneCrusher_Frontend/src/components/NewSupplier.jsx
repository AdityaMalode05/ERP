import React, { useState } from "react";
import "./css/dashboard.css";
import Sidebar from "./SideBar";
import Header from "./Header";
import "./css/NewSupplier.css";
import { Link } from "react-router-dom";

import { addCustomer } from "../services/customer";
import { FaAngleLeft } from "react-icons/fa";
import { FaXmark } from "react-icons/fa6";

const AddSupplier = () => {
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [city, setCity] = useState("");
  const [openingDues, setOpeningDues] = useState("");
  const [address, setAddress] = useState("");

  const handleSubmit = async e => {
    e.preventDefault();

    try {
      const customerData = { name, contact, city, openingDues, address };
      const response = await addCustomer(customerData);
      console.log("Customer added successfully:", response);
    } catch (error) {
      console.error("Error adding customer:", error);
    }
  };

  return (
    <div className="dashboard-root">
      <Header />
      <div className="main-d">
        <Sidebar />
        <div className="add-supplier-main">
          <div className="add-supplier-top">
            <button className="add-supplier-back">
              <Link to="/supplier">
                <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
                  <FaAngleLeft />
                  <p>Back</p>
                </div>
              </Link>
            </button>
            <button className="add-supplier-close">
              <Link to="/dashboard">
                <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
                  <p>Close</p>
                  <FaXmark />
                </div>
              </Link>
            </button>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="add-supplier-first-row">
              <div className="add-supplier-name">
                <label style={{ fontWeight: "bold", marginBottom: "5px" }}>Name of Supplier</label>
                <input
                  className="supplier-first-row-input"
                  placeholder="Enter Name"
                  value={name}
                  onChange={e => setName(e.target.value)}
                />
              </div>
              <div className="add-supplier-phone">
                <label style={{ fontWeight: "bold", marginBottom: "5px" }}>Contact</label>
                <input
                  placeholder="Enter Number"
                  className="supplier-first-row-input"
                  value={contact}
                  onChange={e => setContact(e.target.value)}
                />
              </div>
              <div className="add-supplier-city">
                <label style={{ fontWeight: "bold", marginBottom: "5px" }}>City</label>
                <input
                  placeholder="Enter City"
                  className="supplier-first-row-input"
                  value={city}
                  onChange={e => setCity(e.target.value)}
                />
              </div>
            </div>
            <div className="add-supplier-second-row">
              <label style={{ fontWeight: "bold", marginBottom: "5px" }}>Opening Balance</label>
              <input
                className="opening-dues-input"
                placeholder="Opening Dues"
                value={openingDues}
                onChange={e => setOpeningDues(e.target.value)}
              />
            </div>
            <div className="add-supplier-third-row">
              <label style={{ fontWeight: "bold", marginBottom: "5px" }}>Supplier Address</label>
              <textarea
                className="add-supplier-address-input"
                placeholder="Enter Address"
                rows="4"
                value={address}
                onChange={e => setAddress(e.target.value)}
              ></textarea>
            </div>
            <div className="add-supplier-fourth-row">
              <button className="add-supplier-cancel">
                <Link to="/supplier">Cancel</Link>
              </button>
              <button className="add-supplier-save" type="submit">
                Save
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddSupplier;
