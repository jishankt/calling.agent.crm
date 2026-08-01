import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, useLocation } from 'react-router-dom';
import { API_BASE_URL } from '../../config';
import TaxTableComponent from '../taxTable/TaxTableComponent';

const CreatePurchaseTaxesChargesTemplate = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Header State
  const [template, setTemplate] = useState({
    title: '',
    company: '',
    is_default: false,
    disabled: false,
    is_inter_state: false,
    tax_category: ''
  });

  // --- Company Fetch States ---
  const [companyList, setCompanyList] = useState([]);
  const [showCompanyMenu, setShowCompanyMenu] = useState(false);
  const [companySearch, setCompanySearch] = useState('');

  // --- Tax Category Fetch States ---
  const [taxCategoryList, setTaxCategoryList] = useState([]);
  const [showTaxMenu, setShowTaxMenu] = useState(false);
  const [taxSearch, setTaxSearch] = useState('');

  // --- Accounts Fetch State ---
  const [accountsList, setAccountsList] = useState([]);

  // Child Table State (Taxes) - initialized with a default row
  const [taxes, setTaxes] = useState([{
    id: Date.now() + Math.random(),
    type: "Actual",
    account_head: "",
    tax_rate: 0,
    amount: 0,
    total: 0
  }]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCompanies();
    fetchTaxCategories();
    fetchAccounts();
  }, []);

  const fetchCompanies = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await axios.get(`${API_BASE_URL}/companies`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCompanyList(response.data);
    } catch (error) {
      console.error("Error fetching companies:", error);
    }
  };

  const fetchTaxCategories = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await axios.get(`${API_BASE_URL}/tax-categories`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTaxCategoryList(response.data);
    } catch (error) {
      console.error("Error fetching tax categories:", error);
    }
  };

  const fetchAccounts = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await axios.get(`${API_BASE_URL}/accounts`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (Array.isArray(response.data)) {
        setAccountsList(response.data);
      } else if (response.data && Array.isArray(response.data.data)) {
        setAccountsList(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching accounts:", error);
    }
  };

  const handleTemplateChange = (e) => {
    const { name, value, type, checked } = e.target;
    setTemplate({ ...template, [name]: type === 'checkbox' ? checked : value });
  };

  const handleTaxChange = (id, field, value) => {
    setTaxes(prevTaxes => prevTaxes.map(tax => {
      if (tax.id !== id) return tax;
      const updated = { ...tax, [field]: value };
      if (field === "amount" || field === "tax_rate") {
        updated.total = (Number(updated.amount || 0) * Number(updated.tax_rate || 0)) / 100;
      }
      return updated;
    }));
  };

  const addTaxRow = () => {
    setTaxes(prev => [
      ...prev,
      {
        id: Date.now() + Math.random(),
        type: "Actual",
        account_head: "",
        tax_rate: 0,
        amount: 0,
        total: 0
      }
    ]);
  };

  const removeTaxRow = (id) => {
    setTaxes(prev => prev.filter(t => t.id !== id));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!template.title.trim()) {
      setError("Please enter a Template Title.");
      return;
    }
    setLoading(true);
    setError('');
    
    const finalData = { ...template, taxes };
    
    try {
      const token = localStorage.getItem('access_token');
      const response = await axios.post(`${API_BASE_URL}/purchase-taxes-templates`, finalData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      alert("Purchase Taxes and Charges Template saved successfully!");
      if (location.state?.returnUrl) {
        sessionStorage.setItem('newlyCreatedPurchaseTaxesTemplate', finalData.title || response.data?.title || '');
        navigate(location.state.returnUrl);
      } else {
        navigate('/purchase-taxes-templates');
      }
    } catch (error) {
      console.error("Error saving template:", error);
      setError(error.response?.data?.detail || "Failed to save template. Please check console.");
    } finally {
      setLoading(false);
    }
  };

  const styles = `
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600;700&display=swap');

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    .pt-container {
      background: #f1f5f9;
      min-height: calc(100vh - 60px);
      display: flex;
      flex-direction: column;
      font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: #1e293b;
    }

    .pt-header {
      height: 64px;
      padding: 0 28px;
      background: #ffffff;
      border-bottom: 1px solid #dde3ea;
      display: flex;
      align-items: center;
      justify-content: space-between;
      position: sticky;
      top: 0;
      z-index: 50;
    }

    .pt-header-left {
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .pt-menu-btn {
      background: none;
      border: none;
      font-size: 20px;
      color: #475569;
      cursor: pointer;
      display: flex;
      align-items: center;
      padding: 4px;
      border-radius: 6px;
    }

    .pt-menu-btn:hover {
      background: #f8fafc;
      color: #0f172a;
    }

    .pt-header-title {
      font-family: 'Sora', sans-serif;
      font-size: 18px;
      font-weight: 600;
      color: #0369a1;
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .pt-badge-notsaved {
      background: #fff7ed;
      color: #ea580c;
      font-size: 11px;
      font-weight: 600;
      padding: 3px 10px;
      border-radius: 12px;
      border: 1px solid #fed7aa;
    }

    .pt-btn-save {
      background: #0f172a;
      color: #ffffff;
      border: none;
      padding: 8px 22px;
      border-radius: 6px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.15s ease;
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }

    .pt-btn-save:hover:not(:disabled) {
      background: #1e293b;
      box-shadow: 0 4px 12px rgba(15, 23, 42, 0.2);
    }

    .pt-btn-save:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .pt-body {
      flex: 1;
      padding: 24px 28px;
    }

    .pt-card {
      background: #ffffff;
      border: 1px solid #dde3ea;
      border-radius: 12px;
      padding: 32px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.02);
      width: 100%;
    }

    .pt-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 24px 40px;
      margin-bottom: 32px;
    }

    .pt-form-group {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .pt-label {
      font-size: 12px;
      font-weight: 600;
      color: #475569;
    }

    .pt-star {
      color: #e03131;
    }

    .pt-input {
      height: 40px;
      padding: 0 14px;
      border: 1px solid #dde3ea;
      border-radius: 8px;
      font-size: 14px;
      font-family: inherit;
      color: #1e293b;
      background: #ffffff;
      transition: all 0.15s ease;
      outline: none;
      width: 100%;
    }

    .pt-input:focus {
      border-color: #0369a1;
      box-shadow: 0 0 0 3px rgba(3, 105, 161, 0.1);
    }

    .pt-checkbox-group {
      display: flex;
      flex-direction: column;
      gap: 14px;
      margin-top: 8px;
    }

    .pt-checkbox-label {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      font-size: 13px;
      font-weight: 500;
      color: #334155;
      cursor: pointer;
      user-select: none;
    }

    .pt-checkbox-label input[type="checkbox"] {
      width: 16px;
      height: 16px;
      accent-color: #0369a1;
      cursor: pointer;
    }

    .pt-dropdown-menu {
      position: absolute;
      top: 100%;
      left: 0;
      right: 0;
      background: white;
      border: 1px solid #dde3ea;
      border-radius: 8px;
      z-index: 100;
      max-height: 220px;
      overflow-y: auto;
      box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
      margin-top: 4px;
    }

    .pt-dropdown-item {
      padding: 10px 14px;
      font-size: 13px;
      cursor: pointer;
      border-bottom: 1px solid #f1f5f9;
      transition: background 0.15s;
    }

    .pt-dropdown-item:hover {
      background: #f8fafc;
      color: #0369a1;
    }

    .pt-section-divider {
      height: 1px;
      background: #f1f5f9;
      margin: 28px 0;
    }

    .pt-table-section-title {
      font-size: 13px;
      font-weight: 600;
      color: #475569;
      margin-bottom: 14px;
    }

    .pt-error-banner {
      background: #fef2f2;
      color: #991b1b;
      padding: 12px 18px;
      border-radius: 8px;
      border-left: 4px solid #ef4444;
      margin-bottom: 20px;
      font-size: 13px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    @media (max-width: 768px) {
      .pt-grid {
        grid-template-columns: 1fr;
      }
    }
  `;

  return (
    <>
      <style>{styles}</style>
      <div className="pt-container">
        {/* Header */}
        <div className="pt-header">
          <div className="pt-header-left">
            <button className="pt-menu-btn" title="Menu" onClick={() => navigate(-1)}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="3" y1="12" x2="21" y2="12"></line>
                <line x1="3" y1="6" x2="21" y2="6"></line>
                <line x1="3" y1="18" x2="21" y2="18"></line>
              </svg>
            </button>
            <div className="pt-header-title">
              New Purchase Taxes and Charges Template
              <span className="pt-badge-notsaved">Not Saved</span>
            </div>
          </div>
          <button onClick={handleSubmit} className="pt-btn-save" disabled={loading}>
            {loading ? "Saving..." : "Save"}
          </button>
        </div>

        {/* Body */}
        <div className="pt-body">
          <div className="pt-card">
            {error && (
              <div className="pt-error-banner">
                <span>⚠️ {error}</span>
                <button type="button" onClick={() => setError('')} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '16px', color: '#991b1b' }}>✕</button>
              </div>
            )}

            {/* Top Grid */}
            <div className="pt-grid">
              {/* Left Column */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div className="pt-form-group">
                  <label className="pt-label">Title <span className="pt-star">*</span></label>
                  <input
                    type="text"
                    name="title"
                    className="pt-input"
                    value={template.title}
                    onChange={handleTemplateChange}
                    placeholder="Enter template title..."
                  />
                </div>

                <div className="pt-checkbox-group">
                  <label className="pt-checkbox-label">
                    <input
                      type="checkbox"
                      name="is_default"
                      checked={template.is_default}
                      onChange={handleTemplateChange}
                    />
                    Default
                  </label>
                  <label className="pt-checkbox-label">
                    <input
                      type="checkbox"
                      name="disabled"
                      checked={template.disabled}
                      onChange={handleTemplateChange}
                    />
                    Disabled
                  </label>
                  <label className="pt-checkbox-label">
                    <input
                      type="checkbox"
                      name="is_inter_state"
                      checked={template.is_inter_state}
                      onChange={handleTemplateChange}
                    />
                    Is Inter State
                  </label>
                </div>
              </div>

              {/* Right Column */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {/* Company Dropdown / Search */}
                <div className="pt-form-group" style={{ position: 'relative' }} onBlur={() => setTimeout(() => setShowCompanyMenu(false), 200)}>
                  <label className="pt-label">Company <span className="pt-star">*</span></label>
                  <input
                    type="text"
                    className="pt-input"
                    value={(showCompanyMenu ? companySearch : template.company) || ''}
                    onChange={(e) => {
                      setCompanySearch(e.target.value);
                      setShowCompanyMenu(true);
                    }}
                    onFocus={() => {
                      setCompanySearch('');
                      setShowCompanyMenu(true);
                    }}
                    placeholder="Search Company..."
                  />
                  {showCompanyMenu && (
                    <div className="pt-dropdown-menu">
                      {companyList
                        .filter((c) => {
                          const searchName = c.company_name || c.name || c.title || '';
                          return searchName.toLowerCase().includes(companySearch.toLowerCase());
                        })
                        .map((c) => {
                          const displayName = c.company_name || c.name || c.title;
                          return (
                            <div
                              key={c.id}
                              className="pt-dropdown-item"
                              onMouseDown={() => {
                                setTemplate({ ...template, company: displayName });
                                setShowCompanyMenu(false);
                              }}
                            >
                              {displayName}
                            </div>
                          );
                        })}
                      {companyList.length === 0 && (
                        <div className="pt-dropdown-item" style={{ color: '#94a3b8' }}>No companies found</div>
                      )}
                      <div
                        className="pt-dropdown-item"
                        style={{ color: '#099268', fontWeight: 'bold' }}
                        onMouseDown={() => {
                          navigate('/companies/new', { state: { returnUrl: location.pathname, returnTo: location.pathname } });
                        }}
                      >
                        + Create a new Company
                      </div>
                    </div>
                  )}
                </div>

                {/* Tax Category */}
                <div className="pt-form-group" style={{ position: 'relative' }} onBlur={() => setTimeout(() => setShowTaxMenu(false), 200)}>
                  <label className="pt-label">Tax Category</label>
                  <input
                    type="text"
                    className="pt-input"
                    value={(showTaxMenu ? taxSearch : template.tax_category) || ''}
                    onChange={(e) => {
                      setTaxSearch(e.target.value);
                      setShowTaxMenu(true);
                    }}
                    onFocus={() => {
                      setTaxSearch('');
                      setShowTaxMenu(true);
                    }}
                    placeholder="Select or enter tax category..."
                  />
                  {showTaxMenu && (
                    <div className="pt-dropdown-menu">
                      {taxCategoryList
                        .filter((tc) => {
                          const searchName = tc.title || tc.name || '';
                          return searchName.toLowerCase().includes(taxSearch.toLowerCase());
                        })
                        .map((tc) => {
                          const displayName = tc.title || tc.name;
                          return (
                            <div
                              key={tc.id || displayName}
                              className="pt-dropdown-item"
                              onMouseDown={() => {
                                setTemplate({ ...template, tax_category: displayName });
                                setShowTaxMenu(false);
                              }}
                            >
                              {displayName}
                            </div>
                          );
                        })}
                      {taxCategoryList.length === 0 && (
                        <div className="pt-dropdown-item" style={{ color: '#94a3b8' }}>No tax categories found</div>
                      )}
                      <div
                        className="pt-dropdown-item"
                        style={{ color: '#099268', fontWeight: 'bold' }}
                        onMouseDown={() => {
                          navigate('/tax-categories', { state: { returnUrl: location.pathname, returnTo: location.pathname } });
                        }}
                      >
                        + Create a new Tax Category
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="pt-section-divider"></div>

            {/* Child Table Section using reusable TaxTableComponent */}
            <div className="pt-table-section-title">Purchase Taxes and Charges</div>
            <TaxTableComponent
              taxes={taxes}
              accounts={accountsList}
              onTableChange={handleTaxChange}
              onAddRow={addTaxRow}
              onRemoveRow={removeTaxRow}
              title=""
            />
          </div>
        </div>
      </div>
    </>
  );
};

export default CreatePurchaseTaxesChargesTemplate;