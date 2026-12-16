import "../../styles/clp-theme.css";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import { confirmAction } from "../../utils/crmConfirm";
import LeadToggleSwitch from "../common/LeadToggleSwitch";
import React, { useState, useEffect, useMemo, useRef } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import {
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Edit3,
  FileText,
  Info,
  Layers,
  ListChecks,
  MoreVertical,
  Printer,
  RotateCcw,
  Save,
  Settings,
  Sparkles,
  Trash2,
  XCircle,
} from "lucide-react";
import AccountingEntriesTable from "./AccountingEntriesTable";
import AccountModal from "../accounts/AccountModal";
import ActivityLog from "../common/ActivityLog";
import ClickToCopy from "../common/ClickToCopy";
import SearchableSelect from "../common/SearchableSelect";
import { API_BASE_URL } from "../../config";
import CustomizeFormModal from "../CustomizeFormModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import DynamicCustomField from "../common/DynamicCustomField";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";
import PermissionGuard from "../PermissionGuard";

const detailPageCss = `
  /* Match LeadScreen.jsx exact detail-page sizing, colors, spacing, typography & responsiveness */
  .clp-je-detail-page {
    --lp-bg-header: var(--clp-header-bg, #ffffff);
    --lp-bg-card: var(--clp-card-bg, #ffffff);
    --lp-bg-input: var(--clp-input-bg, #ffffff);
    --lp-border: var(--clp-border, #e2e8f0);
    --lp-border-subtle: var(--clp-border-subtle, #f1f5f9);
    --lp-text-primary: var(--clp-text-primary, #0f172a);
    --lp-text-secondary: var(--clp-text-secondary, #475569);
    --lp-text-muted: var(--clp-text-muted, #64748b);
    --lp-accent-primary: var(--clp-primary, #2563eb);
    --lp-card-shadow: var(--clp-card-shadow, 0 1px 3px rgba(15, 23, 42, 0.04));
    --lp-metric-icon-bg-green: #ecfdf5;
    --lp-metric-icon-color-green: #059669;
    --lp-metric-icon-bg-blue: #eff6ff;
    --lp-metric-icon-color-blue: #2563eb;
    --lp-metric-icon-bg-amber: #fffbeb;
    --lp-metric-icon-color-amber: #d97706;
    --lp-metric-icon-bg-slate: #f1f5f9;
    --lp-metric-icon-color-slate: #475569;
    height: 100%;
    min-height: 0;
  }

  [data-theme="dark"] .clp-je-detail-page,
  html[data-theme="dark"] .clp-je-detail-page {
    --lp-metric-icon-bg-green: rgba(16, 185, 129, 0.14);
    --lp-metric-icon-color-green: #34d399;
    --lp-metric-icon-bg-blue: rgba(59, 130, 246, 0.14);
    --lp-metric-icon-color-blue: #60a5fa;
    --lp-metric-icon-bg-amber: rgba(245, 158, 11, 0.14);
    --lp-metric-icon-color-amber: #fbbf24;
    --lp-metric-icon-bg-slate: rgba(148, 163, 184, 0.14);
    --lp-metric-icon-color-slate: #94a3b8;
  }

  /* ── HEADER (EXACT LEAD DETAIL SCREEN) ── */
  .clp-je-detail-page .clp-header {
    height: 48px !important;
    min-height: 48px !important;
    padding: 0 24px !important;
  }

  .clp-je-detail-page .clp-header-avatar {
    width: 32px;
    height: 32px;
    border-radius: 8px;
    background: linear-gradient(135deg, var(--clp-primary) 0%, var(--clp-primary-hover) 100%);
    color: #ffffff;
    box-shadow: 0 2px 6px rgba(0, 168, 120, 0.2);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 13px;
    font-weight: 700;
    flex-shrink: 0;
    letter-spacing: 0.02em;
  }

  .clp-je-detail-page .clp-lead-name-col {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
    overflow: hidden;
  }

  .clp-je-detail-page .clp-lead-name-row {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
  }

  .clp-je-detail-page .clp-lead-name {
    font-size: 15px;
    font-weight: 650;
    line-height: 18px;
    letter-spacing: -0.01em;
    color: var(--clp-text-primary);
    margin: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .clp-je-detail-page .clp-unsaved-badge {
    height: 20px;
    padding: 1px 7px;
    border-radius: 10px;
    font-size: 10.5px;
    font-weight: 600;
    color: #92400e;
    background: #fef3c7;
    display: inline-flex;
    align-items: center;
    white-space: nowrap;
    flex-shrink: 0;
  }

  [data-theme="dark"] .clp-je-detail-page .clp-unsaved-badge,
  html[data-theme="dark"] .clp-je-detail-page .clp-unsaved-badge {
    background: rgba(245, 158, 11, 0.15);
    color: #fbbf24;
  }

  .clp-je-detail-page .clp-header-status-btn {
    height: 32px;
    min-width: 92px;
    padding: 0 11px;
    border-radius: 8px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    font-size: 12px;
    font-weight: 600;
    border: 1px solid var(--clp-border);
    background: var(--clp-card-bg);
    color: var(--clp-text-primary);
    cursor: default;
    white-space: nowrap;
    flex-shrink: 0;
  }

  .clp-je-detail-page .clp-header-status-btn.status-draft {
    background: #fef3c7;
    color: #b45309;
    border-color: #fde68a;
  }
  .clp-je-detail-page .clp-header-status-btn.status-submitted {
    background: #ecfdf5;
    color: #059669;
    border-color: #a7f3d0;
  }
  .clp-je-detail-page .clp-header-status-btn.status-cancelled {
    background: #fef2f2;
    color: #dc2626;
    border-color: #fecaca;
  }

  [data-theme="dark"] .clp-je-detail-page .clp-header-status-btn.status-draft,
  html[data-theme="dark"] .clp-je-detail-page .clp-header-status-btn.status-draft {
    background: rgba(245, 158, 11, 0.14);
    color: #fbbf24;
    border-color: rgba(245, 158, 11, 0.32);
  }
  [data-theme="dark"] .clp-je-detail-page .clp-header-status-btn.status-submitted,
  html[data-theme="dark"] .clp-je-detail-page .clp-header-status-btn.status-submitted {
    background: rgba(16, 185, 129, 0.14);
    color: #34d399;
    border-color: rgba(16, 185, 129, 0.32);
  }
  [data-theme="dark"] .clp-je-detail-page .clp-header-status-btn.status-cancelled,
  html[data-theme="dark"] .clp-je-detail-page .clp-header-status-btn.status-cancelled {
    background: rgba(239, 68, 68, 0.14);
    color: #f87171;
    border-color: rgba(239, 68, 68, 0.32);
  }

  .clp-je-detail-page .clp-header-status-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  .clp-je-detail-page .clp-header-secondary-pill {
    height: 32px;
    padding: 0 12px;
    border-radius: 8px;
    border: 1px solid var(--clp-border);
    background: var(--clp-card-bg);
    color: var(--clp-text-primary);
    font-size: 12px;
    font-weight: 600;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    cursor: pointer;
    white-space: nowrap;
    flex-shrink: 0;
    transition: all 0.15s ease;
  }
  .clp-je-detail-page .clp-header-secondary-pill:hover:not(:disabled) {
    border-color: var(--clp-primary);
    background: var(--clp-btn-ghost-bg);
  }
  .clp-je-detail-page .clp-header-secondary-pill.is-danger {
    color: #dc2626;
    border-color: #fecaca;
    background: #fef2f2;
  }
  .clp-je-detail-page .clp-header-secondary-pill.is-danger:hover:not(:disabled) {
    background: #fee2e2;
    border-color: #f87171;
  }
  [data-theme="dark"] .clp-je-detail-page .clp-header-secondary-pill.is-danger,
  html[data-theme="dark"] .clp-je-detail-page .clp-header-secondary-pill.is-danger {
    color: #f87171;
    background: rgba(239, 68, 68, 0.14);
    border-color: rgba(239, 68, 68, 0.32);
  }

  .clp-je-detail-page .clp-save-btn-compact .button-inner {
    height: 32px !important;
    padding: 0 13px !important;
  }
  .clp-je-detail-page .clp-save-btn-compact .button-inner span {
    font-size: 12px !important;
  }

  /* ── 5-CARD METRIC STRIP ── */
  .clp-je-detail-page .clp-metric-card .clp-metric-icon {
    width: 34px !important;
    height: 34px !important;
    border-radius: 8px !important;
  }

  @media (max-width: 767px) {
    .clp-je-detail-page .clp-metric-card {
      flex: 0 0 auto;
      min-width: 175px;
      height: 48px !important;
      padding: 4px 10px !important;
      gap: 8px !important;
    }
    .clp-je-detail-page .clp-metric-card .clp-metric-icon {
      width: 28px !important;
      height: 28px !important;
      border-radius: 6px !important;
    }
    .clp-je-detail-page .clp-metric-card .clp-metric-label {
      font-size: 9px !important;
    }
    .clp-je-detail-page .clp-metric-card .clp-metric-value {
      font-size: 11.5px !important;
    }
  }

  /* ── INPUTS & FORM CONTROLS (MATCHING LEAD DETAIL & CREATE LEAD) ── */
  .clp-je-detail-page .clp-input,
  .clp-je-detail-page .clp-select,
  .clp-je-detail-page .searchable-input,
  .clp-je-detail-page .so-select {
    height: 38px !important;
    padding: 0 12px !important;
    border-radius: 7px !important;
    font-size: 13px !important;
    border: 1px solid var(--clp-input-border) !important;
    background: var(--clp-input-bg) !important;
    color: var(--clp-text-primary) !important;
  }

  .clp-je-detail-page .clp-input:hover:not(:disabled),
  .clp-je-detail-page .clp-select:hover:not(:disabled),
  .clp-je-detail-page .searchable-input:hover:not(:disabled) {
    border-color: var(--clp-input-hover) !important;
  }

  .clp-je-detail-page .clp-input:focus,
  .clp-je-detail-page .clp-select:focus,
  .clp-je-detail-page .searchable-input:focus {
    border-color: var(--clp-primary) !important;
    box-shadow: 0 0 0 3px var(--clp-input-focus-ring) !important;
  }

  .clp-je-detail-page .clp-textarea,
  .clp-je-detail-page textarea.clp-input {
    height: auto !important;
    min-height: 76px !important;
    padding: 8px 12px !important;
    line-height: 1.5;
  }

  .clp-je-detail-page .clp-label {
    font-size: 12px !important;
    font-weight: 600 !important;
    color: var(--clp-text-secondary) !important;
    letter-spacing: 0.01em !important;
    text-transform: none !important;
  }

  .clp-je-detail-page .clp-form-group {
    gap: 5px !important;
  }

  .clp-je-detail-page .clp-grid-2:not([data-custom-grid-override="true"]) {
    gap: 12px 18px !important;
  }

  .clp-je-detail-page .clp-section-body {
    padding: 14px 18px 18px !important;
  }

  .clp-je-detail-page .clp-section-footer {
    padding-top: 14px !important;
    margin-top: 16px !important;
  }

  /* ── WORKSPACE & STICKY LIVE SUMMARY SIDEBAR (EXACT LEAD DETAIL) ── */
  .clp-je-detail-page .clp-workspace {
    flex: 1;
    overflow-y: auto;
    overflow-x: hidden;
    padding: 10px 18px 24px !important;
  }

  .clp-je-detail-page .clp-workspace-inner {
    width: 100%;
    max-width: 100%;
    margin: 0;
  }

  .clp-je-detail-page .clp-live-summary-sidebar {
    position: sticky;
    top: 0;
    height: calc(100vh - 170px);
    max-height: calc(100vh - 170px);
    border-radius: 14px;
    box-shadow: 0 4px 20px rgba(15, 23, 42, 0.04);
    min-height: 0;
  }

  .clp-je-detail-page .clp-summary-accordion-list {
    flex: 1 1 auto;
    min-height: 0;
    height: 100%;
    overflow-y: auto !important;
    overflow-x: hidden;
    overscroll-behavior: contain;
    padding: 10px 12px 24px;
  }

  .clp-je-detail-page .clp-summary-count-badge {
    white-space: nowrap !important;
    width: auto !important;
    min-width: 20px;
    border-radius: 6px !important;
    flex-shrink: 0;
  }

  /* ── STEPPER BAR HORIZONTAL FIT ── */
  .clp-je-detail-page .clp-stepper-bar {
    width: 100% !important;
    max-width: 100% !important;
    padding: 0 0 4px !important;
    margin-bottom: 4px !important;
    overflow-x: auto !important;
    flex-wrap: nowrap !important;
  }

  .clp-je-detail-page .clp-step-item {
    min-height: 34px;
    height: 34px;
    padding: 7px 10px !important;
  }

  /* ── RESPONSIVE BREAKPOINTS (MATCHING LEADSCREEN.JSX) ── */
  @media (min-width: 1600px) {
    .clp-je-detail-page .clp-header { padding: 0 28px !important; }
    .clp-je-detail-page .clp-workspace { padding: 12px 22px 28px !important; }
    .clp-je-detail-page .clp-main-content-layout {
      grid-template-columns: minmax(0, 1fr) 370px !important;
      gap: 24px !important;
    }
  }

  @media (max-width: 1599px) and (min-width: 1440px) {
    .clp-je-detail-page .clp-header { padding: 0 24px !important; }
    .clp-je-detail-page .clp-main-content-layout {
      grid-template-columns: minmax(0, 1fr) 340px !important;
      gap: 20px !important;
    }
  }

  @media (max-width: 1439px) and (min-width: 1280px) {
    .clp-je-detail-page .clp-header { padding: 0 20px !important; }
    .clp-je-detail-page .clp-workspace { padding: 10px 16px 20px !important; }
    .clp-je-detail-page .clp-main-content-layout {
      grid-template-columns: minmax(0, 1fr) 320px !important;
      gap: 16px !important;
    }
  }

  @media (max-width: 1279px) and (min-width: 1024px) {
    .clp-je-detail-page .clp-header { padding: 0 18px !important; }
    .clp-je-detail-page .clp-workspace { padding: 10px 14px 20px !important; }
    .clp-je-detail-page .clp-main-content-layout {
      grid-template-columns: minmax(0, 1fr) 300px !important;
      gap: 14px !important;
    }
  }

  @media (max-width: 1279px) {
    .clp-je-detail-page .clp-step-item {
      flex: 0 0 auto !important;
      min-width: max-content !important;
    }
  }

  @media (max-width: 1023px) {
    .clp-je-detail-page {
      height: 100% !important;
      min-height: 100% !important;
      overflow-y: auto !important;
      overflow-x: hidden !important;
      -webkit-overflow-scrolling: touch !important;
    }
    .clp-je-detail-page .clp-header {
      padding: 0 16px !important;
      gap: 12px;
    }
    .clp-je-detail-page .clp-main-content-layout {
      grid-template-columns: minmax(0, 1fr) !important;
      gap: 16px !important;
    }
    .clp-je-detail-page .clp-workspace {
      flex: 1 0 auto !important;
      height: auto !important;
      min-height: 0 !important;
      overflow-y: visible !important;
      padding: 10px 14px 80px !important;
    }
    .clp-je-detail-page .clp-live-summary-sidebar {
      position: static !important;
      height: auto !important;
      max-height: none !important;
      overflow: visible !important;
      width: 100% !important;
      margin-bottom: 24px !important;
    }
    .clp-je-detail-page .clp-summary-accordion-list {
      height: auto !important;
      max-height: none !important;
      overflow: visible !important;
    }
  }

  @media (max-width: 767px) and (min-width: 600px) {
    .clp-je-detail-page .clp-header {
      height: 48px !important;
      min-height: 48px !important;
      padding: 0 14px !important;
      flex-wrap: nowrap !important;
      gap: 10px;
    }
    .clp-je-detail-page .clp-lead-name { max-width: 180px; }
  }

  @media (max-width: 767px) {
    .clp-je-detail-page .clp-workspace { padding: 8px 12px 72px !important; }
    .clp-je-detail-page .clp-section-body { padding: 12px 14px 16px !important; }
    .clp-je-detail-page .clp-step-item {
      min-height: 38px;
      padding: 7px 12px !important;
    }
  }

  @media (max-width: 599px) {
    .clp-je-detail-page .clp-header {
      height: auto !important;
      min-height: 52px !important;
      padding: 8px 12px !important;
      flex-wrap: wrap;
      gap: 8px;
    }
  }

  @media (max-width: 429px) {
    .clp-je-detail-page .clp-header { padding: 8px 10px !important; }
    .clp-je-detail-page .clp-header-avatar { display: none; }
    .clp-je-detail-page .clp-workspace { padding: 6px 8px 72px !important; }
    .clp-je-detail-page .clp-header-actions {
      width: auto;
      justify-content: flex-end;
      flex-wrap: wrap;
      gap: 6px;
    }
  }
`;

const DetailsJournalEntry = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const moreMenuRef = useRef(null);

  const [formData, setFormData] = useState({
    entry_type: "Journal Entry",
    from_template: "",
    series: "",
    company_id: "",
    posting_date: "",
    payment_type: "",
    paid_from: "",
    paid_to: "",
    reference_number: "",
    reference_date: "",
    bill_no: "",
    bill_date: "",
    due_date: "",
    mode_of_payment: "",
    is_opening: "No",
    user_remark: "",
    amended_from: null,
    status: "Draft",
    multi_currency: false,
    custom_fields: {},
  });

  const [accounts, setAccounts] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [seriesOptions, setSeriesOptions] = useState([]);
  const [accountOptions, setAccountOptions] = useState([]);
  const [docTypeOptions, setDocTypeOptions] = useState([]);
  const [supplierOptions, setSupplierOptions] = useState([]);
  const [customerOptions, setCustomerOptions] = useState([]);
  const [templateOptions, setTemplateOptions] = useState([]);
  const [paymentModes, setPaymentModes] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [isDirty, setIsDirty] = useState(false);
  const [draftWorkflowStage, setDraftWorkflowStage] = useState(() => {
    const saved = sessionStorage.getItem(`je_submit_stage_${id}`);
    return saved === "submit" ? "submit" : "save";
  });
  const [copiedId, setCopiedId] = useState(false);

  const [activeAccountRowIndex, setActiveAccountRowIndex] = useState(null);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [discoveredSections, setDiscoveredSections] = useState(null);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [activeStep, setActiveStep] = useState(0);

  const [openSummarySections, setOpenSummarySections] = useState({
    totals: true,
    details: true,
    references: false,
    moreInfo: false,
  });
  const [activityRefreshKey, setActivityRefreshKey] = useState(0);

  const toggleSummarySection = (key) =>
    setOpenSummarySections((prev) => ({ ...prev, [key]: !prev[key] }));

  const isLocked = formData.status === "Submitted" || formData.status === "Cancelled";
  const authToken = () => localStorage.getItem("access_token") || localStorage.getItem("token");

  const journalEntryCustom = useDocTypeCustomization("Journal Entry", {
    entityType: "Journal Entry",
    entityId: id,
    form: formData,
    setForm: setFormData,
    custom_fields: formData.custom_fields,
    onCustomFieldsChange: (nextCustom) => {
      setIsDirty(true);
      setFormData((prev) => ({
        ...prev,
        custom_fields:
          typeof nextCustom === "function" ? nextCustom(prev.custom_fields || {}) : nextCustom,
      }));
    },
  });

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(event.target)) {
        setShowMoreMenu(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const handleOpenCustomize = () => {
    try {
      const formEl =
        document.getElementById("details-je-form") ||
        document.querySelector(".clp-workspace") ||
        document.querySelector("main");
      if (formEl) {
        const layout = discoverFormLayoutFromDOM(formEl, "Journal Entry");
        if (layout?.sections?.length) {
          setDiscoveredSections(layout.sections);
        }
      }
    } catch (e) {
      console.warn("DOM layout discovery failed:", e);
    }
    setShowCustomizeModal(true);
    setShowMoreMenu(false);
  };

  const handleCustomFieldChange = (fieldname, value) => {
    setIsDirty(true);
    setFormData((prev) => ({
      ...prev,
      custom_fields: {
        ...(prev.custom_fields || {}),
        [fieldname]: value,
      },
    }));
  };

  const fetchAccounts = async () => {
    try {
      const token = authToken();
      const headers = { Authorization: `Bearer ${token}` };
      const accountsRes = await fetch(`${API_BASE_URL}/accounts`, { method: "GET", headers });
      if (accountsRes.ok) {
        const accountsData = await accountsRes.json();
        setAccountOptions(Array.isArray(accountsData) ? accountsData : accountsData.data || []);
      }
    } catch (err) {
      console.error("Error fetching accounts:", err);
    }
  };

  useEffect(() => {
    const fetchDropdownData = async () => {
      try {
        const token = authToken();
        const headers = { Authorization: `Bearer ${token}` };

        const [
          companiesRes,
          seriesRes,
          accountsRes,
          docTypesRes,
          suppliersRes,
          customersRes,
          templatesRes,
          paymentModesRes,
        ] = await Promise.all([
          fetch(`${API_BASE_URL}/companies`, { method: "GET", headers }),
          fetch(`${API_BASE_URL}/naming-series-setup/Journal Entry?t=${Date.now()}`, {
            method: "GET",
            headers,
          }),
          fetch(`${API_BASE_URL}/accounts`, { method: "GET", headers }),
          fetch(`${API_BASE_URL}/doctypes/`, { method: "GET", headers }),
          fetch(`${API_BASE_URL}/suppliers?limit=500`, { method: "GET", headers }),
          fetch(`${API_BASE_URL}/customers?limit=500`, { method: "GET", headers }),
          fetch(`${API_BASE_URL}/journal-entry-templates/`, { method: "GET", headers }),
          fetch(`${API_BASE_URL}/mode-of-payment`, { method: "GET", headers }),
        ]);

        if (companiesRes.ok) {
          const companiesData = await companiesRes.json();
          setCompanies(Array.isArray(companiesData) ? companiesData : []);
        }

        if (seriesRes.ok) {
          const seriesData = await seriesRes.json();
          if (seriesData && seriesData.series_list) {
            const seriesArray = seriesData.series_list
              .split("\n")
              .map((s) => s.trim())
              .filter(Boolean);
            setSeriesOptions(seriesArray);
          }
        }

        if (accountsRes.ok) {
          const accountsData = await accountsRes.json();
          setAccountOptions(Array.isArray(accountsData) ? accountsData : accountsData.data || []);
        }

        if (docTypesRes.ok) {
          const docTypesData = await docTypesRes.json();
          setDocTypeOptions(Array.isArray(docTypesData) ? docTypesData : []);
        }

        if (suppliersRes.ok) {
          const suppliersData = await suppliersRes.json();
          setSupplierOptions(Array.isArray(suppliersData) ? suppliersData : suppliersData.data || []);
        }

        if (customersRes.ok) {
          const customersData = await customersRes.json();
          setCustomerOptions(Array.isArray(customersData) ? customersData : customersData.data || []);
        }

        let fetchedTemplates = [];
        if (templatesRes.ok) {
          const templatesData = await templatesRes.json();
          fetchedTemplates = Array.isArray(templatesData) ? templatesData : [];
          setTemplateOptions(fetchedTemplates);
        }

        if (paymentModesRes.ok) {
          const paymentModesData = await paymentModesRes.json();
          setPaymentModes(
            Array.isArray(paymentModesData) ? paymentModesData : paymentModesData.data || []
          );
        }

        if (location.state?.newTemplateTitle || location.state?.newModeOfPayment) {
          if (location.state?.newTemplateTitle) {
            const selectedTemplate = fetchedTemplates.find(
              (t) => t.template_title === location.state.newTemplateTitle
            );
            if (selectedTemplate) {
              setIsDirty(true);
              setFormData((prev) => ({
                ...prev,
                from_template: location.state.newTemplateTitle,
                company_id: selectedTemplate.company_id || prev.company_id,
                is_opening: selectedTemplate.is_opening || prev.is_opening,
                series: selectedTemplate.series || prev.series,
                multi_currency: selectedTemplate.multi_currency || false,
              }));
            }
          }
          if (location.state?.newModeOfPayment) {
            setIsDirty(true);
            setFormData((prev) => ({
              ...prev,
              mode_of_payment: location.state.newModeOfPayment,
            }));
          }
          window.history.replaceState({}, document.title);
        }
      } catch (err) {
        console.error("Error fetching dropdown data:", err);
      }
    };

    fetchDropdownData();
  }, [location.state]);

  useEffect(() => {
    const fetchJournalEntryDetails = async () => {
      setLoading(true);
      try {
        const response = await axios.get(`${API_BASE_URL}/journal-entries/${id}`, {
          headers: { Authorization: `Bearer ${authToken()}` },
        });
        const data = response.data;

        setFormData({
          entry_type: data.entry_type || "Journal Entry",
          from_template: data.from_template || "",
          series: data.series || "",
          company_id: data.company_id || "",
          posting_date: data.posting_date ? data.posting_date.split("T")[0] : "",
          payment_type: data.payment_type || "",
          paid_from: data.paid_from || "",
          paid_to: data.paid_to || "",
          reference_number: data.reference_number || "",
          reference_date: data.reference_date ? data.reference_date.split("T")[0] : "",
          bill_no: data.bill_no || "",
          bill_date: data.bill_date ? data.bill_date.split("T")[0] : "",
          due_date: data.due_date ? data.due_date.split("T")[0] : "",
          mode_of_payment: data.mode_of_payment || "",
          is_opening: data.is_opening || "No",
          user_remark: data.user_remark || "",
          amended_from: data.amended_from || data.amended_from_id || null,
          status: data.status || "Draft",
          multi_currency: data.multi_currency || false,
          custom_fields: data.custom_fields || {},
        });

        if (data.accounts && data.accounts.length > 0) {
          setAccounts(
            data.accounts.map((acc) => ({
              ...acc,
              account: acc.account || "",
              party_type: acc.party_type || "",
              party: acc.party || "",
              debit: acc.debit || 0,
              credit: acc.credit || 0,
              selected: false,
            }))
          );
        } else {
          setAccounts([
            { account: "", party_type: "", party: "", debit: 0, credit: 0, selected: false },
          ]);
        }
        setIsDirty(false);
        const loadedStatus = data.status || "Draft";
        if (loadedStatus === "Draft") {
          const saved = sessionStorage.getItem(`je_submit_stage_${id}`);
          setDraftWorkflowStage(saved === "submit" ? "submit" : "save");
        } else {
          sessionStorage.removeItem(`je_submit_stage_${id}`);
          setDraftWorkflowStage("save");
        }
      } catch (err) {
        console.error("Failed to fetch journal entry details:", err);
        setError("Failed to load journal entry details. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchJournalEntryDetails();
    }
  }, [id]);

  useEffect(() => {
    if (location.state && location.state.activeAccountRowIndex !== undefined) {
      const idx = location.state.activeAccountRowIndex;
      const newValue =
        location.state.newSupplierValue ||
        location.state.newCustomerValue ||
        location.state.newSupplier ||
        location.state.newCustomer;

      if (newValue) {
        setIsDirty(true);
        setAccounts((prevAccounts) => {
          const newAccounts = [...prevAccounts];
          if (newAccounts[idx]) {
            newAccounts[idx] = { ...newAccounts[idx], party: newValue };
          }
          return newAccounts;
        });

        const stateCopy = { ...location.state };
        delete stateCopy.newSupplierValue;
        delete stateCopy.newCustomerValue;
        delete stateCopy.newSupplier;
        delete stateCopy.newCustomer;
        delete stateCopy.activeAccountRowIndex;

        navigate(location.pathname + location.search, { replace: true, state: stateCopy });
      }
    }
  }, [location.state, navigate, location.pathname, location.search]);

  const handleChange = (e) => {
    if (isLocked) return;
    const { name, value, type, checked } = e.target;
    setIsDirty(true);
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleTemplateChange = (title) => {
    if (isLocked) return;
    setIsDirty(true);
    const selectedTemplate = templateOptions.find((t) => t.template_title === title);
    if (selectedTemplate) {
      setFormData((prev) => ({
        ...prev,
        from_template: title,
        company_id: selectedTemplate.company_id || prev.company_id,
        is_opening: selectedTemplate.is_opening || prev.is_opening,
        series: selectedTemplate.series || prev.series,
        multi_currency: selectedTemplate.multi_currency || false,
      }));
      if (selectedTemplate.accounts && selectedTemplate.accounts.length > 0) {
        setAccounts(
          selectedTemplate.accounts.map((a) => {
            let inferredPartyType = "";
            const matchedAccount = accountOptions.find(
              (acc) => (acc.account_name || acc.name || acc.id) === a.account
            );
            if (matchedAccount?.account_type) {
              if (matchedAccount.account_type === "Receivable") inferredPartyType = "Customer";
              else if (matchedAccount.account_type === "Payable") inferredPartyType = "Supplier";
              else if (matchedAccount.account_type === "Employee Advance")
                inferredPartyType = "Employee";
            }
            return {
              account: a.account,
              party_type: inferredPartyType,
              party: "",
              debit: 0,
              credit: 0,
              selected: false,
            };
          })
        );
      }
    } else {
      setFormData((prev) => ({ ...prev, from_template: title }));
    }
  };

  const customSections = useMemo(() => {
    const raw = journalEntryCustom?.getCustomSections?.() || [];
    return raw.filter((sec) => {
      if (!sec || sec.hidden || sec.is_visible === false) return false;
      const customFields = (sec.fields || []).filter((f) => f.is_custom || f.isCustom);
      return customFields.length > 0;
    });
  }, [journalEntryCustom]);

  const formSections = useMemo(() => {
    const core = [
      { id: "details", label: "Details", order: journalEntryCustom?.getSectionOrder?.("details", 1) ?? 1 },
      { id: "accounts", label: "Accounting Entries", order: journalEntryCustom?.getSectionOrder?.("accounting_entries", 2) ?? 2 },
      { id: "reference", label: "Reference Details", order: journalEntryCustom?.getSectionOrder?.("reference", 3) ?? 3 },
      { id: "more_info", label: "More Information", order: journalEntryCustom?.getSectionOrder?.("more_info", 4) ?? 4 },
    ];
    const dyn = customSections.map((sec, idx) => ({
      id: `custom_${sec.id}`,
      label: sec.label || `Custom Section ${idx + 1}`,
      order: journalEntryCustom?.getSectionOrder?.(sec.id, 10 + idx) ?? 10 + idx,
      sectionObj: sec,
    }));
    return [...core, ...dyn]
      .sort((a, b) => a.order - b.order)
      .map((sec, idx) => ({ ...sec, num: String(idx + 1).padStart(2, "0") }));
  }, [journalEntryCustom, customSections]);

  const lastMainSectionId = formSections[formSections.length - 1]?.id;

  const sections = useMemo(
    () => [
      { id: "main_form", label: "Details" },
      { id: "review", label: "Review" },
    ],
    []
  );

  useEffect(() => {
    if (activeStep >= sections.length) {
      setActiveStep(Math.max(0, sections.length - 1));
    }
  }, [sections.length, activeStep]);

  const currentSection = sections[activeStep] || sections[0];
  const isMainFormPage = currentSection?.id === "main_form";

  const jumpToFormSection = (sectionDomId) => {
    setActiveStep(0);
    requestAnimationFrame(() => {
      const el = document.getElementById(sectionDomId);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  };

  const isSectionComplete = (secId) => {
    if (secId === "main_form") {
      return (
        Boolean(formData.entry_type && formData.posting_date && formData.company_id) &&
        accounts.some((a) => a.account && (parseFloat(a.debit) > 0 || parseFloat(a.credit) > 0))
      );
    }
    return false;
  };

  const renderSectionCustomFields = (sectionKey) => {
    const fields = journalEntryCustom?.getCustomFieldsForSection?.(sectionKey) || [];
    if (!fields.length) return null;
    return fields.map((cf) => (
      <div
        key={cf.fieldname || cf.id}
        className="clp-form-group"
        style={journalEntryCustom?.getFieldSpanStyle?.(cf.fieldname) || undefined}
      >
        <DynamicCustomField
          field={cf}
          value={(formData.custom_fields || {})[cf.fieldname] ?? cf.default_value ?? ""}
          onChange={handleCustomFieldChange}
          readOnly={isLocked || journalEntryCustom?.isFieldReadOnly?.(cf.fieldname)}
        />
      </div>
    ));
  };

  const totalDebit = accounts.reduce((sum, row) => sum + (parseFloat(row.debit) || 0), 0);
  const totalCredit = accounts.reduce((sum, row) => sum + (parseFloat(row.credit) || 0), 0);
  const balanceDiff = Math.abs(totalDebit - totalCredit);
  const isBalanced = balanceDiff < 0.005;

  const handleSave = async (
    newStatus = null,
    overrides = {},
    { advanceToSubmitStage = false, enterSaveAfterAmend = false } = {}
  ) => {
    const statusToSave = newStatus || formData.status;
    if (statusToSave === "Cancelled") {
      const confirmed = await confirmAction(
        "Are you sure you want to cancel this Journal Entry?",
        { title: "Confirm Cancellation", doctype: "JournalEntry", isDestructive: true }
      );
      if (!confirmed) return;
    }

    setSaving(true);
    setError("");
    setSuccess(false);

    const validAccounts = accounts.filter(
      (a) => a.account || parseFloat(a.debit) > 0 || parseFloat(a.credit) > 0
    );

    if (validAccounts.length === 0) {
      const msg = "Please add at least one valid accounting entry.";
      setError(msg);
      window.alert(msg, "JournalEntry");
      setSaving(false);
      return;
    }

    const customValErr = journalEntryCustom?.validateRequiredFields?.({
      ...formData,
      ...(formData.custom_fields || {}),
    });
    if (Array.isArray(customValErr) && customValErr.length > 0) {
      const msg = `Please fill required custom fields: ${customValErr.join(", ")}`;
      setError(msg);
      window.alert(msg, "JournalEntry");
      setSaving(false);
      return;
    }
    if (typeof customValErr === "string" && customValErr.trim()) {
      setError(customValErr);
      window.alert(customValErr, "JournalEntry");
      setSaving(false);
      return;
    }

    if (formData.entry_type === "Payment Entry") {
      if (!formData.payment_type) {
        const msg = "Payment Type is required for Payment Entries.";
        setError(msg);
        window.alert(msg, "JournalEntry");
        setSaving(false);
        return;
      }
      if (!formData.paid_from) {
        const msg = "Account Paid From is required for Payment Entries.";
        setError(msg);
        window.alert(msg, "JournalEntry");
        setSaving(false);
        return;
      }
      if (!formData.paid_to) {
        const msg = "Account Paid To is required for Payment Entries.";
        setError(msg);
        window.alert(msg, "JournalEntry");
        setSaving(false);
        return;
      }
    }

    const payload = {
      ...formData,
      custom_fields: formData.custom_fields || {},
      ...overrides,
      status: statusToSave,
      reference_date: formData.reference_date || null,
      bill_date: formData.bill_date || null,
      due_date: formData.due_date || null,
      company_id: formData.company_id || null,
      from_template: formData.from_template || null,
      reference_number: formData.reference_number || null,
      user_remark: formData.user_remark || null,
      bill_no: formData.bill_no || null,
      mode_of_payment: formData.mode_of_payment || null,
      is_opening: formData.is_opening || null,
      accounts: validAccounts.map((row) => ({
        account: row.account,
        party_type: row.party_type || null,
        party: row.party || null,
        debit: parseFloat(row.debit) || 0,
        credit: parseFloat(row.credit) || 0,
      })),
    };

    try {
      const response = await axios.put(`${API_BASE_URL}/journal-entries/${id}`, payload, {
        headers: { Authorization: `Bearer ${authToken()}` },
      });

      const updatedData = response.data || {};
      setFormData((prev) => ({
        ...prev,
        status: updatedData.status || statusToSave,
        series: updatedData.series || overrides.series || prev.series,
        amended_from: updatedData.amended_from || overrides.amended_from || prev.amended_from,
      }));
      setIsDirty(false);
      const nextStatus = updatedData.status || statusToSave;
      if (nextStatus === "Draft" && advanceToSubmitStage) {
        sessionStorage.setItem(`je_submit_stage_${id}`, "submit");
        setDraftWorkflowStage("submit");
        setSuccessMessage("Saved! Click Submit to finalize.");
        window.alert("Journal Entry Saved Successfully! Click Submit to finalize.", "JournalEntry");
      } else if (nextStatus === "Draft" && enterSaveAfterAmend) {
        sessionStorage.setItem(`je_submit_stage_${id}`, "save");
        setDraftWorkflowStage("save");
        setSuccessMessage("Amended! Click Save to continue.");
        window.alert("Journal Entry Amended! Make your changes and click Save.", "JournalEntry");
      } else {
        if (nextStatus !== "Draft") {
          sessionStorage.removeItem(`je_submit_stage_${id}`);
          setDraftWorkflowStage("save");
        }
        if (statusToSave !== "Cancelled") {
          const msg =
            statusToSave === "Submitted"
              ? "Journal Entry Submitted Successfully!"
              : `Journal Entry successfully ${statusToSave.toLowerCase()}!`;
          setSuccessMessage(msg);
          window.alert(msg, "JournalEntry");
        }
      }
      if (statusToSave !== "Cancelled") {
        setSuccess(true);
        setTimeout(() => setSuccess(false), 3000);
      }
      setActivityRefreshKey((prev) => prev + 1);
    } catch (err) {
      console.error(err);
      let errorMsg = "An error occurred while updating the Journal Entry.";
      if (err.response?.data?.detail) {
        errorMsg =
          typeof err.response.data.detail === "string"
            ? err.response.data.detail
            : JSON.stringify(err.response.data.detail);
      }
      setError(errorMsg);
      window.alert(errorMsg, "JournalEntry");
    } finally {
      setSaving(false);
    }
  };

  const handleAmend = () => {
    const baseSeries = formData.series || `ACC-JV-${id}`;
    let newSeries = `${baseSeries}-1`;
    const match = baseSeries.match(/^(.*)-(\d+)$/);
    if (match) {
      const prefix = match[1];
      const num = parseInt(match[2], 10);
      newSeries = `${prefix}-${num + 1}`;
    }
    handleSave("Draft", { series: newSeries, amended_from: String(id) }, { enterSaveAfterAmend: true });
  };

  const handleDelete = async () => {
    setShowMoreMenu(false);
    const confirmed = await confirmAction(
      "Are you sure you want to delete this Journal Entry?",
      { title: "Confirm Deletion", doctype: "JournalEntry", isDestructive: true }
    );
    if (!confirmed) return;
    try {
      setSaving(true);
      await axios.delete(`${API_BASE_URL}/journal-entries/${id}`, {
        headers: { Authorization: `Bearer ${authToken()}` },
      });
      window.alert("Journal Entry Deleted Successfully!", "JournalEntry");
      navigate("/journal-entries");
    } catch (err) {
      console.error("Failed to delete journal entry:", err);
      const errMsg = err.response?.data?.detail || "Failed to delete Journal Entry. Only Draft entries may be deleted.";
      setError(errMsg);
      window.alert(errMsg, "JournalEntry");
    } finally {
      setSaving(false);
    }
  };

  const companyName =
    companies.find((c) => String(c.id) === String(formData.company_id))?.company_name ||
    formData.company_id ||
    "--";

  const displaySeries = formData.series || `ACC-JV-${id}`;
  const initials = (formData.entry_type || "JE")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || "")
    .join("") || "JE";

  const copyIdValue = () => {
    if (!displaySeries) return;
    navigator.clipboard.writeText(displaySeries);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  const openDatePicker = (e) => {
    if (isLocked) return;
    try {
      if (typeof e.target.showPicker === "function") {
        e.target.showPicker();
      }
    } catch {
      // Browser may block programmatic picker outside trusted gesture
    }
  };

  if (loading) {
    return (
      <>
        <style>{detailPageCss}</style>
        <div className="clp-page clp-page--detail lead-page clp-je-detail-page" data-doctype="JournalEntry">
          <div style={{ padding: "48px 20px", textAlign: "center", color: "var(--clp-text-secondary)" }}>
            Loading Journal Entry...
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <style>{detailPageCss}</style>
      <div className="clp-page clp-page--detail lead-page clp-je-detail-page" data-doctype="JournalEntry">
        {/* ── 1. TOP HEADER BAR (EXACT LEAD DETAIL SCREEN) ── */}
        <header className="clp-header">
          <div className="clp-header-left">
            <button
              type="button"
              className="uiverse-back-btn"
              onClick={() => navigate("/journal-entries")}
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

            <div className="clp-lead-name-col">
              <div className="clp-lead-name-row">
                <span className="clp-lead-name" title={displaySeries}>
                  {displaySeries}
                </span>
                {isDirty && !isLocked && (
                  <span className="clp-unsaved-badge">Unsaved changes</span>
                )}
              </div>
            </div>
          </div>

          <div className="clp-header-actions">
            <div style={{ position: "relative" }} ref={moreMenuRef}>
              <button
                type="button"
                className="clp-more-menu-btn clp-header-more-btn"
                onClick={() => setShowMoreMenu((prev) => !prev)}
                aria-label="More options"
                title="More actions"
              >
                <MoreVertical size={14} />
              </button>

              {showMoreMenu && (
                <div className="clp-more-dropdown-menu">
                  <div className="clp-more-dropdown-item" onClick={handleOpenCustomize}>
                    <Settings size={14} />
                    <span>Customize Form</span>
                  </div>
                  <div
                    className="clp-more-dropdown-item"
                    onClick={() => {
                      setShowMoreMenu(false);
                      navigate(`/print/${encodeURIComponent(getDoctypeAlias("Journal Entry"))}/${id}`);
                    }}
                  >
                    <Printer size={14} />
                    <span>Print View</span>
                  </div>
                  {formData.status === "Draft" && (
                    <PermissionGuard doctype="Journal Entry" action="delete">
                      <div
                        className="clp-more-dropdown-item"
                        style={{ color: "#ef4444" }}
                        onClick={handleDelete}
                      >
                        <Trash2 size={14} />
                        <span>Delete Entry</span>
                      </div>
                    </PermissionGuard>
                  )}
                </div>
              )}
            </div>

            {formData.status === "Draft" && draftWorkflowStage === "save" && (
              <PermissionGuard doctype="Journal Entry" action="write">
                <button
                  type="button"
                  className="primary-btn-3d clp-save-btn-compact"
                  onClick={() => handleSave("Draft", {}, { advanceToSubmitStage: true })}
                  disabled={saving}
                  title="Save Journal Entry"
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
              </PermissionGuard>
            )}

            {formData.status === "Draft" && draftWorkflowStage === "submit" && (
              <PermissionGuard doctype="Journal Entry" action="write">
                <button
                  type="button"
                  className="primary-btn-3d clp-save-btn-compact"
                  onClick={() => handleSave("Submitted")}
                  disabled={saving}
                  title="Submit Journal Entry"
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
              </PermissionGuard>
            )}

            {formData.status === "Submitted" && (
              <PermissionGuard doctype="Journal Entry" action="write">
                <button
                  type="button"
                  className="clp-btn-action clp-btn-cancel"
                  onClick={() => handleSave("Cancelled")}
                  disabled={saving}
                  title="Cancel Journal Entry"
                  style={{ gap: "6px" }}
                >
                  <XCircle size={14} />
                  <span>{saving ? "Cancelling..." : "Cancel"}</span>
                </button>
              </PermissionGuard>
            )}

            {formData.status === "Cancelled" && (
              <PermissionGuard doctype="Journal Entry" action="write">
                <button
                  type="button"
                  className="primary-btn-3d clp-save-btn-compact"
                  onClick={handleAmend}
                  disabled={saving}
                  title="Amend Journal Entry"
                >
                  <div className="button-outer">
                    <div className="button-inner">
                      <span>
                        <RotateCcw size={13} strokeWidth={2.5} />
                        {saving ? "Amending..." : "Amend"}
                      </span>
                    </div>
                  </div>
                </button>
              </PermissionGuard>
            )}
          </div>
        </header>

        {/* ── 2. 5-CARD METRIC STRIP (EXACT LEAD DETAIL SCREEN) ── */}
        <div className="clp-metric-strip">
          {/* Card 1: Entry ID */}
          <div className="clp-metric-card">
            <div
              className="clp-metric-icon"
              style={{
                background: "var(--lp-metric-icon-bg-green)",
                color: "var(--lp-metric-icon-color-green)",
              }}
            >
              <FileText size={17} />
            </div>
            <div style={{ minWidth: 0, overflow: "hidden", flex: 1 }}>
              <div
                className="clp-metric-label"
                style={{ display: "flex", alignItems: "center", gap: "8px" }}
              >
                <span>ENTRY ID</span>
                {copiedId && (
                  <span
                    style={{
                      background: "#10b981",
                      color: "#ffffff",
                      padding: "1px 6px",
                      borderRadius: "4px",
                      fontSize: "10px",
                      fontWeight: 700,
                      textTransform: "none",
                    }}
                  >
                    Copied!
                  </span>
                )}
              </div>
              <div
                className="clp-metric-value"
                style={{ display: "flex", alignItems: "center", gap: "6px", marginTop: "2px" }}
              >
                <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>
                  {displaySeries}
                </span>
                <button
                  type="button"
                  onClick={copyIdValue}
                  title="Copy Entry ID"
                  style={{
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    color: copiedId ? "#10b981" : "var(--lp-text-muted)",
                    padding: "2px",
                    display: "inline-flex",
                    alignItems: "center",
                    flexShrink: 0,
                  }}
                >
                  {copiedId ? <Check size={13} color="#10b981" /> : <Copy size={13} />}
                </button>
              </div>
            </div>
          </div>

          {/* Card 2: Total Debit */}
          <div className="clp-metric-card">
            <div
              className="clp-metric-icon"
              style={{
                background: "var(--lp-metric-icon-bg-green)",
                color: "var(--lp-metric-icon-color-green)",
                fontSize: "16px",
                fontWeight: 700,
              }}
            >
              Dr
            </div>
            <div style={{ minWidth: 0, overflow: "hidden" }}>
              <div className="clp-metric-label">TOTAL DEBIT</div>
              <div
                className="clp-metric-value"
                style={{
                  color: totalDebit > 0 ? "var(--lp-accent-primary)" : "var(--lp-text-muted)",
                  marginTop: "2px",
                }}
              >
                {totalDebit.toFixed(2)}
              </div>
            </div>
          </div>

          {/* Card 3: Total Credit */}
          <div className="clp-metric-card">
            <div
              className="clp-metric-icon"
              style={{
                background: isBalanced
                  ? "var(--lp-metric-icon-bg-blue)"
                  : "var(--lp-metric-icon-bg-amber)",
                color: isBalanced
                  ? "var(--lp-metric-icon-color-blue)"
                  : "var(--lp-metric-icon-color-amber)",
                fontSize: "16px",
                fontWeight: 700,
              }}
            >
              Cr
            </div>
            <div style={{ minWidth: 0, overflow: "hidden" }}>
              <div className="clp-metric-label">
                {isBalanced ? "TOTAL CREDIT" : `DIFF: ${balanceDiff.toFixed(2)}`}
              </div>
              <div className="clp-metric-value" style={{ marginTop: "2px" }}>
                {totalCredit.toFixed(2)}
              </div>
            </div>
          </div>

          {/* Card 4: Posting Date */}
          <div className="clp-metric-card">
            <div
              className="clp-metric-icon"
              style={{
                background: "var(--lp-metric-icon-bg-slate)",
                color: "var(--lp-metric-icon-color-slate)",
              }}
            >
              <Calendar size={17} />
            </div>
            <div style={{ minWidth: 0, overflow: "hidden" }}>
              <div className="clp-metric-label">POSTING DATE</div>
              <div className="clp-metric-value" style={{ marginTop: "2px" }}>
                {formData.posting_date || "--"}
              </div>
            </div>
          </div>

          {/* Card 5: Company & Type */}
          <div className="clp-metric-card">
            <div
              className="clp-metric-icon"
              style={{
                background: "var(--lp-metric-icon-bg-slate)",
                color: "var(--lp-metric-icon-color-slate)",
              }}
            >
              <Building2 size={17} />
            </div>
            <div style={{ minWidth: 0, overflow: "hidden" }}>
              <div className="clp-metric-label">TYPE & COMPANY</div>
              <div className="clp-metric-value" style={{ marginTop: "2px" }}>
                {formData.entry_type}
                {companyName !== "--" ? ` · ${companyName}` : ""}
              </div>
            </div>
          </div>
        </div>

        {/* ── 3. MAIN WORKSPACE WITH 2-COLUMN LEAD DETAIL LAYOUT ── */}
        <div className="clp-workspace">
          <div className="clp-workspace-inner">
            {(error || success) && (
              <div
                className={error ? "clp-alert clp-alert-error" : "clp-alert clp-alert-success"}
                style={{ marginBottom: "10px" }}
              >
                {error || successMessage}
              </div>
            )}

            <form
              id="details-je-form"
              onSubmit={(e) => {
                e.preventDefault();
                if (!isLocked) handleSave("Draft");
              }}
              className="clp-main-content-layout"
            >
              {/* ── LEFT COLUMN: STEPPER + SECTION CARDS ── */}
              <div className="clp-form-column" style={{ gap: "14px" }}>
                <div className="clp-stepper-bar" role="tablist" aria-label="Journal Entry Sections">
                  {sections.map((sec, idx) => {
                    const active = idx === activeStep;
                    const done = !active && isSectionComplete(sec.id);
                    return (
                      <div
                        key={sec.id}
                        role="tab"
                        aria-selected={active}
                        tabIndex={0}
                        className={`clp-step-item ${active ? "active" : ""} ${done ? "done" : ""}`}
                        onClick={() => setActiveStep(idx)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            setActiveStep(idx);
                          }
                        }}
                      >
                        <div className="clp-step-badge">
                          {done ? <Check size={12} strokeWidth={3} /> : String(idx + 1).padStart(2, "0")}
                        </div>
                        <div className="clp-step-info">
                          <span className="clp-step-title">{sec.label}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* SINGLE-PAGE SECTIONS (EXCEPT REVIEW) */}
                {isMainFormPage &&
                  formSections.map((sec) => (
                    <div
                      key={sec.id}
                      id={`je-sec-${sec.id}`}
                      className="clp-section-card"
                      data-section={sec.id}
                    >
                      <div className="clp-section-header">
                        <div className="clp-section-header-left">
                          <div className="clp-section-number-badge">{sec.num}</div>
                          <div className="clp-section-title-wrap">
                            <h2 className="clp-section-title">
                              {sec.label}
                            </h2>
                            <span className="clp-section-desc">
                              {sec.id === "details" && "Voucher type, naming series, company and posting date"}
                              {sec.id === "accounts" && "Debit and credit accounting rows for this entry"}
                              {sec.id === "reference" && "Supplier bill, due date and payment reference details"}
                              {sec.id === "more_info" && "Mode of payment, opening flag, multi-currency and remarks"}
                              {sec.id.startsWith("custom_") && "Additional custom details"}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="clp-section-body">
                        {/* ── DETAILS ── */}
                        {sec.id === "details" && (
                          <div className="clp-grid-2">
                            {!journalEntryCustom?.isFieldHidden("entry_type") && (
                              <div className="clp-form-group" data-fieldname="entry_type">
                                <label className="clp-label">
                                  <span>
                                    {journalEntryCustom?.getFieldLabel("entry_type", "Entry Type")}
                                    {journalEntryCustom?.isFieldRequired("entry_type", true) && (
                                      <span className="clp-required-star">*</span>
                                    )}
                                  </span>
                                </label>
                                <ClickToCopy text={formData.entry_type} disabled={isLocked}>
                                  <select
                                    name="entry_type"
                                    value={formData.entry_type}
                                    onChange={handleChange}
                                    className="clp-select"
                                    disabled={isLocked || journalEntryCustom?.isFieldReadOnly?.("entry_type")}
                                  >
                                    <option value="Journal Entry">Journal Entry</option>
                                    <option value="Inter Company Journal Entry">Inter Company Journal Entry</option>
                                    <option value="Bank Entry">Bank Entry</option>
                                    <option value="Cash Entry">Cash Entry</option>
                                    <option value="Credit Card Entry">Credit Card Entry</option>
                                    <option value="Debit Note">Debit Note</option>
                                    <option value="Credit Note">Credit Note</option>
                                    <option value="Contra Entry">Contra Entry</option>
                                    <option value="Excise Entry">Excise Entry</option>
                                    <option value="Write Off Entry">Write Off Entry</option>
                                    <option value="Opening Entry">Opening Entry</option>
                                    <option value="Depreciation Entry">Depreciation Entry</option>
                                    <option value="Exchange Rate Revaluation">Exchange Rate Revaluation</option>
                                    <option value="Exchange Gain Or Loss">Exchange Gain Or Loss</option>
                                    <option value="Deferred Revenue">Deferred Revenue</option>
                                    <option value="Deferred Expense">Deferred Expense</option>
                                    <option value="Payment Entry">Payment Entry</option>
                                  </select>
                                </ClickToCopy>
                              </div>
                            )}

                            {!journalEntryCustom?.isFieldHidden("from_template") && (
                              <div className="clp-form-group" data-fieldname="from_template">
                                <label className="clp-label">
                                  <span>{journalEntryCustom?.getFieldLabel("from_template", "From Template")}</span>
                                </label>
                                <ClickToCopy text={formData.from_template} disabled={isLocked}>
                                  <select
                                    name="from_template"
                                    value={formData.from_template}
                                    onChange={(e) => {
                                      if (e.target.value === "CREATE_NEW") {
                                        navigate("/journal-entry-templates/new", {
                                          state: { returnTo: `/journal-entries/${id}` },
                                        });
                                      } else {
                                        handleTemplateChange(e.target.value);
                                      }
                                    }}
                                    className="clp-select"
                                    disabled={isLocked || journalEntryCustom?.isFieldReadOnly?.("from_template")}
                                  >
                                    <option value="">Select Template...</option>
                                    {templateOptions.map((tpl, idx) => (
                                      <option key={tpl.id || idx} value={tpl.template_title}>
                                        {tpl.template_title}
                                      </option>
                                    ))}
                                    {!isLocked && (
                                      <option value="CREATE_NEW" style={{ fontWeight: "bold" }}>
                                        + Create a new Journal Entry Template
                                      </option>
                                    )}
                                  </select>
                                </ClickToCopy>
                              </div>
                            )}

                            {!journalEntryCustom?.isFieldHidden("series") && (
                              <div className="clp-form-group" data-fieldname="series">
                                <label className="clp-label">
                                  <span>
                                    {journalEntryCustom?.getFieldLabel("series", "Series")}
                                    {journalEntryCustom?.isFieldRequired("series", true) && (
                                      <span className="clp-required-star">*</span>
                                    )}
                                  </span>
                                </label>
                                <ClickToCopy text={formData.series} disabled={isLocked || Boolean(formData.series)}>
                                  <input
                                    type="text"
                                    name="series"
                                    value={formData.series}
                                    onChange={handleChange}
                                    list="je-series-options"
                                    className="clp-input"
                                    disabled={isLocked || journalEntryCustom?.isFieldReadOnly?.("series")}
                                  />
                                  <datalist id="je-series-options">
                                    {seriesOptions.map((opt, i) => (
                                      <option key={i} value={opt} />
                                    ))}
                                  </datalist>
                                </ClickToCopy>
                              </div>
                            )}

                            {!journalEntryCustom?.isFieldHidden("company_id") && (
                              <div className="clp-form-group" data-fieldname="company_id">
                                <label className="clp-label">
                                  <span>
                                    {journalEntryCustom?.getFieldLabel("company_id", "Company")}
                                    {journalEntryCustom?.isFieldRequired("company_id", true) && (
                                      <span className="clp-required-star">*</span>
                                    )}
                                  </span>
                                </label>
                                <ClickToCopy text={companyName} disabled={isLocked}>
                                  <select
                                    name="company_id"
                                    value={formData.company_id}
                                    onChange={handleChange}
                                    className="clp-select"
                                    disabled={isLocked || journalEntryCustom?.isFieldReadOnly?.("company_id")}
                                  >
                                    <option value="" disabled>
                                      Select Company
                                    </option>
                                    {companies.map((c, i) => (
                                      <option key={i} value={c.id}>
                                        {c.company_name || c.id}
                                      </option>
                                    ))}
                                  </select>
                                </ClickToCopy>
                              </div>
                            )}

                            {!journalEntryCustom?.isFieldHidden("posting_date") && (
                              <div className="clp-form-group" data-fieldname="posting_date">
                                <label className="clp-label">
                                  <span>
                                    {journalEntryCustom?.getFieldLabel("posting_date", "Posting Date")}
                                    {journalEntryCustom?.isFieldRequired("posting_date", true) && (
                                      <span className="clp-required-star">*</span>
                                    )}
                                  </span>
                                </label>
                                <ClickToCopy text={formData.posting_date} disabled={isLocked}>
                                  <input
                                    type="date"
                                    name="posting_date"
                                    onClick={openDatePicker}
                                    value={formData.posting_date}
                                    onChange={handleChange}
                                    className="clp-input"
                                    disabled={isLocked || journalEntryCustom?.isFieldReadOnly?.("posting_date")}
                                  />
                                </ClickToCopy>
                              </div>
                            )}

                            {formData.amended_from && (
                              <div className="clp-form-group" data-fieldname="amended_from">
                                <label className="clp-label">
                                  <span>Amended From</span>
                                </label>
                                <ClickToCopy text={String(formData.amended_from)} disabled>
                                  <input
                                    type="text"
                                    className="clp-input"
                                    value={`#${formData.amended_from}`}
                                    readOnly
                                    disabled
                                  />
                                </ClickToCopy>
                              </div>
                            )}

                            {formData.entry_type === "Payment Entry" && (
                              <>
                                {!journalEntryCustom?.isFieldHidden("payment_type") && (
                                  <div className="clp-form-group" data-fieldname="payment_type">
                                    <label className="clp-label">
                                      <span>
                                        {journalEntryCustom?.getFieldLabel("payment_type", "Payment Type")}
                                        <span className="clp-required-star">*</span>
                                      </span>
                                    </label>
                                    <ClickToCopy text={formData.payment_type} disabled={isLocked}>
                                      <select
                                        name="payment_type"
                                        value={formData.payment_type || ""}
                                        onChange={handleChange}
                                        className="clp-select"
                                        disabled={isLocked || journalEntryCustom?.isFieldReadOnly?.("payment_type")}
                                      >
                                        <option value="">Select Payment Type</option>
                                        <option value="Receive">Receive</option>
                                        <option value="Pay">Pay</option>
                                        <option value="Internal Transfer">Internal Transfer</option>
                                      </select>
                                    </ClickToCopy>
                                  </div>
                                )}

                                {!journalEntryCustom?.isFieldHidden("paid_from") && (
                                  <div className="clp-form-group" data-fieldname="paid_from">
                                    <label className="clp-label">
                                      <span>
                                        {journalEntryCustom?.getFieldLabel("paid_from", "Account Paid From")}
                                        <span className="clp-required-star">*</span>
                                      </span>
                                    </label>
                                    <ClickToCopy text={formData.paid_from} disabled={isLocked}>
                                      <SearchableSelect
                                        value={formData.paid_from || ""}
                                        onChange={(val) => {
                                          setIsDirty(true);
                                          setFormData((prev) => ({ ...prev, paid_from: val }));
                                        }}
                                        options={accountOptions.map((acc) => ({
                                          value: acc.account_name || acc.name || acc.id,
                                          label: acc.account_name || acc.name || acc.id,
                                        }))}
                                        placeholder="Select Account Paid From"
                                        disabled={isLocked || journalEntryCustom?.isFieldReadOnly?.("paid_from")}
                                      />
                                    </ClickToCopy>
                                  </div>
                                )}

                                {!journalEntryCustom?.isFieldHidden("paid_to") && (
                                  <div className="clp-form-group" data-fieldname="paid_to">
                                    <label className="clp-label">
                                      <span>
                                        {journalEntryCustom?.getFieldLabel("paid_to", "Account Paid To")}
                                        <span className="clp-required-star">*</span>
                                      </span>
                                    </label>
                                    <ClickToCopy text={formData.paid_to} disabled={isLocked}>
                                      <SearchableSelect
                                        value={formData.paid_to || ""}
                                        onChange={(val) => {
                                          setIsDirty(true);
                                          setFormData((prev) => ({ ...prev, paid_to: val }));
                                        }}
                                        options={accountOptions.map((acc) => ({
                                          value: acc.account_name || acc.name || acc.id,
                                          label: acc.account_name || acc.name || acc.id,
                                        }))}
                                        placeholder="Select Account Paid To"
                                        disabled={isLocked || journalEntryCustom?.isFieldReadOnly?.("paid_to")}
                                      />
                                    </ClickToCopy>
                                  </div>
                                )}
                              </>
                            )}

                            {renderSectionCustomFields("details")}
                          </div>
                        )}

                        {/* ── ACCOUNTING ENTRIES ── */}
                        {sec.id === "accounts" && (
                          <div>
                            <AccountingEntriesTable
                              accounts={accounts}
                              setAccounts={(updater) => {
                                if (isLocked) return;
                                setIsDirty(true);
                                setAccounts(updater);
                              }}
                              accountOptions={accountOptions}
                              setActiveAccountRowIndex={setActiveAccountRowIndex}
                              formData={formData}
                              handleFormChange={handleChange}
                              docTypeOptions={docTypeOptions}
                              supplierOptions={supplierOptions}
                              customerOptions={customerOptions}
                              isLocked={isLocked}
                              clpMode={true}
                              hideFooterRefs={true}
                            />
                            {renderSectionCustomFields("accounting_entries")}
                          </div>
                        )}

                        {/* ── REFERENCE DETAILS ── */}
                        {sec.id === "reference" && (
                          <div className="clp-grid-2">
                            {!journalEntryCustom?.isFieldHidden("bill_no") && (
                              <div className="clp-form-group" data-fieldname="bill_no">
                                <label className="clp-label">
                                  <span>{journalEntryCustom?.getFieldLabel("bill_no", "Bill No")}</span>
                                </label>
                                <ClickToCopy text={formData.bill_no} disabled={isLocked}>
                                  <input
                                    type="text"
                                    name="bill_no"
                                    value={formData.bill_no}
                                    onChange={handleChange}
                                    placeholder="e.g. BILL-001"
                                    className="clp-input"
                                    disabled={isLocked || journalEntryCustom?.isFieldReadOnly?.("bill_no")}
                                  />
                                </ClickToCopy>
                              </div>
                            )}

                            {!journalEntryCustom?.isFieldHidden("bill_date") && (
                              <div className="clp-form-group" data-fieldname="bill_date">
                                <label className="clp-label">
                                  <span>{journalEntryCustom?.getFieldLabel("bill_date", "Bill Date")}</span>
                                </label>
                                <ClickToCopy text={formData.bill_date} disabled={isLocked}>
                                  <input
                                    type="date"
                                    name="bill_date"
                                    onClick={openDatePicker}
                                    value={formData.bill_date}
                                    onChange={handleChange}
                                    className="clp-input"
                                    disabled={isLocked || journalEntryCustom?.isFieldReadOnly?.("bill_date")}
                                  />
                                </ClickToCopy>
                              </div>
                            )}

                            {!journalEntryCustom?.isFieldHidden("due_date") && (
                              <div className="clp-form-group" data-fieldname="due_date">
                                <label className="clp-label">
                                  <span>{journalEntryCustom?.getFieldLabel("due_date", "Due Date")}</span>
                                </label>
                                <ClickToCopy text={formData.due_date} disabled={isLocked}>
                                  <input
                                    type="date"
                                    name="due_date"
                                    onClick={openDatePicker}
                                    value={formData.due_date}
                                    onChange={handleChange}
                                    className="clp-input"
                                    disabled={isLocked || journalEntryCustom?.isFieldReadOnly?.("due_date")}
                                  />
                                </ClickToCopy>
                              </div>
                            )}

                            {!journalEntryCustom?.isFieldHidden("reference_number") && (
                              <div className="clp-form-group" data-fieldname="reference_number">
                                <label className="clp-label">
                                  <span>{journalEntryCustom?.getFieldLabel("reference_number", "Reference Number")}</span>
                                </label>
                                <ClickToCopy text={formData.reference_number} disabled={isLocked}>
                                  <input
                                    type="text"
                                    name="reference_number"
                                    value={formData.reference_number}
                                    onChange={handleChange}
                                    placeholder="Cheque / Transaction Reference"
                                    className="clp-input"
                                    disabled={isLocked || journalEntryCustom?.isFieldReadOnly?.("reference_number")}
                                  />
                                </ClickToCopy>
                              </div>
                            )}

                            {!journalEntryCustom?.isFieldHidden("reference_date") && (
                              <div className="clp-form-group" data-fieldname="reference_date">
                                <label className="clp-label">
                                  <span>{journalEntryCustom?.getFieldLabel("reference_date", "Reference Date")}</span>
                                </label>
                                <ClickToCopy text={formData.reference_date} disabled={isLocked}>
                                  <input
                                    type="date"
                                    name="reference_date"
                                    onClick={openDatePicker}
                                    value={formData.reference_date}
                                    onChange={handleChange}
                                    className="clp-input"
                                    disabled={isLocked || journalEntryCustom?.isFieldReadOnly?.("reference_date")}
                                  />
                                </ClickToCopy>
                              </div>
                            )}

                            {renderSectionCustomFields("reference")}
                          </div>
                        )}

                        {/* ── MORE INFORMATION ── */}
                        {sec.id === "more_info" && (
                          <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                            <div className="clp-grid-2">
                              {!journalEntryCustom?.isFieldHidden("mode_of_payment") && (
                                <div className="clp-form-group" data-fieldname="mode_of_payment">
                                  <label className="clp-label">
                                    <span>{journalEntryCustom?.getFieldLabel("mode_of_payment", "Mode of Payment")}</span>
                                  </label>
                                  <ClickToCopy text={formData.mode_of_payment} disabled={isLocked}>
                                    <select
                                      name="mode_of_payment"
                                      value={formData.mode_of_payment}
                                      onChange={(e) => {
                                        if (e.target.value === "CREATE_NEW") {
                                          navigate("/mode-of-payment/create", {
                                            state: { returnPath: `/journal-entries/${id}` },
                                          });
                                        } else {
                                          handleChange(e);
                                        }
                                      }}
                                      className="clp-select"
                                      disabled={isLocked || journalEntryCustom?.isFieldReadOnly?.("mode_of_payment")}
                                    >
                                      <option value="">Select Mode of Payment...</option>
                                      {paymentModes.map((pm, idx) => {
                                        const label = pm.mode_of_payment || pm.mode_name || pm.name || pm.id;
                                        return (
                                          <option key={pm.id || idx} value={label}>
                                            {label}
                                          </option>
                                        );
                                      })}
                                      {!isLocked && (
                                        <option value="CREATE_NEW" style={{ fontWeight: "bold" }}>
                                          + Create a new Mode of Payment
                                        </option>
                                      )}
                                    </select>
                                  </ClickToCopy>
                                </div>
                              )}

                              {!journalEntryCustom?.isFieldHidden("is_opening") && (
                                <div className="clp-form-group" data-fieldname="is_opening">
                                  <label className="clp-label">
                                    <span>{journalEntryCustom?.getFieldLabel("is_opening", "Is Opening")}</span>
                                  </label>
                                  <ClickToCopy text={formData.is_opening} disabled={isLocked}>
                                    <select
                                      name="is_opening"
                                      value={formData.is_opening}
                                      onChange={handleChange}
                                      className="clp-select"
                                      disabled={isLocked || journalEntryCustom?.isFieldReadOnly?.("is_opening")}
                                    >
                                      <option value="No">No</option>
                                      <option value="Yes">Yes</option>
                                    </select>
                                  </ClickToCopy>
                                </div>
                              )}

                              {!journalEntryCustom?.isFieldHidden("multi_currency") && (
                                <div
                                  className="clp-form-group"
                                  data-fieldname="multi_currency"
                                >
                                  <label className="clp-label">
                                    <span>
                                      {journalEntryCustom?.getFieldLabel("multi_currency", "Multi Currency")}
                                    </span>
                                  </label>
                                  <LeadToggleSwitch
                                    id="multiCurDetailJE"
                                    name="multi_currency"
                                    checked={Boolean(formData.multi_currency)}
                                    onChange={(checked) =>
                                      handleChange({
                                        target: { name: "multi_currency", type: "checkbox", checked },
                                      })
                                    }
                                    disabled={
                                      isLocked || journalEntryCustom?.isFieldReadOnly?.("multi_currency")
                                    }
                                  />
                                </div>
                              )}
                            </div>

                            {!journalEntryCustom?.isFieldHidden("user_remark") && (
                              <div className="clp-form-group" data-fieldname="user_remark">
                                <label className="clp-label">
                                  <span>{journalEntryCustom?.getFieldLabel("user_remark", "User Remark")}</span>
                                </label>
                                <ClickToCopy text={formData.user_remark} disabled={isLocked}>
                                  <textarea
                                    name="user_remark"
                                    value={formData.user_remark}
                                    onChange={handleChange}
                                    placeholder="Enter remarks or narration for this journal entry..."
                                    className="clp-input clp-textarea"
                                    disabled={isLocked || journalEntryCustom?.isFieldReadOnly?.("user_remark")}
                                  />
                                </ClickToCopy>
                              </div>
                            )}

                            <div className="clp-grid-2">{renderSectionCustomFields("more_info")}</div>
                          </div>
                        )}

                        {/* ── CUSTOM DYNAMIC SECTIONS ── */}
                        {sec.id.startsWith("custom_") && sec.sectionObj && (
                          <div className="clp-grid-2">
                            {(sec.sectionObj.fields || [])
                              .filter((f) => f.is_custom || f.isCustom)
                              .map((cf) => (
                                <div
                                  key={cf.fieldname || cf.id}
                                  className="clp-form-group"
                                  style={journalEntryCustom?.getFieldSpanStyle?.(cf.fieldname) || undefined}
                                >
                                  <DynamicCustomField
                                    field={cf}
                                    value={(formData.custom_fields || {})[cf.fieldname] ?? cf.default_value ?? ""}
                                    onChange={handleCustomFieldChange}
                                    readOnly={isLocked || journalEntryCustom?.isFieldReadOnly?.(cf.fieldname)}
                                  />
                                </div>
                              ))}
                          </div>
                        )}

                        {lastMainSectionId === sec.id && (
                          <div className="clp-section-footer">
                            <button
                              type="button"
                              className="clp-btn clp-btn-primary"
                              onClick={() => setActiveStep(1)}
                              style={{ marginLeft: "auto", display: "inline-flex", alignItems: "center", gap: "6px" }}
                            >
                              Next
                              <ChevronRight size={15} />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}

                {/* ── STEP 02: REVIEW CARD ── */}
                {currentSection?.id === "review" && (
                  <div className="clp-section-card" data-section="review">
                    <div className="clp-section-header">
                      <div className="clp-section-header-left">
                        <div className="clp-section-number-badge">02</div>
                        <div className="clp-section-title-wrap">
                          <h2 className="clp-section-title">Review</h2>
                          <span className="clp-section-desc">
                            Review all journal entry values before saving or submitting
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="clp-section-body">
                      <div className="clp-review-grid">
                        <div className="clp-review-card">
                          <div className="clp-review-card-header">
                            <span className="clp-review-card-title">
                              <FileText size={14} /> Journal Entry Details
                            </span>
                            <button
                              type="button"
                              className="clp-review-edit-btn"
                              onClick={() => jumpToFormSection("je-sec-details")}
                            >
                              <Edit3 size={12} /> Edit
                            </button>
                          </div>
                          <div className="clp-review-row">
                            <span className="clp-review-label">Entry Type:</span>
                            <span className="clp-review-value">{formData.entry_type || "--"}</span>
                          </div>
                          <div className="clp-review-row">
                            <span className="clp-review-label">From Template:</span>
                            <span className="clp-review-value">{formData.from_template || "--"}</span>
                          </div>
                          <div className="clp-review-row">
                            <span className="clp-review-label">Series:</span>
                            <span className="clp-review-value">{displaySeries}</span>
                          </div>
                          <div className="clp-review-row">
                            <span className="clp-review-label">Company:</span>
                            <span className="clp-review-value">{companyName}</span>
                          </div>
                          <div className="clp-review-row">
                            <span className="clp-review-label">Posting Date:</span>
                            <span className="clp-review-value">{formData.posting_date || "--"}</span>
                          </div>
                          <div className="clp-review-row">
                            <span className="clp-review-label">Status:</span>
                            <span className="clp-review-value">{formData.status}</span>
                          </div>
                        </div>

                        <div className="clp-review-card">
                          <div className="clp-review-card-header">
                            <span className="clp-review-card-title">
                              <ListChecks size={14} /> Accounting Entries
                            </span>
                            <button
                              type="button"
                              className="clp-review-edit-btn"
                              onClick={() => jumpToFormSection("je-sec-accounts")}
                            >
                              <Edit3 size={12} /> Edit
                            </button>
                          </div>
                          <div className="clp-review-row">
                            <span className="clp-review-label">Valid Rows:</span>
                            <span className="clp-review-value">
                              {accounts.filter((a) => a.account).length}
                            </span>
                          </div>
                          <div className="clp-review-row">
                            <span className="clp-review-label">Total Debit:</span>
                            <span className="clp-review-value">{totalDebit.toFixed(2)}</span>
                          </div>
                          <div className="clp-review-row">
                            <span className="clp-review-label">Total Credit:</span>
                            <span className="clp-review-value">{totalCredit.toFixed(2)}</span>
                          </div>
                          <div className="clp-review-row">
                            <span className="clp-review-label">Balance Status:</span>
                            <span
                              className="clp-review-value"
                              style={{ color: isBalanced ? "#10b981" : "#ef4444" }}
                            >
                              {isBalanced ? "Balanced" : `Diff ${balanceDiff.toFixed(2)}`}
                            </span>
                          </div>
                          <div className="clp-review-row">
                            <span className="clp-review-label">Multi Currency:</span>
                            <span className="clp-review-value">
                              {formData.multi_currency ? "Yes" : "No"}
                            </span>
                          </div>
                        </div>

                        <div className="clp-review-card">
                          <div className="clp-review-card-header">
                            <span className="clp-review-card-title">
                              <Layers size={14} /> Reference Details
                            </span>
                            <button
                              type="button"
                              className="clp-review-edit-btn"
                              onClick={() => jumpToFormSection("je-sec-reference")}
                            >
                              <Edit3 size={12} /> Edit
                            </button>
                          </div>
                          <div className="clp-review-row">
                            <span className="clp-review-label">Bill No:</span>
                            <span className="clp-review-value">{formData.bill_no || "--"}</span>
                          </div>
                          <div className="clp-review-row">
                            <span className="clp-review-label">Bill Date:</span>
                            <span className="clp-review-value">{formData.bill_date || "--"}</span>
                          </div>
                          <div className="clp-review-row">
                            <span className="clp-review-label">Due Date:</span>
                            <span className="clp-review-value">{formData.due_date || "--"}</span>
                          </div>
                          <div className="clp-review-row">
                            <span className="clp-review-label">Reference Number:</span>
                            <span className="clp-review-value">
                              {formData.reference_number || "--"}
                            </span>
                          </div>
                          <div className="clp-review-row">
                            <span className="clp-review-label">Reference Date:</span>
                            <span className="clp-review-value">{formData.reference_date || "--"}</span>
                          </div>
                        </div>

                        <div className="clp-review-card">
                          <div className="clp-review-card-header">
                            <span className="clp-review-card-title">
                              <Info size={14} /> Additional Information
                            </span>
                            <button
                              type="button"
                              className="clp-review-edit-btn"
                              onClick={() => jumpToFormSection("je-sec-more_info")}
                            >
                              <Edit3 size={12} /> Edit
                            </button>
                          </div>
                          <div className="clp-review-row">
                            <span className="clp-review-label">Mode of Payment:</span>
                            <span className="clp-review-value">
                              {formData.mode_of_payment || "--"}
                            </span>
                          </div>
                          <div className="clp-review-row">
                            <span className="clp-review-label">Is Opening:</span>
                            <span className="clp-review-value">{formData.is_opening || "No"}</span>
                          </div>
                          <div className="clp-review-row">
                            <span className="clp-review-label">User Remark:</span>
                            <span className="clp-review-value">{formData.user_remark || "--"}</span>
                          </div>
                        </div>
                      </div>

                      <div className="clp-section-footer">
                        <button
                          type="button"
                          className="clp-btn clp-btn-primary"
                          onClick={() => setActiveStep(0)}
                          style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
                        >
                          <ChevronLeft size={16} />
                          Previous
                        </button>

                        {formData.status === "Draft" ? (
                          <PermissionGuard doctype="Journal Entry" action="write">
                            {draftWorkflowStage === "amend" ? (
                              <button
                                type="button"
                                className="clp-btn clp-btn-primary"
                                onClick={handleAmend}
                                disabled={saving}
                                style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
                              >
                                <RotateCcw size={15} strokeWidth={2.5} />
                                Amend
                              </button>
                            ) : draftWorkflowStage === "submit" ? (
                              <button
                                type="button"
                                className="clp-btn clp-btn-primary"
                                onClick={() => handleSave("Draft", {}, { advanceToSaveStage: true })}
                                disabled={saving}
                                style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
                              >
                                <CheckCircle2 size={16} strokeWidth={2.5} />
                                {saving ? "Submitting..." : "Submit"}
                              </button>
                            ) : (
                              <button
                                type="button"
                                className="clp-btn clp-btn-primary"
                                onClick={() => handleSave("Submitted")}
                                disabled={saving}
                                style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
                              >
                                <Check size={16} strokeWidth={2.5} />
                                {saving ? "Saving..." : "Save"}
                              </button>
                            )}
                          </PermissionGuard>
                        ) : (
                          <span
                            style={{
                              fontSize: "12px",
                              fontWeight: 600,
                              color: "var(--clp-text-muted)",
                            }}
                          >
                            Document is {formData.status} (Read-only)
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* ── RIGHT COLUMN: LIVE SUMMARY SIDEBAR (EXACT LEAD DETAIL) ── */}
              <aside className="clp-live-summary-sidebar">
                <div className="clp-summary-header">
                  <div className="clp-summary-header-left">
                    <Sparkles size={15} className="clp-summary-sparkle-icon" />
                    <span>Live Summary</span>
                  </div>
                  <span className="clp-summary-doctype-badge">Journal Entry</span>
                </div>

                {/* Identity Header */}
                <div className="clp-summary-identity-header">
                  <div className="clp-summary-identity-avatar">{initials}</div>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <h3 className="clp-summary-identity-name">{displaySeries}</h3>
                    <span className="clp-summary-identity-sub">
                      {formData.entry_type} · {formData.status}
                    </span>
                  </div>
                </div>

                {/* Collapsible Section Accordions */}
                <div className="clp-summary-accordion-list">
                  {/* Totals Accordion */}
                  <div className="clp-summary-section-box">
                    <div
                      className="clp-summary-section-header"
                      onClick={() => toggleSummarySection("totals")}
                    >
                      <div className="clp-summary-section-title-wrap">
                        <Layers size={13} />
                        <span>Voucher Totals</span>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                        <span className="clp-summary-count-badge has-filled">
                          {accounts.filter((a) => a.account).length} Rows
                        </span>
                        <ChevronDown
                          size={14}
                          style={{
                            transform: openSummarySections.totals ? "rotate(180deg)" : "rotate(0deg)",
                            transition: "transform 0.18s ease",
                          }}
                        />
                      </div>
                    </div>
                    {openSummarySections.totals && (
                      <div className="clp-summary-section-body">
                        <div className="clp-summary-field-row">
                          <span className="clp-summary-field-label">Total Debit</span>
                          <span className="clp-summary-field-val">{totalDebit.toFixed(2)}</span>
                        </div>
                        <div className="clp-summary-field-row">
                          <span className="clp-summary-field-label">Total Credit</span>
                          <span className="clp-summary-field-val">{totalCredit.toFixed(2)}</span>
                        </div>
                        <div className="clp-summary-field-row">
                          <span className="clp-summary-field-label">Difference</span>
                          <span
                            className="clp-summary-field-val"
                            style={{ color: isBalanced ? "#10b981" : "#f59e0b" }}
                          >
                            {isBalanced ? "0.00 (Balanced)" : balanceDiff.toFixed(2)}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Entry Details Accordion */}
                  <div
                    className={`clp-summary-section-box ${isMainFormPage ? "is-active-step" : ""
                      }`}
                  >
                    <div
                      className="clp-summary-section-header"
                      onClick={() => toggleSummarySection("details")}
                    >
                      <div className="clp-summary-section-title-wrap">
                        <FileText size={13} />
                        <span>Entry Details</span>
                      </div>
                      <ChevronDown
                        size={14}
                        style={{
                          transform: openSummarySections.details ? "rotate(180deg)" : "rotate(0deg)",
                          transition: "transform 0.18s ease",
                        }}
                      />
                    </div>
                    {openSummarySections.details && (
                      <div className="clp-summary-section-body">
                        <div className="clp-summary-field-row">
                          <span className="clp-summary-field-label">Entry Type</span>
                          <span className="clp-summary-field-val">{formData.entry_type || "--"}</span>
                        </div>
                        <div className="clp-summary-field-row">
                          <span className="clp-summary-field-label">Company</span>
                          <span className="clp-summary-field-val">{companyName}</span>
                        </div>
                        <div className="clp-summary-field-row">
                          <span className="clp-summary-field-label">Posting Date</span>
                          <span className="clp-summary-field-val">{formData.posting_date || "--"}</span>
                        </div>
                        <div className="clp-summary-field-row">
                          <span className="clp-summary-field-label">Template</span>
                          <span className="clp-summary-field-val">{formData.from_template || "--"}</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* References Accordion */}
                  <div className="clp-summary-section-box">
                    <div
                      className="clp-summary-section-header"
                      onClick={() => toggleSummarySection("references")}
                    >
                      <div className="clp-summary-section-title-wrap">
                        <Info size={13} />
                        <span>References</span>
                      </div>
                      <ChevronDown
                        size={14}
                        style={{
                          transform: openSummarySections.references ? "rotate(180deg)" : "rotate(0deg)",
                          transition: "transform 0.18s ease",
                        }}
                      />
                    </div>
                    {openSummarySections.references && (
                      <div className="clp-summary-section-body">
                        <div className="clp-summary-field-row">
                          <span className="clp-summary-field-label">Bill No</span>
                          <span className="clp-summary-field-val">{formData.bill_no || "--"}</span>
                        </div>
                        <div className="clp-summary-field-row">
                          <span className="clp-summary-field-label">Bill Date</span>
                          <span className="clp-summary-field-val">{formData.bill_date || "--"}</span>
                        </div>
                        <div className="clp-summary-field-row">
                          <span className="clp-summary-field-label">Reference No</span>
                          <span className="clp-summary-field-val">
                            {formData.reference_number || "--"}
                          </span>
                        </div>
                        <div className="clp-summary-field-row">
                          <span className="clp-summary-field-label">Reference Date</span>
                          <span className="clp-summary-field-val">{formData.reference_date || "--"}</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* More Information Accordion */}
                  <div className="clp-summary-section-box">
                    <div
                      className="clp-summary-section-header"
                      onClick={() => toggleSummarySection("moreInfo")}
                    >
                      <div className="clp-summary-section-title-wrap">
                        <Settings size={13} />
                        <span>More Info</span>
                      </div>
                      <ChevronDown
                        size={14}
                        style={{
                          transform: openSummarySections.moreInfo ? "rotate(180deg)" : "rotate(0deg)",
                          transition: "transform 0.18s ease",
                        }}
                      />
                    </div>
                    {openSummarySections.moreInfo && (
                      <div className="clp-summary-section-body">
                        <div className="clp-summary-field-row">
                          <span className="clp-summary-field-label">Mode of Payment</span>
                          <span className="clp-summary-field-val">
                            {formData.mode_of_payment || "--"}
                          </span>
                        </div>
                        <div className="clp-summary-field-row">
                          <span className="clp-summary-field-label">Is Opening</span>
                          <span className="clp-summary-field-val">{formData.is_opening || "No"}</span>
                        </div>
                        <div className="clp-summary-field-row">
                          <span className="clp-summary-field-label">Multi Currency</span>
                          <span className="clp-summary-field-val">
                            {formData.multi_currency ? "Yes" : "No"}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  <ActivityLog
                    doctype="Journal Entry"
                    docId={String(id)}
                    refreshKey={activityRefreshKey}
                  />
                </div>
              </aside>
            </form>
          </div>
        </div>

        <AccountModal
          isOpen={activeAccountRowIndex !== null}
          onClose={() => setActiveAccountRowIndex(null)}
          onSuccess={(newAcc) => {
            if (activeAccountRowIndex !== null && newAcc) {
              setIsDirty(true);
              setAccounts((prev) => {
                const updated = [...prev];
                if (updated[activeAccountRowIndex]) {
                  updated[activeAccountRowIndex] = {
                    ...updated[activeAccountRowIndex],
                    account: newAcc.account_name || newAcc.name || newAcc.id,
                  };
                }
                return updated;
              });
            }
            fetchAccounts();
            setActiveAccountRowIndex(null);
          }}
        />

        <CustomizeFormModal
          isOpen={showCustomizeModal}
          onClose={() => setShowCustomizeModal(false)}
          docType="Journal Entry"
          discoveredSections={discoveredSections}
          onSaveCustomization={() => journalEntryCustom?.refresh?.()}
        />
      </div>
    </>
  );
};

export default DetailsJournalEntry;
