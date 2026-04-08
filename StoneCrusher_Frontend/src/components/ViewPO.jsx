import React, { useEffect, useState } from 'react';
import { FaDownload, FaSearch, FaTrash, FaFileExcel, FaFilePdf, FaPlus, FaEye } from 'react-icons/fa';
import Sidebar from './SideBar';
import Header from './Header';
import { useNavigate } from 'react-router-dom';
import { fetchPoData, deletePo, downloadPoPdf } from '../services/po';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import './css/ViewQuotation.css'; // keep base styles available
import './css/PO.css'; // PO-specific scoped styles (po- prefixed)

/* ViewPO uses the same design system as ViewQuotation / ViewSales.
   It lists Purchase Orders with search by PO Number or Party Name,
   allows export to Excel/PDF, download individual PO PDF, and delete. */
const ViewPO = () => {
  const navigate = useNavigate();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [poRows, setPoRows] = useState([]);
  const [filteredRows, setFilteredRows] = useState([]);
  const [searchNumber, setSearchNumber] = useState('');
  const [searchParty, setSearchParty] = useState('');
  const [showExportDropdown, setShowExportDropdown] = useState(false);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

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

  useEffect(() => {
    document.body.classList.add('view-quotation-page'); // reuse same page spacing class
    return () => {
      document.body.classList.remove('view-quotation-page', 'sidebar-collapsed', 'sidebar-expanded');
    };
  }, []);

  const loadPos = async (p = 0) => {
    setIsLoading(true);
    try {
      const resp = await fetchPoData(p, 10);
      const content = resp.content || resp || [];
      const normalized = content.map(po => {
        const amount = Number(po.poAmount) || Number(po.totalAmount) || 0;
        const date = po.poDate || po.date || po.createdAt || ''; 
        const poNumber = po.poNumber || po.number || po.id || ''; 
        const partyName = po.partyName || po.customerName || ''; 
        return { ...po, amount, date, poNumber, partyName };
      });
      if (p === 0) setPoRows(normalized); else setPoRows(prev => [...prev, ...normalized]);
      setFilteredRows(prev => p === 0 ? normalized : [...prev, ...normalized]);
      if (typeof resp.totalPages === 'number') setTotalPages(resp.totalPages);
      setPage(p);
    } catch (e) {
      console.error('Error loading POs:', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { loadPos(0); }, []);

  const handleSearch = () => {
    const termNumber = searchNumber.trim().toLowerCase();
    const termParty = searchParty.trim().toLowerCase();
    if (!termNumber && !termParty) { setFilteredRows(poRows); return; }
    const results = poRows.filter(r => {
      const num = (r.poNumber || '').toLowerCase();
      const party = (r.partyName || '').toLowerCase();
      return (termNumber && num.includes(termNumber)) || (termParty && party.includes(termParty));
    });
    setFilteredRows(results);
  };

  const clearSearch = () => {
    setSearchNumber('');
    setSearchParty('');
    setFilteredRows(poRows);
  };

  const handleDelete = async (poNumber) => {
    if (!poNumber) return;
    if (!window.confirm('Delete this PO?')) return;
    try {
      await deletePo(poNumber);
      setPoRows(prev => prev.filter(r => r.poNumber !== poNumber));
      setFilteredRows(prev => prev.filter(r => r.poNumber !== poNumber));
    } catch (e) {
      console.error('Delete failed:', e);
      alert('Failed to delete PO');
    }
  };

  const exportToExcel = (rows) => {
    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'PO');
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8' });
    saveAs(blob, 'purchase_orders.xlsx');
  };

  const exportToPDF = (rows) => {
    const doc = new jsPDF();
    doc.text('Purchase Orders Report', 20, 10);
    doc.autoTable({
      head: [['PO Number', 'Party Name', 'Date', 'Amount']],
      body: rows.map(r => [r.poNumber, r.partyName, r.date, r.amount]),
      startY: 20,
    });
    doc.save('purchase_orders.pdf');
  };

  const handleExport = (type) => {
    const data = filteredRows.map(r => ({ poNumber: r.poNumber, partyName: r.partyName, date: r.date, amount: r.amount }));
    if (type === 'excel') exportToExcel(data);
    if (type === 'pdf') exportToPDF(data);
  };

  const loadMore = () => {
    if (page + 1 < totalPages) loadPos(page + 1);
  };

  return (
    <> 
      <Header />
      <div className="po-container"> {/* PO container (scoped) */}
        <Sidebar onCollapsedChange={handleSidebarCollapse} />
        <div className="po-main">
          <div className={`po-content ${isSidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
            <div className="po-header">
              <div className="header-row">
                <h1 className="po-title"><FaEye /> View Purchase Orders</h1>
                <button className="po-new-btn" onClick={() => navigate('/po')}> <FaPlus /> New PO</button>
              </div>
            </div>

            <div className="po-search-filters-section">
              <div className="search-grid">
                <div className="search-group">
                  <label className="search-label">PO Number</label>
                  <div className="search-input-container">
                    <input type="text" className="search-input" placeholder="Enter PO number..." value={searchNumber} onChange={e => setSearchNumber(e.target.value)} />
                  </div>
                </div>
                <div className="search-group">
                  <label className="search-label">Party Name</label>
                  <div className="search-input-container">
                    <input type="text" className="search-input" placeholder="Enter party name..." value={searchParty} onChange={e => setSearchParty(e.target.value)} />
                  </div>
                </div>
                <div className="action-buttons">
                  <button className="search-btn" onClick={handleSearch}><FaSearch /> Search</button>
                  <button className="clear-btn" onClick={clearSearch}>Clear</button>
                </div>
                <div className="export-container">
                  <button className="export-btn" onClick={() => setShowExportDropdown(!showExportDropdown)}><FaDownload /> Export</button>
                  {showExportDropdown && (
                    <div className="export-dropdown">
                      <button className="export-option" onClick={() => { handleExport('excel'); setShowExportDropdown(false); }}><FaFileExcel /> Excel</button>
                      <button className="export-option" onClick={() => { handleExport('pdf'); setShowExportDropdown(false); }}><FaFilePdf /> PDF</button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="po-quotations-table-container">
              <div className="table-responsive-wrapper">
                <table className="po-quotations-table">
                  <thead className="view-quotation-thead">
                    <tr>
                      <th>PO Number</th>
                      <th>Party Name</th>
                      <th>Date</th>
                      <th>Amount</th>
                      <th style={{textAlign:'center'}}>Actions</th>
                    </tr>
                  </thead>
                  <tbody className="view-quotation-tbody">
                    {isLoading ? (
                      <tr><td colSpan={5}>Loading...</td></tr>
                    ) : filteredRows.length === 0 ? (
                      <tr><td colSpan={5}>No Purchase Orders found</td></tr>
                    ) : (
                      filteredRows.map(r => (
                        <tr key={r.poNumber} className="view-quotation-tr-alt">
                          <td>{r.poNumber}</td>
                          <td>{r.partyName}</td>
                          <td>{r.date}</td>
                          <td>{r.amount}</td>
                          <td style={{display:'flex', gap:'8px', justifyContent:'center'}}>
                            <button className="quoation-edit-btn" title="Download PDF" onClick={() => downloadPoPdf(r.poNumber)}><FaDownload /></button>
                            <button className="quoation-delete-btn" title="Delete" onClick={() => handleDelete(r.poNumber)}><FaTrash /></button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              {page + 1 < totalPages && (
                <div style={{textAlign:'center', marginTop:'16px'}}>
                  <button className="quoation-add-btn" style={{width:'12rem'}} onClick={loadMore}>Load More</button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ViewPO;
