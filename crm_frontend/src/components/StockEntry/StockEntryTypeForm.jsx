import "../../styles/clp-theme.css";
import React, { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  CheckCircle2,
  AlertCircle,
  MoreVertical,
  Trash2,
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import PermissionGuard from "../PermissionGuard";
import { usePermissions } from "../../hooks/usePermissions";

const PURPOSES = [
  "Material Issue",
  "Material Receipt",
  "Material Transfer",
  "Material Transfer for Manufacture",
  "Material Consumption for Manufacture",
  "Manufacture",
  "Repack",
  "Send to Subcontractor",
];

const css = `
  .set-form-page {
    width: 100%;
    height: calc(100vh - 64px);
    max-height: calc(100vh - 64px);
    display: flex;
    flex-direction: column;
    background: var(--clp-bg, #f8fafc);
    color: var(--clp-text-primary, #0f172a);
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    overflow: hidden;
  }
  .set-form-page .clp-header {
    min-height: 48px;
    height: 48px;
    background: var(--clp-card-bg, #ffffff);
    border-bottom: 1px solid var(--clp-border, #e2e8f0);
    padding: 0 24px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
    z-index: 40;
  }
  .set-form-page .clp-header-left {
    display: flex;
    align-items: center;
    gap: 12px;
    min-width: 0;
  }
  .set-form-page .clp-workspace {
    flex: 1;
    overflow-y: auto;
    padding: 16px 24px 32px;
    box-sizing: border-box;
    width: 100%;
  }
  .set-form-page .clp-container {
    width: 100%;
    max-width: 100%;
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  .set-form-page .clp-section-card {
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 12px;
    overflow: hidden;
  }
  .set-form-page .clp-section-header {
    padding: 16px 20px;
    border-bottom: 1px solid var(--clp-border, #e2e8f0);
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .set-form-page .clp-section-body {
    padding: 20px;
  }
  .set-form-page .clp-grid-2 {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 18px 24px;
  }
  @media (max-width: 768px) {
    .set-form-page .clp-grid-2 {
      grid-template-columns: 1fr;
    }
  }
  .set-alert-box {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 10px 14px;
    border-radius: 8px;
    font-size: 12.5px;
    font-weight: 500;
  }
  .set-alert-error {
    background: #fef2f2;
    border: 1px solid #fecaca;
    color: #b91c1c;
  }
  .set-alert-success {
    background: #ecfdf5;
    border: 1px solid #a7f3d0;
    color: #047857;
  }
`;

export default function StockEntryTypeForm() {
  const { id } = useParams();
  const isNew = !id || id === "new";
  const navigate = useNavigate();
  const moreMenuRef = useRef(null);

  const { permissionsLoaded, hasPermission } = usePermissions();
  const canEdit = isNew
    ? !permissionsLoaded || hasPermission("StockEntryType", "create")
    : !permissionsLoaded || hasPermission("StockEntryType", "write");

  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(isNew);
  const [menuOpen, setMenuOpen] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [name, setName] = useState("");
  const [purpose, setPurpose] = useState("Material Issue");

  useEffect(() => {
    const onClickOutside = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  useEffect(() => {
    if (isNew) return;
    let active = true;
    (async () => {
      try {
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        const res = await fetch(`${API_BASE_URL}/stock-entry-type/${id}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (!res.ok) {
          throw new Error("Stock Entry Type not found.");
        }
        const data = await res.json();
        if (active) {
          setName(data.name || "");
          setPurpose(data.purpose || "Material Issue");
          setIsDirty(false);
        }
      } catch (err) {
        if (active) setError(err.message || "Failed to load Stock Entry Type.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [id, isNew]);

  const handleSave = async (e) => {
    if (e?.preventDefault) e.preventDefault();
    setError("");
    setSuccess("");

    if (!name.trim()) {
      setError("Stock Entry Type Name is required.");
      return;
    }

    setSaving(true);
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const url = isNew
        ? `${API_BASE_URL}/stock-entry-type/`
        : `${API_BASE_URL}/stock-entry-type/${id}`;
      const method = isNew ? "POST" : "PUT";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ name: name.trim(), purpose }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.detail || "Failed to save Stock Entry Type.");
        return;
      }

      setIsDirty(false);
      setSuccess(isNew ? "Stock Entry Type created successfully." : "Stock Entry Type updated successfully.");
      if (isNew && data?.id) {
        navigate(`/stock-entry-types/${data.id}`, { replace: true });
      }
    } catch {
      setError("Network error while saving Stock Entry Type.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setMenuOpen(false);
    if (!window.confirm(`Delete Stock Entry Type "${name}"?`)) return;
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/stock-entry-type/${id}`, {
        method: "DELETE",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.detail || "Failed to delete Stock Entry Type.");
        return;
      }
      navigate("/stock-entry-types");
    } catch {
      setError("Network error while deleting Stock Entry Type.");
    }
  };

  if (loading) {
    return (
      <>
        <style>{css}</style>
        <div className="set-form-page" style={{ alignItems: "center", justifyContent: "center" }}>
          <span style={{ fontSize: 13, color: "var(--clp-text-secondary)" }}>
            Loading Stock Entry Type...
          </span>
        </div>
      </>
    );
  }

  return (
    <>
      <style>{css}</style>
      <div className="set-form-page">
        <header className="clp-header">
          <div className="clp-header-left">
            <button
              type="button"
              className="uiverse-back-btn"
              onClick={() => navigate("/stock-entry-types")}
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

            <div className="clp-title-row">
              <h1 className="clp-title">
                {isNew ? "New Stock Entry Type" : name || "Stock Entry Type"}
              </h1>
              <span className="clp-status-pill" style={{ borderRadius: "6px" }}>
                <span
                  className="clp-status-dot"
                  style={{
                    background: isDirty ? "#f59e0b" : "#10B981",
                    boxShadow: isDirty ? "none" : "0 0 8px #10B981",
                  }}
                />
                {isDirty ? "Not Saved" : "Saved"}
              </span>
            </div>
          </div>

          <div className="clp-header-actions">
            {!isNew && (
              <PermissionGuard doctype="StockEntryType" action="delete">
                <div style={{ position: "relative" }} ref={moreMenuRef}>
                  <button
                    type="button"
                    className="clp-more-menu-btn"
                    onClick={() => setMenuOpen((prev) => !prev)}
                    aria-label="More options"
                    title="More Options"
                  >
                    <MoreVertical size={14} />
                  </button>

                  {menuOpen && (
                    <div className="clp-more-dropdown-menu">
                      <div
                        role="button"
                        tabIndex={0}
                        className="clp-more-dropdown-item"
                        style={{ color: "#ef4444" }}
                        onClick={handleDelete}
                      >
                        <Trash2 size={14} />
                        <span>Delete</span>
                      </div>
                    </div>
                  )}
                </div>
              </PermissionGuard>
            )}

            <button
              type="button"
              className="clp-btn clp-btn-ghost"
              onClick={() => navigate("/stock-entry-types")}
            >
              Discard
            </button>

            <PermissionGuard doctype="StockEntryType" action={isNew ? "create" : "write"}>
              <button
                type="button"
                className="primary-btn-3d clp-save-btn-compact"
                onClick={handleSave}
                disabled={saving}
              >
                <div className="button-outer">
                  <div className="button-inner">
                    <span>
                      <CheckCircle2 size={13} strokeWidth={2.5} />
                      <span>{saving ? "Saving..." : "Save Stock Entry Type"}</span>
                    </span>
                  </div>
                </div>
              </button>
            </PermissionGuard>
          </div>
        </header>

        <div className="clp-workspace">
          <div className="clp-container">
            {error && (
              <div className="set-alert-box set-alert-error">
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <AlertCircle size={16} />
                  <span>{error}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setError("")}
                  style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", fontWeight: 700 }}
                >
                  ✕
                </button>
              </div>
            )}

            {success && (
              <div className="set-alert-box set-alert-success">
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <CheckCircle2 size={16} />
                  <span>{success}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setSuccess("")}
                  style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", fontWeight: 700 }}
                >
                  ✕
                </button>
              </div>
            )}

            <form onSubmit={handleSave}>
              <div className="clp-section-card">
                <div className="clp-section-header">
                  <div className="clp-section-header-left">
                    <div className="clp-section-number-badge">01</div>
                    <div className="clp-section-title-wrap">
                      <h2 className="clp-section-title">Primary Information</h2>
                      <p className="clp-section-desc">
                        Define the Stock Entry Type name and its stock movement purpose
                      </p>
                    </div>
                  </div>
                </div>

                <div className="clp-section-body">
                  <div className="clp-grid-2">
                    <div className="clp-form-group">
                      <label className="clp-label">
                        <span>
                          Stock Entry Type Name <span className="clp-required-star">*</span>
                        </span>
                      </label>
                      <input
                        type="text"
                        className="clp-input"
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          setIsDirty(true);
                        }}
                        placeholder="e.g. Material Issue, Material Transfer"
                        disabled={!canEdit}
                        required
                      />
                    </div>

                    <div className="clp-form-group">
                      <label className="clp-label">
                        <span>
                          Purpose <span className="clp-required-star">*</span>
                        </span>
                      </label>
                      <select
                        className="clp-input"
                        value={purpose}
                        onChange={(e) => {
                          setPurpose(e.target.value);
                          setIsDirty(true);
                        }}
                        disabled={!canEdit}
                      >
                        {PURPOSES.map((p) => (
                          <option key={p} value={p}>
                            {p}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
