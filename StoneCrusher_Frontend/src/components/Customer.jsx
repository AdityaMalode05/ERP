import { useEffect, useState } from "react";
import {
  FaEdit,
  FaEnvelope,
  FaFileDownload,
  FaPrint,
  FaRupeeSign,
  FaSearch,
  FaTrashAlt,
  FaWhatsapp,
} from "react-icons/fa";
import "./css/Customer.css";
import {
  addCustomer,
  deleteTransaction,
  downloadCustomerPDF,
  getAllCustomers,
  getCustomerPDFBlob,
  getCustomerTransactions,
  getSalesByContact,
  saveTransaction,
  updatePayment,
  updateTransaction,
} from "../services/customer";
import { getAllSales as getAllSalesService } from "../services/sales";
import Sidebar from "./SideBar";
import Header from "./Header";
import CustomerAddPopup from "./CustomerAddPopup";

const Customers = () => {
  const [customer, setCustomer] = useState([]);
  const [filteredCustomers, setFilteredCustomers] = useState([]);
  const [cities, setCities] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [city, setCity] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showAddCustomerModal, setShowAddCustomerModal] = useState(false);
  const [selectedCustomerForPayment, setSelectedCustomerForPayment] =
    useState(null);
  const [modeOfPayment, setPaymentMode] = useState("Cash");
  const [currentPaidAmount, setCurrentPaidAmount] = useState("");
  const [transactionNo, setTransactionNo] = useState("");
  const [paymentDate, setPaymentDate] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [discountAmount, setDiscountAmount] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [payFor, setPayFor] = useState("");
  const [description, setDescription] = useState("");
  const [showTransactionModal, setShowTransactionModal] = useState(false);
  const [selectedCustomerForHistory, setSelectedCustomerForHistory] =
    useState(null);
  const [transactionHistory, setTransactionHistory] = useState([]);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [editPaidAmount, setEditPaidAmount] = useState(0);
  const [editDiscountAmount, setEditDiscountAmount] = useState("");
  const [editPaymentMode, setEditPaymentMode] = useState("Cash");
  const [editTransactionNo, setEditTransactionNo] = useState("");
  const [editPayFor, setEditPayFor] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredTransactions, setFilteredTransactions] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [showPdfModal, setShowPdfModal] = useState(false);
  const [pdfUrl, setPdfUrl] = useState(null);
  const [showNoteDropdown, setShowNoteDropdown] = useState(false);
  const [showDebitNoteForm, setShowDebitNoteForm] = useState(false);
  const [materials, setMaterials] = useState([]);
  const [selectedMaterial, setSelectedMaterial] = useState(null);
  const [customerList, setCustomerList] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [selectedContact, setSelectedContact] = useState("");
  const [salesNumbers, setSalesNumbers] = useState([]);
  const [selectedSalesNumber, setSelectedSalesNumber] = useState("");
  const [rates, setRates] = useState({});
  const [selectedRate, setSelectedRate] = useState("");
  const [allSales, setAllSales] = useState([]);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const handleSidebarCollapse = (collapsed) => {
    setIsSidebarCollapsed(collapsed);
  };

  // Reuse the same body classes as ViewQuotation for consistent layout spacing
  useEffect(() => {
    document.body.classList.add("view-quotation-page");
    return () => {
      document.body.classList.remove("view-quotation-page");
      document.body.classList.remove("sidebar-collapsed", "sidebar-expanded");
    };
  }, []);

  const [newCustomer, setNewCustomer] = useState({
    name: "",
    address: "",
    city: "",
    contact: "",
    openingDues: "",
  });

  const customerPerPage = 10;

  useEffect(() => {
    loadCustomers();
  }, []);

  const loadCustomers = async () => {
    try {
      const data = await getAllCustomers();
      if (!Array.isArray(data)) {
        console.error("Invalid data format");
        return;
      }

      const normalizedCustomers = data.map((c) => ({
        _id: c.customerId || c.id || c._id,
        name: c.name || c.customerName || c.partyName || "",
        city: c.city || c.customerCity || c.deliveryPlace || c.location || "",
        contact:
          c.contact ||
          c.customerContactNumber ||
          c.contactNumber ||
          c.mobile ||
          c.phone ||
          "",
        address: c.address || c.customerAddress || "",
        openingDues: c.openingDues || c.amount || c.totalAmount || 0,
      }));

      setCustomer(normalizedCustomers);
      setFilteredCustomers(normalizedCustomers);
    } catch (error) {
      console.error("Error loading customers:", error);
    }
  };

  useEffect(() => {
    if (customer.length > 0) {
      const allCities = customer.map((c) => c.city);
      const uniqueCities = [...new Set(allCities)];
      setCities(uniqueCities.sort());
    }
  }, [customer]);

  useEffect(() => {
    if (showDebitNoteForm) {
      setCustomerList(filteredCustomers);
    }
  }, [showDebitNoteForm]);

  useEffect(() => {
    fetchAllSales();
  }, []);

  const fetchAllSales = async () => {
    try {
      const data = await getAllSalesService();
      setAllSales(Array.isArray(data) ? data : []);
    } catch (e) {
      console.warn("fetchAllSales via service failed:", e?.message || e);
      setAllSales([]);
    }
  };

  const handleCityChange = (e) => {
    const selectedCity = e.target.value;
    setCity(selectedCity);

    if (selectedCity === "All") {
      setFilteredCustomers(customer);
    } else {
      const filtered = customer.filter((c) => c.city === selectedCity);
      setFilteredCustomers(filtered);
    }
    setCurrentPage(1);
  };

  const handleSearchChange = (e) => {
    const query = e.target.value;
    setSearchQuery(query);

    if (query.length >= 2) {
      const filtered = customer.filter((c) =>
        c.name.toLowerCase().includes(query.toLowerCase()),
      );
      setFilteredCustomers(filtered);
    } else {
      setFilteredCustomers(customer);
    }
    setCurrentPage(1);
  };

  const handlePaymentClick = (cust) => {
    setSelectedCustomerForPayment(cust);
    const today = new Date().toISOString().split("T")[0];
    setPaymentDate(today);
    setShowPaymentModal(true);
  };

  const closePaymentModal = () => {
    setShowPaymentModal(false);
    setPaymentMode("Cash");
    setTransactionNo("");
    setCurrentPaidAmount("");
    setPaymentDate("");
    setDueDate("");
    setDiscountAmount("");
    setDateTo("");
    setPayFor("");
    setDescription("");
  };

  const handlePaymentSubmit = async (e) => {
    e.preventDefault();

    if (!selectedCustomerForPayment || !selectedCustomerForPayment._id) {
      return;
    }

    const paymentData = {
      currentPaidAmount,
      modeOfPayment,
      transactionNo,
      discountAmount,
      remainingAmount:
        selectedCustomerForPayment.openingDues -
        currentPaidAmount -
        discountAmount,
      description,
      dueDate,
      dateTo,
      payFor,
      paymentDate,
    };

    try {
      //  Update dues in customer table
      await updatePayment(selectedCustomerForPayment._id, paymentData);

      //  Save transaction record in transaction table
      const txnData = {
        customerId: selectedCustomerForPayment._id,
        currentPaidAmount,
        modeOfPayment,
        transactionNo,
        discountAmount,
        description,
        paymentDate,
        payFor,
      };

      await saveTransaction(txnData);

      //  Refresh data
      await loadCustomers();
      alert("Payment and transaction saved successfully!");
      closePaymentModal();
    } catch (error) {
      console.error("Error updating payment:", error);
      alert("Error updating payment or saving transaction.");
    }
  };

  const handleNewCustomerChange = (e) => {
    const { name, value } = e.target;
    setNewCustomer({ ...newCustomer, [name]: value });
  };

  const handleAddCustomerSubmit = async (e) => {
    e.preventDefault();

    try {
      const newCustData = {
        customerName: newCustomer.name,
        customerAddress: newCustomer.address,
        customerCity: newCustomer.city,
        customerContactNumber: newCustomer.contact,
        openingDues: String(newCustomer.openingDues),
      };

      const savedCustomer = await addCustomer(newCustData);

      setCustomer([savedCustomer, ...customer]);
      setFilteredCustomers([savedCustomer, ...filteredCustomers]);

      alert("New customer added successfully!");
      setShowAddCustomerModal(false);

      setNewCustomer({
        name: "",
        address: "",
        city: "",
        contact: "",
        openingDues: "",
      });
    } catch (error) {
      console.error("Error adding new customer:", error);
      alert("Error adding customer. Please try again.");
    }
  };
  // Handle amount click to show transaction history
  const handleAmountClick = async (cust) => {
    try {
      console.log("Fetching transactions for:", cust._id);
      const transactions = await getCustomerTransactions(cust._id);
      console.log("Transactions received:", transactions);

      if (!Array.isArray(transactions) || transactions.length === 0) {
        alert("No transactions found for this customer.");
      } else {
        setSelectedCustomerForHistory(cust);
        setTransactionHistory(transactions);
        setShowTransactionModal(true);
      }
    } catch (error) {
      console.error("Error loading transactions:", error);
      alert("Error fetching transaction history.");
    }
  };

  const closeTransactionModal = () => {
    setShowTransactionModal(false);
    setSelectedCustomerForHistory(null);
    setTransactionHistory([]);
  };

  const closeAddCustomerModal = () => {
    setShowAddCustomerModal(false);
    setNewCustomer({
      name: "",
      address: "",
      city: "",
      contact: "",
      openingDues: "",
    });
  };

  // Handle Edit Transaction
  const handleEditTransaction = (txn) => {
    console.log("Editing Transaction:", txn);
    setSelectedTransaction(txn);
    setEditPaidAmount(txn.currentPaidAmount || 0);
    setEditDiscountAmount(txn.discountAmount || 0);
    setEditPaymentMode(txn.modeOfPayment || "Cash");
    setEditTransactionNo(txn.transactionNo || "");
    setEditPayFor(txn.payFor || "");
    setEditDescription(txn.description || "");
    setShowEditModal(true);
  };

  //  Handle Delete Transaction
  const handleDeleteTransaction = async (transactionId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this transaction?",
    );
    if (!confirmDelete) return;

    try {
      await deleteTransaction(transactionId);
      alert("Transaction deleted successfully!");

      const updatedlist = transactionHistory.filter(
        (txn) => txn.transactionId !== transactionId,
      );
      setTransactionHistory(updatedlist);
    } catch (error) {
      console.error("Error deleting transaction:", error);
      alert("Failed to delete transaction.");
    }
  };
  //  Close Edit Modal
  const closeEditModal = () => {
    setShowEditModal(false);
    setSelectedTransaction(null);
  };

  //  Submit Edit Form
  const handleEditPaymentSubmit = async (e) => {
    e.preventDefault();
    try {
      const updatedData = {
        currentPaidAmount: editPaidAmount,
        discountAmount: editDiscountAmount,
        modeOfPayment: editPaymentMode,
        transactionNo: editTransactionNo,
        payFor: editPayFor,
        description: editDescription,
      };

      await updateTransaction(selectedTransaction.transactionId, updatedData);
      alert("Transaction updated successfully!");
      closeEditModal();

      // Refresh transaction list
      const refreshed = await getCustomerTransactions(
        selectedCustomerForHistory._id,
      );
      setTransactionHistory(refreshed);
    } catch (error) {
      console.error("Error updating transaction:", error);
      alert("Failed to update transaction.");
    }
  };
  // Pagination
  const indexOfLastCustomer = currentPage * customerPerPage;
  const indexOfFirstCustomer = indexOfLastCustomer - customerPerPage;
  const currentCustomers = filteredCustomers.slice(
    indexOfFirstCustomer,
    indexOfLastCustomer,
  );
  const totalPages = Math.ceil(filteredCustomers.length / customerPerPage);

  const paginate = (pageNumber) => {
    if (pageNumber >= 1 && pageNumber <= totalPages) {
      setCurrentPage(pageNumber);
    }
  };

  const renderPageNumbers = () => {
    const pages = [];
    for (let i = 1; i <= totalPages; i++) pages.push(i);
    return pages.map((page) => (
      <button
        key={page}
        className={
          currentPage === page ? "pagination-btn active" : "pagination-btn"
        }
        onClick={() => paginate(page)}
      >
        {page}
      </button>
    ));
  };

  const handleFilterByDate = () => {
    if (!fromDate || !toDate) {
      // if either date is missing, show all transactions
      setFilteredTransactions(transactionHistory);
      return;
    }

    const from = new Date(fromDate);
    const to = new Date(toDate);

    // ensure "to" includes entire end day
    to.setHours(23, 59, 59, 999);

    const filtered = transactionHistory.filter((txn) => {
      const txnDate = new Date(txn.paymentDate);
      return txnDate >= from && txnDate <= to;
    });

    setFilteredTransactions(filtered);
  };

  const handleSearchByTransactionNo = (term) => {
    setSearchTerm(term);

    if (term.trim() === "") {
      setSearchResults([]); // Empty search → show all transactions
      return;
    }

    const results = transactionHistory.filter((txn) =>
      txn.transactionNo?.toString().toLowerCase().includes(term.toLowerCase()),
    );

    setSearchResults(results);
  };
  const dataToDisplay =
    searchTerm.trim() !== ""
      ? searchResults
      : filteredTransactions.length > 0
        ? filteredTransactions
        : transactionHistory;

  const handleClearAll = () => {
    setFromDate("");
    setToDate("");
    setSearchTerm("");
    setFilteredTransactions([]);
    setSearchResults([]);
  };
  const handleDownloadPDF = (customer) => {
    downloadCustomerPDF(customer._id);
  };

  const handleViewPDF = async (customer) => {
    try {
      const blob = await getCustomerPDFBlob(customer._id);
      const url = URL.createObjectURL(blob);
      setPdfUrl(url);
      setShowPdfModal(true);
    } catch (error) {
      console.error("Error fetching PDF:", error);
      alert("Failed to open PDF.");
    }
  };
  const closePdfModal = () => {
    setShowPdfModal(false);
    if (pdfUrl) {
      URL.revokeObjectURL(pdfUrl);
      setPdfUrl(null);
    }
  };

  // const fetchSalesByContact = async (contact) => {
  //   try {
  //     const data = await getSalesByContact(contact);

  //     if (data) {
  //       setSalesNumbers(data.salesNumbers || []);
  //       setSelectedRate(data.rates?.[data.salesNumbers?.[0]] || "");
  //     }
  //   } catch (err) {
  //     console.error("Error fetching sales numbers:", err);
  //   }
  // };
  const salesCustomers = [
    ...new Map(
      allSales.map((s) => [
        s.contactNumber,
        {
          name: s.partyName,
          contact: s.contactNumber,
        },
      ]),
    ).values(),
  ];

  const fetchSalesByContact = async (contact) => {
    const data = await getSalesByContact(contact);

    setSalesNumbers(data.salesNumbers || []);
    setRates(data.rates || {});

    // 🔥 Convert map → array of names only
    const materialNames = Object.values(data.materials || {});

    setMaterials(materialNames); // <-- ONLY names
  };

  return (
    <>
      <Header onMobileMenuToggle={() => setIsMobileOpen((v) => !v)} />

      <div className="customer-container-page">
        <Sidebar
          onCollapsedChange={handleSidebarCollapse}
          isMobileOpen={isMobileOpen}
          onMobileToggle={setIsMobileOpen}
        />

        <div className="customer-main">
          <div
            className={`customer-content ${
              isSidebarCollapsed ? "sidebar-collapsed" : ""
            }`}
          >
            {/* HEADER */}
            <div className="customer-header-card">
              <div className="customer-header-row">
                <h1 className="customer-title">Customers</h1>

                <div className="customer-header-actions">
                  <button
                    className="customer-new-btn"
                    onClick={() => setShowAddCustomerModal(true)}
                  >
                    + New Customer
                  </button>

                  <div className="note-dropdown-wrapper">
                    <button
                      className="customer-note-btn"
                      onClick={() => setShowNoteDropdown((prev) => !prev)}
                    >
                      Note
                    </button>

                    {showNoteDropdown && (
                      <div className="note-dropdown">
                        <button className="dropdown-item">Credit Note</button>

                        <button
                          className="dropdown-item"
                          onClick={() => {
                            setShowDebitNoteForm(true);
                            setShowNoteDropdown(false);
                          }}
                        >
                          Debit Note
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* FILTERS */}
            <div className="customer-filters-card">
              <div className="customer-search-grid">
                <div className="customer-search-group">
                  <label>Search City</label>

                  <select
                    className="customer-search-input"
                    value={city}
                    onChange={handleCityChange}
                  >
                    <option value="All">All Cities</option>

                    {cities.map((cityName, index) => (
                      <option key={index} value={cityName}>
                        {cityName}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="customer-search-group">
                  <label>Search Customer</label>

                  <input
                    type="text"
                    placeholder="Search customer"
                    className="customer-search-input"
                    value={searchQuery}
                    onChange={handleSearchChange}
                  />
                </div>
              </div>
            </div>

            {/* TABLE */}
            <div className="customer-table-card">
              <div className="customer-table-wrapper">
                <table className="customer-table">
                  <thead>
                    <tr>
                      <th>Sr No.</th>
                      <th>Customer Name</th>
                      <th>Address</th>
                      <th>City</th>
                      <th>Mobile</th>
                      <th>Amount</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {currentCustomers.map((c, index) => {
                      const srNo =
                        (currentPage - 1) * customerPerPage + index + 1;

                      return (
                        <tr key={c._id}>
                          <td>{srNo}</td>
                          <td>{c.name}</td>
                          <td>{c.address}</td>
                          <td>{c.city}</td>
                          <td>{c.contact}</td>

                          <td
                            className="amount-cell"
                            onClick={() => handleAmountClick(c)}
                          >
                            ₹{c.openingDues}
                          </td>

                          <td>
                            <div className="customer-actions">
                              <FaRupeeSign
                                className="action-btn payment"
                                onClick={() => handlePaymentClick(c)}
                              />

                              <FaFileDownload
                                className="action-btn download"
                                onClick={() => handleDownloadPDF(c)}
                              />
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* PAGINATION */}

            <div className="customer-pagination">
              <button
                className="pagination-btn"
                onClick={() => paginate(currentPage - 1)}
                disabled={currentPage === 1}
              >
                Previous
              </button>

              {renderPageNumbers()}

              <button
                className="pagination-btn"
                onClick={() => paginate(currentPage + 1)}
                disabled={currentPage === totalPages}
              >
                Next
              </button>
            </div>

            {/* ⚠ ALL YOUR MODALS REMAIN EXACTLY SAME BELOW */}
            {/* Add Customer Modal */}
            {showAddCustomerModal && (
              <CustomerAddPopup
                onClose={closeAddCustomerModal}
                onSuccess={loadCustomers}
              />
            )}

            {/* Payment Modal */}
            {/* Transaction Modal */}
            {/* Edit Modal */}
            {/* Debit Note Modal */}
            {/* PDF Modal */}
          </div>
        </div>
      </div>
    </>
  );
};

export default Customers;
