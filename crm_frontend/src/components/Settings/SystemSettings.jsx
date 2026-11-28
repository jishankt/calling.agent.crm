import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";

const ADMIN_ROLE_SET = new Set([
  "super_admin",
  "superadmin",
  "admin",
  "system admin",
  "administrator",
  "admins"
]);

const checkTokenIsAdmin = () => {
  const token = localStorage.getItem("access_token") || localStorage.getItem("token");
  if (!token) return false;
  try {
    const decoded = JSON.parse(atob(token.split(".")[1]));
    const roleMatch =
      decoded.role && ADMIN_ROLE_SET.has(String(decoded.role).trim().toLowerCase());
    const rolesList = Array.isArray(decoded.roles) ? decoded.roles : [];
    const rolesMatch = rolesList.some((r) =>
      ADMIN_ROLE_SET.has(String(r).trim().toLowerCase())
    );
    return Boolean(roleMatch || rolesMatch);
  } catch {
    return false;
  }
};

const SystemSettings = () => {
  const navigate = useNavigate();
  const [isAdmin, setIsAdmin] = useState(checkTokenIsAdmin);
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
  const [trialActionError, setTrialActionError] = useState(null);
  const [trialActionSuccess, setTrialActionSuccess] = useState(null);

  // Unlimited Trial State
  const [unlimitedUsers, setUnlimitedUsers] = useState([]);
  const [registeredUsers, setRegisteredUsers] = useState([]);
  const [loadingRegisteredUsers, setLoadingRegisteredUsers] = useState(false);
  const [userSearchQuery, setUserSearchQuery] = useState("");
  const [selectedUnlimitedUser, setSelectedUnlimitedUser] = useState(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [addingUnlimited, setAddingUnlimited] = useState(false);
  const [unlimitedError, setUnlimitedError] = useState(null);
  const [unlimitedSuccess, setUnlimitedSuccess] = useState(null);
  const dropdownRef = useRef(null);

  const todayISO = new Date().toISOString().split("T")[0];

  const formatDateDDMMYYYY = (dateVal) => {
    if (!dateVal) return "";
    const d = new Date(dateVal);
    if (isNaN(d.getTime())) return "";
    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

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

  const fetchRegisteredUsers = async () => {
    setLoadingRegisteredUsers(true);
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/admin/registered-users`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setRegisteredUsers(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error("Error fetching registered users:", err);
    } finally {
      setLoadingRegisteredUsers(false);
    }
  };

  const handleSelectRegisteredUser = (user) => {
    setUnlimitedError(null);
    setUnlimitedSuccess(null);
    if (
      user.is_unlimited_trial ||
      unlimitedUsers.some((u) => u.email.toLowerCase() === user.email.toLowerCase())
    ) {
      setUnlimitedError(`User "${user.email}" already has an active unlimited trial.`);
      setDropdownOpen(false);
      return;
    }
    setSelectedUnlimitedUser(user);
    setUserSearchQuery(user.email);
    setDropdownOpen(false);
  };

  const handleAddUnlimitedUser = async () => {
    setUnlimitedError(null);
    setUnlimitedSuccess(null);

    if (!isAdmin) {
      setUnlimitedError("Only authorized Admin users can grant unlimited trial access.");
      return;
    }

    const matchedUser =
      selectedUnlimitedUser ||
      registeredUsers.find(
        (u) => u.email.toLowerCase() === userSearchQuery.trim().toLowerCase()
      );

    if (!matchedUser) {
      setUnlimitedError("Please select a valid registered user email from the dropdown.");
      return;
    }

    const cleanEmail = matchedUser.email.trim().toLowerCase();
    if (
      matchedUser.is_unlimited_trial ||
      unlimitedUsers.some((u) => u.email.toLowerCase() === cleanEmail)
    ) {
      setUnlimitedError(`User "${matchedUser.email}" already has an active unlimited trial.`);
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
        body: JSON.stringify({ email: matchedUser.email })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        const expiryFormatted = data.user?.trial_ends_at
          ? formatDateDDMMYYYY(data.user.trial_ends_at)
          : "";
        setUnlimitedSuccess(
          expiryFormatted
            ? `365-day unlimited trial granted to ${matchedUser.email} (Expires: ${expiryFormatted}).`
            : `365-day unlimited trial granted to ${matchedUser.email}.`
        );
        setSelectedUnlimitedUser(null);
        setUserSearchQuery("");
        setDropdownOpen(false);
        fetchUnlimitedUsers();
        fetchRegisteredUsers();
        fetchTrialRequests();
      } else {
        setUnlimitedError(data.detail || "Failed to grant unlimited trial.");
      }
    } catch (err) {
      console.error(err);
      setUnlimitedError("Network error while granting unlimited trial.");
    } finally {
      setAddingUnlimited(false);
    }
  };

  const handleRemoveUnlimitedUser = async (userId, email) => {
    if (!isAdmin) {
      setUnlimitedError("Only authorized Admin users can revoke unlimited trial access.");
      return;
    }
    if (!window.confirm(`Revoke unlimited trial for ${email}?`)) return;
    setUnlimitedError(null);
    setUnlimitedSuccess(null);
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/admin/unlimited-trial-users/${userId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setUnlimitedSuccess(`Unlimited trial revoked for ${email}.`);
        fetchUnlimitedUsers();
        fetchRegisteredUsers();
      } else {
        const data = await res.json().catch(() => ({}));
        setUnlimitedError(data.detail || "Failed to revoke unlimited trial.");
      }
    } catch (err) {
      console.error(err);
      setUnlimitedError("Network error while revoking unlimited trial.");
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
    setTrialActionError(null);
    setTrialActionSuccess(null);

    if (!isAdmin) {
      setTrialActionError("Only authorized Admin users can manage trial requests.");
      return;
    }

    if (action !== "approve" && action !== "reject") {
      setTrialActionError("Invalid action.");
      return;
    }

    if (action === "approve" && customDate) {
      if (customDate < todayISO) {
        setTrialActionError("Selected trial expiry date cannot be in the past.");
        return;
      }
    }

    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/admin/trial-extensions/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ action, approved_until: customDate || null })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setTrialActionSuccess(
          action === "approve" && data.trial_ends_at
            ? `Request approved. Trial expires on ${formatDateDDMMYYYY(data.trial_ends_at)}.`
            : `Request ${action}d successfully.`
        );
        fetchTrialRequests();
      } else {
        setTrialActionError(data.detail || "Failed to update request.");
      }
    } catch (err) {
      console.error(err);
      setTrialActionError("Network error while updating request.");
    }
  };

  useEffect(() => {
    if (activeTab === 'Trial Extensions' && isAdmin) {
      fetchTrialRequests();
      fetchUnlimitedUsers();
      fetchRegisteredUsers();
    }
  }, [activeTab, isAdmin]);

  const toggleSidebarItem = (key) => setExpandedSidebarItems(prev => ({ ...prev, [key]: !prev[key] }));

  const tabs = [
    { name: 'Email Server', icon: <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ marginTop: 2 }}><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg> },
    { name: 'Trial Extensions', icon: <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ marginTop: 2 }}><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg> },
  ];

  useEffect(() => {
    const adminAllowed = checkTokenIsAdmin();
    setIsAdmin(adminAllowed);
    if (!adminAllowed) {
      alert("Access Denied: Only Super Admins and Admins are allowed to access System Settings.");
      navigate(-1);
      return;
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
    .ss-trial-controls { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
    .ss-user-dropdown { position: relative; width: 290px; max-width: 100%; }
    .ss-user-dropdown-trigger { display: flex; align-items: center; position: relative; }
    .ss-user-dropdown-menu { position: absolute; top: calc(100% + 4px); left: 0; right: 0; background: #ffffff; border: 1px solid #cbd5e1; border-radius: 8px; box-shadow: 0 10px 25px rgba(15, 23, 42, 0.12); max-height: 240px; overflow-y: auto; z-index: 50; }
    .ss-user-dropdown-item { padding: 9px 12px; cursor: pointer; display: flex; align-items: center; justify-content: space-between; gap: 8px; border-bottom: 1px solid #f1f5f9; font-size: 12.5px; transition: background 0.12s; }
    .ss-user-dropdown-item:last-child { border-bottom: none; }
    .ss-user-dropdown-item:hover { background: #f8fafc; }
    .ss-user-dropdown-item.disabled { opacity: 0.65; background: #f8fafc; }
    .ss-date-actions { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
    @media (max-width: 768px) { 
      .ss-sidebar { display: none; } 
      .ss-main { padding: 16px; }
      .ss-two-col { grid-template-columns: 1fr; }
      .ss-three-col { grid-template-columns: 1fr; }
      .ss-topbar-title { font-size: 13px; }
      .ss-topbar-sub { display: none; }
      .ss-tabs { flex-wrap: nowrap; overflow-x: auto; }
      .ss-trial-controls { width: 100%; flex-direction: column; align-items: stretch; }
      .ss-user-dropdown { width: 100%; }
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
                  <h5 style={{ fontFamily: "'Sora', sans-serif", fontSize: 14, fontWeight: 600, color: "#0f172a", marginBottom: 14 }}>
                    Pending Trial Extensions
                  </h5>

                  {trialActionError && (
                    <div className="ss-error" style={{ marginBottom: 14 }}>{trialActionError}</div>
                  )}
                  {trialActionSuccess && (
                    <div className="ss-success" style={{ marginBottom: 14 }}>{trialActionSuccess}</div>
                  )}

                  {loadingRequests ? <div style={{ padding: "20px" }}>Loading requests...</div> : (
                    <div style={{ overflowX: "auto" }}>
                      <table style={{ width: "100%", borderCollapse: "collapse", minWidth: "700px" }}>
                        <thead>
                          <tr style={{ borderBottom: "2px solid #e2e8f0" }}>
                            <th style={{ textAlign: "left", padding: "10px", fontSize: "13px", color: "#64748b" }}>User Email</th>
                            <th style={{ textAlign: "left", padding: "10px", fontSize: "13px", color: "#64748b" }}>Requested Days</th>
                            <th style={{ textAlign: "left", padding: "10px", fontSize: "13px", color: "#64748b" }}>Status</th>
                            <th style={{ textAlign: "left", padding: "10px", fontSize: "13px", color: "#64748b" }}>Request Date</th>
                            <th style={{ textAlign: "left", padding: "10px", fontSize: "13px", color: "#64748b" }}>Current Expiry Date</th>
                            <th style={{ textAlign: "left", padding: "10px", fontSize: "13px", color: "#64748b" }}>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {trialRequests.length === 0 ? (
                            <tr><td colSpan="6" style={{ padding: "20px", textAlign: "center", color: "#94a3b8" }}>No requests found.</td></tr>
                          ) : trialRequests.map(req => {
                            const isExpired = req.trial_ends_at && new Date(req.trial_ends_at) < new Date();
                            return (
                              <tr key={req.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                                <td style={{ padding: "10px", fontSize: "14px", color: "#1e293b", fontWeight: 500 }}>{req.user_email}</td>
                                <td style={{ padding: "10px", fontSize: "14px" }}>
                                  {req.requested_days} days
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
                                <td style={{ padding: "10px", fontSize: "13px", color: "#334155" }}>
                                  {req.is_unlimited_trial ? (
                                    <div>
                                      <span style={{ padding: "2px 6px", borderRadius: "4px", fontSize: "11px", fontWeight: 700, background: "#dcfce7", color: "#15803d" }}>
                                        ∞ Unlimited
                                      </span>
                                      {req.trial_ends_at && (
                                        <div style={{ fontSize: "12px", color: "#64748b", marginTop: "3px" }}>
                                          {formatDateDDMMYYYY(req.trial_ends_at)}
                                        </div>
                                      )}
                                    </div>
                                  ) : req.trial_ends_at ? (
                                    <div>
                                      <span style={{ fontWeight: 600 }}>{formatDateDDMMYYYY(req.trial_ends_at)}</span>
                                      <span style={{
                                        marginLeft: "6px",
                                        fontSize: "11px",
                                        color: isExpired ? "#dc2626" : "#059669",
                                        fontWeight: 600
                                      }}>
                                        ({isExpired ? "Expired" : "Active"})
                                      </span>
                                    </div>
                                  ) : (
                                    <span style={{ color: "#94a3b8", fontStyle: "italic" }}>Not Set</span>
                                  )}
                                </td>
                                <td style={{ padding: "10px" }}>
                                  {req.status === 'pending' && isAdmin && (
                                    <div className="ss-date-actions">
                                      <input
                                        type="date"
                                        className="ss-input"
                                        style={{ width: "145px", height: "30px", padding: "0 8px", fontSize: "12.5px" }}
                                        min={todayISO}
                                        value={approvedDates[req.id] || ""}
                                        onChange={(e) => setApprovedDates(prev => ({ ...prev, [req.id]: e.target.value }))}
                                        aria-label="Trial expiry date"
                                        title="Select trial expiry date (optional — defaults to +requested days)"
                                      />
                                      <button type="button" onClick={() => handleActionRequest(req.id, 'approve', approvedDates[req.id])} style={{ padding: "6px 12px", background: "#099268", color: "white", border: "none", borderRadius: "4px", cursor: "pointer", fontSize: "12px", fontWeight: "600" }}>Approve</button>
                                      <button type="button" onClick={() => handleActionRequest(req.id, 'reject')} style={{ padding: "6px 12px", background: "#ef4444", color: "white", border: "none", borderRadius: "4px", cursor: "pointer", fontSize: "12px", fontWeight: "600" }}>Reject</button>
                                    </div>
                                  )}
                                  {req.status === 'approved' && (
                                    <span style={{ fontSize: "12px", color: "#64748b", fontStyle: "italic" }}>
                                      {isExpired ? "Expired" : "Approved (Locked)"}
                                    </span>
                                  )}
                                  {req.status === 'rejected' && (
                                    <span style={{ fontSize: "12px", color: "#94a3b8", fontStyle: "italic" }}>
                                      Rejected
                                    </span>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* ── Separate Section: Unlimited Trial Whitelist ── */}
                  <div style={{ marginTop: "40px", paddingTop: "28px", borderTop: "2px solid #e2e8f0" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "16px", flexWrap: "wrap", gap: "12px" }}>
                      <div>
                        <h5 style={{ fontFamily: "'Sora', sans-serif", fontSize: 15, fontWeight: 700, color: "#0f172a", margin: 0 }}>
                          Unlimited Trial (Never Expiring)
                        </h5>
                        <p style={{ fontSize: "12.5px", color: "#64748b", margin: "4px 0 0 0" }}>
                          Select a registered user to grant a 365-day unlimited trial period from today.
                        </p>
                      </div>

                      {isAdmin && (
                        <div className="ss-trial-controls">
                          <div className="ss-user-dropdown" ref={dropdownRef}>
                            <div className="ss-user-dropdown-trigger">
                              <input
                                type="text"
                                className="ss-input"
                                placeholder={loadingRegisteredUsers ? "Loading registered users..." : "Search & select user email..."}
                                value={userSearchQuery}
                                onFocus={() => setDropdownOpen(true)}
                                onChange={(e) => {
                                  setUserSearchQuery(e.target.value);
                                  setSelectedUnlimitedUser(null);
                                  setUnlimitedError(null);
                                  setDropdownOpen(true);
                                }}
                                style={{ height: "34px", fontSize: "12.5px", paddingRight: "32px" }}
                                aria-label="Search registered user email"
                              />
                              {userSearchQuery ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setUserSearchQuery("");
                                    setSelectedUnlimitedUser(null);
                                    setUnlimitedError(null);
                                    setDropdownOpen(true);
                                  }}
                                  style={{
                                    position: "absolute",
                                    right: "8px",
                                    background: "none",
                                    border: "none",
                                    color: "#94a3b8",
                                    cursor: "pointer",
                                    fontSize: "14px",
                                    lineHeight: 1
                                  }}
                                  title="Clear selection"
                                >
                                  ✕
                                </button>
                              ) : (
                                <span
                                  onClick={() => setDropdownOpen(prev => !prev)}
                                  style={{
                                    position: "absolute",
                                    right: "10px",
                                    color: "#64748b",
                                    cursor: "pointer",
                                    fontSize: "11px"
                                  }}
                                >
                                  ▼
                                </span>
                              )}
                            </div>

                            {dropdownOpen && (
                              <div className="ss-user-dropdown-menu">
                                {(() => {
                                  const q = userSearchQuery.trim().toLowerCase();
                                  const filtered = registeredUsers.filter((u) => {
                                    if (!q) return true;
                                    const fullName = `${u.first_name || ""} ${u.last_name || ""}`.toLowerCase();
                                    return u.email.toLowerCase().includes(q) || fullName.includes(q);
                                  });
                                  if (filtered.length === 0) {
                                    return (
                                      <div style={{ padding: "12px", textAlign: "center", fontSize: "12px", color: "#94a3b8" }}>
                                        {loadingRegisteredUsers ? "Loading users..." : "No matching registered users found."}
                                      </div>
                                    );
                                  }
                                  return filtered.map((u) => {
                                    const alreadyUnlimited =
                                      u.is_unlimited_trial ||
                                      unlimitedUsers.some((uu) => uu.email.toLowerCase() === u.email.toLowerCase());
                                    return (
                                      <div
                                        key={u.id}
                                        className={`ss-user-dropdown-item${alreadyUnlimited ? " disabled" : ""}`}
                                        onClick={() => handleSelectRegisteredUser(u)}
                                      >
                                        <div style={{ overflow: "hidden", textOverflow: "ellipsis" }}>
                                          <div style={{ fontWeight: 600, color: "#1e293b", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                                            {u.email}
                                          </div>
                                          {(u.first_name || u.last_name) && (
                                            <div style={{ fontSize: "11px", color: "#64748b" }}>
                                              {`${u.first_name || ""} ${u.last_name || ""}`.trim()} • {u.role || "user"}
                                            </div>
                                          )}
                                        </div>
                                        {alreadyUnlimited && (
                                          <span style={{
                                            padding: "2px 6px",
                                            borderRadius: "4px",
                                            fontSize: "10.5px",
                                            fontWeight: 700,
                                            background: "#dcfce7",
                                            color: "#15803d",
                                            flexShrink: 0
                                          }}>
                                            Unlimited
                                          </span>
                                        )}
                                      </div>
                                    );
                                  });
                                })()}
                              </div>
                            )}
                          </div>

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
                              justifyContent: "center",
                              gap: "6px",
                              whiteSpace: "nowrap"
                            }}
                          >
                            {addingUnlimited ? "Granting..." : "+ Grant Unlimited Trial"}
                          </button>
                        </div>
                      )}
                    </div>

                    {unlimitedError && (
                      <div className="ss-error" style={{ marginBottom: 12 }}>{unlimitedError}</div>
                    )}
                    {unlimitedSuccess && (
                      <div className="ss-success" style={{ marginBottom: 12 }}>{unlimitedSuccess}</div>
                    )}

                    <div style={{ overflowX: "auto", background: "#f8fafc", borderRadius: "8px", border: "1px solid #e2e8f0", padding: "12px" }}>
                      {unlimitedUsers.length === 0 ? (
                        <div style={{ textAlign: "center", padding: "16px", color: "#94a3b8", fontSize: "13px" }}>
                          No users on unlimited trial yet. Select a user above to grant a 365-day trial.
                        </div>
                      ) : (
                        <table style={{ width: "100%", borderCollapse: "collapse", minWidth: "560px" }}>
                          <thead>
                            <tr style={{ borderBottom: "1px solid #cbd5e1" }}>
                              <th style={{ textAlign: "left", padding: "8px 10px", fontSize: "12px", color: "#475569" }}>User</th>
                              <th style={{ textAlign: "left", padding: "8px 10px", fontSize: "12px", color: "#475569" }}>Role</th>
                              <th style={{ textAlign: "left", padding: "8px 10px", fontSize: "12px", color: "#475569" }}>Status</th>
                              <th style={{ textAlign: "left", padding: "8px 10px", fontSize: "12px", color: "#475569" }}>Expiry Date (365 Days)</th>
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
                                    <span>∞</span> 365-Day Unlimited
                                  </span>
                                </td>
                                <td style={{ padding: "8px 10px", fontSize: "12.5px", color: "#334155", fontWeight: 500 }}>
                                  {u.trial_ends_at ? formatDateDDMMYYYY(u.trial_ends_at) : "N/A"}
                                </td>
                                <td style={{ padding: "8px 10px", textAlign: "right" }}>
                                  {isAdmin && (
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
                                  )}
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



