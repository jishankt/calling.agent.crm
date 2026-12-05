import "../../styles/clp-theme.css";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Trash2,
  Plus,
  CheckCircle2,
  RefreshCw,
  ChevronUp,
  ChevronDown,
  List,
  AlertCircle
} from "lucide-react";
import { API_BASE_URL } from "../../config";

const detailCss = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=DM+Sans:wght@400;500;600;700&display=swap');

  .iad-container {
    width: 100%;
    height: calc(100vh - 64px);
    max-height: calc(100vh - 64px);
    display: flex;
    flex-direction: column;
    overflow: hidden;
    background: var(--clp-bg, #f8fafc);
    color: var(--clp-text-primary, #0f172a);
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    font-size: 13.5px;
  }

  .iad-container .clp-header {
    height: 48px !important;
    min-height: 48px !important;
    padding: 0 24px !important;
    border-bottom: 1px solid var(--clp-border, #e2e8f0);
    background: var(--clp-header-bg, #ffffff);
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
    z-index: 40;
    width: 100%;
    box-sizing: border-box;
  }

  .iad-container .clp-header-left {
    display: flex;
    align-items: center;
    gap: 16px;
    min-width: 0;
    flex: 1 1 auto;
  }

  .iad-container .uiverse-back-btn {
    position: relative;
    height: 28px !important;
    width: 98px !important;
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 7px !important;
    display: inline-flex;
    align-items: center;
    justify-content: flex-end;
    padding-right: 10px !important;
    cursor: pointer;
    outline: none;
    overflow: hidden;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
    transition: border-color 0.3s ease, box-shadow 0.3s ease;
    flex-shrink: 0;
    box-sizing: border-box;
  }

  .iad-container .uiverse-back-btn:hover {
    border-color: #2563eb;
    box-shadow: 0 2px 8px rgba(37, 99, 235, 0.2);
  }

  .iad-container .uiverse-back-btn .green-box {
    position: absolute;
    left: 2.5px !important;
    top: 2.5px !important;
    height: 21px !important;
    width: 21px !important;
    background: #2563eb;
    border-radius: 5px !important;
    display: flex;
    align-items: center;
    justify-content: flex-start;
    padding-left: 4.5px !important;
    transition: width 0.35s cubic-bezier(0.4, 0, 0.2, 1), background 0.3s ease;
    z-index: 10;
    box-sizing: border-box;
  }

  .iad-container .uiverse-back-btn:hover .green-box {
    width: calc(100% - 5px) !important;
  }

  .iad-container .uiverse-back-btn .back-arrow-icon {
    width: 11px !important;
    height: 11px !important;
    fill: #ffffff;
    flex-shrink: 0;
  }

  .iad-container .uiverse-back-btn .btn-label {
    font-size: 11px !important;
    font-weight: 600 !important;
    color: var(--clp-text-primary, #1e293b);
    z-index: 11;
    transition: color 0.3s ease;
    user-select: none;
    position: relative;
    pointer-events: none;
    padding-left: 20px !important;
    font-family: 'DM Sans', sans-serif !important;
  }

  .iad-container .uiverse-back-btn:hover .btn-label {
    color: #ffffff;
  }

  .iad-container .clp-title-row {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
    flex: 1 1 auto;
  }

  .iad-container .clp-title {
    font-size: 14.5px !important;
    font-weight: 700 !important;
    color: var(--clp-text-primary, #0f172a);
    letter-spacing: -0.01em;
    margin: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    font-family: 'DM Sans', sans-serif !important;
  }

  .iad-container .clp-status-pill {
    display: inline-flex;
    align-items: center;
    gap: 5px !important;
    padding: 2px 7px !important;
    border-radius: 6px !important;
    font-size: 9.5px !important;
    font-weight: 700 !important;
    background: #f1f5f9;
    color: #475569;
    border: 1px solid #e2e8f0;
    letter-spacing: 0.03em;
    text-transform: uppercase;
    flex-shrink: 0;
  }

  .iad-container .clp-status-dot {
    width: 5px !important;
    height: 5px !important;
    border-radius: 50%;
    flex-shrink: 0;
  }

  .iad-container .clp-header-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
  }

  .iad-delete-btn {
    height: 27px;
    padding: 0 10px;
    border-radius: 6px;
    border: 1px solid rgba(239, 68, 68, 0.35);
    background: rgba(239, 68, 68, 0.1);
    color: #ef4444;
    font-size: 11px;
    font-weight: 600;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    transition: all 0.15s ease;
  }

  .iad-delete-btn:hover {
    background: #ef4444;
    color: #ffffff;
    border-color: #ef4444;
  }

  .iad-container .primary-btn-3d {
    all: unset;
    cursor: pointer;
    position: relative;
    border-radius: 6px;
    background-color: rgba(0, 0, 0, 0.5);
    box-shadow: -0.1em -0.1em 0.1em -0.05em rgba(5, 5, 5, 0.18), 0.025em 0.025em 0.05em 0 rgba(5, 5, 5, 0.08);
    display: inline-block;
    flex-shrink: 0 !important;
    white-space: nowrap !important;
  }

  .iad-container .primary-btn-3d .button-inner,
  .iad-container .clp-save-btn-compact .button-inner {
    position: relative;
    z-index: 1;
    border-radius: inherit;
    padding: 0 11px !important;
    height: 27px !important;
    min-height: 27px !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    box-sizing: border-box !important;
    white-space: nowrap !important;
    overflow: clip;
    clip-path: inset(0 0 0 0 round 6px);
  }

  .iad-container .primary-btn-3d .button-inner span,
  .iad-container .clp-save-btn-compact .button-inner span {
    position: relative;
    z-index: 4;
    font-family: "Inter", sans-serif !important;
    letter-spacing: -0.01em;
    font-weight: 600 !important;
    font-size: 11px !important;
    color: #ffffff !important;
    display: flex !important;
    align-items: center !important;
    gap: 5px !important;
    white-space: nowrap !important;
  }

  .iad-container .modal-body-wrapper {
    display: flex;
    flex: 1;
    overflow: hidden;
    background: var(--clp-bg, #f8fafc);
  }

  .iad-container .modal-content-area {
    flex: 1;
    overflow-y: auto;
    padding: 20px 24px 40px !important;
    background: var(--clp-bg, #f8fafc);
    box-sizing: border-box;
  }

  .iad-container .form-section-card {
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 10px;
    padding: 0;
    margin-bottom: 16px;
    box-shadow: var(--clp-card-shadow, 0 1px 3px rgba(0, 0, 0, 0.05));
    overflow: visible;
  }

  .iad-container .section-title-wrapper {
    display: flex;
    align-items: center;
    gap: 8px !important;
    padding: 10px 18px;
    border-bottom: 1px solid var(--clp-border-subtle, #f1f5f9);
    background: var(--clp-card-header-bg, #f8fafc);
    border-radius: 9px 9px 0 0;
  }

  .iad-container .clp-section-title {
    font-family: 'DM Sans', sans-serif !important;
    font-size: 13.5px !important;
    font-weight: 700 !important;
    color: var(--clp-text-primary, #0f172a);
    margin: 0;
  }

  .iad-container .section-number {
    width: 22px !important;
    height: 22px !important;
    min-width: 22px !important;
    border-radius: 5px !important;
    background: var(--clp-primary-tint, #eff6ff);
    color: var(--clp-primary, #2563eb);
    font-size: 10.5px !important;
    font-weight: 700 !important;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    border: 1px solid var(--clp-primary-glow, rgba(37, 99, 235, 0.25));
    flex-shrink: 0;
  }

  .iad-container .section-body-content {
    padding: 13px 18px;
    background: var(--clp-card-bg, #ffffff);
    border-radius: 0 0 9px 9px;
    box-sizing: border-box;
    width: 100%;
  }

  .iad-container .two-col-grid {
    display: grid !important;
    grid-template-columns: 1fr 1fr !important;
    column-gap: 36px !important;
    row-gap: 16px !important;
    width: 100%;
    box-sizing: border-box;
  }

  .iad-container .form-group {
    display: flex;
    flex-direction: column;
    gap: 5px !important;
    margin-bottom: 0;
    width: 100%;
  }

  .iad-container .form-group label {
    font-size: 11.5px !important;
    font-weight: 600 !important;
    color: var(--clp-text-secondary, #475569);
    display: flex;
    align-items: center;
    gap: 3px !important;
  }

  .iad-container .required-star {
    color: #ef4444;
    font-size: 12px !important;
    font-weight: 700 !important;
    margin-left: 2px;
  }

  .iad-container .form-group input,
  .iad-container .form-group .searchable-input {
    height: 32px !important;
    padding: 0 10px !important;
    border: 1px solid var(--clp-input-border, #cbd5e1);
    border-radius: 7px !important;
    font-size: 12px !important;
    color: var(--clp-text-primary, #0f172a);
    background: var(--clp-input-bg, #ffffff);
    outline: none;
    width: 100%;
    box-sizing: border-box;
  }

  .iad-container .form-group textarea {
    min-height: 72px !important;
    background: var(--clp-input-bg, #ffffff);
    border: 1px solid var(--clp-input-border, #cbd5e1);
    border-radius: 7px !important;
    padding: 8px 10px !important;
    color: var(--clp-text-primary, #0f172a);
    font-size: 12px !important;
    outline: none;
    width: 100%;
    box-sizing: border-box;
    resize: vertical;
  }

  .iad-container .checkbox-wrapper {
    display: flex !important;
    align-items: center !important;
    gap: 7px !important;
    cursor: pointer;
    padding: 2px 0;
    font-weight: 600 !important;
    font-size: 12px !important;
    color: var(--clp-text-primary, #0f172a);
    user-select: none;
  }

  .iad-container .checkbox-wrapper input[type="checkbox"] {
    -webkit-appearance: none !important;
    appearance: none !important;
    position: relative !important;
    width: 32px !important;
    height: 17px !important;
    min-width: 32px !important;
    min-height: 17px !important;
    max-width: 32px !important;
    max-height: 17px !important;
    border-radius: 5px !important;
    background: #e2e8f0 !important;
    border: 1.2px solid #cbd5e1 !important;
    cursor: pointer !important;
    margin: 0 !important;
    padding: 0 !important;
    flex-shrink: 0 !important;
    transition: background 0.22s ease, border-color 0.22s ease !important;
  }

  .iad-container .checkbox-wrapper input[type="checkbox"]::before {
    content: "" !important;
    position: absolute !important;
    top: 1px !important;
    left: 1px !important;
    width: 13px !important;
    height: 13px !important;
    border-radius: 3.5px !important;
    background-color: #ffffff !important;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.18) !important;
    transition: transform 0.2s cubic-bezier(0.4, 0, 0.2, 1) !important;
  }

  .iad-container .checkbox-wrapper input[type="checkbox"]::after {
    content: "×" !important;
    position: absolute !important;
    right: 3.5px !important;
    top: 50% !important;
    transform: translateY(-50%) !important;
    color: #94a3b8 !important;
    font-size: 9.5px !important;
    font-weight: 700 !important;
    line-height: 1 !important;
    pointer-events: none !important;
  }

  .iad-container .checkbox-wrapper input[type="checkbox"]:checked {
    background: #16a34a !important;
    border-color: #15803d !important;
  }

  .iad-container .checkbox-wrapper input[type="checkbox"]:checked::before {
    transform: translateX(14.5px) !important;
  }

  .iad-container .checkbox-wrapper input[type="checkbox"]:checked::after {
    content: "✓" !important;
    left: 3.5px !important;
    right: auto !important;
    color: #ffffff !important;
    font-size: 9px !important;
    font-weight: 800 !important;
  }

  .iad-table-wrap {
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 8px;
    overflow: hidden;
    margin-top: 4px;
  }

  .iad-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 12px;
  }

  .iad-table th {
    background: var(--clp-card-header-bg, #f8fafc);
    color: var(--clp-text-secondary, #475569);
    font-weight: 600;
    font-size: 10.5px;
    text-transform: uppercase;
    letter-spacing: 0.02em;
    padding: 8px 12px;
    text-align: left;
    border-bottom: 1px solid var(--clp-border, #e2e8f0);
  }

  .iad-table td {
    padding: 6px 10px;
    border-bottom: 1px solid var(--clp-border-subtle, #f1f5f9);
    color: var(--clp-text-primary, #0f172a);
    vertical-align: middle;
  }

  .iad-table td .searchable-input {
    height: 30px !important;
    padding: 0 10px !important;
    border: 1px solid var(--clp-input-border, #cbd5e1);
    border-radius: 6px !important;
    font-size: 12px !important;
    color: var(--clp-text-primary, #0f172a);
    background: var(--clp-input-bg, #ffffff);
    width: 100%;
    box-sizing: border-box;
    outline: none;
  }

  .iad-add-row-btn {
    margin-top: 10px;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 28px;
    padding: 0 12px;
    border-radius: 6px;
    border: 1px dashed var(--clp-primary, #2563eb);
    background: transparent;
    color: var(--clp-primary, #2563eb);
    font-size: 11.5px;
    font-weight: 600;
    cursor: pointer;
  }

  .iad-del-btn {
    background: transparent;
    border: none;
    color: #ef4444;
    cursor: pointer;
    padding: 5px;
    border-radius: 6px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  .iad-empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 24px 16px;
    color: var(--clp-text-muted, #94a3b8);
    gap: 6px;
    font-size: 12px;
  }

  .iad-banner {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 14px;
    border-radius: 8px;
    font-size: 12.5px;
    margin-bottom: 14px;
  }

  .iad-banner-error {
    background: rgba(239, 68, 68, 0.1);
    border: 1px solid rgba(239, 68, 68, 0.3);
    color: #dc2626;
  }

  .iad-banner-success {
    background: rgba(16, 185, 129, 0.1);
    border: 1px solid rgba(16, 185, 129, 0.3);
    color: #059669;
  }

  @keyframes spin {
    to { transform: rotate(360deg); }
  }

  @media (max-width: 768px) {
    .iad-container .two-col-grid {
      grid-template-columns: 1fr !important;
    }
  }
`;

function CollapsibleSection({ number, title, children, defaultExpanded = true }) {
  const [expanded, setExpanded] = useState(defaultExpanded);

  return (
    <div className="form-section-card">
      <div
        className="section-title-wrapper"
        onClick={() => setExpanded(!expanded)}
        style={{ cursor: "pointer", userSelect: "none", display: "flex", alignItems: "center", justifyContent: "space-between" }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <div className="section-number">{number}</div>
          <h3 className="clp-section-title">{title}</h3>
        </div>
        <div style={{ display: "flex", alignItems: "center", color: "var(--clp-text-muted, #64748b)" }}>
          {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </div>
      </div>
      {expanded && (
        <div className="section-body-content">
          {children}
        </div>
      )}
    </div>
  );
}

export default function ItemAttributeDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    attribute_name: "",
    description: "",
    is_numeric: false,
    is_active: true,
    values: []
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [canWrite, setCanWrite] = useState(false);
  const [canDelete, setCanDelete] = useState(false);
  const [permissionsLoaded, setPermissionsLoaded] = useState(false);

  const token = localStorage.getItem("access_token") || localStorage.getItem("token");

  const fetchAttribute = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/item-attributes/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setFormData({
          attribute_name: data.attribute_name || "",
          description: data.description || "",
          is_numeric: Boolean(data.is_numeric),
          is_active: data.is_active !== false,
          values: (data.values || []).map((v) =>
            typeof v === "string"
              ? { value: v, abbreviation: "" }
              : { value: v.value || v.attribute_value || "", abbreviation: v.abbreviation || "" }
          )
        });
      } else {
        navigate("/item-attributes");
      }
    } catch (err) {
      console.error(err);
      setError("Failed to load attribute");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const checkPermissions = async () => {
      const accessToken = localStorage.getItem("access_token");
      if (!accessToken) {
        setPermissionsLoaded(true);
        return;
      }

      try {
        const decoded = JSON.parse(atob(accessToken.split(".")[1]));
        if (
          decoded.role === "super_admin" ||
          decoded.role === "Administrator" ||
          decoded.email === "admin@example.com"
        ) {
          setCanWrite(true);
          setCanDelete(true);
          setPermissionsLoaded(true);
          return;
        }

        const res = await fetch(`${API_BASE_URL}/role-permissions/${decoded.role}`, {
          headers: { Authorization: `Bearer ${accessToken}` }
        });

        if (res.ok) {
          const data = await res.json();
          const perm = data.permissions?.find((p) => p.doctype === "ItemAttribute");
          setCanWrite(perm?.can_write || false);
          setCanDelete(perm?.can_delete || false);
        } else {
          setCanWrite(false);
          setCanDelete(false);
        }
      } catch (err) {
        console.error("Permission check failed:", err);
        setCanWrite(false);
        setCanDelete(false);
      } finally {
        setPermissionsLoaded(true);
      }
    };

    checkPermissions();
  }, []);

  useEffect(() => {
    if (id) fetchAttribute();
  }, [id]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const addTableRow = () => {
    setFormData((prev) => ({
      ...prev,
      values: [...prev.values, { value: "", abbreviation: "" }]
    }));
  };

  const updateTableRow = (index, field, value) => {
    const updated = [...formData.values];
    updated[index] = { ...updated[index], [field]: value };
    setFormData((prev) => ({ ...prev, values: updated }));
  };

  const removeTableRow = (index) => {
    setFormData((prev) => ({
      ...prev,
      values: prev.values.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (saving || !canWrite) return;

    if (!formData.attribute_name.trim()) {
      setError("Attribute Name is required");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(`${API_BASE_URL}/item-attributes/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        setSuccess("Attribute updated successfully!");
        fetchAttribute();
      } else {
        const errData = await response.json();
        setError(errData.detail || "Failed to update attribute");
      }
    } catch (err) {
      console.error(err);
      setError("Error connecting to server");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`Are you sure you want to delete "${formData.attribute_name}"?`)) return;
    try {
      const res = await fetch(`${API_BASE_URL}/item-attributes/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        navigate("/item-attributes");
      } else {
        const err = await res.json();
        alert(err.detail || "Cannot delete this attribute");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const doctypeLabel = getDoctypeAlias("Item Attribute") || "Item Attribute";

  return (
    <>
      <style>{detailCss}</style>

      <div className="iad-container clp-page">
        {/* HEADER */}
        <div className="clp-header">
          <div className="clp-header-left">
            <button
              type="button"
              className="uiverse-back-btn"
              onClick={() => navigate("/item-attributes")}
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

            <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
              <div className="clp-title-row">
                <h1 className="clp-title">
                  {formData.attribute_name || `Edit ${doctypeLabel}`}
                </h1>
                <span className="clp-status-pill">
                  <span
                    className="clp-status-dot"
                    style={{ background: formData.is_active ? "#10b981" : "#94a3b8" }}
                  />
                  {formData.is_active ? "Active" : "Disabled"}
                </span>
              </div>
            </div>
          </div>

          <div className="clp-header-actions">
            {permissionsLoaded && canDelete && (
              <button type="button" className="iad-delete-btn" onClick={handleDelete}>
                <Trash2 size={13} />
                <span>Delete</span>
              </button>
            )}

            {permissionsLoaded && canWrite && (
              <button
                type="button"
                className="primary-btn-3d clp-save-btn-compact"
                onClick={handleSubmit}
                disabled={saving}
              >
                <span className="button-outer">
                  <span className="button-inner">
                    <span>
                      {saving ? (
                        <>
                          <RefreshCw size={13} style={{ animation: "spin 0.8s linear infinite" }} />
                          <span>Saving...</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 size={13} strokeWidth={2.5} />
                          <span>Save</span>
                        </>
                      )}
                    </span>
                  </span>
                </span>
              </button>
            )}
          </div>
        </div>

        {/* BODY */}
        <div className="modal-body-wrapper">
          <div className="modal-content-area">
            {loading ? (
              <div style={{ display: "flex", height: "300px", alignItems: "center", justifyContent: "center" }}>
                <RefreshCw size={24} style={{ animation: "spin 0.8s linear infinite", color: "var(--clp-primary, #2563eb)" }} />
              </div>
            ) : (
              <>
                {error && (
                  <div className="iad-banner iad-banner-error">
                    <AlertCircle size={18} />
                    <span>{error}</span>
                  </div>
                )}
                {success && (
                  <div className="iad-banner iad-banner-success">
                    <CheckCircle2 size={18} />
                    <span>{success}</span>
                  </div>
                )}

                <form onSubmit={handleSubmit}>
                  <CollapsibleSection number="01" title="Attribute Details" defaultExpanded={true}>
                    <div className="two-col-grid">
                      <div className="form-group">
                        <label>
                          Attribute Name <span className="required-star">*</span>
                        </label>
                        <input
                          type="text"
                          className="searchable-input"
                          required
                          disabled={!canWrite}
                          value={formData.attribute_name}
                          onChange={(e) => handleChange("attribute_name", e.target.value)}
                          placeholder="e.g., Color, Size, Material"
                        />
                      </div>

                      <div className="form-group" style={{ justifyContent: "flex-end" }}>
                        <div style={{ display: "flex", gap: "24px", alignItems: "center", minHeight: "32px" }}>
                          <label className="checkbox-wrapper">
                            <input
                              type="checkbox"
                              disabled={!canWrite}
                              checked={formData.is_numeric}
                              onChange={(e) => handleChange("is_numeric", e.target.checked)}
                            />
                            <span>Numeric Values</span>
                          </label>
                          <label className="checkbox-wrapper">
                            <input
                              type="checkbox"
                              disabled={!canWrite}
                              checked={!formData.is_active}
                              onChange={(e) => handleChange("is_active", !e.target.checked)}
                            />
                            <span>Disabled</span>
                          </label>
                        </div>
                      </div>
                    </div>

                    <div className="form-group" style={{ marginTop: "14px" }}>
                      <label>Description</label>
                      <textarea
                        rows="3"
                        disabled={!canWrite}
                        value={formData.description}
                        onChange={(e) => handleChange("description", e.target.value)}
                        placeholder="Brief description of this attribute..."
                      />
                    </div>
                  </CollapsibleSection>

                  <CollapsibleSection number="02" title="Item Attribute Values" defaultExpanded={true}>
                    <div className="iad-table-wrap">
                      <table className="iad-table">
                        <thead>
                          <tr>
                            <th style={{ width: "60px", textAlign: "center" }}>No.</th>
                            <th>
                              Attribute Value <span className="required-star">*</span>
                            </th>
                            <th>
                              Abbreviation <span className="required-star">*</span>
                            </th>
                            {canWrite && (
                              <th style={{ width: "70px", textAlign: "center" }}>Action</th>
                            )}
                          </tr>
                        </thead>
                        <tbody>
                          {formData.values.length > 0 ? (
                            formData.values.map((row, index) => (
                              <tr key={index}>
                                <td style={{ textAlign: "center", color: "var(--clp-text-muted, #64748b)" }}>
                                  {index + 1}
                                </td>
                                <td>
                                  <input
                                    type="text"
                                    className="searchable-input"
                                    disabled={!canWrite}
                                    value={row.value}
                                    onChange={(e) => updateTableRow(index, "value", e.target.value)}
                                    placeholder="Enter value"
                                  />
                                </td>
                                <td>
                                  <input
                                    type="text"
                                    className="searchable-input"
                                    disabled={!canWrite}
                                    value={row.abbreviation}
                                    onChange={(e) => updateTableRow(index, "abbreviation", e.target.value)}
                                    placeholder="Enter abbreviation"
                                  />
                                </td>
                                {canWrite && (
                                  <td style={{ textAlign: "center" }}>
                                    <button
                                      type="button"
                                      className="iad-del-btn"
                                      onClick={() => removeTableRow(index)}
                                      title="Remove row"
                                    >
                                      <Trash2 size={15} />
                                    </button>
                                  </td>
                                )}
                              </tr>
                            ))
                          ) : (
                            <tr>
                              <td colSpan={canWrite ? 4 : 3}>
                                <div className="iad-empty-state">
                                  <List size={20} />
                                  <span>No attribute values configured.</span>
                                </div>
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                    {canWrite && (
                      <button type="button" className="iad-add-row-btn" onClick={addTableRow}>
                        <Plus size={14} /> Add Row
                      </button>
                    )}
                  </CollapsibleSection>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}