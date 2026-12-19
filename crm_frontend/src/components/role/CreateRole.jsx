import "../../styles/clp-theme.css";
import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  CheckCircle2,
  Shield,
} from "lucide-react";
import { API_BASE_URL } from "../../config";

export default function CreateRole() {
  const navigate = useNavigate();
  const location = useLocation();
  const [roleName, setRoleName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    if (!roleName || !roleName.trim()) {
      setError("Role Name is required and cannot be empty.");
      return;
    }

    if (roleName.length > 100) {
      setError("Role Name cannot exceed 100 characters.");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    let res;
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      res = await fetch(`${API_BASE_URL}/role-master/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ role_name: roleName }),
      });
    } catch (networkError) {
      setError(
        "Network issue — the record may have been saved. Please refresh to check before retrying."
      );
      setLoading(false);
      return;
    }

    if (res.status === 409) {
      const errorData = await res.json().catch(() => ({}));
      setError(errorData.detail || `A role with name '${roleName}' already exists.`);
      setLoading(false);
      return;
    }

    if (res.status === 403) {
      setError("Access Denied: Only administrators are authorized to create new roles.");
      setLoading(false);
      return;
    }

    if (res.status === 401) {
      navigate("/login");
      return;
    }

    if (!res.ok) {
      let detail = "Failed to create role";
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

    const createdData = await res.json();
    setSuccess("Role created successfully.");
    setLoading(false);
    setTimeout(() => {
      if (location.state?.returnTo) {
        sessionStorage.setItem("newlyCreatedRole", createdData.role_name || roleName);
        navigate(location.state.returnTo, { replace: true });
      } else {
        navigate(`/roles/${createdData.id}`);
      }
    }, 400);
  };

  return (
    <div className="create-role-page-wrapper">
      <style>{`
        .create-role-page-wrapper {
          width: 100%;
          min-height: calc(100vh - 64px);
          display: flex;
          flex-direction: column;
          background: var(--clp-bg, #0b0e17);
        }

        .create-role-page-wrapper .clp-page {
          height: 100%;
          min-height: calc(100vh - 64px);
          width: 100%;
          display: flex;
          flex-direction: column;
          background: var(--clp-bg, #0b0e17);
          font-family: var(--clp-font-family, 'Inter', sans-serif);
          overflow: hidden;
        }

        .create-role-page-wrapper .clp-container {
          width: 100% !important;
          max-width: 100% !important;
        }

        .create-role-page-wrapper .clp-main-content-layout {
          display: flex !important;
          flex-direction: column !important;
          width: 100% !important;
          grid-template-columns: none !important;
        }

        .create-role-page-wrapper .clp-form-column {
          width: 100% !important;
          max-width: 100% !important;
        }

        .create-role-page-wrapper .clp-section-card {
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

        html[data-theme="dark"] .wh-alert-error,
        [data-theme="dark"] .wh-alert-error {
          background: rgba(239, 68, 68, 0.15);
          border-color: rgba(239, 68, 68, 0.35);
          color: #fca5a5;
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

        html[data-theme="dark"] .wh-alert-success,
        [data-theme="dark"] .wh-alert-success {
          background: rgba(16, 185, 129, 0.15);
          border-color: rgba(16, 185, 129, 0.35);
          color: #6ee7b7;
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

        /* 3D Primary Button (Exact Match with KyleCRM standards) */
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

        .uiverse-back-btn:hover {
          border-color: #2563eb;
          box-shadow: 0 2px 8px rgba(37, 99, 235, 0.25);
        }
        .uiverse-back-btn .green-box {
          background: #2563eb !important;
        }
        .uiverse-back-btn:hover .green-box {
          background: #1d4ed8 !important;
        }

        .sal-hint-subtle {
          font-size: 12px;
          color: #64748b;
          margin-top: 6px;
          display: block;
          font-weight: 400;
          line-height: 1.4;
        }

        /* Light Theme Overrides */
        html[data-theme="light"] .create-role-page-wrapper,
        [data-theme="light"] .create-role-page-wrapper,
        html[data-theme="light"] .create-role-page-wrapper .clp-page,
        [data-theme="light"] .create-role-page-wrapper .clp-page {
          background: #f8fafc !important;
        }

        html[data-theme="light"] .sal-hint-subtle,
        [data-theme="light"] .sal-hint-subtle {
          color: #64748b !important;
        }
      `}</style>

      <div className="clp-page">
        {/* Header */}
        <header className="clp-header">
          <div className="clp-header-left">
            <button
              type="button"
              className="uiverse-back-btn"
              onClick={() => navigate(location.state?.returnTo || "/roles")}
              title="Go Back"
            >
              <div className="green-box" style={{ background: '#2563eb' }}>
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
                New Role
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
              onClick={() => navigate(location.state?.returnTo || "/roles")}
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
                        <span>Save Role</span>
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
                          Organization-wide role definition and permissions identity (Role DocType)
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="clp-section-body">
                    <div style={{ width: "100%" }}>
                      <div className="clp-form-group">
                        <label className="clp-label">
                          Role Name <span className="clp-required-star">*</span>
                        </label>
                        <input
                          type="text"
                          className="clp-input"
                          value={roleName}
                          onChange={(e) => setRoleName(e.target.value)}
                          placeholder="e.g., Sales Manager, Auditor, Support Lead"
                          autoFocus
                          required
                          maxLength={100}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              handleSave();
                            }
                          }}
                        />
                        <span className="sal-hint-subtle">
                          Defines access control and permission profiles across the organization.
                        </span>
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
  );
}
