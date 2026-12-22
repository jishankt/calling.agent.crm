import "../../styles/clp-theme.css";
import React, { useEffect, useState, useRef } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import {
  CheckCircle2,
  AlertCircle,
  MoreVertical,
  Trash2,
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import PermissionGuard from "../PermissionGuard";
import { usePermissions } from "../../hooks/usePermissions";
import SearchableSelect from "../common/SearchableSelect";

const css = `
  .sco-form-page {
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
  .sco-form-page .clp-header {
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
  .sco-form-page .clp-header-left {
    display: flex;
    align-items: center;
    gap: 12px;
    min-width: 0;
  }
  .sco-form-page .clp-workspace {
    flex: 1;
    overflow-y: auto;
    padding: 16px 24px 32px;
    box-sizing: border-box;
    width: 100%;
  }
  .sco-form-page .clp-container {
    width: 100%;
    max-width: 100%;
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  .sco-form-page .clp-section-card {
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 12px;
    overflow: visible;
  }
  .sco-form-page .clp-section-header {
    padding: 16px 20px;
    border-bottom: 1px solid var(--clp-border, #e2e8f0);
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .sco-form-page .clp-section-body {
    padding: 20px;
  }
  .sco-form-page .clp-grid-2 {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 18px 24px;
  }
  @media (max-width: 768px) {
    .sco-form-page .clp-grid-2 {
      grid-template-columns: 1fr;
    }
  }
  .sco-alert-box {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 10px 14px;
    border-radius: 8px;
    font-size: 12.5px;
    font-weight: 500;
  }
  .sco-alert-error {
    background: #fef2f2;
    border: 1px solid #fecaca;
    color: #b91c1c;
  }
  .sco-alert-success {
    background: #ecfdf5;
    border: 1px solid #a7f3d0;
    color: #047857;
  }
`;

export default function SubcontractingOrderForm() {
  const { id } = useParams();
  const isNew = !id || id === "new";
  const navigate = useNavigate();
  const location = useLocation();
  const moreMenuRef = useRef(null);

  const { permissionsLoaded, hasPermission } = usePermissions();
  const canEdit = isNew
    ? !permissionsLoaded || hasPermission("SubcontractingOrder", "create")
    : !permissionsLoaded || hasPermission("SubcontractingOrder", "write");

  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(isNew);
  const [menuOpen, setMenuOpen] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [name, setName] = useState("");
  const [supplier, setSupplier] = useState("");
  const [orderStatus, setOrderStatus] = useState("Draft");
  const [suppliersList, setSuppliersList] = useState([]);

  useEffect(() => {
    const onClickOutside = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const fetchSuppliers = () => {
    const token = localStorage.getItem("access_token") || localStorage.getItem("token");
    fetch(`${API_BASE_URL}/suppliers/`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        const list = Array.isArray(data) ? data : Array.isArray(data?.data) ? data.data : [];
        setSuppliersList(list);
      })
      .catch(() => {});
  };

  useEffect(() => {
    const draftKey = `subcontractingOrderDraft_${id || "new"}`;
    const savedDraft = sessionStorage.getItem(draftKey);
    if (savedDraft) {
      try {
        const parsed = JSON.parse(savedDraft);
        if (parsed.name !== undefined) setName(parsed.name);
        if (parsed.supplier !== undefined) setSupplier(parsed.supplier);
        if (parsed.orderStatus !== undefined) setOrderStatus(parsed.orderStatus);
        setIsDirty(true);
      } catch {
        // ignore invalid draft
      }
      sessionStorage.removeItem(draftKey);
    }

    const newlyCreatedSupplier = sessionStorage.getItem("newlyCreatedSupplier");
    if (newlyCreatedSupplier) {
      sessionStorage.removeItem("newlyCreatedSupplier");
      setSupplier(newlyCreatedSupplier);
      setIsDirty(true);
    }

    fetchSuppliers();
  }, [id, location.key]);

  useEffect(() => {
    if (isNew) return;
    let active = true;
    (async () => {
      try {
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        const res = await fetch(`${API_BASE_URL}/subcontracting-orders/${id}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (!res.ok) {
          throw new Error("Subcontracting Order not found.");
        }
        const data = await res.json();
        if (active) {
          const newlyCreated = sessionStorage.getItem("newlyCreatedSupplier");
          setName(prev => prev || data.name || "");
          setSupplier(prev => newlyCreated || prev || data.supplier || "");
          setOrderStatus(prev => (prev && prev !== "Draft" ? prev : data.status || "Draft"));
        }
      } catch (err) {
        if (active) setError(err.message || "Failed to load Subcontracting Order.");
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
      setError("Subcontracting Order ID/Name is required.");
      return;
    }

    setSaving(true);
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const url = isNew
        ? `${API_BASE_URL}/subcontracting-orders`
        : `${API_BASE_URL}/subcontracting-orders/${id}`;
      const method = isNew ? "POST" : "PUT";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          name: name.trim(),
          supplier: supplier || null,
          status: orderStatus || "Draft",
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.detail || "Failed to save Subcontracting Order.");
        return;
      }

      setIsDirty(false);
      setSuccess(isNew ? "Subcontracting Order created successfully." : "Subcontracting Order updated successfully.");
      if (isNew && data?.id) {
        navigate(`/subcontracting-orders/${data.id}`, { replace: true });
      }
    } catch {
      setError("Network error while saving Subcontracting Order.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setMenuOpen(false);
    if (!window.confirm(`Delete Subcontracting Order "${name}"?`)) return;
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/subcontracting-orders/${id}`, {
        method: "DELETE",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.detail || "Failed to delete Subcontracting Order.");
        return;
      }
      navigate("/subcontracting-orders");
    } catch {
      setError("Network error while deleting Subcontracting Order.");
    }
  };

  const supplierOptions = suppliersList
    .map((s) => {
      const label = s.supplier_name || s.name || "";
      return { value: label, label };
    })
    .filter((o) => o.value);

  if (loading) {
    return (
      <>
        <style>{css}</style>
        <div className="sco-form-page" style={{ alignItems: "center", justifyContent: "center" }}>
          <span style={{ fontSize: 13, color: "var(--clp-text-secondary)" }}>
            Loading Subcontracting Order...
          </span>
        </div>
      </>
    );
  }

  return (
    <>
      <style>{css}</style>
      <div className="sco-form-page">
        <header className="clp-header">
          <div className="clp-header-left">
            <button
              type="button"
              className="uiverse-back-btn"
              onClick={() => navigate("/subcontracting-orders")}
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
                {isNew ? "New Subcontracting Order" : name || "Subcontracting Order"}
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
              <PermissionGuard doctype="SubcontractingOrder" action="delete">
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
              onClick={() => navigate("/subcontracting-orders")}
            >
              Discard
            </button>

            <PermissionGuard doctype="SubcontractingOrder" action={isNew ? "create" : "write"}>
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
                      <span>{saving ? "Saving..." : "Save Order"}</span>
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
              <div className="sco-alert-box sco-alert-error">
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
              <div className="sco-alert-box sco-alert-success">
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
                        Subcontracting Order identifier, supplier, and status
                      </p>
                    </div>
                  </div>
                </div>

                <div className="clp-section-body">
                  <div className="clp-grid-2">
                    <div className="clp-form-group">
                      <label className="clp-label">
                        <span>
                          Subcontracting Order ID/Name <span className="clp-required-star">*</span>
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
                        placeholder="e.g. SCO-2026-001"
                        disabled={!canEdit}
                        required
                      />
                    </div>

                    <div className="clp-form-group">
                      <label className="clp-label">
                        <span>Supplier</span>
                      </label>
                      <SearchableSelect
                        value={supplier}
                        onChange={(val) => {
                          setSupplier(val || "");
                          setIsDirty(true);
                        }}
                        options={supplierOptions}
                        placeholder="Select Supplier..."
                        disabled={!canEdit}
                        onCreateNew={() => {
                          try {
                            sessionStorage.setItem(
                              `subcontractingOrderDraft_${id || "new"}`,
                              JSON.stringify({ name, supplier, orderStatus })
                            );
                          } catch {
                            // ignore storage errors
                          }
                          navigate("/create-supplier", {
                            state: { returnTo: location.pathname, returnUrl: location.pathname },
                          });
                        }}
                        createNewText="+ Create a new Supplier"
                        className="clp-input"
                      />
                    </div>

                    <div className="clp-form-group">
                      <label className="clp-label">
                        <span>Status</span>
                      </label>
                      <select
                        className="clp-input"
                        value={orderStatus}
                        onChange={(e) => {
                          setOrderStatus(e.target.value);
                          setIsDirty(true);
                        }}
                        disabled={!canEdit}
                      >
                        <option value="Draft">Draft</option>
                        <option value="Submitted">Submitted</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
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
