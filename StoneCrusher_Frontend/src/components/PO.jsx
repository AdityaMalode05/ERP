import React, { useEffect, useState } from 'react';
import { toast, ToastContainer } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import 'react-toastify/dist/ReactToastify.css';
import Header from './Header';
import Sidebar from './SideBar';
import { savePoNumber, searchQuotationInPo } from '../services/po';
import './css/Quotation.css';
import './css/dashboard.css';
import './css/PO.css';

// Simplified PO screen aligned with existing quotation theme
const PO = () => {
  const navigate = useNavigate();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [form, setForm] = useState({
    quotationNumber: '',
    poNumber: '',
    poDate: '',
    totalAmount: 0,
    advance: '',
    paymentMode: 'Cash',
    transactionNumber: '',
    partyName: ''
  });
  const [advanceError, setAdvanceError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSidebarCollapse = (collapsed) => setIsSidebarCollapsed(collapsed);

  const handleChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const resetForm = () => {
    setForm({
      quotationNumber: '',
      poNumber: '',
      poDate: '',
      totalAmount: 0,
      advance: '',
      paymentMode: 'Cash',
      transactionNumber: '',
      partyName: ''
    });
    setAdvanceError('');
  };

  const formatQuotationInput = (value) => {
    const digits = value.replace(/\D/g, '');
    if (digits.length <= 2) return digits;
    if (digits.length <= 4) return digits.slice(0,2) + '-' + digits.slice(2);
    return digits.slice(0,2) + '-' + digits.slice(2,4) + '/' + digits.slice(4,7);
  };

  const handleQuotationSearch = async () => {
    if (!form.quotationNumber) return;
    try {
      const response = await searchQuotationInPo(form.quotationNumber.replace(/\//g,'-'));
      if (response && response.items?.length) {
        const formattedQuotationNumber = response.quotationNumber.replace(/\D/g, '');
        const dateSuffix = new Date().toISOString().slice(0,10).replace(/-/g,'').slice(0,4);
        const generatedPoNumber = `PO${formattedQuotationNumber}${dateSuffix}`;
        const totalAmount = response.items.reduce((sum, item) => sum + (parseFloat(item.amount)||0), 0);
        handleChange('quotationNumber', response.quotationNumber);
        handleChange('poNumber', generatedPoNumber);
        handleChange('poDate', new Date().toISOString().slice(0,10));
        handleChange('totalAmount', totalAmount);
        handleChange('partyName', response.partyName || response.customerName || '');
        toast.success('Quotation loaded');
      } else {
        resetForm();
        toast.error('Quotation not found');
      }
    } catch (e) {
      resetForm();
      toast.error('Quotation not found');
    }
  };

  const handleAdvanceChange = (v) => {
    if (!/^\d*$/.test(v)) return; // digits only
    handleChange('advance', v);
    if (Number(v) > Number(form.totalAmount)) setAdvanceError('Advance cannot exceed total');
    else setAdvanceError('');
  };

  const handleSubmit = async () => {
    if (!form.quotationNumber) {
      toast.error('Quotation number required');
      return;
    }
    if (!form.poNumber) {
      toast.error('Generate PO first');
      return;
    }
    if (advanceError) return;
    setIsSubmitting(true);
    try {
      // Send full PO form data (backend expects full PO payload now)
      const payload = {
        poNumber: form.poNumber,
        poDate: form.poDate,
        totalAmount: form.totalAmount,
        poAmount: form.advance, // mapping advance to poAmount if backend uses this name
        paymentMode: form.paymentMode,
        transactionNumber: form.transactionNumber,
        partyName: form.partyName
      };
      await savePoNumber(form.quotationNumber, payload);
      toast.success('PO saved');
      resetForm();
    } catch (e) {
      toast.error(e.message || 'Failed to save PO');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Header />
      <ToastContainer position="top-right" autoClose={3000} />
      <div className="quoation-container">
        <Sidebar onCollapsedChange={handleSidebarCollapse} />
        <div className="quoation-main">
          <div className={`quoation-content ${isSidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
            <div className="quoation-card">
              <div className="quoation-header">
                <div className="quoation-header-row">
                  <h1 className="quoation-title">Purchase Order (PO)</h1>
                  <button type="button" className="quoation-close-btn" onClick={() => navigate(-1)}>Close</button>
                </div>
              </div>

              <div className="quoation-row">
                <div className="quoation-reference-name">
                  <div className="po-input-with-btn">
                    <input
                      className="quoation-input quoation-input-ref"
                      placeholder="Quotation Number"
                      value={form.quotationNumber}
                      onChange={(e)=>handleChange('quotationNumber', formatQuotationInput(e.target.value))}
                    />
                    <button
                      type="button"
                      onClick={handleQuotationSearch}
                      className="quoation-add-btn po-fetch-btn"
                    >Fetch</button>
                  </div>
                </div>
                <div className="quoation-quotation-no">
                  <input className="quoation-input" placeholder="PO Number" value={form.poNumber} readOnly />
                </div>
                <div className="quoation-quotation-date">
                  <input className="quoation-input" type="date" value={form.poDate} onChange={(e)=>handleChange('poDate', e.target.value)} />
                </div>
              </div>

              <div className="quoation-row">
                <div className="quoation-party-name">
                  <input className="quoation-input" placeholder="Party Name" value={form.partyName} onChange={(e)=>handleChange('partyName', e.target.value)} />
                </div>
                <div className="quoation-contact-no">
                  <input className="quoation-input" placeholder="Total Amount" value={form.totalAmount ? form.totalAmount.toFixed(2) : ''} readOnly />
                </div>
                <div className="quoation-contact-no">
                  <input className="quoation-input" placeholder="PO Amount" value={form.advance} onChange={(e)=>handleAdvanceChange(e.target.value)} />
                </div>
                <div className="quoation-trip">
                  <select className="quoation-input" value={form.paymentMode} onChange={(e)=>handleChange('paymentMode', e.target.value)}>
                    <option value="Cash">Cash</option>
                    <option value="UPI">UPI</option>
                    <option value="Online">Online Transfer</option>
                    <option value="Cheque">Cheque</option>
                    <option value="Card">Credit/Debit Card</option>
                  </select>
                </div>
              </div>

              <div className="quoation-row" style={{display:'flex', alignItems:'center'}}>
                <div className="po-input-single" style={{flex:'0 0 auto'}}>
                  <input className="quoation-input quoation-input-ref" placeholder="Transaction Number" value={form.transactionNumber} onChange={(e)=>handleChange('transactionNumber', e.target.value)} />
                </div>
              </div>

              {advanceError && <div style={{ color:'red', marginTop:'-10px', marginLeft:'10px' }}>{advanceError}</div>}

              <div className="quoation-buttons" style={{ marginTop:'20px' }}>
                <div className="quoation-actions">
                  <div className="quoation-button-wrapper"><button type="button" onClick={resetForm} className="quoation-reset-btn">Reset</button></div>
                  <div className="quoation-button-wrapper"><button type="button" onClick={handleSubmit} disabled={isSubmitting || !!advanceError} className="quoation-submit-btn">{isSubmitting ? 'Saving...' : 'Save PO'}</button></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default PO;
