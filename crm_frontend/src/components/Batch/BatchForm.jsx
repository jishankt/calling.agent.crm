import "../../styles/clp-theme.css";
import React, { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  CheckCircle2,
  AlertCircle,
  MoreVertical,
  Trash2,
  Check,
  Layers,
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import PermissionGuard from "../PermissionGuard";
import { usePermissions } from "../../hooks/usePermissions";
import ToggleSwitch from "../common/ToggleSwitch";

const REFERENCE_DOCTYPES = [
  "",
  "Purchase Receipt",
  "Stock Entry",
  "Stock Reconciliation",
  "Work Order",
  "Subcontracting Order",
];

const css = `
  .batch-detail-page {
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

  .batch-detail-page .clp-header {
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
    width: 100%;
    box-sizing: border-box;
  }

  .batch-detail-page .clp-header-left {
    display: flex;
    align-items: center;
    gap: 12px;
    min-width: 0;
  }

  .batch-detail-page .uiverse-back-btn {
    position: relative;
    height: 32px;
    width: 104px;
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-input-border, #cbd5e1);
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
  .batch-detail-page .uiverse-back-btn:hover {
    border-color: #2563eb;
    box-shadow: 0 3px 10px rgba(37, 99, 235, 0.25);
  }
  .batch-detail-page .uiverse-back-btn .green-box {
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
    transition: width 0.4s cubic-bezier(0.4, 0, 0.2, 1);
    z-index: 10;
  }
  .batch-detail-page .uiverse-back-btn:hover .green-box {
    width: calc(100% - 6px);
  }
  .batch-detail-page .uiverse-back-btn .back-arrow-icon {
    width: 13px;
    height: 13px;
    flex-shrink: 0;
  }
  .batch-detail-page .uiverse-back-btn .btn-label {
    font-size: 11.5px;
    font-weight: 600;
    color: var(--clp-text-primary, #0f172a);
    z-index: 11;
    transition: color 0.3s ease;
    user-select: none;
    pointer-events: none;
    padding-left: 24px;
  }
  .batch-detail-page .uiverse-back-btn:hover .btn-label {
    color: #ffffff;
  }

  .batch-detail-page .clp-title-row {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
    min-width: 0;
  }
  .batch-detail-page .clp-title {
    font-size: 16px;
    font-weight: 700;
    color: var(--clp-text-primary, #0f172a);
    margin: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .batch-detail-page .clp-status-pill {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 10.5px;
    font-weight: 600;
    padding: 2px 9px;
    border-radius: 4px !important;
    background: var(--clp-card-subtle, #f8fafc);
    color: var(--clp-text-secondary, #475569);
    border: 1px solid var(--clp-border, #e2e8f0);
    letter-spacing: 0.02em;
    white-space: nowrap;
  }
  .batch-detail-page .clp-status-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
  }
  .batch-detail-page .clp-header-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
  }

  .batch-detail-page .primary-btn-3d {
    all: unset;
    cursor: pointer;
    position: relative;
    border-radius: 4px !important;
    background-color: rgba(0, 0, 0, 0.75);
    display: inline-block;
    flex-shrink: 0;
    white-space: nowrap;
  }
  .batch-detail-page .primary-btn-3d .button-outer {
    position: relative;
    z-index: 1;
    border-radius: inherit;
  }
  .batch-detail-page .primary-btn-3d .button-inner {
    padding: 0 14px !important;
    height: 30px !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    border-radius: inherit;
    background-image: linear-gradient(135deg, #2563eb, #1d4ed8);
    color: #ffffff;
    font-size: 12px;
    font-weight: 700;
  }
  .batch-detail-page .primary-btn-3d .button-inner span {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }

  .batch-detail-page .clp-workspace {
    flex: 1;
    overflow-y: auto;
    padding: 18px 24px 36px;
    box-sizing: border-box;
    width: 100%;
  }
  .batch-detail-page .clp-container {
    width: 100%;
    max-width: 100%;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
  .batch-detail-page .clp-section-card {
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 12px;
    overflow: hidden;
  }
  .batch-detail-page .clp-section-header {
    padding: 14px 20px;
    border-bottom: 1px solid var(--clp-border, #e2e8f0);
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .batch-detail-page .clp-section-header-left {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .batch-detail-page .clp-section-number-badge {
    width: 28px;
    height: 28px;
    border-radius: 8px;
    background: #eff6ff;
    color: #2563eb;
    font-size: 12px;
    font-weight: 800;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .batch-detail-page .clp-section-title {
    margin: 0;
    font-size: 14px;
    font-weight: 700;
    color: var(--clp-text-primary, #0f172a);
  }
  .batch-detail-page .clp-section-desc {
    margin: 2px 0 0;
    font-size: 12px;
    color: var(--clp-text-secondary, #64748b);
  }
  .batch-detail-page .clp-section-body {
    padding: 20px;
  }
  .batch-detail-page .clp-grid-2 {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 18px 24px;
  }
  @media (max-width: 768px) {
    .batch-detail-page .clp-grid-2 {
      grid-template-columns: 1fr;
    }
  }
  .batch-detail-page .clp-form-group {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .batch-detail-page .clp-required-star {
    color: #ef4444;
    margin-left: 3px;
  }
  .batch-detail-page .clp-alert-box {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 14px;
    border-radius: 8px;
    font-size: 12.5px;
    font-weight: 500;
  }
  .batch-detail-page .clp-alert-error {
    background: #fef2f2;
    border: 1px solid #fecaca;
    color: #b91c1c;
  }
  .batch-detail-page .clp-alert-success {
    background: #ecfdf5;
    border: 1px solid #a7f3d0;
    color: #047857;
  }
  .batch-detail-page .batch-bal-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 13px;
  }
  .batch-detail-page .batch-bal-table th {
    text-align: left;
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: #64748b;
    padding: 10px 16px;
    border-bottom: 1px solid var(--clp-border, #e2e8f0);
  }
  .batch-detail-page .batch-bal-table td {
    padding: 10px 16px;
    border-bottom: 1px solid var(--clp-border, #f1f5f9);
  }
`;

const formatQty = (val) => {
  const num = Number(val || 0);
  return Number.isFinite(num)
    ? num.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : "0.00";
};

export default function BatchForm() {
  const { id } = useParams();
  const isNew = !id || id === "new";
  const navigate = useNavigate();
  const { canWrite } = usePermissions();

  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(isNew);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  const [items, setItems] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [companies, setCompanies] = useState([]);

  const [formData, setFormData] = useState({
    batch_id: "",
    item_code: "",
    item_name: "",
    stock_uom: "",
    manufacturing_date: "",
    expiry_date: "",
    disabled: false,
    use_batchwise_valuation: false,
    company: "",
    supplier: "",
    supplier_batch_no: "",
    reference_doctype: "",
    reference_name: "",
    produced_qty: 0,
    description: "",
    batch_qty: 0,
    warehouse_balances: [],
  });

  useEffect(() => {
    const onOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("access_token") || localStorage.getItem("token");
    const headers = token ? { Authorization: `Bearer ${token}` } : {};

    fetch(`${API_BASE_URL}/items/`, { headers })
      .then((r) => (r.ok ? r.json() : []))
      .then((d) => setItems(Array.isArray(d) ? d : Array.isArray(d?.data) ? d.data : []))
      .catch(() => {});

    fetch(`${API_BASE_URL}/suppliers/`, { headers })
      .then((r) => (r.ok ? r.json() : []))
      .then((d) => setSuppliers(Array.isArray(d) ? d : Array.isArray(d?.data) ? d.data : []))
      .catch(() => {});

    fetch(`${API_BASE_URL}/companies/`, { headers })
      .then((r) => (r.ok ? r.json() : []))
      .then((d) => {
        const list = Array.isArray(d) ? d : Array.isArray(d?.data) ? d.data : [];
        setCompanies(list);
        if (isNew && list.length === 1) {
          const onlyName = list[0].company_name || list[0].name || "";
          setFormData((prev) => (prev.company ? prev : { ...prev, company: onlyName }));
        }
      })
      .catch(() => {});
  }, [isNew]);

  useEffect(() => {
    if (isNew) {
      setLoading(false);
      return;
    }
    const fetchBatch = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        const res = await fetch(`${API_BASE_URL}/batches/${id}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (!res.ok) {
          setErrorMsg("Batch not found.");
          return;
        }
        const data = await res.json();
        setFormData({
          batch_id: data.batch_id || "",
          item_code: data.item_code || "",
          item_name: data.item_name || "",
          stock_uom: data.stock_uom || "",
          manufacturing_date: data.manufacturing_date || "",
          expiry_date: data.expiry_date || "",
          disabled: Boolean(data.disabled),
          use_batchwise_valuation: Boolean(data.use_batchwise_valuation),
          company: data.company || "",
          supplier: data.supplier || "",
          supplier_batch_no: data.supplier_batch_no || "",
          reference_doctype: data.reference_doctype || "",
          reference_name: data.reference_name || "",
          produced_qty: data.produced_qty ?? 0,
          description: data.description || "",
          batch_qty: data.batch_qty ?? 0,
          warehouse_balances: Array.isArray(data.warehouse_balances) ? data.warehouse_balances : [],
        });
        setIsDirty(false);
      } catch {
        setErrorMsg("Failed to load Batch details.");
      } finally {
        setLoading(false);
      }
    };
    fetchBatch();
  }, [id, isNew]);

  const updateField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setIsDirty(true);
    setErrorMsg("");
    setSuccessMsg("");
  };

  const handleItemChange = (code) => {
    const matched = items.find((it) => it.item_code === code);
    setFormData((prev) => ({
      ...prev,
      item_code: code,
      item_name: matched?.item_name || "",
      stock_uom: matched?.stock_uom_name || matched?.stock_uom || matched?.uom || prev.stock_uom || "",
    }));
    setIsDirty(true);
    setErrorMsg("");
    setSuccessMsg("");
  };

  const handleSave = async () => {
    if (!formData.batch_id.trim()) {
      setErrorMsg("Batch ID is required.");
      return;
    }
    if (!formData.item_code.trim()) {
      setErrorMsg("Item is required.");
      return;
    }
    setSaving(true);
    setErrorMsg("");
    setSuccessMsg("");
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const payload = {
        batch_id: formData.batch_id.trim(),
        item_code: formData.item_code.trim(),
        item_name: formData.item_name || null,
        stock_uom: formData.stock_uom || null,
        manufacturing_date: formData.manufacturing_date || null,
        expiry_date: formData.expiry_date || null,
        disabled: Boolean(formData.disabled),
        use_batchwise_valuation: Boolean(formData.use_batchwise_valuation),
        company: formData.company || null,
        supplier: formData.supplier || null,
        supplier_batch_no: formData.supplier_batch_no || null,
        reference_doctype: formData.reference_doctype || null,
        reference_name: formData.reference_name || null,
        produced_qty: Number(formData.produced_qty || 0),
        description: formData.description || null,
      };
      const url = isNew ? `${API_BASE_URL}/batches/` : `${API_BASE_URL}/batches/${id}`;
      const method = isNew ? "POST" : "PUT";
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(data.detail || "Failed to save Batch.");
        return;
      }
      setIsDirty(false);
      setSuccessMsg(isNew ? "Batch created successfully." : "Batch updated successfully.");
      if (isNew && data.id) {
        navigate(`/batches/${data.id}`, { replace: true });
      }
    } catch {
      setErrorMsg("Network error while saving Batch.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (isNew) return;
    if (!window.confirm(`Delete batch "${formData.batch_id}"?`)) return;
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/batches/${id}`, {
        method: "DELETE",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.ok) {
        navigate("/batches");
      } else {
        setErrorMsg("Failed to delete Batch.");
      }
    } catch {
      setErrorMsg("Network error while deleting Batch.");
    }
  };

  const readOnly = !isNew && !canWrite("Batch");

  const getStatusInfo = () => {
    if (isDirty) return { label: "Not Saved", dot: "#f59e0b" };
    if (formData.disabled) return { label: "Disabled", dot: "#94a3b8" };
    if (formData.expiry_date && formData.expiry_date < new Date().toISOString().slice(0, 10)) {
      return { label: "Expired", dot: "#f59e0b" };
    }
    return { label: "Active", dot: "#10B981" };
  };

  const st = getStatusInfo();

  return (
    <>
      <style>{css}</style>
      <div className="batch-detail-page">
        {/* ── 1. COMPACT 48px TOP HEADER ── */}
        <header className="clp-header">
          <div className="clp-header-left">
            <button
              type="button"
              className="uiverse-back-btn"
              onClick={() => navigate("/batches")}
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
                {isNew ? "New Batch" : formData.batch_id || "Batch"}
              </h1>
              <span className="clp-status-pill">
                <span
                  className="clp-status-dot"
                  style={{ background: st.dot, boxShadow: `0 0 8px ${st.dot}` }}
                />
                {st.label}
              </span>
              {formData.item_code && (
                <span className="clp-status-pill" style={{ color: "#2563eb" }}>
                  <Layers size={12} style={{ marginRight: 2 }} />
                  {formData.item_code}
                </span>
              )}
            </div>
          </div>

          <div className="clp-header-actions">
            {!isNew && (
              <div style={{ position: "relative" }} ref={menuRef}>
                <button
                  type="button"
                  className="clp-btn clp-btn-secondary"
                  style={{ width: "30px", height: "30px", padding: 0, borderRadius: "6px", justifyContent: "center" }}
                  onClick={() => setMenuOpen((p) => !p)}
                >
                  <MoreVertical size={15} />
                </button>
                {menuOpen && (
                  <div
                    style={{
                      position: "absolute",
                      right: 0,
                      top: "100%",
                      marginTop: "6px",
                      background: "var(--clp-card-bg, #ffffff)",
                      border: "1px solid var(--clp-border, #e2e8f0)",
                      borderRadius: "6px",
                      boxShadow: "0 10px 25px rgba(0,0,0,0.12)",
                      minWidth: "160px",
                      padding: "4px",
                      zIndex: 50,
                    }}
                  >
                    <PermissionGuard doctype="Batch" action="delete">
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          handleDelete();
                        }}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "8px",
                          width: "100%",
                          padding: "8px 12px",
                          background: "none",
                          border: "none",
                          borderRadius: "4px",
                          color: "#dc2626",
                          fontSize: "12.5px",
                          cursor: "pointer",
                        }}
                      >
                        <Trash2 size={13} />
                        Delete Batch
                      </button>
                    </PermissionGuard>
                  </div>
                )}
              </div>
            )}

            {!readOnly && (
              <button
                type="button"
                className="primary-btn-3d"
                disabled={saving || loading}
                onClick={handleSave}
              >
                <span className="button-outer">
                  <span className="button-inner">
                    <span>
                      <Check size={13} strokeWidth={2.5} />
                      <span>{saving ? "Saving..." : "Save Batch"}</span>
                    </span>
                  </span>
                </span>
              </button>
            )}
          </div>
        </header>

        {/* ── 2. MAIN WORKSPACE ── */}
        <div className="clp-workspace">
          <div className="clp-container">
            {errorMsg && (
              <div className="clp-alert-box clp-alert-error">
                <AlertCircle size={16} />
                <span>{errorMsg}</span>
              </div>
            )}
            {successMsg && (
              <div className="clp-alert-box clp-alert-success">
                <CheckCircle2 size={16} />
                <span>{successMsg}</span>
              </div>
            )}

            {loading ? (
              <div className="clp-section-card" style={{ padding: "40px", textAlign: "center" }}>
                Loading Batch details...
              </div>
            ) : (
              <>
                {/* SECTION 01: Primary Information */}
                <div className="clp-section-card">
                  <div className="clp-section-header">
                    <div className="clp-section-header-left">
                      <div className="clp-section-number-badge">01</div>
                      <div>
                        <h2 className="clp-section-title">Primary Information</h2>
                        <p className="clp-section-desc">
                          Batch identifier, linked item, unit of measure, and valuation flags
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="clp-section-body">
                    <div className="clp-grid-2">
                      <div className="clp-form-group">
                        <label className="clp-label">
                          Batch ID <span className="clp-required-star">*</span>
                        </label>
                        <input
                          type="text"
                          className="clp-input"
                          value={formData.batch_id}
                          disabled={readOnly}
                          placeholder="e.g. BATCH-2026-001"
                          onChange={(e) => updateField("batch_id", e.target.value)}
                        />
                      </div>

                      <div className="clp-form-group">
                        <label className="clp-label">
                          Item <span className="clp-required-star">*</span>
                        </label>
                        <select
                          className="clp-input"
                          value={formData.item_code}
                          disabled={readOnly}
                          onChange={(e) => handleItemChange(e.target.value)}
                        >
                          <option value="">Select Item...</option>
                          {items.map((it) => (
                            <option key={it.item_code} value={it.item_code}>
                              {it.item_code} — {it.item_name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="clp-form-group">
                        <label className="clp-label">Item Name</label>
                        <input
                          type="text"
                          className="clp-input"
                          value={formData.item_name}
                          readOnly
                          placeholder="Auto-filled from Item"
                        />
                      </div>

                      <div className="clp-form-group">
                        <label className="clp-label">Stock UOM</label>
                        <input
                          type="text"
                          className="clp-input"
                          value={formData.stock_uom}
                          disabled={readOnly}
                          placeholder="e.g. Nos, Kg, Box"
                          onChange={(e) => updateField("stock_uom", e.target.value)}
                        />
                      </div>

                      <div className="clp-form-group">
                        <ToggleSwitch
                          checked={formData.disabled}
                          disabled={readOnly}
                          onChange={(val) => updateField("disabled", val)}
                          label="Disabled"
                          description="Prevent using this batch in new transactions"
                        />
                      </div>

                      <div className="clp-form-group">
                        <ToggleSwitch
                          checked={formData.use_batchwise_valuation}
                          disabled={readOnly}
                          onChange={(val) => updateField("use_batchwise_valuation", val)}
                          label="Use Batch-wise Valuation"
                          description="Track valuation rate separately for this batch"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* SECTION 02: Manufacturing & Expiry */}
                <div className="clp-section-card">
                  <div className="clp-section-header">
                    <div className="clp-section-header-left">
                      <div className="clp-section-number-badge">02</div>
                      <div>
                        <h2 className="clp-section-title">Manufacturing &amp; Expiry</h2>
                        <p className="clp-section-desc">
                          Shelf-life dates, available batch quantity, and production quantity
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="clp-section-body">
                    <div className="clp-grid-2">
                      <div className="clp-form-group">
                        <label className="clp-label">Manufacturing Date</label>
                        <input
                          type="date"
                          className="clp-input"
                          value={formData.manufacturing_date}
                          disabled={readOnly}
                          onChange={(e) => updateField("manufacturing_date", e.target.value)}
                        />
                      </div>

                      <div className="clp-form-group">
                        <label className="clp-label">Expiry Date</label>
                        <input
                          type="date"
                          className="clp-input"
                          value={formData.expiry_date}
                          disabled={readOnly}
                          onChange={(e) => updateField("expiry_date", e.target.value)}
                        />
                      </div>

                      <div className="clp-form-group">
                        <label className="clp-label">Batch Qty (Available)</label>
                        <input
                          type="text"
                          className="clp-input"
                          style={{ textAlign: "right", fontVariantNumeric: "tabular-nums" }}
                          value={formatQty(formData.batch_qty)}
                          readOnly
                        />
                      </div>

                      <div className="clp-form-group">
                        <label className="clp-label">Qty to Produce / Produced Qty</label>
                        <input
                          type="number"
                          step="0.01"
                          className="clp-input"
                          style={{ textAlign: "right" }}
                          value={formData.produced_qty}
                          disabled={readOnly}
                          onChange={(e) => updateField("produced_qty", e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* SECTION 03: Supplier & Source Reference */}
                <div className="clp-section-card">
                  <div className="clp-section-header">
                    <div className="clp-section-header-left">
                      <div className="clp-section-number-badge">03</div>
                      <div>
                        <h2 className="clp-section-title">Supplier &amp; Source Reference</h2>
                        <p className="clp-section-desc">
                          Company ownership, supplier batch details, and originating document
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="clp-section-body">
                    <div className="clp-grid-2">
                      <div className="clp-form-group">
                        <label className="clp-label">Company</label>
                        <select
                          className="clp-input"
                          value={formData.company}
                          disabled={readOnly}
                          onChange={(e) => updateField("company", e.target.value)}
                        >
                          <option value="">Select Company...</option>
                          {companies.map((c) => {
                            const cname = c.company_name || c.name;
                            return (
                              <option key={c.id || cname} value={cname}>
                                {cname}
                              </option>
                            );
                          })}
                        </select>
                      </div>

                      <div className="clp-form-group">
                        <label className="clp-label">Supplier</label>
                        <select
                          className="clp-input"
                          value={formData.supplier}
                          disabled={readOnly}
                          onChange={(e) => updateField("supplier", e.target.value)}
                        >
                          <option value="">Select Supplier...</option>
                          {suppliers.map((s) => {
                            const sname = s.supplier_name || s.name;
                            return (
                              <option key={s.id || sname} value={sname}>
                                {sname}
                              </option>
                            );
                          })}
                        </select>
                      </div>

                      <div className="clp-form-group">
                        <label className="clp-label">Supplier Batch No</label>
                        <input
                          type="text"
                          className="clp-input"
                          value={formData.supplier_batch_no}
                          disabled={readOnly}
                          placeholder="Vendor lot / batch number"
                          onChange={(e) => updateField("supplier_batch_no", e.target.value)}
                        />
                      </div>

                      <div className="clp-form-group">
                        <label className="clp-label">Reference DocType</label>
                        <select
                          className="clp-input"
                          value={formData.reference_doctype}
                          disabled={readOnly}
                          onChange={(e) => updateField("reference_doctype", e.target.value)}
                        >
                          {REFERENCE_DOCTYPES.map((dt) => (
                            <option key={dt || "none"} value={dt}>
                              {dt || "Select Reference DocType..."}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="clp-form-group">
                        <label className="clp-label">Reference Name</label>
                        <input
                          type="text"
                          className="clp-input"
                          value={formData.reference_name}
                          disabled={readOnly}
                          placeholder="e.g. PR-2026-0001"
                          onChange={(e) => updateField("reference_name", e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* SECTION 04: Batch Description */}
                <div className="clp-section-card">
                  <div className="clp-section-header">
                    <div className="clp-section-header-left">
                      <div className="clp-section-number-badge">04</div>
                      <div>
                        <h2 className="clp-section-title">Batch Description</h2>
                        <p className="clp-section-desc">
                          Quality notes, storage instructions, or remarks for this batch
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="clp-section-body">
                    <textarea
                      className="clp-input"
                      rows={3}
                      style={{ height: "auto", padding: "10px 12px" }}
                      value={formData.description}
                      disabled={readOnly}
                      placeholder="Additional notes about this batch..."
                      onChange={(e) => updateField("description", e.target.value)}
                    />
                  </div>
                </div>

                {/* SECTION 05: Warehouse-wise Stock Balance */}
                {!isNew && (
                  <div className="clp-section-card">
                    <div className="clp-section-header">
                      <div className="clp-section-header-left">
                        <div className="clp-section-number-badge">05</div>
                        <div>
                          <h2 className="clp-section-title">Warehouse-wise Batch Balance</h2>
                          <p className="clp-section-desc">
                            Current stock quantities held per warehouse for this batch
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="clp-section-body" style={{ padding: 0 }}>
                      {formData.warehouse_balances.length === 0 ? (
                        <div style={{ padding: "20px", fontSize: "13px", color: "#64748b" }}>
                          No warehouse stock recorded for this batch yet.
                        </div>
                      ) : (
                        <table className="batch-bal-table">
                          <thead>
                            <tr>
                              <th>Warehouse</th>
                              <th style={{ textAlign: "right" }}>Available Qty</th>
                            </tr>
                          </thead>
                          <tbody>
                            {formData.warehouse_balances.map((wb) => (
                              <tr key={wb.warehouse}>
                                <td>{wb.warehouse}</td>
                                <td style={{ textAlign: "right", fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>
                                  {formatQty(wb.actual_qty)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      )}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
