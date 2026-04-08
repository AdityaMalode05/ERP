import React, { useEffect, useState } from "react";
import { FaCircleXmark, FaMarker, FaRegCircleUser, FaBuildingColumns } from "react-icons/fa6";
import { useNavigate } from "react-router-dom";
import "./css/model.css"; // Import external CSS
import { fetchProfileData, updateProfileData } from "../services/profile";

const ProfilePage = ({ onClose }) => {
  const navigate = useNavigate();
  const [profile, setProfile] = useState({
    id: null,
    stoneCrusherName: "",
    contactNumber: "",
    emailId: "",
    stoneCrusherDocuments: "",
    ownerName: "",
    ownerContactNumber: "",
    address: "",
    gstName: "",
    gstNumber: "",
    bankName: "",
    branchName: "",
    accountNumber: "",
    ifscCode: "",
    accountHolderName: "",
    qrCodeScanner: "",
  });

  useEffect(() => {
    const getProfileData = async () => {
      try {
        const profileId = 1;
        const data = await fetchProfileData(profileId);

        if (data.qrCodeScanner && !data.qrCodeScanner.startsWith("data:image")) {
          data.qrCodeScanner = `data:image/png;base64,${data.qrCodeScanner}`;
        }

        setProfile(data);
      } catch (error) {
        console.error("Failed to fetch profile data:", error);
      }
    };
    getProfileData();
  }, []);

  const handleUpdateProfile = async e => {
    e.preventDefault();
    try {
      const updatedProfile = {
        ...profile,
        qrCodeScanner: profile.qrCodeScanner ? profile.qrCodeScanner.split(",")[1] : "",
      };
      await updateProfileData(profile.id, updatedProfile);
      alert("Profile updated successfully!");
    } catch (error) {
      console.error("Failed to update profile:", error);
      alert("Failed to update profile.");
    }
  };

  const handleInputChange = e => {
    const { name, value } = e.target;
    setProfile(prevProfile => ({ ...prevProfile, [name]: value }));
  };

  const handleFileUpload = e => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      if (reader.result.startsWith("data:image")) {
        setProfile(prevProfile => ({
          ...prevProfile,
          qrCodeScanner: reader.result,
        }));
      } else {
        alert("Please upload a valid QR Code image.");
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="Profile-modal">
      <div className="profile-popup">
        <FaCircleXmark onClick={onClose} className="close-icon" />
        <h1 className="profile-heading">My Profile</h1>
        <div className="profile-left">
          <FaRegCircleUser className="user-profile" />
          <button className="edit-btn">
            Edit <FaMarker />
          </button>
          <button className="profile-btn">
            <div className="profile-btn-div">
              <FaRegCircleUser />
              <p>{profile.stoneCrusherName}</p>
            </div>
          </button>
          <button className="bank-btn" onClick={() => navigate("/bank-details")}>
            <div className="bank-div-btn">
              <FaBuildingColumns />
              <p>Bank Details</p>
            </div>
          </button>
        </div>
        <div className="profile-right">
          <form className="profile-form" onSubmit={handleUpdateProfile}>
            {Object.keys(profile)
              .filter(key => key !== "qrCodeScanner" && key !== "id")
              .map((key, index) => (
                <div className="first-profile-input" key={index}>
                  <label>{key.replace(/([A-Z])/g, " $1")}</label>
                  <input
                    className="profile-input"
                    name={key}
                    value={profile[key]}
                    onChange={handleInputChange}
                  />
                </div>
              ))}

            <div className="qr-scanner-section">
              <h2>QR Code</h2>
              <div className="qr-container">
                {profile.qrCodeScanner && (
                  <img src={profile.qrCodeScanner} alt="QR Code" className="qr-image" />
                )}
              </div>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="qr-upload"
              />
            </div>

            <div className="last-div">
              <button className="logout-btn red">Logout</button>
              <button type="submit" className="update-btn">
                Update
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
