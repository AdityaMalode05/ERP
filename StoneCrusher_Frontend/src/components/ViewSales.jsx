import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "./SideBar";
import Header from "./Header";
import { FaDownload, FaSearch, FaTrash, FaFileExcel, FaFilePdf, FaDollarSign } from "react-icons/fa";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import "jspdf-autotable";
import { getAllSales, deleteSale, downloadSalesPdf } from "../services/sales";
import "./css/ViewSales.css";

const ViewSales = () => {
  const navigate = useNavigate();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [sales, setSales] = useState([]);
  const [filteredSales, setFilteredSales] = useState([]);
  const [searchNumber, setSearchNumber] = useState("");
  const [searchParty, setSearchParty] = useState("");
  const [showExportDropdown, setShowExportDropdown] = useState(false);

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

  // Page class for proper scaled container spacing
  useEffect(() => {
    document.body.classList.add("view-sales-page");
    return () => {
      document.body.classList.remove("view-sales-page", "sidebar-collapsed", "sidebar-expanded");
    };
  }, []);

  useEffect(() => {
    const loadSales = async () => {
      setIsLoading(true);
      try {
        const list = await getAllSales();
        // Normalize and compute amount; cover multiple API shapes
        const normalized = Array.isArray(list)
          ? list.map((s) => {
              const items = s.items || s.materials || s.lines || [];
              const amountFromItems = Array.isArray(items)
                ? items.reduce((sum, it) => sum + (Number(it.amount) || (Number(it.qty) || 0) * (Number(it.rate) || 0)), 0)
                : 0;
              const amount = amountFromItems || Number(s.amount) || Number(s.totalAmount) || Number(s.payableAmount) || 0;
              const date = s.salesDate || s.date || s.createdAt || s.updatedAt || "";
              const salesNumber = s.salesNumber || s.quotationNumber || s.number || s.no || s.id;
              const partyName = s.partyName || s.customerName || s.client || s.party || "";
              return { ...s, items, amount, date, salesNumber, partyName };
            })
          : [];
        setSales(normalized);
        setFilteredSales(normalized);
      } catch (e) {
        console.error("Error loading sales:", e);
      } finally {
        setIsLoading(false);
      }
    };
    loadSales();
  }, []);

  const handleSearch = () => {
    const term = (searchNumber || searchParty).toLowerCase().trim();
    if (!term) {
      setFilteredSales(sales);
      return;
    }
    const results = sales.filter((s) => {
      const num = (s.salesNumber || "").toLowerCase();
      const party = (s.partyName || "").toLowerCase();
      return num.includes(term) || party.includes(term);
    });
    setFilteredSales(results);
  };

  const clearSearch = () => {
    setSearchNumber("");
    setSearchParty("");
    setFilteredSales(sales);
  };

  const handleDelete = async (id) => {
    if (!id) return;
    if (!window.confirm("Are you sure you want to delete this sale?")) return;
    try {
      await deleteSale(id);
      setSales((prev) => prev.filter((s) => s.id !== id));
      setFilteredSales((prev) => prev.filter((s) => s.id !== id));
    } catch (e) {
      console.error("Delete failed:", e);
      alert("Failed to delete sale");
    }
  };

  const exportToExcel = (rows) => {
    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Sales");
    const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
    const blob = new Blob([excelBuffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8" });
    saveAs(blob, "sales.xlsx");
  };

  const exportToPDF = (rows) => {
    const doc = new jsPDF();
    doc.text("Sales Report", 20, 10);
    doc.autoTable({
      head: [["Sales No.", "Party Name", "Date", "Amount"]],
      body: rows.map((r) => [r.salesNumber, r.partyName, r.date, r.amount]),
      startY: 20,
    });
    doc.save("sales.pdf");
  };

  const handleExport = (type) => {
    const data = filteredSales.map((s) => ({
      salesNumber: s.salesNumber,
      partyName: s.partyName,
      date: s.date,
      amount: s.amount,
    }));
    if (type === "excel") exportToExcel(data);
    if (type === "pdf") exportToPDF(data);
  };

  return (
    <>
      <Header />
      <div className="view-sales-container">
        <Sidebar onCollapsedChange={handleSidebarCollapse} />
        <div className="view-sales-main">
          <div className={`view-sales-content ${isSidebarCollapsed ? "sidebar-collapsed" : ""}`}>
            {/* Header */}
            <div className="view-sales-header">
              <div className="header-row">
                <h1 className="view-sales-title">
                  <FaDollarSign /> View Sales
                </h1>
                <button className="new-sales-btn" onClick={() => navigate("/new-sales")}>New Sales</button>
              </div>
            </div>

            {/* Filters */}
            <div className="search-filters-section">
              <div className="search-grid">
                <div className="search-group">
                  <label className="search-label">Sales Number</label>
                  <div className="search-input-container">
                    <input
                      type="text"
                      className="search-input"
                      placeholder="Enter sales number..."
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
                  <button className="search-btn" onClick={handleSearch}>
                    <FaSearch /> Search
                  </button>
                  <button className="clear-btn" onClick={clearSearch}>Clear</button>
                </div>

                <div className="export-container">
                  <button className="export-btn" onClick={() => setShowExportDropdown(!showExportDropdown)}>
                    <FaDownload /> Export
                  </button>
                  {showExportDropdown && (
                    <div className="export-dropdown">
                      <button className="export-option" onClick={() => { handleExport("excel"); setShowExportDropdown(false); }}>
                        <FaFileExcel /> Export to Excel
                      </button>
                      <button className="export-option" onClick={() => { handleExport("pdf"); setShowExportDropdown(false); }}>
                        <FaFilePdf /> Export to PDF
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="sales-table-container">
              {isLoading ? (
                <div className="loading-spinner">
                  <div className="spinner"></div>
                  <div className="loading-text">Loading sales...</div>
                </div>
              ) : filteredSales.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="sales-table">
                    <thead>
                      <tr>
                        <th>Sales No.</th>
                        <th>Party Name</th>
                        <th>Date</th>
                        <th>Amount</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredSales.map((s, idx) => (
                        <tr key={s.id || s.salesNumber || idx}>
                          <td>{s.salesNumber || "N/A"}</td>
                          <td>{s.partyName || "N/A"}</td>
                          <td>{s.date || "N/A"}</td>
                          <td>₹{Number(s.amount || 0).toFixed(2)}</td>
                          <td>
                            <div className="action-buttons-cell">
                              <button
                                className="action-btn view-btn"
                                title="Download PDF"
                                onClick={() => s.salesNumber && downloadSalesPdf(s.salesNumber)}
                              >
                                <FaDownload />
                              </button>
                              <button
                                className="action-btn delete-btn"
                                title="Delete Sale"
                                disabled={!s.id}
                                onClick={() => s.id && handleDelete(s.id)}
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
              ) : (
                <div className="empty-state">
                  <div className="empty-icon"><FaDollarSign /></div>
                  <h3 className="empty-title">No sales found</h3>
                  <p className="empty-description">
                    {searchNumber || searchParty
                      ? "No sales match your search criteria. Try adjusting your search terms."
                      : "Start by creating your first sale or use the search to find existing ones."}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ViewSales;
