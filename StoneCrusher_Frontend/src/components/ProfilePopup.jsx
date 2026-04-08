// src/components/ProfilePopup.jsx
import React from "react";
import { FaUserCircle, FaTimes as FaCircleXmark } from "react-icons/fa";
import "./css/profile-popup.css";

const ProfilePopup = ({
  showModal,
  showBankModal,
  showGSTModal,
  onClose,
  profile,
  onInputChange,
  onProfileUpdate,
  onBankUpdate,
  onGSTUpdate,
  onLogout,
  onBankClick,
  onProfileClick,
  onGSTClick,
  uploadedImage,
  onImageUpload
}) => {
  return (
    <>
      {/* Profile Modal */}
      {showModal && (
        <div className="profile-fullscreen-wrapper">
          <div className="profile-backdrop" onClick={onClose}></div>
          <div className="profile-card">
            <button
              className="profile-close-button"
              onClick={onClose}
              aria-label="Close profile popup"
            >
              ×
            </button>
            <header className="profile-header">
              <div className="profile-logo">
                <FaUserCircle className="profile-icon" />
              </div>
              <h1 className="profile-title">
                My<span className="highlight"> Profile</span>
              </h1>
              <div className="profile-settings" style={{display:'flex',alignItems:'center',gap:'8px',marginTop:'8px'}}>
                <span style={{display:'flex',alignItems:'center',gap:'6px',fontWeight:'bold',fontSize:'1rem'}}>
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" viewBox="0 0 24 24" style={{verticalAlign:'middle'}}><path d="M12 15.5A3.5 3.5 0 1 1 12 8.5a3.5 3.5 0 0 1 0 7zm8.94-2.66l-1.73-.27a7.03 7.03 0 0 0-.51-1.23l1.04-1.43a.5.5 0 0 0-.06-.65l-1.42-1.42a.5.5 0 0 0-.65-.06l-1.43 1.04c-.39-.22-.8-.4-1.23-.51l-.27-1.73A.5.5 0 0 0 15.5 7h-2a.5.5 0 0 0-.5.43l-.27 1.73c-.43.11-.84.29-1.23.51l-1.43-1.04a.5.5 0 0 0-.65.06l-1.42 1.42a.5.5 0 0 0-.06.65l1.04 1.43c-.22.39-.4.8-.51 1.23l-1.73.27A.5.5 0 0 0 4.5 13v2c0 .25.18.46.43.5l1.73.27c.11.43.29.84.51 1.23l-1.04 1.43a.5.5 0 0 0 .06.65l1.42 1.42a.5.5 0 0 0 .65.06l1.43-1.04c.39.22.8.4 1.23.51l.27 1.73c.04.25.25.43.5.43h2c.25 0 .46-.18.5-.43l.27-1.73c.43-.11.84-.29 1.23-.51l1.43 1.04c.2.15.48.13.65-.06l1.42-1.42a.5.5 0 0 0 .06-.65l-1.04-1.43c.22-.39.4-.8.51-1.23l1.73-.27c.25-.04.43-.25.43-.5v-2a.5.5 0 0 0-.43-.5z"/></svg>
                  Settings
                </span>
              </div>
              <p className="profile-subtitle">Manage your business information</p>
            </header>
            <form onSubmit={onProfileUpdate} className="profile-form">
              <div className="profile-input-group">
                <label htmlFor="stoneCrusherName" className="profile-label">
                  Business Name
                </label>
                <input
                  id="stoneCrusherName"
                  name="stoneCrusherName"
                  type="text"
                  value={profile.stoneCrusherName || ''}
                  onChange={onInputChange}
                  placeholder="Enter your business name"
                  className="profile-input"
                />
              </div>
              
              <div className="profile-row">
                <div className="profile-input-group">
                  <label htmlFor="contactNumber" className="profile-label">
                    Contact Number
                  </label>
                  <input
                    id="contactNumber"
                    name="contactNumber"
                    type="text"
                    value={profile.contactNumber || ''}
                    onChange={onInputChange}
                    placeholder="Enter contact number"
                    className="profile-input"
                  />
                </div>
                <div className="profile-input-group">
                  <label htmlFor="emailId" className="profile-label">
                    Email Address
                  </label>
                  <input
                    id="emailId"
                    name="emailId"
                    type="email"
                    value={profile.emailId || ''}
                    onChange={onInputChange}
                    placeholder="Enter email address"
                    className="profile-input"
                  />
                </div>
              </div>
              
              <div className="profile-input-group">
                <label htmlFor="ownerName" className="profile-label">
                  Owner Name
                </label>
                <input
                  id="ownerName"
                  name="ownerName"
                  type="text"
                  value={profile.ownerName || ''}
                  onChange={onInputChange}
                  placeholder="Enter owner name"
                  className="profile-input"
                />
              </div>
              
              <div className="profile-input-group">
                <label htmlFor="ownerContactNumber" className="profile-label">
                  Owner Contact
                </label>
                <input
                  id="ownerContactNumber"
                  name="ownerContactNumber"
                  type="text"
                  value={profile.ownerContactNumber || ''}
                  onChange={onInputChange}
                  placeholder="Enter owner contact number"
                  className="profile-input"
                />
              </div>
              
              <div className="profile-input-group">
                <label htmlFor="address" className="profile-label">
                  Business Address
                </label>
                <input
                  id="address"
                  name="address"
                  type="text"
                  value={profile.address || ''}
                  onChange={onInputChange}
                  placeholder="Enter complete business address"
                  className="profile-input"
                />
              </div>
              
              <div className="profile-actions">
                <div className="profile-navigation-buttons">
                  <button
                    type="button"
                    className="profile-button profile-info"
                    onClick={onBankClick}
                  >
                    Bank Details
                  </button>
                  <button
                    type="button"
                    className="profile-button profile-warning"
                    onClick={onGSTClick}
                  >
                    GST Details
                  </button>
                  <button type="submit" className="profile-button profile-primary">
                    Update Profile
                  </button>
                </div>
                <div className="profile-logout-button">
                  <button
                    type="button"
                    className="profile-button profile-secondary"
                    onClick={onLogout}
                  >
                    Logout
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bank Details Modal */}
      {showBankModal && (
        <div className="profile-fullscreen-wrapper">
          <div className="profile-backdrop" onClick={onClose}></div>
          <div className="profile-card bank-details-card">
            <button
              className="profile-close-button"
              onClick={onClose}
              aria-label="Close bank details popup"
            >
              ×
            </button>
            <header className="profile-header">
              <div className="profile-logo">
                <span className="bank-icon">🏦</span>
              </div>
              <h1 className="profile-title">
                Bank<span className="highlight"> Details</span>
              </h1>
              <p className="profile-subtitle">Manage your banking information</p>
            </header>
            <form onSubmit={onBankUpdate} className="profile-form">
              <div className="profile-row">
                <div className="profile-input-group">
                  <label htmlFor="accountNumber" className="profile-label">
                    Account Number
                  </label>
                  <input
                    id="accountNumber"
                    name="accountNumber"
                    type="text"
                    value={profile.accountNumber || ''}
                    onChange={onInputChange}
                    placeholder="Enter account number"
                    className="profile-input"
                  />
                </div>
                <div className="profile-input-group">
                  <label htmlFor="ifscCode" className="profile-label">
                    IFSC Code
                  </label>
                  <input
                    id="ifscCode"
                    name="ifscCode"
                    type="text"
                    value={profile.ifscCode || ''}
                    onChange={onInputChange}
                    placeholder="Enter IFSC code"
                    className="profile-input"
                  />
                </div>
              </div>
              
              <div className="profile-input-group">
                <label htmlFor="accountHolderName" className="profile-label">
                  Account Holder Name
                </label>
                <input
                  id="accountHolderName"
                  name="accountHolderName"
                  type="text"
                  value={profile.accountHolderName || ''}
                  onChange={onInputChange}
                  placeholder="Enter account holder name"
                  className="profile-input"
                />
              </div>
              
              <div className="profile-row">
                <div className="profile-input-group">
                  <label htmlFor="bankName" className="profile-label">
                    Bank Name
                  </label>
                  <input
                    id="bankName"
                    name="bankName"
                    type="text"
                    value={profile.bankName || ''}
                    onChange={onInputChange}
                    placeholder="Enter bank name"
                    className="profile-input"
                  />
                </div>
                <div className="profile-input-group">
                  <label htmlFor="branchName" className="profile-label">
                    Branch Name
                  </label>
                  <input
                    id="branchName"
                    name="branchName"
                    type="text"
                    value={profile.branchName || ''}
                    onChange={onInputChange}
                    placeholder="Enter branch name"
                    className="profile-input"
                  />
                </div>
              </div>
              
              <div className="profile-input-group">
                <label htmlFor="qrCode" className="profile-label">
                  Upload QR Code
                </label>
                <div className="profile-file-wrapper">
                  <input
                    id="qrCode"
                    type="file"
                    onChange={onImageUpload}
                    accept="image/png, image/jpeg"
                    className="profile-file-input"
                  />
                  <div className="profile-file-display">
                    <span className="file-icon">📁</span>
                    <span>Choose QR Code Image</span>
                  </div>
                </div>
                {uploadedImage && (
                  <div className="profile-image-preview">
                    <img 
                      src={uploadedImage} 
                      alt="QR Code Preview" 
                      className="profile-preview-image"
                    />
                  </div>
                )}
              </div>
              
              <div className="profile-actions">
                <div className="profile-navigation-buttons">
                  <button
                    type="button"
                    className="profile-button profile-info"
                    onClick={onProfileClick}
                  >
                    Profile
                  </button>
                  <button
                    type="button"
                    className="profile-button profile-warning"
                    onClick={onGSTClick}
                  >
                    GST Details
                  </button>
                  <button type="submit" className="profile-button profile-primary">
                    Update Bank Details
                  </button>
                </div>
                <div className="profile-logout-button">
                  <button
                    type="button"
                    className="profile-button profile-secondary"
                    onClick={onLogout}
                  >
                    Logout
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* GST Details Modal */}
      {showGSTModal && (
        <div className="profile-fullscreen-wrapper">
          <div className="profile-backdrop" onClick={onClose}></div>
          <div className="profile-card gst-details-card">
            <button
              className="profile-close-button"
              onClick={onClose}
              aria-label="Close GST details popup"
            >
              ×
            </button>
            <header className="profile-header">
              <div className="profile-logo">
                <span className="gst-icon">📋</span>
              </div>
              <h1 className="profile-title">
                GST<span className="highlight"> Details</span>
              </h1>
              <p className="profile-subtitle">Manage your GST information</p>
            </header>
            <form onSubmit={onGSTUpdate} className="profile-form">
              <div className="profile-input-group">
                <label htmlFor="gstName" className="profile-label">
                  GST Name
                </label>
                <input
                  id="gstName"
                  name="gstName"
                  type="text"
                  value={profile.gstName || ''}
                  onChange={onInputChange}
                  placeholder="Enter GST registered name"
                  className="profile-input"
                />
              </div>
              
              <div className="profile-input-group">
                <label htmlFor="gstNumber" className="profile-label">
                  GST Number
                </label>
                <input
                  id="gstNumber"
                  name="gstNumber"
                  type="text"
                  value={profile.gstNumber || ''}
                  onChange={onInputChange}
                  placeholder="Enter GST number (e.g., 12ABCDE1234F1Z5)"
                  className="profile-input"
                />
              </div>
              
              <div className="profile-actions">
                <div className="profile-navigation-buttons">
                  <button
                    type="button"
                    className="profile-button profile-info"
                    onClick={onProfileClick}
                  >
                    Profile
                  </button>
                  <button
                    type="button"
                    className="profile-button profile-info"
                    onClick={onBankClick}
                  >
                    Bank Details
                  </button>
                  <button type="submit" className="profile-button profile-primary">
                    Update GST Details
                  </button>
                </div>
                <div className="profile-logout-button">
                  <button
                    type="button"
                    className="profile-button profile-secondary"
                    onClick={onLogout}
                  >
                    Logout
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default ProfilePopup;
