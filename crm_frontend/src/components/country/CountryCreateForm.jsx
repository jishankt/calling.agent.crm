CountryCreateForm.jsx

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";

const formCss = `
  .page-container { padding: 24px 32px; background: #f5f7fa; min-height: 100vh; font-family: 'Inter', sans-serif; }
  .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
  .page-title { font-size: 24px; font-weight: 700; color: #1a1f2e; margin: 0; display: flex; align-items: center; gap: 12px; }
  .back-btn { background: none; border: none; color: #495057; font-size: 20px; cursor: pointer; padding: 0; display: flex; align-items: center; }
  .btn-primary { background: #1a1f2e; color: #fff; padding: 8px 24px; border-radius: 6px; font-weight: 600; cursor: pointer; border: none; }
  .btn-primary:disabled { opacity: 0.7; cursor: not-allowed; }
  
  .form-card { background: #fff; border-radius: 8px; border: 1px solid #e9ecef; padding: 32px; max-width: 800px; }
  .form-group { margin-bottom: 24px; }
  .form-group label { display: block; font-size: 13px; font-weight: 600; color: #495057; margin-bottom: 8px; }
  .form-group input, .form-group textarea { width: 100%; padding: 10px 14px; border: 1px solid #dee2e6; border-radius: 6px; font-size: 14px; font-family: inherit; background: #f8f9fa; }
  .form-group input:focus, .form-group textarea:focus { border-color: #4263eb; outline: none; background: #fff; box-shadow: 0 0 0 3px rgba(66, 99, 235, 0.1); }
  .help-text { font-size: 12px; color: #868e96; margin-top: 6px; }
`;

export default function CountryCreateForm() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    country_name: "",
    date_format: "dd-mm-yyyy",
    time_format: "HH:mm:ss",
    time_zones: "",
    phone_code: "", 
    code: ""
  });

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    if (!formData.country_name) {
      alert("Country Name is required");
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      
      const response = await fetch(`${API_BASE_URL}/api/countries`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        navigate('/countries');
      } else {
        const error = await response.json();
        alert(error.detail || "Failed to create country");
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
        <div className="page-header">
          <h1 className="page-title">
            <button className="back-btn" onClick={() => navigate('/countries')}>←</button>
            New Country
          </h1>
          <button className="btn-primary" onClick={handleSubmit} disabled={loading}>
            {loading ? "Saving..." : "Save"}
          </button>
        </div>

        <div className="form-card">
          <div className="form-group">
            <label>Country Name <span style={{color: '#e03131'}}>*</span></label>
            <input 
              type="text" 
              value={formData.country_name} 
              onChange={e => handleChange("country_name", e.target.value)} 
              placeholder="e.g., Afghanistan"
            />
          </div>

          <div className="form-group">
            <label>Date Format</label>
            <input 
              type="text" 
              value={formData.date_format} 
              onChange={e => handleChange("date_format", e.target.value)} 
              placeholder="dd-mm-yyyy"
            />
          </div>

          <div className="form-group">
            <label>Time format</label>
            <input 
              type="text" 
              value={formData.time_format} 
              onChange={e => handleChange("time_format", e.target.value)} 
              placeholder="HH:mm:ss"
            />
          </div>

          <div className="form-group">
            <label>Time Zones</label>
            <textarea 
              rows="4"
              value={formData.time_zones} 
              onChange={e => handleChange("time_zones", e.target.value)} 
              placeholder="Asia/Kabul"
            />
            <div className="help-text">Add multiple time zones separated by new lines</div>
          </div>

          <div className="form-group">
            <label>Phone Code</label>
            <input 
              type="text" 
              value={formData.phone_code} 
              onChange={e => handleChange("phone_code", e.target.value)} 
              placeholder="e.g., +93"
            />
          </div>

          <div className="form-group">
            <label>Code</label>
            <input 
              type="text" 
              value={formData.code} 
              onChange={e => handleChange("code", e.target.value.toLowerCase())} 
              placeholder="e.g., af"
            />
          </div>
        </div>
      </div>
    </>
  );
}