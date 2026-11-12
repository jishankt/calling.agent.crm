import React, { useState, useEffect, useRef, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL, MEDIA_URL } from '../../config';
import GlobalAddressSection from '../common/GlobalAddressSection';
import PaymentTermModal from '../modeOfPayment/PaymentTermModal';
import AccountModal from '../accounts/AccountModal';
import AddressModal from '../addressList/AddressModal';
import ItemTable from '../item/ItemTable';
import ItemModal from '../item/ItemModal';
import UOMModal from '../uom/UOMModal';
import { numberToWords } from '../../utils/numberToWords';
import CustomizeFormModal from '../CustomizeFormModal';
import { QUOTATION_DEFAULT_SECTIONS } from './QuotationDefaults';
import SalesTaxTable, { fetchAndApplyTaxTemplate } from '../salestaxtable/SalesTaxTable';
import PaymentScheduleTable from '../payment/PaymentScheduleTable';
import TermsandCondition from '../Terms/TermsandCondition';
import SearchableSelect from '../common/SearchableSelect';
import { useCompanyCurrency } from '../../hooks/useCompanyCurrency';
import { useCustomFormLayout } from '../../hooks/useCustomFormLayout';
import DynamicCustomField from '../common/DynamicCustomField';
import { getExchangeRate } from '../../services/exchangeRateService';
import "../../styles/clp-theme.css";
import {
  Calendar as CalendarIcon, Check, ChevronDown, ChevronUp,
  Building, MapPin, Phone, Mail, FileText, Sparkles, Plus, Edit3, Trash2,
  Info, User, Globe, Tag, DollarSign, Layers, Shield, Hash, ExternalLink,
  Save, Clock, Briefcase, X, CreditCard, Percent, ArrowRight, RefreshCw,
  MoreVertical, Settings, Barcode
} from 'lucide-react';
import { scanBarcodeAndAddItem } from '../../utils/barcodeScanner';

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
        style={disabled ? { opacity: 0.7, cursor: 'not-allowed', background: 'var(--clp-card-subtle)' } : {}}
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

const CreateQuotation = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const leadId = searchParams.get('lead_id');
  const opportunityId = searchParams.get('opportunity_id');
  const [hasRestored, setHasRestored] = useState(false);
  const companyCurrency = useCompanyCurrency();

  // ---------- Tab State ----------
  const [activeTab, setActiveTab] = useState('Details');
  const [collapsedSections, setCollapsedSections] = useState({});

  const toggleSectionCollapse = (key) => {
    setCollapsedSections(prev => ({ ...prev, [key]: !prev[key] }));
  };
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const moreMenuRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (moreMenuRef.current && !moreMenuRef.current.contains(event.target)) {
        setShowMoreMenu(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // ---------- Quotation To & Party ----------
  const [quotationTo, setQuotationTo] = useState('Customer');
  const [partyList, setPartyList] = useState([]);
  const [selectedParty, setSelectedParty] = useState('');
  const [showPartyMenu, setShowPartyMenu] = useState(false);
  const [partySearch, setPartySearch] = useState('');
  const [showCustomerModal, setShowCustomerModal] = useState(false);
  const [showLeadModal, setShowLeadModal] = useState(false);

  // ---------- Currency & Price List ----------
  const [currencyList, setCurrencyList] = useState([]);
  const [showCurrencyMenu, setShowCurrencyMenu] = useState(false);

  // ---------- Addresses ----------
  const [addresses, setAddresses] = useState([]);
  const [addressSearchQuery, setAddressSearchQuery] = useState('');
  const [showAddressDropdown, setShowAddressDropdown] = useState(false);
  const [addressOptions, setAddressOptions] = useState([]);
  const [addressLoading, setAddressLoading] = useState(false);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const hasPrefilledAddresses = useRef(false);
  // Tracks whether the user manually changed "Quotation To" (Lead ↔ Customer).
  // When true, the address filter ignores the original opportunity-linked addresses
  // and only shows the newly selected party's own linked addresses.
  const userSwitchedPartyType = useRef(false);
  const lastAutofilledParty = useRef(null);

  useEffect(() => {
    if (!selectedParty && !opportunityId) {
      setAddresses([]);
      return;
    }

    const fetchAddressesForParty = async () => {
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
            // Map CustomerAddress fields → address row format used by the form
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

        // ── LEAD / OPPORTUNITY PREFILL / CUSTOMER GENERIC LINK: use generic address pool ──
        const addrRes = await axios.get(`${API_BASE_URL}/addresses?limit=500`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const allAddrs = Array.isArray(addrRes.data) ? addrRes.data : (addrRes.data.data || []);
        const partyObj = partyList.find(p => String(p.id) === String(selectedParty));
        const partyNameStr = partyObj
          ? (partyObj.customer_name || partyObj.full_name ||
            (partyObj.first_name ? (partyObj.first_name + ' ' + (partyObj.last_name || '')) : '') ||
            (quotationTo !== 'Customer' ? partyObj.lead_name : null) || partyObj.name || '')
          : '';
        const partyObjNameStr = partyObj ? partyObj.name : '';
        const partyObjCustomerNameStr = partyObj
          ? (partyObj.customer_name || (quotationTo !== 'Customer' ? partyObj.lead_name : null) || partyObj.full_name)
          : '';

        const linkedAddresses = allAddrs.filter(a => {
          const aTitle = String(a.address_title || "").toLowerCase();
          const pNameStr = String(partyNameStr || "").toLowerCase();
          const pObjCustStr = String(partyObjCustomerNameStr || "").toLowerCase();

          // Fallback matching by exact address title (disable if user explicitly switched party type to avoid cross-party name collisions)
          const matchesTitle = !userSwitchedPartyType.current && ((pNameStr && aTitle === pNameStr) || (pObjCustStr && aTitle === pObjCustStr));

          const hasMatchingLink = a.links && a.links.some(l => {
            const lDoctype = String(l.link_doctype || "").toLowerCase();
            const lName = String(l.link_name || "").toLowerCase();
            const lTitle = String(l.link_title || "").toLowerCase();
            const qTo = String(quotationTo || "").toLowerCase();
            const pId = String(selectedParty || "").toLowerCase();
            const pObjNameStrToLower = String(partyObjNameStr || "").toLowerCase();
            const oppIdToLower = String(opportunityId || "").toLowerCase();

            if (userSwitchedPartyType.current) {
              if (!selectedParty) return false;
              return lDoctype === qTo && (
                (pId && (lName === pId || lTitle === pId)) ||
                (pNameStr && (lName === pNameStr || lTitle === pNameStr)) ||
                (pObjNameStrToLower && (lName === pObjNameStrToLower || lTitle === pObjNameStrToLower)) ||
                (pObjCustStr && (lName === pObjCustStr || lTitle === pObjCustStr))
              );
            }
            return (
              (lDoctype === qTo && (
                (pId && (lName === pId || lTitle === pId)) ||
                (pNameStr && (lName === pNameStr || lTitle === pNameStr)) ||
                (pObjNameStrToLower && (lName === pObjNameStrToLower || lTitle === pObjNameStrToLower)) ||
                (pObjCustStr && (lName === pObjCustStr || lTitle === pObjCustStr))
              ))
            );
          });

          return matchesTitle || hasMatchingLink;
        });

        setAddresses(prev => {
          let merged = [];

          if (hasPrefilledAddresses.current) {
            merged = [...prev];
          } else {
            // Include dedicated CustomerAddress records
            merged = [...mappedCustAddrs];
          }

          // Add any missing addresses from generic pool
          linkedAddresses.forEach(la => {
            if (!merged.find(pa => pa.id === la.id || pa.address_title === la.address_title)) {
              merged.push(la);
            }
          });

          return merged;
        });
      } catch (err) {
        console.error('Error fetching addresses for party:', err);
      }
    };

    fetchAddressesForParty();
  }, [selectedParty, opportunityId, partyList, quotationTo]);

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
  // --- Tax Category States ---
  const [taxCategoryList, setTaxCategoryList] = useState([]);

  // --- Sales Taxes Template States ---
  const [salesTaxTemplateList, setSalesTaxTemplateList] = useState([]);

  // --- Accounts Dropdown & Advanced Search States ---
  const [activeAccountIndex, setActiveAccountIndex] = useState(null);
  const [accountSearch, setAccountSearch] = useState('');
  const [showAdvancedAccountSearch, setShowAdvancedAccountSearch] = useState(false);
  const [modalAccountSearchTerm, setModalAccountSearchTerm] = useState('');
  const [showAccountModal, setShowAccountModal] = useState(false);

  // --- Accounts States ---
  const [accountsList, setAccountsList] = useState([]);


  // --- Payment Terms Template States ---
  const [paymentTermsTemplateList, setPaymentTermsTemplateList] = useState([]);
  // --- Payment Terms (Table Row) States ---
  const [paymentTermsList, setPaymentTermsList] = useState([]);
  const [activePaymentTermIndex, setActivePaymentTermIndex] = useState(null);
  const [paymentTermSearch, setPaymentTermSearch] = useState('');
  const [showAdvancedPaymentTermSearch, setShowAdvancedPaymentTermSearch] = useState(false);
  const [modalPaymentTermSearchTerm, setModalPaymentTermSearchTerm] = useState('');

  const [showPaymentTermModal, setShowPaymentTermModal] = useState(false);
  const [namingSeriesOptions, setNamingSeriesOptions] = useState([]);

  // --- Terms and Conditions States ---
  const [termsList, setTermsList] = useState([]);
  const [showTermsMenu, setShowTermsMenu] = useState(false);
  const [termsSearch, setTermsSearch] = useState('');

  // ---------- Header State ----------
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
    apply_additional_discount_on: 'Grand Total',
    coupon_code: '',
    additional_discount_percentage: '',
    additional_discount_amount: '',
    referral_sales_partner: '',
  });

  const [isCurrencyOpen, setIsCurrencyOpen] = useState(false);

  // ---------- Items, Taxes, Terms, More Info ----------
  const [items, setItems] = useState([{ item_code: '', item_name: '', uom: '', stock_uom: '', conversion_factor: 1.0, warehouse: '', valuation_rate: 0, qty: 0, rate: 0, amount: 0 }]);
  const [itemMasterList, setItemMasterList] = useState([]);
  const [activeItemDropdownIndex, setActiveItemDropdownIndex] = useState(null);
  const [pendingItemRowIndex, setPendingItemRowIndex] = useState(null);
  const [itemSearchText, setItemSearchText] = useState('');
  const [uomList, setUomList] = useState([]);
  const [warehouseList, setWarehouseList] = useState([]);
  const [showColumnPicker, setShowColumnPicker] = useState(false);
  const [columnVisibility, setColumnVisibility] = useState({
    item_name: false,
    uom: false,
    stock_uom: false,
    conversion_factor: false,
    warehouse: false,
    valuation_rate: false
  });
  const [showItemModal, setShowItemModal] = useState(false);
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

  // ---------- Global Custom Layout & Fields Hook ----------
  const {
    savedLayout,
    customFields,
    refresh: refreshCustomLayout,
    getFieldProperty,
    isSectionHidden,
    getSectionProperty,
    getSectionCustomFields,
    getFieldOrder,
    getCustomSections,
    getCustomSectionsAfter,
    getSectionNumber,
    getSectionGridProps
  } = useCustomFormLayout('Quotation');
  const [customFieldValues, setCustomFieldValues] = useState({});

  // Dynamic sequential section numbering strictly matching visible rendered sequence
  const sectionNumbers = useMemo(() => {
    const map = {};
    let counter = 1;
    const add = (key) => {
      if (key && !map[key]) {
        map[key] = String(counter++).padStart(2, '0');
      }
    };

    getCustomSectionsAfter('__start__').forEach(s => add(s.key));
    if (!isSectionHidden('main')) add('main');
    getCustomSectionsAfter('main').forEach(s => add(s.key));

    if (!isSectionHidden('currency_exchange')) add('currency_exchange');
    getCustomSectionsAfter('currency_exchange').forEach(s => add(s.key));

    if (!getFieldProperty('items', { hidden: false }).hidden) add('items_section');
    getCustomSectionsAfter('items_section').forEach(s => add(s.key));

    if (!isSectionHidden('taxes')) add('taxes');
    getCustomSectionsAfter('taxes').forEach(s => add(s.key));

    if (!isSectionHidden('totals')) add('totals');
    getCustomSectionsAfter('totals').forEach(s => add(s.key));

    if (!isSectionHidden('address')) add('address');
    getCustomSectionsAfter('address').forEach(s => add(s.key));

    if (!isSectionHidden('terms')) add('terms');
    getCustomSectionsAfter('terms').forEach(s => add(s.key));

    if (!isSectionHidden('more_info')) add('more_info');
    getCustomSectionsAfter('more_info').forEach(s => add(s.key));

    return map;
  }, [savedLayout, isSectionHidden, getCustomSectionsAfter, getFieldProperty]);

  // Helper to render any user-created custom section with proper responsive styles and fields
  const renderCustomSection = (sec, idx) => {
    if (!sec || sec.hidden) return null;
    const badgeNum = sectionNumbers[sec.key] || getSectionNumber(sec.key, sec.layoutOrder || (idx + 1));

    return (
      <section key={sec.key} className="clp-section-card">
        <div className="clp-section-header">
          <div className="clp-section-header-left">
            <div className="clp-section-number-badge">{badgeNum}</div>
            <div className="clp-section-title-wrap">
              <h2 className="clp-section-title">
                {sec.label || 'Custom Section'}
                {sec.mandatory && <span className="clp-required-star">*</span>}
              </h2>
              <p className="clp-section-desc">Custom section configured for Quotation</p>
            </div>
          </div>
        </div>
        <div className="clp-section-body">
          {sec.fields && sec.fields.length > 0 ? (
            (() => {
              const numCols = sec.columns || 2;
              const visibleFields = sec.fields.filter(f => !f.hidden);
              const hasCustomCol = visibleFields.some(f => f.custom_column);

              if (hasCustomCol || numCols > 2) {
                const columnBuckets = Array.from({ length: numCols }, () => []);
                visibleFields.forEach((f, idx) => {
                  let cIdx = -1;
                  if (f.custom_column && f.custom_column.startsWith("col_")) {
                    cIdx = parseInt(f.custom_column.replace("col_", ""), 10);
                  }
                  if (isNaN(cIdx) || cIdx < 0 || cIdx >= numCols) {
                    cIdx = idx % Math.min(2, numCols);
                  }
                  columnBuckets[cIdx].push(f);
                });

                return (
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: `repeat(${numCols}, minmax(0, 1fr))`,
                      gap: '16px',
                      alignItems: 'start'
                    }}
                  >
                    {columnBuckets.map((colFields, cIdx) => (
                      <div
                        key={`col-${cIdx}`}
                        style={{ display: 'flex', flexDirection: 'column', gap: '16px', minWidth: 0 }}
                      >
                        {colFields.map(f => (
                          <div key={f.fieldname} className="clp-form-group">
                            <DynamicCustomField
                              field={f}
                              value={customFieldValues[f.fieldname]}
                              onChange={(val) => setCustomFieldValues(prev => ({ ...prev, [f.fieldname]: val }))}
                              disabled={f.read_only || sec.read_only}
                            />
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                );
              }

              return (
                <div
                  className="clp-grid-3"
                  style={{
                    gridTemplateColumns: `repeat(${numCols}, minmax(0, 1fr))`
                  }}
                >
                  {visibleFields.map((f) => (
                    <div key={f.fieldname} className="clp-form-group">
                      <DynamicCustomField
                        field={f}
                        value={customFieldValues[f.fieldname]}
                        onChange={(val) => setCustomFieldValues(prev => ({ ...prev, [f.fieldname]: val }))}
                        disabled={f.read_only || sec.read_only}
                      />
                    </div>
                  ))}
                </div>
              );
            })()
          ) : (
            <p style={{ fontSize: '13px', color: 'var(--lp-text-muted)', margin: 0, fontStyle: 'italic' }}>
              No fields added to this section yet.
            </p>
          )}
        </div>
      </section>
    );
  };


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
      const response = await axios.get(`${API_BASE_URL}/payment-terms-templates`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const list = Array.isArray(response.data) ? response.data : (response.data?.data || []);
      setPaymentTermsTemplateList(list);
    } catch (error) {
      console.error("Error fetching payment terms templates:", error);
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
    fetchPartyData(quotationTo);
  }, [quotationTo]);

  const fetchPartyData = async (type) => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const endpoint = type === 'Customer' ? '/customers' : '/leads';
      const response = await axios.get(`${API_BASE_URL}${endpoint}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const list = Array.isArray(response.data) ? response.data : (response.data?.data || []);
      setPartyList(list);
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

  const fetchNamingSeriesPool = async () => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const response = await axios.get(`${API_BASE_URL}/naming-series-setup/Quotation?t=${new Date().getTime()}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.data && response.data.series_list) {
        const seriesArray = response.data.series_list.split('\n').map(s => s.trim()).filter(s => s);
        if (!seriesArray.includes('SAL-QTN-.YYYY.-.#####')) {
          seriesArray.unshift('SAL-QTN-.YYYY.-.#####');
        }
        setNamingSeriesOptions(seriesArray);
        if (header.series === 'SAL-QTN-.YYYY.-.#####') {
          setHeader(prev => ({ ...prev, series: seriesArray[0] }));
        }
      }
    } catch (err) {
      console.error('Error fetching quotation naming series:', err);
    }
  };

  const getSelectedPartyName = () => {
    const partyObj = partyList.find(p => String(p.id) === String(selectedParty));
    if (!partyObj) return partySearch;
    return partyObj.customer_name || partyObj.full_name || (partyObj.first_name ? (partyObj.first_name + ' ' + (partyObj.last_name || '')) : '') || partyObj.lead_name || partyObj.name || '';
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

  const fetchTerms = async () => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const response = await axios.get(`${API_BASE_URL}/terms`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const list = Array.isArray(response.data) ? response.data : (response.data?.data || []);
      setTermsList(list);
    } catch (error) {
      console.error('Error fetching terms:', error);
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
    }
  };

  // Call this also in the existing useEffect
  useEffect(() => {
    fetchTerms();
    fetchCurrencies();
    fetchPriceLists();
    fetchTaxCategories();
    fetchSalesTaxTemplates();
    fetchAccounts();
    fetchPaymentTermsTemplates();
    fetchPaymentTerms();
    fetchItemMaster();
    fetchUoms();
    fetchWarehouses();
    fetchNamingSeriesPool();
    fetchOpportunities();
  }, []);

  // Autosave create form state to sessionStorage
  useEffect(() => {
    if (!hasRestored) {
      return;
    }
    const state = {
      header,
      items,
      addresses,
      taxes,
      totals,
      termsData,
      paymentSchedules,
      moreInfoData,
      activeTab,
      selectedParty,
      quotationTo,
      partySearch,
    };
    sessionStorage.setItem('quotationCreateFormState', JSON.stringify(state));
  }, [header, items, addresses, taxes, totals, termsData, paymentSchedules, moreInfoData, activeTab, selectedParty, quotationTo, partySearch, hasRestored]);

  // Restore create form state on mount
  useEffect(() => {
    const cached = sessionStorage.getItem('quotationCreateFormState');
    if (cached) {
      try {
        const parsed = JSON.parse(cached);

        const navLeadId = location.state?.leadId || leadId;
        const navOppId = location.state?.opportunityId || opportunityId;
        const navCust = location.state?.customer;

        if (navLeadId || navOppId || navCust) {
          if (
            (navLeadId && String(parsed.selectedParty) !== String(navLeadId)) ||
            (navOppId && String(parsed.moreInfoData?.opportunity) !== String(navOppId)) ||
            (navCust && String(parsed.selectedParty) !== String(navCust))
          ) {
            sessionStorage.removeItem('quotationCreateFormState');
            setHasRestored(true);
            return;
          }
        }

        let updatedParsed = false;

        if (parsed.header) setHeader(parsed.header);
        if (parsed.items) {
          let restoredItems = [...parsed.items];
          const createdItemStr = sessionStorage.getItem('itemTableCreatedItem');
          const rowIndexStr = sessionStorage.getItem('itemTableRowIndex');
          if (createdItemStr && rowIndexStr !== null) {
            try {
              let parsedItem = JSON.parse(createdItemStr);
              let createdItem = parsedItem.data || parsedItem.item || parsedItem.result || parsedItem;
              if (Array.isArray(createdItem) && createdItem.length > 0) createdItem = createdItem[0];
              const rowIndex = parseInt(rowIndexStr, 10);
              if (restoredItems[rowIndex]) {
                restoredItems[rowIndex] = {
                  ...restoredItems[rowIndex],
                  item_code: createdItem.item_code || createdItem.name || createdItem.id,
                  item_name: createdItem.item_name || createdItem.name || "",
                  description: createdItem.description || createdItem.item_name || createdItem.name || "",
                  uom: createdItem.stock_uom_name || createdItem.uom || "Nos",
                  rate: createdItem.selling_price || createdItem.standard_rate || 0
                };
                restoredItems[rowIndex].amount = (parseFloat(restoredItems[rowIndex].qty) || 0) * (parseFloat(restoredItems[rowIndex].rate) || 0);
              }
              parsed.items = restoredItems;
              updatedParsed = true;
            } catch (e) { }
            sessionStorage.removeItem('itemTableCreatedItem');
            sessionStorage.removeItem('itemTableRowIndex');
          }
          setItems(restoredItems);
        }
        if (parsed.addresses) {
          setAddresses(parsed.addresses);
          if (parsed.addresses.length > 0) hasPrefilledAddresses.current = true;
        }
        if (parsed.taxes) setTaxes(parsed.taxes);
        if (parsed.totals) setTotals(parsed.totals);
        if (parsed.termsData) setTermsData(parsed.termsData);
        if (parsed.paymentSchedules) setPaymentSchedules(parsed.paymentSchedules);
        if (parsed.moreInfoData) setMoreInfoData(parsed.moreInfoData);
        if (parsed.activeTab) setActiveTab(parsed.activeTab);
        if (parsed.quotationTo) setQuotationTo(parsed.quotationTo);
        if (parsed.selectedParty) {
          setSelectedParty(parsed.selectedParty);
          lastAutofilledParty.current = String(parsed.selectedParty);
        }
        if (parsed.partySearch !== undefined) setPartySearch(parsed.partySearch);

        const newPriceList = sessionStorage.getItem('newlyCreatedPriceList');
        if (newPriceList) {
          setHeader(prev => ({ ...prev, price_list: newPriceList }));
          if (parsed.header) { parsed.header.price_list = newPriceList; updatedParsed = true; }
          sessionStorage.removeItem('newlyCreatedPriceList');
        }

        const newCustomer = sessionStorage.getItem('newlyCreatedCustomer');
        if (newCustomer) {
          setSelectedParty(newCustomer);
          setHeader(prev => ({ ...prev, customer: newCustomer }));
          if (parsed.header) { parsed.header.customer = newCustomer; updatedParsed = true; }
          parsed.selectedParty = newCustomer;
          sessionStorage.removeItem('newlyCreatedCustomer');
        }

        const newPaymentTermsTemplate = sessionStorage.getItem('newlyCreatedPaymentTermsTemplate');
        if (newPaymentTermsTemplate) {
          setTermsData(prev => ({ ...prev, payment_terms_template: newPaymentTermsTemplate }));
          if (!parsed.termsData) parsed.termsData = {};
          parsed.termsData.payment_terms_template = newPaymentTermsTemplate;
          updatedParsed = true;

          const token = localStorage.getItem('access_token');
          fetch(`${API_BASE_URL}/payment-terms-templates`, { headers: { 'Authorization': `Bearer ${token}` } })
            .then(res => res.json())
            .then(data => {
              const ptFull = data.find(t => t.template_name === newPaymentTermsTemplate);
              if (ptFull && ptFull.rows) {
                const newSchedules = ptFull.rows.map(row => ({
                  payment_term: row.payment_term?.term_name || '',
                  description: row.payment_term?.description || '',
                  due_date: '',
                  invoice_portion: parseFloat(row.invoice_portion) || 0,
                  payment_amount: 0
                }));
                setPaymentSchedules(newSchedules);
                // Also update the parsed state and save it
                parsed.paymentSchedules = newSchedules;
                sessionStorage.setItem('quotationCreateFormState', JSON.stringify(parsed));
              }
            });

          sessionStorage.removeItem('newlyCreatedPaymentTermsTemplate');
        }

        const newTaxCategory = sessionStorage.getItem('newlyCreatedTaxCategory');
        if (newTaxCategory) {
          setHeader(prev => ({ ...prev, tax_category: newTaxCategory }));
          if (parsed.header) { parsed.header.tax_category = newTaxCategory; updatedParsed = true; }
          sessionStorage.removeItem('newlyCreatedTaxCategory');
        }

        const newSalesTaxTemplate = sessionStorage.getItem('newlyCreatedSalesTaxesTemplate');
        if (newSalesTaxTemplate) {
          setHeader(prev => ({ ...prev, tax_template: newSalesTaxTemplate }));
          if (parsed.header) { parsed.header.tax_template = newSalesTaxTemplate; updatedParsed = true; }
          sessionStorage.removeItem('newlyCreatedSalesTaxesTemplate');

          // Re-fetch the template list and apply tax rows
          const token = localStorage.getItem('access_token');
          fetch(`${API_BASE_URL}/sales-taxes-templates`, { headers: { 'Authorization': `Bearer ${token}` } })
            .then(res => res.json())
            .then(freshList => {
              setSalesTaxTemplateList(freshList);
              fetchAndApplyTaxTemplate(newSalesTaxTemplate, freshList, setTaxes);
            })
            .catch(err => console.error('Error fetching sales tax templates after creation:', err));
        }

        const newTerms = sessionStorage.getItem('newlyCreatedTerms');
        if (newTerms) {
          const token = localStorage.getItem('access_token');
          fetch(`${API_BASE_URL}/terms`, { headers: { 'Authorization': `Bearer ${token}` } })
            .then(res => res.json())
            .then(data => {
              const matchedTerm = data.find(t => t.title === newTerms);
              if (matchedTerm) {
                setTermsData(prev => ({
                  ...prev,
                  terms: matchedTerm.title,
                  term_details: matchedTerm.terms_and_conditions
                }));
                if (!parsed.termsData) parsed.termsData = {};
                parsed.termsData.terms = matchedTerm.title;
                parsed.termsData.term_details = matchedTerm.terms_and_conditions;
                sessionStorage.setItem('quotationCreateFormState', JSON.stringify(parsed));

                // Also update the local termsList state so it appears in the dropdown immediately
                setTermsList(prev => {
                  if (!prev.some(t => t.id === matchedTerm.id)) {
                    return [...prev, matchedTerm];
                  }
                  return prev;
                });
              }
            });
          sessionStorage.removeItem('newlyCreatedTerms');
        }

        if (updatedParsed) {
          sessionStorage.setItem('quotationCreateFormState', JSON.stringify(parsed));
        }
      } catch (e) {
        console.error("Error restoring cached create state:", e);
      }
    } else {
      // If no cached state but we have a newly created price list (e.g. from an empty form)
      const newPriceList = sessionStorage.getItem('newlyCreatedPriceList');
      if (newPriceList) {
        setHeader(prev => ({ ...prev, price_list: newPriceList }));
        sessionStorage.removeItem('newlyCreatedPriceList');
      }

      const newCustomer = sessionStorage.getItem('newlyCreatedCustomer');
      if (newCustomer) {
        setSelectedParty(newCustomer);
        setHeader(prev => ({ ...prev, customer: newCustomer }));
        sessionStorage.removeItem('newlyCreatedCustomer');
      }

      const newPaymentTermsTemplate = sessionStorage.getItem('newlyCreatedPaymentTermsTemplate');
      if (newPaymentTermsTemplate) {
        setTermsData(prev => ({ ...prev, payment_terms_template: newPaymentTermsTemplate }));

        // We might not have paymentTermsTemplateList populated yet, so we fetch it manually if needed,
        // or let a separate effect handle the population. It's safer to just set the name for now,
        // and rely on the user to manually trigger or let another effect handle it, but for a 
        // new template, we can just do a direct fetch.
        const token = localStorage.getItem('access_token');
        fetch(`${API_BASE_URL}/payment-terms-templates`, { headers: { 'Authorization': `Bearer ${token}` } })
          .then(res => res.json())
          .then(data => {
            const ptFull = data.find(t => t.template_name === newPaymentTermsTemplate);
            if (ptFull && ptFull.rows) {
              setPaymentSchedules(ptFull.rows.map(row => ({
                payment_term: row.payment_term?.term_name || '',
                description: row.payment_term?.description || '',
                due_date: '',
                invoice_portion: parseFloat(row.invoice_portion) || 0,
                payment_amount: 0
              })));
            }
          });

        sessionStorage.removeItem('newlyCreatedPaymentTermsTemplate');
      }

      const newTaxCategory = sessionStorage.getItem('newlyCreatedTaxCategory');
      if (newTaxCategory) {
        setHeader(prev => ({ ...prev, tax_category: newTaxCategory }));
        sessionStorage.removeItem('newlyCreatedTaxCategory');
      }

      const newSalesTaxTemplate = sessionStorage.getItem('newlyCreatedSalesTaxesTemplate');
      if (newSalesTaxTemplate) {
        setHeader(prev => ({ ...prev, tax_template: newSalesTaxTemplate }));
        sessionStorage.removeItem('newlyCreatedSalesTaxesTemplate');

        // Re-fetch the template list and apply tax rows
        const token = localStorage.getItem('access_token');
        fetch(`${API_BASE_URL}/sales-taxes-templates`, { headers: { 'Authorization': `Bearer ${token}` } })
          .then(res => res.json())
          .then(freshList => {
            setSalesTaxTemplateList(freshList);
            fetchAndApplyTaxTemplate(newSalesTaxTemplate, freshList, setTaxes);
          })
          .catch(err => console.error('Error fetching sales tax templates after creation:', err));
      }


      const newTerms = sessionStorage.getItem('newlyCreatedTerms');
      if (newTerms) {
        const token = localStorage.getItem('access_token');
        fetch(`${API_BASE_URL}/terms`, { headers: { 'Authorization': `Bearer ${token}` } })
          .then(res => res.json())
          .then(data => {
            const matchedTerm = data.find(t => t.title === newTerms);
            if (matchedTerm) {
              setTermsData(prev => ({
                ...prev,
                terms: matchedTerm.title,
                term_details: matchedTerm.terms_and_conditions
              }));

              setTermsList(prev => {
                if (!prev.some(t => t.id === matchedTerm.id)) {
                  return [...prev, matchedTerm];
                }
                return prev;
              });
            }
          });
        sessionStorage.removeItem('newlyCreatedTerms');
      }
    }
    setHasRestored(true);
  }, []);

  // Set selected party after creation if redirected back
  useEffect(() => {
    const createdId = sessionStorage.getItem('selectedPartyAfterCreation');
    if (createdId) {
      sessionStorage.removeItem('selectedPartyAfterCreation');
      setSelectedParty(createdId);
      lastAutofilledParty.current = String(createdId);
      setHeader(prev => ({ ...prev, customer: createdId }));
    }
  }, []);

  // Autofill from location state (e.g. creating from Opportunity)
  useEffect(() => {
    const prefillDataStr = sessionStorage.getItem('quotationPrefillData');

    // Check if we already have valid cached state for this opportunity/lead
    const cached = sessionStorage.getItem('quotationCreateFormState');
    let hasLoadedOpp = false;
    let hasLoadedLead = false;
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        if (opportunityId && parsed.selectedParty === opportunityId && parsed.partySearch) hasLoadedOpp = true;
        if (leadId && parsed.selectedParty === leadId && parsed.partySearch) hasLoadedLead = true;
      } catch (e) { }
    }

    // Check opportunityId first, it has the most complete data fetch
    if (opportunityId && !hasLoadedOpp) {
      // ── STEP 1: IMMEDIATE PREFILL from sessionStorage (synchronous, before async call) ──
      // This ensures the form shows the correct party type & name instantly without
      // waiting for the async opportunity API fetch to complete.
      if (prefillDataStr) {
        try {
          const prefillData = JSON.parse(prefillDataStr);
          const isLead = !!(prefillData.lead_id);
          // Use customer_name for display (party holds the lead ID, not name)
          const displayName = prefillData.customer_name || prefillData.leadName || '';

          if (isLead) {
            setQuotationTo('Lead');
            setSelectedParty(String(prefillData.lead_id));
            setPartySearch(displayName);
            setHeader(prev => ({
              ...prev,
              customer: String(prefillData.lead_id),
              currency: prefillData.currency || prev.currency,
              quotation_to: 'Lead',
            }));
          } else {
            setQuotationTo('Customer');
            setPartySearch(displayName);
            setHeader(prev => ({
              ...prev,
              currency: prefillData.currency || prev.currency,
              quotation_to: 'Customer',
            }));
          }

          if (prefillData.territory) setMoreInfoData(prev => ({ ...prev, territory: prefillData.territory }));
          setMoreInfoData(prev => ({ ...prev, opportunity: opportunityId }));

          if (prefillData.addresses && prefillData.addresses.length > 0) {
            hasPrefilledAddresses.current = true;
            setAddresses(prefillData.addresses);
          }
        } catch (e) {
          console.error("Failed to apply immediate prefill:", e);
        }
      }

      // ── STEP 2: Async fetch to supplement/refine with full opportunity API data ──
      const fetchOpportunityData = async () => {
        try {
          const token = localStorage.getItem('access_token');
          const res = await fetch(`${API_BASE_URL}/opportunities/${opportunityId}`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          if (res.ok) {
            const oppData = await res.json();
            let prefillData = null;
            if (prefillDataStr) {
              try { prefillData = JSON.parse(prefillDataStr); } catch (e) { }
            }

            // Use customer_name for display (not party, which is the lead ID)
            const companyName = prefillData?.customer_name
              || oppData.lead_name
              || oppData.company
              || '';

            // Try oppData.lead_id, fallback to prefillData.lead_id
            const partyId = oppData.lead_id || (prefillData ? prefillData.lead_id : '');
            // Determine type: use both API field and prefillData.lead_id as signals
            const oppFrom = (oppData.opportunity_from === 'Lead' || (prefillData && prefillData.lead_id))
              ? 'Lead'
              : 'Customer';

            if (partyId) {
              setQuotationTo(oppFrom);
              setSelectedParty(String(partyId));
              setPartySearch(companyName);
              setHeader(prev => ({ ...prev, customer: String(partyId), currency: oppData.currency || prev.currency, quotation_to: oppFrom }));
            } else {
              setQuotationTo(oppFrom);
              setPartySearch(companyName);
              setHeader(prev => ({ ...prev, currency: oppData.currency || prev.currency, quotation_to: oppFrom }));
            }

            setMoreInfoData(prev => ({
              ...prev,
              opportunity: opportunityId,
              territory: oppData.territory || prev.territory,
              source: oppData.source || prev.source,
            }));

            const itemsToUse = (prefillData && prefillData.items && prefillData.items.length > 0)
              ? prefillData.items
              : oppData.items;

            if (itemsToUse && itemsToUse.length > 0) {
              setItems(itemsToUse.map(item => ({
                item_code: item.item_code || '',
                item_name: item.description || item.item_name || '',
                description: item.description || '',
                qty: item.qty || 0,
                rate: item.rate || 0,
                amount: (item.qty || 0) * (item.rate || 0),
                uom: item.uom || '', stock_uom: item.stock_uom || '',
                conversion_factor: item.conversion_factor || 1.0,
                warehouse: item.warehouse || '',
                valuation_rate: item.valuation_rate || 0
              })));
            }

            // Prefill addresses from opportunity (only if not already set by immediate prefill)
            if (!hasPrefilledAddresses.current) {
              const addressesToUse = (prefillData && prefillData.addresses && prefillData.addresses.length > 0)
                ? prefillData.addresses
                : (oppData.addresses || []);
              if (addressesToUse.length > 0) {
                hasPrefilledAddresses.current = true;
                setAddresses(addressesToUse);
              }
            }
          }
        } catch (error) {
          console.error("Failed to fetch opportunity data:", error);
        }
      };
      fetchOpportunityData();
      sessionStorage.removeItem('quotationPrefillData'); // Clear it so it doesn't run again
    } else if (leadId && !hasLoadedLead) {
      const fetchLeadData = async () => {
        try {
          const token = localStorage.getItem('access_token');
          const res = await fetch(`${API_BASE_URL}/leads/${leadId}`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          if (res.ok) {
            const leadData = await res.json();
            // Handle prefill data if present
            let prefillData = null;
            if (prefillDataStr) {
              try { prefillData = JSON.parse(prefillDataStr); } catch (e) { }
            }

            const partyName = leadData.full_name
              || leadData.first_name
              || leadData.organization_name
              || leadData.company_name
              || (prefillData && prefillData.customer_name)
              || 'Unknown Lead';

            setQuotationTo('Lead');
            setSelectedParty(leadId);
            setPartySearch(partyName);
            setHeader(prev => ({
              ...prev,
              customer: leadId,
              currency: (prefillData && prefillData.currency) ? prefillData.currency : (leadData.currency || prev.currency),
              quotation_to: 'Lead'
            }));

            setMoreInfoData(prev => ({
              ...prev,
              territory: (prefillData && prefillData.territory) ? prefillData.territory : (leadData.territory || prev.territory),
              source: (prefillData && prefillData.source) ? prefillData.source : (leadData.source || prev.source),
            }));

            if (leadData.address_line_1 || leadData.address_line_2 || leadData.city || leadData.country) {
              setAddresses([{
                id: "temp_lead_address",
                address_id: "temp_lead_address",
                address_title: partyName + " - Address",
                address_type: leadData.address_type || "Billing",
                address_line1: leadData.address_line_1 || "",
                address_line2: leadData.address_line_2 || "",
                city: leadData.city || "",
                state: leadData.state_province || leadData.state || "",
                country: leadData.country || "India",
                postal_code: leadData.postal_code || "",
                is_primary_address: true,
                is_billing_address: true,
                is_shipping_address: false
              }]);
              hasPrefilledAddresses.current = true;
            }

            const itemsToUse = (prefillData && prefillData.items && prefillData.items.length > 0) ? prefillData.items : null;
            if (itemsToUse) {
              setItems(itemsToUse.map(item => ({
                item_code: item.item_code || '',
                item_name: item.description || item.item_name || '',
                description: item.description || '',
                qty: item.qty || 0,
                rate: item.rate || 0,
                amount: (item.qty || 0) * (item.rate || 0),
                uom: item.uom || '', stock_uom: item.stock_uom || '',
                conversion_factor: item.conversion_factor || 1.0,
                warehouse: item.warehouse || '',
                valuation_rate: item.valuation_rate || 0
              })));
            }
          }
        } catch (error) {
          console.error("Failed to fetch lead data:", error);
        }
      };
      fetchLeadData();
      sessionStorage.removeItem('quotationPrefillData'); // Clear it so it doesn't run again
    } else if (prefillDataStr && !sessionStorage.getItem('quotationCreateFormState')) {
      try {
        const prefillData = JSON.parse(prefillDataStr);
        sessionStorage.removeItem('quotationPrefillData');

        if (prefillData.lead_id) {
          setQuotationTo('Lead');
        } else if (prefillData.opportunity_id) {
          setQuotationTo('Customer');
        }

        if (prefillData.territory) setMoreInfoData(prev => ({ ...prev, territory: prefillData.territory }));
        if (prefillData.opportunity_id) setMoreInfoData(prev => ({ ...prev, opportunity: prefillData.opportunity_id }));
        if (prefillData.addresses && prefillData.addresses.length > 0) {
          setAddresses(prefillData.addresses);
          hasPrefilledAddresses.current = true;
        }
        if (prefillData.source) setMoreInfoData(prev => ({ ...prev, source: prefillData.source }));

        setHeader(prev => ({
          ...prev,
          currency: prefillData.currency || prev.currency,
          customer: prefillData.lead_id || prefillData.party || prev.customer,
        }));
        setSelectedParty(prefillData.lead_id || prefillData.party || '');
        // Use customer_name for display (party may be the lead ID)
        setPartySearch(prefillData.customer_name || prefillData.party || '');

        if (prefillData.items && prefillData.items.length > 0) {
          setItems(prefillData.items.map(item => ({
            item_code: item.item_code || '',
            item_name: item.description || item.item_name || '',
            description: item.description || '',
            qty: item.qty || 0,
            rate: item.rate || 0,
            amount: (item.qty || 0) * (item.rate || 0),
            uom: item.uom || '', stock_uom: item.stock_uom || '',
            conversion_factor: item.conversion_factor || 1.0,
            warehouse: item.warehouse || '',
            valuation_rate: item.valuation_rate || 0
          })));
        }
      } catch (e) {
        console.error("Failed to parse quotationPrefillData", e);
      }
    } else if (location.state && !sessionStorage.getItem('quotationCreateFormState')) {
      const { customer, quotation_to, party_name, territory, currency, opportunity } = location.state;
      if (quotation_to) setQuotationTo(quotation_to);
      if (territory) setMoreInfoData(prev => ({ ...prev, territory }));
      if (opportunity) setMoreInfoData(prev => ({ ...prev, opportunity }));

      setHeader(prev => ({
        ...prev,
        currency: currency || prev.currency,
        customer: party_name || customer || prev.customer,
      }));
      setPartySearch(party_name || customer || '');
      // We rely on partyList to fetch and set selectedParty if possible
    }
  }, [location.state, opportunityId, leadId]);

  // Auto-match party if we have a text search but no selected ID
  useEffect(() => {
    if (!selectedParty && partySearch && partyList.length > 0) {
      const match = partyList.find(p =>
        (p.customer_name || p.full_name || p.lead_name || p.name || '').toLowerCase().trim() === partySearch.toLowerCase().trim()
      );
      if (match) {
        setSelectedParty(match.id);
        setHeader(prev => ({ ...prev, customer: match.id }));
      }
    }
  }, [partySearch, partyList, selectedParty]);

  // Autofill data when selectedParty changes
  useEffect(() => {
    if (selectedParty && partyList.length > 0) {
      const party = partyList.find(p => String(p.id) === String(selectedParty));

      if (!party) {
        // Fetch specific party if not in the current paginated list
        const fetchSpecificParty = async () => {
          try {
            const token = localStorage.getItem('access_token') || localStorage.getItem('token');
            const endpoint = quotationTo === 'Customer' ? '/customers' : '/leads';
            const res = await fetch(`${API_BASE_URL}${endpoint}/${selectedParty}`, {
              headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
              const data = await res.json();
              setPartyList(prev => [...prev, data]);
            }
          } catch (e) {
            console.error("Error fetching specific party:", e);
          }
        };
        fetchSpecificParty();
        return;
      }

      if (lastAutofilledParty.current === String(selectedParty)) {
        return;
      }
      if (party) {
        setHeader(prev => ({
          ...prev,
          currency: party.currency || prev.currency,
          tax_category: party.tax_category || prev.tax_category,
          price_list: party.price_list || prev.price_list,
        }));
        setMoreInfoData(prev => ({
          ...prev,
          territory: party.territory || prev.territory
        }));

        // If it is a Lead, let's fetch full details
        if (quotationTo === 'Lead') {
          const fetchFullLead = async () => {
            try {
              const token = localStorage.getItem('access_token');
              const res = await fetch(`${API_BASE_URL}/leads/${selectedParty}`, {
                headers: { Authorization: `Bearer ${token}` }
              });
              if (res.ok) {
                const leadData = await res.json();
                if (leadData.addresses && leadData.addresses.length > 0) {
                  setAddresses(leadData.addresses);
                }
                setMoreInfoData(prev => ({
                  ...prev,
                  source: leadData.source || prev.source,
                }));
              }
            } catch (err) {
              console.error("Error fetching lead addresses:", err);
            }
          };
          fetchFullLead();
        }

        lastAutofilledParty.current = String(selectedParty);
      }
    }
  }, [selectedParty, partyList, quotationTo]);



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
      alert(`Could not fetch live exchange rate: ${error.message}.`);
    }
  };
  useEffect(() => {
    // If currency is pre-filled (e.g. from Opportunity) but exchange rate is not fetched yet
    if (header.currency && companyCurrency) {
      let baseCode = companyCurrency.trim().substring(0, 3);
      let targetCode = header.currency.trim().substring(0, 3);
      if (targetCode !== baseCode && (!header.exchange_rate || header.exchange_rate === 1)) {
        fetchExchangeRate(header.currency);
      }
    }
  }, [header.currency, companyCurrency]);

  useEffect(() => {
    if (!header.currency && companyCurrency) {
      setHeader(prev => ({
        ...prev,
        currency: companyCurrency,
        base_currency: companyCurrency,
        exchange_rate: 1.0
      }));
    }
  }, [companyCurrency, header.currency]);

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

  const [isScanningBarcode, setIsScanningBarcode] = useState(false);
  const handleBarcodeScan = async (e) => {
    if (e && e.key && e.key !== 'Enter') return;
    if (e && e.preventDefault) e.preventDefault();
    const code = header.scan_barcode;
    if (!code || !code.trim() || isScanningBarcode) return;
    setIsScanningBarcode(true);
    await scanBarcodeAndAddItem({
      barcode: code,
      items,
      setItems,
      priceType: "selling",
      onSuccess: () => {
        setHeader(prev => ({ ...prev, scan_barcode: "" }));
      },
    });
    setIsScanningBarcode(false);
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

  const handleTermsChange = (e) => {
    setTermsData(prev => ({ ...prev, [e.target.name]: e.target.value }));

    if (e.target.name === 'payment_terms_template' && e.target.value) {
      const templateName = e.target.value;
      const foundTemplate = paymentTermsTemplateList.find(t =>
        t.template_name === templateName || t.name === templateName || (t.id && t.id.toString() === templateName)
      );

      if (foundTemplate && foundTemplate.rows) {
        const netTotal = totals.grand_total || totals.net_total || 0;
        const newSchedules = foundTemplate.rows.map((row) => {
          const portion = parseFloat(row.invoice_portion) || 0;
          return {
            selected: false,
            payment_term: row.payment_term?.term_name || row.payment_term?.name || "",
            description: row.description || row.payment_term?.description || "",
            due_date: "",
            invoice_portion: portion,
            payment_amount: (netTotal * portion) / 100
          };
        });
        setPaymentSchedules(newSchedules);
      }
    }
  };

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
      const lastRow = prev.length > 0 ? prev[prev.length - 1] : { account_head: "", tax_rate: 0 };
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

  const applyPaymentTermsTemplate = (templateName, templateList) => {
    const ptFull = templateList.find(t => t.template_name === templateName || t.name === templateName);
    if (ptFull && ptFull.rows && ptFull.rows.length > 0) {
      const newSchedules = ptFull.rows.map(row => {
        const portion = parseFloat(row.invoice_portion) || 0;
        const termData = row.payment_term || {};
        return {
          id: Date.now() + Math.random(),
          payment_term: termData.term_name || termData.name || '',
          description: termData.description || '',
          due_date: row.due_date || null,
          invoice_portion: String(portion),
          payment_amount: (totals.grand_total * (portion / 100)).toFixed(2)
        };
      });
      setPaymentSchedules(newSchedules);
    }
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

  // Auto-calculate payment amounts based on portions and grand total
  useEffect(() => {
    if (paymentSchedules.length > 0 && totals.grand_total > 0) {
      const updatedSchedules = paymentSchedules.map(sch => {
        const portion = parseFloat(sch.invoice_portion) || 0;
        const expectedAmount = ((totals.grand_total * portion) / 100).toFixed(2);

        if (Math.abs((parseFloat(sch.payment_amount) || 0) - parseFloat(expectedAmount)) > 0.01) {
          return { ...sch, payment_amount: expectedAmount };
        }
        return sch;
      });

      if (updatedSchedules.some((sch, idx) => sch !== paymentSchedules[idx])) {
        setPaymentSchedules(updatedSchedules);
      }
    }
  }, [totals.grand_total, paymentSchedules]);

  // ---------- Submit ----------
  const handleSubmit = async (e) => {
    e.preventDefault();

    const token = localStorage.getItem('access_token');
    const cleanedItems = items.map(({ selected, ...rest }) => rest).filter(item => item.item_code && item.item_code.trim() !== '');
    const cleanedTaxes = taxes.map(({ selected, ...rest }) => rest);

    if (!selectedParty) {
      alert("Please select a " + quotationTo + " before saving.");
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

    if (cleanedItems.length === 0) {
      alert("Please add at least one valid item before saving.");
      return;
    }

    const cleanedPaymentSchedules = paymentSchedules.map(({ selected, ...rest }) => {
      if (rest.due_date === "") rest.due_date = null;
      if (rest.invoice_portion !== undefined && rest.invoice_portion !== null) {
        rest.invoice_portion = String(rest.invoice_portion);
      }
      return rest;
    });

    if (!header.valid_till) {
      alert("Please enter a Valid Till date before saving.");
      return;
    }

    const finalHeader = { ...header };
    if (finalHeader.valid_till === "") finalHeader.valid_till = null;
    if (finalHeader.date === "") finalHeader.date = null;
    finalHeader.additional_discount_percentage = parseFloat(finalHeader.additional_discount_percentage) || 0;
    finalHeader.additional_discount_amount = parseFloat(finalHeader.additional_discount_amount) || 0;

    const finalData = {
      ...finalHeader,
      items: cleanedItems,
      taxes: cleanedTaxes,
      totals,
      termsData,
      paymentSchedules: cleanedPaymentSchedules,
      moreInfoData,
      customer: selectedParty,
      quotation_to: quotationTo,
      addresses: addresses,
      custom_fields: {
        ...customFieldValues,
        ...(savedLayout && Array.isArray(savedLayout) ? { _form_layout: savedLayout } : {})
      }
    };
    try {
      const response = await axios.post(`${API_BASE_URL}/quotations/`, finalData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (leadId) {
        try {
          await axios.put(`${API_BASE_URL}/leads/${leadId}/status`, { status: "Quotation" }, {
            headers: { Authorization: `Bearer ${token}` }
          });
        } catch (e) {
          console.error("Failed to update lead status to Quotation:", e);
        }
      }
      alert(`Success! Quotation saved with ID: ${response.data.quotation_id}`);
      sessionStorage.removeItem('quotationCreateFormState');
      navigate(`/quotations/${response.data.quotation_id}`);
    } catch (error) {
      console.error('Error saving quotation:', error.response?.data || error);
      let errMsg = 'Failed to save quotation.';
      if (error.response?.data?.detail) {
        if (Array.isArray(error.response.data.detail)) {
          errMsg += '\n\nValidation Errors:\n' + error.response.data.detail.map(d => `- ${d.loc.join('.')}: ${d.msg}`).join('\n');
        } else {
          errMsg += '\n\n' + JSON.stringify(error.response.data.detail);
        }
      }
      alert(errMsg);
    }
  };

  // ---------- Styling (same as CreateLeadModal) ----------


  return (
    <>
      <div className="clp-page">
        {/* ── 1. COMPACT 48px TOP HEADER ── */}
        <header className="clp-header">
          <div className="clp-header-left">
            <button
              type="button"
              className="uiverse-back-btn"
              onClick={() => {
                sessionStorage.removeItem('quotationCreateFormState');
                navigate('/quotations');
              }}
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

            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              <div className="clp-title-row">
                <h1 className="clp-title">New Quotation</h1>
                <span className="clp-status-pill">
                  <span className="clp-status-dot" />
                  Draft
                </span>
              </div>
            </div>
          </div>

          <div className="clp-header-actions">
            <button
              type="button"
              className="clp-btn clp-btn-ghost"
              onClick={() => {
                sessionStorage.removeItem('quotationCreateFormState');
                navigate('/quotations');
              }}
            >
              Cancel
            </button>
            <button
              type="button"
              className="primary-btn-3d clp-save-btn-compact"
              onClick={handleSubmit}
            >
              <div className="button-outer">
                <div className="button-inner">
                  <span>
                    <Check size={13} strokeWidth={2.5} />
                    <span className="save-text-desktop">Save Quotation</span>
                    <span className="save-text-mobile">Save</span>
                  </span>
                </div>
              </div>
            </button>

            {/* 3-Dots Action Menu */}
            <div style={{ position: 'relative' }} ref={moreMenuRef}>
              <button
                type="button"
                className="clp-more-menu-btn"
                onClick={() => setShowMoreMenu(!showMoreMenu)}
                title="More Options"
              >
                <MoreVertical size={14} />
              </button>
              {showMoreMenu && (
                <div className="clp-more-dropdown-menu">
                  <div
                    className="clp-more-dropdown-item"
                    onClick={() => {
                      setShowMoreMenu(false);
                      setShowCustomizeModal(true);
                    }}
                  >
                    <Settings size={14} />
                    <span>Customize Form</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* ── MAIN SCROLLABLE WORKSPACE ── */}
        <main className="clp-workspace">
          <div className="clp-container">

            {/* ── 2-COLUMN WORKSPACE: FORM COLUMN + LIVE SUMMARY SIDEBAR ── */}
            <div className="clp-main-content-layout">

              {/* FORM AREA */}
              <div className="clp-form-column">

                {/* Custom Sections positioned before Main Information */}
                {getCustomSectionsAfter('__start__').map(renderCustomSection)}

                {/* ═════════ SECTION 1: DETAILS ═════════ */}
                {!isSectionHidden('main') && (
                  <section className="clp-section-card">
                    {/* Main Information Section Header */}
                    <div className="clp-section-header">
                      <div className="clp-section-header-left">
                        <div className="clp-section-number-badge">{sectionNumbers['main'] || '01'}</div>
                        <div className="clp-section-title-wrap">
                          <h2 className="clp-section-title">
                            {getSectionProperty('main', { label: 'Main Information' }).label}
                            {getSectionProperty('main', {}).mandatory && <span className="clp-required-star">*</span>}
                          </h2>
                          <p className="clp-section-desc">Series, Customer/Lead identification, order type &amp; dates</p>
                        </div>
                      </div>
                    </div>

                    <div className="clp-section-body">
                      {(() => {
                        const standardMainFields = [
                          {
                            fieldname: 'series',
                            render: () => (
                              <div key="series" className="clp-form-group">
                                <label className="clp-label">
                                  {getFieldProperty('series', { label: 'Naming Series' }).label} {getFieldProperty('series', { required: true }).required && <span className="clp-required-star">*</span>}
                                </label>
                                <select
                                  name="series"
                                  value={header.series}
                                  onChange={handleHeaderChange}
                                  disabled={getFieldProperty('series').read_only}
                                  className="clp-select"
                                >
                                  {namingSeriesOptions.length > 0 ? (
                                    namingSeriesOptions.map(option => (
                                      <option key={option} value={option}>{option}</option>
                                    ))
                                  ) : (
                                    <option value="SAL-QTN-.YYYY.-.#####">SAL-QTN-.YYYY.-.#####</option>
                                  )}
                                </select>
                              </div>
                            )
                          },
                          {
                            fieldname: 'quotation_to',
                            render: () => (
                              <div key="quotation_to" className="clp-form-group">
                                <label className="clp-label">
                                  {getFieldProperty('quotation_to', { label: 'Quotation To' }).label} {getFieldProperty('quotation_to', { required: true }).required && <span className="clp-required-star">*</span>}
                                </label>
                                <select
                                  className="clp-select"
                                  value={quotationTo}
                                  disabled={getFieldProperty('quotation_to').read_only}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setQuotationTo(val);
                                    setSelectedParty('');
                                    setPartySearch('');
                                    setAddresses([]);
                                    userSwitchedPartyType.current = true;
                                    hasPrefilledAddresses.current = false;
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
                            render: () => (
                              <div key="customer" className="clp-form-group">
                                <label className="clp-label">
                                  {getFieldProperty('customer', { label: `${quotationTo} Name` }).label} {getFieldProperty('customer', { required: true }).required && <span className="clp-required-star">*</span>}
                                </label>
                                <SearchableSelect
                                  className="clp-input"
                                  value={selectedParty}
                                  disabled={getFieldProperty('customer').read_only}
                                  onChange={(val) => {
                                    setSelectedParty(val);
                                    const partyObj = partyList.find(p => String(p.id) === String(val));
                                    setHeader(prev => ({
                                      ...prev,
                                      customer: val,
                                      ...(partyObj?.currency || partyObj?.default_currency ? { currency: partyObj.currency || partyObj.default_currency } : {})
                                    }));
                                    const targetCurr = partyObj?.currency || partyObj?.default_currency;
                                    if (targetCurr) {
                                      fetchExchangeRate(targetCurr);
                                    }
                                    setPartySearch('');
                                    hasPrefilledAddresses.current = false;
                                  }}
                                  options={partyList.map((party) => {
                                    const displayName = party.customer_name || party.full_name || (party.first_name ? `${party.first_name} ${party.last_name || ''}`.trim() : '') || party.lead_name || party.name || '';
                                    return {
                                      value: party.id,
                                      label: displayName
                                    };
                                  })}
                                  placeholder={`Search ${quotationTo}...`}
                                  onCreateNew={() => {
                                    if (quotationTo === 'Customer') {
                                      sessionStorage.setItem('fromQuotation', 'true');
                                      sessionStorage.setItem('quotationReturnPath', window.location.pathname);
                                      sessionStorage.setItem('openCreateCustomerModal', 'true');
                                      navigate('/customers');
                                    } else {
                                      window.open('/lead/new', '_blank');
                                    }
                                  }}
                                  createNewText={`+ Create a new ${quotationTo}`}
                                />
                              </div>
                            )
                          },
                          {
                            fieldname: 'date',
                            render: () => (
                              <div key="date" className="clp-form-group">
                                <label className="clp-label">
                                  {getFieldProperty('date', { label: 'Date' }).label} {getFieldProperty('date', { required: true }).required && <span className="clp-required-star">*</span>}
                                </label>
                                <input
                                  type="date"
                                  name="date"
                                  className="clp-input"
                                  value={header.date}
                                  disabled={getFieldProperty('date').read_only}
                                  onChange={handleHeaderChange}
                                  onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }}
                                />
                              </div>
                            )
                          },
                          {
                            fieldname: 'order_type',
                            render: () => (
                              <div key="order_type" className="clp-form-group">
                                <label className="clp-label">
                                  {getFieldProperty('order_type', { label: 'Order Type' }).label} {getFieldProperty('order_type', { required: true }).required && <span className="clp-required-star">*</span>}
                                </label>
                                <select
                                  name="order_type"
                                  value={header.order_type}
                                  disabled={getFieldProperty('order_type').read_only}
                                  onChange={handleHeaderChange}
                                  className="clp-select"
                                >
                                  <option value="Sales">Sales</option>
                                  <option value="Maintenance">Maintenance</option>
                                </select>
                              </div>
                            )
                          },
                          {
                            fieldname: 'valid_till',
                            render: () => (
                              <div key="valid_till" className="clp-form-group">
                                <label className="clp-label">
                                  {getFieldProperty('valid_till', { label: 'Valid Till' }).label} {getFieldProperty('valid_till', { required: true }).required && <span className="clp-required-star">*</span>}
                                </label>
                                <input
                                  type="date"
                                  name="valid_till"
                                  className="clp-input"
                                  value={header.valid_till}
                                  disabled={getFieldProperty('valid_till').read_only}
                                  onChange={handleHeaderChange}
                                  onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }}
                                  min={new Date().toISOString().split('T')[0]}
                                />
                              </div>
                            )
                          }
                        ];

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
                                          value={customFieldValues[cf.fieldname]}
                                          onChange={(val) => setCustomFieldValues(prev => ({ ...prev, [cf.fieldname]: val }))}
                                          disabled={cf.read_only}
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
                    </div>
                </section>
                )}

                {/* Custom Sections positioned after Main Information */}
                {getCustomSectionsAfter('main').map(renderCustomSection)}

                {/* ═════════ SECTION: CURRENCY & EXCHANGE RATE ═════════ */}
                {!isSectionHidden('currency_exchange') && (
                  <section className="clp-section-card">
                    {/* Currency Section Header */}
                    <div className="clp-section-header">
                      <div className="clp-section-header-left">
                        <div className="clp-section-number-badge">{sectionNumbers['currency_exchange'] || '02'}</div>
                        <div className="clp-section-title-wrap">
                          <h2 className="clp-section-title">
                            {getSectionProperty('currency_exchange', { label: 'Currency & Exchange Rate' }).label}
                            {getSectionProperty('currency_exchange', {}).mandatory && <span className="clp-required-star">*</span>}
                          </h2>
                          <p className="clp-section-desc">Quotation currency and multi-currency exchange rates</p>
                        </div>
                      </div>
                    </div>

                    <div className="clp-section-body">
                      <div className="clp-grid-3">
                        {/* Currency */}
                        {!getFieldProperty('currency').hidden && (
                          <div className="clp-form-group">
                            <label className="clp-label">
                              {getFieldProperty('currency').label || 'Currency'}
                              {(getFieldProperty('currency').required ?? true) && <span className="clp-required-star">*</span>}
                            </label>
                            <SearchableCurrencyDropdown
                              options={currencyList}
                              value={header.currency}
                              onChange={(val) => handleHeaderChange({ target: { name: 'currency', value: val } })}
                              disabled={getFieldProperty('currency').read_only}
                            />
                          </div>
                        )}

                        {/* Exchange Rate if different */}
                        {header.currency && companyCurrency && header.currency.trim().substring(0, 3) !== companyCurrency.trim().substring(0, 3) && (
                          <>
                            {!getFieldProperty('exchange_rate').hidden && (
                              <div className="clp-form-group clp-box05-horizontal-field">
                                <label className="clp-label">
                                  {getFieldProperty('exchange_rate').label || 'Exchange Rate'}
                                  {(getFieldProperty('exchange_rate').required ?? true) && <span className="clp-required-star">*</span>}
                                </label>
                                <input
                                  type="number"
                                  name="exchange_rate"
                                  className="clp-input clp-input-amount"
                                  value={header.exchange_rate ?? ''}
                                  onChange={handleHeaderChange}
                                  disabled={getFieldProperty('exchange_rate').read_only}
                                  step="any"
                                  placeholder="1.000000000"
                                />
                              </div>
                            )}
                            {!getFieldProperty('base_currency').hidden && (
                              <div className="clp-form-group">
                                <label className="clp-label">
                                  {getFieldProperty('base_currency').label || 'Base Currency'}
                                </label>
                                <input
                                  type="text"
                                  name="base_currency"
                                  className="clp-input"
                                  value={header.base_currency || ''}
                                  readOnly
                                  style={{ background: 'var(--clp-card-subtle)' }}
                                />
                              </div>
                            )}
                          </>
                        )}

                        {/* Scan Barcode */}
                        {!getFieldProperty('scan_barcode').hidden && (
                          <div className="clp-form-group">
                            <label className="clp-label">{getFieldProperty('scan_barcode').label || 'Scan Barcode'}</label>
                            <div style={{ position: 'relative' }}>
                              <input
                                type="text"
                                name="scan_barcode"
                                className="clp-input"
                                value={header.scan_barcode}
                                onChange={handleHeaderChange}
                                onKeyDown={handleBarcodeScan}
                                placeholder={isScanningBarcode ? "Scanning..." : "Scan barcode & press Enter..."}
                                disabled={isScanningBarcode || getFieldProperty('scan_barcode').read_only}
                              />
                              <Barcode
                                onClick={handleBarcodeScan}
                                style={{ position: 'absolute', right: 12, top: 10, width: 16, height: 16, color: isScanningBarcode ? '#10b981' : '#94a3b8', cursor: 'pointer' }}
                                title="Scan barcode"
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </section>
                )}

                {/* Custom Sections positioned after Currency & Exchange Rate */}
                {getCustomSectionsAfter('currency_exchange').map(renderCustomSection)}

                {/* ═════════ SECTION 2: ITEMS ═════════ */}
                {!getFieldProperty('items', { hidden: false }).hidden && (
                  <ItemTable
                    items={items}
                    setItems={setItems}
                    currency={header.currency || ""}
                    sectionNumber={sectionNumbers['items_section'] || '03'}
                    isReadOnly={getFieldProperty('items', {}).read_only}
                  />
                )}

                {/* Custom Sections positioned after Items Table */}
                {getCustomSectionsAfter('items_section').map(renderCustomSection)}

                {/* ═════════ SECTION 3: TAXES ═════════ */}
                {!isSectionHidden('taxes') && (
                  <section className="clp-section-card">
                    <div className="clp-section-header">
                      <div className="clp-section-header-left">
                        <div className="clp-section-number-badge">{sectionNumbers['taxes'] || '04'}</div>
                        <div className="clp-section-title-wrap">
                          <h2 className="clp-section-title">
                            {getSectionProperty('taxes', { label: 'Taxes and Charges' }).label}
                            {getSectionProperty('taxes', {}).mandatory && <span className="clp-required-star">*</span>}
                          </h2>
                          <p className="clp-section-desc">Tax category, shipping rules, tax templates and calculation table</p>
                        </div>
                      </div>
                    </div>

                  <div className="clp-section-body">
                    <div className="clp-grid-3">
                      {!getFieldProperty('tax_category').hidden && (
                        <div className="clp-form-group">
                          <label className="clp-label">
                            {getFieldProperty('tax_category').label || 'Tax Category'}
                            {getFieldProperty('tax_category').required && <span className="clp-required-star">*</span>}
                          </label>
                          <SearchableSelect
                            className="clp-input"
                            value={header.tax_category}
                            onChange={(val) => handleHeaderChange({ target: { name: 'tax_category', value: val } })}
                            options={taxCategoryList.map(tc => ({ value: tc.tax_category_name || tc.name || tc.title, label: tc.tax_category_name || tc.name || tc.title }))}
                            placeholder="Search Tax Category..."
                            onCreateNew={() => {
                              navigate('/create-tax-category', { state: { returnUrl: '/quotations/new' + (location.search || '') } });
                            }}
                            createNewText="+ Create a new Tax Category"
                            isReadOnly={getFieldProperty('tax_category').read_only}
                          />
                        </div>
                      )}

                      {!getFieldProperty('shipping_rule').hidden && (
                        <div className="clp-form-group">
                          <label className="clp-label">
                            {getFieldProperty('shipping_rule').label || 'Shipping Rule'}
                            {getFieldProperty('shipping_rule').required && <span className="clp-required-star">*</span>}
                          </label>
                          <input
                            type="text"
                            name="shipping_rule"
                            className="clp-input"
                            value={header.shipping_rule}
                            onChange={handleHeaderChange}
                            disabled={getFieldProperty('shipping_rule').read_only}
                          />
                        </div>
                      )}

                      {!getFieldProperty('incoterm').hidden && (
                        <div className="clp-form-group">
                          <label className="clp-label">
                            {getFieldProperty('incoterm').label || 'Incoterm'}
                            {getFieldProperty('incoterm').required && <span className="clp-required-star">*</span>}
                          </label>
                          <input
                            type="text"
                            name="incoterm"
                            className="clp-input"
                            value={header.incoterm}
                            onChange={handleHeaderChange}
                            disabled={getFieldProperty('incoterm').read_only}
                          />
                        </div>
                      )}

                      {!getFieldProperty('tax_template').hidden && (
                        <div className="clp-form-group">
                          <label className="clp-label">
                            {getFieldProperty('tax_template').label || 'Sales Taxes Template'}
                            {getFieldProperty('tax_template').required && <span className="clp-required-star">*</span>}
                          </label>
                          <SearchableSelect
                            className="clp-input"
                            value={header.tax_template}
                            onChange={(val) => handleHeaderChange({ target: { name: 'tax_template', value: val } })}
                            options={salesTaxTemplateList.map(st => ({ value: st.title || st.name, label: st.title || st.name }))}
                            placeholder="Search Template..."
                            onCreateNew={() => {
                              navigate('/sales-taxes-templates/new', { state: { returnUrl: '/quotations/new' + (location.search || '') } });
                            }}
                            createNewText="+ Create a new Template"
                            isReadOnly={getFieldProperty('tax_template').read_only}
                          />
                        </div>
                      )}
                    </div>

                    {/* Tax Table */}
                    {!getFieldProperty('tax_template').hidden && (
                      <div style={{ marginTop: '16px' }}>
                        <label className="clp-label" style={{ marginBottom: '8px' }}>Sales Taxes &amp; Charges Table</label>
                        <SalesTaxTable
                          taxes={taxes.map((t, idx) => ({ ...t, id: t.id || idx + Date.now() }))}
                          accounts={accountsList}
                          navigate={navigate}
                          onTableChange={(id, field, value) => {
                            const idx = taxes.findIndex(t => (t.id === id || (t.id == null && taxes.indexOf(t) + Date.now() === id)));
                            if (idx !== -1) handleTaxChange(idx, field, value);
                          }}
                          onAddRow={addTaxRow}
                          onRemoveRow={(id) => {
                            const idx = taxes.findIndex(t => t.id === id);
                            if (idx !== -1) {
                              const newTaxes = [...taxes];
                              newTaxes.splice(idx, 1);
                              setTaxes(newTaxes);
                            }
                          }}
                          subtotal={totals.net_total || 0}
                          totalQuantity={totals.total_qty || 0}
                          totalTaxes={totals.total_taxes.toFixed(2)}
                          isReadOnly={false}
                        />
                      </div>
                    )}

                  </div>
                </section>
                )}

                {/* Custom Sections positioned after Taxes */}
                {getCustomSectionsAfter('taxes').map(renderCustomSection)}

                {/* ═════════ SECTION 4: TOTALS ═════════ */}
                {!isSectionHidden('totals') && (
                  <section className="clp-section-card">
                    <div className="clp-section-header">
                      <div className="clp-section-header-left">
                        <div className="clp-section-number-badge">{sectionNumbers['totals'] || '05'}</div>
                        <div className="clp-section-title-wrap">
                          <h2 className="clp-section-title">
                            {getSectionProperty('totals', { label: 'Quotation Totals' }).label}
                            {getSectionProperty('totals', {}).mandatory && <span className="clp-required-star">*</span>}
                          </h2>
                          <p className="clp-section-desc">Grand total, rounded options, and in-words verification</p>
                        </div>
                      </div>
                    </div>

                  <div className="clp-section-body">
                    <div className="clp-grid-2">
                      <div className="clp-form-group clp-box05-horizontal-field">
                        <label className="clp-label">Net Total ({header.currency || companyCurrency})</label>
                        <input
                          type="text"
                          className="clp-input clp-input-amount"
                          readOnly
                          value={totals.net_total.toFixed(2)}
                          style={{ background: 'var(--clp-card-subtle)', fontWeight: 600 }}
                        />
                      </div>

                      <div className="clp-form-group clp-box05-horizontal-field">
                        <label className="clp-label">Total Taxes ({header.currency || companyCurrency})</label>
                        <input
                          type="text"
                          className="clp-input clp-input-amount"
                          readOnly
                          value={totals.total_taxes.toFixed(2)}
                          style={{ background: 'var(--clp-card-subtle)', fontWeight: 600 }}
                        />
                      </div>

                      <div className="clp-form-group clp-box05-horizontal-field">
                        <label className="clp-label">Grand Total ({header.currency || companyCurrency})</label>
                        <input
                          type="text"
                          className="clp-input clp-input-amount"
                          readOnly
                          value={totals.grand_total.toFixed(2)}
                          style={{ background: 'var(--clp-card-subtle)', fontWeight: 700, fontSize: '13px', color: 'var(--clp-primary)' }}
                        />
                      </div>

                      <div className="clp-form-group clp-box05-horizontal-field">
                        <label className="clp-label">Rounding</label>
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
                              <span className="clp-label-full-text">Disable Rounded Total</span>
                              <span className="clp-label-compact-text">Disable Rounded</span>
                            </span>
                            <span className={`clp-switch-badge ${header.disable_rounded_total ? 'is-on' : 'is-off'}`} style={{ fontSize: '9.5px', padding: '1px 5px', flexShrink: 0 }}>
                              {header.disable_rounded_total ? 'ON' : 'OFF'}
                            </span>
                          </label>
                        </div>
                      </div>

                      <div className="clp-form-group clp-box05-horizontal-field" style={{ gridColumn: '1 / -1' }}>
                        <label className="clp-label">In Words ({header.currency || companyCurrency})</label>
                        <input
                          type="text"
                          className="clp-input"
                          readOnly
                          value={totals.in_words}
                          style={{ background: 'var(--clp-card-subtle)', color: 'var(--clp-text-secondary)' }}
                        />
                      </div>
                    </div>

                    {/* Additional Discount collapsible trigger */}
                    <div style={{ marginTop: '16px', borderTop: '1px solid var(--clp-border-subtle)', paddingTop: '12px' }}>
                      <button
                        type="button"
                        className="clp-btn clp-btn-ghost"
                        onClick={() => setShowAdditionalDiscount(!showAdditionalDiscount)}
                        style={{ width: '100%', justifyContent: 'space-between' }}
                      >
                        <span>Additional Discount Options</span>
                        {showAdditionalDiscount ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                      </button>

                      {showAdditionalDiscount && (
                        <div className="clp-grid-2 clp-discount-grid" style={{ marginTop: '12px' }}>
                          <div className="clp-form-group clp-box05-horizontal-field">
                            <label className="clp-label">Apply Discount On</label>
                            <select
                              name="apply_additional_discount_on"
                              className="clp-select"
                              value={header.apply_additional_discount_on || 'Grand Total'}
                              onChange={handleHeaderChange}
                            >
                              <option value="Grand Total">Grand Total</option>
                              <option value="Net Total">Net Total</option>
                            </select>
                          </div>
                          <div className="clp-form-group clp-box05-horizontal-field clp-discount-col2">
                            <label className="clp-label">Coupon Code</label>
                            <input
                              type="text"
                              name="coupon_code"
                              className="clp-input"
                              value={header.coupon_code || ''}
                              onChange={handleHeaderChange}
                            />
                          </div>
                          <div className="clp-form-group clp-box05-horizontal-field">
                            <label className="clp-label">Discount Percentage (%)</label>
                            <input
                              type="number"
                              name="additional_discount_percentage"
                              className="clp-input clp-input-amount"
                              value={header.additional_discount_percentage || ''}
                              onChange={handleHeaderChange}
                              placeholder="0.00"
                            />
                          </div>
                          <div className="clp-form-group clp-box05-horizontal-field clp-discount-col2">
                            <label className="clp-label">Discount Amount ({header.currency || companyCurrency})</label>
                            <input
                              type="number"
                              name="additional_discount_amount"
                              className="clp-input clp-input-amount"
                              value={header.additional_discount_amount || ''}
                              onChange={handleHeaderChange}
                              placeholder="0.00"
                            />
                          </div>
                          <div className="clp-form-group clp-box05-horizontal-field">
                            <label className="clp-label">Referral Sales Partner</label>
                            <input
                              type="text"
                              name="referral_sales_partner"
                              className="clp-input"
                              value={header.referral_sales_partner || ''}
                              onChange={handleHeaderChange}
                              placeholder="Partner Name"
                            />
                          </div>
                        </div>
                      )}
                    </div>

                  </div>
                </section>
                )}

                {/* Custom Sections positioned after Totals */}
                {getCustomSectionsAfter('totals').map(renderCustomSection)}

                {/* ═════════ SECTION 5: ADDRESS ═════════ */}
                {!isSectionHidden('address') && (
                  <section className="clp-section-card">
                    <div className="clp-section-header">
                      <div className="clp-section-header-left">
                        <div className="clp-section-number-badge">{sectionNumbers['address'] || '06'}</div>
                        <div className="clp-section-title-wrap">
                          <h2 className="clp-section-title">
                            {getSectionProperty('address', { label: 'Dynamic Mapped Office & Billing Locations' }).label}
                            {getSectionProperty('address', {}).mandatory && <span className="clp-required-star">*</span>}
                          </h2>
                          <p className="clp-section-desc">Configure billing and shipping addresses linked to this quotation</p>
                        </div>
                      </div>
                    </div>

                    <div className="clp-section-body">
                      <GlobalAddressSection addresses={addresses} setAddresses={setAddresses} isReadOnly={getSectionProperty('address', {}).read_only} />
                    </div>
                  </section>
                )}

                {/* Custom Sections positioned after Address */}
                {getCustomSectionsAfter('address').map(renderCustomSection)}

                {/* ═════════ SECTION 6: TERMS & CONDITIONS ═════════ */}
                {!isSectionHidden('terms') && (
                  <section className="clp-section-card">
                  {/* Header 1: Payment Terms & Schedule */}
                  {!getFieldProperty('payment_terms_template').hidden && (
                    <>
                      <div className="clp-section-header">
                        <div className="clp-section-header-left">
                          <div className="clp-section-number-badge">{sectionNumbers['terms'] || '07'}</div>
                          <div className="clp-section-title-wrap">
                            <h2 className="clp-section-title">Payment Terms &amp; Schedule</h2>
                            <p className="clp-section-desc">Select payment terms template and schedule portions</p>
                          </div>
                        </div>
                      </div>

                      <div className="clp-section-body">
                        <div className="clp-grid-2">
                          <div className="clp-form-group">
                            <label className="clp-label">
                              {getFieldProperty('payment_terms_template').label || 'Payment Terms Template'}
                              {getFieldProperty('payment_terms_template').required && <span className="clp-required-star">*</span>}
                            </label>
                            <SearchableSelect
                              className="clp-input"
                              value={termsData.payment_terms_template}
                              onChange={(val) => {
                                handleTermsChange({ target: { name: 'payment_terms_template', value: val } });
                                if (val) applyPaymentTermsTemplate(val, paymentTermsTemplateList);
                              }}
                              options={paymentTermsTemplateList.map(pt => ({ value: pt.template_name || pt.name, label: pt.template_name || pt.name }))}
                              placeholder="Search Template..."
                              onCreateNew={() => {
                                navigate('/create-payment-terms-template', { state: { returnUrl: '/quotations/new' + (location.search || '') } });
                              }}
                              createNewText="+ Create a new Template"
                              isReadOnly={getFieldProperty('payment_terms_template').read_only}
                            />
                          </div>
                        </div>

                        <div style={{ marginTop: '10px' }}>
                          <PaymentScheduleTable
                            payment_schedule={paymentSchedules}
                            setPaymentSchedule={setPaymentSchedules}
                            paymentTermsList={paymentTermsList}
                          />
                        </div>
                      </div>
                    </>
                  )}

                  {/* Header 2: Terms & Conditions Details */}
                  {!getFieldProperty('terms').hidden && !getFieldProperty('term_details').hidden && (
                    <>
                      <div
                        className="clp-section-header"
                        style={{ borderTop: '1px solid var(--clp-border-subtle)', borderRadius: 0 }}
                      >
                        <div className="clp-section-header-left">
                          <div className="clp-section-title-wrap">
                            <h2 className="clp-section-title">Terms &amp; Conditions Details</h2>
                            <p className="clp-section-desc">Commercial contract clauses and customer agreements</p>
                          </div>
                        </div>
                      </div>

                      <div className="clp-section-body">
                        <TermsandCondition
                          tcName={termsData.terms}
                          onTcNameChange={(val) => handleTermsChange({ target: { name: 'terms', value: val } })}
                          tcDetails={termsData.term_details}
                          onTcDetailsChange={(val) => handleTermsChange({ target: { name: 'term_details', value: val } })}
                          termsList={termsList}
                          isReadOnly={false}
                          termsFieldProp={getFieldProperty('terms')}
                          detailsFieldProp={getFieldProperty('term_details')}
                        />
                      </div>
                    </>
                  )}
                </section>
                )}

                {/* Custom Sections positioned after Terms */}
                {getCustomSectionsAfter('terms').map(renderCustomSection)}

                {/* ═════════ SECTION 7: MORE INFO ═════════ */}
                {!isSectionHidden('more_info') && (
                  <section className="clp-section-card">
                    {/* Header 1: Lost Reasons & Competitors */}
                    <div className="clp-section-header">
                      <div className="clp-section-header-left" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div className="clp-section-number-badge">{sectionNumbers['more_info'] || '08'}</div>
                        <div className="clp-section-title-wrap">
                          <h2 className="clp-section-title">
                            {getSectionProperty('more_info', { label: 'More Information' }).label}
                            {getSectionProperty('more_info', {}).mandatory && <span className="clp-required-star">*</span>}
                          </h2>
                        </div>
                      </div>
                    </div>

                  <div className="clp-section-body">
                    <div className="clp-grid-2">
                      {!getFieldProperty('lost_reasons').hidden && (
                        <div className="clp-form-group">
                          <label className="clp-label">{getFieldProperty('lost_reasons').label || 'Lost Reasons'}</label>
                          <textarea
                            name="lost_reasons"
                            className="clp-input"
                            style={{ height: '70px', padding: '8px 12px' }}
                            value={moreInfoData.lost_reasons}
                            onChange={handleMoreInfoChange}
                            disabled={getFieldProperty('lost_reasons').read_only}
                            rows={2}
                            placeholder=""
                          />
                        </div>
                      )}

                      {!getFieldProperty('competitors').hidden && (
                        <div className="clp-form-group">
                          <label className="clp-label">{getFieldProperty('competitors').label || 'Competitors'}</label>
                          <textarea
                            name="competitors"
                            className="clp-input"
                            style={{ height: '70px', padding: '8px 12px' }}
                            value={moreInfoData.competitors}
                            onChange={handleMoreInfoChange}
                            disabled={getFieldProperty('competitors').read_only}
                            rows={2}
                            placeholder=""
                          />
                        </div>
                      )}

                      {!getFieldProperty('status').hidden && (
                        <div className="clp-form-group">
                          <label className="clp-label">
                            {getFieldProperty('status').label || 'Status'}
                            {(getFieldProperty('status').required ?? true) && <span className="clp-required-star">*</span>}
                          </label>
                          <input
                            type="text"
                            name="status"
                            value="Draft"
                            readOnly
                            className="clp-input"
                            style={{ background: 'var(--clp-card-subtle)', color: 'var(--clp-text-secondary)', fontWeight: 600 }}
                          />
                        </div>
                      )}

                      {!getFieldProperty('opportunity').hidden && (
                        <div className="clp-form-group">
                          <label className="clp-label">
                            {getFieldProperty('opportunity').label || 'Opportunity'}
                            {getFieldProperty('opportunity').required && <span className="clp-required-star">*</span>}
                          </label>
                          <SearchableSelect
                            className="clp-input"
                            value={moreInfoData.opportunity}
                            onChange={(val) => handleMoreInfoChange({ target: { name: 'opportunity', type: 'text', value: val } })}
                            options={opportunityList.map((opp) => ({
                              value: opp.id,
                              label: opp.series || opp.title || opp.name || String(opp.id)
                            }))}
                            placeholder="Search Opportunity..."
                            isReadOnly={getFieldProperty('opportunity').read_only}
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Header 2: Additional Info */}
                  <div
                    className="clp-section-header"
                    style={{ borderTop: '1px solid var(--clp-border-subtle)', borderRadius: 0 }}
                  >
                    <div className="clp-section-header-left" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div className="clp-section-title-wrap">
                        <h2 className="clp-section-title">
                          Additional Info
                        </h2>
                      </div>
                    </div>
                  </div>

                  <div className="clp-section-body">
                    <div className="clp-grid-2">
                      {!getFieldProperty('territory').hidden && (
                        <div className="clp-form-group">
                          <label className="clp-label">
                            {getFieldProperty('territory').label || 'Territory'}
                            {getFieldProperty('territory').required && <span className="clp-required-star">*</span>}
                          </label>
                          <input
                            type="text"
                            name="territory"
                            className="clp-input"
                            value={moreInfoData.territory}
                            onChange={handleMoreInfoChange}
                            disabled={getFieldProperty('territory').read_only}
                            placeholder=""
                          />
                        </div>
                      )}

                      {!getFieldProperty('supplier_quotation').hidden && (
                        <div className="clp-form-group">
                          <label className="clp-label">
                            {getFieldProperty('supplier_quotation').label || 'Supplier Quotation'}
                            {getFieldProperty('supplier_quotation').required && <span className="clp-required-star">*</span>}
                          </label>
                          <input
                            type="text"
                            name="supplier_quotation"
                            className="clp-input"
                            value={moreInfoData.supplier_quotation}
                            onChange={handleMoreInfoChange}
                            disabled={getFieldProperty('supplier_quotation').read_only}
                            placeholder=""
                          />
                        </div>
                      )}

                      {/* Dynamic Custom Fields in More Info */}
                      {getSectionCustomFields('more_info').filter(cf => !cf.hidden).map((cf) => (
                        <div key={cf.fieldname} className="clp-form-group" style={{ order: getFieldOrder(cf.fieldname, 10) }}>
                          <DynamicCustomField
                            field={cf}
                            value={customFieldValues[cf.fieldname]}
                            onChange={(val) => setCustomFieldValues(prev => ({ ...prev, [cf.fieldname]: val }))}
                            disabled={cf.read_only}
                          />
                        </div>
                      ))}
                    </div>

                    {/* Save Quotation Footer */}
                    <div className="clp-section-footer" style={{ marginTop: '20px', justifyContent: 'flex-end' }}>
                      <button
                        type="button"
                        className="primary-btn-3d clp-save-btn-compact clp-bottom-save-btn"
                        onClick={handleSubmit}
                      >
                        <div className="button-outer">
                          <div className="button-inner">
                            <span>
                              <Check size={14} strokeWidth={2.5} />
                              Save Quotation
                            </span>
                          </div>
                        </div>
                      </button>
                    </div>
                  </div>
                </section>
              )}

                {/* Custom Sections positioned after More Information */}
                {getCustomSectionsAfter('more_info').map(renderCustomSection)}

              </div>

            </div>

          </div>
        </main>
      </div>

      {/* Submodals preserved verbatim */}
      {showAccountModal && (
        <AccountModal
          onClose={() => setShowAccountModal(false)}
          onSuccess={() => {
            setShowAccountModal(false);
            fetchAccounts();
          }}
        />
      )}

      {/* Payment Term Modal */}
      {showPaymentTermModal && (
        <PaymentTermModal
          isOpen={showPaymentTermModal}
          onClose={() => setShowPaymentTermModal(false)}
          onSuccess={() => {
            setShowPaymentTermModal(false);
            fetchPaymentTerms(); // 👈 to update the list after creating a new one
          }}
        />
      )}

      {/* Payment Term (Table Row) Advanced Search Modal */}
      {showAdvancedPaymentTermSearch && (
        <>
          <div className="modal-backdrop fade show" style={{ zIndex: 1040, backgroundColor: 'rgba(0,0,0,0.5)', position: 'fixed', inset: 0 }}></div>
          <div className="modal d-block" tabIndex="-1" style={{ zIndex: 1050, position: 'fixed', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div className="modal-dialog modal-dialog-centered" style={{ width: 500, maxWidth: '90%' }}>
              <div className="modal-content border-0 shadow-lg rounded-3" style={{ background: 'white' }}>
                <div className="modal-header bg-light border-bottom py-2" style={{ padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h6 className="modal-title fw-bold text-dark mb-0">Select Payment Term</h6>
                  <button type="button" className="btn-close shadow-none" style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer' }} onClick={() => setShowAdvancedPaymentTermSearch(false)}>&times;</button>
                </div>
                <div className="modal-body p-3" style={{ padding: '24px' }}>
                  <input
                    type="text"
                    className="form-control form-control-sm mb-3"
                    placeholder="Search Payment Term..."
                    value={modalPaymentTermSearchTerm}
                    onChange={(e) => setModalPaymentTermSearchTerm(e.target.value)}
                    style={{ width: '100%', padding: '10px', marginBottom: '16px', borderRadius: '12px', border: '1px solid #dee2e6' }}
                  />
                  <div className="table-responsive border rounded-2" style={{ maxHeight: '300px', overflowY: 'auto' }}>
                    <table className="table table-hover table-borderless align-middle mb-0" style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <thead className="table-light text-secondary" style={{ fontSize: '12px', background: '#f8fafc' }}>
                        <tr>
                          <th className="ps-3" style={{ padding: '12px', textAlign: 'left' }}>Term Name</th>
                          <th className="text-end pe-3" style={{ padding: '12px', textAlign: 'right' }}>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {paymentTermsList
                          .filter(pt => (pt.term_name || pt.name || '').toLowerCase().includes(modalPaymentTermSearchTerm.toLowerCase()))
                          .map((pt) => {
                            const displayName = pt.term_name || pt.name;
                            return (
                              <tr key={pt.id} className="border-bottom" style={{ borderBottom: '1px solid #eee' }}>
                                <td className="ps-3" style={{ padding: '12px' }}>{displayName}</td>
                                <td className="text-end pe-3" style={{ padding: '12px', textAlign: 'right' }}>
                                  <button className="btn btn-sm btn-light border" style={{ padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', background: 'white', border: '1px solid #dee2e6' }} onClick={() => {

                                    handlePaymentScheduleChange(paymentSchedules.length - 1, 'payment_term', displayName);
                                    setShowAdvancedPaymentTermSearch(false);
                                    setModalPaymentTermSearchTerm('');
                                  }}>Select</button>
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
          </div>
        </>
      )}





      {showCustomizeModal && (
        <CustomizeFormModal
          isOpen={showCustomizeModal}
          onClose={() => setShowCustomizeModal(false)}
          doctype="Quotation"
          defaultSections={QUOTATION_DEFAULT_SECTIONS}
          onSave={() => {
            refreshCustomLayout();
          }}
        />
      )}

    </>
  );
};

export default CreateQuotation;







