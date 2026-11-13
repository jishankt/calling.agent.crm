import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { ChevronDown, ChevronUp, MoreVertical, Settings } from 'lucide-react';
import CustomizeFormModal from '../CustomizeFormModal';
import { useDocTypeCustomization } from '../../hooks/useDocTypeCustomization';
import DynamicCustomField from '../common/DynamicCustomField';
import { discoverFormLayoutFromDOM } from '../../utils/globalLayoutDiscovery';
import { API_BASE_URL } from '../../config';
import AccountingEntriesTable from './AccountingEntriesTable';
import AccountModal from '../accounts/AccountModal';
import SearchableSelect from '../common/SearchableSelect';
import ClickToCopy from '../common/ClickToCopy';
import PermissionGuard from '../PermissionGuard';

export default function DetailsJournalEntry() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [formData, setFormData] = useState({
    entry_type: 'Journal Entry',
    from_template: '',
    series: '',
    company_id: '',
    posting_date: new Date().toISOString().split('T')[0],
    reference_number: '',
    reference_date: '',
    multi_currency: false,
    user_remark: '',
    bill_no: '',
    bill_date: '',
    due_date: '',
    mode_of_payment: '',
    is_opening: 'No',
    status: 'Draft',
    amended_from: '',
    custom_fields: {},
    ...(location.state?.preservedFormData || {})
  });

  const [accounts, setAccounts] = useState(location.state?.preservedAccounts || [
    { account: '', party_type: '', party: '', debit: 0, credit: 0, selected: false },
    { account: '', party_type: '', party: '', debit: 0, credit: 0, selected: false }
  ]);

  const [sections, setSections] = useState({
    reference: true,
    moreInfo: true
  });

  const [loading, setLoading] = useState(false);
  const [docTypeOptions, setDocTypeOptions] = useState([]);

  const [companies, setCompanies] = useState([]);
  const [seriesOptions, setSeriesOptions] = useState([]);
  const [accountOptions, setAccountOptions] = useState([]);
  const [supplierOptions, setSupplierOptions] = useState([]);
  const [customerOptions, setCustomerOptions] = useState([]);
  const [activeAccountRowIndex, setActiveAccountRowIndex] = useState(null);

  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [actionMenuOpen, setActionMenuOpen] = useState(false);
  const [discoveredSections, setDiscoveredSections] = useState(null);
  const actionMenuRef = useRef(null);

  const journalEntryCustom = useDocTypeCustomization("Journal Entry", {
    entityType: "Journal Entry",
    entityId: id,
    form: formData,
    setForm: setFormData,
    custom_fields: formData.custom_fields,
    onCustomFieldsChange: (nextCustom) => {
      setFormData(prev => ({
        ...prev,
        custom_fields: typeof nextCustom === 'function' ? nextCustom(prev.custom_fields || {}) : nextCustom
      }));
    }
  });

  useEffect(() => {
    const handleMenuClickOutside = (e) => {
      if (actionMenuRef.current && !actionMenuRef.current.contains(e.target)) {
        setActionMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleMenuClickOutside);
    return () => document.removeEventListener("mousedown", handleMenuClickOutside);
  }, []);

  const handleOpenCustomize = () => {
    try {
      const formEl = document.querySelector(".so-shell") || document.querySelector(".so-main") || document.querySelector("main");
      if (formEl) {
        const layout = discoverFormLayoutFromDOM(formEl, "Journal Entry");
        if (layout?.sections?.length) {
          setDiscoveredSections(layout.sections);
        }
      }
    } catch (e) {
      console.warn("DOM layout discovery failed:", e);
    }
    setActionMenuOpen(false);
    setShowCustomizeModal(true);
  };

  const handleCustomFieldChange = (fieldname, value) => {
    setFormData(prev => ({
      ...prev,
      custom_fields: {
        ...(prev.custom_fields || {}),
        [fieldname]: value
      }
    }));
  };

  const renderCustomSection = (sec) => {
    if (!sec || sec.hidden || sec.is_visible === false) return null;
    const customFields = (sec.fields || []).filter(f => f.is_custom || f.isCustom);
    if (customFields.length === 0) return null;

    return (
      <div className="so-card" key={sec.key || sec._uid || sec.name} data-section={sec.name || sec.key} style={{ marginBottom: '20px' }}>
        <div className="so-card-header">
          <div className="so-section-badge">★</div>
          <span className="so-card-title">{sec.label || 'Custom Section'}</span>
        </div>
        <div className="so-two-col">
          {customFields.map((cf) => (
            <div key={cf.fieldname} className="so-fg">
              <DynamicCustomField
                field={cf}
                value={formData.custom_fields?.[cf.fieldname]}
                onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                disabled={formData.status === 'Submitted' || formData.status === 'Cancelled' || journalEntryCustom?.isFieldReadOnly?.(cf.fieldname, cf.read_only)}
                labelClassName="so-label"
                inputClassName="so-input"
              />
            </div>
          ))}
        </div>
      </div>
    );
  };

  const fetchAccounts = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };
      const accountsRes = await fetch(`${API_BASE_URL}/accounts?is_group=false&disabled=false`, { method: "GET", headers });
      if (accountsRes.ok) {
        const accountsData = await accountsRes.json();
        const arr = Array.isArray(accountsData) ? accountsData : (accountsData.data || []);
        setAccountOptions(arr);
      }
    } catch (err) {
      console.error("Error fetching accounts:", err);
    }
  };

  useEffect(() => {
    const fetchDropdownData = async () => {
      try {
        const token = localStorage.getItem('token');
        const headers = { Authorization: `Bearer ${token}` };

        // Fetch Companies
        const companiesRes = await fetch(`${API_BASE_URL}/companies`, { method: "GET", headers });
        if (companiesRes.ok) {
          const companiesData = await companiesRes.json();
          setCompanies(companiesData);
          if (companiesData.length > 0) {
            setFormData(prev => ({ ...prev, company_id: prev.company_id || companiesData[0].id }));
          }
        }

        // Fetch Naming Series
        const seriesRes = await fetch(`${API_BASE_URL}/naming-series-setup/Journal Entry?t=${new Date().getTime()}`, { method: "GET", headers });
        if (seriesRes.ok) {
          const seriesData = await seriesRes.json();
          if (seriesData && seriesData.series_list) {
            const seriesArray = seriesData.series_list.split('\n').map(s => s.trim()).filter(s => s);
            setSeriesOptions(seriesArray);
            setFormData(prev => ({ ...prev, series: prev.series || seriesArray[0] || "" }));
          }
        }

        // Fetch Accounts
        const accountsRes = await fetch(`${API_BASE_URL}/accounts?is_group=false&disabled=false`, { method: "GET", headers });
        if (accountsRes.ok) {
          const accountsData = await accountsRes.json();
          const arr = Array.isArray(accountsData) ? accountsData : (accountsData.data || []);
          setAccountOptions(arr);
        }

        // Fetch DocTypes for Party Type
        const docTypesRes = await fetch(`${API_BASE_URL}/doctypes/`, { method: "GET", headers });
        if (docTypesRes.ok) {
          const docTypesData = await docTypesRes.json();
          setDocTypeOptions(Array.isArray(docTypesData) ? docTypesData : []);
        }

        // Fetch Suppliers
        const suppliersRes = await fetch(`${API_BASE_URL}/suppliers?limit=500`, { method: "GET", headers });
        if (suppliersRes.ok) {
          const suppliersData = await suppliersRes.json();
          setSupplierOptions(Array.isArray(suppliersData) ? suppliersData : (suppliersData.data || []));
        }

        // Fetch Customers
        const customersRes = await fetch(`${API_BASE_URL}/customers?limit=500`, { method: "GET", headers });
        if (customersRes.ok) {
          const customersData = await customersRes.json();
          setCustomerOptions(Array.isArray(customersData) ? customersData : (customersData.data || []));
        }
      } catch (err) {
        console.error("Error fetching dropdown data:", err);
      }
    };

    fetchDropdownData();
  }, []);

  useEffect(() => {
    const fetchJournalEntryDetails = async () => {
      if (location.state?.preservedFormData) return; // Skip fetching if restoring state
      try {
        const token = localStorage.getItem('token');
        const headers = { Authorization: `Bearer ${token}` };
        const response = await fetch(`${API_BASE_URL}/journal-entries/${id}`, { method: "GET", headers });
        if (response.ok) {
          const data = await response.json();
          // Extract accounts array if nested, or use data.accounts
          const fetchedAccounts = data.accounts && data.accounts.length > 0 
            ? data.accounts.map(a => ({...a, selected: false})) 
            : [{ account: '', party_type: '', party: '', debit: 0, credit: 0, selected: false }, { account: '', party_type: '', party: '', debit: 0, credit: 0, selected: false }];
          
          setFormData({
            entry_type: data.entry_type || 'Journal Entry',
            from_template: data.from_template || '',
            series: data.series || '',
            company_id: data.company_id || '',
            posting_date: data.posting_date || new Date().toISOString().split('T')[0],
            reference_number: data.reference_number || '',
            reference_date: data.reference_date || '',
            multi_currency: data.multi_currency || false,
            user_remark: data.user_remark || '',
            bill_no: data.bill_no || '',
            bill_date: data.bill_date || '',
            due_date: data.due_date || '',
            mode_of_payment: data.mode_of_payment || '',
            is_opening: data.is_opening || 'No',
            payment_type: data.payment_type || '',
            paid_from: data.paid_from || '',
            paid_from_account_currency: data.paid_from_account_currency || '',
            paid_to: data.paid_to || '',
            paid_to_account_currency: data.paid_to_account_currency || '',
            status: data.status || 'Draft',
            amended_from: data.amended_from || '',
            custom_fields: data.custom_fields || {}
          });
          setAccounts(fetchedAccounts);
        }
      } catch (err) {
        console.error("Error fetching details:", err);
      }
    };
    if (id) fetchJournalEntryDetails();
  }, [id, location.state?.preservedFormData]);

  useEffect(() => {
    if (location.state && location.state.activeAccountRowIndex !== undefined) {
      const idx = location.state.activeAccountRowIndex;
      const newValue = location.state.newSupplierValue || location.state.newCustomerValue || location.state.newSupplier || location.state.newCustomer;
      
      if (newValue) {
        setAccounts(prevAccounts => {
          const newAccounts = [...prevAccounts];
          if (newAccounts[idx]) {
            newAccounts[idx].party = newValue;
          }
          return newAccounts;
        });
        
        // Clean up location.state so it doesn't re-apply on reload
        const stateCopy = { ...location.state };
        delete stateCopy.newSupplierValue;
        delete stateCopy.newCustomerValue;
        delete stateCopy.newSupplier;
        delete stateCopy.newCustomer;
        delete stateCopy.activeAccountRowIndex;
        navigate(location.pathname + location.search, { replace: true, state: stateCopy });
      }
    }
  }, [location.state, navigate, location.pathname, location.search]);

  const toggleSection = (section) => {
    setSections({ ...sections, [section]: !sections[section] });
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleSave = async (newStatus = null, overrides = {}) => {
    setLoading(true);

    const validAccounts = accounts.filter(a => a.account.trim() !== '');
    if (validAccounts.length === 0) {
      alert('Please add at least one valid accounting entry.');
      setLoading(false);
      return;
    }

    const customValErr = journalEntryCustom?.validateRequiredFields?.(formData.custom_fields);
    if (customValErr) {
      alert(customValErr);
      setLoading(false);
      return;
    }

    if (formData.entry_type === 'Payment Entry') {
      if (!formData.payment_type) {
        alert('Payment Type is required for Payment Entries.');
        setLoading(false);
        return;
      }
      if (!formData.paid_from) {
        alert('Account Paid From is required for Payment Entries.');
        setLoading(false);
        return;
      }
      if (!formData.paid_to) {
        alert('Account Paid To is required for Payment Entries.');
        setLoading(false);
        return;
      }
    }

    const payload = {
      ...formData,
      ...overrides,
      custom_fields: formData.custom_fields || {},
      status: newStatus || overrides.status || formData.status,
      reference_date: formData.reference_date || null,
      bill_date: formData.bill_date || null,
      due_date: formData.due_date || null,
      company_id: formData.company_id || null,
      from_template: formData.from_template || null,
      reference_number: formData.reference_number || null,
      user_remark: formData.user_remark || null,
      bill_no: formData.bill_no || null,
      mode_of_payment: formData.mode_of_payment || null,
      is_opening: formData.is_opening || null,
      accounts: validAccounts.map(({ selected, ...rest }) => ({
        ...rest,
        party_type: rest.party_type || null,
        party: rest.party || null,
        debit: parseFloat(rest.debit) || 0,
        credit: parseFloat(rest.credit) || 0
      }))
    };

    try {
      const response = await fetch(`${API_BASE_URL}/journal-entries/${id}`, {
        method: "PUT",
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(payload)
      });
      if (response.ok) {
        let msg = "Journal Entry saved successfully!";
        if (newStatus === "Submitted") msg = "Journal Entry submitted successfully!";
        if (newStatus === "Cancelled") msg = "Journal Entry cancelled successfully!";
        if (newStatus === "Draft") msg = "Journal Entry amended successfully!";
        alert(msg);
        
        if (newStatus || Object.keys(overrides).length > 0) {
          setFormData(prev => ({ ...prev, ...overrides, status: newStatus || overrides.status || prev.status }));
        }
      } else {
        const errorData = await response.json();
        alert(`Failed to save: ${errorData.detail || "Unknown error"}`);
      }
    } catch (err) {
      console.error(err);
      alert('An error occurred while saving the Journal Entry.');
    } finally {
      setLoading(false);
    }
  };

  const handleAmend = () => {
    if (!window.confirm("Are you sure you want to amend this journal entry? It will revert to a draft.")) return;

    let baseSeries = formData.series || `ACC-JV-${id}`;
    let newSeries = `${baseSeries}-1`;
    
    if (formData.amended_from && baseSeries.startsWith(formData.amended_from)) {
      const suffix = parseInt(baseSeries.replace(formData.amended_from + '-', ''));
      if (!isNaN(suffix)) {
        newSeries = `${formData.amended_from}-${suffix + 1}`;
      }
    }

    handleSave('Draft', {
      series: newSeries,
      amended_from: formData.amended_from || baseSeries
    });
  };

  const css = `
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700;800&family=DM+Sans:wght@400;500;600;700&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    .so-shell { background: #f4f5fa; min-height: 100vh; display: flex; flex-direction: column; font-family: 'DM Sans', sans-serif; }
    
    .so-topbar { height: 58px; padding: 0 24px; border-bottom: 1px solid #e2e8f0; background: #ffffff; display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; z-index: 20; }
    .so-topbar-left { display: flex; align-items: center; gap: 12px; }
    .so-topbar-icon { width: 32px; height: 32px; border-radius: 8px; background: linear-gradient(135deg, #0e8a66, #0a6b50); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .so-topbar-title { font-family: 'Sora', sans-serif; font-size: 15px; font-weight: 600; color: #1c1b2e; }
    .so-topbar-sub { font-size: 12px; color: #9b98b8; font-weight: 400; margin-left: 6px; }
    .so-topbar-right { display: flex; align-items: center; gap: 10px; }
    
    .so-btn { height: 36px; padding: 0 18px; border-radius: 7px; font-size: 13.5px; font-weight: 600; cursor: pointer; font-family: 'DM Sans', sans-serif; transition: all 0.18s; border: none; display: flex; align-items: center; gap: 7px; outline: none; }
    .so-btn-secondary { background: #ffffff; border: 1px solid #cbd5e1; color: #475569; }
    .so-btn-secondary:hover { background: #f8fafc; border-color: #94a3b8; }
    .so-btn-primary { background: #099268; color: #ffffff; border: 1px solid transparent; }
    .so-btn-primary:hover { background: #087f5b; }
    
    .so-body { flex: 1; display: flex; overflow: hidden; }
    .so-main { flex: 1; overflow-y: auto; padding: 28px 32px 40px; background: #f4f5fa; }
    .so-main::-webkit-scrollbar { width: 6px; }
    .so-main::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
    
    .so-card { background: #ffffff; border: 1px solid #e9ecf2; border-radius: 12px; padding: 24px; box-shadow: 0 2px 8px rgba(15,14,30,0.03); margin-bottom: 20px; }
    .so-card-header { display: flex; align-items: center; gap: 12px; margin-bottom: 22px; padding-bottom: 14px; border-bottom: 1px solid #f1f5f9; }
    .so-section-badge { background: #099268; color: #fff; width: 24px; height: 24px; border-radius: 50%; font-size: 12px; font-weight: 700; font-family: 'Sora', sans-serif; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .so-card-title { font-family: 'Sora', sans-serif; font-size: 14.5px; font-weight: 700; color: #0f172a; }
    .so-two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 16px 20px; }
    .so-span2 { grid-column: span 2; }
    .so-fg { display: flex; flex-direction: column; gap: 6px; }
    .so-label { font-size: 11px; font-weight: 700; color: #475569; text-transform: uppercase; letter-spacing: 0.5px; }
    .so-star { color: #ef4444; }
    .so-table-wrap { overflow: visible !important; }
    .so-table tr:last-child td { border-bottom: none; }
    .so-ti { width: 100%; min-width: 80px; height: 32px; padding: 0 9px; border: 1px solid transparent; border-radius: 6px; font-size: 13px; font-family: 'DM Sans', sans-serif; background: transparent; outline: none; color: #1e293b; transition: border-color 0.15s; }
    .so-ti:hover, .so-ti:focus { border-color: #cbd5e1; background: #ffffff; }
    .so-ti.txt { border: 1px solid #e2e8f0; background: #fafafa; }
    .so-ti.txt:focus { border-color: #099268; background: #fff; }
    .so-ti.num { border: 1px solid #e2e8f0; text-align: right; background: #fafafa; }
    .so-ti.num:focus { border-color: #099268; background: #fff; }
    .so-input, .so-select { height: 38px; padding: 0 11px; border: 1px solid #cbd5e1; border-radius: 7px; font-size: 13.5px; font-family: 'DM Sans', sans-serif; color: #1e293b; background: #ffffff; outline: none; width: 100%; transition: border-color 0.15s, box-shadow 0.15s; }
    .so-input:focus, .so-select:focus { border-color: #099268; box-shadow: 0 0 0 3px rgba(9,146,104,0.08); }
    .so-input[type="date"] { position: relative; cursor: pointer; }
    .so-input[type="date"]::-webkit-calendar-picker-indicator { opacity: 0; position: absolute; top: 0; left: 0; width: 100%; height: 100%; cursor: pointer; }
    
    @media (max-width: 900px) { .so-two-col { grid-template-columns: 1fr; } .so-span2 { grid-column: span 1; } }
  `;

  return (
    <>
      <style>{css}</style>
      <div className="so-shell">
        <div className="so-topbar">
          <div className="so-topbar-left">
            <div className="so-topbar-icon">
              <svg viewBox="0 0 24 24" style={{ width: 15, height: 15, stroke: "#fff", fill: "none", strokeWidth: 2 }}>
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                <polyline points="14 2 14 8 20 8"></polyline>
                <line x1="16" y1="13" x2="8" y2="13"></line>
                <line x1="16" y1="17" x2="8" y2="17"></line>
                <polyline points="10 9 9 9 8 9"></polyline>
              </svg>
            </div>
            <span className="so-topbar-title"> {getDoctypeAlias('Journal Entry')} Details <span className="so-topbar-sub">— {formData.series || `ACC-JV-${id}`}</span>
            </span>
          </div>

          <div className="so-topbar-right">
            {formData.status !== "Submitted" && formData.status !== "Cancelled" && (
              <div style={{ display: "flex", gap: "10px" }}>
                <PermissionGuard doctype="Journal Entry" action="write">
                  <button type="button" className="so-btn" style={{ background: '#cbd5e1', color: '#1e293b' }} onClick={() => handleSave()} disabled={loading}>
                    {loading ? "Saving..." : "Save"}
                  </button>
                </PermissionGuard>
                <PermissionGuard doctype="Journal Entry" action="submit">
                  <button type="button" className="so-btn so-btn-primary" onClick={() => handleSave("Submitted")} disabled={loading}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}>
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    Submit
                  </button>
                </PermissionGuard>
              </div>
            )}
            {formData.status === "Submitted" && (
              <div style={{ display: "flex", gap: "10px" }}>
                <PermissionGuard doctype="Journal Entry" action="cancel">
                  <button type="button" className="so-btn so-btn-primary" style={{ background: "#ef4444" }} onClick={() => handleSave("Cancelled")} disabled={loading}>
                    Cancel
                  </button>
                </PermissionGuard>
              </div>
            )}
            {formData.status === "Cancelled" && (
              <PermissionGuard doctype="Journal Entry" action="amend">
                <button type="button" className="so-btn so-btn-primary" style={{ background: "#3b82f6" }} onClick={handleAmend} disabled={loading}>
                  Amend
                </button>
              </PermissionGuard>
            )}
                      <div style={{ position: "relative" }} ref={actionMenuRef}>
              <button
                type="button"
                className="so-btn"
                style={{ width: 36, height: 36, padding: 0, justifyContent: "center", background: "#f1f5f9", color: "#475569" }}
                onClick={() => setActionMenuOpen(prev => !prev)}
                title="Actions"
              >
                <MoreVertical size={16} />
              </button>
              {actionMenuOpen && (
                <div
                  style={{
                    position: "absolute",
                    top: "calc(100% + 4px)",
                    right: 0,
                    background: "#ffffff",
                    border: "1px solid #e2e8f0",
                    borderRadius: 8,
                    boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                    zIndex: 100,
                    minWidth: 160,
                    overflow: "hidden"
                  }}
                >
                  <button
                    type="button"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      width: "100%",
                      padding: "10px 14px",
                      border: "none",
                      background: "transparent",
                      cursor: "pointer",
                      fontSize: 13,
                      color: "#1e293b",
                      textAlign: "left"
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = "#f8fafc")}
                    onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                    onClick={handleOpenCustomize}
                  >
                    <Settings size={14} color="#64748b" />
                    Customize Form
                  </button>
                </div>
              )}
            </div>
</div>
        </div>

        <div className="so-body">
          <main className="so-main">

            {journalEntryCustom?.isSectionVisible('details', true) && (
            <div className="so-card" data-section="details">
              <div className="so-card-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div className="so-section-badge">1</div>
                  <span className="so-card-title">{journalEntryCustom?.getSectionLabel('details', `${getDoctypeAlias('Basic')} Details`)}</span>
                </div>
              </div>

              <div className="so-two-col">
                {!journalEntryCustom?.isFieldHidden('entry_type') && (
                <div className="so-fg">
                  <label className="so-label">
                    {journalEntryCustom?.getFieldLabel('entry_type', 'Entry Type')}
                    {journalEntryCustom?.isFieldRequired('entry_type', true) && <span className="so-star"> *</span>}
                  </label>
                  <select name="entry_type" value={formData.entry_type} onChange={handleChange} className="so-select" disabled={formData.status === 'Submitted' || formData.status === 'Cancelled' || journalEntryCustom?.isFieldReadOnly?.('entry_type')}>
                    <option value="Journal Entry">Journal Entry</option>
                    <option value="Payment Entry">Payment Entry</option>
                    <option value="Inter Company Journal Entry">Inter Company Journal Entry</option>
                    <option value="Bank Entry">Bank Entry</option>
                    <option value="Cash Entry">Cash Entry</option>
                    <option value="Credit Card Entry">Credit Card Entry</option>
                    <option value="Debit Note">Debit Note</option>
                    <option value="Credit Note">Credit Note</option>
                    <option value="Contra Entry">Contra Entry</option>
                    <option value="Excise Entry">Excise Entry</option>
                    <option value="Write Off Entry">Write Off Entry</option>
                    <option value="Opening Entry">Opening Entry</option>
                    <option value="Depreciation Entry">Depreciation Entry</option>
                    <option value="Exchange Rate Revaluation">Exchange Rate Revaluation</option>
                    <option value="Exchange Gain Or Loss">Exchange Gain Or Loss</option>
                    <option value="Deferred Revenue">Deferred Revenue</option>
                    <option value="Deferred Expense">Deferred Expense</option>
                  </select>
                </div>
                )}

                {!journalEntryCustom?.isFieldHidden('from_template') && (
                <div className="so-fg">
                  <label className="so-label">
                    {journalEntryCustom?.getFieldLabel('from_template', 'From Template')}
                    {journalEntryCustom?.isFieldRequired('from_template', false) && <span className="so-star"> *</span>}
                  </label>
                  <input type="text" name="from_template" value={formData.from_template} onChange={handleChange} className="so-input" disabled={formData.status === 'Submitted' || formData.status === 'Cancelled' || journalEntryCustom?.isFieldReadOnly?.('from_template')} />
                </div>
                )}

                {!journalEntryCustom?.isFieldHidden('series') && (
                <div className="so-fg">
                  <label className="so-label">
                    {journalEntryCustom?.getFieldLabel('series', 'Series')}
                    {journalEntryCustom?.isFieldRequired('series', true) && <span className="so-star"> *</span>}
                  </label>
                  <ClickToCopy text={formData.series} disabled={formData.status === 'Submitted' || formData.status === 'Cancelled'}>
                    <select name="series" value={formData.series} onChange={handleChange} className="so-select" disabled={formData.status === 'Submitted' || formData.status === 'Cancelled' || journalEntryCustom?.isFieldReadOnly?.('series')}>
                      {seriesOptions.map((opt, i) => (
                        <option key={i} value={opt}>{opt}</option>
                      ))}
                    </select>
                  </ClickToCopy>
                </div>
                )}

                {!journalEntryCustom?.isFieldHidden('company_id') && (
                <div className="so-fg">
                  <label className="so-label">
                    {journalEntryCustom?.getFieldLabel('company_id', 'Company')}
                    {journalEntryCustom?.isFieldRequired('company_id', true) && <span className="so-star"> *</span>}
                  </label>
                  <ClickToCopy text={companies.find(c => c.id === formData.company_id)?.company_name || formData.company_id} disabled={formData.status === 'Submitted' || formData.status === 'Cancelled'}>
                    <select name="company_id" value={formData.company_id} onChange={handleChange} className="so-select" disabled={formData.status === 'Submitted' || formData.status === 'Cancelled' || journalEntryCustom?.isFieldReadOnly?.('company_id')}>
                      <option value="" disabled>Select Company</option>
                      {companies.map((c, i) => (
                        <option key={i} value={c.id}>{c.company_name || c.id}</option>
                      ))}
                    </select>
                  </ClickToCopy>
                </div>
                )}

                {!journalEntryCustom?.isFieldHidden('posting_date') && (
                <div className="so-fg">
                  <label className="so-label">
                    {journalEntryCustom?.getFieldLabel('posting_date', 'Posting Date')}
                    {journalEntryCustom?.isFieldRequired('posting_date', true) && <span className="so-star"> *</span>}
                  </label>
                  <input type="date" name="posting_date" value={formData.posting_date} onChange={handleChange} className="so-input" disabled={formData.status === 'Submitted' || formData.status === 'Cancelled' || journalEntryCustom?.isFieldReadOnly?.('posting_date')} />
                </div>
                )}

                {formData.entry_type === 'Payment Entry' && (
                  <>
                    {!journalEntryCustom?.isFieldHidden('payment_type') && (
                    <div className="so-fg">
                      <label className="so-label">
                        {journalEntryCustom?.getFieldLabel('payment_type', 'Payment Type')}
                        {journalEntryCustom?.isFieldRequired('payment_type', true) && <span className="so-star"> *</span>}
                      </label>
                      <select name="payment_type" value={formData.payment_type || ''} onChange={handleChange} className="so-select" disabled={formData.status === 'Submitted' || formData.status === 'Cancelled' || journalEntryCustom?.isFieldReadOnly?.('payment_type')}>
                        <option value="">Select Payment Type</option>
                        <option value="Receive">Receive</option>
                        <option value="Pay">Pay</option>
                        <option value="Internal Transfer">Internal Transfer</option>
                      </select>
                    </div>
                    )}

                    {!journalEntryCustom?.isFieldHidden('paid_from') && (
                    <div className="so-fg">
                      <label className="so-label">
                        {journalEntryCustom?.getFieldLabel('paid_from', 'Account Paid From')}
                        {journalEntryCustom?.isFieldRequired('paid_from', true) && <span className="so-star"> *</span>}
                      </label>
                      <SearchableSelect 
                        value={formData.paid_from} 
                        onChange={(val) => handleChange({target: {name: 'paid_from', value: val}})}
                        options={accountOptions.map(a => ({ value: a.account_name || a.name || a.id, label: a.account_name || a.name || a.id }))}
                        placeholder="Select Account"
                        onCreateNew={() => setActiveAccountRowIndex('paid_from')}
                        createNewText="+ Create a new Account"
                        className="so-ti txt"
                        disabled={formData.status === 'Submitted' || formData.status === 'Cancelled' || journalEntryCustom?.isFieldReadOnly?.('paid_from')}
                      />
                    </div>
                    )}

                    {!journalEntryCustom?.isFieldHidden('paid_to') && (
                    <div className="so-fg">
                      <label className="so-label">
                        {journalEntryCustom?.getFieldLabel('paid_to', 'Account Paid To')}
                        {journalEntryCustom?.isFieldRequired('paid_to', true) && <span className="so-star"> *</span>}
                      </label>
                      <SearchableSelect 
                        value={formData.paid_to} 
                        onChange={(val) => handleChange({target: {name: 'paid_to', value: val}})}
                        options={accountOptions.map(a => ({ value: a.account_name || a.name || a.id, label: a.account_name || a.name || a.id }))}
                        placeholder="Select Account"
                        onCreateNew={() => setActiveAccountRowIndex('paid_to')}
                        createNewText="+ Create a new Account"
                        className="so-ti txt"
                        disabled={formData.status === 'Submitted' || formData.status === 'Cancelled' || journalEntryCustom?.isFieldReadOnly?.('paid_to')}
                      />
                    </div>
                    )}
                  </>
                )}

                {/* Custom fields in details section */}
                {journalEntryCustom?.getCustomFieldsForSection?.('details')?.map(cf => (
                  <div key={cf.fieldname} className="so-fg">
                    <DynamicCustomField
                      field={cf}
                      value={formData.custom_fields?.[cf.fieldname]}
                      onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                      disabled={formData.status === 'Submitted' || formData.status === 'Cancelled' || journalEntryCustom?.isFieldReadOnly?.(cf.fieldname, cf.read_only)}
                      labelClassName="so-label"
                      inputClassName="so-input"
                    />
                  </div>
                ))}
              </div>
            </div>
            )}

            {journalEntryCustom?.isSectionVisible('accounting_entries', true) && (
            <div style={{ marginBottom: '24px' }} data-section="accounting_entries">
              <AccountingEntriesTable
                accounts={accounts}
                setAccounts={setAccounts}
                accountOptions={accountOptions}
                setActiveAccountRowIndex={setActiveAccountRowIndex}
                formData={formData}
                handleFormChange={handleChange}
                docTypeOptions={docTypeOptions}
                supplierOptions={supplierOptions}
                customerOptions={customerOptions}
                isLocked={formData.status === 'Submitted' || formData.status === 'Cancelled'}
              />
              {journalEntryCustom?.getCustomFieldsForSection?.('accounting_entries')?.length > 0 && (
                <div className="so-two-col" style={{ marginTop: '16px' }}>
                  {journalEntryCustom.getCustomFieldsForSection('accounting_entries').map(cf => (
                    <div key={cf.fieldname} className="so-fg">
                      <DynamicCustomField
                        field={cf}
                        value={formData.custom_fields?.[cf.fieldname]}
                        onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                        disabled={formData.status === 'Submitted' || formData.status === 'Cancelled' || journalEntryCustom?.isFieldReadOnly?.(cf.fieldname, cf.read_only)}
                        labelClassName="so-label"
                        inputClassName="so-input"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
            )}

            {journalEntryCustom?.isSectionVisible('reference', true) && (
            <div className="so-card" data-section="reference">
              <div
                className="so-card-header"
                style={{ cursor: 'pointer', justifyContent: 'space-between', borderBottom: sections.reference ? '1px solid #f1f5f9' : 'none', paddingBottom: sections.reference ? '14px' : '0' }}
                onClick={() => toggleSection('reference')}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div className="so-section-badge">2</div>
                  <span className="so-card-title">{journalEntryCustom?.getSectionLabel('reference', `${getDoctypeAlias('Reference')} Details`)}</span>
                </div>
                {sections.reference ? <ChevronUp size={20} color="#94a3b8" /> : <ChevronDown size={20} color="#94a3b8" />}
              </div>
              {sections.reference && (
                <div className="so-two-col">
                  {!journalEntryCustom?.isFieldHidden('bill_no') && (
                  <div className="so-fg">
                    <label className="so-label">
                      {journalEntryCustom?.getFieldLabel('bill_no', 'Bill No')}
                      {journalEntryCustom?.isFieldRequired('bill_no', false) && <span className="so-star"> *</span>}
                    </label>
                    <input type="text" name="bill_no" value={formData.bill_no} onChange={handleChange} className="so-input" readOnly />
                  </div>
                  )}

                  {!journalEntryCustom?.isFieldHidden('bill_date') && (
                  <div className="so-fg">
                    <label className="so-label">
                      {journalEntryCustom?.getFieldLabel('bill_date', 'Bill Date')}
                      {journalEntryCustom?.isFieldRequired('bill_date', false) && <span className="so-star"> *</span>}
                    </label>
                    <input type="date" name="bill_date" value={formData.bill_date || ''} onChange={handleChange} className="so-input" readOnly />
                  </div>
                  )}

                  {!journalEntryCustom?.isFieldHidden('due_date') && (
                  <div className="so-fg">
                    <label className="so-label">
                      {journalEntryCustom?.getFieldLabel('due_date', 'Due Date')}
                      {journalEntryCustom?.isFieldRequired('due_date', false) && <span className="so-star"> *</span>}
                    </label>
                    <input type="date" name="due_date" value={formData.due_date || ''} onChange={handleChange} className="so-input" readOnly />
                  </div>
                  )}

                  {!journalEntryCustom?.isFieldHidden('reference_number') && (
                  <div className="so-fg">
                    <label className="so-label">
                      {journalEntryCustom?.getFieldLabel('reference_number', 'Reference Number')}
                      {journalEntryCustom?.isFieldRequired('reference_number', false) && <span className="so-star"> *</span>}
                    </label>
                    <input type="text" name="reference_number" value={formData.reference_number || ''} onChange={handleChange} className="so-input" disabled={formData.status === 'Submitted' || formData.status === 'Cancelled' || journalEntryCustom?.isFieldReadOnly?.('reference_number')} />
                  </div>
                  )}

                  {!journalEntryCustom?.isFieldHidden('reference_date') && (
                  <div className="so-fg">
                    <label className="so-label">
                      {journalEntryCustom?.getFieldLabel('reference_date', 'Reference Date')}
                      {journalEntryCustom?.isFieldRequired('reference_date', false) && <span className="so-star"> *</span>}
                    </label>
                    <input type="date" name="reference_date" value={formData.reference_date || ''} onChange={handleChange} className="so-input" disabled={formData.status === 'Submitted' || formData.status === 'Cancelled' || journalEntryCustom?.isFieldReadOnly?.('reference_date')} />
                  </div>
                  )}

                  {/* Custom fields in reference section */}
                  {journalEntryCustom?.getCustomFieldsForSection?.('reference')?.map(cf => (
                    <div key={cf.fieldname} className="so-fg">
                      <DynamicCustomField
                        field={cf}
                        value={formData.custom_fields?.[cf.fieldname]}
                        onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                        disabled={formData.status === 'Submitted' || formData.status === 'Cancelled' || journalEntryCustom?.isFieldReadOnly?.(cf.fieldname, cf.read_only)}
                        labelClassName="so-label"
                        inputClassName="so-input"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
            )}

            {journalEntryCustom?.isSectionVisible('more_info', true) && (
            <div className="so-card" data-section="more_info" style={{ marginBottom: '40px' }}>
              <div
                className="so-card-header"
                style={{ cursor: 'pointer', justifyContent: 'space-between', borderBottom: sections.moreInfo ? '1px solid #f1f5f9' : 'none', paddingBottom: sections.moreInfo ? '14px' : '0' }}
                onClick={() => toggleSection('moreInfo')}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div className="so-section-badge">3</div>
                  <span className="so-card-title">{journalEntryCustom?.getSectionLabel('more_info', 'More Information')}</span>
                </div>
                {sections.moreInfo ? <ChevronUp size={20} color="#94a3b8" /> : <ChevronDown size={20} color="#94a3b8" />}
              </div>
              {sections.moreInfo && (
                <div className="so-two-col">
                  {!journalEntryCustom?.isFieldHidden('mode_of_payment') && (
                  <div className="so-fg">
                    <label className="so-label">
                      {journalEntryCustom?.getFieldLabel('mode_of_payment', 'Mode of Payment')}
                      {journalEntryCustom?.isFieldRequired('mode_of_payment', false) && <span className="so-star"> *</span>}
                    </label>
                    <input type="text" name="mode_of_payment" value={formData.mode_of_payment || ''} onChange={handleChange} className="so-input" disabled={formData.status === 'Submitted' || formData.status === 'Cancelled' || journalEntryCustom?.isFieldReadOnly?.('mode_of_payment')} />
                  </div>
                  )}

                  {!journalEntryCustom?.isFieldHidden('is_opening') && (
                  <div className="so-fg">
                    <label className="so-label">
                      {journalEntryCustom?.getFieldLabel('is_opening', 'Is Opening')}
                      {journalEntryCustom?.isFieldRequired('is_opening', false) && <span className="so-star"> *</span>}
                    </label>
                    <select name="is_opening" value={formData.is_opening || 'No'} onChange={handleChange} className="so-select" disabled={formData.status === 'Submitted' || formData.status === 'Cancelled' || journalEntryCustom?.isFieldReadOnly?.('is_opening')}>
                      <option value="No">No</option>
                      <option value="Yes">Yes</option>
                    </select>
                  </div>
                  )}

                  {/* Custom fields in more_info section */}
                  {journalEntryCustom?.getCustomFieldsForSection?.('more_info')?.map(cf => (
                    <div key={cf.fieldname} className="so-fg">
                      <DynamicCustomField
                        field={cf}
                        value={formData.custom_fields?.[cf.fieldname]}
                        onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                        disabled={formData.status === 'Submitted' || formData.status === 'Cancelled' || journalEntryCustom?.isFieldReadOnly?.(cf.fieldname, cf.read_only)}
                        labelClassName="so-label"
                        inputClassName="so-input"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
            )}

            {/* Custom Sections */}
            {journalEntryCustom?.getCustomSections?.()?.map(renderCustomSection)}

          </main>
        </div>
      </div>
      {activeAccountRowIndex !== null && (
        <AccountModal
          isOpen={activeAccountRowIndex !== null}
          onClose={() => setActiveAccountRowIndex(null)}
          onSuccess={(newAccount) => {
            fetchAccounts();
            if (newAccount && (newAccount.account_name || newAccount.id)) {
              if (typeof activeAccountRowIndex === 'number') {
                const newAccounts = [...accounts];
                newAccounts[activeAccountRowIndex].account = newAccount.account_name || newAccount.id;
                
                if (newAccount.account_type) {
                  if (newAccount.account_type === 'Receivable') {
                    newAccounts[activeAccountRowIndex].party_type = 'Customer';
                  } else if (newAccount.account_type === 'Payable') {
                    newAccounts[activeAccountRowIndex].party_type = 'Supplier';
                  } else if (newAccount.account_type === 'Employee Advance') {
                    newAccounts[activeAccountRowIndex].party_type = 'Employee';
                  }
                }
                
                setAccounts(newAccounts);
              } else if (typeof activeAccountRowIndex === 'string') {
                handleChange({
                  target: {
                    name: activeAccountRowIndex,
                    value: newAccount.account_name || newAccount.id
                  }
                });
              }
            }
            setActiveAccountRowIndex(null);
          }}
        />
      )}
          <CustomizeFormModal
        isOpen={showCustomizeModal}
        onClose={() => setShowCustomizeModal(false)}
        docType="Journal Entry"
        discoveredSections={discoveredSections}
        onSaveCustomization={() => journalEntryCustom?.refresh?.()}
      />
    </>
  );
}
