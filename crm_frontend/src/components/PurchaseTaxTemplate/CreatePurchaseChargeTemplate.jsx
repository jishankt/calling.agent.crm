import "../../styles/clp-theme.css";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useNavigate, useLocation } from 'react-router-dom';
import { Check, MoreVertical, Settings } from 'lucide-react';
import { API_BASE_URL } from '../../config';
import PurchaseTaxTable from '../purchaseOrder/PurchaseTaxTable';
import CustomizeFormModal from "../CustomizeFormModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";

const DOCTYPE_ID = "PurchaseTaxesandChargesTemplate";
const DOCTYPE_LABEL = "Purchase Taxes and Charges Template";

function PurchaseTaxSwitch({
  checked = false,
  onChange,
  activeText = "Active",
  inactiveText = "Inactive",
  disabled = false,
  name,
  id
}) {
  const isChecked = Boolean(checked);
  return (
    <div className="lead-switch-control-wrap" style={{ opacity: disabled ? 0.6 : 1, pointerEvents: disabled ? 'none' : 'auto' }}>
      <span
        className={`lead-switch-state-label ${isChecked ? 'is-active' : ''}`}
        onClick={() => !disabled && !isChecked && onChange?.(true)}
      >
        {activeText}
      </span>
      <label className="lead-switch-btn" title={isChecked ? activeText : inactiveText}>
        <input
          id={id}
          type="checkbox"
          className="lead-switch-input"
          name={name}
          checked={isChecked}
          onChange={e => onChange?.(e.target.checked)}
          disabled={disabled}
        />
        <span className="lead-switch-track">
          <span className="lead-switch-icon lead-switch-icon-check" aria-hidden="true">
            <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
          </span>
          <span className="lead-switch-icon lead-switch-icon-cross" aria-hidden="true">
            <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </span>
          <span className="lead-switch-thumb">
            <span className="lead-switch-grip">
              <span />
              <span />
              <span />
            </span>
          </span>
        </span>
      </label>
      <span
        className={`lead-switch-state-label ${!isChecked ? 'is-active' : ''}`}
        onClick={() => !disabled && isChecked && onChange?.(false)}
      >
        {inactiveText}
      </span>
    </div>
  );
}

const CreatePurchaseChargeTemplate = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const moreMenuRef = useRef(null);

  const [template, setTemplate] = useState({
    title: '',
    company: '',
    is_default: false,
    disabled: false,
    is_inter_state: false,
    tax_category: ''
  });

  const [companyList, setCompanyList] = useState([]);
  const [showCompanyMenu, setShowCompanyMenu] = useState(false);
  const [companySearch, setCompanySearch] = useState('');
  const [showAdvancedCompanySearch, setShowAdvancedCompanySearch] = useState(false);
  const [modalCompanySearchTerm, setModalCompanySearchTerm] = useState('');

  const [taxCategoryList, setTaxCategoryList] = useState([]);
  const [showTaxMenu, setShowTaxMenu] = useState(false);
  const [taxSearch, setTaxSearch] = useState('');
  const [showAdvancedTaxSearch, setShowAdvancedTaxSearch] = useState(false);
  const [modalTaxSearchTerm, setModalTaxSearchTerm] = useState('');

  const [taxes, setTaxes] = useState([{
    id: Date.now() + Math.random(),
    type: "On Net Total",
    account_head: "",
    tax_rate: 0,
    amount: 0,
    total: 0
  }]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [accountsList, setAccountsList] = useState([]);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [discoveredSections, setDiscoveredSections] = useState(null);

  const templateCustom = useDocTypeCustomization(DOCTYPE_LABEL);

  useEffect(() => {
    const handleOutside = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setShowMoreMenu(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  useEffect(() => {
    fetchCompanies();
    fetchTaxCategories();
  }, []);

  useEffect(() => {
    fetchAccounts(template.company);
  }, [template.company]);

  const fetchCompanies = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await axios.get(`${API_BASE_URL}/companies`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCompanyList(Array.isArray(response.data) ? response.data : (response.data?.data || []));
    } catch (err) {
      console.error("Error fetching companies:", err);
    }
  };

  const fetchTaxCategories = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await axios.get(`${API_BASE_URL}/tax-categories`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTaxCategoryList(Array.isArray(response.data) ? response.data : (response.data?.data || []));
    } catch (err) {
      console.error("Error fetching tax categories:", err);
    }
  };

  const fetchAccounts = async (companyName) => {
    try {
      const token = localStorage.getItem('access_token');
      const params = { limit: 1000 };
      if (companyName) {
        params.company = companyName;
      }
      const response = await axios.get(`${API_BASE_URL}/accounts`, {
        params,
        headers: { Authorization: `Bearer ${token}` }
      });
      if (Array.isArray(response.data)) {
        setAccountsList(response.data);
      } else if (response.data && Array.isArray(response.data.data)) {
        setAccountsList(response.data.data);
      }
    } catch (err) {
      console.error("Error fetching accounts:", err);
    }
  };

  const handleOpenCustomize = () => {
    setShowMoreMenu(false);
    try {
      const formEl = document.querySelector(".ptc-main") || document.body;
      const discovered = discoverFormLayoutFromDOM(formEl, DOCTYPE_LABEL);
      if (discovered?.sections?.length) {
        setDiscoveredSections(discovered.sections);
      }
    } catch {
      // ignore DOM discovery fallback errors
    }
    setShowCustomizeModal(true);
  };

  const handleTemplateChange = (e) => {
    const { name, value, type, checked } = e.target;
    setTemplate(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleTaxChange = (id, field, value) => {
    setTaxes(prevTaxes => prevTaxes.map(tax => {
      if (tax.id !== id) return tax;
      return { ...tax, [field]: value };
    }));
  };

  const addTaxRow = () => {
    setTaxes(prev => {
      const lastRow = prev.length > 0 ? prev[prev.length - 1] : { type: "", account_head: "", tax_rate: 0 };
      return [...prev, {
        id: Date.now() + Math.random(),
        type: "",
        account_head: lastRow.account_head || "",
        tax_rate: lastRow.tax_rate || 0,
        amount: 0,
        total: 0
      }];
    });
  };

  const removeTaxRow = (id) => {
    setTaxes(prev => prev.filter(t => t.id !== id));
  };

  const handleSubmit = async (e) => {
    if (e?.preventDefault) e.preventDefault();
    setError('');

    if (!template.title?.trim() || !template.company?.trim()) {
      const msg = "Please fill in Title and Company.";
      setError(msg);
      window.alert(msg, DOCTYPE_ID);
      return;
    }

    setLoading(true);
    const finalData = { ...template, taxes };

    try {
      const token = localStorage.getItem('access_token');
      const response = await axios.post(`${API_BASE_URL}/purchase-taxes-templates`, finalData, {
        headers: { Authorization: `Bearer ${token}` }
      });

      window.alert("Purchase Taxes and Charges Template Created Successfully!", DOCTYPE_ID);
      if (location.state?.returnUrl) {
        sessionStorage.setItem('newlyCreatedPurchaseTaxesTemplate', finalData.title || response.data?.title || response.data?.name || '');
        navigate(location.state.returnUrl, { state: { ...location.state } });
      } else {
        navigate('/purchase-taxes-templates');
      }
    } catch (err) {
      console.error("Error saving template:", err);
      const errMsg = err.response?.data?.detail || "Failed to save template. Please check the console.";
      setError(errMsg);
      window.alert(errMsg, DOCTYPE_ID);
    } finally {
      setLoading(false);
    }
  };

  const css = `
    .ptc-form-shell {
      height: 100%;
      min-height: 0;
      background: var(--clp-bg);
      color: var(--clp-text-primary);
      display: flex;
      flex-direction: column;
      font-family: var(--clp-font-family);
      overflow: hidden;
    }
    .ptc-form-shell .clp-header {
      height: 48px !important;
      min-height: 48px !important;
      padding: 0 24px !important;
    }
    .ptc-form-shell .clp-save-btn-compact .button-inner {
      height: 32px !important;
      padding: 0 14px !important;
    }
    .ptc-form-shell .clp-save-btn-compact .button-inner span {
      font-size: 12px !important;
    }
    .ptc-main {
      flex: 1;
      overflow-y: auto;
      padding: 20px 24px 32px;
      background: var(--clp-bg);
      min-width: 0;
    }
    .ptc-main::-webkit-scrollbar { width: 6px; }
    .ptc-main::-webkit-scrollbar-thumb {
      background: var(--clp-border);
      border-radius: 10px;
    }
    .ptc-section-card {
      background: var(--clp-card-bg);
      border: 1px solid var(--clp-border);
      border-radius: 12px;
      box-shadow: var(--clp-card-shadow);
      margin-bottom: 18px;
      overflow: visible;
    }
    .ptc-section-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 14px 20px;
      border-bottom: 1px solid var(--clp-border-subtle);
      background: var(--clp-card-subtle);
      border-radius: 12px 12px 0 0;
    }
    .ptc-section-title-group {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .ptc-section-title {
      font-size: 14px;
      font-weight: 700;
      color: var(--clp-text-primary);
      margin: 0;
    }
    .ptc-section-body {
      padding: 20px;
    }
    .ptc-two-col {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 16px 24px;
    }
    .ptc-fg {
      display: flex;
      flex-direction: column;
      gap: 6px;
      position: relative;
    }
    .ptc-dropdown-menu {
      position: absolute;
      top: calc(100% + 4px);
      left: 0;
      right: 0;
      background: var(--clp-card-bg);
      border: 1px solid var(--clp-border);
      border-radius: 10px;
      z-index: 120;
      max-height: 240px;
      overflow-y: auto;
      box-shadow: 0 12px 24px -6px rgba(15, 23, 42, 0.14);
    }
    .ptc-dropdown-item {
      padding: 9px 12px;
      cursor: pointer;
      font-size: 13px;
      color: var(--clp-text-primary);
      border-bottom: 1px solid var(--clp-border-subtle);
    }
    .ptc-dropdown-item:last-child {
      border-bottom: none;
    }
    .ptc-dropdown-item:hover {
      background: var(--clp-card-subtle);
      color: var(--clp-primary);
    }
    .ptc-checkbox-group {
      grid-column: 1 / -1;
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 16px 24px;
      align-items: start;
      padding-top: 6px;
    }
    .ptc-switch-row {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .lead-switch-control-wrap {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      margin-top: 4px;
      user-select: none;
      flex-shrink: 0;
    }
    .lead-switch-state-label {
      font-size: 11px;
      font-weight: 500;
      color: #94a3b8;
      transition: color 0.2s ease, font-weight 0.2s ease;
      cursor: pointer;
      letter-spacing: -0.2px;
    }
    .lead-switch-state-label.is-active {
      color: var(--clp-text-primary);
      font-weight: 600;
    }
    .lead-switch-btn {
      position: relative;
      display: inline-block;
      cursor: pointer;
      margin: 0;
      padding: 0;
      line-height: 0;
    }
    .lead-switch-input {
      position: absolute;
      opacity: 0;
      width: 0;
      height: 0;
      pointer-events: none;
    }
    .lead-switch-track {
      display: block;
      width: 38px;
      height: 20px;
      background: #e2e8f0;
      border: 1.2px solid #cbd5e1;
      border-radius: 6px;
      position: relative;
      cursor: pointer;
      transition: background 0.22s ease, border-color 0.22s ease, box-shadow 0.22s ease;
      box-shadow: inset 0 1px 2px rgba(0,0,0,0.05);
      box-sizing: border-box;
    }
    .lead-switch-input:checked + .lead-switch-track {
      background: #16a34a;
      border-color: #15803d;
      box-shadow: 0 1.5px 5px rgba(22, 163, 74, 0.28);
    }
    .lead-switch-icon {
      position: absolute;
      top: 50%;
      transform: translateY(-50%);
      display: flex;
      align-items: center;
      justify-content: center;
      pointer-events: none;
      transition: opacity 0.18s ease, transform 0.18s ease;
    }
    .lead-switch-icon-check {
      left: 4.5px;
      opacity: 0;
      transform: translateY(-50%) scale(0.65);
    }
    .lead-switch-icon-cross {
      right: 4.5px;
      opacity: 1;
      transform: translateY(-50%) scale(1);
    }
    .lead-switch-input:checked + .lead-switch-track .lead-switch-icon-check {
      opacity: 1;
      transform: translateY(-50%) scale(1);
    }
    .lead-switch-input:checked + .lead-switch-track .lead-switch-icon-cross {
      opacity: 0;
      transform: translateY(-50%) scale(0.65);
    }
    .lead-switch-thumb {
      position: absolute;
      top: 1px;
      left: 1.5px;
      width: 16px;
      height: 16px;
      background: #ffffff;
      border-radius: 4.5px;
      box-shadow: 0 1px 2px rgba(0,0,0,0.18), 0 0.5px 1px rgba(0,0,0,0.08);
      transition: transform 0.2s cubic-bezier(0.4, 0, 0.2, 1);
      display: flex;
      align-items: center;
      justify-content: center;
      box-sizing: border-box;
    }
    .lead-switch-input:checked + .lead-switch-track .lead-switch-thumb {
      transform: translateX(17.5px);
    }
    .lead-switch-grip {
      display: flex;
      align-items: center;
      gap: 1.5px;
      pointer-events: none;
    }
    .lead-switch-grip span {
      display: block;
      width: 1.2px;
      height: 7.5px;
      background: #cbd5e1;
      border-radius: 1px;
      transition: background 0.2s ease;
    }
    .ptc-table-wrap {
      border: 1px solid var(--clp-border);
      border-radius: 10px;
      overflow: auto;
    }
    .ptc-footer {
      height: 44px;
      padding: 0 24px;
      border-top: 1px solid var(--clp-border);
      background: var(--clp-card-bg);
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 12px;
      color: var(--clp-text-muted);
      flex-shrink: 0;
    }
    .ptc-modal-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(15, 23, 42, 0.45);
      z-index: 1050;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 16px;
    }
    .ptc-modal-card {
      width: 500px;
      max-width: 100%;
      background: var(--clp-card-bg);
      border: 1px solid var(--clp-border);
      border-radius: 12px;
      box-shadow: 0 20px 35px rgba(15, 23, 42, 0.2);
      overflow: hidden;
    }
    .ptc-modal-header {
      padding: 14px 18px;
      border-bottom: 1px solid var(--clp-border);
      background: var(--clp-card-subtle);
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 14px;
      font-weight: 700;
    }
    .ptc-modal-body {
      padding: 18px;
    }
    @media (max-width: 768px) {
      .ptc-two-col { grid-template-columns: 1fr; }
      .ptc-checkbox-group { grid-template-columns: 1fr; }
      .ptc-main { padding: 14px; }
    }
  `;

  return (
    <>
      <style>{css}</style>
      <div className="clp-page clp-page--detail ptc-form-shell" data-native-customize-form="true" data-doctype={DOCTYPE_ID}>
        {/* Header */}
        <header className="clp-header">
          <div className="clp-header-left">
            <button
              type="button"
              className="uiverse-back-btn"
              onClick={() => navigate('/purchase-taxes-templates')}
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
            <div className="clp-lead-identity">
              <div className="clp-title-row">
                <h1 className="clp-lead-name">Create Purchase Taxes and Charges Template</h1>
                <span className="clp-status-pill clp-status-rect">
                  <span className="clp-status-dot" />
                  Draft / Not Saved
                </span>
              </div>
            </div>
          </div>

          <div className="clp-header-actions">
            <div style={{ position: 'relative' }} ref={moreMenuRef}>
              <button
                type="button"
                className="clp-more-menu-btn"
                onClick={() => setShowMoreMenu(prev => !prev)}
                aria-label="More options"
                title="More Options"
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
              onClick={() => navigate('/purchase-taxes-templates')}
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
                    <Check size={13} strokeWidth={2.5} />
                    {loading ? 'Saving...' : 'Save Template'}
                  </span>
                </div>
              </div>
            </button>
          </div>
        </header>

        {/* Scrollable Body */}
        <main className="ptc-main">
          {error && (
            <div className="clp-alert clp-alert-error" style={{ marginBottom: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>{error}</span>
              <button type="button" onClick={() => setError('')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit', fontWeight: 700 }}>✕</button>
            </div>
          )}

          {/* Section 1: Template Details */}
          <div className="ptc-section-card" data-section="template_details">
            <div className="ptc-section-header">
              <div className="ptc-section-title-group">
                <div className="clp-section-number-badge">01</div>
                <h3 className="ptc-section-title">{getDoctypeAlias('Template')} Details</h3>
              </div>
            </div>

            <div className="ptc-section-body">
              <div className="ptc-two-col">
                <div className="ptc-fg">
                  <label className="clp-label">
                    Title <span className="clp-required-star">*</span>
                  </label>
                  <input
                    type="text"
                    name="title"
                    className="clp-input"
                    value={template.title}
                    onChange={handleTemplateChange}
                    placeholder="e.g., Standard VAT, Interstate GST"
                  />
                </div>

                {/* Company Dropdown */}
                <div className="ptc-fg" onBlur={() => setTimeout(() => setShowCompanyMenu(false), 200)}>
                  <label className="clp-label">
                    Company <span className="clp-required-star">*</span>
                  </label>
                  <input
                    type="text"
                    className="clp-input"
                    value={(showCompanyMenu ? companySearch : template.company) || ''}
                    onChange={(e) => {
                      setCompanySearch(e.target.value);
                      setShowCompanyMenu(true);
                    }}
                    onFocus={() => setShowCompanyMenu(true)}
                    placeholder="Search Company..."
                  />

                  {showCompanyMenu && (
                    <div className="ptc-dropdown-menu">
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
                              className="ptc-dropdown-item"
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
                        <div style={{ padding: '10px 12px', color: 'var(--clp-text-muted)', fontSize: '12.5px' }}>
                          No companies found
                        </div>
                      )}
                      <div
                        className="ptc-dropdown-item"
                        style={{ borderTop: '1px solid var(--clp-border)', fontWeight: 600, color: 'var(--clp-primary)' }}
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

                {/* Tax Category Dropdown */}
                <div className="ptc-fg" onBlur={() => setTimeout(() => setShowTaxMenu(false), 200)}>
                  <label className="clp-label">Tax Category</label>
                  <input
                    type="text"
                    className="clp-input"
                    value={(showTaxMenu ? taxSearch : template.tax_category) || ''}
                    onChange={(e) => {
                      setTaxSearch(e.target.value);
                      setShowTaxMenu(true);
                    }}
                    onFocus={() => setShowTaxMenu(true)}
                    placeholder="Search Tax Category..."
                  />

                  {showTaxMenu && (
                    <div className="ptc-dropdown-menu">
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
                              className="ptc-dropdown-item"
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
                        <div style={{ padding: '10px 12px', color: 'var(--clp-text-muted)', fontSize: '12.5px' }}>
                          No tax categories found
                        </div>
                      )}
                      <div
                        className="ptc-dropdown-item"
                        style={{ borderTop: '1px solid var(--clp-border)', fontWeight: 600, color: 'var(--clp-primary)' }}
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

                <div className="ptc-checkbox-group">
                  <div className="ptc-switch-row">
                    <label className="clp-label" htmlFor="defaultCheck">Default Template</label>
                    <PurchaseTaxSwitch
                      id="defaultCheck"
                      name="is_default"
                      checked={template.is_default}
                      onChange={(val) => handleTemplateChange({ target: { name: 'is_default', type: 'checkbox', checked: val } })}
                    />
                  </div>
                  <div className="ptc-switch-row">
                    <label className="clp-label" htmlFor="disabledCheck">Disabled</label>
                    <PurchaseTaxSwitch
                      id="disabledCheck"
                      name="disabled"
                      checked={template.disabled}
                      onChange={(val) => handleTemplateChange({ target: { name: 'disabled', type: 'checkbox', checked: val } })}
                    />
                  </div>
                  <div className="ptc-switch-row">
                    <label className="clp-label" htmlFor="interStateCheck">Is Inter State</label>
                    <PurchaseTaxSwitch
                      id="interStateCheck"
                      name="is_inter_state"
                      checked={template.is_inter_state}
                      onChange={(val) => handleTemplateChange({ target: { name: 'is_inter_state', type: 'checkbox', checked: val } })}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Purchase Taxes and Charges */}
          <div className="ptc-section-card" data-section="purchase_taxes_and_charges">
            <div className="ptc-section-header">
              <div className="ptc-section-title-group">
                <div className="clp-section-number-badge">02</div>
                <h3 className="ptc-section-title">Purchase Taxes and Charges</h3>
              </div>
            </div>
            <div className="ptc-section-body">
              <div className="ptc-table-wrap">
                <PurchaseTaxTable
                  taxes={taxes}
                  accounts={accountsList}
                  navigate={navigate}
                  onTableChange={(id, field, value) => handleTaxChange(id, field, value)}
                  onAddRow={addTaxRow}
                  onRemoveRow={(id) => removeTaxRow(id)}
                  subtotal={0}
                  totalQuantity={0}
                  isReadOnly={false}
                />
              </div>
            </div>
          </div>
        </main>

        {/* Footer */}
        <footer className="ptc-footer">
          <span>
            Fields marked <span className="clp-required-star">*</span> are required
          </span>
        </footer>
      </div>

      {/* Company Advanced Search Modal */}
      {showAdvancedCompanySearch && (
        <div className="ptc-modal-backdrop">
          <div className="ptc-modal-card">
            <div className="ptc-modal-header">
              <span>Select Company</span>
              <button type="button" style={{ background: 'none', border: 'none', fontSize: '18px', cursor: 'pointer', color: 'var(--clp-text-muted)' }} onClick={() => setShowAdvancedCompanySearch(false)}>✕</button>
            </div>
            <div className="ptc-modal-body">
              <input
                type="text"
                className="clp-input"
                placeholder="Search Company..."
                value={modalCompanySearchTerm}
                onChange={(e) => setModalCompanySearchTerm(e.target.value)}
                style={{ marginBottom: '12px' }}
              />
              <div style={{ maxHeight: '280px', overflowY: 'auto', border: '1px solid var(--clp-border)', borderRadius: '8px' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                  <thead>
                    <tr style={{ background: 'var(--clp-card-subtle)', borderBottom: '1px solid var(--clp-border)' }}>
                      <th style={{ padding: '10px 12px', textAlign: 'left' }}>Company Name</th>
                      <th style={{ padding: '10px 12px', textAlign: 'right' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {companyList
                      .filter(c => (c.company_name || c.name || c.title || '').toLowerCase().includes(modalCompanySearchTerm.toLowerCase()))
                      .map((c) => {
                        const displayName = c.company_name || c.name || c.title;
                        return (
                          <tr key={c.id} style={{ borderBottom: '1px solid var(--clp-border-subtle)' }}>
                            <td style={{ padding: '10px 12px' }}>{displayName}</td>
                            <td style={{ padding: '10px 12px', textAlign: 'right' }}>
                              <button
                                type="button"
                                className="clp-btn-discard"
                                style={{ height: '28px', padding: '0 10px', fontSize: '12px' }}
                                onClick={() => {
                                  handleTemplateChange({ target: { name: 'company', value: displayName } });
                                  setShowAdvancedCompanySearch(false);
                                  setModalCompanySearchTerm('');
                                }}
                              >
                                Select
                              </button>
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
      )}

      {/* Tax Category Advanced Search Modal */}
      {showAdvancedTaxSearch && (
        <div className="ptc-modal-backdrop">
          <div className="ptc-modal-card">
            <div className="ptc-modal-header">
              <span>Select Tax Category</span>
              <button type="button" style={{ background: 'none', border: 'none', fontSize: '18px', cursor: 'pointer', color: 'var(--clp-text-muted)' }} onClick={() => setShowAdvancedTaxSearch(false)}>✕</button>
            </div>
            <div className="ptc-modal-body">
              <input
                type="text"
                className="clp-input"
                placeholder="Search Tax Category..."
                value={modalTaxSearchTerm}
                onChange={(e) => setModalTaxSearchTerm(e.target.value)}
                style={{ marginBottom: '12px' }}
              />
              <div style={{ maxHeight: '280px', overflowY: 'auto', border: '1px solid var(--clp-border)', borderRadius: '8px' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                  <thead>
                    <tr style={{ background: 'var(--clp-card-subtle)', borderBottom: '1px solid var(--clp-border)' }}>
                      <th style={{ padding: '10px 12px', textAlign: 'left' }}>Tax Category Name</th>
                      <th style={{ padding: '10px 12px', textAlign: 'right' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {taxCategoryList
                      .filter(tc => (tc.tax_category_name || tc.name || tc.title || '').toLowerCase().includes(modalTaxSearchTerm.toLowerCase()))
                      .map((tc) => {
                        const displayName = tc.tax_category_name || tc.name || tc.title;
                        return (
                          <tr key={tc.id} style={{ borderBottom: '1px solid var(--clp-border-subtle)' }}>
                            <td style={{ padding: '10px 12px' }}>{displayName}</td>
                            <td style={{ padding: '10px 12px', textAlign: 'right' }}>
                              <button
                                type="button"
                                className="clp-btn-discard"
                                style={{ height: '28px', padding: '0 10px', fontSize: '12px' }}
                                onClick={() => {
                                  handleTemplateChange({ target: { name: 'tax_category', value: displayName } });
                                  setShowAdvancedTaxSearch(false);
                                  setModalTaxSearchTerm('');
                                }}
                              >
                                Select
                              </button>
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
      )}

      <CustomizeFormModal
        isOpen={showCustomizeModal}
        onClose={() => setShowCustomizeModal(false)}
        doctype={DOCTYPE_LABEL}
        docType={DOCTYPE_LABEL}
        discoveredSections={discoveredSections}
        onSave={() => templateCustom?.refresh?.()}
        onSaveCustomization={() => templateCustom?.refresh?.()}
      />
    </>
  );
};

export default CreatePurchaseChargeTemplate;
