import "../../styles/clp-theme.css";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useMemo, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Building2,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  FilePlus2,
  FileText,
  Layers,
  ListChecks,
  MoreVertical,
  Printer,
  Settings,
  Sparkles,
  Tag,
  Trash2,
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import CustomizeFormModal from "../CustomizeFormModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import DynamicCustomField from "../common/DynamicCustomField";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";
import ClickToCopy from "../common/ClickToCopy";
import PermissionGuard from "../PermissionGuard";

const detailTemplatePageCss = `
  /* Match LeadScreen.jsx exact detail-page sizing, colors, spacing, typography & responsiveness */
  .clp-jet-detail-page {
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
    --lp-metric-icon-bg-slate: #f1f5f9;
    --lp-metric-icon-color-slate: #475569;
    height: 100%;
    min-height: 0;
  }

  [data-theme="dark"] .clp-jet-detail-page,
  html[data-theme="dark"] .clp-jet-detail-page {
    --lp-metric-icon-bg-green: rgba(16, 185, 129, 0.14);
    --lp-metric-icon-color-green: #34d399;
    --lp-metric-icon-bg-blue: rgba(59, 130, 246, 0.14);
    --lp-metric-icon-color-blue: #60a5fa;
    --lp-metric-icon-bg-slate: rgba(148, 163, 184, 0.14);
    --lp-metric-icon-color-slate: #94a3b8;
  }

  /* ── HEADER (EXACT LEAD DETAIL SCREEN) ── */
  .clp-jet-detail-page .clp-header {
    height: 48px !important;
    min-height: 48px !important;
    padding: 0 24px !important;
  }

  .clp-jet-detail-page .clp-header-avatar {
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

  .clp-jet-detail-page .clp-lead-name-col {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
    overflow: hidden;
  }

  .clp-jet-detail-page .clp-lead-name-row {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
  }

  .clp-jet-detail-page .clp-lead-name {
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

  .clp-jet-detail-page .clp-header-status-btn {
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
    border: 1px solid #a7f3d0;
    background: #ecfdf5;
    color: #059669;
    cursor: default;
    white-space: nowrap;
    flex-shrink: 0;
  }

  [data-theme="dark"] .clp-jet-detail-page .clp-header-status-btn,
  html[data-theme="dark"] .clp-jet-detail-page .clp-header-status-btn {
    background: rgba(16, 185, 129, 0.14);
    color: #34d399;
    border-color: rgba(16, 185, 129, 0.32);
  }

  .clp-jet-detail-page .clp-header-status-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: #10b981;
    flex-shrink: 0;
  }

  .clp-jet-detail-page .clp-save-btn-compact .button-inner {
    height: 32px !important;
    padding: 0 13px !important;
  }
  .clp-jet-detail-page .clp-save-btn-compact .button-inner span {
    font-size: 12px !important;
  }

  /* ── 5-CARD METRIC STRIP ── */
  .clp-jet-detail-page .clp-metric-card .clp-metric-icon {
    width: 34px !important;
    height: 34px !important;
    border-radius: 8px !important;
  }

  @media (max-width: 767px) {
    .clp-jet-detail-page .clp-metric-card {
      flex: 0 0 auto;
      min-width: 175px;
      height: 48px !important;
      padding: 4px 10px !important;
      gap: 8px !important;
    }
    .clp-jet-detail-page .clp-metric-card .clp-metric-icon {
      width: 28px !important;
      height: 28px !important;
      border-radius: 6px !important;
    }
    .clp-jet-detail-page .clp-metric-card .clp-metric-label {
      font-size: 9px !important;
    }
    .clp-jet-detail-page .clp-metric-card .clp-metric-value {
      font-size: 11.5px !important;
    }
  }

  /* ── INPUTS & FORM CONTROLS ── */
  .clp-jet-detail-page .clp-input,
  .clp-jet-detail-page .clp-select {
    height: 38px !important;
    padding: 0 12px !important;
    border-radius: 7px !important;
    font-size: 13px !important;
    border: 1px solid var(--clp-input-border) !important;
    background: var(--clp-input-bg) !important;
    color: var(--clp-text-primary) !important;
  }

  .clp-jet-detail-page .clp-label {
    font-size: 12px !important;
    font-weight: 600 !important;
    color: var(--clp-text-secondary) !important;
    letter-spacing: 0.01em !important;
    text-transform: none !important;
  }

  .clp-jet-detail-page .clp-form-group {
    gap: 5px !important;
  }

  .clp-jet-detail-page .clp-grid-2:not([data-custom-grid-override="true"]) {
    gap: 12px 18px !important;
  }

  .clp-jet-detail-page .clp-section-body {
    padding: 14px 18px 18px !important;
  }

  .clp-jet-detail-page .clp-section-footer {
    padding-top: 14px !important;
    margin-top: 16px !important;
  }

  /* ── ACCOUNTING ROWS TABLE (CLP STYLE) ── */
  .clp-jet-table-wrap {
    width: 100%;
    overflow-x: auto;
    border: 1px solid var(--clp-border);
    border-radius: 10px;
    background: var(--clp-card-bg);
  }

  .clp-jet-table {
    width: 100%;
    border-collapse: collapse;
    min-width: 420px;
  }

  .clp-jet-table th {
    padding: 10px 14px;
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--clp-text-secondary);
    background: var(--clp-card-subtle);
    border-bottom: 1px solid var(--clp-border);
    text-align: left;
  }

  .clp-jet-table td {
    padding: 10px 14px;
    border-bottom: 1px solid var(--clp-border-subtle);
    font-size: 13px;
    color: var(--clp-text-primary);
  }

  .clp-jet-table tbody tr:last-child td {
    border-bottom: none;
  }

  /* ── WORKSPACE & STICKY LIVE SUMMARY SIDEBAR (EXACT LEAD DETAIL) ── */
  .clp-jet-detail-page .clp-workspace {
    flex: 1;
    overflow-y: auto;
    overflow-x: hidden;
    padding: 10px 18px 24px !important;
  }

  .clp-jet-detail-page .clp-workspace-inner {
    width: 100%;
    max-width: 100%;
    margin: 0;
  }

  .clp-jet-detail-page .clp-live-summary-sidebar {
    position: sticky;
    top: 0;
    height: calc(100vh - 170px);
    max-height: calc(100vh - 170px);
    border-radius: 14px;
    box-shadow: 0 4px 20px rgba(15, 23, 42, 0.04);
    min-height: 0;
  }

  .clp-jet-detail-page .clp-summary-accordion-list {
    flex: 1 1 auto;
    min-height: 0;
    height: 100%;
    overflow-y: auto !important;
    overflow-x: hidden;
    overscroll-behavior: contain;
    padding: 10px 12px 24px;
  }

  /* ── STEPPER BAR HORIZONTAL FIT ── */
  .clp-jet-detail-page .clp-stepper-bar {
    width: 100% !important;
    max-width: 100% !important;
    padding: 0 0 4px !important;
    margin-bottom: 4px !important;
    overflow-x: auto !important;
    flex-wrap: nowrap !important;
  }

  .clp-jet-detail-page .clp-step-item {
    min-height: 34px;
    height: 34px;
    padding: 7px 10px !important;
  }

  /* ── RESPONSIVE BREAKPOINTS (MATCHING LEADSCREEN.JSX) ── */
  @media (min-width: 1600px) {
    .clp-jet-detail-page .clp-header { padding: 0 28px !important; }
    .clp-jet-detail-page .clp-workspace { padding: 12px 22px 28px !important; }
    .clp-jet-detail-page .clp-main-content-layout {
      grid-template-columns: minmax(0, 1fr) 370px !important;
      gap: 24px !important;
    }
  }

  @media (max-width: 1599px) and (min-width: 1440px) {
    .clp-jet-detail-page .clp-header { padding: 0 24px !important; }
    .clp-jet-detail-page .clp-main-content-layout {
      grid-template-columns: minmax(0, 1fr) 340px !important;
      gap: 20px !important;
    }
  }

  @media (max-width: 1439px) and (min-width: 1280px) {
    .clp-jet-detail-page .clp-header { padding: 0 20px !important; }
    .clp-jet-detail-page .clp-workspace { padding: 10px 16px 20px !important; }
    .clp-jet-detail-page .clp-main-content-layout {
      grid-template-columns: minmax(0, 1fr) 320px !important;
      gap: 16px !important;
    }
  }

  @media (max-width: 1279px) and (min-width: 1024px) {
    .clp-jet-detail-page .clp-header { padding: 0 18px !important; }
    .clp-jet-detail-page .clp-workspace { padding: 10px 14px 20px !important; }
    .clp-jet-detail-page .clp-main-content-layout {
      grid-template-columns: minmax(0, 1fr) 300px !important;
      gap: 14px !important;
    }
  }

  @media (max-width: 1279px) {
    .clp-jet-detail-page .clp-step-item {
      flex: 0 0 auto !important;
      min-width: max-content !important;
    }
  }

  @media (max-width: 1023px) {
    .clp-jet-detail-page {
      height: 100% !important;
      min-height: 100% !important;
      overflow-y: auto !important;
      overflow-x: hidden !important;
      -webkit-overflow-scrolling: touch !important;
    }
    .clp-jet-detail-page .clp-header {
      padding: 0 16px !important;
      gap: 12px;
    }
    .clp-jet-detail-page .clp-main-content-layout {
      grid-template-columns: minmax(0, 1fr) !important;
      gap: 16px !important;
    }
    .clp-jet-detail-page .clp-workspace {
      flex: 1 0 auto !important;
      height: auto !important;
      min-height: 0 !important;
      overflow-y: visible !important;
      padding: 10px 14px 80px !important;
    }
    .clp-jet-detail-page .clp-live-summary-sidebar {
      position: static !important;
      height: auto !important;
      max-height: none !important;
      overflow: visible !important;
      width: 100% !important;
      margin-bottom: 24px !important;
    }
    .clp-jet-detail-page .clp-summary-accordion-list {
      height: auto !important;
      max-height: none !important;
      overflow: visible !important;
    }
  }

  @media (max-width: 767px) and (min-width: 600px) {
    .clp-jet-detail-page .clp-header {
      height: 48px !important;
      min-height: 48px !important;
      padding: 0 14px !important;
      flex-wrap: nowrap !important;
      gap: 10px;
    }
    .clp-jet-detail-page .clp-lead-name { max-width: 180px; }
  }

  @media (max-width: 767px) {
    .clp-jet-detail-page .clp-workspace { padding: 8px 12px 72px !important; }
    .clp-jet-detail-page .clp-section-body { padding: 12px 14px 16px !important; }
    .clp-jet-detail-page .clp-step-item {
      min-height: 38px;
      padding: 7px 12px !important;
    }
  }

  @media (max-width: 599px) {
    .clp-jet-detail-page .clp-header {
      height: auto !important;
      min-height: 52px !important;
      padding: 8px 12px !important;
      flex-wrap: wrap;
      gap: 8px;
    }
  }

  @media (max-width: 429px) {
    .clp-jet-detail-page .clp-header { padding: 8px 10px !important; }
    .clp-jet-detail-page .clp-header-avatar { display: none; }
    .clp-jet-detail-page .clp-workspace { padding: 6px 8px 72px !important; }
    .clp-jet-detail-page .clp-header-actions {
      width: auto;
      justify-content: flex-end;
      flex-wrap: wrap;
      gap: 6px;
    }
  }
`;

const DetailsJournalEntryTemplate = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const moreMenuRef = useRef(null);

  const [formData, setFormData] = useState({
    template_title: "",
    company_id: "",
    voucher_type: "Journal Entry",
    is_opening: "No",
    series: "",
    multi_currency: false,
    custom_fields: {},
  });

  const [accounts, setAccounts] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const [copiedId, setCopiedId] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [discoveredSections, setDiscoveredSections] = useState(null);
  const [showMoreMenu, setShowMoreMenu] = useState(false);

  const [openSummarySections, setOpenSummarySections] = useState({
    details: true,
    accounts: true,
    flags: false,
  });

  const toggleSummarySection = (key) =>
    setOpenSummarySections((prev) => ({ ...prev, [key]: !prev[key] }));

  const authToken = () => localStorage.getItem("access_token") || localStorage.getItem("token");

  const templateCustom = useDocTypeCustomization("Journal Entry Template", {
    entityType: "Journal Entry Template",
    entityId: id,
    form: formData,
    setForm: setFormData,
    custom_fields: formData.custom_fields,
    onCustomFieldsChange: (nextCustom) => {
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
        document.getElementById("details-jet-form") ||
        document.querySelector(".clp-workspace") ||
        document.querySelector("main");
      if (formEl) {
        const layout = discoverFormLayoutFromDOM(formEl, "Journal Entry Template");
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

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError("");
      try {
        const token = authToken();
        const headers = { Authorization: `Bearer ${token}` };

        const [companiesRes, templateRes] = await Promise.all([
          fetch(`${API_BASE_URL}/companies`, { method: "GET", headers }),
          axios.get(`${API_BASE_URL}/journal-entry-templates/${id}`, { headers }),
        ]);

        if (companiesRes.ok) {
          const companiesData = await companiesRes.json();
          setCompanies(Array.isArray(companiesData) ? companiesData : []);
        }

        const data = templateRes.data || {};
        setFormData({
          template_title: data.template_title || "",
          company_id: data.company_id || "",
          voucher_type: data.voucher_type || "Journal Entry",
          is_opening: data.is_opening || "No",
          series: data.series || "",
          multi_currency: Boolean(data.multi_currency),
          custom_fields: data.custom_fields || {},
        });
        setAccounts(Array.isArray(data.accounts) ? data.accounts : []);
      } catch (err) {
        console.error("Failed to fetch journal entry template details:", err);
        setError("Failed to load template details.");
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchData();
    }
  }, [id]);

  const handleDelete = async () => {
    setShowMoreMenu(false);
    if (!window.confirm("Are you sure you want to delete this Journal Entry Template?")) return;
    try {
      setDeleting(true);
      await axios.delete(`${API_BASE_URL}/journal-entry-templates/${id}`, {
        headers: { Authorization: `Bearer ${authToken()}` },
      });
      navigate("/journal-entry-templates");
    } catch (err) {
      console.error("Failed to delete template:", err);
      setError(err.response?.data?.detail || "Failed to delete Journal Entry Template.");
    } finally {
      setDeleting(false);
    }
  };

  const handleUseTemplate = () => {
    navigate("/journal-entries/new", {
      state: { newTemplateTitle: formData.template_title },
    });
  };

  const customSections = useMemo(() => {
    const raw = templateCustom?.getCustomSections?.() || [];
    return raw.filter((sec) => {
      if (!sec || sec.hidden || sec.is_visible === false) return false;
      const customFields = (sec.fields || []).filter((f) => f.is_custom || f.isCustom);
      return customFields.length > 0;
    });
  }, [templateCustom]);

  const sections = useMemo(() => {
    const core = [
      { id: "details", label: "Template Details", order: templateCustom?.getSectionOrder?.("template_details", 1) ?? 1 },
      { id: "accounts", label: "Accounting Entries", order: templateCustom?.getSectionOrder?.("accounting_entries", 2) ?? 2 },
    ];
    const dyn = customSections.map((sec, idx) => ({
      id: `custom_${sec.id}`,
      label: sec.label || `Custom Section ${idx + 1}`,
      order: templateCustom?.getSectionOrder?.(sec.id, 10 + idx) ?? 10 + idx,
      sectionObj: sec,
    }));
    const sorted = [...core, ...dyn].sort((a, b) => a.order - b.order);
    sorted.push({ id: "review", label: "Review", order: 999 });
    return sorted;
  }, [templateCustom, customSections]);

  useEffect(() => {
    if (activeStep >= sections.length) {
      setActiveStep(Math.max(0, sections.length - 1));
    }
  }, [sections.length, activeStep]);

  const currentSection = sections[activeStep] || sections[0];
  const isFirstStep = activeStep === 0;
  const isLastStep = activeStep === sections.length - 1;

  const isSectionComplete = (secId) => {
    if (secId === "details") {
      return Boolean(formData.template_title && formData.company_id && formData.series);
    }
    if (secId === "accounts") {
      return accounts.some((a) => a.account);
    }
    return false;
  };

  const renderSectionCustomFields = (sectionKey) => {
    const fields = templateCustom?.getCustomFieldsForSection?.(sectionKey) || [];
    if (!fields.length) return null;
    return fields.map((cf) => (
      <div
        key={cf.fieldname || cf.id}
        className="clp-form-group"
        style={templateCustom?.getFieldSpanStyle?.(cf.fieldname) || undefined}
      >
        <DynamicCustomField
          field={cf}
          value={(formData.custom_fields || {})[cf.fieldname] ?? cf.default_value ?? ""}
          onChange={() => { }}
          readOnly={true}
        />
      </div>
    ));
  };

  const companyName =
    companies.find((c) => String(c.id) === String(formData.company_id))?.company_name ||
    formData.company_id ||
    "--";

  const displayTitle = formData.template_title || `Template #${id}`;
  const initials = displayTitle
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || "")
    .join("") || "JT";

  const copySeriesValue = () => {
    const val = formData.series || String(id);
    if (!val) return;
    navigator.clipboard.writeText(val);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  if (loading) {
    return (
      <>
        <style>{detailTemplatePageCss}</style>
        <div className="clp-page clp-page--detail lead-page clp-jet-detail-page">
          <div style={{ padding: "48px 20px", textAlign: "center", color: "var(--clp-text-secondary)" }}>
            Loading Journal Entry Template...
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <style>{detailTemplatePageCss}</style>
      <div className="clp-page clp-page--detail lead-page clp-jet-detail-page">
        {/* ── 1. TOP HEADER BAR (EXACT LEAD DETAIL SCREEN) ── */}
        <header className="clp-header">
          <div className="clp-header-left">
            <button
              type="button"
              className="uiverse-back-btn"
              onClick={() => navigate("/journal-entry-templates")}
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
                <span className="clp-lead-name" title={displayTitle}>
                  {displayTitle}
                </span>
              </div>
            </div>
          </div>

          <div className="clp-header-actions">
            <button type="button" className="clp-header-status-btn" title="Template Saved">
              <span className="clp-header-status-dot" />
              <span>Saved</span>
            </button>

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
                      navigate(
                        `/print/${encodeURIComponent(getDoctypeAlias("Journal Entry Template"))}/${id}`
                      );
                    }}
                  >
                    <Printer size={14} />
                    <span>Print View</span>
                  </div>
                  <PermissionGuard doctype="Journal Entry Template" action="delete">
                    <div
                      className="clp-more-dropdown-item"
                      style={{ color: "#ef4444" }}
                      onClick={handleDelete}
                    >
                      <Trash2 size={14} />
                      <span>Delete Template</span>
                    </div>
                  </PermissionGuard>
                </div>
              )}
            </div>

            <button
              type="button"
              className="primary-btn-3d clp-save-btn-compact"
              onClick={handleUseTemplate}
              disabled={deleting}
            >
              <div className="button-outer">
                <div className="button-inner">
                  <span>
                    <FilePlus2 size={13} strokeWidth={2.5} />
                    Use Template
                  </span>
                </div>
              </div>
            </button>
          </div>
        </header>

        {/* ── 2. 5-CARD METRIC STRIP (EXACT LEAD DETAIL SCREEN) ── */}
        <div className="clp-metric-strip">
          {/* Card 1: Series / Template ID */}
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
                <span>SERIES</span>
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
                  {formData.series || `#${id}`}
                </span>
                <button
                  type="button"
                  onClick={copySeriesValue}
                  title="Copy Series"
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

          {/* Card 2: Template Title */}
          <div className="clp-metric-card">
            <div
              className="clp-metric-icon"
              style={{
                background: "var(--lp-metric-icon-bg-blue)",
                color: "var(--lp-metric-icon-color-blue)",
              }}
            >
              <Tag size={17} />
            </div>
            <div style={{ minWidth: 0, overflow: "hidden" }}>
              <div className="clp-metric-label">TEMPLATE TITLE</div>
              <div className="clp-metric-value" style={{ marginTop: "2px" }}>
                {formData.template_title || "--"}
              </div>
            </div>
          </div>

          {/* Card 3: Journal Type */}
          <div className="clp-metric-card">
            <div
              className="clp-metric-icon"
              style={{
                background: "var(--lp-metric-icon-bg-green)",
                color: "var(--lp-metric-icon-color-green)",
              }}
            >
              <Layers size={17} />
            </div>
            <div style={{ minWidth: 0, overflow: "hidden" }}>
              <div className="clp-metric-label">ENTRY TYPE</div>
              <div className="clp-metric-value" style={{ marginTop: "2px" }}>
                {formData.voucher_type || "Journal Entry"}
              </div>
            </div>
          </div>

          {/* Card 4: Company */}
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
              <div className="clp-metric-label">COMPANY</div>
              <div className="clp-metric-value" style={{ marginTop: "2px" }}>
                {companyName}
              </div>
            </div>
          </div>

          {/* Card 5: Accounts & Mode */}
          <div className="clp-metric-card">
            <div
              className="clp-metric-icon"
              style={{
                background: "var(--lp-metric-icon-bg-slate)",
                color: "var(--lp-metric-icon-color-slate)",
              }}
            >
              <ListChecks size={17} />
            </div>
            <div style={{ minWidth: 0, overflow: "hidden" }}>
              <div className="clp-metric-label">ACCOUNTS & MODE</div>
              <div className="clp-metric-value" style={{ marginTop: "2px" }}>
                {accounts.length} Row{accounts.length === 1 ? "" : "s"} ·{" "}
                {formData.is_opening === "Yes" ? "Opening" : "Regular"}
              </div>
            </div>
          </div>
        </div>

        {/* ── 3. MAIN WORKSPACE WITH 2-COLUMN LEAD DETAIL LAYOUT ── */}
        <div className="clp-workspace">
          <div className="clp-workspace-inner">
            {error && (
              <div className="clp-alert clp-alert-error" style={{ marginBottom: "10px" }}>
                {error}
              </div>
            )}

            <div id="details-jet-form" className="clp-main-content-layout">
              {/* ── LEFT COLUMN: STEPPER + ACTIVE SECTION CARD ── */}
              <div className="clp-form-column">
                <div className="clp-stepper-bar" role="tablist" aria-label="Template Sections">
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

                {/* ACTIVE SECTION CARD */}
                <div className="clp-section-card" data-section={currentSection?.id}>
                  <div className="clp-section-header">
                    <div className="clp-section-header-left">
                      <div className="clp-section-number-badge">
                        {String(activeStep + 1).padStart(2, "0")}
                      </div>
                      <div className="clp-section-title-wrap">
                        <h2 className="clp-section-title">
                          [ {String(activeStep + 1).padStart(2, "0")} ] {currentSection?.label}
                        </h2>
                        <span className="clp-section-desc">
                          {currentSection?.id === "details" && "Template configuration, naming series and company"}
                          {currentSection?.id === "accounts" && "Pre-configured ledger accounts included in this template"}
                          {currentSection?.id === "review" && "Overview of this saved Journal Entry Template"}
                          {currentSection?.id?.startsWith("custom_") && "Additional custom details"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="clp-section-body">
                    {/* ── STEP: TEMPLATE DETAILS ── */}
                    {currentSection?.id === "details" && (
                      <div className="clp-grid-2">
                        {!templateCustom?.isFieldHidden("template_title") && (
                          <div className="clp-form-group" data-fieldname="template_title">
                            <label className="clp-label">
                              <span>{templateCustom?.getFieldLabel("template_title", "Template Title")}</span>
                            </label>
                            <ClickToCopy text={formData.template_title} disabled>
                              <input
                                type="text"
                                className="clp-input"
                                value={formData.template_title}
                                readOnly
                                disabled
                              />
                            </ClickToCopy>
                          </div>
                        )}

                        {!templateCustom?.isFieldHidden("company_id") && (
                          <div className="clp-form-group" data-fieldname="company_id">
                            <label className="clp-label">
                              <span>{templateCustom?.getFieldLabel("company_id", "Company")}</span>
                            </label>
                            <ClickToCopy text={companyName} disabled>
                              <input
                                type="text"
                                className="clp-input"
                                value={companyName}
                                readOnly
                                disabled
                              />
                            </ClickToCopy>
                          </div>
                        )}

                        {!templateCustom?.isFieldHidden("voucher_type") && (
                          <div className="clp-form-group" data-fieldname="voucher_type">
                            <label className="clp-label">
                              <span>{templateCustom?.getFieldLabel("voucher_type", "Journal Entry Type")}</span>
                            </label>
                            <ClickToCopy text={formData.voucher_type} disabled>
                              <input
                                type="text"
                                className="clp-input"
                                value={formData.voucher_type}
                                readOnly
                                disabled
                              />
                            </ClickToCopy>
                          </div>
                        )}

                        {!templateCustom?.isFieldHidden("is_opening") && (
                          <div className="clp-form-group" data-fieldname="is_opening">
                            <label className="clp-label">
                              <span>{templateCustom?.getFieldLabel("is_opening", "Is Opening")}</span>
                            </label>
                            <ClickToCopy text={formData.is_opening} disabled>
                              <input
                                type="text"
                                className="clp-input"
                                value={formData.is_opening}
                                readOnly
                                disabled
                              />
                            </ClickToCopy>
                          </div>
                        )}

                        {!templateCustom?.isFieldHidden("series") && (
                          <div className="clp-form-group" data-fieldname="series">
                            <label className="clp-label">
                              <span>{templateCustom?.getFieldLabel("series", "Series")}</span>
                            </label>
                            <ClickToCopy text={formData.series} disabled>
                              <input
                                type="text"
                                className="clp-input"
                                value={formData.series}
                                readOnly
                                disabled
                              />
                            </ClickToCopy>
                          </div>
                        )}

                        {!templateCustom?.isFieldHidden("multi_currency") && (
                          <div
                            className="clp-form-group"
                            data-fieldname="multi_currency"
                            style={{ justifyContent: "flex-end", paddingTop: "10px" }}
                          >
                            <label
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "8px",
                                cursor: "not-allowed",
                                fontSize: "13px",
                                fontWeight: 600,
                                color: "var(--clp-text-primary)",
                              }}
                            >
                              <input
                                type="checkbox"
                                checked={Boolean(formData.multi_currency)}
                                disabled
                                readOnly
                                style={{ width: "16px", height: "16px", accentColor: "var(--clp-primary)" }}
                              />
                              <span>
                                {templateCustom?.getFieldLabel("multi_currency", "Multi Currency")}
                              </span>
                            </label>
                          </div>
                        )}

                        {renderSectionCustomFields("template_details")}
                      </div>
                    )}

                    {/* ── STEP: ACCOUNTING ENTRIES ── */}
                    {currentSection?.id === "accounts" && (
                      <div>
                        <div className="clp-jet-table-wrap">
                          <table className="clp-jet-table">
                            <thead>
                              <tr>
                                <th style={{ width: "64px", textAlign: "center" }}>No.</th>
                                <th>Account</th>
                              </tr>
                            </thead>
                            <tbody>
                              {accounts.length === 0 ? (
                                <tr>
                                  <td
                                    colSpan={2}
                                    style={{
                                      textAlign: "center",
                                      padding: "24px 14px",
                                      color: "var(--clp-text-muted)",
                                    }}
                                  >
                                    No accounting entries defined in this template.
                                  </td>
                                </tr>
                              ) : (
                                accounts.map((row, index) => (
                                  <tr key={row.id || index}>
                                    <td style={{ textAlign: "center", color: "var(--clp-text-muted)", fontWeight: 600 }}>
                                      {index + 1}
                                    </td>
                                    <td style={{ fontWeight: 500 }}>{row.account || "--"}</td>
                                  </tr>
                                ))
                              )}
                            </tbody>
                          </table>
                        </div>
                        {renderSectionCustomFields("accounting_entries")}
                      </div>
                    )}

                    {/* ── CUSTOM DYNAMIC SECTIONS ── */}
                    {currentSection?.id?.startsWith("custom_") && currentSection.sectionObj && (
                      <div className="clp-grid-2">
                        {(currentSection.sectionObj.fields || [])
                          .filter((f) => f.is_custom || f.isCustom)
                          .map((cf) => (
                            <div
                              key={cf.fieldname || cf.id}
                              className="clp-form-group"
                              style={templateCustom?.getFieldSpanStyle?.(cf.fieldname) || undefined}
                            >
                              <DynamicCustomField
                                field={cf}
                                value={(formData.custom_fields || {})[cf.fieldname] ?? cf.default_value ?? ""}
                                onChange={() => { }}
                                readOnly={true}
                              />
                            </div>
                          ))}
                      </div>
                    )}

                    {/* ── STEP: REVIEW ── */}
                    {currentSection?.id === "review" && (
                      <div className="clp-review-grid">
                        <div className="clp-review-card">
                          <div className="clp-review-card-header">
                            <span className="clp-review-card-title">
                              <FileText size={14} /> Template Details
                            </span>
                          </div>
                          <div className="clp-review-row">
                            <span className="clp-review-label">Template Title:</span>
                            <span className="clp-review-value">{displayTitle}</span>
                          </div>
                          <div className="clp-review-row">
                            <span className="clp-review-label">Company:</span>
                            <span className="clp-review-value">{companyName}</span>
                          </div>
                          <div className="clp-review-row">
                            <span className="clp-review-label">Journal Entry Type:</span>
                            <span className="clp-review-value">{formData.voucher_type || "--"}</span>
                          </div>
                          <div className="clp-review-row">
                            <span className="clp-review-label">Series:</span>
                            <span className="clp-review-value">{formData.series || "--"}</span>
                          </div>
                          <div className="clp-review-row">
                            <span className="clp-review-label">Is Opening:</span>
                            <span className="clp-review-value">{formData.is_opening || "No"}</span>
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
                              <ListChecks size={14} /> Template Accounts
                            </span>
                          </div>
                          {accounts.length === 0 ? (
                            <div style={{ fontSize: "11.5px", color: "var(--clp-text-muted)" }}>
                              No accounts configured.
                            </div>
                          ) : (
                            accounts.map((row, idx) => (
                              <div key={row.id || idx} className="clp-review-row">
                                <span className="clp-review-label">Row #{idx + 1}:</span>
                                <span className="clp-review-value">{row.account || "--"}</span>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    )}

                    {/* SECTION FOOTER */}
                    <div className="clp-section-footer">
                      <button
                        type="button"
                        className="clp-btn clp-btn-primary"
                        onClick={() => setActiveStep((s) => Math.max(0, s - 1))}
                        disabled={isFirstStep}
                        style={{
                          visibility: isFirstStep ? "hidden" : "visible",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "6px",
                        }}
                      >
                        <ChevronLeft size={16} />
                        Previous
                      </button>

                      {!isLastStep ? (
                        <button
                          type="button"
                          className="clp-btn clp-btn-primary"
                          onClick={() => setActiveStep((s) => Math.min(sections.length - 1, s + 1))}
                          style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
                        >
                          Next
                          <ChevronRight size={15} />
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="clp-btn clp-btn-primary"
                          onClick={handleUseTemplate}
                          style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
                        >
                          <FilePlus2 size={15} />
                          Use This Template
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* ── RIGHT COLUMN: LIVE SUMMARY SIDEBAR (EXACT LEAD DETAIL) ── */}
              <aside className="clp-live-summary-sidebar">
                <div className="clp-summary-header">
                  <div className="clp-summary-header-left">
                    <Sparkles size={15} className="clp-summary-sparkle-icon" />
                    <span>Live Summary</span>
                  </div>
                  <span className="clp-summary-doctype-badge">Template</span>
                </div>

                {/* Identity Header */}
                <div className="clp-summary-identity-header">
                  <div className="clp-summary-identity-avatar">{initials}</div>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <h3 className="clp-summary-identity-name">{displayTitle}</h3>
                    <span className="clp-summary-identity-sub">
                      {formData.voucher_type || "Journal Entry"} · {companyName}
                    </span>
                  </div>
                </div>

                {/* Collapsible Section Accordions */}
                <div className="clp-summary-accordion-list">
                  <div
                    className={`clp-summary-section-box ${currentSection?.id === "details" ? "is-active-step" : ""
                      }`}
                  >
                    <div
                      className="clp-summary-section-header"
                      onClick={() => toggleSummarySection("details")}
                    >
                      <div className="clp-summary-section-title-wrap">
                        <FileText size={13} />
                        <span>Template Details</span>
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
                          <span className="clp-summary-field-label">Title</span>
                          <span className="clp-summary-field-val">{displayTitle}</span>
                        </div>
                        <div className="clp-summary-field-row">
                          <span className="clp-summary-field-label">Company</span>
                          <span className="clp-summary-field-val">{companyName}</span>
                        </div>
                        <div className="clp-summary-field-row">
                          <span className="clp-summary-field-label">Entry Type</span>
                          <span className="clp-summary-field-val">{formData.voucher_type || "--"}</span>
                        </div>
                        <div className="clp-summary-field-row">
                          <span className="clp-summary-field-label">Series</span>
                          <span className="clp-summary-field-val">{formData.series || "--"}</span>
                        </div>
                      </div>
                    )}
                  </div>

                  <div
                    className={`clp-summary-section-box ${currentSection?.id === "accounts" ? "is-active-step" : ""
                      }`}
                  >
                    <div
                      className="clp-summary-section-header"
                      onClick={() => toggleSummarySection("accounts")}
                    >
                      <div className="clp-summary-section-title-wrap">
                        <ListChecks size={13} />
                        <span>Accounts</span>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                        <span className="clp-summary-count-badge has-filled">{accounts.length}</span>
                        <ChevronDown
                          size={14}
                          style={{
                            transform: openSummarySections.accounts ? "rotate(180deg)" : "rotate(0deg)",
                            transition: "transform 0.18s ease",
                          }}
                        />
                      </div>
                    </div>
                    {openSummarySections.accounts && (
                      <div className="clp-summary-section-body">
                        {accounts.length === 0 ? (
                          <div className="clp-summary-field-row">
                            <span className="clp-summary-field-label">Accounts</span>
                            <span className="clp-summary-field-val">None</span>
                          </div>
                        ) : (
                          accounts.map((row, idx) => (
                            <div key={row.id || idx} className="clp-summary-field-row">
                              <span className="clp-summary-field-label">Row #{idx + 1}</span>
                              <span className="clp-summary-field-val">{row.account || "--"}</span>
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </div>

                  <div className="clp-summary-section-box">
                    <div
                      className="clp-summary-section-header"
                      onClick={() => toggleSummarySection("flags")}
                    >
                      <div className="clp-summary-section-title-wrap">
                        <Settings size={13} />
                        <span>Settings</span>
                      </div>
                      <ChevronDown
                        size={14}
                        style={{
                          transform: openSummarySections.flags ? "rotate(180deg)" : "rotate(0deg)",
                          transition: "transform 0.18s ease",
                        }}
                      />
                    </div>
                    {openSummarySections.flags && (
                      <div className="clp-summary-section-body">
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
                </div>
              </aside>
            </div>
          </div>
        </div>

        <CustomizeFormModal
          isOpen={showCustomizeModal}
          onClose={() => setShowCustomizeModal(false)}
          docType="Journal Entry Template"
          discoveredSections={discoveredSections}
          onSaveCustomization={() => templateCustom?.refresh?.()}
        />
      </div>
    </>
  );
};

export default DetailsJournalEntryTemplate;