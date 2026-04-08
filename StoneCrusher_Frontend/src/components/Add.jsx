import React, { useState, useEffect } from "react";
import Header from "./Header";
import Sidebar from "./SideBar";
import "./css/add.css";
import { addEmployee } from "../services/add";
import { Link } from "react-router-dom";

const Add = () => {
  const [showExperience, setShowExperience] = useState(false);
  const [showQualification, setShowQualification] = useState(false);
  const [showSalaryStructure, setShowSalaryStructure] = useState(false);
  const [showBankInfo, setShowBankInfo] = useState(false);
  const [payoutType, setPayoutType] = useState("");
  const [payoutAmount, setPayoutAmount] = useState("");
  const [showEmergencyContact, setShowEmergencyContact] = useState(false);
  const [showReportingPerson, setShowReportingPerson] = useState(false);
  const [companyName, setCompanyName] = useState("");
  const [jobRole, setJobRole] = useState("");
  const [totalYOE, setTotalYOE] = useState("");
  const [highestQualification, setHighestQualification] = useState("");
  const [passingYear, setPassingYear] = useState("");
  const [dob, setDob] = useState("");
  const [age, setAge] = useState("");
  const [hasDrivingLicense, setHasDrivingLicense] = useState();
  const [drivingLicenseImage, setDrivingLicenseImage] = useState(null);

  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [email, setEmail] = useState("");
  const [designation, setDesignation] = useState("");
  const [dailywages, setDailywages] = useState("");
  const [appoinmentdate, setAppoinmentdate] = useState("");
  const [rname, setRname] = useState("");
  const [relation, setRelation] = useState("");
  const [rcontact, setRcontact] = useState("");
  const [bank, setBankname] = useState("");
  const [accno, setAccno] = useState("");
  const [ifsc, setIfsc] = useState("");
  const [rperson, setRperson] = useState("");

  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const calculateAge = dob => {
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    setAge(age);
  };

  const handleFileChange = event => {
    const file = event.target.files[0];
    setDrivingLicenseImage(file);
    if (file) {
      console.log("Selected file:", file);
    }
  };

  const handleSubmit = async e => {
    e.preventDefault();

    try {
      const employeeData = {
        name,
        email,
        contact,
        designation,
        dailywages,
        appoinmentdate,
        rname,
        rcontact,
        relation,
        bank,
        accno,
        ifsc,
        rperson,
      };
      const response = await addEmployee(employeeData);
      console.log("Customer added successfully:", response);
    } catch (error) {
      console.error("Error adding customer:", error);
    }
  };

  // Sidebar integration (collapse/expand)
  const handleSidebarCollapse = collapsed => {
    setIsSidebarCollapsed(collapsed);
    if (collapsed) {
      document.body.classList.add("sidebar-collapsed");
      document.body.classList.remove("sidebar-expanded");
    } else {
      document.body.classList.add("sidebar-expanded");
      document.body.classList.remove("sidebar-collapsed");
    }
  };

  useEffect(() => () => {
    document.body.classList.remove("sidebar-collapsed", "sidebar-expanded");
  }, []);

  return (
    <div className="employee-container">
      <Header />
      <div className="employee-main">
        <Sidebar onCollapsedChange={handleSidebarCollapse} />
        <div className={`employee-content ${isSidebarCollapsed ? "sidebar-collapsed" : ""}`}>
          {/* Header Card */}
          <div className="employee-header-card">
            <div className="employee-header-row">
              <h1 className="employee-title">Add Employee</h1>
              <Link to="/dashboard" className="employee-close-link">
                <button type="button" className="employee-close-btn">Close</button>
              </Link>
            </div>
          </div>

          {/* Form Card */}
          <form className="employee-card" onSubmit={handleSubmit}>
            <div className="employee-row">
              <div className="employee-field">
                <label className="employee-label">Name of Employee</label>
                <input className="employee-input" type="text" placeholder="Name of Employee" value={name} onChange={e => setName(e.target.value)} />
              </div>
              <div className="employee-field">
                <label className="employee-label">Contact No.</label>
                <input className="employee-input" type="text" placeholder="Contact No." value={contact} onChange={e => setContact(e.target.value)} />
              </div>
              <div className="employee-field">
                <label className="employee-label">Email</label>
                <input className="employee-input" type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
              </div>
            </div>

            <div className="employee-row">
              <div className="employee-field">
                <label className="employee-label">Designation</label>
                <input className="employee-input" type="text" placeholder="Designation" value={designation} onChange={e => setDesignation(e.target.value)} />
              </div>
              <div className="employee-field">
                <label className="employee-label">Daily Wages</label>
                <input className="employee-input" type="text" placeholder="Daily Wages" value={dailywages} onChange={e => setDailywages(e.target.value)} />
              </div>
              <div className="employee-field">
                <label className="employee-label">Appointment Date</label>
                <input className="employee-input" type="date" placeholder="Appointment Date" value={appoinmentdate} onChange={e => setAppoinmentdate(e.target.value)} />
              </div>
              <div className="employee-field">
                <label className="employee-label">Date of Birth</label>
                <input className="employee-input" type="date" placeholder="Date of Birth" value={dob} onChange={e => { setDob(e.target.value); calculateAge(e.target.value); }} />
                {age && <p className="employee-help">Age: {age} years</p>}
              </div>
            </div>

            <div className="employee-row">
              <div className="employee-field employee-field--full">
                <label className="employee-label">Driving License</label>
                <div className="employee-radio-row">
                  <label className="employee-radio">
                    <input type="radio" name="driving_license" value="yes" checked={hasDrivingLicense === "yes"} onChange={() => setHasDrivingLicense("yes")} />
                    <span>Yes</span>
                  </label>
                  <label className="employee-radio">
                    <input type="radio" name="driving_license" value="no" checked={hasDrivingLicense === "no"} onChange={() => setHasDrivingLicense("no")} />
                    <span>No</span>
                  </label>
                </div>
                {hasDrivingLicense === "yes" && (
                  <div className="employee-upload">
                    <input type="file" accept="image/*" onChange={handleFileChange} className="employee-file" />
                  </div>
                )}
              </div>
            </div>

            {/* Toggle buttons */}
            <div className="employee-toggle-bar">
              <button type="button" className={`employee-toggle-btn ${showExperience ? "active" : ""}`} onClick={() => setShowExperience(!showExperience)}>Experience</button>
              <button type="button" className={`employee-toggle-btn ${showQualification ? "active" : ""}`} onClick={() => setShowQualification(!showQualification)}>Qualification</button>
              <button type="button" className={`employee-toggle-btn ${showSalaryStructure ? "active" : ""}`} onClick={() => setShowSalaryStructure(!showSalaryStructure)}>Salary Structure</button>
              <button type="button" className={`employee-toggle-btn ${showBankInfo ? "active" : ""}`} onClick={() => setShowBankInfo(!showBankInfo)}>Bank Account Info</button>
              <button type="button" className={`employee-toggle-btn ${showEmergencyContact ? "active" : ""}`} onClick={() => setShowEmergencyContact(!showEmergencyContact)}>Emergency Contact Info</button>
              <button type="button" className={`employee-toggle-btn ${showReportingPerson ? "active" : ""}`} onClick={() => setShowReportingPerson(!showReportingPerson)}>Reporting Person</button>
            </div>
            {showSalaryStructure && (
              <div className="employee-subcard">
                <h2 className="employee-subtitle">Salary Structure</h2>
                <div className="employee-row">
                  <div className="employee-field">
                    <label className="employee-label">Payout Type</label>
                    <select className="employee-input" value={payoutType} onChange={e => setPayoutType(e.target.value)}>
                      <option value="">Select Type</option>
                      <option value="daily">Daily </option>
                      <option value="weekly">Weekly </option>
                      <option value="15days">15 Days </option>
                      <option value="monthly">Monthly </option>
                      <option value="annual">Annual</option>
                    </select>
                  </div>
                  <div className="employee-field">
                    <label className="employee-label">Amount</label>
                    <input className="employee-input" type="number" min="0" placeholder="Enter Amount" value={payoutAmount} onChange={e => setPayoutAmount(e.target.value)} />
                  </div>
                </div>
              </div>
            )}

            {/* Sections */}
            {showExperience && (
              <div className="employee-subcard">
                <h2 className="employee-subtitle">Experience</h2>
                <div className="employee-row">
                  <div className="employee-field">
                    <label className="employee-label">Company Name</label>
                    <input className="employee-input" type="text" placeholder="Company Name" value={companyName} onChange={e => setCompanyName(e.target.value)} />
                  </div>
                  <div className="employee-field">
                    <label className="employee-label">Job Role</label>
                    <input className="employee-input" type="text" placeholder="Job Role" value={jobRole} onChange={e => setJobRole(e.target.value)} />
                  </div>
                  <div className="employee-field">
                    <label className="employee-label">Total YOE</label>
                    <input className="employee-input" type="number" min="0" placeholder="Total Years of Experience" value={totalYOE} onChange={e => setTotalYOE(e.target.value)} />
                  </div>
                </div>
              </div>
            )}

            {showQualification && (
              <div className="employee-subcard">
                <h2 className="employee-subtitle">Qualification</h2>
                <div className="employee-row">
                  <div className="employee-field">
                    <label className="employee-label">Highest Qualification</label>
                    <input className="employee-input" type="text" placeholder="Highest Qualification" value={highestQualification} onChange={e => setHighestQualification(e.target.value)} />
                  </div>
                  <div className="employee-field">
                    <label className="employee-label">Passing Year</label>
                    <input className="employee-input" type="number" min="1900" max="2099" placeholder="Passing Year" value={passingYear} onChange={e => setPassingYear(e.target.value)} />
                  </div>
                </div>
              </div>
            )}

            {showBankInfo && (
              <div className="employee-subcard">
                <h2 className="employee-subtitle">Add Bank Account Info</h2>
                <div className="employee-row">
                  <div className="employee-field">
                    <label className="employee-label">Bank Name</label>
                    <input className="employee-input" type="text" placeholder="Bank Name" value={bank} onChange={e => setBankname(e.target.value)} />
                  </div>
                  <div className="employee-field">
                    <label className="employee-label">Account Number</label>
                    <input className="employee-input" type="text" placeholder="Account Number" value={accno} onChange={e => setAccno(e.target.value)} />
                  </div>
                  <div className="employee-field">
                    <label className="employee-label">IFSC Code</label>
                    <input className="employee-input" type="text" placeholder="IFSC Code" value={ifsc} onChange={e => setIfsc(e.target.value)} />
                  </div>
                </div>
              </div>
            )}

            {showEmergencyContact && (
              <div className="employee-subcard">
                <h2 className="employee-subtitle">Add Emergency Contact Info</h2>
                <div className="employee-row">
                  <div className="employee-field">
                    <label className="employee-label">Name of Relative</label>
                    <input className="employee-input" type="text" placeholder="Relative Name" value={rname} onChange={e => setRname(e.target.value)} />
                  </div>
                  <div className="employee-field">
                    <label className="employee-label">Relation</label>
                    <input className="employee-input" type="text" placeholder="Relationship" value={relation} onChange={e => setRelation(e.target.value)} />
                  </div>
                  <div className="employee-field">
                    <label className="employee-label">Contact No.</label>
                    <input className="employee-input" type="text" placeholder="Contact No." value={rcontact} onChange={e => setRcontact(e.target.value)} />
                  </div>
                </div>
              </div>
            )}

            {showReportingPerson && (
              <div className="employee-subcard">
                <h2 className="employee-subtitle">Reporting Person</h2>
                <div className="employee-row">
                  <div className="employee-field employee-field--grow">
                    <input className="employee-input" type="text" placeholder="Reporting Person" value={rperson} onChange={e => setRperson(e.target.value)} />
                  </div>
                </div>
              </div>
            )}

            <div className="employee-submit-bar">
              <button className="employee-submit-btn" type="submit">Save Employee</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Add;
