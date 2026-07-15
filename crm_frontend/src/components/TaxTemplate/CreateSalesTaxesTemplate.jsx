import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, useLocation } from 'react-router-dom';
import { API_BASE_URL } from '../../config';

const CreateSalesTaxesTemplate = () => {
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
  const [showAdvancedCompanySearch, setShowAdvancedCompanySearch] = useState(false);
  const [modalCompanySearchTerm, setModalCompanySearchTerm] = useState('');

  // --- Tax Category Fetch States ---
  const [taxCategoryList, setTaxCategoryList] = useState([]);
  const [showTaxMenu, setShowTaxMenu] = useState(false);
  const [taxSearch, setTaxSearch] = useState('');
  const [showAdvancedTaxSearch, setShowAdvancedTaxSearch] = useState(false);
  const [modalTaxSearchTerm, setModalTaxSearchTerm] = useState('');

  // Child Table State (Taxes)
  const [taxes, setTaxes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  // --- Fetch Companies ---
  useEffect(() => {
    fetchCompanies();
    fetchTaxCategories();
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

  // Handlers
  const handleTemplateChange = (e) => {
    const { name, value, type, checked } = e.target;
    setTemplate({ ...template, [name]: type === 'checkbox' ? checked : value });
  };

  const handleTaxChange = (index, field, value) => {
    const updatedTaxes = [...taxes];
    updatedTaxes[index][field] = value;
    setTaxes(updatedTaxes);
  };

  const addTaxRow = () => {
    setTaxes([...taxes, { type: '', account_head: '', tax_rate: 0, amount: 0, total: 0 }]);
  };

  const removeTaxRow = (index) => {
    setTaxes(taxes.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    const finalData = { ...template, taxes };
    
    try {
      const token = localStorage.getItem('access_token');
      const response = await axios.post(`${API_BASE_URL}/sales-taxes-templates`, finalData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      alert("Template saved successfully!");
      if (location.state?.returnUrl) {
        sessionStorage.setItem('newlyCreatedSalesTaxesTemplate', finalData.title || response.data?.title || response.data?.name || '');
        navigate(location.state.returnUrl);
      } else {
        navigate('/sales-taxes-templates');
      }
    } catch (error) {
      console.error("Error saving template:", error);
      setError(error.response?.data?.detail || "Failed to save template. Please check the console.");
    } finally {
      setLoading(false);
    }
  };

  // Full-screen styles
  const styles = `
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600;700&display=swap');

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    .fullscreen-container {
      position: fixed;
      inset: 0;
      background: #f4f5fa;
      display: flex;
      flex-direction: column;
      font-family: 'DM Sans', sans-serif;
      overflow: hidden;
      z-index: 1000;
    }

    /* Header */
    .page-header {
      height: 70px;
      padding: 0 40px;
      border-bottom: 1px solid #e9ecf2;
      background: #ffffff;
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-shrink: 0;
      z-index: 10;
    }

    .header-left {
      display: flex;
      align-items: center;
      gap: 14px;
    }

    .header-icon {
      width: 36px;
      height: 36px;
      border-radius: 10px;
      background: linear-gradient(135deg, #0e8a66, #0a6b50);
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .header-title {
      font-family: 'Sora', sans-serif;
      font-size: 18px;
      font-weight: 600;
      color: #0f172a;
      margin: 0;
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .badge-not-saved {
      background: rgba(255, 193, 7, 0.2);
      color: #b45309;
      font-size: 11px;
      font-weight: 600;
      padding: 4px 10px;
      border-radius: 20px;
      border: 1px solid #fcd34d;
    }

    /* Scrollable Body */
    .form-body {
      flex: 1;
      overflow-y: auto;
      padding: 32px 40px;
      scroll-behavior: smooth;
    }

    .form-body::-webkit-scrollbar {
      width: 6px;
    }
    .form-body::-webkit-scrollbar-track {
      background: transparent;
    }
    .form-body::-webkit-scrollbar-thumb {
      background: #cbd5e1;
      border-radius: 10px;
    }
    .form-body::-webkit-scrollbar-thumb:hover {
      background: #94a3b8;
    }

    /* Form Cards */
    .form-section-card {
      background: #ffffff;
      border: 1px solid #e9ecf2;
      border-radius: 20px;
      padding: 28px 32px;
      margin-bottom: 28px;
      transition: box-shadow 0.2s ease;
    }

    .section-title-wrapper {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 24px;
      padding-bottom: 16px;
      border-bottom: 1px solid #f1f5f9;
    }

    .section-number {
      background: #099268;
      color: white;
      width: 28px;
      height: 28px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 13px;
      font-weight: 700;
      font-family: 'Sora', sans-serif;
    }

    .section-title {
      font-family: 'Sora', sans-serif;
      font-size: 16px;
      font-weight: 700;
      color: #0f172a;
      margin: 0;
    }

    /* Grid Layout */
    .two-column-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 24px 32px;
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .form-group label {
      font-size: 11px;
      font-weight: 700;
      color: #475569;
      text-transform: uppercase;
      letter-spacing: 0.8px;
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .required-star {
      color: #ef4444;
      font-size: 14px;
      font-weight: 700;
    }

    .form-group input,
    .form-group select {
      height: 44px;
      padding: 0 16px;
      border: 1.5px solid #e2e8f0;
      border-radius: 12px;
      font-size: 14px;
      font-family: 'DM Sans', sans-serif;
      color: #1e293b;
      background: #ffffff;
      transition: all 0.2s ease;
      outline: none;
      width: 100%;
    }

    .form-group input:focus,
    .form-group select:focus {
      border-color: #099268;
      box-shadow: 0 0 0 3px rgba(9, 146, 104, 0.15);
    }

    /* 👇 പുതിയ Dropdown Styles */
    .custom-dropdown-menu {
      position: absolute;
      top: 100%;
      left: 0;
      right: 0;
      background: white;
      border: 1.5px solid #e2e8f0;
      border-radius: 12px;
      z-index: 100;
      max-height: 250px;
      overflow-y: auto;
      box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1);
      margin-top: 4px;
    }

    .dropdown-item {
      padding: 12px 16px;
      cursor: pointer;
      font-size: 14px;
      color: #1e293b;
      border-bottom: 1px solid #f1f5f9;
      transition: background 0.2s;
    }

    .dropdown-item:last-child {
      border-bottom: none;
    }

    .dropdown-item:hover {
      background: #f8fafc;
      color: #099268;
    }
    /* 👆 Dropdown Styles End */

    .checkbox-group {
      display: flex;
      flex-direction: column;
      gap: 16px;
      margin-top: 12px;
    }

    .checkbox-item {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .checkbox-item input {
      width: 18px;
      height: 18px;
      margin: 0;
      accent-color: #099268;
      cursor: pointer;
    }

    .checkbox-item label {
      font-size: 14px;
      font-weight: 500;
      color: #1e293b;
      text-transform: none;
      letter-spacing: normal;
      cursor: pointer;
    }

    /* Table Styles */
    .table-container {
      border: 1px solid #e9ecf2;
      border-radius: 16px;
      overflow: auto;
      margin-bottom: 20px;
    }

    .tax-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 13px;
    }

    .tax-table th {
      background: #f8fafc;
      padding: 14px 12px;
      text-align: left;
      font-weight: 600;
      color: #475569;
      border-bottom: 1px solid #e9ecf2;
      font-size: 12px;
    }

    .tax-table td {
      padding: 12px;
      border-bottom: 1px solid #f1f5f9;
      vertical-align: middle;
    }

    .tax-table input,
    .tax-table select {
      width: 100%;
      padding: 8px 10px;
      border: 1.5px solid #e2e8f0;
      border-radius: 10px;
      font-size: 13px;
      font-family: 'DM Sans', sans-serif;
      transition: all 0.2s;
    }

    .tax-table input:focus,
    .tax-table select:focus {
      border-color: #099268;
      outline: none;
      box-shadow: 0 0 0 2px rgba(9, 146, 104, 0.1);
    }

    .text-end {
      text-align: right;
    }

    .text-center {
      text-align: center;
    }

    .remove-btn {
      background: none;
      border: none;
      font-size: 20px;
      cursor: pointer;
      color: #94a3b8;
      transition: color 0.2s;
      padding: 0 6px;
    }

    .remove-btn:hover {
      color: #ef4444;
    }

    .add-row-btn {
      background: #ffffff;
      border: 1.5px dashed #cbd5e1;
      border-radius: 40px;
      padding: 8px 20px;
      font-size: 13px;
      font-weight: 600;
      color: #475569;
      cursor: pointer;
      transition: all 0.2s;
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }

    .add-row-btn:hover {
      border-color: #099268;
      background: #f0fdf4;
      color: #099268;
    }

    /* Footer */
    .page-footer {
      height: 76px;
      padding: 0 40px;
      border-top: 1px solid #e9ecf2;
      background: #ffffff;
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-shrink: 0;
    }

    .footer-hint {
      font-size: 12px;
      color: #64748b;
      font-weight: 500;
    }

    .footer-actions {
      display: flex;
      gap: 14px;
    }

    .btn {
      height: 44px;
      padding: 0 28px;
      border-radius: 12px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      font-family: 'DM Sans', sans-serif;
      transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
      border: none;
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }

    .btn-secondary {
      background: #ffffff;
      border: 1.5px solid #e2e8f0;
      color: #475569;
    }

    .btn-secondary:hover {
      background: #f8fafc;
      border-color: #cbd5e1;
      color: #0f172a;
    }

    .btn-primary {
      background: #099268;
      color: white;
      box-shadow: 0 4px 10px rgba(9, 146, 104, 0.25);
    }

    .btn-primary:hover:not(:disabled) {
      background: #087f5b;
      transform: translateY(-1px);
      box-shadow: 0 6px 14px rgba(9, 146, 104, 0.3);
    }

    .btn-primary:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .error-banner {
      background: #fef2f2;
      color: #991b1b;
      padding: 14px 24px;
      border-radius: 14px;
      border-left: 4px solid #ef4444;
      margin-bottom: 24px;
      font-size: 14px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      animation: shake 0.4s ease;
    }

    @keyframes shake {
      0%, 100% { transform: translateX(0); }
      25% { transform: translateX(-5px); }
      75% { transform: translateX(5px); }
    }

    .error-close {
      background: none;
      border: none;
      font-size: 20px;
      cursor: pointer;
      color: #991b1b;
    }

    @media (max-width: 768px) {
      .page-header, .page-footer {
        padding: 0 20px;
      }
      .form-body {
        padding: 20px;
      }
      .two-column-grid {
        grid-template-columns: 1fr;
        gap: 18px;
      }
      .form-section-card {
        padding: 20px;
      }
      .tax-table th, .tax-table td {
        padding: 8px;
      }
    }
  `;

  return (
    <>
      <style>{styles}</style>
      <div className="fullscreen-container">
        {/* Header */}
        <div className="page-header">
          <div className="header-left">
            <div className="header-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 4h16v16H4z" />
                <path d="M8 8h8v8H8z" />
                <path d="M12 4v4" />
                <path d="M12 16v4" />
                <path d="M4 12h4" />
                <path d="M16 12h4" />
              </svg>
            </div>
            <div className="header-title">
              Create Sales Taxes and Charges Template
              <span className="badge-not-saved">Not Saved</span>
            </div>
          </div>
          <button onClick={handleSubmit} className="btn btn-primary" disabled={loading}>
            {loading ? (
              <>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="spin">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
                </svg>
                Saving...
              </>
            ) : (
              <>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                Save
              </>
            )}
          </button>
        </div>

        {/* Scrollable Form Body */}
        <div className="form-body">
          {error && (
            <div className="error-banner">
              <span>⚠️ {error}</span>
              <button type="button" className="error-close" onClick={() => setError('')}>✕</button>
            </div>
          )}

          {/* Template Details Section */}
          <div className="form-section-card">
            <div className="section-title-wrapper">
              <div className="section-number">1</div>
              <h3 className="section-title">Template Details</h3>
            </div>
            <div className="two-column-grid">
              <div className="form-group">
                <label>Title <span className="required-star">*</span></label>
                <input type="text" name="title" value={template.title} onChange={handleTemplateChange} placeholder="e.g., Standard VAT, Interstate GST" />
              </div>
              
              {/* 👇 Company Dropdown ഫീൽഡ് */}
              <div className="form-group" style={{ position: 'relative' }} onBlur={() => setTimeout(() => setShowCompanyMenu(false), 200)}>
                <label>Company <span className="required-star">*</span></label>
                <input
                  type="text"
                  value={(showCompanyMenu ? companySearch : template.company) || ''}
                  onChange={(e) => {
                    setCompanySearch(e.target.value);
                    setShowCompanyMenu(true);
                  }}
                  onFocus={() => setShowCompanyMenu(true)}
                  placeholder="Search Company..."
                />
                
                {showCompanyMenu && (
                  <div className="custom-dropdown-menu">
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
                            className="dropdown-item"
                            onMouseDown={(e) => e.preventDefault()}
                            onTouchStart={(e) => e.preventDefault()}
                            onClick={() => {
                              handleTemplateChange({ target: { name: 'company', value: displayName } });
                              setCompanySearch('');
                              setShowCompanyMenu(false);
                            }}
                          >
                            {displayName}
                          </div>
                        );
                      })}
                    {companyList.length === 0 && (
                      <div style={{ padding: '10px 16px', color: '#64748b', fontSize: '13px' }}>
                        No companies found
                      </div>
                   )}
                    
                    <div 
                      className="dropdown-item" 
                      style={{ borderTop: '1px solid #f1f5f9', fontWeight: 600, color: '#099268' }}
                      onMouseDown={(e) => e.preventDefault()} 
                      onTouchStart={(e) => e.preventDefault()} 
                      onClick={() => { 
                        setShowAdvancedCompanySearch(true); 
                        setShowCompanyMenu(false); 
                      }}
                    >
                      Advanced Search
                    </div>
                  </div>
                )}
              </div>
              {/* 👆 Company Dropdown End */}

              <div className="form-group" style={{ position: 'relative' }} onBlur={() => setTimeout(() => setShowTaxMenu(false), 200)}>
                <label>Tax Category</label>
                <input
                  type="text"
                  value={(showTaxMenu ? taxSearch : template.tax_category) || ''}
                  onChange={(e) => {
                    setTaxSearch(e.target.value);
                    setShowTaxMenu(true);
                  }}
                  onFocus={() => setShowTaxMenu(true)}
                  placeholder="Search Tax Category..."
                />
                
                {showTaxMenu && (
                  <div className="custom-dropdown-menu">
                    {taxCategoryList
                      .filter((tc) => {
                        const searchName = tc.tax_category_name || tc.name || tc.title || '';
                        return searchName.toLowerCase().includes(taxSearch.toLowerCase());
                      })
                      .map((tc) => {
                        const displayName = tc.tax_category_name || tc.name || tc.title;
                        return (
                          <div
                            key={tc.id}
                            className="dropdown-item"
                            onMouseDown={(e) => e.preventDefault()}
                            onTouchStart={(e) => e.preventDefault()}
                            onClick={() => {
                              handleTemplateChange({ target: { name: 'tax_category', value: displayName } });
                              setTaxSearch('');
                              setShowTaxMenu(false);
                            }}
                          >
                            {displayName}
                          </div>
                        );
                      })}
                    {taxCategoryList.length === 0 && (
                      <div style={{ padding: '10px 16px', color: '#64748b', fontSize: '13px' }}>
                        No tax categories found
                      </div>
                    )}
                    
                    {/* Advanced Search Button */}
                    <div 
                      className="dropdown-item" 
                      style={{ borderTop: '1px solid #f1f5f9', fontWeight: 600, color: '#099268' }}
                      onMouseDown={(e) => e.preventDefault()} 
                      onTouchStart={(e) => e.preventDefault()} 
                      onClick={() => { 
                        setShowAdvancedTaxSearch(true); 
                        setShowTaxMenu(false); 
                      }}
                    >
                      Advanced Search
                    </div>
                  </div>
                )}
              </div>
              {/* 👆 Tax Category Dropdown End */}
              <div className="checkbox-group">
                <div className="checkbox-item">
                  <input type="checkbox" name="is_default" checked={template.is_default} onChange={handleTemplateChange} id="defaultCheck" />
                  <label htmlFor="defaultCheck">Default Template</label>
                </div>
                <div className="checkbox-item">
                  <input type="checkbox" name="disabled" checked={template.disabled} onChange={handleTemplateChange} id="disabledCheck" />
                  <label htmlFor="disabledCheck">Disabled</label>
                </div>
                <div className="checkbox-item">
                  <input type="checkbox" name="is_inter_state" checked={template.is_inter_state} onChange={handleTemplateChange} id="interStateCheck" />
                  <label htmlFor="interStateCheck">Is Inter State</label>
                </div>
              </div>
            </div>
          </div>

          {/* Taxes Table Section */}
          <div className="form-section-card">
            <div className="section-title-wrapper">
              <div className="section-number">2</div>
              <h3 className="section-title">Sales Taxes and Charges</h3>
            </div>
            <div className="table-container">
              <table className="tax-table">
                <thead>
                  <tr>
                    <th style={{ width: '40px' }} className="text-center">
                      <input type="checkbox" style={{ width: '16px', height: '16px' }} />
                    </th>
                    <th style={{ width: '60px' }}>No.</th>
                    <th>Type <span className="required-star">*</span></th>
                    <th>Account Head <span className="required-star">*</span></th>
                    <th style={{ width: '120px' }} className="text-end">Tax Rate (%)</th>
                    <th style={{ width: '120px' }} className="text-end">Amount</th>
                    <th style={{ width: '120px' }} className="text-end">Total</th>
                    <th style={{ width: '50px' }} className="text-center">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {taxes.length === 0 ? (
                    <tr>
                      <td colSpan="8" className="text-center" style={{ padding: '48px 20px', color: '#94a3b8' }}>
                        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ marginBottom: '12px', opacity: 0.5 }}>
                          <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                          <line x1="9" y1="9" x2="15" y2="15" />
                          <line x1="15" y1="9" x2="9" y2="15" />
                        </svg>
                        <div>No tax rows added yet</div>
                        <div style={{ fontSize: '12px', marginTop: '6px' }}>Click "Add Row" to configure taxes</div>
                      </td>
                    </tr>
                  ) : (
                    taxes.map((tax, idx) => (
                      <tr key={idx}>
                        <td className="text-center">
                          <input type="checkbox" style={{ width: '16px', height: '16px' }} />
                        </td>
                        <td className="text-center">{idx + 1}</td>
                        <td>
                          <select value={tax.type} onChange={(e) => handleTaxChange(idx, 'type', e.target.value)}>
                            <option value="">Select...</option>
                            <option value="Actual">Actual</option>
                            <option value="On Net Total">On Net Total</option>
                          </select>
                        </td>
                        <td>
                          <input type="text" value={tax.account_head} onChange={(e) => handleTaxChange(idx, 'account_head', e.target.value)} placeholder="e.g., CGST, SGST" />
                        </td>
                        <td className="text-end">
                          <input type="number" value={tax.tax_rate} onChange={(e) => handleTaxChange(idx, 'tax_rate', e.target.value)} step="any" style={{ textAlign: 'right' }} />
                        </td>
                        <td className="text-end">
                          <input type="number" value={tax.amount} onChange={(e) => handleTaxChange(idx, 'amount', e.target.value)} step="any" style={{ textAlign: 'right' }} />
                        </td>
                        <td className="text-end">
                          <input type="number" value={tax.total} onChange={(e) => handleTaxChange(idx, 'total', e.target.value)} step="any" style={{ textAlign: 'right' }} />
                        </td>
                        <td className="text-center">
                          <button type="button" onClick={() => removeTaxRow(idx)} className="remove-btn" title="Remove row">✕</button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            <button type="button" onClick={addTaxRow} className="add-row-btn">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              Add Row
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="page-footer">
          <div className="footer-hint">
            Fields marked <span style={{ color: '#ef4444', fontWeight: 700 }}>*</span> are required
          </div>
          <div className="footer-actions">
            <button type="button" className="btn btn-secondary" onClick={() => navigate('/sales-taxes-templates')}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
              {loading ? 'Saving...' : 'Save Template'}
            </button>
          </div>
        </div>
      </div>

      {/* Company Advanced Search Modal */}
        {showAdvancedCompanySearch && (
          <>
            <div className="modal-backdrop fade show" style={{ zIndex: 1040, backgroundColor: 'rgba(0,0,0,0.5)', position: 'fixed', inset: 0 }}></div>
            <div className="modal d-block" tabIndex="-1" style={{ zIndex: 1050, position: 'fixed', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div className="modal-dialog modal-dialog-centered" style={{ width: 500, maxWidth: '90%' }}>
                <div className="modal-content border-0 shadow-lg rounded-3" style={{ background: 'white' }}>
                  <div className="modal-header bg-light border-bottom py-2" style={{ padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h6 className="modal-title fw-bold text-dark mb-0">Select Company</h6>
                    <button type="button" className="btn-close shadow-none" style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer' }} onClick={() => setShowAdvancedCompanySearch(false)}>✕</button>
                  </div>
                  <div className="modal-body p-3" style={{ padding: '24px' }}>
                    <input 
                      type="text" 
                      className="form-control form-control-sm mb-3" 
                      placeholder="Search Company..." 
                      value={modalCompanySearchTerm} 
                      onChange={(e) => setModalCompanySearchTerm(e.target.value)} 
                      style={{ width: '100%', padding: '10px', marginBottom: '16px', borderRadius: '12px', border: '1px solid #dee2e6' }}
                    />
                    <div className="table-responsive border rounded-2" style={{ maxHeight: '300px', overflowY: 'auto' }}>
                      <table className="table table-hover table-borderless align-middle mb-0" style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead className="table-light text-secondary" style={{ fontSize: '12px', background: '#f8fafc' }}>
                          <tr>
                            <th className="ps-3" style={{ padding: '12px', textAlign: 'left' }}>Company Name</th>
                            <th className="text-end pe-3" style={{ padding: '12px', textAlign: 'right' }}>Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {companyList
                            .filter(c => (c.company_name || c.name || c.title || '').toLowerCase().includes(modalCompanySearchTerm.toLowerCase()))
                            .map((c) => {
                              const displayName = c.company_name || c.name || c.title;
                              return (
                                <tr key={c.id} className="border-bottom" style={{ borderBottom: '1px solid #eee' }}>
                                  <td className="ps-3" style={{ padding: '12px' }}>{displayName}</td>
                                  <td className="text-end pe-3" style={{ padding: '12px', textAlign: 'right' }}>
                                    <button className="btn btn-sm btn-light border" style={{ padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', background: 'white', border: '1px solid #dee2e6' }} onClick={() => {
                                      handleTemplateChange({ target: { name: 'company', value: displayName } });
                                      setShowAdvancedCompanySearch(false);
                                      setModalCompanySearchTerm('');
                                    }}>Select</button>
                                  </td>
                                </tr>
                              );
                            })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {/* Tax Category Advanced Search Modal */}
        {showAdvancedTaxSearch && (
          <>
            <div className="modal-backdrop fade show" style={{ zIndex: 1040, backgroundColor: 'rgba(0,0,0,0.5)', position: 'fixed', inset: 0 }}></div>
            <div className="modal d-block" tabIndex="-1" style={{ zIndex: 1050, position: 'fixed', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div className="modal-dialog modal-dialog-centered" style={{ width: 500, maxWidth: '90%' }}>
                <div className="modal-content border-0 shadow-lg rounded-3" style={{ background: 'white' }}>
                  <div className="modal-header bg-light border-bottom py-2" style={{ padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h6 className="modal-title fw-bold text-dark mb-0">Select Tax Category</h6>
                    <button type="button" className="btn-close shadow-none" style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer' }} onClick={() => setShowAdvancedTaxSearch(false)}>✕</button>
                  </div>
                  <div className="modal-body p-3" style={{ padding: '24px' }}>
                    <input 
                      type="text" 
                      className="form-control form-control-sm mb-3" 
                      placeholder="Search Tax Category..." 
                      value={modalTaxSearchTerm} 
                      onChange={(e) => setModalTaxSearchTerm(e.target.value)} 
                      style={{ width: '100%', padding: '10px', marginBottom: '16px', borderRadius: '12px', border: '1px solid #dee2e6' }}
                    />
                    <div className="table-responsive border rounded-2" style={{ maxHeight: '300px', overflowY: 'auto' }}>
                      <table className="table table-hover table-borderless align-middle mb-0" style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead className="table-light text-secondary" style={{ fontSize: '12px', background: '#f8fafc' }}>
                          <tr>
                            <th className="ps-3" style={{ padding: '12px', textAlign: 'left' }}>Tax Category Name</th>
                            <th className="text-end pe-3" style={{ padding: '12px', textAlign: 'right' }}>Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {taxCategoryList
                            .filter(tc => (tc.tax_category_name || tc.name || tc.title || '').toLowerCase().includes(modalTaxSearchTerm.toLowerCase()))
                            .map((tc) => {
                              const displayName = tc.tax_category_name || tc.name || tc.title;
                              return (
                                <tr key={tc.id} className="border-bottom" style={{ borderBottom: '1px solid #eee' }}>
                                  <td className="ps-3" style={{ padding: '12px' }}>{displayName}</td>
                                  <td className="text-end pe-3" style={{ padding: '12px', textAlign: 'right' }}>
                                    <button className="btn btn-sm btn-light border" style={{ padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', background: 'white', border: '1px solid #dee2e6' }} onClick={() => {
                                      handleTemplateChange({ target: { name: 'tax_category', value: displayName } });
                                      setShowAdvancedTaxSearch(false);
                                      setModalTaxSearchTerm('');
                                    }}>Select</button>
                                  </td>
                                </tr>
                              );
                            })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
    </>

                  

  );
};

export default CreateSalesTaxesTemplate;