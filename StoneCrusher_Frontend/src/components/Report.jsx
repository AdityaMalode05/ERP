import React, { useState, useEffect } from "react";
import "./css/dashboard.css";
import "./css/Report.css";
import Sidebar from "./SideBar";
import Header from "./Header";
import { Link } from "react-router-dom";
import { FaEdit, FaTrash, FaSearch } from "react-icons/fa";

const Report = () => {

  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const [filters, setFilters] = useState({
    reportType: "All",
    supplierMaterial: "Supplier Wise",
    fromDate: "",
    toDate: "",
    searchCustomer: "",
  });

  const [purchaseToDelete, setPurchaseToDelete] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const handleFilterChange = e => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const handleDeleteClick = id => {
    setPurchaseToDelete(id);
    setShowDeleteModal(true);
  };

  const confirmDelete = () => {
    setShowDeleteModal(false);
  };

  const cancelDelete = () => {
    setShowDeleteModal(false);
  };

  const dummyData = [
    { id: 1, owner: "Yash", city: "Pune", mobile: "000-000-0000", details: 300 },
    { id: 2, owner: "Aakash", city: "Nagpur", mobile: "000-000-0000", details: 3000 },
    { id: 3, owner: "Vishal", city: "Pune", mobile: "000-000-0000", details: 6656 },
  ];

  const handleSidebarCollapse = collapsed => {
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
    <div className="report-container">
      <Header />

      <div className="report-main">
        <Sidebar onCollapsedChange={handleSidebarCollapse} />

        <div className={`report-content ${isSidebarCollapsed ? "sidebar-collapsed" : ""}`}>

          {/* HEADER CARD */}

          <div className="report-header-card">

            <div className="report-header-row">
              <h1 className="report-title">Reports</h1>

              <button className="report-download-btn">
                Download
              </button>
            </div>


            {/* FILTERS */}

            <div className="report-filters-row">

              <div className="report-filter">
                <label className="report-label">Report Type</label>

                <select
                  name="reportType"
                  value={filters.reportType}
                  onChange={handleFilterChange}
                  className="report-select"
                >
                  <option value="All">All</option>
                  <option value="Supplier Wise">Supplier Wise</option>
                </select>
              </div>

              <div className="report-filter">
                <label className="report-label">Supplier / Material</label>

                <select
                  name="supplierMaterial"
                  value={filters.supplierMaterial}
                  onChange={handleFilterChange}
                  className="report-select"
                >
                  <option value="Supplier Wise">Supplier Wise</option>
                </select>
              </div>

              <div className="report-filter">
                <label className="report-label">From</label>

                <input
                  type="date"
                  name="fromDate"
                  value={filters.fromDate}
                  onChange={handleFilterChange}
                  className="report-input"
                />
              </div>

              <div className="report-filter">
                <label className="report-label">To</label>

                <input
                  type="date"
                  name="toDate"
                  value={filters.toDate}
                  onChange={handleFilterChange}
                  className="report-input"
                />
              </div>

              <div className="report-filter report-filter--search">

                <label className="report-label">Search Customer</label>

                <div className="report-search-wrap">
                  <FaSearch className="report-search-icon" />

                  <input
                    type="text"
                    name="searchCustomer"
                    value={filters.searchCustomer}
                    onChange={handleFilterChange}
                    placeholder="Search customer"
                    className="report-search-input"
                  />
                </div>

              </div>

            </div>

          </div>


          {/* TABLE */}

          <div className="report-table-container">

            <div className="report-overflow-x-auto">

              <table className="report-table">

                <thead>
                  <tr>
                    <th>Sr No.</th>
                    <th>Owner Name</th>
                    <th>City</th>
                    <th>Mobile No.</th>
                    <th>Vehicle Number</th>
                    <th>Details</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>

                  {dummyData.map((item,index)=>(
                    <tr key={item.id}>

                      <td>{index+1}</td>
                      <td>{item.owner}</td>
                      <td>{item.city}</td>
                      <td>{item.mobile}</td>

                      <td>View Vehicle</td>

                      <td>{item.details}</td>

                      <td>

                        <button
                          className="report-action-btn report-delete-btn"
                          onClick={()=>handleDeleteClick(item.id)}
                        >
                          <FaTrash/>
                        </button>

                        <Link to={`/edit-purchase/${item.id}`}>
                          <button className="report-action-btn report-edit-btn">
                            <FaEdit/>
                          </button>
                        </Link>

                      </td>

                    </tr>
                  ))}

                </tbody>

              </table>

            </div>

          </div>

        </div>
      </div>


      {/* DELETE MODAL */}

      {showDeleteModal && (
        <div className="modal-overlay report-modal-overlay">

          <div className="modal report-modal">

            <h3>Are you sure you want to delete this record?</h3>

            <div className="report-modal-buttons">

              <button className="report-danger" onClick={confirmDelete}>
                Yes
              </button>

              <button className="report-secondary" onClick={cancelDelete}>
                No
              </button>

            </div>

          </div>

        </div>
      )}

    </div>
  );
};

export default Report;