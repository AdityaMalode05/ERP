import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { addCustomer } from "../services/customer";
import "./css/AddCustomer.css";

const AddCustomer = () => {
  const navigate = useNavigate();

  const [customerName, setCustomerName] = useState("");
  const [customerContactNumber, setCustomerContactNumber] = useState("");
  const [customerCity, setCustomerCity] = useState("");
  const [openingDues, setOpeningDues] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const customerData = { customerName, customerContactNumber, customerCity, openingDues, customerAddress};
      const response = await addCustomer(customerData);
      console.log("Customer added successfully:", response);

      // ✅ After successful save, redirect to customer list
      navigate("/customer");
    } catch (error) {
      console.error("Error adding customer:", error);
      alert("Error adding customer! Please try again.");
    }
  };

  return (
    <div className="dashboard-root">
      <div className="main-d">
        <div className="add-customer-main">
          <div className="add-customer-top">
            <button className="add-customer-back">
              <Link to="/customer">
                <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
                  <p>Back</p>
                </div>
              </Link>
            </button>
            <button className="add-customer-close">
              <Link to="/dashboard">
                <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
                  <p>Close</p>
                </div>
              </Link>
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="add-customer-first-row">
              <div className="add-customer-name">
                <label style={{ fontWeight: "bold", marginBottom: "5px" }}>
                  Customer Name
                </label>
                <input
                  className="customer-first-row-input"
                  placeholder="Enter Name"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  required
                />
              </div>

              <div className="add-customer-phone">
                <label style={{ fontWeight: "bold", marginBottom: "5px" }}>
                  Contact Number
                </label>
                <input
                  className="customer-first-row-input"
                  placeholder="Enter Number"
                  value={customerContactNumber}
                  onChange={(e) => setCustomerContactNumber(e.target.value)}
                  required
                />
              </div>

              <div className="add-customer-city">
                <label style={{ fontWeight: "bold", marginBottom: "5px" }}>
                  City
                </label>
                <input
                  className="customer-first-row-input"
                  placeholder="Enter City"
                  value={customerCity}
                  onChange={(e) => setCustomerCity(e.target.value)}
                />
              </div>
            </div>

            <div className="add-customer-second-row">
              <label style={{ fontWeight: "bold", marginBottom: "5px" }}>
                Opening Dues
              </label>
              <input
                className="opening-dues-input"
                placeholder="Opening Dues"
                value={openingDues}
                onChange={(e) => setOpeningDues(e.target.value)}
              />
            </div>

            <div className="add-customer-third-row">
              <label style={{ fontWeight: "bold", marginBottom: "5px" }}>
                Customer Address
              </label>
              <textarea
                className="add-customer-address-input"
                placeholder="Enter Address"
                rows="4"
                value={customerAddress}
                onChange={(e) => setCustomerAddress(e.target.value)}
              ></textarea>
            </div>

            <div className="add-customer-fourth-row">
              <button className="add-customer-cancel">
                <Link to="/customer">Cancel</Link>
              </button>
              <button className="add-customer-save" type="submit">
                Save
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddCustomer;
