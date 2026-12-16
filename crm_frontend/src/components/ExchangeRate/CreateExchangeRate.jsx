import "../../styles/clp-theme.css";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { API_BASE_URL } from "../../config";
import { useNavigate, useLocation } from 'react-router-dom';
import { Check, MoreVertical, Settings } from 'lucide-react';
import SearchableSelect from "../common/SearchableSelect";
import CustomizeFormModal from "../CustomizeFormModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";
import axios from 'axios';
import { useCompanyCurrency } from '../../hooks/useCompanyCurrency';

const CreateExchangeRate = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const moreMenuRef = useRef(null);

  const [form, setForm] = useState({
    rate_date: new Date().toISOString().split('T')[0],
    from_currency: '',
    to_currency: '',
    rate: ''
  });

  const [currencies, setCurrencies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [discoveredSections, setDiscoveredSections] = useState(null);

  const companyCurrency = useCompanyCurrency();
  const effectiveToCurrency = form.to_currency || companyCurrency || '';
  const exchangeRateCustom = useDocTypeCustomization("Exchange Rate");

  useEffect(() => {
    const handleOutside = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setShowMoreMenu(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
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

  useEffect(() => {
    let active = true;
    loadCurrencies().then((list) => {
      if (active) setCurrencies(list);
    });
    return () => {
      active = false;
    };
  }, [loadCurrencies]);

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
    e.preventDefault();
    setError(null);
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

    .er-form-shell .clp-header {
      height: 48px !important;
      min-height: 48px !important;
      padding: 0 24px !important;
    }
    .er-form-shell .clp-save-btn-compact .button-inner {
      height: 32px !important;
      padding: 0 14px !important;
    }
    .er-form-shell .clp-save-btn-compact .button-inner span {
      font-size: 12px !important;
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
    }
    .er-form-shell .clp-label {
      font-size: 12px !important;
      font-weight: 600 !important;
      color: var(--clp-text-secondary) !important;
      letter-spacing: 0.01em !important;
      text-transform: none !important;
    }
    .er-form-shell .clp-input,
    .er-form-shell .searchable-input,
    .er-form-shell .so-select {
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
    .er-form-shell .clp-input:hover:not(:disabled),
    .er-form-shell .searchable-input:hover:not(:disabled) {
      border-color: var(--clp-input-hover) !important;
    }
    .er-form-shell .clp-input:focus,
    .er-form-shell .searchable-input:focus {
      outline: none;
      border-color: var(--clp-primary) !important;
      box-shadow: 0 0 0 3px var(--clp-input-focus-ring) !important;
    }
    [data-theme="dark"] .er-form-shell input[type="date"],
    html[data-theme="dark"] .er-form-shell input[type="date"] {
      color-scheme: dark;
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

            <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
              <div className="clp-title-row">
                <h1 className="clp-title">New Currency Exchange</h1>
                <span className="clp-status-pill clp-status-rect">
                  <span className="clp-status-dot" />
                  Draft / Not Saved
                </span>
              </div>
            </div>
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

          <div className="er-section-card">
            <div className="er-section-header">
              <div className="er-section-header-left">
                <span className="clp-section-number-badge">01</span>
                <h3 className="er-section-title">{getDoctypeAlias('Exchange Rate')} Details</h3>
              </div>
            </div>
            <div className="er-section-body">
              <div className="er-two-col">
                <div className="er-fg">
                  <label className="clp-label">
                    From Currency <span className="clp-required-star">*</span>
                  </label>
                  <SearchableSelect
                    value={form.from_currency}
                    onChange={(val) => setForm(prev => ({ ...prev, from_currency: val }))}
                    options={currencies.map(c => ({ value: c.name || c.currency_name || c.id, label: c.name || c.currency_name || c.id }))}
                    placeholder="Search From Currency..."
                  />
                </div>

                <div className="er-fg">
                  <label className="clp-label">
                    To Currency <span className="clp-required-star">*</span>
                  </label>
                  <SearchableSelect
                    value={effectiveToCurrency}
                    onChange={(val) => setForm(prev => ({ ...prev, to_currency: val }))}
                    options={currencies.map(c => ({ value: c.name || c.currency_name || c.id, label: c.name || c.currency_name || c.id }))}
                    placeholder="Search To Currency..."
                  />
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

export default CreateExchangeRate;
