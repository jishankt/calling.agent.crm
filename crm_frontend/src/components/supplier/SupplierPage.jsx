import { getDoctypeAlias } from "../../utils/doctypeAliases";
import ClickToCopy from '../common/ClickToCopy';
import { API_BASE_URL } from "../../config";
import GlobalAddressSection from "../common/GlobalAddressSection";
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { Settings, Plus } from "lucide-react";
import CustomizeFormModal from "../CustomizeFormModal";
import { SUPPLIER_DEFAULT_SECTIONS } from "./SupplierDefaults";
import "./SupplierPage.css";

const SUPPLIER_TABS = [
  { id: 'identity', badge: '01', label: 'Identity & Contact' },
  { id: 'financial', badge: '02', label: 'Tax & Banking' },
  { id: 'procurement', badge: '03', label: 'Procurement' },
  { id: 'address_compliance', badge: '04', label: 'Addresses & Docs' },
  { id: 'accounting', badge: '05', label: 'Accounting' },
  { id: 'settings', badge: '06', label: 'Settings' },
];

export default function SupplierPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams();
  const targetId = id || location.state?.id || location.state?.supplierData?.id;
  const isEditMode = Boolean(targetId);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [customFields, setCustomFields] = useState([]);
  const [showMoreOptions, setShowMoreOptions] = useState(false);
  const moreOptionsRef = useRef(null);

  // Tab state navigation manager
  const [activeTab, setActiveTab] = useState('identity');

  // Search input dropdown reference states
  const [masterGlobalAddresses, setMasterGlobalAddresses] = useState([]);
  const [addressSearchQuery, setAddressSearchQuery] = useState('');
  const [showAddressDropdown, setShowAddressDropdown] = useState(false);
  const dropdownRef = useRef(null);

  // Mapped Territory dropdown lookup parameters
  const [masterTerritories, setMasterTerritories] = useState([]);
  const [territorySearchQuery, setTerritorySearchQuery] = useState('');
  const [showTerritoryDropdown, setShowTerritoryDropdown] = useState(false);
  const territoryDropdownRef = useRef(null);

  // Mapped Supplier Group dropdown lookup parameters
  const [masterSupplierGroups, setMasterSupplierGroups] = useState([]);
  const [supplierGroupSearchQuery, setSupplierGroupSearchQuery] = useState('');
  const [showSupplierGroupDropdown, setShowSupplierGroupDropdown] = useState(false);
  const supplierGroupDropdownRef = useRef(null);

  const [namingSeriesOptions, setNamingSeriesOptions] = useState([]);

  // Mapped Currency dropdown lookup parameters
  const [masterCurrencies, setMasterCurrencies] = useState([]);
  const [currencySearchQuery, setCurrencySearchQuery] = useState('');
  const [showCurrencyDropdown, setShowCurrencyDropdown] = useState(false);
  const currencyDropdownRef = useRef(null);

  // Core State Matrix mapping updated database fields
  const [formData, setFormData] = useState({
    supplier_code: '', naming_series: 'SUP-.YYYY.-.#####', supplier_name: '', legal_name: '', supplier_type: 'Company',
    supplier_group: '',
    territory_id: '',
    status: 'Draft', supplier_since: '', assigned_buyer: '',
    primary_contact: '', designation: '', mobile_number: '', alt_number: '', email: '',
    whatsapp: '', website: '', pref_communication: 'Email',
    trn_vat_number: '', trade_license_no: '', trade_license_expiry: '', company_reg_no: '', tax_category: '', customs_code: '',
    currency: '', payment_terms: '', payment_terms_template_id: null, credit_days: 0, credit_limit: 0.00, default_payable_account: '',
    tax_template: '', bank_details: '', iban: '', swift_code: '',
    purchase_category: '', lead_time_days: 0, pref_delivery_method: '', supplier_rating: 5.00, is_preferred: false, moq: 0.00, incoterms: '',
    is_frozen: false, is_disabled: false, block_supplier: false, allow_purchase_invoice_without_po: false, allow_purchase_invoice_without_pr: false, freeze_reason: '', internal_notes: '', approved_by: '', approval_date: '',
    custom_fields: {}
  });

  const [addresses, setAddresses] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [paymentTermsTemplates, setPaymentTermsTemplates] = useState([]);
  const [paymentTermsSearchQuery, setPaymentTermsSearchQuery] = useState('');
  const [showPaymentTermsDropdown, setShowPaymentTermsDropdown] = useState(false);
  const paymentTermsDropdownRef = useRef(null);

  const saveSupplierFormSessionState = () => {
    sessionStorage.setItem('supplierModalFormData', JSON.stringify(formData));
    sessionStorage.setItem('supplierModalAddresses', JSON.stringify(addresses));
    sessionStorage.setItem('supplierModalDocuments', JSON.stringify(documents));
    sessionStorage.setItem('supplierModalAccounts', JSON.stringify(accounts));
    sessionStorage.setItem('navigatingFromSupplierWizard', 'true');
  };

  const launchDirectSupplierGroupCreationForm = () => {
    saveSupplierFormSessionState();
    navigate('/create-supplier-group');
  };

  const fetchSystemAddressesPool = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/addresses?skip=0&limit=200`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const result = await response.json();
        setMasterGlobalAddresses(result.data || result || []);
      }
    } catch (err) {
      console.error("Failed to sync system addresses mapping:", err);
    }
  };

  const fetchTerritoriesPool = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/territories`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const result = await response.json();
        const dataArray = result.data || result || [];
        setMasterTerritories(dataArray);

        if (formData.territory_id) {
          const matched = dataArray.find(t => String(t.id) === String(formData.territory_id));
          if (matched) setTerritorySearchQuery(matched.territory_name);
        }
      }
    } catch (err) {
      console.error("Failed to sync territories mapping:", err);
    }
  };

  const fetchSupplierGroupsPool = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/supplier-groups`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const result = await response.json();
        const dataArray = result.data || result || [];
        setMasterSupplierGroups(dataArray);

        if (formData.supplier_group) {
          const matched = dataArray.find(g => g.supplier_group_name === formData.supplier_group);
          if (matched) setSupplierGroupSearchQuery(matched.supplier_group_name);
        }
      }
    } catch (err) {
      console.error("Failed to sync supplier groups mapping:", err);
    }
  };

  const fetchNamingSeriesPool = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/naming-series-setup/Supplier`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const result = await response.json();
        if (result.series_list) {
          const seriesArray = result.series_list.split('\n').map(s => s.trim()).filter(s => s);
          if (!seriesArray.includes('SUP-.YYYY.-.#####')) {
            seriesArray.unshift('SUP-.YYYY.-.#####');
          }
          setNamingSeriesOptions(seriesArray);
          if (!id && formData.naming_series === 'SUP-.YYYY.-.#####') {
            setFormData(prev => ({ ...prev, naming_series: seriesArray[0] }));
          }
        }
      }
    } catch (err) {
      console.error("Failed to sync naming series mapping:", err);
    }
  };

  const fetchCurrenciesPool = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/currencies`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const result = await response.json();
        const dataArray = Array.isArray(result) ? result : (result.data || []);
        setMasterCurrencies(dataArray);

        if (formData.currency) {
          const matched = dataArray.find(c => c.currency_name === formData.currency);
          if (matched) setCurrencySearchQuery(matched.currency_name);
        }
      }
    } catch (err) {
      console.error("Failed to sync currencies mapping:", err);
    }
  };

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
    } catch (e) { console.error(e); }
  };

  useEffect(() => {
    const returningFromSubModal = sessionStorage.getItem('navigatingFromSupplierWizard') === 'true';
    const cachedForm = sessionStorage.getItem('supplierModalFormData');
    const cachedAddr = sessionStorage.getItem('supplierModalAddresses');
    const cachedDocs = sessionStorage.getItem('supplierModalDocuments');
    const cachedAccounts = sessionStorage.getItem('supplierModalAccounts');

    if (returningFromSubModal && cachedForm) {
      try {
        const parsedForm = JSON.parse(cachedForm);
        setFormData(parsedForm);
        if (cachedAddr) setAddresses(JSON.parse(cachedAddr));
        if (cachedDocs) setDocuments(JSON.parse(cachedDocs));
        if (cachedAccounts) setAccounts(JSON.parse(cachedAccounts));
      } catch (err) {
        console.error("Error restoring supplier tracking state context parameters:", err);
      } finally {
        sessionStorage.removeItem('navigatingFromSupplierWizard');
        sessionStorage.removeItem('supplierModalFormData');
        sessionStorage.removeItem('supplierModalAddresses');
        sessionStorage.removeItem('supplierModalDocuments');
        sessionStorage.removeItem('supplierModalAccounts');
      }
    }

    const newTerritoryId = sessionStorage.getItem('newlyCreatedTerritoryId');
    const newTerritoryName = sessionStorage.getItem('newlyCreatedTerritoryName');
    if (newTerritoryId && newTerritoryName) {
      setFormData(prev => ({ ...prev, territory_id: parseInt(newTerritoryId, 10) || newTerritoryId }));
      setTerritorySearchQuery(newTerritoryName);
      sessionStorage.removeItem('newlyCreatedTerritoryId');
      sessionStorage.removeItem('newlyCreatedTerritoryName');
    }

    const newlyCreatedAddress = sessionStorage.getItem('newlyCreatedAddress');
    if (newlyCreatedAddress) {
      try {
        const mAddr = JSON.parse(newlyCreatedAddress);
        setAddresses(prev => {
          if (prev.some(a => a.address_id === mAddr.id || a.id === mAddr.id)) return prev;
          return [
            ...prev,
            {
              ...mAddr,
              address_id: mAddr.id,
              is_primary_address: prev.length === 0,
              is_shipping_address: false
            }
          ];
        });
      } catch(e) {
        console.error("Failed to parse newlyCreatedAddress", e);
      }
      sessionStorage.removeItem('newlyCreatedAddress');
    }

    const fetchPaymentTermsTemplates = async () => {
      try {
        const token = localStorage.getItem('access_token');
        const response = await fetch(`${API_BASE_URL}/payment-terms-templates`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (response.ok) {
          const result = await response.json();
          const dataArray = result.data || result || [];
          setPaymentTermsTemplates(dataArray);

          if (formData.payment_terms_template_id) {
            const matched = dataArray.find(t => String(t.id) === String(formData.payment_terms_template_id));
            if (matched) setPaymentTermsSearchQuery(matched.template_name);
          }
        }
      } catch (err) {
        console.error("Failed to sync payment terms templates:", err);
      }
    };

    fetchSystemAddressesPool();
    fetchTerritoriesPool();
    fetchSupplierGroupsPool();
    fetchNamingSeriesPool();
    fetchPaymentTermsTemplates();
    fetchCurrenciesPool();
    fetchCustomFields();

    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowAddressDropdown(false);
      }
      if (territoryDropdownRef.current && !territoryDropdownRef.current.contains(e.target)) {
        setShowTerritoryDropdown(false);
      }
      if (supplierGroupDropdownRef.current && !supplierGroupDropdownRef.current.contains(e.target)) {
        setShowSupplierGroupDropdown(false);
      }
      if (paymentTermsDropdownRef.current && !paymentTermsDropdownRef.current.contains(e.target)) {
        setShowPaymentTermsDropdown(false);
      }
      if (currencyDropdownRef.current && !currencyDropdownRef.current.contains(e.target)) {
        setShowCurrencyDropdown(false);
      }
      if (moreOptionsRef.current && !moreOptionsRef.current.contains(e.target)) {
        setShowMoreOptions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [formData.territory_id, formData.currency]);

  useEffect(() => {
    const targetId = id || location.state?.id || location.state?.supplierData?.id;
    const initialData = location.state?.supplierData;

    // Immediately pre-populate from navigation state if available
    if (initialData) {
      setFormData(prev => {
        const updated = { ...prev };
        Object.keys(updated).forEach(key => {
          if (initialData[key] !== undefined && initialData[key] !== null) {
            updated[key] = initialData[key];
          }
        });
        if (initialData.supplier_since) updated.supplier_since = String(initialData.supplier_since).split('T')[0];
        if (initialData.trade_license_expiry) updated.trade_license_expiry = String(initialData.trade_license_expiry).split('T')[0];
        if (initialData.approval_date) updated.approval_date = String(initialData.approval_date).slice(0, 16);
        return updated;
      });
      if (initialData.supplier_group) setSupplierGroupSearchQuery(initialData.supplier_group);
      if (initialData.currency) setCurrencySearchQuery(initialData.currency);
      if (initialData.territory || initialData.territory_name) setTerritorySearchQuery(initialData.territory || initialData.territory_name);
      if (initialData.payment_terms) setPaymentTermsSearchQuery(initialData.payment_terms);
      if (initialData.addresses) setAddresses(initialData.addresses);
      if (initialData.documents) setDocuments(initialData.documents);
      if (initialData.accounts) setAccounts(initialData.accounts);
    }

    if (targetId) {
      const fetchSupplier = async () => {
        try {
          const token = localStorage.getItem('access_token');
          const response = await fetch(`${API_BASE_URL}/suppliers/${targetId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (response.ok) {
            const data = await response.json();
            setFormData(prev => {
              const updated = { ...prev };
              Object.keys(updated).forEach(key => {
                if (data[key] !== undefined && data[key] !== null) {
                  updated[key] = data[key];
                }
              });
              if (data.supplier_since) updated.supplier_since = String(data.supplier_since).split('T')[0];
              if (data.trade_license_expiry) updated.trade_license_expiry = String(data.trade_license_expiry).split('T')[0];
              if (data.approval_date) updated.approval_date = String(data.approval_date).slice(0, 16);
              return updated;
            });
            if (data.supplier_group) setSupplierGroupSearchQuery(data.supplier_group);
            if (data.currency) setCurrencySearchQuery(data.currency);
            if (data.territory || data.territory_name || data.territory_record?.territory_name) {
              setTerritorySearchQuery(data.territory || data.territory_name || data.territory_record?.territory_name);
            }
            if (data.payment_terms) setPaymentTermsSearchQuery(data.payment_terms);
            if (data.addresses) setAddresses(data.addresses);
            if (data.documents) setDocuments(data.documents);
            if (data.accounts) setAccounts(data.accounts);
          }
        } catch (err) {
          console.error("Failed to load supplier details:", err);
        }
      };
      fetchSupplier();
    }
  }, [id, location.state]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const selectExistingAddressRow = (mAddr) => {
    if (addresses.some(a => a.address_id === mAddr.id || a.id === mAddr.id)) {
      alert("This address card row is already tracked inside your current creation form grid.");
      setShowAddressDropdown(false);
      return;
    }
    setAddresses(prev => [
      ...prev,
      {
        ...mAddr,
        address_id: mAddr.id,
        is_primary_address: prev.length === 0,
        is_shipping_address: false
      }
    ]);
    setAddressSearchQuery('');
    setShowAddressDropdown(false);
  };

  const launchDirectAddressCreationForm = () => {
    saveSupplierFormSessionState();
    navigate('/addresses/new');
  };

  const launchDirectTerritoryCreationForm = () => {
    saveSupplierFormSessionState();
    navigate('/territories/new', { state: { returnTo: location.pathname } });
  };

  const launchDirectPaymentTermsCreationForm = () => {
    saveSupplierFormSessionState();
    navigate('/payment-terms-templates');
  };

  const launchDirectCurrencyCreationForm = () => {
    saveSupplierFormSessionState();
    navigate('/currencies/new');
  };

  const updateAddressField = (index, field, value) => {
    setAddresses(prev => prev.map((addr, i) => i === index ? { ...addr, [field]: value } : addr));
  };

  const addDocumentRow = () => {
    setDocuments(prev => [
      ...prev,
      { document_type: 'Trade License', document_number: '', expiry_date: '', attachment_url: '', verification_status: 'Pending', verified_by: '', verification_date: '' }
    ]);
  };

  const updateDocumentField = (index, field, value) => {
    setDocuments(prev => prev.map((doc, i) => i === index ? { ...doc, [field]: value } : doc));
  };

  const handleSubmitPipeline = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (formData.supplier_type === 'Company' && (!formData.trn_vat_number || formData.trn_vat_number.trim() === '')) {
      setErrorMessage("Validation Error: TRN / VAT Registry Identification number is strictly mandatory for corporate Company profiles.");
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (formData.is_frozen && (!formData.freeze_reason || formData.freeze_reason.trim() === '')) {
      setErrorMessage("Validation Error: Suspension Justification Reason Narrative is strictly mandatory when supplier is frozen.");
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setSubmitting(true);
    try {
      const token = localStorage.getItem('access_token');
      const targetId = id || location.state?.id || location.state?.supplierData?.id;
      const url = targetId ? `${API_BASE_URL}/suppliers/${targetId}` : `${API_BASE_URL}/suppliers`;
      const method = targetId ? 'PUT' : 'POST';
      const response = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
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
        const result = await response.json();
        
        if (location.state && location.state.returnTo && !targetId) {
          navigate(location.state.returnTo, {
            state: {
              ...location.state,
              newSupplierValue: result.supplier_name || result.name || formData.supplier_name
            },
            replace: true
          });
          return;
        }

        const itemReturnUrl = sessionStorage.getItem('itemReturnUrl');

        if (itemReturnUrl && !targetId) {
          sessionStorage.setItem('itemCreatedSupplier', JSON.stringify(result));
          navigate(itemReturnUrl, { replace: true });
        } else {
          if (targetId) {
            navigate(`/supplier-details/${targetId}`);
          } else {
            navigate('/supplier-list');
          }
        }
      } else {
        const data = await response.json();
        let errorText = "Database onboarding error validation checkpoint fault.";
        if (data.detail) {
          if (Array.isArray(data.detail)) {
            errorText = data.detail.map(err => `${err.loc[err.loc.length - 1]}: ${err.msg}`).join(' | ');
          } else if (typeof data.detail === 'string') {
            errorText = data.detail;
          } else {
            errorText = JSON.stringify(data.detail);
          }
        }
        setErrorMessage(errorText);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } catch (err) {
      setErrorMessage("Network interface timeout fault. Verify local loop connections.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteSupplier = async () => {
    if (!window.confirm("Are you sure you want to permanently delete this supplier? This action cannot be undone.")) return;

    setSubmitting(true);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/suppliers/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        navigate('/supplier-list');
      } else {
        const errorData = await response.json();
        setErrorMessage(errorData.detail || "Failed to delete supplier.");
      }
    } catch (err) {
      console.error(err);
      setErrorMessage("An unexpected error occurred while deleting the supplier.");
    } finally {
      setSubmitting(false);
    }
  };

  const filteredTerritoryOptions = masterTerritories.filter(t =>
    t.territory_name?.toLowerCase().includes(territorySearchQuery.toLowerCase())
  );

  const filteredSupplierGroupOptions = masterSupplierGroups.filter(g =>
    g.supplier_group_name?.toLowerCase().includes(supplierGroupSearchQuery.toLowerCase())
  );

  const filteredPaymentTermsOptions = paymentTermsTemplates.filter(t =>
    t.template_name?.toLowerCase().includes(paymentTermsSearchQuery.toLowerCase())
  );

  const filteredCurrencyOptions = masterCurrencies.filter(c =>
    c.currency_name?.toLowerCase().includes(currencySearchQuery.toLowerCase())
  );

  const getStatusDotColor = () => {
    if (formData.is_frozen) return '#ef4444';
    if (formData.is_disabled) return '#94a3b8';
    if (formData.status === 'Active') return '#10b981';
    if (formData.status === 'Pending Verification' || formData.status === 'Pending Approval') return '#3b82f6';
    return '#f59e0b';
  };

  const tabsList = [
    ...SUPPLIER_TABS,
    ...(customFields.length > 0 ? [{ id: 'custom_fields', badge: '07', label: 'Custom Fields' }] : [])
  ];

  const renderCustomFieldsForSection = (sectionName) => {
    const fields = customFields.filter(f => f.section === sectionName);
    if (fields.length === 0) return null;

    return (
      <div style={{ marginTop: '20px', paddingTop: '18px', borderTop: '1px solid var(--pl-card-border)' }}>
        <h3 className="pl-section-title">Custom Fields</h3>
        <div className="pl-grid-2">
          {fields.map(cf => {
            const value = formData.custom_fields?.[cf.fieldname] || '';
            const setValue = (val) => setFormData(prev => ({ ...prev, custom_fields: { ...prev.custom_fields, [cf.fieldname]: val } }));

            if (cf.fieldtype === 'Select') {
              return (
                <div className="pl-field-group" key={cf.fieldname}>
                  <label className="pl-field-label">{cf.label}</label>
                  <select className="pl-select" value={value} onChange={e => setValue(e.target.value)}>
                    <option value="">Select...</option>
                    {(cf.options || '').split('\n').filter(Boolean).map(opt => (
                      <option key={opt.trim()}>{opt.trim()}</option>
                    ))}
                  </select>
                </div>
              );
            }
            if (cf.fieldtype === 'Check') {
              return (
                <div className="pl-field-group" key={cf.fieldname} style={{ display: 'flex', justifyContent: 'flex-start', paddingTop: '18px' }}>
                  <label className="pl-checkbox-label">
                    <input type="checkbox" className="pl-checkbox" checked={!!value} onChange={e => setValue(e.target.checked)} />
                    <span>{cf.label}</span>
                  </label>
                </div>
              );
            }
            if (cf.fieldtype === 'Date') {
              return (
                <div className="pl-field-group" key={cf.fieldname}>
                  <label className="pl-field-label">{cf.label}</label>
                  <input className="pl-input" type="date" value={value} onChange={e => setValue(e.target.value)} onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }} />
                </div>
              );
            }
            return (
              <div className="pl-field-group" key={cf.fieldname}>
                <label className="pl-field-label">{cf.label}</label>
                <input className="pl-input" type="text" value={value} onChange={e => setValue(e.target.value)} />
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="supplier-page-shell">

      {/* HEADER: COMPACT 48PX PICK LIST & BOM STYLE */}
      <div className="clp-header">
        <div className="clp-header-left">
          <div className="clp-title-row">
            <button
              type="button"
              className="uiverse-back-btn"
              onClick={() => targetId ? navigate(`/supplier-details/${targetId}`) : navigate('/supplier-list')}
              title={`Return to ${getDoctypeAlias('Supplier')} List`}
            >
              <div className="green-box back-arrow-box">
                <svg className="back-arrow-icon" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M19 12H5M12 19l-7-7 7-7" />
                </svg>
              </div>
              <span className="btn-label">Go Back</span>
            </button>

            <h1 className="clp-title">
              {targetId ? (formData.supplier_name ? `Edit ${getDoctypeAlias('Supplier')} - ${formData.supplier_name}` : `Edit ${getDoctypeAlias('Supplier')}`) : `Create ${getDoctypeAlias('Supplier')}`}
            </h1>

            <div className={`clp-status-pill ${formData.is_frozen ? 'status-frozen' : formData.is_disabled ? 'status-disabled' : ((formData.status || '').toLowerCase().includes('active') ? 'status-active' : ((formData.status || '').toLowerCase().includes('pending') ? 'status-pending' : 'status-draft'))}`}>
              <div className="clp-status-dot" style={{ backgroundColor: getStatusDotColor() }} />
              <span>
                {formData.is_frozen
                  ? 'Frozen'
                  : formData.is_disabled
                  ? 'Disabled'
                  : (formData.status || (targetId ? 'Active' : 'Draft'))}
              </span>
            </div>
          </div>
        </div>

        <div className="clp-header-actions">
          {/* Customize Form Button */}
          <button
            type="button"
            className="pl-btn-secondary"
            onClick={() => setShowCustomizeModal(true)}
            title="Customize Form"
          >
            <Settings size={13} />
            <span className="customize-btn-text-full">Customize Form</span>
            <span className="customize-btn-text-short">Customize</span>
          </button>

          <button
            type="submit"
            form="supplier-comprehensive-form"
            className="primary-btn-3d clp-save-btn-compact"
            disabled={submitting}
          >
            <div className="button-outer">
              <div className="button-inner">
                <span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 11, height: 11 }} strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  {submitting ? "Saving..." : "Save"}
                </span>
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* FORM BODY (MATCHING CREATE BOM FULL-WIDTH LAYOUT) */}
      <div className="pl-body supplier-content-area">

        {errorMessage && (
          <div className="workspace-alert-notification error">
            {errorMessage}
          </div>
        )}

        {/* HORIZONTAL TABS / STEPPER BAR (EXACT BOM CREATE PAGE STYLE) */}
        <div className="clp-stepper-bar">
          {tabsList.map((tab) => (
            <div
              key={tab.id}
              className={`clp-step-item ${activeTab === tab.id ? "active" : ""}`}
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

        <form id="supplier-comprehensive-form" onSubmit={handleSubmitPipeline}>

          {/* TAB 1: IDENTITY & CONTACT */}
          {activeTab === 'identity' && (
            <div className="anim-fade-in">
              <div className="pl-form-container">
                <h3 className="pl-section-title">Primary Corporate Registry Parameters</h3>
                <div className="pl-grid-2">
                  <div className="pl-field-group">
                    <label className="pl-field-label">
                      Supplier Naming Series <span className="req">*</span>
                    </label>
                    {targetId ? (
                      <input
                        type="text"
                        value={formData.supplier_code}
                        readOnly
                        className="pl-input pl-readonly monospace-font"
                        title="Automatically generated code"
                      />
                    ) : (
                      <select
                        name="naming_series"
                        value={formData.naming_series}
                        onChange={handleInputChange}
                        className="pl-select"
                      >
                        {namingSeriesOptions.length > 0 ? (
                          namingSeriesOptions.map(option => (
                            <option key={option} value={option}>{option}</option>
                          ))
                        ) : (
                          <option value="SUP-.YYYY.-.#####">SUP-.YYYY.-.#####</option>
                        )}
                      </select>
                    )}
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">
                      Supplier Name <span className="req">*</span>
                    </label>
                    <input
                      type="text"
                      name="supplier_name"
                      required
                      value={formData.supplier_name}
                      onChange={handleInputChange}
                      className="pl-input"
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">
                      Legal Registered Name <span className="req">*</span>
                    </label>
                    <input
                      type="text"
                      name="legal_name"
                      required
                      value={formData.legal_name}
                      onChange={handleInputChange}
                      className="pl-input"
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">
                      Business Profile Type <span className="req">*</span>
                    </label>
                    <select
                      name="supplier_type"
                      value={formData.supplier_type}
                      onChange={handleInputChange}
                      className="pl-select"
                    >
                      <option value="Company">Company / Enterprise</option>
                      <option value="Individual">Individual Contractor</option>
                    </select>
                  </div>

                  <div className="pl-field-group pl-search-dropdown-wrapper" ref={supplierGroupDropdownRef}>
                    <label className="pl-field-label">
                      Procurement Core Group <span className="req">*</span>
                    </label>
                    <input
                      type="text"
                      className="pl-input"
                      placeholder="Search supplier groups pool..."
                      value={supplierGroupSearchQuery}
                      onFocus={() => setShowSupplierGroupDropdown(true)}
                      onChange={(e) => {
                        setSupplierGroupSearchQuery(e.target.value);
                        setShowSupplierGroupDropdown(true);
                        if (e.target.value === "") setFormData(prev => ({ ...prev, supplier_group: "" }));
                      }}
                      required
                    />

                    {showSupplierGroupDropdown && (
                      <div className="pl-dropdown-floating-box">
                        {filteredSupplierGroupOptions.length > 0 ? (
                          filteredSupplierGroupOptions.map(g => (
                            <div
                              key={g.id}
                              className="pl-dropdown-option-row"
                              onClick={() => {
                                setFormData(prev => ({ ...prev, supplier_group: g.supplier_group_name }));
                                setSupplierGroupSearchQuery(g.supplier_group_name);
                                setShowSupplierGroupDropdown(false);
                              }}
                            >
                              <div className="pl-dropdown-option-title">{g.supplier_group_name}</div>
                            </div>
                          ))
                        ) : (
                          <div className="pl-dropdown-no-records">No matching supplier groups registered.</div>
                        )}

                        {(!supplierGroupSearchQuery || !Array.isArray(masterSupplierGroups) || !masterSupplierGroups.some(g => g.supplier_group_name?.toLowerCase() === supplierGroupSearchQuery.toLowerCase())) && (
                          <div className="pl-dropdown-action-footer" onClick={launchDirectSupplierGroupCreationForm}>
                            + Create a new Supplier Group
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="pl-field-group pl-search-dropdown-wrapper" ref={territoryDropdownRef}>
                    <label className="pl-field-label">
                      Operating Territory Matrix <span className="req">*</span>
                    </label>
                    <input
                      type="text"
                      className="pl-input"
                      placeholder="Search operating territories pool..."
                      value={territorySearchQuery}
                      onFocus={() => setShowTerritoryDropdown(true)}
                      onChange={(e) => {
                        setTerritorySearchQuery(e.target.value);
                        setShowTerritoryDropdown(true);
                        if (e.target.value === "") setFormData(prev => ({ ...prev, territory_id: "" }));
                      }}
                    />

                    {showTerritoryDropdown && (
                      <div className="pl-dropdown-floating-box">
                        {filteredTerritoryOptions.length > 0 ? (
                          filteredTerritoryOptions.map(t => (
                            <div
                              key={t.id}
                              className="pl-dropdown-option-row"
                              onClick={() => {
                                setFormData(prev => ({ ...prev, territory_id: t.id }));
                                setTerritorySearchQuery(t.territory_name);
                                setShowTerritoryDropdown(false);
                              }}
                            >
                              <div className="pl-dropdown-option-title">{t.territory_name}</div>
                            </div>
                          ))
                        ) : (
                          <div className="pl-dropdown-no-records">No matching territories registered.</div>
                        )}

                        {(!territorySearchQuery || !Array.isArray(masterTerritories) || !masterTerritories.some(t => t.territory_name?.toLowerCase() === territorySearchQuery.toLowerCase())) && (
                          <div className="pl-dropdown-action-footer" onClick={launchDirectTerritoryCreationForm}>
                            + Create a new Territory
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Supplier Since</label>
                    <input
                      type="date"
                      name="supplier_since"
                      value={formData.supplier_since}
                      onChange={handleInputChange}
                      onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }}
                      className="pl-input"
                    />
                  </div>
                </div>
              </div>

              <div className="pl-form-container">
                <h3 className="pl-section-title">{getDoctypeAlias('Stakeholder Communications')} Details</h3>
                <div className="pl-grid-2">
                  <div className="pl-field-group">
                    <label className="pl-field-label">
                      Primary Contact Person Full Name <span className="req">*</span>
                    </label>
                    <input
                      type="text"
                      name="primary_contact"
                      required
                      value={formData.primary_contact}
                      onChange={handleInputChange}
                      className="pl-input"
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Agent Job Title / Designation</label>
                    <input
                      type="text"
                      name="designation"
                      value={formData.designation}
                      onChange={handleInputChange}
                      className="pl-input"
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">
                      Mobile Number (E.164 Standard) <span className="req">*</span>
                    </label>
                    <input
                      type="text"
                      name="mobile_number"
                      required
                      value={formData.mobile_number}
                      onChange={handleInputChange}
                      className="pl-input"
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Alternative Desk Phone</label>
                    <input
                      type="text"
                      name="alt_number"
                      value={formData.alt_number}
                      onChange={handleInputChange}
                      className="pl-input"
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">
                      Corporate Email Anchor <span className="req">*</span>
                    </label>
                    <input
                      type="email"
                      name="email"
                      required
                      value={formData.email}
                      onChange={handleInputChange}
                      className="pl-input"
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">WhatsApp Business String</label>
                    <input
                      type="text"
                      name="whatsapp"
                      value={formData.whatsapp}
                      onChange={handleInputChange}
                      className="pl-input"
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Official Website URL</label>
                    <input
                      type="url"
                      name="website"
                      value={formData.website}
                      onChange={handleInputChange}
                      className="pl-input"
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Preferred Communication Channel</label>
                    <select
                      name="pref_communication"
                      value={formData.pref_communication}
                      onChange={handleInputChange}
                      className="pl-select"
                    >
                      <option value="Email">Email</option>
                      <option value="Mobile">Mobile Line</option>
                      <option value="WhatsApp">WhatsApp</option>
                    </select>
                  </div>
                </div>

                {renderCustomFieldsForSection("Core Identity & Contact")}
              </div>
            </div>
          )}

          {/* TAB 2: FINANCIALS */}
          {activeTab === 'financial' && (
            <div className="anim-fade-in">
              <div className="pl-form-container">
                <h3 className="pl-section-title">Tax Categorization &amp; Corporate Identity</h3>
                <div className="pl-grid-2">
                  <div className="pl-field-group">
                    <label className="pl-field-label">
                      TRN / VAT Identification Number {formData.supplier_type === 'Company' ? <span className="req">*</span> : ''}
                    </label>
                    <input
                      type="text"
                      name="trn_vat_number"
                      value={formData.trn_vat_number}
                      onChange={handleInputChange}
                      className="pl-input monospace-font"
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Trade License ID Code</label>
                    <input
                      type="text"
                      name="trade_license_no"
                      value={formData.trade_license_no}
                      onChange={handleInputChange}
                      className="pl-input"
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Trade License Expiry Date</label>
                    <input
                      type="date"
                      name="trade_license_expiry"
                      value={formData.trade_license_expiry}
                      onChange={handleInputChange}
                      onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }}
                      className="pl-input"
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Company Registration Index Number</label>
                    <input
                      type="text"
                      name="company_reg_no"
                      value={formData.company_reg_no}
                      onChange={handleInputChange}
                      className="pl-input"
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Tax Category Model</label>
                    <input
                      type="text"
                      name="tax_category"
                      value={formData.tax_category}
                      onChange={handleInputChange}
                      className="pl-input"
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Global Customs Handling Code</label>
                    <input
                      type="text"
                      name="customs_code"
                      value={formData.customs_code}
                      onChange={handleInputChange}
                      className="pl-input"
                    />
                  </div>
                </div>
              </div>

              <div className="pl-form-container">
                <h3 className="pl-section-title">Financial Ledger &amp; Settlement Account Matrix</h3>
                <div className="pl-grid-2">
                  <div className="pl-field-group pl-search-dropdown-wrapper" ref={currencyDropdownRef}>
                    <label className="pl-field-label">
                      Operating Base Currency <span className="req">*</span>
                    </label>
                    <input
                      type="text"
                      className="pl-input"
                      placeholder="Search currencies pool..."
                      value={currencySearchQuery}
                      onFocus={() => setShowCurrencyDropdown(true)}
                      onChange={(e) => {
                        setCurrencySearchQuery(e.target.value);
                        setShowCurrencyDropdown(true);
                        if (e.target.value === "") setFormData(prev => ({ ...prev, currency: "" }));
                      }}
                      required
                    />

                    {showCurrencyDropdown && (
                      <div className="pl-dropdown-floating-box">
                        {filteredCurrencyOptions.length > 0 ? (
                            filteredCurrencyOptions.map(c => (
                            <div
                              key={c.id}
                              className="pl-dropdown-option-row"
                              onClick={() => {
                                setFormData(prev => ({ ...prev, currency: c.currency_name }));
                                setCurrencySearchQuery(c.currency_name);
                                setShowCurrencyDropdown(false);
                              }}
                            >
                              <div className="pl-dropdown-option-title">
                                {c.currency_name} {c.symbol ? `(${c.symbol})` : ''}
                              </div>
                            </div>
                          ))
                        ) : (
                          <div className="pl-dropdown-no-records">No matching currencies registered.</div>
                        )}

                        {(!currencySearchQuery || !Array.isArray(masterCurrencies) || !masterCurrencies.some(c => c.currency_name?.toLowerCase() === currencySearchQuery.toLowerCase())) && (
                          <div className="pl-dropdown-action-footer" onClick={launchDirectCurrencyCreationForm}>
                            + Create a new Currency
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Payment Terms Template Mapping</label>
                    <input
                      type="text"
                      name="payment_terms"
                      value={formData.payment_terms}
                      onChange={handleInputChange}
                      className="pl-input"
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Allowed Credit Days Limit</label>
                    <input
                      type="number"
                      name="credit_days"
                      value={formData.credit_days}
                      onChange={handleInputChange}
                      className="pl-input"
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Assigned Credit Value Cap Amount</label>
                    <input
                      type="number"
                      name="credit_limit"
                      step="0.01"
                      value={formData.credit_limit}
                      onChange={handleInputChange}
                      className="pl-input"
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">System Auto Payable Account Route</label>
                    <input
                      type="text"
                      name="default_payable_account"
                      value={formData.default_payable_account}
                      onChange={handleInputChange}
                      className="pl-input"
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Tax Accounting Template Map</label>
                    <input
                      type="text"
                      name="tax_template"
                      value={formData.tax_template}
                      onChange={handleInputChange}
                      className="pl-input"
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">
                      Initial Workflow State <span className="req">*</span>
                    </label>
                    <select
                      name="status"
                      value={formData.status}
                      onChange={handleInputChange}
                      className="pl-select"
                    >
                      <option value="Draft">Draft</option>
                      <option value="Pending Verification">Pending Verification</option>
                      <option value="Pending Approval">Pending Approval</option>
                      <option value="Active">Active</option>
                    </select>
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">IBAN String</label>
                    <input
                      type="text"
                      name="iban"
                      value={formData.iban}
                      onChange={handleInputChange}
                      className="pl-input monospace-font"
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">SWIFT / BIC Code Routing</label>
                    <input
                      type="text"
                      name="swift_code"
                      value={formData.swift_code}
                      onChange={handleInputChange}
                      className="pl-input monospace-font"
                    />
                  </div>
                </div>

                <div className="pl-field-group" style={{ marginTop: '14px' }}>
                  <label className="pl-field-label">Comprehensive Bank Settlement Account Specifications</label>
                  <textarea
                    name="bank_details"
                    value={formData.bank_details}
                    onChange={handleInputChange}
                    rows={2}
                    className="pl-textarea"
                  />
                </div>

                {renderCustomFieldsForSection("Tax, Ledgers & Banking")}
              </div>
            </div>
          )}

          {/* TAB 3: PROCUREMENT */}
          {activeTab === 'procurement' && (
            <div className="anim-fade-in">
              <div className="pl-form-container">
                <h3 className="pl-section-title">Procurement Routing Rules and Trade Limits</h3>
                <div className="pl-grid-2">
                  <div className="pl-field-group">
                    <label className="pl-field-label">Material Purchase Category</label>
                    <input
                      type="text"
                      name="purchase_category"
                      value={formData.purchase_category}
                      onChange={handleInputChange}
                      className="pl-input"
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Fulfillment Lead Time (Days)</label>
                    <input
                      type="number"
                      name="lead_time_days"
                      value={formData.lead_time_days}
                      onChange={handleInputChange}
                      className="pl-input"
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Preferred Logistics Delivery Method</label>
                    <input
                      type="text"
                      name="pref_delivery_method"
                      value={formData.pref_delivery_method}
                      onChange={handleInputChange}
                      className="pl-input"
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Initial Supplier Assessment Rating (0-5)</label>
                    <input
                      type="number"
                      name="supplier_rating"
                      step="0.01"
                      value={formData.supplier_rating}
                      onChange={handleInputChange}
                      className="pl-input"
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Minimum Order Quantity Threshold (MOQ)</label>
                    <input
                      type="number"
                      name="moq"
                      step="0.01"
                      value={formData.moq}
                      onChange={handleInputChange}
                      min={0}
                      className="pl-input"
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Global Commerce Incoterms Selection</label>
                    <input
                      type="text"
                      name="incoterms"
                      value={formData.incoterms}
                      onChange={handleInputChange}
                      className="pl-input"
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Assigned Strategic Buyer Email</label>
                    <input
                      type="email"
                      name="assigned_buyer"
                      value={formData.assigned_buyer}
                      onChange={handleInputChange}
                      className="pl-input"
                    />
                  </div>

                  <div className="pl-field-group" style={{ gridColumn: 'span 2', marginTop: '4px' }}>
                    <label className="pl-checkbox-label">
                      <input
                        type="checkbox"
                        name="is_preferred"
                        id="is_preferred"
                        checked={formData.is_preferred}
                        onChange={handleInputChange}
                        className="pl-checkbox"
                      />
                      <span>Flag as Preferred Anchor Vendor</span>
                    </label>
                  </div>
                </div>
              </div>

              <div
                className="pl-form-container"
                style={{
                  borderLeft: formData.is_frozen ? '3px solid #ef4444' : '1px solid var(--pl-card-border)'
                }}
              >
                <h3 className="pl-section-title" style={{ color: formData.is_frozen ? '#ef4444' : 'inherit' }}>
                  Risk Restrictions and Approvals Overrides
                </h3>
                <div className="pl-grid-2">
                  <div className="pl-field-group">
                    <label className="pl-field-label">Onboarding Approving Executive</label>
                    <input
                      type="text"
                      name="approved_by"
                      value={formData.approved_by}
                      onChange={handleInputChange}
                      className="pl-input"
                    />
                  </div>

                  <div className="pl-field-group">
                    <label className="pl-field-label">Formal Approval Timestamp Date</label>
                    <input
                      type="datetime-local"
                      name="approval_date"
                      value={formData.approval_date}
                      onChange={handleInputChange}
                      onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }}
                      className="pl-input"
                    />
                  </div>

                  <div className="pl-field-group" style={{ gridColumn: 'span 2', marginTop: '4px' }}>
                    <label className="pl-checkbox-label">
                      <input
                        type="checkbox"
                        name="is_frozen"
                        id="is_frozen"
                        checked={formData.is_frozen}
                        onChange={handleInputChange}
                        className="pl-checkbox"
                      />
                      <span style={{ color: formData.is_frozen ? '#ef4444' : 'inherit', fontWeight: '600' }}>
                        Enforce Immediate Administrative Suspension
                      </span>
                    </label>
                  </div>
                </div>

                {formData.is_frozen && (
                  <div className="pl-field-group" style={{ marginTop: '14px' }}>
                    <label className="pl-field-label" style={{ color: '#ef4444' }}>
                      Suspension Justification Reason Narrative <span className="req">*</span>
                    </label>
                    <textarea
                      name="freeze_reason"
                      value={formData.freeze_reason}
                      onChange={handleInputChange}
                      rows={2}
                      className="pl-textarea"
                      style={{ borderColor: '#ef4444' }}
                      required
                    />
                  </div>
                )}

                <div className="pl-field-group" style={{ marginTop: '14px' }}>
                  <label className="pl-field-label">Internal Procurement Notes Memo</label>
                  <textarea
                    name="internal_notes"
                    value={formData.internal_notes}
                    onChange={handleInputChange}
                    rows={2}
                    className="pl-textarea"
                  />
                </div>
              </div>

              {renderCustomFieldsForSection("Procurement Configurations")}
            </div>
          )}

          {/* TAB 4: ADDRESSES & COMPLIANCE */}
          {activeTab === 'address_compliance' && (
            <div className="anim-fade-in">
              <div className="pl-form-container">
                <h3 className="pl-section-title">Dynamic Mapped Office Locations</h3>
                <GlobalAddressSection addresses={addresses} setAddresses={setAddresses} />
              </div>

              <div className="pl-form-container">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                  <h3 className="pl-section-title" style={{ margin: 0 }}>Compliance Credentials &amp; KYC Verification Registry</h3>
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
                    No verification or KYC license file tracks attached.
                  </div>
                ) : (
                  <div className="pl-table-wrapper">
                    <table className="pl-table">
                      <thead>
                        <tr>
                          <th>Compliance Document Type <span className="req">*</span></th>
                          <th>Identifier Ref Code <span className="req">*</span></th>
                          <th>Validity Expiry Date</th>
                          <th>Cloud File Secure URL <span className="req">*</span></th>
                          <th>Audit Status <span className="req">*</span></th>
                          <th>Verified Executive</th>
                          <th>Verification Date</th>
                          <th style={{ width: '38px', textAlign: 'center' }}>Drop</th>
                        </tr>
                      </thead>
                      <tbody>
                        {documents.map((doc, idx) => (
                          <tr key={idx}>
                            <td>
                              <select
                                value={doc.document_type}
                                onChange={(e) => updateDocumentField(idx, 'document_type', e.target.value)}
                                className="pl-table-select"
                              >
                                <option value="Trade License">Trade License</option>
                                <option value="VAT Certificate">VAT Certificate</option>
                                <option value="KYC Passport">KYC Passport</option>
                                <option value="Customs Clearing Code Document">Customs Document</option>
                              </select>
                            </td>
                            <td>
                              <input
                                type="text"
                                required
                                value={doc.document_number}
                                onChange={(e) => updateDocumentField(idx, 'document_number', e.target.value)}
                                className="pl-table-input"
                              />
                            </td>
                            <td>
                              <input
                                type="date"
                                value={doc.expiry_date}
                                onChange={(e) => updateDocumentField(idx, 'expiry_date', e.target.value)}
                                onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }}
                                className="pl-table-input"
                              />
                            </td>
                            <td>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                <input
                                  type="text"
                                  required
                                  value={doc.attachment_url}
                                  onChange={(e) => updateDocumentField(idx, 'attachment_url', e.target.value)}
                                  className="pl-table-input monospace-font"
                                  placeholder="URL or Upload..."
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
                                value={doc.verification_status}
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
                                value={doc.verified_by}
                                onChange={(e) => updateDocumentField(idx, 'verified_by', e.target.value)}
                                className="pl-table-input"
                              />
                            </td>
                            <td>
                              <input
                                type="datetime-local"
                                value={doc.verification_date}
                                onChange={(e) => updateDocumentField(idx, 'verification_date', e.target.value)}
                                onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }}
                                className="pl-table-input"
                              />
                            </td>
                            <td style={{ textAlign: 'center' }}>
                              <button
                                type="button"
                                onClick={() => setDocuments(prev => prev.filter((_, i) => i !== idx))}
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
          )}

          {/* TAB 5: ACCOUNTING */}
          {activeTab === 'accounting' && (
            <div className="anim-fade-in">
              <div className="pl-form-container">
                <h3 className="pl-section-title">Default Payment Terms Template</h3>
                <div className="pl-grid-2">
                  <div className="pl-field-group pl-search-dropdown-wrapper" ref={paymentTermsDropdownRef}>
                    <label className="pl-field-label">Template Reference</label>
                    <input
                      type="text"
                      className="pl-input"
                      placeholder="Search payment terms templates..."
                      value={paymentTermsSearchQuery}
                      onFocus={() => setShowPaymentTermsDropdown(true)}
                      onChange={(e) => {
                        setPaymentTermsSearchQuery(e.target.value);
                        setShowPaymentTermsDropdown(true);
                        if (e.target.value === "") setFormData(prev => ({ ...prev, payment_terms_template_id: null }));
                      }}
                    />

                    {showPaymentTermsDropdown && (
                      <div className="pl-dropdown-floating-box">
                        {filteredPaymentTermsOptions.length > 0 ? (
                          filteredPaymentTermsOptions.map(t => (
                            <div
                              key={t.id}
                              className="pl-dropdown-option-row"
                              onClick={() => {
                                setFormData(prev => ({ ...prev, payment_terms_template_id: t.id }));
                                setPaymentTermsSearchQuery(t.template_name);
                                setShowPaymentTermsDropdown(false);
                              }}
                            >
                              <div className="pl-dropdown-option-title">{t.template_name}</div>
                            </div>
                          ))
                        ) : (
                          <div className="pl-dropdown-no-records">No matching templates registered.</div>
                        )}

                        {(!paymentTermsSearchQuery || !Array.isArray(paymentTermsTemplates) || !paymentTermsTemplates.some(t => t.template_name?.toLowerCase() === paymentTermsSearchQuery.toLowerCase())) && (
                          <div className="pl-dropdown-action-footer" onClick={launchDirectPaymentTermsCreationForm}>
                            + Create a new Payment Terms Template
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="pl-form-container">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <h3 className="pl-section-title" style={{ margin: 0 }}>Default Accounts</h3>
                  <button
                    type="button"
                    onClick={() => setAccounts([...accounts, { company: '', default_account: '', advance_account: '' }])}
                    className="pl-btn-add-line"
                  >
                    <Plus size={13} /> Add Row
                  </button>
                </div>
                <p style={{ fontSize: '11.5px', color: 'var(--pl-text-muted)', margin: '0 0 12px 0' }}>
                  Mention if non-standard payable account
                </p>

                {accounts.length === 0 ? (
                  <div className="pl-empty-grid-notice">No default accounts mapped.</div>
                ) : (
                  <div className="pl-table-wrapper">
                    <table className="pl-table">
                      <thead>
                        <tr>
                          <th>Company <span className="req">*</span></th>
                          <th>Default Account</th>
                          <th>Advance Account</th>
                          <th style={{ width: '38px', textAlign: 'center' }}>Drop</th>
                        </tr>
                      </thead>
                      <tbody>
                        {accounts.map((acc, idx) => (
                          <tr key={idx}>
                            <td>
                              <input
                                type="text"
                                required
                                value={acc.company}
                                onChange={(e) => {
                                  const newAccs = [...accounts];
                                  newAccs[idx].company = e.target.value;
                                  setAccounts(newAccs);
                                }}
                                placeholder="Company Name"
                                className="pl-table-input"
                              />
                            </td>
                            <td>
                              <input
                                type="text"
                                value={acc.default_account || ''}
                                onChange={(e) => {
                                  const newAccs = [...accounts];
                                  newAccs[idx].default_account = e.target.value;
                                  setAccounts(newAccs);
                                }}
                                placeholder="Default Account"
                                className="pl-table-input"
                              />
                            </td>
                            <td>
                              <input
                                type="text"
                                value={acc.advance_account || ''}
                                onChange={(e) => {
                                  const newAccs = [...accounts];
                                  newAccs[idx].advance_account = e.target.value;
                                  setAccounts(newAccs);
                                }}
                                placeholder="Advance Account"
                                className="pl-table-input"
                              />
                            </td>
                            <td style={{ textAlign: 'center' }}>
                              <button
                                type="button"
                                onClick={() => setAccounts(prev => prev.filter((_, i) => i !== idx))}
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
          )}

          {/* TAB 6: SETTINGS */}
          {activeTab === 'settings' && (
            <div className="anim-fade-in">
              <div className="pl-form-container">
                <h3 className="pl-section-title">Operational Settings</h3>
                <div className="pl-grid-2" style={{ borderBottom: '1px solid var(--pl-card-border)', paddingBottom: '16px', marginBottom: '16px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    <label className="pl-checkbox-label">
                      <input
                        type="checkbox"
                        name="allow_purchase_invoice_without_po"
                        checked={formData.allow_purchase_invoice_without_po}
                        onChange={handleInputChange}
                        className="pl-checkbox"
                      />
                      <span>Allow Purchase Invoice Creation Without Purchase Order</span>
                    </label>
                    <label className="pl-checkbox-label">
                      <input
                        type="checkbox"
                        name="allow_purchase_invoice_without_pr"
                        checked={formData.allow_purchase_invoice_without_pr}
                        onChange={handleInputChange}
                        className="pl-checkbox"
                      />
                      <span>Allow Purchase Invoice Creation Without Purchase Receipt</span>
                    </label>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    <label className="pl-checkbox-label">
                      <input
                        type="checkbox"
                        name="is_frozen"
                        checked={formData.is_frozen}
                        onChange={handleInputChange}
                        className="pl-checkbox"
                      />
                      <span>Is Frozen</span>
                    </label>
                    <label className="pl-checkbox-label">
                      <input
                        type="checkbox"
                        name="is_disabled"
                        checked={formData.is_disabled}
                        onChange={handleInputChange}
                        className="pl-checkbox"
                      />
                      <span>Disabled</span>
                    </label>
                  </div>
                </div>

                <h3 className="pl-section-title" style={{ margin: '0 0 10px 0' }}>Block Supplier</h3>
                <label className="pl-checkbox-label">
                  <input
                    type="checkbox"
                    name="block_supplier"
                    checked={formData.block_supplier}
                    onChange={handleInputChange}
                    className="pl-checkbox"
                  />
                  <span>Block Supplier</span>
                </label>

                {renderCustomFieldsForSection("Settings")}
              </div>
            </div>
          )}

          {/* TAB 7: CUSTOM FIELDS */}
          {activeTab === 'custom_fields' && (
            <div className="anim-fade-in">
              <div className="pl-form-container">
                <h3 className="pl-section-title">Custom Fields</h3>
                <div className="pl-grid-2">
                  {customFields.map(cf => {
                    const value = formData.custom_fields?.[cf.fieldname] || '';
                    const setValue = (val) => setFormData(prev => ({ ...prev, custom_fields: { ...prev.custom_fields, [cf.fieldname]: val } }));

                    if (cf.fieldtype === 'Select') {
                      return (
                        <div className="pl-field-group" key={cf.fieldname}>
                          <label className="pl-field-label">{cf.label}</label>
                          <select className="pl-select" value={value} onChange={e => setValue(e.target.value)}>
                            <option value="">Select...</option>
                            {(cf.options || '').split('\n').filter(Boolean).map(opt => (
                              <option key={opt.trim()}>{opt.trim()}</option>
                            ))}
                          </select>
                        </div>
                      );
                    }
                    if (cf.fieldtype === 'Check') {
                      return (
                        <div className="pl-field-group" key={cf.fieldname} style={{ display: 'flex', justifyContent: 'flex-start', paddingTop: '18px' }}>
                          <label className="pl-checkbox-label">
                            <input type="checkbox" className="pl-checkbox" checked={!!value} onChange={e => setValue(e.target.checked)} />
                            <span>{cf.label}</span>
                          </label>
                        </div>
                      );
                    }
                    if (cf.fieldtype === 'Date') {
                      return (
                        <div className="pl-field-group" key={cf.fieldname}>
                          <label className="pl-field-label">{cf.label}</label>
                          <input className="pl-input" type="date" value={value} onChange={e => setValue(e.target.value)} onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }} />
                        </div>
                      );
                    }
                    return (
                      <div className="pl-field-group" key={cf.fieldname}>
                        <label className="pl-field-label">{cf.label}</label>
                        <input className="pl-input" type="text" value={value} onChange={e => setValue(e.target.value)} />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

        </form>
      </div>

      <CustomizeFormModal
        isOpen={showCustomizeModal}
        onClose={() => setShowCustomizeModal(false)}
        doctype="Supplier"
        defaultSections={SUPPLIER_DEFAULT_SECTIONS}
        onSave={() => fetchCustomFields()}
      />
    </div>
  );
}
