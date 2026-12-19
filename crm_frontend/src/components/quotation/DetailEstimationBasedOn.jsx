import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
    Layers,
    CheckCircle2,
    Check,
    AlertCircle,
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import { PermissionGuard } from "../PermissionGuard";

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

  .gender-detail-page {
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

  .uiverse-back-btn {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    background: transparent;
    border: none;
    cursor: pointer;
    padding: 4px 6px;
    border-radius: 8px;
    transition: background 0.15s ease;
    text-decoration: none;
    flex-shrink: 0;
  }

  .uiverse-back-btn:hover {
    background: rgba(37, 99, 235, 0.08);
  }

  .uiverse-back-btn .green-box {
    width: 24px;
    height: 24px;
    background: #2563EB;
    border-radius: 6px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    box-shadow: 0 1px 3px rgba(37, 99, 235, 0.3);
    transition: transform 0.15s ease, background-color 0.15s ease;
  }

  .uiverse-back-btn:hover .green-box {
    background: #1D4ED8;
    transform: translateX(-1px);
  }

  .uiverse-back-btn .back-arrow-icon {
    width: 13px;
    height: 13px;
    fill: #ffffff;
  }

  .uiverse-back-btn .btn-label {
    font-size: 11.5px;
    font-weight: 600;
    color: var(--lp-text-secondary);
    letter-spacing: 0.01em;
    user-select: none;
    line-height: 1;
  }

  .uiverse-back-btn:hover .btn-label {
    color: var(--lp-text-primary);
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
    grid-template-columns: 1fr;
    gap: 20px 24px;
    width: 100%;
    box-sizing: border-box;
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

  .gender-spinner-mini {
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

export default function DetailEstimationBasedOn() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [typeData, setTypeData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [saving, setSaving] = useState(false);
    const [editName, setEditName] = useState("");

    useEffect(() => {
        fetchTypeDetails();
    }, [id]);

    const fetchTypeDetails = async () => {
        setLoading(true);
        setError("");
        try {
            const token = localStorage.getItem("token") || localStorage.getItem("access_token");
            const res = await fetch(`${API_BASE_URL}/estimation-based-on/${id}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (!res.ok) throw new Error("Estimation Based On Type record not found");
            const data = await res.json();
            setTypeData(data);
            setEditName(data.name || "");
        } catch (err) {
            setError(err.message || "Failed to load Estimation Based On Type details");
        } finally {
            setLoading(false);
        }
    };

    const handleUpdate = async () => {
        if (!editName.trim()) {
            setError("Type Name is required.");
            return;
        }
        setSaving(true);
        setError("");
        setSuccess("");
        try {
            const token = localStorage.getItem("token") || localStorage.getItem("access_token");
            const res = await fetch(`${API_BASE_URL}/estimation-based-on/${id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ name: editName.trim() }),
            });

            if (!res.ok) {
                let detail = "Failed to update Estimation Based On Type";
                try {
                    const errData = await res.json();
                    detail = errData.detail || detail;
                } catch {
                    detail = res.statusText || detail;
                }
                throw new Error(detail);
            }

            const updated = await res.json();
            setTypeData(updated);
            setSuccess("Estimation Based On Type updated successfully");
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
                        Loading type details...
                    </span>
                </div>
            </>
        );
    }

    return (
        <>
            <style>{css}</style>
            <div className="gender-detail-page">
                <header className="clp-header">
                    <div className="clp-header-left">
                        <button
                            type="button"
                            className="uiverse-back-btn"
                            onClick={() => navigate("/estimation-based-on")}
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
                            <h1 className="clp-title">{typeData?.name || "Estimation Based On"}</h1>
                            <span className="clp-status-pill">
                                <span className="clp-status-dot" />
                                Active
                            </span>
                            <span className="clp-status-pill" style={{ color: "var(--lp-accent-primary)" }}>
                                <Layers size={12} style={{ marginRight: 3 }} /> {getDoctypeAlias("Estimation Based On Type")}
                            </span>
                        </div>
                    </div>

                    <div className="clp-header-right">
                        <PermissionGuard doctype="EstimationBasedOn" action="write">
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
                                                    <div className="gender-spinner-mini" />
                                                    <span>Saving...</span>
                                                </>
                                            ) : (
                                                <>
                                                    <Check size={13} strokeWidth={2.5} />
                                                    <span>Save {getDoctypeAlias("Type")}</span>
                                                </>
                                            )}
                                        </span>
                                    </span>
                                </span>
                            </button>
                        </PermissionGuard>
                    </div>
                </header>

                <div className="clp-workspace">
                    <div className="clp-container">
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

                        <div className="clp-section-card">
                            <div className="clp-section-header">
                                <div className="clp-section-header-left">
                                    <div className="clp-section-number-badge">01</div>
                                    <div className="clp-section-title-wrap">
                                        <h2 className="clp-section-title">{getDoctypeAlias("Type")} Details</h2>
                                        <p className="clp-section-desc">
                                            Estimation basis type name and configuration
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="clp-section-body">
                                <div className="details-grid">
                                    <div className="clp-form-group">
                                        <label className="clp-label">
                                            <span>
                                                Type Name<span className="clp-required-star">*</span>
                                            </span>
                                        </label>
                                        <input
                                            type="text"
                                            className="clp-input"
                                            name="type_name"
                                            value={editName}
                                            onChange={(e) => setEditName(e.target.value)}
                                            placeholder="Enter type name..."
                                            required
                                            onKeyDown={(e) => {
                                                if (e.key === "Enter") {
                                                    e.preventDefault();
                                                    handleUpdate();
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
        </>
    );
}
