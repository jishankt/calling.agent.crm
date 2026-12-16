import "../../styles/clp-theme.css";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import {
  Check,
  MoreVertical,
  Settings,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  Edit3,
  FileText,
  Server,
} from "lucide-react";
import { API_BASE_URL } from "../../config";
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

const pageCss = `
  .clp-ed-page .clp-input,
  .clp-ed-page .clp-select {
    height: 38px !important;
    padding: 0 12px !important;
    border-radius: 7px !important;
    font-size: 13px !important;
    border: 1px solid var(--clp-input-border) !important;
    background: var(--clp-input-bg) !important;
    color: var(--clp-text-primary) !important;
  }
  .clp-ed-page .clp-input:hover,
  .clp-ed-page .clp-select:hover {
    border-color: var(--clp-input-hover) !important;
  }
  .clp-ed-page .clp-input:focus,
  .clp-ed-page .clp-select:focus {
    border-color: var(--clp-primary) !important;
    box-shadow: 0 0 0 3px var(--clp-input-focus-ring) !important;
  }
  .clp-ed-page .clp-label {
    font-size: 12px !important;
    font-weight: 600 !important;
    color: var(--clp-text-secondary) !important;
    letter-spacing: 0.01em !important;
    text-transform: none !important;
  }
  .clp-ed-page .clp-form-group {
    gap: 5px !important;
  }
  .clp-ed-page .clp-grid-2 {
    gap: 14px 18px !important;
  }
  .clp-ed-page .clp-form-column {
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  .clp-ed-page .clp-section-body {
    padding: 16px 20px 20px !important;
  }
  .clp-ed-page .clp-section-footer {
    padding-top: 14px !important;
    margin-top: 16px !important;
  }
  .clp-ed-helper {
    font-size: 11.5px;
    color: var(--clp-text-muted);
    margin-top: 2px;
    display: block;
    line-height: 1.4;
  }
  .clp-ed-subcol {
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  .clp-ed-switch-field {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .clp-ed-switch-label {
    font-size: 12.5px;
    font-weight: 600;
    color: var(--clp-text-primary);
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
`;

const CreateEmailDomain = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const moreMenuRef = useRef(null);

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

  const [currentStep, setCurrentStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [discoveredSections, setDiscoveredSections] = useState([]);

  const domainCustom = useDocTypeCustomization(DOCTYPE_LABEL, {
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

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSwitchChange = (name, val) => {
    handleChange({ target: { name, type: "checkbox", checked: val } });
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

  const returnUrl = location.state?.returnTo || location.state?.returnUrl;

  const handleSave = async () => {
    setError("");
    if (!formData.domain_name) {
      const msg = "Domain name is required";
      setError(msg);
      window.alert(msg, DOCTYPE_ID);
      return;
    }

    setSaving(true);
    try {
      await axios.post(`${API_BASE_URL}/email-domains/`, formData);
      sessionStorage.setItem("newlyCreatedEmailDomain", formData.domain_name);
      window.alert("Email Domain Created Successfully!", DOCTYPE_ID);
      if (returnUrl) {
        navigate(returnUrl, { state: { newDomain: formData.domain_name } });
      } else {
        navigate("/email-domain");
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

  const steps = [
    {
      id: "details",
      num: "01",
      title: `${getDoctypeAlias(DOCTYPE_LABEL)} Setup`,
      desc: "Domain info, incoming & outgoing servers",
    },
    {
      id: "review",
      num: "02",
      title: "Review & Save",
      desc: "Verify & confirm configuration",
    },
  ];

  const isMainStepComplete = Boolean(formData.domain_name?.trim());

  const jumpToFormSection = (sectionId) => {
    setCurrentStep(0);
    setTimeout(() => {
      const el = document.getElementById(sectionId);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  };

  return (
    <>
      <style>{pageCss}</style>
      <div
        className="clp-page clp-ed-page"
        data-native-customize-form="true"
        data-doctype={DOCTYPE_ID}
      >
        {/* Sticky Top Header */}
        <header className="clp-header">
          <div className="clp-header-left">
            <button
              type="button"
              className="uiverse-back-btn"
              onClick={() => (returnUrl ? navigate(returnUrl) : navigate("/email-domain"))}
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
              onClick={() => (returnUrl ? navigate(returnUrl) : navigate("/email-domain"))}
            >
              Discard
            </button>

            <button
              type="button"
              className="primary-btn-3d clp-save-btn-compact"
              onClick={handleSave}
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

        {/* Workspace */}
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

            {/* Stepper Bar */}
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
              <div id="create-email-domain-form" className="clp-form-column">
                {/* 01 Domain Information */}
                <section id="sec-ed-info" data-section="domain_information" className="clp-section-card">
                  <div className="clp-section-header">
                    <div className="clp-section-header-left">
                      <div className="clp-section-number-badge">01</div>
                      <div className="clp-section-title-wrap">
                        <h2 className="clp-section-title">Domain Information</h2>
                        <p className="clp-section-desc">Enter domain name for this email server</p>
                      </div>
                    </div>
                  </div>

                  <div className="clp-section-body">
                    <div className="clp-form-group">
                      <label className="clp-label">
                        <span>
                          Domain Name <span className="clp-required-star">*</span>
                        </span>
                      </label>
                      <input
                        type="text"
                        name="domain_name"
                        className="clp-input"
                        value={formData.domain_name}
                        onChange={handleChange}
                        placeholder="e.g. gmail.com or example.com"
                      />
                    </div>
                  </div>
                </section>

                {/* 02 Incoming Settings */}
                <section id="sec-ed-incoming" data-section="incoming_settings" className="clp-section-card">
                  <div className="clp-section-header">
                    <div className="clp-section-header-left">
                      <div className="clp-section-number-badge">02</div>
                      <div className="clp-section-title-wrap">
                        <h2 className="clp-section-title">Incoming Settings</h2>
                        <p className="clp-section-desc">
                          Incoming POP3/IMAP host, port and security options
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="clp-section-body">
                    <div className="clp-grid-2">
                      <div className="clp-form-group">
                        <label className="clp-label">
                          <span>
                            Incoming Server <span className="clp-required-star">*</span>
                          </span>
                        </label>
                        <input
                          type="text"
                          name="incoming_server"
                          className="clp-input"
                          value={formData.incoming_server}
                          onChange={handleChange}
                        />
                        <span className="clp-ed-helper">e.g. pop.gmail.com / imap.gmail.com</span>
                      </div>

                      <div className="clp-form-group">
                        <label className="clp-label">Port</label>
                        <input
                          type="text"
                          name="incoming_port"
                          className="clp-input"
                          value={formData.incoming_port}
                          onChange={handleChange}
                        />
                        <span className="clp-ed-helper">
                          If non-standard port (e.g. POP3: 995/110, IMAP: 993/143)
                        </span>
                      </div>

                      <div className="clp-ed-subcol">
                        <div className="clp-ed-switch-field">
                          <label className="clp-ed-switch-label" htmlFor="ed_use_imap">
                            Use IMAP
                          </label>
                          <EmailDomainSwitch
                            id="ed_use_imap"
                            name="use_imap"
                            checked={formData.use_imap}
                            onChange={(val) => handleSwitchChange("use_imap", val)}
                          />
                        </div>

                        <div className="clp-ed-switch-field">
                          <label className="clp-ed-switch-label" htmlFor="ed_incoming_use_ssl">
                            Use SSL
                          </label>
                          <EmailDomainSwitch
                            id="ed_incoming_use_ssl"
                            name="incoming_use_ssl"
                            checked={formData.incoming_use_ssl}
                            onChange={(val) => handleSwitchChange("incoming_use_ssl", val)}
                          />
                        </div>

                        {formData.use_imap && (
                          <div className="clp-ed-switch-field">
                            <label className="clp-ed-switch-label" htmlFor="ed_use_starttls">
                              Use STARTTLS
                            </label>
                            <EmailDomainSwitch
                              id="ed_use_starttls"
                              name="use_starttls"
                              checked={formData.use_starttls}
                              onChange={(val) => handleSwitchChange("use_starttls", val)}
                            />
                          </div>
                        )}
                      </div>

                      <div className="clp-form-group">
                        <label className="clp-label">Attachment Limit (MB)</label>
                        <input
                          type="text"
                          name="attachment_limit"
                          className="clp-input"
                          value={formData.attachment_limit}
                          onChange={handleChange}
                        />
                        <span className="clp-ed-helper">Ignore attachments over this size</span>
                      </div>
                    </div>
                  </div>
                </section>

                {/* 03 Outgoing Settings */}
                <section id="sec-ed-outgoing" data-section="outgoing_settings" className="clp-section-card">
                  <div className="clp-section-header">
                    <div className="clp-section-header-left">
                      <div className="clp-section-number-badge">03</div>
                      <div className="clp-section-title-wrap">
                        <h2 className="clp-section-title">Outgoing Settings</h2>
                        <p className="clp-section-desc">
                          Outgoing SMTP server, TLS/SSL and sent folder behavior
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="clp-section-body">
                    <div className="clp-grid-2">
                      <div className="clp-form-group">
                        <label className="clp-label">
                          <span>
                            Outgoing Server <span className="clp-required-star">*</span>
                          </span>
                        </label>
                        <input
                          type="text"
                          name="outgoing_server"
                          className="clp-input"
                          value={formData.outgoing_server}
                          onChange={handleChange}
                        />
                        <span className="clp-ed-helper">e.g. smtp.gmail.com</span>
                      </div>

                      <div className="clp-form-group">
                        <label className="clp-label">Port</label>
                        <input
                          type="text"
                          name="outgoing_port"
                          className="clp-input"
                          value={formData.outgoing_port}
                          onChange={handleChange}
                        />
                        <span className="clp-ed-helper">If non-standard port (e.g. 587)</span>
                      </div>

                      <div className="clp-ed-subcol">
                        <div className="clp-ed-switch-field">
                          <label className="clp-ed-switch-label" htmlFor="ed_use_tls">
                            Use TLS
                          </label>
                          <EmailDomainSwitch
                            id="ed_use_tls"
                            name="use_tls"
                            checked={formData.use_tls}
                            onChange={(val) => handleSwitchChange("use_tls", val)}
                          />
                        </div>

                        <div className="clp-ed-switch-field">
                          <label className="clp-ed-switch-label" htmlFor="ed_outgoing_use_ssl">
                            Use SSL
                          </label>
                          <EmailDomainSwitch
                            id="ed_outgoing_use_ssl"
                            name="outgoing_use_ssl"
                            checked={formData.outgoing_use_ssl}
                            onChange={(val) => handleSwitchChange("outgoing_use_ssl", val)}
                          />
                        </div>
                      </div>

                      <div className="clp-ed-subcol">
                        {formData.use_imap && (
                          <>
                            <div className="clp-ed-switch-field">
                              <label
                                className="clp-ed-switch-label"
                                htmlFor="ed_append_emails_to_sent_folder"
                              >
                                Append Emails to Sent Folder
                              </label>
                              <EmailDomainSwitch
                                id="ed_append_emails_to_sent_folder"
                                name="append_emails_to_sent_folder"
                                checked={formData.append_emails_to_sent_folder}
                                onChange={(val) =>
                                  handleSwitchChange("append_emails_to_sent_folder", val)
                                }
                              />
                            </div>

                            {formData.append_emails_to_sent_folder && (
                              <div className="clp-form-group">
                                <label className="clp-label">Sent Folder Name</label>
                                <input
                                  type="text"
                                  name="sent_folder_name"
                                  className="clp-input"
                                  value={formData.sent_folder_name}
                                  onChange={handleChange}
                                />
                                <span className="clp-ed-helper">
                                  Some mailboxes require a different Sent Folder Name e.g.
                                  &quot;INBOX.Sent&quot;
                                </span>
                              </div>
                            )}
                          </>
                        )}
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
                      <p className="clp-section-desc">
                        Verify all entered email domain settings before saving
                      </p>
                    </div>
                  </div>
                </div>

                <div className="clp-section-body">
                  <div className="clp-review-grid">
                    <div className="clp-review-card">
                      <div className="clp-review-card-header">
                        <span className="clp-review-card-title">
                          <FileText size={14} /> Domain &amp; Incoming
                        </span>
                        <button
                          type="button"
                          className="clp-review-edit-btn"
                          onClick={() => jumpToFormSection("sec-ed-info")}
                        >
                          <Edit3 size={12} /> Edit
                        </button>
                      </div>
                      <div className="clp-review-row">
                        <span className="clp-review-label">Domain Name:</span>
                        <span className="clp-review-value">{formData.domain_name || "--"}</span>
                      </div>
                      <div className="clp-review-row">
                        <span className="clp-review-label">Incoming Server:</span>
                        <span className="clp-review-value">{formData.incoming_server || "--"}</span>
                      </div>
                      <div className="clp-review-row">
                        <span className="clp-review-label">Incoming Port:</span>
                        <span className="clp-review-value">{formData.incoming_port || "--"}</span>
                      </div>
                      <div className="clp-review-row">
                        <span className="clp-review-label">Use IMAP:</span>
                        <span className="clp-review-value">{formData.use_imap ? "Yes" : "No"}</span>
                      </div>
                    </div>

                    <div className="clp-review-card">
                      <div className="clp-review-card-header">
                        <span className="clp-review-card-title">
                          <Server size={14} /> Outgoing Settings
                        </span>
                        <button
                          type="button"
                          className="clp-review-edit-btn"
                          onClick={() => jumpToFormSection("sec-ed-outgoing")}
                        >
                          <Edit3 size={12} /> Edit
                        </button>
                      </div>
                      <div className="clp-review-row">
                        <span className="clp-review-label">Outgoing Server:</span>
                        <span className="clp-review-value">{formData.outgoing_server || "--"}</span>
                      </div>
                      <div className="clp-review-row">
                        <span className="clp-review-label">Outgoing Port:</span>
                        <span className="clp-review-value">{formData.outgoing_port || "--"}</span>
                      </div>
                      <div className="clp-review-row">
                        <span className="clp-review-label">Use TLS:</span>
                        <span className="clp-review-value">{formData.use_tls ? "Yes" : "No"}</span>
                      </div>
                      <div className="clp-review-row">
                        <span className="clp-review-label">Use SSL:</span>
                        <span className="clp-review-value">
                          {formData.outgoing_use_ssl ? "Yes" : "No"}
                        </span>
                      </div>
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
                      onClick={handleSave}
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

export default CreateEmailDomain;
