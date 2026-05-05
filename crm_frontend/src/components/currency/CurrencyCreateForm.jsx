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

export default function CurrencyCreateForm() {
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

  const handleSubmit = async () => {
    if (!formData.currency_name) {
      alert("Currency Name is required");
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      
      const payload = {
        ...formData,
        fraction_units: formData.fraction_units ? parseInt(formData.fraction_units) : null,
        smallest_fraction_value: formData.smallest_fraction_value ? parseFloat(formData.smallest_fraction_value) : null,
      };

      const response = await fetch(`${API_BASE_URL}/api/currencies`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        navigate('/currencies');
      } else {
        const error = await response.json();
        alert(error.detail || "Failed to create currency");
      }
    } catch (error) {
      console.error(error);
      alert("An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="currency-form-container">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=Inter:wght@300;400;500;600;700&display=swap');

        .currency-form-container {
          min-height: 100vh;
          background: #f8fafc;
          padding: 48px 40px;
          font-family: 'Inter', sans-serif;
        }

        .form-max-width {
          max-width: 900px;
          margin: 0 auto;
        }

        .back-nav-btn {
          display: flex;
          align-items: center;
          gap: 12px;
          color: #64748b;
          font-weight: 600;
          font-size: 14px;
          cursor: pointer;
          margin-bottom: 32px;
          transition: all 0.2s;
          width: fit-content;
        }

        .back-nav-btn:hover {
          color: #4361ee;
          transform: translateX(-4px);
        }

        .premium-form-header {
          margin-bottom: 40px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .premium-form-header h1 {
          font-family: 'Outfit', sans-serif;
          font-size: 32px;
          font-weight: 800;
          color: #0f172a;
          margin: 0;
          letter-spacing: -1px;
        }

        .premium-form-header p {
          color: #64748b;
          font-size: 16px;
          margin-top: 8px;
          font-weight: 500;
        }

        .not-saved-indicator {
          background: #fef3c7;
          color: #92400e;
          padding: 4px 12px;
          border-radius: 8px;
          font-size: 12px;
          font-weight: 700;
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .form-glass-card {
          background: white;
          border-radius: 28px;
          border: 1px solid #e2e8f0;
          padding: 40px;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.02);
          margin-bottom: 32px;
          transition: all 0.3s;
        }

        .form-glass-card:hover {
          box-shadow: 0 20px 40px -15px rgba(0, 0, 0, 0.05);
        }

        .card-title-section {
          font-family: 'Outfit', sans-serif;
          font-size: 16px;
          font-weight: 700;
          color: #1e293b;
          margin-bottom: 32px;
          display: flex;
          align-items: center;
          gap: 12px;
          text-transform: uppercase;
          letter-spacing: 0.1em;
        }

        .form-grid-layout {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 32px;
        }

        .form-item-group {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .form-item-group.full-width {
          grid-column: span 2;
        }

        .form-item-group label {
          font-size: 13px;
          font-weight: 700;
          color: #475569;
          letter-spacing: 0.02em;
        }

        .premium-field {
          height: 54px;
          padding: 0 20px;
          border-radius: 16px;
          border: 1.5px solid #e2e8f0;
          font-size: 15px;
          font-weight: 500;
          color: #1e293b;
          outline: none;
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
          background: #fcfcfd;
        }

        .premium-field:focus {
          border-color: #4361ee;
          background: white;
          box-shadow: 0 0 0 4px rgba(67, 97, 238, 0.1);
        }

        .premium-field::placeholder {
          color: #cbd5e1;
        }

        .field-subtext {
          font-size: 12px;
          color: #94a3b8;
          margin-top: 4px;
        }

        .switch-toggle {
          display: flex;
          align-items: center;
          gap: 12px;
          cursor: pointer;
          background: #f8fafc;
          padding: 16px 20px;
          border-radius: 18px;
          border: 1.5px solid #e2e8f0;
          transition: all 0.2s;
        }

        .switch-toggle:hover {
          background: #f1f5f9;
        }

        .switch-toggle input {
          width: 20px;
          height: 20px;
          accent-color: #4361ee;
          cursor: pointer;
        }

        .switch-toggle span {
          font-size: 14px;
          font-weight: 600;
          color: #1e293b;
        }

        .warning-notice {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 16px 24px;
          background: #fff7ed;
          border-radius: 16px;
          border: 1px solid #ffedd5;
          margin-bottom: 24px;
          color: #9a3412;
          font-size: 14px;
          font-weight: 600;
        }

        .form-footer-actions {
          display: flex;
          justify-content: flex-end;
          gap: 16px;
          margin-top: 20px;
        }

        .action-btn-base {
          height: 56px;
          padding: 0 36px;
          border-radius: 18px;
          font-size: 16px;
          font-weight: 700;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 10px;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .cancel-btn {
          background: white;
          border: 1.5px solid #e2e8f0;
          color: #64748b;
        }

        .cancel-btn:hover {
          background: #f1f5f9;
          color: #1e293b;
          border-color: #cbd5e1;
        }

        .save-btn-premium {
          background: #4361ee;
          color: white;
          border: none;
          box-shadow: 0 10px 15px -3px rgba(67, 97, 238, 0.3);
        }

        .save-btn-premium:hover {
          background: #3651d1;
          transform: translateY(-2px);
          box-shadow: 0 20px 25px -5px rgba(67, 97, 238, 0.4);
        }

        .save-btn-premium:disabled {
          background: #94a3b8;
          transform: none;
          box-shadow: none;
          cursor: not-allowed;
        }

        @media (max-width: 768px) {
          .form-grid-layout { grid-template-columns: 1fr; }
        }
      `}</style>

      <div className="form-max-width">
        <div className="back-nav-btn" onClick={() => navigate("/currencies")}>
          <ChevronLeft size={20} />
          <span>Back to Currencies</span>
        </div>

        <div className="premium-form-header">
          <div>
            <h1>Initialize Currency</h1>
            <p>Establish a new monetary standard for financial localization</p>
          </div>
          <div className="not-saved-indicator">
            <AlertCircle size={16} />
            Draft Entry
          </div>
        </div>

        {!formData.enabled && (
          <div className="warning-notice">
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <AlertCircle size={18} />
              This currency is currently inactive and won't be available for transactions.
            </div>
            <X 
              size={18} 
              style={{ cursor: 'pointer' }} 
              onClick={() => handleChange("enabled", true)} 
            />
          </div>
        )}

        <form onSubmit={(e) => e.preventDefault()}>
          <div className="form-glass-card">
            <div className="card-title-section">
              <Coins size={20} color="#4361ee" />
              <span>Core Identification</span>
            </div>
            <div className="form-grid-layout">
              <div className="form-item-group">
                <label>Currency Name *</label>
                <input 
                  type="text" 
                  className="premium-field"
                  placeholder="e.g. UNITED STATES DOLLAR"
                  value={formData.currency_name} 
                  onChange={e => handleChange("currency_name", e.target.value.toUpperCase())} 
                />
              </div>
              <div className="form-item-group">
                <label>Status</label>
                <label className="switch-toggle">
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

          <div className="form-grid-layout" style={{ gridTemplateColumns: '3fr 2fr' }}>
            <div className="form-glass-card">
              <div className="card-title-section">
                <Hash size={20} color="#10b981" />
                <span>Fractional Configuration</span>
              </div>
              <div className="form-grid-layout">
                <div className="form-item-group">
                  <label>Fraction Name</label>
                  <input 
                    type="text" 
                    className="premium-field"
                    placeholder="e.g. Cent"
                    value={formData.fraction} 
                    onChange={e => handleChange("fraction", e.target.value)} 
                  />
                  <div className="field-subtext">Sub-currency denomination</div>
                </div>
                <div className="form-item-group">
                  <label>Fraction Units</label>
                  <input 
                    type="number" 
                    className="premium-field"
                    placeholder="e.g. 100"
                    value={formData.fraction_units} 
                    onChange={e => handleChange("fraction_units", e.target.value)} 
                  />
                  <div className="field-subtext">1 Currency = [?] Fractions</div>
                </div>
                <div className="form-item-group full-width">
                  <label>Smallest Circulating Fraction</label>
                  <input 
                    type="number" 
                    step="0.01"
                    className="premium-field"
                    placeholder="e.g. 0.01"
                    value={formData.smallest_fraction_value} 
                    onChange={e => handleChange("smallest_fraction_value", e.target.value)} 
                  />
                  <div className="field-subtext">The lowest coin/unit value (e.g. 0.01 for USD)</div>
                </div>
              </div>
            </div>

            <div className="form-glass-card">
              <div className="card-title-section">
                <Layout size={20} color="#f59e0b" />
                <span>Formatting</span>
              </div>
              <div className="form-item-group" style={{ marginBottom: '24px' }}>
                <label>Currency Symbol</label>
                <input 
                  type="text" 
                  className="premium-field"
                  placeholder="e.g. $"
                  value={formData.symbol} 
                  onChange={e => handleChange("symbol", e.target.value)} 
                />
              </div>
              <label className="switch-toggle" style={{ marginBottom: '24px' }}>
                <input 
                  type="checkbox" 
                  checked={formData.symbol_on_right} 
                  onChange={e => handleChange("symbol_on_right", e.target.checked)} 
                />
                <span>Symbol on Right</span>
              </label>
              <div className="form-item-group">
                <label>Number Format</label>
                <select 
                  className="premium-field"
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

          <div className="form-footer-actions">
            <button 
              type="button" 
              className="action-btn-base cancel-btn" 
              onClick={() => navigate("/currencies")}
            >
              Discard
            </button>
            <button 
              type="button" 
              className="action-btn-base save-btn-premium" 
              onClick={handleSubmit} 
              disabled={loading}
            >
              {loading ? (
                <>
                  <div className="premium-spinner-small" style={{
                    width: '20px', height: '20px', border: '3px solid rgba(255,255,255,0.3)',
                    borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.8s linear infinite'
                  }}></div>
                  Syncing...
                </>
              ) : (
                <>
                  <CheckCircle2 size={20} />
                  Confirm & Save
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}