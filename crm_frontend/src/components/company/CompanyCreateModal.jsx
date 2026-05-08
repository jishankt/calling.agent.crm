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
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600&display=swap');

        *, *::before, *::after { box-sizing: border-box; }

        .company-overlay {
          position: fixed;
          inset: 0;
          background: rgba(15, 14, 30, 0.55);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          backdrop-filter: blur(5px);
        }

        .company-modal {
          background: #f5f4fb;
          width: 100%;
          height: 100%;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          font-family: 'DM Sans', sans-serif;
          animation: companySlide 0.22s cubic-bezier(0.16, 1, 0.3, 1);
        }

        @keyframes companySlide {
          from { opacity: 0; transform: translateY(14px); }
          to { opacity: 1; transform: translateY(0); }
        }

        /* Header */
        .company-header {
          height: 68px;
          padding: 0 32px;
          border-bottom: 1px solid #e4e2f0;
          background: #fff;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-shrink: 0;
        }

        .company-header-left {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .company-header-icon {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          background: linear-gradient(135deg, #0e8a66, #0a6b50);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .company-header-icon svg {
          width: 18px;
          height: 18px;
          stroke: #fff;
          stroke-width: 2;
        }

        .company-title {
          font-family: 'Sora', sans-serif;
          font-size: 18px;
          font-weight: 600;
          color: #1c1b2e;
          margin: 0;
        }

        .company-subtitle {
          font-size: 12px;
          color: #9b98b8;
          margin-left: 8px;
          font-weight: 400;
        }

        .company-close {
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

        .company-close:hover {
          background: #edeaf8;
          color: #1c1b2e;
          border-color: #c0bde0;
        }

        /* Body */
        .company-body {
          flex: 1;
          overflow-y: auto;
          padding: 28px 32px;
          scroll-behavior: smooth;
        }

        .company-body::-webkit-scrollbar {
          width: 6px;
        }
        .company-body::-webkit-scrollbar-track {
          background: transparent;
        }
        .company-body::-webkit-scrollbar-thumb {
          background: #d0cde8;
          border-radius: 10px;
        }

        /* Two column layout */
        .company-layout {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 24px;
          align-items: start;
        }

        /* Cards */
        .company-card {
          background: #fff;
          border: 1px solid #e4e2f0;
          border-radius: 16px;
          overflow: hidden;
          margin-bottom: 24px;
        }

        .company-card-header {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 18px 24px;
          border-bottom: 1px solid #f0eef8;
          background: #fefefe;
        }

        .company-card-number {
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

        .company-card-title {
          font-family: 'Sora', sans-serif;
          font-size: 13px;
          font-weight: 600;
          color: #1c1b2e;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .company-card-body {
          padding: 24px;
        }

        /* Form elements */
        .company-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
        }

        .company-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .company-group-full {
          grid-column: span 2;
        }

        .company-label {
          font-size: 11.5px;
          font-weight: 600;
          color: #6b6884;
          text-transform: uppercase;
          letter-spacing: 0.4px;
        }

        .company-label-required::after {
          content: ' *';
          color: #e74c3c;
        }

        .company-input,
        .company-select,
        .company-textarea {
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

        .company-textarea {
          height: auto;
          padding: 12px 14px;
          resize: vertical;
          min-height: 80px;
        }

        .company-input:focus,
        .company-select:focus,
        .company-textarea:focus {
          border-color: #0e8a66;
          box-shadow: 0 0 0 3px rgba(14, 138, 102, 0.1);
        }

        .company-input::placeholder,
        .company-textarea::placeholder {
          color: #b5b3c8;
        }

        .company-select {
          appearance: none;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%239b98b8' stroke-width='2.5' stroke-linecap='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");
          background-repeat: no-repeat;
          background-position: right 14px center;
          padding-right: 38px;
          cursor: pointer;
        }

        /* Checkbox */
        .company-checkbox {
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

        .company-checkbox:hover {
          background: #f5f4fb;
          border-color: #c0bde0;
        }

        .company-checkbox input {
          width: 18px;
          height: 18px;
          accent-color: #0e8a66;
          cursor: pointer;
        }

        .company-checkbox span {
          font-size: 13px;
          font-weight: 500;
          color: #2d2a44;
        }

        /* Footer */
        .company-footer {
          padding: 18px 32px;
          border-top: 1px solid #e4e2f0;
          background: #fff;
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 12px;
          flex-shrink: 0;
        }

        .company-btn {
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

        .company-btn-secondary {
          background: #fff;
          border: 1.5px solid #e4e2f0;
          color: #6b6884;
        }

        .company-btn-secondary:hover {
          background: #f5f4fb;
          border-color: #c0bde0;
          color: #1c1b2e;
        }

        .company-btn-primary {
          background: linear-gradient(135deg, #0e8a66, #0a6b50);
          color: #fff;
          font-family: 'Sora', sans-serif;
        }

        .company-btn-primary:hover:not(:disabled) {
          opacity: 0.92;
          transform: translateY(-1px);
        }

        .company-btn-primary:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .company-spinner {
          width: 18px;
          height: 18px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.6s linear infinite;
        }

        /* Responsive */
        @media (max-width: 1024px) {
          .company-layout {
            grid-template-columns: 1fr;
            gap: 20px;
          }
        }

        @media (max-width: 768px) {
          .company-header {
            padding: 0 20px;
          }
          .company-body {
            padding: 20px;
          }
          .company-footer {
            padding: 16px 20px;
            flex-direction: column-reverse;
          }
          .company-btn {
            width: 100%;
            justify-content: center;
          }
          .company-grid {
            grid-template-columns: 1fr;
          }
          .company-group-full {
            grid-column: span 1;
          }
        }
      `}</style>

      <div className="company-overlay" onClick={onClose}>
        <div className="company-modal" onClick={e => e.stopPropagation()}>
          {/* Header */}
          <div className="company-header">
            <div className="company-header-left">
              <div className="company-header-icon">
                <Building2 size={18} />
              </div>
              <h2 className="company-title">
                {isEditing ? "Edit Company" : "New Company"}
                <span className="company-subtitle">· {isEditing ? "Modify core information" : "Initialize organizational entity"}</span>
              </h2>
            </div>
            <button className="company-close" onClick={onClose}>×</button>
          </div>

          {/* Body */}
          <div className="company-body">
            <div className="company-layout">
              {/* Left Column */}
              <div>
                {/* Card 1: Identity & Location */}
                <div className="company-card">
                  <div className="company-card-header">
                    <div className="company-card-number">1</div>
                    <div className="company-card-title">Identity & Location</div>
                  </div>
                  <div className="company-card-body">
                    <div className="company-grid">
                      <div className="company-group">
                        <label className="company-label company-label-required">Company Name</label>
                        <input
                          type="text"
                          className="company-input"
                          required
                          value={formData.company_name}
                          onChange={e => handleChange("company_name", e.target.value)}
                          placeholder="e.g., Acme Corporation"
                        />
                      </div>
                      <div className="company-group">
                        <label className="company-label company-label-required">Abbreviation</label>
                        <input
                          type="text"
                          className="company-input"
                          required
                          value={formData.abbr}
                          onChange={e => handleChange("abbr", e.target.value)}
                          placeholder="e.g., ACME"
                        />
                      </div>
                      <div className="company-group">
                        <label className="company-label company-label-required">Country</label>
                        <select
                          className="company-select"
                          required
                          value={formData.country}
                          onChange={e => handleChange("country", e.target.value)}
                        >
                          <option value="">Select a country...</option>
                          {countriesList.map(c => <option key={c.id} value={c.country_name}>{c.country_name}</option>)}
                        </select>
                      </div>
                      <div className="company-group">
                        <label className="company-label company-label-required">Default Currency</label>
                        <select
                          className="company-select"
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
                </div>

                {/* Card 2: Registration & Defaults */}
                <div className="company-card">
                  <div className="company-card-header">
                    <div className="company-card-number">2</div>
                    <div className="company-card-title">Registration & Defaults</div>
                  </div>
                  <div className="company-card-body">
                    <div className="company-group company-group-full" style={{ marginBottom: '16px' }}>
                      <label className="company-label">Domain</label>
                      <input
                        className="company-input"
                        type="text"
                        value={formData.domain}
                        onChange={e => handleChange("domain", e.target.value)}
                        placeholder="e.g., acme.com"
                      />
                    </div>
                    <div className="company-grid">
                      <div className="company-group">
                        <label className="company-label">Default Letter Head</label>
                        <input 
                          className="company-input" 
                          type="text" 
                          value={formData.default_letter_head} 
                          onChange={e => handleChange("default_letter_head", e.target.value)}
                          placeholder="Standard letterhead"
                        />
                      </div>
                      <div className="company-group">
                        <label className="company-label">Holiday List</label>
                        <input 
                          className="company-input" 
                          type="text" 
                          value={formData.default_holiday_list} 
                          onChange={e => handleChange("default_holiday_list", e.target.value)}
                          placeholder="Default holiday calendar"
                        />
                      </div>
                    </div>
                    <div className="company-group company-group-full" style={{ marginTop: '16px' }}>
                      <label className="company-label">Registration Details</label>
                      <textarea
                        className="company-textarea"
                        rows="3"
                        value={formData.registration_details}
                        onChange={e => handleChange("registration_details", e.target.value)}
                        placeholder="Tax numbers, registration IDs, etc."
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column */}
              <div>
                {/* Card 3: Structure & Tax */}
                <div className="company-card">
                  <div className="company-card-header">
                    <div className="company-card-number">3</div>
                    <div className="company-card-title">Structure & Tax</div>
                  </div>
                  <div className="company-card-body">
                    <div className="company-group company-group-full" style={{ marginBottom: '16px' }}>
                      <label className="company-checkbox">
                        <input type="checkbox" checked={formData.is_group} onChange={e => handleChange("is_group", e.target.checked)} />
                        <span>Is Group Company</span>
                      </label>
                    </div>
                    <div className="company-grid">
                      <div className="company-group">
                        <label className="company-label">Parent Company</label>
                        <select
                          className="company-select"
                          value={formData.parent_company_id || ""}
                          onChange={e => handleChange("parent_company_id", e.target.value)}
                        >
                          <option value="">Select Parent...</option>
                          {companies.filter(c => c.id !== initialData?.id && c.is_group).map(c => (
                            <option key={c.id} value={c.id}>{c.company_name}</option>
                          ))}
                        </select>
                      </div>
                      <div className="company-group">
                        <label className="company-label">Tax ID / GSTIN</label>
                        <input
                          className="company-input"
                          type="text"
                          value={formData.tax_id}
                          onChange={e => handleChange("tax_id", e.target.value)}
                          placeholder="e.g., 22AAAAA0000A1Z"
                        />
                      </div>
                      <div className="company-group company-group-full">
                        <label className="company-label">Establishment Date</label>
                        <input
                          className="company-input"
                          type="date"
                          value={formData.date_of_establishment || ""}
                          onChange={e => handleChange("date_of_establishment", e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="company-footer">
            <button 
              type="button" 
              className="company-btn company-btn-secondary" 
              onClick={onClose}
            >
              Cancel
            </button>
            <button 
              type="button" 
              className="company-btn company-btn-primary" 
              onClick={handleSubmit} 
              disabled={loading}
            >
              {loading ? (
                <>
                  <div className="company-spinner"></div>
                  Saving...
                </>
              ) : (
                <>
                  <Building2 size={16} />
                  {isEditing ? "Update Company" : "Create Company"}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}