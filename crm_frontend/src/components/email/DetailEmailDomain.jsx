import "../../styles/clp-theme.css";
import React, { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import {
  ChevronDown,
  ChevronRight,
  MoreVertical,
  AlertCircle,
  RotateCcw,
  CheckCircle2,
  Save,
  XCircle,
  Settings,
  Trash2,
  Plus,
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import RecordSidebar from "../common/RecordSidebar";
import ActivityLog from "../common/ActivityLog";
import CustomizeFormModal from "../CustomizeFormModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";

const DOCTYPE_ID = "EmailDomain";
const DOCTYPE_LABEL = "Email Domain";

function EmailDomainSwitch({
  checked = false,
  onChange,
  activeText = "Active",
  inactiveText = "Inactive",
  disabled = false,
  name,
  id,
}) {
  const isChecked = Boolean(checked);
  return (
    <div
      className="lead-switch-control-wrap"
      style={{ opacity: disabled ? 0.6 : 1, pointerEvents: disabled ? "none" : "auto" }}
    >
      <span
        className={`lead-switch-state-label ${isChecked ? "is-active" : ""}`}
        onClick={() => !disabled && !isChecked && onChange?.(true)}
      >
        {activeText}
      </span>
      <label className="lead-switch-btn" title={isChecked ? activeText : inactiveText}>
        <input
          id={id || name}
          type="checkbox"
          className="lead-switch-input"
          name={name}
          checked={isChecked}
          onChange={(e) => onChange?.(e.target.checked)}
          disabled={disabled}
        />
        <span className="lead-switch-track">
          <span className="lead-switch-icon lead-switch-icon-check" aria-hidden="true">
            <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
          </span>
          <span className="lead-switch-icon lead-switch-icon-cross" aria-hidden="true">
            <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </span>
          <span className="lead-switch-thumb">
            <span className="lead-switch-grip">
              <span />
              <span />
              <span />
            </span>
          </span>
        </span>
      </label>
      <span
        className={`lead-switch-state-label ${!isChecked ? "is-active" : ""}`}
        onClick={() => !disabled && isChecked && onChange?.(false)}
      >
        {inactiveText}
      </span>
    </div>
  );
}

const css = `
  .ed-detail-shell {
    height: 100%;
    min-height: 100%;
    display: flex;
    flex-direction: column;
    background: var(--clp-bg);
    color: var(--clp-text-primary);
    font-family: var(--clp-font-family);
    overflow: hidden;
  }
  .ed-detail-shell .clp-input,
  .ed-detail-shell .clp-select {
    height: 38px !important;
    padding: 0 12px !important;
    border-radius: 7px !important;
    font-size: 13px !important;
  }
  .ed-detail-shell .clp-label {
    font-size: 12px !important;
    font-weight: 600 !important;
    color: var(--clp-text-secondary) !important;
    letter-spacing: 0.01em !important;
    text-transform: none !important;
  }
  .ed-detail-shell .clp-header-status-btn {
    height: 30px;
    min-width: 90px;
    padding: 0 11px;
    border-radius: 7px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    font-size: 11.5px;
    font-weight: 700;
    border: 1px solid var(--clp-border);
    cursor: default;
    white-space: nowrap;
    flex-shrink: 0;
  }
  .ed-detail-shell .clp-header-status-btn.status-imap {
    background: #dbeafe;
    color: #1d4ed8;
    border-color: #93c5fd;
  }
  .ed-detail-shell .clp-header-status-btn.status-pop {
    background: #f1f5f9;
    color: #475569;
    border-color: #cbd5e1;
  }
  [data-theme="dark"] .ed-detail-shell .clp-header-status-btn.status-imap,
  html[data-theme="dark"] .ed-detail-shell .clp-header-status-btn.status-imap {
    background: rgba(59, 130, 246, 0.18);
    color: #60a5fa;
    border-color: rgba(59, 130, 246, 0.35);
  }
  [data-theme="dark"] .ed-detail-shell .clp-header-status-btn.status-pop,
  html[data-theme="dark"] .ed-detail-shell .clp-header-status-btn.status-pop {
    background: rgba(148, 163, 184, 0.14);
    color: #cbd5e1;
    border-color: rgba(148, 163, 184, 0.25);
  }
  .ed-detail-shell .clp-btn-action {
    height: 32px;
    padding: 0 12px;
    border-radius: 7px;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    font-family: var(--clp-font-family);
    display: inline-flex;
    align-items: center;
    gap: 5px;
    transition: all 0.15s ease;
    border: 1px solid var(--clp-border);
    background: var(--clp-card-bg);
    color: var(--clp-text-primary);
  }
  .ed-detail-shell .clp-btn-cancel {
    background: #fef2f2;
    color: #dc2626;
    border: 1px solid #fecaca;
  }
  .ed-detail-shell .clp-btn-cancel:hover:not(:disabled) {
    background: #ef4444;
    color: #ffffff;
    border-color: #ef4444;
    box-shadow: 0 2px 8px rgba(239, 68, 68, 0.25);
  }
  [data-theme="dark"] .ed-detail-shell .clp-btn-cancel,
  html[data-theme="dark"] .ed-detail-shell .clp-btn-cancel {
    background: rgba(239, 68, 68, 0.14);
    color: #f87171;
    border: 1px solid rgba(239, 68, 68, 0.3);
  }
  [data-theme="dark"] .ed-detail-shell .clp-btn-cancel:hover:not(:disabled),
  html[data-theme="dark"] .ed-detail-shell .clp-btn-cancel:hover:not(:disabled) {
    background: #ef4444;
    color: #ffffff;
    border-color: #ef4444;
  }
  .ed-detail-shell .clp-btn-action:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  .ed-body-wrap {
    flex: 1;
    min-height: 0;
    display: flex;
    overflow: hidden;
  }
  .ed-main-col {
    flex: 1;
    min-width: 0;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
  }
  .ed-tabs-row {
    display: flex;
    gap: 24px;
    padding: 0 24px;
    border-bottom: 1px solid var(--clp-border);
    background: var(--clp-card-bg);
    flex-shrink: 0;
  }
  .ed-tab-item {
    padding: 12px 2px;
    font-size: 13px;
    font-weight: 500;
    color: var(--clp-text-secondary);
    cursor: pointer;
    border-bottom: 2px solid transparent;
    transition: all 0.15s;
    background: transparent;
    border-top: none;
    border-left: none;
    border-right: none;
    font-family: var(--clp-font-family);
  }
  .ed-tab-item.active {
    color: var(--clp-primary);
    border-bottom-color: var(--clp-primary);
    font-weight: 600;
  }
  .ed-form-content {
    padding: 20px 24px;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
  .ed-card {
    background: var(--clp-card-bg);
    border: 1px solid var(--clp-border);
    border-radius: 12px;
    box-shadow: var(--clp-card-shadow);
    overflow: hidden;
  }
  .ed-card-header {
    padding: 13px 20px;
    background: var(--clp-card-subtle);
    border-bottom: 1px solid var(--clp-border-subtle);
    display: flex;
    align-items: center;
    justify-content: space-between;
    cursor: pointer;
    user-select: none;
  }
  .ed-card-title-group {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .ed-card-title {
    margin: 0;
    font-size: 13.5px;
    font-weight: 700;
    color: var(--clp-text-primary);
  }
  .ed-card-body {
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
  .ed-two-col {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16px 20px;
  }
  .ed-fg {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .ed-subcol {
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  .ed-switch-field {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .ed-switch-label {
    font-size: 12.5px;
    font-weight: 600;
    color: var(--clp-text-primary);
  }
  .ed-helper-text {
    font-size: 11.5px;
    color: var(--clp-text-muted);
    line-height: 1.4;
    display: block;
  }
  .ed-sidebar {
    width: 300px;
    flex-shrink: 0;
    background: var(--clp-card-bg);
    border-left: 1px solid var(--clp-border);
    overflow-y: auto;
    display: flex;
    flex-direction: column;
  }
  .ed-sidebar::-webkit-scrollbar { width: 5px; }
  .ed-sidebar::-webkit-scrollbar-thumb {
    background: var(--clp-border);
    border-radius: 10px;
  }
  .ed-avatar-block {
    padding: 20px 18px;
    border-bottom: 1px solid var(--clp-border-subtle);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
  }
  .ed-avatar-circle {
    width: 68px;
    height: 68px;
    border-radius: 16px;
    background: var(--clp-primary);
    color: #ffffff;
    font-size: 24px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .ed-avatar-name {
    font-size: 14px;
    font-weight: 700;
    color: var(--clp-text-primary);
    text-align: center;
    word-break: break-word;
  }
  .ed-activity-wrap {
    padding: 0 16px 20px;
    border-top: 1px solid var(--clp-border-subtle);
  }
  .ed-footer {
    height: 40px;
    padding: 0 24px;
    border-top: 1px solid var(--clp-border);
    background: var(--clp-card-bg);
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 12px;
    color: var(--clp-text-muted);
    flex-shrink: 0;
  }
  .lead-switch-control-wrap {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    margin-top: 2px;
    user-select: none;
    flex-shrink: 0;
  }
  .lead-switch-state-label {
    font-size: 11px;
    font-weight: 500;
    color: #94a3b8;
    transition: color 0.2s ease, font-weight 0.2s ease;
    cursor: pointer;
    letter-spacing: -0.2px;
  }
  .lead-switch-state-label.is-active {
    color: var(--clp-text-primary);
    font-weight: 600;
  }
  .lead-switch-btn {
    position: relative;
    display: inline-block;
    cursor: pointer;
    margin: 0;
    padding: 0;
    line-height: 0;
  }
  .lead-switch-input {
    position: absolute;
    opacity: 0;
    width: 0;
    height: 0;
    pointer-events: none;
  }
  .lead-switch-track {
    display: block;
    width: 38px;
    height: 20px;
    background: #e2e8f0;
    border: 1.2px solid #cbd5e1;
    border-radius: 6px;
    position: relative;
    cursor: pointer;
    transition: background 0.22s ease, border-color 0.22s ease, box-shadow 0.22s ease;
    box-shadow: inset 0 1px 2px rgba(0,0,0,0.05);
    box-sizing: border-box;
  }
  [data-theme="dark"] .lead-switch-track,
  html[data-theme="dark"] .lead-switch-track {
    background: #1e293b;
    border-color: #334155;
  }
  .lead-switch-input:checked + .lead-switch-track {
    background: #16a34a;
    border-color: #15803d;
    box-shadow: 0 1.5px 5px rgba(22, 163, 74, 0.28);
  }
  .lead-switch-icon {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    display: flex;
    align-items: center;
    justify-content: center;
    pointer-events: none;
    transition: opacity 0.18s ease, transform 0.18s ease;
  }
  .lead-switch-icon-check {
    left: 4.5px;
    opacity: 0;
    transform: translateY(-50%) scale(0.65);
  }
  .lead-switch-icon-cross {
    right: 4.5px;
    opacity: 1;
    transform: translateY(-50%) scale(1);
  }
  .lead-switch-input:checked + .lead-switch-track .lead-switch-icon-check {
    opacity: 1;
    transform: translateY(-50%) scale(1);
  }
  .lead-switch-input:checked + .lead-switch-track .lead-switch-icon-cross {
    opacity: 0;
    transform: translateY(-50%) scale(0.65);
  }
  .lead-switch-thumb {
    position: absolute;
    top: 1px;
    left: 1.5px;
    width: 16px;
    height: 16px;
    background: #ffffff;
    border-radius: 4.5px;
    box-shadow: 0 1px 2px rgba(0,0,0,0.18), 0 0.5px 1px rgba(0,0,0,0.08);
    transition: transform 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    display: flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
  }
  .lead-switch-input:checked + .lead-switch-track .lead-switch-thumb {
    transform: translateX(17.5px);
  }
  .lead-switch-grip {
    display: flex;
    align-items: center;
    gap: 1.5px;
    pointer-events: none;
  }
  .lead-switch-grip span {
    display: block;
    width: 1.2px;
    height: 7.5px;
    background: #cbd5e1;
    border-radius: 1px;
  }
  .lead-switch-input:checked + .lead-switch-track .lead-switch-grip span {
    background: #94a3b8;
  }
  @media (max-width: 960px) {
    .ed-body-wrap { flex-direction: column; overflow-y: auto; }
    .ed-sidebar { width: 100%; border-left: none; border-top: 1px solid var(--clp-border); }
    .ed-two-col { grid-template-columns: 1fr; }
  }
`;

const DetailEmailDomain = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const moreMenuRef = useRef(null);

  const [domainRecord, setDomainRecord] = useState(null);
  const [formData, setFormData] = useState({
    domain_name: "",
    incoming_server: "",
    incoming_port: "",
    use_imap: false,
    attachment_limit: "25",
    incoming_use_ssl: false,
    use_starttls: false,
    outgoing_server: "",
    outgoing_port: "",
    use_tls: false,
    outgoing_use_ssl: false,
    append_emails_to_sent_folder: false,
    sent_folder_name: "Sent",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("Details");
  const [collapsedCards, setCollapsedCards] = useState({
    info: false,
    incoming: false,
    outgoing: false,
  });
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [discoveredSections, setDiscoveredSections] = useState([]);

  const [assignedTo, setAssignedTo] = useState("");
  const [tags, setTags] = useState([]);
  const [ownerOptions, setOwnerOptions] = useState([]);
  const [pendingAttachments, setPendingAttachments] = useState([]);
  const [sidebarRefresh, setSidebarRefresh] = useState(0);
  const [activityRefreshKey, setActivityRefreshKey] = useState(0);

  const [workflowStage, setWorkflowStage] = useState(() => {
    try {
      const saved = sessionStorage.getItem(`ed_workflow_stage_${id}`);
      return saved === "submit" || saved === "save" || saved === "cancel" ? saved : "amend";
    } catch {
      return "amend";
    }
  });

  const isEditing = workflowStage === "submit" || workflowStage === "save";

  const domainCustom = useDocTypeCustomization(DOCTYPE_LABEL, {
    form: formData,
    setForm: setFormData,
  });

  const fetchDomainDetails = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError("");
    try {
      const response = await axios.get(`${API_BASE_URL}/email-domains/${id}`);
      setDomainRecord(response.data);
      setFormData((prev) => ({ ...prev, ...response.data }));
      setSidebarRefresh((r) => r + 1);
    } catch (err) {
      console.error("Error fetching domain details:", err);
      const msg = "Error fetching domain details";
      setError(msg);
      window.alert(msg, DOCTYPE_ID);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchDomainDetails();
    try {
      const token = localStorage.getItem("token") || localStorage.getItem("access_token");
      axios
        .get(`${API_BASE_URL}/users`, { headers: token ? { Authorization: `Bearer ${token}` } : {} })
        .then((res) => {
          const raw = Array.isArray(res.data)
            ? res.data
            : res.data?.users || res.data?.data || [];
          setOwnerOptions(raw);
        })
        .catch(() => { });
    } catch {
      // Non-blocking
    }
  }, [fetchDomainDetails]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setShowMoreMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleCard = (key) => {
    setCollapsedCards((prev) => ({ ...prev, [key]: !prev[key] }));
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

  const handleChange = (e) => {
    if (!isEditing) return;
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSwitchChange = (name, val) => {
    if (!isEditing) return;
    handleChange({ target: { name, type: "checkbox", checked: val } });
  };

  const handleAmendStage = () => {
    setWorkflowStage("submit");
    try {
      sessionStorage.setItem(`ed_workflow_stage_${id}`, "submit");
    } catch {
      // Non-blocking
    }
    window.alert("Email Domain Amended! Make your changes and click Submit.", DOCTYPE_ID);
  };

  const handleWorkflowUpdate = async (targetStage) => {
    setError("");
    if (!formData.domain_name) {
      const msg = "Domain name is required";
      setError(msg);
      window.alert(msg, DOCTYPE_ID);
      return;
    }

    setSaving(true);
    try {
      const response = await axios.put(`${API_BASE_URL}/email-domains/${id}`, formData);
      setDomainRecord(response.data);
      setFormData((prev) => ({ ...prev, ...response.data }));

      try {
        const token = localStorage.getItem("token") || localStorage.getItem("access_token");
        await axios.post(
          `${API_BASE_URL}/activity-log`,
          {
            doctype: DOCTYPE_LABEL,
            doc_id: String(id),
            action: targetStage === "submit" ? "Submitted" : "Updated",
            details: `${targetStage === "submit" ? "Submitted" : "Saved"} email domain "${formData.domain_name
              }"`,
          },
          { headers: token ? { Authorization: `Bearer ${token}` } : {} }
        );
        setActivityRefreshKey((k) => k + 1);
      } catch {
        // Non-blocking
      }

      if (targetStage === "submit") {
        setWorkflowStage("save");
        try {
          sessionStorage.setItem(`ed_workflow_stage_${id}`, "save");
        } catch {
          // Non-blocking
        }
        window.alert("Email Domain Submitted! Click Save to finalize.", DOCTYPE_ID);
      } else {
        setWorkflowStage("cancel");
        try {
          sessionStorage.setItem(`ed_workflow_stage_${id}`, "cancel");
        } catch {
          // Non-blocking
        }
        window.alert("Email Domain Saved Successfully!", DOCTYPE_ID);
      }
    } catch (err) {
      console.error("Error saving domain:", err);
      const msg = err.response?.data?.detail || "Error saving domain";
      setError(msg);
      window.alert(msg, DOCTYPE_ID);
    } finally {
      setSaving(false);
    }
  };

  const handleCancelStage = async () => {
    setWorkflowStage("amend");
    try {
      sessionStorage.removeItem(`ed_workflow_stage_${id}`);
    } catch {
      // Non-blocking
    }
    try {
      const token = localStorage.getItem("token") || localStorage.getItem("access_token");
      await axios.post(
        `${API_BASE_URL}/activity-log`,
        {
          doctype: DOCTYPE_LABEL,
          doc_id: String(id),
          action: "Cancelled",
          details: `Cancelled email domain "${formData.domain_name}"`,
        },
        { headers: token ? { Authorization: `Bearer ${token}` } : {} }
      );
      setActivityRefreshKey((k) => k + 1);
    } catch {
      // Non-blocking
    }
    window.alert("Email Domain Cancelled! Click Amend to edit again.", DOCTYPE_ID);
  };

  const handleDelete = async () => {
    setShowMoreMenu(false);
    if (!(await window.confirm("Are you sure you want to delete this email domain?", DOCTYPE_ID))) {
      return;
    }
    try {
      await axios.delete(`${API_BASE_URL}/email-domains/${id}`);
      window.alert("Email Domain Deleted Successfully!", DOCTYPE_ID);
      navigate("/email-domain");
    } catch (err) {
      console.error("Error deleting domain:", err);
      const msg = err.response?.data?.detail || "Error deleting domain";
      setError(msg);
      window.alert(msg, DOCTYPE_ID);
    }
  };

  const displayTitle = formData.domain_name || domainRecord?.domain_name || "Email Domain";
  const initials = String(displayTitle).trim().slice(0, 2).toUpperCase() || "ED";

  if (loading) {
    return (
      <>
        <style>{css}</style>
        <div className="clp-page clp-page--detail ed-detail-shell" data-doctype={DOCTYPE_ID}>
          <div
            style={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "var(--clp-text-muted)",
            }}
          >
            Loading email domain...
          </div>
        </div>
      </>
    );
  }

  if (!domainRecord) {
    return (
      <>
        <style>{css}</style>
        <div className="clp-page clp-page--detail ed-detail-shell" data-doctype={DOCTYPE_ID}>
          <div style={{ padding: 40, textAlign: "center", color: "#ef4444" }}>
            <AlertCircle size={16} style={{ verticalAlign: "middle", marginRight: 6 }} />
            {error || "Email Domain not found."}
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <style>{css}</style>
      <div
        className="clp-page clp-page--detail ed-detail-shell"
        data-native-customize-form="true"
        data-doctype={DOCTYPE_ID}
      >
        {/* Sticky Header */}
        <header className="clp-header">
          <div className="clp-header-left">
            <button
              type="button"
              className="uiverse-back-btn"
              onClick={() => navigate("/email-domain")}
              title="Go Back"
            >
              <div className="green-box">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" className="back-arrow-icon">
                  <path d="M224 480h640a32 32 0 1 1 0 64H224a32 32 0 0 1 0-64z" fill="#ffffff" />
                  <path d="m237.248 512 265.408 265.344a32 32 0 0 1-45.312 45.312l-288-288a32 32 0 0 1 0-45.312l288-288a32 32 0 1 1 45.312 45.312L237.248 512z" fill="#ffffff" />
                </svg>
              </div>
              <span className="btn-label">Go Back</span>
            </button>

            <div className="clp-header-avatar">{initials}</div>

            <div className="clp-lead-identity">
              <div className="clp-title-row">
                <h1 className="clp-lead-name" title={displayTitle}>
                  {displayTitle}
                </h1>
                <span
                  className={`clp-header-status-btn ${formData.use_imap ? "status-imap" : "status-pop"
                    }`}
                >
                  {formData.use_imap ? "IMAP" : "Standard"}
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
                  <div
                    role="button"
                    tabIndex={0}
                    className="clp-more-dropdown-item"
                    style={{ color: "#ef4444" }}
                    onClick={handleDelete}
                  >
                    <Trash2 size={14} />
                    <span>Delete Email Domain</span>
                  </div>
                </div>
              )}
            </div>

            {workflowStage === "amend" && (
              <button
                type="button"
                className="primary-btn-3d clp-save-btn-compact"
                onClick={handleAmendStage}
                disabled={saving}
                title="Amend Email Domain"
              >
                <div className="button-outer">
                  <div className="button-inner">
                    <span>
                      <RotateCcw size={13} strokeWidth={2.5} />
                      Amend
                    </span>
                  </div>
                </div>
              </button>
            )}

            {workflowStage === "submit" && (
              <button
                type="button"
                className="primary-btn-3d clp-save-btn-compact"
                onClick={() => handleWorkflowUpdate("submit")}
                disabled={saving}
                title="Submit Changes"
              >
                <div className="button-outer">
                  <div className="button-inner">
                    <span>
                      <CheckCircle2 size={13} strokeWidth={2.5} />
                      {saving ? "Submitting..." : "Submit"}
                    </span>
                  </div>
                </div>
              </button>
            )}

            {workflowStage === "save" && (
              <button
                type="button"
                className="primary-btn-3d clp-save-btn-compact"
                onClick={() => handleWorkflowUpdate("save")}
                disabled={saving}
                title="Save Email Domain"
              >
                <div className="button-outer">
                  <div className="button-inner">
                    <span>
                      <Save size={13} strokeWidth={2.5} />
                      {saving ? "Saving..." : "Save"}
                    </span>
                  </div>
                </div>
              </button>
            )}

            {workflowStage === "cancel" && (
              <button
                type="button"
                className="clp-btn-action clp-btn-cancel"
                onClick={handleCancelStage}
                disabled={saving}
                title="Cancel Email Domain"
              >
                <XCircle size={14} />
                <span>Cancel</span>
              </button>
            )}
          </div>
        </header>

        {/* Body & Right Sidebar */}
        <div className="ed-body-wrap">
          <div className="ed-main-col">
            <div className="ed-tabs-row">
              {["Details", "Connections", "Comments", "Activity"].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  className={`ed-tab-item ${activeTab === tab ? "active" : ""}`}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab}
                </button>
              ))}
            </div>

            {error && (
              <div
                className="clp-alert clp-alert-error"
                style={{
                  margin: "16px 24px 0",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <span style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
                  <AlertCircle size={16} />
                  {error}
                </span>
                <button
                  type="button"
                  onClick={() => setError("")}
                  style={{
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    color: "inherit",
                    fontWeight: 700,
                  }}
                >
                  ✕
                </button>
              </div>
            )}

            {activeTab === "Details" && (
              <div className="ed-form-content">
                {/* 01 Domain Information */}
                <div className="ed-card" data-section="domain_information">
                  <div className="ed-card-header" onClick={() => toggleCard("info")}>
                    <div className="ed-card-title-group">
                      <div className="clp-section-number-badge">01</div>
                      <h3 className="ed-card-title">Domain Information</h3>
                    </div>
                    {collapsedCards.info ? <ChevronRight size={16} /> : <ChevronDown size={16} />}
                  </div>

                  {!collapsedCards.info && (
                    <div className="ed-card-body">
                      <div className="ed-fg">
                        <label className="clp-label">
                          Domain Name <span className="clp-required-star">*</span>
                        </label>
                        <input
                          type="text"
                          name="domain_name"
                          className="clp-input"
                          value={formData.domain_name}
                          onChange={handleChange}
                          disabled={!isEditing}
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* 02 Incoming Settings */}
                <div className="ed-card" data-section="incoming_settings">
                  <div className="ed-card-header" onClick={() => toggleCard("incoming")}>
                    <div className="ed-card-title-group">
                      <div className="clp-section-number-badge">02</div>
                      <h3 className="ed-card-title">Incoming Settings</h3>
                    </div>
                    {collapsedCards.incoming ? (
                      <ChevronRight size={16} />
                    ) : (
                      <ChevronDown size={16} />
                    )}
                  </div>

                  {!collapsedCards.incoming && (
                    <div className="ed-card-body">
                      <div className="ed-two-col">
                        <div className="ed-fg">
                          <label className="clp-label">
                            Incoming Server <span className="clp-required-star">*</span>
                          </label>
                          <input
                            type="text"
                            name="incoming_server"
                            className="clp-input"
                            value={formData.incoming_server}
                            onChange={handleChange}
                            disabled={!isEditing}
                          />
                          <span className="ed-helper-text">
                            e.g. pop.gmail.com / imap.gmail.com
                          </span>
                        </div>

                        <div className="ed-fg">
                          <label className="clp-label">Port</label>
                          <input
                            type="text"
                            name="incoming_port"
                            className="clp-input"
                            value={formData.incoming_port}
                            onChange={handleChange}
                            disabled={!isEditing}
                          />
                          <span className="ed-helper-text">
                            If non-standard port (e.g. POP3: 995/110, IMAP: 993/143)
                          </span>
                        </div>

                        <div className="ed-subcol">
                          <div className="ed-switch-field">
                            <label className="ed-switch-label" htmlFor="ed_detail_use_imap">
                              Use IMAP
                            </label>
                            <EmailDomainSwitch
                              id="ed_detail_use_imap"
                              name="use_imap"
                              checked={formData.use_imap}
                              disabled={!isEditing}
                              onChange={(val) => handleSwitchChange("use_imap", val)}
                            />
                          </div>

                          <div className="ed-switch-field">
                            <label
                              className="ed-switch-label"
                              htmlFor="ed_detail_incoming_use_ssl"
                            >
                              Use SSL
                            </label>
                            <EmailDomainSwitch
                              id="ed_detail_incoming_use_ssl"
                              name="incoming_use_ssl"
                              checked={formData.incoming_use_ssl}
                              disabled={!isEditing}
                              onChange={(val) => handleSwitchChange("incoming_use_ssl", val)}
                            />
                          </div>

                          {formData.use_imap && (
                            <div className="ed-switch-field">
                              <label className="ed-switch-label" htmlFor="ed_detail_use_starttls">
                                Use STARTTLS
                              </label>
                              <EmailDomainSwitch
                                id="ed_detail_use_starttls"
                                name="use_starttls"
                                checked={formData.use_starttls}
                                disabled={!isEditing}
                                onChange={(val) => handleSwitchChange("use_starttls", val)}
                              />
                            </div>
                          )}
                        </div>

                        <div className="ed-fg">
                          <label className="clp-label">Attachment Limit (MB)</label>
                          <input
                            type="text"
                            name="attachment_limit"
                            className="clp-input"
                            value={formData.attachment_limit}
                            onChange={handleChange}
                            disabled={!isEditing}
                          />
                          <span className="ed-helper-text">
                            Ignore attachments over this size
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* 03 Outgoing Settings */}
                <div className="ed-card" data-section="outgoing_settings">
                  <div className="ed-card-header" onClick={() => toggleCard("outgoing")}>
                    <div className="ed-card-title-group">
                      <div className="clp-section-number-badge">03</div>
                      <h3 className="ed-card-title">Outgoing Settings</h3>
                    </div>
                    {collapsedCards.outgoing ? (
                      <ChevronRight size={16} />
                    ) : (
                      <ChevronDown size={16} />
                    )}
                  </div>

                  {!collapsedCards.outgoing && (
                    <div className="ed-card-body">
                      <div className="ed-two-col">
                        <div className="ed-fg">
                          <label className="clp-label">
                            Outgoing Server <span className="clp-required-star">*</span>
                          </label>
                          <input
                            type="text"
                            name="outgoing_server"
                            className="clp-input"
                            value={formData.outgoing_server}
                            onChange={handleChange}
                            disabled={!isEditing}
                          />
                          <span className="ed-helper-text">e.g. smtp.gmail.com</span>
                        </div>

                        <div className="ed-fg">
                          <label className="clp-label">Port</label>
                          <input
                            type="text"
                            name="outgoing_port"
                            className="clp-input"
                            value={formData.outgoing_port}
                            onChange={handleChange}
                            disabled={!isEditing}
                          />
                          <span className="ed-helper-text">If non-standard port (e.g. 587)</span>
                        </div>

                        <div className="ed-subcol">
                          <div className="ed-switch-field">
                            <label className="ed-switch-label" htmlFor="ed_detail_use_tls">
                              Use TLS
                            </label>
                            <EmailDomainSwitch
                              id="ed_detail_use_tls"
                              name="use_tls"
                              checked={formData.use_tls}
                              disabled={!isEditing}
                              onChange={(val) => handleSwitchChange("use_tls", val)}
                            />
                          </div>

                          <div className="ed-switch-field">
                            <label
                              className="ed-switch-label"
                              htmlFor="ed_detail_outgoing_use_ssl"
                            >
                              Use SSL
                            </label>
                            <EmailDomainSwitch
                              id="ed_detail_outgoing_use_ssl"
                              name="outgoing_use_ssl"
                              checked={formData.outgoing_use_ssl}
                              disabled={!isEditing}
                              onChange={(val) => handleSwitchChange("outgoing_use_ssl", val)}
                            />
                          </div>
                        </div>

                        <div className="ed-subcol">
                          {formData.use_imap && (
                            <>
                              <div className="ed-switch-field">
                                <label
                                  className="ed-switch-label"
                                  htmlFor="ed_detail_append_sent"
                                >
                                  Append Emails to Sent Folder
                                </label>
                                <EmailDomainSwitch
                                  id="ed_detail_append_sent"
                                  name="append_emails_to_sent_folder"
                                  checked={formData.append_emails_to_sent_folder}
                                  disabled={!isEditing}
                                  onChange={(val) =>
                                    handleSwitchChange("append_emails_to_sent_folder", val)
                                  }
                                />
                              </div>

                              {formData.append_emails_to_sent_folder && (
                                <div className="ed-fg">
                                  <label className="clp-label">Sent Folder Name</label>
                                  <input
                                    type="text"
                                    name="sent_folder_name"
                                    className="clp-input"
                                    value={formData.sent_folder_name || ""}
                                    onChange={handleChange}
                                    disabled={!isEditing}
                                  />
                                  <span className="ed-helper-text">
                                    Some mailboxes require a different Sent Folder Name e.g.
                                    &quot;INBOX.Sent&quot;
                                  </span>
                                </div>
                              )}
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === "Connections" && (
              <div className="ed-form-content">
                <div className="ed-card">
                  <div className="ed-card-body">
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
                        gap: 12,
                      }}
                    >
                      {["Email Account", "Communication"].map((conn) => (
                        <div
                          key={conn}
                          style={{
                            border: "1px solid var(--clp-border)",
                            borderRadius: 10,
                            padding: "12px 16px",
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            background: "var(--clp-card-subtle)",
                          }}
                        >
                          <span style={{ fontSize: "13px", fontWeight: 500 }}>{conn}</span>
                          <Plus size={16} style={{ color: "var(--clp-text-muted)" }} />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "Comments" && (
              <div className="ed-form-content">
                <div className="ed-card">
                  <div className="ed-card-body">
                    <textarea
                      className="clp-input"
                      rows={3}
                      placeholder="Write a comment..."
                      style={{ height: "auto", padding: "10px 12px" }}
                    />
                  </div>
                </div>
              </div>
            )}

            {activeTab === "Activity" && (
              <div className="ed-form-content">
                <div className="ed-card">
                  <div className="ed-card-body">
                    <ActivityLog
                      doctype={DOCTYPE_LABEL}
                      docId={String(id)}
                      refreshKey={activityRefreshKey}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Sidebar */}
          <aside className="ed-sidebar">
            <div className="ed-avatar-block">
              <div className="ed-avatar-circle">{initials}</div>
              <div className="ed-avatar-name">{displayTitle}</div>
            </div>

            <RecordSidebar
              doctype={DOCTYPE_LABEL}
              docId={id || "new"}
              assignedTo={assignedTo}
              onAssignedTo={setAssignedTo}
              ownerOptions={ownerOptions}
              tags={tags.join(", ")}
              onTagsChange={(newTags) =>
                setTags(
                  newTags
                    .split(",")
                    .map((t) => t.trim())
                    .filter(Boolean)
                )
              }
              pendingAttachments={pendingAttachments}
              onAddPendingAttachment={(file) => setPendingAttachments((prev) => [...prev, file])}
              onRemovePendingAttachment={() => { }}
              refreshTrigger={sidebarRefresh}
            />

            <div className="ed-activity-wrap">
              <ActivityLog
                doctype={DOCTYPE_LABEL}
                docId={String(id)}
                refreshKey={activityRefreshKey}
              />
            </div>
          </aside>
        </div>

        <footer className="ed-footer">
          <span>
            {workflowStage === "amend"
              ? "Click Amend to edit this Email Domain."
              : workflowStage === "submit"
                ? "Make your edits and click Submit."
                : workflowStage === "save"
                  ? "Click Save to finalize changes."
                  : "Email Domain saved. Click Cancel to revert workflow."}
          </span>
        </footer>
      </div>

      <CustomizeFormModal
        isOpen={showCustomizeModal}
        onClose={() => setShowCustomizeModal(false)}
        doctype={DOCTYPE_LABEL}
        docType={DOCTYPE_LABEL}
        discoveredSections={discoveredSections}
        onSave={() => domainCustom?.refresh?.()}
        onSaveCustomization={() => domainCustom?.refresh?.()}
      />
    </>
  );
};

export default DetailEmailDomain;
