import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef } from 'react';
import { API_BASE_URL } from "../../config";
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import axios from 'axios';
import { useCompanyCurrency } from '../../hooks/useCompanyCurrency';

const DetailExchangeRate = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams();

  const [form, setForm] = useState({
    rate_date: new Date().toISOString().split('T')[0],
    from_currency: '',
    to_currency: '',
    rate: ''
  });

  const [currencies, setCurrencies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // For Dropdowns
  const [showFromMenu, setShowFromMenu] = useState(false);
  const [showToMenu, setShowToMenu] = useState(false);
  const [fromSearch, setFromSearch] = useState('');
  const [toSearch, setToSearch] = useState('');

  const fromRef = useRef(null);
  const toRef = useRef(null);
  const companyCurrency = useCompanyCurrency();

  useEffect(() => {
    if (companyCurrency && !form.to_currency && !id) {
      setForm(prev => ({ ...prev, to_currency: companyCurrency }));
    }
  }, [companyCurrency, id]);

  useEffect(() => {
    fetchCurrencies();
    if (id) fetchExchangeRate(id);

    const handleClickOutside = (e) => {
      if (fromRef.current && !fromRef.current.contains(e.target)) setShowFromMenu(false);
      if (toRef.current && !toRef.current.contains(e.target)) setShowToMenu(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchCurrencies = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await axios.get(`${API_BASE_URL}/currencies`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = response.data;
      setCurrencies(data?.data || (Array.isArray(data) ? data : []));
    } catch (err) {
      console.error("Failed to fetch currencies:", err);
    }
  };

  const fetchExchangeRate = async (rateId) => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await axios.get(`${API_BASE_URL}/exchange-rates/${rateId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = response.data;
      setForm({
        rate_date: data.rate_date,
        from_currency: data.from_currency,
        to_currency: data.to_currency,
        rate: data.rate
      });
    } catch (err) {
      console.error("Failed to fetch exchange rate:", err);
      setError("Failed to load exchange rate details.");
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    if (!form.rate_date || !form.from_currency || !form.to_currency || form.rate === '') {
      setError("Please fill in all required fields.");
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const payload = {
        rate_date: form.rate_date,
        from_currency: form.from_currency,
        to_currency: form.to_currency,
        rate: parseFloat(form.rate) || 0
      };

      if (id) {
        await axios.put(`${API_BASE_URL}/exchange-rates/${id}`, payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
        alert("Exchange rate updated successfully!");
      } else {
        await axios.post(`${API_BASE_URL}/exchange-rates`, payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
        alert("Exchange rate created successfully!");
      }

      if (location.state?.returnUrl) {
        navigate(location.state.returnUrl);
      } else {
        navigate(-1);
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || "An error occurred while saving the exchange rate.");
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
      top: 64px; left: 0; right: 0; bottom: 0;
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

    /* ?? ????? Dropdown Styles */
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
    /* ?? Dropdown Styles End */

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
              <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
            </svg>
          </div>
          <div className="header-title">
            {id ? 'Edit Currency Exchange' : 'New Currency Exchange'}
            <span className="badge-not-saved">Not Saved</span>
          </div>
        </div>
        <div className="header-right">
          <button type="button" className="btn btn-secondary me-2" onClick={() => navigate(-1)}>
            Cancel
          </button>
          <button type="button" className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
            {loading ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                Saving...
              </>
            ) : 'Save'}
          </button>
        </div>
      </div>

      {/* Form Content */}
      <div className="form-body">
        {error && (
          <div className="error-banner">
            <span>⚠️ {error}</span>
            <button type="button" className="error-close" onClick={() => setError('')}>✕</button>
          </div>
        )}

        <div className="form-section-card">
          <div className="section-title-wrapper">
            <div className="section-number">1</div>
            <h3 className="section-title"> {getDoctypeAlias('Exchange Rate')} Details </h3>
          </div>
          <div className="two-column-grid">
            
            <div className="form-group" ref={fromRef} style={{ position: 'relative' }}>
              <label>From Currency <span className="required-star">*</span></label>
              <input 
                type="text" 
                value={showFromMenu ? fromSearch : form.from_currency}
                onChange={(e) => { setFromSearch(e.target.value); setShowFromMenu(true); }}
                onFocus={() => { setFromSearch(''); setShowFromMenu(true); }}
                placeholder="Select Currency..."
              />
              {showFromMenu && (
                <div className="custom-dropdown-menu">
                  {currencies
                    .filter(c => (c.name || c.currency_name || c.id || '').toString().toLowerCase().includes(fromSearch.toLowerCase()))
                    .map(c => {
                      const currencyLabel = c.name || c.currency_name || c.id;
                      return (
                      <div 
                        key={c.id || currencyLabel} 
                        className="dropdown-item" 
                        onClick={() => { 
                          setForm(prev => ({...prev, from_currency: currencyLabel})); 
                          setFromSearch('');
                          setShowFromMenu(false); 
                        }}
                      >
                        {currencyLabel}
                      </div>
                    )})}
                </div>
              )}
            </div>

            <div className="form-group" ref={toRef} style={{ position: 'relative' }}>
              <label>To Currency <span className="required-star">*</span></label>
              <input 
                type="text" 
                value={showToMenu ? toSearch : form.to_currency}
                onChange={(e) => { setToSearch(e.target.value); setShowToMenu(true); }}
                onFocus={() => { setToSearch(''); setShowToMenu(true); }}
                placeholder="Select Currency..."
              />
              {showToMenu && (
                <div className="custom-dropdown-menu">
                  {currencies
                    .filter(c => (c.name || c.currency_name || c.id || '').toString().toLowerCase().includes(toSearch.toLowerCase()))
                    .map(c => {
                      const currencyLabel = c.name || c.currency_name || c.id;
                      return (
                      <div 
                        key={c.id || currencyLabel} 
                        className="dropdown-item" 
                        onClick={() => { 
                          setForm(prev => ({...prev, to_currency: currencyLabel})); 
                          setToSearch('');
                          setShowToMenu(false); 
                        }}
                      >
                        {currencyLabel}
                      </div>
                    )})}
                </div>
              )}
            </div>

            <div className="form-group">
              <label>Date <span className="required-star">*</span></label>
                <input 
                  type="date" 
                  name="rate_date"
                  value={form.rate_date}
                  onChange={handleChange}
                  onClick={(e) => {
                    try {
                      e.target.showPicker();
                    } catch (err) {
                      // Fallback for unsupported browsers
                    }
                  }}
                />
            </div>

            <div className="form-group">
              <label>Exchange Rate <span className="required-star">*</span></label>
              <input 
                type="number" 
                step="0.000000001"
                name="rate"
                value={form.rate}
                onChange={handleChange}
                placeholder="0.000000000"
              />
              <div style={{ fontSize: '13px', color: '#64748b', marginTop: '4px', fontWeight: '500' }}>
                1 {form.from_currency || '[?]'} = {form.rate || 0} {form.to_currency || ''}
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
    </>
  );
};

export default DetailExchangeRate;




