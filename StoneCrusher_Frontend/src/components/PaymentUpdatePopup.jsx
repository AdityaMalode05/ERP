import React, { useState, useEffect, useRef } from 'react';
import ReactDOM from 'react-dom';
import './css/payment-update-popup.css';

const PaymentUpdatePopup = ({ show, payableAmount = 0, onClose, onSave }) => {
  const [receiveAmount, setReceiveAmount] = useState('');
  const [paymentMode, setPaymentMode] = useState('Cash');
  const modalRef = useRef(null);

  useEffect(() => {
    if (show) {
      setReceiveAmount('');
      setPaymentMode('Cash');
      setTimeout(() => {
        const el = modalRef.current && modalRef.current.querySelector('input,select,button');
        el && el.focus();
      }, 50);
    }
  }, [show]);

  if (!show) return null;

  const handleSave = () => {
    const num = parseFloat(receiveAmount) || 0;
    onSave && onSave({ receiveAmount: num, paymentMode });
  };

  return ReactDOM.createPortal(
    <div className="payup-overlay" onMouseDown={(e) => { if (e.target.classList.contains('payup-overlay')) onClose && onClose(); }}>
      <div className="payup-modal" ref={modalRef} role="dialog" aria-modal="true">
        <header className="payup-header">
          <h3>Payment update</h3>
          <button className="payup-close" onClick={onClose}>×</button>
        </header>
        <div className="payup-body">
          <p>Payable amount</p>
          <div className="payup-amount">₹{Number(payableAmount).toFixed(2)}</div>

          <label style={{display:'block',marginTop:12}}>Receive amount</label>
          <input value={receiveAmount} onChange={e => setReceiveAmount(e.target.value)} placeholder="0.00" />

          <label style={{display:'block',marginTop:12}}>Payment mode</label>
          <select value={paymentMode} onChange={e => setPaymentMode(e.target.value)}>
            <option>Cash</option>
            <option>UPI</option>
            <option>Bank Transfer</option>
            <option>Cheque</option>
          </select>
        </div>
        <footer className="payup-footer">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave}>Save Payment</button>
        </footer>
      </div>
    </div>, document.body
  );
};

export default PaymentUpdatePopup;
