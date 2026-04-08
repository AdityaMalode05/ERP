import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Header from "./Header";
import Sidebar from "./SideBar";
import "./css/dashboard.css";
import "./css/maintenance.css";
import "./css/pagination.css";
import { FaEdit, FaTrash, FaSearch } from "react-icons/fa";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const Maintenance = () => {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const [vendors, setVendors] = useState([]);
  const [filteredVendors, setFilteredVendors] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [cities, setCities] = useState([]);
  const [selectedCity, setSelectedCity] = useState("All");

  const [vendorToDelete, setVendorToDelete] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const [showEditVendorModal, setShowEditVendorModal] = useState(false);
  const [vendorToEdit, setVendorToEdit] = useState(null);

  const vendorPerPage = 10;

  const dummyVendors = [
    { _id: "6351", Name: "Vendor 1", City: "City 1", Mobile: "1234567890", Duse: "Duse 1" },
    { _id: "6401", Name: "Vendor 2", City: "City 2", Mobile: "9876543210", Duse: "Duse 2" },
    { _id: "6451", Name: "Vendor 3", City: "City 3", Mobile: "1122334455", Duse: "Duse 3" },
  ];

  const fetchVendors = () => {
    setVendors(dummyVendors);
    setFilteredVendors(dummyVendors);
    const uniqueCities = ["All", ...new Set(dummyVendors.map(v => v.City))];
    setCities(uniqueCities);
  };

  useEffect(() => {
    fetchVendors();
  }, []);

  useEffect(() => {
    const filtered = vendors.filter(v =>
      v.Name.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredVendors(filtered);
    setCurrentPage(1);
  }, [searchQuery, vendors]);

  const handleDeleteClick = id => {
    setVendorToDelete(id);
    setShowModal(true);
  };

  const handleDelete = () => {
    const updated = vendors.filter(v => v._id !== vendorToDelete);
    setVendors(updated);
    setFilteredVendors(updated);
    setShowModal(false);
    toast.success("Vendor deleted successfully!");
  };

  const handleEditClick = vendor => {
    setVendorToEdit(vendor);
    setShowEditVendorModal(true);
  };

  const indexOfLast = currentPage * vendorPerPage;
  const indexOfFirst = indexOfLast - vendorPerPage;
  const currentVendors = filteredVendors.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(filteredVendors.length / vendorPerPage);

  const paginate = page => {
    if (page >= 1 && page <= totalPages) setCurrentPage(page);
  };

  const handleSidebarCollapse = collapsed => {
    setIsSidebarCollapsed(collapsed);
  };

  return (
    <div className="maintenance-container">
      <Header />

      <div className="maintenance-main">
        <Sidebar onCollapsedChange={handleSidebarCollapse} />

        <ToastContainer position="top-right" autoClose={3000} />

        <div className={`maintenance-content ${isSidebarCollapsed ? "sidebar-collapsed" : ""}`}>

          {/* Header Card */}
          <div className="maintenance-header-card">

            <div className="maintenance-header-row">
              <h1 className="maintenance-title">Maintenance</h1>

              <div className="maintenance-actions">
                <Link to="/add-vendor">
                  <button className="maintenance-new-btn">New Vendor</button>
                </Link>

                <Link to="/Show-Maintenance">
                  <button className="maintenance-new-btn">Show Maintenance</button>
                </Link>
              </div>
            </div>

            {/* Filters */}
            <div className="maintenance-filters-row">

              <div className="maintenance-filter">
                <label className="maintenance-label">Search City</label>
                <select
                  className="maintenance-select"
                  value={selectedCity}
                  onChange={e => setSelectedCity(e.target.value)}
                >
                  {cities.map((city, i) => (
                    <option key={i}>{city}</option>
                  ))}
                </select>
              </div>

              <div className="maintenance-filter">
                <label className="maintenance-label">Search Vendor</label>

                <div className="maintenance-search-wrap">
                  <FaSearch className="maintenance-search-icon" />

                  <input
                    className="maintenance-search-input"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Enter vendor name"
                  />
                </div>
              </div>

            </div>
          </div>

          {/* Table */}
          <div className="maintenance-table-container">

            <div className="maintenance-overflow-x-auto">
              <table className="maintenance-table">

                <thead>
                  <tr>
                    <th>Sr No.</th>
                    <th>Vendor</th>
                    <th>City</th>
                    <th>Mobile</th>
                    <th>Dues</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>

                  {currentVendors.map((vendor, index) => (
                    <tr key={vendor._id}>

                      <td>{indexOfFirst + index + 1}</td>
                      <td>{vendor.Name}</td>
                      <td>{vendor.City}</td>
                      <td>{vendor.Mobile}</td>
                      <td>{vendor.Duse}</td>

                      <td>
                        <button
                          className="maintenance-action-btn maintenance-edit-btn"
                          onClick={() => handleEditClick(vendor)}
                        >
                          <FaEdit />
                        </button>

                        <button
                          className="maintenance-action-btn maintenance-delete-btn"
                          onClick={() => handleDeleteClick(vendor._id)}
                        >
                          <FaTrash />
                        </button>
                      </td>

                    </tr>
                  ))}

                </tbody>
              </table>
            </div>

            {/* Pagination */}

            {totalPages > 1 && (
              <div className="pagination">

                <button onClick={() => paginate(currentPage - 1)} disabled={currentPage === 1}>
                  Previous
                </button>

                <span>
                  Page {currentPage} of {totalPages}
                </span>

                <button
                  onClick={() => paginate(currentPage + 1)}
                  disabled={currentPage === totalPages}
                >
                  Next
                </button>

              </div>
            )}

          </div>

          {/* Delete Modal */}

          {showModal && (
            <div className="modal-overlay maintenance-modal-overlay">

              <div className="modal maintenance-modal">

                <h3>Are you sure you want to delete this vendor?</h3>

                <div className="maintenance-modal-buttons">

                  <button className="maintenance-danger" onClick={handleDelete}>
                    Yes
                  </button>

                  <button className="maintenance-secondary" onClick={() => setShowModal(false)}>
                    No
                  </button>

                </div>

              </div>

            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default Maintenance;