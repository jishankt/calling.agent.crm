import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Magnet,
  ChevronDown,
  ChevronRight,
  CheckCircle2,
  Calendar,
  Check,
  AlertCircle,
  Hash,
  Share2,
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import ToggleSwitch from "../common/ToggleSwitch";

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Sora:wght@400;600;700;800&display=swap');

  :root,
  html[data-theme="light"],
  [data-theme="light"] {
    --lp-bg-main: #f8fafc;
    --lp-bg-header: #ffffff;
    --lp-bg-card: #ffffff;
    --lp-bg-card-hover: #f8fafc;
    --lp-bg-card-secondary: #f8fafc;
    --lp-bg-input: #ffffff;
    --lp-bg-input-hover: #f1f5f9;
    --lp-border: #E8ECF2;
    --lp-border-subtle: #EEF1F6;
    --lp-border-input: #cbd5e1;
    --lp-text-primary: #0f172a;
    --lp-text-secondary: #475569;
    --lp-text-muted: #94a3b8;
    --lp-accent-primary: #2563eb;
    --lp-accent-hover: #1d4ed8;
    --lp-accent-soft: #eff6ff;
    --lp-accent-soft-text: #2563eb;
    --lp-card-shadow: 0 1px 3px rgba(15, 23, 42, 0.04), 0 1px 2px rgba(15, 23, 42, 0.02);
  }

  [data-theme="dark"],
  html[data-theme="dark"] {
    --lp-bg-main: #0B1118;
    --lp-bg-header: #080D13;
    --lp-bg-card: #151D27;
    --lp-bg-card-hover: #1A2430;
    --lp-bg-card-secondary: #1B2634;
    --lp-bg-input: #1B2634;
    --lp-bg-input-hover: #202C39;
    --lp-border: #293646;
    --lp-border-subtle: #202C39;
    --lp-border-input: #293646;
    --lp-text-primary: #F1F5F9;
    --lp-text-secondary: #94A3B8;
    --lp-text-muted: #718096;
    --lp-accent-primary: #00A878;
    --lp-accent-hover: #10B981;
    --lp-accent-soft: rgba(0, 168, 120, 0.12);
    --lp-accent-soft-text: #34d399;
    --lp-card-shadow: 0 4px 20px rgba(0, 0, 0, 0.25);
  }

  .source-detail-page {
    width: 100%;
    height: 100vh;
    max-height: 100vh;
    display: flex;
    flex-direction: column;
    background: var(--lp-bg-main);
    color: var(--lp-text-primary);
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    overflow: hidden;
  }

  /* ── 1. COMPACT 48px TOP HEADER ── */
  .clp-header {
    min-height: 48px;
    height: 48px;
    background: var(--lp-bg-header);
    border-bottom: 1px solid var(--lp-border);
    padding: 0 24px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
    z-index: 40;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.02);
    width: 100%;
    box-sizing: border-box;
  }

  .clp-header-left {
    display: flex;
    align-items: center;
    gap: 12px;
    min-width: 0;
  }

  /* Proportional Uiverse Go Back Button */
  .uiverse-back-btn {
    position: relative;
    height: 32px;
    width: 104px;
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 9px;
    display: inline-flex;
    align-items: center;
    justify-content: flex-end;
    padding-right: 12px;
    cursor: pointer;
    outline: none;
    overflow: hidden;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
    transition: border-color 0.3s ease, box-shadow 0.3s ease;
    flex-shrink: 0;
  }
  .uiverse-back-btn:hover {
    border-color: var(--clp-primary, #2563eb);
    box-shadow: 0 3px 10px var(--clp-primary-glow, rgba(37, 99, 235, 0.2));
  }
  .uiverse-back-btn .green-box {
    position: absolute;
    left: 3px;
    top: 3px;
    height: 24px;
    width: 24px;
    background: var(--clp-primary, #2563eb);
    border-radius: 6px;
    display: flex;
    align-items: center;
    justify-content: flex-start;
    padding-left: 5px;
    transition: width 0.4s cubic-bezier(0.4, 0, 0.2, 1), background 0.3s ease;
    z-index: 10;
  }
  .uiverse-back-btn:hover .green-box {
    width: calc(100% - 6px);
    background: var(--clp-primary, #2563eb);
  }
  .uiverse-back-btn .back-arrow-icon {
    width: 13px;
    height: 13px;
    fill: #ffffff;
    flex-shrink: 0;
  }
  .uiverse-back-btn .btn-label {
    font-size: 11.5px;
    font-weight: 600;
    color: var(--clp-text-primary, #1e293b);
    z-index: 11;
    transition: color 0.3s ease;
    user-select: none;
    pointer-events: none;
    padding-left: 24px;
  }
  .uiverse-back-btn:hover .btn-label {
    color: #ffffff;
  }

  .clp-title-row {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: nowrap;
    min-width: 0;
  }

  .clp-title {
    font-size: 15px;
    font-weight: 700;
    color: var(--lp-text-primary);
    margin: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    letter-spacing: -0.01em;
  }

  .clp-status-pill {
    display: inline-flex;
    align-items: center;
    gap: 4.5px;
    padding: 1.5px 7px;
    border-radius: 9999px;
    font-size: 10px;
    font-weight: 600;
    background: var(--lp-bg-input-hover);
    color: var(--lp-text-secondary);
    border: 1px solid var(--lp-border);
    flex-shrink: 0;
    line-height: 1.4;
  }

  .clp-status-dot {
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: #10B981;
    display: inline-block;
  }

  .clp-header-right {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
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
    background-image: linear-gradient(
      -135deg,
      #2563eb 0%,
      #1d4ed8 50%,
      #1e40af 100%
    );
    box-shadow:
      inset var(--inset) var(--inset) calc(var(--inset) * 2) 0 rgba(255, 255, 255, 0.4),
      inset calc(var(--inset) * -1) calc(var(--inset) * -1) calc(var(--inset) * 2) 0 rgba(0, 0, 0, 0.7);
    transition:
      transform 300ms ease,
      background-image 300ms ease;
    will-change: transform, background-image;
  }

  .primary-btn-3d:hover .button-inner {
    transform: translateY(-0.04em);
    background-image: linear-gradient(
      -135deg,
      #3b82f6 0%,
      #2563eb 50%,
      #1d4ed8 100%
    );
  }

  .primary-btn-3d:active .button-inner {
    transform: translateY(0.04em);
    background-image: linear-gradient(
      -135deg,
      #1d4ed8 0%,
      #1e40af 50%,
      #172554 100%
    );
  }

  .primary-btn-3d .button-inner span {
    position: relative;
    z-index: 2;
    display: inline-flex !important;
    align-items: center !important;
    gap: 6px !important;
    color: #ffffff !important;
    font-size: 12px !important;
    font-weight: 700 !important;
    letter-spacing: 0.02em !important;
    white-space: nowrap !important;
    transition: transform 250ms ease;
    will-change: transform;
    text-shadow: rgba(0, 0, 0, 0.5) 0 1px 2px;
    user-select: none;
  }

  .primary-btn-3d:hover .button-inner span { transform: scale(0.975); }
  .primary-btn-3d:active .button-inner { transform: scale(0.975); }

  /* ── 2. WORKSPACE AREA ── */
  .clp-workspace {
    flex: 1;
    overflow-y: auto;
    background: var(--lp-bg-main);
    padding: 24px 32px;
    box-sizing: border-box;
    width: 100%;
    display: flex;
    justify-content: center;
  }

  .clp-container {
    width: 100%;
    max-width: 100%;
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  /* ── 3. SECTION CARDS ── */
  .clp-section-card {
    background: var(--lp-bg-card);
    border: 1px solid var(--lp-border);
    border-radius: 12px;
    overflow: hidden;
    box-shadow: var(--lp-card-shadow);
    transition: box-shadow 0.2s ease, border-color 0.2s ease;
    width: 100%;
    box-sizing: border-box;
  }

  .clp-section-header {
    padding: 16px 20px;
    border-bottom: 1px solid var(--lp-border-subtle);
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: var(--lp-bg-card);
  }

  .clp-section-header-left {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .clp-section-number-badge {
    width: 24px;
    height: 24px;
    border-radius: 6px;
    background: var(--lp-accent-soft);
    color: var(--lp-accent-soft-text);
    font-size: 11px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .clp-section-title-wrap {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .clp-section-title {
    font-size: 13.5px;
    font-weight: 700;
    color: var(--lp-text-primary);
    margin: 0;
    line-height: 1.2;
  }

  .clp-section-desc {
    font-size: 11px;
    color: var(--lp-text-muted);
    margin: 0;
    line-height: 1.3;
  }

  .clp-section-body {
    padding: 24px 20px;
    background: var(--lp-bg-card);
    width: 100%;
    box-sizing: border-box;
  }

  .details-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 20px 24px;
    width: 100%;
    box-sizing: border-box;
  }

  @media (max-width: 768px) {
    .details-grid {
      grid-template-columns: 1fr;
      gap: 16px;
    }
  }

  .clp-form-group {
    display: flex;
    flex-direction: column;
    gap: 6px;
    width: 100%;
  }

  .clp-label {
    font-size: 11.5px;
    font-weight: 600;
    color: var(--lp-text-secondary);
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .clp-required-star {
    color: #EF4444;
    margin-left: 2px;
  }

  .clp-input {
    width: 100%;
    height: 38px;
    padding: 0 12px;
    border-radius: 8px;
    border: 1px solid var(--lp-border-input);
    background: var(--lp-bg-input);
    color: var(--lp-text-primary);
    font-size: 12.5px;
    font-weight: 500;
    outline: none;
    box-sizing: border-box;
    transition: all 0.15s ease;
  }

  .clp-input:focus {
    border-color: var(--lp-accent-primary);
    box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.15);
    background: var(--lp-bg-card);
  }

  .clp-textarea {
    width: 100%;
    min-height: 70px;
    padding: 8px 12px;
    border-radius: 8px;
    border: 1px solid var(--lp-border-input);
    background: var(--lp-bg-input);
    color: var(--lp-text-primary);
    font-size: 12.5px;
    font-weight: 500;
    outline: none;
    box-sizing: border-box;
    transition: all 0.15s ease;
    resize: vertical;
    font-family: inherit;
  }

  .clp-textarea:focus {
    border-color: var(--lp-accent-primary);
    box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.15);
    background: var(--lp-bg-card);
  }

  .clp-checkbox-row {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: 38px;
    cursor: pointer;
    user-select: none;
  }

  .clp-checkbox-row input[type="checkbox"] {
    width: 16px;
    height: 16px;
    accent-color: #2563EB;
    cursor: pointer;
    margin: 0;
  }

  .clp-checkbox-text {
    font-size: 12.5px;
    font-weight: 500;
    color: var(--lp-text-primary);
  }

  .clp-alert-box {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 12px 16px;
    border-radius: 8px;
    font-size: 12.5px;
    font-weight: 500;
  }

  .clp-alert-error {
    background: #FEF2F2;
    border: 1px solid #FECACA;
    color: #B91C1C;
  }

  .clp-alert-success {
    background: #ECFDF5;
    border: 1px solid #A7F3D0;
    color: #047857;
  }

  [data-theme="dark"] .clp-alert-error {
    background: rgba(239, 68, 68, 0.15);
    border-color: rgba(239, 68, 68, 0.3);
    color: #F87171;
  }

  [data-theme="dark"] .clp-alert-success {
    background: rgba(16, 185, 129, 0.15);
    border-color: rgba(16, 185, 129, 0.3);
    color: #34D399;
  }

  .page-spinner {
    width: 28px;
    height: 28px;
    border: 3px solid var(--lp-border);
    border-top-color: var(--lp-accent-primary);
    border-radius: 50%;
    animation: spin 0.7s linear infinite;
  }

  .source-spinner-mini {
    width: 13px;
    height: 13px;
    border: 2px solid rgba(255, 255, 255, 0.4);
    border-top-color: #ffffff;
    border-radius: 50%;
    animation: spin 0.7s linear infinite;
  }

  @keyframes spin {
    to { transform: rotate(360deg); }
  }
`;

export default function SourceDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [sourceData, setSourceData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);
  const [editName, setEditName] = useState(decodeURIComponent(id || ""));
  const [editDescription, setEditDescription] = useState("");
  const [editImage, setEditImage] = useState("");
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    fetchSourceDetails();
  }, [id]);

  const fetchSourceDetails = async () => {
    setLoading(true);
    setError("");
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(`${API_BASE_URL}/sources/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Lead acquisition source record not found");
      const data = await res.json();
      setSourceData(data);
      setEditName(data.name || "");
      setEditDescription(data.description || "");
      setEditImage(data.image || "");
      setIsActive(data.is_active !== false && !data.disabled);
    } catch (err) {
      setError(err.message || "Failed to load source details");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    if (!editName.trim()) {
      setError("Source name is required.");
      return;
    }
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(`${API_BASE_URL}/sources/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: editName.trim(),
          description: editDescription.trim(),
          image: editImage || null,
          is_active: isActive,
        }),
      });

      if (!res.ok) {
        let detail = "Failed to update source";
        try {
          const errData = await res.json();
          detail = errData.detail || detail;
        } catch {
          detail = res.statusText || detail;
        }
        throw new Error(detail);
      }

      const updated = await res.json();
      setSourceData(updated);
      setSuccess("Source updated successfully");
      if (editName.trim() !== id) {
        navigate(`/sources/${encodeURIComponent(editName.trim())}`, { replace: true });
      }
      setTimeout(() => setSuccess(""), 4000);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <>
        <style>{css}</style>
        <div style={{ height: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "var(--lp-bg-main)", gap: "12px" }}>
          <div className="page-spinner" />
          <span style={{ fontSize: "13px", fontWeight: 600, color: "var(--lp-text-muted)" }}>
            Loading source details...
          </span>
        </div>
      </>
    );
  }

  return (
    <>
      <style>{css}</style>
      <div className="source-detail-page">
        {/* ── 1. COMPACT 48px TOP HEADER ── */}
        <header className="clp-header">
          <div className="clp-header-left">
            <button
              type="button"
              className="uiverse-back-btn"
              onClick={() => navigate("/sources")}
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
              <h1 className="clp-title">{sourceData?.name || "Source"}</h1>
              <span className="clp-status-pill">
                <span
                  className="clp-status-dot"
                  style={{
                    background: isActive ? '#10B981' : '#EF4444',
                    boxShadow: isActive ? '0 0 8px #10B981' : 'none'
                  }}
                />
                {isActive ? "Active" : "Disabled"}
              </span>
              <span className="clp-status-pill" style={{ color: 'var(--lp-accent-primary)' }}>
                <Magnet size={12} style={{ marginRight: 3 }} /> Acquisition Channel
              </span>
            </div>
          </div>

          <div className="clp-header-right">
            <button
              type="button"
              className="primary-btn-3d"
              onClick={handleUpdate}
              disabled={saving}
            >
              <span className="button-outer">
                <span className="button-inner">
                  <span>
                    {saving ? (
                      <>
                        <div className="source-spinner-mini" />
                        <span>Saving...</span>
                      </>
                    ) : (
                      <>
                        <Check size={13} strokeWidth={2.5} />
                        <span>Save {getDoctypeAlias('Source')}</span>
                      </>
                    )}
                  </span>
                </span>
              </span>
            </button>
          </div>
        </header>

        {/* ── 2. MAIN WORKSPACE WITH CLEAN INLINE EDITABLE CARD ── */}
        <div className="clp-workspace">
          <div className="clp-container">
            {/* Feedback alerts */}
            {error && (
              <div className="clp-alert-box clp-alert-error">
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}
            {success && (
              <div className="clp-alert-box clp-alert-success">
                <CheckCircle2 size={16} />
                <span>{success}</span>
              </div>
            )}

            {/* SECTION 01: Basic Information */}
            <div className="clp-section-card">
              <div className="clp-section-header">
                <div className="clp-section-header-left">
                  <div className="clp-section-number-badge">01</div>
                  <div className="clp-section-title-wrap">
                    <h2 className="clp-section-title">Basic Information</h2>
                    <p className="clp-section-desc">
                      Lead acquisition channel identity and attribution settings
                    </p>
                  </div>
                </div>
              </div>

              <div className="clp-section-body">
                <div className="details-grid">
                  <div className="clp-form-group">
                    <label className="clp-label">
                      <span>
                        Source Name<span className="clp-required-star">*</span>
                      </span>
                    </label>
                    <input
                      type="text"
                      className="clp-input"
                      name="source_name"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      placeholder="e.g. Google Search, Referral, Website"
                      required
                    />
                  </div>

                  <div className="clp-form-group">
                    <label className="clp-label">
                      <span>Status</span>
                    </label>
                    <div className="clp-checkbox-row" style={{ cursor: "default" }}>
                      <ToggleSwitch
                        id="source-detail-active"
                        checked={isActive}
                        onChange={(e) => setIsActive(e.target.checked)}
                        label={isActive ? "Active & Operational" : "Disabled / Inactive"}
                        labelClassName="clp-checkbox-text"
                      />
                    </div>
                  </div>

                  <div className="clp-form-group" style={{ gridColumn: "1 / -1" }}>
                    <label className="clp-label">
                      <span>Description</span>
                    </label>
                    <textarea
                      className="clp-textarea"
                      name="source_description"
                      value={editDescription}
                      onChange={(e) => setEditDescription(e.target.value)}
                      placeholder="Internal description and tracking notes for this acquisition channel..."
                      rows={3}
                    />
                  </div>
                  <div className="clp-form-group" style={{ gridColumn: "1 / -1", marginTop: "8px" }}>
                    <label className="clp-label">Source Logo / Image</label>
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                      {editImage && <img src={editImage} alt="Source" style={{ width: "40px", height: "40px", borderRadius: "50%", objectFit: "cover", border: "1px solid #cbd5e1" }} />}
                      <input
                        id="source-details-image-input"
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const reader = new FileReader();
                          reader.onload = () => setEditImage(reader.result || "");
                          reader.readAsDataURL(file);
                        }}
                        style={{ display: "none" }}
                      />
                      <label
                        htmlFor="source-details-image-input"
                        style={{
                          padding: "6px 12px",
                          fontSize: "13px",
                          borderRadius: "6px",
                          border: "1px solid #cbd5e1",
                          background: "#f8fafc",
                          color: "#334155",
                          cursor: "pointer",
                          fontWeight: 500
                        }}
                      >
                        {editImage ? "Change Image" : "Upload Image"}
                      </label>
                      {editImage && (
                        <button type="button" onClick={() => setEditImage("")} style={{ fontSize: "12px", color: "#ef4444", background: "none", border: "none", cursor: "pointer" }}>
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}