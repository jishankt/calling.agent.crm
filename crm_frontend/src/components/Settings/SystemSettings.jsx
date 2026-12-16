import "../../styles/clp-theme.css";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  MoreVertical,
  Settings,
  Mail,
  Clock,
  ChevronDown,
  X,
  Plus,
  Eye,
  EyeOff,
  Save,
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import CustomizeFormModal from "../CustomizeFormModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";

const DOCTYPE_ID = "SystemSettings";
const DOCTYPE_LABEL = "System Settings";

const ADMIN_ROLE_SET = new Set([
  "super_admin",
  "superadmin",
  "admin",
  "system admin",
  "administrator",
  "admins",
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

const pageCss = `
  .clp-ss-page {
    height: 100%;
    min-height: 100%;
    display: flex;
    flex-direction: column;
    background: var(--clp-bg);
    color: var(--clp-text-primary);
    font-family: var(--clp-font-family);
    overflow: hidden;
  }
  .clp-ss-page .clp-header-actions {
    gap: 8px;
  }
  .clp-ss-page .clp-save-btn-compact .button-outer {
    height: 30px;
    border-radius: 9999px;
  }
  .clp-ss-page .clp-save-btn-compact .button-inner {
    height: 30px;
    padding: 0 13px;
    font-size: 12px;
    font-weight: 700;
  }
  .clp-ss-page .clp-more-menu-btn {
    width: 30px;
    height: 30px;
    border-radius: 8px;
  }
  .clp-ss-page .clp-status-pill.status-configured {
    background: rgba(16, 185, 129, 0.12);
    color: #059669;
    border-color: rgba(16, 185, 129, 0.3);
  }
  .clp-ss-page .clp-status-pill.status-configured .clp-status-dot {
    background: #10b981;
  }
  [data-theme="dark"] .clp-ss-page .clp-status-pill.status-configured,
  html[data-theme="dark"] .clp-ss-page .clp-status-pill.status-configured {
    background: rgba(16, 185, 129, 0.16);
    color: #34d399;
    border-color: rgba(16, 185, 129, 0.32);
  }
  .ss-cancel-btn {
    height: 32px;
    min-height: 32px;
    padding: 0 12px;
    border-radius: 8px;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    white-space: nowrap;
    font-family: var(--clp-font-family);
    transition: all 0.18s ease;
    background: #dc2626;
    color: #ffffff;
    border: 1px solid #b91c1c;
    box-shadow: 0 1px 3px rgba(220, 38, 38, 0.2);
  }
  .ss-cancel-btn:hover:not(:disabled) {
    background: #b91c1c;
    color: #ffffff;
    border-color: #991b1b;
    box-shadow: 0 2px 6px rgba(220, 38, 38, 0.35);
    transform: translateY(-1px);
  }
  .ss-cancel-btn:active:not(:disabled) {
    transform: translateY(0);
  }
  [data-theme="dark"] .ss-cancel-btn,
  html[data-theme="dark"] .ss-cancel-btn {
    background: #dc2626;
    color: #ffffff;
    border: 1px solid #ef4444;
  }
  [data-theme="dark"] .ss-cancel-btn:hover:not(:disabled),
  html[data-theme="dark"] .ss-cancel-btn:hover:not(:disabled) {
    background: #ef4444;
    color: #ffffff;
  }
  .ss-tabs-bar {
    display: flex;
    gap: 24px;
    padding: 0 24px;
    border-bottom: 1px solid var(--clp-border);
    background: var(--clp-card-bg);
    flex-shrink: 0;
  }
  .ss-tab-btn {
    padding: 11px 2px;
    font-size: 13px;
    font-weight: 500;
    color: var(--clp-text-secondary);
    cursor: pointer;
    border-bottom: 2px solid transparent;
    transition: all 0.15s ease;
    background: transparent;
    border-top: none;
    border-left: none;
    border-right: none;
    display: inline-flex;
    align-items: center;
    gap: 7px;
    font-family: var(--clp-font-family);
  }
  .ss-tab-btn:hover {
    color: var(--clp-text-primary);
  }
  .ss-tab-btn.active {
    color: var(--clp-primary);
    border-bottom-color: var(--clp-primary);
    font-weight: 600;
  }
  .ss-table-wrap {
    overflow-x: auto;
    border: 1px solid var(--clp-border);
    border-radius: 10px;
    background: var(--clp-card-bg);
  }
  .ss-table {
    width: 100%;
    border-collapse: collapse;
    text-align: left;
    font-size: 13px;
  }
  .ss-table thead th {
    background: var(--clp-card-subtle);
    color: var(--clp-text-secondary);
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    padding: 11px 14px;
    border-bottom: 1px solid var(--clp-border);
    white-space: nowrap;
  }
  .ss-table tbody td {
    padding: 11px 14px;
    border-bottom: 1px solid var(--clp-border-subtle);
    color: var(--clp-text-primary);
    vertical-align: middle;
  }
  .ss-table tbody tr:last-child td {
    border-bottom: none;
  }
  .ss-table tbody tr:hover {
    background: var(--clp-card-subtle);
  }
  .ss-badge {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 3px 9px;
    border-radius: 6px;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.02em;
  }
  .ss-badge.pending {
    background: #fef3c7;
    color: #92400e;
  }
  .ss-badge.approved {
    background: #d1fae5;
    color: #065f46;
  }
  .ss-badge.rejected {
    background: #fee2e2;
    color: #991b1b;
  }
  .ss-badge.unlimited {
    background: #dcfce7;
    color: #15803d;
  }
  [data-theme="dark"] .ss-badge.pending,
  html[data-theme="dark"] .ss-badge.pending {
    background: rgba(245, 158, 11, 0.18);
    color: #fbbf24;
  }
  [data-theme="dark"] .ss-badge.approved,
  html[data-theme="dark"] .ss-badge.approved,
  [data-theme="dark"] .ss-badge.unlimited,
  html[data-theme="dark"] .ss-badge.unlimited {
    background: rgba(16, 185, 129, 0.18);
    color: #34d399;
  }
  [data-theme="dark"] .ss-badge.rejected,
  html[data-theme="dark"] .ss-badge.rejected {
    background: rgba(239, 68, 68, 0.18);
    color: #f87171;
  }
  .ss-trial-controls {
    display: flex;
    gap: 8px;
    align-items: center;
    flex-wrap: wrap;
  }
  .ss-user-dropdown {
    position: relative;
    width: 300px;
    max-width: 100%;
  }
  .ss-user-dropdown-trigger {
    position: relative;
    display: flex;
    align-items: center;
  }
  .ss-user-dropdown-menu {
    position: absolute;
    top: calc(100% + 4px);
    left: 0;
    right: 0;
    background: var(--clp-card-bg);
    border: 1px solid var(--clp-border);
    border-radius: 8px;
    box-shadow: 0 12px 26px rgba(0, 0, 0, 0.14);
    max-height: 240px;
    overflow-y: auto;
    z-index: 60;
    padding: 4px 0;
  }
  .ss-user-dropdown-item {
    padding: 9px 12px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    border-bottom: 1px solid var(--clp-border-subtle);
    font-size: 12.5px;
    color: var(--clp-text-primary);
    transition: background 0.12s ease;
  }
  .ss-user-dropdown-item:last-child {
    border-bottom: none;
  }
  .ss-user-dropdown-item:hover {
    background: var(--clp-card-subtle);
  }
  .ss-user-dropdown-item.disabled {
    opacity: 0.65;
    background: var(--clp-card-subtle);
  }
  .ss-date-actions {
    display: flex;
    gap: 8px;
    align-items: center;
    flex-wrap: wrap;
  }
  .ss-btn-approve {
    height: 30px;
    padding: 0 12px;
    background: #10b981;
    color: #ffffff;
    border: none;
    border-radius: 6px;
    cursor: pointer;
    font-size: 12px;
    font-weight: 600;
  }
  .ss-btn-approve:hover {
    background: #059669;
  }
  .ss-btn-reject,
  .ss-btn-revoke {
    height: 30px;
    padding: 0 12px;
    background: rgba(239, 68, 68, 0.1);
    color: #dc2626;
    border: 1px solid rgba(239, 68, 68, 0.3);
    border-radius: 6px;
    cursor: pointer;
    font-size: 12px;
    font-weight: 600;
    transition: all 0.15s ease;
  }
  .ss-btn-reject:hover,
  .ss-btn-revoke:hover {
    background: #ef4444;
    color: #ffffff;
    border-color: #ef4444;
  }
  [data-theme="dark"] .ss-btn-reject,
  [data-theme="dark"] .ss-btn-revoke,
  html[data-theme="dark"] .ss-btn-reject,
  html[data-theme="dark"] .ss-btn-revoke {
    color: #f87171;
  }
  @media (max-width: 768px) {
    .ss-tabs-bar { padding: 0 14px; overflow-x: auto; }
    .ss-trial-controls { width: 100%; flex-direction: column; align-items: stretch; }
    .ss-user-dropdown { width: 100%; }
  }
`;

const SystemSettings = () => {
  const navigate = useNavigate();
  const dropdownRef = useRef(null);
  const moreMenuRef = useRef(null);

  const [isAdmin, setIsAdmin] = useState(checkTokenIsAdmin);
  const [activeTab, setActiveTab] = useState("Email Server");
  const [loading, setLoading] = useState(false);
  const [showSmtpPassword, setShowSmtpPassword] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [discoveredSections, setDiscoveredSections] = useState([]);

  const [formData, setFormData] = useState({
    sender_email: "",
    sender_name: "",
    smtp_server: "",
    smtp_port: "587",
    smtp_username: "",
    smtp_password: "",
    exchange_rate_api_key: "",
  });

  const [trialRequests, setTrialRequests] = useState([]);
  const [loadingRequests, setLoadingRequests] = useState(false);
  const [approvedDates, setApprovedDates] = useState({});

  // Unlimited Trial State
  const [unlimitedUsers, setUnlimitedUsers] = useState([]);
  const [registeredUsers, setRegisteredUsers] = useState([]);
  const [loadingRegisteredUsers, setLoadingRegisteredUsers] = useState(false);
  const [userSearchQuery, setUserSearchQuery] = useState("");
  const [selectedUnlimitedUser, setSelectedUnlimitedUser] = useState(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [addingUnlimited, setAddingUnlimited] = useState(false);

  const systemCustom = useDocTypeCustomization(DOCTYPE_LABEL, {
    form: formData,
    setForm: setFormData,
  });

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
      if (moreMenuRef.current && !moreMenuRef.current.contains(event.target)) {
        setShowMoreMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchUnlimitedUsers = async () => {
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/admin/unlimited-trial-users`, {
        headers: { Authorization: `Bearer ${token}` },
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
        headers: { Authorization: `Bearer ${token}` },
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
    if (
      user.is_unlimited_trial ||
      unlimitedUsers.some((u) => u.email.toLowerCase() === user.email.toLowerCase())
    ) {
      const msg = `User "${user.email}" already has an active unlimited trial.`;
      window.alert(`Warning: ${msg}`, DOCTYPE_LABEL);
      setDropdownOpen(false);
      return;
    }
    setSelectedUnlimitedUser(user);
    setUserSearchQuery(user.email);
    setDropdownOpen(false);
  };

  const handleAddUnlimitedUser = async () => {
    if (!isAdmin) {
      window.alert("Only authorized Admin users can grant unlimited trial access.", DOCTYPE_LABEL);
      return;
    }

    const matchedUser =
      selectedUnlimitedUser ||
      registeredUsers.find(
        (u) => u.email.toLowerCase() === userSearchQuery.trim().toLowerCase()
      );

    if (!matchedUser) {
      window.alert("Please select a valid registered user email from the dropdown.", DOCTYPE_LABEL);
      return;
    }

    const cleanEmail = matchedUser.email.trim().toLowerCase();
    if (
      matchedUser.is_unlimited_trial ||
      unlimitedUsers.some((u) => u.email.toLowerCase() === cleanEmail)
    ) {
      window.alert(
        `Warning: User "${matchedUser.email}" already has an active unlimited trial.`,
        DOCTYPE_LABEL
      );
      return;
    }

    setAddingUnlimited(true);
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/admin/unlimited-trial-users`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ email: matchedUser.email }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        const expiryFormatted = data.user?.trial_ends_at
          ? formatDateDDMMYYYY(data.user.trial_ends_at)
          : "";
        const msg = expiryFormatted
          ? `365-day unlimited trial granted to ${matchedUser.email} (Expires: ${expiryFormatted}).`
          : `365-day unlimited trial granted to ${matchedUser.email}.`;
        window.alert(`Success: ${msg}`, DOCTYPE_LABEL);
        setSelectedUnlimitedUser(null);
        setUserSearchQuery("");
        setDropdownOpen(false);
        fetchUnlimitedUsers();
        fetchRegisteredUsers();
        fetchTrialRequests();
      } else {
        window.alert(data.detail || "Failed to grant unlimited trial.", DOCTYPE_LABEL);
      }
    } catch (err) {
      console.error(err);
      window.alert("Network error while granting unlimited trial.", DOCTYPE_LABEL);
    } finally {
      setAddingUnlimited(false);
    }
  };

  const confirmAction = async (
    message,
    { title = "Confirmation Required", isDestructive = true } = {}
  ) => {
    if (typeof window !== "undefined" && typeof window.crmConfirm === "function") {
      return await window.crmConfirm(message, {
        title,
        doctype: DOCTYPE_ID,
        isDestructive,
      });
    }
    if (typeof window !== "undefined" && typeof window.confirm === "function") {
      return window.confirm(message, DOCTYPE_ID);
    }
    return false;
  };

  const handleRemoveUnlimitedUser = async (userId, email) => {
    if (!isAdmin) {
      window.alert("Only authorized Admin users can revoke unlimited trial access.", DOCTYPE_LABEL);
      return;
    }
    const confirmed = await confirmAction(
      `Revoke unlimited trial access for ${email}? This will remove their 365-day unlimited trial.`,
      { title: "Confirm Deletion", isDestructive: true }
    );
    if (!confirmed) return;
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/admin/unlimited-trial-users/${userId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        window.alert(`Success: Unlimited trial revoked for ${email}.`, DOCTYPE_LABEL);
        fetchUnlimitedUsers();
        fetchRegisteredUsers();
      } else {
        const data = await res.json().catch(() => ({}));
        window.alert(data.detail || "Failed to revoke unlimited trial.", DOCTYPE_LABEL);
      }
    } catch (err) {
      console.error(err);
      window.alert("Network error while revoking unlimited trial.", DOCTYPE_LABEL);
    }
  };

  const fetchTrialRequests = async () => {
    setLoadingRequests(true);
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/admin/trial-extensions`, {
        headers: { Authorization: `Bearer ${token}` },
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
    if (!isAdmin) {
      window.alert("Only authorized Admin users can manage trial requests.", DOCTYPE_LABEL);
      return;
    }

    if (action !== "approve" && action !== "reject") {
      window.alert("Invalid action.", DOCTYPE_LABEL);
      return;
    }

    if (action === "approve" && customDate && customDate < todayISO) {
      window.alert("Warning: Selected trial expiry date cannot be in the past.", DOCTYPE_LABEL);
      return;
    }

    const confirmed = await confirmAction(
      action === "reject"
        ? "Are you sure you want to reject this trial extension request?"
        : customDate
          ? `Approve this trial extension request until ${formatDateDDMMYYYY(customDate)}?`
          : "Approve this trial extension request?",
      action === "reject"
        ? { title: "Confirm Rejection", isDestructive: true }
        : { title: "Confirm Approval", isDestructive: false }
    );
    if (!confirmed) return;

    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/admin/trial-extensions/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ action, approved_until: customDate || null }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        const msg =
          action === "approve" && data.trial_ends_at
            ? `Request approved. Trial expires on ${formatDateDDMMYYYY(data.trial_ends_at)}.`
            : `Request ${action}d successfully.`;
        window.alert(`Success: ${msg}`, DOCTYPE_LABEL);
        fetchTrialRequests();
      } else {
        window.alert(data.detail || "Failed to update request.", DOCTYPE_LABEL);
      }
    } catch (err) {
      console.error(err);
      window.alert("Network error while updating request.", DOCTYPE_LABEL);
    }
  };

  useEffect(() => {
    if (activeTab === "Trial Extensions" && isAdmin) {
      fetchTrialRequests();
      fetchUnlimitedUsers();
      fetchRegisteredUsers();
    }
  }, [activeTab, isAdmin]);

  useEffect(() => {
    const adminAllowed = checkTokenIsAdmin();
    setIsAdmin(adminAllowed);
    if (!adminAllowed) {
      window.alert(
        "Access Denied: Only Super Admins and Admins are allowed to access System Settings.",
        DOCTYPE_LABEL
      );
      navigate("/dashboard");
      return;
    }

    const fetchSettings = async () => {
      try {
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        const res = await fetch(`${API_BASE_URL}/system-settings`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setFormData({
            sender_email: data.sender_email || "",
            sender_name: data.sender_name || "",
            smtp_server: data.smtp_server || "",
            smtp_port:
              data.smtp_port !== null && data.smtp_port !== undefined && data.smtp_port !== 0
                ? String(data.smtp_port)
                : "",
            smtp_username: data.smtp_username || "",
            smtp_password: data.smtp_password || "",
            exchange_rate_api_key: data.exchange_rate_api_key || "",
          });
        }
      } catch (err) {
        console.error("Failed to fetch settings", err);
      }
    };
    fetchSettings();
  }, [navigate]);

  const handleSave = async () => {
    const portStr = String(formData.smtp_port ?? "").trim();
    if (!portStr) {
      window.alert("Please enter an SMTP Port before saving.", DOCTYPE_LABEL);
      return;
    }

    setLoading(true);

    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/system-settings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...formData,
          smtp_port: parseInt(portStr, 10) || 587,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to save settings");
      }

      window.alert("System Settings Saved Successfully!", DOCTYPE_LABEL);
    } catch {
      window.alert("Failed to save settings. Please try again.", DOCTYPE_LABEL);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCustomize = () => {
    setShowMoreMenu(false);
    try {
      const root = document.querySelector(`[data-doctype="${DOCTYPE_ID}"]`);
      if (root) {
        setDiscoveredSections(discoverFormLayoutFromDOM(root) || []);
      }
    } catch {
      // Non-blocking
    }
    setShowCustomizeModal(true);
  };

  const isConfigured = Boolean(formData.smtp_server || formData.sender_email);

  return (
    <>
      <style>{pageCss}</style>
      <div
        className="clp-page clp-ss-page"
        data-native-customize-form="true"
        data-doctype={DOCTYPE_ID}
      >
        {/* Sticky Top Header */}
        <header className="clp-header">
          <div className="clp-header-left">
            <button
              type="button"
              className="uiverse-back-btn"
              onClick={() => navigate("/dashboard")}
              title="Go Back"
            >
              <div className="green-box">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 1024 1024"
                  className="back-arrow-icon"
                >
                  <path
                    d="M224 480h640a32 32 0 1 1 0 64H224a32 32 0 0 1 0-64z"
                    fill="#ffffff"
                  />
                  <path
                    d="m237.248 512 265.408 265.344a32 32 0 0 1-45.312 45.312l-288-288a32 32 0 0 1 0-45.312l288-288a32 32 0 1 1 45.312 45.312L237.248 512z"
                    fill="#ffffff"
                  />
                </svg>
              </div>
              <span className="btn-label">Go Back</span>
            </button>

            <div style={{ display: "flex", flexDirection: "column", gap: "2px", minWidth: 0 }}>
              <div className="clp-title-row">
                <h1 className="clp-title">{getDoctypeAlias(DOCTYPE_LABEL)}</h1>
                <span
                  className={`clp-status-pill clp-status-rect ${isConfigured ? "status-configured" : ""
                    }`}
                >
                  <span className="clp-status-dot" />
                  {isConfigured ? "Configured" : "Not Configured"}
                </span>
              </div>
            </div>
          </div>

          <div className="clp-header-actions">
            <div style={{ position: "relative" }} ref={moreMenuRef}>
              <button
                type="button"
                className="clp-more-menu-btn"
                onClick={() => setShowMoreMenu((prev) => !prev)}
                aria-label="More options"
                title="More Options"
              >
                <MoreVertical size={14} />
              </button>
              {showMoreMenu && (
                <div className="clp-more-dropdown-menu">
                  <div
                    role="button"
                    tabIndex={0}
                    className="clp-more-dropdown-item"
                    onClick={handleOpenCustomize}
                  >
                    <Settings size={14} />
                    <span>Customize Form</span>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              className="primary-btn-3d clp-save-btn-compact"
              onClick={handleSave}
              disabled={loading}
              title="Save System Settings"
            >
              <div className="button-outer">
                <div className="button-inner">
                  <span>
                    <Save size={13} strokeWidth={2.5} />
                    {loading ? "Saving..." : "Save"}
                  </span>
                </div>
              </div>
            </button>
          </div>
        </header>

        {/* Sub-Header Tabs */}
        <div className="ss-tabs-bar">
          <button
            type="button"
            className={`ss-tab-btn ${activeTab === "Email Server" ? "active" : ""}`}
            onClick={() => setActiveTab("Email Server")}
          >
            <Mail size={14} />
            <span>Email Server</span>
          </button>
          <button
            type="button"
            className={`ss-tab-btn ${activeTab === "Trial Extensions" ? "active" : ""}`}
            onClick={() => setActiveTab("Trial Extensions")}
          >
            <Clock size={14} />
            <span>Trial Extensions</span>
          </button>
        </div>

        {/* Main Scrollable Workspace */}
        <main className="clp-workspace">
          <div className="clp-container">
            <div className="clp-form-column">
              {activeTab === "Email Server" && (
                <section
                  id="sec-ss-smtp"
                  data-section="smtp_outgoing_mail_server"
                  className="clp-section-card"
                >
                  <div className="clp-section-header">
                    <div className="clp-section-header-left">
                      <div className="clp-section-number-badge">01</div>
                      <div className="clp-section-title-wrap">
                        <h2 className="clp-section-title">SMTP Outgoing Mail Server</h2>
                        <p className="clp-section-desc">
                          Configure system preferences and outgoing mail server credentials
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="clp-section-body">
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        handleSave();
                      }}
                    >
                      <div className="clp-grid-2">
                        <div className="clp-form-group">
                          <label className="clp-label">
                            <span>
                              Sender Email <span className="clp-required-star">*</span>
                            </span>
                          </label>
                          <input
                            type="email"
                            className="clp-input"
                            value={formData.sender_email}
                            disabled={false}
                            onChange={(e) =>
                              setFormData({ ...formData, sender_email: e.target.value })
                            }
                            placeholder="support@kylesolutions.com"
                          />
                        </div>

                        <div className="clp-form-group">
                          <label className="clp-label">
                            <span>
                              Sender Name <span className="clp-required-star">*</span>
                            </span>
                          </label>
                          <input
                            type="text"
                            className="clp-input"
                            value={formData.sender_name}
                            disabled={false}
                            onChange={(e) =>
                              setFormData({ ...formData, sender_name: e.target.value })
                            }
                            placeholder="Kyle Support"
                          />
                        </div>

                        <div className="clp-form-group">
                          <label className="clp-label">
                            <span>
                              SMTP Server <span className="clp-required-star">*</span>
                            </span>
                          </label>
                          <input
                            type="text"
                            className="clp-input"
                            value={formData.smtp_server}
                            disabled={false}
                            onChange={(e) =>
                              setFormData({ ...formData, smtp_server: e.target.value })
                            }
                            placeholder="smtp.yourdomain.com"
                          />
                        </div>

                        <div className="clp-form-group">
                          <label className="clp-label">
                            <span>
                              Port <span className="clp-required-star">*</span>
                            </span>
                          </label>
                          <input
                            type="text"
                            inputMode="numeric"
                            className="clp-input"
                            value={formData.smtp_port}
                            disabled={false}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                smtp_port: e.target.value.replace(/\D/g, ""),
                              })
                            }
                            placeholder="587, 465, 25"
                          />
                        </div>

                        <div className="clp-form-group">
                          <label className="clp-label">
                            <span>
                              SMTP Username <span className="clp-required-star">*</span>
                            </span>
                          </label>
                          <input
                            type="text"
                            className="clp-input"
                            value={formData.smtp_username}
                            disabled={false}
                            onChange={(e) =>
                              setFormData({ ...formData, smtp_username: e.target.value })
                            }
                            placeholder="your-email@domain.com"
                          />
                        </div>

                        <div className="clp-form-group">
                          <label className="clp-label">
                            <span>
                              SMTP Password / App Password{" "}
                              <span className="clp-required-star">*</span>
                            </span>
                          </label>
                          <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
                            <input
                              type={showSmtpPassword ? "text" : "password"}
                              className="clp-input"
                              value={formData.smtp_password}
                              disabled={false}
                              onChange={(e) =>
                                setFormData({ ...formData, smtp_password: e.target.value })
                              }
                              placeholder="Enter password"
                              style={{ paddingRight: "38px" }}
                            />
                            <button
                              type="button"
                              onClick={() => setShowSmtpPassword((p) => !p)}
                              style={{
                                position: "absolute",
                                right: "10px",
                                background: "none",
                                border: "none",
                                cursor: "pointer",
                                color: "var(--clp-text-muted)",
                                padding: 0,
                                display: "flex",
                                alignItems: "center",
                              }}
                              title={showSmtpPassword ? "Hide password" : "Show password"}
                            >
                              {showSmtpPassword ? <Eye size={16} /> : <EyeOff size={16} />}
                            </button>
                          </div>
                        </div>
                      </div>
                    </form>
                  </div>
                </section>
              )}

              {activeTab === "Trial Extensions" && (
                <>
                  {/* 01 PENDING TRIAL EXTENSIONS */}
                  <section
                    id="sec-ss-pending-trials"
                    data-section="pending_trial_extensions"
                    className="clp-section-card"
                  >
                    <div className="clp-section-header">
                      <div className="clp-section-header-left">
                        <div className="clp-section-number-badge">01</div>
                        <div className="clp-section-title-wrap">
                          <h2 className="clp-section-title">Pending Trial Extensions</h2>
                          <p className="clp-section-desc">
                            Review, approve, or reject user trial extension requests
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="clp-section-body">
                      {loadingRequests ? (
                        <div style={{ padding: "20px", color: "var(--clp-text-muted)" }}>
                          Loading requests...
                        </div>
                      ) : (
                        <div className="ss-table-wrap">
                          <table className="ss-table" style={{ minWidth: "700px" }}>
                            <thead>
                              <tr>
                                <th>User Email</th>
                                <th>Requested Days</th>
                                <th>Status</th>
                                <th>Request Date</th>
                                <th>Current Expiry Date</th>
                                <th>Actions</th>
                              </tr>
                            </thead>
                            <tbody>
                              {trialRequests.length === 0 ? (
                                <tr>
                                  <td
                                    colSpan="6"
                                    style={{
                                      padding: "24px",
                                      textAlign: "center",
                                      color: "var(--clp-text-muted)",
                                    }}
                                  >
                                    No requests found.
                                  </td>
                                </tr>
                              ) : (
                                trialRequests.map((req) => {
                                  const isExpired =
                                    req.trial_ends_at && new Date(req.trial_ends_at) < new Date();
                                  return (
                                    <tr key={req.id}>
                                      <td style={{ fontWeight: 600 }}>{req.user_email}</td>
                                      <td>{req.requested_days} days</td>
                                      <td>
                                        <span className={`ss-badge ${req.status}`}>
                                          {req.status.toUpperCase()}
                                        </span>
                                      </td>
                                      <td style={{ color: "var(--clp-text-secondary)" }}>
                                        {formatDateDDMMYYYY(req.created_at)}
                                      </td>
                                      <td>
                                        {req.is_unlimited_trial ? (
                                          <div>
                                            <span className="ss-badge unlimited">∞ Unlimited</span>
                                            {req.trial_ends_at && (
                                              <div
                                                style={{
                                                  fontSize: "12px",
                                                  color: "var(--clp-text-muted)",
                                                  marginTop: "3px",
                                                }}
                                              >
                                                {formatDateDDMMYYYY(req.trial_ends_at)}
                                              </div>
                                            )}
                                          </div>
                                        ) : req.trial_ends_at ? (
                                          <div>
                                            <span style={{ fontWeight: 600 }}>
                                              {formatDateDDMMYYYY(req.trial_ends_at)}
                                            </span>
                                            <span
                                              style={{
                                                marginLeft: "6px",
                                                fontSize: "11px",
                                                color: isExpired ? "#ef4444" : "#10b981",
                                                fontWeight: 600,
                                              }}
                                            >
                                              ({isExpired ? "Expired" : "Active"})
                                            </span>
                                          </div>
                                        ) : (
                                          <span
                                            style={{
                                              color: "var(--clp-text-muted)",
                                              fontStyle: "italic",
                                            }}
                                          >
                                            Not Set
                                          </span>
                                        )}
                                      </td>
                                      <td>
                                        {req.status === "pending" && isAdmin && (
                                          <div className="ss-date-actions">
                                            <input
                                              type="date"
                                              className="clp-input"
                                              style={{
                                                width: "145px",
                                                height: "30px",
                                                padding: "0 8px",
                                                fontSize: "12px",
                                              }}
                                              min={todayISO}
                                              value={approvedDates[req.id] || ""}
                                              onChange={(e) =>
                                                setApprovedDates((prev) => ({
                                                  ...prev,
                                                  [req.id]: e.target.value,
                                                }))
                                              }
                                              aria-label="Trial expiry date"
                                              title="Select trial expiry date (optional — defaults to +requested days)"
                                            />
                                            <button
                                              type="button"
                                              className="ss-btn-approve"
                                              onClick={() =>
                                                handleActionRequest(
                                                  req.id,
                                                  "approve",
                                                  approvedDates[req.id]
                                                )
                                              }
                                            >
                                              Approve
                                            </button>
                                            <button
                                              type="button"
                                              className="ss-btn-reject"
                                              onClick={() => handleActionRequest(req.id, "reject")}
                                            >
                                              Reject
                                            </button>
                                          </div>
                                        )}
                                        {req.status === "approved" && (
                                          <span
                                            style={{
                                              fontSize: "12px",
                                              color: "var(--clp-text-muted)",
                                              fontStyle: "italic",
                                            }}
                                          >
                                            {isExpired ? "Expired" : "Approved (Locked)"}
                                          </span>
                                        )}
                                        {req.status === "rejected" && (
                                          <span
                                            style={{
                                              fontSize: "12px",
                                              color: "var(--clp-text-muted)",
                                              fontStyle: "italic",
                                            }}
                                          >
                                            Rejected
                                          </span>
                                        )}
                                      </td>
                                    </tr>
                                  );
                                })
                              )}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  </section>

                  {/* 02 UNLIMITED TRIAL WHITELIST */}
                  <section
                    id="sec-ss-unlimited-trial"
                    data-section="unlimited_trial_whitelist"
                    className="clp-section-card"
                    style={{ position: "relative", zIndex: 20, overflow: "visible" }}
                  >
                    <div
                      className="clp-section-header"
                      style={{ justifyContent: "space-between", gap: "12px", flexWrap: "wrap" }}
                    >
                      <div className="clp-section-header-left">
                        <div className="clp-section-number-badge">02</div>
                        <div className="clp-section-title-wrap">
                          <h2 className="clp-section-title">Unlimited Trial (Never Expiring)</h2>
                          <p className="clp-section-desc">
                            Select a registered user to grant a 365-day unlimited trial period from today.
                          </p>
                        </div>
                      </div>

                      {isAdmin && (
                        <div className="ss-trial-controls">
                          <div className="ss-user-dropdown" ref={dropdownRef}>
                            <div className="ss-user-dropdown-trigger">
                              <input
                                type="text"
                                className="clp-input"
                                placeholder={
                                  loadingRegisteredUsers
                                    ? "Loading registered users..."
                                    : "Search & select user email..."
                                }
                                value={userSearchQuery}
                                onFocus={() => setDropdownOpen(true)}
                                onChange={(e) => {
                                  setUserSearchQuery(e.target.value);
                                  setSelectedUnlimitedUser(null);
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
                                    setDropdownOpen(true);
                                  }}
                                  style={{
                                    position: "absolute",
                                    right: "8px",
                                    background: "none",
                                    border: "none",
                                    color: "var(--clp-text-muted)",
                                    cursor: "pointer",
                                    display: "flex",
                                    alignItems: "center",
                                  }}
                                  title="Clear selection"
                                >
                                  <X size={14} />
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setDropdownOpen((prev) => !prev)}
                                  style={{
                                    position: "absolute",
                                    right: "8px",
                                    background: "none",
                                    border: "none",
                                    color: "var(--clp-text-muted)",
                                    cursor: "pointer",
                                    display: "flex",
                                    alignItems: "center",
                                  }}
                                >
                                  <ChevronDown
                                    size={15}
                                    style={{
                                      transform: dropdownOpen ? "rotate(180deg)" : "none",
                                      transition: "transform 0.15s ease",
                                    }}
                                  />
                                </button>
                              )}
                            </div>

                            {dropdownOpen && (
                              <div className="ss-user-dropdown-menu">
                                {(() => {
                                  const q = userSearchQuery.trim().toLowerCase();
                                  const filtered = registeredUsers.filter((u) => {
                                    if (!q) return true;
                                    const fullName = `${u.first_name || ""} ${u.last_name || ""}`.toLowerCase();
                                    return (
                                      u.email.toLowerCase().includes(q) || fullName.includes(q)
                                    );
                                  });
                                  if (filtered.length === 0) {
                                    return (
                                      <div
                                        style={{
                                          padding: "12px",
                                          textAlign: "center",
                                          fontSize: "12px",
                                          color: "var(--clp-text-muted)",
                                        }}
                                      >
                                        {loadingRegisteredUsers
                                          ? "Loading users..."
                                          : "No matching registered users found."}
                                      </div>
                                    );
                                  }
                                  return filtered.map((u) => {
                                    const alreadyUnlimited =
                                      u.is_unlimited_trial ||
                                      unlimitedUsers.some(
                                        (uu) => uu.email.toLowerCase() === u.email.toLowerCase()
                                      );
                                    return (
                                      <div
                                        key={u.id}
                                        className={`ss-user-dropdown-item${alreadyUnlimited ? " disabled" : ""
                                          }`}
                                        onClick={() => handleSelectRegisteredUser(u)}
                                      >
                                        <div style={{ overflow: "hidden", textOverflow: "ellipsis" }}>
                                          <div
                                            style={{
                                              fontWeight: 600,
                                              whiteSpace: "nowrap",
                                              overflow: "hidden",
                                              textOverflow: "ellipsis",
                                            }}
                                          >
                                            {u.email}
                                          </div>
                                          {(u.first_name || u.last_name) && (
                                            <div
                                              style={{
                                                fontSize: "11px",
                                                color: "var(--clp-text-muted)",
                                              }}
                                            >
                                              {`${u.first_name || ""} ${u.last_name || ""}`.trim()}{" "}
                                              • {u.role || "user"}
                                            </div>
                                          )}
                                        </div>
                                        {alreadyUnlimited && (
                                          <span className="ss-badge unlimited">Unlimited</span>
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
                            className="primary-btn-3d clp-save-btn-compact"
                            onClick={handleAddUnlimitedUser}
                            disabled={addingUnlimited}
                          >
                            <div className="button-outer">
                              <div className="button-inner">
                                <span>
                                  <Plus size={13} strokeWidth={2.5} />
                                  {addingUnlimited ? "Granting..." : "Grant Unlimited Trial"}
                                </span>
                              </div>
                            </div>
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="clp-section-body">
                      <div className="ss-table-wrap">
                        {unlimitedUsers.length === 0 ? (
                          <div
                            style={{
                              textAlign: "center",
                              padding: "24px",
                              color: "var(--clp-text-muted)",
                              fontSize: "13px",
                            }}
                          >
                            No users on unlimited trial yet. Select a user above to grant a 365-day trial.
                          </div>
                        ) : (
                          <table className="ss-table" style={{ minWidth: "560px" }}>
                            <thead>
                              <tr>
                                <th>User</th>
                                <th>Role</th>
                                <th>Status</th>
                                <th>Expiry Date (365 Days)</th>
                                <th style={{ textAlign: "right" }}>Action</th>
                              </tr>
                            </thead>
                            <tbody>
                              {unlimitedUsers.map((u) => (
                                <tr key={u.id}>
                                  <td style={{ fontWeight: 500 }}>
                                    {u.email}{" "}
                                    {u.first_name
                                      ? `(${u.first_name} ${u.last_name || ""})`
                                      : ""}
                                  </td>
                                  <td style={{ color: "var(--clp-text-secondary)" }}>{u.role}</td>
                                  <td>
                                    <span className="ss-badge unlimited">∞ 365-Day Unlimited</span>
                                  </td>
                                  <td style={{ fontWeight: 500 }}>
                                    {u.trial_ends_at ? formatDateDDMMYYYY(u.trial_ends_at) : "N/A"}
                                  </td>
                                  <td style={{ textAlign: "right" }}>
                                    {isAdmin && (
                                      <button
                                        type="button"
                                        className="ss-btn-revoke"
                                        onClick={() => handleRemoveUnlimitedUser(u.id, u.email)}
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
                  </section>
                </>
              )}
            </div>
          </div>
        </main>
      </div>

      <CustomizeFormModal
        isOpen={showCustomizeModal}
        onClose={() => setShowCustomizeModal(false)}
        doctype={DOCTYPE_LABEL}
        docType={DOCTYPE_LABEL}
        discoveredSections={discoveredSections}
        onSave={() => systemCustom?.refresh?.()}
        onSaveCustomization={() => systemCustom?.refresh?.()}
      />
    </>
  );
};

export default SystemSettings;
