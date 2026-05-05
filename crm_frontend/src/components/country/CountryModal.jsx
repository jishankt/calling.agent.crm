import { useState, useEffect } from "react";
import { 
  X, 
  Globe, 
  Clock, 
  Calendar, 
  Hash, 
  MapPin, 
  Info
} from "lucide-react";
import { API_BASE_URL } from "../../config";

const INITIAL_FORM = { 
  country_name: "", 
  date_format: "dd-mm-yyyy", 
  time_format: "HH:mm:ss", 
  time_zones: "", 
  code: "",
  phone_code: ""
};

export default function CountryModal({ isOpen, onClose, onSubmit, initialData, isEditing }) {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setFormData(initialData || INITIAL_FORM);
    }
  }, [isOpen, initialData]);

  const handleChange = (field, value) => setFormData(prev => ({ ...prev, [field]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.country_name) return alert("Country Name is required");
    
    setLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const url = isEditing ? `${API_BASE_URL}/api/countries/${initialData.id}` : `${API_BASE_URL}/api/countries`;
      const method = isEditing ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        onSubmit();
        if (!isEditing) setFormData(INITIAL_FORM);
      } else {
        const err = await response.json();
        alert(err.detail || "Error saving country");
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="country-modal-overlay" onClick={onClose}>
      <style>{`
        .country-modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(15, 23, 42, 0.6);
          backdrop-filter: blur(8px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          padding: 40px;
          font-family: 'Inter', sans-serif;
        }
        .modal-container {
          background: rgba(255, 255, 255, 0.95);
          width: 100%;
          max-width: 600px;
          max-height: 90vh;
          border-radius: 24px;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
          display: flex;
          flex-direction: column;
          overflow: hidden;
          border: 1px solid rgba(255, 255, 255, 0.3);
        }
        .modal-header {
          padding: 24px 32px;
          background: white;
          border-bottom: 1px solid #f1f5f9;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .header-left h2 {
          font-size: 20px;
          font-weight: 800;
          color: #1e293b;
          margin: 0;
          letter-spacing: -0.02em;
        }
        .header-left p {
          font-size: 13px;
          color: #64748b;
          margin: 4px 0 0 0;
        }
        .close-btn {
          width: 40px;
          height: 40px;
          border-radius: 12px;
          border: 1px solid #e2e8f0;
          background: white;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          color: #64748b;
          transition: all 0.2s;
        }
        .close-btn:hover { background: #f1f5f9; color: #1e293b; transform: rotate(90deg); }
        .modal-body {
          padding: 32px;
          overflow-y: auto;
          background: #f8fafc;
          flex: 1;
        }
        .section-card {
          background: white;
          border-radius: 16px;
          border: 1px solid #e2e8f0;
          padding: 24px;
          margin-bottom: 24px;
          box-shadow: 0 1px 3px rgba(0,0,0,0.05);
        }
        .section-title {
          font-size: 14px;
          font-weight: 700;
          color: #1e293b;
          margin-bottom: 20px;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .form-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
        }
        .form-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .form-group label {
          font-size: 12px;
          font-weight: 600;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }
        .field-input {
          padding: 12px 16px;
          border-radius: 12px;
          border: 1.5px solid #e2e8f0;
          font-size: 14px;
          outline: none;
          transition: all 0.2s;
          background: #fff;
        }
        .field-input:focus {
          border-color: #4361ee;
          box-shadow: 0 0 0 4px rgba(67, 97, 238, 0.1);
        }
        .modal-footer {
          padding: 24px 32px;
          background: white;
          border-top: 1px solid #f1f5f9;
          display: flex;
          justify-content: flex-end;
          gap: 12px;
        }
        .btn-cancel {
          padding: 12px 24px;
          border-radius: 12px;
          border: 1px solid #e2e8f0;
          background: white;
          font-weight: 700;
          color: #64748b;
          cursor: pointer;
        }
        .btn-save {
          padding: 12px 32px;
          border-radius: 12px;
          background: #4361ee;
          color: white;
          border: none;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.2s;
          box-shadow: 0 4px 12px rgba(67, 97, 238, 0.2);
        }
        .btn-save:hover { background: #3a56d4; transform: translateY(-1px); }
        .btn-save:disabled { background: #94a3b8; transform: none; cursor: not-allowed; }
      `}</style>

      <div className="modal-container" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div className="header-left">
            <h2>{isEditing ? "Edit Country" : "New Country"}</h2>
            <p>{isEditing ? "Modify regional localization settings" : "Add a new country to the regional list"}</p>
          </div>
          <button className="close-btn" onClick={onClose}><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body">
          <div className="section-card">
            <div className="section-title"><Globe size={18} color="#4361ee" /> Identity</div>
            <div className="form-grid">
              <div className="form-group" style={{ gridColumn: 'span 2' }}>
                <label>Country Name *</label>
                <input 
                  type="text" 
                  className="field-input"
                  required 
                  value={formData.country_name} 
                  onChange={e => handleChange("country_name", e.target.value)} 
                />
              </div>
              <div className="form-group">
                <label>Code (ISO)</label>
                <input 
                  type="text" 
                  className="field-input"
                  value={formData.code || ""} 
                  onChange={e => handleChange("code", e.target.value)} 
                />
              </div>
              <div className="form-group">
                <label>Phone Code</label>
                <input 
                  type="text" 
                  className="field-input"
                  value={formData.phone_code || ""} 
                  onChange={e => handleChange("phone_code", e.target.value)} 
                />
              </div>
            </div>
          </div>

          <div className="section-card">
            <div className="section-title"><Clock size={18} color="#4361ee" /> Localization</div>
            <div className="form-grid">
              <div className="form-group">
                <label>Date Format</label>
                <input 
                  className="field-input"
                  type="text" 
                  value={formData.date_format} 
                  onChange={e => handleChange("date_format", e.target.value)} 
                />
              </div>
              <div className="form-group">
                <label>Time Format</label>
                <input 
                  className="field-input"
                  type="text" 
                  value={formData.time_format} 
                  onChange={e => handleChange("time_format", e.target.value)} 
                />
              </div>
              <div className="form-group" style={{ gridColumn: 'span 2' }}>
                <label>Time Zones</label>
                <textarea
                  className="field-input"
                  rows="3"
                  value={formData.time_zones || ""}
                  onChange={e => handleChange("time_zones", e.target.value)}
                  placeholder="Asia/Kabul&#10;Asia/Kolkata"
                />
              </div>
            </div>
          </div>
        </form>

        <div className="modal-footer">
          <button className="btn-cancel" onClick={onClose}>Cancel</button>
          <button className="btn-save" onClick={handleSubmit} disabled={loading}>
            {loading ? "Saving..." : "Save Country"}
          </button>
        </div>
      </div>
    </div>
  );
}