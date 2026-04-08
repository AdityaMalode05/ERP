import React, { useEffect, useState } from "react";
import Header from "./Header";
import Sidebar from "./SideBar";
import "./css/dashboard.css";
import "./css/Material.css"; // material-specific styling mirrored from ViewSales
import "./css/profile-popup.css"; // reuse stylish, responsive profile popup styles
import "./css/Material-popup.css"; // scoped tweaks for Material add/edit popups
import "./css/pagination.css";
import { FaEdit, FaTrash } from "react-icons/fa";
import { HiOutlineCheckCircle } from "react-icons/hi";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  addMaterial,
  getMaterial,
  deleteMaterial,
  updateMaterial,
} from "../services/materials";

const Material = () => {
  // State variables
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [materials, setMaterials] = useState([]);
  const [filteredMaterials, setFilteredMaterials] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [Types, setTypes] = useState([]);
  const [selectedType, setSelectedType] = useState("All");
  const [showAddMaterialModal, setShowAddMaterialModal] = useState(false);
  const [name, setName] = useState("");
  const [type, setType] = useState("");
  const [rate, setRate] = useState("");
  const [unit, setUnit] = useState("");
  const [stock, setStock] = useState("");
  const [hsnCode, setHsnCode] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [materialToDelete, setMaterialToDelete] = useState(null);
  const [showEditMaterialModal, setShowEditMaterialModal] = useState(false);
  const [materialToEdit, setMaterialToEdit] = useState(null);

  const materialPerPage = 10;

  // Fetch materials from API
  const fetchMaterials = async () => {
    try {
      const materials = await getMaterial();
      if (!Array.isArray(materials)) {
        throw new Error("API did not return an array");
      }
      const formattedMaterials = materials.map((material) => ({
        ...material,
        codeWithName: `${material.materialCode} - ${material.name}`,
      }));
      setMaterials(formattedMaterials || []);
      setFilteredMaterials(formattedMaterials || []);
      const uniqueTypes = [
        ...new Set(materials.map((material) => material?.type).filter(Boolean)),
      ];
      setTypes(uniqueTypes.sort());
    } catch (error) {
      console.error("Error fetching materials:", error);
      toast.error("Failed to fetch materials");
    }
  };

  useEffect(() => {
    fetchMaterials();
  }, []);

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

  // Cleanup sidebar state classes on unmount (no page-specific body class needed)
  useEffect(() => {
    return () => {
      document.body.classList.remove("sidebar-collapsed", "sidebar-expanded");
    };
  }, []);

  // Filter materials based on search (name only) and type
  useEffect(() => {
    const filtered = materials.filter((material) => {
      const matchesSearch = material?.name
        ?.toString()
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
      const matchesType =
        selectedType === "All" || material?.type === selectedType;

      return matchesSearch && matchesType;
    });
    setFilteredMaterials(filtered);
    setCurrentPage(1);
  }, [searchQuery, materials, selectedType]);

  // Pagination calculations
  const indexOfLastMaterial = currentPage * materialPerPage;
  const indexOfFirstMaterial = indexOfLastMaterial - materialPerPage;
  const currentMaterials = filteredMaterials.slice(
    indexOfFirstMaterial,
    indexOfLastMaterial,
  );
  const totalPages = Math.ceil(filteredMaterials.length / materialPerPage);

  const paginate = (pageNumber) => {
    if (pageNumber >= 1 && pageNumber <= totalPages) {
      setCurrentPage(pageNumber);
    }
  };

  // Render page numbers for pagination
  const renderPageNumbers = () => {
    const pageNumbers = [];

    if (currentPage > 2) {
      pageNumbers.push(1);
      if (currentPage > 3) {
        pageNumbers.push("...");
      }
    }

    const startPage = Math.max(1, currentPage - 1);
    const endPage = Math.min(totalPages, currentPage + 1);

    for (let i = startPage; i <= endPage; i++) {
      pageNumbers.push(i);
    }

    if (currentPage < totalPages - 1) {
      if (currentPage < totalPages - 2) {
        pageNumbers.push("...");
      }
      pageNumbers.push(totalPages);
    }

    return pageNumbers.map((page, index) =>
      typeof page === "number" ? (
        <button
          key={index}
          className={`pagination-button ${currentPage === page ? "active-page" : ""}`}
          onClick={() => paginate(page)}
        >
          {page}
        </button>
      ) : (
        <span key={index} className="pagination-ellipsis">
          {page}
        </span>
      ),
    );
  };

  // hsn validation
  const validateHSNCode = (code) => {
    return /^\d{4,8}$/.test(code); // Basic validation for 4-8 digits
  };

  // Add new material with proper success handling
  const handleAdd = async () => {
    if (!name || !type || !rate || !stock || !unit || !hsnCode) {
      toast.error("Please fill all the fields");
      return;
    }

    // Add HSN code validation here
    if (hsnCode && !validateHSNCode(hsnCode)) {
      toast.error("Please enter a valid HSN code (4-8 digits)");
      return;
    }

    const newMaterial = {
      name: name,
      type: type,
      rate: parseFloat(rate),
      stock: parseInt(stock, 10),
      unit: unit,
      hsnCode: hsnCode,
    };

    try {
      const response = await addMaterial(newMaterial);

      // Refresh the material list
      await fetchMaterials();

      // Clear form fields
      setName("");
      setType("");
      setRate("");
      setStock("");
      setUnit("");
      setHsnCode("");

      // Close modal
      setShowAddMaterialModal(false);

      // Show success notification
      toast.success("Material added successfully!", {
        position: "top-right",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
      });

      // Success toast already shown; no extra success modal
    } catch (error) {
      console.error("Error adding material:", error);
      toast.error("Failed to add material", {
        position: "top-right",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
      });
    }
  };

  // Delete material by name functionality
  const handleDeleteClick = (materialName) => {
    setMaterialToDelete(materialName);
    setShowModal(true);
  };

  const handleDelete = async () => {
    if (!materialToDelete) {
      toast.error("No material selected for deletion");
      return;
    }

    try {
      // First delete from the backend by name
      await deleteMaterial(materialToDelete);

      // Then update the frontend state
      const updatedMaterials = materials.filter(
        (material) => material.name !== materialToDelete,
      );

      setMaterials(updatedMaterials);
      setFilteredMaterials(updatedMaterials);

      // Close the confirmation modal
      setShowModal(false);

      toast.success(`Material "${materialToDelete}" deleted successfully!`, {
        position: "top-right",
        autoClose: 3000,
      });

      // Reset the material to delete after successful deletion
      setMaterialToDelete(null);
    } catch (error) {
      console.error("Delete error:", error);

      // Handle specific error cases
      if (
        error.response?.data?.includes("foreign key constraint") ||
        error.message?.includes("foreign key constraint")
      ) {
        toast.error(
          `Cannot delete "${materialToDelete}": It's being used in other records.`,
          {
            position: "top-right",
            autoClose: 5000,
          },
        );
      } else if (error.response?.status === 404) {
        toast.warning(`Material "${materialToDelete}" not found`, {
          position: "top-right",
        });
      } else {
        toast.error(
          `Failed to delete material: ${error.response?.data?.message || error.message}`,
          {
            position: "top-right",
            autoClose: 4000,
          },
        );
      }
    } finally {
      setShowModal(false);
    }
  };

  // Edit material
  const handleEditClick = (material) => {
    setMaterialToEdit({
      _id: material._id,
      name: material.name,
      type: material.type,
      rate: material.rate,
      stock: material.stock,
      unit: material.unit,
      materialCode: material.materialCode,
      codeWithName: material.codeWithName,
      hsnCode: material.hsnCode,
    });
    setShowEditMaterialModal(true);
  };

  //update
  // const handleUpdateMaterial = async () => {
  //   if (!materialToEdit || !materialToEdit.name) {
  //     toast.error('Invalid material data for update');
  //     return;
  //   }

  //   const updatedMaterialData = {
  //     name: materialToEdit.name,
  //     type: materialToEdit.type,
  //     rate: parseFloat(materialToEdit.rate),
  //     stock: parseInt(materialToEdit.stock, 10),
  //     unit: materialToEdit.unit
  //   };

  //   try {
  //     const response = await updateMaterial(materialToEdit.name, updatedMaterialData);

  //     // Update local state
  //     const updatedMaterials = materials.map(material =>
  //       material.name === materialToEdit.name ? {
  //         ...response,
  //         codeWithName: `${response.materialCode} - ${response.name}`
  //       } : material
  //     );

  //     setMaterials(updatedMaterials);
  //     setFilteredMaterials(updatedMaterials);
  //     setShowEditMaterialModal(false);

  //     toast.success('Material updated successfully!');

  //   } catch (error) {
  //     console.error('Error updating material:', error);
  //     toast.error(`Failed to update material: ${error.response?.data?.message || error.message}`);
  //   }
  // };

  const handleUpdateMaterial = async () => {
    if (!materialToEdit || !materialToEdit.materialCode) {
      toast.error("Invalid material data for update");
      return;
    }

    const updatedMaterialData = {
      name: materialToEdit.name,
      type: materialToEdit.type,
      rate: parseFloat(materialToEdit.rate),
      stock: parseInt(materialToEdit.stock, 10),
      unit: materialToEdit.unit,
      hsnCode: materialToEdit.hsnCode,
    };

    try {
      const response = await updateMaterial(
        materialToEdit.materialCode,
        updatedMaterialData,
      );

      // Update local state
      const updatedMaterials = materials.map((material) =>
        material.materialCode === materialToEdit.materialCode
          ? {
              ...response,
              codeWithName: `${response.materialCode} - ${response.name}`,
            }
          : material,
      );

      setMaterials(updatedMaterials);
      setFilteredMaterials(updatedMaterials);
      setShowEditMaterialModal(false);

      toast.success("Material updated successfully!");
    } catch (error) {
      console.error("Error updating material:", error);
      toast.error(
        `Failed to update material: ${error.response?.data?.message || error.message}`,
      );
    }
  };

  return (
    <>
      <Header />
      <div className="material-container">
        <Sidebar onCollapsedChange={handleSidebarCollapse} />
        <div className="material-main">
          <div
            className={`material-content ${isSidebarCollapsed ? "sidebar-collapsed" : ""}`}
          >
            <ToastContainer
              position="top-right"
              autoClose={3000}
              hideProgressBar={false}
              newestOnTop={false}
              closeOnClick
              rtl={false}
              pauseOnFocusLoss
              draggable
              pauseOnHover
            />

            {/* Edit Material Modal (styled like Profile, responsive) */}
            {showEditMaterialModal && materialToEdit && (
              <div
                className="profile-fullscreen-wrapper"
                role="dialog"
                aria-modal="true"
                aria-label="Edit Material"
              >
                <div
                  className="profile-backdrop"
                  onClick={() => setShowEditMaterialModal(false)}
                />
                <div className="profile-card material-edit-card">
                  <button
                    className="profile-close-button"
                    aria-label="Close edit"
                    onClick={() => setShowEditMaterialModal(false)}
                  >
                    ×
                  </button>
                  <div className="profile-header">
                    <div className="profile-logo">
                      <span className="profile-icon">🛠️</span>
                    </div>
                    <h2 className="profile-title">Edit Material</h2>
                    <p className="profile-subtitle">
                      Update material details and save changes
                    </p>
                  </div>

                  <div className="profile-form">
                    <div className="profile-row">
                      <div className="profile-input-group">
                        <label className="profile-label">Material Code</label>
                        <input
                          className="material-code-input profile-input"
                          type="text"
                          value={materialToEdit.materialCode || ""}
                          readOnly
                          placeholder="Auto-generated"
                        />
                      </div>
                      <div className="profile-input-group">
                        <label className="profile-label">Material Name</label>
                        <input
                          className="material-name-input profile-input"
                          type="text"
                          name="materialName"
                          value={materialToEdit.name || ""}
                          onChange={(e) =>
                            setMaterialToEdit({
                              ...materialToEdit,
                              name: e.target.value,
                            })
                          }
                          placeholder="Enter Material Name"
                        />
                      </div>
                    </div>

                    <div className="profile-row">
                      <div className="profile-input-group">
                        <label className="profile-label">HSN Code</label>
                        <input
                          className="material-name-input profile-input"
                          type="text"
                          value={materialToEdit.hsnCode || ""}
                          onChange={(e) =>
                            setMaterialToEdit({
                              ...materialToEdit,
                              hsnCode: e.target.value,
                            })
                          }
                          placeholder="Enter HSN Code"
                        />
                      </div>
                    </div>

                    <div className="profile-row">
                      <div className="profile-input-group">
                        <label className="profile-label">Type</label>
                        <select
                          className="material-type-input profile-input"
                          name="type"
                          value={materialToEdit.type || ""}
                          onChange={(e) =>
                            setMaterialToEdit({
                              ...materialToEdit,
                              type: e.target.value,
                            })
                          }
                        >
                          <option value="">Select Material Type</option>
                          <option value="Sales">Sales</option>
                          <option value="Purchase">Purchase</option>
                        </select>
                      </div>
                      <div className="profile-input-group">
                        <label className="profile-label">Enter rate</label>
                        <input
                          type="number"
                          name="rate"
                          value={materialToEdit.rate || ""}
                          onChange={(e) =>
                            setMaterialToEdit({
                              ...materialToEdit,
                              rate: e.target.value,
                            })
                          }
                          placeholder="Material Amount"
                          className="material-amount-input profile-input"
                        />
                      </div>
                    </div>

                    <div className="profile-row">
                      <div className="profile-input-group">
                        <label className="profile-label">Stock</label>
                        <input
                          type="number"
                          name="stock"
                          value={materialToEdit.stock || ""}
                          onChange={(e) =>
                            setMaterialToEdit({
                              ...materialToEdit,
                              stock: e.target.value,
                            })
                          }
                          placeholder="Enter Stock"
                          className="edit-material-stock-input profile-input"
                        />
                      </div>
                      <div className="profile-input-group">
                        <label className="profile-label">Unit</label>
                        <select
                          className="edit-material-unit-input profile-input"
                          name="unit"
                          value={materialToEdit.unit || ""}
                          onChange={(e) =>
                            setMaterialToEdit({
                              ...materialToEdit,
                              unit: e.target.value,
                            })
                          }
                        >
                          <option value="">Select Unit</option>
                          <option value="Brass">Brass</option>
                          <option value="Ton">Ton</option>
                        </select>
                      </div>
                    </div>

                    <div className="profile-actions">
                      <button
                        type="button"
                        className="profile-button profile-secondary"
                        onClick={() => setShowEditMaterialModal(false)}
                      >
                        Close
                      </button>
                      <button
                        type="button"
                        className="profile-button profile-primary"
                        onClick={handleUpdateMaterial}
                      >
                        Update
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Add Material Modal (styled like Profile, responsive) */}
            {showAddMaterialModal && (
              <div
                className="profile-fullscreen-wrapper"
                role="dialog"
                aria-modal="true"
                aria-label="New Material"
              >
                <div
                  className="profile-backdrop"
                  onClick={() => setShowAddMaterialModal(false)}
                />
                <div className="profile-card material-add-card">
                  <button
                    className="profile-close-button"
                    aria-label="Close add"
                    onClick={() => setShowAddMaterialModal(false)}
                  >
                    ×
                  </button>
                  <div className="profile-header">
                    <div className="profile-logo">
                      <span className="profile-icon">➕</span>
                    </div>
                    <h2 className="profile-title">New Material</h2>
                    <p className="profile-subtitle">
                      Create a new material with details below
                    </p>
                  </div>

                  <div className="profile-form">
                    <div className="profile-row">
                      <div className="profile-input-group">
                        <label className="profile-label" htmlFor="material">
                          Material Name
                        </label>
                        <input
                          className="material-name-input profile-input"
                          type="text"
                          id="material"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Enter Material Name"
                        />
                      </div>
                      <div className="profile-input-group">
                        <label className="profile-label">HSN Code</label>
                        <input
                          className="material-name-input profile-input"
                          type="text"
                          value={hsnCode}
                          onChange={(e) => setHsnCode(e.target.value)}
                          placeholder="Enter HSN Code"
                        />
                      </div>
                    </div>

                    <div className="profile-row">
                      <div className="profile-input-group">
                        <label className="profile-label" htmlFor="type">
                          Type
                        </label>
                        <select
                          id="type"
                          value={type}
                          onChange={(e) => setType(e.target.value)}
                          className="material-type-input profile-input"
                        >
                          <option value="">Select Material Type</option>
                          <option value="Sales">Sales</option>
                          <option value="Purchase">Purchase</option>
                        </select>
                      </div>
                      <div className="profile-input-group">
                        <label className="profile-label" htmlFor="rate">
                          Enter rate
                        </label>
                        <input
                          type="number"
                          id="rate"
                          value={rate}
                          onChange={(e) => setRate(e.target.value)}
                          placeholder="Material Amount"
                          className="material-amount-input profile-input"
                        />
                      </div>
                    </div>

                    <div className="profile-row">
                      <div className="profile-input-group">
                        <label className="profile-label" htmlFor="stock">
                          Stock
                        </label>
                        <input
                          type="number"
                          id="stock"
                          value={stock}
                          onChange={(e) => setStock(e.target.value)}
                          placeholder="Enter Stock"
                          className="add-material-stock-input profile-input"
                        />
                      </div>
                      <div className="profile-input-group">
                        <label className="profile-label" htmlFor="unit">
                          Unit
                        </label>
                        <select
                          id="unit"
                          value={unit}
                          onChange={(e) => setUnit(e.target.value)}
                          className="add-material-unit-input profile-input"
                        >
                          <option value="">Select Unit</option>
                          <option value="Brass">Brass</option>
                          <option value="Ton">Ton</option>
                        </select>
                      </div>
                    </div>

                    <div className="profile-actions">
                      <button
                        type="button"
                        onClick={() => setShowAddMaterialModal(false)}
                        className="profile-button profile-secondary"
                      >
                        Close
                      </button>
                      <button
                        type="button"
                        className="profile-button profile-primary"
                        onClick={handleAdd}
                      >
                        Save
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Delete Confirmation Modal */}
            {showModal && (
              <div
                className="delete-modal"
                role="dialog"
                aria-modal="true"
                aria-label="Confirm delete"
              >
                <div className="modal-content">
                  <div className="model-main-content">
                    <div className="model-image">
                      <HiOutlineCheckCircle className="material-delete-icon" />
                    </div>
                    <div className="model-text">
                      <h1 className="material-delete-title">
                        Sure you want to delete?
                      </h1>
                      <p className="material-delete-desc">
                        Are you sure you want to delete material "
                        {materialToDelete}"?
                      </p>
                    </div>
                  </div>
                  <div className="model-btn">
                    <button
                      onClick={() => setShowModal(false)}
                      className="cancel-btn"
                      type="button"
                    >
                      No, Cancel
                    </button>
                    <button
                      onClick={handleDelete}
                      className="confirm-btn"
                      type="button"
                    >
                      Yes, Confirm
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Removed extra Delete Success Modal to avoid duplicate success messaging */}

            {/* Removed extra Add Success Modal to avoid duplicate success messaging */}

            {/* Header (mirrors ViewSales header style) */}
            <div className="material-header">
              <div className="material-header-row">
                <h1 className="material-title">Materials</h1>
                <button
                  className="material-add-btn"
                  onClick={() => setShowAddMaterialModal(true)}
                >
                  Add Material
                </button>
              </div>
            </div>

            {/* Filters (mirrors ViewSales search grid) */}
            <div className="material-filters-section">
              <div className="material-search-grid">
                <div className="material-search-group">
                  <label className="material-search-label">Search Type</label>
                  <div className="material-search-input-container">
                    <select
                      className="material-search-input"
                      value={selectedType}
                      onChange={(e) => setSelectedType(e.target.value)}
                    >
                      <option value="All">All</option>
                      {Types.map((t, idx) => (
                        <option key={idx} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="material-search-group">
                  <label className="material-search-label">
                    Search Material
                  </label>
                  <div className="material-search-input-container">
                    <input
                      className="material-search-input"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search by material name"
                    />
                  </div>
                </div>
                <div className="material-action-buttons">
                  <button
                    className="material-search-btn"
                    onClick={() => setSearchQuery((q) => q)}
                  >
                    Search
                  </button>
                  <button
                    className="material-clear-btn"
                    onClick={() => {
                      setSelectedType("All");
                      setSearchQuery("");
                      setFilteredMaterials(materials);
                    }}
                  >
                    Clear
                  </button>
                </div>
              </div>
            </div>

            {/* Table (uses ViewSales table styles) */}
            <div className="material-table-container">
              <div className="material-overflow-x-auto">
                <table className="material-table">
                  <thead>
                    <tr>
                      <th>Sr No.</th>
                      <th>Code with Name</th>
                      <th>HSN Code</th>
                      <th>Stock</th>
                      <th>Unit</th>
                      <th>Material Type</th>
                      <th>Rate</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentMaterials.map((material, index) => (
                      <tr key={material._id || index}>
                        <td>
                          {(currentPage - 1) * materialPerPage + index + 1}
                        </td>
                        <td>{material.name}</td>
                        <td>{material.hsnCode || "-"}</td>
                        <td>{material.stock}</td>
                        <td>{material.unit}</td>
                        <td>{material.type}</td>
                        <td>{material.rate}</td>
                        <td>
                          <div className="material-action-buttons-cell">
                            <button
                              className="material-action-btn material-view-btn"
                              title="Edit"
                              onClick={() => handleEditClick(material)}
                            >
                              <FaEdit />
                            </button>
                            <button
                              className="material-action-btn material-delete-btn"
                              title="Delete"
                              onClick={() => handleDeleteClick(material.name)}
                            >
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

            {/* Pagination (kept) */}
            <div className="pagination">
              <button
                className="pagination-button"
                onClick={() => paginate(currentPage - 1)}
                disabled={currentPage === 1}
              >
                {"<"}
              </button>
              {renderPageNumbers()}
              <button
                className="pagination-button"
                onClick={() => paginate(currentPage + 1)}
                disabled={currentPage === totalPages}
              >
                {">"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Material;
