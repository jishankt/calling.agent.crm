import "../../styles/clp-theme.css";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  AlertCircle,
  CheckCircle2,
  Trash2,
  Plus,
  ChevronUp,
  ChevronDown,
  List,
  RefreshCw,
} from "lucide-react";
import { API_BASE_URL } from "../../config";

const INITIAL_FORM = {
  attribute_name: "",
  description: "",
  is_numeric: false,
  is_active: true,
  values: []
};

const modalCss = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=DM+Sans:wght@400;500;600;700&display=swap');

  .iam-modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(15, 23, 42, 0.45);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 100005;
    backdrop-filter: blur(4px);
    animation: iamFadeIn 0.25s ease-out;
  }

  @keyframes iamFadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }

  .iam-modal-container {
    background: var(--clp-bg, #f8fafc);
    color: var(--clp-text-primary, #0f172a);
    width: 100vw;
    height: 100%;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    font-size: 13.5px;
    position: relative;
    animation: iamSlideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1);
  }

  @keyframes iamSlideUp {
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
  }

  .iam-modal-container .clp-header {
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
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.02);
    width: 100%;
    box-sizing: border-box;
  }

  .iam-modal-container .clp-header-left {
    display: flex;
    align-items: center;
    gap: 16px;
    min-width: 0;
    flex: 1 1 auto;
  }

  .iam-modal-container .uiverse-back-btn {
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

  .iam-modal-container .uiverse-back-btn:hover {
    border-color: #2563eb;
    box-shadow: 0 2px 8px rgba(37, 99, 235, 0.2);
  }

  .iam-modal-container .uiverse-back-btn .green-box {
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

  .iam-modal-container .uiverse-back-btn:hover .green-box {
    width: calc(100% - 5px) !important;
    background: #2563eb;
  }

  .iam-modal-container .uiverse-back-btn .back-arrow-icon {
    width: 11px !important;
    height: 11px !important;
    fill: #ffffff;
    stroke: none;
    flex-shrink: 0;
  }

  .iam-modal-container .uiverse-back-btn .btn-label {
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

  .iam-modal-container .uiverse-back-btn:hover .btn-label {
    color: #ffffff;
  }

  .iam-modal-container .clp-title-row {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
    flex: 1 1 auto;
  }

  .iam-modal-container .clp-title {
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

  .iam-modal-container .clp-status-pill {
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

  .iam-modal-container .clp-status-dot {
    width: 5px !important;
    height: 5px !important;
    border-radius: 50%;
    background: #94a3b8;
    flex-shrink: 0;
  }

  .iam-modal-container .clp-header-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
  }

  .iam-modal-container .primary-btn-3d {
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

  .iam-modal-container .primary-btn-3d .button-inner,
  .iam-modal-container .clp-save-btn-compact .button-inner {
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

  .iam-modal-container .primary-btn-3d .button-inner span,
  .iam-modal-container .clp-save-btn-compact .button-inner span {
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

  .iam-modal-container .modal-body-wrapper {
    display: flex;
    flex: 1;
    overflow: hidden;
    background: var(--clp-bg, #f8fafc);
  }

  .iam-modal-container .modal-content-area {
    flex: 1;
    overflow-y: auto;
    padding: 20px 24px 40px !important;
    background: var(--clp-bg, #f8fafc);
    box-sizing: border-box;
  }

  .iam-modal-container .modal-content-area::-webkit-scrollbar {
    width: 6px;
  }
  .iam-modal-container .modal-content-area::-webkit-scrollbar-thumb {
    background: var(--clp-border, #cbd5e1);
    border-radius: 3px;
  }

  .iam-modal-container .form-section-card {
    background: var(--clp-card-bg, #ffffff);
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 10px;
    padding: 0;
    margin-bottom: 16px;
    box-shadow: var(--clp-card-shadow, 0 1px 3px rgba(0, 0, 0, 0.05));
    overflow: visible;
  }

  .iam-modal-container .section-title-wrapper {
    display: flex;
    align-items: center;
    gap: 8px !important;
    padding: 10px 18px;
    border-bottom: 1px solid var(--clp-border-subtle, #f1f5f9);
    background: var(--clp-card-header-bg, #f8fafc);
    border-radius: 9px 9px 0 0;
    margin-bottom: 0;
  }

  .iam-modal-container .clp-section-title-wrap {
    display: flex;
    flex-direction: column;
    gap: 1px;
    min-width: 0;
  }

  .iam-modal-container .clp-section-title {
    font-family: 'DM Sans', sans-serif !important;
    font-size: 13.5px !important;
    font-weight: 700 !important;
    color: var(--clp-text-primary, #0f172a);
    margin: 0;
    letter-spacing: -0.01em;
  }

  .iam-modal-container .section-number {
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
    font-family: 'DM Sans', sans-serif !important;
  }

  .iam-modal-container .section-body-content {
    padding: 13px 18px;
    background: var(--clp-card-bg, #ffffff);
    border-radius: 0 0 9px 9px;
    box-sizing: border-box;
    width: 100%;
  }

  .iam-modal-container .two-col-grid {
    display: grid !important;
    grid-template-columns: 1fr 1fr !important;
    column-gap: 36px !important;
    row-gap: 16px !important;
    width: 100%;
    box-sizing: border-box;
  }

  .iam-modal-container .form-group {
    display: flex;
    flex-direction: column;
    gap: 5px !important;
    margin-bottom: 0;
    width: 100%;
  }

  .iam-modal-container .form-group label {
    font-size: 11.5px !important;
    font-weight: 600 !important;
    color: var(--clp-text-secondary, #475569);
    display: flex;
    align-items: center;
    gap: 3px !important;
    font-family: inherit !important;
  }

  .iam-modal-container .required-star {
    color: #ef4444;
    font-size: 12px !important;
    font-weight: 700 !important;
    margin-left: 2px;
  }

  .iam-modal-container .form-group input,
  .iam-modal-container .form-group .searchable-input {
    height: 32px !important;
    padding: 0 10px !important;
    border: 1px solid var(--clp-input-border, #cbd5e1);
    border-radius: 7px !important;
    font-size: 12px !important;
    font-family: inherit !important;
    color: var(--clp-text-primary, #0f172a);
    background: var(--clp-input-bg, #ffffff);
    transition: all 0.15s ease;
    outline: none;
    width: 100%;
    box-sizing: border-box;
  }

  .iam-modal-container .form-group textarea {
    min-height: 72px !important;
    background: var(--clp-input-bg, #ffffff);
    border: 1px solid var(--clp-input-border, #cbd5e1);
    border-radius: 7px !important;
    padding: 8px 10px !important;
    color: var(--clp-text-primary, #0f172a);
    font-size: 12px !important;
    font-family: inherit !important;
    outline: none;
    width: 100%;
    box-sizing: border-box;
    resize: vertical;
  }

  .iam-modal-container .form-group input:hover,
  .iam-modal-container .form-group textarea:hover,
  .iam-modal-container .form-group .searchable-input:hover {
    border-color: var(--clp-input-hover, #94a3b8);
  }

  .iam-modal-container .form-group input:focus,
  .iam-modal-container .form-group textarea:focus,
  .iam-modal-container .form-group .searchable-input:focus {
    border-color: var(--clp-border-focus, #2563eb);
    box-shadow: 0 0 0 3px var(--clp-input-focus-ring, rgba(37, 99, 235, 0.18));
    background: var(--clp-input-bg, #ffffff);
  }

  .iam-modal-container .checkbox-wrapper {
    display: flex !important;
    align-items: center !important;
    gap: 7px !important;
    cursor: pointer;
    padding: 2px 0;
    font-weight: 600 !important;
    font-size: 12px !important;
    color: var(--clp-text-primary, #0f172a);
    font-family: inherit !important;
    user-select: none;
  }

  .iam-modal-container .checkbox-wrapper input[type="checkbox"] {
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
    transition: background 0.22s ease, border-color 0.22s ease, box-shadow 0.22s ease !important;
    box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.05) !important;
    box-sizing: border-box !important;
    display: inline-block !important;
    vertical-align: middle !important;
  }

  .iam-modal-container .checkbox-wrapper input[type="checkbox"]::before {
    content: "" !important;
    position: absolute !important;
    top: 1px !important;
    left: 1px !important;
    transform: translateX(0) !important;
    width: 13px !important;
    height: 13px !important;
    border-radius: 3.5px !important;
    background-color: #ffffff !important;
    background-image: linear-gradient(
      90deg,
      transparent 3px,
      #cbd5e1 3px,
      #cbd5e1 4px,
      transparent 4px,
      transparent 5.5px,
      #cbd5e1 5.5px,
      #cbd5e1 6.5px,
      transparent 6.5px,
      transparent 8px,
      #cbd5e1 8px,
      #cbd5e1 9px,
      transparent 9px
    ) !important;
    background-size: 100% 6px !important;
    background-repeat: no-repeat !important;
    background-position: center !important;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.18), 0 0.5px 1px rgba(0, 0, 0, 0.08) !important;
    transition: transform 0.2s cubic-bezier(0.4, 0, 0.2, 1) !important;
  }

  .iam-modal-container .checkbox-wrapper input[type="checkbox"]::after {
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

  .iam-modal-container .checkbox-wrapper input[type="checkbox"]:checked {
    background: #16a34a !important;
    border-color: #15803d !important;
    box-shadow: 0 1.5px 5px rgba(22, 163, 74, 0.28) !important;
  }

  .iam-modal-container .checkbox-wrapper input[type="checkbox"]:checked::before {
    transform: translateX(14.5px) !important;
  }

  .iam-modal-container .checkbox-wrapper input[type="checkbox"]:checked::after {
    content: "✓" !important;
    left: 3.5px !important;
    right: auto !important;
    color: #ffffff !important;
    font-size: 9px !important;
    font-weight: 800 !important;
  }

  .iam-table-wrap {
    border: 1px solid var(--clp-border, #e2e8f0);
    border-radius: 8px;
    overflow: hidden;
    margin-top: 4px;
  }

  .iam-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 12px;
  }

  .iam-table th {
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

  .iam-table td {
    padding: 6px 10px;
    border-bottom: 1px solid var(--clp-border-subtle, #f1f5f9);
    color: var(--clp-text-primary, #0f172a);
    vertical-align: middle;
  }

  .iam-table td .searchable-input {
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

  .iam-table td .searchable-input:focus {
    border-color: var(--clp-border-focus, #2563eb);
    box-shadow: 0 0 0 2px var(--clp-input-focus-ring, rgba(37, 99, 235, 0.15));
  }

  .iam-table tr:last-child td {
    border-bottom: none;
  }

  .iam-add-row-btn {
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
    transition: all 0.15s ease;
  }

  .iam-add-row-btn:hover {
    background: rgba(37, 99, 235, 0.08);
  }

  .iam-del-btn {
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

  .iam-del-btn:hover {
    background: rgba(239, 68, 68, 0.1);
  }

  .iam-empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 24px 16px;
    color: var(--clp-text-muted, #94a3b8);
    gap: 6px;
    font-size: 12px;
  }

  .iam-banner {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 14px;
    border-radius: 8px;
    font-size: 12.5px;
    margin-bottom: 14px;
  }

  .iam-banner-error {
    background: rgba(239, 68, 68, 0.1);
    border: 1px solid rgba(239, 68, 68, 0.3);
    color: #dc2626;
  }

  .iam-banner-success {
    background: rgba(16, 185, 129, 0.1);
    border: 1px solid rgba(16, 185, 129, 0.3);
    color: #059669;
  }

  .iam-banner-close {
    margin-left: auto;
    background: none;
    border: none;
    cursor: pointer;
    color: inherit;
    font-size: 16px;
    line-height: 1;
  }

  @keyframes spin {
    to { transform: rotate(360deg); }
  }

  @media (max-width: 768px) {
    .iam-modal-container .two-col-grid {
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
          <div className="clp-section-title-wrap">
            <h3 className="clp-section-title">{title}</h3>
          </div>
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

export default function ItemAttributeModal({ isOpen, onClose, onSuccess, initialData, isEditing }) {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const token = localStorage.getItem('access_token') || localStorage.getItem('token');

  useEffect(() => {
    if (isOpen) {
      if (initialData && isEditing) {
        setFormData({
          attribute_name: initialData.attribute_name || "",
          description: initialData.description || "",
          is_numeric: initialData.is_numeric || false,
          is_active: initialData.is_active !== false,
          values: (initialData.values || []).map(v => typeof v === 'string' ? { value: v, abbreviation: '' } : v)
        });
      } else {
        setFormData(INITIAL_FORM);
      }
      setError("");
      setSuccess("");
    }
  }, [isOpen, initialData, isEditing]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (loading) return;
    setLoading(true);
    setError("");
    setSuccess("");

    if (!formData.attribute_name.trim()) {
      setError("Attribute Name is required");
      setLoading(false);
      return;
    }

    try {
      const url = isEditing
        ? `${API_BASE_URL}/item-attributes/${initialData.id}`
        : `${API_BASE_URL}/item-attributes/`;
      const method = isEditing ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        const result = await response.json();
        const savedResult = {
          ...(result && typeof result === 'object' ? result : {}),
          attribute_name: result?.attribute_name || result?.data?.attribute_name || result?.name || formData.attribute_name
        };
        setSuccess(isEditing ? "Attribute updated successfully!" : "Attribute created successfully!");
        setTimeout(() => {
          onSuccess && onSuccess(savedResult);
          onClose && onClose();
        }, 500);
      } else {
        const errData = await response.json();
        let errMsg = "Failed to save attribute";
        if (errData.detail) {
          if (Array.isArray(errData.detail)) {
            errMsg = errData.detail.map(d => `${d.loc ? d.loc.join('.') : 'Field'}: ${d.msg}`).join(', ');
          } else if (typeof errData.detail === 'string') {
            errMsg = errData.detail;
          } else {
            errMsg = JSON.stringify(errData.detail);
          }
        }
        setError(errMsg);
      }
    } catch (err) {
      console.error("Error:", err);
      setError("Error connecting to server");
    } finally {
      setLoading(false);
    }
  };

  const addTableRow = () => {
    setFormData(prev => ({
      ...prev,
      values: [...prev.values, { value: '', abbreviation: '' }]
    }));
  };

  const updateTableRow = (index, field, value) => {
    const updatedValues = [...formData.values];
    updatedValues[index] = { ...updatedValues[index], [field]: value };
    setFormData(prev => ({ ...prev, values: updatedValues }));
  };

  const removeTableRow = (index) => {
    const updatedValues = formData.values.filter((_, i) => i !== index);
    setFormData(prev => ({ ...prev, values: updatedValues }));
  };

  if (!isOpen) return null;

  const doctypeLabel = getDoctypeAlias('Item Attribute') || 'Item Attribute';

  return createPortal(
    <>
      <style>{modalCss}</style>

      <div className="iam-modal-overlay" onClick={onClose}>
        <div className="iam-modal-container clp-page" onClick={e => e.stopPropagation()}>
          {/* HEADER */}
          <div className="clp-header">
            <div className="clp-header-left">
              <button
                type="button"
                className="uiverse-back-btn"
                onClick={onClose}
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

              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                <div className="clp-title-row">
                  <h1 className="clp-title">
                    {isEditing ? `Edit ${doctypeLabel}` : `New ${doctypeLabel}`}
                  </h1>
                  <span className="clp-status-pill">
                    <span className="clp-status-dot" />
                    {isEditing ? "Editing" : "Not Saved"}
                  </span>
                </div>
              </div>
            </div>

            <div className="clp-header-actions">
              <button
                type="button"
                className="primary-btn-3d clp-save-btn-compact"
                onClick={handleSubmit}
                disabled={loading}
              >
                <span className="button-outer">
                  <span className="button-inner">
                    <span>
                      {loading ? (
                        <>
                          <RefreshCw size={13} style={{ animation: 'spin 0.8s linear infinite' }} />
                          <span>Saving...</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 size={13} strokeWidth={2.5} />
                          <span>{isEditing ? "Update Attribute" : "Save Attribute"}</span>
                        </>
                      )}
                    </span>
                  </span>
                </span>
              </button>
            </div>
          </div>

          {/* BODY */}
          <div className="modal-body-wrapper">
            <div className="modal-content-area">
              {error && (
                <div className="iam-banner iam-banner-error">
                  <AlertCircle size={18} />
                  <span>{error}</span>
                  <button type="button" className="iam-banner-close" onClick={() => setError('')}>×</button>
                </div>
              )}
              {success && (
                <div className="iam-banner iam-banner-success">
                  <CheckCircle2 size={18} />
                  <span>{success}</span>
                  <button type="button" className="iam-banner-close" onClick={() => setSuccess('')}>×</button>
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
                        value={formData.attribute_name}
                        onChange={e => handleChange("attribute_name", e.target.value)}
                        placeholder="e.g., Color, Size, Material"
                      />
                    </div>

                    <div className="form-group" style={{ justifyContent: 'flex-end' }}>
                      <div style={{ display: 'flex', gap: '24px', alignItems: 'center', minHeight: '32px' }}>
                        <label className="checkbox-wrapper">
                          <input
                            type="checkbox"
                            checked={formData.is_numeric}
                            onChange={e => handleChange("is_numeric", e.target.checked)}
                          />
                          <span>Numeric Values</span>
                        </label>
                        <label className="checkbox-wrapper">
                          <input
                            type="checkbox"
                            checked={!formData.is_active}
                            onChange={e => handleChange("is_active", !e.target.checked)}
                          />
                          <span>Disabled</span>
                        </label>
                      </div>
                    </div>
                  </div>

                  <div className="form-group" style={{ marginTop: '14px' }}>
                    <label>Description</label>
                    <textarea
                      rows="3"
                      value={formData.description}
                      onChange={e => handleChange("description", e.target.value)}
                      placeholder="Brief description of this attribute..."
                    />
                  </div>
                </CollapsibleSection>

                <CollapsibleSection number="02" title="Item Attribute Values" defaultExpanded={true}>
                  <div className="iam-table-wrap">
                    <table className="iam-table">
                      <thead>
                        <tr>
                          <th style={{ width: '60px', textAlign: 'center' }}>No.</th>
                          <th>Attribute Value <span className="required-star">*</span></th>
                          <th>Abbreviation <span className="required-star">*</span></th>
                          <th style={{ width: '70px', textAlign: 'center' }}>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {formData.values.length > 0 ? (
                          formData.values.map((row, index) => (
                            <tr key={index}>
                              <td style={{ textAlign: 'center', color: 'var(--clp-text-muted, #64748b)' }}>{index + 1}</td>
                              <td>
                                <input
                                  type="text"
                                  className="searchable-input"
                                  value={row.value}
                                  onChange={e => updateTableRow(index, 'value', e.target.value)}
                                  placeholder="Enter value"
                                />
                              </td>
                              <td>
                                <input
                                  type="text"
                                  className="searchable-input"
                                  value={row.abbreviation}
                                  onChange={e => updateTableRow(index, 'abbreviation', e.target.value)}
                                  placeholder="Enter abbreviation"
                                />
                              </td>
                              <td style={{ textAlign: 'center' }}>
                                <button
                                  type="button"
                                  className="iam-del-btn"
                                  onClick={() => removeTableRow(index)}
                                  title="Remove row"
                                >
                                  <Trash2 size={15} />
                                </button>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan="4">
                              <div className="iam-empty-state">
                                <List size={20} />
                                <span>No attribute values added yet.</span>
                              </div>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                  <button type="button" className="iam-add-row-btn" onClick={addTableRow}>
                    <Plus size={14} /> Add Row
                  </button>
                </CollapsibleSection>
              </form>
            </div>
          </div>
        </div>
      </div>
    </>,
    document.body
  );
}