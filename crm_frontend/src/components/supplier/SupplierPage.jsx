
import { API_BASE_URL } from "../../config";
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { User, Plus, Paperclip, Tag, Share2, MoreHorizontal } from "lucide-react";
import ShareModal from "../lead/ShareModal";
import AddToDoModal from "../lead/AddToDoModal";
import CustomizeFormModal from "../CustomizeFormModal";
import { SUPPLIER_DEFAULT_SECTIONS } from "./SupplierDefaults";
import "./SupplierPage.css";

export default function SupplierPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams();
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showAddToDoModal, setShowAddToDoModal] = useState(false);
  const [customFields, setCustomFields] = useState([]);
  const [showMoreOptions, setShowMoreOptions] = useState(false);
  const moreOptionsRef = useRef(null);

  const [sidebarAttachments, setSidebarAttachments] = useState([]);
  const [sidebarAttachmentsExpanded, setSidebarAttachmentsExpanded] = useState(false);

  // Tab state navigation manager
  const [activeTab, setActiveTab] = useState('identity');

  // Search input dropdown reference states
  const [masterGlobalAddresses, setMasterGlobalAddresses] = useState([]);
  const [addressSearchQuery, setAddressSearchQuery] = useState('');
  const [showAddressDropdown, setShowAddressDropdown] = useState(false);
  const dropdownRef = useRef(null);

  // 🌿 Mapped Territory dropdown lookup parameters
  const [masterTerritories, setMasterTerritories] = useState([]);
  const [territorySearchQuery, setTerritorySearchQuery] = useState('');
  const [showTerritoryDropdown, setShowTerritoryDropdown] = useState(false);
  const territoryDropdownRef = useRef(null);

  // 🌿 Mapped Supplier Group dropdown lookup parameters
  const [masterSupplierGroups, setMasterSupplierGroups] = useState([]);
  const [supplierGroupSearchQuery, setSupplierGroupSearchQuery] = useState('');
  const [showSupplierGroupDropdown, setShowSupplierGroupDropdown] = useState(false);
  const supplierGroupDropdownRef = useRef(null);

  const [namingSeriesOptions, setNamingSeriesOptions] = useState([]);

  // === START: OPERATING BASE CURRENCY LINK EDIT ===
  // 🌿 Mapped Currency dropdown lookup parameters
  const [masterCurrencies, setMasterCurrencies] = useState([]);
  const [currencySearchQuery, setCurrencySearchQuery] = useState('');
  const [showCurrencyDropdown, setShowCurrencyDropdown] = useState(false);
  const currencyDropdownRef = useRef(null);
  // === END: OPERATING BASE CURRENCY LINK EDIT ===

  // Core State Matrix mapping your updated SQLAlchemy database fields
  const [formData, setFormData] = useState({
    supplier_code: '', naming_series: 'SUP-.YYYY.-.#####', supplier_name: '', legal_name: '', supplier_type: 'Company',
    supplier_group: '',
    territory_id: '', // 🌿 FIXED: Tracks relational integer database ID instead of string text block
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

        // Auto-hydrate lookup input box query if form metadata already contains a linked territory id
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
          // Set default if not in edit mode
          if (!id && formData.naming_series === 'SUP-.YYYY.-.#####') {
            setFormData(prev => ({ ...prev, naming_series: seriesArray[0] }));
          }
        }
      }
    } catch (err) {
      console.error("Failed to sync naming series mapping:", err);
    }
  };

  // === START: OPERATING BASE CURRENCY LINK EDIT ===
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
  // === END: OPERATING BASE CURRENCY LINK EDIT ===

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
    // === START: OPERATING BASE CURRENCY LINK EDIT ===
    fetchCurrenciesPool();
    // === END: OPERATING BASE CURRENCY LINK EDIT ===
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
      // === START: OPERATING BASE CURRENCY LINK EDIT ===
      if (currencyDropdownRef.current && !currencyDropdownRef.current.contains(e.target)) {
        setShowCurrencyDropdown(false);
      }
      // === END: OPERATING BASE CURRENCY LINK EDIT ===
      if (moreOptionsRef.current && !moreOptionsRef.current.contains(e.target)) {
        setShowMoreOptions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [formData.territory_id, formData.currency]);

  useEffect(() => {
    if (id) {
      const fetchSupplier = async () => {
        try {
          const token = localStorage.getItem('access_token');
          const response = await fetch(`${API_BASE_URL}/suppliers/${id}`, {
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
              if (data.supplier_since) updated.supplier_since = data.supplier_since.split('T')[0];
              if (data.trade_license_expiry) updated.trade_license_expiry = data.trade_license_expiry.split('T')[0];
              if (data.approval_date) updated.approval_date = data.approval_date.slice(0, 16);
              if (data.supplier_group) setSupplierGroupSearchQuery(data.supplier_group);
              // === START: OPERATING BASE CURRENCY LINK EDIT ===
              if (data.currency) setCurrencySearchQuery(data.currency);
              // === END: OPERATING BASE CURRENCY LINK EDIT ===
              return updated;
            });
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
  }, [id]);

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

  // === START: OPERATING BASE CURRENCY LINK EDIT ===
  const launchDirectCurrencyCreationForm = () => {
    saveSupplierFormSessionState();
    navigate('/currencies/new');
  };
  // === END: OPERATING BASE CURRENCY LINK EDIT ===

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

  const handleGlobalUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSidebarAttachments(prev => [...prev, { file_name: file.name, file_path: URL.createObjectURL(file), file }]);
      setSidebarAttachmentsExpanded(true);
    }
    e.target.value = '';
  };

  const handleSubmitPipeline = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (formData.supplier_type === 'Company' && (!formData.trn_vat_number || formData.trn_vat_number.trim() === '')) {
      setErrorMessage("Validation Error: TRN / VAT Registry Identification number is strictly mandatory for corporate Company profiles.");
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setSubmitting(true);
    try {
      const token = localStorage.getItem('access_token');
      const url = id ? `${API_BASE_URL}/suppliers/${id}` : `${API_BASE_URL}/suppliers`;
      const method = id ? 'PUT' : 'POST';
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
        
        if (location.state && location.state.returnTo && !id) {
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

        if (itemReturnUrl && !id) {
          sessionStorage.setItem('itemCreatedSupplier', JSON.stringify(result));
          navigate(itemReturnUrl, { replace: true });
        } else {
          alert(id ? "Success: Supplier profile updated." : "Success: Supplier master profile generated cleanly.");
          navigate('/supplier-list');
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

  const filteredSearchOptions = masterGlobalAddresses.filter(addr => {
    const titleMatch = addr.address_title ? addr.address_title.toLowerCase().includes(addressSearchQuery.toLowerCase()) : false;
    const cityMatch = addr.city ? addr.city.toLowerCase().includes(addressSearchQuery.toLowerCase()) : false;
    return titleMatch || cityMatch;
  });

  const filteredTerritoryOptions = masterTerritories.filter(t =>
    t.territory_name?.toLowerCase().includes(territorySearchQuery.toLowerCase())
  );

  const filteredSupplierGroupOptions = masterSupplierGroups.filter(g =>
    g.supplier_group_name?.toLowerCase().includes(supplierGroupSearchQuery.toLowerCase())
  );

  const filteredPaymentTermsOptions = paymentTermsTemplates.filter(t =>
    t.template_name?.toLowerCase().includes(paymentTermsSearchQuery.toLowerCase())
  );

  // === START: OPERATING BASE CURRENCY LINK EDIT ===
  const filteredCurrencyOptions = masterCurrencies.filter(c =>
    c.currency_name?.toLowerCase().includes(currencySearchQuery.toLowerCase())
  );
  // === END: OPERATING BASE CURRENCY LINK EDIT ===

  const renderCustomFieldsForSection = (sectionName) => {
    const fields = customFields.filter(f => f.section === sectionName);
    if (fields.length === 0) return null;

    return (
      <div style={{ marginTop: '24px', paddingTop: '24px', borderTop: '1px solid #e5e7eb' }}>
        <h3 className="card-group-title" style={{ marginBottom: '16px' }}>Custom Fields</h3>
        <div className="grid-layout-2-cols-fixed">
          {fields.map(cf => {
            const value = formData.custom_fields?.[cf.fieldname] || '';
            const setValue = (val) => setFormData(prev => ({ ...prev, custom_fields: { ...prev.custom_fields, [cf.fieldname]: val } }));

            if (cf.fieldtype === 'Select') {
              return (
                <div className="input-field-element" key={cf.fieldname}>
                  <label>{cf.label}</label>
                  <select value={value} onChange={e => setValue(e.target.value)}>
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
                <div className="input-field-element" key={cf.fieldname} style={{ display: 'flex', alignItems: 'center', paddingTop: '20px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                    <input type="checkbox" checked={!!value} onChange={e => setValue(e.target.checked)} style={{ width: '16px', height: '16px' }} />
                    <span style={{ fontWeight: 600, color: '#4b5563' }}>{cf.label}</span>
                  </label>
                </div>
              );
            }
            if (cf.fieldtype === 'Date') {
              return (
                <div className="input-field-element" key={cf.fieldname}>
                  <label>{cf.label}</label>
                  <input type="date" value={value} onChange={e => setValue(e.target.value)} onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }} />
                </div>
              );
            }
            return (
              <div className="input-field-element" key={cf.fieldname}>
                <label>{cf.label}</label>
                <input type="text" value={value} onChange={e => setValue(e.target.value)} />
              </div>
            );
          })}
        </div>
      </div>
    );
  };


  return (
    <div className="erp-page-viewport-wrapper text-layout-system" style={{ height: '100vh', overflow: 'hidden' }}>

      {/* HEADER TOP TRACK LINE */}
      <div className="workspace-action-header-row">
        <div>
          {/* <div className="workspace-breadcrumb-trail">Modules / Procurement Dashboard / Administration</div> */}
          <h1 className="workspace-main-title-text">{id ? 'Update Supplier Master Profile' : 'Onboard Supplier Master Profile'}</h1>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button type="submit" form="supplier-comprehensive-form" className="theme-btn-primary" disabled={submitting}>Save</button>
          <div style={{ position: 'relative' }} ref={moreOptionsRef}>
            <button
              type="button"
              className="theme-btn-secondary"
              style={{ padding: '0 12px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid #cbd5e1', borderRadius: '8px', color: '#64748b' }}
              onClick={() => setShowMoreOptions(!showMoreOptions)}
            >
              <MoreHorizontal size={20} />
            </button>
            {showMoreOptions && (
              <div style={{ position: 'absolute', top: 'calc(100% + 8px)', right: 0, background: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', padding: '8px 0', minWidth: '180px', zIndex: 100 }}>
                <div
                  style={{ padding: '10px 16px', fontSize: '14px', fontWeight: '500', color: '#334155', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
                  onClick={() => { setShowCustomizeModal(true); setShowMoreOptions(false); }}
                  onMouseEnter={(e) => e.target.style.backgroundColor = '#f8fafc'}
                  onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
                >
                  Customize Form
                </div>
                {id && (
                  <div
                    style={{ padding: '10px 16px', fontSize: '14px', fontWeight: '500', color: '#ef4444', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', borderTop: '1px solid #f1f5f9' }}
                    onClick={() => { setShowMoreOptions(false); handleDeleteSupplier(); }}
                    onMouseEnter={(e) => e.target.style.backgroundColor = '#fef2f2'}
                    onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
                  >
                    Delete
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {errorMessage && <div className="workspace-alert-notification error">{errorMessage}</div>}

      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {/* LEFT SIDEBAR (MIRRORED FROM LEAD DOCTYPE) */}
        <div className="left-panel" style={{ width: '280px', borderRight: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', backgroundColor: 'white', flexShrink: 0 }}>
          <div className="avatar-box" style={{ padding: '40px 24px 32px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px', borderBottom: '1px solid #e2e8f0' }}>
            <div className="avatar-circle" style={{ width: '120px', height: '120px', background: 'linear-gradient(135deg, #e2e8f0, #cbd5e1)', borderRadius: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '48px', fontWeight: '700', color: '#64748b', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}>
              {formData.supplier_name ? formData.supplier_name.substring(0, 2).toUpperCase() : 'SU'}
            </div>
          </div>

          <div className="sidebar-tab-list" style={{ padding: '16px', borderBottom: '1px solid #e2e8f0', flex: 1 }}>
            {[
              { id: 'identity', label: 'Identity & Contact' },
              { id: 'financial', label: 'Tax & Banking' },
              { id: 'procurement', label: 'Procurement' },
              { id: 'address_compliance', label: 'Addresses & Docs' },
              { id: 'accounting', label: 'Accounting' },
              { id: 'settings', label: 'Settings' },
              ...(customFields.length > 0 ? [{ id: 'custom_fields', label: 'Custom Fields' }] : [])
            ].map(tab => (
              <div
                key={tab.id}
                className={`sidebar-tab-item ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
              </div>
            ))}
          </div>

          <div className="meta-items" style={{ padding: '16px 0', marginTop: 'auto' }}>
            <div className="meta-row" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 24px', cursor: 'pointer' }} onClick={() => setShowAddToDoModal(true)}>
              <div className="meta-row-left" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <User size={18} />
                <span style={{ fontSize: '14px', fontWeight: '500' }}>Assigned To</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '12px', color: '#64748b' }}>
                  {formData.assigned_buyer ? formData.assigned_buyer.split('@')[0] : 'Unassigned'}
                </span>
                <button type="button" className="meta-add" onClick={(e) => { e.stopPropagation(); setShowAddToDoModal(true); }} style={{ background: '#f1f5f9', border: 'none', width: '28px', height: '28px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b' }}>
                  <Plus size={16} />
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <div className="meta-row" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 24px', cursor: 'pointer' }} onClick={() => setSidebarAttachmentsExpanded(!sidebarAttachmentsExpanded)}>
                <div className="meta-row-left" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <Paperclip size={18} />
                  <span style={{ fontSize: '14px', fontWeight: '500' }}>Attachments</span>
                  {sidebarAttachments.length > 0 && (
                    <span style={{ background: '#e2e8f0', color: '#475569', fontSize: '12px', padding: '2px 8px', borderRadius: '12px', fontWeight: '600' }}>{sidebarAttachments.length}</span>
                  )}
                </div>
                <button type="button" className="meta-add" onClick={(e) => { e.stopPropagation(); document.getElementById('global-supplier-upload').click(); }} style={{ background: '#f1f5f9', border: 'none', width: '28px', height: '28px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b' }}>
                  <Plus size={16} />
                </button>
              </div>
              {sidebarAttachmentsExpanded && sidebarAttachments.length > 0 && (
                <div style={{ padding: '4px 24px 16px 24px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {sidebarAttachments.map((att, idx) => (
                    <div key={idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                      <span style={{ fontSize: '13px', color: '#334155', fontWeight: '500', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '140px' }} title={att.file_name}>{att.file_name}</span>
                      <button type="button" style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '4px', fontSize: '18px' }} onClick={() => setSidebarAttachments(prev => prev.filter((_, i) => i !== idx))}>&times;</button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="meta-row" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 24px', cursor: 'pointer' }}>
              <div className="meta-row-left" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Tag size={18} />
                <span style={{ fontSize: '14px', fontWeight: '500' }}>Tags</span>
              </div>
              <button type="button" className="meta-add" style={{ background: '#f1f5f9', border: 'none', width: '28px', height: '28px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b' }}>
                <Plus size={16} />
              </button>
            </div>

            <div className="meta-row" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 24px', cursor: 'pointer' }} onClick={() => setShowShareModal(true)}>
              <div className="meta-row-left" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Share2 size={18} />
                <span style={{ fontSize: '14px', fontWeight: '500' }}>Share</span>
              </div>
              <button type="button" className="meta-add" onClick={(e) => { e.stopPropagation(); setShowShareModal(true); }} style={{ background: '#f1f5f9', border: 'none', width: '28px', height: '28px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b' }}>
                <Plus size={16} />
              </button>
            </div>
          </div>
        </div>

        <div className="right-area" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflowY: 'auto', paddingLeft: '32px', paddingRight: '8px' }}>

          <form id="supplier-comprehensive-form" onSubmit={handleSubmitPipeline} className="workspace-scrollable-form-container">

            {/* ==================== TAB VIEW CONTAINER 1: IDENTITY ==================== */}
            {activeTab === 'identity' && (
              <div className="tab-pane-view-deck anim-fade-in">
                <div className="workspace-data-card">
                  <h3 className="card-group-title">Primary Corporate Registry Parameters</h3>
                  <div className="grid-layout-2-cols-fixed">
                    <div className="input-field-element">
                      <label>Supplier Naming Series *</label>
                      {id ? (
                        <input type="text" value={formData.supplier_code} readOnly className="read-only-locked-field" title="Automatically generated code" />
                      ) : (
                        <select name="naming_series" value={formData.naming_series} onChange={handleInputChange}>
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
                    <div className="input-field-element"><label>Supplier Name *</label><input type="text" name="supplier_name" required value={formData.supplier_name} onChange={handleInputChange} /></div>
                    <div className="input-field-element"><label>Legal Registered Name *</label><input type="text" name="legal_name" required value={formData.legal_name} onChange={handleInputChange} /></div>

                    <div className="input-field-element">
                      <label>Business Profile Type *</label>
                      <select name="supplier_type" value={formData.supplier_type} onChange={handleInputChange}>
                        <option value="Company">Company / Enterprise</option><option value="Individual">Individual Contractor</option>
                      </select>
                    </div>
                    <div className="input-field-element search-field-control-container" ref={supplierGroupDropdownRef}>
                      <label>Procurement Core Group *</label>
                      <input
                        type="text"
                        className="search-as-you-type-input-box"
                        placeholder=" Search supplier groups pool..."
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
                        <div className="dropdown-options-floating-matrix-box">
                          {filteredSupplierGroupOptions.length > 0 ? (
                            filteredSupplierGroupOptions.map(g => (
                              <div key={g.id} className="dropdown-option-row-item" onClick={() => {
                                setFormData(prev => ({ ...prev, supplier_group: g.supplier_group_name }));
                                setSupplierGroupSearchQuery(g.supplier_group_name);
                                setShowSupplierGroupDropdown(false);
                              }}>
                                <div className="title-bold">{g.supplier_group_name}</div>
                              </div>
                            ))
                          ) : (
                            <div className="no-records-matched-row">No matching supplier groups registered in database.</div>
                          )}

                          {(!supplierGroupSearchQuery || !Array.isArray(masterSupplierGroups) || !masterSupplierGroups.some(g => g.supplier_group_name?.toLowerCase() === supplierGroupSearchQuery.toLowerCase())) && (
                            <div className="dropdown-action-option-footer-row" onClick={launchDirectSupplierGroupCreationForm}>
                              ✨ ➕ Create new Supplier Group ↗
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* 🌿 FIXED OPERATIONAL SEGMENT: DYNAMIC SEARCH WITH POP-UP OPTIONS & INLINE SEED CREATION CONTROL */}
                    <div className="input-field-element search-field-control-container" ref={territoryDropdownRef}>
                      <label>Operating Territory Matrix *</label>
                      <input
                        type="text"
                        className="search-as-you-type-input-box"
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
                        <div className="dropdown-options-floating-matrix-box">
                          {filteredTerritoryOptions.length > 0 ? (
                            filteredTerritoryOptions.map(t => (
                              <div key={t.id} className="dropdown-option-row-item" onClick={() => {
                                setFormData(prev => ({ ...prev, territory_id: t.id }));
                                setTerritorySearchQuery(t.territory_name);
                                setShowTerritoryDropdown(false);
                              }}>
                                <div className="title-bold">{t.territory_name}</div>
                              </div>
                            ))
                          ) : (
                            <div className="no-records-matched-row">No matching territories registered in database options.</div>
                          )}

                          {(!territorySearchQuery || !Array.isArray(masterTerritories) || !masterTerritories.some(t => t.territory_name?.toLowerCase() === territorySearchQuery.toLowerCase())) && (
                            <div className="dropdown-action-option-footer-row" onClick={launchDirectTerritoryCreationForm}>
                              ✨ ➕ Create new Territory ↗
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="input-field-element"><label>Supplier Since</label><input type="date" name="supplier_since" value={formData.supplier_since} onChange={handleInputChange} onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }} /></div>
                  </div>
                </div>

                <div className="workspace-data-card">
                  <h3 className="card-group-title">Stakeholder Communications Details</h3>
                  <div className="grid-layout-2-cols-fixed">
                    <div className="input-field-element"><label>Primary Contact Person Full Name *</label><input type="text" name="primary_contact" required value={formData.primary_contact} onChange={handleInputChange} /></div>
                    <div className="input-field-element"><label>Agent Job Title / Designation</label><input type="text" name="designation" value={formData.designation} onChange={handleInputChange} /></div>
                    <div className="input-field-element"><label>Mobile Number (E.164 Standard) *</label><input type="text" name="mobile_number" required value={formData.mobile_number} onChange={handleInputChange} /></div>
                    <div className="input-field-element"><label>Alternative Desk Phone</label><input type="text" name="alt_number" value={formData.alt_number} onChange={handleInputChange} /></div>
                    <div className="input-field-element"><label>Corporate Email Anchor *</label><input type="email" name="email" required value={formData.email} onChange={handleInputChange} /></div>
                    <div className="input-field-element"><label>WhatsApp Business String</label><input type="text" name="whatsapp" value={formData.whatsapp} onChange={handleInputChange} /></div>
                    <div className="input-field-element"><label>Official Website URL</label><input type="url" name="website" value={formData.website} onChange={handleInputChange} /></div>
                    <div className="input-field-element">
                      <label>Preferred Communication Channel</label>
                      <select name="pref_communication" value={formData.pref_communication} onChange={handleInputChange}>
                        <option value="Email">Email</option><option value="Mobile">Mobile Line</option><option value="WhatsApp">WhatsApp</option>
                      </select>
                    </div>
                  </div>

                  {renderCustomFieldsForSection("Core Identity & Contact")}
                </div>
              </div>
            )}

            {/* ==================== TAB VIEW CONTAINER 2: FINANCIALS ==================== */}
            {activeTab === 'financial' && (
              <div className="tab-pane-view-deck anim-fade-in">
                <div className="workspace-data-card">
                  <h3 className="card-group-title">Tax Categorization &amp; Corporate Identity</h3>
                  <div className="grid-layout-2-cols-fixed">
                    <div className="input-field-element"><label>TRN / VAT Identification Number {formData.supplier_type === 'Company' ? '*' : ''}</label><input type="text" name="trn_vat_number" value={formData.trn_vat_number} onChange={handleInputChange} className="monospace-text-font" /></div>
                    <div className="input-field-element"><label>Trade License ID Code</label><input type="text" name="trade_license_no" value={formData.trade_license_no} onChange={handleInputChange} /></div>
                    <div className="input-field-element"><label>Trade License Expiry Date</label><input type="date" name="trade_license_expiry" value={formData.trade_license_expiry} onChange={handleInputChange} onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }} /></div>
                    <div className="input-field-element"><label>Company Registration Index Number</label><input type="text" name="company_reg_no" value={formData.company_reg_no} onChange={handleInputChange} /></div>
                    <div className="input-field-element"><label>Tax Category Model</label><input type="text" name="tax_category" value={formData.tax_category} onChange={handleInputChange} /></div>
                    <div className="input-field-element"><label>Global Customs Handling Code</label><input type="text" name="customs_code" value={formData.customs_code} onChange={handleInputChange} /></div>
                  </div>
                </div>

                <div className="workspace-data-card">
                  <h3 className="card-group-title">Financial Ledger &amp; Settlement Account Matrix</h3>
                  <div className="grid-layout-2-cols-fixed">
                    {/* === START: OPERATING BASE CURRENCY LINK EDIT === */}
                    <div className="input-field-element search-field-control-container" ref={currencyDropdownRef}>
                      <label>Operating Base Currency *</label>
                      <input
                        type="text"
                        className="search-as-you-type-input-box"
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
                        <div className="dropdown-options-floating-matrix-box">
                          {filteredCurrencyOptions.length > 0 ? (
                            filteredCurrencyOptions.map(c => (
                              <div key={c.id} className="dropdown-option-row-item" onClick={() => {
                                setFormData(prev => ({ ...prev, currency: c.currency_name }));
                                setCurrencySearchQuery(c.currency_name);
                                setShowCurrencyDropdown(false);
                              }}>
                                <div className="title-bold">{c.currency_name} {c.symbol ? `(${c.symbol})` : ''}</div>
                              </div>
                            ))
                          ) : (
                            <div className="no-records-matched-row">No matching currencies registered in database.</div>
                          )}

                          {(!currencySearchQuery || !Array.isArray(masterCurrencies) || !masterCurrencies.some(c => c.currency_name?.toLowerCase() === currencySearchQuery.toLowerCase())) && (
                            <div className="dropdown-action-option-footer-row" onClick={launchDirectCurrencyCreationForm}>
                              ✨ ➕ Create new Currency ↗
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                    {/* === END: OPERATING BASE CURRENCY LINK EDIT === */}
                    <div className="input-field-element"><label>Payment Terms Template Mapping</label><input type="text" name="payment_terms" value={formData.payment_terms} onChange={handleInputChange} /></div>
                    <div className="input-field-element"><label>Allowed Credit Days Limit</label><input type="number" name="credit_days" value={formData.credit_days} onChange={handleInputChange} /></div>
                    <div className="input-field-element"><label>Assigned Credit Value Cap Amount</label><input type="number" name="credit_limit" step="0.01" value={formData.credit_limit} onChange={handleInputChange} /></div>
                    <div className="input-field-element"><label>System Auto Payable Account Route</label><input type="text" name="default_payable_account" value={formData.default_payable_account} onChange={handleInputChange} /></div>
                    <div className="input-field-element"><label>Tax Accounting Template Map</label><input type="text" name="tax_template" value={formData.tax_template} onChange={handleInputChange} /></div>
                    <div className="input-field-element">
                      <label>Initial Workflow State *</label>
                      <select name="status" value={formData.status} onChange={handleInputChange}>
                        <option value="Draft">Draft</option><option value="Pending Verification">Pending Verification</option><option value="Pending Approval">Pending Approval</option><option value="Active">Active</option>
                      </select>
                    </div>
                    <div className="input-field-element"><label>IBAN String String</label><input type="text" name="iban" value={formData.iban} onChange={handleInputChange} className="monospace-text-font" /></div>
                    <div className="input-field-element"><label>SWIFT / BIC Code Routing</label><input type="text" name="swift_code" value={formData.swift_code} onChange={handleInputChange} className="monospace-text-font" /></div>
                  </div>
                  <div className="input-field-element mt-3"><label>Comprehensive Bank Settlement Account Specifications</label><textarea name="bank_details" value={formData.bank_details} onChange={handleInputChange} rows={2} /></div>
                </div>

                {renderCustomFieldsForSection("Tax, Ledgers & Banking")}
              </div>
            )}

            {/* ==================== TAB VIEW CONTAINER 3: PROCUREMENT ==================== */}
            {activeTab === 'procurement' && (
              <div className="tab-pane-view-deck anim-fade-in">
                <div className="workspace-data-card">
                  <h3 className="card-group-title">Procurement Routing Rules and Trade Limits</h3>
                  <div className="grid-layout-2-cols-fixed">
                    <div className="input-field-element"><label>Material Purchase Category</label><input type="text" name="purchase_category" value={formData.purchase_category} onChange={handleInputChange} /></div>
                    <div className="input-field-element"><label>Fulfillment Lead Time (Days)</label><input type="number" name="lead_time_days" value={formData.lead_time_days} onChange={handleInputChange} /></div>
                    <div className="input-field-element"><label>Preferred Logistics Delivery Method</label><input type="text" name="pref_delivery_method" value={formData.pref_delivery_method} onChange={handleInputChange} /></div>
                    <div className="input-field-element"><label>Initial Supplier Assessment Rating (0-5)</label><input type="number" name="supplier_rating" step="0.01" value={formData.supplier_rating} onChange={handleInputChange} /></div>
                    <div className="input-field-element"><label>Minimum Order Quantity Threshold (MOQ)</label><input type="number" name="moq" step="0.01" value={formData.moq} onChange={handleInputChange} min={0} /></div>
                    <div className="input-field-element"><label>Global Commerce Incoterms Selection</label><input type="text" name="incoterms" value={formData.incoterms} onChange={handleInputChange} /></div>
                    <div className="input-field-element"><label>Assigned Strategic Buyer Email</label><input type="email" name="assigned_buyer" value={formData.assigned_buyer} onChange={handleInputChange} /></div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', gridColumn: 'span 2', marginTop: '12px' }}>
                      <input type="checkbox" name="is_preferred" id="is_preferred" checked={formData.is_preferred} onChange={handleInputChange} className="field-checkbox" />
                      <label htmlFor="is_preferred" style={{ cursor: 'pointer', fontSize: '13.5px', fontWeight: '600' }}>Flag as Preferred Anchor Vendor</label>
                    </div>
                  </div>
                </div>

                <div className="workspace-data-card" style={{ borderLeft: formData.is_frozen ? '4px solid #dc2626' : '1px solid #e4e7ec' }}>
                  <h3 className="card-group-title" style={{ color: formData.is_frozen ? '#dc2626' : 'inherit' }}>Risk Restrictions and Approvals Overrides</h3>
                  <div className="grid-layout-2-cols-fixed">
                    <div className="input-field-element"><label>Onboarding Approving Executive</label><input type="text" name="approved_by" value={formData.approved_by} onChange={handleInputChange} /></div>
                    <div className="input-field-element"><label>Formal Approval Timestamp Date</label><input type="datetime-local" name="approval_date" value={formData.approval_date} onChange={handleInputChange} onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }} /></div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', gridColumn: 'span 2', marginTop: '12px' }}>
                      <input type="checkbox" name="is_frozen" id="is_frozen" checked={formData.is_frozen} onChange={handleInputChange} className="field-checkbox" />
                      <label htmlFor="is_frozen" style={{ cursor: 'pointer', fontSize: '13.5px', fontWeight: '700', color: formData.is_frozen ? '#dc2626' : '#344054' }}>Enforce Immediate Administrative Suspension</label>
                    </div>
                  </div>
                  {formData.is_frozen && (
                    <div className="input-field-element mt-3"><label style={{ color: '#b91c1c' }}>Suspension Justification Reason Narrative *</label><textarea name="freeze_reason" value={formData.freeze_reason} onChange={handleInputChange} rows={2} className="border-red" /></div>
                  )}
                  <div className="input-field-element mt-3"><label>Internal Procurement Notes Memo</label><textarea name="internal_notes" value={formData.internal_notes} onChange={handleInputChange} rows={2} /></div>
                </div>

                {renderCustomFieldsForSection("Procurement Configurations")}
              </div>
            )}

            {/* ==================== TAB VIEW CONTAINER 4: ADDRESSES & COMPLIANCE ==================== */}
            {activeTab === 'address_compliance' && (
              <div className="tab-pane-view-deck anim-fade-in">
                <div className="workspace-data-card">
                  <h3 className="card-group-title">Dynamic Mapped Office Locations</h3>

                  <div className="search-field-control-container" ref={dropdownRef} style={{ marginBottom: '20px' }}>
                    <label className="search-box-label">Select Address Link Entry Node (Type to search, or open options pool) *</label>
                    <input
                      type="text"
                      className="search-as-you-type-input-box"
                      placeholder="🔍 Search address title or city locations..."
                      value={addressSearchQuery}
                      onFocus={() => setShowAddressDropdown(true)}
                      onChange={(e) => setAddressSearchQuery(e.target.value)}
                    />

                    {showAddressDropdown && (
                      <div className="dropdown-options-floating-matrix-box">
                        {filteredSearchOptions.length > 0 ? (
                          filteredSearchOptions.map(mAddr => (
                            <div key={mAddr.id} className="dropdown-option-row-item" onClick={() => selectExistingAddressRow(mAddr)}>
                              <div className="title-bold">{mAddr.address_title}</div>
                              <div className="sub-details">{mAddr.address_line1}, {mAddr.city}, {mAddr.country}</div>
                            </div>
                          ))
                        ) : (
                          <div className="no-records-matched-row">No matching records registered in data rows.</div>
                        )}
                        <div className="dropdown-action-option-footer-row" onClick={launchDirectAddressCreationForm}>
                          ✨ ➕ Create New Address Node Inline ↗
                        </div>
                      </div>
                    )}
                  </div>

                  {addresses.length === 0 ? (
                    <div className="workspace-empty-grid-notice">No physical address nodes mapped to this onboarding matrix yet. Use the search input box above to generate records layout.</div>
                  ) : (
                    <div className="grid-layout-2-cols-fixed" style={{ gap: '16px' }}>
                      {addresses.map((addr, idx) => (
                        <div key={idx} className="sub-input-matrix-card clean-white-border">
                          <div className="card-inner-removal-header">
                            <h4 className="card-index-header-title">Linked Corporate Address Card #{idx + 1}</h4>
                            <button type="button" onClick={() => setAddresses(prev => prev.filter((_, i) => i !== idx))} className="btn-drop-card-cross">&times;</button>
                          </div>
                          <div className="address-linked-summary-preview-card">
                            <p><strong>Title Identifier:</strong> {addr.address_title}</p>
                            <p><strong>Mapped Site Target Location:</strong> {addr.city} ({addr.country})</p>
                            <div className="input-field-element mt-2">
                              <label>Address Link Usage Role Type *</label>
                              <select value={addr.address_type} onChange={(e) => updateAddressField(idx, 'address_type', e.target.value)}>
                                <option value="Office">Office Hub</option><option value="Billing">Billing Head</option><option value="Shipping">Shipping Dock</option><option value="Warehouse">Warehouse Yard</option>
                              </select>
                            </div>
                          </div>
                          <div className="card-checkbox-toggles-row">
                            <label><input type="checkbox" checked={addr.is_primary_address} onChange={(e) => updateAddressField(idx, 'is_primary_address', e.target.checked)} /> Primary Billing</label>
                            <label><input type="checkbox" checked={addr.is_shipping_address} onChange={(e) => updateAddressField(idx, 'is_shipping_address', e.target.checked)} /> Preferred Shipping</label>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="workspace-data-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f2f4f7', paddingBottom: '12px', marginBottom: '16px' }}>
                    <h3 className="card-group-title" style={{ margin: 0 }}>Compliance Credentials &amp; KYC Verification Registry</h3>
                    <button type="button" onClick={addDocumentRow} className="btn-table-action-add">➕ Add Verification Line</button>
                  </div>
                  {documents.length === 0 ? (
                    <div className="workspace-empty-grid-notice">No verification or KYC license file tracks attached inside dynamic arrays.</div>
                  ) : (
                    <table className="form-nested-input-rows-table">
                      <thead>
                        <tr>
                          <th>Compliance Document Type *</th><th>Identifier Ref Code *</th><th>Validity Expiry Date</th><th>Cloud File Secure URL *</th><th>Audit Status *</th><th>Verified Executive</th><th>Verification Date</th><th style={{ width: '40px', textAlign: 'center' }}>Drop</th>
                        </tr>
                      </thead>
                      <tbody>
                        {documents.map((doc, idx) => (
                          <tr key={idx}>
                            <td>
                              <select value={doc.document_type} onChange={(e) => updateDocumentField(idx, 'document_type', e.target.value)} className="field-select">
                                <option value="Trade License">Trade License</option><option value="VAT Certificate">VAT Certificate</option><option value="KYC Passport">KYC Passport</option><option value="Customs Clearing Code Document">Customs Document</option>
                              </select>
                            </td>
                            <td><input type="text" required value={doc.document_number} onChange={(e) => updateDocumentField(idx, 'document_number', e.target.value)} /></td>
                            <td><input type="date" value={doc.expiry_date} onChange={(e) => updateDocumentField(idx, 'expiry_date', e.target.value)} onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }} /></td>
                            <td>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                <input type="text" required value={doc.attachment_url} onChange={(e) => updateDocumentField(idx, 'attachment_url', e.target.value)} className="monospace-text-font" style={{ flex: 1 }} placeholder="URL or Upload..." />
                                <label style={{ background: '#f1f5f9', border: '1px solid #cbd5e1', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer', fontSize: '12px', fontWeight: 600, color: '#475569', display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' }}>
                                  Upload
                                  <input type="file" style={{ display: 'none' }} accept=".pdf,.png,.jpg,.jpeg" onChange={(e) => {
                                    const file = e.target.files[0];
                                    if (file) {
                                      updateDocumentField(idx, 'attachment_url', '/uploads/' + file.name);
                                    }
                                    e.target.value = '';
                                  }} />
                                </label>
                              </div>
                            </td>
                            <td>
                              <select value={doc.verification_status} onChange={(e) => updateDocumentField(idx, 'verification_status', e.target.value)}>
                                <option value="Pending">Pending</option><option value="Verified">Verified</option><option value="Rejected">Rejected</option>
                              </select>
                            </td>
                            <td><input type="text" value={doc.verified_by} onChange={(e) => updateDocumentField(idx, 'verified_by', e.target.value)} /></td>
                            <td><input type="datetime-local" value={doc.verification_date} onChange={(e) => updateDocumentField(idx, 'verification_date', e.target.value)} onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }} /></td>
                            <td style={{ textAlign: 'center' }}><button type="button" onClick={() => setDocuments(prev => prev.filter((_, i) => i !== idx))} className="btn-nested-row-deletion">&times;</button></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            )}

            {/* ==================== TAB VIEW CONTAINER 5: ACCOUNTING ==================== */}
            {activeTab === 'accounting' && (
              <div className="tab-pane-view-deck anim-fade-in">
                <h2 className="tab-section-header-title">Financial Accounting Mapping</h2>

                <div className="workspace-data-card">
                  <h3 className="card-group-title">Default Payment Terms Template</h3>
                  <div className="form-grid-layout">
                    <div className="input-field-element">
                      <label>Template Reference</label>
                      <div className="search-field-control-container" ref={paymentTermsDropdownRef}>
                        <input
                          type="text"
                          className="search-as-you-type-input-box"
                          placeholder="🔍 Search payment terms templates..."
                          value={paymentTermsSearchQuery}
                          onFocus={() => setShowPaymentTermsDropdown(true)}
                          onChange={(e) => {
                            setPaymentTermsSearchQuery(e.target.value);
                            setShowPaymentTermsDropdown(true);
                            if (e.target.value === "") setFormData(prev => ({ ...prev, payment_terms_template_id: null }));
                          }}
                        />

                        {showPaymentTermsDropdown && (
                          <div className="dropdown-options-floating-matrix-box">
                            {filteredPaymentTermsOptions.length > 0 ? (
                              filteredPaymentTermsOptions.map(t => (
                                <div key={t.id} className="dropdown-option-row-item" onClick={() => {
                                  setFormData(prev => ({ ...prev, payment_terms_template_id: t.id }));
                                  setPaymentTermsSearchQuery(t.template_name);
                                  setShowPaymentTermsDropdown(false);
                                }}>
                                  <div className="title-bold">{t.template_name}</div>
                                </div>
                              ))
                            ) : (
                              <div className="no-records-matched-row">No matching templates registered.</div>
                            )}

                            {(!paymentTermsSearchQuery || !Array.isArray(paymentTermsTemplates) || !paymentTermsTemplates.some(t => t.template_name?.toLowerCase() === paymentTermsSearchQuery.toLowerCase())) && (
                              <div className="dropdown-action-option-footer-row" onClick={launchDirectPaymentTermsCreationForm}>
                                ✨ ➕ Create new Payment Terms Template ↗
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="workspace-data-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f2f4f7', paddingBottom: '12px', marginBottom: '16px' }}>
                    <h3 className="card-group-title" style={{ margin: 0 }}>Default Accounts</h3>
                    <button type="button" onClick={() => setAccounts([...accounts, { company: '', default_account: '', advance_account: '' }])} className="btn-table-action-add">➕ Add Row</button>
                  </div>
                  <p style={{ fontSize: '12px', color: '#6b7280', margin: '0 0 16px 0' }}>Mention if non-standard payable account</p>

                  {accounts.length === 0 ? (
                    <div className="workspace-empty-grid-notice">No default accounts mapped.</div>
                  ) : (
                    <table className="form-nested-input-rows-table">
                      <thead>
                        <tr>
                          <th>Company *</th>
                          <th>Default Account</th>
                          <th>Advance Account</th>
                          <th style={{ width: '40px', textAlign: 'center' }}>Drop</th>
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
                              />
                            </td>
                            <td style={{ textAlign: 'center' }}>
                              <button type="button" onClick={() => setAccounts(prev => prev.filter((_, i) => i !== idx))} className="btn-nested-row-deletion">&times;</button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            )}

            {/* ==================== TAB VIEW CONTAINER 6: SETTINGS ==================== */}
            {activeTab === 'settings' && (
              <div className="tab-pane-view-deck anim-fade-in">
                <h2 className="tab-section-header-title" style={{ display: 'none' }}>Settings</h2>

                <div className="workspace-data-card" style={{ padding: '24px', border: '1px solid #e5e7eb', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', borderBottom: '1px solid #e5e7eb', paddingBottom: '24px', marginBottom: '24px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                      <label style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', fontSize: '13px', color: '#374151', cursor: 'pointer' }}>
                        <input type="checkbox" name="allow_purchase_invoice_without_po" checked={formData.allow_purchase_invoice_without_po} onChange={handleInputChange} style={{ width: '16px', height: '16px', marginTop: '2px', borderRadius: '4px', border: '1px solid #d1d5db', cursor: 'pointer' }} />
                        <span style={{ fontWeight: '600', color: '#4b5563', lineHeight: '1.4' }}>Allow Purchase Invoice Creation Without Purchase<br />Order</span>
                      </label>
                      <label style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', fontSize: '13px', color: '#374151', cursor: 'pointer' }}>
                        <input type="checkbox" name="allow_purchase_invoice_without_pr" checked={formData.allow_purchase_invoice_without_pr} onChange={handleInputChange} style={{ width: '16px', height: '16px', marginTop: '2px', borderRadius: '4px', border: '1px solid #d1d5db', cursor: 'pointer' }} />
                        <span style={{ fontWeight: '600', color: '#4b5563', lineHeight: '1.4' }}>Allow Purchase Invoice Creation Without Purchase<br />Receipt</span>
                      </label>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', paddingLeft: '24px' }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '13px', color: '#374151', cursor: 'pointer' }}>
                        <input type="checkbox" name="is_frozen" checked={formData.is_frozen} onChange={handleInputChange} style={{ width: '16px', height: '16px', borderRadius: '4px', border: '1px solid #d1d5db', cursor: 'pointer' }} />
                        <span style={{ fontWeight: '600', color: '#4b5563' }}>Is Frozen</span>
                      </label>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '13px', color: '#374151', cursor: 'pointer' }}>
                        <input type="checkbox" name="is_disabled" checked={formData.is_disabled} onChange={handleInputChange} style={{ width: '16px', height: '16px', borderRadius: '4px', border: '1px solid #d1d5db', cursor: 'pointer' }} />
                        <span style={{ fontWeight: '600', color: '#4b5563' }}>Disabled</span>
                      </label>
                    </div>
                  </div>

                  <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#374151', margin: '0 0 16px 0' }}>Block Supplier</h3>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '13px', color: '#374151', cursor: 'pointer' }}>
                    <input type="checkbox" name="block_supplier" checked={formData.block_supplier} onChange={handleInputChange} style={{ width: '16px', height: '16px', borderRadius: '4px', border: '1px solid #d1d5db', cursor: 'pointer' }} />
                    <span style={{ fontWeight: '600', color: '#4b5563' }}>Block Supplier</span>
                  </label>
                </div>

                {renderCustomFieldsForSection("Settings")}
              </div>
            )}


            {/* ==================== TAB VIEW CONTAINER 7: CUSTOM FIELDS ==================== */}
            {activeTab === 'custom_fields' && (
              <div className="tab-pane-view-deck anim-fade-in">
                <h2 className="tab-section-header-title">Custom Fields</h2>
                <div className="workspace-data-card" style={{ padding: '24px', border: '1px solid #e5e7eb', borderRadius: '8px' }}>
                  <div className="grid-layout-2-cols-fixed">
                    {customFields.map(cf => {
                      const value = formData.custom_fields?.[cf.fieldname] || '';
                      const setValue = (val) => setFormData(prev => ({ ...prev, custom_fields: { ...prev.custom_fields, [cf.fieldname]: val } }));

                      if (cf.fieldtype === 'Select') {
                        return (
                          <div className="input-field-element" key={cf.fieldname}>
                            <label>{cf.label}</label>
                            <select value={value} onChange={e => setValue(e.target.value)}>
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
                          <div className="input-field-element" key={cf.fieldname} style={{ display: 'flex', alignItems: 'center', paddingTop: '20px' }}>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                              <input type="checkbox" checked={!!value} onChange={e => setValue(e.target.checked)} style={{ width: '16px', height: '16px' }} />
                              <span style={{ fontWeight: 600, color: '#4b5563' }}>{cf.label}</span>
                            </label>
                          </div>
                        );
                      }
                      if (cf.fieldtype === 'Date') {
                        return (
                          <div className="input-field-element" key={cf.fieldname}>
                            <label>{cf.label}</label>
                            <input type="date" value={value} onChange={e => setValue(e.target.value)} onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }} />
                          </div>
                        );
                      }
                      return (
                        <div className="input-field-element" key={cf.fieldname}>
                          <label>{cf.label}</label>
                          <input type="text" value={value} onChange={e => setValue(e.target.value)} />
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

          </form>
        </div>
      </div>

      <CustomizeFormModal
        isOpen={showCustomizeModal}
        onClose={() => setShowCustomizeModal(false)}
        doctype="Supplier"
        defaultSections={SUPPLIER_DEFAULT_SECTIONS}
        onSave={() => fetchCustomFields()}
      />

      {showShareModal && (
        <ShareModal
          onClose={() => setShowShareModal(false)}
          entityId={id || formData.supplier_code}
          entityType="Supplier"
        />
      )}

      {showAddToDoModal && (
        <AddToDoModal
          onClose={() => setShowAddToDoModal(false)}
          entityId={id || formData.supplier_code}
          entityType="Supplier"
          currentAssignee={formData.assigned_buyer}
          onAssign={(newAssignee) => setFormData(prev => ({ ...prev, assigned_buyer: newAssignee }))}
        />
      )}

      <input
        type="file"
        id="global-supplier-upload"
        style={{ display: 'none' }}
        onChange={handleGlobalUpload}
      />
    </div>
  );
}
