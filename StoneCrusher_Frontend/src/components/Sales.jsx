import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import Sidebar from "./SideBar";
import Header from "./Header";
import { Modal, Button, Form } from "react-bootstrap";
import { FaEdit, FaTrash, FaChevronDown, FaChevronUp, FaFilePdf } from "react-icons/fa";
import { fetchSales, removeSale, editSale } from "../features/salesSlice";
import { getDeliveryPlace, updateVehicleAndPlace, getAllVehicles, downloadSalesPdf } from "../services/sales";
import "./css/sales.css";

const Sales = () => {
  const dispatch = useDispatch();
  const { data, status, error } = useSelector((state) => state.sales);
  const [showPopup, setShowPopup] = useState(false);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [vehicleNo, setVehicleNo] = useState("");
  const [handleReadyToDeliver, sethandleReadyToDeliver] = useState(false);
  const [place, setPlace] = useState("");
  const [editIndex, setEditIndex] = useState(null);
  const [currentSaleId, setCurrentSaleId] = useState(null);
  const [showOtherPlaceInput, setShowOtherPlaceInput] = useState(false);
  const [otherPlace, setOtherPlace] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [vehiclesList, setVehiclesList] = useState([]);
  const [expandedRows, setExpandedRows] = useState({});
  const [showEditModal, setShowEditModal] = useState(false);
  const [currentSale, setCurrentSale] = useState(null);

  useEffect(() => {
    dispatch(fetchSales());
  }, [dispatch]);

  const fetchVehicles = async () => {
    try {
      const vehicles = await getAllVehicles();
      const vehicleNumbers = vehicles.map(vehicle => vehicle.vehicleNumber);
      setVehiclesList(vehicleNumbers);
    } catch (error) {
      console.error("Error fetching vehicles:", error);
    }
  };

  const filteredData = Array.isArray(data)
    ? data.filter(row => {
        const rowDate = new Date(row.salesDate);
        const from = fromDate ? new Date(fromDate) : null;
        const to = toDate ? new Date(toDate) : null;
        return (!from || rowDate >= from) && (!to || rowDate <= to);
      })
    : [];

  const handleDelete = async id => {
    if (window.confirm("Are you sure you want to delete this sale?")) {
      dispatch(removeSale(id));
      alert("Sale deleted successfully!");
    }
  };

  // handle edit
  const handleEditClick = sale => {
    // Calculate amount for each item based on fixed rate and quantity
    const itemsWithCalculations = sale.items.map(item => ({
      ...item,
      rate: item.rate || 0, // Ensure rate exists
      amount: (item.qty || 0) * (item.rate || 0), // Calculate amount
    }));

    setCurrentSale({
      ...sale,
      items: itemsWithCalculations,
      payableAmount: itemsWithCalculations.reduce((sum, item) => sum + item.amount, 0),
    });
    setShowEditModal(true);
  };

  const handleEditChange = e => {
    const { name, value } = e.target;
    setCurrentSale(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleItemEditChange = (index, e) => {
    const { name, value } = e.target;

    setCurrentSale(prev => {
      const newItems = [...prev.items];

      if (name === "qty") {
        const qty = parseFloat(value) || 0;
        const rate = newItems[index].rate || 0; // Get fixed rate
        const amount = qty * rate;

        newItems[index] = {
          ...newItems[index],
          qty: qty,
          amount: parseFloat(amount.toFixed(2)), // Calculate and update amount
        };
      } else {
        newItems[index] = {
          ...newItems[index],
          [name]: value,
        };
      }

      // Calculate total amount
      const totalAmount = newItems.reduce((sum, item) => sum + (item.amount || 0), 0);

      return {
        ...prev,
        items: newItems,
        payableAmount: totalAmount,
      };
    });
  };

  const handleSaveEdit = async () => {
    const saleToUpdate = {
      ...currentSale,
      items: currentSale.items.map(item => ({
        ...item,
        amount: (item.qty || 0) * (item.rate || 0),
      })),
      payableAmount: currentSale.items.reduce(
        (sum, item) => sum + (item.qty || 0) * (item.rate || 0),
        0
      ),
    };
    dispatch(editSale({ id: currentSale.id, sale: saleToUpdate }));
    setShowEditModal(false);
    alert("Sale updated successfully!");
  };

  const toggleRowExpand = index => {
    setExpandedRows(prev => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  // handle download sales pdf
  const handleDownloadPdf = async quotationNumber => {
    try {
      const { blob, filename } = await downloadSalesPdf(quotationNumber);

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename; // Use filename from server
      link.style.display = "none";

      document.body.appendChild(link);
      link.click();

      setTimeout(() => {
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      }, 100);
    } catch (error) {
      console.error("Download failed:", error);
      alert(error.message);
    }
  };

  const handleReadyToDeliverClick = async salesId => {
    try {
      setCurrentSaleId(salesId);
      const deliveryPlace = await getDeliveryPlace(salesId);
      setPlace(deliveryPlace);
      await fetchVehicles();
      sethandleReadyToDeliver(true);
    } catch (error) {
      console.error("Error fetching delivery place", error);
    }
  };

  const handlePlaceChange = e => {
    const value = e.target.value;
    setPlace(value);
    setShowOtherPlaceInput(value === "Other");
    if (value !== "Other") {
      setOtherPlace("");
    }
  };

  const handleSave1 = async () => {
    try {
      const finalPlace = place === "Other" ? otherPlace : place;

      await updateVehicleAndPlace(currentSaleId, vehicleNo, finalPlace);

      // Handle UI update here if needed

      setShowPopup(true);
      sethandleReadyToDeliver(false);
      setVehicleNo("");
      setPlace("");
      setOtherPlace("");
      setShowOtherPlaceInput(false);
    } catch (error) {
      console.error("Error updating vehicle and place", error);
    }
  };

  const closePopup = () => {
    setShowPopup(false);
  };

  const renderMaterials = (items, rowIndex) => {
    const showAll = expandedRows[rowIndex];
    const displayItems = showAll ? items : items.slice(0, 3);
    const hasMore = items.length > 3;

    return (
      <div className="materials-container">
        {displayItems.map((item, i) => (
          <div key={i} className="material-row">
            <div className="material-data" style={{ width: "40%" }}>
              {item.materialCode && `${item.materialCode} - `}
              {item.material}
            </div>
            <div className="material-data" style={{ width: "30%" }}>
              {item.qty} - {item.unit || "Tons"}
            </div>
            <div className="material-data" style={{ width: "30%" }}>
              {item.amount.toFixed(2)}
            </div>
          </div>
        ))}
        {hasMore && (
          <button className="more-button" onClick={() => toggleRowExpand(rowIndex)}>
            {showAll ? (
              <>
                <FaChevronUp /> Show Less
              </>
            ) : (
              <>
                <FaChevronDown /> Show More ({items.length - 3} more)
              </>
            )}
          </button>
        )}
      </div>
    );
  };

  return (
    <div className="dashboard-root">
      <Header />
      <div className="main-d">
        <Sidebar />
        <div className="sales-main">
          <div className="sales-top">
            <div className="print-bill-btn">
              <button className="print-btn">Print Bill</button>
            </div>
            <div className="sales-date-s">
              <div className="from-date">
                <p>From</p>
                <input
                  className="date-input-s"
                  type="date"
                  value={fromDate}
                  onChange={e => setFromDate(e.target.value)}
                />
              </div>
              <div className="to-date">
                <p>To</p>
                <input
                  className="date-input-s"
                  type="date"
                  value={toDate}
                  onChange={e => setToDate(e.target.value)}
                />
              </div>
            </div>
            <div className="search-sales">
              <input className="search-by-quote" placeholder="Search Quote No." />
              <input className="search-by-party" placeholder="Search Customer Name" />
              <button className="search-btn">Search</button>
            </div>
          </div>

          <table className="sales-table">
            <thead>
              <tr>
                <th className="sr-no">Sr No.</th>
                <th className="sales-date">Date</th>
                <th className="sales-quote">Quote No.</th>
                <th className="sales-party">Party Name</th>
                <th className="sales-material">
                  <div className="material-column-header">
                    <div style={{ width: "40%" }}>Material Name</div>
                    <div style={{ width: "30%" }}>QTY</div>
                    <div style={{ width: "30%" }}>Amount</div>
                  </div>
                </th>
                <th className="sales-vehicle">Vehicle No.</th>
                <th className="sales-action">Action</th>
                <th className="sales-intransit">IN-Transit</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.map((row, index) => (
                <tr key={index}>
                  <td className="sales-td">{index + 1}</td>
                  {/* <td className="sales-td">{row.salesDate}</td> */}
                  <td className="sales-td">
                    {new Date(row.salesDate).toLocaleDateString("en-GB")}
                  </td>
                  <td className="sales-td">{row.quotationNumber}</td>
                  <td className="sales-td">{row.partyName}</td>
                  <td className="sales-td materials-cell">{renderMaterials(row.items, index)}</td>
                  <td className="sales-td">{row.vehicleNumber || "-"}</td>
                  <td className="sales-td" style={{ gap: "10px" }}>
                    <button
                      style={{ color: "green", width: "25%" }}
                      className="action-edit-button"
                      onClick={() => handleEditClick(row)}
                    >
                      <FaEdit />
                    </button>
                    <button
                      style={{ color: "red" }}
                      className="action-delete-button"
                      onClick={() => handleDelete(row.id)}
                    >
                      <FaTrash />
                    </button>

                    <button
                      style={{ color: "#0066cc", width: "25%" }}
                      className="action-pdf-button"
                      onClick={() => handleDownloadPdf(row.quotationNumber)}
                    >
                      <FaFilePdf />
                    </button>
                  </td>
                  <td className="sales-td">
                    <button
                      className="action-ready-button"
                      onClick={() => handleReadyToDeliverClick(row.id)}
                    >
                      Ready to Deliver
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {handleReadyToDeliver && (
            <div className="Deliver-overlay">
              <div className="Deliver-container">
                <h1>Ready to Delivery</h1>
                <div className="form-group-container">
                  <div className="form-group-Vehicle">
                    <label htmlFor="Vehicle-No">Vehicle No.</label>
                    <select value={vehicleNo} onChange={e => setVehicleNo(e.target.value)} required>
                      <option value="">Select Vehicle</option>
                      {vehiclesList.map((vehicleNumber, index) => (
                        <option key={index} value={vehicleNumber}>
                          {vehicleNumber}
                        </option>
                      ))}
                    </select>
                    {vehicleNo && (
                      <p className="vehicle-capacity">
                        {vehicleNo === "XYZ 1234" ? "Capacity: 1 Brass" : "Capacity: Unknown"}
                      </p>
                    )}
                  </div>

                  <div className="form-group-Place">
                    <label htmlFor="place">Place</label>
                    <select id="place" value={place} onChange={handlePlaceChange} required>
                      <option value="">Select place</option>
                      <option value={place}>{place}</option>
                      <option value="Other">Other</option>
                    </select>
                    {showOtherPlaceInput && (
                      <input
                        type="text"
                        value={otherPlace}
                        onChange={e => setOtherPlace(e.target.value)}
                        placeholder="Enter other place"
                        className="other-place-input"
                      />
                    )}
                  </div>
                </div>

                <div className="button-group-ready">
                  <button
                    type="button"
                    onClick={() => {
                      sethandleReadyToDeliver(false);
                      setVehicleNo("");
                      setPlace("");
                      setOtherPlace("");
                      setShowOtherPlaceInput(false);
                    }}
                    className="Cancel-btn-ready"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSave1}
                    className="Submit-btn-ready"
                    disabled={!vehicleNo || (!place && !otherPlace)}
                  >
                    Submit
                  </button>
                </div>

                {showPopup && (
                  <div className="popup-overlay">
                    <div className="popup-content">
                      <span className="popup-close" onClick={closePopup}>
                        &times;
                      </span>
                      <div className="popup-icon">
                        <div className="icon-circle">
                          <div className="icon-checkmark">✔</div>
                        </div>
                      </div>
                      <h2>Submit Successfully!</h2>
                      <p>Vehicle number and delivery place have been updated successfully.</p>
                      <button className="popup-button" onClick={closePopup}>
                        Done
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* edit pop-up box  */}
          {showEditModal && currentSale && (
            <div className="popup-overlay">
              <div
                className="popup-container"
                style={{
                  width: "500px",
                  maxHeight: "90vh",
                  overflowY: "auto",
                }}
              >
                <h2
                  style={{
                    height: "60px",
                    fontSize: "x-large",
                    fontWeight: "bold",
                    marginTop: "2%",
                    color: "#007bff",
                    textAlign: "center",
                  }}
                >
                  Edit Sale
                </h2>

                <div className="add-material-first-row">
                  <div className="material-add-first">
                    <label style={{ fontWeight: "bold", marginBottom: "5px" }}>Quotation No</label>
                    <input
                      className="material-name-input"
                      type="text"
                      name="quotationNumber"
                      value={currentSale.quotationNumber || ""}
                      readOnly
                    />
                  </div>
                  <div className="material-add-first">
                    <label style={{ fontWeight: "bold", marginBottom: "5px" }}>Date</label>
                    <input
                      className="material-name-input"
                      type="date"
                      name="salesDate"
                      value={currentSale.salesDate || ""}
                      onChange={handleEditChange}
                    />
                  </div>
                </div>

                <div className="add-material-first-row">
                  <div className="material-add-first">
                    <label style={{ fontWeight: "bold", marginBottom: "5px" }}>Party Name</label>
                    <input
                      className="material-name-input"
                      type="text"
                      name="partyName"
                      value={currentSale.partyName || ""}
                      onChange={handleEditChange}
                    />
                  </div>
                  <div className="material-add-first">
                    <label style={{ fontWeight: "bold", marginBottom: "5px" }}>Contact No</label>
                    <input
                      className="material-name-input"
                      type="text"
                      name="contactNumber"
                      value={currentSale.contactNumber || ""}
                      onChange={handleEditChange}
                    />
                  </div>
                </div>

                <div className="add-material-first-row">
                  <div className="material-add-first">
                    <label style={{ fontWeight: "bold", marginBottom: "5px" }}>Vehicle No</label>
                    <input
                      className="material-name-input"
                      type="text"
                      name="vehicleNumber"
                      value={currentSale.vehicleNumber || ""}
                      onChange={handleEditChange}
                    />
                  </div>
                  <div className="material-add-first">
                    <label style={{ fontWeight: "bold", marginBottom: "5px" }}>Total Amount</label>
                    <input
                      className="material-name-input"
                      type="number"
                      name="payableAmount"
                      value={currentSale.payableAmount?.toFixed(2) || ""}
                      readOnly
                    />
                  </div>
                </div>

                <div style={{ marginTop: "20px" }}>
                  <h3
                    style={{
                      color: "#007bff",
                      marginBottom: "10px",
                      textAlign: "center",
                    }}
                  >
                    Items
                  </h3>

                  {currentSale.items.map((item, index) => (
                    <div
                      key={index}
                      style={{
                        border: "1px solid #ddd",
                        borderRadius: "5px",
                        padding: "10px",
                        marginBottom: "10px",
                      }}
                    >
                      <div className="add-material-first-row">
                        <div className="material-add-first">
                          <label style={{ fontWeight: "bold", marginBottom: "5px" }}>
                            Material
                          </label>
                          <input
                            className="material-name-input"
                            type="text"
                            name="material"
                            value={item.material || ""}
                            onChange={e => handleItemEditChange(index, e)}
                          />
                        </div>
                        <div className="material-add-first">
                          <label style={{ fontWeight: "bold", marginBottom: "5px" }}>
                            Quantity
                          </label>
                          <input
                            className="material-name-input"
                            type="number"
                            name="qty"
                            value={item.qty || ""}
                            onChange={e => handleItemEditChange(index, e)}
                          />
                        </div>
                      </div>

                      <div className="add-material-first-row">
                        <div className="material-add-first">
                          <label style={{ fontWeight: "bold", marginBottom: "5px" }}>Unit</label>
                          <select
                            className="material-name-input"
                            name="unit"
                            value={item.unit || ""}
                            onChange={e => handleItemEditChange(index, e)}
                          >
                            <option value="">Select Unit</option>
                            <option value="Ton">Ton</option>
                            <option value="Brass">Brass</option>
                            <option value="Kg">Kg</option>
                          </select>
                        </div>
                        <div className="material-add-first">
                          <label style={{ fontWeight: "bold", marginBottom: "5px" }}>Rate</label>
                          <input
                            className="material-name-input"
                            type="number"
                            name="rate"
                            value={item.rate?.toFixed(2) || ""}
                            readOnly
                          />
                        </div>
                      </div>

                      <div className="add-material-first-row">
                        <div className="material-add-first">
                          <label style={{ fontWeight: "bold", marginBottom: "5px" }}>Amount</label>
                          <input
                            className="material-name-input"
                            type="number"
                            name="amount"
                            value={item.amount?.toFixed(2) || ""}
                            readOnly
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div
                  className="add-material-form-btn"
                  style={{
                    marginTop: "20px",
                    display: "flex",
                    justifyContent: "center",
                    gap: "20px",
                  }}
                >
                  <button
                    type="button"
                    className="add-material-close-btn"
                    onClick={() => setShowEditModal(false)}
                    style={{
                      padding: "8px 20px",
                      backgroundColor: "#f1f1f1",
                      border: "1px solid #ddd",
                      borderRadius: "4px",
                      cursor: "pointer",
                    }}
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    className="add-material-save-btn"
                    onClick={handleSaveEdit}
                    style={{
                      padding: "8px 20px",
                      backgroundColor: "#007bff",
                      color: "white",
                      border: "none",
                      borderRadius: "4px",
                      cursor: "pointer",
                    }}
                  >
                    Update
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Sales;
