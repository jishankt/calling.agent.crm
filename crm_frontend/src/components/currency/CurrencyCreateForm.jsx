import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Coins,
  ChevronLeft,
  Save,
  Info,
  CheckCircle2,
  AlertCircle,
  Hash,
  Layout,
  Settings,
  X,
  CreditCard
} from "lucide-react";
import { API_BASE_URL } from "../../config";

export default function CurrencyCreateForm({ isOpen, onClose, onSuccess }) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    currency_name: "",
    enabled: true,
    fraction: "",
    fraction_units: "",
    smallest_fraction_value: "",
    symbol: "",
    symbol_on_right: false,
    number_format: "#,###.##"
  });

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!formData.currency_name.trim()) {
      alert("Currency Name is required");
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('access_token');

      // Sanitize the data before sending to backend
      const payload = {
        ...formData,
        currency_name: formData.currency_name.trim(),
        // Convert empty strings to null or 0 based on your backend's requirements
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
        if (onSuccess) {
          onSuccess(data);
          onClose();
        } else {
          onClose();
          navigate('/currencies');
        }
      } else {
        const errorData = await response.json();
        // Log the specific validation error to the console to see exactly what's wrong
        console.error("Backend Validation Error:", errorData);
        alert(errorData.detail || "Failed to create currency");
      }
    } catch (error) {
      console.error(error);
      alert("An error occurred");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600&display=swap');

        *, *::before, *::after { box-sizing: border-box; }

        /* Overlay - Full screen modal */
        .currency-overlay {
          position: fixed;
          inset: 0;
          background: rgba(15, 14, 30, 0.55);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          backdrop-filter: blur(5px);
        }

        .currency-modal {
          background: #f5f4fb;
          width: 100%;
          height: 100%;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          font-family: 'DM Sans', sans-serif;
          animation: currencySlide 0.22s cubic-bezier(0.16, 1, 0.3, 1);
        }

        @keyframes currencySlide {
          from { opacity: 0; transform: translateY(14px); }
          to { opacity: 1; transform: translateY(0); }
        }

        /* Header */
        .currency-header {
          height: 68px;
          padding: 0 32px;
          border-bottom: 1px solid #e4e2f0;
          background: #fff;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-shrink: 0;
        }

        .currency-header-left {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .currency-header-icon {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          background: linear-gradient(135deg, #0e8a66, #0a6b50);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .currency-header-icon svg {
          width: 18px;
          height: 18px;
          stroke: #fff;
          stroke-width: 2;
        }

        .currency-title {
          font-family: 'Sora', sans-serif;
          font-size: 18px;
          font-weight: 600;
          color: #1c1b2e;
          margin: 0;
        }

        .currency-subtitle {
          font-size: 12px;
          color: #9b98b8;
          margin-left: 8px;
          font-weight: 400;
        }

        .currency-close {
          width: 34px;
          height: 34px;
          border-radius: 8px;
          background: #f5f4fb;
          border: 1px solid #e4e2f0;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          font-size: 20px;
          color: #7a788e;
          transition: all 0.15s;
        }

        .currency-close:hover {
          background: #edeaf8;
          color: #1c1b2e;
          border-color: #c0bde0;
        }

        /* body */
        .currency-body {
          flex: 1;
          overflow-y: auto;
          padding: 28px 32px;
          scroll-behavior: smooth;
        }

        .currency-body::-webkit-scrollbar {
          width: 6px;
        }
        .currency-body::-webkit-scrollbar-track {
          background: transparent;
        }
        .currency-body::-webkit-scrollbar-thumb {
          background: #d0cde8;
          border-radius: 10px;
        }

        /* Two column layout */
        .currency-layout {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 24px;
          align-items: start;
        }

        /* Cards */
        .currency-card {
          background: #fff;
          border: 1px solid #e4e2f0;
          border-radius: 16px;
          overflow: hidden;
          margin-bottom: 24px;
        }

        .currency-card-header {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 18px 24px;
          border-bottom: 1px solid #f0eef8;
          background: #fefefe;
        }

        .currency-card-number {
          width: 28px;
          height: 28px;
          border-radius: 8px;
          background: #0e8a66;
          color: #fff;
          font-family: 'Sora', sans-serif;
          font-size: 12px;
          font-weight: 700;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .currency-card-title {
          font-family: 'Sora', sans-serif;
          font-size: 13px;
          font-weight: 600;
          color: #1c1b2e;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .currency-card-body {
          padding: 24px;
        }

        /* Form elements */
        .currency-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
        }

        .currency-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .currency-group-full {
          grid-column: span 2;
        }

        .currency-label {
          font-size: 11.5px;
          font-weight: 600;
          color: #6b6884;
          text-transform: uppercase;
          letter-spacing: 0.4px;
        }

        .currency-label-required::after {
          content: ' *';
          color: #e74c3c;
        }

        .currency-input,
        .currency-select {
          height: 44px;
          padding: 0 14px;
          border: 1.5px solid #e4e2f0;
          border-radius: 10px;
          font-size: 14px;
          font-family: 'DM Sans', sans-serif;
          color: #1c1b2e;
          background: #fff;
          outline: none;
          transition: all 0.15s;
          width: 100%;
        }

        .currency-input:focus,
        .currency-select:focus {
          border-color: #0e8a66;
          box-shadow: 0 0 0 3px rgba(14, 138, 102, 0.1);
        }

        .currency-input::placeholder {
          color: #b5b3c8;
        }

        .currency-select {
          appearance: none;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%239b98b8' stroke-width='2.5' stroke-linecap='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");
          background-repeat: no-repeat;
          background-position: right 14px center;
          padding-right: 38px;
          cursor: pointer;
        }

        .currency-hint {
          font-size: 11px;
          color: #9b98b8;
          margin-top: 2px;
        }

        /* Toggle */
        .currency-toggle {
          display: flex;
          align-items: center;
          gap: 12px;
          cursor: pointer;
          background: #faf9fd;
          padding: 12px 16px;
          border-radius: 10px;
          border: 1.5px solid #e4e2f0;
          transition: all 0.15s;
        }

        .currency-toggle:hover {
          background: #f5f4fb;
          border-color: #c0bde0;
        }

        .currency-toggle input {
          width: 18px;
          height: 18px;
          accent-color: #0e8a66;
          cursor: pointer;
        }

        .currency-toggle span {
          font-size: 13px;
          font-weight: 500;
          color: #2d2a44;
        }

        /* Warning */
        .currency-warning {
          display: flex;
          align-items: center;
          justify-content: space-between;
          background: #fdecea;
          border: 1.5px solid #fca5a5;
          border-radius: 12px;
          padding: 14px 20px;
          margin-bottom: 24px;
        }

        .currency-warning-content {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 13px;
          font-weight: 500;
          color: #b02020;
        }

        .currency-warning-close {
          cursor: pointer;
          color: #b02020;
          opacity: 0.7;
        }

        .currency-warning-close:hover {
          opacity: 1;
        }

        /* Footer */
        .currency-footer {
          padding: 18px 32px;
          border-top: 1px solid #e4e2f0;
          background: #fff;
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 12px;
          flex-shrink: 0;
        }

        .currency-btn {
          height: 44px;
          padding: 0 28px;
          border-radius: 10px;
          font-size: 13.5px;
          font-weight: 600;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          transition: all 0.15s;
          font-family: 'DM Sans', sans-serif;
          border: none;
        }

        .currency-btn-secondary {
          background: #fff;
          border: 1.5px solid #e4e2f0;
          color: #6b6884;
        }

        .currency-btn-secondary:hover {
          background: #f5f4fb;
          border-color: #c0bde0;
          color: #1c1b2e;
        }

        .currency-btn-primary {
          background: linear-gradient(135deg, #0e8a66, #0a6b50);
          color: #fff;
          font-family: 'Sora', sans-serif;
        }

        .currency-btn-primary:hover:not(:disabled) {
          opacity: 0.92;
          transform: translateY(-1px);
        }

        .currency-btn-primary:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .currency-spinner {
          width: 18px;
          height: 18px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.6s linear infinite;
        }

        /* Responsive */
        @media (max-width: 1024px) {
          .currency-layout {
            grid-template-columns: 1fr;
            gap: 20px;
          }
        }

        @media (max-width: 768px) {
          .currency-header {
            padding: 0 20px;
          }
          .currency-body {
            padding: 20px;
          }
          .currency-footer {
            padding: 16px 20px;
            flex-direction: column-reverse;
          }
          .currency-btn {
            width: 100%;
            justify-content: center;
          }
          .currency-grid {
            grid-template-columns: 1fr;
          }
          .currency-group-full {
            grid-column: span 1;
          }
        }
      `}</style>

      <div className="currency-overlay" onClick={onClose}>
        <div className="currency-modal" onClick={e => e.stopPropagation()}>
          {/* Header */}
          <div className="currency-header">
            <div className="currency-header-left">
              <div className="currency-header-icon">
                <Coins size={18} />
              </div>
              <h2 className="currency-title">
                Initialize Currency
                <span className="currency-subtitle">— Establish a new monetary standard</span>
              </h2>
            </div>
            <button className="currency-close" onClick={onClose}>—</button>
          </div>

          {/* body */}
          <div className="currency-body">
            {/* Warning */}
            {!formData.enabled && (
              <div className="currency-warning">
                <div className="currency-warning-content">
                  <AlertCircle size={16} />
                  <span>This currency is currently inactive and won't be available for transactions.</span>
                </div>
                <X
                  size={16}
                  className="currency-warning-close"
                  onClick={() => handleChange("enabled", true)}
                />
              </div>
            )}

            <div className="currency-layout">
              {/* Left Column */}
              <div>
                {/* Core Identification */}
                <div className="currency-card">
                  <div className="currency-card-header">
                    <div className="currency-card-number">1</div>
                    <div className="currency-card-title">Core Identification</div>
                  </div>
                  <div className="currency-card-body">
                    <div className="currency-grid">
                      <div className="currency-group">
                        <label className="currency-label currency-label-required">Currency Name</label>
                        <input
                          type="text"
                          className="currency-input"
                          placeholder="e.g. UNITED STATES DOLLAR"
                          value={formData.currency_name}
                          onChange={e => handleChange("currency_name", e.target.value.toUpperCase())}
                        />
                      </div>
                      <div className="currency-group">
                        <label className="currency-label">Status</label>
                        <label className="currency-toggle">
                          <input
                            type="checkbox"
                            checked={formData.enabled}
                            onChange={e => handleChange("enabled", e.target.checked)}
                          />
                          <span>Active & Enabled</span>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Fractional Configuration */}
                <div className="currency-card">
                  <div className="currency-card-header">
                    <div className="currency-card-number">2</div>
                    <div className="currency-card-title">Fractional Configuration</div>
                  </div>
                  <div className="currency-card-body">
                    <div className="currency-grid">
                      <div className="currency-group">
                        <label className="currency-label">Fraction Name</label>
                        <input
                          type="text"
                          className="currency-input"
                          placeholder="e.g. Cent"
                          value={formData.fraction}
                          onChange={e => handleChange("fraction", e.target.value)}
                        />
                        <div className="currency-hint">Sub-currency denomination</div>
                      </div>
                      <div className="currency-group">
                        <label className="currency-label">Fraction Units</label>
                        <input
                          type="number"
                          className="currency-input"
                          placeholder="e.g. 100"
                          value={formData.fraction_units}
                          onChange={e => handleChange("fraction_units", e.target.value)}
                        />
                        <div className="currency-hint">1 Currency = [?] Fractions</div>
                      </div>
                      <div className="currency-group currency-group-full">
                        <label className="currency-label">Smallest Circulating Fraction</label>
                        <input
                          type="number"
                          step="0.01"
                          className="currency-input"
                          placeholder="e.g. 0.01"
                          value={formData.smallest_fraction_value}
                          onChange={e => handleChange("smallest_fraction_value", e.target.value)}
                        />
                        <div className="currency-hint">The lowest coin/unit value (e.g. 0.01 for USD)</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column */}
              <div>
                {/* Formatting */}
                <div className="currency-card">
                  <div className="currency-card-header">
                    <div className="currency-card-number">3</div>
                    <div className="currency-card-title">Formatting</div>
                  </div>
                  <div className="currency-card-body">
                    <div className="currency-grid">
                      <div className="currency-group currency-group-full">
                        <label className="currency-label">Currency Symbol</label>
                        <input
                          type="text"
                          className="currency-input"
                          placeholder="e.g. $"
                          value={formData.symbol}
                          onChange={e => handleChange("symbol", e.target.value)}
                        />
                      </div>
                      <div className="currency-group currency-group-full">
                        <label className="currency-toggle">
                          <input
                            type="checkbox"
                            checked={formData.symbol_on_right}
                            onChange={e => handleChange("symbol_on_right", e.target.checked)}
                          />
                          <span>Symbol on Right</span>
                        </label>
                      </div>
                      <div className="currency-group currency-group-full">
                        <label className="currency-label">Number Format</label>
                        <select
                          className="currency-select"
                          value={formData.number_format}
                          onChange={e => handleChange("number_format", e.target.value)}
                        >
                          <option value="#,###.##">#,###.## (Standard)</option>
                          <option value="#,##,###.##">#,##,###.## (Indian)</option>
                          <option value="#.###,##">#.###,## (European)</option>
                          <option value="# ###.##"># ###.## (Space)</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>


              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="currency-footer">
            <button
              type="button"
              className="currency-btn currency-btn-secondary"
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              type="button"
              className="currency-btn currency-btn-primary"
              onClick={handleSubmit}
              disabled={loading}
            >
              {loading ? (
                <>
                  <div className="currency-spinner"></div>
                  Creating...
                </>
              ) : (
                <>
                  <CheckCircle2 size={16} />
                  Create Currency
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}


