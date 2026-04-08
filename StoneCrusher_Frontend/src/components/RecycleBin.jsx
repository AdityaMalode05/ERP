import React, { useState, useEffect } from "react";
import "./css/dashboard.css";
import "./css/RecycleBin.css";
import Sidebar from "./SideBar";
import Header from "./Header";
import { Link } from "react-router-dom";
import { FaEye, FaEdit, FaTrash, FaSearch } from "react-icons/fa";

const RecycleBin = () => {

  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const tableData = [
    {
      id: 1,
      supplier: "John Traders",
      city: "New York",
      mobile: "9876543210",
      vehicle: "XYZ-1234",
      dues: "$200",
    },
    {
      id: 2,
      supplier: "ABC Suppliers",
      city: "Los Angeles",
      mobile: "9123456789",
      vehicle: "LMN-5678",
      dues: "$500",
    },
    {
      id: 3,
      supplier: "Speed Logistics",
      city: "Chicago",
      mobile: "9012345678",
      vehicle: "OPQ-9101",
      dues: "$300",
    },
  ];

  const [purchaseToDelete, setPurchaseToDelete] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);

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

  const filteredData = tableData.filter(row =>
    row.supplier.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredData.slice(indexOfFirstItem, indexOfLastItem);

  const paginate = num => setCurrentPage(num);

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
    <div className="recycle-container">
      <Header />

      <div className="recycle-main">
        <Sidebar onCollapsedChange={handleSidebarCollapse} />

        <div className={`recycle-content ${isSidebarCollapsed ? "sidebar-collapsed" : ""}`}>

          {/* HEADER CARD */}

          <div className="recycle-header-card">

            <div className="recycle-header-row">
              <h1 className="recycle-title">Recycle Bin</h1>
            </div>

            {/* FILTERS */}

            <div className="recycle-filters-row">

              <div className="recycle-filter">
                <label className="recycle-label">Select Report Type</label>
                <select className="recycle-select">
                  <option>All</option>
                  <option>Supplier</option>
                  <option>City</option>
                </select>
              </div>

              <div className="recycle-filter">
                <label className="recycle-label">From</label>
                <input type="date" className="recycle-input"/>
              </div>

              <div className="recycle-filter">
                <label className="recycle-label">To</label>
                <input type="date" className="recycle-input"/>
              </div>

              <div className="recycle-filter recycle-filter--search">
                <label className="recycle-label">Search Supplier</label>

                <div className="recycle-search-wrap">
                  <FaSearch className="recycle-search-icon"/>

                  <input
                    type="text"
                    className="recycle-search-input"
                    placeholder="Search Supplier"
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>

            </div>
          </div>


          {/* TABLE */}

          <div className="recycle-table-container">

            <div className="recycle-overflow-x-auto">

              <table className="recycle-table">

                <thead>
                  <tr>
                    <th>Sr No.</th>
                    <th>Supplier Name</th>
                    <th>City</th>
                    <th>Mobile No.</th>
                    <th>Vehicle Number</th>
                    <th>Dues</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>

                  {currentItems.map((row,index)=>(
                    <tr key={index}>
                      <td>{indexOfFirstItem + index + 1}</td>
                      <td>{row.supplier}</td>
                      <td>{row.city}</td>
                      <td>{row.mobile}</td>

                      <td>
                        <FaEye style={{marginRight:"6px"}}/>
                        View Vehicle
                      </td>

                      <td>{row.dues}</td>

                      <td>
                        <button
                          className="recycle-action-btn recycle-delete-btn"
                          onClick={()=>handleDeleteClick(row.id)}
                        >
                          <FaTrash/>
                        </button>

                        <Link to={`/edit-purchase/${row.id}`}>
                          <button className="recycle-action-btn recycle-edit-btn">
                            <FaEdit/>
                          </button>
                        </Link>
                      </td>

                    </tr>
                  ))}

                </tbody>

              </table>

            </div>


            {/* PAGINATION */}

            {filteredData.length > itemsPerPage && (
              <div className="pagination">

                <button
                  onClick={()=>paginate(currentPage-1)}
                  disabled={currentPage===1}
                >
                  Previous
                </button>

                <span>
                  Page {currentPage} of {Math.ceil(filteredData.length/itemsPerPage)}
                </span>

                <button
                  onClick={()=>paginate(currentPage+1)}
                  disabled={currentPage===Math.ceil(filteredData.length/itemsPerPage)}
                >
                  Next
                </button>

              </div>
            )}

          </div>

        </div>
      </div>

      {/* DELETE MODAL */}

      {showDeleteModal && (
        <div className="modal-overlay recycle-modal-overlay">

          <div className="modal recycle-modal">

            <h3>Are you sure you want to delete this record?</h3>

            <div className="recycle-modal-buttons">

              <button className="recycle-danger" onClick={confirmDelete}>
                Yes
              </button>

              <button className="recycle-secondary" onClick={cancelDelete}>
                No
              </button>

            </div>

          </div>

        </div>
      )}

    </div>
  );
};

export default RecycleBin;