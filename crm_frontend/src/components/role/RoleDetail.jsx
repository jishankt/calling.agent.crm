import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Shield,
  CheckCircle2,
  Check,
  AlertTriangle,
  Trash2,
  X
} from "lucide-react";
import { API_BASE_URL } from "../../config";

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
    --lp-accent-primary: #2563eb;
    --lp-accent-hover: #3b82f6;
    --lp-accent-soft: rgba(37, 99, 235, 0.15);
    --lp-accent-soft-text: #60a5fa;
    --lp-card-shadow: 0 4px 20px rgba(0, 0, 0, 0.25);
  }

  .role-detail-page {
    width: 100%;
    min-height: calc(100vh - 64px);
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

  .clp-header-right {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  /* UIVERSE BACK BUTTON - BLUE */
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
    box-shadow: 0 2px 8px rgba(37, 99, 235, 0.25);
  }

  html[data-theme="dark"] .uiverse-back-btn,
  [data-theme="dark"] .uiverse-back-btn {
    background: #111A24;
    border-color: #263445;
  }

  html[data-theme="dark"] .uiverse-back-btn:hover,
  [data-theme="dark"] .uiverse-back-btn:hover {
    border-color: #3b82f6;
  }

  .uiverse-back-btn .blue-box,
  .uiverse-back-btn .green-box {
    width: 30px;
    height: 100%;
    background: #2563eb !important;
    position: absolute;
    left: 0;
    top: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: width 0.3s ease, background 0.3s ease;
    border-radius: 8px 0 0 8px;
  }

  .uiverse-back-btn:hover .blue-box,
  .uiverse-back-btn:hover .green-box {
    width: 100%;
    border-radius: 8px;
    background: #1d4ed8 !important;
  }

  .uiverse-back-btn .back-arrow-icon {
    width: 15px;
    height: 15px;
    fill: #ffffff;
    transition: transform 0.3s ease;
  }

  .uiverse-back-btn:hover .back-arrow-icon {
    transform: translateX(-2px);
  }

  .uiverse-back-btn .btn-label {
    font-size: 11px;
    font-weight: 700;
    color: #475569;
    letter-spacing: -0.01em;
    transition: opacity 0.2s ease, transform 0.2s ease;
    user-select: none;
  }

  html[data-theme="dark"] .uiverse-back-btn .btn-label,
  [data-theme="dark"] .uiverse-back-btn .btn-label {
    color: #94A3B8;
  }

  .uiverse-back-btn:hover .btn-label {
    opacity: 0;
    transform: translateX(8px);
  }

  .clp-title-row {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .clp-title {
    font-family: 'Sora', sans-serif;
    font-size: 15px;
    font-weight: 700;
    color: var(--lp-text-primary);
    margin: 0;
  }

  .clp-status-pill {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 11px;
    font-weight: 600;
    padding: 2px 8px;
    border-radius: 9999px;
    background: var(--lp-border-subtle);
    color: var(--lp-text-secondary);
  }

  .clp-status-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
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
    background-image: linear-gradient(135deg, #1e293b, #0f172a);
    border: 1px solid rgba(255, 255, 255, 0.15);
    transition: all 250ms ease;
    clip-path: inset(0 0 0 0 round 100em);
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
    user-select: none;
  }

  .primary-btn-3d:hover .button-inner span { transform: scale(0.975); }

  /* Delete Action Button */
  .danger-btn-pill {
    height: 30px;
    background: transparent;
    color: #ef4444;
    border: 1px solid rgba(239, 68, 68, 0.35);
    padding: 0 12px;
    border-radius: 9999px;
    font-size: 11.5px;
    font-weight: 700;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    transition: all 0.2s;
  }

  .danger-btn-pill:hover {
    background: rgba(239, 68, 68, 0.12);
    border-color: #ef4444;
  }

  /* ── 2. FULL WIDTH WORKSPACE & CARD ── */
  .clp-workspace {
    flex: 1;
    overflow-y: auto;
    padding: 20px 24px;
    display: flex;
    flex-direction: column;
    align-items: stretch;
    box-sizing: border-box;
    width: 100%;
  }

  .clp-container {
    width: 100% !important;
    max-width: 100% !important;
    display: flex;
    flex-direction: column;
    gap: 16px;
    box-sizing: border-box;
  }

  /* Feedback Alerts */
  .clp-alert-box {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 11px 14px;
    border-radius: 8px;
    font-size: 13px;
    font-weight: 500;
    box-sizing: border-box;
  }

  .clp-alert-error {
    background: #fef2f2;
    border: 1px solid #fecaca;
    color: #b91c1c;
  }

  html[data-theme="dark"] .clp-alert-error,
  [data-theme="dark"] .clp-alert-error {
    background: rgba(239, 68, 68, 0.15);
    border-color: rgba(239, 68, 68, 0.35);
    color: #fca5a5;
  }

  .clp-alert-success {
    background: #ecfdf5;
    border: 1px solid #a7f3d0;
    color: #047857;
  }

  html[data-theme="dark"] .clp-alert-success,
  [data-theme="dark"] .clp-alert-success {
    background: rgba(16, 185, 129, 0.15);
    border-color: rgba(16, 185, 129, 0.35);
    color: #6ee7b7;
  }

  /* Full Width Section Card */
  .clp-section-card {
    width: 100% !important;
    box-sizing: border-box;
    background: var(--lp-bg-card);
    border: 1px solid var(--lp-border);
    border-radius: 12px;
    box-shadow: var(--lp-card-shadow);
    overflow: hidden;
  }

  .clp-section-header {
    padding: 14px 18px;
    border-bottom: 1px solid var(--lp-border);
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .clp-section-header-left {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .clp-section-number-badge {
    width: 24px;
    height: 24px;
    border-radius: 6px;
    background: var(--lp-border-subtle);
    color: var(--lp-text-secondary);
    font-size: 11px;
    font-weight: 800;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .clp-section-title {
    font-size: 13.5px;
    font-weight: 700;
    margin: 0;
    color: var(--lp-text-primary);
  }

  .clp-section-desc {
    font-size: 11.5px;
    color: var(--lp-text-muted);
    margin: 2px 0 0 0;
  }

  .clp-section-body {
    padding: 20px 24px;
    box-sizing: border-box;
  }

  .clp-form-group {
    display: flex;
    flex-direction: column;
    gap: 6px;
    width: 100%;
  }

  .clp-label {
    font-size: 12px;
    font-weight: 600;
    color: var(--lp-text-secondary);
  }

  .clp-required-star {
    color: #ef4444;
    margin-left: 3px;
  }

  .clp-input {
    height: 38px;
    width: 100%;
    border: 1px solid var(--lp-border-input);
    border-radius: 8px;
    padding: 0 14px;
    font-size: 13.5px;
    background: var(--lp-bg-input);
    color: var(--lp-text-primary);
    outline: none;
    transition: all 0.2s;
    box-sizing: border-box;
  }

  .clp-input:focus {
    border-color: #2563eb;
    box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.18);
  }

  .sal-hint-subtle {
    font-size: 12px;
    color: var(--lp-text-muted);
    line-height: 1.4;
    margin-top: 4px;
  }

  .page-spinner {
    width: 36px;
    height: 36px;
    border: 3px solid rgba(37, 99, 235, 0.2);
    border-top-color: #2563eb;
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }

  @keyframes spin {
    to { transform: rotate(360deg); }
  }
`;

export default function RoleDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [role, setRole] = useState(null);
  const [roleName, setRoleName] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const token = localStorage.getItem("access_token") || localStorage.getItem("token");

  useEffect(() => {
    fetchRole();
  }, [id]);

  const fetchRole = async () => {
    setLoading(true);
    setError(null);
    try {
      if (!token) {
        navigate("/login");
        return;
      }

      const res = await fetch(`${API_BASE_URL}/role-master/${id}`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        }
      });

      if (res.status === 404) {
        setError(`Role #${id} was not found in this organization.`);
        return;
      }

      if (res.status === 401) {
        navigate("/login");
        return;
      }

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.detail || "Failed to load role details.");
      }

      const data = await res.json();
      setRole(data);
      setRoleName(data.role_name || "");
    } catch (err) {
      console.error("Fetch role error:", err);
      setError(err.message || "An error occurred while loading this role.");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    if (!roleName || !roleName.trim()) {
      setError("Role Name is required and cannot be empty.");
      return;
    }

    if (roleName.length > 100) {
      setError("Role Name cannot exceed 100 characters.");
      return;
    }

    if (roleName === role?.role_name) {
      setSuccess("No changes to save.");
      setTimeout(() => setSuccess(null), 3000);
      return;
    }

    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const res = await fetch(`${API_BASE_URL}/role-master/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ role_name: roleName })
      });

      if (res.status === 409) {
        const data = await res.json().catch(() => ({}));
        setError(data.detail || "Cannot rename role: conflict detected.");
        return;
      }

      if (res.status === 403) {
        setError("Permission Denied: Administrator privileges required to rename roles.");
        return;
      }

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.detail || "Failed to update role.");
        return;
      }

      const updated = await res.json();
      setRole(updated);
      setRoleName(updated.role_name);
      setSuccess("Role updated successfully.");
      setTimeout(() => setSuccess(null), 4000);
    } catch (err) {
      console.error("Save role error:", err);
      setError("A network error occurred while updating the role.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    const confirmed = window.confirm(
      `Are you sure you want to delete role "${role?.role_name}"?\n\nThis will only succeed if the role is not referenced by any users, permissions, or reports.`
    );
    if (!confirmed) return;

    setDeleting(true);
    setError(null);

    try {
      const res = await fetch(`${API_BASE_URL}/role-master/${id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        }
      });

      if (res.status === 409) {
        const data = await res.json().catch(() => ({}));
        setError(data.detail || `Cannot delete role: active references exist.`);
        return;
      }

      if (res.status === 403) {
        setError("Permission Denied: Administrator privileges required to delete roles.");
        return;
      }

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.detail || "Failed to delete role.");
        return;
      }

      navigate("/roles");
    } catch (err) {
      console.error("Delete role error:", err);
      setError("A network error occurred while attempting deletion.");
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <>
        <style>{css}</style>
        <div style={{ height: "calc(100vh - 64px)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "var(--lp-bg-main)", gap: "12px" }}>
          <div className="page-spinner" />
          <span style={{ fontSize: "13px", fontWeight: 600, color: "var(--lp-text-muted)" }}>
            Loading role details...
          </span>
        </div>
      </>
    );
  }

  return (
    <>
      <style>{css}</style>
      <div className="role-detail-page">
        {/* Header */}
        <header className="clp-header">
          <div className="clp-header-left">
            <button
              type="button"
              className="uiverse-back-btn"
              onClick={() => navigate("/roles")}
              title="Go Back"
            >
              <div className="blue-box">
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
              <h1 className="clp-title">{role?.role_name || "Role"}</h1>
              <span className="clp-status-pill">
                <span className="clp-status-dot" style={{ background: '#2563eb', boxShadow: '0 0 8px #2563eb' }} />
                ID: {role?.role_name || id}
              </span>
              <span className="clp-status-pill" style={{ color: 'var(--lp-accent-primary)' }}>
                <Shield size={12} style={{ marginRight: 3 }} /> Role DocType
              </span>
            </div>
          </div>

          <div className="clp-header-right">
            <button
              type="button"
              className="danger-btn-pill"
              onClick={handleDelete}
              disabled={deleting}
              title="Delete Role"
            >
              <Trash2 size={13} />
              <span>{deleting ? "Deleting..." : "Delete"}</span>
            </button>
            <button
              type="button"
              className="primary-btn-3d"
              onClick={handleUpdate}
              disabled={saving}
            >
              <span className="button-outer">
                <span className="button-inner">
                  <span>
                    <Check size={13} strokeWidth={2.5} />
                    <span>{saving ? "Saving..." : "Save Role"}</span>
                  </span>
                </span>
              </span>
            </button>
          </div>
        </header>

        {/* Main Full-Width Workspace */}
        <div className="clp-workspace">
          <div className="clp-container">
            {error && (
              <div className="clp-alert-box clp-alert-error">
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <AlertTriangle size={16} />
                  <span>{error}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setError(null)}
                  style={{ background: "transparent", border: "none", color: "inherit", cursor: "pointer" }}
                >
                  <X size={15} />
                </button>
              </div>
            )}
            {success && (
              <div className="clp-alert-box clp-alert-success">
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <CheckCircle2 size={16} />
                  <span>{success}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setSuccess(null)}
                  style={{ background: "transparent", border: "none", color: "inherit", cursor: "pointer" }}
                >
                  <X size={15} />
                </button>
              </div>
            )}

            {/* Full-Width Section 01: Basic Information Only */}
            <div className="clp-section-card">
              <div className="clp-section-header">
                <div className="clp-section-header-left">
                  <div className="clp-section-number-badge">01</div>
                  <div className="clp-section-title-wrap">
                    <h2 className="clp-section-title">Basic Information</h2>
                    <p className="clp-section-desc">
                      Role name and authorization identity
                    </p>
                  </div>
                </div>
              </div>

              <div className="clp-section-body">
                <div className="clp-form-group">
                  <label className="clp-label">
                    <span>
                      Role Name<span className="clp-required-star">*</span>
                    </span>
                  </label>
                  <input
                    type="text"
                    className="clp-input"
                    value={roleName}
                    onChange={(e) => setRoleName(e.target.value)}
                    placeholder="e.g. Sales Manager, Support Lead, Auditor"
                    required
                    maxLength={100}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleUpdate();
                      }
                    }}
                  />
                  <span className="sal-hint-subtle">
                    Changing the name of a role referenced by users or permissions is restricted to protect access consistency.
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
