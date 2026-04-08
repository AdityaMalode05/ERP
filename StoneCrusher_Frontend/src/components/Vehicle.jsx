import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Sidebar from "./SideBar";
import Header from "./Header";
import "./css/Vehicle.css";
import { deleteVehicle, getRcBook, getVehicle, updateVehicle } from "../services/vehicle";
 
const Vehicle = () => {
  const [vehicles, setVehicles] = useState([]);
  const [filteredVehicles, setFilteredVehicles] = useState([]);
  const [cityFilter, setCityFilter] = useState("All");
  const [ownerShipFilter, setOwnerShipFilter] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [vehicleToDelete, setVehicleToDelete] = useState(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [rcBookFile, setRcBookFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const[itemPerPage,setItemsPerPage]=useState(5);
  const[goToPage,setGoToPage]=useState("")
 
  // RC Book modal state
  const [showRcBookModal, setShowRcBookModal] = useState(false);
  const [rcBookUrl, setRcBookUrl] = useState(null);
 
  const location = useLocation();
  const navigate = useNavigate();
  const itemsPerPage = itemPerPage;

  // Sidebar/header integration (match Quotation pattern)
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const handleSidebarCollapse = (collapsed) => {
    setIsSidebarCollapsed(collapsed);
    if (collapsed) {
      document.body.classList.add('sidebar-collapsed');
      document.body.classList.remove('sidebar-expanded');
    } else {
      document.body.classList.add('sidebar-expanded');
      document.body.classList.remove('sidebar-collapsed');
    }
  };

  // Page-scoped body class for targeted styling and cleanup
  useEffect(() => {
    document.body.classList.add('vehicle-page');
    return () => {
      document.body.classList.remove('vehicle-page', 'sidebar-collapsed', 'sidebar-expanded');
    };
  }, []);
 
  // Fetch vehicles
  const fetchVehicles = async () =>
    {
    try
    {
      setLoading(true);
      const vehiclesData = await getVehicle();
      const mapped = (vehiclesData.content || vehiclesData).map(v => ({ ...v, ownerShip: v.isReanted }));
      setVehicles(mapped);
      setError(null);
    }
    catch (err)
    {
      console.error("Error fetching vehicles:", err);
      setError("Failed to load vehicles. Please try again.");
    }
     finally
     {
      setLoading(false);
    }
  };
 
  useEffect(() =>
    {
    if (location.state?.refresh)
      {
      fetchVehicles();
      navigate(location.pathname, { replace: true, state: {} });
    }
    else
    {
      fetchVehicles();
    }
  }, [location.state]);

  
// Custom pagination
   const handleItemsPerPageChange = (e) => {
    setItemsPerPage(Number(e.target.value));
    setCurrentPage(1); // reset to first page
  };
 
  

  // Filter vehicles
  useEffect(() =>
    {
    let data = [...vehicles];
    if (cityFilter !== "All") data = data.filter(v => v.city === cityFilter);
    if (ownerShipFilter !== "All") data = data.filter(v => v.ownerShip === ownerShipFilter);
    if (searchTerm.trim())
      {
      const lowerSearch = searchTerm.toLowerCase();
      data = data.filter(v =>
        (v.vehicleNumber || '').toLowerCase().includes(lowerSearch) ||
        (v.ownerName || '').toLowerCase().includes(lowerSearch)
      );
    }
    setFilteredVehicles(data);
    setCurrentPage(1);
  }, [vehicles, cityFilter, ownerShipFilter, searchTerm]);
 
  // RC Book preview in popup
  const handleRcBookPreview = async (id) =>
    {
    if (!id) return alert("Invalid Vehicle ID for RC Book");
    try
    {
      const blobUrl = await getRcBook(id);
      setRcBookUrl(blobUrl);
      setShowRcBookModal(true);
    }
    catch (err)
    {
      console.error("Error loading RC Book:", err);
      alert("Failed to open RC Book.");
    }
  };
 
  // Delete
  const handleDeleteClick = (id) =>
    {
    setVehicleToDelete(id);
    setShowModal(true);
  };
 
  const handleDelete = async () =>
    {
    try
    {
      await deleteVehicle(vehicleToDelete);
      setShowSuccessModal(true);
      fetchVehicles();
      setShowModal(false);
      setTimeout(() => setShowSuccessModal(false), 2000);
    }
    catch (err)
    {
      console.error("Detailed delete error:", err);
      alert(err.message || "Failed to delete vehicle.");
      setShowModal(false);
    }
  };
 
  // Edit
  const handleEditClick = (vehicle) =>
    {
    setSelectedVehicle(vehicle);
    setShowEditModal(true);
  };
 
  const handleEditClose = () =>
    {
    setShowEditModal(false);
    setSelectedVehicle(null);
    setRcBookFile(null);
  };
 
  const handleInputChange = (e) =>
    {
    const { name, value } = e.target;
    setSelectedVehicle(prev => ({ ...prev, [name]: value }));
  };
 
  const handleOwnershipChange = (e) =>
    {
    const value = e.target.value;
    setSelectedVehicle(prev => ({ ...prev, ownerShip: value, isReanted: value === "Rented" }));
  };
 
  const handleRcBookChange = (e) =>
    {
    setRcBookFile(e.target.files[0]);
  };
 
  const handleSaveChanges = async () =>
    {
    try
    {
      if (!selectedVehicle.vehicleNumber || !selectedVehicle.ownerName)
        {
        alert("Vehicle number and owner name are required");
        return;
      }
 
      const formData = new FormData();
      Object.entries(selectedVehicle).forEach(([key, value]) => formData.append(key, value || ""));
      if (rcBookFile) formData.append('rcBook', rcBookFile);
 
      await updateVehicle(selectedVehicle.id, formData);
      await fetchVehicles();
      handleEditClose();
      alert("Vehicle updated successfully!");
    }
    catch (error) {
      console.error("Detailed update error:", error);
      alert(`Failed to update vehicle: ${error.response?.data || error.message}`);
    }
  };
 
  const handleClearFilters = () => {
    setCityFilter("All");
    setOwnerShipFilter("All");
    setSearchTerm("");
  };
 
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentVehicles = filteredVehicles.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredVehicles.length / itemsPerPage);
  const paginate = (page) => page >= 1 && page <= totalPages && setCurrentPage(page);
 
  const getPageNumbers = () => {
    const pages = [];
    const maxPages = 5;
    if (totalPages <= maxPages) for (let i = 1; i <= totalPages; i++) pages.push(i);
    else if (currentPage <= 3) pages.push(1,2,3,4,'...',totalPages);
    else if (currentPage > totalPages - 3) pages.push(1,'...',totalPages-3,totalPages-2,totalPages-1,totalPages);
    else pages.push(1,'...',currentPage-1,currentPage,currentPage+1,'...',totalPages);
    return pages;
  };

  // Go to page
    const handleGoToPage = () => {
  const pageNumber = parseInt(goToPage, 10);
  if (pageNumber >= 1 && pageNumber <= totalPages) {
    setCurrentPage(pageNumber);
  } else {
    alert(`Enter a number between 1 and ${totalPages}`);
  }
};
 
  const uniqueCities = ["All", "Pune", "Mumbai", "Nashik", "Nagpur", "Satara"];
 
  return (
    <>
      <Header />
      <div className="vehicle-container">
        {/* Match Quotation layout: Sidebar first, then main/content */}
        <Sidebar onCollapsedChange={handleSidebarCollapse} />
        <div className="vehicle-main">
          <div className={`vehicle-content ${isSidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
      {/* Delete Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-box">
            <h3>Confirm Delete</h3>
            <p>Are you sure you want to delete this vehicle?</p>
            <div className="modal-actions">
              <button onClick={() => setShowModal(false)} className="btn-cancel">Cancel</button>
              <button onClick={handleDelete} className="btn-delete">Delete</button>
            </div>
          </div>
        </div>
      )}
 
      {/* Success Modal */}
      {showSuccessModal && (
        <div className="modal-overlay">
          <div className="modal-box">
            <div className="success-icon">✓</div>
            <h3>Success!</h3>
            <p>Vehicle deleted successfully.</p>
            <button onClick={() => setShowSuccessModal(false)} className="btn-primary">OK</button>
          </div>
        </div>
      )}
 
     {/* Edit Modal */}
{showEditModal && selectedVehicle && (
  <div className="modal-overlay">
    <div className="modal-box edit-modal">
      <button className="close-btn" onClick={handleEditClose}>✕</button>
      <h3>Edit Vehicle</h3>
 
      <div className="edit-form">
        {/* Row 1 */}
        <div className="form-row">
          <div className="form-group">
            <label>Vehicle Number</label>
            <input type="text" name="vehicleNumber" value={selectedVehicle.vehicleNumber} disabled />
          </div>
          <div className="form-group">
            <label>Owner Name</label>
            <input type="text" name="ownerName" value={selectedVehicle.ownerName || ''} onChange={handleInputChange} />
          </div>
        </div>
 
        {/* Row 2 */}
        <div className="form-row">
          <div className="form-group">
            <label>Contact</label>
            <input type="text" name="contact" value={selectedVehicle.contact || ''} onChange={handleInputChange} />
          </div>
          <div className="form-group">
            <label>Model Year</label>
            <input type="text" name="modelOfYear" value={selectedVehicle.modelOfYear || ''} onChange={handleInputChange} />
          </div>
        </div>
 
        {/* Row 3 */}
        <div className="form-row">
          <div className="form-group">
            <label>Vehicle Weight</label>
            <input type="text" name="vehicleWeight" value={selectedVehicle.vehicleWeight || ''} onChange={handleInputChange} />
          </div>
          <div className="form-group">
            <label>Vehicle Capacity</label>
            <input type="text" name="vehicleCapacity" value={selectedVehicle.vehicleCapacity || ''} onChange={handleInputChange} />
          </div>
        </div>
 
        {/* Row 4 — Newly Added */}
        <div className="form-row">
          <div className="form-group">
            <label>Vehicle Length</label>
            <input type="text" name="vehicleLength" value={selectedVehicle.vehicleLength || ''} disabled />
          </div>
          <div className="form-group">
            <label>Vehicle Width</label>
            <input type="text" name="vehicleWidth" value={selectedVehicle.vehicleWidth || ''} disabled />
          </div>
        </div>
 
        {/* Row 5 — Newly Added */}
        <div className="form-row">
          <div className="form-group">
            <label>Vehicle Height</label>
            <input type="text" name="vehicleHeight" value={selectedVehicle.vehicleHeight || ''} disabled />
          </div>
          <div className="form-group">
            <label>Ownership</label>
            <select name="ownerShip" value={selectedVehicle.ownerShip || 'Owned'} onChange={handleOwnershipChange}>
              <option value="Owned">Owned</option>
              <option value="Rented">Rented</option>
            </select>
          </div>
        </div>
 
        {/* Row 6 */}
        <div className="form-row">
          <div className="form-group">
            <label>RC Book</label>
            <input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={handleRcBookChange} />
            <small>Leave blank to keep existing file</small>
          </div>
        </div>
      </div>
 
      {/* Footer Buttons */}
      <div className="modal-actions">
        <button onClick={handleEditClose} className="btn-cancel">Cancel</button>
        <button onClick={handleSaveChanges} className="btn-primary">Save Changes</button>
      </div>
    </div>
  </div>
)}
 
 
      {/* RC Book Modal */}
      {showRcBookModal && rcBookUrl && (
        <div className="modal-overlay">
          <div className="modal-box rcbook-modal">
            <button className="close-btn" onClick={() => setShowRcBookModal(false)}>✕</button>
            <h3>RC Book Preview</h3>
            <iframe src={rcBookUrl} width="100%" height="500px" title="RC Book" style={{ border: "none" }}></iframe>
          </div>
        </div>
      )}
 
      {/* Header (page title) */}
      <div className="vehicle-header">
        <h1>Vehicles</h1>
        <Link to="/add-vehicle">
          <button className="btn-add">Add Vehicle</button>
        </Link>
      </div>
 
      {/* Filters */}
      <div className="filters-section">
        {/* <div className="filter-group">
          <label>City</label>
          <select value={cityFilter} onChange={e => setCityFilter(e.target.value)} className="filter-select">
            {uniqueCities.map(city => <option key={city} value={city}>{city}</option>)}
          </select>
        </div> */}
        

        <div className="filter-group">
          <label>Ownership</label>
          <select value={ownerShipFilter} onChange={e => setOwnerShipFilter(e.target.value)} className="filter-select">
            <option value="All">All</option>
            <option value="Owned">Owned</option>
            <option value="Rented">Rented</option>
          </select>
        </div>

         <div div className="search-group">
          <label>Search Vehicle</label>
           <div className="search-wrapper">
           <span className="search-icon">🔍</span>
          <input type="text" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} placeholder="Search by vehicle number or owner name" className="search-input" />
        </div>
        </div>
        
        <div className="filter-actions">
          <button onClick={handleClearFilters} className="btn-clear">Clear</button>
        </div>

        </div>
        <div className="custom-page">
          <label>Custom pagination</label>
          <select value={ itemPerPage} onChange={handleItemsPerPageChange} className="custom-select">
            <option >Select</option>
            <option value="5">5</option>
            <option value="10">10</option>
            <option value="15">15</option>
             <option value="20">20</option>
          </select>
        </div>
       
      {/* </div> */}
 
      {/* Table */}
      {loading ? <div className="loading">Loading vehicles...</div> :
       error ? <div className="error">{error} <button onClick={fetchVehicles} className="btn-retry">Retry</button></div> :
       <>
        <div className="table-container">
          <table className="vehicle-table" cellPadding="0" cellSpacing="0">
            <thead>
              <tr>
                <th>Sr No.</th>
                <th>Vehicle No.</th>
                <th>Owner</th>
                <th>Rented/Owned</th>
                <th>Model Year</th>
                <th>Vehicle Weight</th>
                <th>Vehicle Capacity</th>
                <th>RC Book</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {currentVehicles.length > 0 ? currentVehicles.map((v,i) => (
                <tr key={v.id}>
                  <td>{indexOfFirstItem + i + 1}</td>
                  <td>{v.vehicleNumber}</td>
                  <td>{v.ownerName}</td>
                  <td>{v.isReanted}</td>
                  <td>{v.modelOfYear}</td>
                  <td>{v.vehicleWeight}</td>
                  <td>{v.vehicleCapacity}</td>
                  <td>
                    <button className="btn-icon" onClick={() => handleRcBookPreview(v.id)} title="View RC Book">👁️</button>
                  </td>
                  <td>
                    <button className="btn-icon btn-edit" onClick={() => handleEditClick(v)} title="Edit Vehicle">✏️</button>
                    <button className="btn-icon btn-delete-icon" onClick={() => handleDeleteClick(v.id)} title="Delete Vehicle">🗑️</button>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={9} className="no-data">No vehicles found matching your criteria</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
 
        {/* Pagination */}
        {totalPages > 1 && (
          <div className="pagination-wrapper">
         
             <div className="Go-to-page">
              <label >Go to page</label>
              <div style={{ position: "relative" }}>
              <input type="text" min="1" max="totalPages" value={goToPage} onChange={(e)=>setGoToPage(e.target.value)} className="gotoinput" /> 
               <button onClick={handleGoToPage} className="go">Go</button>
                </div>         
            </div>
             <div className="pagination">
            <button onClick={() => paginate(1)} disabled={currentPage === 1} className="page-btn">«</button>
            <button onClick={() => paginate(currentPage-1)} disabled={currentPage === 1} className="page-btn">‹</button>
            {getPageNumbers().map((p, idx) => typeof p === 'number' ? (
              <button key={idx} className={`page-btn ${currentPage===p?'active':''}`} onClick={()=>paginate(p)}>{p}</button>
            ) : <span key={idx} className="page-ellipsis">{p}</span>)}
            <button onClick={() => paginate(currentPage+1)} disabled={currentPage===totalPages} className="page-btn">›</button>
            <button onClick={() => paginate(totalPages)} disabled={currentPage===totalPages} className="page-btn">»</button>
            </div>

           
          </div>
        )}
       </>
      }
 
          </div>
        </div>
      </div>
    </>
  );
};
 
export default Vehicle;