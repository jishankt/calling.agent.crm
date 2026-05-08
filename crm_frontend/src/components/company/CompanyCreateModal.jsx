import { useState, useEffect } from "react";
import {
  X,
  Building2,
  Globe,
  MapPin,
  Briefcase,
  Calendar,
  ShieldCheck,
  FileText,
  Info
} from "lucide-react";
import { API_BASE_URL } from "../../config";

const INITIAL_FORM = {
  company_name: "", abbr: "", default_currency: "", country: "",
  is_group: false, default_holiday_list: "", default_letter_head: "",
  tax_id: "", domain: "", date_of_establishment: "", parent_company_id: "",
  registration_details: ""
};

export default function CompanyCreateModal({ isOpen, onClose, onSubmit, initialData, isEditing }) {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(false);
  const [companies, setCompanies] = useState([]);
  const [countriesList, setCountriesList] = useState([]);
  const [currenciesList, setCurrenciesList] = useState([]);

  useEffect(() => {
    if (isOpen) {
      setFormData(initialData || INITIAL_FORM);
      fetchParentCompanies();
      fetchCountries();
      fetchCurrencies();
    }
  }, [isOpen, initialData]);

  const fetchParentCompanies = async () => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}/companies`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) setCompanies(await res.json());
    } catch (e) { console.error(e); }
  };

  const fetchCountries = async () => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}/countries`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) setCountriesList(await res.json());
    } catch (e) { console.error("Error fetching countries", e); }
  };

  const fetchCurrencies = async () => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}/currencies`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setCurrenciesList(data.filter(c => c.enabled));
      }
    } catch (e) { console.error("Error fetching currencies", e); }
  };

  const handleChange = (field, value) => setFormData(prev => ({ ...prev, [field]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const payload = { ...formData };
    if (!payload.date_of_establishment) payload.date_of_establishment = null;
    if (!payload.parent_company_id) payload.parent_company_id = null;

    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const url = isEditing ? `${API_BASE_URL}/companies/${initialData.id}` : `${API_BASE_URL}/companies`;
      const method = isEditing ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        onSubmit(await response.json());
        if (!isEditing) setFormData(INITIAL_FORM);
      } else {
        const err = await response.json();
        alert(err.detail || "Error saving company");
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="company-modal-overlay" onClick={onClose}>
      <style>{`
        .company-modal-overlay {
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
          max-width: 850px;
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
        .checkbox-group {
          display: flex;
          align-items: center;
          gap: 10px;
          cursor: pointer;
          font-size: 14px;
          font-weight: 600;
          color: #1e293b;
          margin-top: 10px;
        }
        .checkbox-group input { width: 18px; height: 18px; accent-color: #4361ee; }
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
            <h2>{isEditing ? "Edit Company" : "New Company"}</h2>
            <p>{isEditing ? "Modify your company's core information" : "Initialize a new organizational entity"}</p>
          </div>
          <button className="close-btn" onClick={onClose}><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body">
          <div className="section-card">
            <div className="section-title"><Building2 size={18} color="#4361ee" /> Identity & Location</div>
            <div className="form-grid">
              <div className="form-group">
                <label>Company Name *</label>
                <input
                  type="text"
                  className="field-input"
                  required
                  value={formData.company_name}
                  onChange={e => handleChange("company_name", e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>Abbreviation *</label>
                <input
                  type="text"
                  className="field-input"
                  required
                  value={formData.abbr}
                  onChange={e => handleChange("abbr", e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>Country *</label>
                <select
                  className="field-input"
                  required
                  value={formData.country}
                  onChange={e => handleChange("country", e.target.value)}
                >
                  <option value="">Select a country...</option>
                  {countriesList.map(c => <option key={c.id} value={c.country_name}>{c.country_name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Default Currency *</label>
                <select
                  className="field-input"
                  required
                  value={formData.default_currency}
                  onChange={e => handleChange("default_currency", e.target.value)}
                >
                  <option value="">Select currency...</option>
                  {currenciesList.map(curr => (
                    <option key={curr.id} value={curr.currency_name}>{curr.currency_name} ({curr.symbol})</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="section-card">
            <div className="section-title"><ShieldCheck size={18} color="#4361ee" /> Structure & Tax</div>
            <div className="form-grid">
              <div className="form-group">
                <label className="checkbox-group">
                  <input type="checkbox" checked={formData.is_group} onChange={e => handleChange("is_group", e.target.checked)} />
                  Is Group Company
                </label>
              </div>
              <div className="form-group">
                <label>Parent Company</label>
                <select
                  className="field-input"
                  value={formData.parent_company_id || ""}
                  onChange={e => handleChange("parent_company_id", e.target.value)}
                >
                  <option value="">Select Parent...</option>
                  {companies.filter(c => c.id !== initialData?.id && c.is_group).map(c => (
                    <option key={c.id} value={c.id}>{c.company_name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Tax ID / GSTIN</label>
                <input
                  className="field-input"
                  type="text"
                  value={formData.tax_id}
                  onChange={e => handleChange("tax_id", e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>Establishment Date</label>
                <input
                  className="field-input"
                  type="date"
                  value={formData.date_of_establishment || ""}
                  onChange={e => handleChange("date_of_establishment", e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="section-card">
            <div className="section-title"><FileText size={18} color="#4361ee" /> Registration & Defaults</div>
            <div className="form-group" style={{ marginBottom: '20px' }}>
              <label>Domain</label>
              <input
                className="field-input"
                type="text"
                value={formData.domain}
                onChange={e => handleChange("domain", e.target.value)}
              />
            </div>
            <div className="form-grid" style={{ marginBottom: '20px' }}>
              <div className="form-group">
                <label>Default Letter Head</label>
                <input className="field-input" type="text" value={formData.default_letter_head} onChange={e => handleChange("default_letter_head", e.target.value)} />
              </div>
              <div className="form-group">
                <label>Holiday List</label>
                <input className="field-input" type="text" value={formData.default_holiday_list} onChange={e => handleChange("default_holiday_list", e.target.value)} />
              </div>
            </div>
            <div className="form-group">
              <label>Registration Details</label>
              <textarea
                className="field-input"
                rows="3"
                value={formData.registration_details}
                onChange={e => handleChange("registration_details", e.target.value)}
                placeholder="Tax numbers, registration IDs, etc."
              />
            </div>
          </div>
        </form>

        <div className="modal-footer">
          <button className="btn-cancel" onClick={onClose}>Cancel</button>
          <button className="btn-save" onClick={handleSubmit} disabled={loading}>
            {loading ? "Saving..." : "Save Company"}
          </button>
        </div>
      </div>
    </div>
  );
}
