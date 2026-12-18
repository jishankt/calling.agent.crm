import React, { useEffect, useState, useMemo, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Building2,
  Mail,
  Phone,
  Globe,
  MapPin,
  FileText,
  Edit2,
  MoreHorizontal,
  Plus,
  Copy,
  ExternalLink,
  AlertCircle,
  CreditCard,
  Clock,
  Layers,
  Star,
  CheckCircle2,
  RefreshCw,
  Check,
  Save,
  Settings,
  Trash2
} from 'lucide-react';
import { API_BASE_URL } from "../../config";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import RecordSidebar from "../common/RecordSidebar";
import GlobalAddressSection from "../common/GlobalAddressSection";
import CustomizeFormModal from "../CustomizeFormModal";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";
import { listTransactionTerritories, mergeSavedTerritory } from "../../services/territoryService";
import "./SupplierPage.css";

const SUPPLIER_DETAIL_TABS = [
  { id: 'identity', badge: '01', label: 'Identity & Contact' },
  { id: 'financial', badge: '02', label: 'Tax & Banking' },
  { id: 'procurement', badge: '03', label: 'Procurement' },
  { id: 'address_compliance', badge: '04', label: 'Addresses & Docs' },
  { id: 'accounting', badge: '05', label: 'Accounting' },
  { id: 'settings', badge: '06', label: 'Settings' },
];

function SupplierDeatails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [supplier, setSupplier] = useState(null);
  const [loading, setLoading] = useState(true);
  const [territories, setTerritories] = useState([]);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [error, setError] = useState('');

  // Active Stepper Tab
  const [activeTab, setActiveTab] = useState('identity');

  // Form State for Editable Fields
  const [formData, setFormData] = useState({
    supplier_code: '',
    naming_series: 'SUP-.YYYY.-.#####',
    supplier_name: '',
    legal_name: '',
    supplier_type: 'Company',
    supplier_group: '',
    territory: '',
    territory_id: '',
    status: 'Active',
    supplier_since: '',
    assigned_buyer: '',
    primary_contact: '',
    designation: '',
    mobile_number: '',
    alt_number: '',
    email: '',
    whatsapp: '',
    website: '',
    pref_communication: 'Email',
    is_internal_supplier: false,
    trn_vat_number: '',
    trade_license_no: '',
    trade_license_expiry: '',
    company_reg_no: '',
    tax_category: '',
    customs_code: '',
    iban: '',
    swift_code: '',
    bank_details: '',
    purchase_category: '',
    currency: 'INR',
    payment_terms: '',
    credit_days: 0,
    credit_limit: "0.00",
    lead_time_days: 0,
    moq: 0.00,
    pref_delivery_method: '',
    incoterms: '',
    supplier_rating: 5.00,
    is_preferred: false,
    default_payable_account: '',
    tax_template: '',
    is_frozen: false,
    is_disabled: false,
    block_supplier: false,
    allow_purchase_invoice_without_po: false,
    allow_purchase_invoice_without_pr: false,
    freeze_reason: '',
    approved_by: '',
    approval_date: '',
    internal_notes: '',
    custom_fields: {}
  });

  const [addresses, setAddresses] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [accounts, setAccounts] = useState([]);


  const [customFields, setCustomFields] = useState([]);

  // Live Summary Accordion State (Quick Overview open by default; multiple openable simultaneously)
  const [openSections, setOpenSections] = useState({
    overview: true,
    procurement: false,
    risk: false,
    audit: false,
  });
  const toggleSidebarSection = (sectionKey) => {
    setOpenSections(prev => ({
      ...prev,
      [sectionKey]: !prev[sectionKey]
    }));
  };

  // Change tracking state for confirmation prompt
  const [initialSnapshot, setInitialSnapshot] = useState(null);
  const [isDirty, setIsDirty] = useState(false);

  // Copy to clipboard notification state
  const [copiedField, setCopiedField] = useState('');
  const handleCopy = (text, fieldName) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(''), 1800);
  };

  // Record Actions State
  const [assignedTo, setAssignedTo] = useState('');
  const [ownerOptions, setOwnerOptions] = useState([]);
  const [tags, setTags] = useState('');

  // Fetch Users for RecordSidebar Owner / Assigned To Dropdown
  useEffect(() => {
    const token = localStorage.getItem("access_token") || localStorage.getItem("token");
    fetch(`${API_BASE_URL}/users`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    })
      .then(res => res.ok ? res.json() : [])
      .then(data => {
        if (Array.isArray(data)) setOwnerOptions(data);
        else if (data && Array.isArray(data.data)) setOwnerOptions(data.data);
      })
      .catch(() => { });

    listTransactionTerritories()
      .then(data => {
        const savedObj = formData.territory_id
          ? {
              id: formData.territory_id,
              territory_name: formData.territory || formData.territory_name || `Territory #${formData.territory_id}`,
            }
          : null;
        setTerritories(savedObj ? mergeSavedTerritory(data, savedObj) : data);
      })
      .catch(() => setTerritories([]));
  }, []);

  useEffect(() => {
    if (formData.territory_id) {
      setTerritories(prev => {
        const alreadyHas = prev.some(t => String(t.id) === String(formData.territory_id));
        if (alreadyHas) return prev;
        return mergeSavedTerritory(prev, {
          id: formData.territory_id,
          territory_name: formData.territory || formData.territory_name || `Territory #${formData.territory_id}`,
        });
      });
    }
  }, [formData.territory_id, formData.territory, formData.territory_name]);

  // Fetch Custom Fields for Supplier doctype
  const fetchCustomFields = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/custom-fields/Supplier`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setCustomFields(data);
      }
    } catch (e) {
      console.error("Failed to fetch custom fields", e);
    }
  };

  // Fetch Supplier Data
  const fetchSupplierDetails = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/suppliers/${id}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setSupplier(data);
        const initialForm = {
          ...data,
          supplier_since: data.supplier_since ? String(data.supplier_since).split('T')[0] : '',
          trade_license_expiry: data.trade_license_expiry ? String(data.trade_license_expiry).split('T')[0] : '',
          approval_date: data.approval_date ? String(data.approval_date).split('T')[0] : '',
          is_frozen: Boolean(data.is_frozen),
          is_disabled: Boolean(data.is_disabled),
          block_supplier: Boolean(data.block_supplier),
          is_internal_supplier: Boolean(data.is_internal_supplier),
          allow_purchase_invoice_without_po: Boolean(data.allow_purchase_invoice_without_po),
          allow_purchase_invoice_without_pr: Boolean(data.allow_purchase_invoice_without_pr),
          is_preferred: Boolean(data.is_preferred),
          custom_fields: data.custom_fields || {}
        };
        setFormData(initialForm);
        const addrs = data.addresses || [];
        const docs = data.documents || [];
        const accs = data.accounts || [];
        if (data.addresses) setAddresses(addrs);
        if (data.documents) setDocuments(docs);
        if (data.accounts) setAccounts(accs);

        const assignedVal = data?.assigned_buyer || data?.assigned_to || '';
        if (assignedVal) {
          setAssignedTo(assignedVal);
        }
        const tagsVal = data?.tags ? (typeof data.tags === 'string' ? data.tags : (Array.isArray(data.tags) ? data.tags.join(', ') : '')) : '';
        if (tagsVal) {
          setTags(tagsVal);
        }

        setInitialSnapshot(JSON.stringify({
          formData: initialForm,
          addresses: addrs,
          documents: docs,
          accounts: accs,
          assignedTo: assignedVal,
          tags: tagsVal
        }));
        setIsDirty(false);
      } else {
        if (response.status === 401) navigate('/login');
        if (response.status === 403) setError('Read privileges refused for current security role context.');
        if (response.status === 404) setError('Target Supplier entity could not be indexed.');
      }
    } catch (err) {
      setError('Network interface timeout. Verify backend connection parameters.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSupplierDetails();
    fetchCustomFields();
  }, [id, navigate]);

  // Two-way Input Change Handler: updates formData and updates supplier so Live Summary updates in real-time
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    const val = type === 'checkbox' ? checked : value;
    setIsDirty(true);
    setFormData(prev => ({ ...prev, [name]: val }));
    setSupplier(prev => prev ? ({ ...prev, [name]: val }) : prev);
  };

  // Helper to determine if any modifications exist
  const hasChanges = () => {
    if (!initialSnapshot) return false;
    const currentSnapshot = JSON.stringify({
      formData,
      addresses,
      documents,
      accounts,
      assignedTo: assignedTo || '',
      tags: typeof tags === 'string' ? tags : (Array.isArray(tags) ? tags.join(', ') : '')
    });
    return isDirty || currentSnapshot !== initialSnapshot;
  };

  // Save Supplier Action Handler with confirmation prompt
  const handleSaveSupplier = async (e) => {
    if (e) e.preventDefault();

    if (!hasChanges()) {
      alert("No changes to save.");
      return;
    }

    const confirmed = window.confirm("Are you sure you want to save changes?");
    if (!confirmed) {
      return;
    }

    setSaving(true);
    setError('');
    setSaveSuccess(false);

    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/suppliers/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          ...formData,
          supplier_since: formData.supplier_since || null,
          trade_license_expiry: formData.trade_license_expiry || null,
          approval_date: formData.approval_date || null,
          territory_id: formData.territory_id ? parseInt(formData.territory_id) : null,
          credit_days: formData.credit_days ? parseInt(formData.credit_days) : 0,
          credit_limit: parseFloat(formData.credit_limit) || 0.00,
          lead_time_days: parseInt(formData.lead_time_days) || 0,
          moq: parseFloat(formData.moq) || 0.00,
          addresses: addresses,
          documents: documents,
          accounts: accounts
        })
      });

      if (response.ok) {
        setIsDirty(false);
        navigate('/supplier-list');
      } else {
        const data = await response.json();
        let errorText = "Failed to update supplier record.";
        if (data.detail) {
          if (Array.isArray(data.detail)) {
            errorText = data.detail.map(err => `${err.loc[err.loc.length - 1]}: ${err.msg}`).join(' | ');
          } else if (typeof data.detail === 'string') {
            errorText = data.detail;
          } else {
            errorText = JSON.stringify(data.detail);
          }
        }
        setError(errorText);
      }
    } catch (err) {
      setError('Failed to connect to server. Check connection parameters.');
    } finally {
      setSaving(false);
    }
  };

  // Update Assigned Buyer via RecordSidebar
  const handleAssignedToChange = async (email) => {
    setAssignedTo(email);
    setFormData(prev => ({ ...prev, assigned_buyer: email }));
    setSupplier(prev => prev ? ({ ...prev, assigned_buyer: email }) : prev);
    try {
      const token = localStorage.getItem('access_token');
      await fetch(`${API_BASE_URL}/suppliers/${id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...formData,
          assigned_buyer: email,
          addresses,
          documents,
          accounts
        })
      });
    } catch (e) {
      console.error("Failed to update assigned buyer", e);
    }
  };

  // Update Tags via RecordSidebar
  const handleTagsChange = async (newTags) => {
    const tagsString = typeof newTags === 'string' ? newTags : (Array.isArray(newTags) ? newTags.join(", ") : "");
    setTags(tagsString);
    try {
      const token = localStorage.getItem('access_token');
      await fetch(`${API_BASE_URL}/suppliers/${id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...formData,
          tags: tagsString,
          addresses,
          documents,
          accounts
        })
      });
    } catch (e) {
      console.error("Failed to update tags", e);
    }
  };

  // Document Helpers
  const addDocumentRow = () => {
    setIsDirty(true);
    setDocuments(prev => [
      ...prev,
      {
        document_type: 'Trade License',
        document_number: '',
        expiry_date: '',
        attachment_url: '',
        verification_status: 'Pending',
        verified_by: '',
        verification_date: ''
      }
    ]);
  };

  const updateDocumentField = (index, field, value) => {
    setIsDirty(true);
    setDocuments(prev => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: value };
      return copy;
    });
  };

  const removeDocumentRow = (index) => {
    setIsDirty(true);
    setDocuments(prev => prev.filter((_, i) => i !== index));
  };

  // Account Helpers
  const addAccountRow = () => {
    setIsDirty(true);
    setAccounts(prev => [
      ...prev,
      {
        company: '',
        default_account: '',
        advance_account: '',
        account_number: ''
      }
    ]);
  };

  const updateAccountField = (index, field, value) => {
    setIsDirty(true);
    setAccounts(prev => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: value };
      return copy;
    });
  };

  const removeAccountRow = (index) => {
    setIsDirty(true);
    setAccounts(prev => prev.filter((_, i) => i !== index));
  };

  // Active Tabs - standard tabs without extra custom_fields tab
  const activeTabsList = SUPPLIER_DETAIL_TABS;

  // Render custom fields belonging to a specific section
  const renderCustomFieldsForSection = (sectionKey) => {
    const fields = (customFields || []).filter(cf => {
      const sKey = (cf.section_key || cf.section || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      const target = (sectionKey || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      if (sKey === target) return true;
      if (!sKey && target === 'identity') return true;
      return false;
    });

    if (fields.length === 0) return null;

    return fields.map((cf) => {
      const value = formData.custom_fields?.[cf.fieldname] ?? '';
      const setVal = (v) => {
        setIsDirty(true);
        setFormData(p => ({
          ...p,
          custom_fields: { ...p.custom_fields, [cf.fieldname]: v }
        }));
      };

      if (cf.fieldtype === 'Select') {
        const opts = (cf.options || '').split('\n').map(o => o.trim()).filter(Boolean);
        return (
          <div className="pl-field-group" key={cf.fieldname}>
            <label className="pl-field-label">{cf.label}</label>
            <select className="pl-select" value={value} onChange={e => setVal(e.target.value)}>
              <option value="">Select...</option>
              {opts.map(o => <option key={o} value={o}>{o}</option>)}
            </select>
          </div>
        );
      }
      if (cf.fieldtype === 'Date') {
        return (
          <div className="pl-field-group" key={cf.fieldname}>
            <label className="pl-field-label">{cf.label}</label>
            <input className="pl-input" type="date" value={value} onChange={e => setVal(e.target.value)} />
          </div>
        );
      }
      if (cf.fieldtype === 'Check') {
        return (
          <div className="pl-field-group" key={cf.fieldname}>
            <label className="pl-checkbox-label">
              <input type="checkbox" className="pl-checkbox" checked={Boolean(value)} onChange={e => setVal(e.target.checked)} />
              <span>{cf.label}</span>
            </label>
          </div>
        );
      }
      return (
        <div className="pl-field-group" key={cf.fieldname}>
          <label className="pl-field-label">{cf.label}</label>
          <input className="pl-input" type="text" value={value} onChange={e => setVal(e.target.value)} />
        </div>
      );
    });
  };

  // Comprehensive status info helper
  const getSupplierStatusInfo = () => {
    const isFrozen = formData.is_frozen ?? supplier?.is_frozen;
    const isBlocked = formData.block_supplier ?? supplier?.block_supplier;
    const isDisabled = formData.is_disabled ?? supplier?.is_disabled;

    if (isFrozen) {
      return { label: 'Frozen', className: 'status-frozen', dotColor: '#ef4444' };
    }
    if (isBlocked) {
      return { label: 'Blocked', className: 'status-frozen', dotColor: '#ef4444' };
    }
    if (isDisabled) {
      return { label: 'Disabled', className: 'status-disabled', dotColor: '#94a3b8' };
    }

    const rawStatus = formData.status || supplier?.status || 'Draft';
    const s = String(rawStatus).toLowerCase();

    if (s.includes('active') || s.includes('approved')) {
      return { label: rawStatus, className: 'status-active', dotColor: '#10b981' };
    }
    if (s.includes('pending') || s.includes('hold')) {
      return { label: rawStatus, className: 'status-pending', dotColor: '#f59e0b' };
    }
    if (s.includes('blacklist') || s.includes('cancel')) {
      return { label: rawStatus, className: 'status-frozen', dotColor: '#ef4444' };
    }
    return { label: rawStatus, className: 'status-draft', dotColor: '#64748b' };
  };

  // Loading Skeleton State
  if (loading) {
    return (
      <div className="supplier-page-shell">
        <div className="clp-header">
          <div className="clp-header-left">
            <div className="clp-title-row">
              <button type="button" className="uiverse-back-btn" onClick={() => navigate('/supplier-list')} title="Back to Supplier List">
                <div className="green-box back-arrow-box">
                  <svg className="back-arrow-icon" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M19 12H5M12 19l-7-7 7-7" />
                  </svg>
                </div>
                <span className="btn-label">Go Back</span>
              </button>
              <h1 className="clp-title" style={{ color: 'var(--pl-text-muted)' }}>Loading {getDoctypeAlias('Supplier')} details...</h1>
            </div>
          </div>
        </div>
        <div className="pl-body supplier-content-area" style={{ alignItems: 'center', justifyContent: 'center', minHeight: 300 }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, color: 'var(--pl-text-muted)' }}>
            <RefreshCw size={24} style={{ animation: 'spin 1s linear infinite' }} />
            <span>Retrieving live record from ERP database...</span>
          </div>
        </div>
      </div>
    );
  }

  // Error State
  if (error && !supplier) {
    return (
      <div className="supplier-page-shell">
        <div className="clp-header">
          <div className="clp-header-left">
            <div className="clp-title-row">
              <button type="button" className="uiverse-back-btn" onClick={() => navigate('/supplier-list')} title="Back to Supplier List">
                <div className="green-box back-arrow-box">
                  <svg className="back-arrow-icon" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M19 12H5M12 19l-7-7 7-7" />
                  </svg>
                </div>
                <span className="btn-label">Go Back</span>
              </button>
              <h1 className="clp-title" style={{ color: '#ef4444' }}>Error Loading Record</h1>
            </div>
          </div>
        </div>
        <div className="pl-body supplier-content-area" style={{ padding: '32px' }}>
          <div className="workspace-alert-notification error">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="supplier-page-shell">
      {/* HEADER: COMPACT 48px WITH ANIMATED BACK BUTTON, TITLE, 3-DOTS, & 3D SAVE BUTTON */}
      <div className="clp-header">
        <div className="clp-header-left">
          <div className="clp-title-row">
            {/* Animated Back Button to Supplier List */}
            <button
              type="button"
              className="uiverse-back-btn"
              onClick={() => navigate('/supplier-list')}
              title={`Return to ${getDoctypeAlias('Supplier')} List`}
            >
              <div className="green-box back-arrow-box">
                <svg className="back-arrow-icon" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M19 12H5M12 19l-7-7 7-7" />
                </svg>
              </div>
              <span className="btn-label">Go Back</span>
            </button>

            {/* Document Title */}
            <h1 className="clp-title">
              {formData.supplier_name ? `${formData.supplier_name}` : (supplier?.supplier_code || 'Supplier Details')}
            </h1>

            {/* Status Pill with dot */}
            {(() => {
              const statusInfo = getSupplierStatusInfo();
              return (
                <div className={`clp-status-pill pl-status-pill ${statusInfo.className}`}>
                  <span
                    className="clp-status-dot pl-status-dot"
                    style={{ backgroundColor: statusInfo.dotColor }}
                  />
                  <span>{statusInfo.label}</span>
                </div>
              );
            })()}

            {/* Type Tag */}
            {(formData.supplier_type || supplier?.supplier_type) && (
              <span className="pl-tag-pill" style={{ fontSize: "11px", padding: "2px 8px", borderRadius: "6px", background: "rgba(100, 116, 139, 0.12)", color: "var(--pl-text-muted)", fontWeight: 600 }}>
                {formData.supplier_type || supplier?.supplier_type}
              </span>
            )}

            {/* Preferred Tag */}
            {formData.is_preferred && (
              <span className="pl-tag-pill" style={{ fontSize: "11px", padding: "2px 8px", borderRadius: "12px", background: "rgba(37, 99, 235, 0.1)", color: "#2563eb", fontWeight: 600 }}>
                Preferred
              </span>
            )}
          </div>
        </div>

        {/* HEADER ACTIONS: 3D Primary Save button on right */}
        <div className="clp-header-actions">

          {/* Primary Action Button: 3D Save Button */}
          <button
            type="button"
            className="primary-btn-3d clp-save-btn-compact"
            onClick={handleSaveSupplier}
            disabled={saving}
            title="Save changes"
          >
            <div className="button-outer">
              <div className="button-inner">
                <span>
                  <Save size={12} style={{ marginRight: 3 }} />
                  {saving ? 'Saving...' : 'Save'}
                </span>
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* BODY VIEWPORT WITH STEPPER & 2-COLUMN WORKSPACE */}
      <div className="pl-body supplier-content-area">
        {/* HORIZONTAL STEPPER BAR (MATCHING BOM DETAIL / CREATE STEPPER) */}
        <div className="clp-stepper-bar">
          {activeTabsList.map((tab) => (
            <div
              key={tab.id}
              className={`clp-step-item ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
              role="tab"
              aria-selected={activeTab === tab.id}
            >
              <div className="clp-step-badge">{tab.badge}</div>
              <div className="clp-step-info">
                <span className="clp-step-title">{tab.label}</span>
              </div>
            </div>
          ))}
        </div>

        {/* NOTIFICATIONS: Save Success & Error Banners */}
        {saveSuccess && (
          <div className="workspace-alert-notification" style={{ backgroundColor: '#ecfdf5', borderColor: '#a7f3d0', color: '#065f46', margin: '0 0 16px 0', padding: '10px 14px', borderRadius: '8px', fontSize: '12.5px', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CheckCircle2 size={15} style={{ color: '#10b981' }} />
            Supplier record saved successfully.
          </div>
        )}
        {error && (
          <div className="workspace-alert-notification error" style={{ margin: '0 0 16px 0' }}>
            <AlertCircle size={15} />
            {error}
          </div>
        )}

        {/* 2-COLUMN WORKSPACE: MAIN EDITABLE FORM + RIGHT LIVE SUMMARY */}
        <div className="pl-layout">
          {/* MAIN EDITABLE FORM COLUMN */}
          <div className="pl-main-column" id="supplier-comprehensive-form">
            {/* TAB 1: IDENTITY & CONTACT */}
            <div
              className="anim-fade-in"
              data-section="identity"
              data-section-label="Identity & Contact"
              data-section-columns="2"
              style={{ display: activeTab === 'identity' ? 'block' : 'none' }}
            >
              <div className="pl-form-container">
                <h3 className="pl-section-title">Primary Corporate Registry Parameters</h3>
                <div className="pl-grid-2">
                  <div className="pl-field-group">
                    <label className="pl-field-label">Supplier Code</label>
                    <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                      <input
                        type="text"
                        className="pl-input pl-readonly"
                        readOnly
                        value={formData.supplier_code || ''}
                        placeholder="SUP-YYYY-#####"
                      />
                      {formData.supplier_code && (
                        <button
                          type="button"
                          className="pl-copy-btn"
                          style={{ position: 'absolute', right: 6 }}
                          onClick={() => handleCopy(formData.supplier_code, 'supplier_code')}
                          title="Copy code"
                        >
                          {copiedField === 'supplier_code' ? (
                            <span className="pl-copied-badge"><Check size={12} /> Copied</span>
                          ) : (
                            <Copy size={13} />
                          )}
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">
                      Supplier Name <span className="req">*</span>
                    </label>
                    <input
                      type="text"
                      name="supplier_name"
                      className="pl-input"
                      required
                      value={formData.supplier_name || ''}
                      onChange={handleInputChange}
                      placeholder="Primary trading entity name..."
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Legal Name</label>
                    <input
                      type="text"
                      name="legal_name"
                      className="pl-input"
                      value={formData.legal_name || ''}
                      onChange={handleInputChange}
                      placeholder="Full registered legal title..."
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Naming Series</label>
                    <input
                      type="text"
                      name="naming_series"
                      className="pl-input pl-readonly"
                      readOnly
                      value={formData.naming_series || 'SUP-.YYYY.-.#####'}
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Business Profile Type</label>
                    <select
                      name="supplier_type"
                      className="pl-select"
                      value={formData.supplier_type || 'Company'}
                      onChange={handleInputChange}
                    >
                      <option value="Company">Company</option>
                      <option value="Individual">Individual</option>
                    </select>
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Workflow Status</label>
                    <select
                      name="status"
                      className="pl-select"
                      value={formData.status || supplier?.status || 'Draft'}
                      onChange={handleInputChange}
                    >
                      <option value="Draft">Draft</option>
                      <option value="Pending Verification">Pending Verification</option>
                      <option value="Pending Approval">Pending Approval</option>
                      <option value="Approved">Approved</option>
                      <option value="Active">Active</option>
                      <option value="On Hold">On Hold</option>
                      <option value="Blacklisted">Blacklisted</option>
                    </select>
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Supplier Group</label>
                    <input
                      type="text"
                      name="supplier_group"
                      className="pl-input"
                      value={formData.supplier_group || ''}
                      onChange={handleInputChange}
                      placeholder="e.g. Raw Material, Services, Hardware..."
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Assigned Territory</label>
                    <select
                      name="territory_id"
                      className="pl-input"
                      value={formData.territory_id || ''}
                      onChange={(e) => {
                        const selectedId = e.target.value ? parseInt(e.target.value, 10) : '';
                        const matched = territories.find(t => String(t.id) === String(selectedId));
                        setFormData(prev => ({
                          ...prev,
                          territory_id: selectedId,
                          territory: matched ? matched.territory_name : '',
                        }));
                        setIsDirty(true);
                      }}
                    >
                      <option value="">Select Territory...</option>
                      {territories.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.territory_name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Supplier Since</label>
                    <input
                      type="date"
                      name="supplier_since"
                      className="pl-input"
                      value={formData.supplier_since || ''}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Assigned Buyer / Lead Owner</label>
                    <input
                      type="text"
                      name="assigned_buyer"
                      className="pl-input"
                      value={formData.assigned_buyer || assignedTo || ''}
                      onChange={handleInputChange}
                      placeholder="buyer@domain.com"
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Internal Supplier</label>
                    <select
                      name="is_internal_supplier"
                      className="pl-select"
                      value={formData.is_internal_supplier ? 'true' : 'false'}
                      onChange={(e) => {
                        const val = e.target.value === 'true';
                        setFormData(prev => ({ ...prev, is_internal_supplier: val }));
                        setSupplier(prev => prev ? ({ ...prev, is_internal_supplier: val }) : prev);
                      }}
                    >
                      <option value="false">No (External)</option>
                      <option value="true">Yes (Inter-company)</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="pl-form-container">
                <h3 className="pl-section-title">Primary Contact &amp; Communication Channels</h3>
                <div className="pl-grid-2">
                  <div className="pl-field-group">
                    <label className="pl-field-label">Primary Stakeholder Contact</label>
                    <input
                      type="text"
                      name="primary_contact"
                      className="pl-input"
                      value={formData.primary_contact || ''}
                      onChange={handleInputChange}
                      placeholder="Contact person full name..."
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Designation / Role</label>
                    <input
                      type="text"
                      name="designation"
                      className="pl-input"
                      value={formData.designation || ''}
                      onChange={handleInputChange}
                      placeholder="e.g. Sales Director, Key Account Manager..."
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Mobile Number</label>
                    <input
                      type="text"
                      name="mobile_number"
                      className="pl-input"
                      value={formData.mobile_number || ''}
                      onChange={handleInputChange}
                      placeholder="+91 9876543210"
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Alternative Desk Phone</label>
                    <input
                      type="text"
                      name="alt_number"
                      className="pl-input"
                      value={formData.alt_number || ''}
                      onChange={handleInputChange}
                      placeholder="Landline / Desk extension..."
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Corporate Email Anchor</label>
                    <input
                      type="email"
                      name="email"
                      className="pl-input"
                      value={formData.email || ''}
                      onChange={handleInputChange}
                      placeholder="supplier@company.com"
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">WhatsApp Business String</label>
                    <input
                      type="text"
                      name="whatsapp"
                      className="pl-input"
                      value={formData.whatsapp || ''}
                      onChange={handleInputChange}
                      placeholder="+91 9876543210"
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Official Website URL</label>
                    <input
                      type="url"
                      name="website"
                      className="pl-input"
                      value={formData.website || ''}
                      onChange={handleInputChange}
                      placeholder="https://example.com"
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Preferred Communication Channel</label>
                    <select
                      name="pref_communication"
                      className="pl-select"
                      value={formData.pref_communication || 'Email'}
                      onChange={handleInputChange}
                    >
                      <option value="Email">Email</option>
                      <option value="Mobile">Mobile Line</option>
                      <option value="WhatsApp">WhatsApp</option>
                    </select>
                  </div>
                  {renderCustomFieldsForSection('identity')}
                </div>
              </div>
            </div>

            {/* TAB 2: TAX & BANKING */}
            <div
              className="anim-fade-in"
              data-section="financial"
              data-section-label="Tax & Banking"
              data-section-columns="2"
              style={{ display: activeTab === 'financial' ? 'block' : 'none' }}
            >
              <div className="pl-form-container">
                <h3 className="pl-section-title">Tax Categorization &amp; Corporate Identity</h3>
                <div className="pl-grid-2">
                  <div className="pl-field-group">
                    <label className="pl-field-label">TRN / VAT Identification Number</label>
                    <input
                      type="text"
                      name="trn_vat_number"
                      className="pl-input"
                      value={formData.trn_vat_number || ''}
                      onChange={handleInputChange}
                      placeholder="VAT / Tax registration number..."
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Trade License ID Code</label>
                    <input
                      type="text"
                      name="trade_license_no"
                      className="pl-input"
                      value={formData.trade_license_no || ''}
                      onChange={handleInputChange}
                      placeholder="Trade / Commercial license..."
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Trade License Expiry Date</label>
                    <input
                      type="date"
                      name="trade_license_expiry"
                      className="pl-input"
                      value={formData.trade_license_expiry || ''}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Company Registration No.</label>
                    <input
                      type="text"
                      name="company_reg_no"
                      className="pl-input"
                      value={formData.company_reg_no || ''}
                      onChange={handleInputChange}
                      placeholder="CIN / Corporate registration..."
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Tax Category Matrix</label>
                    <input
                      type="text"
                      name="tax_category"
                      className="pl-input"
                      value={formData.tax_category || ''}
                      onChange={handleInputChange}
                      placeholder="e.g. Standard VAT, In-state..."
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Customs Port Index Code</label>
                    <input
                      type="text"
                      name="customs_code"
                      className="pl-input"
                      value={formData.customs_code || ''}
                      onChange={handleInputChange}
                      placeholder="Customs code..."
                    />
                  </div>
                </div>
              </div>

              <div className="pl-form-container">
                <h3 className="pl-section-title">Banking &amp; Remittance Parameters</h3>
                <div className="pl-grid-2">
                  <div className="pl-field-group">
                    <label className="pl-field-label">IBAN International Account Number</label>
                    <input
                      type="text"
                      name="iban"
                      className="pl-input"
                      value={formData.iban || ''}
                      onChange={handleInputChange}
                      placeholder="IBAN string..."
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">SWIFT / BIC Code Routing</label>
                    <input
                      type="text"
                      name="swift_code"
                      className="pl-input"
                      value={formData.swift_code || ''}
                      onChange={handleInputChange}
                      placeholder="SWIFT / BIC identifier..."
                    />
                  </div>

                  <div className="pl-field-group" style={{ gridColumn: 'span 2' }}>
                    <label className="pl-field-label">Comprehensive Bank Settlement Account Specifications</label>
                    <textarea
                      name="bank_details"
                      rows={3}
                      className="pl-textarea"
                      value={formData.bank_details || ''}
                      onChange={handleInputChange}
                      placeholder="Bank Name, Branch, Account Holder Name, Routing specifications..."
                    />
                  </div>
                  {renderCustomFieldsForSection('financial')}
                </div>
              </div>
            </div>

            {/* TAB 3: PROCUREMENT */}
            <div
              className="anim-fade-in"
              data-section="procurement"
              data-section-label="Procurement"
              data-section-columns="2"
              style={{ display: activeTab === 'procurement' ? 'block' : 'none' }}
            >
              <div className="pl-form-container">
                <h3 className="pl-section-title">Procurement Routing Rules and Trade Limits</h3>
                <div className="pl-grid-2">
                  <div className="pl-field-group">
                    <label className="pl-field-label">Material Purchase Category</label>
                    <input
                      type="text"
                      name="purchase_category"
                      className="pl-input"
                      value={formData.purchase_category || ''}
                      onChange={handleInputChange}
                      placeholder="e.g. Raw Material, Component..."
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Operating Billing Currency</label>
                    <input
                      type="text"
                      name="currency"
                      className="pl-input"
                      value={formData.currency || 'INR'}
                      onChange={handleInputChange}
                      placeholder="e.g. INR, USD, EUR..."
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Credit Terms Protocol</label>
                    <input
                      type="text"
                      name="payment_terms"
                      className="pl-input"
                      value={formData.payment_terms || ''}
                      onChange={handleInputChange}
                      placeholder="e.g. Net 30, Due on Receipt..."
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Disbursed Credit Period (Days)</label>
                    <input
                      type="number"
                      name="credit_days"
                      min={0}
                      className="pl-input"
                      value={formData.credit_days ?? 0}
                      onFocus={() => {
                        if (formData.credit_days !== '' && Number(formData.credit_days) === 0) {
                          setFormData(prev => ({ ...prev, credit_days: '' }));
                        }
                      }}
                      onBlur={() => {
                        if (formData.credit_days === '' || formData.credit_days === null || formData.credit_days === undefined) {
                          setFormData(prev => ({ ...prev, credit_days: 0 }));
                        }
                      }}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Approved Credit Ceiling</label>
                    <input
                      type="number"
                      step="0.01"
                      min={0}
                      name="credit_limit"
                      className="pl-input"
                      style={{ textAlign: "right" }}
                      value={formData.credit_limit ?? 0}
                      onFocus={() => {
                        if (formData.credit_limit !== '' && Number(formData.credit_limit) === 0) {
                          setFormData(prev => ({ ...prev, credit_limit: '' }));
                        }
                      }}
                      onBlur={() => {
                        if (formData.credit_limit === '' || formData.credit_limit === null || formData.credit_limit === undefined) {
                          setFormData(prev => ({ ...prev, credit_limit: "0.00" }));
                        } else if (!isNaN(Number(formData.credit_limit))) {
                          setFormData(prev => ({ ...prev, credit_limit: Number(prev.credit_limit).toFixed(2) }));
                        }
                      }}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Standard Delivery Lead Time (Days)</label>
                    <input
                      type="number"
                      name="lead_time_days"
                      min={0}
                      className="pl-input"
                      value={formData.lead_time_days ?? 0}
                      onFocus={() => {
                        if (formData.lead_time_days !== '' && Number(formData.lead_time_days) === 0) {
                          setFormData(prev => ({ ...prev, lead_time_days: '' }));
                        }
                      }}
                      onBlur={() => {
                        if (formData.lead_time_days === '' || formData.lead_time_days === null || formData.lead_time_days === undefined) {
                          setFormData(prev => ({ ...prev, lead_time_days: 0 }));
                        }
                      }}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Minimum Order Quantity (MOQ)</label>
                    <input
                      type="number"
                      step="0.01"
                      min={0}
                      name="moq"
                      className="pl-input"
                      value={formData.moq ?? 0}
                      onFocus={() => {
                        if (formData.moq !== '' && Number(formData.moq) === 0) {
                          setFormData(prev => ({ ...prev, moq: '' }));
                        }
                      }}
                      onBlur={() => {
                        if (formData.moq === '' || formData.moq === null || formData.moq === undefined) {
                          setFormData(prev => ({ ...prev, moq: 0 }));
                        }
                      }}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Logistics Delivery Method</label>
                    <input
                      type="text"
                      name="pref_delivery_method"
                      className="pl-input"
                      value={formData.pref_delivery_method || ''}
                      onChange={handleInputChange}
                      placeholder="e.g. Road Freight, Courier..."
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Incoterms Trade Rule</label>
                    <input
                      type="text"
                      name="incoterms"
                      className="pl-input"
                      value={formData.incoterms || ''}
                      onChange={handleInputChange}
                      placeholder="e.g. FOB, CIF, EXW..."
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Supplier Performance Rating (0 - 5)</label>
                    <input
                      type="number"
                      step="0.05"
                      min={1}
                      max={5}
                      name="supplier_rating"
                      className="pl-input"
                      value={formData.supplier_rating ?? 5.0}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div className="pl-field-group" style={{ gridColumn: 'span 2', marginTop: '4px' }}>
                    <label className="pl-checkbox-label">
                      <input
                        type="checkbox"
                        name="is_preferred"
                        checked={Boolean(formData.is_preferred)}
                        onChange={handleInputChange}
                        className="pl-checkbox"
                      />
                      <span>Flag as Preferred Strategic Supplier</span>
                    </label>
                  </div>
                  {renderCustomFieldsForSection('procurement')}
                </div>
              </div>
            </div>

            {/* TAB 4: ADDRESSES & COMPLIANCE DOCUMENTS */}
            <div
              className="anim-fade-in"
              data-section="address_compliance"
              data-section-label="Addresses & Docs"
              data-section-columns="1"
              style={{ display: activeTab === 'address_compliance' ? 'block' : 'none' }}
            >
              <div className="pl-form-container">
                <h3 className="pl-section-title">Registered &amp; Operational Addresses</h3>
                <GlobalAddressSection addresses={addresses} setAddresses={setAddresses} />
                <div className="pl-grid-2" style={{ marginTop: '14px' }}>
                  {renderCustomFieldsForSection('address_compliance')}
                </div>
              </div>

              <div className="pl-form-container">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                  <h3 className="pl-section-title" style={{ margin: 0 }}>Compliance &amp; KYC Verification Documents</h3>
                  <button
                    type="button"
                    onClick={addDocumentRow}
                    className="pl-btn-add-line"
                  >
                    <Plus size={13} /> Add Verification Line
                  </button>
                </div>

                {documents.length === 0 ? (
                  <div className="pl-empty-grid-notice">
                    No compliance or KYC license tracks attached. Click "Add Verification Line" to add credentials.
                  </div>
                ) : (
                  <div className="pl-table-wrapper">
                    <table className="pl-table">
                      <thead>
                        <tr>
                          <th>Document Type <span className="req">*</span></th>
                          <th>Identifier Ref Code <span className="req">*</span></th>
                          <th>Expiry Date</th>
                          <th>Cloud File Secure URL</th>
                          <th>Audit Status</th>
                          <th>Verified By</th>
                          <th style={{ width: '38px', textAlign: 'center' }}>Drop</th>
                        </tr>
                      </thead>
                      <tbody>
                        {documents.map((doc, idx) => (
                          <tr key={idx}>
                            <td>
                              <select
                                value={doc.document_type || 'Trade License'}
                                onChange={(e) => updateDocumentField(idx, 'document_type', e.target.value)}
                                className="pl-table-select"
                              >
                                <option value="Trade License">Trade License</option>
                                <option value="VAT Certificate">VAT Certificate</option>
                                <option value="KYC Passport">KYC Passport</option>
                                <option value="Customs Clearing Document">Customs Document</option>
                                <option value="Other">Other Certificate</option>
                              </select>
                            </td>
                            <td>
                              <input
                                type="text"
                                value={doc.document_number || ''}
                                onChange={(e) => updateDocumentField(idx, 'document_number', e.target.value)}
                                placeholder="Document Number"
                                className="pl-table-input"
                              />
                            </td>
                            <td>
                              <input
                                type="date"
                                value={doc.expiry_date ? String(doc.expiry_date).split('T')[0] : ''}
                                onChange={(e) => updateDocumentField(idx, 'expiry_date', e.target.value)}
                                className="pl-table-input"
                              />
                            </td>
                            <td>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                <input
                                  type="text"
                                  value={doc.attachment_url || doc.file_url || ''}
                                  onChange={(e) => updateDocumentField(idx, 'attachment_url', e.target.value)}
                                  placeholder="File URL or upload..."
                                  className="pl-table-input"
                                  style={{ flex: 1 }}
                                />
                                <label style={{
                                  background: 'var(--pl-btn-secondary-bg)',
                                  border: '1px solid var(--pl-btn-secondary-border)',
                                  padding: '3px 8px',
                                  borderRadius: '5px',
                                  cursor: 'pointer',
                                  fontSize: '11px',
                                  fontWeight: 600,
                                  color: 'var(--pl-btn-secondary-text)',
                                  display: 'flex',
                                  alignItems: 'center',
                                  whiteSpace: 'nowrap'
                                }}>
                                  Upload
                                  <input
                                    type="file"
                                    style={{ display: 'none' }}
                                    accept=".pdf,.png,.jpg,.jpeg"
                                    onChange={(e) => {
                                      const file = e.target.files[0];
                                      if (file) {
                                        updateDocumentField(idx, 'attachment_url', '/uploads/' + file.name);
                                      }
                                      e.target.value = '';
                                    }}
                                  />
                                </label>
                              </div>
                            </td>
                            <td>
                              <select
                                value={doc.verification_status || (doc.is_verified ? 'Verified' : 'Pending')}
                                onChange={(e) => updateDocumentField(idx, 'verification_status', e.target.value)}
                                className="pl-table-select"
                              >
                                <option value="Pending">Pending</option>
                                <option value="Verified">Verified</option>
                                <option value="Rejected">Rejected</option>
                              </select>
                            </td>
                            <td>
                              <input
                                type="text"
                                value={doc.verified_by || ''}
                                onChange={(e) => updateDocumentField(idx, 'verified_by', e.target.value)}
                                placeholder="Verifier Name"
                                className="pl-table-input"
                              />
                            </td>
                            <td style={{ textAlign: 'center' }}>
                              <button
                                type="button"
                                onClick={() => removeDocumentRow(idx)}
                                className="pl-btn-row-del"
                                title="Delete row"
                              >
                                &times;
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>

            {/* TAB 5: ACCOUNTING */}
            <div
              className="anim-fade-in"
              data-section="accounting"
              data-section-label="Accounting"
              data-section-columns="2"
              style={{ display: activeTab === 'accounting' ? 'block' : 'none' }}
            >
              <div className="pl-form-container">
                <h3 className="pl-section-title">Default General Ledger Accounts</h3>
                <div className="pl-grid-2">
                  <div className="pl-field-group">
                    <label className="pl-field-label">Default Accounts Payable Account</label>
                    <input
                      type="text"
                      name="default_payable_account"
                      className="pl-input"
                      value={formData.default_payable_account || ''}
                      onChange={handleInputChange}
                      placeholder="e.g. 2110 - Creditors Account"
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Purchase Tax Template</label>
                    <input
                      type="text"
                      name="tax_template"
                      className="pl-input"
                      value={formData.tax_template || ''}
                      onChange={handleInputChange}
                      placeholder="e.g. In-State GST Template"
                    />
                  </div>
                  {renderCustomFieldsForSection('accounting')}
                </div>
              </div>

              <div className="pl-form-container">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <h3 className="pl-section-title" style={{ margin: 0 }}>Multi-Company Linked Accounts</h3>
                  <button
                    type="button"
                    onClick={addAccountRow}
                    className="pl-btn-add-line"
                  >
                    <Plus size={13} /> Add Row
                  </button>
                </div>
                <p style={{ fontSize: '11.5px', color: 'var(--pl-text-muted)', margin: '0 0 12px 0' }}>
                  Specify company-specific ledger routing if non-standard payable accounts apply.
                </p>

                {accounts.length === 0 ? (
                  <div className="pl-empty-grid-notice">
                    No multi-company ledger accounts registered for this supplier.
                  </div>
                ) : (
                  <div className="pl-table-wrapper">
                    <table className="pl-table">
                      <thead>
                        <tr>
                          <th>Company Organization <span className="req">*</span></th>
                          <th>Default Ledger Account</th>
                          <th>Advance Account</th>
                          <th>Account Code / Identifier</th>
                          <th style={{ width: '38px', textAlign: 'center' }}>Drop</th>
                        </tr>
                      </thead>
                      <tbody>
                        {accounts.map((acc, idx) => (
                          <tr key={idx}>
                            <td>
                              <input
                                type="text"
                                value={acc.company || ''}
                                onChange={(e) => updateAccountField(idx, 'company', e.target.value)}
                                placeholder="Company Name"
                                className="pl-table-input"
                              />
                            </td>
                            <td>
                              <input
                                type="text"
                                value={acc.default_account || acc.account || ''}
                                onChange={(e) => updateAccountField(idx, 'default_account', e.target.value)}
                                placeholder="Default Account"
                                className="pl-table-input"
                              />
                            </td>
                            <td>
                              <input
                                type="text"
                                value={acc.advance_account || ''}
                                onChange={(e) => updateAccountField(idx, 'advance_account', e.target.value)}
                                placeholder="Advance Account"
                                className="pl-table-input"
                              />
                            </td>
                            <td>
                              <input
                                type="text"
                                value={acc.account_number || ''}
                                onChange={(e) => updateAccountField(idx, 'account_number', e.target.value)}
                                placeholder="Account ID"
                                className="pl-table-input"
                              />
                            </td>
                            <td style={{ textAlign: 'center' }}>
                              <button
                                type="button"
                                onClick={() => removeAccountRow(idx)}
                                className="pl-btn-row-del"
                                title="Delete row"
                              >
                                &times;
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>

            {/* TAB 6: SETTINGS */}
            <div
              className="anim-fade-in"
              data-section="settings"
              data-section-label="Settings"
              data-section-columns="2"
              style={{ display: activeTab === 'settings' ? 'block' : 'none' }}
            >
              <div className="pl-form-container">
                <h3 className="pl-section-title">Risk Governance &amp; Invoice Controls</h3>
                <div className="pl-grid-2">
                  <div className="pl-field-group">
                    <label className="pl-field-label">Workflow Status</label>
                    <select
                      name="status"
                      className="pl-select"
                      value={formData.status || supplier?.status || 'Draft'}
                      onChange={handleInputChange}
                    >
                      <option value="Draft">Draft</option>
                      <option value="Pending Verification">Pending Verification</option>
                      <option value="Pending Approval">Pending Approval</option>
                      <option value="Approved">Approved</option>
                      <option value="Active">Active</option>
                      <option value="On Hold">On Hold</option>
                      <option value="Blacklisted">Blacklisted</option>
                    </select>
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Account Frozen</label>
                    <select
                      name="is_frozen"
                      className="pl-select"
                      value={formData.is_frozen ? 'true' : 'false'}
                      onChange={(e) => {
                        const val = e.target.value === 'true';
                        setFormData(prev => ({ ...prev, is_frozen: val }));
                        setSupplier(prev => prev ? ({ ...prev, is_frozen: val }) : prev);
                      }}
                    >
                      <option value="false">No (Active)</option>
                      <option value="true">Yes (Frozen)</option>
                    </select>
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Supplier Blocked</label>
                    <select
                      name="block_supplier"
                      className="pl-select"
                      value={formData.block_supplier ? 'true' : 'false'}
                      onChange={(e) => {
                        const val = e.target.value === 'true';
                        setFormData(prev => ({ ...prev, block_supplier: val }));
                        setSupplier(prev => prev ? ({ ...prev, block_supplier: val }) : prev);
                      }}
                    >
                      <option value="false">No (Unrestricted)</option>
                      <option value="true">Yes (Blocked)</option>
                    </select>
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Account Disabled</label>
                    <select
                      name="is_disabled"
                      className="pl-select"
                      value={formData.is_disabled ? 'true' : 'false'}
                      onChange={(e) => {
                        const val = e.target.value === 'true';
                        setFormData(prev => ({ ...prev, is_disabled: val }));
                        setSupplier(prev => prev ? ({ ...prev, is_disabled: val }) : prev);
                      }}
                    >
                      <option value="false">No (Enabled)</option>
                      <option value="true">Yes (Disabled)</option>
                    </select>
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Allow Purchase Invoice without PO</label>
                    <select
                      name="allow_purchase_invoice_without_po"
                      className="pl-select"
                      value={formData.allow_purchase_invoice_without_po ? 'true' : 'false'}
                      onChange={(e) => {
                        const val = e.target.value === 'true';
                        setFormData(prev => ({ ...prev, allow_purchase_invoice_without_po: val }));
                      }}
                    >
                      <option value="false">Disallowed (Strict PO Match)</option>
                      <option value="true">Allowed</option>
                    </select>
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Allow Purchase Invoice without PR</label>
                    <select
                      name="allow_purchase_invoice_without_pr"
                      className="pl-select"
                      value={formData.allow_purchase_invoice_without_pr ? 'true' : 'false'}
                      onChange={(e) => {
                        const val = e.target.value === 'true';
                        setFormData(prev => ({ ...prev, allow_purchase_invoice_without_pr: val }));
                      }}
                    >
                      <option value="false">Disallowed (Strict PR Match)</option>
                      <option value="true">Allowed</option>
                    </select>
                  </div>

                  {formData.is_frozen && (
                    <div className="pl-field-group" style={{ gridColumn: 'span 2' }}>
                      <label className="pl-field-label" style={{ color: '#ef4444' }}>
                        Freeze Justification Reason Narrative <span className="req">*</span>
                      </label>
                      <textarea
                        name="freeze_reason"
                        rows={2}
                        className="pl-textarea"
                        style={{ borderColor: '#ef4444' }}
                        value={formData.freeze_reason || ''}
                        onChange={handleInputChange}
                        placeholder="Specify reason for administrative suspension..."
                        required
                      />
                    </div>
                  )}
                </div>
              </div>

              <div className="pl-form-container">
                <h3 className="pl-section-title">Administrative Notes &amp; Governance</h3>
                <div className="pl-grid-2">
                  <div className="pl-field-group">
                    <label className="pl-field-label">Approved By</label>
                    <input
                      type="text"
                      name="approved_by"
                      className="pl-input"
                      value={formData.approved_by || ''}
                      onChange={handleInputChange}
                      placeholder="Approving executive..."
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Approval Date</label>
                    <input
                      type="date"
                      name="approval_date"
                      className="pl-input"
                      value={formData.approval_date || ''}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div className="pl-field-group" style={{ gridColumn: 'span 2' }}>
                    <label className="pl-field-label">Internal Administrative Notes</label>
                    <textarea
                      name="internal_notes"
                      rows={3}
                      className="pl-textarea"
                      value={formData.internal_notes || ''}
                      onChange={handleInputChange}
                      placeholder="Internal administrative memos and notes..."
                    />
                  </div>
                  {renderCustomFieldsForSection('settings')}
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: ACCORDION LIVE SUMMARY & RECORD ACTIONS */}
          <aside className="pl-summary-column">
            <div className="ls-panel">
              {/* Panel Header */}
              <div className="ls-panel-head">
                <div className="ls-panel-title-wrap">
                  <div className="ls-panel-icon">
                    <Building2 size={13} />
                  </div>
                  <span className="ls-panel-heading">Live Summary</span>
                </div>
                <span className="ls-panel-id">{formData.supplier_code || supplier.supplier_code || 'SUP-ID'}</span>
              </div>

              {/* Accordion 1: Quick Overview */}
              <div className="ls-section">
                <div
                  className="ls-row"
                  onClick={() => toggleSidebarSection("overview")}
                >
                  <div className="ls-row-left">
                    <div className="ls-row-icon">
                      <Building2 size={12} />
                    </div>
                    <span className="ls-row-label">Quick Overview</span>
                  </div>
                  <div className="ls-row-right">
                    <span className="ls-row-preview">{formData.status || supplier.status || 'Active'}</span>
                    <svg
                      className={`ls-chevron ${openSections.overview ? "open" : ""}`}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                    >
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </div>
                </div>

                <div className={`ls-body ${openSections.overview ? "open" : ""}`}>
                  <div className="ls-body-inner">
                    <div className="ls-kv">
                      <span className="ls-k">Workflow Status</span>
                      <span className="pl-status-pill" style={{ fontSize: "8.5px", padding: "1px 6px" }}>
                        {formData.status || supplier.status || 'Active'}
                      </span>
                    </div>
                    <div className="ls-kv">
                      <span className="ls-k">Supplier Name</span>
                      <span className="ls-v">{formData.supplier_name || supplier.supplier_name || '—'}</span>
                    </div>
                    <div className="ls-kv">
                      <span className="ls-k">Supplier Type</span>
                      <span className="ls-v">{formData.supplier_type || supplier.supplier_type || 'Company'}</span>
                    </div>
                    <div className="ls-kv">
                      <span className="ls-k">Group Matrix</span>
                      <span className="ls-v">{formData.supplier_group || supplier.supplier_group || '—'}</span>
                    </div>
                    <div className="ls-kv">
                      <span className="ls-k">Currency</span>
                      <span className="ls-v">
                        {formData.currency || supplier.currency || 'INR'}
                      </span>
                    </div>
                    <div className="ls-kv">
                      <span className="ls-k">Territory</span>
                      <span className="ls-v">{formData.territory || supplier.territory || supplier.territory_name || 'India'}</span>
                    </div>
                    <div className="ls-kv">
                      <span className="ls-k">Primary Contact</span>
                      <span className="ls-v">{formData.primary_contact || supplier.primary_contact || '—'}</span>
                    </div>
                    <div className="ls-kv">
                      <span className="ls-k">Mobile</span>
                      <span className="ls-v">{formData.mobile_number || supplier.mobile_number || '—'}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Accordion 2: Procurement & Terms */}
              <div className="ls-section">
                <div
                  className="ls-row"
                  onClick={() => toggleSidebarSection("procurement")}
                >
                  <div className="ls-row-left">
                    <div className="ls-row-icon">
                      <CreditCard size={12} />
                    </div>
                    <span className="ls-row-label">Commercial &amp; Terms</span>
                  </div>
                  <div className="ls-row-right">
                    <span className="ls-row-preview">{formData.payment_terms || supplier.payment_terms || `${formData.credit_days || 0}d`}</span>
                    <svg
                      className={`ls-chevron ${openSections.procurement ? "open" : ""}`}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                    >
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </div>
                </div>

                <div className={`ls-body ${openSections.procurement ? "open" : ""}`}>
                  <div className="ls-body-inner">
                    <div className="ls-kv">
                      <span className="ls-k">Credit Limit</span>
                      <span className="ls-v">
                        {formData.currency || supplier.currency || 'INR'} {parseFloat(formData.credit_limit || supplier.credit_limit || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </div>
                    <div className="ls-kv">
                      <span className="ls-k">Credit Days</span>
                      <span className="ls-v">{formData.credit_days || supplier.credit_days || 0} Days</span>
                    </div>
                    <div className="ls-kv">
                      <span className="ls-k">Payment Terms</span>
                      <span className="ls-v">{formData.payment_terms || supplier.payment_terms || '—'}</span>
                    </div>
                    <div className="ls-kv">
                      <span className="ls-k">Lead Time</span>
                      <span className="ls-v">{formData.lead_time_days || supplier.lead_time_days || 0} Days</span>
                    </div>
                    <div className="ls-kv">
                      <span className="ls-k">MOQ</span>
                      <span className="ls-v">{parseFloat(formData.moq || supplier.moq || 0).toLocaleString()}</span>
                    </div>
                    <div className="ls-kv">
                      <span className="ls-k">TRN / VAT</span>
                      <span className="ls-v">{formData.trn_vat_number || supplier.trn_vat_number || '—'}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Accordion 3: Risk & Controls */}
              <div className="ls-section">
                <div
                  className="ls-row"
                  onClick={() => toggleSidebarSection("risk")}
                >
                  <div className="ls-row-left">
                    <div className="ls-row-icon">
                      <Layers size={12} />
                    </div>
                    <span className="ls-row-label">Risk &amp; Governance</span>
                  </div>
                  <div className="ls-row-right">
                    <span className="ls-row-preview">{formData.is_frozen ? "Frozen" : "Active"}</span>
                    <svg
                      className={`ls-chevron ${openSections.risk ? "open" : ""}`}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                    >
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </div>
                </div>

                <div className={`ls-body ${openSections.risk ? "open" : ""}`}>
                  <div className="ls-body-inner">
                    <div className="ls-kv">
                      <span className="ls-k">Account Frozen</span>
                      <span className="ls-v">
                        {formData.is_frozen ? 'Yes' : 'No'}
                      </span>
                    </div>
                    <div className="ls-kv">
                      <span className="ls-k">Block Supplier</span>
                      <span className="ls-v">{formData.block_supplier ? 'Yes' : 'No'}</span>
                    </div>
                    <div className="ls-kv">
                      <span className="ls-k">Disabled</span>
                      <span className="ls-v">{formData.is_disabled ? 'Yes' : 'No'}</span>
                    </div>
                    <div className="ls-kv">
                      <span className="ls-k">Preferred</span>
                      <span className="ls-v">{formData.is_preferred ? 'Yes' : 'No'}</span>
                    </div>
                    <div className="ls-kv">
                      <span className="ls-k">Rating</span>
                      <span className="ls-v">
                        {formData.supplier_rating ? parseFloat(formData.supplier_rating).toFixed(2) : '5.00'} ★
                      </span>
                    </div>
                    {formData.is_frozen && formData.freeze_reason && (
                      <div className="ls-kv">
                        <span className="ls-k">Freeze Reason</span>
                        <span className="ls-v">{formData.freeze_reason}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Accordion 4: Audit & Lifecycle */}
              <div className="ls-section">
                <div
                  className="ls-row"
                  onClick={() => toggleSidebarSection("audit")}
                >
                  <div className="ls-row-left">
                    <div className="ls-row-icon">
                      <Clock size={12} />
                    </div>
                    <span className="ls-row-label">Audit &amp; Lifecycle</span>
                  </div>
                  <div className="ls-row-right">
                    <span className="ls-row-preview">{formData.status || supplier?.status || 'Draft'}</span>
                    <svg
                      className={`ls-chevron ${openSections.audit ? "open" : ""}`}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                    >
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </div>
                </div>

                <div className={`ls-body ${openSections.audit ? "open" : ""}`}>
                  <div className="ls-body-inner">
                    <div className="ls-kv">
                      <span className="ls-k">Supplier Since</span>
                      <span className="ls-v">
                        {supplier.supplier_since ? new Date(supplier.supplier_since).toLocaleDateString() : '—'}
                      </span>
                    </div>
                    <div className="ls-kv">
                      <span className="ls-k">Created At</span>
                      <span className="ls-v">
                        {supplier.created_at ? new Date(supplier.created_at).toLocaleDateString() : '—'}
                      </span>
                    </div>
                    <div className="ls-kv">
                      <span className="ls-k">Last Updated</span>
                      <span className="ls-v">
                        {supplier.updated_at ? new Date(supplier.updated_at).toLocaleDateString() : '—'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Record Actions (Matching PickList and BOM Exactly) */}
              <div className="ls-record-wrap">
                <div className="ls-record-head">
                  <div className="ls-panel-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 13, height: 13 }}>
                      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                      <circle cx="9" cy="7" r="4" />
                      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                    </svg>
                  </div>
                  <span className="ls-record-heading">Record Actions</span>
                </div>
                <div className="ls-record-body">
                  <RecordSidebar
                    doctype="Supplier"
                    docId={id}
                    assignedTo={assignedTo || ""}
                    onAssignedTo={handleAssignedToChange}
                    ownerOptions={Array.isArray(ownerOptions) ? ownerOptions : []}
                    tags={typeof tags === 'string' ? tags : (Array.isArray(tags) ? tags.join(", ") : "")}
                    onTagsChange={handleTagsChange}
                  />
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

export default SupplierDeatails;
