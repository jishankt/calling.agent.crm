import "../../styles/clp-theme.css";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import {
  CheckCircle2,
  Mail,
  Plus,
  Trash2,
  Calendar,
} from "lucide-react";
import { API_BASE_URL } from "../../config";

export default function CampaignModal({ isOpen = true, onClose, close, onSubmit, onSuccess }) {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [status, setStatus] = useState("Active");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [schedules, setSchedules] = useState([]);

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
    if (!name.trim()) {
      setError("Campaign name is required.");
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

            <div className="clp-header-actions">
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
                  <div className="clp-section-card">
                    <div className="clp-section-header">
                      <div className="clp-section-header-left">
                        <div className="clp-section-number-badge">01</div>
                        <div className="clp-section-title-wrap">
                          <h3 className="clp-section-title">
                            Basic Information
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
                          <div className="clp-form-group">
                            <label className="clp-label">
                              Campaign Name <span className="clp-required-star">*</span>
                            </label>
                            <input
                              type="text"
                              className="clp-input"
                              value={name}
                              onChange={(e) => setName(e.target.value)}
                              placeholder="e.g., Summer Outreach 2026, Q3 Product Launch"
                              autoFocus
                              required
                            />
                            <span className="camp-hint-subtle">
                              Official title used for lead attribution and campaign tracking.
                            </span>
                          </div>

                          <div className="clp-form-group">
                            <label className="clp-label">Status</label>
                            <select
                              className="clp-input"
                              value={status}
                              onChange={(e) => setStatus(e.target.value)}
                            >
                              <option value="Active">Active</option>
                              <option value="Inactive">Inactive</option>
                              <option value="Completed">Completed</option>
                            </select>
                            <span className="camp-hint-subtle">
                              Current operational lifecycle state of the campaign.
                            </span>
                          </div>
                        </div>

                        <div className="clp-form-group">
                          <label className="clp-label">
                            Description <span style={{ color: "#64748b", fontWeight: 400, textTransform: "none" }}>(Optional)</span>
                          </label>
                          <textarea
                            className="clp-input"
                            style={{ minHeight: "80px", padding: "10px 12px", resize: "vertical", height: "auto" }}
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Add strategic notes, campaign objectives, or target audience details..."
                            rows={3}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Section 02: Campaign Schedules */}
                  <div className="clp-section-card">
                    <div className="clp-section-header">
                      <div className="clp-section-header-left">
                        <div className="clp-section-number-badge">02</div>
                        <div className="clp-section-title-wrap">
                          <h3 className="clp-section-title">
                            Campaign Schedules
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
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>,
    document.body
  );
}
