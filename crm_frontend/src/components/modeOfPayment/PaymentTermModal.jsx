import "../../styles/clp-theme.css";
import { useState, useEffect } from "react";
import {
  Calendar,
  Percent,
  DollarSign,
  AlertCircle,
  CheckCircle,
  Tag
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import ToggleSwitch from "../common/ToggleSwitch";

const INITIAL_FORM = {
  term_name: "",
  due_date_based_on: "Day(s) after invoice date",
  credit_days: 0,
  discount_type: "Percentage",
  discount: 0,
  description: "",
  is_active: true
};

export default function PaymentTermModal({ isOpen, onClose, initialData, isEditing }) {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const token = localStorage.getItem('access_token') || localStorage.getItem('token');

  useEffect(() => {
    if (isOpen) {
      if (initialData && isEditing) {
        setFormData({
          term_name: initialData.term_name || "",
          due_date_based_on: initialData.due_date_based_on || "Day(s) after invoice date",
          credit_days: initialData.credit_days || 0,
          discount_type: initialData.discount_type || "Percentage",
          discount: initialData.discount_value || initialData.discount || 0,
          description: initialData.description || "",
          is_active: initialData.is_active !== undefined ? initialData.is_active : true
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
    setLoading(true);
    setError("");
    setSuccess("");

    if (!formData.term_name.trim()) {
      setError("Payment term name is required");
      setLoading(false);
      return;
    }

    if (formData.credit_days < 0) {
      setError("Credit days cannot be negative");
      setLoading(false);
      return;
    }

    if (formData.discount_type === "Percentage" && formData.discount > 100) {
      setError("Discount percentage cannot exceed 100%");
      setLoading(false);
      return;
    }

    try {
      const url = isEditing
        ? `${API_BASE_URL}/payment-terms/${initialData.id}`
        : `${API_BASE_URL}/payment-terms`;

      const method = isEditing ? "PUT" : "POST";

      const payload = {
        term_name: formData.term_name,
        due_date_based_on: formData.due_date_based_on,
        credit_days: parseInt(formData.credit_days) || 0,
        discount_type: formData.discount_type,
        discount_value: parseFloat(formData.discount) || 0,
        description: formData.description,
        is_active: formData.is_active
      };

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        const responseData = await response.json();
        if (!isEditing && responseData) {
          const termName = responseData.term_name || responseData.name || responseData.id;
          if (termName) {
            sessionStorage.setItem('newlyCreatedPaymentTerm', String(termName));
          }
        }
        setSuccess(isEditing ? "Payment term updated successfully!" : "Payment term created successfully!");
        setTimeout(() => {
          onClose(responseData.id);
        }, 500);
      } else {
        const errorData = await response.json();
        setError(errorData.detail || "Failed to save payment term");
      }
    } catch (err) {
      console.error(err);
      setError("Error connecting to server");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const dueDateOptions = [
    { value: "Day(s) after invoice date", label: "Day(s) after invoice date", description: "Due date calculated from invoice date" },
    { value: "Day(s) after the end of the invoice month", label: "Day(s) after the end of the invoice month", description: "Due date calculated from month end" },
    { value: "Month(s) after the end of the invoice month", label: "Month(s) after the end of the invoice month", description: "Due date calculated in months from month end" }
  ];

  const discountTypeOptions = [
    { value: "Percentage", label: "Percentage (%)", icon: Percent },
    { value: "Amount", label: "Fixed Amount", icon: DollarSign }
  ];

  return (
    <>
      <style>{`
        .pt-modal-overlay {
          position: fixed;
          top: 64px;
          left: 0;
          right: 0;
          bottom: 0;
          z-index: 900;
          background: var(--pl-bg, #f8fafc);
          overflow-y: auto;
        }
        .pl-form-shell {
          --pl-bg: #f8fafc;
          --pl-header-bg: #ffffff;
          --pl-header-border: #e2e8f0;
          --pl-card-bg: #ffffff;
          --pl-card-border: #e2e8f0;
          --pl-card-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
          --pl-card-title-color: #0f172a;
          --pl-text: #0f172a;
          --pl-text-muted: #64748b;
          --pl-field-label: #475569;
          --pl-input-bg: #ffffff;
          --pl-input-border: #cbd5e1;
          --pl-input-text: #0f172a;
          background: var(--pl-bg);
          min-height: calc(100vh - 64px);
          display: flex;
          flex-direction: column;
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          color: var(--pl-text);
          font-size: 13.5px;
        }
        html[data-theme="dark"] .pl-form-shell,
        [data-theme="dark"] .pl-form-shell {
          --pl-bg: #0b0f19;
          --pl-header-bg: #111726;
          --pl-header-border: #1e293b;
          --pl-card-bg: #111726;
          --pl-card-border: #1e293b;
          --pl-card-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
          --pl-card-title-color: #ffffff;
          --pl-text: #f1f5f9;
          --pl-text-muted: #94a3b8;
          --pl-field-label: #94a3b8;
          --pl-input-bg: #0b0e17;
          --pl-input-border: #263445;
          --pl-input-text: #ffffff;
        }
        .pl-form-shell .clp-header {
          height: 48px !important;
          min-height: 48px !important;
          position: sticky;
          top: 0;
          z-index: 100;
          background: var(--pl-header-bg);
          border-bottom: 1px solid var(--pl-header-border);
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 20px;
          gap: 12px;
        }
        .pl-header-left { display: flex; align-items: center; gap: 14px; min-width: 0; }
        .pl-title { font-size: 14.5px; font-weight: 700; color: var(--pl-card-title-color); margin: 0; }
        .pl-body { flex: 1; padding: 16px 20px 32px; width: 100%; }
        .pl-layout { display: block; width: 100%; }
        .clp-section-stack { display: flex; flex-direction: column; gap: 14px; }
        .pl-form-shell .clp-section-card { background: var(--pl-card-bg); border: 1px solid var(--pl-card-border); border-radius: 10px; box-shadow: var(--pl-card-shadow); overflow: hidden; }
        .pl-form-shell .clp-section-header { padding: 12px 18px; border-bottom: 1px solid var(--pl-card-border); display: flex; align-items: center; }
        .pl-form-shell .clp-section-header-left { display: flex; align-items: center; gap: 10px; }
        .pl-form-shell .clp-section-number-badge { display: inline-flex; align-items: center; justify-content: center; width: 24px; height: 24px; border-radius: 6px; background: rgba(37, 99, 235, 0.1); color: #2563eb; font-size: 11px; font-weight: 700; font-family: 'JetBrains Mono', monospace; }
        .pl-section-title { font-size: 13.5px; font-weight: 700; color: var(--pl-card-title-color); margin: 0; }
        .pl-form-shell .clp-section-body { padding: 18px; }
        .pt-grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px 20px; }
        .pt-field-group { display: flex; flex-direction: column; gap: 5px; }
        .pt-field-label { font-size: 12px; font-weight: 600; color: var(--pl-field-label); }
        .pl-input, .pl-textarea { width: 100%; padding: 7px 10px; border: 1px solid var(--pl-input-border); border-radius: 6px; font-size: 13px; color: var(--pl-input-text); background: var(--pl-input-bg); outline: none; font-family: inherit; }
        .pl-input { height: 34px; }
        .pl-input:focus, .pl-textarea:focus { border-color: #2563eb; }
        .pt-help { font-size: 11.5px; color: var(--pl-text-muted); margin-top: 2px; }
        .ls-panel { background: var(--pl-card-bg); border: 1px solid var(--pl-card-border); border-radius: 10px; box-shadow: var(--pl-card-shadow); overflow: hidden; }
        .ls-panel-head { padding: 12px 14px; border-bottom: 1px solid var(--pl-card-border); display: flex; align-items: center; justify-content: space-between; }
        .ls-panel-title-wrap { display: flex; align-items: center; gap: 8px; }
        .ls-panel-icon { width: 24px; height: 24px; border-radius: 6px; background: rgba(37, 99, 235, 0.1); color: #2563eb; display: flex; align-items: center; justify-content: center; }
        .ls-panel-heading { font-size: 11px; font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase; color: var(--pl-card-title-color); }
        .ls-body-inner { padding: 12px 14px; display: flex; flex-direction: column; gap: 8px; }
        .ls-kv { display: flex; justify-content: space-between; align-items: center; font-size: 12px; }
        .ls-k { color: var(--pl-text-muted); }
        .ls-v { color: var(--pl-text); font-weight: 600; }
        @media (max-width: 1024px) { .pl-layout { grid-template-columns: 1fr; } }
        @media (max-width: 768px) { .pt-grid-2 { grid-template-columns: 1fr; } }
      `}</style>

      <div className="pt-modal-overlay" onClick={(e) => e.stopPropagation()}>
        <div className="pl-form-shell">
          <div className="clp-header">
            <div className="pl-header-left">
              <button
                type="button"
                className="uiverse-back-btn"
                onClick={() => onClose()}
                title="Go Back"
              >
                <div className="green-box">
                  <svg className="back-arrow-icon" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M19 12H5M12 19l-7-7 7-7" />
                  </svg>
                </div>
                <span className="btn-label">Go Back</span>
              </button>

              <h1 className="pl-title">{isEditing ? "Edit Payment Term" : "New Payment Term"}</h1>
              <div className="clp-status-pill">
                <div className="clp-status-dot not-saved" />
                {isEditing ? "Editing" : "Not Saved"}
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <button
                type="button"
                className="primary-btn-3d clp-save-btn-compact"
                onClick={handleSubmit}
                disabled={loading}
              >
                <div className="button-outer">
                  <div className="button-inner">
                    <span>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 11, height: 11 }} strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      {loading ? "Saving..." : "Save"}
                    </span>
                  </div>
                </div>
              </button>
            </div>
          </div>

          <div className="pl-body">
            {error && (
              <div style={{ marginBottom: 14, padding: "10px 14px", borderRadius: 8, background: "rgba(239,68,68,0.12)", border: "1px solid rgba(239,68,68,0.3)", color: "#dc2626", fontSize: 13, display: "flex", alignItems: "center", gap: 8 }}>
                <AlertCircle size={16} /> {error}
              </div>
            )}
            {success && (
              <div style={{ marginBottom: 14, padding: "10px 14px", borderRadius: 8, background: "rgba(16,185,129,0.12)", border: "1px solid rgba(16,185,129,0.3)", color: "#059669", fontSize: 13, display: "flex", alignItems: "center", gap: 8 }}>
                <CheckCircle size={16} /> {success}
              </div>
            )}

            <div className="pl-layout">
              <div className="clp-section-stack">
                {/* 01 Basic Information */}
                <div className="clp-section-card">
                  <div className="clp-section-header">
                    <div className="clp-section-header-left">
                      <div className="clp-section-number-badge">01</div>
                      <h3 className="pl-section-title">Basic Information</h3>
                    </div>
                  </div>
                  <div className="clp-section-body">
                    <div className="pt-grid-2">
                      <div className="pt-field-group">
                        <label className="pt-field-label">Payment Term Name <span style={{ color: "#ef4444" }}>*</span></label>
                        <input
                          type="text"
                          className="pl-input"
                          value={formData.term_name}
                          onChange={e => handleChange("term_name", e.target.value)}
                          placeholder="e.g., Net 30, Cash on Delivery"
                        />
                      </div>

                      <div className="pt-field-group">
                        <label className="pt-field-label">Status</label>
                        <ToggleSwitch
                          id="pt-modal-active"
                          checked={Boolean(formData.is_active)}
                          onChange={(e) => handleChange("is_active", e.target.checked)}
                          label={formData.is_active ? "Active" : "Inactive"}
                        />
                      </div>

                      <div className="pt-field-group" style={{ gridColumn: "1 / -1" }}>
                        <label className="pt-field-label">Description</label>
                        <textarea
                          className="pl-textarea"
                          rows="3"
                          value={formData.description}
                          onChange={e => handleChange("description", e.target.value)}
                          placeholder="Brief description of this payment term..."
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* 02 Due Date Rules */}
                <div className="clp-section-card">
                  <div className="clp-section-header">
                    <div className="clp-section-header-left">
                      <div className="clp-section-number-badge">02</div>
                      <h3 className="pl-section-title">Due Date Rules</h3>
                    </div>
                  </div>
                  <div className="clp-section-body">
                    <div className="pt-grid-2">
                      <div className="pt-field-group">
                        <label className="pt-field-label">Due Date Based On</label>
                        <select
                          className="pl-input"
                          value={formData.due_date_based_on}
                          onChange={e => handleChange("due_date_based_on", e.target.value)}
                        >
                          {dueDateOptions.map(option => (
                            <option key={option.value} value={option.value}>{option.label}</option>
                          ))}
                        </select>
                        <span className="pt-help">
                          {dueDateOptions.find(o => o.value === formData.due_date_based_on)?.description}
                        </span>
                      </div>

                      <div className="pt-field-group">
                        <label className="pt-field-label">Credit Days</label>
                        <input
                          type="number"
                          className="pl-input"
                          value={formData.credit_days}
                          onChange={e => handleChange("credit_days", e.target.value)}
                          min="0"
                          step="1"
                        />
                        <span className="pt-help">Number of days for credit period (0 = immediate payment)</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 03 Early Payment Discount */}
                <div className="clp-section-card">
                  <div className="clp-section-header">
                    <div className="clp-section-header-left">
                      <div className="clp-section-number-badge">03</div>
                      <h3 className="pl-section-title">Early Payment Discount</h3>
                    </div>
                  </div>
                  <div className="clp-section-body">
                    <div className="pt-grid-2">
                      <div className="pt-field-group">
                        <label className="pt-field-label">Discount Type</label>
                        <select
                          className="pl-input"
                          value={formData.discount_type}
                          onChange={e => handleChange("discount_type", e.target.value)}
                        >
                          {discountTypeOptions.map(option => (
                            <option key={option.value} value={option.value}>{option.label}</option>
                          ))}
                        </select>
                      </div>

                      <div className="pt-field-group">
                        <label className="pt-field-label">
                          Discount {formData.discount_type === "Percentage" ? "(%)" : "Amount"}
                        </label>
                        <input
                          type="number"
                          className="pl-input"
                          style={formData.discount_type === "Percentage" ? undefined : { textAlign: "right" }}
                          value={formData.discount}
                          onChange={e => handleChange("discount", e.target.value)}
                          min="0"
                          step={formData.discount_type === "Percentage" ? "0.5" : "1"}
                        />
                      </div>
                    </div>

                    {formData.discount > 0 && (
                      <div style={{ marginTop: 12, padding: "10px 12px", borderRadius: 8, background: "rgba(16,185,129,0.1)", color: "#059669", fontSize: 12.5, display: "flex", alignItems: "center", gap: 8 }}>
                        <Tag size={14} />
                        <span>
                          Customers get {formData.discount}{formData.discount_type === "Percentage" ? "%" : " fixed amount"} discount for early payment
                        </span>
                      </div>
                    )}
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