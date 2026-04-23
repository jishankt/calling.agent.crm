import { useState, useEffect } from "react";
import { API_BASE_URL } from "../../config";

const modalCss = `
  /* Same base CSS from your Lead Modal */
  .modal-overlay { position: fixed; inset: 0; background: rgba(0, 0, 0, 0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }
  .modal-container { background: #ffffff; width: 800px; max-width: 95vw; max-height: 90vh; display: flex; flex-direction: column; border-radius: 16px; overflow: hidden; font-family: 'Inter', sans-serif; }
  .modal-header { padding: 24px 32px; border-bottom: 1px solid #e9ecef; display: flex; justify-content: space-between; align-items: center; background: #fff; }
  .modal-header h2 { font-size: 24px; font-weight: 700; color: #1a1f2e; }
  .close-btn { background: none; border: none; font-size: 28px; cursor: pointer; color: #868e96; }
  .modal-body { flex: 1; overflow-y: auto; padding: 32px; background: #f8f9fa; }
  .two-col-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 24px; margin-bottom: 24px; background: #fff; padding: 24px; border-radius: 12px; border: 1px solid #e9ecef; }
  .full-col { grid-column: span 2; }
  .form-group { display: flex; flex-direction: column; gap: 8px; }
  .form-group label { font-size: 14px; font-weight: 600; color: #495057; }
  .form-group label .req { color: #e03131; }
  .form-group input, .form-group select, .form-group textarea { padding: 12px 16px; border: 1.5px solid #dee2e6; border-radius: 8px; font-size: 15px; font-family: inherit; background-color: #fff; }
  .form-group input:focus, .form-group select:focus, .form-group textarea:focus { border-color: #4263eb; outline: none; box-shadow: 0 0 0 3px rgba(66, 99, 235, 0.1); }
  .checkbox-group { display: flex; align-items: center; gap: 10px; cursor: pointer; font-weight: 500; font-size: 15px; margin-top: 10px; }
  .checkbox-group input { width: 18px; height: 18px; accent-color: #4263eb; }
  .modal-footer { padding: 20px 32px; border-top: 1px solid #e9ecef; display: flex; justify-content: flex-end; gap: 16px; background: #fff; }
  .btn { padding: 12px 24px; border-radius: 8px; font-size: 15px; font-weight: 600; cursor: pointer; border: none; }
  .btn-secondary { background: #f1f3f5; color: #495057; }
  .btn-primary { background: #4263eb; color: #fff; }
`;

const INITIAL_FORM = {
  company_name: "", abbr: "", default_currency: "", country: "",
  is_group: false, default_holiday_list: "", default_letter_head: "",
  tax_id: "", domain: "", date_of_establishment: "", parent_company_id: "",
  registration_details: ""
};

export default function CompanyCreateModal({ isOpen, onClose, onSubmit, initialData, isEditing }) {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(false);
  const [companies, setCompanies] = useState([]); // For parent company dropdown
  const [countriesList, setCountriesList] = useState([]); // For countries dropdown
  const [currenciesList, setCurrenciesList] = useState([]); // For currencies dropdown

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
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/api/companies`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) setCompanies(await res.json());
    } catch (e) { console.error(e); }
  };

  const fetchCountries = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/api/countries`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) setCountriesList(await res.json());
    } catch (e) { console.error("Error fetching countries", e); }
  };

  const fetchCurrencies = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/api/currencies`, {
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
      const token = localStorage.getItem('access_token');
      const url = isEditing ? `${API_BASE_URL}/api/companies/${initialData.id}` : `${API_BASE_URL}/api/companies`;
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
      <style>{modalCss}</style>
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-container" onClick={e => e.stopPropagation()}>
          <div className="modal-header">
            <h2>{isEditing ? "Edit Company" : "New Company"}</h2>
            <button className="close-btn" onClick={onClose}>&times;</button>
          </div>

          <form onSubmit={handleSubmit} className="modal-body">
            <div className="two-col-grid">
              <div className="form-group">
                <label>Company Name <span className="req">*</span></label>
                <input type="text" required value={formData.company_name} onChange={e => handleChange("company_name", e.target.value)} />
              </div>
              <div className="form-group">
                <label>Default Letter Head</label>
                <input type="text" value={formData.default_letter_head} onChange={e => handleChange("default_letter_head", e.target.value)} />
              </div>

              <div className="form-group">
                <label>Abbr <span className="req">*</span></label>
                <input type="text" required value={formData.abbr} onChange={e => handleChange("abbr", e.target.value)} />
              </div>
              <div className="form-group">
                <label>Tax ID</label>
                <input type="text" value={formData.tax_id} onChange={e => handleChange("tax_id", e.target.value)} />
              </div>

              <div className="form-group">
                <label>Default Currency <span className="req">*</span></label>
                <select
                  required
                  value={formData.default_currency}
                  onChange={e => handleChange("default_currency", e.target.value)}
                >
                  <option value="">Select currency...</option>
                  {currenciesList.map(curr => (
                    <option key={curr.id} value={curr.currency_name}>
                      {curr.currency_name} ({curr.symbol})
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Domain</label>
                <input type="text" value={formData.domain} onChange={e => handleChange("domain", e.target.value)} />
              </div>

              <div className="form-group">
                <label>Country <span className="req">*</span></label>
                <select
                  required
                  value={formData.country}
                  onChange={e => handleChange("country", e.target.value)}
                >
                  <option value="">Select a country...</option>
                  {countriesList.map(c => (
                    <option key={c.id} value={c.country_name}>
                      {c.country_name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Date of Establishment</label>
                <input type="date" value={formData.date_of_establishment || ""} onChange={e => handleChange("date_of_establishment", e.target.value)} />
              </div>

              <div className="form-group">
                <label className="checkbox-group">
                  <input type="checkbox" checked={formData.is_group} onChange={e => handleChange("is_group", e.target.checked)} />
                  Is Group
                </label>
              </div>
              <div className="form-group">
                <label>Parent Company</label>
                <select value={formData.parent_company_id || ""} onChange={e => handleChange("parent_company_id", e.target.value)}>
                  <option value="">Select Parent...</option>
                  {companies.filter(c => c.id !== initialData?.id && c.is_group).map(c => (
                    <option key={c.id} value={c.id}>{c.company_name}</option>
                  ))}
                </select>
              </div>

              <div className="form-group full-col">
                <label>Default Holiday List</label>
                <input type="text" value={formData.default_holiday_list} onChange={e => handleChange("default_holiday_list", e.target.value)} />
              </div>
            </div>

            <div className="two-col-grid" style={{ marginBottom: 0 }}>
              <div className="form-group full-col">
                <label>Registration Details</label>
                <textarea
                  rows="4"
                  value={formData.registration_details}
                  onChange={e => handleChange("registration_details", e.target.value)}
                  placeholder="Company registration numbers for your reference. Tax numbers etc."
                />
              </div>
            </div>
          </form>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="button" className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
              {loading ? "Saving..." : "Save Company"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}