import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { fetchQuotations, removeQuotation, setIsModalOpen, setCurrentQuotation, updateQuotation } from "../features/quotationSlice";
import { fetchAllQuotations, searchQuotation, fetchMaterials, updateQuotationApi } from "../services/Quotations";
import { FaEdit, FaTrash, FaEye, FaSearch, FaDownload, FaPlus, FaFileExcel, FaFilePdf } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import Sidebar from "./SideBar";
import ModalPortal from "./ModalPortal";
import Header from "./Header";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import "jspdf-autotable";
import "./css/ViewQuotation.css";

const ViewQuotation = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { data: quotations, isModalOpen, currentQuotation } = useSelector((state) => state.quotations);
  const [materials, setMaterials] = useState([]); // cached materials
  const [materialsLoaded, setMaterialsLoaded] = useState(false);
  // Local view modal state
  const [viewQuotation, setViewQuotation] = useState(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  
  // State management
  const [filteredQuotations, setFilteredQuotations] = useState([]);
  const [searchNumber, setSearchNumber] = useState("");
  const [searchParty, setSearchParty] = useState("");
  const [showExportDropdown, setShowExportDropdown] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [saving, setSaving] = useState(false);
  // Delete confirmation modal state
  const [deleteConfirm, setDeleteConfirm] = useState({ open: false, quotationNumber: null });
  // Removed NewQuotation popup usage; we navigate to the page instead

  // Handle sidebar state changes
  const handleSidebarCollapse = (collapsed) => {
    setIsSidebarCollapsed(collapsed);
    // Apply CSS class to body for global sidebar state
    if (collapsed) {
      document.body.classList.add('sidebar-collapsed');
      document.body.classList.remove('sidebar-expanded');
    } else {
      document.body.classList.add('sidebar-expanded');
      document.body.classList.remove('sidebar-collapsed');
    }
  };

  // Add view-quotation-page class to body on mount
  useEffect(() => {
    document.body.classList.add('view-quotation-page');
    return () => {
      document.body.classList.remove('view-quotation-page', 'sidebar-collapsed', 'sidebar-expanded');
    };
  }, []);

  useEffect(() => {
    const loadQuotations = async () => {
      setIsLoading(true);
      try {
        const response = await fetchAllQuotations();
        console.log("API Response:", response); // Debug log
        
        // Handle the paginated response structure
        const quotationsData = response.content || response || [];
        
        // Transform the data to match the expected format
        const transformedData = quotationsData.map(quotation => ({
          ...quotation,
          date: quotation.quotationDate || quotation.date,
          amount: quotation.items ? 
            quotation.items.reduce((total, item) => total + (item.amount || 0), 0) : 
            quotation.amount || 0
        }));
        
        console.log("Transformed Data:", transformedData); // Debug log
        setFilteredQuotations(transformedData);
        
        // Also dispatch to Redux store
        await dispatch(fetchQuotations());
      } catch (error) {
        console.error("Error loading quotations:", error);
      } finally {
        setIsLoading(false);
      }
    };
    loadQuotations();
  }, [dispatch]);

  useEffect(() => {
    setFilteredQuotations(quotations);
  }, [quotations]);

  const handleEditClick = (quotation) => {
    // Normalize item names so UI shows something meaningful
    const normItems = (Array.isArray(quotation.items) ? quotation.items : []).map(it => {
      // Choose first non-empty descriptor
      const name = it.name || it.material || it.codeWithName || it.materialName || it.materialCode || '';
      return { ...it, name };
    });
    // Lazy load materials list on first edit open
    if (!materialsLoaded) {
      fetchMaterials().then(list => {
        setMaterials(list);
        setMaterialsLoaded(true);
      }).catch(err => console.error('Failed to load materials', err));
    }
    dispatch(setCurrentQuotation({ ...quotation, items: normItems }));
    dispatch(setIsModalOpen(true));
  };

  // Auto-fill missing item rates once materials are loaded or currentQuotation changes
  useEffect(() => {
    if (!materialsLoaded || !currentQuotation || !Array.isArray(currentQuotation.items)) return;
    const updated = currentQuotation.items.map(it => {
      if ((it.rate === undefined || it.rate === '' || Number(it.rate) === 0) && (it.materialCode || it.name)) {
        const key = (it.materialCode || '').toString().toLowerCase();
        const nameLower = (it.name || '').toLowerCase();
        const mat = materials.find(m => (
          (m.materialCode && m.materialCode.toString().toLowerCase() === key) ||
          (m.name && m.name.toLowerCase() === nameLower)
        ));
        if (mat) {
          return {
            ...it,
            rate: typeof mat.rate === 'number' ? mat.rate : parseFloat(mat.rate) || 0,
          };
        }
      }
      return it;
    });
    // Only dispatch if something actually changed
    const changed = updated.some((u,i) => u.rate !== currentQuotation.items[i].rate);
    if (changed) {
      dispatch(setCurrentQuotation({ ...currentQuotation, items: updated }));
      console.debug('[Quotation Edit] Auto-filled missing material rates');
    }
  }, [materialsLoaded, materials, currentQuotation, dispatch]);

  const handleViewDetail = async (quotationNumber) => {
    try {
      // Try to find in currently loaded list first
      let q = quotations.find(q => q.quotationNumber === quotationNumber);
      if (!q) {
        q = await searchQuotation(quotationNumber);
      }
      if (q) {
        // Ensure items array exists
        const items = Array.isArray(q.items) ? q.items : [];
        // Recompute amount defensively
        const amount = items.reduce((sum, it) => {
          const line = (typeof it.amount === 'number' && !Number.isNaN(it.amount)) ? it.amount : (Number(it.qty)||0) * (Number(it.rate)||0);
          return sum + line;
        }, 0);
        setViewQuotation({ ...q, items, amount });
        setIsViewModalOpen(true);
      }
    } catch (e) {
      console.error('Failed to load quotation detail', e);
      alert('Failed to load quotation detail');
    }
  };

  const handleSave = () => {
    dispatch(updateQuotation(currentQuotation));
    setFilteredQuotations((prev) =>
      prev.map((q) =>
        q.quotationNumber === currentQuotation.quotationNumber ? currentQuotation : q
      )
    );
    dispatch(setIsModalOpen(false));
    dispatch(setCurrentQuotation(null));
  };

  // Show confirmation modal instead of window.confirm
  const handleDelete = (quotationNumber) => {
    setDeleteConfirm({ open: true, quotationNumber });
  };

  // Confirm deletion
  const confirmDelete = async () => {
    const { quotationNumber } = deleteConfirm;
    if (!quotationNumber) return;
    try {
      await dispatch(removeQuotation(quotationNumber));
      setFilteredQuotations(quotations.filter(q => q.quotationNumber !== quotationNumber));
      setDeleteConfirm({ open: false, quotationNumber: null });
    } catch (error) {
      console.error("Error deleting quotation:", error);
      alert("Failed to delete quotation");
    }
  };

  const handleSearch = async () => {
    // Helper to normalize quotation objects so 'date' and 'amount' are always present
    const normalizeQuotation = (q) => {
      const items = Array.isArray(q.items) ? q.items : [];
      // Prefer explicit item.amount when present, else compute qty*rate
      const computedAmount = items.reduce((sum, it) => {
        const line = (typeof it.amount === 'number' && !Number.isNaN(it.amount))
          ? it.amount
          : (Number(it.qty) || 0) * (Number(it.rate) || 0);
        return sum + line;
      }, 0);
      const amount = computedAmount > 0 ? computedAmount : (Number(q.amount) || 0);
      const date = q.quotationDate || q.date;
      return { ...q, amount, date };
    };
    const normalizeList = (list = []) => list.map(normalizeQuotation);

    if (!searchNumber.trim() && !searchParty.trim()) {
      alert("Please enter either quotation number or party name to search.");
      return;
    }

    try {
      const trimmedInput = (searchNumber.trim() || searchParty.trim()).toLowerCase();
      
      // Search all quotations first
      const response = await fetchAllQuotations(0, 9999);
      const allResults = response.content || [];
      const globalMatchRaw = allResults.filter((q) => {
        const quotationNo = q.quotationNumber?.toLowerCase() || "";
        const party = q.partyName?.toLowerCase() || "";
        return quotationNo.includes(trimmedInput) || party.includes(trimmedInput);
      });
      const globalMatch = normalizeList(globalMatchRaw);
      if (globalMatch.length > 0) {
        setFilteredQuotations(globalMatch);
        return;
      }
      
      // Check if it's a quotation number format
      const isQuotation = /^\d{2}-\d{2}\/\d{3,}$/.test(trimmedInput);
      if (isQuotation) {
        const exactQuotation = await searchQuotation(trimmedInput);
        if (exactQuotation) {
          setFilteredQuotations([normalizeQuotation(exactQuotation)]);
        } else {
          alert("No matching quotation found.");
        }
      } else {
        const response = await fetchAllQuotations(0, 10, { party: trimmedInput });
        const results = normalizeList(response.content || []);
        if (results.length > 0) {
          setFilteredQuotations(results);
        } else {
          alert("No matching party name found.");
        }
      }
    } catch (err) {
      console.error("Search error:", err.message);
      alert("Error occurred while searching.");
    }
  };

  const exportToExcel = (data) => {
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Quotations");
    const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
    const blob = new Blob([excelBuffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8" });
    saveAs(blob, "quotations.xlsx");
  };

  const exportToPDF = (data) => {
    const doc = new jsPDF();
    doc.text("Quotations Report", 20, 10);
    doc.autoTable({
      head: [["Quotation Number", "Party Name", "Date", "Amount"]],
      body: data.map(q => [q.quotationNumber, q.partyName, q.date, q.amount]),
      startY: 20,
    });
    doc.save("quotations.pdf");
  };

  const handleExport = (exportType) => {
    const dataToExport = filteredQuotations.map(q => ({
      quotationNumber: q.quotationNumber,
      partyName: q.partyName,
      date: q.date,
      amount: q.amount
    }));

    if (exportType === "excel") exportToExcel(dataToExport);
    if (exportType === "pdf") exportToPDF(dataToExport);
  };

  // Clear search
  const clearSearch = () => {
    setSearchNumber("");
    setSearchParty("");
    setFilteredQuotations(quotations);
  };

  return (
    <>
      <Header />
      <div className="view-quotation-container">
        <Sidebar onCollapsedChange={handleSidebarCollapse} />
        <div className="view-quotation-main">
          <div className={`view-quotation-content ${isSidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
            
            {/* Page Header */}
            <div className="view-quotation-header">
              <div className="header-row">
                <h1 className="view-quotation-title">
                  <FaEye />
                  View Quotations
                </h1>
                <button 
                  className="new-quotation-btn"
                  onClick={() => navigate("/new-quotation")}
                >
                  <FaPlus /> New Quotation
                </button>
              </div>
            </div>

            {/* Filters and Search Section */}
            <div className="search-filters-section">
              <div className="search-grid search-grid-top">
                <div className="search-group">
                  <label className="search-label">Quotation Number</label>
                  <div className="search-input-container">
                 
                    <input
                      type="text"
                      className="search-input"
                      placeholder="Enter quotation number..."
                      value={searchNumber}
                      onChange={(e) => setSearchNumber(e.target.value)}
                    />
                  </div>
                </div>
                
                <div className="search-group">
                  <label className="search-label">Party Name</label>
                  <div className="search-input-container">
                 
                    <input
                      type="text"
                      className="search-input"
                      placeholder="Enter party name..."
                      value={searchParty}
                      onChange={(e) => setSearchParty(e.target.value)}
                    />
                  </div>
                </div>
                
                <div className="action-buttons">
                  <button 
                    className="search-btn"
                    onClick={handleSearch} 
                  >
                    <FaSearch /> Search
                  </button>
                  <button 
                    className="clear-btn"
                    onClick={clearSearch} 
                  >
                    Clear
                  </button>
                </div>
                
                <div className="export-container">
                  <button 
                    className="export-btn"
                    onClick={() => setShowExportDropdown(!showExportDropdown)}
                  >
                    <FaDownload /> Export
                  </button>
                  {showExportDropdown && (
                    <div className="export-dropdown">
                      <button 
                        className="export-option"
                        onClick={() => {
                          handleExport('excel');
                          setShowExportDropdown(false);
                        }}
                      >
                        <FaFileExcel /> Export to Excel
                      </button>
                      <button 
                        className="export-option"
                        onClick={() => {
                          handleExport('pdf');
                          setShowExportDropdown(false);
                        }}
                      >
                        <FaFilePdf /> Export to PDF
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Content Section */}
            <div className="quotations-table-container">
              {isLoading ? (
                <div className="loading-spinner">
                  <div className="spinner"></div>
                  <div className="loading-text">Loading quotations...</div>
                </div>
              ) : filteredQuotations.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="quotations-table">
                    <thead>
                      <tr>
                        <th>Quotation No.</th>
                        <th>Party Name</th>
                        <th>Date</th>
                        <th>Amount</th>
                        <th style={{ textAlign: 'center', verticalAlign: 'bottom' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredQuotations && filteredQuotations.length > 0 ? (
                        filteredQuotations.map((quotation, index) => (
                          <tr key={quotation.quotationNumber || quotation.id || index}>
                            <td>
                              <div>
                                <span>
                                  {quotation.quotationNumber || 'N/A'}
                                </span>
                              </div>
                            </td>
                            <td>
                              <div>
                                <span>
                                  {quotation.partyName || 'N/A'}
                                </span>
                              </div>
                            </td>
                            <td>
                              <div>
                                <span>
                                  {quotation.date || quotation.quotationDate || 'N/A'}
                                </span>
                              </div>
                            </td>
                            <td>
                              <div>
                                <span>
                                  ₹{quotation.amount || 0}
                                </span>
                              </div>
                            </td>
                            <td>
                              <div className="action-buttons-cell" style={{ justifyContent: 'center' }}>
                                <button 
                                  className="action-btn view-btn"
                                  onClick={() => handleViewDetail(quotation.quotationNumber)}
                                  title="View Details"
                                >
                                  <FaEye />
                                </button>
                                <button 
                                  className="action-btn edit-btn"
                                  onClick={() => handleEditClick(quotation)}
                                  title="Edit Quotation"
                                >
                                  <FaEdit />
                                </button>
                                <button 
                                  className="action-btn delete-btn"
                                  onClick={() => handleDelete(quotation.quotationNumber)}
                                  title="Delete Quotation"
                                >
                                  <FaTrash />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="5" style={{ textAlign: 'center', padding: '20px' }}>
                            No quotations found
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="empty-state">
                  <div className="empty-icon">
                    <FaEye />
                  </div>
                  <h3 className="empty-title">No quotations found</h3>
                  <p className="empty-description">
                    {searchNumber || searchParty 
                      ? "No quotations match your search criteria. Try adjusting your search terms."
                      : "Start by creating your first quotation or use the search to find existing ones."
                    }
                  </p>
                  {/* <button 
                    className="new-quotation-btn"
                    onClick={() => navigate("/new-quotation")}
                  >
                    <FaPlus /> Create New Quotation
                  </button> */}
                </div>
              )}
            </div>
            {/* New Quotation now navigates to dedicated page */}

            {/* Edit Modal (Enhanced with Items Editing) */}
            {isModalOpen && currentQuotation && (
              <ModalPortal>
              <div className="modal-overlay" onClick={() => dispatch(setIsModalOpen(false))}>
                <div className="vq-modal-content" data-animate onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Edit Quotation">
                  <div className="modal-header">
                    <h2 className="modal-title">Edit Quotation</h2>
                    <button className="close-btn" onClick={() => dispatch(setIsModalOpen(false))}>×</button>
                  </div>
                  <div className="modal-body-scroll">
                    <div className="quotation-view-details" style={{marginBottom:'16px'}}>
                      <div className="form-group">
                        <label className="form-label">Quotation Number</label>
                        <input readOnly className="form-input" value={currentQuotation.quotationNumber || ''} />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Quotation Date</label>
                        <input readOnly className="form-input" value={currentQuotation.quotationDate || currentQuotation.date || ''} />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Party Name</label>
                        <input
                          type="text"
                          className="form-input"
                          value={currentQuotation.partyName || ''}
                          onChange={(e) => {
                            dispatch(setCurrentQuotation({
                              ...currentQuotation,
                              partyName: e.target.value
                            }));
                          }}
                          placeholder="Enter party name"
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Total Amount</label>
                        <input readOnly className="form-input" value={(() => {
                          const items = Array.isArray(currentQuotation.items) ? currentQuotation.items : [];
                          const total = items.reduce((s,it) => s + ((Number(it.qty)||0) * (Number(it.rate)||0)),0);
                          return total;
                        })()} />
                      </div>
                    </div>
                    <div>
                      <h3 style={{margin:'4px 0 12px'}}>Quotation Items</h3>
                      <div className="edit-items-scroll-x">
                      <table className="quotations-table edit-items-table" style={{margin:0}}>
                        <thead>
                          <tr>
                            <th style={{textAlign:'left'}}>Name</th>
                            <th style={{width:'100px'}}>Qty</th>
                            <th style={{width:'120px'}}>Rate</th>
                            <th style={{width:'140px'}}>Amount</th> 
                            <th style={{width:'60px'}}>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(Array.isArray(currentQuotation.items) ? currentQuotation.items : []).map((item, idx) => {
                            const qty = Number(item.qty)||0;
                            const rate = Number(item.rate)||0;
                            const lineAmount = qty * rate;
                            return (
                              <tr key={idx}>
                                <td>
                                  {(!item.name || item.name.trim()==='') ? (
                                    <select
                                      className="form-input"
                                      style={{minWidth:'160px'}}
                                      value={item.materialCode || ''}
                                      onChange={(e) => {
                                        const code = e.target.value;
                                        const newItems = [...(currentQuotation.items||[])];
                                        if (!code) {
                                          // User cleared selection: reset material-related fields
                                          newItems[idx] = { ...newItems[idx], materialCode:'', name:'', rate:'', qty:'' };
                                        } else {
                                          const mat = materials.find(m => (m.materialCode||'') === code);
                                          if (mat) {
                                            newItems[idx] = {
                                              ...newItems[idx],
                                              name: mat.name,
                                              materialCode: mat.materialCode,
                                              rate: typeof mat.rate === 'number' ? mat.rate : parseFloat(mat.rate) || 0,
                                              qty: newItems[idx].qty ? newItems[idx].qty : 1
                                            };
                                          } else {
                                            newItems[idx] = { ...newItems[idx], materialCode: code };
                                          }
                                        }
                                        dispatch(setCurrentQuotation({ ...currentQuotation, items: newItems }));
                                      }}
                                    >
                                      <option value="">-- Select Material --</option>
                                      {materials.map(m => (
                                        <option key={m.materialCode || m.name} value={m.materialCode || ''}>
                                          {m.name}
                                        </option>
                                      ))}
                                    </select>
                                  ) : (
                                    <input
                                      type="text"
                                      className="form-input"
                                      style={{minWidth:'140px'}}
                                      value={item.name}
                                      onChange={(e) => {
                                        const newItems = [...(currentQuotation.items||[])];
                                        newItems[idx] = { ...newItems[idx], name: e.target.value };
                                        dispatch(setCurrentQuotation({ ...currentQuotation, items: newItems }));
                                      }}
                                      onBlur={(e) => {
                                        const val = e.target.value.trim().toLowerCase();
                                        if (!val) return;
                                        if (item.rate && Number(item.rate) > 0) return; // already has rate
                                        const mat = materials.find(m => m.name.toLowerCase() === val || (m.materialCode||'').toLowerCase() === val);
                                        if (mat) {
                                          const newItems = [...(currentQuotation.items||[])];
                                          newItems[idx] = { ...newItems[idx], rate: typeof mat.rate === 'number' ? mat.rate : parseFloat(mat.rate) || 0, materialCode: mat.materialCode };
                                          if (!newItems[idx].qty) newItems[idx].qty = 1;
                                          dispatch(setCurrentQuotation({ ...currentQuotation, items: newItems }));
                                        }
                                      }}
                                      placeholder="Material name"
                                    />
                                  )}
                                </td>
                                <td>
                                  <input
                                    type="number"
                                    className="form-input"
                                    value={item.qty || ''}
                                    onChange={(e) => {
                                      const val = e.target.value;
                                      const newItems = [...(currentQuotation.items||[])];
                                      newItems[idx] = { ...newItems[idx], qty: val };
                                      dispatch(setCurrentQuotation({ ...currentQuotation, items: newItems }));
                                    }}
                                    placeholder="0"
                                  />
                                </td>
                                <td>
                                  <input
                                    type="number"
                                    className="form-input"
                                    value={item.rate || ''}
                                    onChange={(e) => {
                                      const val = e.target.value;
                                      const newItems = [...(currentQuotation.items||[])];
                                      newItems[idx] = { ...newItems[idx], rate: val };
                                      dispatch(setCurrentQuotation({ ...currentQuotation, items: newItems }));
                                    }}
                                    placeholder="0"
                                  />
                                </td>
                                <td>
                                  <input readOnly className="form-input" value={lineAmount} />
                                </td>
                                <td>
                                  <button
                                    className="delete-btn"
                                    style={{padding:'4px 8px', opacity: (currentQuotation.items||[]).length <= 1 ? .4 : 1, cursor: (currentQuotation.items||[]).length <= 1 ? 'not-allowed' : 'pointer'}}
                                    disabled={(currentQuotation.items||[]).length <= 1}
                                    onClick={() => {
                                      const itemsLen = (currentQuotation.items||[]).length;
                                      if (itemsLen <= 1) {
                                        alert('At least one item is required in a quotation.');
                                        return;
                                      }
                                      const newItems = (currentQuotation.items||[]).filter((_,i)=> i!==idx);
                                      dispatch(setCurrentQuotation({ ...currentQuotation, items: newItems }));
                                    }}
                                  >×</button>
                                </td>
                              </tr>
                            );
                          })}
                          <tr>
                            <td colSpan={5} style={{textAlign:'center'}}>
                              <button
                                className="new-quotation-btn"
                                style={{padding:'6px 14px', fontSize:'12px'}}
                                onClick={() => {
                                  const newItems = [...(currentQuotation.items||[]), { name:'', qty:'', rate:'', materialCode:'' }];
                                  dispatch(setCurrentQuotation({ ...currentQuotation, items: newItems }));
                                  if (!materialsLoaded) {
                                    fetchMaterials().then(list => { setMaterials(list); setMaterialsLoaded(true); }).catch(()=>{});
                                  }
                                }}
                              >+ Add Item</button>
                            </td>
                          </tr>
                        </tbody>
                      </table>
                      </div>
                    </div>
                  </div>
                  <div className="modal-actions">
                    <button className="cancel-btn" onClick={() => dispatch(setIsModalOpen(false))}>Cancel</button>
                    <button
                      className="save-btn"
                      disabled={saving}
                      onClick={async () => {
                        if (saving) return;
                        try {
                          setSaving(true);
                          const items = Array.isArray(currentQuotation.items) ? currentQuotation.items : [];
                          const total = items.reduce((s,it)=> s + ((Number(it.qty)||0) * (Number(it.rate)||0)),0);
                          const payload = { ...currentQuotation, amount: total, items };
                          // Persist to backend
                          await updateQuotationApi(payload);
                          // Update local store
                          dispatch(updateQuotation(payload));
                          setFilteredQuotations(prev => prev.map(q => q.quotationNumber === currentQuotation.quotationNumber ? payload : q));
                          dispatch(setIsModalOpen(false));
                          dispatch(setCurrentQuotation(null));
                        } catch (e) {
                          console.error('Save failed', e);
                          alert('Failed to update quotation.');
                        } finally {
                          setSaving(false);
                        }
                      }}
                    >{saving ? 'Saving...' : 'Save Changes'}</button>
                  </div>
                </div>
              </div>
              </ModalPortal>
            )}

            {/* Delete Confirmation Modal */}
            {deleteConfirm.open && (
              <ModalPortal>
                <div className="modal-overlay" onClick={() => setDeleteConfirm({ open: false, quotationNumber: null })}>
                  <div className="vq-modal-content" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Delete Quotation Confirmation" style={{maxWidth:400, minWidth:320, padding:'32px 24px'}}>
                    <div className="modal-header">
                      <h2 className="modal-title delete-title">Delete Quotation</h2>
                      <button className="close-btn" onClick={() => setDeleteConfirm({ open: false, quotationNumber: null })}>×</button>
                    </div>
                    <div className="modal-delete-body">
                      <p className="modal-delete-question">Are you sure you want to delete this quotation?</p>
                      <div className="modal-delete-info">
                        Quotation No: <span className="modal-delete-number">{deleteConfirm.quotationNumber || '-'}</span>
                      </div>
                      <div className="modal-delete-info">
                        Amount: <span className="modal-delete-amount">₹{(() => {
                          const q = filteredQuotations.find(q => q.quotationNumber === deleteConfirm.quotationNumber);
                          return q ? q.amount : '-';
                        })()}</span>
                      </div>
                    </div>
                    <div className="modal-actions" style={{justifyContent:'center'}}>
                      <button className="cancel-btn" onClick={() => setDeleteConfirm({ open: false, quotationNumber: null })} style={{minWidth:100}}>Cancel</button>
                      <button className="delete-btn" style={{minWidth:100}} onClick={confirmDelete}>Delete</button>
                    </div>
                  </div>
                </div>
              </ModalPortal>
            )}
            {/* View Quotation Modal */}
            {isViewModalOpen && viewQuotation && (
              <ModalPortal>
              <div className="modal-overlay" onClick={() => setIsViewModalOpen(false)}>
                <div className="vq-modal-content" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Quotation Detail">
                  <div className="modal-header">
                    <h2 className="modal-title">Quotation Detail</h2>
                    <button className="close-btn" onClick={() => setIsViewModalOpen(false)}>×</button>
                  </div>
                  <div className="modal-body-scroll">
                    <div className="quotation-view-details">
                      <div className="form-group">
                        <label className="form-label">Quotation Number</label>
                        <input readOnly className="form-input" value={viewQuotation.quotationNumber || ''} />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Date</label>
                        <input readOnly className="form-input" value={viewQuotation.quotationDate || viewQuotation.date || ''} />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Party Name</label>
                        <input readOnly className="form-input" value={viewQuotation.partyName || ''} />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Location</label>
                        <input readOnly className="form-input" value={viewQuotation.deliveryPlace || viewQuotation.location || viewQuotation.place || ''} />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Amount</label>
                        <input readOnly className="form-input" value={`₹${viewQuotation.amount || 0}`} />
                      </div>
                    </div>
                    <div style={{marginTop:'28px'}}>
                      <h3 style={{marginBottom:'12px'}}>Quotation Items</h3>
                      <div className="quotation-items-scroll">
                        <table className="quotations-table" style={{margin:0}}>
                          <thead>
                            <tr>
                              <th style={{textAlign:'left'}}>Item Name</th>
                              <th style={{width:'120px'}}>Qty</th>
                            </tr>
                          </thead>
                          <tbody>
                            {viewQuotation.items.length === 0 ? (
                              <tr><td colSpan={2} style={{textAlign:'center'}}>No items</td></tr>
                            ) : viewQuotation.items.map((it, idx) => (
                              <tr key={idx}>
                                <td>{it.material || it.codeWithName || it.name || '—'}</td>
                                <td>{it.qty || 0}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                  <div className="modal-actions" style={{position:'sticky', bottom:0, background:'var(--bg-1)', marginTop:'24px'}}>
                    <button className="cancel-btn" onClick={() => setIsViewModalOpen(false)}>Close</button>
                  </div>
                </div>
              </div>
              </ModalPortal>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default ViewQuotation;
