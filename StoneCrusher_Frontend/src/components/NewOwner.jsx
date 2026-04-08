import React, { useState } from "react";
import "./css/dashboard.css";
import Sidebar from "./SideBar";
import Header from "./Header";
import "./css/NewOwner.css";
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import { FaAngleLeft } from "react-icons/fa";
import { FaXmark } from "react-icons/fa6";

const NewOwner = () => {
  const navigate = useNavigate();

  // State for owner details
  const [owner, setOwner] = useState({
    name: "",
    city: "",
    mobile: "",
    vehicleNumber: "",
    dues: "",
    address: "",
  });

  // Handle input change
  const handleChange = e => {
    const { name, value } = e.target;
    setOwner(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  // Handle form submission
  const handleSubmit = e => {
    e.preventDefault();

    // Validation: Ensure required fields are filled
    if (!owner.name || !owner.city || !owner.mobile || !owner.vehicleNumber) {
      alert("Please fill all required fields.");
      return;
    }

    // Save data to local storage (for now, replace with API call if needed)
    const existingOwners = JSON.parse(localStorage.getItem("owners")) || [];
    localStorage.setItem("owners", JSON.stringify([...existingOwners, owner]));

    alert("New owner added successfully!");
    navigate("/transport"); // Redirect to Transport page after adding
  };

  return (
    <div className="dashboard-root">
      <Header />
      <div className="main-d">
        <Sidebar />
        <div className="new-owner-main">
          <div className="new-owner-top">
            <button className="new-owner-back">
              <Link to="/transport">
                <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
                  <FaAngleLeft />
                  <p>Back</p>
                </div>
              </Link>
            </button>
            <button className="new-owner-close">
              <Link to="/dashboard">
                <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
                  <p>Close</p>
                  <FaXmark />
                </div>
              </Link>
            </button>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="new-owner-first-row">
              <div className="new-owner-name">
                <label style={{ fontWeight: "bold", marginBottom: "5px" }}>Owner Name</label>
                <input
                  className="owner-first-row-input"
                  placeholder="Enter Name"
                  name="name"
                  value={owner.name}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="new-owner-phone">
                <label style={{ fontWeight: "bold", marginBottom: "5px" }}>Contact</label>
                <input
                  placeholder="Enter Number"
                  className="owner-first-row-input"
                  name="mobile"
                  value={owner.mobile}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="new-owner-city">
                <label style={{ fontWeight: "bold", marginBottom: "5px" }}>City</label>
                <input
                  placeholder="Enter City"
                  className="owner-first-row-input"
                  name="city"
                  value={owner.city}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
            <div className="new-owner-row">
              <div className="new-owner-second-row">
                <label style={{ fontWeight: "bold", marginBottom: "5px" }}>Vehicle Number</label>
                <input
                  className="opening-dues-input"
                  placeholder="Enter Vehicle Number"
                  name="vehicleNumber"
                  value={owner.vehicleNumber}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="new-owner-second-row">
                <label style={{ fontWeight: "bold", marginBottom: "5px" }}>Dues</label>
                <input
                  className="opening-dues-input"
                  placeholder="Opening Dues"
                  name="dues"
                  value={owner.dues}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
            <div className="new-owner-third-row">
              <label style={{ fontWeight: "bold", marginBottom: "5px" }}>Owner Address</label>
              <textarea
                className="new-owner-address-input"
                placeholder="Enter Address"
                rows="4"
                name="address"
                value={owner.address}
                onChange={handleChange}
              ></textarea>
            </div>
            <div className="new-owner-fourth-row">
              <button className="new-owner-cancel">
                <Link to="/transport">Cancel</Link>
              </button>
              <button className="new-owner-save" type="submit">
                Save
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default NewOwner;
