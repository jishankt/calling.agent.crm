import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Globe,
  Clock,
  Calendar as CalendarIcon,
  Hash,
  ChevronLeft,
  Save,
  Trash2,
  Info,
  MapPin
} from "lucide-react";
import { API_BASE_URL } from "../../config";

export default function CountryDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState(null);
  const [canWrite, setCanWrite] = useState(false);
const [canDelete, setCanDelete] = useState(false);
const [permissionsLoaded, setPermissionsLoaded] = useState(false);


  useEffect(() => {
    fetchCountryDetails();
  }, [id]);

  const fetchCountryDetails = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/countries`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const countries = await response.json();
        const currentData = countries.find(c => c.id.toString() === id);
        if (currentData) {
          setFormData(currentData);
        } else {
          navigate('/countries');
        }
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
  const checkPermissions = async () => {
    const token = localStorage.getItem('access_token');
    if (!token) return;
    try {
      const decoded = JSON.parse(atob(token.split('.')[1]));
      const res = await fetch(`${API_BASE_URL}/role-permissions/${decoded.role}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      const perm = data.permissions?.find(p => p.doctype === "Country");
      setCanWrite(perm?.can_write || false);
      setCanDelete(perm?.can_delete || false);
      setPermissionsLoaded(true);
    } catch (err) {
      console.error("Permission check failed:", err);
      setPermissionsLoaded(true);
    }
  };
  checkPermissions();
}, []);


  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleUpdate = async () => {
    setSaving(true);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/countries/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        alert("Saved successfully!");
        fetchCountryDetails();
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
    if (!canDelete) return; // ? ADD THIS
    if (!window.confirm("Are you sure you want to delete this country?")) return;
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/countries/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        navigate('/countries');
      } else {
        alert("Failed to delete");
      }
    } catch (error) {
      console.error(error);
    }
  };

  if (loading || !formData) return <div className="loading-screen"><div className="spinner"></div></div>;

  return (
    <div className="country-details-page">
      <style>{`
        .country-details-page {
          display: flex;
          height: 100vh;
          background: #f8f9fc;
          font-family: 'Inter', sans-serif;
          overflow: hidden;
        }
        .sidebar {
          width: 280px;
          background: white;
          border-right: 1px solid #e2e8f0;
          display: flex;
          flex-direction: column;
          z-index: 10;
        }
        .sidebar-header {
          padding: 40px 24px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 16px;
          border-bottom: 1px solid #f1f5f9;
        }
        .country-avatar {
          width: 100px;
          height: 100px;
          background: linear-gradient(135deg, #4361ee, #4cc9f0);
          border-radius: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          box-shadow: 0 10px 25px rgba(67, 97, 238, 0.2);
        }
        
        .main-content {
          flex: 1;
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }
        .topbar {
          height: 72px;
          background: white;
          border-bottom: 1px solid #e2e8f0;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 32px;
          flex-shrink: 0;
        }
        .topbar-left { display: flex; align-items: center; gap: 16px; }
        .page-title { font-size: 18px; font-weight: 700; color: #1e293b; }
        .topbar-right { display: flex; gap: 12px; }
        .icon-btn {
          width: 40px;
          height: 40px;
          border-radius: 10px;
          border: 1px solid #e2e8f0;
          background: white;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          color: #64748b;
          transition: all 0.2s;
        }
        .icon-btn:hover { border-color: #ef4444; color: #ef4444; background: #fef2f2; }
        .save-btn {
          padding: 0 24px;
          background: #4361ee;
          color: white;
          border: none;
          border-radius: 10px;
          font-weight: 700;
          font-size: 14px;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
          box-shadow: 0 4px 12px rgba(67, 97, 238, 0.2);
        }
        .save-btn:disabled { background: #94a3b8; transform: none; cursor: not-allowed; }

        .scroll-area {
          flex: 1;
          overflow-y: auto;
          padding: 32px 40px;
          background: #f8fafc;
        }
        .info-card {
          background: white;
          border-radius: 16px;
          border: 1px solid #e2e8f0;
          margin-bottom: 24px;
          padding: 32px;
          box-shadow: 0 1px 3px rgba(0,0,0,0.05);
          max-width: 800px;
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
          background: #fff;
        }
        .field-input:focus {
          border-color: #4361ee;
          box-shadow: 0 0 0 4px rgba(67, 97, 238, 0.1);
        }
        .loading-screen { padding: 40px; text-align: center; }
        .spinner { width: 40px; height: 40px; border: 3px solid #f1f5f9; border-top-color: #4361ee; border-radius: 50%; animation: spin 1s linear infinite; margin: 0 auto; }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>

      <div className="sidebar">
        <div className="sidebar-header">
          <div className="country-avatar">
            <Globe size={42} strokeWidth={1.5} />
          </div>
        </div>
      </div>

      <div className="main-content">
        <div className="topbar">
          <div className="topbar-left">
            <button className="icon-btn" style={{ width: 'auto', padding: '0 12px', gap: '8px' }} onClick={() => navigate('/countries')}>
              <ChevronLeft size={18} /> Back
            </button>
            <span className="page-title">{formData.country_name}</span>
          </div>
<div className="topbar-right">
  {permissionsLoaded && canDelete && (
    <button className="icon-btn" title="Delete" onClick={handleDelete}>
      <Trash2 size={18} />
    </button>
  )}
  {permissionsLoaded && canWrite && (
    <button className="save-btn" onClick={handleUpdate} disabled={saving}>
      <Save size={18} /> {saving ? "Saving..." : "Save Changes"}
    </button>
  )}
</div>
        </div>

        <div className="scroll-area">
          <div className="info-card">
            <div className="section-title"><Globe size={18} color="#4361ee" /> Core Identity</div>
            <div className="form-grid">
              <div className="form-group full">
                <label>Country Name *</label>
                <input
                  type="text"
                  className="field-input"
                  value={formData.country_name}
                  onChange={e => handleChange("country_name", e.target.value)}
                  disabled={!canWrite} // ? ADD THIS
                  style={{ background: !canWrite ? '#f8fafc' : 'white' }}
                />
              </div>
              <div className="form-group">
                <label>ISO Code</label>
                <input
                  type="text"
                  className="field-input"
                  value={formData.code || ""}
                  onChange={e => handleChange("code", e.target.value.toLowerCase())}
                  disabled={!canWrite} // ? ADD THIS
                  style={{ background: !canWrite ? '#f8fafc' : 'white' }}
                />
              </div>
              <div className="form-group">
                <label>Phone Code</label>
                <input
                  type="text"
                  className="field-input"
                  value={formData.phone_code || ""}
                  onChange={e => handleChange("phone_code", e.target.value)}
                  disabled={!canWrite} // ? ADD THIS
                  style={{ background: !canWrite ? '#f8fafc' : 'white' }}
                />
              </div>
            </div>
          </div>

          <div className="info-card">
            <div className="section-title"><Clock size={18} color="#4361ee" /> Localization & Time</div>
            <div className="form-grid">
              <div className="form-group">
                <label>Date Format</label>
                <input
                  type="text"
                  className="field-input"
                  value={formData.date_format || ""}
                  onChange={e => handleChange("date_format", e.target.value)}
                  disabled={!canWrite} // ? ADD THIS
                  style={{ background: !canWrite ? '#f8fafc' : 'white' }}
                />
              </div>
              <div className="form-group">
                <label>Time format</label>
                <input
                  type="text"
                  className="field-input"
                  value={formData.time_format || ""}
                  onChange={e => handleChange("time_format", e.target.value)}
                  disabled={!canWrite} // ? ADD THIS
                  style={{ background: !canWrite ? '#f8fafc' : 'white' }}
                />
              </div>
              <div className="form-group full">
                <label>Time Zones</label>
                <textarea
                  rows="5"
                  className="field-input"
                  value={formData.time_zones || ""}
                  onChange={e => handleChange("time_zones", e.target.value)}
                  disabled={!canWrite} // ? ADD THIS
                  style={{ background: !canWrite ? '#f8fafc' : 'white' }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}



