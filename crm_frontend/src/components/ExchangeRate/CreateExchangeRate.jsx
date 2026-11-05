import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect } from 'react';
import { API_BASE_URL } from "../../config";
import { useNavigate, useLocation } from 'react-router-dom';
import SearchableSelect from "../common/SearchableSelect";
import axios from 'axios';
import { useCompanyCurrency } from '../../hooks/useCompanyCurrency';

const CreateExchangeRate = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({
    rate_date: new Date().toISOString().split('T')[0],
    from_currency: '',
    to_currency: '',
    rate: ''
  });

  const [currencies, setCurrencies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const companyCurrency = useCompanyCurrency();

  useEffect(() => {
    if (companyCurrency && !form.to_currency) {
      setForm(prev => ({ ...prev, to_currency: companyCurrency }));
    }
  }, [companyCurrency]);

  useEffect(() => {
    fetchCurrencies();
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

      await axios.post(`${API_BASE_URL}/exchange-rates`, payload, {
        headers: { Authorization: `Bearer ${token}` }
      });

      alert("Exchange rate created successfully!");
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

    .form-body {
      flex: 1;
      overflow-y: auto;
      padding: 32px 40px;
      scroll-behavior: smooth;
    }

    .form-section-card {
      background: #ffffff;
      border: 1px solid #e9ecf2;
      border-radius: 20px;
      padding: 28px 32px;
      margin-bottom: 28px;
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

    .form-group input {
      height: 44px;
      padding: 0 16px;
      border: 1.5px solid #e2e8f0;
      border-radius: 12px;
      font-size: 14px;
      font-family: 'DM Sans', sans-serif;
      color: #1e293b;
      background: #ffffff;
      outline: none;
      width: 100%;
    }

    .btn {
      height: 44px;
      padding: 0 28px;
      border-radius: 12px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      font-family: 'DM Sans', sans-serif;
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

    .btn-primary {
      background: #099268;
      color: white;
    }

    .error-banner {
      background: #fef2f2;
      color: #991b1b;
      padding: 14px 24px;
      border-radius: 14px;
      border-left: 4px solid #ef4444;
      margin-bottom: 24px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .error-close {
      background: none;
      border: none;
      cursor: pointer;
      color: #991b1b;
    }
  `;

  return (
    <>
      <style>{styles}</style>
      <div className="fullscreen-container">
        <div className="page-header">
          <div className="header-left">
            <div className="header-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
              </svg>
            </div>
            <div className="header-title">
              New Currency Exchange
              <span className="badge-not-saved">Not Saved</span>
            </div>
          </div>
          <div className="header-right">
            <button type="button" className="btn btn-secondary me-2" onClick={() => navigate(-1)}>
              Cancel
            </button>
            <button type="button" className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
              {loading ? 'Saving...' : 'Save'}
            </button>
          </div>
        </div>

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
              <div style={{ position: "relative" }}>
                <label>From Currency <span className="required-star">*</span></label>
                <SearchableSelect
                  value={form.from_currency}
                  onChange={(val) => setForm(prev => ({ ...prev, from_currency: val }))}
                  options={currencies.map(c => ({ value: c.name || c.currency_name || c.id, label: c.name || c.currency_name || c.id }))}
                  placeholder="Search From Currency..."
                />
              </div>

              <div style={{ position: "relative" }}>
                <label>To Currency <span className="required-star">*</span></label>
                <SearchableSelect
                  value={form.to_currency}
                  onChange={(val) => setForm(prev => ({ ...prev, to_currency: val }))}
                  options={currencies.map(c => ({ value: c.name || c.currency_name || c.id, label: c.name || c.currency_name || c.id }))}
                  placeholder="Search To Currency..."
                />
              </div>

              <div className="form-group">
                <label>Date <span className="required-star">*</span></label>
                <input
                  type="date"
                  name="rate_date"
                  value={form.rate_date}
                  onChange={handleChange}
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

export default CreateExchangeRate;





