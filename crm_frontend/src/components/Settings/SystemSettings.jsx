import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";

const SystemSettings = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("Email Server");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [expandedSidebarItems, setExpandedSidebarItems] = useState({
    assignedTo: false,
    attachments: false,
    tags: false,
    share: false
  });

  const [formData, setFormData] = useState({
    sender_email: "",
    sender_name: "",
    smtp_server: "",
    smtp_port: 587,
    smtp_username: "",
    smtp_password: "",
    exchange_rate_api_key: ""
  });

  const [trialRequests, setTrialRequests] = useState([]);
  const [loadingRequests, setLoadingRequests] = useState(false);
  const [approvedDates, setApprovedDates] = useState({});

  // Unlimited Trial State
  const [unlimitedUsers, setUnlimitedUsers] = useState([]);
  const [newUnlimitedEmail, setNewUnlimitedEmail] = useState("");
  const [addingUnlimited, setAddingUnlimited] = useState(false);

  const formatDateDDMMYYYY = (dateVal) => {
    if (!dateVal) return "";
    const d = new Date(dateVal);
    if (isNaN(d.getTime())) return "";
    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const fetchUnlimitedUsers = async () => {
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/admin/unlimited-trial-users`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setUnlimitedUsers(data);
      }
    } catch (err) {
      console.error("Error fetching unlimited trial users:", err);
    }
  };

  const handleAddUnlimitedUser = async () => {
    let rawInput = newUnlimitedEmail.trim();
    // Auto extract clean email if copied with name like "test1@gmail.com (User )"
    const match = rawInput.match(/[\w\.-]+@[\w\.-]+\.\w+/);
    const cleanEmail = match ? match[0].toLowerCase() : rawInput.toLowerCase();

    if (!cleanEmail) {
      alert("Please enter a user email.");
      return;
    }
    // Prevent duplicate email check on frontend
    if (unlimitedUsers.some(u => u.email.toLowerCase() === cleanEmail)) {
      alert(`User "${cleanEmail}" already has an unlimited trial active.`);
      return;
    }
    setAddingUnlimited(true);
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/admin/unlimited-trial-users`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ email: cleanEmail })
      });
      if (res.ok) {
        alert("Unlimited trial granted successfully!");
        setNewUnlimitedEmail("");
        fetchUnlimitedUsers();
      } else {
        const data = await res.json().catch(() => ({}));
        alert(data.detail || "Failed to grant unlimited trial.");
      }
    } catch (err) {
      console.error(err);
      alert("Network error.");
    } finally {
      setAddingUnlimited(false);
    }
  };

  const handleRemoveUnlimitedUser = async (userId, email) => {
    if (!window.confirm(`Revoke unlimited trial for ${email}?`)) return;
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/admin/unlimited-trial-users/${userId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        alert("Unlimited trial revoked.");
        fetchUnlimitedUsers();
      } else {
        alert("Failed to revoke unlimited trial.");
      }
    } catch (err) {
      console.error(err);
      alert("Network error.");
    }
  };

  const fetchTrialRequests = async () => {
    setLoadingRequests(true);
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/admin/trial-extensions`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setTrialRequests(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingRequests(false);
    }
  };

  const handleActionRequest = async (id, action, customDate = null) => {
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/admin/trial-extensions/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ action, approved_until: customDate })
      });
      if (res.ok) {
        alert(`Request ${action}d successfully`);
        fetchTrialRequests();
      } else {
        alert("Failed to update request");
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (activeTab === 'Trial Extensions') {
      fetchTrialRequests();
      fetchUnlimitedUsers();
    }
  }, [activeTab]);

  const toggleSidebarItem = (key) => setExpandedSidebarItems(prev => ({ ...prev, [key]: !prev[key] }));

  const tabs = [
    { name: 'Email Server', icon: <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ marginTop: 2 }}><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg> },
    { name: 'Trial Extensions', icon: <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ marginTop: 2 }}><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg> },
  ];

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      try {
        const decoded = JSON.parse(atob(token.split('.')[1]));
        if (decoded.role !== 'super_admin' && decoded.role !== 'superadmin' && decoded.role !== 'admin' && decoded.role !== 'Administrator') {
          alert("Access Denied: Only Super Admins and Admins are allowed to access System Settings.");
          navigate(-1);
          return;
        }
      } catch (e) {
        console.error("Token decode error:", e);
      }
    }

    const fetchSettings = async () => {
      try {
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        const res = await fetch(`${API_BASE_URL}/system-settings`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setFormData({
            sender_email: data.sender_email || "",
            sender_name: data.sender_name || "",
            smtp_server: data.smtp_server || "",
            smtp_port: data.smtp_port || 587,
            smtp_username: data.smtp_username || "",
            smtp_password: data.smtp_password || "",
            exchange_rate_api_key: data.exchange_rate_api_key || ""
          });
        }
      } catch (err) {
        console.error("Failed to fetch settings", err);
      }
    };
    fetchSettings();
  }, []);

  const handleSave = async () => {
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/system-settings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        throw new Error("Failed to save settings");
      }

      setSuccess("Settings saved successfully!");
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError("Failed to save settings. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Get initials for avatar
  const getInitials = () => {
    return "SS";
  };

  const navLinks = [
    { key: "settings", label: "Settings" }
  ];

  const metaItems = [
    { key: "assignedTo", label: "Assigned To" },
    { key: "attachments", label: "Attachments" },
    { key: "tags", label: "Tags" },
    { key: "share", label: "Share" },
  ];
  const [activeSection, setActiveSection] = useState("settings");

  const css = `
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600;700&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    .ss-shell { background: #f4f5fa; min-height: 100vh; display: flex; flex-direction: column; font-family: 'DM Sans', sans-serif; }
    .ss-topbar { height: 58px; padding: 0 24px; border-bottom: 1px solid #e2e8f0; background: #ffffff; display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; z-index: 20; }
    .ss-topbar-left { display: flex; align-items: center; gap: 12px; }
    .ss-topbar-icon { width: 32px; height: 32px; border-radius: 8px; background: linear-gradient(135deg, #0e8a66, #0a6b50); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .ss-topbar-title { font-family: 'Sora', sans-serif; font-size: 15px; font-weight: 600; color: #1c1b2e; }
    .ss-topbar-sub { font-size: 12px; color: #9b98b8; font-weight: 400; margin-left: 6px; }
    .ss-topbar-right { display: flex; align-items: center; gap: 10px; }
    .ss-btn { height: 36px; padding: 0 18px; border-radius: 7px; font-size: 13.5px; font-weight: 600; cursor: pointer; font-family: 'DM Sans', sans-serif; transition: all 0.18s; border: none; display: flex; align-items: center; gap: 7px; outline: none; }
    .ss-btn-secondary { background: #ffffff; border: 1px solid #cbd5e1; color: #475569; }
    .ss-btn-secondary:hover { background: #f8fafc; border-color: #94a3b8; }
    .ss-btn-primary { background: #099268; color: #ffffff; border: 1px solid transparent; }
    .ss-btn-primary:hover { background: #087f5b; }
    .ss-btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }
    .ss-btn-icon { width: 36px; height: 36px; padding: 0; border-radius: 7px; background: #ffffff; border: 1px solid #e2e8f0; color: #64748b; font-size: 17px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.18s; }
    .ss-btn-icon:hover { background: #f8fafc; color: #1e293b; }
    .ss-body { flex: 1; display: flex; overflow: hidden; }
    .ss-sidebar { width: 220px; flex-shrink: 0; background: #ffffff; border-right: 1px solid #e2e8f0; display: flex; flex-direction: column; overflow-y: auto; padding-bottom: 24px; }
    .ss-sidebar::-webkit-scrollbar { width: 4px; }
    .ss-sidebar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 4px; }
    .ss-avatar-block { padding: 28px 20px 20px; display: flex; flex-direction: column; align-items: center; gap: 8px; border-bottom: 1px solid #f1f5f9; }
    .ss-avatar { width: 80px; height: 80px; border-radius: 16px; background: #e2e8f0; display: flex; align-items: center; justify-content: center; font-family: 'Sora', sans-serif; font-size: 22px; font-weight: 700; color: #64748b; letter-spacing: 1px; flex-shrink: 0; }
    .ss-avatar-name { font-size: 12.5px; font-weight: 600; color: #475569; text-align: center; word-break: break-all; }
    .ss-nav { padding: 14px 10px 0; }
    .ss-nav-link { display: flex; align-items: center; gap: 9px; padding: 9px 12px; border-radius: 8px; font-size: 13.5px; font-weight: 500; color: #64748b; cursor: pointer; transition: all 0.15s; border: none; background: transparent; width: 100%; text-align: left; position: relative; }
    .ss-nav-link:hover { background: #f8fafc; color: #1e293b; }
    .ss-nav-link.active { background: #f0fdf9; color: #099268; font-weight: 600; }
    .ss-nav-link.active::before { content: ''; position: absolute; left: 0; top: 6px; bottom: 6px; width: 3px; background: #099268; border-radius: 0 3px 3px 0; }
    .ss-nav-link-dot { width: 6px; height: 6px; border-radius: 50%; background: currentColor; flex-shrink: 0; opacity: 0.5; }
    .ss-nav-link.active .ss-nav-link-dot { opacity: 1; }
    .ss-meta-divider { height: 1px; background: #f1f5f9; margin: 14px 10px; }
    .ss-meta-item { display: flex; align-items: center; justify-content: space-between; padding: 8px 14px; cursor: pointer; transition: background 0.15s; border-radius: 8px; margin: 1px 6px; }
    .ss-meta-item:hover { background: #f8fafc; }
    .ss-meta-item-left { display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 500; color: #475569; }
    .ss-meta-add { width: 22px; height: 22px; border-radius: 6px; background: #f1f5f9; display: flex; align-items: center; justify-content: center; color: #64748b; font-size: 14px; font-weight: 700; transition: all 0.15s; flex-shrink: 0; border: none; cursor: pointer; }
    .ss-meta-add:hover { background: #e2e8f0; color: #1e293b; }
    .ss-meta-expand { padding: 6px 20px 10px; font-size: 12px; color: #94a3b8; font-style: italic; }
    .ss-main { flex: 1; overflow-y: auto; padding: 28px 32px 40px; background: #f4f5fa; }
    .ss-main::-webkit-scrollbar { width: 6px; }
    .ss-main::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
    .ss-card { background: #ffffff; border: 1px solid #e9ecf2; border-radius: 12px; padding: 24px; box-shadow: 0 2px 8px rgba(15,14,30,0.03); margin-bottom: 20px; }
    .ss-card-header { display: flex; align-items: center; gap: 12px; margin-bottom: 22px; padding-bottom: 14px; border-bottom: 1px solid #f1f5f9; }
    .ss-section-badge { background: #099268; color: #fff; width: 24px; height: 24px; border-radius: 50%; font-size: 12px; font-weight: 700; font-family: 'Sora', sans-serif; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .ss-card-title { font-family: 'Sora', sans-serif; font-size: 14.5px; font-weight: 700; color: #0f172a; }
    .ss-tabs { display: flex; gap: 8px; border-bottom: 1px solid #e2e8f0; margin-bottom: 24px; padding-bottom: 0; overflow-x: auto; flex-wrap: wrap; }
    .ss-tab { display: flex; align-items: center; gap: 8px; padding: 10px 20px; font-size: 13px; font-weight: 500; color: #64748b; cursor: pointer; border-bottom: 2px solid transparent; transition: all 0.15s; white-space: nowrap; background: none; border-top: none; border-left: none; border-right: none; font-family: 'DM Sans', sans-serif; }
    .ss-tab:hover { color: #1e293b; background: #f8fafc; border-radius: 6px 6px 0 0; }
    .ss-tab.active { color: #099268; border-bottom-color: #099268; font-weight: 600; }
    .ss-tab-icon { font-size: 16px; }
    .ss-form-group { margin-bottom: 20px; }
    .ss-label { font-size: 11px; font-weight: 700; color: #475569; text-transform: uppercase; letter-spacing: 0.5px; display: block; margin-bottom: 6px; }
    .ss-star { color: #ef4444; }
    .ss-input { height: 38px; padding: 0 11px; border: 1px solid #cbd5e1; border-radius: 7px; font-size: 13.5px; font-family: 'DM Sans', sans-serif; color: #1e293b; background: #ffffff; outline: none; width: 100%; transition: border-color 0.15s, box-shadow 0.15s; }
    .ss-input:focus { border-color: #099268; box-shadow: 0 0 0 3px rgba(9,146,104,0.08); }
    .ss-input:disabled { background: #f8fafc; color: #64748b; cursor: not-allowed; }
    .ss-two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 16px 20px; }
    .ss-three-col { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 16px 20px; }
    .ss-error { padding: 12px 16px; border-radius: 8px; font-size: 13px; font-weight: 500; background: #fef2f2; border: 1px solid #fecaca; color: #991b1b; margin-bottom: 20px; }
    .ss-success { padding: 12px 16px; border-radius: 8px; font-size: 13px; font-weight: 500; background: #ecfdf5; border: 1px solid #a7f3d0; color: #065f46; margin-bottom: 20px; }
    .ss-spinner { display: inline-block; width: 14px; height: 14px; border: 2px solid #ffffff; border-top-color: transparent; border-radius: 50%; animation: spin 0.6s linear infinite; }
    .ss-footer { height: 62px; padding: 0 32px; border-top: 1px solid #e2e8f0; background: #ffffff; display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; }
    .ss-footer-hint { font-size: 12px; color: #94a3b8; font-weight: 500; }
    .ss-fg { display: flex; flex-direction: column; gap: 6px; }
    @keyframes spin { to { transform: rotate(360deg); } }
    @media (max-width: 768px) { 
      .ss-sidebar { display: none; } 
      .ss-main { padding: 16px; }
      .ss-two-col { grid-template-columns: 1fr; }
      .ss-three-col { grid-template-columns: 1fr; }
      .ss-topbar-title { font-size: 13px; }
      .ss-topbar-sub { display: none; }
      .ss-tabs { flex-wrap: nowrap; overflow-x: auto; }
    }
  `;

  return (
    <>
      <style>{css}</style>
      <div className="ss-shell">

        {/* TOP BAR */}
        <div className="ss-topbar">
          <div className="ss-topbar-left">
            <div className="ss-topbar-icon">
              <svg viewBox="0 0 24 24" style={{ width: 15, height: 15, stroke: "#fff", fill: "none", strokeWidth: 2 }}>
                <path d="M9 11l3 3L22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
              </svg>
            </div>
            <span className="ss-topbar-title">
              System Settings
              <span className="ss-topbar-sub">— Configure system preferences</span>
            </span>
          </div>

          <div className="ss-topbar-right">
            <button type="button" className="ss-btn ss-btn-secondary" onClick={() => navigate(-1)}>
              Cancel
            </button>
            <button
              type="button"
              className="ss-btn ss-btn-primary"
              onClick={handleSave}
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="ss-spinner"></span>
                  Saving...
                </>
              ) : (
                <>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}>
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  Save Settings
                </>
              )}
            </button>
            <button type="button" className="ss-btn-icon">✕</button>
            <button type="button" className="ss-btn-icon" onClick={() => navigate(-1)}>✕</button>
          </div>
        </div>

        {/* body */}
        <div className="ss-body">



          {/* MAIN */}
          <main className="ss-main">
            <div className="ss-card">
              <div className="ss-card-header">
                <div className="ss-section-badge">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 12, height: 12 }}>
                    <rect x="3" y="3" width="18" height="18" rx="2" />
                    <line x1="9" y1="9" x2="15" y2="15" /><line x1="15" y1="9" x2="9" y2="15" />
                  </svg>
                </div>
                <span className="ss-card-title">System Configuration</span>
              </div>

              {error && (
                <div className="ss-error">
                  {error}
                </div>
              )}

              {success && (
                <div className="ss-success" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                  {success}
                </div>
              )}

              {/* Tabs */}
              <div className="ss-tabs">
                {tabs.map((tab) => (
                  <button
                    key={tab.name}
                    className={`ss-tab ${activeTab === tab.name ? 'active' : ''}`}
                    onClick={() => setActiveTab(tab.name)}
                  >
                    <span className="ss-tab-icon">{tab.icon}</span>
                    {tab.name}
                  </button>
                ))}
              </div>

              {/* Tab Content */}
              {activeTab === 'Email Server' && (
                <div>
                  <h5 style={{ fontFamily: "'Sora', sans-serif", fontSize: 14, fontWeight: 600, color: "#0f172a", marginBottom: 20 }}>
                    SMTP Outgoing Mail Server
                  </h5>

                  <form>
                    {/* Row 1: Sender Details */}
                    <div className="ss-two-col">
                      <div className="ss-fg">
                        <label className="ss-label">Sender Email <span className="ss-star">*</span></label>
                        <input
                          type="email"
                          className="ss-input"
                          value={formData.sender_email}
                          onChange={(e) => setFormData({ ...formData, sender_email: e.target.value })}
                          placeholder="support@kylesolutions.com"
                        />
                      </div>
                      <div className="ss-fg">
                        <label className="ss-label">Sender Name <span className="ss-star">*</span></label>
                        <input
                          type="text"
                          className="ss-input"
                          value={formData.sender_name}
                          onChange={(e) => setFormData({ ...formData, sender_name: e.target.value })}
                          placeholder="Kyle Support"
                        />
                      </div>
                    </div>

                    {/* Row 2: Server Details */}
                    <div className="ss-two-col" style={{ marginTop: 16 }}>
                      <div className="ss-fg">
                        <label className="ss-label">SMTP Server <span className="ss-star">*</span></label>
                        <input
                          type="text"
                          className="ss-input"
                          value={formData.smtp_server}
                          onChange={(e) => setFormData({ ...formData, smtp_server: e.target.value })}
                          placeholder="smtp.yourdomain.com"
                        />
                      </div>
                      <div className="ss-fg">
                        <label className="ss-label">Port <span className="ss-star">*</span></label>
                        <input
                          type="number"
                          className="ss-input"
                          value={formData.smtp_port}
                          onChange={(e) => setFormData({ ...formData, smtp_port: parseInt(e.target.value) || 0 })}
                          placeholder="587, 465, 25"
                        />
                      </div>
                    </div>

                    {/* Row 3: Credentials */}
                    <div className="ss-two-col" style={{ marginTop: 16 }}>
                      <div className="ss-fg">
                        <label className="ss-label">SMTP Username <span className="ss-star">*</span></label>
                        <input
                          type="text"
                          className="ss-input"
                          value={formData.smtp_username}
                          onChange={(e) => setFormData({ ...formData, smtp_username: e.target.value })}
                          placeholder="your-email@domain.com"
                        />
                      </div>
                      <div className="ss-fg">
                        <label className="ss-label">SMTP Password / App Password <span className="ss-star">*</span></label>
                        <input
                          type="password"
                          className="ss-input"
                          value={formData.smtp_password}
                          onChange={(e) => setFormData({ ...formData, smtp_password: e.target.value })}
                          placeholder="Enter password"
                        />
                      </div>
                    </div>



                    {/* Action Buttons */}
                    <div style={{ display: "flex", gap: 10, marginTop: 24, paddingTop: 20, borderTop: "1px solid #e2e8f0" }}>
                      <button
                        type="button"
                        className="ss-btn ss-btn-primary"
                        onClick={handleSave}
                        disabled={loading}
                      >
                        {loading ? (
                          <>
                            <span className="ss-spinner"></span>
                            Saving...
                          </>
                        ) : (
                          <>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}>
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                            Save Server Config
                          </>
                        )}
                      </button>

                    </div>
                  </form>
                </div>
              )}

              {activeTab === 'Trial Extensions' && (
                <div>
                  <h5 style={{ fontFamily: "'Sora', sans-serif", fontSize: 14, fontWeight: 600, color: "#0f172a", marginBottom: 20 }}>
                    Pending Trial Extensions
                  </h5>
                  {loadingRequests ? <div style={{ padding: "20px" }}>Loading requests...</div> : (
                    <div style={{ overflowX: "auto" }}>
                      <table style={{ width: "100%", borderCollapse: "collapse" }}>
                        <thead>
                          <tr style={{ borderBottom: "2px solid #e2e8f0" }}>
                            <th style={{ textAlign: "left", padding: "10px", fontSize: "13px", color: "#64748b" }}>User Email</th>
                            <th style={{ textAlign: "left", padding: "10px", fontSize: "13px", color: "#64748b" }}>Requested Days</th>
                            <th style={{ textAlign: "left", padding: "10px", fontSize: "13px", color: "#64748b" }}>Status</th>
                            <th style={{ textAlign: "left", padding: "10px", fontSize: "13px", color: "#64748b" }}>Date</th>
                            <th style={{ textAlign: "left", padding: "10px", fontSize: "13px", color: "#64748b" }}>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {trialRequests.length === 0 ? (
                            <tr><td colSpan="5" style={{ padding: "20px", textAlign: "center", color: "#94a3b8" }}>No requests found.</td></tr>
                          ) : trialRequests.map(req => (
                            <tr key={req.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                              <td style={{ padding: "10px", fontSize: "14px", color: "#1e293b", fontWeight: 500 }}>{req.user_email}</td>
                              <td style={{ padding: "10px", fontSize: "14px" }}>
                                {req.requested_days} days
                                {req.status === 'approved' && req.trial_ends_at && (
                                  <div style={{ fontSize: "12px", color: "#64748b", marginTop: "4px" }}>
                                    ({formatDateDDMMYYYY(new Date(req.trial_ends_at).getTime() - req.requested_days * 24 * 60 * 60 * 1000)} to {formatDateDDMMYYYY(req.trial_ends_at)})
                                  </div>
                                )}
                              </td>
                              <td style={{ padding: "10px", fontSize: "14px" }}>
                                <span style={{
                                  padding: "4px 8px",
                                  borderRadius: "4px",
                                  fontSize: "12px",
                                  fontWeight: 600,
                                  background: req.status === 'pending' ? '#fef3c7' : req.status === 'approved' ? '#d1fae5' : '#fee2e2',
                                  color: req.status === 'pending' ? '#92400e' : req.status === 'approved' ? '#065f46' : '#991b1b'
                                }}>
                                  {req.status.toUpperCase()}
                                </span>
                              </td>
                              <td style={{ padding: "10px", fontSize: "13px", color: "#64748b" }}>
                                {formatDateDDMMYYYY(req.created_at)}
                              </td>
                              <td style={{ padding: "10px" }}>
                                {req.status === 'pending' && (
                                  <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                                    <input
                                      type="date"
                                      className="ss-input"
                                      style={{ width: "130px", height: "30px", padding: "0 8px" }}
                                      value={approvedDates[req.id] || ""}
                                      onChange={(e) => setApprovedDates(prev => ({ ...prev, [req.id]: e.target.value }))}
                                      title="Select exact start date for the extension (optional)"
                                    />
                                    <button type="button" onClick={() => handleActionRequest(req.id, 'approve', approvedDates[req.id])} style={{ padding: "6px 12px", background: "#099268", color: "white", border: "none", borderRadius: "4px", cursor: "pointer", fontSize: "12px", fontWeight: "600" }}>Approve</button>
                                    <button type="button" onClick={() => handleActionRequest(req.id, 'reject')} style={{ padding: "6px 12px", background: "#ef4444", color: "white", border: "none", borderRadius: "4px", cursor: "pointer", fontSize: "12px", fontWeight: "600" }}>Reject</button>
                                  </div>
                                )}
                                {req.status === 'approved' && (() => {
                                  const isExpired = req.trial_ends_at && new Date(req.trial_ends_at) < new Date();
                                  if (isExpired) {
                                    return <span style={{ fontSize: "12px", color: "#94a3b8", fontStyle: "italic" }}>Expired</span>;
                                  }
                                  return (
                                    <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                                      <input
                                        type="date"
                                        className="ss-input"
                                        style={{ width: "130px", height: "30px", padding: "0 8px" }}
                                        value={approvedDates[req.id] || (req.trial_ends_at ? new Date(new Date(req.trial_ends_at).getTime() - req.requested_days * 24 * 60 * 60 * 1000).toISOString().split('T')[0] : "")}
                                        onChange={(e) => setApprovedDates(prev => ({ ...prev, [req.id]: e.target.value }))}
                                        title="Edit extension start date"
                                      />
                                      <button
                                        type="button"
                                        onClick={() => {
                                          const chosenDate = approvedDates[req.id] || (req.trial_ends_at ? new Date(new Date(req.trial_ends_at).getTime() - req.requested_days * 24 * 60 * 60 * 1000).toISOString().split('T')[0] : "");
                                          if (!chosenDate) {
                                            alert("Please select a date.");
                                            return;
                                          }
                                          handleActionRequest(req.id, 'edit_date', chosenDate);
                                        }}
                                        style={{ padding: "5px 10px", background: "#2563eb", color: "white", border: "none", borderRadius: "4px", cursor: "pointer", fontSize: "12px", fontWeight: "600" }}
                                      >
                                        Update Date
                                      </button>
                                    </div>
                                  );
                                })()}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* ── Separate Section: Unlimited Trial Whitelist ── */}
                  <div style={{ marginTop: "40px", paddingTop: "28px", borderTop: "2px solid #e2e8f0" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "16px", flexWrap: "wrap", gap: "10px" }}>
                      <div>
                        <h5 style={{ fontFamily: "'Sora', sans-serif", fontSize: 15, fontWeight: 700, color: "#0f172a", margin: 0 }}>
                          Unlimited Trial (Never Expiring)
                        </h5>
                        <p style={{ fontSize: "12.5px", color: "#64748b", margin: "4px 0 0 0" }}>
                          Authorize specific admin / user emails to have permanent trial access without ever expiring.
                        </p>
                      </div>

                      <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                        <input
                          type="email"
                          className="ss-input"
                          placeholder="Enter user email e.g. admin@example.com"
                          value={newUnlimitedEmail}
                          onChange={(e) => setNewUnlimitedEmail(e.target.value)}
                          style={{ width: "260px", height: "34px", fontSize: "12.5px" }}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              handleAddUnlimitedUser();
                            }
                          }}
                        />
                        <button
                          type="button"
                          onClick={handleAddUnlimitedUser}
                          disabled={addingUnlimited}
                          style={{
                            padding: "0 14px",
                            height: "34px",
                            background: "#099268",
                            color: "white",
                            border: "none",
                            borderRadius: "6px",
                            cursor: addingUnlimited ? "not-allowed" : "pointer",
                            fontSize: "12.5px",
                            fontWeight: "600",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "6px"
                          }}
                        >
                          {addingUnlimited ? "Adding..." : "+ Grant Unlimited Trial"}
                        </button>
                      </div>
                    </div>

                    <div style={{ overflowX: "auto", background: "#f8fafc", borderRadius: "8px", border: "1px solid #e2e8f0", padding: "12px" }}>
                      {unlimitedUsers.length === 0 ? (
                        <div style={{ textAlign: "center", padding: "16px", color: "#94a3b8", fontSize: "13px" }}>
                          No users on unlimited trial yet. Add an email above to grant perpetual access.
                        </div>
                      ) : (
                        <table style={{ width: "100%", borderCollapse: "collapse" }}>
                          <thead>
                            <tr style={{ borderBottom: "1px solid #cbd5e1" }}>
                              <th style={{ textAlign: "left", padding: "8px 10px", fontSize: "12px", color: "#475569" }}>User</th>
                              <th style={{ textAlign: "left", padding: "8px 10px", fontSize: "12px", color: "#475569" }}>Role</th>
                              <th style={{ textAlign: "left", padding: "8px 10px", fontSize: "12px", color: "#475569" }}>Status</th>
                              <th style={{ textAlign: "right", padding: "8px 10px", fontSize: "12px", color: "#475569" }}>Action</th>
                            </tr>
                          </thead>
                          <tbody>
                            {unlimitedUsers.map((u) => (
                              <tr key={u.id} style={{ borderBottom: "1px solid #e2e8f0" }}>
                                <td style={{ padding: "8px 10px", fontSize: "13px", color: "#1e293b", fontWeight: 500 }}>
                                  {u.email} {u.first_name ? `(${u.first_name} ${u.last_name || ""})` : ""}
                                </td>
                                <td style={{ padding: "8px 10px", fontSize: "12.5px", color: "#64748b" }}>
                                  {u.role}
                                </td>
                                <td style={{ padding: "8px 10px" }}>
                                  <span style={{
                                    padding: "3px 8px",
                                    borderRadius: "4px",
                                    fontSize: "11px",
                                    fontWeight: 700,
                                    background: "#dcfce7",
                                    color: "#15803d",
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: "4px"
                                  }}>
                                    <span>∞</span> Unlimited
                                  </span>
                                </td>
                                <td style={{ padding: "8px 10px", textAlign: "right" }}>
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveUnlimitedUser(u.id, u.email)}
                                    style={{
                                      padding: "4px 8px",
                                      background: "#fee2e2",
                                      color: "#dc2626",
                                      border: "1px solid #fca5a5",
                                      borderRadius: "4px",
                                      fontSize: "11.5px",
                                      cursor: "pointer",
                                      fontWeight: 600
                                    }}
                                  >
                                    Revoke
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      )}
                    </div>
                  </div>
                </div>
              )}

            </div>
          </main>
        </div>

        {/* FOOTER */}
        <div className="ss-footer">
          <span className="ss-footer-hint">Press Ctrl+S to save settings</span>
          <div style={{ display: "flex", gap: "10px" }}>
            <button
              type="button"
              className="ss-btn ss-btn-secondary"
              onClick={() => navigate(-1)}
            >
              Cancel
            </button>
            <button
              type="button"
              className="ss-btn ss-btn-primary"
              onClick={handleSave}
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="ss-spinner"></span>
                  Saving...
                </>
              ) : (
                <>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}>
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  Save All
                </>
              )}
            </button>
          </div>
        </div>

      </div>
    </>
  );
};

export default SystemSettings;



