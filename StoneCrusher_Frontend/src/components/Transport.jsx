import React, { useState, useEffect } from "react";
import "./css/dashboard.css";
import "./css/Transport.css";
import Sidebar from "./SideBar";
import Header from "./Header";
import { Link } from "react-router-dom";
import { FaTrash, FaEdit, FaSearch } from "react-icons/fa";

const Transport = () => {
  // Sidebar collapsed state for layout
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [owners, setOwners] = useState([
    {
      id: 1,
      name: "Yash",
      city: "Pune",
      mobile: "000-000-0000",
      vehicleNumber: "View Vehicle",
      dues: 300,
    },
    {
      id: 2,
      name: "Adkosh",
      city: "Nagpur",
      mobile: "000-000-0000",
      vehicleNumber: "View Vehicle",
      dues: 3000,
    },
    {
      id: 3,
      name: "Vishal",
      city: "Pune",
      mobile: "000-000-0000",
      vehicleNumber: "View Vehicle",
      dues: 6656,
    },
  ]);

  const [selectedCity, setSelectedCity] = useState("All");
  const [purchaseToDelete, setPurchaseToDelete] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showNewVehicleModal, setShowNewVehicleModal] = useState(false);
  const [cities, setCities] = useState([]);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10); // Number of items per page

  useEffect(() => {
    const uniqueCities = ["All", ...new Set(owners.map(owner => owner.city))];
    setCities(uniqueCities);
  }, [owners]);

  const filteredOwners = owners.filter(owner => {
    const matchesCity = selectedCity === "All" || owner.city === selectedCity;
    const matchesSearch = owner.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCity && matchesSearch;
  });

  // Pagination logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentOwners = filteredOwners.slice(indexOfFirstItem, indexOfLastItem);

  // Change page
  const paginate = pageNumber => setCurrentPage(pageNumber);

  const handleSearchChange = e => {
    setSearchQuery(e.target.value);
    setCurrentPage(1); // Reset to first page on search
  };

  const handleCityChange = e => {
    setSelectedCity(e.target.value);
    setCurrentPage(1); // Reset to first page on city change
  };

  const handleDeleteClick = id => {
    setPurchaseToDelete(id);
    setShowDeleteModal(true);
  };

  const confirmDelete = () => {
    setOwners(owners.filter(owner => owner.id !== purchaseToDelete));
    setShowDeleteModal(false);
  };

  const cancelDelete = () => {
    setShowDeleteModal(false);
  };

  const handleNewVehicleClick = () => {
    setShowNewVehicleModal(true);
  };

  const closeNewVehicleModal = () => {
    setShowNewVehicleModal(false);
  };

  // Sidebar integration (collapse/expand)
  const handleSidebarCollapse = (collapsed) => {
    setIsSidebarCollapsed(collapsed);
    if (collapsed) {
      document.body.classList.add("sidebar-collapsed");
      document.body.classList.remove("sidebar-expanded");
    } else {
      document.body.classList.add("sidebar-expanded");
      document.body.classList.remove("sidebar-collapsed");
    }
  };

  useEffect(() => () => {
    document.body.classList.remove("sidebar-collapsed", "sidebar-expanded");
  }, []);

  return (
    <div className="transport-container">
      <Header />
      <div className="transport-main">
        <Sidebar onCollapsedChange={handleSidebarCollapse} />
        <div className={`transport-content ${isSidebarCollapsed ? "sidebar-collapsed" : ""}`}>
          {/* Header Card */}
          <div className="transport-header-card">
            <div className="transport-header-row">
              <h1 className="transport-title">Transport</h1>
              <div className="transport-actions">
                <Link to="/new-owner" className="transport-link">
                  <button type="button" className="transport-new-btn">New Owner</button>
                </Link>
                <button type="button" className="transport-new-btn" onClick={handleNewVehicleClick}>New Vehicle</button>
              </div>
            </div>

            {/* Filters */}
            <div className="transport-filters-row">
              <div className="transport-filter">
                <label className="transport-label">Search City</label>
                <select className="transport-select" value={selectedCity} onChange={handleCityChange}>
                  <option value="All">All</option>
                  {cities.length > 0 ? (
                    cities.map((c, index) => (
                      <option key={index} value={c}>
                        {c}
                      </option>
                    ))
                  ) : (
                    <option value="">Loading cities...</option>
                  )}
                </select>
              </div>
              <div className="transport-filter transport-filter--search">
                <label className="transport-label">Search Owner</label>
                <div className="transport-search-wrap">
                  <FaSearch className="transport-search-icon" />
                  <input
                    className="transport-search-input"
                    type="text"
                    placeholder="Enter owner name"
                    value={searchQuery}
                    onChange={handleSearchChange}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Owners Table */}
          <div className="transport-table-container">
            <div className="transport-overflow-x-auto">
            <table className="transport-table">
              <thead>
                <tr>
                  <th>Sr No.</th>
                  <th>Owner Name</th>
                  <th>City</th>
                  <th>Mobile No.</th>
                  <th>Vehicle Number</th>
                  <th>Dues</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {currentOwners.length > 0 ? (
                  currentOwners.map((owner, index) => (
                    <tr key={owner.id}>
                      <td>{indexOfFirstItem + index + 1}</td>
                      <td>{owner.name}</td>
                      <td>{owner.city}</td>
                      <td>{owner.mobile}</td>
                      <td>{owner.vehicleNumber}</td>
                      <td>{owner.dues}</td>
                      <td>
                        <button
                          className="transport-action-btn transport-delete-btn"
                          onClick={() => handleDeleteClick(owner.id)}
                          title="Delete"
                        >
                          <FaTrash />
                        </button>
                        <Link to={`/edit-purchase/${owner.id}`} className="transport-action-link">
                          <button className="transport-action-btn transport-edit-btn" title="Edit">
                            <FaEdit />
                          </button>
                        </Link>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" style={{ textAlign: "center", padding: "10px" }}>
                      No results found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
            </div>

            {/* Pagination Controls */}
            {filteredOwners.length > itemsPerPage && (
              <div className="pagination">
                <button onClick={() => paginate(currentPage - 1)} disabled={currentPage === 1}>
                  Previous
                </button>
                <span>
                  Page {currentPage} of {Math.ceil(filteredOwners.length / itemsPerPage)}
                </span>
                <button
                  onClick={() => paginate(currentPage + 1)}
                  disabled={currentPage === Math.ceil(filteredOwners.length / itemsPerPage)}
                >
                  Next
                </button>
              </div>
            )}
          </div>

          {/* Delete Confirmation Modal */}
          {showDeleteModal && (
            <div className="modal-overlay transport-modal-overlay">
              <div className="modal transport-modal">
                <h3>Are you sure you want to delete this owner?</h3>
                <div className="modal-buttons transport-modal-buttons">
                  <button className="transport-danger" onClick={confirmDelete}>Yes</button>
                  <button className="transport-secondary" onClick={cancelDelete}>No</button>
                </div>
              </div>
            </div>
          )}

          {/* New Vehicle Modal */}
          {showNewVehicleModal && (
            <div className="transport-overlay">
              <div className="transport-modal-card">
                <h3>New Vehicle</h3>
                <form>
                  <div className="transport-form-group">
                    <label>Owner Name</label>
                    <input className="transport-search-input" type="text" placeholder="Enter owner name" />
                  </div>
                  <div className="transport-form-group">
                    <label>Vehicle</label>
                    <input className="transport-search-input" type="text" placeholder="Enter vehicle details" />
                  </div>
                  <div className="transport-modal-actions">
                    <button type="button" className="transport-primary">Save</button>
                    <button type="button" className="transport-secondary" onClick={closeNewVehicleModal}>
                      Close
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Transport;
