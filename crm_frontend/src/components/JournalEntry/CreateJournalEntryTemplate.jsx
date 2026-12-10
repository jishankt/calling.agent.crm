import "../../styles/clp-theme.css";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useMemo, useRef } from "react";
import axios from "axios";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Edit3,
  FileText,
  Info,
  ListChecks,
  MoreVertical,
  Settings,
  Trash2,
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import SearchableSelect from "../common/SearchableSelect";
import AccountModal from "../accounts/AccountModal";
import CustomizeFormModal from "../CustomizeFormModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import DynamicCustomField from "../common/DynamicCustomField";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";

const pageCss = `
  /* Match CreateLeadPage exact input sizing, typography, spacing & responsiveness */
  .clp-jet-page .clp-input,
  .clp-jet-page .clp-select,
  .clp-jet-page .searchable-input,
  .clp-jet-page .so-select {
    height: 38px !important;
    padding: 0 12px !important;
    border-radius: 7px !important;
    font-size: 13px !important;
    border: 1px solid var(--clp-input-border) !important;
    background: var(--clp-input-bg) !important;
    color: var(--clp-text-primary) !important;
  }

  .clp-jet-page .clp-input:hover,
  .clp-jet-page .clp-select:hover,
  .clp-jet-page .searchable-input:hover {
    border-color: var(--clp-input-hover) !important;
  }

  .clp-jet-page .clp-input:focus,
  .clp-jet-page .clp-select:focus,
  .clp-jet-page .searchable-input:focus {
    border-color: var(--clp-primary) !important;
    box-shadow: 0 0 0 3px var(--clp-input-focus-ring) !important;
  }

  .clp-jet-page .clp-input[disabled],
  .clp-jet-page .clp-select[disabled],
  .clp-jet-page .searchable-input[disabled] {
    opacity: 0.65;
    cursor: not-allowed;
    background: var(--clp-card-subtle) !important;
  }

  .clp-jet-page .clp-label {
    font-size: 12px !important;
    font-weight: 600 !important;
    color: var(--clp-text-secondary) !important;
    letter-spacing: 0.01em !important;
    text-transform: none !important;
  }

  .clp-jet-page .clp-form-group {
    gap: 5px !important;
  }

  .clp-jet-page .clp-grid-2:not([data-custom-grid-override="true"]) {
    gap: 12px 18px !important;
  }

  .clp-jet-page .clp-section-body {
    padding: 14px 18px 18px !important;
  }

  .clp-jet-page .clp-section-footer {
    padding-top: 14px !important;
    margin-top: 16px !important;
  }

  /* Toggle Switch matching CreateLeadPage LeadSwitch */
  .clp-jet-switch-wrap {
    height: 38px;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 0 12px;
    border: 1px solid var(--clp-input-border);
    border-radius: 7px;
    background: var(--clp-input-bg);
    cursor: pointer;
    user-select: none;
    transition: border-color 0.15s ease;
  }
  .clp-jet-switch-wrap:hover {
    border-color: var(--clp-input-hover);
  }
  .clp-jet-switch-wrap input[type="checkbox"] {
    width: 16px;
    height: 16px;
    accent-color: var(--clp-primary);
    cursor: pointer;
    margin: 0;
  }
  .clp-jet-switch-text {
    font-size: 13px;
    font-weight: 500;
    color: var(--clp-text-primary);
  }

  /* Accounting Entries Table inside .clp-section-card */
  .clp-jet-table-wrap {
    width: 100%;
    overflow: visible;
    border: 1px solid var(--clp-border);
    border-radius: 8px;
    background: var(--clp-card-bg);
    -webkit-overflow-scrolling: touch;
  }

  .clp-jet-table {
    width: 100%;
    min-width: 520px;
    border-collapse: collapse;
    text-align: left;
  }

  .clp-jet-table th {
    background: var(--clp-card-subtle);
    padding: 10px 12px;
    font-size: 11.5px;
    font-weight: 600;
    color: var(--clp-text-secondary);
    border-bottom: 1px solid var(--clp-border);
    white-space: nowrap;
  }

  .clp-jet-table td {
    padding: 8px 10px;
    border-bottom: 1px solid var(--clp-border-subtle);
    vertical-align: middle;
    color: var(--clp-text-primary);
    font-size: 13px;
  }

  .clp-jet-table tbody tr:last-child td {
    border-bottom: none;
  }

  .clp-jet-page .clp-jet-table-input {
    height: 34px !important;
    font-size: 12.5px !important;
    padding: 0 10px !important;
  }

  .clp-jet-table-actions {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-top: 12px;
    flex-wrap: wrap;
  }

  .clp-jet-del-btn {
    background: transparent;
    border: none;
    cursor: pointer;
    color: var(--clp-text-muted);
    padding: 5px;
    border-radius: 6px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: all 0.15s ease;
  }
  .clp-jet-del-btn:hover {
    color: #ef4444;
    background: rgba(239, 68, 68, 0.12);
  }

  /* Secondary Customize button matching CreateLeadPage */
  .clp-jet-page .clp-btn-secondary {
    background: var(--clp-card-bg);
    color: var(--clp-text-primary);
    border: 1px solid var(--clp-border);
  }
  .clp-jet-page .clp-btn-secondary:hover:not(:disabled) {
    background: var(--clp-btn-ghost-bg);
    border-color: var(--clp-input-hover);
  }

  /* Responsive Breakpoints */
  @media (max-width: 1023px) {
    .clp-jet-page .clp-header {
      padding: 0 16px;
      gap: 12px;
    }
    .clp-jet-page .clp-section-body {
      padding: 12px 14px 16px !important;
    }
  }

  @media (max-width: 767px) {
    .clp-jet-page .clp-header {
      height: auto;
      min-height: 52px;
      padding: 10px 14px;
      flex-wrap: wrap;
      gap: 10px;
    }
    .clp-jet-page .clp-header-left {
      width: 100%;
      justify-content: space-between;
      gap: 10px;
    }
    .clp-jet-page .clp-header-actions {
      width: 100%;
      justify-content: flex-end;
      flex-wrap: wrap;
      gap: 8px;
    }
    .clp-jet-page .clp-workspace {
      padding: 10px 12px 24px;
    }
    .clp-jet-page .clp-section-body {
      padding: 10px 12px 14px !important;
    }
    .clp-jet-page .clp-grid-2:not([data-custom-grid-override="true"]) {
      grid-template-columns: minmax(0, 1fr) !important;
      gap: 12px !important;
    }
  }

  @media (max-width: 429px) {
    .clp-jet-page .clp-header {
      padding: 8px 12px;
      gap: 8px;
    }
    .clp-jet-page .clp-header-actions {
      justify-content: space-between;
      gap: 6px;
    }
    .clp-jet-page .clp-header-actions .clp-btn {
      flex: 1 1 auto;
      min-height: 36px;
      height: 36px;
      padding: 0 10px;
    }
    .clp-jet-page .clp-header-actions .primary-btn-3d {
      flex: 1 1 100%;
    }
    .clp-jet-page .clp-save-btn-compact .button-inner {
      height: 38px !important;
      width: 100%;
    }
    .clp-jet-page .clp-section-footer {
      flex-wrap: wrap;
      gap: 10px;
    }
    .clp-jet-page .clp-section-footer .clp-btn {
      flex: 1 1 120px;
      min-height: 40px;
      height: 40px;
      font-size: 13px;
    }
  }
`;

export default function CreateJournalEntryTemplate() {
  const navigate = useNavigate();
  const location = useLocation();
  const [formData, setFormData] = useState({
    template_title: "",
    company_id: "",
    entry_type: "Journal Entry",
    is_opening: "No",
    series: "",
    multi_currency: false,
    custom_fields: {},
  });

  const [accounts, setAccounts] = useState([
    { account: "", selected: false },
    { account: "", selected: false },
  ]);

  const [activeStep, setActiveStep] = useState("template_details");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const [companies, setCompanies] = useState([]);
  const [seriesOptions, setSeriesOptions] = useState([]);
  const [accountOptions, setAccountOptions] = useState([]);
  const [activeAccountRowIndex, setActiveAccountRowIndex] = useState(null);

  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [discoveredSections, setDiscoveredSections] = useState(null);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const moreMenuRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(event.target)) {
        setShowMoreMenu(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const templateCustom = useDocTypeCustomization("Journal Entry Template", {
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

  const handleOpenCustomize = () => {
    try {
      const formEl =
        document.getElementById("create-jet-form") ||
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
  };

  const handleCustomFieldChange = (fieldname, value) => {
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
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const headers = { Authorization: `Bearer ${token}` };
      const accountsRes = await fetch(`${API_BASE_URL}/accounts`, { method: "GET", headers });
      if (accountsRes.ok) {
        const accountsData = await accountsRes.json();
        const arr = Array.isArray(accountsData) ? accountsData : accountsData.data || [];
        setAccountOptions(arr);
      }
    } catch (err) {
      console.error("Error fetching accounts:", err);
    }
  };

  useEffect(() => {
    const fetchDropdownData = async () => {
      try {
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        const headers = { Authorization: `Bearer ${token}` };

        const companiesRes = await fetch(`${API_BASE_URL}/companies`, { method: "GET", headers });
        if (companiesRes.ok) {
          const companiesData = await companiesRes.json();
          setCompanies(companiesData);
          if (companiesData.length > 0) {
            setFormData((prev) => ({ ...prev, company_id: prev.company_id || companiesData[0].id }));
          }
        }

        const seriesRes = await fetch(
          `${API_BASE_URL}/naming-series-setup/Journal Entry?t=${new Date().getTime()}`,
          { method: "GET", headers }
        );
        if (seriesRes.ok) {
          const seriesData = await seriesRes.json();
          if (seriesData && seriesData.series_list) {
            const seriesArray = seriesData.series_list
              .split("\n")
              .map((s) => s.trim())
              .filter((s) => s);
            setSeriesOptions(seriesArray);
            setFormData((prev) => ({ ...prev, series: prev.series || seriesArray[0] || "" }));
          }
        }

        fetchAccounts();
      } catch (err) {
        console.error("Error fetching dropdown data:", err);
      }
    };

    fetchDropdownData();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleAccountChange = (index, val) => {
    const newAccounts = [...accounts];
    newAccounts[index].account = val;
    setAccounts(newAccounts);
  };

  const handleRowSelect = (index, checked) => {
    const newAccounts = [...accounts];
    newAccounts[index].selected = checked;
    setAccounts(newAccounts);
  };

  const addAccountRow = () => {
    setAccounts([...accounts, { account: "", selected: false }]);
  };

  const removeAccountRow = (index) => {
    const newAccounts = [...accounts];
    newAccounts.splice(index, 1);
    setAccounts(newAccounts);
  };

  const deleteSelectedRows = () => {
    setAccounts(accounts.filter((a) => !a.selected));
  };

  const customSections = useMemo(() => {
    const raw = templateCustom?.getCustomSections?.() || [];
    return raw.filter((sec) => {
      if (!sec || sec.hidden || sec.is_visible === false) return false;
      const customFields = (sec.fields || []).filter((f) => f.is_custom || f.isCustom);
      return customFields.length > 0;
    });
  }, [templateCustom]);

  const steps = useMemo(() => {
    const base = [
      {
        id: "template_details",
        title: templateCustom?.getSectionLabel("template_details", "Template Details"),
        desc: "Enter details for Journal Entry Template",
      },
      {
        id: "accounting_entries",
        title: templateCustom?.getSectionLabel("accounting_entries", "Accounting Entries"),
        desc: "Select default accounts for this template",
      },
    ];
    customSections.forEach((sec, idx) => {
      base.push({
        id: sec.key || sec._uid || sec.name || `custom_${idx}`,
        title: sec.label || "Custom Section",
        desc: "Custom fields",
        isCustom: true,
        customSection: sec,
      });
    });
    base.push({
      id: "review_save",
      title: "Review & Save",
      desc: "Verify entered information before saving changes",
    });
    return base.map((s, idx) => ({
      ...s,
      num: String(idx + 1).padStart(2, "0"),
    }));
  }, [templateCustom, customSections]);

  useEffect(() => {
    if (steps.length > 0 && !steps.some((s) => s.id === activeStep)) {
      setActiveStep(steps[0].id);
    }
  }, [steps, activeStep]);

  const currentStepIndex = Math.max(
    0,
    steps.findIndex((s) => s.id === activeStep)
  );
  const currentStepObj = steps[currentStepIndex] || steps[0];
  const isFirstStep = currentStepIndex === 0;
  const isLastStep = currentStepIndex === steps.length - 1;

  const validAccounts = accounts.filter((a) => a.account && a.account.trim() !== "");

  const isStepComplete = (stepId) => {
    if (stepId === "template_details") {
      return Boolean(
        formData.template_title.trim() &&
        formData.company_id &&
        formData.entry_type &&
        (seriesOptions.length === 0 || formData.series)
      );
    }
    if (stepId === "accounting_entries") {
      return validAccounts.length > 0;
    }
    return false;
  };

  const validateStep = (stepId) => {
    if (stepId === "template_details") {
      if (!formData.template_title.trim()) return "Template Title is required.";
      if (!formData.company_id) return "Company is required.";
      if (!formData.entry_type) return "Journal Entry Type is required.";
      if (seriesOptions.length > 0 && !formData.series) return "Series is required.";
    }
    if (stepId === "accounting_entries") {
      if (validAccounts.length === 0) {
        return "Please add at least one valid accounting entry.";
      }
    }
    return null;
  };

  const handleStepClick = (targetId) => {
    const targetIdx = steps.findIndex((s) => s.id === targetId);
    if (targetIdx > currentStepIndex) {
      const err = validateStep(currentStepObj?.id);
      if (err) {
        setError(err);
      } else {
        setError(null);
      }
    } else {
      setError(null);
    }
    setActiveStep(targetId);
  };

  const handlePrevStep = () => {
    if (!isFirstStep) {
      setError(null);
      setActiveStep(steps[currentStepIndex - 1].id);
    }
  };

  const handleNextStep = () => {
    if (!isLastStep) {
      const err = validateStep(currentStepObj?.id);
      if (err) {
        setError(err);
        return;
      }
      setError(null);
      setActiveStep(steps[currentStepIndex + 1].id);
    }
  };

  const handleSubmit = async (e) => {
    if (e && typeof e.preventDefault === "function") e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    if (!formData.template_title.trim()) {
      setError("Template Title is required.");
      setLoading(false);
      return;
    }

    if (validAccounts.length === 0) {
      setError("Please add at least one valid accounting entry.");
      setLoading(false);
      return;
    }

    const customValErr = templateCustom?.validateRequiredFields?.({
      ...formData,
      ...(formData.custom_fields || {}),
    });
    if (typeof customValErr === "string" && customValErr.trim()) {
      setError(customValErr);
      setLoading(false);
      return;
    }

    const payload = {
      ...formData,
      accounts: validAccounts.map((a) => ({ account: a.account })),
    };

    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const response = await axios.post(`${API_BASE_URL}/journal-entry-templates/`, payload, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.status === 201 || response.status === 200) {
        setSuccess(true);
        setTimeout(() => {
          if (location.state?.returnTo) {
            navigate(location.state.returnTo, {
              state: { ...location.state, newTemplateTitle: response.data.template_title },
            });
          } else {
            navigate("/journal-entry-templates");
          }
        }, 1500);
      }
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.detail
          ? JSON.stringify(err.response.data.detail)
          : "An error occurred while saving."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      const target = e.target;
      const tagName = target.tagName ? target.tagName.toLowerCase() : "";
      if (tagName === "textarea" || tagName === "button") return;
      e.preventDefault();
      if (!isLastStep) {
        handleNextStep();
      } else {
        handleSubmit(e);
      }
    }
  };

  const renderSectionFooter = () => (
    <div className="clp-section-footer">
      <button
        type="button"
        className="clp-btn clp-btn-primary"
        onClick={handlePrevStep}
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

      {isLastStep ? (
        <button
          type="button"
          className="clp-btn clp-btn-primary"
          onClick={handleSubmit}
          disabled={loading}
          style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
        >
          {loading ? (
            "Saving..."
          ) : (
            <>
              <Check size={16} strokeWidth={2.5} />
              Save Template
            </>
          )}
        </button>
      ) : (
        <button
          type="button"
          className="clp-btn clp-btn-primary"
          onClick={handleNextStep}
          style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
        >
          Next
          <ChevronRight size={15} />
        </button>
      )}
    </div>
  );

  const companyName =
    companies.find((c) => String(c.id) === String(formData.company_id))?.company_name ||
    formData.company_id ||
    "--";

  const handleGoBack = () => {
    if (location.state?.returnTo) {
      navigate(location.state.returnTo, { state: location.state });
    } else {
      navigate("/journal-entry-templates");
    }
  };

  return (
    <>
      <style>{pageCss}</style>
      <div className="clp-page clp-jet-page" data-native-customize-form="true">
        {/* ── STICKY PAGE TOP HEADER (Matching CreateLeadPage) ── */}
        <header className="clp-header">
          <div className="clp-header-left">
            <button
              type="button"
              className="uiverse-back-btn"
              onClick={handleGoBack}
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

            <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
              <div className="clp-title-row">
                <h1 className="clp-title">
                  Create {getDoctypeAlias("Journal Entry Template")}
                </h1>
                <span className="clp-status-pill">
                  <span className="clp-status-dot" />
                  Draft / Not Saved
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
                    onClick={() => {
                      setShowMoreMenu(false);
                      handleOpenCustomize();
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setShowMoreMenu(false);
                        handleOpenCustomize();
                      }
                    }}
                  >
                    <Settings size={14} />
                    <span>Customize Form</span>
                  </div>
                </div>
              )}
            </div>
            <button
              type="button"
              className="clp-btn clp-btn-ghost"
              onClick={handleGoBack}
            >
              Discard
            </button>
            <button
              type="button"
              className="primary-btn-3d clp-save-btn-compact"
              onClick={handleSubmit}
              disabled={loading}
            >
              <div className="button-outer">
                <div className="button-inner">
                  <span>
                    {loading ? (
                      <>Saving...</>
                    ) : (
                      <>
                        <Check size={13} strokeWidth={2.5} />
                        Save Template
                      </>
                    )}
                  </span>
                </div>
              </div>
            </button>
          </div>
        </header>

        {/* ── MAIN SCROLLABLE FORM CANVAS ── */}
        <main className="clp-workspace">
          <div className="clp-container" onKeyDown={handleKeyDown}>
            {error && (
              <div
                style={{
                  background: "rgba(239, 68, 68, 0.10)",
                  border: "1px solid rgba(239, 68, 68, 0.3)",
                  color: "#EF4444",
                  borderRadius: "10px",
                  padding: "12px 18px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  fontSize: "13.5px",
                  fontWeight: "500",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <Info size={18} />
                  <span>{error}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setError(null)}
                  style={{
                    background: "none",
                    border: "none",
                    color: "#EF4444",
                    cursor: "pointer",
                    fontSize: "16px",
                  }}
                >
                  ✕
                </button>
              </div>
            )}

            {success && (
              <div
                style={{
                  background: "rgba(16, 185, 129, 0.12)",
                  border: "1px solid rgba(16, 185, 129, 0.35)",
                  color: "#059669",
                  borderRadius: "10px",
                  padding: "12px 18px",
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  fontSize: "13.5px",
                  fontWeight: "600",
                }}
              >
                <Check size={18} />
                <span>Template saved successfully!</span>
              </div>
            )}

            {/* Horizontal Stepper Bar */}
            <div className="clp-stepper-bar">
              {steps.map((step) => {
                const complete = isStepComplete(step.id);
                const isActive = currentStepObj?.id === step.id;
                return (
                  <div
                    key={step.id}
                    className={`clp-step-item ${isActive ? "active" : ""} ${complete ? "completed" : ""}`}
                    onClick={() => handleStepClick(step.id)}
                  >
                    <div className="clp-step-badge">
                      {complete ? <Check size={14} /> : step.num}
                    </div>
                    <div className="clp-step-info">
                      <span className="clp-step-title">{step.title}</span>
                      <span className="clp-step-desc">{step.desc}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Form Column */}
            <div id="create-jet-form" className="clp-form-column">
              {/* STEP 01: Template Details */}
              <section
                id="sec-template_details"
                data-section="template_details"
                className="clp-section-card"
                style={{
                  display: currentStepObj?.id === "template_details" ? "block" : "none",
                }}
              >
                <div className="clp-section-header">
                  <div className="clp-section-header-left">
                    <div className="clp-section-number-badge">
                      {steps.find((s) => s.id === "template_details")?.num || "01"}
                    </div>
                    <div className="clp-section-title-wrap">
                      <h2 className="clp-section-title">
                        [ {steps.find((s) => s.id === "template_details")?.num || "01"} ]{" "}
                        {templateCustom?.getSectionLabel("template_details", "Template Details")}
                      </h2>
                      <p className="clp-section-desc">
                        Enter details for Journal Entry Template
                      </p>
                    </div>
                  </div>
                </div>

                <div className="clp-section-body">
                  <div className="clp-grid-2">
                    {!templateCustom?.isFieldHidden("template_title") && (
                      <div className="clp-form-group" data-fieldname="template_title">
                        <label className="clp-label">
                          <span>
                            {templateCustom?.getFieldLabel("template_title", "Template Title")}
                            {templateCustom?.isFieldRequired("template_title", true) && (
                              <span className="clp-required-star">*</span>
                            )}
                          </span>
                        </label>
                        <input
                          type="text"
                          name="template_title"
                          value={formData.template_title}
                          onChange={handleChange}
                          placeholder="e.g. Monthly Payroll Template"
                          className="clp-input"
                          disabled={templateCustom?.isFieldReadOnly?.("template_title")}
                        />
                      </div>
                    )}

                    {!templateCustom?.isFieldHidden("company_id") && (
                      <div className="clp-form-group" data-fieldname="company_id">
                        <label className="clp-label">
                          <span>
                            {templateCustom?.getFieldLabel("company_id", "Company")}
                            {templateCustom?.isFieldRequired("company_id", true) && (
                              <span className="clp-required-star">*</span>
                            )}
                          </span>
                        </label>
                        <select
                          name="company_id"
                          value={formData.company_id}
                          onChange={handleChange}
                          className="clp-select"
                          disabled={templateCustom?.isFieldReadOnly?.("company_id")}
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
                      </div>
                    )}

                    {!templateCustom?.isFieldHidden("entry_type") && (
                      <div className="clp-form-group" data-fieldname="entry_type">
                        <label className="clp-label">
                          <span>
                            {templateCustom?.getFieldLabel("entry_type", "Journal Entry Type")}
                            {templateCustom?.isFieldRequired("entry_type", true) && (
                              <span className="clp-required-star">*</span>
                            )}
                          </span>
                        </label>
                        <select
                          name="entry_type"
                          value={formData.entry_type}
                          onChange={handleChange}
                          className="clp-select"
                          disabled={templateCustom?.isFieldReadOnly?.("entry_type")}
                        >
                          <option value="Journal Entry">Journal Entry</option>
                          <option value="Payment Entry">Payment Entry</option>
                          <option value="Inter Company Journal Entry">
                            Inter Company Journal Entry
                          </option>
                          <option value="Bank Entry">Bank Entry</option>
                          <option value="Cash Entry">Cash Entry</option>
                          <option value="Credit Card Entry">Credit Card Entry</option>
                          <option value="Debit Note">Debit Note</option>
                          <option value="Credit Note">Credit Note</option>
                          <option value="Contra Entry">Contra Entry</option>
                          <option value="Excise Entry">Excise Entry</option>
                          <option value="Write Off">Write Off</option>
                          <option value="Opening Entry">Opening Entry</option>
                          <option value="Depreciation Entry">Depreciation Entry</option>
                          <option value="Exchange Rate Revaluation">
                            Exchange Rate Revaluation
                          </option>
                          <option value="Deferred Revenue">Deferred Revenue</option>
                          <option value="Deferred Expense">Deferred Expense</option>
                        </select>
                      </div>
                    )}

                    {!templateCustom?.isFieldHidden("is_opening") && (
                      <div className="clp-form-group" data-fieldname="is_opening">
                        <label className="clp-label">
                          <span>
                            {templateCustom?.getFieldLabel("is_opening", "Is Opening")}
                            {templateCustom?.isFieldRequired("is_opening", false) && (
                              <span className="clp-required-star">*</span>
                            )}
                          </span>
                        </label>
                        <select
                          name="is_opening"
                          value={formData.is_opening}
                          onChange={handleChange}
                          className="clp-select"
                          disabled={templateCustom?.isFieldReadOnly?.("is_opening")}
                        >
                          <option value="No">No</option>
                          <option value="Yes">Yes</option>
                        </select>
                      </div>
                    )}

                    {!templateCustom?.isFieldHidden("series") && (
                      <div className="clp-form-group" data-fieldname="series">
                        <label className="clp-label">
                          <span>
                            {templateCustom?.getFieldLabel("series", "Series")}
                            {templateCustom?.isFieldRequired("series", true) && (
                              <span className="clp-required-star">*</span>
                            )}
                          </span>
                        </label>
                        <select
                          name="series"
                          value={formData.series}
                          onChange={handleChange}
                          className="clp-select"
                          disabled={templateCustom?.isFieldReadOnly?.("series")}
                        >
                          {seriesOptions.map((opt, i) => (
                            <option key={i} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    {!templateCustom?.isFieldHidden("multi_currency") && (
                      <div className="clp-form-group" data-fieldname="multi_currency">
                        <label className="clp-label">
                          <span>
                            {templateCustom?.getFieldLabel("multi_currency", "Multi Currency")}
                          </span>
                        </label>
                        <label className="clp-jet-switch-wrap" htmlFor="multiCurCheck">
                          <input
                            type="checkbox"
                            name="multi_currency"
                            checked={formData.multi_currency}
                            onChange={handleChange}
                            id="multiCurCheck"
                            disabled={templateCustom?.isFieldReadOnly?.("multi_currency")}
                          />
                          <span className="clp-jet-switch-text">Enable Multi Currency</span>
                        </label>
                      </div>
                    )}

                    {templateCustom?.getCustomFieldsForSection?.("template_details")?.map((cf) => (
                      <div key={cf.fieldname} className="clp-form-group">
                        <DynamicCustomField
                          field={cf}
                          value={formData.custom_fields?.[cf.fieldname]}
                          onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                          disabled={templateCustom?.isFieldReadOnly?.(
                            cf.fieldname,
                            cf.read_only
                          )}
                          labelClassName="clp-label"
                          inputClassName="clp-input"
                        />
                      </div>
                    ))}
                  </div>

                  {renderSectionFooter()}
                </div>
              </section>

              {/* STEP 02: Accounting Entries */}
              <section
                id="sec-accounting_entries"
                data-section="accounting_entries"
                className="clp-section-card"
                style={{
                  display: currentStepObj?.id === "accounting_entries" ? "block" : "none",
                }}
              >
                <div className="clp-section-header">
                  <div className="clp-section-header-left">
                    <div className="clp-section-number-badge">
                      {steps.find((s) => s.id === "accounting_entries")?.num || "02"}
                    </div>
                    <div className="clp-section-title-wrap">
                      <h2 className="clp-section-title">
                        [ {steps.find((s) => s.id === "accounting_entries")?.num || "02"} ]{" "}
                        {templateCustom?.getSectionLabel(
                          "accounting_entries",
                          "Accounting Entries"
                        )}
                      </h2>
                      <p className="clp-section-desc">
                        Select default accounts for this template
                      </p>
                    </div>
                  </div>
                </div>

                <div className="clp-section-body">
                  <div className="clp-jet-table-wrap">
                    <table className="clp-jet-table">
                      <thead>
                        <tr>
                          <th style={{ width: 44, textAlign: "center" }}>
                            <input
                              type="checkbox"
                              checked={accounts.length > 0 && accounts.every((a) => a.selected)}
                              onChange={(e) =>
                                setAccounts(
                                  accounts.map((a) => ({ ...a, selected: e.target.checked }))
                                )
                              }
                            />
                          </th>
                          <th style={{ width: 56, textAlign: "center" }}>No.</th>
                          <th>
                            Account <span className="clp-required-star">*</span>
                          </th>
                          <th style={{ width: 56, textAlign: "center" }}>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {accounts.map((row, index) => (
                          <tr key={index} style={{ position: "relative", zIndex: 1000 - index }}>
                            <td style={{ textAlign: "center" }}>
                              <input
                                type="checkbox"
                                checked={Boolean(row.selected)}
                                onChange={(e) => handleRowSelect(index, e.target.checked)}
                              />
                            </td>
                            <td style={{ textAlign: "center", color: "var(--clp-text-muted)" }}>
                              {index + 1}
                            </td>
                            <td>
                              <SearchableSelect
                                value={row.account}
                                onChange={(val) => handleAccountChange(index, val)}
                                options={accountOptions.map((a) => ({
                                  value: a.account_name || a.name || a.id,
                                  label: a.account_name || a.name || a.id,
                                }))}
                                placeholder="Select Account"
                                onCreateNew={() => setActiveAccountRowIndex(index)}
                                createNewText="+ Create a new Account"
                                className="clp-select clp-jet-table-input"
                              />
                            </td>
                            <td style={{ textAlign: "center" }}>
                              <button
                                type="button"
                                className="clp-jet-del-btn"
                                title="Remove Row"
                                onClick={() => removeAccountRow(index)}
                              >
                                <Trash2 size={15} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="clp-jet-table-actions">
                    <button type="button" className="clp-btn clp-btn-ghost" onClick={addAccountRow}>
                      Add Row
                    </button>
                    {accounts.some((a) => a.selected) && (
                      <button
                        type="button"
                        className="clp-btn clp-btn-ghost"
                        style={{ color: "#ef4444", borderColor: "#fca5a5" }}
                        onClick={deleteSelectedRows}
                      >
                        Delete Selected
                      </button>
                    )}
                  </div>

                  {templateCustom?.getCustomFieldsForSection?.("accounting_entries")?.length >
                    0 && (
                      <div className="clp-grid-2" style={{ marginTop: "16px" }}>
                        {templateCustom
                          .getCustomFieldsForSection("accounting_entries")
                          .map((cf) => (
                            <div key={cf.fieldname} className="clp-form-group">
                              <DynamicCustomField
                                field={cf}
                                value={formData.custom_fields?.[cf.fieldname]}
                                onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                                disabled={templateCustom?.isFieldReadOnly?.(
                                  cf.fieldname,
                                  cf.read_only
                                )}
                                labelClassName="clp-label"
                                inputClassName="clp-input"
                              />
                            </div>
                          ))}
                      </div>
                    )}

                  {renderSectionFooter()}
                </div>
              </section>

              {/* Custom Sections */}
              {customSections.map((sec, idx) => {
                const secId = sec.key || sec._uid || sec.name || `custom_${idx}`;
                const customFields = (sec.fields || []).filter((f) => f.is_custom || f.isCustom);
                const stepNum =
                  steps.find((s) => s.id === secId)?.num || String(idx + 3).padStart(2, "0");
                return (
                  <section
                    key={secId}
                    id={`sec-${secId}`}
                    data-section={sec.name || sec.key}
                    className="clp-section-card"
                    style={{ display: currentStepObj?.id === secId ? "block" : "none" }}
                  >
                    <div className="clp-section-header">
                      <div className="clp-section-header-left">
                        <div className="clp-section-number-badge">{stepNum}</div>
                        <div className="clp-section-title-wrap">
                          <h2 className="clp-section-title">
                            [ {stepNum} ] {sec.label || "Custom Section"}
                          </h2>
                          <p className="clp-section-desc">Enter custom field details</p>
                        </div>
                      </div>
                    </div>
                    <div className="clp-section-body">
                      <div className="clp-grid-2">
                        {customFields.map((cf) => (
                          <div key={cf.fieldname} className="clp-form-group">
                            <DynamicCustomField
                              field={cf}
                              value={formData.custom_fields?.[cf.fieldname]}
                              onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                              disabled={templateCustom?.isFieldReadOnly?.(
                                cf.fieldname,
                                cf.read_only
                              )}
                              labelClassName="clp-label"
                              inputClassName="clp-input"
                            />
                          </div>
                        ))}
                      </div>
                      {renderSectionFooter()}
                    </div>
                  </section>
                );
              })}

              {/* FINAL STEP: Review & Save */}
              <section
                id="sec-review_save"
                className="clp-section-card"
                style={{ display: currentStepObj?.id === "review_save" ? "block" : "none" }}
              >
                <div className="clp-section-header">
                  <div className="clp-section-header-left">
                    <div className="clp-section-number-badge">
                      {steps.find((s) => s.id === "review_save")?.num || "03"}
                    </div>
                    <div className="clp-section-title-wrap">
                      <h2 className="clp-section-title">
                        [ {steps.find((s) => s.id === "review_save")?.num || "03"} ] Review & Save Summary
                      </h2>
                      <p className="clp-section-desc">
                        Verify entered information before saving changes
                      </p>
                    </div>
                  </div>
                </div>

                <div className="clp-section-body">
                  <div className="clp-review-grid">
                    <div className="clp-review-card">
                      <div className="clp-review-card-header">
                        <span className="clp-review-card-title">
                          <FileText size={14} /> Template Details
                        </span>
                        <button
                          type="button"
                          className="clp-review-edit-btn"
                          onClick={() => setActiveStep("template_details")}
                        >
                          <Edit3 size={12} /> Edit
                        </button>
                      </div>
                      <div className="clp-review-row">
                        <span className="clp-review-label">Template Title:</span>
                        <span className="clp-review-value">{formData.template_title || "--"}</span>
                      </div>
                      <div className="clp-review-row">
                        <span className="clp-review-label">Company:</span>
                        <span className="clp-review-value">{companyName}</span>
                      </div>
                      <div className="clp-review-row">
                        <span className="clp-review-label">Journal Entry Type:</span>
                        <span className="clp-review-value">{formData.entry_type || "--"}</span>
                      </div>
                      <div className="clp-review-row">
                        <span className="clp-review-label">Is Opening:</span>
                        <span className="clp-review-value">{formData.is_opening || "No"}</span>
                      </div>
                      <div className="clp-review-row">
                        <span className="clp-review-label">Series:</span>
                        <span className="clp-review-value">{formData.series || "--"}</span>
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
                          <ListChecks size={14} /> Accounting Entries
                        </span>
                        <button
                          type="button"
                          className="clp-review-edit-btn"
                          onClick={() => setActiveStep("accounting_entries")}
                        >
                          <Edit3 size={12} /> Edit
                        </button>
                      </div>
                      <div className="clp-review-row">
                        <span className="clp-review-label">Total Accounts:</span>
                        <span className="clp-review-value">{validAccounts.length}</span>
                      </div>
                      {validAccounts.slice(0, 5).map((acc, idx) => (
                        <div className="clp-review-row" key={idx}>
                          <span className="clp-review-label">Account #{idx + 1}:</span>
                          <span className="clp-review-value">{acc.account}</span>
                        </div>
                      ))}
                      {validAccounts.length > 5 && (
                        <div className="clp-review-row">
                          <span className="clp-review-label">More:</span>
                          <span className="clp-review-value">
                            +{validAccounts.length - 5} more accounts
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {renderSectionFooter()}
                </div>
              </section>
            </div>
          </div>
        </main>
      </div>

      {activeAccountRowIndex !== null && (
        <AccountModal
          isOpen={true}
          onClose={() => setActiveAccountRowIndex(null)}
          onSuccess={(newAccount) => {
            fetchAccounts();
            if (
              newAccount &&
              (newAccount.account_name || newAccount.name || newAccount.id) &&
              typeof activeAccountRowIndex === "number"
            ) {
              handleAccountChange(
                activeAccountRowIndex,
                newAccount.account_name || newAccount.name || newAccount.id
              );
            }
            setActiveAccountRowIndex(null);
          }}
        />
      )}

      <CustomizeFormModal
        isOpen={showCustomizeModal}
        onClose={() => setShowCustomizeModal(false)}
        docType="Journal Entry Template"
        discoveredSections={discoveredSections}
        onSaveCustomization={() => templateCustom?.refresh?.()}
      />
    </>
  );
}