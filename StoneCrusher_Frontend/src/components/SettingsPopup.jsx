import React, { useState, useEffect, useRef } from "react";
import "./css/settings-popup.css";

// Helper to get theme from body attribute
function useTheme() {
  const [theme, setTheme] = React.useState(document.body.getAttribute('data-theme') || 'light');
  React.useEffect(() => {
    const observer = new MutationObserver(() => {
      setTheme(document.body.getAttribute('data-theme') || 'light');
    });
    observer.observe(document.body, { attributes: true, attributeFilter: ['data-theme'] });
    return () => observer.disconnect();
  }, []);
  return theme;
}

const SettingsPopup = ({ show, onClose }) => {
  const theme = useTheme();
  console.log('SettingsPopup render, theme=', theme, 'show=', show);
  const [active, setActive] = useState('quotation');
  const [quotationFormat, setQuotationFormat] = useState(() => {
    try { return localStorage.getItem('quotationFormat') || 'a'; } catch { return 'a'; }
  });
  const [companyPrefix, setCompanyPrefix] = useState(() => {
    try { return localStorage.getItem('companyPrefix') || 'ZER'; } catch { return 'ZER'; }
  });
  const [saved, setSaved] = useState(false);
  const modalRef = useRef(null);

  const saveSettings = () => {
    try {
      localStorage.setItem('quotationFormat', quotationFormat);
      localStorage.setItem('companyPrefix', companyPrefix);
      // show transient saved confirmation inside modal, then close after short delay
      setSaved(true);
      setTimeout(() => {
        setSaved(false);
        onClose && onClose();
      }, 1200);
    } catch (e) {
      console.error('Failed to save settings', e);
    }
  };

  const [showFormats, setShowFormats] = useState(false);
  const [selectedFormats, setSelectedFormats] = useState(() => {
    try {
      const raw = localStorage.getItem('selectedFormats');
      return raw ? JSON.parse(raw) : ['quotation'];
    } catch {
      return ['quotation'];
    }
  });

  // Make formats mutually exclusive: only one selection allowed at a time.
  const toggleFormat = (name) => {
    const next = [name];
    try { localStorage.setItem('selectedFormats', JSON.stringify(next)); } catch(e){}
    setSelectedFormats(next);
  };

  // Focus first focusable element when modal opens
  useEffect(() => {
    if (modalRef.current) {
      const el = modalRef.current.querySelector('input,button,select,textarea');
      el && el.focus();
    }
  }, []);

  const generateSample = () => {
    // generate financial year from current date, e.g., 2025 -> 25-26
    const now = new Date();
    const year = now.getFullYear();
    const short = (y) => ('' + y).slice(-2);
    const fy = year % 100 === 0 ? `${short(year-1)}-${short(year)}` : `${short(year)}-${short(year+1)}`;
    const serial = '001';
    if (quotationFormat === 'a') return `${fy}/${serial}`;
    if (quotationFormat === 'b') return `QTN/${fy}/${serial}`;
    // c
    const prefix = (companyPrefix || 'ZER').toUpperCase().slice(0,3);
    return `${prefix}/QUO/${fy}/${serial}`;
  };
  const handleBackdropClick = (e) => {
    if (e.target.classList && e.target.classList.contains('settings-popup-overlay')) {
      onClose && onClose();
    }
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose && onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className={`settings-popup-overlay settings-popup-overlay--${theme}`} role="dialog" aria-modal="true" onMouseDown={handleBackdropClick}>
      <div ref={modalRef} className={`settings-popup settings-popup--${theme} settings-popup-large`} role="document">
        <header className="settings-popup-header">
          <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
            <div style={{width:36,height:36, borderRadius:8, background:'var(--accent, #d4a931)', display:'flex', alignItems:'center', justifyContent:'center', color:'#111', fontWeight:700}}>S</div>
            <div>
              <h3 className="settings-popup-title">{showFormats ? 'Add Format' : 'Application Settings'}</h3>
              <div style={{fontSize:'.85rem', color:'var(--muted, rgba(0,0,0,0.6))'}}>{showFormats ? 'Define number and template formats' : 'Change app defaults and formats'}</div>
            </div>
          </div>
          <div style={{display:'flex', alignItems:'center', gap:8}}>
            <button className="settings-popup-close" onClick={onClose} aria-label="Close settings">×</button>
          </div>
        </header>

        <div className="settings-popup-body">
          {/* If Formats mode is active, show the format-specific sidebar and content. Otherwise show general settings layout */}
          {showFormats ? (
            <>
              <aside className="settings-popup-sidebar">
                <div className="settings-popup-back" onClick={() => setShowFormats(false)}>← Back to Settings</div>
                <div style={{height:10}} />
                <div className={`settings-popup-option ${active==='quotation'?'active':''}`} onClick={() => setActive('quotation')}>Quotation Number Format</div>
                <div className={`settings-popup-option ${active==='template'?'active':''}`} onClick={() => setActive('template')}>Template Format</div>
                <div className={`settings-popup-option ${active==='employee'?'active':''}`} onClick={() => setActive('employee')}>Employee Format</div>
              </aside>
              <main className="settings-popup-content">
                {active === 'quotation' && (
                  <>
                    <h4 className="settings-section-title">Quotation Number Format</h4>
                    <p className="settings-section-sub">Choose how quotation numbers are generated.</p>
                    <div className="settings-card">
                      <div className="quo-radio-row">
                        <label className="quo-item">
                          <div style={{display:'flex', alignItems:'center'}}>
                            <input type="checkbox" checked={selectedFormats.includes('quotation')} onChange={() => toggleFormat('quotation')} />
                            <span className="quo-radio-title">Quotation Number Format</span>
                          </div>
                          <small className="quo-radio-desc">Shows options for quotation numbering</small>
                        </label>

                        <label className="quo-item">
                          <div style={{display:'flex', alignItems:'center'}}>
                            <input type="checkbox" checked={selectedFormats.includes('template')} onChange={() => toggleFormat('template')} />
                            <span className="quo-radio-title">Template Format</span>
                          </div>
                          <small className="quo-radio-desc">Template defaults and placeholders</small>
                        </label>

                        <label className="quo-item">
                          <div style={{display:'flex', alignItems:'center'}}>
                            <input type="checkbox" checked={selectedFormats.includes('employee')} onChange={() => toggleFormat('employee')} />
                            <span className="quo-radio-title">Employee Number Format</span>
                          </div>
                          <small className="quo-radio-desc">Employee numbering rules</small>
                        </label>
                      </div>

                      {selectedFormats.includes('quotation') && (
                        <div style={{marginTop:12}}>
                          <label style={{display:'block', marginBottom:6}}>Company prefix (for option c)</label>
                          <input value={companyPrefix} onChange={e => setCompanyPrefix(e.target.value.toUpperCase())} style={{padding:8, borderRadius:6, width:180}} />
                        </div>
                      )}

                      <div style={{marginTop:12}}>
                        <label style={{display:'block', marginBottom:6}}>Preview</label>
                        <div className="settings-popup-preview">
                          {selectedFormats.length === 0 ? <em>No formats selected</em> : (
                            selectedFormats.map(f => (
                              <div key={f}>{f === 'quotation' ? generateSample() : (f === 'template' ? 'Template: default' : 'Employee: EMP/001')}</div>
                            ))
                          )}
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {active === 'template' && (
                  <>
                    <h4 className="settings-section-title">Template Format</h4>
                    <p className="settings-section-sub">Configure template defaults</p>
                    <div className="settings-card">Template options go here</div>
                  </>
                )}

                {active === 'employee' && (
                  <>
                    <h4 className="settings-section-title">Employee Format</h4>
                    <p className="settings-section-sub">Configure employee numbering</p>
                    <div className="settings-card">Employee options go here</div>
                  </>
                )}
              </main>
            </>
          ) : (
            <>
              <aside className="settings-popup-sidebar">
                <div className={`settings-popup-option`} onClick={() => { setShowFormats(true); setActive('quotation'); }}>Formats</div>
              </aside>
              <main className="settings-popup-content">
                <h4 className="settings-section-title">General</h4>
                <p className="settings-section-sub">Adjust application-wide settings like formats and defaults.</p>
                <div className="settings-grid">
                  <div className="settings-card">
                    <label>Default Currency</label>
                    <select defaultValue="INR">
                      <option>INR</option>
                      <option>USD</option>
                      <option>EUR</option>
                    </select>
                  </div>
                  <div className="settings-card">
                    <label>Date Format</label>
                    <select defaultValue="DD/MM/YYYY">
                      <option>DD/MM/YYYY</option>
                      <option>MM/DD/YYYY</option>
                    </select>
                  </div>
                </div>
              </main>
            </>
          )}
        </div>

        <footer className="settings-popup-footer">
          <div style={{flex:1}}>
            {saved && <span style={{color:'var(--accent,#0a6)', fontWeight:600}}>Saved</span>}
          </div>
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={saveSettings}>Save changes</button>
        </footer>
      </div>
    </div>
  );
};

export default SettingsPopup;
