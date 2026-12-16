import "../../styles/clp-theme.css";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import {
    Check,
    MoreVertical,
    Settings,
    Plus,
    Trash2,
    AlertCircle,
    ArrowRight,
    ArrowLeft,
    Edit3,
    FileText,
    Layers,
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import CompanyCreateModal from "../company/CompanyCreateModal";
import CustomizeFormModal from "../CustomizeFormModal";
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

const pageCss = `
  .clp-fy-page .clp-input,
  .clp-fy-page .clp-select {
    height: 38px !important;
    padding: 0 12px !important;
    border-radius: 7px !important;
    font-size: 13px !important;
    border: 1px solid var(--clp-input-border) !important;
    background: var(--clp-input-bg) !important;
    color: var(--clp-text-primary) !important;
  }
  .clp-fy-page .clp-input:hover,
  .clp-fy-page .clp-select:hover {
    border-color: var(--clp-input-hover) !important;
  }
  .clp-fy-page .clp-input:focus,
  .clp-fy-page .clp-select:focus {
    border-color: var(--clp-primary) !important;
    box-shadow: 0 0 0 3px var(--clp-input-focus-ring) !important;
  }
  .clp-fy-page .clp-label {
    font-size: 12px !important;
    font-weight: 600 !important;
    color: var(--clp-text-secondary) !important;
    letter-spacing: 0.01em !important;
    text-transform: none !important;
  }
  .clp-fy-page .clp-form-group {
    gap: 5px !important;
  }
  .clp-fy-page .clp-grid-2 {
    gap: 12px 18px !important;
  }
  .clp-fy-page .clp-form-column {
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  .clp-fy-page .clp-section-body {
    padding: 14px 18px 18px !important;
  }
  .clp-fy-page .clp-section-footer {
    padding-top: 14px !important;
    margin-top: 16px !important;
  }
  .clp-fy-page input[type="date"].clp-input {
    position: relative;
    cursor: pointer;
    padding: 0 12px !important;
    font-size: 13px !important;
  }
  .clp-fy-page input[type="date"].clp-input::-webkit-calendar-picker-indicator {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    opacity: 0;
    cursor: pointer;
  }
  .clp-fy-helper {
    font-size: 11.5px;
    color: var(--clp-text-muted);
    margin-top: 2px;
  }
  .clp-fy-table-wrap {
    width: 100%;
    overflow-x: auto;
    border: 1px solid var(--clp-border);
    border-radius: 8px;
    background: var(--clp-card-bg);
  }
  .clp-fy-table {
    width: 100%;
    border-collapse: collapse;
    text-align: left;
  }
  .clp-fy-table th {
    background: var(--clp-card-subtle);
    padding: 10px 12px;
    font-size: 11.5px;
    font-weight: 600;
    color: var(--clp-text-secondary);
    border-bottom: 1px solid var(--clp-border);
    white-space: nowrap;
  }
  .clp-fy-table td {
    padding: 8px 12px;
    border-bottom: 1px solid var(--clp-border-subtle);
    vertical-align: middle;
    color: var(--clp-text-primary);
    font-size: 13px;
  }
  .clp-fy-table tbody tr:last-child td {
    border-bottom: none;
  }
  .clp-fy-empty {
    padding: 32px 16px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    color: var(--clp-text-muted);
    font-size: 13px;
  }
  .clp-fy-table-footer {
    padding: 10px 12px;
    border-top: 1px solid var(--clp-border-subtle);
    background: var(--clp-card-subtle);
    display: flex;
    align-items: center;
    justify-content: flex-start;
  }
  .clp-fy-del-btn {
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
  .clp-fy-del-btn:hover {
    color: #ef4444;
    background: rgba(239, 68, 68, 0.12);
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
`;

const FiscalYearForm = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const moreMenuRef = useRef(null);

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
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [currentStep, setCurrentStep] = useState(0);
    const [showMoreMenu, setShowMoreMenu] = useState(false);
    const [showCustomizeModal, setShowCustomizeModal] = useState(false);
    const [discoveredSections, setDiscoveredSections] = useState([]);

    const fyCustom = useDocTypeCustomization(DOCTYPE_LABEL, {
        form: formData,
        setForm: setFormData,
    });

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
                setShowMoreMenu(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const fetchCompanies = async () => {
        try {
            const token = localStorage.getItem("token") || localStorage.getItem("access_token");
            const res = await axios.get(`${API_BASE_URL}/companies`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = Array.isArray(res.data) ? res.data : res.data?.data || [];
            setCompanyList(data.map((c) => c.company_name));
        } catch (err) {
            console.error("Companies fetch error:", err);
        }
    };

    useEffect(() => {
        fetchCompanies();
    }, []);

    const handleOpenCustomize = () => {
        setShowMoreMenu(false);
        try {
            const root = document.querySelector(`[data-doctype="${DOCTYPE_ID}"]`);
            if (root) {
                setDiscoveredSections(discoverFormLayoutFromDOM(root) || []);
            }
        } catch {
            // Non-blocking DOM discovery
        }
        setShowCustomizeModal(true);
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
    };

    const addCompanyRow = () =>
        setFormData((prev) => ({ ...prev, companies: [...prev.companies, { company: "" }] }));

    const removeCompanyRow = (idx) =>
        setFormData((prev) => ({ ...prev, companies: prev.companies.filter((_, i) => i !== idx) }));

    const updateCompanyRow = (idx, value) => {
        setFormData((prev) => {
            const updated = [...prev.companies];
            updated[idx] = { ...updated[idx], company: value };
            return { ...prev, companies: updated };
        });
    };

    const steps = [
        {
            id: "main_form",
            num: "01",
            title: `${getDoctypeAlias(DOCTYPE_LABEL)} Details`,
            desc: "Enter fiscal year details, dates, and associated companies",
        },
        {
            id: "review_save",
            num: "02",
            title: "Review & Save",
            desc: "Verify entered information before saving changes",
        },
    ];

    const isMainStepComplete = Boolean(
        formData.year_name.trim() && formData.year_start_date && formData.year_end_date
    );

    const jumpToFormSection = (sectionDomId) => {
        setCurrentStep(0);
        setTimeout(() => {
            const el = document.getElementById(sectionDomId);
            if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 60);
    };

    const handleSubmit = async (e) => {
        if (e) e.preventDefault();
        setError("");
        if (!formData.year_name.trim()) {
            const msg = "Year Name is required.";
            setError(msg);
            window.alert(msg, DOCTYPE_ID);
            return;
        }
        if (!formData.year_start_date) {
            const msg = "Year Start Date is required.";
            setError(msg);
            window.alert(msg, DOCTYPE_ID);
            return;
        }
        if (!formData.year_end_date) {
            const msg = "Year End Date is required.";
            setError(msg);
            window.alert(msg, DOCTYPE_ID);
            return;
        }

        setSaving(true);
        try {
            const token = localStorage.getItem("token") || localStorage.getItem("access_token");
            await axios.post(`${API_BASE_URL}/fiscal-years/`, formData, {
                headers: { Authorization: `Bearer ${token}` },
            });
            window.alert("Fiscal Year created successfully!", DOCTYPE_ID);
            if (location.state?.returnUrl) {
                navigate(location.state.returnUrl, {
                    state: { newFiscalYear: formData.year_name },
                    replace: true,
                });
            } else {
                navigate(-1);
            }
        } catch (err) {
            console.error(err);
            const raw = err.response?.data?.detail || "Error saving Fiscal Year.";
            const msg = typeof raw === "string" ? raw : JSON.stringify(raw);
            setError(msg);
            window.alert(msg, DOCTYPE_ID);
        } finally {
            setSaving(false);
        }
    };

    const validCompanies = (formData.companies || []).filter((c) => c.company);

    return (
        <>
            <style>{pageCss}</style>
            <div className="clp-page clp-fy-page" data-native-customize-form="true" data-doctype={DOCTYPE_ID}>
                {/* Sticky Top Header (Matching CreateJournalEntry / CreateLeadPage) */}
                <header className="clp-header">
                    <div className="clp-header-left">
                        <button
                            type="button"
                            className="uiverse-back-btn"
                            onClick={() => navigate(-1)}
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
                                <h1 className="clp-title">New {getDoctypeAlias(DOCTYPE_LABEL)}</h1>
                                <span className="clp-status-pill clp-status-rect">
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
                            className="clp-btn clp-btn-ghost"
                            onClick={() => navigate(-1)}
                        >
                            Discard
                        </button>

                        <button
                            type="button"
                            className="primary-btn-3d clp-save-btn-compact"
                            onClick={handleSubmit}
                            disabled={saving}
                        >
                            <div className="button-outer">
                                <div className="button-inner">
                                    <span>
                                        <Check size={13} strokeWidth={2.5} />
                                        {saving ? "Saving..." : `Save ${getDoctypeAlias(DOCTYPE_LABEL)}`}
                                    </span>
                                </div>
                            </div>
                        </button>
                    </div>
                </header>

                {/* Main Scrollable Form Canvas (Matching CreateJournalEntry / CreateLeadPage) */}
                <main className="clp-workspace">
                    <div className="clp-container">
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
                                    fontWeight: 500,
                                }}
                            >
                                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                                    <AlertCircle size={18} />
                                    <span>{error}</span>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setError("")}
                                    style={{ background: "none", border: "none", color: "#EF4444", cursor: "pointer", fontSize: "16px" }}
                                >
                                    ✕
                                </button>
                            </div>
                        )}

                        {/* Horizontal Stepper Bar */}
                        <div className="clp-stepper-bar">
                            {steps.map((step, idx) => {
                                const isActive = currentStep === idx;
                                const complete = idx === 0 ? isMainStepComplete && currentStep === 1 : false;
                                return (
                                    <div
                                        key={step.id}
                                        className={`clp-step-item ${isActive ? "active" : ""} ${complete ? "completed" : ""}`}
                                        onClick={() => setCurrentStep(idx)}
                                    >
                                        <div className="clp-step-badge">{complete ? <Check size={14} /> : step.num}</div>
                                        <div className="clp-step-info">
                                            <span className="clp-step-title">{step.title}</span>
                                            <span className="clp-step-desc">{step.desc}</span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {currentStep === 0 ? (
                            <div id="create-fiscal-year-form" className="clp-form-column">
                                {/* Section 01: Fiscal Year Details */}
                                <section id="sec-fy-details" data-section="fiscal_year_details" className="clp-section-card">
                                    <div className="clp-section-header">
                                        <div className="clp-section-header-left">
                                            <div className="clp-section-number-badge">01</div>
                                            <div className="clp-section-title-wrap">
                                                <h2 className="clp-section-title">
                                                    {getDoctypeAlias(DOCTYPE_LABEL)} Details
                                                </h2>
                                                <p className="clp-section-desc">Enter details for {getDoctypeAlias(DOCTYPE_LABEL)}</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="clp-section-body">
                                        <div className="clp-grid-2">
                                            <div className="clp-form-group">
                                                <label className="clp-label">
                                                    <span>
                                                        Year Name <span className="clp-required-star">*</span>
                                                    </span>
                                                </label>
                                                <input
                                                    type="text"
                                                    name="year_name"
                                                    className="clp-input"
                                                    value={formData.year_name}
                                                    onChange={handleChange}
                                                    placeholder="e.g. 2025-2026"
                                                />
                                            </div>

                                            <div className="clp-form-group" />

                                            <div className="clp-form-group">
                                                <label className="clp-label" htmlFor="fy-disabled-switch">
                                                    Disabled
                                                </label>
                                                <FiscalYearSwitch
                                                    id="fy-disabled-switch"
                                                    name="disabled"
                                                    checked={formData.disabled}
                                                    onChange={(val) =>
                                                        handleChange({ target: { name: "disabled", type: "checkbox", checked: val } })
                                                    }
                                                />
                                            </div>

                                            <div className="clp-form-group">
                                                <label className="clp-label" htmlFor="fy-short-long-switch">
                                                    Is Short/Long Year
                                                </label>
                                                <FiscalYearSwitch
                                                    id="fy-short-long-switch"
                                                    name="is_short_long_year"
                                                    checked={formData.is_short_long_year}
                                                    onChange={(val) =>
                                                        handleChange({
                                                            target: { name: "is_short_long_year", type: "checkbox", checked: val },
                                                        })
                                                    }
                                                />
                                                <span className="clp-fy-helper">More/Less than 12 months.</span>
                                            </div>

                                            <div className="clp-form-group">
                                                <label className="clp-label">
                                                    <span>
                                                        Year Start Date <span className="clp-required-star">*</span>
                                                    </span>
                                                </label>
                                                <input
                                                    type="date"
                                                    className="clp-input"
                                                    onClick={(e) => {
                                                        try {
                                                            e.target.showPicker();
                                                        } catch {
                                                            // Ignore unsupported
                                                        }
                                                    }}
                                                    name="year_start_date"
                                                    value={formData.year_start_date}
                                                    onChange={handleChange}
                                                />
                                            </div>

                                            <div className="clp-form-group">
                                                <label className="clp-label">
                                                    <span>
                                                        Year End Date <span className="clp-required-star">*</span>
                                                    </span>
                                                </label>
                                                <input
                                                    type="date"
                                                    className="clp-input"
                                                    onClick={(e) => {
                                                        try {
                                                            e.target.showPicker();
                                                        } catch {
                                                            // Ignore unsupported
                                                        }
                                                    }}
                                                    name="year_end_date"
                                                    value={formData.year_end_date}
                                                    onChange={handleChange}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </section>

                                {/* Section 02: Companies */}
                                <section id="sec-fy-companies" data-section="companies" className="clp-section-card">
                                    <div className="clp-section-header">
                                        <div className="clp-section-header-left">
                                            <div className="clp-section-number-badge">02</div>
                                            <div className="clp-section-title-wrap">
                                                <h2 className="clp-section-title">Companies</h2>
                                                <p className="clp-section-desc">Assign companies covered by this fiscal year</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="clp-section-body">
                                        <div className="clp-fy-table-wrap">
                                            {formData.companies.length === 0 ? (
                                                <div className="clp-fy-empty">
                                                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                                        <rect x="3" y="3" width="18" height="18" rx="2" />
                                                        <line x1="3" y1="9" x2="21" y2="9" />
                                                        <line x1="3" y1="15" x2="21" y2="15" />
                                                        <line x1="9" y1="21" x2="9" y2="9" />
                                                    </svg>
                                                    <span>No rows added yet</span>
                                                </div>
                                            ) : (
                                                <table className="clp-fy-table">
                                                    <thead>
                                                        <tr>
                                                            <th style={{ width: 56, textAlign: "center" }}>No.</th>
                                                            <th>Company</th>
                                                            <th style={{ width: 56, textAlign: "center" }}>✕</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {formData.companies.map((row, i) => (
                                                            <tr key={i}>
                                                                <td style={{ textAlign: "center", color: "var(--clp-text-muted)" }}>{i + 1}</td>
                                                                <td>
                                                                    <select
                                                                        className="clp-input"
                                                                        value={row.company}
                                                                        onChange={(e) => {
                                                                            if (e.target.value === "__create_new__") {
                                                                                setShowCompanyModal(true);
                                                                            } else {
                                                                                updateCompanyRow(i, e.target.value);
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
                                                                </td>
                                                                <td style={{ textAlign: "center" }}>
                                                                    <button
                                                                        type="button"
                                                                        className="clp-fy-del-btn"
                                                                        onClick={() => removeCompanyRow(i)}
                                                                        title="Remove Row"
                                                                    >
                                                                        <Trash2 size={14} />
                                                                    </button>
                                                                </td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            )}

                                            <div className="clp-fy-table-footer">
                                                <button
                                                    type="button"
                                                    className="clp-btn clp-btn-ghost"
                                                    style={{ height: 32, padding: "0 12px" }}
                                                    onClick={addCompanyRow}
                                                >
                                                    <Plus size={14} /> Add Row
                                                </button>
                                            </div>
                                        </div>

                                        <div className="clp-section-footer" style={{ justifyContent: "flex-end" }}>
                                            <button
                                                type="button"
                                                className="clp-btn clp-btn-primary"
                                                onClick={() => setCurrentStep(1)}
                                            >
                                                Review &amp; Save <ArrowRight size={14} />
                                            </button>
                                        </div>
                                    </div>
                                </section>
                            </div>
                        ) : (
                            /* STEP 02: Review & Save */
                            <section className="clp-section-card">
                                <div className="clp-section-header">
                                    <div className="clp-section-header-left">
                                        <div className="clp-section-number-badge">02</div>
                                        <div className="clp-section-title-wrap">
                                            <h2 className="clp-section-title">Review &amp; Save</h2>
                                            <p className="clp-section-desc">Verify all entered fiscal year information before saving</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="clp-section-body">
                                    <div className="clp-review-grid">
                                        <div className="clp-review-card">
                                            <div className="clp-review-card-header">
                                                <span className="clp-review-card-title">
                                                    <FileText size={14} /> {getDoctypeAlias(DOCTYPE_LABEL)} Details
                                                </span>
                                                <button
                                                    type="button"
                                                    className="clp-review-edit-btn"
                                                    onClick={() => jumpToFormSection("sec-fy-details")}
                                                >
                                                    <Edit3 size={12} /> Edit
                                                </button>
                                            </div>
                                            <div className="clp-review-row">
                                                <span className="clp-review-label">Year Name:</span>
                                                <span className="clp-review-value">{formData.year_name || "--"}</span>
                                            </div>
                                            <div className="clp-review-row">
                                                <span className="clp-review-label">Disabled:</span>
                                                <span className="clp-review-value">{formData.disabled ? "Yes" : "No"}</span>
                                            </div>
                                            <div className="clp-review-row">
                                                <span className="clp-review-label">Is Short/Long Year:</span>
                                                <span className="clp-review-value">{formData.is_short_long_year ? "Yes" : "No"}</span>
                                            </div>
                                            <div className="clp-review-row">
                                                <span className="clp-review-label">Year Start Date:</span>
                                                <span className="clp-review-value">{formData.year_start_date || "--"}</span>
                                            </div>
                                            <div className="clp-review-row">
                                                <span className="clp-review-label">Year End Date:</span>
                                                <span className="clp-review-value">{formData.year_end_date || "--"}</span>
                                            </div>
                                        </div>

                                        <div className="clp-review-card">
                                            <div className="clp-review-card-header">
                                                <span className="clp-review-card-title">
                                                    <Layers size={14} /> Companies
                                                </span>
                                                <button
                                                    type="button"
                                                    className="clp-review-edit-btn"
                                                    onClick={() => jumpToFormSection("sec-fy-companies")}
                                                >
                                                    <Edit3 size={12} /> Edit
                                                </button>
                                            </div>
                                            <div className="clp-review-row">
                                                <span className="clp-review-label">Assigned Companies:</span>
                                                <span className="clp-review-value">{validCompanies.length}</span>
                                            </div>
                                            {validCompanies.map((c, idx) => (
                                                <div key={idx} className="clp-review-row">
                                                    <span className="clp-review-label">Company {idx + 1}:</span>
                                                    <span className="clp-review-value">{c.company}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="clp-section-footer" style={{ justifyContent: "space-between" }}>
                                        <button
                                            type="button"
                                            className="clp-btn clp-btn-ghost"
                                            onClick={() => setCurrentStep(0)}
                                        >
                                            <ArrowLeft size={14} /> Back to Edit
                                        </button>

                                        <button
                                            type="button"
                                            className="primary-btn-3d clp-save-btn-compact"
                                            onClick={handleSubmit}
                                            disabled={saving}
                                        >
                                            <div className="button-outer">
                                                <div className="button-inner">
                                                    <span>
                                                        <Check size={13} strokeWidth={2.5} />
                                                        {saving ? "Saving..." : `Save ${getDoctypeAlias(DOCTYPE_LABEL)}`}
                                                    </span>
                                                </div>
                                            </div>
                                        </button>
                                    </div>
                                </div>
                            </section>
                        )}
                    </div>
                </main>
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

export default FiscalYearForm;
