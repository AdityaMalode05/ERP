 
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
// import { FaAngleLeft, FaXmark } from 'react-icons/fa6';
import { addVehicle, checkVehicleExists } from "../services/vehicle";
import Sidebar from './SideBar';
import Header from './Header';
import "./css/AddVehicle.css";
 
const AddVehicle = () => {
  const navigate = useNavigate();

  // Sidebar/header integration (match Quotation/Vehicle pattern)
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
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

  // Page-scoped body class for targeted styling and cleanup
  useEffect(() => {
    document.body.classList.add('add-vehicle-page');
    return () => {
      document.body.classList.remove('add-vehicle-page', 'sidebar-collapsed', 'sidebar-expanded');
    };
  }, []);
 
  const [formData, setFormData] = useState({
    ownerName: '',
    contact: '',
    city: '',
    ownerShip: '',
    vehicleNumber: '',
    vehicleWeight: '',
    vehicleCapacity: '',
    vehicleLength: '',
    vehicleLengthUnit: '',
    vehicleWidth: '',
    vehicleWidthUnit: '',
    vehicleHeight: '',
    vehicleHeightUnit: '',
    modelOfYear: '',
    rc: null,
    ownerAddress: '',
    rentType: '',
    rentAmount: '',
    driverName: '',
    driverAddress: '',
    driverContact: '',
    driverLicense: null,
    vehicleImage: null,
  });
 
 
  const [showDriverDetails, setShowDriverDetails] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
 
  const handleChange = (e) => {
    const { name, value, files } = e.target;
    let newValue = files ? files[0] : value;
 
    //contact validation only 10 digit
    if(name==="contact" || name==="driverContact")
      {
      const numericValue=newValue.replace(/\D/g, "");
      if(numericValue.length > 10) return;
      newValue=numericValue;
      }
 
    if (name === 'vehicleNumber') {
      newValue = newValue.toUpperCase();
    }
 
    // If Length unit is changed, propagate the same unit to Width/Height by default
    if (name === 'vehicleLengthUnit') {
      setFormData((prev) => ({
        ...prev,
        vehicleLengthUnit: newValue,
        vehicleWidthUnit: newValue,
        vehicleHeightUnit: newValue,
      }));
      return;
    }

    setFormData((prev) => ({
      ...prev,
      [name]: newValue
    }));
  };

  const handleVehicleNumberChange = (e) => {
  let value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); // Allow only letters/numbers

  // Apply format dynamically: XX-00-XX-0000
  if (value.length > 2 && value.length <= 4) {
    value = value.slice(0, 2) + '-' + value.slice(2);
  } else if (value.length > 4 && value.length <= 6) {
    value = value.slice(0, 2) + '-' + value.slice(2, 4) + '-' + value.slice(4);
  } else if (value.length > 6) {
    value =
      value.slice(0, 2) +
      '-' +
      value.slice(2, 4) +
      '-' +
      value.slice(4, 6) +
      '-' +
      value.slice(6, 10);
  }

  setFormData({ ...formData, vehicleNumber: value });
};

   
 
  const handleFileSize = (e) => {
  const file = e.target.files[0];
  if (file) {
    const maxSize = 10 * 1024 * 1024; // 10 MB
 
    if (file.size > maxSize) {
      alert("File size exceeds 10 MB limit!");
      e.target.value = null; // reset input
      return;
    }
 
 
    setFormData({
      ...formData,
      [e.target.name]: file,
    });
  }
};
 
 
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');
    setSuccess('');
 
    if (!formData.ownerName || !formData.vehicleNumber) {
      setError('Owner name and vehicle number are required');
      setIsSubmitting(false);
      return;
    }
 
    const vehicleNumberPattern = /^[A-Z]{2}-\d{2}-[A-Z]{2}-\d{4}$/;
    if (!vehicleNumberPattern.test(formData.vehicleNumber)) {
      setError('Vehicle number must be in format MH-00-XX-0000');
      setIsSubmitting(false);
      return;
    }
 
    try {
      const vehicleExists = await checkVehicleExists(formData.vehicleNumber);
      if (vehicleExists) {
        setError('Vehicle number already exists!');
        setIsSubmitting(false);
        return;
      }
    } catch (err) {
      console.error('Error checking vehicle number:', err);
      setError('Failed to check vehicle number.');
      setIsSubmitting(false);
      return;
    }
 
    const data = new FormData();
    data.append('ownerName', formData.ownerName);
    data.append('contact', formData.contact);
    data.append('city', formData.city);
    data.append('vehicleNumber', formData.vehicleNumber);
    data.append('vehicleWeight', formData.vehicleWeight);
    data.append('vehicleCapacity', formData.vehicleCapacity);
    data.append('vehicleLength',formData.vehicleLength);
    data.append('vehicleWidth',formData.vehicleWidth);
    data.append('vehicleHeight',formData.vehicleHeight);
    data.append('modelOfYear', formData.modelOfYear);
    data.append('ownerAddress', formData.ownerAddress);
    data.append('ownerShip', formData.ownerShip);
 
    if (formData.rc) {
      data.append('rc', formData.rc);
    }
    if (formData.ownerShip === 'Rented') {
      data.append('rentType', formData.rentType);
      data.append('rentAmount', formData.rentAmount);
    }
    if (showDriverDetails) {
      data.append('driverName', formData.driverName);
      data.append('driverAddress', formData.driverAddress);
      data.append('driverContact', formData.driverContact);
     
      if (formData.driverLicense) {
        data.append('driverLicense', formData.driverLicense);
      }
      if(formData.vehicleImage){
        data.append('vehicleImage', formData.vehicleImage);
      }
    }
 
    try {
      await addVehicle(data);
      setSuccess('Vehicle added successfully!');
      setTimeout(() => {
        // Trigger refresh on Vehicle page (support both keys)
        navigate('/vehicle', { state: { refresh: true, shouldRefresh: true } });
      }, 1500);
 
      setFormData({
        ownerName: '',
        contact: '',
        city: '',
        ownerShip: '',
        vehicleNumber: '',
        vehicleWeight: '',
        vehicleCapacity: '',
        vehicleLength:'',
        vehicleWidth:'',
        vehicleHeight:'',
        modelOfYear: '',
        rc: null,
        ownerAddress: '',
        rentType: '',
        rentAmount: '',
        driverName: '',
        driverAddress: '',
        driverContact: '',
        driverLicense: null,
        vehicleImage:null
      });
      setShowDriverDetails(false);
    } catch (err) {
      console.error('Error adding vehicle:', err);
      setError(err.response?.data?.message || 'Failed to add vehicle. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };
 
  return (
    <>
      <Header />
      <div className="add-vehicle-container">
        <Sidebar onCollapsedChange={handleSidebarCollapse} />
        <div className="add-vehicle-main-wrapper">
          <div className={`add-vehicle-content ${isSidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
        <div className="add-vehicle-main">
          <div className="add-vehicle-top">
            <div className="add-vehicle-top-left">
              <button className="add-customer-back" onClick={() => navigate('/vehicle')}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                  {/* <FaAngleLeft /> */}
                  <p>Back</p>
                </div>
              </button>
            </div>
            <div className="add-vehicle-top-right">
              <button className="add-customer-close" onClick={() => navigate('/dashboard')}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <p>Close</p>
                  {/* <FaXmark /> */}
                </div>
              </button>
            </div>
          </div>
 
          {success && <div className="alert alert-success">{success}</div>}
          {error && <div className="alert alert-error">{error}</div>}
 
          <form onSubmit={handleSubmit}>
            <div className="add-vehicle-first-input">
              <div className="a-v-owner-input">
                <label>Name of Owner*</label>
                <input
                  className="av-owner-input"
                  name="ownerName"
                  placeholder="Enter Name"
                  value={formData.ownerName}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="a-v-contact-input">
                <label>Contact No.</label>
                <input
                  className="av-contact-input"
                  name="contact"
                  placeholder="Enter Contact Number"
                  value={formData.contact}
                  onChange={handleChange}
                />
              </div>
              <div className="a-v-city-input">
                <label>City</label>
                <input
                  className="av-city-input"
                  name="city"
                  placeholder="Enter City"
                  value={formData.city}
                  onChange={handleChange}
                />
              </div>          
           <div className="a-v-model-input">
                <label>Model of Year</label>
                <input
                  className="av-model-input"
                  name="modelOfYear"
                  value={formData.modelOfYear}
                  onChange={handleChange}
                  placeholder='Enter Year'
                />
              </div>
              
              </div>
 
              <div className="add-vehicle-second-input">
                
              <div className="a-v-number-input">
                <label>Vehicle Number*</label>
                <input
                  className="av-number-input"
                  name="vehicleNumber"
                  placeholder="MH-00-XX-0000"
                  value={formData.vehicleNumber}
                  onChange={handleVehicleNumberChange}
                  required
                />
              </div>
 
              <div className="a-v-weight-input">
                <label>Vehicle Weight</label>
                <input
                  className="av-weight-input"
                  name="vehicleWeight"
                  placeholder="Enter Weight"
                  value={formData.vehicleWeight}
                  onChange={handleChange}
                />
              </div>
              <div className="a-v-capacity-input">
                <label>Vehicle Capacity</label>
                <input
                  className="av-capacity-input"
                  name="vehicleCapacity"
                  placeholder="Enter Capacity"
                  value={formData.vehicleCapacity}
                  onChange={handleChange}
                />
              </div>
              <div className="a-v-address-input">
                <label>Owner Address</label>
                <textarea
                  className="av-address-input"
                  name="ownerAddress"
                  placeholder="Owner Address"
                  rows="1"
                  value={formData.ownerAddress}
                  onChange={handleChange}
                />
              </div>
              </div>
 
<div className="add-vehicle-third-input">

  <div className="a-v-capacity-input">
  <label>Vehicle Length</label>
  <div className="dimension-field">
    <input
      className="av-capacity-input"
      type="number"
      name="vehicleLength"
      placeholder="Enter Length"
      value={formData.vehicleLength}
      onChange={handleChange}
      style={{ flex: "2" }}
    />
    <select
      className="av-capacity-input"
      name="vehicleLengthUnit"
      value={formData.vehicleLengthUnit || ""}
      onChange={handleChange}
      style={{ flex: "1" }}
    >
      <option value="">Unit</option>
      <option value="cm">cm</option>
      <option value="m">m</option>
      <option value="feet">feet</option>
    </select>
  </div>
</div>
{/* Vehicle Width */}
<div className="a-v-capacity-input">
  <label>Vehicle Width</label>
  <div className="dimension-field">
    <input
      className="av-capacity-input"
      type="number"
      name="vehicleWidth"
      placeholder="Enter Width"
      value={formData.vehicleWidth}
      onChange={handleChange}
      style={{ flex: "2" }}
    />
    <select
      className="av-capacity-input"
      name="vehicleWidthUnit"
      value={formData.vehicleWidthUnit || ""}
      onChange={handleChange}
      style={{ flex: "1" }}
    >
      <option value="">Unit</option>
      <option value="cm">cm</option>
      <option value="m">m</option>
      <option value="feet">feet</option>
    </select>
  </div>
</div>
 
{/* Vehicle Height */}
<div className="a-v-capacity-input">
  <label>Vehicle Height</label>
  <div className="dimension-field">
    <input
      className="av-capacity-input"
      type="number"
      name="vehicleHeight"
      placeholder="Enter Height"
      value={formData.vehicleHeight}
      onChange={handleChange}
      style={{ flex: "2" }}
    />
    <select
      className="av-capacity-input"
      name="vehicleHeightUnit"
      value={formData.vehicleHeightUnit || ""}
      onChange={handleChange}
      style={{ flex: "1" }}
    >
      <option value="">Unit</option>
      <option value="cm">cm</option>
      <option value="m">m</option>
      <option value="feet">feet</option>
    </select>
  </div>
</div>
</div>
 
              <div className="add-vehicle-fourth-input">
              
              {/* <div className="a-v-image-input">
                <label>Vehicle Image</label>
                <input
                  className="av-image-input"
                  type='file'
                  name="vehicleImage"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={handleChange}
                  style={{ width: '90%', padding: '10px' }}
                />
              </div>
                 {formData.vehicleImage && (
                    <div style={{ marginTop: '10px' }}>
                    <img
                       src={URL.createObjectURL(formData.vehicleImage)}
                       alt="Vehicle Preview"
                      style={{ width: '150px', height: '100px', objectFit: 'cover', borderRadius: '8px' }}
                     />
                     </div>
                  )}
  */}
          <div className="a-v-rc-input">
                <label>RC Book Upload</label>
                <input
                  className="av-rc-input"
                  type="file"
                  name="rc"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={handleFileSize}
                />
              </div>
 
               <div className="a-v-status-input">
                <label>Rented/Owned</label>
                <select
                  className="av-status-input"
                  name="ownerShip"
                  value={formData.ownerShip}
                  onChange={handleChange}
                  required
                >
                  <option value="">Choose an Option</option>
                  <option value="Rented">Rented</option>
                  <option value="Owned">Owned</option>
                </select>
              </div>
           </div>
           
                  
           <div className='section-wrapper'>
             {formData.ownerShip === 'Rented' && (
              <>
             
                <div className="a-v-rent-row" >
                  <div className="a-v-rent-type-input" style={{flex:1}}>
                    <label>Rent Type</label>
                    <select
                      className="av-rent-input"
                      name="rentType"
                      value={formData.rentType}
                      onChange={handleChange}
                      // style={{ width: '100%', padding:'12px' }}
                    //  style={{ display: 'flex', gap: '10px', marginBottom: '5px' ,width:"90%"}}
                      
                    >
                      <option value="">Select Rent Type</option>
                      <option value="Monthly">Monthly</option>
                      <option value="Daily">Daily</option>
                      <option value="Quarterly">Quartarlly</option>
                    </select>
                  </div>
                  <div className="a-v-rent-amount-input"  style={{flex:1}}>
                    <label>Rent Amount</label>
                    <input
                      className="av-rent-input"
                      type="number"
                      name="rentAmount"
                      value={formData.rentAmount}
                      onChange={handleChange}
                      placeholder="Enter amount"
                      // style={{ width: '100%', padding:'12px' }}
                    />
                  </div>
                  <div className="a-v-rent-checkbox" >
                    <input
                      type="checkbox"
                      checked={showDriverDetails}
                      onChange={(e) => setShowDriverDetails(e.target.checked)}
                      // style={{ flex: 1, display: 'flex', alignItems: 'flex-end', gap: '5px' }}
                    />
                    <label>Including Driver</label>
                  </div>
                </div>
 
                {showDriverDetails && (
                  <div className="a-v-driver-fields" >
                    <div   >
                      <label>Driver Name</label>
                      <input
                        className="av-driver-input"
                        type="text"
                        name="driverName"
                        placeholder='Enter name'
                        value={formData.driverName}
                        onChange={handleChange}
                        // style={{ width: '100%', padding:'12px'}}
                        
                      />
                    </div>
                    <div style={{ flex: 1 }}>
                      <label>Driver Address</label>
                      <input
                        className="av-driver-input"
                        type="text"
                        name="driverAddress"
                        placeholder='Enter address'
                        value={formData.driverAddress}
                        onChange={handleChange}
                        // style={{ width: '100%', padding:'12px'}}
                      />
                    </div>
                    <div style={{ flex: 1 }}>
                      <label>Driver Contact No.</label>
                      <input
                        className="av-driver-input"
                        type="text"
                        name="driverContact"
                        placeholder='Enter number'
                        value={formData.driverContact}
                        onChange={handleChange}
                        // style={{ width: '100%',padding:'12px'}}
                      />
                    </div>
                    <div style={{ flex: 1 }}>
                      <label>Upload License</label>
                      <input
                        className="av-driver-input"
                        type="file"
                        name="driverLicense"
                        onChange={handleFileSize}
                        accept=".pdf,.jpg,.jpeg,.png"
                        // style={{ width: '100%' , padding:'12px'}}
                      />
                    </div>
                  </div>
                  
                )}
                
              </>
            )}
           </div>
 
               
            
           
            
            <div className="add-vehicle-bottom">
              <button
                type="button"
                className="add-vehicle-cancel"
                onClick={() => navigate('/vehicle')}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="add-vehicle-save"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Saving...' : 'Save'}
              </button>
            </div>
          </form>
        </div>
          </div>
        </div>
      </div>
    </>
  );
};
 
export default AddVehicle;
 