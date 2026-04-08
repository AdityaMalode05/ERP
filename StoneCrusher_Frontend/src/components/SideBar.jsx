import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  FaFileInvoiceDollar,
  FaDollarSign,
  FaShoppingCart,
  FaUsers,
  FaTruck,
  FaUserTie,
  FaTrashAlt,
  FaChartBar,
  FaHeadset,
  FaFileAlt,
  FaBars,
  FaChevronRight,
  FaChevronDown,
  FaTools,
} from "react-icons/fa";
import { RxDashboard } from "react-icons/rx";
import { BsTruck, BsBoxSeam } from "react-icons/bs";
import { MdEmojiTransportation } from "react-icons/md";
import "./css/Sidebar.css";

const Sidebar = ({ isMobileOpen: isMobileOpenProp, onMobileToggle, onCollapsedChange }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [activeMenu, setActiveMenu] = useState("");
  // Local mobile open state fallback for pages that don't wire the props
  const [localMobileOpen, setLocalMobileOpen] = useState(false);
  const location = useLocation();

  const toggleMenu = menu => {
    setActiveMenu(activeMenu === menu ? "" : menu);
  };

  const handleSidebarToggle = () => {
    const newCollapsedState = !isCollapsed;
    setIsCollapsed(newCollapsedState);
    if (onCollapsedChange) {
      onCollapsedChange(newCollapsedState);
    }
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  // Close mobile sidebar when clicking on a menu item
  const handleMenuClick = () => {
    if (window.innerWidth <= 768 && onMobileToggle) {
      onMobileToggle(false);
    }
  };

  // Listen for global toggle events (from Header fallback)
  React.useEffect(() => {
    const handler = () => {
      const newOpen = !(isMobileOpenProp ?? localMobileOpen);
      if (onMobileToggle) onMobileToggle(newOpen);
      else setLocalMobileOpen(newOpen);
    };
    document.addEventListener('globalSidebarMobileToggle', handler);
    return () => document.removeEventListener('globalSidebarMobileToggle', handler);
  }, [isMobileOpenProp, localMobileOpen, onMobileToggle]);

  const effectiveMobileOpen = (isMobileOpenProp ?? localMobileOpen) === true;

  return (
    <>
      {/* Mobile Overlay */}
      {effectiveMobileOpen && (
        <div 
          className="sidebar-overlay"
          onClick={() => (onMobileToggle ? onMobileToggle(false) : setLocalMobileOpen(false))}
        />
      )}
      
      <aside className={`sidebar ${isCollapsed ? "sidebar--collapsed" : ""} ${effectiveMobileOpen ? "sidebar--mobile-visible" : ""}`}>
        {/* Header */}
        <div className="sidebar-header">
          <button
            className="sidebar-toggle"
            onClick={handleSidebarToggle}
            aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {isCollapsed ? <FaChevronRight /> : <FaBars />}
          </button>
          
          {/* Mobile Close Button */}
          <button
            className="sidebar-mobile-close"
            onClick={() => (onMobileToggle ? onMobileToggle(false) : setLocalMobileOpen(false))}
            aria-label="Close sidebar"
          >
            ×
          </button>
        </div>

        {/* Content */}
        <div className="sidebar-content">
        {/* Navigation */}
        <nav className="sidebar-nav">
          {/* Main Section */}
          <div className="sidebar-section">
            <h3 className="sidebar-section-title">Main</h3>
            <ul className="sidebar-menu">
              <li className="sidebar-menu-item">
                <Link
                  to="/dashboard"
                  className={`sidebar-menu-link ${isActive("/dashboard") ? "sidebar-menu-link--active" : ""}`}
                  onClick={handleMenuClick}
                >
                  <RxDashboard className="sidebar-menu-icon" />
                  <span className="sidebar-menu-text">Dashboard</span>
                </Link>
              </li>
            </ul>
          </div>

        {/* Sales Section */}
        <div className="sidebar-section">
          <h3 className="sidebar-section-title">Business</h3>
          <ul className="sidebar-menu">
            {/* Quotation */}
            <li className="sidebar-menu-item">
              <div
                onClick={() => toggleMenu("quotation")}
                className="sidebar-menu-link"
                style={{ cursor: 'pointer' }}
              >
                <FaFileInvoiceDollar className="sidebar-menu-icon" />
                <span className="sidebar-menu-text">Quotation</span>
                {!isCollapsed && (
                  <span style={{ marginLeft: 'auto' }}>
                    {activeMenu === "quotation" ? <FaChevronDown /> : <FaChevronRight />}
                  </span>
                )}
              </div>
              {activeMenu === "quotation" && !isCollapsed && (
                <ul className="sidebar-submenu">
                  <li className="sidebar-submenu-item">
                    <Link
                      to="/new-quotation"
                      className={`sidebar-submenu-link ${isActive("/new-quotation") ? "sidebar-submenu-link--active" : ""}`}
                    >
                      New Quotation
                    </Link>
                  </li>
                  <li className="sidebar-submenu-item">
                    <Link
                      to="/viewquotation"
                      className={`sidebar-submenu-link ${isActive("/viewquotation") ? "sidebar-submenu-link--active" : ""}`}
                    >
                      View Quotation
                    </Link>
                  </li>
                </ul>
              )}
            </li>

            {/* Purchase Order (PO) */}
            <li className="sidebar-menu-item">
              <div
                onClick={() => toggleMenu("po")}
                className="sidebar-menu-link"
                style={{ cursor: 'pointer' }}
              >
                <FaFileInvoiceDollar className="sidebar-menu-icon" />
                <span className="sidebar-menu-text">PO</span>
                {!isCollapsed && (
                  <span style={{ marginLeft: 'auto' }}>
                    {activeMenu === "po" ? <FaChevronDown /> : <FaChevronRight />}
                  </span>
                )}
              </div>
              {activeMenu === "po" && !isCollapsed && (
                <ul className="sidebar-submenu">
                  <li className="sidebar-submenu-item">
                    <Link
                      to="/po"
                      className={`sidebar-submenu-link ${isActive("/po") ? "sidebar-submenu-link--active" : ""}`}
                    >
                      New PO
                    </Link>
                  </li>
                  <li className="sidebar-submenu-item">
                    <Link
                      to="/view-po"
                      className={`sidebar-submenu-link ${isActive("/view-po") ? "sidebar-submenu-link--active" : ""}`}
                    >
                      View PO
                    </Link>
                  </li>
                </ul>
              )}
            </li>

            {/* Sales */}
            <li className="sidebar-menu-item">
              <div
                onClick={() => toggleMenu("sales")}
                className="sidebar-menu-link"
                style={{ cursor: 'pointer' }}
              >
                <FaDollarSign className="sidebar-menu-icon" />
                <span className="sidebar-menu-text">Sales</span>
                {!isCollapsed && (
                  <span style={{ marginLeft: 'auto' }}>
                    {activeMenu === "sales" ? <FaChevronDown /> : <FaChevronRight />}
                  </span>
                )}
              </div>
              {activeMenu === "sales" && !isCollapsed && (
                <ul className="sidebar-submenu">
                  <li className="sidebar-submenu-item">
                    <Link
                      to="/new-sales"
                      className={`sidebar-submenu-link ${isActive("/new-sales") ? "sidebar-submenu-link--active" : ""}`}
                    >
                      New Sales
                    </Link>
                  </li>
                  <li className="sidebar-submenu-item">
                    <Link
                      to="/view-sales"
                      className={`sidebar-submenu-link ${isActive("/view-sales") ? "sidebar-submenu-link--active" : ""}`}
                    >
                      View Sales
                    </Link>
                  </li>
                </ul>
              )}
            </li>

            {/* Purchase */}
            <li className="sidebar-menu-item">
              <Link
                to="/purchase"
                className={`sidebar-menu-link ${isActive("/purchase") ? "sidebar-menu-link--active" : ""}`}
              >
                <FaShoppingCart className="sidebar-menu-icon" />
                <span className="sidebar-menu-text">Purchase</span>
              </Link>
            </li>
          </ul>
        </div>

        {/* Management Section */}
        <div className="sidebar-section">
          <h3 className="sidebar-section-title">Management</h3>
          <ul className="sidebar-menu">
            <li className="sidebar-menu-item">
              <Link
                to="/customer"
                className={`sidebar-menu-link ${isActive("/customer") ? "sidebar-menu-link--active" : ""}`}
              >
                <FaUsers className="sidebar-menu-icon" />
                <span className="sidebar-menu-text">Customer</span>
              </Link>
            </li>
            <li className="sidebar-menu-item">
              <Link
                to="/supplier"
                className={`sidebar-menu-link ${isActive("/supplier") ? "sidebar-menu-link--active" : ""}`}
              >
                <FaTruck className="sidebar-menu-icon" />
                <span className="sidebar-menu-text">Supplier</span>
              </Link>
            </li>
            <li className="sidebar-menu-item">
              <Link
                to="/material"
                className={`sidebar-menu-link ${isActive("/material") ? "sidebar-menu-link--active" : ""}`}
              >
                <BsBoxSeam className="sidebar-menu-icon" />
                <span className="sidebar-menu-text">Material</span>
              </Link>
            </li>
            <li className="sidebar-menu-item">
              <Link
                to="/vehicle"
                className={`sidebar-menu-link ${isActive("/vehicle") ? "sidebar-menu-link--active" : ""}`}
              >
                <BsTruck className="sidebar-menu-icon" />
                <span className="sidebar-menu-text">Vehicle</span>
              </Link>
            </li>
            <li className="sidebar-menu-item">
              <Link
                to="/transport"
                className={`sidebar-menu-link ${isActive("/transport") ? "sidebar-menu-link--active" : ""}`}
              >
                <MdEmojiTransportation className="sidebar-menu-icon" />
                <span className="sidebar-menu-text">Transport</span>
              </Link>
            </li>
            <li className="sidebar-menu-item">
              <Link
                to="/Add"
                className={`sidebar-menu-link ${isActive("/Add") ? "sidebar-menu-link--active" : ""}`}
              >
                <FaUserTie className="sidebar-menu-icon" />
                <span className="sidebar-menu-text">Employee</span>
              </Link>
            </li>
            <li className="sidebar-menu-item">
              <Link
                to="/maintenance"
                className={`sidebar-menu-link ${isActive("/maintenance") ? "sidebar-menu-link--active" : ""}`}
                onClick={handleMenuClick}
              >
                <FaTools className="sidebar-menu-icon" />
                <span className="sidebar-menu-text">Maintenance</span>
              </Link>
            </li>
          </ul>
        </div>

        {/* System Section */}
        <div className="sidebar-section">
          <h3 className="sidebar-section-title">System</h3>
          <ul className="sidebar-menu">
            <li className="sidebar-menu-item">
              <Link
                to="/recycle-bin"
                className={`sidebar-menu-link ${isActive("/recycle-bin") ? "sidebar-menu-link--active" : ""}`}
              >
                <FaTrashAlt className="sidebar-menu-icon" />
                <span className="sidebar-menu-text">Recycle Bin</span>
              </Link>
            </li>
            <li className="sidebar-menu-item">
              <Link
                to="/Report"
                className={`sidebar-menu-link ${isActive("/Report") ? "sidebar-menu-link--active" : ""}`}
              >
                <FaChartBar className="sidebar-menu-icon" />
                <span className="sidebar-menu-text">Report</span>
              </Link>
            </li>
            <li className="sidebar-menu-item">
              <Link
                to="/support"
                className={`sidebar-menu-link ${isActive("/support") ? "sidebar-menu-link--active" : ""}`}
              >
                <FaHeadset className="sidebar-menu-icon" />
                <span className="sidebar-menu-text">Support</span>
              </Link>
            </li>
            <li className="sidebar-menu-item">
              <Link
                to="/notes"
                className={`sidebar-menu-link ${isActive("/notes") ? "sidebar-menu-link--active" : ""}`}
              >
                <FaFileAlt className="sidebar-menu-icon" />
                <span className="sidebar-menu-text">Notes</span>
              </Link>
            </li>
          </ul>
        </div>
      </nav>
      </div>

      {/* Footer removed intentionally as requested */}
    </aside>
    </>
  );
};

export default Sidebar;
