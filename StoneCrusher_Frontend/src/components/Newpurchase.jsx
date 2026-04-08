import React, { useState,useEffect} from 'react';
import {createPurchase} from "../services/purchase"
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import "./css/NewPurchase.css";
import { addMaterial,getMaterial } from '../services/materials';
import { saveSupplier,getAllSuppliers } from '../services/supplier';

// new Supplier

    const SupplierModal = ({ onClose, onSave , existingSuppliers = []}) => {
  const [supplier, setSupplier] = useState({
  supplierName: "",
    contact: "",
   city: "",
  openingBalance: "",
  payableAmount:"",
   supplierAddress:""
  });

  const handleChange = (e) => {
    const { name, value } = e.target;

     // ✅ Allow only digits for contact number
    if (name === "contact") {
      if (/^\d{0,10}$/.test(value)) {
        setSupplier((prev) => ({ ...prev, [name]: value }));
      }
    } else {
      setSupplier((prev) => ({ ...prev, [name]: value }));
    }
  };
        
   const handleSubmit = (e) => {
    e.preventDefault();
    if (!supplier.supplierName || !supplier.city) {
      alert("Please fill all required fields");
      return;
    }

    // ✅ Validate contact length (must be 10 digits)
    if (supplier.contact && supplier.contact.length !== 10) {
      alert("Contact number must be exactly 10 digits!");
      return;
    }
    
 // ✅ Check if contact already exists
  if (existingSuppliers.some(s => s.contact === supplier.contact)) {
    alert("❌ A supplier with this contact number already exists!");
    return;
  }

    onSave(supplier);
    onClose();
  };
      return(

     <div className="supplier-overlay">
      <div className="supplier-content">
        <h3>Add New Supplier</h3>
        <form onSubmit={handleSubmit} className="supplier-form">
          

          <div className="supplier-field">
            <label>Supplier Name</label>
            <input
              type="text"
              name="supplierName"
              value={supplier.supplierName}
              onChange={handleChange}
              placeholder="Enter supplier name"
              required
            />
          </div>
          <div className="supplier-field">
            <label>Contact Number</label>
            <input
              type="text"
              name="contact"
              value={supplier.contact}
              onChange={handleChange}
              placeholder="Enter supplier Contact Number"
            />
          </div>

          <div className="supplier-field">
            <label>Supplier City</label>
            <input
              type="text"
              name="city"
              value={supplier.city}
              onChange={handleChange}
              placeholder="Enter supplier city"
            />
          </div>

          <div className="supplier-field">
            <label>Opening Balance</label>
            <input
              type="number"
              name="openingBalance"
              value={supplier.openingBalance}
              onChange={handleChange}
              placeholder="Enter opening Balance"
              required
            />
          </div>

            <div className="supplier-field">
            <label>payable Amount</label>
            <input
              type="number"
              name="payableAmount"
              value={supplier.payableAmount}
              onChange={handleChange}
              placeholder="Enter payable Amount"
              required
            />
          </div>

           <div className="supplier-field">
            <label>Supplier Address</label>
            <input
              type="text"
              name="supplierAddress"
              value={supplier.supplierAddress}
              onChange={handleChange}
              placeholder="Enter supplier Address"
            />
          </div>

          <div className="supplier-actions">
            <button type="submit" className="supplier-save-btn">Save</button>
            <button type="button" className="supplier-cancel-btn" onClick={onClose}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};


//New Material
const MaterialModal = ({ onClose, onSave }) => {
  const [material, setMaterial] = useState({
    name: "",
    hsnCode: "",
    type: "",
    rate: "",
    stock: "",
    unit: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setMaterial((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!material.name || !material.rate || !material.unit) {
      alert("Please fill all required fields.");
      return;
    }
    onSave(material);
    onClose();
  };

  return (
    <div className="material-overlay">
      <div className="material-content">
        <h2>Add New Material</h2>
        <form onSubmit={handleSubmit} className="material-form">
          <div className="material-field">
            <label>Material Name</label>
            <input
              type="text"
              name="name"
              value={material.name}
              onChange={handleChange}
              placeholder="Enter material name"
              required
            />
          </div>

          <div className="material-field">
            <label>HSN Code</label>
            <input
              type="text"
              name="hsnCode"
              value={material.hsnCode}
              onChange={handleChange}
              placeholder="Enter HSN code"
            />
          </div>

          <div className="material-field">
            <label>Type</label>
            <select name="type" value={material.type} onChange={handleChange}>
              <option value="">Select type</option>
              <option value="Sales">Sales</option>
              <option value="Purchase">Purchase</option>
            </select>
          </div>

          <div className="material-field">
            <label>Rate</label>
            <input
              type="number"
              name="rate"
              value={material.rate}
              onChange={handleChange}
              placeholder="Enter rate"
              required
            />
          </div>

          <div className="material-field">
            <label>Stock</label>
            <input
              type="number"
              name="stock"
              value={material.stock}
              onChange={handleChange}
              placeholder="Enter stock"
            />
          </div>

          <div className="material-field">
            <label>Unit</label>
            <select name="unit" value={material.unit} onChange={handleChange} required>
              <option value="">Select unit</option>
              <option value="Brass">Brass</option>
              <option value="Ton">Ton</option>
              <option value="Kg">Kg</option>
              </select>
          </div>

          <div className="material-actions-btn">
            <button type="submit" className="material-save-btn">Save</button>
            <button type="button" className="material-cancel-btn" onClick={onClose}>
              Cancel
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};



/* ========== NewPurchase component ========== */
const NewPurchase = () => {
  const navigate = useNavigate();
 
  const [purchaseData, setPurchaseData] = useState({
    invoiceDate: '',
    voucherNumber: '',
   supplierName: '',
    contactNumber: '',
    vehicleNumber: '',
  //  materialName:'',
  name:'',
    rate:'',
    quantity: '',
    unit: '',
    amount: '',
    previousDues:  '',
    paidAmount: '',
    finalDues: '',
    paymentMode: '',
    employee:'',
   tripRent:'',
   location:'',

  });

  const[supplier,setSupplier]=useState([]);
  const[materials,setMaterials]=useState([]);
  const[filteredMaterials,setFilteredMaterials]=useState([]);
 
 const [loading, setLoading] = useState(false);
   const [errors, setErrors] = useState({});
const [showSupplierModal, setShowSupplierModal] = useState(false);
const [showMaterialModal, setShowMaterialModal] = useState(false);

 // 🟢 Fetch purchases from backend
  useEffect(() => {
        fetchMaterials();
        fetchSuppliers();

  }, []);

      // 🟢 Fetch suppliers from backend
const fetchSuppliers = async () => {
  try {
    const response = await getAllSuppliers();
    console.log("Fetched Suppliers", response);

    const supplierList = Array.isArray(response) ? response :Array.isArray(response.SuppliersData)
      ? response.SuppliersData : Array.isArray(response.content)? response.content :[];

      console.log("Parsed Supplier List:", supplierList);

    setSupplier(supplierList);
  } catch (error) {
    console.error("Error fetching suppliers:", error);
    toast.error("Failed to fetch suppliers");
    setSupplier([]);
  }
};


    // ✅ Fetch material list
// ✅ Fetch material list from backend
const fetchMaterials = async () => {
  try {
    const response = await getMaterial(); // should return array of materials
    // console.log("Fetched materials:", response);
    //    console.log("Dropdown materials:", materials);
      
const materialsData = Array.isArray(response) ? response : [];
    // Format the data
    const formattedMaterials = materialsData.filter(m=>m.type!=="Sales").map((m) => ({
      materialCode: m.materialCode,
      name: m.name,
      type: m.type,
      rate: m.rate,
      stock: m.stock,
      unit: m.unit,
      hsnCode: m.hsnCode,
    }));

    setMaterials(formattedMaterials);
    setFilteredMaterials(formattedMaterials);
  } catch (error) {
    console.error("Error fetching materials:", error);
    toast.error("Failed to fetch materials");
  }
};

  
    const handleChange = (e) => {
    const {name,value}= e.target;

    let updatedValue = value;
   
     // Convert numeric fields to numbers
    if (["rate", "quantity", "previousDues", "paidAmount", "tripRent"].includes(name)) {
      updatedValue = parseFloat(value);
    }
    setPurchaseData((prev) => {
    const updatedData = { ...prev, [name]: updatedValue };
     
     // auto calculate amount 
    if (name === "rate" || name === "quantity") {
      updatedData.amount = (
        parseFloat(updatedData.rate || 0) * parseFloat(updatedData.quantity || 0)
      ).toFixed(2);
    }
     return updatedData;
});
};


// ✅ Vehicle number validation & formatting
const handleVehicleNumberChange = (e) => {
  let value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""); // Only A-Z & 0-9

  // Format pattern: XX-00-XX-0000
  if (value.length > 2 && value.length <= 4) {
    value = value.slice(0, 2) + "-" + value.slice(2);
  } else if (value.length > 4 && value.length <= 6) {
    value = value.slice(0, 2) + "-" + value.slice(2, 4) + "-" + value.slice(4);
  } else if (value.length > 6) {
    value =
      value.slice(0, 2) +
      "-" +
      value.slice(2, 4) +
      "-" +
      value.slice(4, 6) +
      "-" +
      value.slice(6, 10);
  }

  setPurchaseData((prev) => ({
    ...prev,
    vehicleNumber: value
  }));
};



// ✅ Validate input fields
  const validateForm = () => {
    const newErrors = {};
    if (!purchaseData.invoiceDate) newErrors.invoiceDate = "Invoice date is required";
    if (!purchaseData.supplierName) newErrors.supplierName = "Supplier name is required";
    if (!purchaseData.contactNumber) newErrors.contactNumber = "Contact number is required";
  else if (!/^\d{10}$/.test(purchaseData.contactNumber))
    newErrors.contactNumber = "Contact number must be exactly 10 digits";
    if (!purchaseData.name) newErrors.name = "Material name is required";
    if (!purchaseData.rate || purchaseData.rate <= 0) newErrors.rate = "Rate must be greater than 0";
    if (!purchaseData.quantity || purchaseData.quantity <= 0)
      newErrors.quantity = "Total weight must be greater than 0";
    if (!purchaseData.paymentMode) newErrors.paymentMode = "Payment mode is required";
    if (!/^[A-Z]{2}-\d{2}-[A-Z]{2}-\d{4}$/.test(purchaseData.vehicleNumber)) {
  newErrors.vehicleNumber = "Invalid vehicle number format (e.g. MH-12-AB-1234)";
      }


    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

   

  // ✅ Auto-calculate Final Dues when PaidAmount or PreviousDues change
 const calculateFinalDues = () => {
  const prevDues = parseFloat(purchaseData.previousDues || 0);
  const amount = parseFloat(purchaseData.amount || 0);
  const paid = parseFloat(purchaseData.paidAmount || 0);
  const trip = parseFloat(purchaseData.tripRent || 0);
  return (prevDues + amount + trip - paid).toFixed(2);
};

 useEffect(() => {
  const prevDues = parseFloat(purchaseData.previousDues || 0);
  const amount = parseFloat(purchaseData.amount || 0);
  const paid = parseFloat(purchaseData.paidAmount || 0);
  const trip = parseFloat(purchaseData.tripRent || 0);

  const total = prevDues + amount + trip - paid;
  setPurchaseData((prev) => ({ ...prev, finalDues: total.toFixed(2) }));
}, [purchaseData.previousDues,purchaseData.paidAmount,purchaseData.amount,purchaseData.tripRent ]);

     // ✅ Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      alert("Please correct the highlighted errors before submitting.");
      return;
    }

    // const finalDues = calculateFinalDues();

    // ✅ Backend expects List<PurchaseItem> items
  const finalData = {
  ...purchaseData,
  finalDues: calculateFinalDues(),
  rate: parseFloat(purchaseData.rate || 0),
 quantity: parseFloat(purchaseData.quantity || 0),
  tripRent: parseFloat(purchaseData.tripRent || 0),
  previousDues: parseFloat(purchaseData.previousDues || 0),
  paidAmount: parseFloat(purchaseData.paidAmount || 0),
  amount: parseFloat(purchaseData.amount || 0),
  items: [  {
      materialName: purchaseData.name,
      rate: purchaseData.rate,
      quantity: purchaseData.quantity,
      unit: purchaseData.unit,
      amount: purchaseData.amount,
      vehicleNumber: purchaseData.vehicleNumber // ✅ send this to backend
      
    }]
};
         try {
      setLoading(true);
      console.log("Submitting purchase:", finalData);
      await createPurchase(finalData);
      alert("✅ Purchase saved successfully!");
      navigate("/purchase");
    } catch (error) {
      console.error("Error creating purchase:", error);
      alert("❌ Failed to save purchase. Please check console for details.");
    } finally {
      setLoading(false);
    }
  };

 


  return(

    // new purchase
   <div className="purchase-form-container">
      {/* <h2>New Purchase </h2> */}
      <form className="purchase-form" onSubmit={handleSubmit}>
        <div className='purchase-main'>
         <div className="add-purchase-top">
            <div className="add-purchase-top-left">
              <button className="add-purchase-back" onClick={() => navigate('/purchase')}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                  {/* <FaAngleLeft /> */}
                  <p>Back</p>
                </div>
              </button>
            </div>
            <div className="add-purchase-top-center">
             <h2>New Purchase </h2>
             </div>
            <div className="add-purchase-top-right">
              <button className="add-purchase-close" onClick={() => navigate('/dashboard')}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <p>Close</p>
                  {/* <FaXmark /> */}
                </div>
              </button>
            </div>
          </div>

        <div className="purchase-first-input">
            <div className="date-input">
            <label>Invoice Date</label>
          <input
            type="date"
            name="invoiceDate"
            value={purchaseData.invoiceDate}
            onChange={handleChange}
            placeholder="Invoice Date"
            required
          />
          {errors.invoiceDate && <p className="error">{errors.invoiceDate}</p>}
          </div>

          <div className="voucher-input">
          <label>voucher Number</label>
          <input
            type="text"
            name="voucherNumber"
            value={purchaseData.voucherNumber}
            onChange={handleChange}
            placeholder="Voucher Number"
          />
          </div>

          <div className="supplier-input">
            <div className='supplier-header'>
          <label>supplier Name</label>
          <button type='button' className='new-supplier'
          onClick={() => setShowSupplierModal(true)} >
            New Supplier</button>
          </div>

 <select
    name="supplierName"
    value={purchaseData.supplierName || ""}
    onChange={(e) => {
      const selectedName = e.target.value;
      const selectedSupplier = supplier.find((s) => s.supplierName === selectedName);

      setPurchaseData((prev) => ({
        ...prev,
        supplierName: selectedSupplier?.supplierName || "",
        contactNumber: selectedSupplier?.contact || "",
        location: selectedSupplier?.city || "",
        previousDues: selectedSupplier?.openingBalance || 0
      }));
    }}
    required
  >
    <option value="">Select Supplier</option>
   {Array.isArray(supplier) && supplier.length > 0 ? (
  supplier.map((s, index) => (
    <option key={s.id || index} value={s.supplierName}>
      {s.supplierName}
    </option>
  ))
) : (
  <option disabled>No suppliers found</option>
)}
  </select>
          {errors.supplierName && <p className="error">{errors.supplierName}</p>}
          </div>
          </div>

           <div className="purchase-second-input">
          <div className="contact-input">
          <label>contact Number</label>
          <input
            type="text"
            name="contactNumber"
            value={purchaseData.contactNumber}
            onChange={(e) => {
                  const value = e.target.value;
                  // Allow only numbers and limit to 10 digits
                    if (/^\d{0,10}$/.test(value)) {
                    setPurchaseData({ ...purchaseData, contactNumber: value });
                    }
                  }}
            placeholder="Contact Number"
          />
          {errors.contactNumber && <p className="error">{errors.contactNumber}</p>}
          </div>
                    
          <div className="location">
          <label>Location</label>
          <input
            type="text"
            name="location"
            value={purchaseData.location}
            onChange={handleChange}
            placeholder="location"
          />
          </div>

          <div className="vehicle-input">
          <label>Vehicle Number</label>
          <input
            type="text"
            name="vehicleNumber"
            value={purchaseData.vehicleNumber}
           onChange={handleVehicleNumberChange}
             placeholder="e.g. MH-12-AB-1234"
             maxLength={13}
          />
          {errors.vehicleNumber && <p className="error">{errors.vehicleNumber}</p>}
          </div>
          </div>

          <div className="purchase-third-input">
            
          <div className="material-input">
          <div className='material-header'>
          <label>Material Name</label>
          <button type='button' className='new-material'
            onClick={() => setShowMaterialModal(true)}>
              New Material
              </button>
          </div>
        <select
    name="name"
    value={purchaseData.name}
    onChange={(e) => {
      // const selectedName = e.target.value;
      const selectedMaterial = materials.find((mat) => mat.name === e.target.value);
      setPurchaseData((prev) => ({
        ...prev,
        name:selectedMaterial?.name || "",
        rate: selectedMaterial?.rate || "",
        unit: selectedMaterial?.unit || "",
      }));
    }}
    required
  >
    <option value="">Select Material</option>
    {materials.map((mat) => (
      <option key={mat.materialCode} value={mat.name}>
        {mat.name}
      </option>
    ))}
  </select>
          
        {errors.name && <p className="error">{errors.name}</p>}
          </div>

          <div className="trip-input">    
            <label>Trip Rent</label>
            <input
                type="number"
                name="tripRent"
                value={purchaseData.tripRent}
                onChange={handleChange}
                placeholder="trip rent optional"
            />
            </div>
                     
          <div className="rate-input">
          <label>Rate</label>
          <input
            type="number"
            name="rate"
            value={purchaseData.rate}
            onChange={handleChange}
            placeholder="rate"
          />
           {errors.rate && <p className="error">{errors.rate}</p>}
          </div>
           </div>

         <div className="purchase-fourth-input"> 
            <div className="quantity-input">
          <label>Quantity</label>
          <input
            type="number"
            name="quantity"
            value={purchaseData.quantity}
            onChange={handleChange}
            placeholder="Quantity"
          />
          {errors.quantity && <p className="error">{errors.quantity}</p>}
          </div>

          <div className="unit-input">
          <label>Unit</label>
          <select name='unit' value={purchaseData.unit} onChange={handleChange}>
            <option value="">select unit</option>
            <option value="Brass">Brass</option>
            <option value="Ton">Ton</option>
          </select>
          </div>

            <div className="amount-input">
          <label>Amount</label>
          <input type="number"
                name="amount"
            value={purchaseData.amount}
           readOnly
            />              
            </div>
            </div>
             

             <div className="purchase-fifth-input">   
         <div className="previous-due-input">
          <label>previous Dues</label>
          <input
            type="text"
            name="previousDues"
            value={purchaseData.previousDues}
            onChange={handleChange}
            placeholder="Previous Dues"
          />
          </div> 
                      
            <div className="paid-amount-input">
          <label>paid Amount</label>
          <input
            type="number"
            name="paidAmount"
            value={purchaseData.paidAmount}
            onChange={handleChange}
            placeholder="Paid Amount"
          />
          </div> 

          <div className="final-payable-input">
          <label>Final Payable</label>
          <input
            type="number"
            name="finalDues"
           value={purchaseData.finalDues} readOnly
          />
          </div>
          </div>

        <div className='purchase-sixth-input'>

          <div className="payment-mode-input">
          <label>Payment Mode</label>
          <select type="number"  name="paymentMode"
           value={purchaseData.paymentMode}
            onChange={handleChange}>
                <option value="">Select Mode</option>
                <option value="Cash">Cash</option>
                <option value="Online">Online</option>
                </select>
                {errors.paymentMode && <p className="error">{errors.paymentMode}</p>}
            </div>
            
            <div className='employee-name-input'>
              <label>Employee Name</label>
          <input type="text" name="employee"
            value={purchaseData.employee}
            onChange={handleChange}
            placeholder="employee Name"
          />
            </div>
                 
        </div> 
             <div className="purchase-bottom">
                 <button 
            type="submit" className="purchase-save" disabled={loading}>
          {loading ? "Saving..." : "Save Purchase"}
            </button>
              <button
                type="button" className="purchase-cancel"
                  onClick={() => navigate('/purchase')}
              >
                Cancel
              </button>

           
            </div>
    </div>
      </form>
{/* Supplier Modal */}
      {showSupplierModal && (
 <SupplierModal
  onClose={() => setShowSupplierModal(false)}
  existingSuppliers={supplier}
  onSave={async (newSupplier) => {
    try {
      const savedSupplier = await saveSupplier(newSupplier);
      toast.success("✅ Supplier added successfully!");

      // ✅ Immediately update dropdown with new supplier
     setSupplier(prev => [...prev.filter(s => s.contact !== savedSupplier.contact), savedSupplier]);


      // ✅ Automatically select the new supplier
      setPurchaseData(prev => ({
        ...prev,
        supplierName: savedSupplier.supplierName,
        contactNumber: savedSupplier.contact,
        location: savedSupplier.city,
        previousDues: savedSupplier.openingBalance || 0,
      }));

      // ✅ Optional: refresh from backend silently (ensures sync)
      setTimeout(async () => {
        const updatedList = await getAllSuppliers();
        const parsedList = Array.isArray(updatedList)
          ? updatedList
          : Array.isArray(updatedList.SuppliersData)
          ? updatedList.SuppliersData
          : Array.isArray(updatedList.content)
          ? updatedList.content
          : [];
        setSupplier(parsedList);
      }, 300); // small delay for UX smoothness

    } catch (error) {
      console.error("Error saving supplier:", error);
      toast.error("❌ Failed to add supplier.");
    }
  }}
/>


)}

{/* Material modal */}
    {showMaterialModal && (
  <MaterialModal
     onClose={() => setShowMaterialModal(false)}
          onSave={async (newMaterial) => {
            try {
              const saved = await addMaterial(newMaterial);
alert("✅ Material added successfully!");

let updatedList = await getMaterial();
if (!Array.isArray(updatedList)) updatedList = [];

const formatted = updatedList
  .filter(m => m.type !== "Sales") // ✅ only purchase items
  .map(m => ({
    materialCode: m.materialCode,
    name: m.name,
    rate: m.rate,
    unit: m.unit
  }));

setMaterials(formatted);
setFilteredMaterials(formatted);

setPurchaseData(prev => ({
  ...prev,
  name: saved.name,
  rate: saved.rate,
  unit: saved.unit,
}));

            } catch (error) {
              console.error("Error saving material:", error);
              alert("❌ Failed to add material.");
            }
          }}
  />
)}


    </div>
  );
};

export default NewPurchase;
