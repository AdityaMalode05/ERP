import React, { useState, useEffect } from "react";
import { FaMoon, FaSun } from "react-icons/fa";
import { Link, useNavigate } from "react-router-dom";
import {
  FaUserCircle,
  FaSignOutAlt,
  FaChevronUp,
  FaBars,
} from "react-icons/fa";
import { fetchProfileData, updateProfileData } from "../services/profile";
import { updateBankDetails, updateGstDetails, fetchProfile, updateProfile } from "../services/bankGstService";
import { logoutApi } from "../services/loginApi";
import ProfilePopup from "./ProfilePopup";
import SettingsPopup from "./SettingsPopup";
import { createPortal } from "react-dom";
import "./css/header.css";

const Header = ({ onMobileMenuToggle }) => {
  const [showSettings, setShowSettings] = useState(false);
  const navigate = useNavigate();
  const [showModal, setShowModal] = useState(false);
  const [username, setUsername] = useState("");
  const [showBankModal, setShowBankModel] = useState(false);
  const [showGSTModal, setShowGSTModal] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [uploadedImage, setUploadedImage] = useState(null);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [profile, setProfile] = useState({
    id: 1,
    stoneCrusherName: "",
    contactNumber: "",
    emailId: "",
    ownerName: "",
    ownerContactNumber: "",
    address: "",
    accountNumber: "",
    ifscCode: "",
    accountHolderName: "",
    bankName: "",
    branchName: "",
    qrCodeBase64: "",
    gstName: "",
    gstNumber: "",
  });
  // Theme state: 'light' or 'dark'
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'light');

  useEffect(() => {
    document.body.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  }

  // Add initial profile fetch
  useEffect(() => {
    const getInitialProfileData = async () => {
      try {
        const profileId = 1;
        const data = await fetchProfile(profileId);
        console.log("Initial profile data fetch:", data);
        setProfile(data);
      } catch (error) {
        console.error("Failed to fetch initial profile data:", error);
      }
    };
    getInitialProfileData();
  }, []);

  useEffect(() => {
    // Only fetch profile data when modals are opened to ensure we have latest data
    if (showModal || showBankModal || showGSTModal) {
      const getProfileData = async () => {
        try {
          const profileId = 1;
          const data = await fetchProfile(profileId);
          console.log("Fetched profile data:", data);
          setProfile(data);
        } catch (error) {
          console.error("Failed to fetch profile data:", error);
        }
      };
      getProfileData();
    }
  }, [showModal, showBankModal, showGSTModal]);

  useEffect(() => {
    const storedUsername = localStorage.getItem("username");
    if (storedUsername) {
      setUsername(storedUsername);
    }
  }, []);

  // Scroll to top functionality
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 300);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      // Don't close if clicking on user-profile (let the toggle handle it)
      // Only close if clicking completely outside
      if (showDropdown && !event.target.closest('.user-profile') && !event.target.closest('.dropdown-menu')) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showDropdown]);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  const handleLogout = async () => {
    setShowDropdown(false); // Close dropdown immediately
    try {
      await logoutApi();
      navigate("/");
    } catch (error) {
      console.error("Logout error:", error);
      alert("Error logging out.");
    }
  };

  const handleClick = (event) => {
    event.stopPropagation(); // Prevent event bubbling
    console.log('Profile clicked, current showDropdown:', showDropdown);
    setShowDropdown(prev => {
      const newValue = !prev;
      console.log('Setting showDropdown to:', newValue);
      return newValue;
    });
  };

  const handleClose = () => {
    setShowModal(false);
    setShowBankModel(false);
    setShowGSTModal(false);
  };

  const handleBankClick = () => {
    setShowModal(false);
    setShowBankModel(true);
    setShowGSTModal(false);
  };

  const handleGSTClick = () => {
    setShowModal(false);
    setShowBankModel(false);
    setShowGSTModal(true);
  };

  const handleProfileClick = () => {
    setShowModal(true);
    setShowBankModel(false);
    setShowGSTModal(false);
    setShowDropdown(false); // Close dropdown when opening profile modal
  };

  const handleInputChange = e => {
    const { name, value } = e.target;
    console.log(`Input changed: ${name} = ${value}`);
    
    // Special debugging for GST fields
    if (name === 'gstName' || name === 'gstNumber') {
      console.log(`🎯 GST field updated: ${name} = ${value}`);
    }
    
    setProfile(prevProfile => {
      const updatedProfile = {
        ...prevProfile,
        [name]: value,
      };
      console.log("Updated profile state:", updatedProfile);
      
      // Special debugging for GST fields in state
      if (name === 'gstName' || name === 'gstNumber') {
        console.log(`🎯 GST fields in state: gstName="${updatedProfile.gstName}", gstNumber="${updatedProfile.gstNumber}"`);
      }
      
      return updatedProfile;
    });
  };

  const handleProfileUpdate = async e => {
    e.preventDefault();
    try {
      // Create update payload with all current profile data
      const updatePayload = {
        ...profile,
        // Include QR code if it exists
        qrCodeScanner: profile.qrCodeBase64 || profile.qrCodeScanner,
      };
      
      // Remove qrCodeBase64 from payload as backend expects qrCodeScanner
      if (updatePayload.qrCodeBase64) {
        delete updatePayload.qrCodeBase64;
      }
      
      console.log("Updating profile with payload:", updatePayload);
      await updateProfile(profile.id, updatePayload);
      
      // Refetch the updated data
      const updatedProfile = await fetchProfile(profile.id);
      setProfile(updatedProfile);
      alert("Profile updated successfully!");
    } catch (error) {
      console.error("Failed to update profile:", error);
      alert("Failed to update profile.");
    }
  };

  const handleBankUpdate = async e => {
    e.preventDefault();
    console.log("🏦 Bank Update form submitted!");
    console.log("🏦 Current profile state before Bank update:", profile);
    
    try {
      // Create update payload with all profile data
      const updatePayload = {
        ...profile,
        // Include QR code if it exists in base64 format
        qrCodeScanner: profile.qrCodeBase64 || profile.qrCodeScanner,
      };
      
      // Remove qrCodeBase64 from payload as backend expects qrCodeScanner
      if (updatePayload.qrCodeBase64) {
        delete updatePayload.qrCodeBase64;
      }
      
      console.log("🏦 Bank Update payload being sent:", updatePayload);
      console.log("🏦 Bank fields in payload:", {
        bankName: updatePayload.bankName,
        accountNumber: updatePayload.accountNumber,
        ifscCode: updatePayload.ifscCode,
        accountHolderName: updatePayload.accountHolderName,
        branchName: updatePayload.branchName
      });
      
      // Use dedicated bank service
      const response = await updateBankDetails(profile.id, updatePayload);
      console.log("🏦 Bank Update API response:", response);
      
      // Refetch the updated data using the new service
      const updatedProfile = await fetchProfile(profile.id);
      console.log("🏦 Refetched profile after Bank update:", updatedProfile);
      setProfile(updatedProfile);
      alert("Bank details updated successfully!");
    } catch (error) {
      console.error("🏦 Failed to update bank details:", error);
      alert("Failed to update bank details.");
    }
  };

  const handleGSTUpdate = async e => {
    e.preventDefault();
    console.log("📋 GST Update form submitted!");
    console.log("📋 Current profile state before GST update:", profile);
    
    try {
      // Create update payload with all profile data - identical to Bank update logic
      const updatePayload = {
        ...profile,
        // Include QR code if it exists in base64 format
        qrCodeScanner: profile.qrCodeBase64 || profile.qrCodeScanner,
      };
      
      // Remove qrCodeBase64 from payload as backend expects qrCodeScanner
      if (updatePayload.qrCodeBase64) {
        delete updatePayload.qrCodeBase64;
      }
      
      console.log("📋 GST Update payload being sent:", updatePayload);
      console.log("📋 GST fields in payload:", {
        gstName: updatePayload.gstName,
        gstNumber: updatePayload.gstNumber
      });
      
      // Use dedicated GST service
      const response = await updateGstDetails(profile.id, updatePayload);
      console.log("📋 GST Update API response:", response);
      
      // Refetch the updated data using the new service
      const updatedProfile = await fetchProfile(profile.id);
      console.log("📋 Refetched profile after GST update:", updatedProfile);
      setProfile(updatedProfile);
      alert("GST details updated successfully!");
    } catch (error) {
      console.error("📋 Failed to update GST details:", error);
      alert("Failed to update GST details.");
    }
  };

  const handleImageUpload = async event => {
    const file = event.target.files[0];
    if (file) {
      try {
        const base64String = await convertToBase64(file);
        setUploadedImage(URL.createObjectURL(file));
        setProfile(prev => ({
          ...prev,
          qrCodeBase64: base64String,
        }));
      } catch (error) {
        console.error("Error converting image:", error);
        alert("Error uploading image");
      }
    }
  };

  const convertToBase64 = file => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const base64String = reader.result.toString().replace(/^data:(.*,)?/, "");
        resolve(base64String);
      };
      reader.onerror = error => reject(error);
    });
  };

  const handleMobileMenuClick = () => {
    if (typeof onMobileMenuToggle === 'function') {
      onMobileMenuToggle();
    } else {
      // Fallback: broadcast a global toggle for Sidebar to listen to
      document.dispatchEvent(new CustomEvent('globalSidebarMobileToggle'));
    }
  };

  return (
    <header className="header">
      <div className="header-content">
        <div className="header-left">
          <button 
            className="mobile-menu-toggle"
            onClick={handleMobileMenuClick}
            aria-label="Toggle mobile menu"
          >
            <FaBars />
          </button>
          <Link to="/dashboard" className="header-logo">
            <div className="header-logo-icon">⚡</div>
            <div className="header-logo-text">
              Zerlak<span className="header-accent"> Technology</span>
            </div>
          </Link>
        </div>

        <div className="header-right">
          {/* Theme toggle button near user profile */}
          <button
            className="theme-toggle-btn"
            onClick={toggleTheme}
            aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            style={{ marginRight: '1rem', fontSize: '1.3rem', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--header-text, #d4a931ff)' }}
          >
            {theme === 'light' ? <FaMoon /> : <FaSun />}
          </button>
          <div className="user-profile" onClick={handleClick}>
            <FaUserCircle className="user-avatar" />
            <span className="username">{username || "Guest"}</span>
            {showDropdown && (
              <>
                <div
                  className="dropdown-backdrop"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowDropdown(false);
                  }}
                ></div>
                <div className="dropdown-menu" onClick={(e) => e.stopPropagation()}>
                  <button className="dropdown-item" onClick={(e) => {
                    e.stopPropagation();
                    handleProfileClick();
                  }}>
                    <FaUserCircle className="user-avatar-icons" />
                    Profile
                  </button>
                  <button className="dropdown-item" onClick={(e) => {
                    e.stopPropagation();
                    console.log('Settings button clicked');
                    setShowSettings(true);
                    setShowDropdown(false);
                  }}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="var(--header-text, #d4a931ff)" viewBox="0 0 24 24" style={{verticalAlign:'middle',marginRight:'6px'}}><path d="M12 15.5A3.5 3.5 0 1 1 12 8.5a3.5 3.5 0 0 1 0 7zm8.94-2.66l-1.73-.27a7.03 7.03 0 0 0-.51-1.23l1.04-1.43a.5.5 0 0 0-.06-.65l-1.42-1.42a.5.5 0 0 0-.65-.06l-1.43 1.04c-.39-.22-.8-.4-1.23-.51l-.27-1.73A.5.5 0 0 0 15.5 7h-2a.5.5 0 0 0-.5.43l-.27 1.73c-.43.11-.84.29-1.23.51l-1.43-1.04a.5.5 0 0 0-.65.06l-1.42 1.42a.5.5 0 0 0-.06.65l1.04 1.43c-.22.39-.4.8-.51 1.23l-1.73.27A.5.5 0 0 0 4.5 13v2c0 .25.18.46.43.5l1.73.27c.11.43.29.84.51 1.23l-1.04 1.43a.5.5 0 0 0 .06.65l1.42 1.42a.5.5 0 0 0 .65.06l1.43-1.04c.39.22.8.4 1.23.51l.27 1.73c.04.25.25.43.5.43h2c.25 0 .46-.18.5-.43l.27-1.73c.43-.11.84-.29 1.23-.51l1.43 1.04c.2.15.48.13.65-.06l1.42-1.42a.5.5 0 0 0 .06-.65l-1.04-1.43c.22-.39.4-.8.51-1.23l1.73-.27c.25-.04.43-.25.43-.5v-2a.5.5 0 0 0-.43-.5z"/></svg>
                    Settings
                  </button>
                  <button className="dropdown-item" onClick={(e) => {
                    e.stopPropagation();
                    handleLogout();
                  }}>
                    <FaSignOutAlt className="dropdown-icon" />
                    Logout
                  </button>
                </div>
              </>
            )}
          </div>
          {/* DEBUG: show when settings state is true */}
          {showSettings && (
            <div className="settings-debug-indicator" aria-hidden>
              Settings OPEN
            </div>
          )}
        </div>
      </div>

      {/* Settings Popup rendered at root of Header, only on Settings click */}
      {showSettings && createPortal(
        <SettingsPopup show={showSettings} onClose={() => setShowSettings(false)} />, 
        document.body
      )}

      {/* Profile Modal */}
      <ProfilePopup
        showModal={showModal}
        showBankModal={showBankModal}
        showGSTModal={showGSTModal}
        onClose={handleClose}
        profile={profile}
        onInputChange={handleInputChange}
        onProfileUpdate={handleProfileUpdate}
        onBankUpdate={handleBankUpdate}
        onGSTUpdate={handleGSTUpdate}
        onLogout={handleLogout}
        onBankClick={handleBankClick}
        onGSTClick={handleGSTClick}
        onProfileClick={handleProfileClick}
        uploadedImage={uploadedImage}
        onImageUpload={handleImageUpload}
      />

      {/* Scroll to Top Button */}
      {showScrollTop && (
        <button 
          className="scroll-to-top-btn" 
          onClick={scrollToTop}
          aria-label="Scroll to top"
        >
          <FaChevronUp />
        </button>
      )}
    </header>
  );
};

export default Header;
