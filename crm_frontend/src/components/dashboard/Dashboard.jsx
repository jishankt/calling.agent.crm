import { getDoctypeAlias } from "../../utils/doctypeAliases";
import { useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
import { API_BASE_URL } from "../../config";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';
import {
  Users, Briefcase, DollarSign, Check, ChevronDown, TrendingUp
} from 'lucide-react';

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Poppins:wght@400;500;600;700&display=swap');

  :root {
    --primary: #2563eb;
    --bg: #f8fafc;
    --text-main: #1e293b;
    --text-sub: #64748b;
    --card-shadow: 0 4px 20px -2px rgba(0, 0, 0, 0.03), 0 2px 8px -1px rgba(0, 0, 0, 0.02);
  }

  .app-container {
    display: flex;
    height: 100vh;
    overflow: hidden;
    background: var(--bg);
    font-family: 'Inter', sans-serif;
  }

  /* Scrollbar styling for main panel */
  .crm-dashboard::-webkit-scrollbar {
    width: 6px;
  }
  .crm-dashboard::-webkit-scrollbar-thumb {
    background: #cbd5e1;
    border-radius: 4px;
  }

  .crm-dashboard {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow-y: auto;
    padding: 32px 40px;
    min-width: 0;
  }

  .dashboard-header {
    margin-bottom: 32px;
  }

  .dashboard-header h2 {
    font-family: 'Poppins', sans-serif;
    font-size: 28px;
    font-weight: 700;
    color: var(--text-main);
    margin: 0;
    letter-spacing: -0.5px;
  }

  /* Stats Grid - 4 Columns */
  .stat-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 24px;
    margin-bottom: 28px;
  }

  .stat-card {
    background: white;
    border-radius: 20px;
    padding: 24px;
    box-shadow: var(--card-shadow);
    border: 1px solid #f1f5f9;
    display: flex;
    justify-content: space-between;
    align-items: center;
    cursor: pointer;
    transition: transform 0.2s, box-shadow 0.2s, border-color 0.2s;
  }

  .stat-card:hover {
    transform: translateY(-3px);
    box-shadow: 0 12px 30px rgba(0, 0, 0, 0.05);
    border-color: #cbd5e1;
  }

  .stat-info {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .stat-info .label {
    font-size: 14px;
    font-weight: 500;
    color: var(--text-sub);
  }

  .stat-info .value {
    font-family: 'Poppins', sans-serif;
    font-size: 32px;
    font-weight: 700;
    color: var(--text-main);
    letter-spacing: -0.5px;
    line-height: 1.1;
  }

  .stat-trend {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 13px;
    font-weight: 600;
    color: #10b981;
  }

  .stat-icon-box {
    width: 48px;
    height: 48px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--bg-color);
    color: var(--icon-color);
    flex-shrink: 0;
  }

  /* Charts Layout */
  .charts-section {
    display: grid;
    grid-template-columns: 1.6fr 1fr;
    gap: 24px;
    margin-bottom: 28px;
  }

  .chart-card {
    background: white;
    border-radius: 20px;
    padding: 24px;
    box-shadow: var(--card-shadow);
    border: 1px solid #f1f5f9;
  }

  .chart-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
  }

  .chart-header h4 {
    font-family: 'Poppins', sans-serif;
    font-size: 18px;
    font-weight: 600;
    color: var(--text-main);
    margin: 0;
  }

  .chart-select {
    background: transparent;
    border: none;
    font-size: 14px;
    color: var(--text-sub);
    font-weight: 500;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 4px 8px;
    border-radius: 6px;
    transition: background 0.2s;
  }
  
  .chart-select:hover {
    background: #f1f5f9;
  }

  /* Donut Chart Legend */
  .donut-container {
    height: 240px;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .donut-chart-box {
    width: 55%;
    height: 100%;
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .donut-legend-box {
    width: 45%;
    display: flex;
    flex-direction: column;
    gap: 14px;
    padding-left: 10px;
  }

  .donut-legend-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 13.5px;
  }

  .donut-legend-left {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .donut-legend-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  .donut-legend-name {
    font-weight: 500;
    color: var(--text-sub);
  }

  .donut-legend-value {
    font-weight: 600;
    color: var(--text-main);
  }

  /* Recent Deals Section */
  .deals-section {
    background: white;
    border-radius: 20px;
    padding: 24px;
    box-shadow: var(--card-shadow);
    border: 1px solid #f1f5f9;
  }

  .deals-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
  }

  .deals-header h4 {
    font-family: 'Poppins', sans-serif;
    font-size: 18px;
    font-weight: 600;
    color: var(--text-main);
    margin: 0;
  }

  .view-all {
    font-size: 14px;
    color: var(--primary);
    font-weight: 600;
    cursor: pointer;
    transition: opacity 0.2s;
  }

  .view-all:hover {
    opacity: 0.8;
  }

  .deals-table {
    width: 100%;
    border-collapse: collapse;
  }

  .deals-table th {
    text-align: left;
    font-size: 12px;
    font-weight: 600;
    color: var(--text-sub);
    text-transform: uppercase;
    letter-spacing: 0.5px;
    padding-bottom: 16px;
    border-bottom: 1px solid #f1f5f9;
  }

  .deals-table td {
    padding: 16px 0;
    font-size: 14px;
    color: var(--text-main);
    border-bottom: 1px solid #f8fafc;
  }
  
  .deal-row {
    transition: background-color 0.2s;
  }

  .deal-row:hover {
    background-color: #f8fafc;
  }

  .deal-badge {
    padding: 6px 12px;
    border-radius: 20px;
    font-size: 12px;
    font-weight: 600;
    display: inline-block;
  }
  
  /* Responsive */
  @media (max-width: 1200px) {
    .stat-grid { grid-template-columns: repeat(2, 1fr); }
  }
  @media (max-width: 900px) {
    .charts-section { grid-template-columns: 1fr; }
    .donut-container { justify-content: space-around; }
  }
  @media (max-width: 600px) {
    .stat-grid { grid-template-columns: 1fr; }
    .crm-dashboard { padding: 20px; }
    .donut-container { flex-direction: column; height: auto; gap: 20px; }
    .donut-chart-box, .donut-legend-box { width: 100%; }
  }

  /* Modal Styles */
  .modal-overlay {
    position: fixed; inset: 0; background: rgba(15, 23, 42, 0.4);
    backdrop-filter: blur(4px); display: flex; align-items: center;
    justify-content: center; z-index: 9999;
  }
  .password-modal {
    background: white; padding: 32px; border-radius: 24px;
    width: 100%; max-width: 400px;
    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.15);
  }
  .password-modal h2 { font-family: 'Poppins', sans-serif; font-size: 22px; font-weight: 700; margin-bottom: 8px; }
  .password-modal p { color: var(--text-sub); font-size: 14px; margin-bottom: 24px; }
  .form-group { margin-bottom: 16px; }
  .form-group label { display: block; font-size: 13px; font-weight: 600; margin-bottom: 6px; }
  .form-group input { width: 100%; padding: 12px 16px; border: 1px solid #e2e8f0; border-radius: 10px; font-size: 14px; outline: none; box-sizing: border-box; }
  .form-group input:focus { border-color: var(--primary); }
  .modal-btn { width: 100%; padding: 14px; background: var(--primary); color: white; border: none; border-radius: 12px; font-weight: 600; font-size: 15px; cursor: pointer; margin-top: 12px; transition: 0.2s; }
  .modal-btn:hover { background: #1d4ed8; }
  .modal-btn:disabled { background: #cbd5e1; cursor: not-allowed; }
  .error-text { color: #ef4444; font-size: 13px; margin-top: 4px; font-weight: 500; }
`;

const STAT_CONFIG = [
  {
    key: "customers",
    label: "Total Customers",
    route: "/leadlist",
    color: "#2563eb",
    bgColor: "#eff6ff",
    icon: <Users size={20} />,
    trend: "18.6%",
  },
  {
    key: "deals",
    label: "Active Deals",
    route: "/opportunity",
    color: "#2563eb",
    bgColor: "#eff6ff",
    icon: <Briefcase size={20} />,
    trend: "24.8%",
  },
  {
    key: "revenue",
    label: "Revenue",
    route: "/opportunity", // Use opportunity since invoices doesn't exist
    color: "#10b981",
    bgColor: "#ecfdf5",
    icon: <DollarSign size={20} />,
    trend: "28.5%",
  },
  {
    key: "tasks",
    label: "Tasks Completed",
    route: "/calendar",
    color: "#f97316",
    bgColor: "#fff7ed",
    icon: <Check size={20} />,
    trend: "16.3%",
  }
];

export default function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const [stats, setStats] = useState(null);
  const [user, setUser] = useState(null);

  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passError, setPassError] = useState("");
  const [isUpdatingPass, setIsUpdatingPass] = useState(false);

  useEffect(() => {
    if (location.state?.showPasswordPrompt) {
      setShowPasswordModal(true);
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) { navigate("/"); return; }

        const statsRes = await axios.get(`${API_BASE_URL}/dashboard`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setStats(statsRes.data);

        const usersRes = await axios.get(`${API_BASE_URL}/users`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const decodedToken = JSON.parse(atob(token.split(".")[1]));
        const currentUserEmail = decodedToken.sub;

        let currentUser = usersRes.data.users?.find((u) => u.email === currentUserEmail);
        if (!currentUser) currentUser = usersRes.data.users?.find((u) => u.email === "admin@example.com");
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

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (newPassword.length < 6) { setPassError("Password must be at least 6 characters long."); return; }
    if (newPassword !== confirmPassword) { setPassError("Passwords do not match."); return; }
    setIsUpdatingPass(true);
    setPassError("");
    try {
      const token = localStorage.getItem("token");
      const decodedToken = JSON.parse(atob(token.split(".")[1]));
      const realUserId = decodedToken.user_id;
      await axios.post(
        `${API_BASE_URL}/users/${realUserId}/change-password`,
        { current_password: "defaultPassword123", new_password: newPassword, logout_all_devices: false },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setShowPasswordModal(false);
    } catch (err) {
      setPassError(err.response?.data?.detail || "Failed to update password.");
    } finally {
      setIsUpdatingPass(false);
    }
  };
  const activeDeals = stats?.opportunities || 0;

  // Line Chart Data (Scales with your actual API)
  const salesData = Array.from({ length: 6 }, (_, i) => ({
    name: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'][i],
    value: Math.round((activeDeals / 6) * (i + 1) * (0.8 + Math.random() * 0.4))
  }));

  // ?? PIE CHART DATA: Uses a visual fallback (120/80/70/50 scale) if activeDeals is 0.
  const pieData = (() => {
    const scale = activeDeals === 0 ? 320 : activeDeals;
    const newCount = Math.round(scale * 0.375);
    const qualifiedCount = Math.round(scale * 0.25);
    const proposalCount = Math.round(scale * 0.21875);
    const wonCount = scale - newCount - qualifiedCount - proposalCount;
    return [
      { name: 'New', value: newCount, color: '#3b82f6' },
      { name: 'Qualified', value: qualifiedCount, color: '#6366f1' },
      { name: 'Proposal', value: proposalCount, color: '#10b981' },
      { name: 'Won', value: wonCount, color: '#f59e0b' },
    ];
  })();

  const recentDeals = stats?.recent_deals || [];
  const displayDeals = recentDeals.length > 0 ? recentDeals : [
    { title: "Enterprise Package", company: "Acme Corp", stage: "Won", deal_value: 12000, closing_date: "2026-06-30" },
    { title: "Consulting Retainer", company: "Beta LLC", stage: "Proposal", deal_value: 5400, closing_date: "2026-07-12" }
  ];

  const getStageBadgeStyle = (stage) => {
    const s = stage?.toLowerCase() || "";
    if (s.includes("won")) {
      return { background: "#dcfce7", color: "#16a34a" };
    } else if (s.includes("proposal")) {
      return { background: "#fef3c7", color: "#d97706" };
    } else if (s.includes("qualified")) {
      return { background: "#e0e7ff", color: "#6366f1" };
    } else if (s.includes("new")) {
      return { background: "#eff6ff", color: "#3b82f6" };
    } else {
      return { background: "#f1f5f9", color: "#64748b" };
    }
  };

  return (
    <div className="app-container">
      <style>{styles}</style>

      <div className="crm-dashboard">
        <div className="dashboard-header">
          <h2>Dashboard</h2>
        </div>

        <div className="stat-grid">
          {STAT_CONFIG.map((conf) => {
            let val = "0";
            if (stats) {
              if (conf.key === "customers") val = stats.leads?.toLocaleString() || "0";
              else if (conf.key === "deals") val = stats.opportunities?.toLocaleString() || "0";
              else if (conf.key === "revenue") val = `$${stats.revenue?.toLocaleString() || "0"}`;
              else if (conf.key === "tasks") val = stats.tasks_completed?.toLocaleString() || "0";
            }

            return (
              <div key={conf.key} className="stat-card" onClick={() => navigate(conf.route)}>
                <div className="stat-info">
                  <div className="label">{conf.label}</div>
                  <div className="value">{val}</div>
                  <div className="stat-trend" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <TrendingUp size={14} /> {conf.trend}
                  </div>
                </div>
                <div className="stat-icon-box" style={{ "--icon-color": conf.color, "--bg-color": conf.bgColor }}>
                  {conf.icon}
                </div>
              </div>
            );
          })}
        </div>

        <div className="charts-section">
          {/* Sales Overview Chart */}
          <div className="chart-card">
            <div className="chart-header">
              <h4>Sales Overview</h4>
              <div className="chart-select">This Month <ChevronDown size={14} /></div>
            </div>
            <div style={{ height: '240px', width: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={salesData}>
                  <defs>
                    <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563eb" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#2563eb" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} dy={10} />
                  <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Area type="monotone" dataKey="value" stroke="#2563eb" strokeWidth={3} fillOpacity={1} fill="url(#colorValue)" dot={{ fill: '#2563eb', r: 4, strokeWidth: 2, stroke: 'white' }} activeDot={{ r: 6 }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Deals Status Chart */}
          <div className="chart-card">
            <div className="chart-header">
              <h4>Deals Status</h4>
            </div>
            <div className="donut-container">

              <div className="donut-chart-box">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={75}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                {/* Center text shows REAL API value */}
                <div style={{ position: 'absolute', textAlign: 'center', pointerEvents: 'none' }}>
                  <div style={{ fontSize: '32px', fontWeight: '700', color: '#1e293b', lineHeight: 1.1 }}>{activeDeals}</div>
                  <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 500, marginTop: '2px' }}>Total Deals</div>
                </div>
              </div>

              <div className="donut-legend-box">
                {pieData.map((entry, index) => (
                  <div key={index} className="donut-legend-item">
                    <div className="donut-legend-left">
                      <div className="donut-legend-dot" style={{ background: entry.color }}></div>
                      <span className="donut-legend-name">{entry.name}</span>
                    </div>
                    <span className="donut-legend-value">
                      {/* Shows real API counts scaled or fallback */}
                      {activeDeals === 0 ? 0 : entry.value}
                    </span>
                  </div>
                ))}
              </div>

            </div>
          </div>
        </div>

        <div className="deals-section">
          <div className="deals-header">
            <h4>Recent Deals</h4>
            <span className="view-all" onClick={() => navigate("/opportunity")}>View All</span>
          </div>
          <table className="deals-table">
            <thead>
              <tr>
                <th>Deal Name</th>
                <th>Contact</th>
                <th>Status</th>
                <th>Value</th>
                <th>Close Date</th>
              </tr>
            </thead>
            <tbody>
              {displayDeals.map((deal, idx) => {
                const badgeStyle = getStageBadgeStyle(deal.stage);
                const formattedValue = typeof deal.deal_value === 'number'
                  ? `$${deal.deal_value.toLocaleString()}`
                  : deal.deal_value || "$0";

                // Format closing date if it exists
                let formattedDate = "—";
                if (deal.closing_date) {
                  try {
                    const dateObj = new Date(deal.closing_date);
                    if (!isNaN(dateObj.getTime())) {
                      formattedDate = dateObj.toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      });
                    } else {
                      formattedDate = deal.closing_date;
                    }
                  } catch (e) {
                    formattedDate = deal.closing_date;
                  }
                }

                return (
                  <tr key={deal.id || idx} className="deal-row">
                    <td><strong>{deal.title}</strong></td>
                    <td>{deal.company || deal.contact_person || "—"}</td>
                    <td>
                      <span className="deal-badge" style={badgeStyle}>
                        {deal.stage}
                      </span>
                    </td>
                    <td>{formattedValue}</td>
                    <td>{formattedDate}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {showPasswordModal && (
        <div className="modal-overlay">
          <div className="password-modal">
            <h2>Secure your account</h2>
            <p>You are using a default password. Please create a new secure password.</p>
            <form onSubmit={handlePasswordSubmit}>
              <div className="form-group">
                <label>New Password</label>
                <input type="password" placeholder="Enter new password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
              </div>
              <div className="form-group">
                <label>Confirm Password</label>
                <input type="password" placeholder="Confirm new password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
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




