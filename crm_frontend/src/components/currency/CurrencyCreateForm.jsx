import "../../styles/clp-theme.css";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertCircle } from "lucide-react";
import { API_BASE_URL } from "../../config";
import ToggleSwitch from "../common/ToggleSwitch";

const INITIAL_FORM = {
  currency_name: "",
  enabled: true,
  fraction: "",
  fraction_units: "",
  smallest_fraction_value: "",
  symbol: "",
  symbol_on_right: false,
  number_format: "#,###.##"
};

export default function CurrencyCreateForm({ isOpen, onClose, close, onSuccess }) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState(INITIAL_FORM);

  const handleClose = () => {
    setFormData(INITIAL_FORM);
    setError("");
    if (onClose) {
      onClose();
    } else if (close) {
      close();
    } else {
      navigate("/currencies");
    }
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!formData.currency_name.trim()) {
      setError("Currency Name is required");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const payload = {
        ...formData,
        currency_name: formData.currency_name.trim(),
        fraction_units: formData.fraction_units !== "" ? parseInt(formData.fraction_units, 10) : null,
        smallest_fraction_value: formData.smallest_fraction_value !== "" ? parseFloat(formData.smallest_fraction_value) : null,
      };

      const response = await fetch(`${API_BASE_URL}/currencies`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        const data = await response.json();
        setFormData(INITIAL_FORM);
        if (onSuccess) {
          onSuccess(data);
        }
        if (onClose) {
          onClose();
        } else if (close) {
          close();
        } else {
          navigate('/currencies');
        }
      } else {
        const errorData = await response.json().catch(() => ({}));
        setError(errorData.detail || "Failed to create currency");
      }
    } catch (err) {
      console.error(err);
      setError("An error occurred while creating currency");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="pl-form-shell">
      <style>{`
        .pl-form-shell {
          position: fixed;
          top: 64px;
          left: 0;
          right: 0;
          bottom: 0;
          z-index: 900;
          --pl-bg: #f4f6f9;
          --pl-header-bg: #ffffff;
          --pl-header-border: #e2e8f0;
          --pl-card-bg: #ffffff;
          --pl-card-border: #e2e8f0;
          --pl-card-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
          --pl-card-title-color: #0f172a;
          --pl-text: #1e293b;
          --pl-text-muted: #64748b;
          --pl-field-label: #475569;
          --pl-input-bg: #ffffff;
          --pl-input-border: #cbd5e1;
          --pl-input-text: #0f172a;
          background: var(--pl-bg);
          color: var(--pl-text);
          display: flex;
          flex-direction: column;
          overflow-y: auto;
          font-family: 'Inter', sans-serif;
        }
        [data-theme="dark"] .pl-form-shell {
          --pl-bg: #0b0e17;
          --pl-header-bg: #111622;
          --pl-header-border: #1e2638;
          --pl-card-bg: #151b2b;
          --pl-card-border: #222d42;
          --pl-card-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
          --pl-card-title-color: #f8fafc;
          --pl-text: #e2e8f0;
          --pl-text-muted: #94a3b8;
          --pl-field-label: #94a3b8;
          --pl-input-bg: #0f1422;
          --pl-input-border: #263044;
          --pl-input-text: #f8fafc;
        }

        .pl-header {
          height: 52px;
          min-height: 52px;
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
        .pl-header-left { display: flex; align-items: center; gap: 14px; min-width: 0; flex: 1 1 auto; }
        .pl-title { font-size: 14.5px; font-weight: 700; color: var(--pl-card-title-color); margin: 0; padding-right: 4px; line-height: 1.3; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .pl-form-shell .clp-status-pill { flex-shrink: 0; }
        .pl-form-shell .clp-status-dot.not-saved { background: #f59e0b; }
        .pl-header-actions { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }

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
        .pl-input { width: 100%; padding: 7px 10px; border: 1px solid var(--pl-input-border); border-radius: 6px; font-size: 13px; color: var(--pl-input-text); background: var(--pl-input-bg); outline: none; font-family: inherit; height: 34px; box-sizing: border-box; }
        .pl-input:focus { border-color: #2563eb; }
        .pt-help { font-size: 11.5px; color: var(--pl-text-muted); margin-top: 2px; }

        @media (max-width: 900px) {
          .pt-grid-2 { grid-template-columns: 1fr; }
        }
      `}</style>

      <div className="pl-header">
        <div className="pl-header-left">
          <button
            type="button"
            className="uiverse-back-btn"
            onClick={handleClose}
            title="Go Back"
          >
            <div className="green-box">
              <svg className="back-arrow-icon" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
            </div>
            <span className="btn-label">Go Back</span>
          </button>

          <h1 className="pl-title">{formData.currency_name || "New Currency"}</h1>
          <div className="clp-status-pill">
            <div className="clp-status-dot not-saved" />
            Not Saved
          </div>
        </div>

        <div className="pl-header-actions">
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

        <form onSubmit={handleSubmit} className="pl-layout">
          <div className="clp-section-stack">
            {/* 01 Core Identification */}
            <div className="clp-section-card">
              <div className="clp-section-header">
                <div className="clp-section-header-left">
                  <div className="clp-section-number-badge">01</div>
                  <h3 className="pl-section-title">Core Identification</h3>
                </div>
              </div>
              <div className="clp-section-body">
                <div className="pt-grid-2">
                  <div className="pt-field-group">
                    <label className="pt-field-label">Currency Name <span style={{ color: "#ef4444" }}>*</span></label>
                    <input
                      type="text"
                      className="pl-input"
                      placeholder="e.g. UNITED STATES DOLLAR"
                      value={formData.currency_name}
                      onChange={e => handleChange("currency_name", e.target.value.toUpperCase())}
                      required
                    />
                  </div>

                  <div className="pt-field-group">
                    <label className="pt-field-label">Status</label>
                    <div style={{ height: 34, display: "flex", alignItems: "center" }}>
                      <ToggleSwitch
                        id="currency-create-enabled"
                        checked={formData.enabled}
                        onChange={e => handleChange("enabled", e.target.checked)}
                        label={formData.enabled ? "Active & Enabled" : "Inactive"}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 02 Fractional Configuration */}
            <div className="clp-section-card">
              <div className="clp-section-header">
                <div className="clp-section-header-left">
                  <div className="clp-section-number-badge">02</div>
                  <h3 className="pl-section-title">Fractional Configuration</h3>
                </div>
              </div>
              <div className="clp-section-body">
                <div className="pt-grid-2">
                  <div className="pt-field-group">
                    <label className="pt-field-label">Fraction Name</label>
                    <input
                      type="text"
                      className="pl-input"
                      placeholder="e.g. Cent"
                      value={formData.fraction}
                      onChange={e => handleChange("fraction", e.target.value)}
                    />
                    <span className="pt-help">Sub-currency denomination</span>
                  </div>

                  <div className="pt-field-group">
                    <label className="pt-field-label">Fraction Units</label>
                    <input
                      type="number"
                      className="pl-input"
                      placeholder="e.g. 100"
                      value={formData.fraction_units}
                      onChange={e => handleChange("fraction_units", e.target.value)}
                    />
                    <span className="pt-help">1 Currency = [?] Fractions</span>
                  </div>

                  <div className="pt-field-group">
                    <label className="pt-field-label">Smallest Circulating Fraction</label>
                    <input
                      type="number"
                      step="0.01"
                      className="pl-input"
                      placeholder="e.g. 0.01"
                      value={formData.smallest_fraction_value}
                      onChange={e => handleChange("smallest_fraction_value", e.target.value)}
                    />
                    <span className="pt-help">The lowest coin/unit value (e.g. 0.01 for USD)</span>
                  </div>
                </div>
              </div>
            </div>

            {/* 03 Formatting */}
            <div className="clp-section-card">
              <div className="clp-section-header">
                <div className="clp-section-header-left">
                  <div className="clp-section-number-badge">03</div>
                  <h3 className="pl-section-title">Formatting</h3>
                </div>
              </div>
              <div className="clp-section-body">
                <div className="pt-grid-2">
                  <div className="pt-field-group">
                    <label className="pt-field-label">Currency Symbol</label>
                    <input
                      type="text"
                      className="pl-input"
                      placeholder="e.g. $"
                      value={formData.symbol}
                      onChange={e => handleChange("symbol", e.target.value)}
                    />
                  </div>

                  <div className="pt-field-group">
                    <label className="pt-field-label">Number Format</label>
                    <select
                      className="pl-input"
                      value={formData.number_format}
                      onChange={e => handleChange("number_format", e.target.value)}
                    >
                      <option value="#,###.##">#,###.## (Standard)</option>
                      <option value="#,##,###.##">#,##,###.## (Indian)</option>
                      <option value="#.###,##">#.###,## (European)</option>
                      <option value="# ###.##"># ###.## (Space)</option>
                    </select>
                  </div>

                  <div className="pt-field-group">
                    <label className="pt-field-label">Symbol Alignment</label>
                    <div style={{ height: 34, display: "flex", alignItems: "center" }}>
                      <ToggleSwitch
                        id="currency-create-symbol-right"
                        checked={formData.symbol_on_right}
                        onChange={e => handleChange("symbol_on_right", e.target.checked)}
                        label="Symbol on Right"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}