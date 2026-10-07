import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import { API_BASE_URL } from "../../config";
import { getDoctypeAlias } from "../../utils/doctypeAliases";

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
    --lp-accent-primary: #3b82f6;
    --lp-accent-hover: #2563eb;
    --lp-accent-soft: rgba(59, 130, 246, 0.12);
    --lp-accent-soft-text: #60a5fa;
    --lp-card-shadow: 0 4px 20px rgba(0, 0, 0, 0.25);
  }

  .ind-detail-page {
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

  /* UIVERSE BACK BUTTON */
  .uiverse-back-btn {
    position: relative;
    height: 32px;
    width: 104px;
    background: #ffffff;
    border: 1px solid #cbd5e1;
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
    box-sizing: border-box;
  }
  .uiverse-back-btn:hover {
    border-color: #2563eb;
    box-shadow: 0 3px 10px rgba(37, 99, 235, 0.25);
  }
  .uiverse-back-btn .green-box {
    position: absolute;
    left: 3px;
    top: 3px;
    height: 24px;
    width: 24px;
    background: #2563eb;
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
    background: #2563eb;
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
    color: #0f172a;
    z-index: 11;
    transition: color 0.3s ease;
    user-select: none;
    pointer-events: none;
    padding-left: 24px;
  }
  .uiverse-back-btn:hover .btn-label {
    color: #ffffff;
  }

  [data-theme="dark"] .uiverse-back-btn,
  html[data-theme="dark"] .uiverse-back-btn {
    background: #111A24;
    border-color: #263445;
  }
  [data-theme="dark"] .uiverse-back-btn .btn-label,
  html[data-theme="dark"] .uiverse-back-btn .btn-label {
    color: #CBD5E1;
  }
  [data-theme="dark"] .uiverse-back-btn .green-box,
  html[data-theme="dark"] .uiverse-back-btn .green-box {
    background: #3b82f6;
  }
  [data-theme="dark"] .uiverse-back-btn:hover,
  html[data-theme="dark"] .uiverse-back-btn:hover {
    border-color: #3b82f6;
    box-shadow: 0 3px 10px rgba(59, 130, 246, 0.25);
  }

  .clp-title-row {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
    min-width: 0;
  }
  .clp-title {
    font-size: 16px;
    font-weight: 700;
    color: var(--lp-text-primary);
    margin: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .clp-status-pill {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 10.5px;
    font-weight: 600;
    padding: 2px 9px;
    border-radius: 9999px;
    background: var(--lp-bg-card-secondary);
    color: var(--lp-text-secondary);
    border: 1px solid var(--lp-border);
    letter-spacing: 0.02em;
    white-space: nowrap;
  }
  .clp-status-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
  }

  .clp-header-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
  }

  .clp-btn-danger-ghost {
    background: transparent;
    border: 1px solid transparent;
    color: #ef4444;
    padding: 0 10px;
    height: 30px;
    border-radius: 6px;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    transition: all 0.2s;
  }
  .clp-btn-danger-ghost:hover {
    background: rgba(239, 68, 68, 0.1);
    border-color: rgba(239, 68, 68, 0.25);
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
    background: linear-gradient(-135deg, rgba(5, 5, 5, 0.5), transparent 20%, transparent 100%);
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
    box-shadow: 0 0 0 0 rgba(5, 5, 5, 1), 0 0 0 0 rgba(5, 5, 5, 0.5), 0 0 0 0 rgba(5, 5, 5, 0.25);
  }

  .primary-btn-3d .button-inner {
    --inset: 0.035em;
    position: relative;
    z-index: 1;
    border-radius: inherit;
    padding: 0 14px !important;
    height: 30px !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    box-sizing: border-box !important;
    white-space: nowrap !important;
    background-image: linear-gradient(135deg, #2563eb, #1d4ed8);
    border: 1px solid rgba(255, 255, 255, 0.25);
    transition: box-shadow 300ms ease, clip-path 250ms ease, background-image 250ms ease, transform 250ms ease;
    will-change: box-shadow, clip-path, background-image, transform;
    overflow: clip;
    clip-path: inset(0 0 0 0 round 100em);
  }

  .primary-btn-3d:hover .button-inner {
    background-image: linear-gradient(135deg, #3b82f6, #2563eb);
    clip-path: inset(clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) round 100em);
  }

  .primary-btn-3d .button-inner span {
    position: relative;
    z-index: 4;
    font-family: "Inter", sans-serif;
    letter-spacing: -0.02em;
    font-weight: 700;
    font-size: 11.5px !important;
    color: #ffffff;
    display: flex;
    align-items: center;
    gap: 5px !important;
    white-space: nowrap !important;
    transition: transform 250ms ease;
    will-change: transform;
    text-shadow: rgba(0, 0, 0, 0.5) 0 1px 2px;
    user-select: none;
  }

  .primary-btn-3d:hover .button-inner span { transform: scale(0.975); }
  .primary-btn-3d:active .button-inner { transform: scale(0.975); }

  /* ── 2. MAIN WORKSPACE ── */
  .clp-workspace {
    flex: 1;
    overflow-y: auto;
    overflow-x: hidden;
    padding: 16px 24px 32px;
    box-sizing: border-box;
    width: 100%;
    min-width: 0;
    background: var(--lp-bg-main);
  }

  .clp-container {
    width: 100%;
    max-width: 100%;
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 14px;
    box-sizing: border-box;
    min-width: 0;
  }

  .clp-alert-box {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 14px;
    border-radius: 8px;
    font-size: 12.5px;
    font-weight: 500;
  }

  .clp-alert-error {
    background: #fef2f2;
    border: 1px solid #fecaca;
    color: #b91c1c;
  }

  .clp-alert-success {
    background: #ecfdf5;
    border: 1px solid #a7f3d0;
    color: #047857;
  }

  [data-theme="dark"] .clp-alert-error {
    background: rgba(239, 68, 68, 0.12);
    border-color: rgba(239, 68, 68, 0.3);
    color: #f87171;
  }

  [data-theme="dark"] .clp-alert-success {
    background: rgba(16, 185, 129, 0.12);
    border-color: rgba(16, 185, 129, 0.3);
    color: #34d399;
  }

  /* ── 3. SECTION CARD ── */
  .clp-section-card {
    background: var(--lp-bg-card);
    border: 1px solid var(--lp-border);
    border-radius: 12px;
    overflow: hidden;
    box-shadow: var(--lp-card-shadow);
  }

  .clp-section-header {
    padding: 16px 20px;
    background: var(--lp-bg-card);
    border-bottom: 1px solid var(--lp-border);
    display: flex;
    align-items: center;
    justify-content: space-between;
    user-select: none;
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
    font-size: 11.5px;
    font-weight: 800;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .clp-section-title-wrap {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .clp-section-title {
    font-family: 'Sora', sans-serif;
    font-size: 14px;
    font-weight: 700;
    color: var(--lp-text-primary);
    margin: 0;
  }

  .clp-section-desc {
    font-size: 12px;
    color: var(--lp-text-muted);
    margin: 0;
  }

  .clp-section-body {
    padding: 20px;
  }

  .details-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 18px 24px;
  }

  .clp-form-group {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .clp-label {
    font-size: 12px;
    font-weight: 600;
    color: var(--lp-text-secondary);
    display: flex;
    align-items: center;
    gap: 4px;
  }

  .clp-required-star {
    color: #ef4444;
  }

  .clp-input {
    width: 100%;
    height: 34px;
    padding: 0 12px;
    border-radius: 8px;
    border: 1px solid var(--lp-border-input);
    background: var(--lp-bg-input);
    color: var(--lp-text-primary);
    font-size: 13px;
    font-family: inherit;
    transition: all 0.2s;
    outline: none;
    box-sizing: border-box;
  }

  .clp-input:focus {
    border-color: var(--lp-accent-primary);
    box-shadow: 0 0 0 3px var(--lp-accent-soft);
  }

  .clp-readonly-box {
    height: 34px;
    padding: 0 12px;
    border-radius: 8px;
    border: 1px solid var(--lp-border);
    background: var(--lp-bg-card-secondary);
    color: var(--lp-text-primary);
    font-size: 12.5px;
    display: flex;
    align-items: center;
    gap: 8px;
    font-weight: 500;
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

  .rotating-loader {
    width: 28px;
    height: 28px;
    border: 3px solid rgba(59, 130, 246, 0.2);
    border-top-color: #3b82f6;
    border-radius: 50%;
    animation: whSpin 0.8s linear infinite;
  }
`;

export default function IndustryDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [industry, setIndustry] = useState(null);
    const [industryName, setIndustryName] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [canWrite, setCanWrite] = useState(true);
    const [canDelete, setCanDelete] = useState(true);

    useEffect(() => {
        fetchIndustry();
    }, [id]);

    useEffect(() => {
        const checkPermissions = async () => {
            const token = localStorage.getItem("access_token");
            if (!token) return;
            try {
                const decoded = JSON.parse(atob(token.split(".")[1]));
                if (decoded.role?.toLowerCase() === "admin") {
                    setCanWrite(true);
                    setCanDelete(true);
                    return;
                }
                const res = await fetch(`${API_BASE_URL}/role-permissions/${decoded.role}`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                if (res.ok) {
                    const data = await res.json();
                    const perm = data.permissions?.find((p) => p.doctype === "Industry");
                    if (perm) {
                        setCanWrite(perm.can_write ?? true);
                        setCanDelete(perm.can_delete ?? true);
                    }
                }
            } catch (err) {
                console.error("Permission check failed:", err);
            }
        };
        checkPermissions();
    }, []);

    const fetchIndustry = async () => {
        try {
            setLoading(true);
            setError("");
            const token = localStorage.getItem("access_token");
            const res = await fetch(`${API_BASE_URL}/industries/${id}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok) {
                const data = await res.json();
                setIndustry(data);
                setIndustryName(data.industry_name || data.name || "");
            } else {
                setError("Industry not found or unable to fetch details.");
            }
        } catch (err) {
            console.error(err);
            setError("Network error fetching industry details.");
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async (e) => {
        if (e) e.preventDefault();
        if (!industryName.trim()) {
            setError("Industry name cannot be empty.");
            return;
        }

        setSaving(true);
        setError("");
        setSuccess("");

        try {
            const token = localStorage.getItem("access_token");
            const res = await fetch(`${API_BASE_URL}/industries/${id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ industry_name: industryName.trim() }),
            });

            if (res.ok) {
                const updated = await res.json();
                setIndustry(updated);
                setSuccess("Industry updated successfully.");
                setTimeout(() => setSuccess(""), 3000);
            } else {
                let detail = "Failed to update industry";
                try {
                    const errData = await res.json();
                    detail = errData.detail || detail;
                } catch (_) { }
                setError(detail);
            }
        } catch (err) {
            console.error(err);
            setError("Network error while saving.");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!canDelete) {
            alert("You do not have permission to delete this industry.");
            return;
        }
        if (!window.confirm("Are you sure you want to delete this industry record?")) return;

        try {
            const token = localStorage.getItem("access_token");
            const res = await fetch(`${API_BASE_URL}/industries/${id}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok) {
                navigate("/industries");
            } else {
                alert("Failed to delete industry.");
            }
        } catch (err) {
            console.error(err);
            alert("Error deleting industry.");
        }
    };

    if (loading) {
        return (
            <div className="ind-detail-page" style={{ alignItems: "center", justifyContent: "center" }}>
                <style>{css}</style>
                <div className="rotating-loader" />
                <p style={{ marginTop: "12px", color: "var(--lp-text-secondary)", fontSize: "13px" }}>
                    Loading industry details...
                </p>
            </div>
        );
    }

    return (
        <div className="ind-detail-page">
            <style>{css}</style>

            {/* 48px Header */}
            <header className="clp-header">
                <div className="clp-header-left">
                    <button
                        type="button"
                        className="uiverse-back-btn"
                        onClick={() => navigate("/industries")}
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
                            {industry?.industry_name || industryName || `Industry #${id}`}
                        </h1>
                        <span className="clp-status-pill">
                            <span
                                className="clp-status-dot"
                                style={{ background: "#10b981" }}
                            />
                            OPERATIONAL
                        </span>
                    </div>
                </div>

                <div className="clp-header-actions">
                    {canWrite && (
                        <button
                            type="button"
                            className="primary-btn-3d"
                            onClick={handleSave}
                            disabled={saving}
                        >
                            <span className="button-outer">
                                <span className="button-inner">
                                    <span>
                                        {saving ? (
                                            <>
                                                <div className="wh-spinner" />
                                                <span>Saving...</span>
                                            </>
                                        ) : (
                                            <>
                                                <CheckCircle2 size={13} strokeWidth={2.5} />
                                                <span>Save Changes</span>
                                            </>
                                        )}
                                    </span>
                                </span>
                            </span>
                        </button>
                    )}
                </div>
            </header>

            {/* Main Workspace */}
            <div className="clp-workspace">
                <div className="clp-container">
                    {error && (
                        <div className="clp-alert-box clp-alert-error">
                            <span>{error}</span>
                        </div>
                    )}
                    {success && (
                        <div className="clp-alert-box clp-alert-success">
                            <CheckCircle2 size={15} />
                            <span>{success}</span>
                        </div>
                    )}

                    {/* Section 01: Basic Information */}
                    <div className="clp-section-card">
                        <div className="clp-section-header">
                            <div className="clp-section-header-left">
                                <div className="clp-section-number-badge">01</div>
                                <div className="clp-section-title-wrap">
                                    <h3 className="clp-section-title">Basic Information</h3>
                                    <p className="clp-section-desc">
                                        Sector properties and vertical classification details
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="clp-section-body">
                            <div className="details-grid">
                                <div className="clp-form-group">
                                    <label className="clp-label">
                                        Industry Name <span className="clp-required-star">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        className="clp-input"
                                        value={industryName}
                                        onChange={(e) => setIndustryName(e.target.value)}
                                        placeholder="Enter industry name"
                                        disabled={!canWrite}
                                        onKeyDown={(e) => {
                                            if (e.key === "Enter") {
                                                e.preventDefault();
                                                handleSave();
                                            }
                                        }}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
