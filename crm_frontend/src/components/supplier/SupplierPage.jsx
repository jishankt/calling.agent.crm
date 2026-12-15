import "../../styles/clp-theme.css";
import ToggleSwitch from "../common/ToggleSwitch";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import ClickToCopy from '../common/ClickToCopy';
import { API_BASE_URL } from "../../config";
import GlobalAddressSection from "../common/GlobalAddressSection";
import SearchableSelect from "../common/SearchableSelect";
import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { Settings, Plus, MoreVertical } from "lucide-react";
import CustomizeFormModal from "../CustomizeFormModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import CustomFormField from "../common/CustomFormField";
import DynamicCustomField from "../common/DynamicCustomField";
import { isMatchingSection } from "../../utils/metaEngine";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";
import "./SupplierPage.css";

const SUPPLIER_TABS = [
  { id: 'identity', badge: '01', label: 'Identity & Contact' },
  { id: 'financial', badge: '02', label: 'Tax & Banking' },
  { id: 'procurement', badge: '03', label: 'Procurement' },
  { id: 'address_compliance', badge: '04', label: 'Addresses & Docs' },
  { id: 'accounting', badge: '05', label: 'Accounting' },
  { id: 'settings', badge: '06', label: 'Settings' },
];

export const SUPPLIER_DEFAULT_SECTIONS = [
  {
    key: "identity",
    label: "Identity & Contact",
    tab: "Identity & Contact",
    tab_key: "identity",
    columns: 2,
    fields: [
      { fieldname: "naming_series", label: "Supplier Naming Series", fieldtype: "Select", required: true },
      { fieldname: "supplier_name", label: "Supplier Name", fieldtype: "Data", required: true },
      { fieldname: "legal_name", label: "Legal Registered Name", fieldtype: "Data", required: true },
      { fieldname: "supplier_type", label: "Business Profile Type", fieldtype: "Select", required: true },
      { fieldname: "supplier_group", label: "Procurement Core Group", fieldtype: "Link", required: true },
      { fieldname: "territory", label: "Operating Territory Matrix", fieldtype: "Link", required: true },
      { fieldname: "supplier_since", label: "Supplier Since", fieldtype: "Date" },
      { fieldname: "primary_contact", label: "Primary Contact Person Full Name", fieldtype: "Data", required: true },
      { fieldname: "designation", label: "Agent Job Title / Designation", fieldtype: "Data" },
      { fieldname: "mobile_number", label: "Mobile Number (E.164 Standard)", fieldtype: "Data", required: true },
      { fieldname: "alt_number", label: "Alternative Desk Phone", fieldtype: "Data" },
      { fieldname: "email", label: "Corporate Email Anchor", fieldtype: "Data", required: true },
      { fieldname: "whatsapp", label: "WhatsApp Business String", fieldtype: "Data" },
      { fieldname: "website", label: "Official Website URL", fieldtype: "Data" },
      { fieldname: "pref_communication", label: "Preferred Communication Channel", fieldtype: "Select" },
    ],
  },
  {
    key: "financial",
    label: "Tax & Banking",
    tab: "Tax & Banking",
    tab_key: "financial",
    columns: 2,
    fields: [
      { fieldname: "trn_vat_number", label: "TRN / VAT Identification Number", fieldtype: "Data" },
      { fieldname: "trade_license_no", label: "Trade License ID Code", fieldtype: "Data" },
      { fieldname: "trade_license_expiry", label: "Trade License Expiry Date", fieldtype: "Date" },
      { fieldname: "company_reg_no", label: "Company Registration Index Number", fieldtype: "Data" },
      { fieldname: "tax_category", label: "Tax Category Model", fieldtype: "Data" },
      { fieldname: "customs_code", label: "Global Customs Handling Code", fieldtype: "Data" },
      { fieldname: "currency", label: "Operating Base Currency", fieldtype: "Link", required: true },
      { fieldname: "payment_terms", label: "Payment Terms Template Mapping", fieldtype: "Data" },
      { fieldname: "credit_days", label: "Allowed Credit Days Limit", fieldtype: "Int" },
      { fieldname: "credit_limit", label: "Assigned Credit Value Cap Amount", fieldtype: "Currency" },
      { fieldname: "default_payable_account", label: "System Auto Payable Account Route", fieldtype: "Data" },
      { fieldname: "tax_template", label: "Tax Accounting Template Map", fieldtype: "Data" },
      { fieldname: "status", label: "Initial Workflow State", fieldtype: "Select", required: true },
      { fieldname: "iban", label: "IBAN String", fieldtype: "Data" },
      { fieldname: "swift_code", label: "SWIFT / BIC Code Routing", fieldtype: "Data" },
      { fieldname: "bank_details", label: "Comprehensive Bank Settlement Account Specifications", fieldtype: "Small Text" },
    ],
  },
  {
    key: "procurement",
    label: "Procurement",
    tab: "Procurement",
    tab_key: "procurement",
    columns: 2,
    fields: [
      { fieldname: "purchase_category", label: "Material Purchase Category", fieldtype: "Data" },
      { fieldname: "lead_time_days", label: "Fulfillment Lead Time (Days)", fieldtype: "Int" },
      { fieldname: "pref_delivery_method", label: "Preferred Logistics Delivery Method", fieldtype: "Select" },
      { fieldname: "supplier_rating", label: "Initial Supplier Assessment Rating (0-5)", fieldtype: "Float" },
      { fieldname: "moq", label: "Minimum Order Quantity Threshold (MOQ)", fieldtype: "Float" },
      { fieldname: "incoterms", label: "Global Commerce Incoterms Selection", fieldtype: "Data" },
      { fieldname: "assigned_buyer", label: "Assigned Strategic Buyer Email", fieldtype: "Data" },
      { fieldname: "is_preferred", label: "Flag as Preferred Anchor Vendor", fieldtype: "Check" },
      { fieldname: "approved_by", label: "Onboarding Approving Executive", fieldtype: "Data" },
      { fieldname: "approval_date", label: "Formal Approval Timestamp Date", fieldtype: "Date" },
      { fieldname: "is_frozen", label: "Enforce Immediate Administrative Suspension", fieldtype: "Check" },
      { fieldname: "freeze_reason", label: "Suspension Justification Reason Narrative", fieldtype: "Data", required: true },
      { fieldname: "internal_notes", label: "Internal Procurement Notes Memo", fieldtype: "Small Text" },
    ],
  },
  {
    key: "address_compliance",
    label: "Addresses & Docs",
    tab: "Addresses & Docs",
    tab_key: "address_compliance",
    columns: 1,
    fields: [],
  },
  {
    key: "accounting",
    label: "Accounting",
    tab: "Accounting",
    tab_key: "accounting",
    columns: 2,
    fields: [
      { fieldname: "payment_terms_template", label: "Payment Terms Template", fieldtype: "Link" },
    ],
  },
  {
    key: "settings",
    label: "Settings",
    tab: "Settings",
    tab_key: "settings",
    columns: 2,
    fields: [
      { fieldname: "allow_purchase_invoice_without_po", label: "Allow Purchase Invoice Without Purchase Order", fieldtype: "Check" },
      { fieldname: "allow_purchase_invoice_without_pr", label: "Allow Purchase Invoice Without Purchase Receipt", fieldtype: "Check" },
      { fieldname: "settings_is_frozen", label: "Is Frozen", fieldtype: "Check" },
      { fieldname: "is_disabled", label: "Disabled", fieldtype: "Check" },
      { fieldname: "block_supplier", label: "Block Supplier", fieldtype: "Check" },
    ],
  },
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
  const [discoveredSections, setDiscoveredSections] = useState(null);
  const supplierCustom = useDocTypeCustomization("Supplier");

  const handleOpenCustomize = () => {
    const formEl = document.getElementById("supplier-comprehensive-form");
    if (formEl) {
      const discovered = discoverFormLayoutFromDOM(formEl);
      setDiscoveredSections(discovered);
    }
    setShowCustomizeModal(true);
  };
  const [showMoreOptions, setShowMoreOptions] = useState(false);
  const moreOptionsRef = useRef(null);

  useEffect(() => {
    const handleMoreOutside = (e) => {
      if (moreOptionsRef.current && !moreOptionsRef.current.contains(e.target)) {
        setShowMoreOptions(false);
      }
    };
    document.addEventListener("mousedown", handleMoreOutside);
    return () => document.removeEventListener("mousedown", handleMoreOutside);
  }, []);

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
    currency: '', payment_terms: '', payment_terms_template_id: null, credit_days: 0, credit_limit: "0.00", default_payable_account: '',
    tax_template: '', bank_details: '', iban: '', swift_code: '',
    purchase_category: '', lead_time_days: 0, pref_delivery_method: '', supplier_rating: 5.00, is_preferred: false, moq: 0.00, incoterms: '',
    is_frozen: false, is_disabled: false, block_supplier: false, allow_purchase_invoice_without_po: false, allow_purchase_invoice_without_pr: false, freeze_reason: '', internal_notes: '', approved_by: '', approval_date: '',
    custom_fields: {}
  });

  const [addresses, setAddresses] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [companiesList, setCompaniesList] = useState([]);
  const [paymentTermsTemplates, setPaymentTermsTemplates] = useState([]);
  const [paymentTermsSearchQuery, setPaymentTermsSearchQuery] = useState('');
  const [showPaymentTermsDropdown, setShowPaymentTermsDropdown] = useState(false);
  const paymentTermsDropdownRef = useRef(null);

  const saveSupplierFormSessionState = () => {
    sessionStorage.setItem('supplierModalFormData', JSON.stringify(formData));
    sessionStorage.setItem('supplierModalAddresses', JSON.stringify(addresses));
    sessionStorage.setItem('supplierModalDocuments', JSON.stringify(documents));
    sessionStorage.setItem('supplierModalAccounts', JSON.stringify(accounts));
    sessionStorage.setItem('supplierModalActiveTab', activeTab);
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
    const cachedTab = sessionStorage.getItem('supplierModalActiveTab');

    if (returningFromSubModal && cachedForm) {
      try {
        const parsedForm = JSON.parse(cachedForm);
        setFormData(parsedForm);
        if (cachedAddr) setAddresses(JSON.parse(cachedAddr));
        if (cachedDocs) setDocuments(JSON.parse(cachedDocs));
        if (cachedAccounts) setAccounts(JSON.parse(cachedAccounts));
        if (cachedTab) setActiveTab(cachedTab);
        const newCompany = sessionStorage.getItem('newlyCreatedCompany');
        const newCompanyRowIdxStr = sessionStorage.getItem('newlyCreatedSupplierCompanyRowIndex');
        if (newCompany) {
          const rowIdx = newCompanyRowIdxStr !== null ? parseInt(newCompanyRowIdxStr, 10) : 0;
          setAccounts(prev => {
            const base = Array.isArray(prev) && prev.length > 0
              ? [...prev]
              : [{ company: '', default_account: '', advance_account: '' }];
            if (!isNaN(rowIdx) && base[rowIdx]) {
              base[rowIdx] = { ...base[rowIdx], company: newCompany };
            }
            return base;
          });
          sessionStorage.removeItem('newlyCreatedCompany');
          sessionStorage.removeItem('newlyCreatedSupplierCompanyRowIndex');
        }
      } catch (err) {
        console.error("Error restoring supplier tracking state context parameters:", err);
      } finally {
        sessionStorage.removeItem('navigatingFromSupplierWizard');
        sessionStorage.removeItem('supplierModalFormData');
        sessionStorage.removeItem('supplierModalAddresses');
        sessionStorage.removeItem('supplierModalDocuments');
        sessionStorage.removeItem('supplierModalAccounts');
        sessionStorage.removeItem('supplierModalActiveTab');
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

    const newSupplierGroup = sessionStorage.getItem('newlyCreatedSupplierGroup');
    if (newSupplierGroup) {
      setFormData(prev => ({ ...prev, supplier_group: newSupplierGroup }));
      setSupplierGroupSearchQuery(newSupplierGroup);
      sessionStorage.removeItem('newlyCreatedSupplierGroup');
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
      } catch (e) {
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

          const newlyCreatedPt = sessionStorage.getItem('newlyCreatedPaymentTermsTemplate');
          if (newlyCreatedPt) {
            const createdMatch = dataArray.find(t => t.template_name === newlyCreatedPt || t.name === newlyCreatedPt);
            if (createdMatch) {
              setFormData(prev => ({ ...prev, payment_terms_template_id: createdMatch.id }));
              setPaymentTermsSearchQuery(createdMatch.template_name);
            }
            sessionStorage.removeItem('newlyCreatedPaymentTermsTemplate');
          } else if (formData.payment_terms_template_id) {
            const matched = dataArray.find(t => String(t.id) === String(formData.payment_terms_template_id));
            if (matched) setPaymentTermsSearchQuery(matched.template_name);
          }
        }
      } catch (err) {
        console.error("Failed to sync payment terms templates:", err);
      }
    };

    const fetchCompaniesPool = async () => {
      try {
        const token = localStorage.getItem('access_token') || localStorage.getItem('token');
        const response = await fetch(`${API_BASE_URL}/companies`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (response.ok) {
          const result = await response.json();
          setCompaniesList(Array.isArray(result) ? result : (result.data || []));
        }
      } catch (err) {
        console.error("Failed to fetch companies pool:", err);
      }
    };

    fetchSystemAddressesPool();
    fetchTerritoriesPool();
    fetchSupplierGroupsPool();
    fetchNamingSeriesPool();
    fetchPaymentTermsTemplates();
    fetchCurrenciesPool();
    fetchCompaniesPool();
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
    navigate('/create-payment-terms-template', { state: { returnTo: location.pathname } });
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
    if (e && e.preventDefault) e.preventDefault();
    setErrorMessage('');

    const scrollToError = () => {
      document.querySelector('.supplier-content-area')?.scrollTo({ top: 0, behavior: 'smooth' });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const validation = supplierCustom.validateForm(formData);
    if (!validation.valid) {
      setErrorMessage(validation.error);
      scrollToError();
      return;
    }

    if (formData.supplier_type === 'Company' && (!formData.trn_vat_number || formData.trn_vat_number.trim() === '')) {
      setActiveTab('financial');
      setErrorMessage("Validation Error: TRN / VAT Registry Identification number is strictly mandatory for corporate Company profiles.");
      scrollToError();
      return;
    }

    if (formData.is_frozen && (!formData.freeze_reason || formData.freeze_reason.trim() === '')) {
      setActiveTab('settings');
      setErrorMessage("Validation Error: Suspension Justification Reason Narrative is strictly mandatory when supplier is frozen.");
      scrollToError();
      return;
    }

    if (!formData.supplier_name || !formData.supplier_name.trim()) {
      setActiveTab('identity');
      setErrorMessage("Validation Error: Supplier Name is required.");
      scrollToError();
      return;
    }

    if (!formData.currency || !formData.currency.trim()) {
      setActiveTab('financial');
      setErrorMessage("Validation Error: Operating Base Currency is required (see Tax & Banking tab).");
      scrollToError();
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
        const createdSupName = result.supplier_name || result.name || formData.supplier_name || '';

        if (!targetId) {
          sessionStorage.setItem('itemCreatedSupplier', JSON.stringify(result));
          if (createdSupName) {
            sessionStorage.setItem('newlyCreatedSupplier', createdSupName);
          }
        }

        const returnDest = location.state?.returnTo || location.state?.returnUrl;
        if (returnDest && !targetId) {
          navigate(returnDest, {
            state: {
              ...location.state,
              newSupplierValue: createdSupName
            },
            replace: true
          });
          return;
        }

        const itemReturnUrl = sessionStorage.getItem('itemReturnUrl');

        if (itemReturnUrl && !targetId) {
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

  const tabsList = useMemo(() => {
    return supplierCustom && typeof supplierCustom.getOrderedTabs === 'function'
      ? supplierCustom.getOrderedTabs(SUPPLIER_TABS)
      : SUPPLIER_TABS;
  }, [supplierCustom]);

  // Keep activeTab on a valid visible tab if current tab is hidden
  useEffect(() => {
    if (tabsList && tabsList.length > 0) {
      const isCurrentVisible = tabsList.some(t => t.id === activeTab);
      if (!isCurrentVisible) {
        setActiveTab(tabsList[0].id);
      }
    }
  }, [tabsList, activeTab]);

  const renderCustomFieldsForSection = (secKeyOrLabel) => {
    let fields = [];
    if (supplierCustom && typeof supplierCustom.getSectionCustomFields === 'function') {
      fields = supplierCustom.getSectionCustomFields(secKeyOrLabel);
    }

    if ((!fields || fields.length === 0) && customFields && customFields.length > 0) {
      const targetNorm = String(secKeyOrLabel || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      fields = customFields.filter(f => {
        const fSecNorm = String(f.section || '').toLowerCase().replace(/[^a-z0-9]/g, '');
        return fSecNorm === targetNorm || fSecNorm.includes(targetNorm) || targetNorm.includes(fSecNorm) ||
          isMatchingSection({ key: secKeyOrLabel, label: secKeyOrLabel }, f.section);
      });
    }

    if (!fields || fields.length === 0) return null;

    return fields.map((cf, idx) => {
      const order = supplierCustom && typeof supplierCustom.getFieldOrder === 'function'
        ? supplierCustom.getFieldOrder(cf.fieldname, cf.order || cf.section_order || (100 + idx))
        : (cf.order || cf.section_order || (100 + idx));

      return (
        <DynamicCustomField
          key={cf.fieldname}
          field={{ ...cf, order }}
          value={formData.custom_fields?.[cf.fieldname]}
          onChange={(val) => setFormData(prev => ({
            ...prev,
            custom_fields: { ...prev.custom_fields, [cf.fieldname]: val }
          }))}
          className="pl-field-group"
          labelClassName="pl-field-label"
          inputClassName="pl-input"
          style={{ order }}
        />
      );
    });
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
              onClick={() => {
                const returnDest = location.state?.returnTo || location.state?.returnUrl;
                if (returnDest && !targetId) {
                  navigate(returnDest, { state: location.state, replace: true });
                  return;
                }
                const itemReturnUrl = sessionStorage.getItem('itemReturnUrl');
                if (itemReturnUrl && !targetId) {
                  navigate(itemReturnUrl, { replace: true });
                  return;
                }
                if (targetId) {
                  navigate(`/supplier-details/${targetId}`);
                } else {
                  navigate('/supplier-list');
                }
              }}
              title="Go Back"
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
          <button
            type="button"
            onClick={handleSubmitPipeline}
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

          <div style={{ position: "relative" }} ref={moreOptionsRef} data-has-customize-form="true">
            <button
              type="button"
              className="pl-btn-secondary"
              style={{ width: "32px", height: "32px", padding: 0, display: "flex", alignItems: "center", justifyContent: "center" }}
              onClick={() => setShowMoreOptions((prev) => !prev)}
              title="More Options"
            >
              <MoreVertical size={16} />
            </button>
            {showMoreOptions && (
              <div
                style={{
                  position: "absolute",
                  right: 0,
                  top: "calc(100% + 4px)",
                  background: "var(--clp-card-bg, #ffffff)",
                  border: "1px solid var(--clp-border, #e2e8f0)",
                  borderRadius: "8px",
                  boxShadow: "0 4px 12px rgba(0, 0, 0, 0.12)",
                  zIndex: 100,
                  minWidth: "160px",
                  padding: "4px 0"
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setShowMoreOptions(false);
                    handleOpenCustomize();
                  }}
                  style={{
                    width: "100%",
                    padding: "8px 14px",
                    background: "none",
                    border: "none",
                    textAlign: "left",
                    fontSize: "13px",
                    color: "var(--clp-text-primary, #1e293b)",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px"
                  }}
                >
                  <Settings size={14} color="#64748b" />
                  Customize Form
                </button>
              </div>
            )}
          </div>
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

        <form id="supplier-comprehensive-form" onSubmit={handleSubmitPipeline} noValidate>

          {/* TAB 1: IDENTITY & CONTACT */}
          <div
            className="anim-fade-in"
            data-section="identity"
            data-section-label="Identity & Contact"
            data-section-columns="2"
            style={{
              display: activeTab === 'identity' && (!supplierCustom || !supplierCustom.isSectionHidden('identity')) ? 'block' : 'none',
              order: supplierCustom && typeof supplierCustom.getSectionOrder === 'function' ? supplierCustom.getSectionOrder('identity', 1) : 1
            }}
          >
            <div className="pl-form-container">
              <h3 className="pl-section-title">Primary Corporate Registry Parameters</h3>
              <div className="pl-grid-2">
                <div id="slot-section-identity" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                <CustomFormField
                  fieldname="naming_series"
                  section="identity"
                  customization={supplierCustom}
                  label="Supplier Naming Series"
                  required={true}
                  className="pl-field-group"
                  labelClassName="pl-field-label"
                >
                  {targetId ? (
                    <input
                      type="text"
                      name="naming_series"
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
                </CustomFormField>

                <CustomFormField
                  fieldname="supplier_name"
                  section="identity"
                  customization={supplierCustom}
                  label="Supplier Name"
                  required={true}
                  className="pl-field-group"
                  labelClassName="pl-field-label"
                >
                  <input
                    type="text"
                    name="supplier_name"
                    required
                    value={formData.supplier_name}
                    onChange={handleInputChange}
                    className="pl-input"
                  />
                </CustomFormField>

                <CustomFormField
                  fieldname="legal_name"
                  section="identity"
                  customization={supplierCustom}
                  label="Legal Registered Name"
                  required={true}
                  className="pl-field-group"
                  labelClassName="pl-field-label"
                >
                  <input
                    type="text"
                    name="legal_name"
                    required
                    value={formData.legal_name}
                    onChange={handleInputChange}
                    className="pl-input"
                  />
                </CustomFormField>

                <CustomFormField
                  fieldname="supplier_type"
                  section="identity"
                  customization={supplierCustom}
                  label="Business Profile Type"
                  required={true}
                  className="pl-field-group"
                  labelClassName="pl-field-label"
                >
                  <select
                    name="supplier_type"
                    value={formData.supplier_type}
                    onChange={handleInputChange}
                    className="pl-select"
                  >
                    <option value="Company">Company / Enterprise</option>
                    <option value="Individual">Individual Contractor</option>
                  </select>
                </CustomFormField>

                <CustomFormField
                  fieldname="supplier_group"
                  section="identity"
                  customization={supplierCustom}
                  label="Procurement Core Group"
                  required={true}
                  className="pl-field-group pl-search-dropdown-wrapper"
                  labelClassName="pl-field-label"
                >
                  <div ref={supplierGroupDropdownRef} style={{ width: '100%' }}>
                    <input
                      type="text"
                      name="supplier_group"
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
                </CustomFormField>

                <CustomFormField
                  fieldname="territory"
                  section="identity"
                  customization={supplierCustom}
                  label="Operating Territory Matrix"
                  required={true}
                  className="pl-field-group pl-search-dropdown-wrapper"
                  labelClassName="pl-field-label"
                >
                  <div ref={territoryDropdownRef} style={{ width: '100%' }}>
                    <input
                      type="text"
                      name="territory"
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
                </CustomFormField>

                <CustomFormField
                  fieldname="supplier_since"
                  section="identity"
                  customization={supplierCustom}
                  label="Supplier Since"
                  className="pl-field-group"
                  labelClassName="pl-field-label"
                >
                  <input
                    type="date"
                    name="supplier_since"
                    value={formData.supplier_since}
                    onChange={handleInputChange}
                    onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }}
                    className="pl-input"
                  />
                </CustomFormField>
                {renderCustomFieldsForSection("Primary Corporate Registry Parameters")}
              </div>
            </div>

            <div className="pl-form-container">
              <h3 className="pl-section-title">{getDoctypeAlias('Stakeholder Communications')} Details</h3>
              <div className="pl-grid-2">
                <CustomFormField
                  fieldname="primary_contact"
                  section="identity"
                  customization={supplierCustom}
                  label="Primary Contact Person Full Name"
                  required={true}
                  className="pl-field-group"
                  labelClassName="pl-field-label"
                >
                  <input
                    type="text"
                    name="primary_contact"
                    required
                    value={formData.primary_contact}
                    onChange={handleInputChange}
                    className="pl-input"
                  />
                </CustomFormField>

                <CustomFormField
                  fieldname="designation"
                  section="identity"
                  customization={supplierCustom}
                  label="Agent Job Title / Designation"
                  className="pl-field-group"
                  labelClassName="pl-field-label"
                >
                  <input
                    type="text"
                    name="designation"
                    value={formData.designation}
                    onChange={handleInputChange}
                    className="pl-input"
                  />
                </CustomFormField>

                <CustomFormField
                  fieldname="mobile_number"
                  section="identity"
                  customization={supplierCustom}
                  label="Mobile Number (E.164 Standard)"
                  required={true}
                  className="pl-field-group"
                  labelClassName="pl-field-label"
                >
                  <input
                    type="text"
                    name="mobile_number"
                    required
                    value={formData.mobile_number}
                    onChange={handleInputChange}
                    className="pl-input"
                  />
                </CustomFormField>

                <CustomFormField
                  fieldname="alt_number"
                  section="identity"
                  customization={supplierCustom}
                  label="Alternative Desk Phone"
                  className="pl-field-group"
                  labelClassName="pl-field-label"
                >
                  <input
                    type="text"
                    name="alt_number"
                    value={formData.alt_number}
                    onChange={handleInputChange}
                    className="pl-input"
                  />
                </CustomFormField>

                <CustomFormField
                  fieldname="email"
                  section="identity"
                  customization={supplierCustom}
                  label="Corporate Email Anchor"
                  required={true}
                  className="pl-field-group"
                  labelClassName="pl-field-label"
                >
                  <input
                    type="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleInputChange}
                    className="pl-input"
                  />
                </CustomFormField>

                <CustomFormField
                  fieldname="whatsapp"
                  section="identity"
                  customization={supplierCustom}
                  label="WhatsApp Business String"
                  className="pl-field-group"
                  labelClassName="pl-field-label"
                >
                  <input
                    type="text"
                    name="whatsapp"
                    value={formData.whatsapp}
                    onChange={handleInputChange}
                    className="pl-input"
                  />
                </CustomFormField>

                <CustomFormField
                  fieldname="website"
                  section="identity"
                  customization={supplierCustom}
                  label="Official Website URL"
                  className="pl-field-group"
                  labelClassName="pl-field-label"
                >
                  <input
                    type="url"
                    name="website"
                    value={formData.website}
                    onChange={handleInputChange}
                    className="pl-input"
                  />
                </CustomFormField>

                <CustomFormField
                  fieldname="pref_communication"
                  section="identity"
                  customization={supplierCustom}
                  label="Preferred Communication Channel"
                  className="pl-field-group"
                  labelClassName="pl-field-label"
                >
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
                </CustomFormField>
                {renderCustomFieldsForSection("Stakeholder Communications Details")}
              </div>
            </div>
          </div>



          {/* TAB 2: FINANCIALS */}
          <div
            className="anim-fade-in"
            data-section="financial"
            data-section-label="Tax & Banking"
            data-section-columns="2"
            style={{
              display: activeTab === 'financial' && (!supplierCustom || !supplierCustom.isSectionHidden('financial')) ? 'block' : 'none',
              order: supplierCustom && typeof supplierCustom.getSectionOrder === 'function' ? supplierCustom.getSectionOrder('financial', 2) : 2
            }}
          >
            <div className="pl-form-container">
              <h3 className="pl-section-title">Tax Categorization &amp; Corporate Identity</h3>
              <div className="pl-grid-2">
                <div id="slot-section-financial" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                <CustomFormField
                  fieldname="trn_vat_number"
                  section="financial"
                  customization={supplierCustom}
                  label="TRN / VAT Identification Number"
                  className="pl-field-group"
                  labelClassName="pl-field-label"
                >
                  <input
                    type="text"
                    name="trn_vat_number"
                    value={formData.trn_vat_number}
                    onChange={handleInputChange}
                    className="pl-input monospace-font"
                  />
                </CustomFormField>

                <CustomFormField
                  fieldname="trade_license_no"
                  section="financial"
                  customization={supplierCustom}
                  label="Trade License ID Code"
                  className="pl-field-group"
                  labelClassName="pl-field-label"
                >
                  <input
                    type="text"
                    name="trade_license_no"
                    value={formData.trade_license_no}
                    onChange={handleInputChange}
                    className="pl-input"
                  />
                </CustomFormField>

                <CustomFormField
                  fieldname="trade_license_expiry"
                  section="financial"
                  customization={supplierCustom}
                  label="Trade License Expiry Date"
                  className="pl-field-group"
                  labelClassName="pl-field-label"
                >
                  <input
                    type="date"
                    name="trade_license_expiry"
                    value={formData.trade_license_expiry}
                    onChange={handleInputChange}
                    onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }}
                    className="pl-input"
                  />
                </CustomFormField>

                <CustomFormField
                  fieldname="company_reg_no"
                  section="financial"
                  customization={supplierCustom}
                  label="Company Registration Index Number"
                  className="pl-field-group"
                  labelClassName="pl-field-label"
                >
                  <input
                    type="text"
                    name="company_reg_no"
                    value={formData.company_reg_no}
                    onChange={handleInputChange}
                    className="pl-input"
                  />
                </CustomFormField>

                <CustomFormField
                  fieldname="tax_category"
                  section="financial"
                  customization={supplierCustom}
                  label="Tax Category Model"
                  className="pl-field-group"
                  labelClassName="pl-field-label"
                >
                  <input
                    type="text"
                    name="tax_category"
                    value={formData.tax_category}
                    onChange={handleInputChange}
                    className="pl-input"
                  />
                </CustomFormField>

                <CustomFormField
                  fieldname="customs_code"
                  section="financial"
                  customization={supplierCustom}
                  label="Global Customs Handling Code"
                  className="pl-field-group"
                  labelClassName="pl-field-label"
                >
                  <input
                    type="text"
                    name="customs_code"
                    value={formData.customs_code}
                    onChange={handleInputChange}
                    className="pl-input"
                  />
                </CustomFormField>
              </div>
            </div>

            <div className="pl-form-container">
              <h3 className="pl-section-title">Financial Ledger &amp; Settlement Account Matrix</h3>
              <div className="pl-grid-2">
                <CustomFormField
                  fieldname="currency"
                  section="financial"
                  customization={supplierCustom}
                  label="Operating Base Currency"
                  required={true}
                  className="pl-field-group pl-search-dropdown-wrapper"
                  labelClassName="pl-field-label"
                >
                  <div ref={currencyDropdownRef} style={{ width: '100%' }}>
                    <input
                      type="text"
                      name="currency"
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
                </CustomFormField>

                <CustomFormField
                  fieldname="payment_terms"
                  section="financial"
                  customization={supplierCustom}
                  label="Payment Terms Template Mapping"
                  className="pl-field-group"
                  labelClassName="pl-field-label"
                >
                  <input
                    type="text"
                    name="payment_terms"
                    value={formData.payment_terms}
                    onChange={handleInputChange}
                    className="pl-input"
                  />
                </CustomFormField>

                <CustomFormField
                  fieldname="credit_days"
                  section="financial"
                  customization={supplierCustom}
                  label="Allowed Credit Days Limit"
                  className="pl-field-group"
                  labelClassName="pl-field-label"
                >
                  <input
                    type="number"
                    name="credit_days"
                    value={formData.credit_days}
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
                    className="pl-input"
                  />
                </CustomFormField>

                <CustomFormField
                  fieldname="credit_limit"
                  section="financial"
                  customization={supplierCustom}
                  label="Assigned Credit Value Cap Amount"
                  className="pl-field-group"
                  labelClassName="pl-field-label"
                >
                  <input
                    type="number"
                    name="credit_limit"
                    step="0.01"
                    style={{ textAlign: "right" }}
                    value={formData.credit_limit}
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
                    className="pl-input"
                  />
                </CustomFormField>

                <CustomFormField
                  fieldname="default_payable_account"
                  section="financial"
                  customization={supplierCustom}
                  label="System Auto Payable Account Route"
                  className="pl-field-group"
                  labelClassName="pl-field-label"
                >
                  <input
                    type="text"
                    name="default_payable_account"
                    value={formData.default_payable_account}
                    onChange={handleInputChange}
                    className="pl-input"
                  />
                </CustomFormField>

                <CustomFormField
                  fieldname="tax_template"
                  section="financial"
                  customization={supplierCustom}
                  label="Tax Accounting Template Map"
                  className="pl-field-group"
                  labelClassName="pl-field-label"
                >
                  <input
                    type="text"
                    name="tax_template"
                    value={formData.tax_template}
                    onChange={handleInputChange}
                    className="pl-input"
                  />
                </CustomFormField>

                <CustomFormField
                  fieldname="status"
                  section="financial"
                  customization={supplierCustom}
                  label="Initial Workflow State"
                  required={true}
                  className="pl-field-group"
                  labelClassName="pl-field-label"
                >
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
                </CustomFormField>

                <CustomFormField
                  fieldname="iban"
                  section="financial"
                  customization={supplierCustom}
                  label="IBAN String"
                  className="pl-field-group"
                  labelClassName="pl-field-label"
                >
                  <input
                    type="text"
                    name="iban"
                    value={formData.iban}
                    onChange={handleInputChange}
                    className="pl-input monospace-font"
                  />
                </CustomFormField>

                <CustomFormField
                  fieldname="swift_code"
                  section="financial"
                  customization={supplierCustom}
                  label="SWIFT / BIC Code Routing"
                  className="pl-field-group"
                  labelClassName="pl-field-label"
                >
                  <input
                    type="text"
                    name="swift_code"
                    value={formData.swift_code}
                    onChange={handleInputChange}
                    className="pl-input monospace-font"
                  />
                </CustomFormField>
                {renderCustomFieldsForSection("financial")}
              </div>

              <CustomFormField
                fieldname="bank_details"
                section="financial"
                customization={supplierCustom}
                label="Comprehensive Bank Settlement Account Specifications"
                className="pl-field-group"
                labelClassName="pl-field-label"
                style={{ marginTop: '14px' }}
              >
                <textarea
                  name="bank_details"
                  value={formData.bank_details}
                  onChange={handleInputChange}
                  rows={2}
                  className="pl-textarea"
                />
              </CustomFormField>
            </div>
          </div>



          {/* TAB 3: PROCUREMENT */}
          <div
            className="anim-fade-in"
            data-section="procurement"
            data-section-label="Procurement"
            data-section-columns="2"
            style={{
              display: activeTab === 'procurement' && (!supplierCustom || !supplierCustom.isSectionHidden('procurement')) ? 'block' : 'none',
              order: supplierCustom && typeof supplierCustom.getSectionOrder === 'function' ? supplierCustom.getSectionOrder('procurement', 3) : 3
            }}
          >
            <div className="pl-form-container">
              <h3 className="pl-section-title">Procurement Routing Rules and Trade Limits</h3>
              <div className="pl-grid-2">
                <div id="slot-section-procurement" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                <CustomFormField
                  fieldname="purchase_category"
                  section="procurement"
                  customization={supplierCustom}
                  label="Material Purchase Category"
                  className="pl-field-group"
                  labelClassName="pl-field-label"
                >
                  <input
                    type="text"
                    name="purchase_category"
                    value={formData.purchase_category}
                    onChange={handleInputChange}
                    className="pl-input"
                  />
                </CustomFormField>

                <CustomFormField
                  fieldname="lead_time_days"
                  section="procurement"
                  customization={supplierCustom}
                  label="Fulfillment Lead Time (Days)"
                  className="pl-field-group"
                  labelClassName="pl-field-label"
                >
                  <input
                    type="number"
                    name="lead_time_days"
                    value={formData.lead_time_days}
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
                    className="pl-input"
                  />
                </CustomFormField>

                <CustomFormField
                  fieldname="pref_delivery_method"
                  section="procurement"
                  customization={supplierCustom}
                  label="Preferred Logistics Delivery Method"
                  className="pl-field-group"
                  labelClassName="pl-field-label"
                >
                  <input
                    type="text"
                    name="pref_delivery_method"
                    value={formData.pref_delivery_method}
                    onChange={handleInputChange}
                    className="pl-input"
                  />
                </CustomFormField>

                <CustomFormField
                  fieldname="supplier_rating"
                  section="procurement"
                  customization={supplierCustom}
                  label="Initial Supplier Assessment Rating (0-5)"
                  className="pl-field-group"
                  labelClassName="pl-field-label"
                >
                  <input
                    type="number"
                    name="supplier_rating"
                    step="0.01"
                    value={formData.supplier_rating}
                    onFocus={() => {
                      if (formData.supplier_rating !== '' && Number(formData.supplier_rating) === 0) {
                        setFormData(prev => ({ ...prev, supplier_rating: '' }));
                      }
                    }}
                    onBlur={() => {
                      if (formData.supplier_rating === '' || formData.supplier_rating === null || formData.supplier_rating === undefined) {
                        setFormData(prev => ({ ...prev, supplier_rating: 0 }));
                      }
                    }}
                    onChange={handleInputChange}
                    className="pl-input"
                  />
                </CustomFormField>

                <CustomFormField
                  fieldname="moq"
                  section="procurement"
                  customization={supplierCustom}
                  label="Minimum Order Quantity Threshold (MOQ)"
                  className="pl-field-group"
                  labelClassName="pl-field-label"
                >
                  <input
                    type="number"
                    name="moq"
                    step="0.01"
                    value={formData.moq}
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
                    min={0}
                    className="pl-input"
                  />
                </CustomFormField>

                <CustomFormField
                  fieldname="incoterms"
                  section="procurement"
                  customization={supplierCustom}
                  label="Global Commerce Incoterms Selection"
                  className="pl-field-group"
                  labelClassName="pl-field-label"
                >
                  <input
                    type="text"
                    name="incoterms"
                    value={formData.incoterms}
                    onChange={handleInputChange}
                    className="pl-input"
                  />
                </CustomFormField>

                <CustomFormField
                  fieldname="assigned_buyer"
                  section="procurement"
                  customization={supplierCustom}
                  label="Assigned Strategic Buyer Email"
                  className="pl-field-group"
                  labelClassName="pl-field-label"
                >
                  <input
                    type="email"
                    name="assigned_buyer"
                    value={formData.assigned_buyer}
                    onChange={handleInputChange}
                    className="pl-input"
                  />
                </CustomFormField>

                <CustomFormField
                  fieldname="is_preferred"
                  section="procurement"
                  customization={supplierCustom}
                  label="Flag as Preferred Anchor Vendor"
                  showLabel={false}
                  className="pl-field-group"
                  style={{ gridColumn: 'span 2', marginTop: '4px' }}
                >
                  <ToggleSwitch
                    name="is_preferred"
                    id="is_preferred"
                    checked={formData.is_preferred}
                    onChange={handleInputChange}
                    label="Flag as Preferred Anchor Vendor"
                  />
                </CustomFormField>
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
                <CustomFormField
                  fieldname="approved_by"
                  section="procurement"
                  customization={supplierCustom}
                  label="Onboarding Approving Executive"
                  className="pl-field-group"
                  labelClassName="pl-field-label"
                >
                  <input
                    type="text"
                    name="approved_by"
                    value={formData.approved_by}
                    onChange={handleInputChange}
                    className="pl-input"
                  />
                </CustomFormField>

                <CustomFormField
                  fieldname="approval_date"
                  section="procurement"
                  customization={supplierCustom}
                  label="Formal Approval Timestamp Date"
                  className="pl-field-group"
                  labelClassName="pl-field-label"
                >
                  <input
                    type="datetime-local"
                    name="approval_date"
                    value={formData.approval_date}
                    onChange={handleInputChange}
                    onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }}
                    className="pl-input"
                  />
                </CustomFormField>

                <CustomFormField
                  fieldname="is_frozen"
                  section="procurement"
                  customization={supplierCustom}
                  label="Enforce Immediate Administrative Suspension"
                  showLabel={false}
                  className="pl-field-group"
                  style={{ gridColumn: 'span 2', marginTop: '4px' }}
                >
                  <ToggleSwitch
                    name="is_frozen"
                    id="is_frozen"
                    checked={formData.is_frozen}
                    onChange={handleInputChange}
                    label="Enforce Immediate Administrative Suspension"
                    labelStyle={{ color: formData.is_frozen ? '#ef4444' : 'inherit', fontWeight: '600' }}
                  />
                </CustomFormField>
                {renderCustomFieldsForSection("procurement")}
              </div>

              {formData.is_frozen && (
                <CustomFormField
                  fieldname="freeze_reason"
                  section="procurement"
                  customization={supplierCustom}
                  label="Suspension Justification Reason Narrative"
                  required={true}
                  className="pl-field-group"
                  labelClassName="pl-field-label"
                  style={{ marginTop: '14px' }}
                >
                  <textarea
                    name="freeze_reason"
                    value={formData.freeze_reason}
                    onChange={handleInputChange}
                    rows={2}
                    className="pl-textarea"
                    style={{ borderColor: '#ef4444' }}
                    required
                  />
                </CustomFormField>
              )}

              <CustomFormField
                fieldname="internal_notes"
                section="procurement"
                customization={supplierCustom}
                label="Internal Procurement Notes Memo"
                className="pl-field-group"
                labelClassName="pl-field-label"
                style={{ marginTop: '14px' }}
              >
                <textarea
                  name="internal_notes"
                  value={formData.internal_notes}
                  onChange={handleInputChange}
                  rows={2}
                  className="pl-textarea"
                />
              </CustomFormField>
            </div>
          </div>



          {/* TAB 4: ADDRESSES & COMPLIANCE */}
          <div
            className="anim-fade-in"
            data-section="address_compliance"
            data-section-label="Addresses & Docs"
            data-section-columns="1"
            style={{
              display: activeTab === 'address_compliance' && (!supplierCustom || !supplierCustom.isSectionHidden('address_compliance')) ? 'block' : 'none',
              order: supplierCustom && typeof supplierCustom.getSectionOrder === 'function' ? supplierCustom.getSectionOrder('address_compliance', 4) : 4
            }}
          >
            <div id="slot-section-address_compliance" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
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
              <div className="pl-grid-2" style={{ marginTop: '14px' }}>
                {renderCustomFieldsForSection("address_compliance")}
              </div>
            </div>
          </div>



          {/* TAB 5: ACCOUNTING */}
          <div
            className="anim-fade-in"
            data-section="accounting"
            data-section-label="Accounting"
            data-section-columns="2"
            style={{
              display: activeTab === 'accounting' && (!supplierCustom || !supplierCustom.isSectionHidden('accounting')) ? 'block' : 'none',
              order: supplierCustom && typeof supplierCustom.getSectionOrder === 'function' ? supplierCustom.getSectionOrder('accounting', 5) : 5
            }}
          >
            <div className="pl-form-container">
              <h3 className="pl-section-title">Default Payment Terms Template</h3>
              <div className="pl-grid-2">
                <div id="slot-section-accounting" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                <CustomFormField
                  fieldname="payment_terms_template"
                  section="accounting"
                  customization={supplierCustom}
                  label="Payment Terms Template"
                  className="pl-field-group pl-search-dropdown-wrapper"
                  labelClassName="pl-field-label"
                >
                  <div ref={paymentTermsDropdownRef} style={{ width: '100%' }}>
                    <input
                      type="text"
                      name="payment_terms_template"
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
                </CustomFormField>
                {renderCustomFieldsForSection("accounting")}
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
                <div className="pl-table-wrapper" style={{ overflow: 'visible' }}>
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
                            <SearchableSelect
                              className="pl-table-input"
                              value={acc.company || ''}
                              onChange={(val) => {
                                const newAccs = [...accounts];
                                newAccs[idx] = { ...newAccs[idx], company: val };
                                setAccounts(newAccs);
                              }}
                              options={companiesList.map(c => ({
                                value: c.company_name || c.name,
                                label: c.company_name || c.name
                              }))}
                              placeholder="Select Company..."
                              createNewText="+ Create New Company"
                              onCreateNew={() => {
                                saveSupplierFormSessionState();
                                sessionStorage.setItem('newlyCreatedSupplierCompanyRowIndex', String(idx));
                                navigate('/companies/new', {
                                  state: { returnUrl: location.pathname + (location.search || '') }
                                });
                              }}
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



          {/* TAB 6: SETTINGS */}
          <div
            className="anim-fade-in"
            data-section="settings"
            data-section-label="Settings"
            data-section-columns="2"
            style={{
              display: activeTab === 'settings' && (!supplierCustom || !supplierCustom.isSectionHidden('settings')) ? 'block' : 'none',
              order: supplierCustom && typeof supplierCustom.getSectionOrder === 'function' ? supplierCustom.getSectionOrder('settings', 6) : 6
            }}
          >
            <div className="pl-form-container">
              <h3 className="pl-section-title">Operational Settings</h3>
              <div id="slot-section-settings" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
              <div className="pl-grid-2" style={{ borderBottom: '1px solid var(--pl-card-border)', paddingBottom: '16px', marginBottom: '16px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <CustomFormField
                    fieldname="allow_purchase_invoice_without_po"
                    section="settings"
                    customization={supplierCustom}
                    label="Allow Purchase Invoice Without Purchase Order"
                    showLabel={false}
                  >
                    <ToggleSwitch
                      name="allow_purchase_invoice_without_po"
                      checked={formData.allow_purchase_invoice_without_po}
                      onChange={handleInputChange}
                      label="Allow Purchase Invoice Creation Without Purchase Order"
                    />
                  </CustomFormField>

                  <CustomFormField
                    fieldname="allow_purchase_invoice_without_pr"
                    section="settings"
                    customization={supplierCustom}
                    label="Allow Purchase Invoice Without Purchase Receipt"
                    showLabel={false}
                  >
                    <ToggleSwitch
                      name="allow_purchase_invoice_without_pr"
                      checked={formData.allow_purchase_invoice_without_pr}
                      onChange={handleInputChange}
                      label="Allow Purchase Invoice Creation Without Purchase Receipt"
                    />
                  </CustomFormField>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <CustomFormField
                    fieldname="settings_is_frozen"
                    section="settings"
                    customization={supplierCustom}
                    label="Is Frozen"
                    showLabel={false}
                  >
                    <ToggleSwitch
                      name="is_frozen"
                      checked={formData.is_frozen}
                      onChange={handleInputChange}
                      label="Is Frozen"
                    />
                  </CustomFormField>

                  <CustomFormField
                    fieldname="is_disabled"
                    section="settings"
                    customization={supplierCustom}
                    label="Disabled"
                    showLabel={false}
                  >
                    <ToggleSwitch
                      name="is_disabled"
                      checked={formData.is_disabled}
                      onChange={handleInputChange}
                      label="Disabled"
                    />
                  </CustomFormField>
                  {renderCustomFieldsForSection("settings")}
                </div>
              </div>

              <h3 className="pl-section-title" style={{ margin: '0 0 10px 0' }}>Block Supplier</h3>
              <CustomFormField
                fieldname="block_supplier"
                section="settings"
                customization={supplierCustom}
                label="Block Supplier"
                showLabel={false}
              >
                <ToggleSwitch
                  name="block_supplier"
                  checked={formData.block_supplier}
                  onChange={handleInputChange}
                  label="Block Supplier"
                />
              </CustomFormField>
            </div>
          </div>



          {/* DYNAMIC USER-DEFINED CUSTOM SECTIONS */}
          {supplierCustom?.getCustomSections?.()?.map((cSec, idx) => {
            if (cSec.hidden) return null;
            const activeTabObj = tabsList.find(t => t.id === activeTab);
            const isCurrentActive =
              activeTab === cSec.key ||
              activeTab === cSec.id ||
              Boolean(supplierCustom?.doesSectionBelongToTab?.(cSec, activeTabObj || activeTab));
            const numCols = cSec.columns || 2;
            const fields = cSec.fields || [];
            return (
              <div
                key={cSec.key || idx}
                className="anim-fade-in"
                data-section={cSec.key}
                data-section-label={cSec.label}
                data-custom-section="true"
                style={{
                  display: isCurrentActive ? 'block' : 'none',
                  order: supplierCustom.getSectionOrder ? supplierCustom.getSectionOrder(cSec.key, 10 + idx) : 10 + idx
                }}
              >
                <div className="pl-form-container">
                  <h3 className="pl-section-title">{cSec.label}</h3>
                  <div id={`slot-section-${cSec.key}`} className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                  <div className={`pl-grid-${numCols}`} style={{ display: 'grid', gridTemplateColumns: `repeat(${numCols}, 1fr)`, gap: '16px' }}>
                    {fields.map((f) => {
                      const fieldVal = formData.custom_fields?.[f.fieldname] ?? formData[f.fieldname] ?? '';
                      return (
                        <DynamicCustomField
                          key={f.fieldname}
                          field={f}
                          value={fieldVal}
                          onChange={(val) => {
                            setFormData(prev => ({
                              ...prev,
                              custom_fields: { ...prev.custom_fields, [f.fieldname]: val }
                            }));
                          }}
                          className="pl-field-group"
                          labelClassName="pl-field-label"
                          inputClassName="pl-input"
                        />
                      );
                    })}
                    {renderCustomFieldsForSection(cSec.key)}
                  </div>
                </div>
              </div>
            );
          })}

        </form>
      </div>

      <CustomizeFormModal
        isOpen={showCustomizeModal}
        onClose={() => setShowCustomizeModal(false)}
        doctype="Supplier"
        defaultSections={discoveredSections}
        onSave={() => {
          fetchCustomFields();
          if (supplierCustom && typeof supplierCustom.refresh === 'function') {
            supplierCustom.refresh();
          }
        }}
      />
    </div>
  );
}