import "../../styles/clp-theme.css";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import {
  CheckCircle2,
  Mail,
  Plus,
  Trash2,
  Calendar,
  MoreVertical,
  Settings
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import CustomizeFormModal from "../CustomizeFormModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import DynamicCustomField from "../common/DynamicCustomField";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";

export default function CampaignModal({ isOpen = true, onClose, close, onSubmit, onSuccess }) {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [status, setStatus] = useState("Active");
  const [description, setDescription] = useState("");
  const [customFields, setCustomFields] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [schedules, setSchedules] = useState([]);

  // Customization
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [discoveredSections, setDiscoveredSections] = useState(null);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const moreMenuRef = useRef(null);

  const campaignCustom = useDocTypeCustomization("Campaign", {
    entityType: "Campaign",
    form: {
      campaign_name: name,
      status: status,
      description: description,
      custom_fields: customFields
    },
    setForm: (updater) => {
      if (typeof updater === 'function') {
        const next = updater({
          campaign_name: name,
          status: status,
          description: description,
          custom_fields: customFields
        });
        if (next.campaign_name !== undefined) setName(next.campaign_name);
        if (next.status !== undefined) setStatus(next.status);
        if (next.description !== undefined) setDescription(next.description);
        if (next.custom_fields !== undefined) setCustomFields(next.custom_fields);
      }
    },
    custom_fields: customFields,
    onCustomFieldsChange: (nextCustom) => {
      setCustomFields(prev => typeof nextCustom === 'function' ? nextCustom(prev || {}) : nextCustom);
    }
  });

  useEffect(() => {
    const handleMenuClickOutside = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setIsMoreMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleMenuClickOutside);
    return () => document.removeEventListener("mousedown", handleMenuClickOutside);
  }, []);

  const handleOpenCustomize = () => {
    try {
      const formEl = document.querySelector(".clp-form-column") || document.querySelector(".clp-page") || document.querySelector("form");
      if (formEl) {
        const layout = discoverFormLayoutFromDOM(formEl, "Campaign");
        const sections = Array.isArray(layout) ? layout : (layout?.sections || []);
        if (sections.length) {
          setDiscoveredSections(sections);
        }
      }
    } catch (e) {
      console.warn("DOM layout discovery failed:", e);
    }
    setShowCustomizeModal(true);
  };

  const handleCustomFieldChange = (fieldname, value) => {
    setCustomFields(prev => ({
      ...(prev || {}),
      [fieldname]: value
    }));
  };

  const renderCustomFieldsForSection = (sectionKey) => {
    const fields = campaignCustom?.getSectionCustomFields?.(sectionKey) || [];
    if (!fields.length) return null;
    return fields.map(cf => (
      <div key={cf.fieldname} className="clp-form-group" data-fieldname={cf.fieldname} data-fieldtype={cf.fieldtype || "Data"} data-original-label={cf.label || cf.fieldname}>
        <label className={`clp-label ${cf.required ? 'clp-label-required' : ''}`} style={{ justifyContent: "flex-start", gap: "4px" }}>
          <span>{cf.label || cf.fieldname} {cf.required && <span className="clp-required-star">*</span>}</span>
        </label>
        <DynamicCustomField
          field={cf}
          value={customFields?.[cf.fieldname]}
          onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
          disabled={Boolean(cf.read_only)}
        />
      </div>
    ));
  };

  const renderCustomSection = (sec) => {
    if (!sec || sec.hidden) return null;
    const customFieldsList = (sec.fields || []).filter(f => f.is_custom || f.isCustom);
    if (customFieldsList.length === 0) return null;

    return (
      <div key={sec.key || sec._uid} className="clp-section-card" data-section={sec.key || sec._uid} data-custom-section="true">
        <div className="clp-section-header">
          <div className="clp-section-header-left">
            <div className="clp-section-title-wrap">
              <h3 className="clp-section-title">{sec.label || 'Custom Section'}</h3>
            </div>
          </div>
        </div>
        <div className="clp-section-body">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "16px", width: "100%" }}>
            {customFieldsList.map((cf) => (
              <div key={cf.fieldname} className="clp-form-group" data-fieldname={cf.fieldname} data-fieldtype={cf.fieldtype || "Data"} data-original-label={cf.label || cf.fieldname}>
                <label className={`clp-label ${cf.required ? 'clp-label-required' : ''}`} style={{ justifyContent: "flex-start", gap: "4px" }}>
                  <span>{cf.label || cf.fieldname} {cf.required && <span className="clp-required-star">*</span>}</span>
                </label>
                <DynamicCustomField
                  field={cf}
                  value={customFields?.[cf.fieldname]}
                  onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                  disabled={Boolean(cf.read_only)}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const handleClose = () => {
    if (onClose) {
      onClose();
    } else if (close) {
      close();
    } else if (window.history.state && window.history.state.idx > 0) {
      navigate(-1);
    } else {
      navigate("/campaigns");
    }
  };

  const addRow = () => {
    const newRow = {
      id: Date.now(),
      email_template: "",
      send_after_days: "",
    };
    setSchedules([...schedules, newRow]);
  };

  const updateRow = (id, field, value) => {
    setSchedules(
      schedules.map((row) =>
        row.id === id ? { ...row, [field]: value } : row
      )
    );
  };

  const deleteRow = (id) => {
    setSchedules(schedules.filter((row) => row.id !== id));
  };

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    if (campaignCustom?.isFieldRequired?.("campaign_name", true) && !name.trim()) {
      setError(`${campaignCustom?.getFieldLabel?.("campaign_name", "Campaign Name")} is required.`);
      return;
    }

    const missingCustom = campaignCustom?.validateRequiredCustomFields?.(customFields);
    if (missingCustom && missingCustom.length > 0) {
      setError(`Please fill in required fields: ${missingCustom.join(", ")}`);
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const token = localStorage.getItem("access_token");
      const payload = {
        campaign_name: name.trim(),
        description: description.trim(),
        status: status,
        custom_fields: customFields || {},
        schedules: schedules.map((s) => ({
          email_template: s.email_template,
          send_after_days: Number(s.send_after_days) || 0,
        })),
      };

      let res = await fetch(`${API_BASE_URL}/campaigns/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        res = await fetch(`${API_BASE_URL}/campaigns`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        });
      }

      if (!res.ok) {
        let detail = "Failed to create campaign";
        try {
          const errorData = await res.json();
          detail = errorData.detail || errorData.message || detail;
        } catch {
          detail = res.statusText || detail;
        }
        throw new Error(detail);
      }

      const newCampaign = await res.json();
      setSuccess("Campaign created successfully.");
      if (onSubmit) onSubmit(newCampaign);
      if (onSuccess) onSuccess(newCampaign);
      setTimeout(() => {
        setLoading(false);
        handleClose();
      }, 400);
    } catch (err) {
      setError(err.message || "Failed to save campaign");
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return createPortal(
    <>
      <style>{`
        /* Full-screen CLP Overlay */
        .wh-modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          z-index: 99999;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          background: var(--clp-bg, #0b0e17);
        }

        .wh-modal-overlay .clp-page {
          height: 100vh;
          width: 100%;
          display: flex;
          flex-direction: column;
          background: var(--clp-bg, #0b0e17);
          font-family: var(--clp-font-family, 'Inter', sans-serif);
          overflow: hidden;
        }

        .wh-modal-overlay .clp-container {
          width: 100% !important;
          max-width: 100% !important;
        }

        .wh-modal-overlay .clp-main-content-layout {
          display: flex !important;
          flex-direction: column !important;
          width: 100% !important;
          grid-template-columns: none !important;
        }

        .wh-modal-overlay .clp-form-column {
          width: 100% !important;
          max-width: 100% !important;
        }

        .wh-modal-overlay .clp-section-card {
          width: 100% !important;
        }

        /* Alert notifications */
        .wh-alert-error {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 14px;
          border-radius: 8px;
          background: #fef2f2;
          border: 1px solid #fecaca;
          color: #b91c1c;
          font-size: 12.5px;
          font-weight: 500;
          margin-bottom: 14px;
        }

        .wh-alert-success {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 14px;
          border-radius: 8px;
          background: #ecfdf5;
          border: 1px solid #a7f3d0;
          color: #047857;
          font-size: 12.5px;
          font-weight: 500;
          margin-bottom: 14px;
        }

        .wh-spinner {
          width: 13px;
          height: 13px;
          border: 2px solid rgba(255, 255, 255, 0.35);
          border-radius: 50%;
          border-top-color: #ffffff;
          animation: whSpin 0.75s linear infinite;
          display: inline-block;
        }

        @keyframes whSpin {
          to { transform: rotate(360deg); }
        }

        /* 3D Primary Button */
        .primary-btn-3d {
          all: unset;
          cursor: pointer;
          -webkit-tap-highlight-color: rgba(0, 0, 0, 0);
          position: relative;
          border-radius: 100em;
          background-color: rgba(0, 0, 0, 0.75);
          box-shadow:
            -0.15em -0.15em 0.15em -0.075em rgba(5, 5, 5, 0.25),
            0.0375em 0.0375em 0.0675em 0 rgba(5, 5, 5, 0.1);
          display: inline-block;
          flex-shrink: 0 !important;
          white-space: nowrap !important;
        }

        .primary-btn-3d::after {
          content: "";
          position: absolute;
          z-index: 0;
          width: calc(100% + 0.3em);
          height: calc(100% + 0.3em);
          top: -0.15em;
          left: -0.15em;
          border-radius: inherit;
          background: linear-gradient(
            -135deg,
            rgba(5, 5, 5, 0.5),
            transparent 20%,
            transparent 100%
          );
          filter: blur(0.0125em);
          opacity: 0.25;
          mix-blend-mode: multiply;
        }

        .primary-btn-3d .button-outer {
          position: relative;
          z-index: 1;
          border-radius: inherit;
          transition: box-shadow 300ms ease;
          will-change: box-shadow;
          box-shadow:
            0 0.05em 0.05em -0.01em rgba(5, 5, 5, 1),
            0 0.01em 0.01em -0.01em rgba(5, 5, 5, 0.5),
            0.15em 0.3em 0.1em -0.01em rgba(5, 5, 5, 0.25);
        }

        .primary-btn-3d:hover .button-outer {
          box-shadow:
            0 0 0 0 rgba(5, 5, 5, 1),
            0 0 0 0 rgba(5, 5, 5, 0.5),
            0 0 0 0 rgba(5, 5, 5, 0.25);
        }

        .primary-btn-3d .button-inner {
          --inset: 0.035em;
          position: relative;
          z-index: 1;
          border-radius: inherit;
          padding: 0 13px !important;
          height: 30px !important;
          display: flex !important;
          align-items: center !important;
          justify-content: center !important;
          box-sizing: border-box !important;
          white-space: nowrap !important;
          background-image: linear-gradient(
            135deg,
            #1e293b,
            #0f172a
          );
          border: 1px solid rgba(255, 255, 255, 0.15);
          transition:
            box-shadow 300ms ease,
            clip-path 250ms ease,
            background-image 250ms ease,
            transform 250ms ease;
          will-change: box-shadow, clip-path, background-image, transform;
          overflow: clip;
          clip-path: inset(0 0 0 0 round 100em);
          box-shadow:
            0 0 0 0 inset rgba(5, 5, 5, 0.1),
            -0.05em -0.05em 0.05em 0 inset rgba(5, 5, 5, 0.25),
            0 0 0 0 inset rgba(5, 5, 5, 0.1),
            0 0 0.05em 0.2em inset rgba(255, 255, 255, 0.15),
            0.025em 0.05em 0.1em 0 inset rgba(255, 255, 255, 0.2),
            0.12em 0.12em 0.12em inset rgba(255, 255, 255, 0.1),
            -0.075em -0.25em 0.25em 0.1em inset rgba(5, 5, 5, 0.5);
        }

        .primary-btn-3d:hover .button-inner {
          clip-path: inset(
            clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px)
              clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) round 100em
          );
        }

        .primary-btn-3d .button-inner span {
          position: relative;
          z-index: 4;
          font-family: "Inter", sans-serif;
          letter-spacing: -0.02em;
          font-weight: 700;
          font-size: 12px !important;
          color: #ffffff;
          display: flex;
          align-items: center;
          gap: 5px !important;
          white-space: nowrap !important;
          word-break: keep-all !important;
          flex-shrink: 0 !important;
          transition: transform 250ms ease;
          will-change: transform;
          text-shadow: rgba(0, 0, 0, 0.5) 0 1px 2px;
          user-select: none;
        }

        .primary-btn-3d:hover .button-inner span { transform: scale(0.975); }
        .primary-btn-3d:active .button-inner { transform: scale(0.975); }

        .camp-hint-subtle {
          font-size: 12px;
          color: #64748b;
          margin-top: 6px;
          display: block;
          font-weight: 400;
          line-height: 1.4;
        }

        /* Schedule Table */
        .camp-stages-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
        }

        .camp-stages-table th {
          padding: 8px 12px;
          font-size: 11px;
          font-weight: 700;
          color: #94a3b8;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          border-bottom: 1px solid var(--clp-border, #1e2638);
        }

        .camp-stages-table td {
          padding: 6px 12px;
          font-size: 12px;
          border-bottom: 1px solid var(--clp-border-subtle, #1a2234);
          vertical-align: middle;
        }

        .camp-empty-state {
          text-align: center;
          padding: 16px 12px !important;
          color: #64748b;
          font-size: 12px !important;
          font-weight: 500;
          line-height: 1.4;
        }

        .camp-add-stage-btn {
          height: 32px;
          background: #151b2b;
          border: 1px solid #263044;
          border-radius: 8px;
          padding: 0 12px;
          font-size: 12px;
          font-weight: 600;
          color: #38bdf8;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          transition: all 0.2s;
          margin-top: 12px;
        }

        .camp-add-stage-btn:hover {
          background: #1e293b;
          border-color: #38bdf8;
        }

        .camp-del-btn {
          background: transparent;
          border: none;
          color: #64748b;
          cursor: pointer;
          padding: 6px;
          border-radius: 6px;
          transition: all 0.2s;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }

        .camp-del-btn:hover {
          color: #ef4444;
          background: rgba(239, 68, 68, 0.15);
        }

        /* Light Theme Overrides */
        html[data-theme="light"] .wh-modal-overlay .clp-page,
        [data-theme="light"] .wh-modal-overlay .clp-page {
          background: #f8fafc !important;
        }

        html[data-theme="light"] .camp-hint-subtle,
        [data-theme="light"] .camp-hint-subtle {
          color: #64748b !important;
        }

        html[data-theme="light"] .camp-stages-table th,
        [data-theme="light"] .camp-stages-table th {
          border-bottom-color: #e2e8f0 !important;
          color: #64748b !important;
        }

        html[data-theme="light"] .camp-stages-table td,
        [data-theme="light"] .camp-stages-table td {
          border-bottom-color: #f1f5f9 !important;
        }

        html[data-theme="light"] .camp-add-stage-btn,
        [data-theme="light"] .camp-add-stage-btn {
          background: #f8fafc !important;
          border-color: #cbd5e1 !important;
          color: #2563eb !important;
        }

        html[data-theme="light"] .camp-add-stage-btn:hover,
        [data-theme="light"] .camp-add-stage-btn:hover {
          background: #eff6ff !important;
          border-color: #2563eb !important;
        }
      `}</style>

      <div className="wh-modal-overlay">
        <div className="clp-page">
          {/* Header */}
          <header className="clp-header">
            <div className="clp-header-left">
              <button
                type="button"
                className="uiverse-back-btn"
                onClick={handleClose}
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

              <div className="clp-title-row">
                <h1 className="clp-title">
                  New {getDoctypeAlias('Campaign')}
                </h1>
                <span className="clp-status-pill">
                  <span className="clp-status-dot" />
                  Not Saved
                </span>
              </div>
            </div>

            <div className="clp-header-actions" style={{ position: "relative" }} ref={moreMenuRef}>
              <button
                type="button"
                className="clp-btn clp-btn-ghost"
                style={{ padding: "8px", display: "flex", alignItems: "center", justifyContent: "center" }}
                onClick={() => setIsMoreMenuOpen(prev => !prev)}
                title="More Options"
              >
                <MoreVertical size={16} />
              </button>
              {isMoreMenuOpen && (
                <div
                  style={{
                    position: "absolute",
                    right: 0,
                    top: "100%",
                    marginTop: "4px",
                    background: "var(--clp-card-bg, #151d27)",
                    border: "1px solid var(--clp-border, #293646)",
                    borderRadius: "8px",
                    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.25)",
                    zIndex: 100,
                    minWidth: "160px",
                    padding: "4px"
                  }}
                >
                  <button
                    type="button"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      width: "100%",
                      padding: "8px 12px",
                      border: "none",
                      background: "none",
                      color: "var(--clp-text-primary, #f1f5f9)",
                      fontSize: "13px",
                      borderRadius: "6px",
                      cursor: "pointer",
                      textAlign: "left"
                    }}
                    onClick={() => {
                      setIsMoreMenuOpen(false);
                      handleOpenCustomize();
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = "var(--clp-card-hover, #1e293b)"}
                    onMouseLeave={e => e.currentTarget.style.background = "none"}
                  >
                    <Settings size={14} />
                    <span>Customize Form</span>
                  </button>
                </div>
              )}
              <button
                type="button"
                className="clp-btn clp-btn-ghost"
                onClick={handleClose}
              >
                Cancel
              </button>
              <button
                type="button"
                className="primary-btn-3d clp-save-btn-compact"
                onClick={handleSave}
                disabled={loading}
              >
                <span className="button-outer">
                  <span className="button-inner">
                    <span>
                      {loading ? (
                        <>
                          <div className="wh-spinner" />
                          <span>Saving...</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 size={13} strokeWidth={2.5} />
                          <span>Save {getDoctypeAlias('Campaign')}</span>
                        </>
                      )}
                    </span>
                  </span>
                </span>
              </button>
            </div>
          </header>

          {/* Main scrollable workspace */}
          <div className="clp-workspace">
            <div className="clp-container">
              <div className="clp-main-content-layout">
                <div className="clp-form-column">
                  {error && (
                    <div className="wh-alert-error">
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <circle cx="12" cy="12" r="10" />
                        <line x1="12" y1="8" x2="12" y2="12" />
                        <line x1="12" y1="16" x2="12.01" y2="16" />
                      </svg>
                      <span>{error}</span>
                    </div>
                  )}
                  {success && (
                    <div className="wh-alert-success">
                      <CheckCircle2 size={16} />
                      <span>{success}</span>
                    </div>
                  )}

                  {/* Section 01: Basic Information */}
                  {!campaignCustom?.isSectionHidden?.("basic_information") && (
                    <div className="clp-section-card" data-section="basic_information">
                      <div className="clp-section-header">
                        <div className="clp-section-header-left">
                          <div className="clp-section-number-badge">01</div>
                          <div className="clp-section-title-wrap">
                            <h3 className="clp-section-title">
                              {campaignCustom?.getSectionLabel?.("basic_information", "Basic Information")}
                            </h3>
                            <p className="clp-section-desc">
                              Campaign title, operational status, and descriptive notes
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="clp-section-body">
                        <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: "16px" }}>
                          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "16px", width: "100%" }}>
                            {!campaignCustom?.isFieldHidden?.("campaign_name") && (
                              <div className="clp-form-group" data-fieldname="campaign_name" data-original-label="Campaign Name">
                                <label className="clp-label" style={{ justifyContent: "flex-start", gap: "4px" }}>
                                  <span>{campaignCustom?.getFieldLabel?.("campaign_name", "Campaign Name")} {campaignCustom?.isFieldRequired?.("campaign_name", true) && <span className="clp-required-star">*</span>}</span>
                                </label>
                                <input
                                  type="text"
                                  className="clp-input"
                                  value={name}
                                  onChange={(e) => setName(e.target.value)}
                                  placeholder="e.g., Summer Outreach 2026, Q3 Product Launch"
                                  autoFocus
                                  disabled={campaignCustom?.isFieldReadOnly?.("campaign_name", false)}
                                  required={campaignCustom?.isFieldRequired?.("campaign_name", true)}
                                />
                                <span className="camp-hint-subtle">
                                  Official title used for lead attribution and campaign tracking.
                                </span>
                              </div>
                            )}

                            {!campaignCustom?.isFieldHidden?.("status") && (
                              <div className="clp-form-group" data-fieldname="status" data-original-label="Status">
                                <label className="clp-label" style={{ justifyContent: "flex-start", gap: "4px" }}>
                                  <span>{campaignCustom?.getFieldLabel?.("status", "Status")} {campaignCustom?.isFieldRequired?.("status", false) && <span className="clp-required-star">*</span>}</span>
                                </label>
                                <select
                                  className="clp-input"
                                  value={status}
                                  onChange={(e) => setStatus(e.target.value)}
                                  disabled={campaignCustom?.isFieldReadOnly?.("status", false)}
                                >
                                  <option value="Active">Active</option>
                                  <option value="Inactive">Inactive</option>
                                  <option value="Completed">Completed</option>
                                </select>
                                <span className="camp-hint-subtle">
                                  Current operational lifecycle state of the campaign.
                                </span>
                              </div>
                            )}
                          </div>

                          {!campaignCustom?.isFieldHidden?.("description") && (
                            <div className="clp-form-group" data-fieldname="description" data-original-label="Description">
                              <label className="clp-label">
                                <span>{campaignCustom?.getFieldLabel?.("description", "Description")}{campaignCustom?.isFieldRequired?.("description", false) && <span className="clp-required-star">*</span>}</span>
                                {!campaignCustom?.isFieldRequired?.("description", false) && <span style={{ color: "#64748b", fontWeight: 400, textTransform: "none" }}>(Optional)</span>}
                              </label>
                              <textarea
                                className="clp-input"
                                style={{ minHeight: "80px", padding: "10px 12px", resize: "vertical", height: "auto" }}
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder="Add strategic notes, campaign objectives, or target audience details..."
                                rows={3}
                                disabled={campaignCustom?.isFieldReadOnly?.("description", false)}
                              />
                            </div>
                          )}

                          {/* Custom fields in Basic Information */}
                          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "16px", width: "100%" }}>
                            {renderCustomFieldsForSection("basic_information")}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Section 02: Campaign Schedules */}
                  {!campaignCustom?.isSectionHidden?.("campaign_schedules") && (
                    <div className="clp-section-card" data-section="campaign_schedules">
                      <div className="clp-section-header">
                        <div className="clp-section-header-left">
                          <div className="clp-section-number-badge">02</div>
                          <div className="clp-section-title-wrap">
                            <h3 className="clp-section-title">
                              {campaignCustom?.getSectionLabel?.("campaign_schedules", "Campaign Schedules")}
                            </h3>
                            <p className="clp-section-desc">
                              Automated outreach stages, email templates, and delay intervals
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="clp-section-body">
                        <div style={{ width: "100%", overflowX: "auto" }}>
                          <table className="camp-stages-table">
                            <thead>
                              <tr>
                                <th style={{ width: "50px" }}>No.</th>
                                <th>Email Template</th>
                                <th style={{ width: "180px" }}>Wait (Days)</th>
                                <th style={{ width: "50px", textAlign: "center" }}>Action</th>
                              </tr>
                            </thead>
                            <tbody>
                              {schedules.length === 0 ? (
                                <tr>
                                  <td colSpan={4} className="camp-empty-state">
                                    No outreach stages added yet. Click below to add the first sequence stage.
                                  </td>
                                </tr>
                              ) : (
                                schedules.map((row, idx) => (
                                  <tr key={row.id}>
                                    <td style={{ fontWeight: "700", color: "#64748b" }}>#{idx + 1}</td>
                                    <td>
                                      <input
                                        type="text"
                                        className="clp-input"
                                        placeholder="Template name or ID (e.g., Intro Sequence, Followup 1)..."
                                        value={row.email_template}
                                        onChange={(e) => updateRow(row.id, "email_template", e.target.value)}
                                      />
                                    </td>
                                    <td>
                                      <input
                                        type="number"
                                        min="0"
                                        className="clp-input"
                                        placeholder="Days (e.g., 3)"
                                        value={row.send_after_days}
                                        onChange={(e) => updateRow(row.id, "send_after_days", e.target.value)}
                                      />
                                    </td>
                                    <td style={{ textAlign: "center" }}>
                                      <button
                                        type="button"
                                        className="camp-del-btn"
                                        onClick={() => deleteRow(row.id)}
                                        title="Remove Stage"
                                      >
                                        <Trash2 size={15} />
                                      </button>
                                    </td>
                                  </tr>
                                ))
                              )}
                            </tbody>
                          </table>
                        </div>

                        <button
                          type="button"
                          className="camp-add-stage-btn"
                          onClick={addRow}
                        >
                          <Plus size={14} /> Add Stage
                        </button>

                        {/* Custom fields in Campaign Schedules */}
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "16px", width: "100%", marginTop: "16px" }}>
                          {renderCustomFieldsForSection("campaign_schedules")}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Custom Sections */}
                  {campaignCustom?.customSections?.map((sec) => renderCustomSection(sec))}
                </div>
              </div>
            </div>
          </div>

          {/* Customize Form Modal */}
          {showCustomizeModal && (
            <CustomizeFormModal
              isOpen={showCustomizeModal}
              onClose={() => setShowCustomizeModal(false)}
              doctype="Campaign"
              defaultSections={discoveredSections}
              onSaveSuccess={() => {
                campaignCustom?.refetchCustomizations?.();
              }}
            />
          )}
        </div>
      </div>
    </>,
    document.body
  );
}
