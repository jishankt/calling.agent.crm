import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Globe,
  Clock,
  Calendar,
  Hash,
  ChevronLeft,
  Save,
  Info
} from "lucide-react";
import { API_BASE_URL } from "../../config";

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
    <div className="country-form-page">
      <style>{`
        .country-form-page {
          padding: 32px 40px;
          background: #f8f9fc;
          min-height: 100vh;
          font-family: 'Inter', sans-serif;
        }
        .top-bar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 32px;
        }
        .back-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          background: none;
          border: none;
          color: #64748b;
          font-weight: 600;
          cursor: pointer;
          transition: color 0.2s;
        }
        .back-btn:hover { color: #1e293b; }
        .page-title h1 {
          font-size: 24px;
          font-weight: 800;
          color: #1e293b;
          margin: 0;
        }
        .header-actions {
          display: flex;
          gap: 12px;
        }
        .save-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 24px;
          background: #4361ee;
          color: white;
          border: none;
          border-radius: 12px;
          font-weight: 700;
          cursor: pointer;
          box-shadow: 0 4px 12px rgba(67, 97, 238, 0.2);
        }
        .save-btn:disabled { background: #94a3b8; cursor: not-allowed; }

        .form-container {
          max-width: 800px;
        }
        .section-card {
          background: white;
          border-radius: 16px;
          border: 1px solid #e2e8f0;
          padding: 32px;
          margin-bottom: 24px;
          box-shadow: 0 1px 3px rgba(0,0,0,0.05);
        }
        .section-title {
          font-size: 14px;
          font-weight: 700;
          color: #1e293b;
          margin-bottom: 24px;
          display: flex;
          align-items: center;
          gap: 10px;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }
        .form-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 24px;
        }
        .form-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .form-group.full { grid-column: span 2; }
        .form-group label {
          font-size: 12px;
          font-weight: 600;
          color: #64748b;
          text-transform: uppercase;
        }
        .field-input {
          padding: 12px 16px;
          border: 1.5px solid #e2e8f0;
          border-radius: 12px;
          font-size: 14px;
          outline: none;
          transition: all 0.2s;
        }
        .field-input:focus {
          border-color: #4361ee;
          box-shadow: 0 0 0 4px rgba(67, 97, 238, 0.1);
        }
        .help-text { font-size: 12px; color: #94a3b8; margin-top: 4px; }
      `}</style>

      <div className="top-bar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <button className="back-btn" onClick={() => navigate('/countries')}>
            <ChevronLeft size={20} /> Back
          </button>
          <div className="page-title">
            <h1>New Country</h1>
          </div>
        </div>
        <div className="header-actions">
          <button className="save-btn" onClick={handleSubmit} disabled={loading}>
            <Save size={18} /> {loading ? "Saving..." : "Save Country"}
          </button>
        </div>
      </div>

      <div className="form-container">
        <div className="section-card">
          <div className="section-title"><Globe size={18} color="#4361ee" /> Identity & Region</div>
          <div className="form-grid">
            <div className="form-group full">
              <label>Country Name *</label>
              <input
                type="text"
                className="field-input"
                value={formData.country_name}
                onChange={e => handleChange("country_name", e.target.value)}
                placeholder="e.g., Afghanistan"
              />
            </div>
            <div className="form-group">
              <label>ISO Code</label>
              <input
                type="text"
                className="field-input"
                value={formData.code}
                onChange={e => handleChange("code", e.target.value.toLowerCase())}
                placeholder="e.g., af"
              />
            </div>
            <div className="form-group">
              <label>Phone Code</label>
              <input
                type="text"
                className="field-input"
                value={formData.phone_code}
                onChange={e => handleChange("phone_code", e.target.value)}
                placeholder="e.g., +93"
              />
            </div>
          </div>
        </div>

        <div className="section-card">
          <div className="section-title"><Clock size={18} color="#4361ee" /> Localization Settings</div>
          <div className="form-grid">
            <div className="form-group">
              <label>Date Format</label>
              <input
                type="text"
                className="field-input"
                value={formData.date_format}
                onChange={e => handleChange("date_format", e.target.value)}
                placeholder="dd-mm-yyyy"
              />
            </div>
            <div className="form-group">
              <label>Time Format</label>
              <input
                type="text"
                className="field-input"
                value={formData.time_format}
                onChange={e => handleChange("time_format", e.target.value)}
                placeholder="HH:mm:ss"
              />
            </div>
            <div className="form-group full">
              <label>Time Zones</label>
              <textarea
                rows="4"
                className="field-input"
                value={formData.time_zones}
                onChange={e => handleChange("time_zones", e.target.value)}
                placeholder="Asia/Kabul&#10;Asia/Kolkata"
              />
              <div className="help-text">Add multiple time zones separated by new lines</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

