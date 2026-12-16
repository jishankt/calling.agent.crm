import "../../styles/clp-theme.css";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  ChevronRight,
  ChevronDown,
  MoreVertical,
  Plus,
  AlertCircle,
  RotateCcw,
  CheckCircle2,
  Save,
  XCircle,
  Settings,
  Trash2,
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import RecordSidebar from "../common/RecordSidebar";
import ActivityLog from "../common/ActivityLog";
import CustomizeFormModal from "../CustomizeFormModal";
import CompanyCreateModal from "../company/CompanyCreateModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";

const DOCTYPE_ID = "FiscalYear";
const DOCTYPE_LABEL = "Fiscal Year";

function FiscalYearSwitch({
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
  .fy-detail-shell {
    height: 100%;
    min-height: 100%;
    display: flex;
    flex-direction: column;
    background: var(--clp-bg);
    color: var(--clp-text-primary);
    font-family: var(--clp-font-family);
    overflow: hidden;
  }
  .fy-detail-shell .clp-input,
  .fy-detail-shell .clp-select {
    height: 38px !important;
    padding: 0 12px !important;
    border-radius: 7px !important;
    font-size: 13px !important;
  }
  .fy-detail-shell .clp-label {
    font-size: 12px !important;
    font-weight: 600 !important;
    color: var(--clp-text-secondary) !important;
    letter-spacing: 0.01em !important;
    text-transform: none !important;
  }
  .fy-detail-shell .clp-header-status-btn {
    height: 30px;
    min-width: 84px;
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
  .fy-detail-shell .clp-header-status-btn.status-enabled {
    background: #ecfdf5;
    color: #059669;
    border-color: #a7f3d0;
  }
  .fy-detail-shell .clp-header-status-btn.status-disabled {
    background: #fef2f2;
    color: #dc2626;
    border-color: #fecaca;
  }
  [data-theme="dark"] .fy-detail-shell .clp-header-status-btn.status-enabled,
  html[data-theme="dark"] .fy-detail-shell .clp-header-status-btn.status-enabled {
    background: rgba(16, 185, 129, 0.14);
    color: #34d399;
    border-color: rgba(16, 185, 129, 0.32);
  }
  [data-theme="dark"] .fy-detail-shell .clp-header-status-btn.status-disabled,
  html[data-theme="dark"] .fy-detail-shell .clp-header-status-btn.status-disabled {
    background: rgba(239, 68, 68, 0.14);
    color: #f87171;
    border-color: rgba(239, 68, 68, 0.32);
  }
  .fy-detail-shell .clp-btn-action {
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
  .fy-detail-shell .clp-btn-cancel {
    background: #fef2f2;
    color: #dc2626;
    border: 1px solid #fecaca;
  }
  .fy-detail-shell .clp-btn-cancel:hover:not(:disabled) {
    background: #ef4444;
    color: #ffffff;
    border-color: #ef4444;
    box-shadow: 0 2px 8px rgba(239, 68, 68, 0.25);
  }
  [data-theme="dark"] .fy-detail-shell .clp-btn-cancel,
  html[data-theme="dark"] .fy-detail-shell .clp-btn-cancel {
    background: rgba(239, 68, 68, 0.14);
    color: #f87171;
    border: 1px solid rgba(239, 68, 68, 0.3);
  }
  [data-theme="dark"] .fy-detail-shell .clp-btn-cancel:hover:not(:disabled),
  html[data-theme="dark"] .fy-detail-shell .clp-btn-cancel:hover:not(:disabled) {
    background: #ef4444;
    color: #ffffff;
    border-color: #ef4444;
  }
  .fy-detail-shell .clp-btn-action:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  .fy-body-wrap {
    flex: 1;
    min-height: 0;
    display: flex;
    overflow: hidden;
  }
  .fy-main-col {
    flex: 1;
    min-width: 0;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
  }
  .fy-tabs-row {
    display: flex;
    gap: 24px;
    padding: 0 24px;
    border-bottom: 1px solid var(--clp-border);
    background: var(--clp-card-bg);
    flex-shrink: 0;
  }
  .fy-tab-item {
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
  .fy-tab-item.active {
    color: var(--clp-primary);
    border-bottom-color: var(--clp-primary);
    font-weight: 600;
  }
  .fy-form-content {
    padding: 20px 24px;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
  .fy-card {
    background: var(--clp-card-bg);
    border: 1px solid var(--clp-border);
    border-radius: 12px;
    box-shadow: var(--clp-card-shadow);
    overflow: hidden;
  }
  .fy-card-header {
    padding: 13px 20px;
    background: var(--clp-card-subtle);
    border-bottom: 1px solid var(--clp-border-subtle);
    display: flex;
    align-items: center;
    justify-content: space-between;
    cursor: pointer;
    user-select: none;
  }
  .fy-card-title-group {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .fy-card-title {
    margin: 0;
    font-size: 13.5px;
    font-weight: 700;
    color: var(--clp-text-primary);
  }
  .fy-card-body {
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
  .fy-two-col {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16px 20px;
  }
  .fy-fg {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .fy-switch-row {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16px 20px;
    padding: 4px 0;
  }
  .fy-switch-item {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .fy-helper-text {
    font-size: 11.5px;
    color: var(--clp-text-muted);
  }
  .lead-switch-control-wrap {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    margin-top: 4px;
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
    transition: background 0.2s ease;
  }
  .fy-child-wrap {
    border: 1px solid var(--clp-border);
    border-radius: 10px;
    overflow: hidden;
  }
  .fy-child-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 13px;
  }
  .fy-child-table thead th {
    background: var(--clp-card-subtle);
    color: var(--clp-text-secondary);
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    padding: 10px 14px;
    text-align: left;
    border-bottom: 1px solid var(--clp-border);
  }
  .fy-child-table tbody td {
    padding: 8px 14px;
    border-bottom: 1px solid var(--clp-border-subtle);
    vertical-align: middle;
  }
  .fy-child-table tbody tr:last-child td {
    border-bottom: none;
  }
  .fy-add-row-btn {
    height: 32px;
    padding: 0 14px;
    border-radius: 7px;
    border: 1px dashed var(--clp-border);
    background: var(--clp-card-bg);
    color: var(--clp-text-secondary);
    font-size: 12.5px;
    font-weight: 600;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    cursor: pointer;
  }
  .fy-add-row-btn:hover:not(:disabled) {
    border-color: var(--clp-primary);
    color: var(--clp-primary);
  }
  .fy-remove-row-btn {
    border: none;
    background: transparent;
    color: #94a3b8;
    padding: 5px;
    border-radius: 6px;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
  .fy-remove-row-btn:hover {
    color: #ef4444;
    background: rgba(239, 68, 68, 0.12);
  }
  .fy-sidebar {
    width: 300px;
    flex-shrink: 0;
    background: var(--clp-card-bg);
    border-left: 1px solid var(--clp-border);
    overflow-y: auto;
    display: flex;
    flex-direction: column;
  }
  .fy-sidebar::-webkit-scrollbar { width: 5px; }
  .fy-sidebar::-webkit-scrollbar-thumb {
    background: var(--clp-border);
    border-radius: 10px;
  }
  .fy-avatar-block {
    padding: 20px 18px;
    border-bottom: 1px solid var(--clp-border-subtle);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
  }
  .fy-avatar-circle {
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
  .fy-avatar-name {
    font-size: 14px;
    font-weight: 700;
    color: var(--clp-text-primary);
    text-align: center;
  }
  .fy-activity-wrap {
    padding: 0 16px 20px;
    border-top: 1px solid var(--clp-border-subtle);
  }
  .fy-footer {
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
  @media (max-width: 960px) {
    .fy-body-wrap { flex-direction: column; overflow-y: auto; }
    .fy-sidebar { width: 100%; border-left: none; border-top: 1px solid var(--clp-border); }
    .fy-two-col,
    .fy-switch-row { grid-template-columns: 1fr; }
  }
`;

const DetailFiscalYear = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const moreMenuRef = useRef(null);

  const [fiscalYear, setFiscalYear] = useState(null);
  const [formData, setFormData] = useState({
    year_name: "",
    disabled: false,
    is_short_long_year: false,
    year_start_date: "",
    year_end_date: "",
    companies: [],
  });

  const [companyList, setCompanyList] = useState([]);
  const [showCompanyModal, setShowCompanyModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("Details");
  const [collapsedSections, setCollapsedSections] = useState({ details: false, companies: false });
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
      const saved = sessionStorage.getItem(`fy_workflow_stage_${id}`);
      return saved === "submit" || saved === "save" || saved === "cancel" ? saved : "amend";
    } catch {
      return "amend";
    }
  });

  const isEditing = workflowStage === "submit" || workflowStage === "save";

  const fyCustom = useDocTypeCustomization(DOCTYPE_LABEL, {
    form: formData,
    setForm: setFormData,
  });

  const fetchCompanies = useCallback(async () => {
    try {
      const token = localStorage.getItem("token") || localStorage.getItem("access_token");
      const res = await axios.get(`${API_BASE_URL}/companies`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data = Array.isArray(res.data) ? res.data : res.data?.data || [];
      setCompanyList(data.map((c) => c.company_name));
    } catch {
      // Non-blocking
    }
  }, []);

  const fetchFiscalYear = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const token = localStorage.getItem("token") || localStorage.getItem("access_token");
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const response = await axios.get(`${API_BASE_URL}/fiscal-years/${id}`, config);
      const data = response.data;
      setFiscalYear(data);
      setFormData({
        year_name: data.year_name || "",
        disabled: Boolean(data.disabled),
        is_short_long_year: Boolean(data.is_short_long_year),
        year_start_date: data.year_start_date ? String(data.year_start_date).split("T")[0] : "",
        year_end_date: data.year_end_date ? String(data.year_end_date).split("T")[0] : "",
        companies: Array.isArray(data.companies)
          ? data.companies.map((c) => ({ company: c.company || "" }))
          : [],
      });
      setSidebarRefresh((r) => r + 1);
    } catch (err) {
      console.error("Error fetching fiscal year details:", err);
      setError("Failed to fetch fiscal year details.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchFiscalYear();
    fetchCompanies();
    try {
      const token = localStorage.getItem("token") || localStorage.getItem("access_token");
      axios
        .get(`${API_BASE_URL}/users`, { headers: token ? { Authorization: `Bearer ${token}` } : {} })
        .then((res) => {
          const raw = Array.isArray(res.data) ? res.data : res.data?.users || res.data?.data || [];
          setOwnerOptions(raw);
        })
        .catch(() => { });
    } catch {
      // Non-blocking
    }
  }, [fetchFiscalYear, fetchCompanies]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setShowMoreMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleSection = (key) => {
    setCollapsedSections((prev) => ({ ...prev, [key]: !prev[key] }));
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
    setFormData((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  };

  const addCompanyRow = () => {
    if (!isEditing) return;
    setFormData((prev) => ({ ...prev, companies: [...prev.companies, { company: "" }] }));
  };

  const removeCompanyRow = (idx) => {
    if (!isEditing) return;
    setFormData((prev) => ({ ...prev, companies: prev.companies.filter((_, i) => i !== idx) }));
  };

  const updateCompanyRow = (idx, value) => {
    if (!isEditing) return;
    setFormData((prev) => {
      const updated = [...prev.companies];
      updated[idx] = { ...updated[idx], company: value };
      return { ...prev, companies: updated };
    });
  };

  const handleAmendStage = () => {
    setWorkflowStage("submit");
    try {
      sessionStorage.setItem(`fy_workflow_stage_${id}`, "submit");
    } catch {
      // Non-blocking
    }
    window.alert("Fiscal Year Amended! Make your changes and click Submit.", DOCTYPE_ID);
  };

  const handleWorkflowUpdate = async (targetStage) => {
    setError("");
    if (!formData.year_name.trim()) {
      const msg = "Year Name is required.";
      setError(msg);
      window.alert(msg, DOCTYPE_ID);
      return;
    }
    if (!formData.year_start_date || !formData.year_end_date) {
      const msg = "Year Start Date and Year End Date are required.";
      setError(msg);
      window.alert(msg, DOCTYPE_ID);
      return;
    }

    setSaving(true);
    try {
      const token = localStorage.getItem("token") || localStorage.getItem("access_token");
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const payload = {
        year_name: formData.year_name.trim(),
        disabled: Boolean(formData.disabled),
        is_short_long_year: Boolean(formData.is_short_long_year),
        year_start_date: formData.year_start_date,
        year_end_date: formData.year_end_date,
        companies: (formData.companies || []).filter((c) => c.company),
      };
      const response = await axios.put(`${API_BASE_URL}/fiscal-years/${id}`, payload, config);
      setFiscalYear(response.data);

      try {
        await axios.post(
          `${API_BASE_URL}/activity-log`,
          {
            doctype: DOCTYPE_LABEL,
            doc_id: String(id),
            action: targetStage === "submit" ? "Submitted" : "Updated",
            details: `${targetStage === "submit" ? "Submitted" : "Saved"} fiscal year "${payload.year_name}"`,
          },
          config
        );
        setActivityRefreshKey((k) => k + 1);
      } catch {
        // Non-blocking
      }

      if (targetStage === "submit") {
        setWorkflowStage("save");
        try {
          sessionStorage.setItem(`fy_workflow_stage_${id}`, "save");
        } catch {
          // Non-blocking
        }
        window.alert("Fiscal Year Submitted! Click Save to finalize.", DOCTYPE_ID);
      } else {
        setWorkflowStage("cancel");
        try {
          sessionStorage.setItem(`fy_workflow_stage_${id}`, "cancel");
        } catch {
          // Non-blocking
        }
        window.alert("Fiscal Year Saved Successfully!", DOCTYPE_ID);
      }
    } catch (err) {
      console.error("Error updating fiscal year:", err);
      const raw = err.response?.data?.detail || "Failed to update fiscal year.";
      const msg = typeof raw === "string" ? raw : JSON.stringify(raw);
      setError(msg);
      window.alert(msg, DOCTYPE_ID);
    } finally {
      setSaving(false);
    }
  };

  const handleCancelStage = async () => {
    setWorkflowStage("amend");
    try {
      sessionStorage.removeItem(`fy_workflow_stage_${id}`);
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
          details: `Cancelled fiscal year "${formData.year_name}"`,
        },
        { headers: token ? { Authorization: `Bearer ${token}` } : {} }
      );
      setActivityRefreshKey((k) => k + 1);
    } catch {
      // Non-blocking
    }
    window.alert("Fiscal Year Cancelled! Click Amend to edit again.", DOCTYPE_ID);
  };

  const handleDelete = async () => {
    setShowMoreMenu(false);
    if (!(await window.confirm("Are you sure you want to delete this fiscal year?", DOCTYPE_ID))) return;
    try {
      const token = localStorage.getItem("token") || localStorage.getItem("access_token");
      await axios.delete(`${API_BASE_URL}/fiscal-years/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      window.alert("Fiscal Year Deleted Successfully!", DOCTYPE_ID);
      navigate("/fiscal-year");
    } catch (err) {
      const errMsg = err.response?.data?.detail || "Failed to delete fiscal year.";
      setError(errMsg);
      window.alert(errMsg, DOCTYPE_ID);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return String(dateString);
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  };

  const initials = String(formData.year_name || fiscalYear?.year_name || "FY")
    .trim()
    .slice(0, 2)
    .toUpperCase();

  if (loading) {
    return (
      <>
        <style>{css}</style>
        <div className="clp-page clp-page--detail fy-detail-shell" data-doctype={DOCTYPE_ID}>
          <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", color: "var(--clp-text-muted)" }}>
            Loading fiscal year...
          </div>
        </div>
      </>
    );
  }

  if (!fiscalYear) {
    return (
      <>
        <style>{css}</style>
        <div className="clp-page clp-page--detail fy-detail-shell" data-doctype={DOCTYPE_ID}>
          <div style={{ padding: 40, textAlign: "center", color: "#ef4444" }}>
            <AlertCircle size={16} style={{ verticalAlign: "middle", marginRight: 6 }} />
            {error || "Fiscal Year not found."}
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <style>{css}</style>
      <div className="clp-page clp-page--detail fy-detail-shell" data-native-customize-form="true" data-doctype={DOCTYPE_ID}>
        {/* Sticky Header */}
        <header className="clp-header">
          <div className="clp-header-left">
            <button
              type="button"
              className="uiverse-back-btn"
              onClick={() => navigate("/fiscal-year")}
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
                <h1 className="clp-lead-name" title={formData.year_name || fiscalYear.year_name}>
                  {formData.year_name || fiscalYear.year_name}
                </h1>
                <span className={`clp-header-status-btn ${formData.disabled ? "status-disabled" : "status-enabled"}`}>
                  {formData.disabled ? "Disabled" : "Enabled"}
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
                    <span>Delete Fiscal Year</span>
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
                title="Amend Fiscal Year"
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
                title="Save Fiscal Year"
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
                title="Cancel Fiscal Year"
              >
                <XCircle size={14} />
                <span>Cancel</span>
              </button>
            )}
          </div>
        </header>

        {/* Body & Right Sidebar */}
        <div className="fy-body-wrap">
          <div className="fy-main-col">
            <div className="fy-tabs-row">
              {["Details", "Connections", "Comments", "Activity"].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  className={`fy-tab-item ${activeTab === tab ? "active" : ""}`}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab}
                </button>
              ))}
            </div>

            {error && (
              <div
                className="clp-alert clp-alert-error"
                style={{ margin: "16px 24px 0", display: "flex", alignItems: "center", justifyContent: "space-between" }}
              >
                <span style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
                  <AlertCircle size={16} />
                  {error}
                </span>
                <button
                  type="button"
                  onClick={() => setError("")}
                  style={{ background: "none", border: "none", cursor: "pointer", color: "inherit", fontWeight: 700 }}
                >
                  ✕
                </button>
              </div>
            )}

            {activeTab === "Details" && (
              <div className="fy-form-content">
                {/* Section 01 */}
                <div className="fy-card" data-section="fiscal_year_information">
                  <div className="fy-card-header" onClick={() => toggleSection("details")}>
                    <div className="fy-card-title-group">
                      <div className="clp-section-number-badge">01</div>
                      <h3 className="fy-card-title">Fiscal Year Information</h3>
                    </div>
                    {collapsedSections.details ? <ChevronRight size={16} /> : <ChevronDown size={16} />}
                  </div>

                  {!collapsedSections.details && (
                    <div className="fy-card-body">
                      <div className="fy-two-col">
                        <div className="fy-fg">
                          <label className="clp-label">
                            Year Name <span className="clp-required-star">*</span>
                          </label>
                          <input
                            type="text"
                            name="year_name"
                            className="clp-input"
                            value={formData.year_name}
                            onChange={handleChange}
                            disabled={!isEditing}
                          />
                        </div>
                      </div>

                      <div className="fy-switch-row">
                        <div className="fy-switch-item">
                          <label className="clp-label" htmlFor="fy-detail-disabled">
                            Disabled
                          </label>
                          <FiscalYearSwitch
                            id="fy-detail-disabled"
                            name="disabled"
                            checked={formData.disabled}
                            disabled={!isEditing}
                            onChange={(val) =>
                              handleChange({ target: { name: "disabled", type: "checkbox", checked: val } })
                            }
                          />
                        </div>

                        <div className="fy-switch-item">
                          <label className="clp-label" htmlFor="fy-detail-short-long">
                            Is Short/Long Year
                          </label>
                          <FiscalYearSwitch
                            id="fy-detail-short-long"
                            name="is_short_long_year"
                            checked={formData.is_short_long_year}
                            disabled={!isEditing}
                            onChange={(val) =>
                              handleChange({
                                target: { name: "is_short_long_year", type: "checkbox", checked: val },
                              })
                            }
                          />
                          <span className="fy-helper-text">More/Less than 12 months.</span>
                        </div>
                      </div>

                      <div className="fy-two-col">
                        <div className="fy-fg">
                          <label className="clp-label">
                            Start Date <span className="clp-required-star">*</span>
                          </label>
                          {isEditing ? (
                            <input
                              type="date"
                              name="year_start_date"
                              className="clp-input"
                              value={formData.year_start_date}
                              onChange={handleChange}
                            />
                          ) : (
                            <div className="clp-input" style={{ display: "flex", alignItems: "center" }}>
                              {formatDate(formData.year_start_date)}
                            </div>
                          )}
                        </div>

                        <div className="fy-fg">
                          <label className="clp-label">
                            End Date <span className="clp-required-star">*</span>
                          </label>
                          {isEditing ? (
                            <input
                              type="date"
                              name="year_end_date"
                              className="clp-input"
                              value={formData.year_end_date}
                              onChange={handleChange}
                            />
                          ) : (
                            <div className="clp-input" style={{ display: "flex", alignItems: "center" }}>
                              {formatDate(formData.year_end_date)}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Section 02: Associated Companies */}
                <div className="fy-card" data-section="associated_companies">
                  <div className="fy-card-header" onClick={() => toggleSection("companies")}>
                    <div className="fy-card-title-group">
                      <div className="clp-section-number-badge">02</div>
                      <h3 className="fy-card-title">Associated Companies</h3>
                    </div>
                    {collapsedSections.companies ? <ChevronRight size={16} /> : <ChevronDown size={16} />}
                  </div>

                  {!collapsedSections.companies && (
                    <div className="fy-card-body">
                      <div className="fy-child-wrap">
                        {formData.companies.length === 0 ? (
                          <div style={{ padding: "24px 16px", textAlign: "center", color: "var(--clp-text-muted)", fontSize: "13px" }}>
                            No associated companies yet.
                          </div>
                        ) : (
                          <table className="fy-child-table">
                            <thead>
                              <tr>
                                <th style={{ width: 56, textAlign: "center" }}>No.</th>
                                <th>Company</th>
                                {isEditing && <th style={{ width: 52, textAlign: "center" }}>✕</th>}
                              </tr>
                            </thead>
                            <tbody>
                              {formData.companies.map((comp, idx) => (
                                <tr key={idx}>
                                  <td style={{ textAlign: "center", color: "var(--clp-text-muted)" }}>{idx + 1}</td>
                                  <td>
                                    {isEditing ? (
                                      <select
                                        className="clp-input"
                                        value={comp.company}
                                        onChange={(e) => {
                                          if (e.target.value === "__create_new__") {
                                            setShowCompanyModal(true);
                                          } else {
                                            updateCompanyRow(idx, e.target.value);
                                          }
                                        }}
                                      >
                                        <option value="">Select Company</option>
                                        {companyList.map((name) => (
                                          <option key={name} value={name}>
                                            {name}
                                          </option>
                                        ))}
                                        <option value="__create_new__" style={{ fontWeight: "bold", color: "#2563eb" }}>
                                          + Create New {getDoctypeAlias("Company")}
                                        </option>
                                      </select>
                                    ) : (
                                      <span style={{ fontWeight: 500 }}>{comp.company}</span>
                                    )}
                                  </td>
                                  {isEditing && (
                                    <td style={{ textAlign: "center" }}>
                                      <button
                                        type="button"
                                        className="fy-remove-row-btn"
                                        onClick={() => removeCompanyRow(idx)}
                                      >
                                        <Trash2 size={14} />
                                      </button>
                                    </td>
                                  )}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        )}

                        {isEditing && (
                          <div style={{ padding: "10px 14px", borderTop: "1px solid var(--clp-border-subtle)", background: "var(--clp-card-subtle)" }}>
                            <button type="button" className="fy-add-row-btn" onClick={addCompanyRow}>
                              <Plus size={14} /> Add Row
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === "Connections" && (
              <div className="fy-form-content">
                <div className="fy-card">
                  <div className="fy-card-body">
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 12 }}>
                      {["Journal Entry", "Accounting Period", "Budget", "Sales Invoice", "Purchase Invoice"].map((conn) => (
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
              <div className="fy-form-content">
                <div className="fy-card">
                  <div className="fy-card-body">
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
              <div className="fy-form-content">
                <div className="fy-card">
                  <div className="fy-card-body">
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
          <aside className="fy-sidebar">
            <div className="fy-avatar-block">
              <div className="fy-avatar-circle">{initials}</div>
              <div className="fy-avatar-name">{formData.year_name || fiscalYear.year_name}</div>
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

            <div className="fy-activity-wrap">
              <ActivityLog
                doctype={DOCTYPE_LABEL}
                docId={String(id)}
                refreshKey={activityRefreshKey}
              />
            </div>
          </aside>
        </div>

        <footer className="fy-footer">
          <span>
            {workflowStage === "amend"
              ? "Click Amend to edit this Fiscal Year."
              : workflowStage === "submit"
                ? "Make your edits and click Submit."
                : workflowStage === "save"
                  ? "Click Save to finalize changes."
                  : "Fiscal Year saved. Click Cancel to revert workflow."}
          </span>
        </footer>
      </div>

      {showCompanyModal && (
        <CompanyCreateModal
          isOpen={showCompanyModal}
          onClose={() => setShowCompanyModal(false)}
          onSubmit={async () => {
            await fetchCompanies();
            setShowCompanyModal(false);
          }}
        />
      )}

      <CustomizeFormModal
        isOpen={showCustomizeModal}
        onClose={() => setShowCustomizeModal(false)}
        doctype={DOCTYPE_LABEL}
        docType={DOCTYPE_LABEL}
        discoveredSections={discoveredSections}
        onSave={() => fyCustom?.refresh?.()}
        onSaveCustomization={() => fyCustom?.refresh?.()}
      />
    </>
  );
};

export default DetailFiscalYear;
