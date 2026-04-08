import React, { useEffect, useState } from "react";
import Header from "./Header";
import Sidebar from "./SideBar";
import "./css/dashboard.css";
import "./css/Supplier.css";
import { FaTrash, FaEdit, FaWhatsapp, FaPrint } from "react-icons/fa";
import { Link } from "react-router-dom";

const Supplier = () => {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const dummySuppliers = [
    { _id: "1", name: "Supplier One", city: "Pune", contact: "9876543210", openingDues: 2000 },
    { _id: "2", name: "Supplier Two", city: "Mumbai", contact: "9123456789", openingDues: 3500 },
    { _id: "3", name: "Supplier Three", city: "Nagpur", contact: "9988776655", openingDues: 1500 }
  ];

  const [suppliers, setSuppliers] = useState(dummySuppliers);
  const [filteredSuppliers, setFilteredSuppliers] = useState(dummySuppliers);

  const [cities, setCities] = useState([]);
  const [selectedCity, setSelectedCity] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const uniqueCities = [...new Set(dummySuppliers.map(s => s.city))];
    setCities(uniqueCities);
  }, []);

  useEffect(() => {
    let filtered = suppliers;

    if (selectedCity !== "All") {
      filtered = filtered.filter(s => s.city === selectedCity);
    }

    if (searchQuery) {
      filtered = filtered.filter(s =>
        s.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    setFilteredSuppliers(filtered);
  }, [selectedCity, searchQuery, suppliers]);

  const handleSidebarCollapse = collapsed => {
    setIsSidebarCollapsed(collapsed);
  };

  return (
    <>
      <Header />

      <div className="supplier-container">
        <Sidebar onCollapsedChange={handleSidebarCollapse} />

        <div className="supplier-main">
          <div className={`supplier-content ${isSidebarCollapsed ? "sidebar-collapsed" : ""}`}>

            {/* HEADER */}
            <div className="supplier-header">
              <div className="supplier-header-row">
                <h1 className="supplier-title">Suppliers</h1>

                <button className="supplier-new-btn">
                  <Link to="/new-supplier">New Supplier</Link>
                </button>
              </div>
            </div>

            {/* FILTERS */}
            <div className="supplier-filters-section">
              <div className="supplier-search-grid">

                <div className="supplier-search-group">
                  <label className="supplier-search-label">Search City</label>
                  <select
                    className="supplier-search-input"
                    value={selectedCity}
                    onChange={(e) => setSelectedCity(e.target.value)}
                  >
                    <option value="All">All</option>
                    {cities.map((city, i) => (
                      <option key={i} value={city}>{city}</option>
                    ))}
                  </select>
                </div>

                <div className="supplier-search-group">
                  <label className="supplier-search-label">Search Supplier</label>
                  <input
                    className="supplier-search-input"
                    placeholder="Search supplier name"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>

              </div>
            </div>

            {/* TABLE */}
            <div className="supplier-table-container">
              <div className="supplier-overflow-x-auto">

                <table className="supplier-table">
                  <thead>
                    <tr>
                      <th>Sr No.</th>
                      <th>Supplier Name</th>
                      <th>City</th>
                      <th>Mobile</th>
                      <th>Dues</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredSuppliers.map((supplier, index) => (
                      <tr key={supplier._id}>
                        <td>{index + 1}</td>
                        <td>{supplier.name}</td>
                        <td>{supplier.city}</td>
                        <td>{supplier.contact}</td>
                        <td>₹{supplier.openingDues}</td>

                        <td>
                          <div className="supplier-action-buttons-cell">

                            <button className="supplier-action-btn supplier-whatsapp-btn">
                              <FaWhatsapp />
                            </button>

                            <button className="supplier-action-btn supplier-print-btn">
                              <FaPrint />
                            </button>

                            <button className="supplier-action-btn supplier-edit-btn">
                              <FaEdit />
                            </button>

                            <button className="supplier-action-btn supplier-delete-btn">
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
        </div>
      </div>
    </>
  );
};

export default Supplier;