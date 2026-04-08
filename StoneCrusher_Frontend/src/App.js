import React from "react";
import { Routes, Route, BrowserRouter, Navigate, useLocation } from "react-router-dom";
import { Provider } from "react-redux";
import store from "./store";
import LoginPage from "./components/LoginPage";
import Forgot from "./components/Forgot";
import DashboardPage from "./components/DashboardPage";
import NewQuotation from "./components/NewQuotation";
import ViewQuotation from "./components/ViewQuotation";
import ViewSales from "./components/ViewSales";
import ViewPO from "./components/ViewPO";
import Home from "./components";
import CreateAccount from "./components/CreateAccount";
import Add from "./components/Add";
import Customer from "./components/Customer";
import AddCustomer from "./components/AddCustomer";
import Note from "./components/Note";
import CustomerNote from "./components/Customer-Note";
import EditCustomer from "./components/EditCustomer";
import Material from "./components/Material";
import Sales from "./components/Sales";
import NewSales from "./components/Newsales";
import Vehicle from "./components/Vehicle";
import AddVehicle from "./components/AddVehicle";
import DashboardSales from "./components/DashboardSales";
import Dashboardrevenue from "./components/Dashboardrevenue";
import DashboardCount from "./components/dashboardCount";
import DBProductPurchase from "./components/DBProductPurchase";
import RatingsPage from "./components/RatingsPage";
import Maintenance from "./components/Maintenance";
import ShowMaintenance from "./components/ShowMaintenance";
import AddVendor from "./components/Addvendor";
import Supplier from "./components/Supplier";
import SupplierNote from "./components/Supplier-Note";
import AddSupplier from "./components/NewSupplier";
import Purchase from "./components/Purchase";
import Newpurchase from "./components/Newpurchase";
import PO from "./components/PO";
import Transport from "./components/Transport";
import NewOwner from "./components/NewOwner";
import RecycleBin from "./components/RecycleBin";
import Report from "./components/Report";
import ProfilePage from "./components/ProfilePage";
import ProtectedRoute from "./services/ProtectedRoute";
import SessionTimeoutHandler from "./components/SessionTimeoutHandler";
import "./App.css";
import "./styles/global.css";
import "./components/css/dashboard.css";
import "./styles/toast.css"; // global toastify tweaks (styling + below-header position)

function AppContent() {
  const location = useLocation();
  const isAuthenticated = !["/", "/login", "/forgot-password"].includes(location.pathname);

  return (
    <div className={`classname ${isAuthenticated ? "content-container" : ""}`}>
      <div className={`root-main ${isAuthenticated ? "scaled-content" : ""}`}>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/forgot-password" element={<Forgot />} />
          <Route path="/sales" element={<Sales />} />
          <Route path="/create-account" element={<CreateAccount />} />

          {/* Protected routes */}
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/dashboardsales" element={<DashboardSales />} />
            <Route path="/revenue" element={<Dashboardrevenue />} />
            <Route path="/dashboardcount" element={<DashboardCount />} />
            <Route path="/dbproduct" element={<DBProductPurchase />} />
            <Route path="/ratings" element={<RatingsPage />} />
            <Route path="/new-quotation" element={<NewQuotation />} />
            <Route path="/viewquotation" element={<ViewQuotation />} />
            <Route path="/view-po" element={<ViewPO />} />
            <Route path="/view-sales" element={<ViewSales />} />
            <Route path="/customer" element={<Customer />} />
            <Route path="/addCustomer" element={<AddCustomer />} />
            <Route path="/edit-customer/:id" element={<EditCustomer />} />
            <Route path="/note" element={<Note />} />
            <Route path="/customer-note" element={<CustomerNote />} />
            <Route path="/material" element={<Material />} />
            <Route path="/new-sales" element={<NewSales />} />
            <Route path="/vehicle" element={<Vehicle />} />
            <Route path="/add-vehicle" element={<AddVehicle />} />
            <Route path="/maintenance" element={<Maintenance />} />
            <Route path="/add-vendor" element={<AddVendor />} />
            <Route path="/Show-Maintenance" element={<ShowMaintenance />} />
            <Route path="/Supplier" element={<Supplier />} />
            <Route path="/SupplierNote" element={<SupplierNote />} />
            <Route path="/new-supplier" element={<AddSupplier />} />
            <Route path="/Purchase" element={<Purchase />} />
            <Route path="/new-purchase" element={<Newpurchase />} />
            <Route path="/po" element={<PO />} />
            <Route path="/Add" element={<Add />} />
            <Route path="/transport" element={<Transport />} />
            <Route path="/new-owner" element={<NewOwner />} />
            <Route path="/recycle-bin" element={<RecycleBin />} />
            <Route path="/Report" element={<Report />} />
            <Route path="/ProfilePage" element={<ProfilePage />} />
          </Route>

          {/* Redirect for unknown routes */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </div>
  );
}

function App() {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </Provider>
  );
}

export default App;
