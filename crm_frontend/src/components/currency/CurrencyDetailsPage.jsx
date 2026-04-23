import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";

// Reusing the exact same CSS as Create form
const formCss = `
  .page-container { padding: 24px 32px; background: #f5f7fa; min-height: 100vh; font-family: 'Inter', sans-serif; }
  .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
  .page-title { font-size: 24px; font-weight: 700; color: #1a1f2e; margin: 0; display: flex; align-items: center; gap: 12px; }
  .back-btn { background: none; border: none; color: #495057; font-size: 20px; cursor: pointer; padding: 0; display: flex; align-items: center; }
  .status-badge { font-size: 12px; font-weight: 600; padding: 4px 10px; border-radius: 12px; background: #e7f5ff; color: #1971c2; }
  .status-disabled { background: #f1f3f5; color: #868e96; }
  
  .header-actions { display: flex; gap: 12px; }
  .btn-primary { background: #1a1f2e; color: #fff; padding: 8px 24px; border-radius: 6px; font-weight: 600; cursor: pointer; border: none; }
  .btn-danger { background: #fff; color: #e03131; border: 1px solid #e03131; padding: 8px 16px; border-radius: 6px; font-weight: 600; cursor: pointer; }
  
  .form-card { background: #fff; border-radius: 8px; border: 1px solid #e9ecef; padding: 32px; max-width: 800px; }
  .form-group { margin-bottom: 24px; }
  .form-group label { display: block; font-size: 13px; font-weight: 600; color: #495057; margin-bottom: 8px; }
  .form-group input, .form-group select { width: 100%; padding: 10px 14px; border: 1px solid #dee2e6; border-radius: 6px; font-size: 14px; font-family: inherit; background: #f8f9fa; }
  .form-group input:focus, .form-group select:focus { border-color: #4263eb; outline: none; background: #fff; box-shadow: 0 0 0 3px rgba(66, 99, 235, 0.1); }
  .help-text { font-size: 12px; color: #868e96; margin-top: 6px; }
  
  .checkbox-wrapper { display: flex; align-items: center; gap: 8px; cursor: pointer; font-size: 14px; font-weight: 600; color: #1a1f2e; margin-bottom: 24px; }
  .checkbox-wrapper input { width: 16px; height: 16px; accent-color: #1a1f2e; cursor: pointer; }
`;

export default function CurrencyDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState(null);

  useEffect(() => {
    fetchCurrencyDetails();
  }, [id]);

  const fetchCurrencyDetails = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/api/currencies`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (response.ok) {
        const currencies = await response.json();
        // Backend returns a list, find the specific one
        const currentData = currencies.find(c => c.id.toString() === id);
        if (currentData) {
          setFormData(currentData);
        } else {
          navigate('/currencies');
        }
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleUpdate = async () => {
    setSaving(true);
    try {
      const token = localStorage.getItem('access_token');
      const payload = {
        ...formData,
        fraction_units: formData.fraction_units ? parseInt(formData.fraction_units) : null,
        smallest_fraction_value: formData.smallest_fraction_value ? parseFloat(formData.smallest_fraction_value) : null,
      };

      const response = await fetch(`${API_BASE_URL}/api/currencies/${id}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        alert("Saved successfully!");
        fetchCurrencyDetails();
      } else {
        const error = await response.json();
        alert(error.detail || "Failed to update");
      }
    } catch (error) {
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this currency?")) return;
    
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/api/currencies/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        navigate('/currencies');
      } else {
        alert("Failed to delete");
      }
    } catch (error) {
      console.error(error);
    }
  };

  if (loading || !formData) return <div style={{padding: 40}}>Loading...</div>;

  return (
    <>
      <style>{formCss}</style>
      <div className="page-container">
        <div className="page-header">
          <h1 className="page-title">
            <button className="back-btn" onClick={() => navigate('/currencies')}>←</button>
            {formData.currency_name}
            <span className={`status-badge ${!formData.enabled ? 'status-disabled' : ''}`}>
              {formData.enabled ? 'Enabled' : 'Disabled'}
            </span>
          </h1>
          <div className="header-actions">
            <button className="btn-danger" onClick={handleDelete}>Delete</button>
            <button className="btn-primary" onClick={handleUpdate} disabled={saving}>
              {saving ? "Saving..." : "Save"}
            </button>
          </div>
        </div>

        <div className="form-card">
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
              value={formData.fraction || ""} 
              onChange={e => handleChange("fraction", e.target.value)} 
            />
            <div className="help-text">Sub-currency. For e.g. "Cent"</div>
          </div>

          <div className="form-group">
            <label>Fraction Units</label>
            <input 
              type="number" 
              value={formData.fraction_units || ""} 
              onChange={e => handleChange("fraction_units", e.target.value)} 
            />
            <div className="help-text">1 Currency = [?] Fraction For e.g. 1 USD = 100 Cent</div>
          </div>

          <div className="form-group">
            <label>Smallest Currency Fraction Value</label>
            <input 
              type="number" 
              step="0.01"
              value={formData.smallest_fraction_value || ""} 
              onChange={e => handleChange("smallest_fraction_value", e.target.value)} 
            />
            <div className="help-text">Smallest circulating fraction unit (coin). For e.g. 1 cent for USD and it should be entered as 0.01</div>
          </div>

          <div className="form-group">
            <label>Symbol</label>
            <input 
              type="text" 
              value={formData.symbol || ""} 
              onChange={e => handleChange("symbol", e.target.value)} 
            />
            <div className="help-text">A symbol for this currency. For e.g. $</div>
          </div>

          <label className="checkbox-wrapper" style={{fontWeight: 500, fontSize: 13}}>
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
              value={formData.number_format || "#,###.##"} 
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