import "../../styles/clp-theme.css";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { API_BASE_URL } from "../../config";
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import { Check, MoreVertical, Save, Settings } from 'lucide-react';
import CustomizeFormModal from "../CustomizeFormModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";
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
  const [success, setSuccess] = useState('');

  // For Dropdowns & Menus
  const [showFromMenu, setShowFromMenu] = useState(false);
  const [showToMenu, setShowToMenu] = useState(false);
  const [fromSearch, setFromSearch] = useState('');
  const [toSearch, setToSearch] = useState('');
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [discoveredSections, setDiscoveredSections] = useState(null);

  const fromRef = useRef(null);
  const toRef = useRef(null);
  const moreMenuRef = useRef(null);
  const companyCurrency = useCompanyCurrency();
  const effectiveToCurrency = form.to_currency || (!id ? companyCurrency : '') || '';
  const exchangeRateCustom = useDocTypeCustomization("Exchange Rate");

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (fromRef.current && !fromRef.current.contains(e.target)) setShowFromMenu(false);
      if (toRef.current && !toRef.current.contains(e.target)) setShowToMenu(false);
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) setShowMoreMenu(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const loadCurrencies = useCallback(async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await axios.get(`${API_BASE_URL}/currencies`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = response.data;
      return data?.data || (Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to fetch currencies:", err);
      return [];
    }
  }, []);

  const loadExchangeRate = useCallback(async (rateId) => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await axios.get(`${API_BASE_URL}/exchange-rates/${rateId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return { data: response.data, error: null };
    } catch (err) {
      console.error("Failed to fetch exchange rate:", err);
      return { data: null, error: "Failed to load exchange rate details." };
    }
  }, []);

  useEffect(() => {
    let active = true;
    loadCurrencies().then((list) => {
      if (active) setCurrencies(list);
    });
    if (id) {
      loadExchangeRate(id).then(({ data, error: fetchError }) => {
        if (!active) return;
        if (fetchError) {
          setError(fetchError);
          return;
        }
        if (data) {
          setForm({
            rate_date: data.rate_date,
            from_currency: data.from_currency,
            to_currency: data.to_currency,
            rate: data.rate
          });
        }
      });
    }
    return () => {
      active = false;
    };
  }, [id, loadCurrencies, loadExchangeRate]);

  const handleOpenCustomize = () => {
    setShowMoreMenu(false);
    try {
      const formEl = document.querySelector(".er-main") || document.body;
      const discovered = discoverFormLayoutFromDOM(formEl, "Exchange Rate");
      if (discovered?.sections?.length) {
        setDiscoveredSections(discovered.sections);
      }
    } catch {
      // ignore DOM discovery fallback errors
    }
    setShowCustomizeModal(true);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    if (e?.preventDefault) e.preventDefault();
    setError(null);
    setSuccess('');
    if (!form.rate_date || !form.from_currency || !effectiveToCurrency || form.rate === '') {
      const msg = "Please fill in all required fields.";
      setError(msg);
      window.alert(msg, "ExchangeRate");
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const payload = {
        rate_date: form.rate_date,
        from_currency: form.from_currency,
        to_currency: effectiveToCurrency,
        rate: parseFloat(form.rate) || 0
      };

      await axios.post(`${API_BASE_URL}/exchange-rates`, payload, {
        headers: { Authorization: `Bearer ${token}` }
      });
      window.alert("Exchange Rate Created Successfully!", "ExchangeRate");

      if (location.state?.returnUrl) {
        navigate(location.state.returnUrl);
      } else {
        navigate(-1);
      }
    } catch (err) {
      console.error(err);
      const errMsg = err.response?.data?.detail || "An error occurred while saving the exchange rate.";
      setError(errMsg);
      window.alert(errMsg, "ExchangeRate");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setError(null);
    setSuccess('');
    if (!form.rate_date || !form.from_currency || !effectiveToCurrency || form.rate === '') {
      const msg = "Please fill in all required fields.";
      setError(msg);
      window.alert(msg, "ExchangeRate");
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const payload = {
        rate_date: form.rate_date,
        from_currency: form.from_currency,
        to_currency: effectiveToCurrency,
        rate: parseFloat(form.rate) || 0
      };

      await axios.put(`${API_BASE_URL}/exchange-rates/${id}`, payload, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setShowFromMenu(false);
      setShowToMenu(false);
      const msg = 'Exchange Rate Saved Successfully!';
      setSuccess(msg);
      window.alert(msg, "ExchangeRate");
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error(err);
      const errMsg = err.response?.data?.detail || "An error occurred while saving the exchange rate.";
      setError(errMsg);
      window.alert(errMsg, "ExchangeRate");
    } finally {
      setLoading(false);
    }
  };

  const css = `
    .er-form-shell {
      height: 100%;
      min-height: 0;
      background: var(--clp-bg);
      color: var(--clp-text-primary);
      display: flex;
      flex-direction: column;
      font-family: var(--clp-font-family);
      overflow: hidden;
    }

    .er-topbar {
      height: 48px !important;
      min-height: 48px !important;
      padding: 0 24px !important;
      border-bottom: 1px solid var(--clp-border);
      background: var(--clp-header-bg);
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-shrink: 0;
      z-index: 20;
      gap: 12px;
    }
    .er-topbar-left {
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
    }
    .er-topbar-title {
      font-family: 'Sora', var(--clp-font-family);
      font-size: 15px;
      font-weight: 700;
      color: var(--clp-text-primary);
      display: flex;
      align-items: center;
      gap: 8px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      margin: 0;
    }
    .er-topbar-badge {
      font-family: var(--clp-font-family);
      font-size: 11px;
      color: #ea580c;
      background: #fff7ed;
      padding: 2px 9px;
      border-radius: 999px;
      font-weight: 600;
      border: 1px solid #ffedd5;
    }
    [data-theme="dark"] .er-topbar-badge,
    html[data-theme="dark"] .er-topbar-badge {
      background: rgba(249, 115, 22, 0.14);
      color: #fb923c;
      border-color: rgba(249, 115, 22, 0.3);
    }
    .er-topbar-right {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
    }
    .er-form-shell .clp-save-btn-compact .button-inner {
      height: 32px !important;
      padding: 0 14px !important;
    }
    .er-form-shell .clp-save-btn-compact .button-inner span {
      font-size: 12px !important;
    }

    /* Red Cancel Button matching Journal Entry & Opportunity Type */
    .er-form-shell .clp-btn-action {
      height: 32px;
      padding: 0 12px;
      border-radius: 8px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      white-space: nowrap;
      transition: all 0.18s ease;
      text-decoration: none;
      user-select: none;
      font-family: var(--clp-font-family);
    }
    .er-form-shell .clp-btn-action:hover:not(:disabled) {
      transform: translateY(-1px);
    }
    .er-form-shell .clp-btn-cancel {
      background: #dc2626;
      color: #ffffff;
      border: 1px solid #b91c1c;
      box-shadow: 0 1px 3px rgba(220, 38, 38, 0.2);
    }
    .er-form-shell .clp-btn-cancel:hover:not(:disabled) {
      background: #b91c1c;
      color: #ffffff;
      border-color: #991b1b;
      box-shadow: 0 2px 6px rgba(220, 38, 38, 0.35);
    }
    [data-theme="dark"] .er-form-shell .clp-btn-cancel,
    html[data-theme="dark"] .er-form-shell .clp-btn-cancel {
      background: #dc2626;
      color: #ffffff;
      border: 1px solid #ef4444;
    }
    [data-theme="dark"] .er-form-shell .clp-btn-cancel:hover:not(:disabled),
    html[data-theme="dark"] .er-form-shell .clp-btn-cancel:hover:not(:disabled) {
      background: #ef4444;
      color: #ffffff;
    }

    .er-main {
      flex: 1;
      overflow-y: auto;
      padding: 20px 24px 32px;
      background: var(--clp-bg);
      min-width: 0;
    }
    .er-main::-webkit-scrollbar { width: 6px; }
    .er-main::-webkit-scrollbar-thumb {
      background: var(--clp-border);
      border-radius: 10px;
    }

    .er-section-card {
      background: var(--clp-card-bg);
      border: 1px solid var(--clp-border);
      border-radius: 12px;
      box-shadow: var(--clp-card-shadow);
      overflow: visible;
    }
    .er-section-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 14px 20px;
      border-bottom: 1px solid var(--clp-border-subtle);
    }
    .er-section-header-left {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .er-section-title {
      font-size: 14px;
      font-weight: 700;
      color: var(--clp-text-primary);
      margin: 0;
    }
    .er-section-body {
      padding: 18px 20px;
    }

    .er-two-col {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 14px 18px;
    }
    .er-fg {
      display: flex;
      flex-direction: column;
      gap: 5px;
      position: relative;
    }
    .er-form-shell .clp-label {
      font-size: 12px !important;
      font-weight: 600 !important;
      color: var(--clp-text-secondary) !important;
      letter-spacing: 0.01em !important;
      text-transform: none !important;
    }
    .er-form-shell .clp-input {
      height: 38px !important;
      padding: 0 12px !important;
      border-radius: 7px !important;
      font-size: 13px !important;
      border: 1px solid var(--clp-input-border) !important;
      background: var(--clp-input-bg) !important;
      color: var(--clp-text-primary) !important;
      box-sizing: border-box;
      width: 100%;
    }
    .er-form-shell .clp-input:hover:not(:disabled) {
      border-color: var(--clp-input-hover) !important;
    }
    .er-form-shell .clp-input:focus {
      outline: none;
      border-color: var(--clp-primary) !important;
      box-shadow: 0 0 0 3px var(--clp-input-focus-ring) !important;
    }
    .er-form-shell .clp-input:disabled {
      opacity: 0.78;
      cursor: not-allowed;
      background: var(--clp-card-subtle) !important;
    }
    [data-theme="dark"] .er-form-shell input[type="date"],
    html[data-theme="dark"] .er-form-shell input[type="date"] {
      color-scheme: dark;
    }

    .er-custom-dropdown-menu {
      position: absolute;
      top: calc(100% + 4px);
      left: 0;
      right: 0;
      background: var(--clp-card-bg);
      border: 1px solid var(--clp-border);
      border-radius: 8px;
      box-shadow: 0 10px 25px rgba(15, 23, 42, 0.14);
      max-height: 220px;
      overflow-y: auto;
      z-index: 60;
      padding: 4px;
    }
    .er-dropdown-item {
      padding: 8px 10px;
      font-size: 13px;
      font-weight: 500;
      color: var(--clp-text-primary);
      border-radius: 6px;
      cursor: pointer;
      transition: background 0.12s, color 0.12s;
    }
    .er-dropdown-item:hover {
      background: var(--clp-card-subtle);
      color: var(--clp-primary);
    }

    .er-rate-hint {
      font-size: 12px;
      color: var(--clp-text-muted);
      margin-top: 2px;
      font-weight: 500;
    }
    .er-error-banner {
      background: rgba(239, 68, 68, 0.1);
      color: #dc2626;
      border: 1px solid rgba(239, 68, 68, 0.25);
      padding: 10px 14px;
      border-radius: 10px;
      margin-bottom: 14px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 13px;
      font-weight: 500;
    }
    [data-theme="dark"] .er-error-banner,
    html[data-theme="dark"] .er-error-banner {
      color: #f87171;
    }
    .er-success-banner {
      background: rgba(16, 185, 129, 0.1);
      color: #059669;
      border: 1px solid rgba(16, 185, 129, 0.28);
      padding: 10px 14px;
      border-radius: 10px;
      margin-bottom: 14px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 13px;
      font-weight: 500;
    }
    [data-theme="dark"] .er-success-banner,
    html[data-theme="dark"] .er-success-banner {
      color: #34d399;
    }

    @media (max-width: 1023px) {
      .er-form-shell .clp-header { padding: 0 16px !important; gap: 12px; }
      .er-main { padding: 14px 16px 24px; }
    }
    @media (max-width: 767px) {
      .er-form-shell .clp-header {
        height: auto !important;
        min-height: 52px !important;
        padding: 10px 14px !important;
        flex-wrap: wrap;
        gap: 10px;
      }
      .er-form-shell .clp-header-left {
        width: 100%;
        justify-content: space-between;
        gap: 10px;
      }
      .er-form-shell .clp-header-actions {
        width: 100%;
        justify-content: flex-end;
        flex-wrap: wrap;
        gap: 8px;
      }
      .er-main { padding: 12px; }
      .er-section-body { padding: 14px; }
      .er-two-col { grid-template-columns: 1fr; }
    }
  `;

  return (
    <>
      <style>{css}</style>
      <div className="clp-page clp-page--detail er-form-shell" data-native-customize-form="true" data-doctype="ExchangeRate">
        <header className="clp-header">
          <div className="clp-header-left">
            <button
              type="button"
              className="uiverse-back-btn"
              onClick={() => navigate(-1)}
              title="Go Back"
            >
              <div className="green-box">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" className="back-arrow-icon">
                  <path d="M224 480h640a32 32 0 1 1 0 64H224a32 32 0 0 1 0-64z" fill="#ffffff" />
                  <path d="m237.248 512 265.408 265.344a32 32 0 0 1-45.312 45.312l-288-288a32 32 0 0 1 0-45.312l288-288a32 32 0 1 1 45.312 45.312L237.248 512z" fill="#ffffff" />
                </svg>
              </div>
              <span className="btn-label">Go Back</span>
            </button>
            {id ? (
              <>
                <div className="clp-header-avatar">CE</div>
                <div className="clp-lead-name-col">
                  <div className="clp-lead-name-row">
                    <h1
                      className="clp-lead-name"
                      title={
                        form.from_currency && effectiveToCurrency
                          ? `${form.from_currency} → ${effectiveToCurrency}`
                          : `Currency Exchange #${id}`
                      }
                    >
                      {form.from_currency && effectiveToCurrency
                        ? `${form.from_currency} → ${effectiveToCurrency}`
                        : `Currency Exchange #${id}`}
                    </h1>
                  </div>
                </div>
              </>
            ) : (
              <div className="clp-title-row">
                <h1 className="clp-title">New Currency Exchange</h1>
                <span className="clp-status-pill clp-status-rect">
                  <span className="clp-status-dot" />
                  Draft / Not Saved
                </span>
              </div>
            )}
          </div>

          <div className="clp-header-actions">
            <div style={{ position: "relative" }} ref={moreMenuRef}>
              <button
                type="button"
                className="clp-more-menu-btn"
                onClick={() => setShowMoreMenu((prev) => !prev)}
                title="More Options"
                aria-label="More options"
              >
                <MoreVertical size={14} />
              </button>
              {showMoreMenu && (
                <div className="clp-more-dropdown-menu">
                  <div
                    role="button"
                    tabIndex={0}
                    className="clp-more-dropdown-item"
                    onClick={handleOpenCustomize}
                  >
                    <Settings size={14} />
                    <span>Customize Form</span>
                  </div>
                </div>
              )}
            </div>

            {id ? (
              <button
                type="button"
                className="primary-btn-3d clp-save-btn-compact"
                onClick={handleSave}
                disabled={loading}
                title="Save Currency Exchange"
              >
                <div className="button-outer">
                  <div className="button-inner">
                    <span>
                      <Save size={13} strokeWidth={2.5} />
                      {loading ? "Saving..." : "Save"}
                    </span>
                  </div>
                </div>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  className="clp-btn clp-btn-ghost"
                  onClick={() => navigate(-1)}
                >
                  Discard
                </button>

                <button
                  type="button"
                  className="primary-btn-3d clp-save-btn-compact"
                  onClick={handleSubmit}
                  disabled={loading}
                >
                  <div className="button-outer">
                    <div className="button-inner">
                      <span>
                        {loading ? (
                          <>Saving...</>
                        ) : (
                          <>
                            <Check size={13} strokeWidth={2.5} />
                            Save Currency Exchange
                          </>
                        )}
                      </span>
                    </div>
                  </div>
                </button>
              </>
            )}
          </div>
        </header>

        <div className="er-main">
          {error && (
            <div className="er-error-banner">
              <span>⚠️ {error}</span>
              <button
                type="button"
                onClick={() => setError('')}
                style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', fontSize: '15px' }}
              >
                ✕
              </button>
            </div>
          )}

          {success && (
            <div className="er-success-banner">
              <span>{success}</span>
              <button
                type="button"
                onClick={() => setSuccess('')}
                style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', fontSize: '15px' }}
              >
                ✕
              </button>
            </div>
          )}

          <div className="er-section-card">
            <div className="er-section-header">
              <div className="er-section-header-left">
                <span className="clp-section-number-badge">01</span>
                <h3 className="er-section-title">{getDoctypeAlias('Exchange Rate')} Details</h3>
              </div>
            </div>
            <div className="er-section-body">
              <div className="er-two-col">
                <div className="er-fg" ref={fromRef}>
                  <label className="clp-label">
                    From Currency <span className="clp-required-star">*</span>
                  </label>
                  <input
                    className="clp-input"
                    type="text"
                    value={showFromMenu ? fromSearch : form.from_currency}
                    onChange={(e) => { setFromSearch(e.target.value); setShowFromMenu(true); }}
                    onFocus={() => { setFromSearch(''); setShowFromMenu(true); }}
                    placeholder="Select Currency..."
                  />
                  {showFromMenu && (
                    <div className="er-custom-dropdown-menu">
                      {currencies
                        .filter(c => (c.name || c.currency_name || c.id || '').toString().toLowerCase().includes(fromSearch.toLowerCase()))
                        .map(c => {
                          const currencyLabel = c.name || c.currency_name || c.id;
                          return (
                            <div
                              key={c.id || currencyLabel}
                              className="er-dropdown-item"
                              onClick={() => {
                                setForm(prev => ({ ...prev, from_currency: currencyLabel }));
                                setFromSearch('');
                                setShowFromMenu(false);
                              }}
                            >
                              {currencyLabel}
                            </div>
                          );
                        })}
                    </div>
                  )}
                </div>

                <div className="er-fg" ref={toRef}>
                  <label className="clp-label">
                    To Currency <span className="clp-required-star">*</span>
                  </label>
                  <input
                    className="clp-input"
                    type="text"
                    value={showToMenu ? toSearch : effectiveToCurrency}
                    onChange={(e) => { setToSearch(e.target.value); setShowToMenu(true); }}
                    onFocus={() => { setToSearch(''); setShowToMenu(true); }}
                    placeholder="Select Currency..."
                  />
                  {showToMenu && (
                    <div className="er-custom-dropdown-menu">
                      {currencies
                        .filter(c => (c.name || c.currency_name || c.id || '').toString().toLowerCase().includes(toSearch.toLowerCase()))
                        .map(c => {
                          const currencyLabel = c.name || c.currency_name || c.id;
                          return (
                            <div
                              key={c.id || currencyLabel}
                              className="er-dropdown-item"
                              onClick={() => {
                                setForm(prev => ({ ...prev, to_currency: currencyLabel }));
                                setToSearch('');
                                setShowToMenu(false);
                              }}
                            >
                              {currencyLabel}
                            </div>
                          );
                        })}
                    </div>
                  )}
                </div>

                <div className="er-fg">
                  <label className="clp-label">
                    Date <span className="clp-required-star">*</span>
                  </label>
                  <input
                    className="clp-input"
                    type="date"
                    name="rate_date"
                    value={form.rate_date}
                    onChange={handleChange}
                    onClick={(e) => {
                      try {
                        e.target.showPicker();
                      } catch {
                        // Fallback for unsupported browsers
                      }
                    }}
                  />
                </div>

                <div className="er-fg">
                  <label className="clp-label">
                    Exchange Rate <span className="clp-required-star">*</span>
                  </label>
                  <input
                    className="clp-input"
                    type="number"
                    step="0.000000001"
                    name="rate"
                    value={form.rate}
                    onChange={handleChange}
                    placeholder="0.000000000"
                  />
                  <div className="er-rate-hint">
                    1 {form.from_currency || '[?]'} = {form.rate || 0} {effectiveToCurrency}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showCustomizeModal && (
        <CustomizeFormModal
          isOpen={showCustomizeModal}
          onClose={() => setShowCustomizeModal(false)}
          doctype="Exchange Rate"
          docType="Exchange Rate"
          discoveredSections={discoveredSections}
          onSave={() => exchangeRateCustom?.refresh?.()}
          onSaveCustomization={() => exchangeRateCustom?.refresh?.()}
        />
      )}
    </>
  );
};

export default DetailExchangeRate;
