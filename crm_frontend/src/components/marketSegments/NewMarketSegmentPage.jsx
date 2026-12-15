import "../../styles/clp-theme.css";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { useNavigate, useLocation } from "react-router-dom";
import SearchableSelect from "../common/SearchableSelect";
import {
  CheckCircle2,
  Target,
} from "lucide-react";
import { API_BASE_URL } from "../../config";

export default function NewMarketSegmentPage({ isOpen, onClose, onSuccess }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [name, setName] = useState("");
  const [project, setProject] = useState("");
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    try {
      const rawDraft = sessionStorage.getItem("newMarketSegmentDraft");
      if (rawDraft) {
        const draft = JSON.parse(rawDraft);
        if (draft.name !== undefined) setName(draft.name);
        if (draft.project !== undefined) setProject(draft.project);
        sessionStorage.removeItem("newMarketSegmentDraft");
      }
    } catch { }
    const returnedProject = location.state?.newProject || sessionStorage.getItem("newlyCreatedProject");
    if (returnedProject) {
      setProject(returnedProject);
      sessionStorage.removeItem("newlyCreatedProject");
    }
    const token = localStorage.getItem("access_token");
    fetch(`${API_BASE_URL}/projects`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        const raw = Array.isArray(data) ? data : (data?.projects || data?.items || data?.data || []);
        const list = raw.map((p) => (typeof p === "string" ? p : p.project_name || p.name || p.series)).filter(Boolean);
        if (returnedProject && !list.includes(returnedProject)) list.push(returnedProject);
        setProjects(list);
      })
      .catch(() => { });
  }, [isOpen, location.state]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleClose = () => {
    if (onClose) {
      onClose();
    } else {
      navigate(-1);
    }
  };

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    if (!name.trim()) {
      setError("Market segment designation is required.");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    let res;
    try {
      const token = localStorage.getItem("access_token");
      res = await fetch(`${API_BASE_URL}/market-segments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name: name.trim(), project: project || null, is_active: true }),
      });
    } catch (networkError) {
      setError(
        "Network issue — the record may have been saved. Please refresh to check before retrying."
      );
      setLoading(false);
      return;
    }

    if (!res.ok) {
      let detail = "Failed to establish market segment";
      try {
        const errorData = await res.json();
        detail = errorData.detail || detail;
      } catch {
        detail = res.statusText || detail;
      }
      setError(detail);
      setLoading(false);
      return;
    }

    const data = await res.json();
    sessionStorage.setItem('newlyCreatedMarketSegment', data.name || name.trim());
    setSuccess("Market segment created successfully.");
    if (onSuccess) onSuccess(data);
    setLoading(false);
    handleClose();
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
          overflow: visible !important;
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

        /* 3D Primary Button (Exact Match with KyleCRM / WarehouseModal standards) */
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

        .sal-hint-subtle {
          font-size: 12px;
          color: #64748b;
          margin-top: 6px;
          display: block;
          font-weight: 400;
          line-height: 1.4;
        }

        /* Light Theme Overrides */
        html[data-theme="light"] .wh-modal-overlay .clp-page,
        [data-theme="light"] .wh-modal-overlay .clp-page {
          background: #f8fafc !important;
        }

        html[data-theme="light"] .sal-hint-subtle,
        [data-theme="light"] .sal-hint-subtle {
          color: #64748b !important;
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
                  New {getDoctypeAlias('MarketSegment')}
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
                          <span>Save {getDoctypeAlias('MarketSegment')}</span>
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
                            Establish target audience classification details
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="clp-section-body">
                      <div style={{ width: "100%" }}>
                        <div className="clp-form-group">
                          <label className="clp-label" style={{ justifyContent: "flex-start", gap: "4px" }}>
                            <span>Official Segment Name <span className="clp-required-star">*</span></span>
                          </label>
                          <input
                            type="text"
                            className="clp-input"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="e.g., High-Yield Enterprise, SMB Growth"
                            autoFocus
                            required
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                handleSave();
                              }
                            }}
                          />
                          <span className="sal-hint-subtle">
                            Use clear, descriptive names for accurate audience targeting.
                          </span>
                        </div>

                        <div className="clp-form-group" style={{ marginTop: "14px" }}>
                          <label className="clp-label" style={{ justifyContent: "flex-start", gap: "4px" }}>
                            <span>Project</span>
                          </label>
                          <SearchableSelect
                            className="clp-input"
                            value={project}
                            onChange={(val) => setProject(val)}
                            options={projects.map((p) => ({ value: p, label: p }))}
                            placeholder="Search Project..."
                            onCreateNew={() => {
                              try {
                                sessionStorage.setItem("newMarketSegmentDraft", JSON.stringify({ name, project }));
                                sessionStorage.setItem("reopenNewMarketSegmentModal", "true");
                              } catch { }
                              navigate("/projects/new", { state: { returnUrl: window.location.pathname + (window.location.search || ""), returnTo: window.location.pathname + (window.location.search || "") } });
                            }}
                            createNewText="+ Create a new Project"
                          />
                        </div>
                      </div>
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
