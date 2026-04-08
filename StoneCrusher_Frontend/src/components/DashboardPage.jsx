import React, { useState } from "react";
import { Line, Doughnut, Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Tooltip,
  Legend,
  ArcElement,
  BarElement,
} from "chart.js";
import {
  FaUser,
  FaTruck,
  FaComment,
  FaMoneyBillWave,
  FaCreditCard,
  FaMoneyCheck,
  FaCog,
  FaHammer,
  FaIndustry,
  FaWeight,
  FaClock,
  FaTools,
} from "react-icons/fa";
import "./css/dashboard.css";
import Sidebar from "./SideBar";
import Header from "./Header";

ChartJS.register(
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Tooltip,
  Legend,
  ArcElement,
  BarElement
);

const Dashboard = () => {
  // Mobile sidebar state
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  // Sidebar collapsed state
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  // Read CSS variables for dynamic chart coloring (falls back to defaults during SSR)
  const getCssVar = (name, fallback) => {
    if (typeof window === 'undefined') return fallback;
    const v = getComputedStyle(document.documentElement).getPropertyValue(name);
    return v ? v.trim() : fallback;
  };

  const hexToRgb = (hex) => {
    if (!hex) return '11, 99, 214';
    let h = hex.replace('#', '').trim();
    if (h.length === 3) h = h.split('').map(c => c + c).join('');
    const int = parseInt(h, 16);
    const r = (int >> 16) & 255;
    const g = (int >> 8) & 255;
    const b = int & 255;
    return `${r}, ${g}, ${b}`;
  };

  const BRAND = getCssVar('--brand', '#0b63d6');
  const BRAND_LIGHT = getCssVar('--brand-light', '#4fa3ff');
  const BRAND_DARK = getCssVar('--brand-dark', '#0747a6');
  const BRAND_RGB = hexToRgb(BRAND);
  
  // Handle window resize for responsive behavior
  React.useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth <= 768) {
        setIsMobileSidebarOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);
    // Initial check
    handleResize();

    return () => window.removeEventListener('resize', handleResize);
  }, []);
  
  // Ratings Section
  const ratings = [
    {
      name: "Sales",
      percentage: 85,
      color: BRAND,
      size: 120,
      top: "50px",
      left: "10px",
    },
    {
      name: "Purchase",
      percentage: 85,
      color: `rgba(${BRAND_RGB}, 0.8)`,
      size: 180,
      top: "20px",
      left: "120px",
    },
    {
      name: "Fuel/Diesel",
      percentage: 92,
      color: `rgba(${BRAND_RGB}, 0.6)`,
      size: 140,
      top: "160px",
      left: "-30px",
    },
  ];

  // Count Section
  const countData = [
    { title: "Customers", value: "156", icon: <FaUser /> },
    { title: "Suppliers", value: "89", icon: <FaTruck /> },
    { title: "Total Due", value: "₹1.8L", icon: <FaCreditCard /> },
    { title: "Total Output", value: "1,850 Tons", icon: <FaWeight /> },
    { title: "Operating Hours", value: "2,340 Hrs", icon: <FaClock /> },
    { title: "Maintenance Jobs", value: "14", icon: <FaTools /> },
  ];

  // Equipment Market Data for Donut Chart
  const equipmentMarketData = {
    labels: ['Jaw Crusher', 'Impact Crusher', 'Cone Crusher'],
    datasets: [
      {
        data: [45, 30, 25],
        backgroundColor: [
          BRAND, // Brand color for Jaw Crusher
          `rgba(${BRAND_RGB}, 0.7)`, // Lighter brand for Impact Crusher
          `rgba(${BRAND_RGB}, 0.4)`, // Even lighter brand for Cone Crusher
        ],
        borderColor: [
          BRAND,
          `rgba(${BRAND_RGB}, 0.7)`,
          `rgba(${BRAND_RGB}, 0.4)`,
        ],
        borderWidth: 2,
        hoverBackgroundColor: [
          `rgba(${BRAND_RGB}, 0.9)`,
          `rgba(${BRAND_RGB}, 0.8)`,
          `rgba(${BRAND_RGB}, 0.6)`,
        ],
        hoverBorderWidth: 3,
      },
    ],
  };

  const equipmentChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right',
        labels: {
          color: '#e7edf4',
          padding: 20,
          usePointStyle: true,
          pointStyle: 'circle',
          font: {
            size: 14,
            family: 'system-ui, -apple-system, sans-serif',
          },
        },
      },
      tooltip: {
        backgroundColor: 'rgba(21, 25, 36, 0.95)',
        titleColor: BRAND,
        bodyColor: '#e7edf4',
        borderColor: BRAND,
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: true,
        callbacks: {
          label: function(context) {
            return `${context.label}: ${context.parsed}%`;
          },
        },
      },
    },
    cutout: '60%',
    animation: {
      animateRotate: true,
      animateScale: true,
      duration: 1000,
    },
    elements: {
      arc: {
        borderWidth: 2,
      },
    },
  };

  // Monthly Production Bar Chart Data
  const monthlyProductionData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [
      {
        label: 'Jaw Crusher',
        data: [65, 72, 68, 75, 82, 78],
        backgroundColor: BRAND,
        borderColor: BRAND,
        borderWidth: 2,
        borderRadius: 8,
        borderSkipped: false,
        hoverBackgroundColor: `rgba(${BRAND_RGB}, 0.8)`,
        hoverBorderColor: BRAND,
        hoverBorderWidth: 3,
      },
      {
        label: 'Impact Crusher',
        data: [45, 52, 48, 58, 65, 62],
        backgroundColor: `rgba(${BRAND_RGB}, 0.7)`,
        borderColor: `rgba(${BRAND_RGB}, 0.7)`,
        borderWidth: 2,
        borderRadius: 8,
        borderSkipped: false,
        hoverBackgroundColor: `rgba(${BRAND_RGB}, 0.6)`,
        hoverBorderColor: `rgba(${BRAND_RGB}, 0.7)`,
        hoverBorderWidth: 3,
      },
      {
        label: 'Cone Crusher',
        data: [35, 38, 42, 45, 48, 52],
        backgroundColor: `rgba(${BRAND_RGB}, 0.4)`,
        borderColor: `rgba(${BRAND_RGB}, 0.4)`,
        borderWidth: 2,
        borderRadius: 8,
        borderSkipped: false,
        hoverBackgroundColor: `rgba(${BRAND_RGB}, 0.3)`,
        hoverBorderColor: `rgba(${BRAND_RGB}, 0.4)`,
        hoverBorderWidth: 3,
      },
    ],
  };

  const barChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: '#e7edf4',
          padding: 20,
          usePointStyle: true,
          pointStyle: 'circle',
          font: {
            size: 14,
            family: 'system-ui, -apple-system, sans-serif',
          },
        },
      },
      tooltip: {
        backgroundColor: 'rgba(21, 25, 36, 0.95)',
        titleColor: '#0b63d6',
        bodyColor: '#e7edf4',
        borderColor: '#0b63d6',
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: true,
        callbacks: {
          label: function(context) {
            return `${context.dataset.label}: ${context.parsed.y} tons`;
          },
        },
      },
    },
    scales: {
      x: {
        grid: {
          color: 'rgba(11, 99, 214, 0.08)',
          drawBorder: false,
        },
        ticks: {
          color: '#9fb0c3',
          font: {
            size: 12,
          },
        },
      },
      y: {
        grid: {
          color: 'rgba(11, 99, 214, 0.08)',
          drawBorder: false,
        },
        ticks: {
          color: '#9fb0c3',
          font: {
            size: 12,
          },
          callback: function(value) {
            return value + ' tons';
          },
        },
        beginAtZero: true,
      },
    },
    animation: {
      duration: 1000,
      easing: 'easeOutQuart',
    },
    elements: {
      bar: {
        borderWidth: 2,
      },
    },
  };

  // Sales Section
  const [startDate, setStartDate] = useState("2022-12-01");
  const [endDate, setEndDate] = useState("2022-12-06");
  const [timeframe, setTimeframe] = useState("6days");

  const salesData = {
    "6days": {
      labels: ["1 Dec", "2 Dec", "3 Dec", "4 Dec", "5 Dec", "6 Dec"],
      current: [300, 400, 320, 500, 450, 600],
      previous: [200, 300, 250, 450, 400, 500],
    },
    week: {
      labels: ["Week 1", "Week 2", "Week 3", "Week 4"],
      current: [1800, 2000, 2200, 2500],
      previous: [1700, 1900, 2100, 2300],
    },
  };

  const filterSalesData = () => {
    const data = salesData[timeframe];

    if (timeframe === "6days") {
      const filteredData = data.labels.reduce(
        (acc, label, index) => {
          const labelDate = new Date(`2022-12-${label.split(" ")[0]}`);
          const start = new Date(startDate);
          const end = new Date(endDate);

          if (labelDate >= start && labelDate <= end) {
            acc.labels.push(label);
            acc.current.push(data.current[index]);
            acc.previous.push(data.previous[index]);
          }
          return acc;
        },
        { labels: [], current: [], previous: [] }
      );
      return filteredData;
    }

    return data;
  };

  const filteredData = filterSalesData();
  const totalCurrentSales = filteredData.current.reduce((a, b) => a + b, 0);
  const totalPreviousSales = filteredData.previous.reduce((a, b) => a + b, 0);

  const percentageChange = (
    ((totalCurrentSales - totalPreviousSales) / totalPreviousSales) *
    100
  ).toFixed(1);

  const isIncrease = totalCurrentSales > totalPreviousSales;

  const handleTimeframeChange = value => {
    setTimeframe(value);
  };

  const chartData = {
    labels: filteredData.labels,
    datasets: [
      {
        label: "Current Sales",
        data: filteredData.current,
        borderColor: "#0b63d6",
        backgroundColor: "rgba(11, 99, 214, 0.1)",
        fill: true,
        tension: 0.4,
        pointBackgroundColor: "rgba(11, 99, 214, 0.6)",
        pointBorderColor: "rgba(11, 99, 214, 0.6)",
        pointHoverBackgroundColor: "#ffffff",
        pointHoverBorderColor: "rgba(11, 99, 214, 0.6)",
      },
      {
        label: "Previous Sales",
        data: filteredData.previous,
        borderColor: "rgba(11, 99, 214, 0.6)",
        backgroundColor: "rgba(11, 99, 214, 0.05)",
        fill: true,
        tension: 0.4,
        pointBackgroundColor: "rgba(11, 99, 214, 0.6)",
        pointBorderColor: "rgba(11, 99, 214, 0.6)",
        pointHoverBackgroundColor: "#ffffff",
        pointHoverBorderColor: "rgba(11, 99, 214, 0.6)",
      },
    ],
  };

  return (
    <div className="dashboard-root">
      <Header onMobileMenuToggle={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)} />
      <div className="main-d">
        <Sidebar 
          isMobileOpen={isMobileSidebarOpen}
          onMobileToggle={setIsMobileSidebarOpen}
          onCollapsedChange={setIsSidebarCollapsed}
        />
        
        <div className={`dashboard-content ${isSidebarCollapsed ? 'dashboard-content--sidebar-collapsed' : ''}`}>
          {/* Stats Overview */}
          <div className="dashboard-stats">
            {countData.map((item, index) => (
              <div key={index} className="stat-card">
                <div className="stat-header">
                  <div>
                    <div className="stat-title">{item.title}</div>
                    <div className="stat-value">{item.value}</div>
                    <div className="stat-trend">
                      <span>Since last month</span>
                    </div>
                  </div>
                  <div className="stat-icon">
                    {item.icon}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Ratings Section */}
          <div className="rating-container">
            <h1 className="rating-title">Performance Overview</h1>
            <p className="rating-description">Track your business performance across key metrics</p>

            <div className="circle-container">
              {ratings.map((rating, index) => (
                <div
                  key={index}
                  className="circle"
                  style={{
                    width: `${rating.size}px`,
                    height: `${rating.size}px`,
                    border: `4px solid ${rating.color}`,
                    top: rating.top,
                    left: rating.left,
                  }}
                >
                  <div
                    className="inner-circle"
                    style={{
                      backgroundColor: rating.color,
                      width: `${rating.size - 10}px`,
                      height: `${rating.size - 10}px`,
                    }}
                  >
                    <span className="percentage">{rating.percentage}%</span>
                    <span className="name">{rating.name}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Equipment Market Chart */}
          <div className="equipment-chart-container">
            <div className="equipment-chart-header">
              <h1 className="equipment-chart-title">Equipment Market Share</h1>
              <p className="equipment-chart-description">Revenue distribution by equipment type</p>
            </div>
            <div className="equipment-chart-content">
              <div className="donut-chart-wrapper">
                <Doughnut 
                  data={equipmentMarketData} 
                  options={equipmentChartOptions}
                />
              </div>
            </div>
          </div>

          {/* Monthly Production Bar Chart */}
          <div className="production-chart-container">
            <div className="production-chart-header">
              <h1 className="production-chart-title">Monthly Production Analysis</h1>
              <p className="production-chart-description">Equipment production output (tons) by month</p>
            </div>
            <div className="production-chart-content">
              <div className="bar-chart-wrapper">
                <Bar 
                  data={monthlyProductionData} 
                  options={barChartOptions}
                />
              </div>
            </div>
          </div>

          {/* Count Section */}
          <div className="count-page-container">
            <div className="count-main">
              <table className="count-table">
                <tbody>
                  {countData.map((item, index) => (
                    <tr key={index}>
                      <td className="table-cell">
                        <div className="title-with-icon">
                          {item.icon}
                          <span>{item.title}</span>
                        </div>
                      </td>
                      <td className="table-cell">{item.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Sales Section */}
          <div className="sales-section">
            <div className="sales-header">
              <h1>
                <strong>Sales Analytics</strong>
              </h1>
              <button className="view-report-btn">View Report</button>
            </div>

            <div className="sales-summary">
              <h3>Total Sales: ₹{totalCurrentSales.toLocaleString()}</h3>
              <p>
                <span
                  className={`percentage-change ${isIncrease ? "up" : "down"}`}
                >
                  {isIncrease ? "↑" : "↓"} {Math.abs(percentageChange)}%
                </span>{" "}
                vs last period
              </p>
            </div>

            <div className="date-selector">
              <label>
                Start Date:{" "}
                <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} />
              </label>
              <label>
                End Date:{" "}
                <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} />
              </label>
            </div>

            <div className="sales-chart-container">
              <Line data={chartData} options={{ 
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    labels: {
                      color: '#e7edf4',
                      font: {
                        family: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif'
                      }
                    }
                  },
                  tooltip: {
                    backgroundColor: 'rgba(21, 25, 36, 0.95)',
                    titleColor: '#e7edf4',
                    bodyColor: '#9fb0c3',
                    borderColor: '#2d3748',
                    borderWidth: 1
                  }
                },
                scales: {
                  x: {
                    ticks: {
                      color: '#9fb0c3'
                    },
                    grid: {
                      color: 'rgba(45, 55, 72, 0.3)'
                    }
                  },
                  y: {
                    ticks: {
                      color: '#9fb0c3'
                    },
                    grid: {
                      color: 'rgba(45, 55, 72, 0.3)'
                    }
                  }
                }
              }} />
            </div>

            <div className="timeframe-selector">
              <label>
                <input
                  type="radio"
                  name="timeframe"
                  value="6days"
                  checked={timeframe === "6days"}
                  onChange={() => handleTimeframeChange("6days")}
                />
                Last 6 Days
              </label>

              <label>
                <input
                  type="radio"
                  name="timeframe"
                  value="week"
                  checked={timeframe === "week"}
                  onChange={() => handleTimeframeChange("week")}
                />
                Last Week
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default Dashboard;
