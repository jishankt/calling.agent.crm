import { useNavigate, useLocation } from "react-router-dom"; // 🌟 NEW: Imported useLocation
import { useEffect, useState } from "react";
import axios from "axios";
import { API_BASE_URL } from "../../config";
import Sidebar from "../Sidebar";

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700&family=Plus+Jakarta+Sans:wght@300;400;500;600&display=swap');

  :root {
    --primary: #6355dc;
    --primary-light: #f0eeff;
    --success: #20c997;
    --warning: #f59e0b;
    --danger: #ef4444;
    --bg: #f8fafc;
    --text-main: #0f172a;
    --text-sub: #64748b;
    --card-bg: rgba(255, 255, 255, 0.9);
    --glass-border: rgba(255, 255, 255, 0.2);
  }

  .app-container {
    display: flex;
    height: calc(100vh - 72px);
    overflow: hidden;
    background: var(--bg);
  }

  .crm-dashboard {
    flex: 1;
    height: 100%;
    overflow-y: auto;
    font-family: 'Plus Jakarta Sans', sans-serif;
    color: var(--text-main);
    padding-bottom: 40px;
  }

  .dashboard-container {
    max-width: 1400px;
    margin: 0 auto;
    padding: 32px;
  }

  /* Welcome Header */
  .welcome-header {
    margin-bottom: 32px;
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
  }

  .welcome-text h1 {
    font-family: 'Sora', sans-serif;
    font-size: 28px;
    font-weight: 700;
    margin-bottom: 8px;
    background: linear-gradient(to right, #1a1b1f, #6355dc);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
  }

  .welcome-text p {
    color: var(--text-sub);
    font-size: 15px;
  }

  .date-badge {
    background: white;
    padding: 8px 16px;
    border-radius: 12px;
    border: 1px solid #e2e8f0;
    font-size: 13px;
    font-weight: 600;
    color: var(--text-sub);
    box-shadow: 0 2px 4px rgba(0,0,0,0.02);
  }

  /* Stat Cards */
  .stat-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
    gap: 20px;
    margin-bottom: 32px;
  }

  .stat-card {
    background: var(--card-bg);
    backdrop-filter: blur(10px);
    border: 1px solid #ffffff;
    border-radius: 20px;
    padding: 24px;
    cursor: pointer;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.05), 0 8px 10px -6px rgba(0, 0, 0, 0.05);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    position: relative;
    overflow: hidden;
  }

  .stat-card:hover {
    transform: translateY(-5px);
    box-shadow: 0 20px 25px -5px rgba(99, 85, 220, 0.1), 0 10px 10px -5px rgba(99, 85, 220, 0.04);
    border-color: var(--primary);
  }

  .stat-icon-wrapper {
    width: 48px;
    height: 48px;
    border-radius: 14px;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 16px;
    background: var(--bg-color);
    color: var(--icon-color);
  }

  .stat-icon-wrapper svg {
    width: 24px;
    height: 24px;
    stroke-width: 2;
  }

  .stat-content .label {
    font-size: 13px;
    font-weight: 600;
    color: var(--text-sub);
    margin-bottom: 8px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .stat-content .value {
    font-family: 'Sora', sans-serif;
    font-size: 26px;
    font-weight: 700;
    color: var(--text-main);
  }

  .stat-trend {
    margin-top: 12px;
    font-size: 12px;
    display: flex;
    align-items: center;
    gap: 4px;
    color: var(--text-sub);
  }

  /* Dashboard Layout */
  .dashboard-layout {
    display: grid;
    grid-template-columns: 1.8fr 1fr;
    gap: 24px;
  }

  .card-panel {
    background: white;
    border-radius: 20px;
    padding: 24px;
    border: 1px solid #e2e8f0;
    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
  }

  .panel-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
  }

  .panel-header h2 {
    font-size: 18px;
    font-weight: 700;
    font-family: 'Sora', sans-serif;
  }

  .view-all {
    font-size: 13px;
    font-weight: 600;
    color: var(--primary);
    cursor: pointer;
  }

  /* Activity Feed */
  .activity-list {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .empty-state {
    padding: 60px 0;
    text-align: center;
    color: var(--text-sub);
  }

  .empty-state svg {
    width: 48px;
    height: 48px;
    margin-bottom: 16px;
    opacity: 0.3;
  }

  /* Quick Actions */
  .action-grid {
    display: grid;
    gap: 12px;
  }

  .action-btn {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 14px;
    background: var(--bg);
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    cursor: pointer;
    transition: all 0.2s;
    text-decoration: none;
    color: var(--text-main);
    font-size: 14px;
    font-weight: 500;
  }

  .action-btn:hover {
    background: var(--primary-light);
    border-color: var(--primary);
    color: var(--primary);
  }

  .action-icon {
    width: 32px;
    height: 32px;
    background: white;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 2px 4px rgba(0,0,0,0.05);
  }

  /* 🌟 NEW: Password Modal Styles 🌟 */
  .modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(15, 23, 42, 0.6);
    backdrop-filter: blur(8px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 9999;
  }

  .password-modal {
    background: white;
    padding: 32px;
    border-radius: 24px;
    width: 100%;
    max-width: 400px;
    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
    font-family: 'Plus Jakarta Sans', sans-serif;
  }

  .password-modal h2 {
    font-family: 'Sora', sans-serif;
    font-size: 22px;
    font-weight: 700;
    margin-bottom: 8px;
    color: var(--text-main);
  }

  .password-modal p {
    color: var(--text-sub);
    font-size: 14px;
    margin-bottom: 24px;
  }

  .form-group {
    margin-bottom: 16px;
  }

  .form-group label {
    display: block;
    font-size: 13px;
    font-weight: 600;
    color: var(--text-main);
    margin-bottom: 6px;
  }

  .form-group input {
    width: 100%;
    padding: 12px 16px;
    border: 1px solid #e2e8f0;
    border-radius: 10px;
    font-size: 14px;
    outline: none;
    transition: border-color 0.2s;
    box-sizing: border-box;
  }

  .form-group input:focus {
    border-color: var(--primary);
  }

  .modal-btn {
    width: 100%;
    padding: 14px;
    background: var(--primary);
    color: white;
    border: none;
    border-radius: 12px;
    font-weight: 600;
    font-size: 15px;
    cursor: pointer;
    margin-top: 12px;
    transition: background 0.2s;
  }

  .modal-btn:hover {
    background: #5044b5;
  }

  .modal-btn:disabled {
    background: #cbd5e1;
    cursor: not-allowed;
  }

  .error-text {
    color: var(--danger);
    font-size: 13px;
    margin-top: 4px;
    font-weight: 500;
  }

  @media (max-width: 1024px) {
    .dashboard-layout {
      grid-template-columns: 1fr;
    }
  }

  @media (max-width: 640px) {
    .welcome-header {
      flex-direction: column;
      align-items: flex-start;
      gap: 16px;
    }
    .stat-grid {
      grid-template-columns: 1fr;
    }
  }
`;

const STAT_CONFIG = [
  {
    key: "leads",
    label: "Leads",
    route: "/leadlist",
    color: "#6355dc",
    bgColor: "#f0eeff",
    icon: (
      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
      </svg>
    ),
  },
  {
    key: "opportunities",
    label: "Opportunities",
    route: "/opportunity",
    color: "#0e8a66",
    bgColor: "#e7f6f2",
    icon: (
      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
      </svg>
    ),
  },
  {
    key: "quotations",
    label: "Quotations",
    route: "/quotations",
    color: "#b06f12",
    bgColor: "#fef3c7",
    icon: (
      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
  },
  {
    key: "orders",
    label: "Sales Orders",
    route: "/sales-orders",
    color: "#1565c0",
    bgColor: "#e3f2fd",
    icon: (
      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
      </svg>
    ),
  },
  {
    key: "revenue",
    label: "Total Revenue",
    route: "/invoices",
    color: "#b02020",
    bgColor: "#fef2f2",
    icon: (
      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
];

export default function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation(); // 🌟 NEW: To read the state passed from onboarding
  const [stats, setStats] = useState(null);
  const [user, setUser] = useState(null);

  // 🌟 NEW: Password Reset Modal States
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passError, setPassError] = useState("");
  const [isUpdatingPass, setIsUpdatingPass] = useState(false);

  // 🌟 NEW: Trigger modal if onboarding set the flag
  useEffect(() => {
    if (location.state?.showPasswordPrompt) {
      setShowPasswordModal(true);
      // Clear the state so refreshing doesn't pop the modal up again
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          navigate("/");
          return;
        }

        const statsRes = await axios.get(`${API_BASE_URL}/dashboard`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setStats(statsRes.data);

        const usersRes = await axios.get(`${API_BASE_URL}/users`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const decodedToken = JSON.parse(atob(token.split(".")[1]));
        const currentUserEmail = decodedToken.sub;

        let currentUser =
          currentUserEmail === "admin"
            ? { id: "admin-1", first_name: "Admin", last_name: "User", role: "super_admin" }
            : usersRes.data.users?.find((u) => u.email === currentUserEmail);

        if (!currentUser) {
          currentUser = usersRes.data.users?.find((u) => u.email === "admin@example.com");
        }

        setUser(currentUser);
      } catch (err) {
        console.error(err);
        if (err.response?.status === 401) {
          localStorage.removeItem("token");
          navigate("/");
        }
      }
    };
    fetchData();
  }, [navigate]);

  const currentDate = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  // 🌟 NEW: Handle Password Submit
const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      setPassError("Password must be at least 6 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPassError("Passwords do not match.");
      return;
    }

    setIsUpdatingPass(true);
    setPassError("");

    try {
      const token = localStorage.getItem("token");
      
      // 1. Reliably extract the user_id straight from the JWT
      const decodedToken = JSON.parse(atob(token.split(".")[1]));
      const realUserId = decodedToken.user_id;

      if (!realUserId) {
        setPassError("Session error: Could not identify user.");
        setIsUpdatingPass(false);
        return;
      }

      // 2. Exact match to your User Detail page endpoint and payload
      await axios.post(
        `${API_BASE_URL}/users/${realUserId}/change-password`, 
        { 
            current_password: "defaultPassword123", // The default set during onboarding
            new_password: newPassword,
            logout_all_devices: false
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      setShowPasswordModal(false);
    } catch (err) {
      console.error(err);
      // Try to grab the exact error from FastAPI if it sends one
      setPassError(err.response?.data?.detail || "Failed to update password. Please try again.");
    } finally {
      setIsUpdatingPass(false);
    }
  };

  return (
    <div className="app-container">
      <style>{styles}</style>
      <Sidebar currentModule="dashboard" />
      <div className="crm-dashboard">
        <div className="dashboard-container">
          {/* Header Section */}
          <div className="welcome-header">
            <div className="welcome-text">
              <h1>Welcome Back, {user?.first_name || "User"}!</h1>
              <p>Here's what's happening with your sales today.</p>
            </div>
            <div className="date-badge">
              <span className="calendar-icon">📅</span> {currentDate}
            </div>
          </div>

          {/* Stats Grid */}
          <div className="stat-grid">
            {STAT_CONFIG.map((conf) => {
              let val = "0";
              if (stats) {
                if (conf.key === "leads") val = stats.leads;
                if (conf.key === "opportunities") val = stats.opportunities;
                if (conf.key === "revenue") val = `₹${stats.revenue.toLocaleString()}`;
              }

              return (
                <div
                  key={conf.key}
                  className="stat-card"
                  onClick={() => navigate(conf.route)}
                  style={{ "--icon-color": conf.color, "--bg-color": conf.bgColor }}
                >
                  <div>
                    <div className="stat-icon-wrapper">{conf.icon}</div>
                    <div className="stat-content">
                      <div className="label">{conf.label}</div>
                      <div className="value">{val}</div>
                    </div>
                  </div>
                  <div className="stat-trend">
                    {conf.key === "leads" || conf.key === "opportunities" ? (
                      <span style={{ color: "#20c997" }}>↑ 12% from last week</span>
                    ) : (
                      <span>Updated just now</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Main Layout */}
          <div className="dashboard-layout">
            {/* Left Panel: Activity */}
            <div className="card-panel">
              <div className="panel-header">
                <h2>Recent Activity</h2>
                <span className="view-all">View History</span>
              </div>
              <div className="empty-state">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p>No recent activity found. Start managing your leads!</p>
              </div>
            </div>

            {/* Right Panel: Quick Actions */}
            <div className="card-panel">
              <div className="panel-header">
                <h2>Quick Actions</h2>
              </div>
              <div className="action-grid">
                {[
                  { label: "Create New Lead", path: "/leadlist", icon: "➕" },
                  { label: "New Opportunity", path: "/opportunity", icon: "🎯" },
                  { label: "Manage Users", path: "/users", icon: "👥" },
                  { label: "View Reports", path: "/invoices", icon: "📊" },
                ].map((action, idx) => (
                  <div key={idx} className="action-btn" onClick={() => navigate(action.path)}>
                    <span className="action-icon">{action.icon}</span>
                    {action.label}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 🌟 NEW: Password Reset Modal UI 🌟 */}
      {showPasswordModal && (
        <div className="modal-overlay">
          <div className="password-modal">
            <h2>Secure your account</h2>
            <p>You are using a default password. Please create a new secure password to continue.</p>
            
            <form onSubmit={handlePasswordSubmit}>
              <div className="form-group">
                <label>New Password</label>
                <input 
                  type="password" 
                  placeholder="Enter new password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />
              </div>
              
              <div className="form-group">
                <label>Confirm Password</label>
                <input 
                  type="password" 
                  placeholder="Confirm new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>

              {passError && <div className="error-text">{passError}</div>}

              <button type="submit" className="modal-btn" disabled={isUpdatingPass}>
                {isUpdatingPass ? "Updating..." : "Update Password"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}