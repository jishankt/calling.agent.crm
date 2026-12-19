import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL, MEDIA_URL } from "../../config";
import { listTransactionTerritories, mergeSavedTerritory } from "../../services/territoryService";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import GlobalAddressSection from "../common/GlobalAddressSection";
import AccountModal from '../accounts/AccountModal';
import PaymentTermModal from '../modeOfPayment/PaymentTermModal';
import ItemModal from '../item/ItemModal';
import ItemTableModal from '../item/ItemTableModal';
import ItemTable from '../item/ItemTable';
import { numberToWords } from '../../utils/numberToWords';
import UOMModal from '../uom/UOMModal';
import NewMarketSegmentPage from '../marketSegments/NewMarketSegmentPage';
import RecordSidebar from '../common/RecordSidebar';
import ClickToCopy from '../common/ClickToCopy';
import CustomizeFormModal from '../CustomizeFormModal';
import PaymentScheduleTable from "../payment/PaymentScheduleTable";
import { calculateDueDate, generateScheduleFromTemplate } from '../../utils/paymentTermsHelper';
import SalesTaxTable, { fetchAndApplyTaxTemplate } from '../salestaxtable/SalesTaxTable';
import TermsandCondition from "../Terms/TermsandCondition";
import { useCompanyCurrency } from '../../hooks/useCompanyCurrency';
import { getExchangeRate } from "../../services/exchangeRateService";
import { getShippingRuleLookup as getShippingRules } from "../../services/shippingRuleService";
import { getIncotermLookup as getIncoterms } from "../../services/incotermService";
import SearchableSelect from '../common/SearchableSelect';
import { useDocTypeCustomization } from '../../hooks/useDocTypeCustomization';
import DynamicCustomField from '../common/DynamicCustomField';
import { discoverFormLayoutFromDOM } from '../../utils/globalLayoutDiscovery';
import PermissionGuard from '../PermissionGuard';
import WhatsAppChatWidget from '../whatsapp/WhatsAppChatWidget';
import ConnectionsSection from '../common/ConnectionsSection';

import {
  FileText, Check, ChevronDown, ChevronRight, ChevronLeft, User, DollarSign,
  TrendingUp, MapPin, Copy, Plus, MoreVertical, Settings, Printer,
  Share2, ArrowLeft, Building, CreditCard, Layers, Shield, Calendar,
  RefreshCw, Info, AlertCircle, ShoppingCart, Percent, Sparkles, Link as LinkIcon,
  Package, Receipt, Coins, Trash2, Edit3, Mail, Phone, X, MessageCircle
} from 'lucide-react';

const DEFAULT_COUNTRY_CODES = [
  "+971", "+91", "+1", "+44", "+966", "+974", "+968", "+965", "+973",
  "+61", "+65", "+60", "+49", "+33", "+39", "+34", "+31",
  "+64", "+27", "+94", "+92", "+880", "+977", "+960"
];

/* ── SUB-COMPONENT: SEARCHABLE COUNTRY CODE SELECTOR ── */
function SearchableCountryCodeDropdown({ options = [], value, onChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredOptions = (options || []).filter(opt =>
    opt && opt.toString().toLowerCase().includes((searchTerm || '').toLowerCase())
  );

  return (
    <div ref={dropdownRef} style={{ position: 'relative', width: '80px', height: '38px', flexShrink: 0 }}>
      <div className="country-code-trigger" onClick={() => setIsOpen(!isOpen)}>
        {value || '+971'}
      </div>
      {isOpen && (
        <div className="country-code-menu">
          <input
            type="text"
            placeholder="Search code..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onClick={(e) => e.stopPropagation()}
            className="country-code-search-input"
            autoFocus
          />
          {filteredOptions.length > 0 ? (
            filteredOptions.map((code) => (
              <div
                key={code}
                className="country-code-item"
                onClick={() => {
                  onChange(code);
                  setIsOpen(false);
                  setSearchTerm('');
                }}
              >
                {code}
              </div>
            ))
          ) : (
            <div style={{ padding: '8px', fontSize: '11px', color: 'var(--clp-text-muted, #718096)' }}>No match</div>
          )}
        </div>
      )}
    </div>
  );
}

const DEFAULT_CURRENCY_CODES = ["INR", "USD", "EUR", "GBP", "AED", "SAR", "QAR", "OMR", "KWD", "BHD", "JPY", "AUD", "CAD", "SGD", "CNY"];

/* ── SUB-COMPONENT: SEARCHABLE CURRENCY SELECTOR (MATCHES OPPORTUNITY DESIGN) ── */
function SearchableCurrencyDropdown({ options = [], value, onChange, disabled = false }) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const normalizedOptions = Array.isArray(options)
    ? options.map(c => typeof c === 'string' ? c : (c.currency_name || c.name || '')).filter(Boolean)
    : [];

  const allCurrencies = Array.from(new Set([...normalizedOptions, ...DEFAULT_CURRENCY_CODES]));

  const filteredOptions = allCurrencies.filter(opt =>
    opt && opt.toString().toLowerCase().includes((searchTerm || '').toLowerCase())
  );

  return (
    <div ref={dropdownRef} style={{ position: 'relative', width: '100%', height: '32px', flexShrink: 0 }}>
      <div
        className={`currency-dropdown-trigger ${disabled ? 'disabled' : ''}`}
        onClick={() => !disabled && setIsOpen(!isOpen)}
        style={disabled ? { opacity: 0.7, cursor: 'not-allowed', background: 'var(--clp-input-bg, var(--lp-bg-input, #0D131A))' } : {}}
      >
        <span>{value || 'INR'}</span>
        <ChevronDown size={14} style={{ opacity: 0.7 }} />
      </div>
      {isOpen && !disabled && (
        <div className="currency-dropdown-menu">
          <input
            type="text"
            placeholder="Search currency..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onClick={(e) => e.stopPropagation()}
            className="currency-dropdown-search-input"
            autoFocus
          />
          {filteredOptions.length > 0 ? (
            filteredOptions.map((curr) => (
              <div
                key={curr}
                className={`currency-dropdown-item ${curr === value ? 'is-selected' : ''}`}
                onClick={() => {
                  onChange(curr);
                  setIsOpen(false);
                  setSearchTerm('');
                }}
              >
                <span>{curr}</span>
              </div>
            ))
          ) : (
            <div style={{ padding: '8px 10px', fontSize: '11px', color: 'var(--clp-text-muted)' }}>No match</div>
          )}
        </div>
      )}
    </div>
  );
}

const SectionHeader = ({ number, title }) => (
  <div className="section-title-wrapper" style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
    <div className="clp-section-number-badge" style={{
      width: '24px', height: '24px', borderRadius: '6px',
      background: 'rgba(16, 185, 129, 0.15)', color: 'var(--lp-accent-primary, #10b981)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: '11px', fontWeight: 700
    }}>
      {number}
    </div>
    <h3 className="section-title" style={{ fontSize: '14px', fontWeight: 700, margin: 0, color: 'var(--lp-text-primary, #ffffff)' }}>
      {title}
    </h3>
  </div>
);

const QuotationDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const companyCurrency = useCompanyCurrency();

  const [isQuotationIdCopied, setIsQuotationIdCopied] = useState(false);

  // ---------- Tab State ----------
  const [activeTab, setActiveTab] = useState('Details');

  // ---------- Tab 1 (Quotation Details) Section Cards Expand / Collapse State ----------
  const [expandedBoxes, setExpandedBoxes] = useState({
    main_info: true,
    currency_price: true,
    items: true,
    taxes: true,
    totals: true,
  });

  const toggleBox = (boxKey) => {
    setExpandedBoxes(prev => ({
      ...prev,
      [boxKey]: !prev[boxKey]
    }));
  };

  // ---------- Live Summary Accordion State (Single-expand mode: only one open at a time) ----------
  const [openSummarySections, setOpenSummarySections] = useState({
    financial: false,
    details: true,
    items: false,
    addresses_terms: false,
    more_info: false
  });

  const toggleSummarySection = (secKey) => {
    setOpenSummarySections(prev => {
      const isCurrentlyOpen = !!prev[secKey];
      // Close all sections, and if the clicked one was closed, open only that one
      return {
        financial: false,
        details: false,
        items: false,
        addresses_terms: false,
        more_info: false,
        [secKey]: !isCurrentlyOpen
      };
    });
  };

  // ---------- Quotation To & Party ----------
  const [quotationTo, setQuotationTo] = useState('Customer');
  const [partyList, setPartyList] = useState([]);
  const [selectedParty, setSelectedParty] = useState('');
  const [showPartyMenu, setShowPartyMenu] = useState(false);
  const [partySearch, setPartySearch] = useState('');
  const [showCustomerModal, setShowCustomerModal] = useState(false);
  const [showLeadModal, setShowLeadModal] = useState(false);
  const [showMoreOptions, setShowMoreOptions] = useState(false);
  const [attachments, setAttachments] = useState([]);
  const [showAttachments, setShowAttachments] = useState(false);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [discoveredSections, setDiscoveredSections] = useState([]);
  const [salesOrderCount, setSalesOrderCount] = useState(0);
  const [estimationCount, setEstimationCount] = useState(0);
  const [customerCount, setCustomerCount] = useState(0);

  const handleOpenCustomize = () => {
    const formEl = document.getElementById('quotation-form') || document.querySelector('.quotation-detail-page') || document.querySelector('form');
    if (formEl) {
      const discovered = discoverFormLayoutFromDOM(formEl);
      setDiscoveredSections(discovered);
    }
    setShowCustomizeModal(true);
  };
  const moreOptionsRef = React.useRef(null);



  const [isSmallScreen, setIsSmallScreen] = useState(() => (typeof window !== 'undefined' ? window.innerWidth <= 429 : false));

  useEffect(() => {
    const handleResize = () => {
      setIsSmallScreen(window.innerWidth <= 429);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (moreOptionsRef.current && !moreOptionsRef.current.contains(e.target)) {
        setShowMoreOptions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // ---------- Currency & Price List ----------
  const [currencyList, setCurrencyList] = useState([]);
  const [showCurrencyMenu, setShowCurrencyMenu] = useState(false);
  const [currencySearch, setCurrencySearch] = useState('');
  // ---------- Addresses ----------
  const [addresses, setAddresses] = useState([]);
  const [addressSearchQuery, setAddressSearchQuery] = useState('');
  const [showAddressDropdown, setShowAddressDropdown] = useState(false);
  const [addressOptions, setAddressOptions] = useState([]);
  const [addressLoading, setAddressLoading] = useState(false);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const userSwitchedPartyType = useRef(false);
  const [ownerOptions, setOwnerOptions] = useState([]);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const token = localStorage.getItem('access_token') || localStorage.getItem('token');
        const res = await fetch(`${API_BASE_URL}/users`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setOwnerOptions(data.users || data || []);
        }
      } catch (err) {
        console.error("Error fetching users:", err);
      }
    };
    fetchUsers();
  }, []);

  const fetchAddresses = async () => {
    setAddressLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/addresses?limit=500`, { headers: { 'Authorization': `Bearer ${token}` } });
      if (response.ok) {
        const data = await response.json();
        setAddressOptions(Array.isArray(data) ? data : (data.data || []));
      }
    } catch (err) { console.error("Error fetching addresses:", err); }
    finally { setAddressLoading(false); }
  };

  const filteredSearchOptions = addressOptions.filter(addr =>
    (addr.address_title || '').toLowerCase().includes(addressSearchQuery.toLowerCase()) ||
    (addr.city || '').toLowerCase().includes(addressSearchQuery.toLowerCase())
  );

  const selectExistingAddressRow = (selectedAddr) => {
    if (!addresses.some(a => a.id === selectedAddr.id || a.address_title === selectedAddr.address_title)) {
      setAddresses(prev => [...prev, {
        address_id: selectedAddr.id,
        address_title: selectedAddr.address_title,
        city: selectedAddr.city,
        country: selectedAddr.country,
        address_type: selectedAddr.address_type || "Office",
        is_primary_address: selectedAddr.is_primary_address || false,
        is_shipping_address: selectedAddr.is_shipping_address || false
      }]);
    }
    setAddressSearchQuery('');
    setShowAddressDropdown(false);
  };

  const updateAddressField = (index, field, value) => {
    setAddresses(prev => prev.map((addr, i) => (i === index ? { ...addr, [field]: value } : addr)));
  };

  const launchDirectAddressCreationForm = () => {
    setShowAddressDropdown(false);
    navigate("/addresses/new");
  };
  const [priceListOptions, setPriceListOptions] = useState([]);
  const [showPriceListMenu, setShowPriceListMenu] = useState(false);
  const [priceListSearch, setPriceListSearch] = useState('');
  const [showAdvancedSearch, setShowAdvancedSearch] = useState(false);
  const [modalSearchTerm, setModalSearchTerm] = useState('');
  const [showAdvancedPriceListSearch, setShowAdvancedPriceListSearch] = useState(false);
  const [modalPriceListSearchTerm, setModalPriceListSearchTerm] = useState('');
  const [showLeadAlert, setShowLeadAlert] = useState(false);
  const [customerExistsForLead, setCustomerExistsForLead] = useState(false);



  // --- Tax Category States ---
  const [taxCategoryList, setTaxCategoryList] = useState([]);
  const [shippingRuleList, setShippingRuleList] = useState([]);
  const [incotermList, setIncotermList] = useState([]);
  const [territoryList, setTerritoryList] = useState([]);
  const [marketSegmentList, setMarketSegmentList] = useState([]);
  const [showCreateMarketSegmentModal, setShowCreateMarketSegmentModal] = useState(() => {
    const reopen = sessionStorage.getItem('reopenNewMarketSegmentModal') === 'true';
    if (reopen) sessionStorage.removeItem('reopenNewMarketSegmentModal');
    return reopen;
  });
  const [supplierQuotationList, setSupplierQuotationList] = useState([]);
  const [showTaxMenu, setShowTaxMenu] = useState(false);
  const [taxSearch, setTaxSearch] = useState('');
  const [showAdvancedTaxSearch, setShowAdvancedTaxSearch] = useState(false);
  const [modalTaxSearchTerm, setModalTaxSearchTerm] = useState('');

  // --- Sales Taxes Template States ---
  const [salesTaxTemplateList, setSalesTaxTemplateList] = useState([]);
  const [showSalesTaxMenu, setShowSalesTaxMenu] = useState(false);
  const [salesTaxSearch, setSalesTaxSearch] = useState('');
  const [showAdvancedSalesTaxSearch, setShowAdvancedSalesTaxSearch] = useState(false);
  const [modalSalesTaxSearchTerm, setModalSalesTaxSearchTerm] = useState('');

  // --- Accounts Dropdown & Advanced Search States ---
  const [activeAccountIndex, setActiveAccountIndex] = useState(null);
  const [accountSearch, setAccountSearch] = useState('');
  const [showAdvancedAccountSearch, setShowAdvancedAccountSearch] = useState(false);
  const [modalAccountSearchTerm, setModalAccountSearchTerm] = useState('');
  const [showAccountModal, setShowAccountModal] = useState(false);
  const [accountsList, setAccountsList] = useState([]);

  // --- Payment Terms Template States ---
  const [paymentTermsTemplateList, setPaymentTermsTemplateList] = useState([]);
  const [showPaymentTermsMenu, setShowPaymentTermsMenu] = useState(false);
  const [paymentTermsSearch, setPaymentTermsSearch] = useState('');
  const [showAdvancedPaymentTermsSearch, setShowAdvancedPaymentTermsSearch] = useState(false);
  const [modalPaymentTermsSearchTerm, setModalPaymentTermsSearchTerm] = useState('');

  // --- Payment Terms (Table Row) States ---
  const [paymentTermsList, setPaymentTermsList] = useState([]);
  const [termsList, setTermsList] = useState([]);
  const [activePaymentTermIndex, setActivePaymentTermIndex] = useState(null);
  const [paymentTermSearch, setPaymentTermSearch] = useState('');
  const [showAdvancedPaymentTermSearch, setShowAdvancedPaymentTermSearch] = useState(false);
  const [modalPaymentTermSearchTerm, setModalPaymentTermSearchTerm] = useState('');
  const [showPaymentTermModal, setShowPaymentTermModal] = useState(false);
  const [namingSeriesOptions, setNamingSeriesOptions] = useState([]);

  const [header, setHeader] = useState({
    series: 'SAL-QTN-.YYYY.-.#####',
    date: new Date().toISOString().split('T')[0],
    order_type: 'Sales',
    quotation_to: 'Customer',
    valid_till: '',
    customer: '',
    scan_barcode: '',
    tax_category: '',
    shipping_rule: '',
    incoterm: '',
    tax_template: '',
    disable_rounded_total: false,
    currency: '',
    price_list: '',
    ignore_pricing_rule: false,
    exchange_rate: 1.000000000,
    base_currency: '',
    base_amount: 0.00,
    rate_date: '',
    rate_source: '',
    status: 'Draft',
    docstatus: 0,
    amended_from: null,
    assigned_to: '',
    tags: '',
  });

  useEffect(() => {
    if (!id) return;
    const fetchLinkedDocs = async () => {
      try {
        const token = localStorage.getItem('access_token');
        const headers = token ? { Authorization: `Bearer ${token}` } : {};
        const [soRes, estRes, custRes] = await Promise.allSettled([
          fetch(`${API_BASE_URL}/sales-orders/`, { headers }),
          fetch(`${API_BASE_URL}/estimations/`, { headers }),
          fetch(`${API_BASE_URL}/customers/`, { headers })
        ]);
        if (soRes.status === 'fulfilled' && soRes.value.ok) {
          const data = await soRes.value.json();
          const list = Array.isArray(data) ? data : (data.sales_orders || data.data || data.items || []);
          const count = list.filter(o => {
            if (o.doc_status !== 'Submitted') return false;
            const cf = o.custom_fields || {};
            const candidates = [o.quotation, o.quotation_id, cf.quotation_id, cf.quotation_series].filter(Boolean).map(String);
            return candidates.includes(String(id)) || (header.series && candidates.includes(String(header.series)));
          }).length;
          setSalesOrderCount(count);
        }
        if (estRes.status === 'fulfilled' && estRes.value.ok) {
          const data = await estRes.value.json();
          const list = Array.isArray(data) ? data : (data.estimations || data.data || data.items || []);
          const count = list.filter(e =>
            e.doc_status !== 'Cancelled' &&
            e.status !== 'Cancelled' &&
            (String(e.quotation_id || '') === String(id) ||
              (header.series && String(e.quotation_id || '') === String(header.series)))
          ).length;
          setEstimationCount(count);
        }
        if (custRes.status === 'fulfilled' && custRes.value.ok) {
          if (quotationTo === 'Customer') {
            setCustomerCount(selectedParty ? 1 : 0);
          } else {
            const data = await custRes.value.json();
            const list = Array.isArray(data) ? data : (data.customers || data.data || data.items || []);
            const count = list.filter(c =>
              (selectedParty && String(c.lead_id || '') === String(selectedParty)) ||
              String(c.custom_fields?.quotation_id || '') === String(id)
            ).length;
            setCustomerCount(count);
          }
        }
      } catch (e) {
        console.error('Error fetching linked quotation connections:', e);
      }
    };
    fetchLinkedDocs();
  }, [id, header.series, quotationTo, selectedParty]);

  // Global Custom Layout & Fields Hook
  const {
    savedLayout,
    hasSavedLayout,
    isSectionHidden,
    getSectionNumber,
    getSectionOrder,
    customFields,
    refresh: refreshCustomLayout,
    getFieldProperty,
    getSectionCustomFields,
    getFieldOrder,
    getCustomSections,
    getCustomSectionsAfter,
    getSectionProperty,
    getSectionGridProps,
    getDynamicStepConfig,
    doesSectionBelongToTab,
    registerStandardFields,
  } = useDocTypeCustomization('Quotation', {
    docstatus: header.docstatus,
    id,
    isSaved: true,
    custom_fields: header.custom_fields
  });
  const [customValues, setCustomValues] = useState({});

  const BASE_QUOTATION_TABS = [
    { id: "Details", label: "Quotation Details", badge: "01" },
    { id: "MoreInfo", label: "More Information", badge: "02" },
  ];

  const resolvedTabs = useMemo(() => {
    const dynamic = getDynamicStepConfig
      ? getDynamicStepConfig(BASE_QUOTATION_TABS, { includeReview: false })
      : BASE_QUOTATION_TABS;
    return dynamic.map((t) => ({ key: t.id, num: t.badge, label: t.label }));
  }, [getDynamicStepConfig]);

  useEffect(() => {
    if (resolvedTabs.length > 0 && !resolvedTabs.some((t) => t.key === activeTab)) {
      setActiveTab(resolvedTabs[0].key);
    }
  }, [resolvedTabs, activeTab]);

  // Dynamic sequential section numbering strictly matching visible rendered sequence
  const sectionNumbers = useMemo(() => {
    const map = {};
    const allSecs = [
      ...getCustomSectionsAfter('__start__'),
      { key: 'main', hidden: isSectionHidden('main') },
      ...getCustomSectionsAfter('main'),
      { key: 'currency_exchange', hidden: isSectionHidden('currency_exchange') },
      ...getCustomSectionsAfter('currency_exchange'),
      { key: 'items_section', hidden: isSectionHidden('items_section') || getFieldProperty('items', { hidden: false }).hidden },
      ...getCustomSectionsAfter('items_section'),
      { key: 'taxes', hidden: isSectionHidden('taxes') },
      ...getCustomSectionsAfter('taxes'),
      { key: 'totals', hidden: isSectionHidden('totals') },
      ...getCustomSectionsAfter('totals'),
      { key: 'address', hidden: isSectionHidden('address') },
      ...getCustomSectionsAfter('address'),
      { key: 'payment_terms_schedule', hidden: isSectionHidden('payment_terms_schedule') },
      ...getCustomSectionsAfter('payment_terms_schedule'),
      { key: 'terms_conditions_details', hidden: isSectionHidden('terms_conditions_details') },
      ...getCustomSectionsAfter('terms_conditions_details'),
      { key: 'lost_reasons_competitors', hidden: isSectionHidden('lost_reasons_competitors') },
      ...getCustomSectionsAfter('lost_reasons_competitors'),
      { key: 'additional_info', hidden: isSectionHidden('additional_info') },
      ...getCustomSectionsAfter('additional_info')
    ];
    const defaultOrders = {
      main: 1,
      currency_exchange: 2,
      items_section: 3,
      taxes: 4,
      totals: 5,
      address: 6,
      payment_terms_schedule: 7,
      terms_conditions_details: 8,
      lost_reasons_competitors: 9,
      additional_info: 10
    };
    // Sort by getSectionOrder
    const sorted = allSecs
      .filter(s => !s.hidden)
      .sort((a, b) => getSectionOrder(a.key, defaultOrders[a.key] || 99) - getSectionOrder(b.key, defaultOrders[b.key] || 99));

    let counter = 1;
    sorted.forEach(s => {
      if (s.key && !map[s.key]) {
        map[s.key] = String(counter++).padStart(2, '0');
      }
    });
    return map;
  }, [savedLayout, hasSavedLayout, isSectionHidden, getCustomSectionsAfter, getFieldProperty, getSectionOrder]);

  // Dynamic physical section sequence for Tab 1 (Details) strictly matching customize form order
  const orderedDetailsSections = useMemo(() => {
    const tab1Secs = [
      ...getCustomSectionsAfter('__start__').map(s => ({ key: s.key, isCustom: true, customData: s })),
      { key: 'main', hidden: isSectionHidden('main') },
      ...getCustomSectionsAfter('main').map(s => ({ key: s.key, isCustom: true, customData: s })),
      { key: 'currency_exchange', hidden: isSectionHidden('currency_exchange') },
      ...getCustomSectionsAfter('currency_exchange').map(s => ({ key: s.key, isCustom: true, customData: s })),
      { key: 'items_section', hidden: isSectionHidden('items_section') || getFieldProperty('items', { hidden: false }).hidden },
      ...getCustomSectionsAfter('items_section').map(s => ({ key: s.key, isCustom: true, customData: s })),
      { key: 'taxes', hidden: isSectionHidden('taxes') },
      ...getCustomSectionsAfter('taxes').map(s => ({ key: s.key, isCustom: true, customData: s })),
      { key: 'totals', hidden: isSectionHidden('totals') },
      ...getCustomSectionsAfter('totals').map(s => ({ key: s.key, isCustom: true, customData: s }))
    ];
    const defaultOrders = {
      main: 1,
      currency_exchange: 2,
      items_section: 3,
      taxes: 4,
      totals: 5
    };
    return tab1Secs
      .filter(s => !s.hidden)
      .sort((a, b) => getSectionOrder(a.key, defaultOrders[a.key] || 99) - getSectionOrder(b.key, defaultOrders[b.key] || 99));
  }, [savedLayout, hasSavedLayout, isSectionHidden, getCustomSectionsAfter, getFieldProperty, getSectionOrder]);

  // Dynamic physical section sequence for Tab 2 (More Information) strictly matching customize form order
  const orderedMoreInfoSections = useMemo(() => {
    const tab2Secs = [
      { key: 'address', hidden: isSectionHidden('address') },
      ...getCustomSectionsAfter('address').map(s => ({ key: s.key, isCustom: true, customData: s })),
      { key: 'payment_terms_schedule', hidden: isSectionHidden('payment_terms_schedule') },
      ...getCustomSectionsAfter('payment_terms_schedule').map(s => ({ key: s.key, isCustom: true, customData: s })),
      { key: 'terms_conditions_details', hidden: isSectionHidden('terms_conditions_details') },
      ...getCustomSectionsAfter('terms_conditions_details').map(s => ({ key: s.key, isCustom: true, customData: s })),
      { key: 'lost_reasons_competitors', hidden: isSectionHidden('lost_reasons_competitors') },
      ...getCustomSectionsAfter('lost_reasons_competitors').map(s => ({ key: s.key, isCustom: true, customData: s })),
      { key: 'additional_info', hidden: isSectionHidden('additional_info') },
      ...getCustomSectionsAfter('additional_info').map(s => ({ key: s.key, isCustom: true, customData: s }))
    ];
    const defaultOrders = {
      address: 6,
      payment_terms_schedule: 7,
      terms_conditions_details: 8,
      lost_reasons_competitors: 9,
      additional_info: 10
    };
    return tab2Secs
      .filter(s => !s.hidden)
      .sort((a, b) => getSectionOrder(a.key, defaultOrders[a.key] || 99) - getSectionOrder(b.key, defaultOrders[b.key] || 99));
  }, [savedLayout, hasSavedLayout, isSectionHidden, getCustomSectionsAfter, getFieldProperty, getSectionOrder]);

  // Helper to render user-created custom section in Details view
  const renderCustomSection = (sec, idx) => {
    if (!sec || sec.hidden) return null;
    const badgeNum = sectionNumbers[sec.key] || getSectionNumber(sec.key, sec.layoutOrder || (idx + 1));
    const secOrder = getSectionOrder(sec.key, sec.layoutOrder || (idx + 10));
    const numCols = sec.columns || 2;
    const columnBuckets = Array.from({ length: numCols }, () => []);
    const visibleFields = (sec.fields || []).filter(f => !f.hidden);

    visibleFields.forEach((field, flatIdx) => {
      let cIdx = -1;
      if (field.custom_column && field.custom_column.startsWith("col_")) {
        cIdx = parseInt(field.custom_column.replace("col_", ""), 10);
      }
      if (isNaN(cIdx) || cIdx < 0 || cIdx >= numCols) {
        cIdx = flatIdx % numCols;
      }
      columnBuckets[cIdx].push(field);
    });

    return (
      <div key={sec.key} className="clp-section-card" data-section={sec.key} style={{ order: secOrder }}>
        <div className="clp-section-header" style={{ cursor: 'default' }}>
          <div className="clp-section-header-left" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div className="clp-section-number-badge">{badgeNum}</div>
            <div className="clp-section-title-wrap">
              <h2 className="clp-section-title">{sec.label || 'Custom Section'}</h2>
              <p className="clp-section-desc">Custom section configured for Quotation</p>
            </div>
          </div>
        </div>
        <div className="clp-section-body" style={{ padding: '16px 20px' }}>
          {visibleFields.length > 0 ? (
            <div
              className="clp-multi-column-grid"
              style={{
                display: 'grid',
                gridTemplateColumns: `repeat(${numCols}, minmax(0, 1fr))`,
                gap: '16px',
                alignItems: 'start',
                width: '100%'
              }}
            >
              {columnBuckets.map((colItems, cIdx) => (
                <div
                  key={`col-${cIdx}`}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '16px',
                    minWidth: 0
                  }}
                >
                  {colItems.map((f) => (
                    <div key={f.fieldname} className="clp-form-group">
                      <DynamicCustomField
                        field={f}
                        value={customValues[f.fieldname]}
                        onChange={(val) => setCustomValues(prev => ({ ...prev, [f.fieldname]: val }))}
                        disabled={header.docstatus > 0 || f.read_only || sec.read_only}
                      />
                    </div>
                  ))}
                </div>
              ))}
            </div>
          ) : (
            <p style={{ fontSize: '13px', color: 'var(--lp-text-muted)', margin: 0, fontStyle: 'italic' }}>
              No fields added to this section yet.
            </p>
          )}
        </div>
      </div>
    );
  };

  const [isCurrencyOpen, setIsCurrencyOpen] = useState(true);

  useEffect(() => {
    if (header.quotation_to === 'Lead' && header.customer && partyList.length > 0) {
      const checkExistingCustomer = async () => {
        try {
          const token = localStorage.getItem('access_token');
          const response = await axios.get(`${API_BASE_URL}/customers`, { headers: { Authorization: `Bearer ${token}` } });
          const customers = response.data.data || response.data || [];
          const leadObj = partyList.find(p => String(p.id) === String(header.customer));

          if (leadObj) {
            const existingCustomer = customers.find(c => {
              const cName = String(c.customer_name || '').trim().toLowerCase();
              const lName = String(leadObj.organization_name || leadObj.company_name || leadObj.customer_name || leadObj.lead_name || leadObj.full_name || '').trim().toLowerCase();
              const cEmail = String(c.email_id || '').trim().toLowerCase();
              const lEmail = String(leadObj.email_id || leadObj.email || '').trim().toLowerCase();
              const cPhone = String(c.mobile_no || c.phone_no || '').trim();
              const lPhone = String(leadObj.mobile_no || leadObj.phone || '').trim();

              return (
                (lName && cName === lName) ||
                (lEmail && cEmail === lEmail) ||
                (lPhone && cPhone === lPhone)
              );
            });
            setCustomerExistsForLead(!!existingCustomer);
          }
        } catch (err) {
          console.error("Error proactively checking for existing customer:", err);
        }
      };
      checkExistingCustomer();
    } else {
      setCustomerExistsForLead(false);
    }
  }, [header.quotation_to, header.customer, partyList]);

  // Modal states for marking as Lost
  const [showLostModal, setShowLostModal] = useState(false);
  const [lostPayload, setLostPayload] = useState({ lost_reasons: '', competitors: '', detailed_reason: '' });

  // ---------- Items, Taxes, Terms, More Info ----------
  const [items, setItems] = useState([{ item_code: '', item_name: '', uom: '', stock_uom: '', conversion_factor: 1.0, warehouse: '', valuation_rate: 0, qty: 0, rate: 0, amount: 0 }]);
  const [itemMasterList, setItemMasterList] = useState([]);
  const [activeItemDropdownIndex, setActiveItemDropdownIndex] = useState(null);
  const [pendingItemRowIndex, setPendingItemRowIndex] = useState(null);
  const [itemSearchText, setItemSearchText] = useState('');
  const [uomList, setUomList] = useState([]);
  const [warehouseList, setWarehouseList] = useState([]);
  const [editingItemIndex, setEditingItemIndex] = useState(null);
  const [showColumnPicker, setShowColumnPicker] = useState(false);
  const [columnVisibility, setColumnVisibility] = useState({
    item_name: false,
    uom: false,
    stock_uom: false,
    conversion_factor: false,
    warehouse: false,
    valuation_rate: false
  });
  const [showItemModal, setShowItemModal] = useState(() => {
    return sessionStorage.getItem('navigatingFromItemModal') === 'true' && (sessionStorage.getItem('itemModalReturnPath')?.includes('/quotations') || sessionStorage.getItem('itemReturnUrl')?.includes('/quotations'));
  });

  useEffect(() => {
    if (sessionStorage.getItem('navigatingFromItemModal') === 'true' && (sessionStorage.getItem('itemModalReturnPath')?.includes('/quotations') || sessionStorage.getItem('itemReturnUrl')?.includes('/quotations'))) {
      setShowItemModal(true);
    }
  }, [location]);
  const [showUomModal, setShowUomModal] = useState(false);
  const [taxes, setTaxes] = useState([]);
  const [termsData, setTermsData] = useState({
    payment_terms_template: '',
    terms: '',
    term_details: '',
  });
  const [paymentSchedules, setPaymentSchedules] = useState([]);
  const [moreInfoData, setMoreInfoData] = useState({
    auto_repeat: '',
    letter_head: '',
    print_heading: '',
    group_same_items: false,
    print_language: 'English',
    lost_reasons: '',
    competitors: '',
    source: '',
    campaign: '',
    medium: '',
    content: '',
    status: 'Draft',
    opportunity: '',
    territory: '',
    market_segment: '',
    supplier_quotation: '',
  });

  const [opportunityList, setOpportunityList] = useState([]);
  const [showOpportunityMenu, setShowOpportunityMenu] = useState(false);
  const [opportunitySearch, setOpportunitySearch] = useState('');

  // ---------- Totals State ----------
  const [totals, setTotals] = useState({
    total_qty: 0,
    net_total: 0,
    total_taxes: 0,
    grand_total: 0,
    base_amount: 0,
    in_words: '',
  });

  const [showAdditionalDiscount, setShowAdditionalDiscount] = useState(false);

  const [isLoading, setIsLoading] = useState(true);

  const isUuid = (val) => typeof val === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val);

  const getPartyDisplayName = (party) => {
    if (!party) return '';
    if (typeof party === 'string') {
      return isUuid(party) ? '' : party;
    }
    const fullName = party.full_name || (party.first_name ? `${party.first_name} ${party.last_name || ''}`.trim() : '');
    return party.customer_name || fullName || party.lead_name || party.name || party.organization_name || party.company_name || '';
  };

  // Helper to fetch display name of selected customer/lead
  const getSelectedPartyName = () => {
    const partyObj = partyList.find(p => String(p.id).toLowerCase() === String(selectedParty).toLowerCase());
    if (partyObj) {
      return getPartyDisplayName(partyObj) || (isUuid(selectedParty) ? `${quotationTo || 'Party'}` : selectedParty);
    }
    return isUuid(selectedParty) ? '' : (selectedParty || '');
  };

  const currentHash = JSON.stringify({ header, items, taxes, totals, termsData, paymentSchedules, moreInfoData, selectedParty });
  const [savedHash, setSavedHash] = useState('');

  useEffect(() => {
    if (!isLoading && savedHash === '') {
      setSavedHash(currentHash);
    }
  }, [isLoading, currentHash, savedHash]);

  const isDirty = currentHash !== savedHash && savedHash !== '';

  // Removed dangerous sessionStorage caching

  // ---------- Fetch Existing {getDoctypeAlias('Quotation')} Details ----------
  useEffect(() => {
    const fetchQuotationDetails = async () => {
      try {
        // ALWAYS fetch fresh data from the server to prevent stale state issues

        const token = localStorage.getItem('access_token');
        const response = await axios.get(`${API_BASE_URL}/quotations/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = response.data;

        // 1. Set Header
        const draftKey = `quotationDetailDraft_${id}`;
        const backendDocstatus = data.docstatus !== undefined ? data.docstatus : 0;
        let draftData = null;
        if (backendDocstatus > 0) {
          sessionStorage.removeItem(draftKey);
        } else {
          try {
            const rawDraft = sessionStorage.getItem(draftKey);
            if (rawDraft) draftData = JSON.parse(rawDraft);
          } catch (_) { }
        }

        const newTaxCategory = backendDocstatus === 0 ? (location.state?.newlyCreatedTaxCategory || sessionStorage.getItem('newlyCreatedTaxCategory')) : null;
        const newShippingRule = backendDocstatus === 0 ? (location.state?.newlyCreatedShippingRule || sessionStorage.getItem('newlyCreatedShippingRule')) : null;
        const newIncoterm = backendDocstatus === 0 ? (location.state?.newlyCreatedIncoterm || sessionStorage.getItem('newlyCreatedIncoterm')) : null;
        const newSalesTaxTemplate = backendDocstatus === 0 ? (location.state?.newlyCreatedSalesTaxesTemplate || sessionStorage.getItem('newlyCreatedSalesTaxesTemplate')) : null;
        const hasPaymentReturnContext = Boolean(draftData || location.state?.newPaymentTermsTemplate || location.state?.newlyCreatedPaymentTermsTemplate);
        const newPaymentTermsTemplate = (backendDocstatus === 0 && hasPaymentReturnContext)
          ? (location.state?.newPaymentTermsTemplate || location.state?.newlyCreatedPaymentTermsTemplate || sessionStorage.getItem('newlyCreatedPaymentTermsTemplate'))
          : null;
        if (backendDocstatus === 0 && !hasPaymentReturnContext && sessionStorage.getItem('newlyCreatedPaymentTermsTemplate')) {
          sessionStorage.removeItem('newlyCreatedPaymentTermsTemplate');
        }
        const newTerms = backendDocstatus === 0 ? (location.state?.newlyCreatedTerms || sessionStorage.getItem('newlyCreatedTerms')) : null;
        const isTerritoryEligible = sessionStorage.getItem('newlyCreatedTerritoryEligible') !== '0';
        const newTerritory = (backendDocstatus === 0 && isTerritoryEligible) ? (location.state?.newlyCreatedTerritory || sessionStorage.getItem('newlyCreatedTerritory')) : null;
        const newSupplierQuotation = backendDocstatus === 0 ? (location.state?.newlyCreatedSupplierQuotation || sessionStorage.getItem('newlyCreatedSupplierQuotation')) : null;

        const baseHeader = draftData?.header || {
          series: data.series || 'SAL-QTN-.YYYY.-',
          date: data.date || new Date().toISOString().split('T')[0],
          order_type: data.order_type || 'Sales',
          quotation_to: data.quotation_to || 'Customer',
          valid_till: data.valid_till || '',
          customer: data.customer || '',
          scan_barcode: data.scan_barcode || '',
          tax_category: data.tax_category || '',
          shipping_rule: data.shipping_rule || '',
          incoterm: data.incoterm || '',
          tax_template: data.tax_template || '',
          disable_rounded_total: data.disable_rounded_total || false,
          currency: data.currency || '',
          price_list: data.price_list || '',
          ignore_pricing_rule: data.ignore_pricing_rule || false,
          exchange_rate: data.exchange_rate || 1.000000000,
          status: data.status || 'Draft',
          docstatus: data.docstatus !== undefined ? data.docstatus : 0,
          amended_from: data.amended_from || null,
          assigned_to: data.assigned_to || '',
          tags: data.tags || '',
          apply_additional_discount_on: data.apply_additional_discount_on || 'Grand Total',
          coupon_code: data.coupon_code || '',
          additional_discount_percentage: data.additional_discount_percentage || '',
          additional_discount_amount: data.additional_discount_amount || '',
          referral_sales_partner: data.referral_sales_partner || '',
        };

        setHeader({
          ...baseHeader,
          status: data.status || 'Draft',
          docstatus: backendDocstatus,
          ...(newTaxCategory ? { tax_category: newTaxCategory } : {}),
          ...(newShippingRule ? { shipping_rule: newShippingRule } : {}),
          ...(newIncoterm ? { incoterm: newIncoterm } : {}),
          ...(newSalesTaxTemplate ? { tax_template: newSalesTaxTemplate } : {}),
        });

        if (newSalesTaxTemplate) {
          axios.get(`${API_BASE_URL}/sales-taxes-templates`, { headers: { Authorization: `Bearer ${token}` } })
            .then(async (res) => {
              const list = Array.isArray(res.data) ? res.data : (res.data?.data || []);
              setSalesTaxTemplateList(list);
              const tmpl = list.find(t => (t.title || t.name) === newSalesTaxTemplate);
              const fetchedRows = await fetchAndApplyTaxTemplate(tmpl?.id || newSalesTaxTemplate);
              if (fetchedRows && fetchedRows.length > 0) setTaxes(fetchedRows);
            }).catch(() => { });
        }

        const partyType = draftData?.quotationTo || data.quotation_to || 'Customer';
        setQuotationTo(partyType);
        setSelectedParty(draftData?.selectedParty || data.customer || data.lead || '');
        if (draftData?.activeTab) setActiveTab(draftData.activeTab);

        // Fetch the correct party list immediately so getSelectedPartyName() works on first render
        const partyEndpoint = partyType === 'Customer' ? '/customers' : '/leads';
        axios.get(`${API_BASE_URL}${partyEndpoint}`, {
          headers: { Authorization: `Bearer ${token}` },
        }).then(r => {
          const list = Array.isArray(r.data) ? r.data : (r.data?.data || []);
          setPartyList(list);

          const selectedId = data.customer || data.lead;
          if (selectedId && !list.find(p => String(p.id).toLowerCase() === String(selectedId).toLowerCase())) {
            axios.get(`${API_BASE_URL}${partyEndpoint}/${selectedId}`, {
              headers: { Authorization: `Bearer ${token}` },
            }).then(specificPartyRes => {
              setPartyList(prev => {
                if (!prev.find(p => String(p.id).toLowerCase() === String(specificPartyRes.data.id).toLowerCase())) {
                  return [...prev, specificPartyRes.data];
                }
                return prev;
              });
            }).catch(() => { });
          }
        }).catch(() => { });

        if (draftData?.items) setItems(draftData.items);
        else if (data.items && data.items.length > 0) setItems(data.items);
        if (draftData?.taxes && !newSalesTaxTemplate) setTaxes(draftData.taxes);
        else if (data.taxes && data.taxes.length > 0 && !newSalesTaxTemplate) setTaxes(data.taxes);
        if (draftData?.paymentSchedules) setPaymentSchedules(draftData.paymentSchedules);
        else if (data.payment_schedules && data.payment_schedules.length > 0) setPaymentSchedules(data.payment_schedules);
        else if (!newPaymentTermsTemplate) setPaymentSchedules([]);

        setTotals({
          total_qty: data.total_qty || 0,
          net_total: data.net_total || 0,
          total_taxes: data.total_taxes || 0,
          grand_total: data.grand_total || 0,
          in_words: data.in_words || '',
        });

        const baseTerms = draftData?.termsData || {
          payment_terms_template: data.payment_terms_template || '',
          terms: data.terms || '',
          term_details: data.term_details || '',
        };
        setTermsData({
          ...baseTerms,
          ...(newPaymentTermsTemplate ? { payment_terms_template: newPaymentTermsTemplate } : {}),
          ...(newTerms ? { terms: newTerms } : {}),
        });

        if (newPaymentTermsTemplate) {
          const tkn = localStorage.getItem('access_token') || localStorage.getItem('token');
          fetch(`${API_BASE_URL}/payment-terms-templates?t=${Date.now()}`, {
            headers: { 'Authorization': `Bearer ${tkn}` }
          })
            .then(res => (res.ok ? res.json() : []))
            .then(raw => {
              const list = Array.isArray(raw) ? raw : (raw?.data || []);
              setPaymentTermsTemplateList(list);
              const ptFull = list.find(t => t.template_name === newPaymentTermsTemplate || t.name === newPaymentTermsTemplate || (t.id && String(t.id) === String(newPaymentTermsTemplate)));
              if (ptFull && ptFull.rows && ptFull.rows.length > 0) {
                const netTotal = Number(data.grand_total || data.net_total || 0);
                setPaymentSchedules(generateScheduleFromTemplate(ptFull, netTotal, data.date || '', paymentTermsList).map(s => ({ ...s, selected: false })));
              }
            })
            .catch(err => console.error('Error applying newly created payment terms template:', err));
        }

        // 5. Set More Info Data (Flattened data)
        const baseMoreInfo = draftData?.moreInfoData || {
          auto_repeat: data.auto_repeat || '',
          letter_head: data.letter_head || '',
          print_heading: data.print_heading || '',
          group_same_items: data.group_same_items || false,
          print_language: data.print_language || 'English',
          lost_reasons: data.lost_reasons || '',
          competitors: data.competitors || '',
          source: data.source || '',
          campaign: data.campaign || '',
          medium: data.medium || '',
          content: data.content || '',
          status: data.status || 'Draft',
          opportunity: data.opportunity || '',
          territory: data.territory || '',
          market_segment: data.market_segment || '',
          supplier_quotation: data.supplier_quotation || '',
        };
        setMoreInfoData({
          ...baseMoreInfo,
          ...(newTerritory ? { territory: newTerritory } : {}),
          ...(newSupplierQuotation ? { supplier_quotation: newSupplierQuotation } : {}),
        });

        if (backendDocstatus === 0 && (draftData || newTaxCategory || newShippingRule || newIncoterm || newSalesTaxTemplate || newPaymentTermsTemplate || newTerms || newTerritory || newSupplierQuotation)) {
          setIsDirty(true);
          setTimeout(() => {
            sessionStorage.removeItem(draftKey);
            sessionStorage.removeItem('newlyCreatedTaxCategory');
            sessionStorage.removeItem('newlyCreatedShippingRule');
            sessionStorage.removeItem('newlyCreatedIncoterm');
            sessionStorage.removeItem('newlyCreatedSalesTaxesTemplate');
            sessionStorage.removeItem('newlyCreatedPaymentTermsTemplate');
            sessionStorage.removeItem('newlyCreatedTerms');
            sessionStorage.removeItem('newlyCreatedTerritory');
            sessionStorage.removeItem('newlyCreatedTerritoryName');
            sessionStorage.removeItem('newlyCreatedTerritoryId');
            sessionStorage.removeItem('newlyCreatedTerritoryEligible');
            sessionStorage.removeItem('newlyCreatedSupplierQuotation');
            if (location.state?.newPaymentTermsTemplate || location.state?.newlyCreatedPaymentTermsTemplate) {
              const cleanedState = { ...location.state };
              delete cleanedState.newPaymentTermsTemplate;
              delete cleanedState.newlyCreatedPaymentTermsTemplate;
              navigate(location.pathname + (location.search || ''), { replace: true, state: cleanedState });
            }
          }, 500);
        } else {
          sessionStorage.removeItem('newlyCreatedPaymentTermsTemplate');
          setIsDirty(false);
        }

        if (data.custom_fields && typeof data.custom_fields === 'object') {
          setCustomValues(data.custom_fields);
        }

        if (typeof window !== 'undefined') {
          window.__activeRecordData = {
            ...data,
            header: data,
            items: data.items || [],
            taxes: data.taxes || [],
            payment_schedule: data.payment_schedule || [],
            addresses: data.addresses || [],
            termsData: {
              payment_terms_template: data.payment_terms_template || '',
              terms: data.terms || '',
              term_details: data.term_details || ''
            }
          };
          if (window.cur_frm) {
            window.cur_frm._internal_doc = { ...data };
          }
        }

        setIsLoading(false);
      } catch (error) {
        console.error("Error fetching quotation details:", error);
        setIsLoading(false);
      }
    };

    fetchQuotationDetails();
  }, [id]);

  useEffect(() => {
    if (!isLoading) {
      const createdId = sessionStorage.getItem('selectedPartyAfterCreation');
      if (createdId) {
        sessionStorage.removeItem('selectedPartyAfterCreation');
        setSelectedParty(createdId);
        setHeader(prev => ({ ...prev, customer: createdId }));
      }
    }
  }, [isLoading]);

  // ---------- Fetch Master Dropdown Data ----------
  const fetchPaymentTerms = async () => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const response = await axios.get(`${API_BASE_URL}/payment-terms`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const list = Array.isArray(response.data) ? response.data : (response.data?.data || []);
      setPaymentTermsList(list);
    } catch (error) {
      console.error("Error fetching payment terms:", error);
    }
  };

  const fetchPaymentTermsTemplates = async () => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const response = await axios.get(`${API_BASE_URL}/payment-terms-templates?t=${Date.now()}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const list = Array.isArray(response.data) ? response.data : (response.data?.data || []);
      setPaymentTermsTemplateList(list);
    } catch (error) {
      console.error("Error fetching payment terms templates:", error);
    }
  };

  const fetchTerms = async () => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const response = await axios.get(`${API_BASE_URL}/terms`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const list = Array.isArray(response.data) ? response.data : (response.data?.data || []);
      setTermsList(list);
    } catch (error) {
      console.error("Error fetching terms:", error);
    }
  };

  const fetchAccounts = async () => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const response = await axios.get(`${API_BASE_URL}/accounts`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const list = Array.isArray(response.data) ? response.data : (response.data?.data || []);
      setAccountsList(list);
    } catch (error) {
      console.error("Error fetching accounts:", error);
    }
  };

  useEffect(() => {
    if (!id || userSwitchedPartyType.current) {
      fetchPartyData(quotationTo);
    }
  }, [quotationTo, id]);

  const fetchPartyData = async (type) => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const endpoint = type === 'Customer' ? '/customers' : '/leads';
      const response = await axios.get(`${API_BASE_URL}${endpoint}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const list = Array.isArray(response.data) ? response.data : (response.data?.data || []);
      setPartyList(list);

      if (selectedParty && !list.find(p => String(p.id).toLowerCase() === String(selectedParty).toLowerCase())) {
        axios.get(`${API_BASE_URL}${endpoint}/${selectedParty}`, {
          headers: { Authorization: `Bearer ${token}` },
        }).then(specificPartyRes => {
          setPartyList(prev => {
            if (!prev.find(p => String(p.id).toLowerCase() === String(specificPartyRes.data.id).toLowerCase())) {
              return [...prev, specificPartyRes.data];
            }
            return prev;
          });
        }).catch(() => { });
      }
    } catch (error) {
      console.error(`Error fetching ${type}s:`, error);
      setPartyList([]);
    }
  };

  const fetchCurrencies = async () => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const response = await axios.get(`${API_BASE_URL}/currencies`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const list = Array.isArray(response.data) ? response.data : (response.data?.data || response.data?.currencies || []);
      setCurrencyList(list);
    } catch (error) {
      console.error('Error fetching currencies:', error);
    }
  };

  const fetchPriceLists = async () => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const response = await axios.get(`${API_BASE_URL}/price-lists`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const list = Array.isArray(response.data) ? response.data : (response.data?.data || []);
      setPriceListOptions(list);
    } catch (error) {
      console.error('Error fetching price lists:', error);
      setPriceListOptions([]);
    }
  };

  const fetchTaxCategories = async () => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const response = await axios.get(`${API_BASE_URL}/tax-categories`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const list = Array.isArray(response.data) ? response.data : (response.data?.data || []);
      setTaxCategoryList(list);
    } catch (error) {
      console.error("Error fetching tax categories:", error);
    }
  };

  const fetchShippingRules = async () => {
    try {
      const data = await getShippingRules({ limit: 500 });
      const list = Array.isArray(data) ? data : (data?.data || []);
      setShippingRuleList(list);
    } catch (error) {
      console.error("Error fetching shipping rules:", error);
    }
  };

  const fetchIncoterms = async () => {
    try {
      const data = await getIncoterms({ limit: 500 });
      const list = Array.isArray(data) ? data : (data?.data || []);
      setIncotermList(list);
    } catch (error) {
      console.error("Error fetching incoterms:", error);
    }
  };

  const fetchSalesTaxTemplates = async () => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const response = await axios.get(`${API_BASE_URL}/sales-taxes-templates`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const list = Array.isArray(response.data) ? response.data : (response.data?.data || []);
      setSalesTaxTemplateList(list);
    } catch (error) {
      console.error("Error fetching sales taxes templates:", error);
    }
  };

  const fetchItemMaster = async () => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const response = await axios.get(`${API_BASE_URL}/items`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const list = Array.isArray(response.data) ? response.data : (response.data?.data || []);
      setItemMasterList(list);
    } catch (error) {
      console.error('Error fetching item master:', error);
    }
  };

  const fetchUoms = async () => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const response = await axios.get(`${API_BASE_URL}/uom`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const list = Array.isArray(response.data) ? response.data : (response.data?.data || []);
      setUomList(list);
    } catch (error) {
      console.error('Error fetching UOMs:', error);
    }
  };

  const fetchWarehouses = async () => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const response = await axios.get(`${API_BASE_URL}/warehouses`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const list = Array.isArray(response.data) ? response.data : (response.data?.data || []);
      setWarehouseList(list);
    } catch (error) {
      console.error('Error fetching warehouses:', error);
    }
  };

  const fetchNamingSeriesPool = async () => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const response = await axios.get(`${API_BASE_URL}/naming-series-setup/Quotation`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.data && response.data.series_list) {
        const seriesArray = response.data.series_list.split('\n').map(s => s.trim()).filter(s => s);
        if (!seriesArray.includes('SAL-QTN-.YYYY.-.#####')) {
          seriesArray.unshift('SAL-QTN-.YYYY.-.#####');
        }
        setNamingSeriesOptions(seriesArray);
      }
    } catch (err) {
      console.error('Error fetching quotation naming series:', err);
    }
  };

  const fetchAttachments = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await axios.get(`${API_BASE_URL}/document-attachments/Quotation/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAttachments(response.data);
    } catch (error) {
      console.error('Error fetching attachments:', error);
    }
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    try {
      const token = localStorage.getItem('access_token');
      await axios.post(`${API_BASE_URL}/document-attachments/Quotation/${id}`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchAttachments();
    } catch (error) {
      console.error("Error uploading file:", error);
      alert("Failed to upload file");
    }
  };

  const handleDeleteAttachment = async (attachmentId) => {
    if (!window.confirm("Delete this attachment?")) return;
    try {
      const token = localStorage.getItem('access_token');
      await axios.delete(`${API_BASE_URL}/document-attachments/${attachmentId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchAttachments();
    } catch (error) {
      console.error("Error deleting attachment:", error);
      alert("Failed to delete attachment");
    }
  };

  const fetchOpportunities = async () => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const response = await axios.get(`${API_BASE_URL}/opportunities`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const list = Array.isArray(response.data) ? response.data : (response.data?.data || []);
      setOpportunityList(list);
    } catch (error) {
      console.error('Error fetching opportunities:', error);
      setOpportunityList([]);
    }
  };

  const fetchTerritories = async () => {
    try {
      const list = await listTransactionTerritories();
      setTerritoryList(mergeSavedTerritory(list, moreInfoData?.territory));
    } catch (error) {
      console.error('Error fetching territories:', error);
    }
  };

  useEffect(() => {
    if (moreInfoData?.territory) {
      setTerritoryList(prev => mergeSavedTerritory(prev, moreInfoData.territory));
    }
  }, [moreInfoData?.territory]);

  const fetchMarketSegments = async () => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}/market-segments`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return;
      const data = await res.json();
      const list = Array.isArray(data) ? data : (data?.data || []);
      setMarketSegmentList(list.map(m => (typeof m === 'string' ? m : m.name)).filter(Boolean));
    } catch (error) {
      console.error('Error fetching market segments:', error);
    }
  };

  const fetchSupplierQuotations = async () => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}/supplier-quotations/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return;
      const data = await res.json();
      const list = Array.isArray(data) ? data : (data?.data || []);
      setSupplierQuotationList(list);
    } catch (error) {
      console.error('Error fetching supplier quotations:', error);
    }
  };

  useEffect(() => {
    fetchCurrencies();
    fetchPriceLists();
    fetchTaxCategories();
    fetchShippingRules();
    fetchIncoterms();
    fetchTerritories();
    fetchMarketSegments();
    fetchSupplierQuotations();
    fetchSalesTaxTemplates();
    fetchAccounts();
    fetchPaymentTermsTemplates();
    fetchPaymentTerms();
    fetchTerms();
    fetchItemMaster();
    fetchUoms();
    fetchWarehouses();
    fetchNamingSeriesPool();
    fetchOpportunities();
    if (id) {
      fetchAttachments();
    }
  }, [id]);

  const isFirstPartyLoad = useRef(true);

  useEffect(() => {
    if (isLoading) return;

    if (isFirstPartyLoad.current) {
      isFirstPartyLoad.current = false;
      return; // Skip the automatic fetch immediately after initial data load
    }

    if (selectedParty || moreInfoData?.opportunity) {
      const fetchLinkedAddresses = async () => {
        try {
          const token = localStorage.getItem('access_token');

          let mappedCustAddrs = [];
          // ── CUSTOMER: fetch from dedicated CustomerAddress table ──
          if (quotationTo === 'Customer' && selectedParty) {
            const res = await fetch(`${API_BASE_URL}/customers/${selectedParty}/addresses`, {
              headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
              const custAddrs = await res.json();
              mappedCustAddrs = (custAddrs || []).map(a => ({
                id: a.id,
                address_id: a.id,
                address_title: a.address_title || '',
                address_type: a.address_type || 'Billing',
                city: a.city || '',
                state: a.state || '',
                country: a.country || 'India',
                address_line1: a.street || a.building_name || '',
                address_line2: a.area || '',
                is_primary_address: a.is_primary_address || false,
                is_shipping_address: a.is_shipping_address || false,
                is_billing_address: a.is_billing_address || false,
                postal_code: a.postal_code || '',
              }));
            }
          }
          const partyObj = partyList.find(p => String(p.id) === String(selectedParty));
          const partyName = partyObj ? (partyObj.customer_name || partyObj.full_name || (partyObj.first_name ? (partyObj.first_name + ' ' + (partyObj.last_name || '')) : '') || (quotationTo !== 'Customer' ? partyObj.lead_name : null) || partyObj.name || '') : '';

          // ── LEAD / OPPORTUNITY PREFILL: use generic address pool ──
          const addrRes = await axios.get(`${API_BASE_URL}/addresses?limit=500`, { headers: { Authorization: `Bearer ${token}` } });
          const allAddrs = Array.isArray(addrRes.data) ? addrRes.data : (addrRes.data.data || []);
          const partyObjNameStr = partyObj ? partyObj.name : ''; // e.g. CUST-2026-00005
          const partyObjCustomerNameStr = partyObj ? (partyObj.customer_name || (quotationTo !== 'Customer' ? partyObj.lead_name : null) || partyObj.full_name) : ''; // e.g. customer5

          const linkedAddresses = allAddrs.filter(a => {
            const aTitle = String(a.address_title || "").toLowerCase();
            const pNameStr = String(partyName || "").toLowerCase();
            const pObjCustStr = String(partyObjCustomerNameStr || "").toLowerCase();

            // Fallback matching by exact address title
            const matchesTitle = (pNameStr && aTitle === pNameStr) || (pObjCustStr && aTitle === pObjCustStr);

            const hasMatchingLink = a.links && a.links.some(l => {
              const lDoctype = String(l.link_doctype || "").toLowerCase();
              const lName = String(l.link_name || "").toLowerCase();
              const lTitle = String(l.link_title || "").toLowerCase();

              const qTo = String(quotationTo || "").toLowerCase();
              const qId = String(id || "").toLowerCase();
              const qSeries = String(header?.series || "").toLowerCase();
              const pId = String(selectedParty || "").toLowerCase();
              const pObjNameStr = String(partyObjNameStr || "").toLowerCase();

              if (userSwitchedPartyType.current) {
                if (!selectedParty) return false;
                return (lDoctype === qTo && (
                  (pId && (lName === pId || lTitle === pId)) ||
                  (pNameStr && (lName === pNameStr || lTitle === pNameStr)) ||
                  (pObjNameStr && (lName === pObjNameStr || lTitle === pObjNameStr)) ||
                  (pObjCustStr && (lName === pObjCustStr || lTitle === pObjCustStr))
                ));
              }

              return (
                (lDoctype === "quotation" && (lName === qId || lTitle === qSeries)) ||
                (lDoctype === qTo && (
                  (pId && (lName === pId || lTitle === pId)) ||
                  (pNameStr && (lName === pNameStr || lTitle === pNameStr)) ||
                  (pObjNameStr && (lName === pObjNameStr || lTitle === pObjNameStr)) ||
                  (pObjCustStr && (lName === pObjCustStr || lTitle === pObjCustStr))
                ))
              );
            });
            return matchesTitle || hasMatchingLink;
          });
          const merged = [...mappedCustAddrs];
          linkedAddresses.forEach(la => {
            if (!merged.find(pa => pa.id === la.id || pa.address_title === la.address_title)) {
              merged.push(la);
            }
          });
          setAddresses(merged);
        } catch (err) {
          console.error("Error fetching linked addresses:", err);
        }
      };
      fetchLinkedAddresses();
    } else {
      setAddresses([]);
    }
  }, [selectedParty, moreInfoData?.opportunity, isLoading, partyList, quotationTo]);

  // ---------- Handlers ----------
  const fetchExchangeRate = async (selectedCurrency) => {
    if (!companyCurrency) {
      alert("Company Currency is not set. Please set it in System Settings.");
      return;
    }
    let baseCompanyCurrency = companyCurrency.trim().substring(0, 3);

    let targetCode = selectedCurrency ? selectedCurrency.trim().substring(0, 3) : "";

    if (!targetCode || targetCode === baseCompanyCurrency) {
      setHeader(prev => ({
        ...prev,
        exchange_rate: 1,
        base_currency: baseCompanyCurrency,
        rate_source: "System Default",
        rate_date: new Date().toISOString().split("T")[0]
      }));
      return;
    }

    try {
      const data = await getExchangeRate(baseCompanyCurrency, targetCode);
      if (data.rate) {
        setHeader(prev => ({
          ...prev,
          exchange_rate: data.rate,
          base_currency: data.to_currency,
          rate_date: data.rate_date || new Date().toISOString().split("T")[0],
          rate_source: data.source || "System"
        }));
      }
    } catch (error) {
      console.error("Error fetching exchange rate:", error);

    }
  };

  useEffect(() => {
    if (header.currency && companyCurrency && !header.base_currency) {
      fetchExchangeRate(header.currency);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [header.currency, companyCurrency, header.base_currency]);

  const handleHeaderChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setHeader(prev => ({ ...prev, [e.target.name]: value }));
    if (e.target.name === 'tax_template') {
      if (value === "") {
        setTaxes([]);
      } else {
        fetchAndApplyTaxTemplate(value, salesTaxTemplateList, setTaxes);
      }
    }
    if (e.target.name === 'currency' && value) {
      fetchExchangeRate(value);
    }
  };

  const handleItemChange = (index, field, value) => {
    const updatedItems = [...items];
    updatedItems[index][field] = value;
    if (field === 'qty' || field === 'rate') {
      const qty = parseFloat(updatedItems[index].qty) || 0;
      const rate = parseFloat(updatedItems[index].rate) || 0;
      updatedItems[index].amount = qty * rate;
    }
    setItems(updatedItems);
  };

  const handleTaxChange = (index, field, value) => {
    const updatedTaxes = [...taxes];
    updatedTaxes[index][field] = value;
    setTaxes(updatedTaxes);
  };

  const autoFillTaxesFromCategory = (categoryName) => {
    if (!categoryName) return;
    const regex = /([a-zA-Z0-9\s]+)?\s*(\d+(?:\.\d+)?)\s*%/g;
    let matches = [];
    let match;
    while ((match = regex.exec(categoryName)) !== null) {
      const namePart = (match[1] || '').replace(/[+\s]+/g, ' ').trim() || categoryName;
      const ratePart = parseFloat(match[2]);
      matches.push({ name: namePart, rate: ratePart });
    }
    if (matches.length === 0) {
      matches.push({ name: categoryName, rate: 0 });
    }
    const netTotal = items.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);
    const newTaxes = matches.map(m => {
      let matchedAccountName = m.name;
      const keyword = m.name.toLowerCase().replace(/[\d%]/g, '').trim();
      if (keyword) {
        const foundAcc = accountsList.find(acc =>
          (acc.account_name || acc.name || '').toLowerCase().includes(keyword)
        );
        if (foundAcc) {
          matchedAccountName = foundAcc.account_name || foundAcc.name;
        }
      }
      const taxAmount = (netTotal * m.rate) / 100;
      return {
        type: 'On Net Total',
        account_head: matchedAccountName,
        tax_rate: m.rate,
        net_amount: netTotal,
        amount: taxAmount,
        total: netTotal + taxAmount,
      };
    });
    setTaxes(newTaxes);
  };

  const handleTermsChange = (e) => {
    setTermsData(prev => ({ ...prev, [e.target.name]: e.target.value }));

    if (e.target.name === 'payment_terms_template' && e.target.value) {
      const templateName = e.target.value;
      const foundTemplate = paymentTermsTemplateList.find(t =>
        t.template_name === templateName || t.name === templateName || (t.id && t.id.toString() === templateName)
      );

      if (foundTemplate && foundTemplate.rows) {
        const netTotal = totals.grand_total || totals.net_total || 0;
        const newSchedules = generateScheduleFromTemplate(foundTemplate, netTotal, header.date, paymentTermsList).map(s => ({
          ...s,
          selected: false
        }));
        setPaymentSchedules(newSchedules);
      }
    }
  };

  useEffect(() => {
    if (
      termsData.payment_terms_template &&
      paymentTermsTemplateList.length > 0 &&
      (!paymentSchedules || paymentSchedules.length === 0 || paymentSchedules.every(r => !r.payment_term))
    ) {
      const foundTemplate = paymentTermsTemplateList.find(t =>
        t.template_name === termsData.payment_terms_template ||
        t.name === termsData.payment_terms_template ||
        (t.id && t.id.toString() === String(termsData.payment_terms_template))
      );
      if (foundTemplate && foundTemplate.rows && foundTemplate.rows.length > 0) {
        const netTotal = totals.grand_total || totals.net_total || 0;
        const newSchedules = generateScheduleFromTemplate(foundTemplate, netTotal, header.date, paymentTermsList).map(s => ({
          ...s,
          selected: false
        }));
        setPaymentSchedules(newSchedules);
      }
    }
  }, [termsData.payment_terms_template, paymentTermsTemplateList, paymentTermsList]);

  const handlePaymentScheduleChange = (index, field, value) => {
    const updatedSchedules = [...paymentSchedules];
    updatedSchedules[index][field] = value;
    setPaymentSchedules(updatedSchedules);
  };

  const handleMoreInfoChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setMoreInfoData({ ...moreInfoData, [e.target.name]: value });
  };

  const addItemRow = () => setItems([...items, { item_code: '', item_name: '', uom: '', stock_uom: '', conversion_factor: 1.0, warehouse: '', valuation_rate: 0, qty: 0, rate: 0, amount: 0 }]);
  const addTaxRow = () => {
    setTaxes(prev => {
      const lastRow = prev.length > 0 ? prev[prev.length - 1] : { type: "Actual", account_head: "", tax_rate: 0 };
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

  // ---------- Calculations ----------
  useEffect(() => {
    const totalQty = items.reduce((sum, item) => sum + (parseFloat(item.qty) || 0), 0);
    const netTotal = items.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);
    const totalTaxes = taxes.reduce((sum, tax) => sum + (parseFloat(tax.amount) || 0), 0);
    let grandTotal = netTotal + totalTaxes;
    if (!header.disable_rounded_total) grandTotal = Math.round(grandTotal);

    setTotals({
      total_qty: totalQty,
      net_total: netTotal,
      total_taxes: totalTaxes,
      grand_total: grandTotal,
      base_amount: grandTotal * (Number(header.exchange_rate) || 1),
      in_words: `${header.currency || companyCurrency} ${numberToWords(grandTotal)} Only`,
    });

    if (taxes.length > 0) {
      const updatedTaxes = taxes.map((tax) => {
        return { ...tax, net_amount: netTotal };
      });
      if (JSON.stringify(taxes) !== JSON.stringify(updatedTaxes)) setTaxes(updatedTaxes);
    }
  }, [items, header.disable_rounded_total, taxes, header.currency, companyCurrency, header.exchange_rate]);

  // ---------- Submit Update Function ----------
  const handleUpdate = async (e) => {
    e.preventDefault();
    const cleanedItems = items.map(({ selected, ...rest }) => rest);
    const cleanedTaxes = taxes.map(({ selected, ...rest }) => rest);
    const cleanedPaymentSchedules = paymentSchedules.map(({ selected, ...rest }) => {
      if (rest.due_date === "") rest.due_date = null;
      if (rest.invoice_portion !== undefined && rest.invoice_portion !== null) {
        rest.invoice_portion = String(rest.invoice_portion);
      }
      return rest;
    });
    if (!header.valid_till) {
      alert("Please enter a Valid Till date before updating.");
      return;
    }

    const currentParty = partyList.find(p => String(p.id) === String(selectedParty) || (p.customer_name || p.full_name || p.lead_name || p.name) === selectedParty);
    if (currentParty) {
      if (currentParty.disabled || String(currentParty.status).toLowerCase() === 'disabled' || String(currentParty.status).toLowerCase() === 'blacklisted') {
        const partyDisplayName = currentParty.customer_name || currentParty.full_name || currentParty.lead_name || currentParty.name || quotationTo;
        alert(`Cannot save quotation: ${quotationTo} "${partyDisplayName}" is disabled.`);
        return;
      }
    }

    const finalHeader = { ...header };
    if (!finalHeader.status) {
      finalHeader.status = moreInfoData?.status || 'Draft';
    }
    if (finalHeader.valid_till === "") finalHeader.valid_till = null;
    if (finalHeader.date === "") finalHeader.date = null;
    finalHeader.additional_discount_percentage = parseFloat(finalHeader.additional_discount_percentage) || 0;
    finalHeader.additional_discount_amount = parseFloat(finalHeader.additional_discount_amount) || 0;

    const finalData = { ...finalHeader, items: cleanedItems, taxes: cleanedTaxes, totals, termsData, paymentSchedules: cleanedPaymentSchedules, moreInfoData, customer: selectedParty, addresses: addresses, custom_fields: customValues };
    try {
      const token = localStorage.getItem('access_token');
      await axios.put(`${API_BASE_URL}/quotations/${id}`, finalData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert(`Success! Quotation updated.`);
      setSavedHash(currentHash);
    } catch (error) {
      console.error('Error updating quotation:', error.response?.data || error);
      alert('Failed to update quotation: ' + JSON.stringify(error.response?.data?.detail || error.message));
    }
  };

  const handleAction = async (actionType) => {
    const confirmMsg = {
      'submit': 'Would you like to submit?',
      'cancel': 'Are you sure you want to cancel this quotation?',
      'amend': 'Are you sure you want to amend this quotation? A new draft will be created.'
    };
    if (!window.confirm(confirmMsg[actionType])) return;

    try {
      const token = localStorage.getItem('access_token');
      const response = await axios.post(`${API_BASE_URL}/quotations/${id}/${actionType}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert(`Quotation ${actionType}ed successfully.`);

      // Refresh the current quotation data to show the updated status
      window.location.reload();
    } catch (error) {
      console.error(`Error performing ${actionType} on quotation:`, error.response?.data || error);
      alert(error.response?.data?.detail || `Failed to ${actionType} quotation.`);
    }
  };

  const handleDuplicateQuotation = () => {
    const duplicateHeader = { ...header };
    delete duplicateHeader.id;
    delete duplicateHeader.series; // clear series to use default
    delete duplicateHeader.created_at;
    delete duplicateHeader.updated_at;
    delete duplicateHeader.name;

    // Set date to today for the duplicate
    const today = new Date().toISOString().split('T')[0];
    duplicateHeader.date = today;

    const cleanItems = items.map(item => {
      const { id, quotation_id, created_at, updated_at, ...rest } = item;
      return rest;
    });

    const cleanTaxes = taxes.map(tax => {
      const { id, quotation_id, created_at, updated_at, ...rest } = tax;
      return rest;
    });

    const cleanSchedules = paymentSchedules.map(ps => {
      const { id, quotation_id, created_at, updated_at, ...rest } = ps;
      return rest;
    });

    const cleanAddresses = addresses.map(addr => {
      const { id, quotation_id, created_at, updated_at, ...rest } = addr;
      return rest;
    });

    const state = {
      header: duplicateHeader,
      items: cleanItems,
      addresses: cleanAddresses,
      taxes: cleanTaxes,
      totals,
      termsData,
      paymentSchedules: cleanSchedules,
      moreInfoData,
      activeTab: "Items",
      selectedParty,
      quotationTo: header.quotation_to,
      partySearch: getSelectedPartyName(),
      hasRestored: false
    };

    sessionStorage.setItem('quotationCreateFormState', JSON.stringify(state));
    navigate('/quotations/new');
  };

  const handleDeleteQuotation = async () => {
    if (!window.confirm("Are you sure you want to permanently delete this quotation? This action cannot be undone.")) return;
    try {
      const token = localStorage.getItem('access_token');
      await axios.delete(`${API_BASE_URL}/quotations/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      navigate('/quotations');
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.detail || "Failed to delete quotation.");
    }
  };

  const handleLostSubmit = async () => {
    if (!lostPayload.lost_reasons) {
      alert("Please select a lost reason.");
      return;
    }
    try {
      const token = localStorage.getItem('access_token');
      await axios.post(`${API_BASE_URL}/quotations/${id}/lost`, lostPayload, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert('Quotation marked as Lost.');
      setShowLostModal(false);
      window.location.reload();
    } catch (error) {
      console.error('Error marking quotation as lost:', error.response?.data || error);
      alert('Failed to mark as lost. Check console.');
    }
  };

  const handleReopen = async () => {
    if (!window.confirm("Are you sure you want to reopen this quotation?")) return;
    try {
      const token = localStorage.getItem('access_token');
      await axios.post(`${API_BASE_URL}/quotations/${id}/reopen`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert('Quotation reopened successfully.');
      window.location.reload();
    } catch (error) {
      console.error('Error reopening quotation:', error.response?.data || error);
      alert('Failed to reopen quotation. Check console.');
    }
  };

  // Collapsible Accordion sections
  const [isItemsExpanded, setIsItemsExpanded] = useState(true);
  const [isTaxesExpanded, setIsTaxesExpanded] = useState(true);
  const [isPaymentTermsExpanded, setIsPaymentTermsExpanded] = useState(false);
  const [isAddressesExpanded, setIsAddressesExpanded] = useState(false);
  const [isMoreInfoExpanded, setIsMoreInfoExpanded] = useState(false);
  const [isConnectionsExpanded, setIsConnectionsExpanded] = useState(false);

  // Header Dropdowns
  const [isTopCreateMenuOpen, setIsTopCreateMenuOpen] = useState(false);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const [isWhatsAppOpen, setIsWhatsAppOpen] = useState(false);
  const topCreateMenuRef = useRef(null);
  const moreMenuRef = useRef(null);

  useEffect(() => {
    const handleMenuClickOutside = (e) => {
      if (topCreateMenuRef.current && !topCreateMenuRef.current.contains(e.target)) {
        setIsTopCreateMenuOpen(false);
      }
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setIsMoreMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleMenuClickOutside);
    return () => document.removeEventListener("mousedown", handleMenuClickOutside);
  }, []);

  // Quick navigation to Create Sales Order
  const handleCreateSalesOrderQuick = async () => {
    if (header.docstatus !== 1 || header.status === 'Lost') {
      alert("Please submit the Quotation before creating a Sales Order.");
      return;
    }
    let finalCustomerName = "";

    if (header.quotation_to === 'Lead') {
      let existingCustomer = null;
      try {
        const token = localStorage.getItem('access_token');
        const response = await axios.get(`${API_BASE_URL}/customers`, { headers: { Authorization: `Bearer ${token}` } });
        const customers = response.data.data || response.data || [];
        const leadObj = partyList.find(p => String(p.id) === String(header.customer));

        if (leadObj) {
          existingCustomer = customers.find(c => {
            const cName = String(c.customer_name || '').trim().toLowerCase();
            const lName = String(leadObj.organization_name || leadObj.company_name || leadObj.customer_name || leadObj.lead_name || leadObj.full_name || '').trim().toLowerCase();
            const cEmail = String(c.email_id || '').trim().toLowerCase();
            const lEmail = String(leadObj.email_id || leadObj.email || '').trim().toLowerCase();
            const cPhone = String(c.mobile_no || c.phone_no || '').trim();
            const lPhone = String(leadObj.mobile_no || leadObj.phone || '').trim();

            return (
              (lName && cName === lName) ||
              (lEmail && cEmail === lEmail) ||
              (lPhone && cPhone === lPhone)
            );
          });
        }
      } catch (err) {
        console.error("Error checking for existing customer:", err);
      }

      if (!existingCustomer) {
        setShowLeadAlert(true);
        return;
      }
      finalCustomerName = existingCustomer.customer_name || existingCustomer.name;
    } else {
      const partyObj = partyList.find(p => String(p.id) === String(header.customer));
      finalCustomerName = partyObj ? (partyObj.customer_name || partyObj.full_name || partyObj.name || header.customer) : header.customer;
    }

    const prefillData = {
      customer: finalCustomerName,
      lead_id: header.quotation_to === 'Lead' ? header.customer : "",
      currency: header.currency,
      exchange_rate: header.exchange_rate,
      base_currency: header.base_currency,
      price_list: header.price_list,
      tax_category: header.tax_category,
      sales_taxes_template: header.tax_template,
      items: items,
      sales_taxes: taxes,
      payment_schedule: paymentSchedules,
      payment_terms: termsData.payment_terms_template,
      tc_name: termsData.terms,
      tc_details: termsData.term_details,
      quotation: id,
      addresses: addresses,
    };
    sessionStorage.removeItem('soFormData');
    sessionStorage.removeItem('soItemsData');
    sessionStorage.removeItem('soSalesTaxesData');
    sessionStorage.removeItem('soPaymentScheduleData');
    sessionStorage.setItem('soPrefillData', JSON.stringify(prefillData));
    navigate('/sales-orders/new', { state: { soPrefillData: prefillData, returnTo: `/quotations/${id}` } });
  };

  // Quick navigation to Create Estimation with prefilled items
  const handleCreateEstimationFromQuotation = () => {
    setIsTopCreateMenuOpen(false);
    setIsMoreMenuOpen(false);
    const estPrefill = { items: items };
    sessionStorage.setItem('estPrefillData', JSON.stringify(estPrefill));
    navigate(`/estimations/new?quotation_id=${encodeURIComponent(header.series || id)}`, {
      state: { returnTo: `/quotations/${id}` }
    });
  };

  // Quick navigation to Create Customer (when Quotation To is Lead)
  const handleCreateCustomerFromQuotation = async () => {
    setIsTopCreateMenuOpen(false);
    if (header.quotation_to === 'Lead' && header.customer) {
      try {
        const token = localStorage.getItem('access_token');
        const response = await axios.get(`${API_BASE_URL}/customers`, { headers: { Authorization: `Bearer ${token}` } });
        const customers = response.data.data || response.data || [];
        const leadObj = partyList.find(p => String(p.id) === String(header.customer));

        if (leadObj) {
          const existingCustomer = customers.find(c => {
            const cName = String(c.customer_name || '').trim().toLowerCase();
            const lName = String(leadObj.organization_name || leadObj.company_name || leadObj.customer_name || leadObj.lead_name || leadObj.full_name || '').trim().toLowerCase();
            const cEmail = String(c.email_id || '').trim().toLowerCase();
            const lEmail = String(leadObj.email_id || leadObj.email || '').trim().toLowerCase();
            const cPhone = String(c.mobile_no || c.phone_no || '').trim();
            const lPhone = String(leadObj.mobile_no || leadObj.phone || '').trim();

            return (
              (lName && cName === lName) ||
              (lEmail && cEmail === lEmail) ||
              (lPhone && cPhone === lPhone)
            );
          });

          if (existingCustomer) {
            alert('A Customer has already been created for this Lead!');
            return;
          }
        }
      } catch (err) {
        console.error("Error checking for existing customer:", err);
      }
    }

    const partyObj = partyList.find(p => String(p.id) === String(header.customer));
    const customerPrefill = {
      lead_id: header.quotation_to === 'Lead' ? header.customer : "",
      customer_name: partyObj?.organization_name || partyObj?.organizationName || partyObj?.company_name || partyObj?.company || partyObj?.customer_name || partyObj?.full_name || partyObj?.name || header.customer || "",
      mobile_no: partyObj?.mobileNo || partyObj?.mobile_no || partyObj?.mobile || "",
      primary_contact_number: partyObj?.mobileNo || partyObj?.mobile_no || partyObj?.mobile || "",
      email_id: partyObj?.email_id || partyObj?.email || "",
      phone_no: partyObj?.phone_no || partyObj?.phone || "",
      customer_group: partyObj?.customer_group || "",
      territory: partyObj?.territory || "",
      currency: header.currency || partyObj?.currency || "",
      lead_source: partyObj?.source || partyObj?.lead_source || "",
      campaign: partyObj?.campaignName || partyObj?.campaign_name || partyObj?.campaign || "",
      annual_revenue: partyObj?.annualRevenue || partyObj?.annual_revenue || "",
      employee_count: partyObj?.noOfEmployees || partyObj?.no_of_employees || partyObj?.employee_count || "",
      salutation: partyObj?.salutation || "",
      gender: partyObj?.gender || "",
      addresses: addresses,
      primary_address_id: addresses.length > 0 ? addresses[0].id : null,
      primary_address_text: addresses.length > 0 ? `${addresses[0].address_type || 'Billing'}: ${addresses[0].address_line1 || addresses[0].building_name || ''} ${addresses[0].address_line2 || addresses[0].street || ''}, ${addresses[0].city || ''}` : ""
    };
    sessionStorage.setItem('customerPrefillData', JSON.stringify(customerPrefill));
    sessionStorage.setItem('customerModalIsOpen', 'true');
    navigate(`/customers/new?quotation_id=${header.series || id}`);
  };

  const pageCss = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Sora:wght@400;600;700;800&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  /* ── THEME DESIGN SYSTEM TOKENS ── */
  :root,
  [data-theme="light"],
  html[data-theme="light"] {
    --lp-bg-main: #f8fafc;
    --lp-bg-header: #ffffff;
    --lp-bg-card: #ffffff;
    --lp-bg-card-hover: #f8fafc;
    --lp-bg-card-secondary: #f8fafc;
    --lp-bg-input: #ffffff;
    --lp-bg-input-hover: #f8fafc;
    --lp-border: #edf0f5;
    --lp-border-subtle: #EEF1F6;
    --lp-border-input: #e2e8f0;
    --lp-text-primary: #0f172a;
    --lp-text-secondary: #64748b;
    --lp-text-muted: #94a3b8;
    --lp-accent-primary: #2563eb;
    --lp-accent-hover: #1d4ed8;
    --lp-accent-soft: #eff6ff;
    --lp-accent-soft-text: #1d4ed8;
    --lp-card-shadow: 0 2px 10px rgba(15, 23, 42, 0.03);
    --lp-metric-icon-bg-green: #eff6ff;
    --lp-metric-icon-color-green: #2563eb;
    --lp-metric-icon-bg-slate: #f1f5f9;
    --lp-metric-icon-color-slate: #64748b;
    --lp-tag-bg: #eff6ff;
    --lp-tag-color: #1e40af;
    --lp-stepper-inactive-bg: #f1f5f9;
    --lp-stepper-inactive-text: #64748b;
    --lp-stepper-inactive-hover: #e2e8f0;
    --lp-subtabs-bar-bg: #f1f5f9;
    --lp-subtab-active-bg: #ffffff;
    --lp-subtab-active-text: #2563eb;
    --lp-subtab-active-shadow: 0 2px 6px rgba(15, 23, 42, 0.08);
    --lp-btn-secondary-bg: #ffffff;
    --lp-btn-secondary-hover: #f8fafc;
    --lp-btn-secondary-border: #E8ECF2;
    --lp-btn-secondary-text: #0f172a;
    --lp-dropdown-bg: #ffffff;
    --lp-dropdown-border: #E8ECF2;
    --lp-dropdown-hover: #f1f5f9;
    --lp-dropdown-text: #0f172a;
    --lp-stepper-box-bg: #ffffff;
    --lp-uiverse-btn-bg: #ffffff;
    --lp-uiverse-btn-border: #cbd5e1;
    --lp-uiverse-btn-text: #1e293b;
    --primary-color: #2563eb;
    --primary-hover: #1d4ed8;
    --bg-main: #f8f9fc;
    --card-bg: rgba(255, 255, 255, 0.9);
    --border-color: #e2e8f0;
    --text-main: #0f172a;
    --text-muted: #64748b;
  }

  [data-theme="dark"],
  html[data-theme="dark"] {
    --lp-bg-main: #0B1118;
    --lp-bg-header: #080D13;
    --lp-bg-card: #151D27;
    --lp-bg-card-hover: #1A2430;
    --lp-bg-card-secondary: #1B2634;
    --lp-bg-input: #1B2634;
    --lp-bg-input-hover: #202C39;
    --lp-border: #293646;
    --lp-border-subtle: #202C39;
    --lp-border-input: #293646;
    --lp-text-primary: #F1F5F9;
    --lp-text-secondary: #94A3B8;
    --lp-text-muted: #718096;
    --lp-accent-primary: #00A878;
    --lp-accent-hover: #10B981;
    --lp-accent-soft: rgba(0, 168, 120, 0.12);
    --lp-accent-soft-text: #34d399;
    --lp-card-shadow: 0 4px 20px rgba(0, 0, 0, 0.25);
    --lp-metric-icon-bg-green: rgba(0, 168, 120, 0.14);
    --lp-metric-icon-color-green: #00A878;
    --lp-metric-icon-bg-slate: #1B2634;
    --lp-metric-icon-color-slate: #94A3B8;
    --lp-tag-bg: rgba(0, 168, 120, 0.14);
    --lp-tag-color: #34d399;
    --lp-stepper-inactive-bg: #18222E;
    --lp-stepper-inactive-text: #94A3B8;
    --lp-stepper-inactive-hover: #202C39;
    --lp-subtabs-bar-bg: #101820;
    --lp-subtab-active-bg: #151D27;
    --lp-subtab-active-text: #00A878;
    --lp-subtab-active-shadow: 0 2px 8px rgba(0, 0, 0, 0.35);
    --lp-btn-secondary-bg: #1B2634;
    --lp-btn-secondary-hover: #202C39;
    --lp-btn-secondary-border: #293646;
    --lp-btn-secondary-text: #F1F5F9;
    --lp-dropdown-bg: #151D27;
    --lp-dropdown-border: #293646;
    --lp-dropdown-hover: #1B2634;
    --lp-dropdown-text: #F1F5F9;
    --lp-stepper-box-bg: #151D27;
    --lp-uiverse-btn-bg: #151D27;
    --lp-uiverse-btn-border: #293646;
    --lp-uiverse-btn-text: #F1F5F9;
    --primary-color: #00A878;
    --primary-hover: #10B981;
    --bg-main: #0B1118;
    --card-bg: #151D27;
    --border-color: #293646;
    --text-main: #F1F5F9;
    --text-muted: #718096;
  }

  .opp-detail-page {
    width: 100%;
    height: 100%;
    max-height: 100%;
    display: flex;
    flex-direction: column;
    background: var(--lp-bg-main);
    color: var(--lp-text-primary);
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    overflow: hidden;
  }

  /* ── 1. COMPACT 48px TOP HEADER ── */
  .clp-header {
    min-height: 48px;
    height: 48px;
    background: var(--lp-bg-header);
    border-bottom: 1px solid var(--lp-border);
    padding: 0 24px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
    z-index: 40;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.02);
    width: 100%;
    box-sizing: border-box;
    transition: height 0.2s ease, padding 0.2s ease;
  }

  @media (min-width: 1600px) { .clp-header { padding: 0 28px; } }
  @media (max-width: 1599px) and (min-width: 1440px) { .clp-header { padding: 0 24px; } }
  @media (max-width: 1439px) and (min-width: 1280px) { .clp-header { padding: 0 20px; } }
  @media (max-width: 1279px) and (min-width: 1024px) { .clp-header { padding: 0 18px; gap: 10px; } }
  @media (max-width: 1023px) and (min-width: 768px) {
    .clp-header { padding: 0 16px; gap: 12px; height: 48px !important; min-height: 48px !important; flex-wrap: nowrap !important; }
  }
  @media (max-width: 767px) {
    .clp-header { height: auto; min-height: 46px; padding: 6px 10px; flex-wrap: nowrap; gap: 8px; }
  }
  @media (max-width: 429px) {
    .clp-header {
      height: auto !important;
      min-height: 44px !important;
      padding: 5px 8px !important;
      display: flex !important;
      flex-direction: row !important;
      align-items: center !important;
      justify-content: space-between !important;
      flex-wrap: nowrap !important;
      gap: 4px !important;
      box-sizing: border-box !important;
    }
    .clp-header-left {
      flex: 1 1 auto !important;
      width: auto !important;
      min-width: 0 !important;
      gap: 5px !important;
      display: flex !important;
      align-items: center !important;
      justify-content: flex-start !important;
      overflow: hidden !important;
    }
    .clp-lead-name-col {
      min-width: 0 !important;
      flex: 1 1 auto !important;
      overflow: hidden !important;
    }
    .clp-lead-name-row {
      min-width: 0 !important;
      flex: 1 1 auto !important;
      gap: 5px !important;
      overflow: hidden !important;
    }
    .clp-lead-name,
    html[data-theme="light"] .clp-lead-name,
    [data-theme="light"] .clp-lead-name,
    html[data-theme="dark"] .clp-lead-name,
    [data-theme="dark"] .clp-lead-name {
      white-space: nowrap !important;
      overflow: hidden !important;
      text-overflow: ellipsis !important;
      font-size: 13px !important;
      font-weight: 650 !important;
      max-width: 135px !important;
      display: inline-block !important;
    }
    .clp-lead-subtitle {
      display: none !important;
    }
    .uiverse-back-btn,
    html[data-theme="light"] .uiverse-back-btn,
    [data-theme="light"] .uiverse-back-btn,
    html[data-theme="dark"] .uiverse-back-btn,
    [data-theme="dark"] .uiverse-back-btn {
      width: 28px !important;
      min-width: 28px !important;
      max-width: 28px !important;
      height: 28px !important;
      padding: 0 !important;
      justify-content: center !important;
      border-radius: 7px !important;
      flex-shrink: 0 !important;
      flex: 0 0 28px !important;
      box-sizing: border-box !important;
    }
    .uiverse-back-btn .btn-label {
      display: none !important;
    }
    .uiverse-back-btn .green-box {
      left: 2px !important;
      top: 2px !important;
      width: 22px !important;
      height: 22px !important;
      border-radius: 5px !important;
      padding-left: 5px !important;
    }
    .clp-header-actions {
      flex: 0 0 auto !important;
      width: auto !important;
      gap: 4px !important;
      display: flex !important;
      align-items: center !important;
      justify-content: flex-end !important;
      flex-shrink: 0 !important;
    }
    .top-stage-dropdown-btn,
    html[data-theme="light"] .top-stage-dropdown-btn,
    [data-theme="light"] .top-stage-dropdown-btn,
    html[data-theme="dark"] .top-stage-dropdown-btn,
    [data-theme="dark"] .top-stage-dropdown-btn {
      height: 29px !important;
      min-height: 29px !important;
      max-height: 29px !important;
      width: 104px !important;
      min-width: 104px !important;
      max-width: 104px !important;
      padding: 0 6px !important;
      font-size: 11px !important;
      font-weight: 600 !important;
      gap: 4px !important;
      border-radius: 7px !important;
      flex-shrink: 0 !important;
      flex: 0 0 104px !important;
      box-sizing: border-box !important;
      border-width: 1px !important;
    }
    .top-stage-dropdown-btn span {
      max-width: 70px !important;
      overflow: hidden !important;
      text-overflow: ellipsis !important;
      white-space: nowrap !important;
      font-size: 11px !important;
      font-weight: 600 !important;
    }
    .top-create-menu-wrap,
    .top-create-dropdown-btn {
      display: none !important;
    }
    .top-more-btn,
    html[data-theme="light"] .top-more-btn,
    [data-theme="light"] .top-more-btn,
    html[data-theme="dark"] .top-more-btn,
    [data-theme="dark"] .top-more-btn {
      width: 29px !important;
      min-width: 29px !important;
      max-width: 29px !important;
      height: 29px !important;
      border-radius: 7px !important;
      flex-shrink: 0 !important;
      flex: 0 0 29px !important;
      box-sizing: border-box !important;
      border-width: 1px !important;
      padding: 0 !important;
    }
    .clp-header-actions .clp-save-btn-compact,
    html[data-theme="light"] .clp-header-actions .clp-save-btn-compact,
    [data-theme="light"] .clp-header-actions .clp-save-btn-compact,
    html[data-theme="dark"] .clp-header-actions .clp-save-btn-compact,
    [data-theme="dark"] .clp-header-actions .clp-save-btn-compact {
      flex-shrink: 0 !important;
      flex: 0 0 auto !important;
    }
    .clp-header-actions .clp-save-btn-compact .button-inner,
    html[data-theme="light"] .clp-header-actions .clp-save-btn-compact .button-inner,
    [data-theme="light"] .clp-header-actions .clp-save-btn-compact .button-inner,
    html[data-theme="dark"] .clp-header-actions .clp-save-btn-compact .button-inner,
    [data-theme="dark"] .clp-header-actions .clp-save-btn-compact .button-inner {
      height: 29px !important;
      padding: 0 8px !important;
      border-radius: 7px !important;
      box-sizing: border-box !important;
    }
    .clp-header-actions .clp-save-btn-compact .button-inner span,
    html[data-theme="light"] .clp-header-actions .clp-save-btn-compact .button-inner span,
    [data-theme="light"] .clp-header-actions .clp-save-btn-compact .button-inner span,
    html[data-theme="dark"] .clp-header-actions .clp-save-btn-compact .button-inner span,
    [data-theme="dark"] .clp-header-actions .clp-save-btn-compact .button-inner span {
      font-size: 11px !important;
      gap: 4px !important;
      font-weight: 700 !important;
    }
    .clp-header-actions .clp-btn-action {
      height: 29px !important;
      padding: 0 8px !important;
      font-size: 11px !important;
      border-radius: 7px !important;
      gap: 4px !important;
    }
  }
  @media (max-width: 380px) {
    .clp-header {
      padding: 4px 5px !important;
      gap: 3px !important;
    }
    .clp-header-left {
      gap: 4px !important;
    }
    .clp-lead-name,
    html[data-theme="light"] .clp-lead-name,
    [data-theme="light"] .clp-lead-name,
    html[data-theme="dark"] .clp-lead-name,
    [data-theme="dark"] .clp-lead-name {
      max-width: 100px !important;
      font-size: 12px !important;
    }
    .uiverse-back-btn,
    html[data-theme="light"] .uiverse-back-btn,
    [data-theme="light"] .uiverse-back-btn,
    html[data-theme="dark"] .uiverse-back-btn,
    [data-theme="dark"] .uiverse-back-btn {
      width: 26px !important;
      min-width: 26px !important;
      max-width: 26px !important;
      height: 26px !important;
      flex: 0 0 26px !important;
    }
    .uiverse-back-btn .green-box {
      width: 20px !important;
      height: 20px !important;
      padding-left: 4px !important;
    }
    .clp-header-actions {
      gap: 3px !important;
    }
    .top-stage-dropdown-btn,
    html[data-theme="light"] .top-stage-dropdown-btn,
    [data-theme="light"] .top-stage-dropdown-btn,
    html[data-theme="dark"] .top-stage-dropdown-btn,
    [data-theme="dark"] .top-stage-dropdown-btn {
      height: 27px !important;
      min-height: 27px !important;
      max-height: 27px !important;
      width: 95px !important;
      min-width: 95px !important;
      max-width: 95px !important;
      padding: 0 5px !important;
      font-size: 10px !important;
      flex: 0 0 95px !important;
      box-sizing: border-box !important;
    }
    .top-stage-dropdown-btn span {
      max-width: 62px !important;
      font-size: 10px !important;
    }
    .top-more-btn,
    html[data-theme="light"] .top-more-btn,
    [data-theme="light"] .top-more-btn,
    html[data-theme="dark"] .top-more-btn,
    [data-theme="dark"] .top-more-btn {
      width: 27px !important;
      min-width: 27px !important;
      max-width: 27px !important;
      height: 27px !important;
      flex: 0 0 27px !important;
    }
    .clp-header-actions .clp-save-btn-compact .button-inner,
    html[data-theme="light"] .clp-header-actions .clp-save-btn-compact .button-inner,
    [data-theme="light"] .clp-header-actions .clp-save-btn-compact .button-inner,
    html[data-theme="dark"] .clp-header-actions .clp-save-btn-compact .button-inner,
    [data-theme="dark"] .clp-header-actions .clp-save-btn-compact .button-inner {
      height: 27px !important;
      padding: 0 6px !important;
    }
    .clp-header-actions .clp-save-btn-compact .button-inner span,
    html[data-theme="light"] .clp-header-actions .clp-save-btn-compact .button-inner span,
    [data-theme="light"] .clp-header-actions .clp-save-btn-compact .button-inner span,
    html[data-theme="dark"] .clp-header-actions .clp-save-btn-compact .button-inner span,
    [data-theme="dark"] .clp-header-actions .clp-save-btn-compact .button-inner span {
      font-size: 10px !important;
      font-weight: 700 !important;
    }
  }

  .clp-header-left {
    display: flex;
    align-items: center;
    gap: 14px;
    min-width: 0;
    flex: 1 1 auto;
  }

  .clp-header-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
  }

  /* Proportional Uiverse Go Back Button */
  .uiverse-back-btn {
    position: relative;
    height: 32px;
    width: 104px;
    background: var(--lp-bg-card);
    border: 1px solid var(--lp-border);
    border-radius: 9px;
    display: inline-flex;
    align-items: center;
    justify-content: flex-end;
    padding-right: 12px;
    cursor: pointer;
    outline: none;
    overflow: hidden;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
    transition: border-color 0.3s ease, box-shadow 0.3s ease;
    flex-shrink: 0;
  }
  .uiverse-back-btn:hover {
    border-color: var(--lp-accent-primary);
    box-shadow: 0 3px 10px rgba(37, 99, 235, 0.2);
  }
  .uiverse-back-btn .green-box {
    position: absolute;
    left: 3px;
    top: 3px;
    height: 24px;
    width: 24px;
    background: var(--lp-accent-primary);
    border-radius: 6px;
    display: flex;
    align-items: center;
    justify-content: flex-start;
    padding-left: 5px;
    transition: width 0.4s cubic-bezier(0.4, 0, 0.2, 1), background 0.3s ease;
    z-index: 10;
  }
  .uiverse-back-btn:hover .green-box {
    width: calc(100% - 6px);
  }
  .uiverse-back-btn .back-arrow-icon {
    width: 13px;
    height: 13px;
    fill: #ffffff;
    flex-shrink: 0;
  }
  .uiverse-back-btn .btn-label {
    font-size: 11.5px;
    font-weight: 600;
    color: var(--lp-text-primary);
    z-index: 11;
    transition: color 0.3s ease;
    user-select: none;
    pointer-events: none;
    padding-left: 24px;
  }
  .uiverse-back-btn:hover .btn-label {
    color: #ffffff;
  }

  /* 3D Primary Button (Exact Lead Module Match) */
  .primary-btn-3d {
    all: unset;
    cursor: pointer;
    -webkit-tap-highlight-color: rgba(0, 0, 0, 0);
    position: relative;
    border-radius: 100em;
    background-color: rgba(0, 0, 0, 0.75);
    box-shadow:
      -0.15em -0.15em 0.15em -0.075em rgba(5, 5, 5, 0.25),
      0.0375em 0.0375em 0.0675em 0 rgba(5, 5, 5, 0.1);
    display: inline-block;
    flex-shrink: 0 !important;
    white-space: nowrap !important;
  }
  .primary-btn-3d::after {
    content: "";
    position: absolute;
    z-index: 0;
    width: calc(100% + 0.3em);
    height: calc(100% + 0.3em);
    top: -0.15em;
    left: -0.15em;
    border-radius: inherit;
    background: linear-gradient(-135deg, rgba(5, 5, 5, 0.5), transparent 20%, transparent 100%);
    filter: blur(0.0125em);
    opacity: 0.25;
    mix-blend-mode: multiply;
  }
  .primary-btn-3d .button-outer {
    position: relative;
    z-index: 1;
    border-radius: inherit;
    transition: box-shadow 300ms ease;
    will-change: box-shadow;
    box-shadow:
      0 0.05em 0.05em -0.01em rgba(5, 5, 5, 1),
      0 0.01em 0.01em -0.01em rgba(5, 5, 5, 0.5),
      0.15em 0.3em 0.1em -0.01em rgba(5, 5, 5, 0.25);
  }
  .primary-btn-3d:hover .button-outer {
    box-shadow: 0 0 0 0 rgba(5, 5, 5, 1), 0 0 0 0 rgba(5, 5, 5, 0.5), 0 0 0 0 rgba(5, 5, 5, 0.25);
  }
  .primary-btn-3d .button-inner {
    position: relative;
    z-index: 1;
    border-radius: inherit;
    padding: 0 16px !important;
    height: 32px !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    box-sizing: border-box !important;
    white-space: nowrap !important;
    background-image: linear-gradient(135deg, #1e293b, #0f172a);
    border: 1px solid rgba(255, 255, 255, 0.15);
    transition: box-shadow 300ms ease, clip-path 250ms ease, background-image 250ms ease, transform 250ms ease;
    will-change: box-shadow, clip-path, background-image, transform;
    overflow: clip;
    clip-path: inset(0 0 0 0 round 100em);
  }
  .primary-btn-3d .button-inner span {
    position: relative;
    z-index: 4;
    font-family: "Inter", sans-serif;
    letter-spacing: -0.02em;
    font-weight: 700;
    font-size: 12.5px;
    color: #ffffff;
    display: flex;
    align-items: center;
    gap: 6px;
    white-space: nowrap !important;
    flex-shrink: 0 !important;
    user-select: none;
  }

  /* Compact variant */
  .clp-save-btn-compact .button-inner,
  html[data-theme="light"] .clp-save-btn-compact .button-inner,
  [data-theme="light"] .clp-save-btn-compact .button-inner {
    height: 32px !important;
    padding: 0 14px !important;
  }
  .clp-save-btn-compact .button-inner span,
  html[data-theme="light"] .clp-save-btn-compact .button-inner span,
  [data-theme="light"] .clp-save-btn-compact .button-inner span {
    font-size: 12px !important;
    font-weight: 700 !important;
    gap: 5px !important;
    color: #ffffff !important;
  }

  html[data-theme="light"] .clp-save-btn-compact,
  [data-theme="light"] .clp-save-btn-compact {
    background-color: rgba(37, 99, 235, 0.45) !important;
  }
  html[data-theme="light"] .clp-save-btn-compact .button-inner,
  [data-theme="light"] .clp-save-btn-compact .button-inner {
    background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%) !important;
    border: 1px solid rgba(255, 255, 255, 0.45) !important;
    box-shadow: 0 2px 6px rgba(37, 99, 235, 0.3) !important;
  }

  /* Match stage dropdown & more button in light theme exactly to dark theme size */
  html[data-theme="light"] .top-stage-dropdown-btn,
  [data-theme="light"] .top-stage-dropdown-btn {
    height: 32px !important;
    font-size: 12px !important;
    font-weight: 600 !important;
    line-height: normal !important;
  }
  html[data-theme="light"] .top-more-btn,
  [data-theme="light"] .top-more-btn {
    width: 32px !important;
    height: 32px !important;
  }

  /* ── HEADER ACTION BUTTONS (SUBMIT, LOST, CANCEL, REOPEN, AMEND) ── */
  .clp-btn-action {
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
  }
  .clp-btn-action:hover {
    transform: translateY(-1px);
  }
  .clp-btn-action:active {
    transform: translateY(0);
  }

  /* Submit Button (Primary Blue) */
  .clp-btn-submit {
    background: rgba(37, 99, 235, 0.12);
    color: #2563eb;
    border: 1px solid rgba(37, 99, 235, 0.35);
  }
  .clp-btn-submit:hover {
    background: #2563eb;
    color: #ffffff;
    border-color: #2563eb;
    box-shadow: 0 2px 8px rgba(37, 99, 235, 0.3);
  }
  [data-theme="dark"] .clp-btn-submit,
  html[data-theme="dark"] .clp-btn-submit {
    background: rgba(37, 99, 235, 0.2);
    color: #60a5fa;
    border: 1px solid rgba(59, 130, 246, 0.45);
  }
  [data-theme="dark"] .clp-btn-submit:hover,
  html[data-theme="dark"] .clp-btn-submit:hover {
    background: #2563eb;
    color: #ffffff;
  }

  /* Mark as Lost Button (Soft border / subtle red/amber) */
  .clp-btn-lost {
    background: var(--lp-btn-secondary-bg);
    color: #dc2626;
    border: 1px solid var(--lp-btn-secondary-border);
  }
  .clp-btn-lost:hover {
    background: rgba(239, 68, 68, 0.08);
    border-color: rgba(239, 68, 68, 0.4);
    color: #ef4444;
  }
  [data-theme="dark"] .clp-btn-lost,
  html[data-theme="dark"] .clp-btn-lost {
    background: var(--lp-btn-secondary-bg);
    color: #f87171;
    border: 1px solid var(--lp-btn-secondary-border);
  }
  [data-theme="dark"] .clp-btn-lost:hover,
  html[data-theme="dark"] .clp-btn-lost:hover {
    background: rgba(239, 68, 68, 0.15);
    border-color: rgba(239, 68, 68, 0.4);
  }

  /* Cancel Document Button (Solid bold Red danger pill button) */
  .clp-btn-cancel {
    background: #dc2626;
    color: #ffffff;
    border: 1px solid #b91c1c;
    box-shadow: 0 1px 3px rgba(220, 38, 38, 0.2);
  }
  .clp-btn-cancel:hover {
    background: #b91c1c;
    color: #ffffff;
    border-color: #991b1b;
    box-shadow: 0 2px 6px rgba(220, 38, 38, 0.35);
  }
  [data-theme="dark"] .clp-btn-cancel,
  html[data-theme="dark"] .clp-btn-cancel {
    background: #dc2626;
    color: #ffffff;
    border: 1px solid #ef4444;
  }
  [data-theme="dark"] .clp-btn-cancel:hover,
  html[data-theme="dark"] .clp-btn-cancel:hover {
    background: #ef4444;
    color: #ffffff;
  }

  /* Reopen Button (Emerald / Green) */
  .clp-btn-reopen {
    background: rgba(16, 185, 129, 0.12);
    color: #059669;
    border: 1px solid rgba(16, 185, 129, 0.35);
  }
  .clp-btn-reopen:hover {
    background: #10b981;
    color: #ffffff;
    border-color: #10b981;
    box-shadow: 0 2px 8px rgba(16, 185, 129, 0.3);
  }
  [data-theme="dark"] .clp-btn-reopen,
  html[data-theme="dark"] .clp-btn-reopen {
    background: rgba(16, 185, 129, 0.18);
    color: #34d399;
    border: 1px solid rgba(16, 185, 129, 0.4);
  }
  [data-theme="dark"] .clp-btn-reopen:hover,
  html[data-theme="dark"] .clp-btn-reopen:hover {
    background: #10b981;
    color: #ffffff;
  }

  /* Amend Button (Amber / Warning) */
  .clp-btn-amend {
    background: rgba(245, 158, 11, 0.12);
    color: #d97706;
    border: 1px solid rgba(245, 158, 11, 0.35);
  }
  .clp-btn-amend:hover {
    background: #f59e0b;
    color: #ffffff;
    border-color: #f59e0b;
    box-shadow: 0 2px 8px rgba(245, 158, 11, 0.3);
  }
  [data-theme="dark"] .clp-btn-amend,
  html[data-theme="dark"] .clp-btn-amend {
    background: rgba(245, 158, 11, 0.18);
    color: #fbbf24;
    border: 1px solid rgba(245, 158, 11, 0.4);
  }
  [data-theme="dark"] .clp-btn-amend:hover,
  html[data-theme="dark"] .clp-btn-amend:hover {
    background: #f59e0b;
    color: #ffffff;
  }

  /* ── 2. METRIC STRIP (5 Cards) ── */
  .clp-metric-strip {
    padding: 10px 24px;
    background: var(--lp-bg-header);
    border-bottom: 1px solid var(--lp-border-subtle);
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 14px;
    box-sizing: border-box;
    width: 100%;
    flex-shrink: 0;
  }
  @media (min-width: 1600px) { .clp-metric-strip { padding: 10px 28px; gap: 16px; } }
  @media (max-width: 1599px) and (min-width: 1440px) { .clp-metric-strip { padding: 10px 20px; gap: 12px; } }
  @media (max-width: 1439px) and (min-width: 1280px) { .clp-metric-strip { padding: 8px 18px; gap: 10px; } }
  @media (max-width: 1279px) and (min-width: 1024px) {
    .clp-metric-strip { padding: 8px 16px; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
  }
  @media (max-width: 1023px) and (min-width: 768px) {
    .clp-metric-strip { padding: 8px 14px; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
  }
    @media (max-width: 767px) {
    .clp-metric-strip {
      padding: 8px 12px;
      display: flex !important;
      flex-direction: row !important;
      flex-wrap: nowrap !important;
      overflow-x: auto !important;
      scrollbar-width: none !important;
      gap: 8px !important;
    }
    .clp-metric-strip::-webkit-scrollbar { display: none !important; }
  }
  @media (max-width: 429px) {
    .clp-metric-strip {
      padding: 6px 8px !important;
      gap: 7px !important;
    }
  }

  .clp-metric-card {
    background: var(--lp-bg-card);
    border: 1px solid var(--lp-border);
    border-radius: 12px;
    padding: 10px 14px;
    display: flex;
    align-items: center;
    gap: 12px;
    box-shadow: var(--lp-card-shadow);
    min-width: 0;
    box-sizing: border-box;
    transition: all 0.15s ease;
  }
  .clp-metric-icon {
    width: 34px;
    height: 34px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .clp-metric-label {
    font-size: 10px;
    font-weight: 700;
    color: var(--lp-text-muted);
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }
  .clp-metric-value {
    font-size: 13px;
    font-weight: 700;
    color: var(--lp-text-primary);
  }

  @media (max-width: 1439px) {
    .clp-metric-card {
      padding: 8px 12px;
      gap: 10px;
    }
  }
  @media (max-width: 767px) {
    .clp-metric-card {
      flex: 0 0 auto !important;
      min-width: 140px !important;
      max-width: 185px !important;
      padding: 7px 10px !important;
      gap: 8px !important;
      border-radius: 9px !important;
    }
    .clp-metric-icon {
      width: 28px !important;
      height: 28px !important;
      border-radius: 6px !important;
    }
    .clp-metric-icon svg {
      width: 14px !important;
      height: 14px !important;
    }
    .clp-metric-label {
      font-size: 9px !important;
      letter-spacing: 0.3px !important;
    }
    .clp-metric-value {
      font-size: 12px !important;
    }
  }
  @media (max-width: 429px) {
    .clp-metric-card {
      min-width: 122px !important;
      max-width: 165px !important;
      padding: 5px 8px !important;
      gap: 6px !important;
      border-radius: 8px !important;
    }
    .clp-metric-icon {
      width: 24px !important;
      height: 24px !important;
      border-radius: 6px !important;
    }
    .clp-metric-icon svg {
      width: 12px !important;
      height: 12px !important;
    }
    .clp-metric-label {
      font-size: 8.5px !important;
      letter-spacing: 0.2px !important;
    }
    .clp-metric-value {
      font-size: 11px !important;
    }
  }
  @media (max-width: 380px) {
    .clp-metric-card {
      min-width: 112px !important;
      max-width: 150px !important;
      padding: 4px 7px !important;
      gap: 5px !important;
      border-radius: 7px !important;
    }
    .clp-metric-icon {
      width: 22px !important;
      height: 22px !important;
    }
    .clp-metric-icon svg {
      width: 11px !important;
      height: 11px !important;
    }
    .clp-metric-label {
      font-size: 8px !important;
    }
    .clp-metric-value {
      font-size: 10.5px !important;
    }
  }

  /* ── 3. PIPELINE CHEVRON STEPPER ── */
  .stepper-wrapper {
    display: flex;
    width: 100%;
    margin: 8px 0 4px;
    border-radius: 8px;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
  }
  .stepper-wrapper::-webkit-scrollbar { display: none; }

  .step-btn {
    flex: 1 1 auto;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 10px 8px 10px 14px;
    font-size: 12px;
    font-weight: 600;
    color: #fff;
    margin-right: -6px;
    cursor: pointer;
    text-decoration: none;
    clip-path: polygon(0% 0%, calc(100% - 8px) 0%, 100% 50%, calc(100% - 8px) 100%, 0% 100%, 8px 50%);
    white-space: nowrap;
    transition: all 0.2s ease;
    border: none;
    outline: none;
  }
  .step-btn:first-child {
    clip-path: polygon(8px 0%, calc(100% - 8px) 0%, 100% 50%, calc(100% - 8px) 100%, 8px 100%, 0% calc(100% - 8px), 0% 8px);
    border-radius: 8px 0 0 8px;
    padding-left: 12px;
  }
  .step-btn:last-child {
    clip-path: polygon(0% 0%, calc(100% - 8px) 0%, 100% 8px, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0% 100%, 8px 50%);
    border-radius: 0 8px 8px 0;
    margin-right: 0;
    padding-right: 12px;
  }
  .step-btn.completed {
    background: var(--lp-accent-soft);
    color: var(--lp-accent-soft-text);
    font-weight: 600;
  }
  .step-btn.active {
    background: linear-gradient(135deg, var(--lp-accent-primary) 0%, var(--lp-accent-hover) 100%);
    color: #ffffff;
    font-weight: 700;
    box-shadow: inset 0 -2px 0 rgba(0,0,0,0.15), 0 2px 6px rgba(0,168,120,0.25);
  }
  .step-btn.inactive {
    background: var(--lp-stepper-inactive-bg);
    color: var(--lp-stepper-inactive-text);
    font-weight: 500;
  }
  .step-btn.inactive:hover {
    background: var(--lp-stepper-inactive-hover);
    color: var(--lp-text-primary);
  }

  /* ── 4. RESPONSIVE HORIZONTAL STEPPER (LeadScreen Style) ── */
  .clp-stepper-bar {
    width: 100%;
    max-width: 100%;
    background: transparent;
    padding: 4px 2px 8px;
    display: flex;
    align-items: center;
    justify-content: flex-start;
    gap: 8px;
    position: relative;
    box-sizing: border-box;
    overflow-x: visible;
  }
  @media (min-width: 1280px) {
    .clp-stepper-bar {
      justify-content: space-between;
      overflow-x: visible;
    }
  }
  @media (max-width: 1439px) and (min-width: 1280px) {
    .clp-stepper-bar { gap: 6px; }
    .clp-step-item { padding: 6px 10px; }
  }
  @media (max-width: 1279px) {
    .clp-stepper-bar {
      max-width: 100% !important;
      width: 100% !important;
      display: flex !important;
      flex-wrap: nowrap !important;
      gap: 8px !important;
      padding: 4px 0 8px !important;
    }
    .clp-stepper-bar::-webkit-scrollbar {
      display: none !important;
    }
    .clp-step-item {
      flex: 1 1 0px !important;
      min-width: 0 !important;
      box-sizing: border-box !important;
      padding: 7px 12px !important;
      justify-content: center !important;
    }
    .clp-step-info {
      flex: 0 1 auto !important;
      overflow: hidden !important;
    }
    .clp-step-title {
      white-space: nowrap !important;
      display: inline-block !important;
      text-overflow: ellipsis !important;
      overflow: hidden !important;
    }
  }

  @media (max-width: 767px) {
    .clp-stepper-bar {
      gap: 8px !important;
      padding: 4px 0 8px !important;
    }
    .clp-step-item {
      flex: 1 1 0px !important;
      min-width: 0 !important;
      padding: 7px 8px !important;
      min-height: 38px !important;
      justify-content: center !important;
    }
  }

  @media (max-width: 429px) {
    .clp-stepper-bar {
      gap: 6px !important;
      padding: 4px 0 8px !important;
    }
    .clp-step-item {
      flex: 1 1 0px !important;
      min-width: 0 !important;
      padding: 6px 8px !important;
      min-height: 34px !important;
      gap: 6px !important;
      border-radius: 8px !important;
      justify-content: center !important;
    }
    .clp-step-badge {
      width: 18px !important;
      height: 18px !important;
      font-size: 10px !important;
    }
    .clp-step-title {
      font-size: 11.5px !important;
    }
  }

  @media (max-width: 380px) {
    .clp-stepper-bar {
      gap: 5px !important;
      padding: 3px 0 6px !important;
    }
    .clp-step-item {
      flex: 1 1 0px !important;
      min-width: 0 !important;
      padding: 5px 6px !important;
      min-height: 32px !important;
      gap: 4px !important;
      border-radius: 7px !important;
      justify-content: center !important;
    }
    .clp-step-badge {
      width: 17px !important;
      height: 17px !important;
      font-size: 9.5px !important;
    }
    .clp-step-title {
      font-size: 11px !important;
    }
  }

  .clp-step-item {
    flex: 1 1 0px;
    min-width: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 8px 14px;
    border-radius: 9px;
    background: #FFFFFF;
    border: 1px solid var(--lp-border);
    cursor: pointer;
    transition: all 0.2s ease;
    user-select: none;
    position: relative;
    z-index: 1;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
    box-sizing: border-box;
    white-space: nowrap;
    flex-shrink: 0;
  }
  [data-theme="dark"] .clp-step-item,
  html[data-theme="dark"] .clp-step-item {
    background: var(--lp-bg-card);
  }
  .clp-step-item:hover {
    border-color: #cbd5e1;
    transform: translateY(-1px);
    box-shadow: 0 2px 6px rgba(15, 23, 42, 0.06);
  }
  /* Active step: soft highlighted blue background and clean blue border */
  .clp-step-item.active {
    background: #eff6ff !important;
    border: 1.5px solid #93c5fd !important;
    box-shadow: 0 2px 6px rgba(37, 99, 235, 0.12);
  }
  [data-theme="dark"] .clp-step-item.active,
  html[data-theme="dark"] .clp-step-item.active {
    background: linear-gradient(rgba(0, 168, 120, 0.18), rgba(0, 168, 120, 0.18)), var(--lp-bg-card) !important;
    border-color: #00A878 !important;
    box-shadow: 0 2px 6px rgba(0, 168, 120, 0.2);
  }
  /* Inactive or regular step */
  .clp-step-item:not(.active) {
    background: #FFFFFF;
    border-color: var(--lp-border);
  }
  [data-theme="dark"] .clp-step-item:not(.active),
  html[data-theme="dark"] .clp-step-item:not(.active) {
    background: var(--lp-bg-card);
    border-color: var(--lp-border);
  }

  /* Circular Badge */
  .clp-step-badge {
    width: 22px;
    height: 22px;
    border-radius: 50%;
    background: #f1f5f9;
    color: #1e293b;
    font-size: 11px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    transition: all 0.2s ease;
  }
  [data-theme="dark"] .clp-step-badge,
  html[data-theme="dark"] .clp-step-badge {
    background: #1e293b;
    color: #94a3b8;
  }
  /* Active badge: bright solid blue circle with white number */
  .clp-step-item.active .clp-step-badge {
    background: #1d4ed8;
    color: #FFFFFF;
  }
  [data-theme="dark"] .clp-step-item.active .clp-step-badge,
  html[data-theme="dark"] .clp-step-item.active .clp-step-badge {
    background: #00A878;
    color: #FFFFFF;
  }

  .clp-step-info {
    min-width: 0;
    display: flex;
    align-items: center;
    flex-shrink: 0;
  }
  .clp-step-title {
    font-size: 12px;
    font-weight: 600;
    color: #1e293b;
    white-space: nowrap;
  }
  .clp-step-item.active .clp-step-title {
    color: #1d4ed8;
    font-weight: 700;
  }
  [data-theme="dark"] .clp-step-title {
    color: var(--lp-text-primary);
  }
  [data-theme="dark"] .clp-step-item.active .clp-step-title,
  html[data-theme="dark"] .clp-step-item.active .clp-step-title {
    color: #34d399;
  }

  /* Wizard Section Footer Navigation */
  .clp-section-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 20px 12px 20px;
    margin-top: 0px;
    border-top: none;
    background: transparent;
    box-sizing: border-box;
    gap: 12px;
    width: 100%;
  }
  @media (max-width: 429px) {
    .clp-section-footer {
      flex-wrap: wrap;
      gap: 10px;
      padding: 0 12px 10px 12px;
    }
    .clp-section-footer .clp-btn,
    .clp-section-footer .clp-btn-nav {
      flex: 1 1 120px;
      min-height: 40px;
      font-size: 13px;
    }
  }

  .clp-btn-nav {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 9px 20px;
    border-radius: 8px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s ease;
    border: 1px solid var(--lp-accent-primary, #2563eb);
    background: var(--lp-accent-primary, #2563eb);
    color: #ffffff !important;
    box-sizing: border-box;
    white-space: nowrap;
  }
  .clp-btn-nav:hover {
    background: var(--lp-accent-hover, #1d4ed8);
    border-color: var(--lp-accent-hover, #1d4ed8);
    color: #ffffff !important;
  }
  .clp-btn-nav-primary {
    background: var(--lp-accent-primary, #2563eb);
    border-color: var(--lp-accent-primary, #2563eb);
    color: #ffffff !important;
  }
  .clp-btn-nav-primary:hover {
    background: var(--lp-accent-hover, #1d4ed8);
    border-color: var(--lp-accent-hover, #1d4ed8);
    color: #ffffff !important;
  }

  /* Explicit Theme Overrides for Nav Buttons (Light: Blue, Dark: Green) */
  [data-theme="light"] .clp-btn-nav,
  html[data-theme="light"] .clp-btn-nav,
  [data-theme="light"] .clp-btn-nav-primary,
  html[data-theme="light"] .clp-btn-nav-primary {
    background: #2563eb !important;
    border-color: #2563eb !important;
    color: #ffffff !important;
  }
  [data-theme="light"] .clp-btn-nav:hover,
  html[data-theme="light"] .clp-btn-nav:hover,
  [data-theme="light"] .clp-btn-nav-primary:hover,
  html[data-theme="light"] .clp-btn-nav-primary:hover {
    background: #1d4ed8 !important;
    border-color: #1d4ed8 !important;
    color: #ffffff !important;
  }

  [data-theme="dark"] .clp-btn-nav,
  html[data-theme="dark"] .clp-btn-nav,
  [data-theme="dark"] .clp-btn-nav-primary,
  html[data-theme="dark"] .clp-btn-nav-primary {
    background: #00A878 !important;
    border-color: #00A878 !important;
    color: #ffffff !important;
  }
  [data-theme="dark"] .clp-btn-nav:hover,
  html[data-theme="dark"] .clp-btn-nav:hover,
  [data-theme="dark"] .clp-btn-nav-primary:hover,
  html[data-theme="dark"] .clp-btn-nav-primary:hover {
    background: #10B981 !important;
    border-color: #10B981 !important;
    color: #ffffff !important;
  }

  /* ── LIVE SUMMARY SIDEBAR STYLES (Matching LeadScreen exactly) ── */
  .clp-live-summary-sidebar {
    position: sticky;
    top: 0;
    height: calc(100vh - 170px);
    max-height: calc(100vh - 170px);
    background: var(--lp-bg-card, #ffffff);
    border: 1px solid var(--lp-border, #edf0f5);
    border-radius: 14px;
    box-shadow: 0 4px 20px rgba(15, 23, 42, 0.04);
    display: flex;
    flex-direction: column;
    overflow: hidden;
    transition: all 0.2s ease;
    box-sizing: border-box;
    width: 100%;
    min-height: 0;
  }
  @media (max-width: 1023px) {
    .clp-live-summary-sidebar {
      position: static;
      height: auto;
      max-height: none;
      overflow: visible;
      width: 100%;
    }
    .clp-summary-header {
      position: static !important;
      top: auto !important;
      border-radius: 14px 14px 0 0;
    }
  }

  .clp-summary-header {
    padding: 12px 14px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1px solid var(--lp-border-subtle, #EEF1F6);
    background: var(--lp-bg-card, #ffffff);
    flex-shrink: 0;
    position: sticky;
    top: 0;
    z-index: 5;
  }
  .clp-summary-header-left {
    display: flex;
    align-items: center;
    gap: 7px;
    font-size: 13.5px;
    font-weight: 700;
    color: var(--lp-text-primary, #0f172a);
  }
  .clp-summary-sparkle-icon {
    color: #2563eb;
  }
  .clp-summary-doctype-badge {
    font-size: 11px;
    font-weight: 600;
    padding: 2px 8px;
    border-radius: 6px;
    background: #eff6ff;
    color: #2563eb;
    border: 1px solid #bfdbfe;
    letter-spacing: 0.01em;
  }

  .clp-summary-actions-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 6px;
    padding: 10px 12px;
    border-bottom: 1px solid var(--lp-border-subtle, #EEF1F6);
    background: var(--lp-bg-card-secondary, #f8fafc);
    flex-shrink: 0;
  }
  .clp-summary-action-btn {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 4px;
    padding: 7px 4px;
    border-radius: 9px;
    background: var(--lp-bg-card, #ffffff);
    border: 1px solid var(--lp-border, #edf0f5);
    cursor: pointer;
    transition: all 0.15s ease;
    text-decoration: none;
    color: var(--lp-text-secondary, #64748b);
  }
  .clp-summary-action-btn:hover:not(:disabled) {
    border-color: #93c5fd;
    transform: translateY(-1px);
    box-shadow: 0 2px 6px rgba(15, 23, 42, 0.05);
  }
  .clp-summary-action-icon {
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .clp-summary-action-icon.call { color: #10b981; }
  .clp-summary-action-icon.email { color: #3b82f6; }
  .clp-summary-action-icon.edit { color: #8b5cf6; }
  .clp-summary-action-icon.delete { color: #ef4444; }
  .clp-summary-action-label {
    font-size: 10.5px;
    font-weight: 600;
    color: var(--lp-text-primary, #0f172a);
  }

  .clp-summary-accordion-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 10px 12px 24px;
    flex: 1 1 auto;
    min-height: 0;
    height: 100%;
    overflow-y: auto !important;
    overflow-x: hidden;
    overscroll-behavior: contain;
  }
  @media (max-width: 1023px) {
    .clp-summary-accordion-list {
      max-height: none !important;
      height: auto !important;
      overflow: visible !important;
      overflow-y: visible !important;
      padding-bottom: 16px;
    }
  }

  .clp-summary-section-box {
    border: 1px solid var(--lp-border, #edf0f5);
    border-radius: 10px;
    background: var(--lp-bg-card, #ffffff);
    overflow: hidden;
    flex-shrink: 0;
    transition: border-color 0.18s ease;
  }
  .clp-summary-section-box.is-active-step {
    border-color: #93c5fd;
    box-shadow: 0 0 0 1px rgba(37, 99, 235, 0.15);
  }

  .clp-summary-section-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 9px 12px;
    cursor: pointer;
    user-select: none;
    background: var(--lp-bg-card-secondary, #f8fafc);
    transition: background 0.15s ease;
  }
  .clp-summary-section-header:hover {
    background: #f1f5f9;
  }

  .clp-summary-section-title-wrap {
    display: flex;
    align-items: center;
    gap: 7px;
    font-size: 12px;
    font-weight: 700;
    color: var(--lp-text-primary, #0f172a);
  }

  .clp-summary-count-badge {
    width: 19px;
    height: 19px;
    border-radius: 50%;
    background: #f1f5f9;
    color: #64748b;
    font-size: 10.5px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .clp-summary-count-badge.has-filled {
    background: #dbeafe;
    color: #1d4ed8;
  }

  .clp-summary-section-body {
    padding: 8px 12px 10px;
    display: flex;
    flex-direction: column;
    gap: 7px;
    border-top: 1px solid var(--lp-border-subtle, #EEF1F6);
    background: var(--lp-bg-card, #ffffff);
  }

  .clp-summary-field-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 11.5px;
    gap: 8px;
  }
  .clp-summary-field-label {
    color: var(--lp-text-muted, #94a3b8);
    font-weight: 500;
    white-space: nowrap;
  }
  .clp-summary-field-val {
    font-weight: 600;
    color: var(--lp-text-primary, #0f172a);
    text-align: right;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 155px;
  }
  .clp-summary-field-val.empty-val {
    color: var(--lp-text-muted, #94a3b8);
    font-weight: 400;
  }

  /* ── UTILITY CARD IN LIVE SUMMARY ── */
  .clp-summary-utility-card {
    background: var(--lp-bg-card, #ffffff);
    border: 1px solid var(--lp-border, #edf0f5);
    border-radius: 12px;
    overflow: hidden;
    flex-shrink: 0;
    margin-top: 4px;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
  }
  .clp-summary-util-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 12px;
    border-bottom: 1px solid var(--lp-border-subtle, #EEF1F6);
  }
  .clp-summary-util-row:last-child {
    border-bottom: none;
  }
  .clp-summary-util-btn {
    width: 28px;
    height: 28px;
    border-radius: 7px;
    border: 1px solid var(--lp-border, #edf0f5);
    background: var(--lp-bg-card, #ffffff);
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    color: var(--lp-text-primary, #0f172a);
    transition: all 0.15s ease;
  }
  .clp-summary-util-btn:hover {
    background: var(--lp-bg-card-secondary, #f8fafc);
    border-color: var(--lp-accent-primary, #2563eb);
  }

  /* ── 5. MAIN WORKSPACE & SECTION CARDS ── */
  .clp-workspace {
    flex: 1;
    overflow-y: auto;
    overflow-x: hidden;
    padding: 16px 24px 32px;
    box-sizing: border-box;
    width: 100%;
  }
  @media (max-width: 767px) { .clp-workspace { padding: 12px 14px 24px; } }

  .clp-main-content-layout {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 330px;
    gap: 20px;
    align-items: flex-start;
    width: 100%;
    box-sizing: border-box;
  }
  @media (max-width: 1023px) {
    .clp-main-content-layout { grid-template-columns: minmax(0, 1fr); }
  }

  .clp-form-column {
    width: 100%;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .clp-section-card {
    background: var(--lp-bg-card);
    border: 1px solid var(--lp-border);
    border-radius: 10px;
    box-shadow: var(--lp-card-shadow);
    transition: all 0.2s ease;
    overflow: visible;
  }
  .clp-section-card:hover {
    border-color: #94A3B8;
  }
  [data-theme="dark"] .clp-section-card:hover {
    border-color: var(--lp-accent-primary, #00A878);
  }
  .clp-section-header {
    padding: 10px 18px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    user-select: none;
    border-bottom: 1px solid var(--lp-border-subtle);
    background: var(--lp-bg-card);
    border-radius: 9px 9px 0 0;
    cursor: pointer;
  }
  .clp-section-card.is-collapsed {
    overflow: hidden;
    border-radius: 10px;
  }
  .clp-section-card.is-collapsed .clp-section-header {
    border-bottom: none !important;
    border-radius: 9px !important;
  }
  .clp-section-header-left {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .clp-section-number-badge {
    width: 24px;
    height: 24px;
    border-radius: 6px;
    background: var(--lp-accent-soft);
    color: var(--lp-accent-soft-text);
    font-size: 11px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    border: 1px solid rgba(37, 99, 235, 0.25);
  }
  [data-theme="dark"] .clp-section-number-badge,
  html[data-theme="dark"] .clp-section-number-badge {
    background: var(--lp-accent-soft, rgba(0, 168, 120, 0.12)) !important;
    color: var(--lp-accent-primary, #00A878) !important;
    border: 1px solid rgba(0, 168, 120, 0.25) !important;
  }
  .clp-section-title-wrap {
    display: flex;
    flex-direction: column;
    gap: 1px;
    min-width: 0;
  }
  .clp-section-title {
    font-size: 13.5px;
    font-weight: 700;
    color: var(--lp-text-primary);
    letter-spacing: -0.01em;
    margin: 0;
    display: flex;
    align-items: center;
    gap: 8px;
    word-break: break-word;
  }
  .clp-section-desc {
    font-size: 11.5px;
    color: var(--lp-text-secondary);
    margin: 0;
    word-break: break-word;
  }
  .clp-section-body {
    padding: 13px 18px;
  }
  @media (max-width: 767px) {
    .clp-section-header {
      padding: 10px 14px;
    }
    .clp-section-header-left {
      gap: 10px;
    }
    .clp-section-title {
      font-size: 13px;
    }
    .clp-section-desc {
      font-size: 11px;
    }
    .clp-section-body {
      padding: 12px 14px;
    }
    .clp-connection-card {
      padding: 8px 12px !important;
      min-height: 42px !important;
    }
  }
  @media (max-width: 429px) {
    .clp-section-header {
      padding: 8px 12px;
    }
    .clp-section-header-left {
      gap: 8px;
    }
    .clp-section-number-badge {
      width: 22px;
      height: 22px;
      font-size: 10px;
    }
    .clp-section-title {
      font-size: 12.5px;
    }
    .clp-section-desc {
      font-size: 10.5px;
    }
    .clp-section-body {
      padding: 10px 12px;
    }
    .clp-connections-grid {
      grid-template-columns: 1fr !important;
      gap: 8px !important;
    }
    .clp-connection-card {
      padding: 7px 10px !important;
      min-height: 38px !important;
      border-radius: 7px !important;
    }
    .clp-connection-icon {
      width: 26px !important;
      height: 26px !important;
      border-radius: 5px !important;
    }
    .clp-connection-icon svg {
      width: 13px !important;
      height: 13px !important;
    }
    .clp-connection-title {
      font-size: 12px !important;
    }
    .clp-connection-sub {
      font-size: 10px !important;
    }
    .clp-connection-btn {
      padding: 3px 8px !important;
      font-size: 10.5px !important;
      height: 24px !important;
      border-radius: 4px !important;
    }
  }
  @media (max-width: 380px) {
    .clp-section-header {
      padding: 7px 10px;
    }
    .clp-section-title {
      font-size: 12px;
    }
    .clp-connection-card {
      padding: 6px 8px !important;
      min-height: 36px !important;
    }
    .clp-connection-icon {
      width: 24px !important;
      height: 24px !important;
    }
    .clp-connection-icon svg {
      width: 12px !important;
      height: 12px !important;
    }
    .clp-connection-title {
      font-size: 11.5px !important;
    }
    .clp-connection-sub {
      font-size: 9.5px !important;
    }
  }

  .details-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
    gap: 9px 16px;
    width: 100%;
    min-width: 0;
    box-sizing: border-box;
  }
  .details-grid-2col {
    grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
  }
  @media (max-width: 1279px) and (min-width: 768px) {
    .details-grid { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; gap: 12px 16px; }
  }
  @media (max-width: 767px) and (min-width: 600px) {
    .details-grid { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; gap: 12px 14px; }
  }

  /* Box 05 Responsive Flow */
  .clp-box05-net-total { order: 1; }
  .clp-box05-total-taxes { order: 2; }
  .clp-box05-grand-total { order: 3; }
  .clp-box05-rounding { order: 4; }
  .clp-box05-in-words { order: 5; grid-column: 1 / -1 !important; }

  /* Box 05 & ItemTable Footer: Large and Medium Screens (>= 768px): Label on Left, Input on Right, Amount at Right End */
  @media (min-width: 768px) {
    .clp-box05-horizontal-field,
    .so-footer-total-field {
      display: flex !important;
      flex-direction: row !important;
      align-items: center !important;
      justify-content: space-between !important;
      gap: 12px !important;
    }
    .clp-box05-horizontal-field .clp-label,
    .so-footer-total-field .so-label {
      flex: 0 0 135px !important;
      width: 135px !important;
      min-width: 135px !important;
      margin-bottom: 0 !important;
      white-space: nowrap !important;
    }
    .clp-discount-col2 .clp-label {
      flex: 0 0 215px !important;
      width: 215px !important;
      min-width: 215px !important;
      max-width: 215px !important;
    }
    .clp-box05-horizontal-field .clp-input,
    .clp-box05-horizontal-field .clp-select,
    .so-footer-total-field .so-input {
      flex: 1 1 auto !important;
      min-width: 0 !important;
      height: 32px !important;
      font-size: 12.5px !important;
      border-radius: 6px !important;
    }
    .clp-box05-horizontal-field .clp-input-amount,
    .clp-box05-net-total .clp-input,
    .clp-box05-total-taxes .clp-input,
    .clp-box05-grand-total .clp-input {
      text-align: right !important;
      font-variant-numeric: tabular-nums !important;
      padding-right: 12px !important;
    }
  }

  /* Box 05 & ItemTable Footer: Small Screens (< 768px): Reverted to previous layout (Label on Top, Input Below, Left-aligned) */
  @media (max-width: 767px) {
    .clp-box05-horizontal-field,
    .so-footer-total-field {
      display: flex !important;
      flex-direction: column !important;
      align-items: stretch !important;
      gap: 3px !important;
    }
    .clp-box05-horizontal-field .clp-label,
    .so-footer-total-field .so-label {
      width: 100% !important;
      min-width: 0 !important;
      flex: none !important;
      margin-bottom: 0 !important;
      white-space: normal !important;
    }
    .clp-box05-horizontal-field .clp-input,
    .clp-box05-horizontal-field .clp-select,
    .so-footer-total-field .so-input {
      width: 100% !important;
      flex: none !important;
    }
    .clp-box05-horizontal-field .clp-input-amount,
    .clp-box05-net-total .clp-input,
    .clp-box05-total-taxes .clp-input,
    .clp-box05-grand-total .clp-input {
      text-align: left !important;
      padding-right: 10px !important;
    }
  }

  .clp-box05-partner { grid-column: span 1; }

  @media (max-width: 1279px) {
    .clp-box05-rounding { order: 4 !important; }
    .clp-box05-in-words { order: 5 !important; grid-column: 1 / -1 !important; }
  }
  @media (max-width: 480px) {
    .clp-box05-rounding .clp-label span {
      font-size: 11px !important;
    }
    .clp-box05-rounding .clp-switch-badge {
      display: none !important;
    }
  }

  @media (max-width: 599px) {
    .clp-section-body {
      padding: 10px 10px !important;
    }
    .details-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
      gap: 8px 8px !important;
      align-items: start !important;
    }
    .clp-field-full {
      grid-column: 1 / -1 !important;
    }
    .clp-field-compact {
      grid-column: span 1 !important;
    }
    .clp-label .clp-label-action {
      display: none !important;
    }
    .clp-label .clp-label-full-text {
      display: none !important;
    }
    .clp-label .clp-label-compact-text {
      display: inline-block !important;
    }
    .clp-label {
      font-size: 11px !important;
      gap: 2px !important;
    }
    .clp-form-group {
      gap: 3px !important;
    }
    .clp-input, .clp-select {
      height: 32px !important;
      font-size: 12px !important;
      padding: 0 8px !important;
      border-radius: 6px !important;
    }
    .clp-textarea {
      min-height: 56px !important;
      font-size: 12px !important;
      padding: 6px 8px !important;
      border-radius: 6px !important;
    }
    .clp-section-footer {
      padding: 0 10px 8px 10px !important;
      gap: 8px !important;
    }
    .clp-btn-nav {
      min-height: 32px !important;
      height: 32px !important;
      font-size: 12px !important;
      padding: 0 14px !important;
      border-radius: 6px !important;
      gap: 4px !important;
    }
  }

  @media (max-width: 429px) {
    .clp-section-header {
      padding: 7px 10px !important;
    }
    .clp-section-body {
      padding: 8px 8px !important;
    }
    .clp-section-title {
      font-size: 12px !important;
    }
    .clp-section-desc {
      font-size: 10px !important;
    }
    .details-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
      gap: 7px 6px !important;
    }
    .clp-label {
      font-size: 10.5px !important;
      line-height: 1.2 !important;
    }
    .clp-form-group {
      gap: 2px !important;
    }
    .clp-input, .clp-select {
      height: 30px !important;
      font-size: 11.5px !important;
      padding: 0 6px !important;
      border-radius: 5px !important;
    }
    .clp-section-footer {
      flex-wrap: nowrap !important;
      padding: 0 8px 8px 8px !important;
      gap: 6px !important;
    }
    .clp-section-footer .clp-btn,
    .clp-section-footer .clp-btn-nav {
      flex: 1 1 0px !important;
      min-height: 32px !important;
      height: 32px !important;
      font-size: 12px !important;
      padding: 0 10px !important;
      border-radius: 6px !important;
    }

    /* Small screen adjustments for SalesTaxTable inside Taxes tab */
    .st-table th, .st-table td,
    .so-table th, .so-table td {
      padding: 4px 5px !important;
      font-size: 11px !important;
    }
    .so-table th {
      font-size: 10px !important;
    }
    .st-table input, .st-table select,
    .so-table input, .so-table select {
      height: 26px !important;
      font-size: 11px !important;
      padding: 0 4px !important;
    }
    .so-totals-panel {
      min-width: 180px !important;
      margin-top: 6px !important;
      gap: 4px !important;
    }
    .so-sum-label {
      font-size: 11px !important;
    }
    .so-sum-input {
      height: 28px !important;
      font-size: 11.5px !important;
      padding: 0 6px !important;
    }

    .clp-toggle-switch {
      gap: 6px !important;
    }
    .clp-toggle-switch .clp-label {
      font-size: 11px !important;
    }
    .clp-switch-track {
      width: 32px !important;
      height: 18px !important;
    }
    .clp-switch-thumb {
      width: 14px !important;
      height: 14px !important;
    }
    .clp-switch-badge {
      font-size: 9.5px !important;
      padding: 1px 4px !important;
    }
  }

  .clp-label .clp-label-compact-text {
    display: none;
  }
  .clp-label .clp-label-full-text {
    display: inline-block;
  }

  /* Form inputs & View values (Exact match with LeadScreen) */
  .clp-form-group {
    display: flex;
    flex-direction: column;
    gap: 3px;
    width: 100%;
    min-width: 0;
    box-sizing: border-box;
  }
  .clp-label {
    font-size: 11.5px;
    font-weight: 600;
    color: var(--lp-text-secondary, #475569);
    letter-spacing: 0.01em;
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 0;
  }
  .clp-required-star { color: #ef4444; margin-left: 3px; font-weight: 600; }

  .clp-input, .clp-select {
    height: 32px;
    padding: 0 10px;
    border: 1px solid var(--lp-border-input, #cbd5e1);
    border-radius: 6px;
    background: var(--lp-bg-input, #ffffff);
    color: var(--lp-text-primary, #0f172a);
    font-size: 12px;
    font-weight: 500;
    font-family: inherit;
    outline: none;
    transition: all 0.15s ease;
    width: 100%;
    box-sizing: border-box;
  }
  .clp-textarea {
    min-height: 56px;
    padding: 6px 10px;
    border: 1px solid var(--lp-border-input, #cbd5e1);
    border-radius: 6px;
    background: var(--lp-bg-input, #ffffff);
    color: var(--lp-text-primary, #0f172a);
    font-size: 12px;
    font-weight: 500;
    font-family: inherit;
    outline: none;
    transition: all 0.15s ease;
    width: 100%;
    box-sizing: border-box;
    resize: vertical;
  }
  .clp-input:hover, .clp-select:hover, .clp-textarea:hover {
    border-color: #94A3B8;
  }
  [data-theme="dark"] .clp-input:hover, [data-theme="dark"] .clp-select:hover, [data-theme="dark"] .clp-textarea:hover {
    border-color: #3E4F63;
  }
  .clp-input:focus, .clp-select:focus, .clp-textarea:focus {
    border-color: var(--lp-accent-primary, #2563eb);
    box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.18);
  }
  [data-theme="dark"] .clp-input:focus, [data-theme="dark"] .clp-select:focus, [data-theme="dark"] .clp-textarea:focus {
    border-color: #00A878;
    box-shadow: 0 0 0 3px rgba(0, 168, 120, 0.25);
  }
  .clp-input:disabled, .clp-select:disabled, .clp-textarea:disabled, fieldset[disabled] .clp-input, fieldset[disabled] .clp-select, fieldset[disabled] .clp-textarea {
    background: var(--lp-bg-input, #f8fafc) !important;
    color: var(--lp-text-secondary, #64748b) !important;
    border-color: var(--lp-border, var(--lp-border-input, #cbd5e1)) !important;
    cursor: not-allowed !important;
    opacity: 0.9;
  }
  [data-theme="dark"] .clp-input:disabled, [data-theme="dark"] .clp-select:disabled, [data-theme="dark"] .clp-textarea:disabled, [data-theme="dark"] fieldset[disabled] .clp-input, [data-theme="dark"] fieldset[disabled] .clp-select, [data-theme="dark"] fieldset[disabled] .clp-textarea {
    background: var(--lp-bg-input, #1B2634) !important;
    color: var(--lp-text-primary, #F1F5F9) !important;
    border-color: var(--lp-border, #293646) !important;
    cursor: not-allowed !important;
    opacity: 0.9;
  }

  /* Modals Overlay */
  .modal-overlay {
    position: fixed; inset: 0; background: rgba(15, 14, 30, 0.45); display: flex; align-items: center; justify-content: center; z-index: 1100; backdrop-filter: blur(6px);
  }

  /* ── DARK MODE OVERRIDES: Items & Products (ItemTable) ── */
  @media (max-width: 767px) {
    .clp-section-body-items {
      padding: 8px 10px !important;
    }
    .so-card {
      padding: 12px 10px !important;
      margin-bottom: 8px !important;
      border-radius: 8px !important;
    }
    .so-table th {
      padding: 6px 8px !important;
      font-size: 11px !important;
    }
    .so-table td {
      padding: 4px 6px !important;
    }
    .so-ti, .ro-cell {
      height: 28px !important;
      font-size: 12px !important;
      padding: 0 6px !important;
    }
    .so-btn-ghost {
      padding: 3px 8px !important;
      font-size: 11.5px !important;
      height: 28px !important;
    }
    .so-input, .so-select, .so-sum-input {
      height: 32px !important;
      font-size: 12px !important;
      padding: 0 8px !important;
    }
    .so-label {
      font-size: 10px !important;
    }
    .so-two-col {
      gap: 10px !important;
    }
  }
  @media (max-width: 429px) {
    .clp-section-body-items {
      padding: 6px 8px !important;
    }
    .so-card {
      padding: 8px 6px !important;
    }
    .so-table th {
      padding: 5px 6px !important;
      font-size: 10px !important;
    }
    .so-table td {
      padding: 3px 4px !important;
    }
    .so-ti, .ro-cell {
      height: 26px !important;
      font-size: 11px !important;
      padding: 0 4px !important;
      min-width: 60px !important;
    }
    .so-btn-ghost {
      padding: 2px 7px !important;
      font-size: 10.5px !important;
      height: 25px !important;
    }
    .so-input, .so-select, .so-sum-input {
      height: 28px !important;
      font-size: 11.5px !important;
      padding: 0 6px !important;
    }
    .so-label {
      font-size: 9.5px !important;
      letter-spacing: 0.3px !important;
    }
  }

  [data-theme="dark"] .so-card,
  html[data-theme="dark"] .so-card {
    background: var(--lp-bg-card, #151D27) !important;
    border-color: var(--lp-border, #293646) !important;
    color: var(--lp-text-primary, #F1F5F9) !important;
    box-shadow: var(--lp-card-shadow, 0 4px 20px rgba(0, 0, 0, 0.25)) !important;
  }
  [data-theme="dark"] .so-card-header,
  html[data-theme="dark"] .so-card-header {
    border-bottom-color: var(--lp-border-subtle, #202C39) !important;
  }
  [data-theme="dark"] .so-card-title,
  html[data-theme="dark"] .so-card-title {
    color: var(--lp-text-primary, #F1F5F9) !important;
  }
  [data-theme="dark"] .so-table-wrap,
  html[data-theme="dark"] .so-table-wrap {
    border-color: var(--lp-border, #293646) !important;
    background: var(--lp-bg-card, #151D27) !important;
  }
  [data-theme="dark"] .so-table th,
  html[data-theme="dark"] .so-table th {
    background: var(--lp-bg-main, #0B1118) !important;
    color: var(--lp-text-secondary, #94A3B8) !important;
    border-bottom-color: var(--lp-border, #293646) !important;
  }
  [data-theme="dark"] .so-table td,
  html[data-theme="dark"] .so-table td {
    border-bottom-color: var(--lp-border-subtle, #202C39) !important;
    color: var(--lp-text-primary, #F1F5F9) !important;
  }
  [data-theme="dark"] .so-ti,
  html[data-theme="dark"] .so-ti {
    color: var(--lp-text-primary, #F1F5F9) !important;
    background: transparent !important;
    border-color: transparent !important;
  }
  [data-theme="dark"] .so-ti:hover,
  [data-theme="dark"] .so-ti:focus,
  html[data-theme="dark"] .so-ti:hover,
  html[data-theme="dark"] .so-ti:focus {
    background: var(--lp-bg-input, #1B2634) !important;
    border-color: var(--lp-border, #293646) !important;
  }
  [data-theme="dark"] .so-ti.num,
  html[data-theme="dark"] .so-ti.num {
    background: var(--lp-bg-input, #1B2634) !important;
    border-color: var(--lp-border, #293646) !important;
    color: var(--lp-text-primary, #F1F5F9) !important;
  }
  [data-theme="dark"] .so-ti.num:focus,
  html[data-theme="dark"] .so-ti.num:focus {
    border-color: var(--lp-accent-primary, #00A878) !important;
  }
  [data-theme="dark"] .ro-cell,
  html[data-theme="dark"] .ro-cell {
    background: var(--lp-bg-input, #1B2634) !important;
    color: var(--lp-text-primary, #F1F5F9) !important;
    border: 1px solid var(--lp-border, #293646);
  }
  [data-theme="dark"] .so-btn-ghost,
  html[data-theme="dark"] .so-btn-ghost {
    background: var(--lp-btn-secondary-bg, #1B2634) !important;
    border-color: var(--lp-btn-secondary-border, #293646) !important;
    color: var(--lp-btn-secondary-text, #F1F5F9) !important;
  }
  [data-theme="dark"] .so-btn-ghost:hover,
  html[data-theme="dark"] .so-btn-ghost:hover {
    background: var(--lp-btn-secondary-hover, #202C39) !important;
    border-color: var(--lp-accent-primary, #00A878) !important;
  }
  [data-theme="dark"] .so-label,
  html[data-theme="dark"] .so-label {
    color: var(--lp-text-secondary, #94A3B8) !important;
  }
  [data-theme="dark"] .so-input,
  html[data-theme="dark"] .so-input,
  [data-theme="dark"] .so-select,
  html[data-theme="dark"] .so-select,
  [data-theme="dark"] .clp-input,
  html[data-theme="dark"] .clp-input,
  [data-theme="dark"] .clp-select,
  html[data-theme="dark"] .clp-select,
  [data-theme="dark"] .clp-textarea,
  html[data-theme="dark"] .clp-textarea,
  [data-theme="dark"] .clp-input-wrapper input,
  html[data-theme="dark"] .clp-input-wrapper input,
  [data-theme="dark"] .so-select-wrapper input,
  html[data-theme="dark"] .so-select-wrapper input {
    background: var(--lp-bg-input, #1B2634) !important;
    border-color: var(--lp-border-input, #293646) !important;
    color: var(--lp-text-primary, #F1F5F9) !important;
  }
  [data-theme="dark"] .so-input input,
  html[data-theme="dark"] .so-input input {
    color: var(--lp-text-primary, #F1F5F9) !important;
  }
  [data-theme="dark"] .tc-toolbar,
  html[data-theme="dark"] .tc-toolbar {
    background: var(--lp-bg-card, #1B2634) !important;
    border-color: var(--lp-border, #293646) !important;
    border-bottom-color: var(--lp-border-subtle, #202C39) !important;
  }
  [data-theme="dark"] .tc-select,
  html[data-theme="dark"] .tc-select {
    background: var(--lp-bg-input, #1B2634) !important;
    border-color: var(--lp-border, #293646) !important;
    color: var(--lp-text-primary, #F1F5F9) !important;
  }
  [data-theme="dark"] .tc-editor,
  html[data-theme="dark"] .tc-editor {
    background: var(--lp-bg-input, #1B2634) !important;
    border-color: var(--lp-border, #293646) !important;
    color: var(--lp-text-primary, #F1F5F9) !important;
  }
  [data-theme="dark"] .tc-toolbar button,
  html[data-theme="dark"] .tc-toolbar button {
    color: var(--lp-text-secondary, #94A3B8) !important;
  }
  [data-theme="dark"] .tc-toolbar button:hover,
  html[data-theme="dark"] .tc-toolbar button:hover {
    background: var(--lp-btn-secondary-hover, #202C39) !important;
    color: var(--lp-text-primary, #F1F5F9) !important;
  }
  [data-theme="dark"] hr,
  html[data-theme="dark"] hr {
    border-top-color: var(--lp-border-subtle, #202C39) !important;
  }

  /* ── DARK MODE OVERRIDES: Global Addresses (GlobalAddressSection) ── */
  [data-theme="dark"] .search-as-you-type-input-box,
  html[data-theme="dark"] .search-as-you-type-input-box {
    background: var(--lp-bg-input, #1B2634) !important;
    border-color: var(--lp-border-input, #293646) !important;
    color: var(--lp-text-primary, #F1F5F9) !important;
  }
  [data-theme="dark"] .dropdown-options-floating-matrix-box,
  html[data-theme="dark"] .dropdown-options-floating-matrix-box {
    background: var(--lp-dropdown-bg, #151D27) !important;
    border-color: var(--lp-dropdown-border, #293646) !important;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.45) !important;
  }
  [data-theme="dark"] .dropdown-option-row-item,
  html[data-theme="dark"] .dropdown-option-row-item {
    border-bottom-color: var(--lp-border-subtle, #202C39) !important;
  }
  [data-theme="dark"] .dropdown-option-row-item:hover,
  html[data-theme="dark"] .dropdown-option-row-item:hover {
    background: var(--lp-dropdown-hover, #1B2634) !important;
  }
  [data-theme="dark"] .dropdown-option-row-item .title-bold,
  html[data-theme="dark"] .dropdown-option-row-item .title-bold {
    color: var(--lp-text-primary, #F1F5F9) !important;
  }
  [data-theme="dark"] .dropdown-option-row-item .sub-details,
  html[data-theme="dark"] .dropdown-option-row-item .sub-details {
    color: var(--lp-text-muted, #718096) !important;
  }
  [data-theme="dark"] .dropdown-action-option-footer-row,
  html[data-theme="dark"] .dropdown-action-option-footer-row {
    background: var(--lp-bg-main, #0B1118) !important;
    border-top-color: var(--lp-border, #293646) !important;
    color: var(--lp-accent-primary, #00A878) !important;
  }
  [data-theme="dark"] .workspace-empty-grid-notice,
  html[data-theme="dark"] .workspace-empty-grid-notice {
    background: var(--lp-bg-input, #1B2634) !important;
    border-color: var(--lp-border, #293646) !important;
    color: var(--lp-text-secondary, #94A3B8) !important;
  }
  [data-theme="dark"] .customer-label,
  html[data-theme="dark"] .customer-label {
    color: var(--lp-text-secondary, #94A3B8) !important;
  }

  /* ── DARK MODE OVERRIDES: Live Summary Sidebar (Matching LeadScreen) ── */
  [data-theme="dark"] .clp-live-summary-sidebar,
  html[data-theme="dark"] .clp-live-summary-sidebar {
    background: var(--lp-bg-card, #151D27) !important;
    border-color: var(--lp-border, #293646) !important;
    box-shadow: var(--lp-card-shadow, 0 4px 20px rgba(0, 0, 0, 0.25)) !important;
  }
  [data-theme="dark"] .clp-summary-header,
  html[data-theme="dark"] .clp-summary-header {
    background: var(--lp-bg-card, #151D27) !important;
    border-bottom-color: var(--lp-border-subtle, #202C39) !important;
  }
  [data-theme="dark"] .clp-summary-header-left,
  html[data-theme="dark"] .clp-summary-header-left {
    color: var(--lp-text-primary, #F1F5F9) !important;
  }
  [data-theme="dark"] .clp-summary-sparkle-icon,
  html[data-theme="dark"] .clp-summary-sparkle-icon {
    color: var(--lp-accent-primary, #00A878) !important;
  }
  [data-theme="dark"] .clp-summary-doctype-badge,
  html[data-theme="dark"] .clp-summary-doctype-badge {
    background: rgba(0, 168, 120, 0.12) !important;
    color: #34d399 !important;
    border-color: rgba(0, 168, 120, 0.3) !important;
  }
  [data-theme="dark"] .clp-summary-actions-grid,
  html[data-theme="dark"] .clp-summary-actions-grid {
    background: var(--lp-bg-main, #0B1118) !important;
    border-bottom-color: var(--lp-border-subtle, #202C39) !important;
  }
  [data-theme="dark"] .clp-summary-action-btn,
  html[data-theme="dark"] .clp-summary-action-btn {
    background: var(--lp-bg-card, #151D27) !important;
    border-color: var(--lp-border, #293646) !important;
    color: var(--lp-text-secondary, #94A3B8) !important;
  }
  [data-theme="dark"] .clp-summary-action-btn:hover:not(:disabled),
  html[data-theme="dark"] .clp-summary-action-btn:hover:not(:disabled) {
    border-color: var(--lp-accent-primary, #00A878) !important;
    background: var(--lp-dropdown-hover, #1B2634) !important;
  }
  [data-theme="dark"] .clp-summary-action-label,
  html[data-theme="dark"] .clp-summary-action-label {
    color: var(--lp-text-primary, #F1F5F9) !important;
  }
  [data-theme="dark"] .clp-summary-section-box,
  html[data-theme="dark"] .clp-summary-section-box {
    border-color: var(--lp-border, #293646) !important;
    background: var(--lp-bg-card, #151D27) !important;
  }
  [data-theme="dark"] .clp-summary-section-box.is-active-step,
  html[data-theme="dark"] .clp-summary-section-box.is-active-step {
    border-color: var(--lp-accent-primary, #00A878) !important;
    box-shadow: 0 0 0 1px rgba(0, 168, 120, 0.2) !important;
  }
  [data-theme="dark"] .clp-summary-section-header,
  html[data-theme="dark"] .clp-summary-section-header {
    background: var(--lp-bg-card, #151D27) !important;
  }
  [data-theme="dark"] .clp-summary-section-header:hover,
  html[data-theme="dark"] .clp-summary-section-header:hover {
    background: var(--lp-dropdown-hover, #1B2634) !important;
  }
  [data-theme="dark"] .clp-summary-section-title-wrap,
  html[data-theme="dark"] .clp-summary-section-title-wrap {
    color: var(--lp-text-primary, #F1F5F9) !important;
  }
  [data-theme="dark"] .clp-summary-count-badge,
  html[data-theme="dark"] .clp-summary-count-badge {
    background: #1e293b !important;
    color: #94a3b8 !important;
  }
  [data-theme="dark"] .clp-summary-count-badge.has-filled,
  html[data-theme="dark"] .clp-summary-count-badge.has-filled {
    background: rgba(0, 168, 120, 0.18) !important;
    color: #34d399 !important;
  }
  [data-theme="dark"] .clp-summary-section-body,
  html[data-theme="dark"] .clp-summary-section-body {
    border-top-color: var(--lp-border-subtle, #202C39) !important;
    background: var(--lp-bg-card, #151D27) !important;
  }
  [data-theme="dark"] .clp-summary-field-label,
  html[data-theme="dark"] .clp-summary-field-label {
    color: var(--lp-text-secondary, #94A3B8) !important;
  }
  [data-theme="dark"] .clp-summary-field-val,
  html[data-theme="dark"] .clp-summary-field-val {
    color: var(--lp-text-primary, #F1F5F9) !important;
  }
  [data-theme="dark"] .clp-summary-field-val.empty-val,
  html[data-theme="dark"] .clp-summary-field-val.empty-val {
    color: var(--lp-text-muted, #718096) !important;
  }
  [data-theme="dark"] .clp-summary-utility-card,
  html[data-theme="dark"] .clp-summary-utility-card {
    background: var(--lp-bg-card, #151D27) !important;
    border-color: var(--lp-border, #293646) !important;
  }
  [data-theme="dark"] .clp-summary-util-row,
  html[data-theme="dark"] .clp-summary-util-row {
    border-bottom-color: var(--lp-border-subtle, #202C39) !important;
  }
  [data-theme="dark"] .clp-summary-util-btn,
  html[data-theme="dark"] .clp-summary-util-btn {
    background: var(--lp-bg-card, #151D27) !important;
    border-color: var(--lp-border, #293646) !important;
    color: var(--lp-text-primary, #F1F5F9) !important;
  }
  [data-theme="dark"] .clp-summary-identity-header,
  html[data-theme="dark"] .clp-summary-identity-header {
    background: var(--lp-bg-card, #151D27) !important;
    border-bottom-color: var(--lp-border-subtle, #202C39) !important;
  }
  [data-theme="dark"] .clp-summary-avatar,
  html[data-theme="dark"] .clp-summary-avatar {
    background: rgba(0, 168, 120, 0.18) !important;
    color: #34d399 !important;
  }
  [data-theme="dark"] .clp-summary-identity-name,
  html[data-theme="dark"] .clp-summary-identity-name {
    color: var(--lp-text-primary, #F1F5F9) !important;
  }
  [data-theme="dark"] .clp-summary-identity-sub,
  html[data-theme="dark"] .clp-summary-identity-sub {
    color: var(--lp-text-secondary, #94A3B8) !important;
  }
  [data-theme="dark"] .clp-summary-util-btn:hover,
  html[data-theme="dark"] .clp-summary-util-btn:hover {
    background: var(--lp-dropdown-hover, #1B2634) !important;
    border-color: var(--lp-accent-primary, #00A878) !important;
  }

  /* ── RECORD SIDEBAR DARK MODE OVERRIDES ── */
  [data-theme="dark"] .record-sidebar-root,
  html[data-theme="dark"] .record-sidebar-root {
    background: var(--lp-bg-card, #151D27) !important;
    border-color: var(--lp-border, #293646) !important;
  }
  [data-theme="dark"] .record-sidebar-row,
  html[data-theme="dark"] .record-sidebar-row,
  [data-theme="dark"] .record-sidebar-section,
  html[data-theme="dark"] .record-sidebar-section {
    border-bottom-color: var(--lp-border-subtle, #202C39) !important;
  }
  [data-theme="dark"] .record-sidebar-row-left,
  html[data-theme="dark"] .record-sidebar-row-left {
    color: var(--lp-text-primary, #F1F5F9) !important;
  }
  [data-theme="dark"] .record-sidebar-assigned-val,
  html[data-theme="dark"] .record-sidebar-assigned-val {
    color: var(--lp-text-secondary, #94A3B8) !important;
  }
  [data-theme="dark"] .record-sidebar-add-btn,
  html[data-theme="dark"] .record-sidebar-add-btn {
    background: #1B2634 !important;
    border-color: #293646 !important;
    color: #94A3B8 !important;
  }
  [data-theme="dark"] .record-sidebar-add-btn:hover,
  html[data-theme="dark"] .record-sidebar-add-btn:hover {
    background: #243242 !important;
    border-color: #3B4B5E !important;
    color: #F1F5F9 !important;
  }
  [data-theme="dark"] .record-sidebar-attachment-item,
  html[data-theme="dark"] .record-sidebar-attachment-item {
    background: #182230 !important;
    border-color: #263548 !important;
    color: #E2E8F0 !important;
  }
  [data-theme="dark"] .record-sidebar-attachment-item:hover,
  html[data-theme="dark"] .record-sidebar-attachment-item:hover {
    background: #1F2C3E !important;
    border-color: #33455E !important;
  }
  [data-theme="dark"] .record-sidebar-tag-item,
  html[data-theme="dark"] .record-sidebar-tag-item {
    background: #1B2634 !important;
    border-color: #293646 !important;
    color: #94A3B8 !important;
  }

  /* ── COUNTRY CODE SELECTOR ── */
  .country-code-trigger {
    width: 80px;
    height: 38px;
    border: 1px solid var(--clp-input-border, var(--lp-border, #293646));
    border-right: none;
    border-radius: 7px 0 0 7px;
    background: var(--clp-card-subtle, var(--lp-bg-card, #151D27));
    color: var(--clp-text-primary, var(--lp-text-primary, #F1F5F9));
    font-size: 12.5px;
    font-weight: 600;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    flex-shrink: 0;
    user-select: none;
    transition: all 0.15s ease;
  }
  .country-code-trigger:hover {
    background: var(--clp-card-hover, var(--lp-dropdown-hover, #1B2634));
  }

  .country-code-menu {
    position: absolute;
    top: calc(100% + 4px);
    left: 0;
    width: 140px;
    background: var(--clp-header-bg, var(--lp-bg-card, #151D27));
    border: 1px solid var(--clp-border, var(--lp-border, #293646));
    border-radius: 8px;
    max-height: 200px;
    overflow-y: auto;
    z-index: 1000;
    box-shadow: 0 10px 25px -5px rgba(0,0,0,0.4);
  }

  .country-code-search-input {
    width: 100%;
    padding: 8px 10px;
    border: none;
    border-bottom: 1px solid var(--clp-border, var(--lp-border, #293646));
    background: var(--clp-input-bg, var(--lp-bg-input, #0D131A));
    color: var(--clp-text-primary, var(--lp-text-primary, #F1F5F9));
    font-size: 12px;
    outline: none;
  }

  .country-code-item {
    padding: 7px 10px;
    font-size: 12px;
    color: var(--clp-text-primary, var(--lp-text-primary, #F1F5F9));
    cursor: pointer;
    border-bottom: 1px solid var(--clp-border-subtle, var(--lp-border-subtle, #202C39));
  }
  .country-code-item:hover {
    background: var(--clp-primary-tint, rgba(0, 168, 120, 0.18));
    color: var(--clp-primary, #00A878);
  }

  /* ── CURRENCY DROPDOWN (MATCHES COUNTRY CODE DROPDOWN DESIGN) ── */
  .currency-dropdown-trigger {
    width: 100%;
    height: 32px;
    border: 1px solid var(--clp-input-border, var(--lp-border, #293646));
    border-radius: 6px;
    background: var(--clp-card-subtle, var(--lp-bg-card, #151D27));
    color: var(--clp-text-primary, var(--lp-text-primary, #F1F5F9));
    font-size: 12px;
    font-weight: 600;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 10px;
    cursor: pointer;
    user-select: none;
    transition: all 0.15s ease;
  }
  .currency-dropdown-trigger:hover {
    background: var(--clp-card-hover, var(--lp-dropdown-hover, #1B2634));
    border-color: var(--lp-accent-primary, #00A878);
  }
  .currency-dropdown-menu {
    position: absolute;
    top: calc(100% + 4px);
    left: 0;
    min-width: 140px;
    width: 100%;
    background: var(--clp-header-bg, var(--lp-bg-card, #151D27));
    border: 1px solid var(--clp-border, var(--lp-border, #293646));
    border-radius: 8px;
    max-height: 200px;
    overflow-y: auto;
    z-index: 1000;
    box-shadow: 0 10px 25px -5px rgba(0,0,0,0.4);
  }
  .currency-dropdown-search-input {
    width: 100%;
    padding: 8px 10px;
    border: none;
    border-bottom: 1px solid var(--clp-border, var(--lp-border, #293646));
    background: var(--clp-input-bg, var(--lp-bg-input, #0D131A));
    color: var(--clp-text-primary, var(--lp-text-primary, #F1F5F9));
    font-size: 12px;
    outline: none;
  }
  .currency-dropdown-item {
    padding: 7px 12px;
    font-size: 12px;
    color: var(--clp-text-primary, var(--lp-text-primary, #F1F5F9));
    cursor: pointer;
    border-bottom: 1px solid var(--clp-border-subtle, var(--lp-border-subtle, #202C39));
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .currency-dropdown-item:hover, .currency-dropdown-item.is-selected {
    background: var(--clp-primary-tint, rgba(0, 168, 120, 0.18));
    color: var(--clp-primary, #00A878);
  }
  @media (max-width: 429px) {
    .currency-dropdown-trigger {
      height: 32px !important;
      font-size: 12px !important;
      padding: 0 8px !important;
    }
  }

  /* ── PARTY / CUSTOM DROPDOWN LIST ── */
  .custom-dropdown-menu {
    position: absolute;
    top: calc(100% + 4px);
    left: 0;
    right: 0;
    background: var(--clp-header-bg, var(--lp-dropdown-bg, var(--lp-bg-card, #151D27)));
    border: 1px solid var(--clp-border, var(--lp-dropdown-border, var(--lp-border, #293646)));
    border-radius: 8px;
    box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.4), 0 8px 10px -6px rgba(0, 0, 0, 0.2);
    z-index: 1000;
    max-height: 240px;
    overflow-y: auto;
    padding: 4px 0;
  }
  .custom-dropdown-menu .dropdown-item {
    padding: 8px 12px;
    cursor: pointer;
    font-size: 12.5px;
    color: var(--clp-text-primary, var(--lp-dropdown-text, var(--lp-text-primary, #F1F5F9)));
    border-bottom: 1px solid var(--clp-border-subtle, var(--lp-border-subtle, #202C39));
    transition: background 0.12s ease, color 0.12s ease;
    min-height: 36px;
    display: flex;
    align-items: center;
    box-sizing: border-box;
    text-align: left;
  }
  .custom-dropdown-menu .dropdown-item:last-child {
    border-bottom: none;
  }
  .custom-dropdown-menu .dropdown-item:hover {
    background: var(--clp-primary-tint, rgba(0, 168, 120, 0.15));
    color: var(--clp-primary, var(--lp-accent-primary, #00A878));
  }
  [data-theme="light"] .custom-dropdown-menu,
  html[data-theme="light"] .custom-dropdown-menu {
    background: #ffffff;
    border-color: #e2e8f0;
    box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.05);
  }
  [data-theme="light"] .custom-dropdown-menu .dropdown-item,
  html[data-theme="light"] .custom-dropdown-menu .dropdown-item {
    color: #1e293b;
    border-bottom-color: #f1f5f9;
  }
  [data-theme="light"] .custom-dropdown-menu .dropdown-item:hover,
  html[data-theme="light"] .custom-dropdown-menu .dropdown-item:hover {
    background: #ecfdf5;
    color: #059669;
  }

  /* ── MODERN ON/OFF TOGGLE SWITCH (STOCK SETTINGS DESIGN) ── */
  .clp-toggle-switch {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    cursor: pointer;
    user-select: none;
    padding: 3px 0;
  }
  .clp-switch-track {
    position: relative;
    display: inline-block;
    width: 38px;
    height: 20px;
    background: #e2e8f0;
    border: 1.2px solid #cbd5e1;
    border-radius: 6px;
    transition: background 0.22s ease, border-color 0.22s ease, box-shadow 0.22s ease;
    flex-shrink: 0;
    box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.05);
    box-sizing: border-box;
    cursor: pointer;
  }
  .clp-switch-track.is-on {
    background: #16a34a !important;
    border-color: #15803d !important;
    box-shadow: 0 1.5px 5px rgba(22, 163, 74, 0.28) !important;
  }
  .clp-switch-icon {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    display: flex;
    align-items: center;
    justify-content: center;
    pointer-events: none;
    transition: opacity 0.18s ease, transform 0.18s ease;
  }
  .clp-switch-icon-check {
    left: 4.5px;
    opacity: 0;
    transform: translateY(-50%) scale(0.65);
  }
  .clp-switch-icon-cross {
    right: 4.5px;
    opacity: 1;
    transform: translateY(-50%) scale(1);
  }
  .clp-switch-track.is-on .clp-switch-icon-check {
    opacity: 1;
    transform: translateY(-50%) scale(1);
  }
  .clp-switch-track.is-on .clp-switch-icon-cross {
    opacity: 0;
    transform: translateY(-50%) scale(0.65);
  }
  .clp-switch-thumb {
    position: absolute;
    top: 1px;
    left: 1.5px;
    width: 16px;
    height: 16px;
    background: #ffffff;
    border-radius: 4.5px;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.18), 0 0.5px 1px rgba(0, 0, 0, 0.08);
    transition: transform 0.2s cubic-bezier(0.4, 0, 0.2, 1), background-color 0.2s ease;
    display: flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
  }
  .clp-switch-track.is-on .clp-switch-thumb {
    transform: translateX(17.5px);
  }
  .clp-switch-grip {
    display: flex;
    align-items: center;
    gap: 1.5px;
    pointer-events: none;
  }
  .clp-switch-grip span {
    display: block;
    width: 1.2px;
    height: 7.5px;
    background: #cbd5e1;
    border-radius: 1px;
    transition: background 0.2s ease;
  }
  .clp-toggle-switch:hover .clp-switch-track.is-off {
    background: #cbd5e1;
  }
  .clp-toggle-switch:hover .clp-switch-track.is-on {
    opacity: 0.95;
  }

  /* Dark theme toggle track & thumb */
  [data-theme="dark"] .clp-switch-track,
  html[data-theme="dark"] .clp-switch-track {
    background: #1E293B;
    border: 1.2px solid #334155;
    box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.3);
  }
  [data-theme="dark"] .clp-switch-track.is-on,
  html[data-theme="dark"] .clp-switch-track.is-on {
    background: #16a34a !important;
    border-color: #22c55e !important;
    box-shadow: 0 0 8px rgba(34, 197, 94, 0.4) !important;
  }
  [data-theme="dark"] .clp-toggle-switch:hover .clp-switch-track.is-off,
  html[data-theme="dark"] .clp-toggle-switch:hover .clp-switch-track.is-off {
    background: #334155;
  }
  [data-theme="dark"] .clp-switch-thumb,
  html[data-theme="dark"] .clp-switch-thumb {
    background: #F8FAFC;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.5);
  }
  [data-theme="dark"] .clp-switch-grip span,
  html[data-theme="dark"] .clp-switch-grip span {
    background: #94A3B8;
  }
  [data-theme="dark"] .clp-switch-icon-cross svg,
  html[data-theme="dark"] .clp-switch-icon-cross svg {
    stroke: #94A3B8;
  }

  /* ON / OFF Badge status tag */
  .clp-switch-badge {
    font-size: 9.5px;
    font-weight: 700;
    padding: 1px 5px;
    border-radius: 4px;
    letter-spacing: 0.03em;
    transition: all 0.2s ease;
    text-transform: uppercase;
  }
  .clp-switch-badge.is-off {
    background: #F1F5F9;
    color: #64748B;
    border: 1px solid #E2E8F0;
  }
  .clp-switch-badge.is-on {
    background: #DCFCE7;
    color: #15803D;
    border: 1px solid #BBF7D0;
  }
  [data-theme="dark"] .clp-switch-badge.is-off,
  html[data-theme="dark"] .clp-switch-badge.is-off {
    background: rgba(100, 116, 139, 0.15);
    color: #94A3B8;
    border: 1px solid rgba(148, 163, 184, 0.2);
  }
  [data-theme="dark"] .clp-switch-badge.is-on,
  html[data-theme="dark"] .clp-switch-badge.is-on {
    background: rgba(22, 163, 74, 0.2);
    color: #4ADE80;
    border: 1px solid rgba(74, 222, 128, 0.3);
  }

  /* ── MODERN SAAS MODAL SYSTEM (Dark & Light Theme) ── */
  .clp-modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(15, 23, 42, 0.65);
    backdrop-filter: blur(6px);
    -webkit-backdrop-filter: blur(6px);
    z-index: 1200;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
    animation: clpFadeIn 0.2s ease-out;
  }
  @keyframes clpFadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }
  @keyframes clpSlideUp {
    from { opacity: 0; transform: translateY(12px) scale(0.97); }
    to { opacity: 1; transform: translateY(0) scale(1); }
  }
  .clp-modal-box {
    background: var(--lp-bg-card, #ffffff);
    color: var(--lp-text-primary, #0f172a);
    border: 1px solid var(--lp-border, #e2e8f0);
    border-radius: 18px;
    width: 480px;
    max-width: 100%;
    box-shadow: 0 20px 45px -10px rgba(0, 0, 0, 0.3), 0 0 0 1px rgba(255, 255, 255, 0.05);
    overflow: hidden;
    animation: clpSlideUp 0.22s cubic-bezier(0.16, 1, 0.3, 1);
    display: flex;
    flex-direction: column;
  }
  .clp-modal-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 18px 22px;
    border-bottom: 1px solid var(--lp-border-subtle, #f1f5f9);
    background: var(--lp-bg-card-secondary, #fafbfc);
  }
  [data-theme="dark"] .clp-modal-header,
  html[data-theme="dark"] .clp-modal-header {
    background: #111923;
    border-bottom-color: #202C39;
  }
  .clp-modal-header-left {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .clp-modal-icon-badge {
    width: 36px;
    height: 36px;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .clp-modal-icon-badge.danger {
    background: rgba(239, 68, 68, 0.12);
    color: #ef4444;
    border: 1px solid rgba(239, 68, 68, 0.25);
  }
  .clp-modal-icon-badge.primary {
    background: var(--lp-accent-soft, rgba(37, 99, 235, 0.1));
    color: var(--lp-accent-primary, #2563eb);
    border: 1px solid rgba(37, 99, 235, 0.2);
  }
  .clp-modal-title {
    font-size: 16px;
    font-weight: 700;
    color: var(--lp-text-primary, #0f172a);
    margin: 0;
    line-height: 1.25;
  }
  .clp-modal-subtitle {
    font-size: 12px;
    color: var(--lp-text-muted, #94a3b8);
    margin-top: 2px;
  }
  .clp-modal-close-btn {
    width: 32px;
    height: 32px;
    border-radius: 8px;
    border: 1px solid transparent;
    background: transparent;
    color: var(--lp-text-muted, #94a3b8);
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.15s ease;
  }
  .clp-modal-close-btn:hover {
    background: var(--lp-btn-secondary-hover, #f1f5f9);
    color: var(--lp-text-primary, #0f172a);
    border-color: var(--lp-border, #e2e8f0);
  }
  [data-theme="dark"] .clp-modal-close-btn:hover,
  html[data-theme="dark"] .clp-modal-close-btn:hover {
    background: #1B2634;
    color: #ffffff;
    border-color: #293646;
  }
  .clp-modal-body {
    padding: 22px;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
  .clp-modal-field {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .clp-modal-label {
    font-size: 12.5px;
    font-weight: 600;
    color: var(--lp-text-primary, #1e293b);
    display: flex;
    align-items: center;
    gap: 4px;
  }
  [data-theme="dark"] .clp-modal-label,
  html[data-theme="dark"] .clp-modal-label {
    color: #cbd5e1;
  }
  .clp-modal-input,
  .clp-modal-select,
  .clp-modal-textarea {
    width: 100%;
    padding: 9px 12px;
    border-radius: 9px;
    font-size: 13px;
    font-family: inherit;
    background: var(--lp-bg-input, #ffffff);
    color: var(--lp-text-primary, #0f172a);
    border: 1px solid var(--lp-border-input, #cbd5e1);
    box-sizing: border-box;
    outline: none;
    transition: all 0.15s ease;
  }
  .clp-modal-input:focus,
  .clp-modal-select:focus,
  .clp-modal-textarea:focus {
    border-color: var(--lp-accent-primary, #2563eb);
    box-shadow: 0 0 0 3px var(--lp-accent-soft, rgba(37, 99, 235, 0.15));
  }
  [data-theme="dark"] .clp-modal-input,
  [data-theme="dark"] .clp-modal-select,
  [data-theme="dark"] .clp-modal-textarea,
  html[data-theme="dark"] .clp-modal-input,
  html[data-theme="dark"] .clp-modal-select,
  html[data-theme="dark"] .clp-modal-textarea {
    background: #151D27;
    border-color: #293646;
    color: #F1F5F9;
  }
  [data-theme="dark"] .clp-modal-input:focus,
  [data-theme="dark"] .clp-modal-select:focus,
  [data-theme="dark"] .clp-modal-textarea:focus,
  html[data-theme="dark"] .clp-modal-input:focus,
  html[data-theme="dark"] .clp-modal-select:focus,
  html[data-theme="dark"] .clp-modal-textarea:focus {
    border-color: #00A878;
    box-shadow: 0 0 0 3px rgba(0, 168, 120, 0.2);
  }
  .clp-modal-footer {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 12px;
    padding: 16px 22px;
    border-top: 1px solid var(--lp-border-subtle, #f1f5f9);
    background: var(--lp-bg-card-secondary, #fafbfc);
  }
  [data-theme="dark"] .clp-modal-footer,
  html[data-theme="dark"] .clp-modal-footer {
    background: #111923;
    border-top-color: #202C39;
  }
  .clp-modal-btn-cancel {
    padding: 8px 16px;
    border-radius: 9px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    background: var(--lp-btn-secondary-bg, #ffffff);
    color: var(--lp-text-primary, #0f172a);
    border: 1px solid var(--lp-btn-secondary-border, #cbd5e1);
    transition: all 0.15s ease;
  }
  .clp-modal-btn-cancel:hover {
    background: var(--lp-btn-secondary-hover, #f1f5f9);
    border-color: #94a3b8;
  }
  [data-theme="dark"] .clp-modal-btn-cancel,
  html[data-theme="dark"] .clp-modal-btn-cancel {
    background: #1B2634;
    color: #F1F5F9;
    border-color: #293646;
  }
  [data-theme="dark"] .clp-modal-btn-cancel:hover,
  html[data-theme="dark"] .clp-modal-btn-cancel:hover {
    background: #202C39;
    border-color: #3e4f63;
  }
  .clp-modal-btn-danger {
    padding: 8px 20px;
    border-radius: 9px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    background: #dc2626;
    color: #ffffff;
    border: 1px solid #b91c1c;
    box-shadow: 0 2px 6px rgba(220, 38, 38, 0.3);
    transition: all 0.15s ease;
  }
  .clp-modal-btn-danger:hover {
    background: #b91c1c;
    box-shadow: 0 4px 10px rgba(220, 38, 38, 0.4);
  }
  [data-theme="dark"] .clp-modal-btn-danger,
  html[data-theme="dark"] .clp-modal-btn-danger {
    background: #dc2626;
    border-color: #ef4444;
  }
  [data-theme="dark"] .clp-modal-btn-danger:hover,
  html[data-theme="dark"] .clp-modal-btn-danger:hover {
    background: #ef4444;
  }
  .clp-modal-list-item {
    padding: 10px 14px;
    border-radius: 8px;
    cursor: pointer;
    font-size: 13px;
    font-weight: 500;
    color: var(--lp-text-primary, #0f172a);
    transition: all 0.12s ease;
    border-bottom: 1px solid var(--lp-border-subtle, #f1f5f9);
  }
  .clp-modal-list-item:hover {
    background: var(--lp-accent-soft, #eff6ff);
    color: var(--lp-accent-primary, #2563eb);
  }
  [data-theme="dark"] .clp-modal-list-item,
  html[data-theme="dark"] .clp-modal-list-item {
    color: #F1F5F9;
    border-bottom-color: #1E293B;
  }
  [data-theme="dark"] .clp-modal-list-item:hover,
  html[data-theme="dark"] .clp-modal-list-item:hover {
    background: rgba(0, 168, 120, 0.16);
    color: #34d399;
  }
`;


  const navigateToCreate = (path, extraState = {}) => {
    try {
      sessionStorage.setItem(`quotationDetailDraft_${id}`, JSON.stringify({
        header,
        items,
        taxes,
        paymentSchedules,
        termsData,
        moreInfoData,
        selectedParty,
        quotationTo,
        activeTab,
      }));
    } catch (_) { }
    navigate(path, { state: { returnUrl: location.pathname, returnTo: location.pathname, ...extraState } });
  };

  const selectedPartyObj = partyList.find(p => String(p.id).toLowerCase() === String(selectedParty).toLowerCase());
  const resolvedPartyName = getPartyDisplayName(selectedPartyObj);
  const partyDisplay = selectedParty
    ? (resolvedPartyName || (isUuid(selectedParty) ? `${quotationTo || 'Party'}` : selectedParty))
    : 'Not Specified';
  const partyPhone = selectedPartyObj?.mobile_no || selectedPartyObj?.phone || selectedPartyObj?.phone_no || selectedPartyObj?.primary_contact_number || '';
  const partyEmail = selectedPartyObj?.email_id || selectedPartyObj?.email || '';
  const grandTotalDisplay = (header.currency || '') + ' ' + (parseFloat(totals.grand_total || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }));


  // Hoisted standard field definitions for QuotationDetail
  const standardMainFields = [
    {
      fieldname: 'series',
      render: () => !getFieldProperty('series', { hidden: false }).hidden && (
        <div key="series" className="clp-form-group" data-fieldname="series" data-original-label="Naming Series">
          <label className="clp-label"><span>{getFieldProperty('series', { label: 'Naming Series' }).label}{getFieldProperty('series', { required: true }).required && <span className="clp-required-star">*</span>}</span></label>
          <ClickToCopy text={header.series} disabled={header.docstatus > 0 || header.status === 'Cancelled'}>
            <input
              type="text"
              value={header.series}
              readOnly
              disabled={getFieldProperty('series', {}).read_only}
              className="clp-input"
              style={{ background: 'var(--lp-bg-input)', opacity: 0.8, cursor: 'not-allowed' }}
              title="Auto-generated quotation ID"
            />
          </ClickToCopy>
        </div>
      )
    },
    {
      fieldname: 'quotation_to',
      render: () => !getFieldProperty('quotation_to', { hidden: false }).hidden && (
        <div key="quotation_to" className="clp-form-group" data-fieldname="quotation_to" data-original-label="Quotation To">
          <label className="clp-label"><span>Quotation To{getFieldProperty('quotation_to', { required: true }).required && <span className="clp-required-star">*</span>}</span></label>
          <select
            className="clp-select"
            value={quotationTo}
            disabled={getFieldProperty('quotation_to', {}).read_only}
            onChange={(e) => {
              const val = e.target.value;
              setQuotationTo(val);
              setSelectedParty('');
              setPartySearch('');
              setAddresses([]);
              userSwitchedPartyType.current = true;
              setHeader(prev => ({ ...prev, customer: '', quotation_to: val }));
            }}
          >
            <option value="Customer">Customer</option>
            <option value="Lead">Lead</option>
          </select>
        </div>
      )
    },
    {
      fieldname: 'customer',
      render: () => !getFieldProperty('customer', { hidden: false }).hidden && (
        <div key="customer" className="clp-form-group" data-fieldname="customer" data-original-label={`${quotationTo} Name`}>
          <label className="clp-label"><span>{quotationTo} Name{getFieldProperty('customer', { required: true }).required && <span className="clp-required-star">*</span>}</span></label>
          <SearchableSelect
            className="clp-input"
            value={selectedParty || header.customer}
            onChange={(val) => {
              setSelectedParty(val);
              setHeader(prev => ({ ...prev, customer: val }));
            }}
            options={partyList.map(p => {
              const label = getPartyDisplayName(p) || `ID #${p.id}`;
              return { value: p.id, label };
            })}
            placeholder={`Select ${quotationTo}...`}
            onCreateNew={() => {
              if (quotationTo === 'Customer') setShowCustomerModal(true);
              else setShowLeadModal(true);
            }}
            createNewText={`+ Create a new ${quotationTo}`}
            isReadOnly={header.docstatus > 0 || header.status === 'Cancelled' || getFieldProperty('customer', {}).read_only}
          />
        </div>
      )
    },
    {
      fieldname: 'date',
      render: () => !getFieldProperty('date', { hidden: false }).hidden && (
        <div key="date" className="clp-form-group" data-fieldname="date" data-original-label="Date">
          <label className="clp-label"><span>{getFieldProperty('date', { label: 'Date' }).label}{getFieldProperty('date', { required: true }).required && <span className="clp-required-star">*</span>}</span></label>
          <input
            type="date"
            name="date"
            className="clp-input"
            value={header.date}
            onChange={handleHeaderChange}
            disabled={getFieldProperty('date', {}).read_only}
            onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }}
          />
        </div>
      )
    },
    {
      fieldname: 'order_type',
      render: () => !getFieldProperty('order_type', { hidden: false }).hidden && (
        <div key="order_type" className="clp-form-group" data-fieldname="order_type" data-original-label="Order Type">
          <label className="clp-label"><span>{getFieldProperty('order_type', { label: 'Order Type' }).label}{getFieldProperty('order_type', { required: true }).required && <span className="clp-required-star">*</span>}</span></label>
          <select
            name="order_type"
            className="clp-select"
            value={header.order_type}
            onChange={handleHeaderChange}
            disabled={getFieldProperty('order_type', {}).read_only}
          >
            <option value="Sales">Sales</option>
            <option value="Maintenance">Maintenance</option>
            <option value="Shopping Cart">Shopping Cart</option>
          </select>
        </div>
      )
    },
    {
      fieldname: 'valid_till',
      render: () => !getFieldProperty('valid_till', { hidden: false }).hidden && (
        <div key="valid_till" className="clp-form-group" data-fieldname="valid_till" data-original-label="Valid Till">
          <label className="clp-label"><span>{getFieldProperty('valid_till', { label: 'Valid Till' }).label}{getFieldProperty('valid_till', { required: true }).required && <span className="clp-required-star">*</span>}</span></label>
          <input
            type="date"
            name="valid_till"
            className="clp-input"
            value={header.valid_till}
            onChange={handleHeaderChange}
            disabled={getFieldProperty('valid_till', {}).read_only}
            onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }}
            min={new Date().toISOString().split('T')[0]}
          />
        </div>
      )
    }
  ];

  const standardCurrencyFields = [
    {
      fieldname: 'currency',
      label: 'Currency',
      required: true,
      order: 1,
      render: () => (
        <div key="currency" className="clp-form-group" data-fieldname="currency" data-original-label="Currency" data-original-required="true">
          <label className="clp-label"><span>{getFieldProperty('currency', { label: 'Currency' }).label}{getFieldProperty('currency', { required: true }).required && <span className="clp-required-star">*</span>}</span></label>
          <SearchableCurrencyDropdown
            options={currencyList}
            value={header.currency}
            onChange={(val) => handleHeaderChange({ target: { name: 'currency', value: val } })}
            disabled={header.docstatus > 0 || getFieldProperty('currency', {}).read_only}
          />
        </div>
      )
    },
    {
      fieldname: 'exchange_rate',
      label: 'Exchange Rate',
      required: false,
      order: 2,
      render: () => (header.currency && companyCurrency && header.currency.trim().substring(0, 3) !== companyCurrency.trim().substring(0, 3)) ? (
        <div key="exchange_rate" className="clp-form-group clp-box05-horizontal-field" data-fieldname="exchange_rate" data-original-label="Exchange Rate">
          <label className="clp-label"><span>{getFieldProperty('exchange_rate', { label: 'Exchange Rate' }).label}{getFieldProperty('exchange_rate', {}).required && <span className="clp-required-star">*</span>}</span></label>
          <input
            type="number"
            name="exchange_rate"
            className="clp-input clp-input-amount"
            value={header.exchange_rate ?? 1}
            onChange={handleHeaderChange}
            step="any"
            min="0"
            placeholder="1"
            disabled={header.docstatus > 0 || getFieldProperty('exchange_rate', {}).read_only}
          />
        </div>
      ) : null
    },
    {
      fieldname: 'scan_barcode',
      label: 'Scan Barcode',
      required: false,
      order: 3,
      render: () => (
        <div key="scan_barcode" className="clp-form-group" data-fieldname="scan_barcode" data-original-label="Scan Barcode">
          <label className="clp-label"><span>{getFieldProperty('scan_barcode', { label: 'Scan Barcode' }).label}{getFieldProperty('scan_barcode', {}).required && <span className="clp-required-star">*</span>}</span></label>
          <input
            type="text"
            name="scan_barcode"
            className="clp-input"
            value={header.scan_barcode || ''}
            onChange={handleHeaderChange}
            placeholder="Scan barcode and press Enter..."
            disabled={header.docstatus > 0 || getFieldProperty('scan_barcode', {}).read_only}
          />
        </div>
      )
    }
  ];

  const allQuotationFields = [
    ...standardMainFields,
    ...standardCurrencyFields
  ];

  if (typeof registerStandardFields === 'function') {
    registerStandardFields(allQuotationFields);
  }

  if (isLoading) {
    return (
      <div className="quotation-detail-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', color: 'var(--lp-text-muted)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <RefreshCw className="animate-spin" size={20} />
          <span>Loading {getDoctypeAlias('Quotation')} Details...</span>
        </div>
      </div>
    );
  }

  return (
    <>
      <style>{pageCss}</style>
      <div className="opp-detail-page" style={{ background: 'var(--lp-bg-main)', color: 'var(--lp-text-primary)', height: '100%', flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* 1. COMPACT 48px TOP HEADER */}
        <header className="clp-header">
          <div className="clp-header-left" style={{ display: "flex", alignItems: "center", gap: "12px", minWidth: 0, flex: "1 1 auto" }}>
            <button
              type="button"
              className="uiverse-back-btn"
              onClick={() => navigate(location.state?.returnUrl || location.state?.returnTo || '/quotations')}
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

            <div style={{
              width: "30px", height: "30px", borderRadius: "8px",
              background: "linear-gradient(135deg, var(--lp-accent-primary) 0%, var(--lp-accent-hover) 100%)",
              color: "#ffffff", display: "flex", alignItems: "center", justifyContent: "center",
              fontWeight: 700, fontSize: "13px", flexShrink: 0
            }}>
              {((partyDisplay && partyDisplay !== 'Not Specified' ? partyDisplay : header.series || 'Q').trim().replace(/^[^a-zA-Z0-9]+/, '')[0] || 'Q').toUpperCase()}
            </div>
            <div className="clp-lead-name-col" style={{ display: "flex", flexDirection: "row", alignItems: "center", justifyContent: "flex-start", gap: "8px", minWidth: 0, flex: "1 1 auto", overflow: "hidden" }}>
              <div className="clp-lead-name-row" style={{ display: "flex", alignItems: "center", justifyContent: "flex-start", gap: "8px", minWidth: 0, flex: "1 1 auto", overflow: "hidden" }}>
                <span className="clp-lead-name" title={partyDisplay && partyDisplay !== 'Not Specified' ? partyDisplay : header.series} style={{ fontSize: "14px", fontWeight: 700, color: "var(--lp-text-primary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  {partyDisplay && partyDisplay !== 'Not Specified' ? partyDisplay : header.series}
                </span>
                {partyDisplay && partyDisplay !== 'Not Specified' && header.series && (
                  <span className="clp-lead-subtitle" title={header.series} style={{ fontSize: "12px", color: "var(--lp-text-muted)", paddingLeft: "8px", borderLeft: "1px solid var(--lp-border)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {header.series}
                  </span>
                )}
                <span
                  style={{
                    height: '20px',
                    padding: '0 8px',
                    borderRadius: '6px',
                    fontSize: '11px',
                    fontWeight: 700,
                    display: 'inline-flex',
                    alignItems: 'center',
                    flexShrink: 0,
                    background:
                      header.status === 'Submitted' ? '#e0f2fe'
                        : header.status === 'Ordered' ? '#dcfce7'
                          : header.status === 'Cancelled' || header.status === 'Lost' ? '#fee2e2'
                            : '#f1f5f9',
                    color:
                      header.status === 'Submitted' ? '#0369a1'
                        : header.status === 'Ordered' ? '#15803d'
                          : header.status === 'Cancelled' || header.status === 'Lost' ? '#b91c1c'
                            : '#475569',
                    border:
                      header.status === 'Submitted' ? '1px solid #bae6fd'
                        : header.status === 'Ordered' ? '1px solid #bbf7d0'
                          : header.status === 'Cancelled' || header.status === 'Lost' ? '1px solid #fecaca'
                            : '1px solid #cbd5e1',
                  }}
                >
                  {header.status || 'Draft'}
                </span>
                {header.docstatus === 0 && isDirty && (
                  <span className="clp-unsaved-badge" style={{ height: '20px', padding: '0 8px', background: '#fef3c7', color: '#92400e', border: '1px solid #fde68a', borderRadius: '6px', fontSize: '11px', fontWeight: 700, display: 'inline-flex', alignItems: 'center', flexShrink: 0 }}>
                    Unsaved
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="clp-header-actions">
            {/* Action Buttons based on docstatus */}
            {header.docstatus === 1 && header.status !== 'Lost' && header.status !== 'Ordered' && (
              <div className="top-create-menu-wrap" style={{ position: 'relative' }} ref={topCreateMenuRef}>
                <button
                  type="button"
                  className="top-create-dropdown-btn"
                  onClick={() => setIsTopCreateMenuOpen(!isTopCreateMenuOpen)}
                  style={{
                    height: '32px', padding: '0 12px',
                    background: 'var(--lp-btn-secondary-bg)', border: '1px solid var(--lp-btn-secondary-border)', borderRadius: '8px',
                    fontSize: '12px', fontWeight: 600, color: 'var(--lp-btn-secondary-text)', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', gap: '6px'
                  }}
                >
                  <Plus size={13} />
                  <span>Create</span>
                  <ChevronDown size={13} style={{ transform: isTopCreateMenuOpen ? 'rotate(180deg)' : 'none', transition: '0.2s' }} />
                </button>
                {isTopCreateMenuOpen && (
                  <div style={{
                    position: 'absolute', top: 'calc(100% + 4px)', right: 0,
                    background: 'var(--lp-dropdown-bg)', border: '1px solid var(--lp-dropdown-border)', borderRadius: '10px',
                    boxShadow: 'var(--lp-card-shadow)', zIndex: 99,
                    minWidth: '170px', padding: '6px'
                  }}>
                    <div
                      onClick={handleCreateCustomerFromQuotation}
                      style={{ padding: '8px 12px', fontSize: '13px', cursor: 'pointer', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--lp-dropdown-text)' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'var(--lp-dropdown-hover)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                    >
                      <User size={14} color="#8b5cf6" /> Customer
                    </div>
                    <div
                      onClick={handleCreateEstimationFromQuotation}
                      style={{ padding: '8px 12px', fontSize: '13px', cursor: 'pointer', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--lp-dropdown-text)' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'var(--lp-dropdown-hover)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                    >
                      <FileText size={14} color="var(--lp-accent-primary)" /> Estimation
                    </div>
                    <div
                      onClick={() => {
                        setIsTopCreateMenuOpen(false);
                        handleCreateSalesOrderQuick();
                      }}
                      style={{ padding: '8px 12px', fontSize: '13px', cursor: 'pointer', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--lp-dropdown-text)' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'var(--lp-dropdown-hover)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                    >
                      <ShoppingCart size={14} color="#10b981" /> Sales Order
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Status Flow Actions */}
            {header.docstatus === 1 && header.status !== 'Lost' ? (
              <>
                <button
                  type="button"
                  className="clp-btn-action clp-btn-lost"
                  onClick={() => setShowLostModal(true)}
                >
                  <span>Mark as Lost</span>
                </button>
                <PermissionGuard doctype="Quotation" action="cancel">
                  <button
                    type="button"
                    className="clp-btn-action clp-btn-cancel"
                    onClick={() => handleAction('cancel')}
                  >
                    <span>Cancel Document</span>
                  </button>
                </PermissionGuard>
              </>
            ) : header.docstatus === 1 && header.status === 'Lost' ? (
              <button
                type="button"
                className="clp-btn-action clp-btn-reopen"
                onClick={handleReopen}
              >
                <RefreshCw size={13} />
                <span>Reopen</span>
              </button>
            ) : header.docstatus === 2 ? (
              <PermissionGuard doctype="Quotation" action="amend">
                <button
                  type="button"
                  className="clp-btn-action clp-btn-amend"
                  onClick={() => handleAction('amend')}
                >
                  <Edit3 size={13} />
                  <span>Amend</span>
                </button>
              </PermissionGuard>
            ) : null}

            {/* 3-Dots Action Menu */}
            <div style={{ position: 'relative' }} ref={moreMenuRef}>
              <button
                type="button"
                className="top-more-btn"
                onClick={() => setIsMoreMenuOpen(!isMoreMenuOpen)}
                style={{
                  width: '32px', height: '32px', borderRadius: '8px', border: '1px solid var(--lp-btn-secondary-border)',
                  background: 'var(--lp-btn-secondary-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer', color: 'var(--lp-text-secondary)'
                }}
                title="More Options"
              >
                <MoreVertical size={14} />
              </button>
              {isMoreMenuOpen && (
                <div style={{
                  position: 'absolute', top: 'calc(100% + 4px)', right: 0,
                  background: 'var(--lp-dropdown-bg)', border: '1px solid var(--lp-dropdown-border)', borderRadius: '10px',
                  boxShadow: 'var(--lp-card-shadow)', zIndex: 99,
                  minWidth: '170px', padding: '6px'
                }}>
                  {/* Small screen: Create actions inside 3-dots menu */}
                  {header.docstatus === 1 && header.status !== 'Lost' && header.status !== 'Ordered' && isSmallScreen && (
                    <>
                      <div style={{ padding: '6px 12px 4px', fontSize: '11px', fontWeight: 700, color: 'var(--lp-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        Create
                      </div>
                      <div
                        onClick={() => { setIsMoreMenuOpen(false); handleCreateCustomerFromQuotation(); }}
                        style={{ padding: '8px 12px', fontSize: '13px', cursor: 'pointer', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--lp-dropdown-text)' }}
                        onMouseEnter={e => e.currentTarget.style.background = 'var(--lp-dropdown-hover)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                      >
                        <User size={14} color="#8b5cf6" /> Customer
                      </div>
                      <div
                        onClick={handleCreateEstimationFromQuotation}
                        style={{ padding: '8px 12px', fontSize: '13px', cursor: 'pointer', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--lp-dropdown-text)' }}
                        onMouseEnter={e => e.currentTarget.style.background = 'var(--lp-dropdown-hover)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                      >
                        <FileText size={14} color="var(--lp-accent-primary)" /> Estimation
                      </div>
                      <div
                        onClick={() => {
                          setIsMoreMenuOpen(false);
                          handleCreateSalesOrderQuick();
                        }}
                        style={{ padding: '8px 12px', fontSize: '13px', cursor: 'pointer', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--lp-dropdown-text)' }}
                        onMouseEnter={e => e.currentTarget.style.background = 'var(--lp-dropdown-hover)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                      >
                        <ShoppingCart size={14} color="#10b981" /> Sales Order
                      </div>
                      <div style={{ height: '1px', background: 'var(--lp-border-subtle)', margin: '4px 0' }} />
                    </>
                  )}

                  <div
                    onClick={() => { setIsMoreMenuOpen(false); navigate(`/print/Quotation/${id}`); }}
                    style={{ padding: '8px 12px', fontSize: '13px', cursor: 'pointer', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--lp-dropdown-text)' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--lp-dropdown-hover)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <Printer size={14} /> Print
                  </div>
                  <div
                    onClick={() => { setIsMoreMenuOpen(false); handleDuplicateQuotation(); }}
                    style={{ padding: '8px 12px', fontSize: '13px', cursor: 'pointer', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--lp-dropdown-text)' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--lp-dropdown-hover)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <Copy size={14} color="var(--lp-accent-primary)" /> Duplicate
                  </div>
                  <div
                    onClick={() => { setIsMoreMenuOpen(false); setShowShareModal(true); }}
                    style={{ padding: '8px 12px', fontSize: '13px', cursor: 'pointer', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--lp-dropdown-text)' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--lp-dropdown-hover)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <Share2 size={14} /> Share
                  </div>
                  <div style={{ height: '1px', background: 'var(--lp-border-subtle)', margin: '4px 0' }} />
                  <PermissionGuard doctype="Quotation" action="delete">
                    <div
                      onClick={() => { setIsMoreMenuOpen(false); handleDeleteQuotation(); }}
                      style={{ padding: '8px 12px', fontSize: '13px', cursor: 'pointer', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '8px', color: '#ef4444' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                    >
                      Delete Quotation
                    </div>
                  </PermissionGuard>
                </div>
              )}
            </div>

            {/* Primary Action Button (Save when edited / Submit when saved) - Only visible for Draft quotations */}
            {header.docstatus === 0 && (
              isDirty ? (
                <PermissionGuard doctype="Quotation" action="write">
                  <button
                    type="button"
                    className="primary-btn-3d clp-save-btn-compact"
                    onClick={handleUpdate}
                    title={isSmallScreen ? "Save" : "Save Changes"}
                  >
                    <div className="button-outer">
                      <div className="button-inner">
                        <span>
                          <Check size={13} strokeWidth={2.5} />
                          {isSmallScreen ? "Save" : "Save Changes"}
                        </span>
                      </div>
                    </div>
                  </button>
                </PermissionGuard>
              ) : (
                <PermissionGuard doctype="Quotation" action="submit">
                  <button
                    type="button"
                    className="primary-btn-3d clp-save-btn-compact"
                    onClick={() => handleAction('submit')}
                    title="Submit"
                  >
                    <div className="button-outer">
                      <div className="button-inner">
                        <span>
                          <Check size={13} strokeWidth={2.5} />
                          Submit
                        </span>
                      </div>
                    </div>
                  </button>
                </PermissionGuard>
              )
            )}

            {/* WhatsApp Button */}
            <button
              type="button"
              className="primary-btn-3d clp-save-btn-compact"
              title="WhatsApp"
              onClick={() => {
                setIsWhatsAppOpen(true);
              }}
              style={{
                backgroundColor: "rgba(37, 211, 102, 0.25)"
              }}
            >
              <div className="button-outer">
                <div
                  className="button-inner"
                  style={{
                    backgroundImage: "linear-gradient(135deg, #25D366 0%, #128C7E 100%)",
                    borderColor: "rgba(255, 255, 255, 0.4)"
                  }}
                >
                  <span style={{ color: "#ffffff", fontWeight: 700 }}>
                    <MessageCircle size={13} strokeWidth={2.5} />
                    WhatsApp
                  </span>
                </div>
              </div>
            </button>
          </div>
        </header>

        {/* 2. METRIC CARDS STRIP (5 Cards) */}
        <div className="clp-metric-strip">
          {/* Card 1: Quotation ID */}
          <div className="clp-metric-card">
            <div className="clp-metric-icon" style={{
              width: '34px', height: '34px', borderRadius: '8px',
              background: 'var(--lp-metric-icon-bg-green)', color: 'var(--lp-metric-icon-color-green)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
            }}>
              <FileText size={17} />
            </div>
            <div style={{ minWidth: 0, overflow: 'visible', flex: 1 }}>
              <div className="clp-metric-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span>QUOTATION ID</span>
                {isQuotationIdCopied && (
                  <span style={{
                    background: '#10b981',
                    color: '#ffffff',
                    padding: '1px 6px',
                    borderRadius: '4px',
                    fontSize: '10px',
                    fontWeight: 700,
                    letterSpacing: '0.3px',
                    textTransform: 'none',
                    animation: 'fadeInOut 2s ease-in-out'
                  }}>
                    Copied!
                  </span>
                )}
              </div>
              <div className="clp-metric-value" style={{ marginTop: '2px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span title={header.series} style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {header.series}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (header.series) {
                      navigator.clipboard.writeText(header.series);
                      setIsQuotationIdCopied(true);
                      setTimeout(() => setIsQuotationIdCopied(false), 2000);
                    }
                  }}
                  title="Copy Quotation ID"
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: isQuotationIdCopied ? '#10b981' : 'var(--lp-text-muted)',
                    padding: '2px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: '4px',
                    flexShrink: 0,
                    transition: 'all 0.15s'
                  }}
                  onMouseEnter={e => !isQuotationIdCopied && (e.currentTarget.style.color = 'var(--lp-accent-primary, #10b981)')}
                  onMouseLeave={e => !isQuotationIdCopied && (e.currentTarget.style.color = 'var(--lp-text-muted)')}
                >
                  {isQuotationIdCopied ? <Check size={13} color="#10b981" /> : <Copy size={13} />}
                </button>
              </div>
            </div>
          </div>

          {/* Card 2: Grand Total */}
          <div className="clp-metric-card">
            <div className="clp-metric-icon" style={{
              width: '34px', height: '34px', borderRadius: '8px',
              background: 'var(--lp-metric-icon-bg-green)', color: 'var(--lp-metric-icon-color-green)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
            }}>
              <DollarSign size={17} />
            </div>
            <div style={{ minWidth: 0, overflow: 'hidden', flex: 1 }}>
              <div className="clp-metric-label">GRAND TOTAL</div>
              <div className="clp-metric-value" style={{ marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {grandTotalDisplay}
              </div>
            </div>
          </div>

          {/* Card 3: Valid Till */}
          <div className="clp-metric-card">
            <div className="clp-metric-icon" style={{
              width: '34px', height: '34px', borderRadius: '8px',
              background: 'var(--lp-metric-icon-bg-green)', color: 'var(--lp-metric-icon-color-green)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
            }}>
              <Calendar size={17} />
            </div>
            <div style={{ minWidth: 0, overflow: 'hidden', flex: 1 }}>
              <div className="clp-metric-label">VALID TILL</div>
              <div className="clp-metric-value" style={{ marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {header.valid_till || 'Not Set'}
              </div>
            </div>
          </div>

          {/* Card 4: Customer / Party */}
          <div className="clp-metric-card">
            <div className="clp-metric-icon" style={{
              width: '34px', height: '34px', borderRadius: '8px',
              background: 'var(--lp-metric-icon-bg-slate)', color: 'var(--lp-metric-icon-color-slate)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
            }}>
              <User size={17} />
            </div>
            <div style={{ minWidth: 0, overflow: 'hidden', flex: 1 }}>
              <div className="clp-metric-label">{(header.quotation_to || 'Party').toUpperCase()}</div>
              <div className="clp-metric-value" style={{ marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {partyDisplay}
              </div>
            </div>
          </div>

          {/* Card 5: Status / Docstatus */}
          <div className="clp-metric-card">
            <div className="clp-metric-icon" style={{
              width: '34px', height: '34px', borderRadius: '8px',
              background: 'var(--lp-metric-icon-bg-slate)', color: 'var(--lp-metric-icon-color-slate)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
            }}>
              <TrendingUp size={17} />
            </div>
            <div style={{ minWidth: 0, overflow: 'hidden', flex: 1 }}>
              <div className="clp-metric-label">STATUS &amp; TYPE</div>
              <div className="clp-metric-value" style={{ marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {header.status || 'Draft'} · {header.order_type || 'Sales'}
              </div>
            </div>
          </div>
        </div>

        {/* 3. MAIN WORKSPACE (2 Column Layout) */}
        <main className="clp-workspace">
          <div className="clp-main-content-layout">

            {/* LEFT COLUMN: Stepper + Accordions */}
            <div className="clp-form-column">

              {/* Stepper Bar (Tabs: dynamic with Customize Form) */}
              <div className="clp-stepper-bar">
                {resolvedTabs.map(step => {
                  const isActive = activeTab === step.key;
                  return (
                    <div
                      key={step.key}
                      className={`clp-step-item ${isActive ? "active" : ""}`}
                      onClick={() => setActiveTab(step.key)}
                    >
                      <div className="clp-step-badge">
                        {step.num}
                      </div>
                      <div className="clp-step-info">
                        <span className="clp-step-title">{step.label}</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Form wrapper */}
              <form id="quotation-form" onSubmit={handleUpdate}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {/* TAB 01: Quotation Details (Main Information, Currency, Items, Taxes, Totals) */}
                  <div style={{ display: activeTab === 'Details' ? 'flex' : 'none', flexDirection: 'column', gap: '16px' }}>
                    <>
                      {orderedDetailsSections.map((secMeta) => {
                        if (secMeta.isCustom) {
                          return renderCustomSection(secMeta.customData);
                        }
                        if (secMeta.key === 'main') {
                          return (
                            <div key="main" id="quotation-sec-01" className={`clp-section-card ${!expandedBoxes.main_info ? 'is-collapsed' : ''}`} data-section="main" data-section-label="Main Information" style={{ order: getSectionOrder('main', 1) }}>
                              <div
                                className="clp-section-header"
                                onClick={() => toggleBox('main_info')}
                                style={{ cursor: 'pointer' }}
                              >
                                <div className="clp-section-header-left">
                                  <div className="clp-section-number-badge">{sectionNumbers['main'] || '01'}</div>
                                  <div className="clp-section-title-wrap">
                                    <h2 className="clp-section-title">Main Information</h2>
                                    <p className="clp-section-desc">Enter details for Main Information</p>
                                  </div>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  {expandedBoxes.main_info ? <ChevronDown size={18} color="var(--lp-text-secondary)" /> : <ChevronRight size={18} color="var(--lp-text-secondary)" />}
                                </div>
                              </div>
                              <div className="clp-section-body" style={{ display: expandedBoxes.main_info ? 'block' : 'none' }}>
                                <fieldset disabled={header.docstatus > 0} style={{ border: 'none', padding: 0, margin: 0 }}>
                                  {(() => {
                                    // hoisted standardMainFields

                                    const { numCols, columnBuckets } = getSectionGridProps('main', standardMainFields);

                                    return (
                                      <div
                                        className="clp-multi-column-grid"
                                        style={{
                                          display: 'grid',
                                          gridTemplateColumns: `repeat(${numCols}, minmax(0, 1fr))`,
                                          gap: '16px',
                                          alignItems: 'start',
                                          width: '100%'
                                        }}
                                      >
                                        {columnBuckets.map((colItems, cIdx) => (
                                          <div
                                            key={`col-${cIdx}`}
                                            style={{
                                              display: 'flex',
                                              flexDirection: 'column',
                                              gap: '16px',
                                              minWidth: 0
                                            }}
                                          >
                                            {colItems.map((item) => {
                                              if (item.hidden) {
                                                return null;
                                              }
                                              if (item.render) {
                                                return item.render();
                                              }
                                              if (item.is_custom) {
                                                const cf = item.field;
                                                return (
                                                  <div key={cf.fieldname} className="clp-form-group">
                                                    <DynamicCustomField
                                                      field={cf}
                                                      value={customValues[cf.fieldname]}
                                                      onChange={(val) => setCustomValues(prev => ({ ...prev, [cf.fieldname]: val }))}
                                                      disabled={header.docstatus > 0 || header.status === 'Cancelled' || cf.read_only}
                                                    />
                                                  </div>
                                                );
                                              }
                                              return null;
                                            })}
                                          </div>
                                        ))}
                                      </div>
                                    );
                                  })()}
                                </fieldset>
                              </div>
                            </div>
                          );
                        }
                        if (secMeta.key === 'currency_exchange') {
                          return (
                            <div key="currency_exchange" id="quotation-sec-02" className={`clp-section-card ${!expandedBoxes.currency_price ? 'is-collapsed' : ''}`} data-section="currency_exchange" data-section-label="Currency & Exchange Rate" style={{ order: getSectionOrder('currency_exchange', 2) }}>
                              <div
                                className="clp-section-header"
                                onClick={() => toggleBox('currency_price')}
                                style={{ cursor: 'pointer' }}
                              >
                                <div className="clp-section-header-left">
                                  <div className="clp-section-number-badge">{sectionNumbers['currency_exchange'] || '02'}</div>
                                  <div className="clp-section-title-wrap">
                                    <h2 className="clp-section-title">Currency &amp; Exchange Rate</h2>
                                    <p className="clp-section-desc">Quotation currency and multi-currency exchange rates</p>
                                  </div>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  {expandedBoxes.currency_price ? <ChevronDown size={18} color="var(--lp-text-secondary)" /> : <ChevronRight size={18} color="var(--lp-text-secondary)" />}
                                </div>
                              </div>

                              <div className="clp-section-body" style={{ display: expandedBoxes.currency_price ? 'block' : 'none' }}>
                                <fieldset disabled={header.docstatus > 0} style={{ border: 'none', padding: 0, margin: 0 }}>
                                  {(() => {
                                    const { numCols, columnBuckets } = getSectionGridProps('currency_exchange', 2, standardCurrencyFields);

                                    return (
                                      <div
                                        className="clp-multi-column-grid"
                                        style={{
                                          display: 'grid',
                                          gridTemplateColumns: `repeat(${numCols}, minmax(0, 1fr))`,
                                          gap: '16px',
                                          alignItems: 'start',
                                          width: '100%'
                                        }}
                                      >
                                        {columnBuckets.map((colItems, cIdx) => (
                                          <div key={cIdx} style={{ display: 'flex', flexDirection: 'column', gap: '16px', minWidth: 0 }}>
                                            {colItems.map((item, iIdx) => {
                                              if (item?.render) return <React.Fragment key={item.fieldname || iIdx}>{item.render()}</React.Fragment>;
                                              return null;
                                            })}
                                          </div>
                                        ))}
                                      </div>
                                    );
                                  })()}
                                </fieldset>
                              </div>
                            </div>
                          );
                        }
                        if (secMeta.key === 'items_section') {
                          if (getFieldProperty('items', { hidden: false }).hidden) return null;
                          return (
                            <div key="items_section" id="quotation-sec-03" className={`clp-section-card ${!expandedBoxes.items ? 'is-collapsed' : ''}`} data-section="items_section" data-section-label="Quotation Items" style={{ order: getSectionOrder('items_section', 3) }}>
                              <div
                                className="clp-section-header"
                                onClick={() => toggleBox('items')}
                                style={{ cursor: 'pointer' }}
                              >
                                <div className="clp-section-header-left">
                                  <div className="clp-section-number-badge">{sectionNumbers['items_section'] || '03'}</div>
                                  <div className="clp-section-title-wrap">
                                    <h2 className="clp-section-title">
                                      {getFieldProperty('items', { label: 'Item Details' }).label}
                                      {getFieldProperty('items', {}).required && <span className="clp-required-star">*</span>}
                                    </h2>
                                    <p className="clp-section-desc">Manage line items and quantities</p>
                                  </div>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  <span style={{ fontSize: '11px', color: 'var(--lp-text-muted)' }}>{items.length} {items.length === 1 ? 'item' : 'items'}</span>
                                  {expandedBoxes.items ? <ChevronDown size={18} color="var(--lp-text-secondary)" /> : <ChevronRight size={18} color="var(--lp-text-secondary)" />}
                                </div>
                              </div>
                              {expandedBoxes.items && (
                                <div className="clp-section-body clp-section-body-items">
                                  <ItemTable
                                    items={items}
                                    setItems={setItems}
                                    currency={header.currency || ""}
                                    sectionNumber={3}
                                    hideHeader={true}
                                    isReadOnly={header.docstatus > 0 || getFieldProperty('items', {}).read_only}
                                    hideQtyDecimal={true}
                                    onCreateNewItem={(index) => {
                                      setPendingItemRowIndex(index);
                                      setShowItemModal(true);
                                    }}
                                  />
                                </div>
                              )}
                            </div>
                          );
                        }
                        if (secMeta.key === 'taxes') {
                          return (
                            <div key="taxes" id="quotation-sec-04" className={`clp-section-card ${!expandedBoxes.taxes ? 'is-collapsed' : ''}`} data-section="taxes" data-section-label="Taxes and Charges" style={{ order: getSectionOrder('taxes', 4) }}>
                              <div
                                className="clp-section-header"
                                onClick={() => toggleBox('taxes')}
                                style={{ cursor: 'pointer' }}
                              >
                                <div className="clp-section-header-left">
                                  <div className="clp-section-number-badge">{sectionNumbers['taxes'] || '04'}</div>
                                  <div className="clp-section-title-wrap">
                                    <h2 className="clp-section-title">Taxes &amp; Charges</h2>
                                    <p className="clp-section-desc">Configure tax categories and charges</p>
                                  </div>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  <span style={{ fontSize: '11px', color: 'var(--lp-text-muted)' }}>{taxes.length} {taxes.length === 1 ? 'tax' : 'taxes'} applied</span>
                                  {expandedBoxes.taxes ? <ChevronDown size={18} color="var(--lp-text-secondary)" /> : <ChevronRight size={18} color="var(--lp-text-secondary)" />}
                                </div>
                              </div>
                              {expandedBoxes.taxes && (
                                <div className="clp-section-body">
                                  <fieldset disabled={header.docstatus > 0} style={{ border: 'none', padding: 0, margin: 0 }}>
                                    <div className="details-grid" style={{ marginBottom: '16px' }}>
                                      {/* Tax Category */}
                                      <div className="clp-form-group">
                                        <label className="clp-label"><span>Tax Category</span></label>
                                        <SearchableSelect
                                          className="clp-input"
                                          value={header.tax_category}
                                          onChange={(val) => handleHeaderChange({ target: { name: 'tax_category', value: val } })}
                                          options={taxCategoryList.map((cat) => ({
                                            value: cat.title || cat.name,
                                            label: cat.title || cat.name
                                          }))}
                                          placeholder="Search Tax Category..."
                                          onCreateNew={() => navigateToCreate('/create-tax-category')}
                                          createNewText="+ Create a new Tax Category"
                                          isReadOnly={header.docstatus > 0}
                                        />
                                      </div>

                                      {/* Shipping Rule */}
                                      <div className="clp-form-group">
                                        <label className="clp-label"><span>Shipping Rule</span></label>
                                        <SearchableSelect
                                          className="clp-input"
                                          value={header.shipping_rule}
                                          onChange={(val) => handleHeaderChange({ target: { name: 'shipping_rule', value: val } })}
                                          options={shippingRuleList.map((sr) => {
                                            const label = sr.shipping_rule_label || sr.name || sr.title;
                                            return { value: label, label };
                                          })}
                                          placeholder="Search Shipping Rule..."
                                          onCreateNew={() => navigateToCreate('/shipping-rules/new')}
                                          createNewText="+ Create a new Shipping Rule"
                                          isReadOnly={header.docstatus > 0}
                                        />
                                      </div>

                                      {/* Incoterm */}
                                      <div className="clp-form-group">
                                        <label className="clp-label"><span>Incoterm</span></label>
                                        <SearchableSelect
                                          className="clp-input"
                                          value={header.incoterm || ''}
                                          onChange={(val) => handleHeaderChange({ target: { name: 'incoterm', value: val } })}
                                          options={incotermList.map((inc) => ({
                                            value: inc.code || inc.title,
                                            label: inc.code && inc.title ? `${inc.code} - ${inc.title}` : (inc.code || inc.title)
                                          }))}
                                          placeholder="Search Incoterm..."
                                          onCreateNew={() => navigateToCreate('/incoterms/new')}
                                          createNewText="+ Create a new Incoterm"
                                          isReadOnly={header.docstatus > 0}
                                        />
                                      </div>

                                      {/* Sales Taxes and Charges Template */}
                                      <div className="clp-form-group">
                                        <label className="clp-label"><span>Sales Taxes and Charges Template</span></label>
                                        <SearchableSelect
                                          className="clp-input"
                                          value={header.tax_template}
                                          onChange={async (val) => {
                                            handleHeaderChange({ target: { name: 'tax_template', value: val } });
                                            try {
                                              const tmpl = salesTaxTemplateList.find(t => (t.title || t.name) === val);
                                              const fetchedRows = await fetchAndApplyTaxTemplate(tmpl?.id || val);
                                              if (fetchedRows && fetchedRows.length > 0) {
                                                setTaxes(fetchedRows);
                                              }
                                            } catch (err) {
                                              console.error("Failed to load tax template rows", err);
                                            }
                                          }}
                                          options={salesTaxTemplateList.map((tmpl) => ({
                                            value: tmpl.title || tmpl.name,
                                            label: tmpl.title || tmpl.name
                                          }))}
                                          placeholder="Search Template..."
                                          onCreateNew={() => navigateToCreate('/sales-taxes-templates/new')}
                                          createNewText="+ Create a new Template"
                                          isReadOnly={header.docstatus > 0}
                                        />
                                      </div>
                                    </div>

                                    {/* Taxes Table */}
                                    {!getFieldProperty('tax_template', {}).hidden && (
                                      <div style={{ marginTop: '16px' }}>
                                        <SalesTaxTable
                                          taxes={taxes}
                                          setTaxes={setTaxes}
                                          navigate={navigate}
                                          companyCurrency={companyCurrency}
                                          currency={header.currency || companyCurrency}
                                          onAddRow={() => {
                                            setTaxes([...taxes, {
                                              id: Date.now() + Math.random(),
                                              type: 'On Net Total',
                                              account_head: '',
                                              tax_rate: 0,
                                              amount: 0,
                                              total: 0,
                                              description: ''
                                            }]);
                                          }}
                                          subtotal={totals.net_total || 0}
                                          totalQuantity={totals.total_qty || 0}
                                          totalTaxes={totals.total_taxes.toFixed(2)}
                                          isReadOnly={header.docstatus > 0}
                                        />
                                      </div>
                                    )}
                                  </fieldset>
                                </div>
                              )}
                            </div>
                          );
                        }
                        if (secMeta.key === 'totals') {
                          return (
                            <div key="totals" id="quotation-sec-05" className={`clp-section-card ${!expandedBoxes.totals ? 'is-collapsed' : ''}`} data-section="totals" data-section-label="Totals & Margins" style={{ order: getSectionOrder('totals', 5) }}>
                              <div
                                className="clp-section-header"
                                onClick={() => toggleBox('totals')}
                                style={{ cursor: 'pointer' }}
                              >
                                <div className="clp-section-header-left">
                                  <div className="clp-section-number-badge">{sectionNumbers['totals'] || '05'}</div>
                                  <div className="clp-section-title-wrap">
                                    <h2 className="clp-section-title">Total &amp; Additional Discount</h2>
                                    <p className="clp-section-desc">Review totals and additional discount</p>
                                  </div>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  {expandedBoxes.totals ? <ChevronDown size={18} color="var(--lp-text-secondary)" /> : <ChevronRight size={18} color="var(--lp-text-secondary)" />}
                                </div>
                              </div>

                              {expandedBoxes.totals && (
                                <div className="clp-section-body" style={{ padding: '13px 18px' }}>
                                  <fieldset disabled={header.docstatus > 0} style={{ border: 'none', padding: 0, margin: 0 }}>
                                    {/* Row 1 & 2: Totals Grid */}
                                    <div className="details-grid">
                                      {!getFieldProperty('net_total', {}).hidden && (
                                        <div className="clp-form-group clp-box05-net-total clp-box05-horizontal-field" data-fieldname="net_total" style={{ order: getFieldOrder('net_total', 1) }}>
                                          <label className="clp-label"><span>{getFieldProperty('net_total', { label: `Net Total (${header.currency || companyCurrency})` }).label}</span></label>
                                          <input
                                            type="text"
                                            name="net_total"
                                            className="clp-input clp-input-amount"
                                            readOnly
                                            value={parseFloat(totals.net_total || 0).toFixed(2)}
                                            style={{ background: 'var(--lp-bg-input)', fontWeight: 600, cursor: 'not-allowed' }}
                                          />
                                        </div>
                                      )}

                                      {!getFieldProperty('total_taxes', {}).hidden && (
                                        <div className="clp-form-group clp-box05-total-taxes clp-box05-horizontal-field" data-fieldname="total_taxes" style={{ order: getFieldOrder('total_taxes', 2) }}>
                                          <label className="clp-label"><span>{getFieldProperty('total_taxes', { label: `Total Taxes (${header.currency || companyCurrency})` }).label}</span></label>
                                          <input
                                            type="text"
                                            name="total_taxes"
                                            className="clp-input clp-input-amount"
                                            readOnly
                                            value={parseFloat(totals.total_taxes || 0).toFixed(2)}
                                            style={{ background: 'var(--lp-bg-input)', fontWeight: 600, cursor: 'not-allowed' }}
                                          />
                                        </div>
                                      )}

                                      {!getFieldProperty('grand_total', {}).hidden && (
                                        <div className="clp-form-group clp-box05-grand-total clp-box05-horizontal-field" data-fieldname="grand_total" style={{ order: getFieldOrder('grand_total', 3) }}>
                                          <label className="clp-label"><span>{getFieldProperty('grand_total', { label: `Grand Total (${header.currency || companyCurrency})` }).label}</span></label>
                                          <input
                                            type="text"
                                            name="grand_total"
                                            className="clp-input clp-input-amount"
                                            readOnly
                                            value={parseFloat(totals.grand_total || 0).toFixed(2)}
                                            style={{ background: 'var(--lp-bg-input)', fontWeight: 700, fontSize: '13px', color: 'var(--lp-accent-primary, #2563eb)', cursor: 'not-allowed' }}
                                          />
                                        </div>
                                      )}

                                      {/* Disable Rounded Total (beside Grand Total on Row 2) */}
                                      {!getFieldProperty('disable_rounded_total', {}).hidden && (
                                        <div className="clp-form-group clp-box05-rounding clp-box05-horizontal-field" data-fieldname="disable_rounded_total" style={{ order: getFieldOrder('disable_rounded_total', 4) }}>
                                          <label className="clp-label"><span>{getFieldProperty('disable_rounded_total', { label: 'Rounding' }).label}</span></label>
                                          <div
                                            className="clp-input"
                                            style={{
                                              display: 'flex',
                                              alignItems: 'center',
                                              cursor: 'pointer',
                                              padding: '0 10px'
                                            }}
                                          >
                                            <label className="clp-toggle-switch" style={{ margin: 0, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', userSelect: 'none', width: '100%' }}>
                                              <input
                                                type="checkbox"
                                                name="disable_rounded_total"
                                                checked={!!header.disable_rounded_total}
                                                onChange={handleHeaderChange}
                                                disabled={getFieldProperty('disable_rounded_total', {}).read_only}
                                                style={{ position: 'absolute', opacity: 0, width: 0, height: 0, pointerEvents: 'none' }}
                                              />
                                              <span className={`clp-switch-track ${header.disable_rounded_total ? 'is-on' : 'is-off'}`} style={{ flexShrink: 0 }}>
                                                <span className="clp-switch-icon clp-switch-icon-check" aria-hidden="true">
                                                  <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
                                                    <polyline points="20 6 9 17 4 12" />
                                                  </svg>
                                                </span>
                                                <span className="clp-switch-icon clp-switch-icon-cross" aria-hidden="true">
                                                  <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
                                                    <line x1="18" y1="6" x2="6" y2="18" />
                                                    <line x1="6" y1="6" x2="18" y2="18" />
                                                  </svg>
                                                </span>
                                                <span className="clp-switch-thumb">
                                                  <span className="clp-switch-grip">
                                                    <span />
                                                    <span />
                                                    <span />
                                                  </span>
                                                </span>
                                              </span>
                                              <span className="clp-label" style={{ margin: 0, cursor: 'pointer', fontSize: '11.5px', fontWeight: 600, flex: 1, whiteSpace: 'nowrap' }}>
                                                <span className="clp-label-full-text">{getFieldProperty('disable_rounded_total', { label: 'Disable Rounded Total' }).label}</span>
                                                <span className="clp-label-compact-text">Disable Rounded</span>
                                              </span>
                                              <span className={`clp-switch-badge ${header.disable_rounded_total ? 'is-on' : 'is-off'}`} style={{ fontSize: '9.5px', padding: '1px 5px', flexShrink: 0 }}>
                                                {header.disable_rounded_total ? 'ON' : 'OFF'}
                                              </span>
                                            </label>
                                          </div>
                                        </div>
                                      )}

                                      {/* In Words (Row 3, spans full width 2 columns) */}
                                      {!getFieldProperty('in_words', {}).hidden && (
                                        <div className="clp-form-group clp-box05-in-words clp-box05-horizontal-field" data-fieldname="in_words" style={{ gridColumn: '1 / -1', order: getFieldOrder('in_words', 5) }}>
                                          <label className="clp-label"><span>{getFieldProperty('in_words', { label: `In Words (${header.currency || companyCurrency})` }).label}</span></label>
                                          <input
                                            type="text"
                                            name="in_words"
                                            className="clp-input"
                                            readOnly
                                            value={totals.in_words || ''}
                                            style={{ background: 'var(--lp-bg-input)', color: 'var(--lp-text-secondary)', cursor: 'not-allowed' }}
                                          />
                                        </div>
                                      )}

                                      {/* Dynamic Custom Fields in Totals */}
                                      {getSectionCustomFields('totals').filter(cf => !cf.hidden).map((cf) => (
                                        <div key={cf.fieldname} className="clp-form-group" style={{ order: getFieldOrder(cf.fieldname, 10) }} data-fieldname={cf.fieldname} data-is-custom="true">
                                          <DynamicCustomField
                                            field={cf}
                                            value={customFieldValues[cf.fieldname]}
                                            onChange={(val) => setCustomFieldValues(prev => ({ ...prev, [cf.fieldname]: val }))}
                                            disabled={cf.read_only || header.docstatus > 0}
                                          />
                                        </div>
                                      ))}
                                    </div>

                                    {/* Sub-section: Additional Discount - Compact */}
                                    <div style={{ marginTop: '10px', paddingTop: '10px', borderTop: '1px dashed var(--lp-border, rgba(0,0,0,0.12))' }} data-section="additional_discount" data-section-label="Additional Discount Options">
                                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px' }}>
                                        <Percent size={13} color="var(--lp-accent-primary, #2563eb)" />
                                        <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--lp-text-primary)' }}>Additional Discount</span>
                                      </div>
                                      <div className="details-grid clp-discount-grid">
                                        {!getFieldProperty('apply_additional_discount_on', {}).hidden && (
                                          <div className="clp-form-group clp-box05-horizontal-field" data-fieldname="apply_additional_discount_on" style={{ order: getFieldOrder('apply_additional_discount_on', 1) }}>
                                            <label className="clp-label"><span>{getFieldProperty('apply_additional_discount_on', { label: 'Apply Discount On' }).label}</span></label>
                                            <select
                                              name="apply_additional_discount_on"
                                              className="clp-select"
                                              value={header.apply_additional_discount_on || 'Grand Total'}
                                              onChange={handleHeaderChange}
                                              disabled={getFieldProperty('apply_additional_discount_on', {}).read_only}
                                            >
                                              <option value="Grand Total">Grand Total</option>
                                              <option value="Net Total">Net Total</option>
                                            </select>
                                          </div>
                                        )}

                                        {!getFieldProperty('coupon_code', {}).hidden && (
                                          <div className="clp-form-group clp-box05-horizontal-field clp-discount-col2" data-fieldname="coupon_code" style={{ order: getFieldOrder('coupon_code', 2) }}>
                                            <label className="clp-label"><span>{getFieldProperty('coupon_code', { label: 'Coupon Code' }).label}</span></label>
                                            <input
                                              type="text"
                                              name="coupon_code"
                                              className="clp-input"
                                              value={header.coupon_code || ''}
                                              onChange={handleHeaderChange}
                                              placeholder="COUPON2026"
                                              disabled={getFieldProperty('coupon_code', {}).read_only}
                                            />
                                          </div>
                                        )}

                                        {!getFieldProperty('additional_discount_percentage', {}).hidden && (
                                          <div className="clp-form-group clp-box05-horizontal-field" data-fieldname="additional_discount_percentage" style={{ order: getFieldOrder('additional_discount_percentage', 3) }}>
                                            <label className="clp-label"><span>{getFieldProperty('additional_discount_percentage', { label: 'Additional Discount %' }).label}</span></label>
                                            <input
                                              type="number"
                                              name="additional_discount_percentage"
                                              className="clp-input clp-input-amount"
                                              value={header.additional_discount_percentage || ''}
                                              onChange={handleHeaderChange}
                                              placeholder="0.00"
                                              disabled={getFieldProperty('additional_discount_percentage', {}).read_only}
                                            />
                                          </div>
                                        )}

                                        {!getFieldProperty('additional_discount_amount', {}).hidden && (
                                          <div className="clp-form-group clp-box05-horizontal-field clp-discount-col2" data-fieldname="additional_discount_amount" style={{ order: getFieldOrder('additional_discount_amount', 4) }}>
                                            <label className="clp-label"><span>{getFieldProperty('additional_discount_amount', { label: `Additional Discount Amount (${header.currency || companyCurrency})` }).label}</span></label>
                                            <input
                                              type="number"
                                              name="additional_discount_amount"
                                              className="clp-input clp-input-amount"
                                              value={header.additional_discount_amount || ''}
                                              onChange={handleHeaderChange}
                                              placeholder="0.00"
                                              disabled={getFieldProperty('additional_discount_amount', {}).read_only}
                                            />
                                          </div>
                                        )}

                                        {!getFieldProperty('referral_sales_partner', {}).hidden && (
                                          <div className="clp-form-group clp-box05-partner clp-box05-horizontal-field" data-fieldname="referral_sales_partner" style={{ order: getFieldOrder('referral_sales_partner', 5) }}>
                                            <label className="clp-label"><span>{getFieldProperty('referral_sales_partner', { label: 'Referral Sales Partner' }).label}</span></label>
                                            <input
                                              type="text"
                                              name="referral_sales_partner"
                                              className="clp-input"
                                              value={header.referral_sales_partner || ''}
                                              onChange={handleHeaderChange}
                                              placeholder="Partner Name"
                                              disabled={getFieldProperty('referral_sales_partner', {}).read_only}
                                            />
                                          </div>
                                        )}

                                        {/* Dynamic Custom Fields in Additional Discount */}
                                        {getSectionCustomFields('additional_discount').filter(cf => !cf.hidden).map((cf) => (
                                          <div key={cf.fieldname} className="clp-form-group" style={{ order: getFieldOrder(cf.fieldname, 10) }} data-fieldname={cf.fieldname} data-is-custom="true">
                                            <DynamicCustomField
                                              field={cf}
                                              value={customFieldValues[cf.fieldname]}
                                              onChange={(val) => setCustomFieldValues(prev => ({ ...prev, [cf.fieldname]: val }))}
                                              disabled={cf.read_only || header.docstatus > 0}
                                            />
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  </fieldset>
                                </div>
                              )}
                            </div>
                          );
                        }
                        return null;
                      })}

                      {/* Any remaining unanchored Custom Sections */}
                      {getCustomSections()
                        .filter(sec => !['__start__', 'main', 'currency_exchange', 'items_section', 'taxes', 'totals', 'address', 'payment_terms_schedule', 'terms_conditions_details', 'lost_reasons_competitors', 'additional_info'].includes(sec.afterSection) && !orderedDetailsSections.some(os => os.key === sec.key) && (doesSectionBelongToTab ? doesSectionBelongToTab(sec, 'Details', { defaultTabId: 'Details' }) : true))
                        .map(renderCustomSection)}
                    </>
                  </div>

                  {/* TAB 02: More Information (Global Addresses, Terms, More Info & Lost, Connections) */}
                  <div style={{ display: activeTab === 'MoreInfo' ? 'flex' : 'none', flexDirection: 'column', gap: '12px' }}>
                    <>
                      {orderedMoreInfoSections.map((secMeta) => {
                        if (secMeta.isCustom) {
                          return renderCustomSection(secMeta.customData);
                        }
                        if (secMeta.key === 'address') {
                          return (
                            <div key="address" className={`clp-section-card ${!isAddressesExpanded ? 'is-collapsed' : ''}`} data-section="address" data-section-label="Dynamic Mapped Office & Billing Locations" style={{ order: getSectionOrder('address', 6) }}>
                              <div
                                className="clp-section-header"
                                onClick={() => setIsAddressesExpanded(prev => !prev)}
                                style={{ cursor: 'pointer' }}
                              >
                                <div className="clp-section-header-left">
                                  <div className="clp-section-number-badge" style={{ background: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b' }}>
                                    <MapPin size={13} />
                                  </div>
                                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                                    <span className="clp-section-title">Dynamic Mapped Office &amp; Billing Locations</span>
                                    <span style={{ fontSize: '11px', color: 'var(--lp-text-muted)', fontWeight: 500 }}>
                                      {addresses.length} {addresses.length === 1 ? 'address' : 'addresses'} configured
                                    </span>
                                  </div>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  {isAddressesExpanded ? <ChevronDown size={18} color="var(--lp-text-secondary)" /> : <ChevronRight size={18} color="var(--lp-text-secondary)" />}
                                </div>
                              </div>
                              <div className="clp-section-body" style={{ padding: '16px 20px', display: isAddressesExpanded ? 'block' : 'none' }}>
                                <div data-fieldname="addresses" data-fieldtype="Table" data-original-label="Select Address (Billing/Shipping)">
                                  <GlobalAddressSection addresses={addresses} setAddresses={setAddresses} isReadOnly={header.docstatus > 0} />
                                </div>
                              </div>
                            </div>
                          );
                        }
                        if (secMeta.key === 'payment_terms_schedule') {
                          return (
                            <div key="payment_terms_schedule" className={`clp-section-card ${!isPaymentTermsExpanded ? 'is-collapsed' : ''}`} data-section="payment_terms_schedule" data-section-label="Payment Terms & Schedule" style={{ order: getSectionOrder('payment_terms_schedule', 7) }}>
                              <div
                                className="clp-section-header"
                                onClick={() => setIsPaymentTermsExpanded(prev => !prev)}
                                style={{ cursor: 'pointer' }}
                              >
                                <div className="clp-section-header-left">
                                  <div className="clp-section-number-badge" style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10b981' }}>
                                    <FileText size={13} />
                                  </div>
                                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                                    <span className="clp-section-title">Payment Terms &amp; Schedule</span>
                                    <span style={{ fontSize: '11px', color: 'var(--lp-text-muted)', fontWeight: 500 }}>
                                      {paymentSchedules.length} {paymentSchedules.length === 1 ? 'schedule' : 'schedules'} configured
                                    </span>
                                  </div>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  {isPaymentTermsExpanded ? <ChevronDown size={18} color="var(--lp-text-secondary)" /> : <ChevronRight size={18} color="var(--lp-text-secondary)" />}
                                </div>
                              </div>
                              <div className="clp-section-body" style={{ padding: '16px 20px', display: isPaymentTermsExpanded ? 'block' : 'none' }}>
                                <fieldset disabled={header.docstatus > 0} style={{ border: 'none', padding: 0, margin: 0 }}>
                                  <div className="details-grid" style={{ marginBottom: '16px' }}>
                                    {!getFieldProperty('payment_terms_template', {}).hidden && (
                                      <div className="clp-form-group" data-fieldname="payment_terms_template" data-original-label="Payment Terms Template">
                                        <label className="clp-label"><span>{getFieldProperty('payment_terms_template', { label: 'Payment Terms Template' }).label}</span></label>
                                        <SearchableSelect
                                          className="clp-input"
                                          value={termsData.payment_terms_template}
                                          onChange={(val) => handleTermsChange({ target: { name: 'payment_terms_template', value: val } })}
                                          options={paymentTermsTemplateList.map((pt) => ({
                                            value: pt.template_name || pt.name,
                                            label: pt.template_name || pt.name
                                          }))}
                                          placeholder="Search Payment Terms Template..."
                                          onCreateNew={() => navigateToCreate('/create-payment-terms-template')}
                                          createNewText="+ Create a new Template"
                                          isReadOnly={header.docstatus > 0 || getFieldProperty('payment_terms_template', {}).read_only}
                                        />
                                      </div>
                                    )}
                                  </div>

                                  {!getFieldProperty('payment_terms_template', {}).hidden && (
                                    <div data-fieldname="payment_schedule" data-fieldtype="Table" data-original-label="Payment Schedule">
                                      <PaymentScheduleTable
                                        payment_schedule={paymentSchedules}
                                        setPaymentSchedule={setPaymentSchedules}
                                        paymentTermsList={paymentTermsList}
                                        isReadOnly={header.docstatus > 0}
                                        baseDate={header.date}
                                      />
                                    </div>
                                  )}
                                </fieldset>
                              </div>
                            </div>
                          );
                        }
                        if (secMeta.key === 'terms_conditions_details') {
                          return (
                            <div key="terms_conditions_details" className="clp-section-card" data-section="terms_conditions_details" data-section-label="Terms & Conditions Details" style={{ order: getSectionOrder('terms_conditions_details', 8) }}>
                              <div className="clp-section-header">
                                <div className="clp-section-header-left">
                                  <div className="clp-section-number-badge" style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10b981' }}>
                                    <FileText size={13} />
                                  </div>
                                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                                    <span className="clp-section-title">Terms &amp; Conditions Details</span>
                                    <span style={{ fontSize: '11px', color: 'var(--lp-text-muted)', fontWeight: 500 }}>
                                      Commercial contract clauses and customer agreements
                                    </span>
                                  </div>
                                </div>
                              </div>
                              <div className="clp-section-body" style={{ padding: '16px 20px' }}>
                                <fieldset disabled={header.docstatus > 0} style={{ border: 'none', padding: 0, margin: 0 }}>
                                  <TermsandCondition
                                    tcName={termsData.terms}
                                    onTcNameChange={(val) => handleTermsChange({ target: { name: 'terms', value: val } })}
                                    tcDetails={termsData.term_details}
                                    onTcDetailsChange={(val) => handleTermsChange({ target: { name: 'term_details', value: val } })}
                                    termsList={termsList}
                                    isReadOnly={header.docstatus > 0}
                                    termsFieldProp={getFieldProperty('terms', {})}
                                    detailsFieldProp={getFieldProperty('term_details', {})}
                                  />
                                </fieldset>
                              </div>
                            </div>
                          );
                        }
                        if (secMeta.key === 'lost_reasons_competitors') {
                          return (
                            <div key="lost_reasons_competitors" className={`clp-section-card ${!isMoreInfoExpanded ? 'is-collapsed' : ''}`} data-section="lost_reasons_competitors" data-section-label="Lost Reasons & Competitors" style={{ order: getSectionOrder('lost_reasons_competitors', 9) }}>
                              <div
                                className="clp-section-header"
                                onClick={() => setIsMoreInfoExpanded(prev => !prev)}
                                style={{ cursor: 'pointer' }}
                              >
                                <div className="clp-section-header-left">
                                  <div className="clp-section-number-badge" style={{ background: 'rgba(99, 102, 241, 0.1)', color: '#6366f1' }}>
                                    <Info size={13} />
                                  </div>
                                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                                    <span className="clp-section-title">Lost Reasons &amp; Competitors</span>
                                    <span style={{ fontSize: '11px', color: 'var(--lp-text-muted)', fontWeight: 500 }}>
                                      Status: {moreInfoData.status || "Draft"}
                                    </span>
                                  </div>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  {isMoreInfoExpanded ? <ChevronDown size={18} color="var(--lp-text-secondary)" /> : <ChevronRight size={18} color="var(--lp-text-secondary)" />}
                                </div>
                              </div>
                              <div className="clp-section-body" style={{ padding: '20px', display: isMoreInfoExpanded ? 'block' : 'none' }}>
                                <fieldset disabled={header.docstatus > 0} style={{ border: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                  <div className="details-grid" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
                                    <div className="clp-form-group" data-fieldname="lost_reasons" data-original-label="Lost Reasons">
                                      <label className="clp-label"><span>Lost Reasons</span></label>
                                      <textarea name="lost_reasons" className="clp-textarea" value={moreInfoData.lost_reasons} onChange={handleMoreInfoChange} rows={3} placeholder="" />
                                    </div>
                                    <div className="clp-form-group" data-fieldname="competitors" data-original-label="Competitors">
                                      <label className="clp-label"><span>Competitors</span></label>
                                      <textarea name="competitors" className="clp-textarea" value={moreInfoData.competitors} onChange={handleMoreInfoChange} rows={3} placeholder="" />
                                    </div>
                                    <div className="clp-form-group" data-fieldname="status" data-original-label="Status">
                                      <label className="clp-label"><span>Status <span className="clp-required-star">*</span></span></label>
                                      <input type="text" name="status" className="clp-input" value={moreInfoData.status || "Draft"} readOnly style={{ background: 'var(--lp-bg-input)', opacity: 0.85, cursor: 'not-allowed' }} />
                                    </div>
                                    <div className="clp-form-group" data-fieldname="opportunity" data-original-label="Opportunity">
                                      <label className="clp-label"><span>Opportunity</span></label>
                                      <SearchableSelect
                                        className="clp-input"
                                        value={moreInfoData.opportunity}
                                        onChange={(val) => handleMoreInfoChange({ target: { name: 'opportunity', type: 'text', value: val } })}
                                        options={opportunityList.map((opp) => ({
                                          value: opp.id,
                                          label: opp.series || opp.title || opp.name || `Opportunity #${opp.id}`
                                        }))}
                                        placeholder="Search Opportunity..."
                                        isReadOnly={header.docstatus > 0}
                                      />
                                    </div>
                                  </div>
                                </fieldset>
                              </div>
                            </div>
                          );
                        }
                        if (secMeta.key === 'additional_info') {
                          return (
                            <div key="additional_info" className="clp-section-card" data-section="additional_info" data-section-label="Additional Info" style={{ order: getSectionOrder('additional_info', 10) }}>
                              <div className="clp-section-header">
                                <div className="clp-section-header-left">
                                  <div className="clp-section-number-badge" style={{ background: 'rgba(99, 102, 241, 0.1)', color: '#6366f1' }}>
                                    <Info size={13} />
                                  </div>
                                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                                    <span className="clp-section-title">Additional Info</span>
                                    <span style={{ fontSize: '11px', color: 'var(--lp-text-muted)', fontWeight: 500 }}>
                                      Territory and supplier quotation references
                                    </span>
                                  </div>
                                </div>
                              </div>
                              <div className="clp-section-body" style={{ padding: '20px' }}>
                                <fieldset disabled={header.docstatus > 0} style={{ border: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                  <div className="details-grid" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
                                    <div className="clp-form-group" data-fieldname="territory" data-original-label="Territory">
                                      <label className="clp-label"><span>Territory</span></label>
                                      <SearchableSelect
                                        className="clp-input"
                                        value={moreInfoData.territory}
                                        onChange={(val) => setMoreInfoData(prev => ({ ...prev, territory: val }))}
                                        options={territoryList.map((t) => {
                                          const name = t.territory_name || t.name || t.title;
                                          return { value: name, label: name };
                                        })}
                                        placeholder="Search Territory..."
                                        onCreateNew={() => navigateToCreate('/territories/new')}
                                        createNewText="+ Create a new Territory"
                                        isReadOnly={header.docstatus > 0}
                                      />
                                    </div>
                                    <div className="clp-form-group" data-fieldname="market_segment" data-original-label="Market Segment">
                                      <label className="clp-label"><span>Market Segment</span></label>
                                      <SearchableSelect
                                        className="clp-input"
                                        value={moreInfoData.market_segment}
                                        onChange={(val) => setMoreInfoData(prev => ({ ...prev, market_segment: val }))}
                                        options={marketSegmentList.map((m) => ({ value: m, label: m }))}
                                        placeholder="Search Market Segment..."
                                        onCreateNew={() => {
                                          try {
                                            sessionStorage.setItem(`quotationDetailDraft_${id}`, JSON.stringify({
                                              header,
                                              items,
                                              taxes,
                                              paymentSchedules,
                                              termsData,
                                              moreInfoData,
                                              selectedParty,
                                              quotationTo,
                                              activeTab,
                                            }));
                                          } catch (_) { }
                                          setShowCreateMarketSegmentModal(true);
                                        }}
                                        createNewText="+ Create a new Market Segment"
                                        isReadOnly={header.docstatus > 0}
                                      />
                                    </div>
                                    <div className="clp-form-group" data-fieldname="supplier_quotation" data-original-label="Supplier Quotation">
                                      <label className="clp-label"><span>Supplier Quotation</span></label>
                                      <SearchableSelect
                                        className="clp-input"
                                        value={moreInfoData.supplier_quotation}
                                        onChange={(val) => setMoreInfoData(prev => ({ ...prev, supplier_quotation: val }))}
                                        options={supplierQuotationList.map((sq) => {
                                          const val = sq.series || String(sq.id);
                                          const label = sq.series ? `${sq.series}${sq.supplier ? ` (${sq.supplier})` : ''}` : `SQ-${sq.id}`;
                                          return { value: val, label };
                                        })}
                                        placeholder="Search Supplier Quotation..."
                                        onCreateNew={() => navigateToCreate('/supplier-quotations/new')}
                                        createNewText="+ Create a new Supplier Quotation"
                                        isReadOnly={header.docstatus > 0}
                                      />
                                    </div>
                                  </div>
                                </fieldset>
                              </div>
                            </div>
                          );
                        }
                        return null;
                      })}

                      {/* 4. Connections Accordion Card */}
                      <ConnectionsSection
                        connections={[
                          {
                            key: 'customer',
                            label: 'Customer',
                            count: customerCount,
                            unitSingular: 'record',
                            unitPlural: 'records',
                            color: '#7c3aed',
                            bgColor: '#f5f3ff',
                            icon: <User size={18} />,
                            onClick: () => {
                              if (quotationTo === 'Lead' && selectedParty) {
                                navigate(`/customers?lead_id=${encodeURIComponent(selectedParty)}`);
                              } else {
                                navigate(quotationTo === 'Customer' && partyDisplay ? `/customers?search=${encodeURIComponent(partyDisplay)}` : '/customers');
                              }
                            },
                            onCreate: () => {
                              const params = new URLSearchParams({ quotation_id: String(id) });
                              if (quotationTo === 'Lead' && selectedParty) params.set('lead_id', String(selectedParty));
                              navigate(`/customers/new?${params.toString()}`, { state: { returnUrl: `/quotations/${id}` } });
                            },
                            createTitle: 'Create Customer',
                            viewTitle: 'View linked Customer'
                          },
                          {
                            key: 'estimation',
                            label: 'Estimation',
                            count: estimationCount,
                            unitSingular: 'estimation',
                            unitPlural: 'estimations',
                            color: '#2563eb',
                            bgColor: '#eff6ff',
                            icon: <FileText size={18} />,
                            onClick: () => navigate(`/estimations?quotation_id=${encodeURIComponent(header.series || id)}&quotation_pk=${encodeURIComponent(id)}`),
                            onCreate: (header.docstatus === 1 && header.status !== 'Lost')
                              ? handleCreateEstimationFromQuotation
                              : undefined,
                            createTitle: 'Create Estimation',
                            viewTitle: 'View linked Estimations'
                          },
                          {
                            key: 'sales_order',
                            label: 'Sales Order',
                            count: salesOrderCount,
                            unitSingular: 'order',
                            unitPlural: 'orders',
                            color: '#059669',
                            bgColor: '#ecfdf5',
                            icon: <ShoppingCart size={18} />,
                            onClick: () => navigate(`/sales-orders?quotation_id=${encodeURIComponent(id)}&quotation_series=${encodeURIComponent(header.series || id)}`),
                            onCreate: (header.docstatus === 1 && header.status !== 'Lost' && header.status !== 'Ordered')
                              ? handleCreateSalesOrderQuick
                              : undefined,
                            createTitle: 'Create Sales Order',
                            viewTitle: 'View linked Sales Orders'
                          }
                        ]}
                      />
                    </>
                  </div>

                  {resolvedTabs
                    .filter(step => !['Details', 'MoreInfo'].includes(step.key))
                    .map(customTab => (
                      <div key={customTab.key} style={{ display: activeTab === customTab.key ? 'flex' : 'none', flexDirection: 'column', gap: '16px' }}>
                        {getCustomSections()
                          .filter(sec => doesSectionBelongToTab ? doesSectionBelongToTab(sec, customTab.key, { defaultTabId: 'Details' }) : false)
                          .map(renderCustomSection)}
                      </div>
                    ))}
                </div>
              </form>
            </div>

            {/* RIGHT COLUMN: Live Summary Sidebar & Record Utilities */}
            <aside className="clp-live-summary-sidebar">
              {/* Header */}
              <div className="clp-summary-header">
                <div className="clp-summary-header-left">
                  <Sparkles size={16} className="clp-summary-sparkle-icon" />
                  <span>Live Summary</span>
                </div>
                <span className="clp-summary-doctype-badge">Quotation</span>
              </div>

              {/* 4 Action Buttons: Call, Email, Edit, Delete (Matching Lead/Opportunity design) */}
              <div className="clp-summary-actions-grid">
                <a
                  href={partyPhone ? `tel:${partyPhone}` : undefined}
                  className="clp-summary-action-btn"
                  title={partyPhone ? `Call: ${partyPhone}` : "No phone number configured"}
                  style={{ pointerEvents: partyPhone ? "auto" : "none", opacity: partyPhone ? 1 : 0.45 }}
                  onClick={(e) => !partyPhone && e.preventDefault()}
                >
                  <span className="clp-summary-action-icon call"><Phone size={15} /></span>
                  <span className="clp-summary-action-label">Call</span>
                </a>
                <button
                  type="button"
                  className="clp-summary-action-btn"
                  title={partyEmail ? `Email: ${partyEmail}` : "No email address configured"}
                  style={{ opacity: partyEmail ? 1 : 0.45 }}
                  onClick={() => {
                    if (partyEmail) {
                      window.location.href = `mailto:${partyEmail}`;
                    } else {
                      alert("No email address configured for this record.");
                    }
                  }}
                >
                  <span className="clp-summary-action-icon email"><Mail size={15} /></span>
                  <span className="clp-summary-action-label">Email</span>
                </button>
                <button
                  type="button"
                  className="clp-summary-action-btn"
                  title="Edit Quotation Details"
                  onClick={() => setActiveTab("Details")}
                >
                  <span className="clp-summary-action-icon edit"><Edit3 size={15} /></span>
                  <span className="clp-summary-action-label">Edit</span>
                </button>
                <button
                  type="button"
                  className="clp-summary-action-btn"
                  title="Delete Quotation"
                  onClick={handleDeleteQuotation}
                >
                  <span className="clp-summary-action-icon delete"><Trash2 size={15} /></span>
                  <span className="clp-summary-action-label">Delete</span>
                </button>
              </div>

              {/* Identity Header */}
              <div className="clp-summary-identity-header" style={{ padding: '12px 14px 10px', display: 'flex', alignItems: 'center', gap: '11px', borderBottom: '1px solid var(--lp-border-subtle, #EEF1F6)', background: 'var(--lp-bg-card, #ffffff)' }}>
                <div style={{ position: 'relative', flexShrink: 0 }}>
                  <div className="clp-summary-avatar" style={{ width: '38px', height: '38px', borderRadius: '50%', background: 'rgba(0, 168, 120, 0.15)', color: '#00A878', fontWeight: 700, fontSize: '13.5px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {(getSelectedPartyName()?.[0] || header.series?.[0] || 'Q').toUpperCase()}
                  </div>
                </div>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <h3 className="clp-summary-identity-name" style={{ margin: 0, fontSize: '13.5px', fontWeight: 700, color: 'var(--lp-text-primary, #0f172a)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {getSelectedPartyName() || header.series}
                  </h3>
                  <span className="clp-summary-identity-sub" style={{ fontSize: '11px', color: 'var(--lp-text-secondary, #64748b)', display: 'block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {header.series} • {quotationTo} ({header.order_type || 'Sales'})
                  </span>
                </div>
              </div>

              {/* Accordion Sections List */}
              <div className="clp-summary-accordion-list">

                {/* 1. Financial & Totals Card */}
                <div className={`clp-summary-section-box ${openSummarySections.financial ? "is-active-step" : ""}`}>
                  <div className="clp-summary-section-header" onClick={() => toggleSummarySection("financial")}>
                    <div className="clp-summary-section-title-wrap">
                      {openSummarySections.financial ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                      <DollarSign size={13} color="var(--lp-accent-primary, #2563eb)" />
                      <span>Financial &amp; Totals</span>
                    </div>
                    <span className="clp-summary-count-badge has-filled" style={{ width: 'auto', padding: '0 6px', borderRadius: '6px', fontSize: '10.5px' }}>
                      {header.currency || companyCurrency || '$'}
                    </span>
                  </div>
                  {openSummarySections.financial && (
                    <div className="clp-summary-section-body">
                      <div className="clp-summary-field-row">
                        <span className="clp-summary-field-label">Total Quantity</span>
                        <span className="clp-summary-field-val">{items.reduce((s, it) => s + (parseFloat(it.qty) || 0), 0)}</span>
                      </div>
                      <div className="clp-summary-field-row">
                        <span className="clp-summary-field-label">Net Total</span>
                        <span className="clp-summary-field-val">{header.currency || ''} {parseFloat(totals.net_total || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                      </div>
                      <div className="clp-summary-field-row">
                        <span className="clp-summary-field-label">Taxes &amp; Charges</span>
                        <span className="clp-summary-field-val">{header.currency || ''} {parseFloat(totals.total_taxes_and_charges || totals.total_taxes || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                      </div>
                      {totals.discount_amount > 0 && (
                        <div className="clp-summary-field-row">
                          <span className="clp-summary-field-label">Discount {header.additional_discount_percentage ? `(${header.additional_discount_percentage}%)` : ''}</span>
                          <span className="clp-summary-field-val" style={{ color: '#10b981' }}>- {header.currency || ''} {parseFloat(totals.discount_amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        </div>
                      )}
                      <div className="clp-summary-field-row" style={{ borderTop: '1px solid var(--lp-border-subtle, #EEF1F6)', paddingTop: '6px', marginTop: '2px' }}>
                        <span className="clp-summary-field-label" style={{ fontWeight: 700, color: 'var(--lp-text-primary)' }}>Grand Total</span>
                        <span className="clp-summary-field-val" style={{ color: 'var(--lp-accent-primary, #2563eb)', fontWeight: 800, fontSize: '13px' }}>{grandTotalDisplay}</span>
                      </div>
                      {totals.rounded_total !== undefined && totals.rounded_total !== null && totals.rounded_total !== totals.grand_total && (
                        <div className="clp-summary-field-row">
                          <span className="clp-summary-field-label">Rounded Total</span>
                          <span className="clp-summary-field-val">{header.currency || ''} {parseFloat(totals.rounded_total).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        </div>
                      )}
                      {totals.in_words && (
                        <div style={{ marginTop: '2px', fontSize: '10px', color: 'var(--lp-text-muted)', fontStyle: 'italic', lineHeight: 1.3 }}>
                          {totals.in_words}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* 2. Quotation & Party Details */}
                <div className={`clp-summary-section-box ${openSummarySections.details ? "is-active-step" : ""}`}>
                  <div className="clp-summary-section-header" onClick={() => toggleSummarySection("details")}>
                    <div className="clp-summary-section-title-wrap">
                      {openSummarySections.details ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                      <FileText size={13} color="var(--lp-accent-primary, #2563eb)" />
                      <span>Quotation &amp; Party Details</span>
                    </div>
                    <span className="clp-summary-count-badge has-filled" style={{ width: 'auto', padding: '0 6px', borderRadius: '6px', fontSize: '10px' }}>
                      {header.status || 'Draft'}
                    </span>
                  </div>
                  {openSummarySections.details && (
                    <div className="clp-summary-section-body">
                      <div className="clp-summary-field-row">
                        <span className="clp-summary-field-label">Naming Series</span>
                        <span className="clp-summary-field-val">{header.series || '--'}</span>
                      </div>
                      <div className="clp-summary-field-row">
                        <span className="clp-summary-field-label">Quotation To</span>
                        <span className="clp-summary-field-val">{quotationTo}</span>
                      </div>
                      <div className="clp-summary-field-row">
                        <span className="clp-summary-field-label">{quotationTo} Name</span>
                        <span className="clp-summary-field-val">{getSelectedPartyName() || '--'}</span>
                      </div>
                      <div className="clp-summary-field-row">
                        <span className="clp-summary-field-label">Date</span>
                        <span className="clp-summary-field-val">{header.date || '--'}</span>
                      </div>
                      <div className="clp-summary-field-row">
                        <span className="clp-summary-field-label">Valid Till</span>
                        <span className="clp-summary-field-val">{header.valid_till || '--'}</span>
                      </div>
                      <div className="clp-summary-field-row">
                        <span className="clp-summary-field-label">Order Type</span>
                        <span className="clp-summary-field-val">{header.order_type || 'Sales'}</span>
                      </div>
                      <div className="clp-summary-field-row">
                        <span className="clp-summary-field-label">Price List</span>
                        <span className="clp-summary-field-val">{header.price_list || '--'}</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* 3. Items & Pricing Summary */}
                <div className={`clp-summary-section-box ${openSummarySections.items ? "is-active-step" : ""}`}>
                  <div className="clp-summary-section-header" onClick={() => toggleSummarySection("items")}>
                    <div className="clp-summary-section-title-wrap">
                      {openSummarySections.items ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                      <Package size={13} color="var(--lp-accent-primary, #2563eb)" />
                      <span>Items &amp; Pricing</span>
                    </div>
                    <span className="clp-summary-count-badge has-filled" style={{ width: 'auto', padding: '0 6px', borderRadius: '6px', fontSize: '10px' }}>
                      {items.filter(it => it.item_code || it.item_name).length} items
                    </span>
                  </div>
                  {openSummarySections.items && (
                    <div className="clp-summary-section-body">
                      <div className="clp-summary-field-row">
                        <span className="clp-summary-field-label">Configured Items</span>
                        <span className="clp-summary-field-val">{items.filter(it => it.item_code || it.item_name).length}</span>
                      </div>
                      <div className="clp-summary-field-row">
                        <span className="clp-summary-field-label">Items Net Total</span>
                        <span className="clp-summary-field-val">{header.currency || ''} {parseFloat(totals.net_total || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                      </div>
                      {items.filter(it => it.item_code || it.item_name).length > 0 && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', marginTop: '4px', maxHeight: '160px', overflowY: 'auto' }}>
                          {items.filter(it => it.item_code || it.item_name).map((it, idx) => (
                            <div key={idx} style={{ padding: '5px 7px', borderRadius: '5px', background: 'var(--lp-bg-card-secondary, #f8fafc)', border: '1px solid var(--lp-border-subtle, #f1f5f9)' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11.5px', fontWeight: 600, color: 'var(--lp-text-primary)' }}>
                                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '140px' }} title={it.item_name || it.item_code}>
                                  {it.item_code || it.item_name}
                                </span>
                                <span>{header.currency || ''} {parseFloat(it.amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                              </div>
                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10.5px', color: 'var(--lp-text-muted)', marginTop: '2px' }}>
                                <span>{it.qty || 0} {it.uom || 'Unit'} × {header.currency || ''} {parseFloat(it.rate || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* 4. Addresses & Terms */}
                <div className={`clp-summary-section-box ${openSummarySections.addresses_terms ? "is-active-step" : ""}`}>
                  <div className="clp-summary-section-header" onClick={() => toggleSummarySection("addresses_terms")}>
                    <div className="clp-summary-section-title-wrap">
                      {openSummarySections.addresses_terms ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                      <MapPin size={13} color="var(--lp-accent-primary, #2563eb)" />
                      <span>Addresses &amp; Terms</span>
                    </div>
                    <span className="clp-summary-count-badge has-filled" style={{ width: 'auto', padding: '0 6px', borderRadius: '6px', fontSize: '10px' }}>
                      {addresses.length} addr
                    </span>
                  </div>
                  {openSummarySections.addresses_terms && (
                    <div className="clp-summary-section-body">
                      {/* Addresses summary */}
                      <div className="clp-summary-field-row">
                        <span className="clp-summary-field-label">Global Addresses</span>
                        <span className="clp-summary-field-val">{addresses.length} configured</span>
                      </div>
                      {addresses.length > 0 && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginBottom: '6px' }}>
                          {addresses.map((addr, idx) => (
                            <div key={idx} style={{ padding: '4px 6px', borderRadius: '5px', background: 'var(--lp-bg-card-secondary, #f8fafc)', border: '1px solid var(--lp-border-subtle, #f1f5f9)' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '10.5px', fontWeight: 600, color: 'var(--lp-text-primary)' }}>
                                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '130px' }} title={addr.address_title}>
                                  {addr.address_title || `Address #${idx + 1}`}
                                </span>
                                <span style={{ fontSize: '9px', color: 'var(--lp-accent-primary)', fontWeight: 700, textTransform: 'uppercase' }}>
                                  {addr.address_type || 'Office'}
                                </span>
                              </div>
                              <div style={{ fontSize: '10px', color: 'var(--lp-text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginTop: '1px' }}>
                                {[addr.city, addr.country].filter(Boolean).join(', ') || 'No location details'}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Terms summary */}
                      <div style={{ borderTop: '1px solid var(--lp-border-subtle, #EEF1F6)', paddingTop: '6px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <div className="clp-summary-field-row">
                          <span className="clp-summary-field-label">Payment Terms</span>
                          <span className="clp-summary-field-val">{termsData.payment_terms_template || '--'}</span>
                        </div>
                        <div className="clp-summary-field-row">
                          <span className="clp-summary-field-label">Schedules</span>
                          <span className="clp-summary-field-val">{paymentSchedules.length} configured</span>
                        </div>
                        {paymentSchedules.length > 0 && (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            {paymentSchedules.map((ps, idx) => (
                              <div key={idx} style={{ padding: '4px 6px', borderRadius: '5px', background: 'var(--lp-bg-card-secondary, #f8fafc)', border: '1px solid var(--lp-border-subtle, #f1f5f9)', fontSize: '10.5px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 600 }}>
                                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '120px' }}>
                                    {ps.payment_term || `Schedule #${idx + 1}`}
                                  </span>
                                  <span>{header.currency || ''} {parseFloat(ps.payment_amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* 5. More Information */}
                <div className={`clp-summary-section-box ${openSummarySections.more_info ? "is-active-step" : ""}`}>
                  <div className="clp-summary-section-header" onClick={() => toggleSummarySection("more_info")}>
                    <div className="clp-summary-section-title-wrap">
                      {openSummarySections.more_info ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                      <Info size={13} color="var(--lp-accent-primary, #2563eb)" />
                      <span>More Information</span>
                    </div>
                    <span className="clp-summary-count-badge has-filled" style={{ width: 'auto', padding: '0 6px', borderRadius: '6px', fontSize: '10px' }}>
                      {moreInfoData.status || header.status || 'Draft'}
                    </span>
                  </div>
                  {openSummarySections.more_info && (
                    <div className="clp-summary-section-body">
                      <div className="clp-summary-field-row">
                        <span className="clp-summary-field-label">Status</span>
                        <span className="clp-summary-field-val">{header.status || 'Draft'}</span>
                      </div>
                      <div className="clp-summary-field-row">
                        <span className="clp-summary-field-label">Opportunity</span>
                        <span className="clp-summary-field-val">{moreInfoData.opportunity || '--'}</span>
                      </div>
                      <div className="clp-summary-field-row">
                        <span className="clp-summary-field-label">Territory</span>
                        <span className="clp-summary-field-val">{moreInfoData.territory || '--'}</span>
                      </div>
                      <div className="clp-summary-field-row">
                        <span className="clp-summary-field-label">Supplier Quotation</span>
                        <span className="clp-summary-field-val">{moreInfoData.supplier_quotation || '--'}</span>
                      </div>
                      <div className="clp-summary-field-row">
                        <span className="clp-summary-field-label">Source</span>
                        <span className="clp-summary-field-val">{moreInfoData.source || '--'}</span>
                      </div>
                      <div className="clp-summary-field-row">
                        <span className="clp-summary-field-label">Campaign</span>
                        <span className="clp-summary-field-val">{moreInfoData.campaign || '--'}</span>
                      </div>
                      {header.status === 'Lost' && moreInfoData.lost_reasons && (
                        <div className="clp-summary-field-row" style={{ color: '#ef4444' }}>
                          <span className="clp-summary-field-label" style={{ color: '#ef4444' }}>Lost Reason</span>
                          <span className="clp-summary-field-val" style={{ color: '#ef4444' }}>{moreInfoData.lost_reasons}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Record Sidebar utilities (Assigned To, Tags, Share, Attachments) */}
                <div style={{ marginTop: '6px' }}>
                  <RecordSidebar
                    doctype="quotations"
                    docId={id}
                    assignedTo={header.assigned_to || ""}
                    onAssignedTo={(email) => setHeader(prev => ({ ...prev, assigned_to: email }))}
                    ownerOptions={ownerOptions}
                    tags={header.tags || ""}
                    onTagsChange={(newTags) => setHeader(prev => ({ ...prev, tags: newTags }))}
                    onShareClick={() => setShowShareModal(true)}
                    sharedWith={[]}
                    onAddToDoClick={() => setShowAddToDoModal(true)}
                  />
                </div>
              </div>
            </aside>
          </div>
        </main>
      </div>

      {/* Modals & Portals */}

      {/* Modern Mark as Lost Modal (Dark & Light Theme) */}
      {showLostModal && (
        <div className="clp-modal-overlay" onClick={() => setShowLostModal(false)}>
          <div className="clp-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="clp-modal-header">
              <div className="clp-modal-header-left">
                <div className="clp-modal-icon-badge danger">
                  <AlertCircle size={20} />
                </div>
                <div>
                  <h3 className="clp-modal-title">Mark as Lost</h3>
                  <div className="clp-modal-subtitle">Record why this quotation was not converted</div>
                </div>
              </div>
              <button
                type="button"
                className="clp-modal-close-btn"
                onClick={() => setShowLostModal(false)}
                title="Close"
              >
                <X size={18} />
              </button>
            </div>

            <div className="clp-modal-body">
              <div className="clp-modal-field">
                <label className="clp-modal-label">
                  Reason <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <select
                  className="clp-modal-select"
                  value={lostPayload.lost_reasons}
                  onChange={(e) => setLostPayload({ ...lostPayload, lost_reasons: e.target.value })}
                  required
                >
                  <option value="">-- Select Reason --</option>
                  <option value="Price too high">Price too high</option>
                  <option value="Bought from competitor">Bought from competitor</option>
                  <option value="No response">No response</option>
                  <option value="Project cancelled">Project cancelled</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="clp-modal-field">
                <label className="clp-modal-label">Competitor</label>
                <input
                  type="text"
                  className="clp-modal-input"
                  placeholder="Competitor name (if applicable)"
                  value={lostPayload.competitors}
                  onChange={(e) => setLostPayload({ ...lostPayload, competitors: e.target.value })}
                />
              </div>

              <div className="clp-modal-field">
                <label className="clp-modal-label">Detailed Reason</label>
                <textarea
                  className="clp-modal-textarea"
                  placeholder="Provide additional details or customer feedback..."
                  value={lostPayload.detailed_reason}
                  onChange={(e) => setLostPayload({ ...lostPayload, detailed_reason: e.target.value })}
                  rows={3}
                />
              </div>
            </div>

            <div className="clp-modal-footer">
              <button
                type="button"
                className="clp-modal-btn-cancel"
                onClick={() => setShowLostModal(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="clp-modal-btn-danger"
                onClick={handleLostSubmit}
              >
                Confirm Lost
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modern Select Currency Modal */}
      {showAdvancedSearch && (
        <div className="clp-modal-overlay" onClick={() => setShowAdvancedSearch(false)}>
          <div className="clp-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="clp-modal-header">
              <div className="clp-modal-header-left">
                <div className="clp-modal-icon-badge primary">
                  <Coins size={20} />
                </div>
                <div>
                  <h3 className="clp-modal-title">Select Currency</h3>
                  <div className="clp-modal-subtitle">Choose transaction currency</div>
                </div>
              </div>
              <button
                type="button"
                className="clp-modal-close-btn"
                onClick={() => setShowAdvancedSearch(false)}
                title="Close"
              >
                <X size={18} />
              </button>
            </div>

            <div className="clp-modal-body">
              <input
                type="text"
                className="clp-modal-input"
                placeholder="Search currency..."
                value={modalSearchTerm}
                onChange={(e) => setModalSearchTerm(e.target.value)}
                autoFocus
              />
              <div style={{ maxHeight: 280, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 2 }}>
                {currencyList
                  .filter(c => (c.currency_name || c.name || '').toLowerCase().includes(modalSearchTerm.toLowerCase()))
                  .map(curr => (
                    <div
                      key={curr.id}
                      className="clp-modal-list-item"
                      onClick={() => {
                        handleHeaderChange({ target: { name: 'currency', value: curr.currency_name || curr.name } });
                        setShowAdvancedSearch(false);
                      }}
                    >
                      {curr.currency_name || curr.name}
                    </div>
                  ))}
              </div>
            </div>

            <div className="clp-modal-footer">
              <button
                type="button"
                className="clp-modal-btn-cancel"
                onClick={() => setShowAdvancedSearch(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modern Select Price List Modal */}
      {showAdvancedPriceListSearch && (
        <div className="clp-modal-overlay" onClick={() => setShowAdvancedPriceListSearch(false)}>
          <div className="clp-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="clp-modal-header">
              <div className="clp-modal-header-left">
                <div className="clp-modal-icon-badge primary">
                  <DollarSign size={20} />
                </div>
                <div>
                  <h3 className="clp-modal-title">Select Price List</h3>
                  <div className="clp-modal-subtitle">Choose pricing template</div>
                </div>
              </div>
              <button
                type="button"
                className="clp-modal-close-btn"
                onClick={() => setShowAdvancedPriceListSearch(false)}
                title="Close"
              >
                <X size={18} />
              </button>
            </div>

            <div className="clp-modal-body">
              <input
                type="text"
                className="clp-modal-input"
                placeholder="Search price list..."
                value={modalPriceListSearchTerm}
                onChange={(e) => setModalPriceListSearchTerm(e.target.value)}
                autoFocus
              />
              <div style={{ maxHeight: 280, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 2 }}>
                {priceListOptions
                  .filter(pl => (pl.price_list_name || pl.name || '').toLowerCase().includes(modalPriceListSearchTerm.toLowerCase()))
                  .map(pl => (
                    <div
                      key={pl.id}
                      className="clp-modal-list-item"
                      onClick={() => {
                        handleHeaderChange({ target: { name: 'price_list', value: pl.price_list_name || pl.name } });
                        setShowAdvancedPriceListSearch(false);
                      }}
                    >
                      {pl.price_list_name || pl.name}
                    </div>
                  ))}
              </div>
            </div>

            <div className="clp-modal-footer">
              <button
                type="button"
                className="clp-modal-btn-cancel"
                onClick={() => setShowAdvancedPriceListSearch(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Global Framework Modals */}
      {showAccountModal && <AccountModal onClose={() => setShowAccountModal(false)} onSuccess={() => { setShowAccountModal(false); fetchAccounts(); }} />}
      {showPaymentTermModal && <PaymentTermModal isOpen={showPaymentTermModal} onClose={() => setShowPaymentTermModal(false)} onSuccess={() => { setShowPaymentTermModal(false); fetchPaymentTerms(); }} />}



      {/* Item Row Detail Modal */}
      {editingItemIndex !== null && (
        <ItemTableModal
          isOpen={true}
          onClose={() => setEditingItemIndex(null)}
          rowData={items[editingItemIndex]}
          rowIndex={editingItemIndex}
          parentDocType="Quotation"
          onSave={(updatedRow, index) => {
            const newItems = [...items];
            newItems[index] = { ...newItems[index], ...updatedRow };
            setItems(newItems);
            setEditingItemIndex(null);
          }}
        />
      )}



      {showItemModal && (
        <ItemModal
          isOpen={showItemModal}
          onClose={() => {
            setShowItemModal(false);
            sessionStorage.removeItem('navigatingFromItemModal');
            sessionStorage.removeItem('itemModalOpen');
            sessionStorage.removeItem('itemModalFormData');
            sessionStorage.removeItem('itemModalActiveTab');
            sessionStorage.removeItem('itemModalReturnPath');
            sessionStorage.removeItem('itemReturnUrl');
            fetchItemMaster();
            setPendingItemRowIndex(null);
          }}
          onSubmit={(newItem) => {
            setShowItemModal(false);
            sessionStorage.removeItem('navigatingFromItemModal');
            sessionStorage.removeItem('itemModalOpen');
            sessionStorage.removeItem('itemModalFormData');
            sessionStorage.removeItem('itemModalActiveTab');
            sessionStorage.removeItem('itemModalReturnPath');
            sessionStorage.removeItem('itemReturnUrl');
            fetchItemMaster();
            const rowIdx = pendingItemRowIndex;
            if (rowIdx !== null && newItem) {
              const updatedItems = [...items];
              updatedItems[rowIdx] = {
                ...updatedItems[rowIdx],
                item_code: newItem.item_code || '',
                item_name: newItem.item_name || '',
                uom: newItem.stock_uom_name || newItem.sales_uom_name || '',
                stock_uom: newItem.stock_uom_name || '',
                valuation_rate: newItem.valuation_rate || 0,
                rate: newItem.standard_rate || 0,
                warehouse: newItem.default_warehouse_name || '',
                conversion_factor: 1.0,
                amount: (parseFloat(updatedItems[rowIdx].qty) || 0) * (newItem.standard_rate || 0),
              };
              setItems(updatedItems);
            }
            setPendingItemRowIndex(null);
          }}
          isEditing={false}
        />
      )}

      {showUomModal && (
        <UOMModal
          isOpen={showUomModal}
          onClose={() => {
            setShowUomModal(false);
            fetchUoms();
          }}
          isEditing={false}
        />
      )}

      {/* Local Share and ToDo modals removed as they are now global in RecordSidebar */}

      <input
        type="file"
        id="global-quotation-upload"
        style={{ display: 'none' }}
        onChange={handleFileUpload}
      />

      {showCustomizeModal && (
        <CustomizeFormModal
          isOpen={showCustomizeModal}
          onClose={() => setShowCustomizeModal(false)}
          doctype="Quotation"
          defaultSections={discoveredSections}
          onSave={() => {
            refreshCustomLayout();
          }}
        />
      )}


      {showLeadAlert && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.2)', zIndex: 99999,
          display: 'flex', alignItems: 'flex-start', justifyContent: 'center', paddingTop: '60px'
        }}>
          <div style={{
            backgroundColor: '#fff', borderRadius: '12px', padding: '24px', width: '380px',
            boxShadow: '0 4px 20px rgba(0,0,0,0.15)', fontFamily: 'system-ui, -apple-system, sans-serif'
          }}>
            <div style={{ fontSize: '15px', fontWeight: 600, color: '#333', marginBottom: '16px' }}>
              Action Required
            </div>
            <div style={{ fontSize: '14px', color: '#444', marginBottom: '24px', lineHeight: '1.5' }}>
              To create a Sales Order, you must first create a Customer from this Lead and change the "Quotation To" field to Customer.
              <br /><br />
              Would you like to create a customer now?
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
              <button
                onClick={() => {
                  setShowLeadAlert(false);
                  const leadObj = partyList.find(p => String(p.id) === String(selectedParty));
                  const stateData = {};
                  if (leadObj) {
                    stateData.customer_name = leadObj.organization_name || leadObj.company_name || leadObj.customer_name || leadObj.full_name || leadObj.lead_name || (leadObj.first_name ? `${leadObj.first_name} ${leadObj.last_name || ''}`.trim() : '');
                    stateData.email_id = leadObj.email || leadObj.email_id || '';
                    stateData.mobile_no = leadObj.mobile_no || leadObj.mobile || '';
                    stateData.phone_no = leadObj.phone || leadObj.phone_no || '';
                    stateData.whatsapp_no = leadObj.whatsapp || leadObj.whatsapp_no || '';
                    stateData.primary_contact_number = leadObj.primary_contact_number || leadObj.mobile_no || leadObj.phone || '';
                    stateData.website = leadObj.website || '';
                    stateData.customer_type = (leadObj.lead_type === 'Individual' || leadObj.lead_type === 'Person') ? 'Individual' : 'Company';
                    stateData.territory = leadObj.territory || '';
                    stateData.currency = header.currency || leadObj.currency || '';
                    stateData.lead_source = leadObj.source || leadObj.lead_source || '';
                    stateData.annual_revenue = leadObj.annualRevenue || leadObj.annual_revenue || '';
                    stateData.employee_count = leadObj.noOfEmployees || leadObj.no_of_employees || leadObj.employee_count || '';
                    stateData.salutation = leadObj.salutation || '';
                    stateData.gender = leadObj.gender || '';

                    if (leadObj.address_line_1 || leadObj.addressLine1 || leadObj.city || leadObj.state_province || leadObj.stateProvince || leadObj.country) {
                      stateData.addresses = [{
                        id: 'temp-' + Date.now(),
                        address_title: leadObj.organization_name || leadObj.company_name || leadObj.customer_name || leadObj.full_name || leadObj.lead_name || (leadObj.first_name ? `${leadObj.first_name} ${leadObj.last_name || ''}`.trim() : '') || 'Office Address',
                        address_type: leadObj.address_type || 'Office',
                        address_line1: leadObj.address_line_1 || leadObj.addressLine1 || '',
                        address_line2: leadObj.address_line_2 || leadObj.addressLine2 || '',
                        city: leadObj.city || '',
                        state: leadObj.state_province || leadObj.stateProvince || leadObj.state || '',
                        country: leadObj.country || 'India',
                        postal_code: leadObj.postal_code || leadObj.postalCode || '',
                        is_primary_address: true,
                        is_shipping_address: true,
                        is_billing_address: true
                      }];
                      stateData.primary_address_id = stateData.addresses[0].id;
                      stateData.primary_address_text = `${stateData.addresses[0].address_type || 'Office'}: ${stateData.addresses[0].address_line1 || ''} ${stateData.addresses[0].address_line2 || ''}, ${stateData.addresses[0].city || ''}`;
                    }

                    const prefillData = {
                      customer: "",
                      lead_id: header.quotation_to === 'Lead' ? header.customer : "",
                      currency: header.currency,
                      exchange_rate: header.exchange_rate,
                      base_currency: header.base_currency,
                      price_list: header.price_list,
                      tax_category: header.tax_category,
                      sales_taxes_template: header.tax_template,
                      items: items,
                      sales_taxes: taxes,
                      payment_schedule: paymentSchedules,
                      payment_terms: termsData.payment_terms_template,
                      tc_name: termsData.terms,
                      tc_details: termsData.term_details,
                      quotation: id,
                      addresses: addresses,
                    };
                    sessionStorage.removeItem('soFormData');
                    sessionStorage.removeItem('soItemsData');
                    sessionStorage.removeItem('soSalesTaxesData');
                    sessionStorage.removeItem('soPaymentScheduleData');
                    sessionStorage.setItem('soPrefillData', JSON.stringify(prefillData));

                    stateData.returnUrl = '/sales-orders/new';
                    stateData.returnState = { soPrefillData: prefillData };
                    navigate('/customers/new', { state: stateData });
                  }
                }}
                style={{
                  backgroundColor: '#0d6efd', color: '#fff', border: 'none',
                  borderRadius: '20px', padding: '8px 24px', fontSize: '14px',
                  fontWeight: 600, cursor: 'pointer'
                }}
              >
                Yes
              </button>
              <button
                onClick={() => setShowLeadAlert(false)}
                style={{
                  backgroundColor: '#6c757d', color: '#fff', border: 'none',
                  borderRadius: '20px', padding: '8px 24px', fontSize: '14px',
                  fontWeight: 600, cursor: 'pointer'
                }}
              >
                No
              </button>
            </div>
          </div>
        </div>
      )}

      {/* WhatsApp Live Chat Drawer */}
      <WhatsAppChatWidget
        isOpen={isWhatsAppOpen}
        onClose={() => setIsWhatsAppOpen(false)}
        phoneNumber={
          partyPhone ||
          selectedPartyObj?.whatsapp ||
          selectedPartyObj?.whatsapp_no ||
          header?.contact_phone ||
          header?.mobile_no ||
          header?.phone ||
          header?.customer_phone ||
          ""
        }
        countryCode={selectedPartyObj?.country_code || header?.country_code || null}
        contactName={
          partyDisplay && partyDisplay !== "Not Specified"
            ? partyDisplay
            : header?.customer_name || header?.party_name || "Customer"
        }
        entityType="Quotation"
      />
      <NewMarketSegmentPage
        isOpen={showCreateMarketSegmentModal}
        onClose={() => setShowCreateMarketSegmentModal(false)}
        onSuccess={(seg) => {
          const name = seg?.name || sessionStorage.getItem('newlyCreatedMarketSegment');
          if (name) {
            setMarketSegmentList(prev => (prev.includes(name) ? prev : [...prev, name]));
            setMoreInfoData(prev => ({ ...prev, market_segment: name }));
            sessionStorage.removeItem('newlyCreatedMarketSegment');
          }
          setShowCreateMarketSegmentModal(false);
        }}
      />
    </>
  );
};

export default QuotationDetail;



