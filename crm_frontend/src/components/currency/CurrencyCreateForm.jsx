import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";

const formCss = `
  .page-container { padding: 30px 40px; background: #ffffff; min-height: 100vh; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; }
  
  .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px; border-bottom: 1px solid #f3f4f6; padding-bottom: 16px; }
  
  .page-title-wrap { display: flex; align-items: center; gap: 12px; }
  .hamburger-icon { color: #6b7280; font-size: 20px; cursor: pointer; background: none; border: none; padding: 0; }
  .page-title { font-size: 20px; font-weight: 700; color: #111827; margin: 0; }
  
  .not-saved-badge { background: #ffedd5; color: #c2410c; padding: 2px 8px; border-radius: 12px; font-size: 11px; font-weight: 600; }
  
  .btn-save { background: #111827; color: #ffffff; padding: 6px 16px; border-radius: 6px; font-weight: 500; cursor: pointer; border: none; font-size: 13px; }
  .btn-save:disabled { opacity: 0.7; cursor: not-allowed; }
  
  .form-wrapper { max-width: 800px; }
  
  .warning-banner { background: #f0fdfa; color: #0284c7; padding: 12px 16px; border-radius: 6px; font-size: 13px; font-weight: 500; margin-bottom: 24px; display: flex; justify-content: space-between; border: 1px solid #bae6fd; }
  
  .form-group { margin-bottom: 24px; }
  .form-group label { display: block; font-size: 13px; font-weight: 500; color: #4b5563; margin-bottom: 6px; }
  .form-group input, .form-group select { width: 100%; padding: 8px 12px; border: 1px solid transparent; border-radius: 6px; font-size: 14px; font-family: inherit; background: #f3f4f6; transition: all 0.2s; color: #111827; }
  .form-group input:focus, .form-group select:focus { border-color: #d1d5db; outline: none; background: #ffffff; box-shadow: 0 0 0 3px rgba(209, 213, 219, 0.3); }
  .help-text { font-size: 12px; color: #6b7280; margin-top: 6px; }
  
  .checkbox-wrapper { display: flex; align-items: center; gap: 8px; cursor: pointer; font-size: 13px; font-weight: 500; color: #111827; margin-bottom: 24px; }
  .checkbox-wrapper input { width: 14px; height: 14px; accent-color: #111827; cursor: pointer; }
`;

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
    <>
      <style>{formCss}</style>
      <div className="page-container">
        
        {/* Header Section */}
        <div className="page-header">
          <div className="page-title-wrap">
            <button className="hamburger-icon" onClick={() => navigate('/currencies')}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="3" y1="12" x2="21" y2="12"></line>
                <line x1="3" y1="6" x2="21" y2="6"></line>
                <line x1="3" y1="18" x2="21" y2="18"></line>
              </svg>
            </button>
            <h1 className="page-title">New Currency</h1>
            <span className="not-saved-badge">Not Saved</span>
          </div>
          <button className="btn-save" onClick={handleSubmit} disabled={loading}>
            {loading ? "Saving..." : "Save"}
          </button>
        </div>

        {/* Form Section */}
        <div className="form-wrapper">
          
          {!formData.enabled && (
            <div className="warning-banner">
              This Currency is disabled. Enable to use in transactions
              <span style={{cursor: 'pointer', color: '#0369a1'}} onClick={() => handleChange("enabled", true)}>✕</span>
            </div>
          )}

          <div className="form-group">
            <label>Currency Name <span style={{color: '#ef4444'}}>*</span></label>
            <input 
              type="text" 
              value={formData.currency_name} 
              onChange={e => handleChange("currency_name", e.target.value.toUpperCase())} 
            />
          </div>

          <label className="checkbox-wrapper">
            <input 
              type="checkbox" 
              checked={formData.enabled} 
              onChange={e => handleChange("enabled", e.target.checked)} 
            />
            Enabled
          </label>

          <div className="form-group">
            <label>Fraction</label>
            <input 
              type="text" 
              value={formData.fraction} 
              onChange={e => handleChange("fraction", e.target.value)} 
            />
            <div className="help-text">Sub-currency. For e.g. "Cent"</div>
          </div>

          <div className="form-group">
            <label>Fraction Units</label>
            <input 
              type="number" 
              value={formData.fraction_units} 
              onChange={e => handleChange("fraction_units", e.target.value)} 
            />
            <div className="help-text">1 Currency = [?] Fraction For e.g. 1 USD = 100 Cent</div>
          </div>

          <div className="form-group">
            <label>Smallest Currency Fraction Value</label>
            <input 
              type="number" 
              step="0.01"
              value={formData.smallest_fraction_value} 
              onChange={e => handleChange("smallest_fraction_value", e.target.value)} 
            />
            <div className="help-text">Smallest circulating fraction unit (coin). For e.g. 1 cent for USD and it should be entered as 0.01</div>
          </div>

          <div className="form-group">
            <label>Symbol</label>
            <input 
              type="text" 
              value={formData.symbol} 
              onChange={e => handleChange("symbol", e.target.value)} 
            />
            <div className="help-text">A symbol for this currency. For e.g. $</div>
          </div>

          <label className="checkbox-wrapper">
            <input 
              type="checkbox" 
              checked={formData.symbol_on_right} 
              onChange={e => handleChange("symbol_on_right", e.target.checked)} 
            />
            Show Currency Symbol on Right Side
          </label>

          <div className="form-group">
            <label>Number Format</label>
            <select 
              value={formData.number_format} 
              onChange={e => handleChange("number_format", e.target.value)}
            >
              <option value="#,###.##">#,###.##</option>
              <option value="#,##,###.##">#,##,###.##</option>
              <option value="#.###,##">#.###,##</option>
              <option value="# ###.##"># ###.##</option>
            </select>
            <div className="help-text">How should this currency be formatted? If not set, will use system defaults</div>
          </div>

        </div>
      </div>
    </>
  );
}