import React, { useState, useEffect, useRef } from 'react';
import { API_BASE_URL, MEDIA_URL } from "../../config";
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import PaymentTermModal from '../modeOfPayment/PaymentTermModal';
import AccountModal from '../accounts/AccountModal';
import AddressModal from "../addressList/AddressModal";
import ItemTable from "../item/ItemTable";
import ItemModal from '../item/ItemModal';
import UOMModal from '../uom/UOMModal';

import CustomizeFormModal from '../CustomizeFormModal';
import { QUOTATION_DEFAULT_SECTIONS } from './QuotationDefaults';

const CreateQuotation = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const leadId = searchParams.get('lead_id');
  const opportunityId = searchParams.get('opportunity_id');
  const isInitialMount = useRef(true);

  // ---------- Tab State ----------
  const [activeTab, setActiveTab] = useState('Details');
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
             partyObj.lead_name || partyObj.name || '')
          : '';
        const partyObjNameStr = partyObj ? partyObj.name : '';
        const partyObjCustomerNameStr = partyObj
          ? (partyObj.customer_name || partyObj.lead_name || partyObj.full_name)
          : '';

        const linkedAddresses = allAddrs.filter(a => {
          const aTitle = String(a.address_title || "").toLowerCase();
          const pNameStr = String(partyNameStr || "").toLowerCase();
          const pObjCustStr = String(partyObjCustomerNameStr || "").toLowerCase();

          // Fallback matching by exact address title
          const matchesTitle = (pNameStr && aTitle === pNameStr) || (pObjCustStr && aTitle === pObjCustStr);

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
              )) ||
              (oppIdToLower && lDoctype === "opportunity" && (lName === oppIdToLower || lTitle === oppIdToLower)) ||
              (lDoctype === "lead" && qTo === "customer" && (
                (pId && (lName === pId || lTitle === pId)) ||
                (pNameStr && (lName === pNameStr || lTitle === pNameStr))
              ))
            );
          });

          return matchesTitle || hasMatchingLink;
        });

        setAddresses(prev => {
          let merged = [];
          
          if (hasPrefilledAddresses.current) {
            merged = [...prev];
            hasPrefilledAddresses.current = false;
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
  const [currencySearch, setCurrencySearch] = useState('');
  const [priceListOptions, setPriceListOptions] = useState([]);
  const [showPriceListMenu, setShowPriceListMenu] = useState(false);
  const [priceListSearch, setPriceListSearch] = useState('');
  const [showAdvancedSearch, setShowAdvancedSearch] = useState(false);
  const [modalSearchTerm, setModalSearchTerm] = useState('');
  const [showAdvancedPriceListSearch, setShowAdvancedPriceListSearch] = useState(false);
  const [modalPriceListSearchTerm, setModalPriceListSearchTerm] = useState('');

  // --- Tax Category States ---
  const [taxCategoryList, setTaxCategoryList] = useState([]);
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

  // --- Accounts States ---
  const [accountsList, setAccountsList] = useState([]);


  // --- Payment Terms Template States ---
  const [paymentTermsTemplateList, setPaymentTermsTemplateList] = useState([]);
  const [showPaymentTermsMenu, setShowPaymentTermsMenu] = useState(false);
  const [paymentTermsSearch, setPaymentTermsSearch] = useState('');
  const [showAdvancedPaymentTermsSearch, setShowAdvancedPaymentTermsSearch] = useState(false);
  const [modalPaymentTermsSearchTerm, setModalPaymentTermsSearchTerm] = useState('');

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
  });

  const [isCurrencyOpen, setIsCurrencyOpen] = useState(true);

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

  // ---------- Totals State ----------
  const [totals, setTotals] = useState({
    total_qty: 0,
    net_total: 0,
    total_taxes: 0,
    grand_total: 0,
    in_words: '',
  });

  // ---------- Fetch Data ----------


  const fetchPaymentTerms = async () => {
    try {
      const token = localStorage.getItem('access_token');
      // Make sure your backend URL is correct
      const response = await axios.get(`${API_BASE_URL}/payment-terms`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setPaymentTermsList(response.data);
    } catch (error) {
      console.error("Error fetching payment terms:", error);
    }
  };


  const fetchPaymentTermsTemplates = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await axios.get(`${API_BASE_URL}/payment-terms-templates`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setPaymentTermsTemplateList(response.data);
    } catch (error) {
      console.error("Error fetching payment terms templates:", error);
    }
  };


  const fetchAccounts = async () => {
    try {
      const token = localStorage.getItem('access_token');

      // To fetch only non-group accounts (Ledger)
      const response = await axios.get(`${API_BASE_URL}/accounts/`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      // 1. Prints to console to check if data is coming correctly
      console.log("Accounts Data from Backend:", response.data);

      setAccountsList(response.data);
    } catch (error) {
      // 2. If there is an error, it will show what it is more clearly
      console.error("Error fetching accounts:");
      if (error.response) {
        // Error from backend (e.g.: 401 Unauthorized, 500 Server Error)
        console.error("Backend Error:", error.response.data);
        console.error("Status Code:", error.response.status);
      } else {
        // If it's a network issue or CORS error
        console.error("Network/Axios Error:", error.message);
      }
    }
  };


  useEffect(() => {
    fetchPartyData(quotationTo);
  }, [quotationTo]);

  const fetchPartyData = async (type) => {
    try {
      const token = localStorage.getItem('access_token');
      const endpoint = type === 'Customer' ? '/customers' : '/leads';
      const response = await axios.get(`${API_BASE_URL}${endpoint}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setPartyList(response.data);
      // We no longer clear selectedParty here because it can cause race conditions 
      // where a valid ID (from prefill) gets wiped out before the full list is loaded.
    } catch (error) {
      console.error(`Error fetching ${type}s:`, error);
      setPartyList([]);
    }
  };

  const fetchCurrencies = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await axios.get(`${API_BASE_URL}/currencies/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCurrencyList(response.data);
    } catch (error) {
      console.error('Error fetching currencies:', error);
    }
  };

  const fetchPriceLists = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await axios.get(`${API_BASE_URL}/price-lists/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setPriceListOptions(response.data);
    } catch (error) {
      console.error('Error fetching price lists:', error);
    }
  };


  const fetchTaxCategories = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await axios.get(`${API_BASE_URL}/tax-categories/`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      console.log("Tax Categories Data:", response.data); // 👈 check this
      setTaxCategoryList(response.data);
    } catch (error) {
      console.error("Error fetching tax categories:", error);
    }
  };

  // Function to fetch data
  const fetchSalesTaxTemplates = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await axios.get(`${API_BASE_URL}/sales-taxes-templates`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setSalesTaxTemplateList(response.data);
    } catch (error) {
      console.error("Error fetching sales taxes templates:", error);
    }
  };

  const fetchNamingSeriesPool = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await axios.get(`${API_BASE_URL}/naming-series-setup/Quotation`, {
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
    if (!partyObj) return partySearch; // Fallback to raw text if no ID matches yet
    return partyObj.customer_name || partyObj.full_name || (partyObj.first_name ? (partyObj.first_name + ' ' + (partyObj.last_name || '')) : '') || partyObj.lead_name || partyObj.name || '';
  };

  const fetchItemMaster = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await axios.get(`${API_BASE_URL}/items/`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setItemMasterList(response.data);
    } catch (error) {
      console.error('Error fetching item master:', error);
    }
  };

  const fetchUoms = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await axios.get(`${API_BASE_URL}/uom/`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUomList(response.data);
    } catch (error) {
      console.error('Error fetching UOMs:', error);
    }
  };

  const fetchWarehouses = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await axios.get(`${API_BASE_URL}/warehouses/`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setWarehouseList(response.data);
    } catch (error) {
      console.error('Error fetching warehouses:', error);
    }
  };

  const fetchTerms = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await axios.get(`${API_BASE_URL}/terms`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTermsList(response.data);
    } catch (error) {
      console.error('Error fetching terms:', error);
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
  }, []);

  // Trigger autofill of taxes for newly created tax category restored from session storage
  useEffect(() => {
    const triggerTax = sessionStorage.getItem('triggerTaxAutofill');
    if (triggerTax && accountsList.length > 0 && taxCategoryList.length > 0) {
      autoFillTaxesFromTemplate(triggerTax);
      sessionStorage.removeItem('triggerTaxAutofill');
    }
  }, [accountsList, taxCategoryList]);

  // Autosave create form state to sessionStorage
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }
    const state = {
      header,
      items,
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
  }, [header, items, taxes, totals, termsData, paymentSchedules, moreInfoData, activeTab, selectedParty, quotationTo, partySearch]);

  // Restore create form state on mount
  useEffect(() => {
    const cached = sessionStorage.getItem('quotationCreateFormState');
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        let updatedParsed = false;

        if (parsed.header) setHeader(parsed.header);
        if (parsed.items) setItems(parsed.items);
        if (parsed.taxes) setTaxes(parsed.taxes);
        if (parsed.totals) setTotals(parsed.totals);
        if (parsed.termsData) setTermsData(parsed.termsData);
        if (parsed.paymentSchedules) setPaymentSchedules(parsed.paymentSchedules);
        if (parsed.moreInfoData) setMoreInfoData(parsed.moreInfoData);
        if (parsed.activeTab) setActiveTab(parsed.activeTab);
        if (parsed.quotationTo) setQuotationTo(parsed.quotationTo);
        if (parsed.selectedParty) setSelectedParty(parsed.selectedParty);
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
          sessionStorage.setItem('triggerTaxAutofill', newTaxCategory);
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
  }, []);

  // Set selected party after creation if redirected back
  useEffect(() => {
    const createdId = sessionStorage.getItem('selectedPartyAfterCreation');
    if (createdId) {
      sessionStorage.removeItem('selectedPartyAfterCreation');
      setSelectedParty(createdId);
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
        if (prefillData.addresses) setAddresses(prefillData.addresses);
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
            } catch (e) {
              console.error(e);
            }
          };
          fetchFullLead();
        }
      }
    }
  }, [selectedParty, partyList, quotationTo]);

  // Synchronize taxSearch with header.tax_category to ensure input field is always correctly populated
  useEffect(() => {
    if (header.tax_category) {
      setTaxSearch(header.tax_category);
    }
  }, [header.tax_category]);

  const autoFillTaxesFromTemplate = (templateName) => {
    if (!templateName) return;
    const regex = /([a-zA-Z0-9\s]+)?\s*(\d+(?:\.\d+)?)\s*%/g;
    let matches = [];
    let match;
    while ((match = regex.exec(templateName)) !== null) {
      const namePart = (match[1] || '').replace(/[+\s]+/g, ' ').trim() || templateName;
      const ratePart = parseFloat(match[2]);
      matches.push({ name: namePart, rate: ratePart });
    }
    if (matches.length === 0) {
      matches.push({ name: templateName, rate: 0 });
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

  // ---------- Handlers ----------
  const handleHeaderChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setHeader({ ...header, [e.target.name]: value });
    if (e.target.name === 'tax_template') {
      autoFillTaxesFromTemplate(value);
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
    if (field === 'tax_rate') {
      const rate = parseFloat(value) || 0;
      const taxAmount = (totals.net_total * rate) / 100;
      updatedTaxes[index].amount = taxAmount;
      updatedTaxes[index].total = totals.net_total + taxAmount;
    }
    setTaxes(updatedTaxes);
  };

  const handleTermsChange = (e) => {
    setTermsData({ ...termsData, [e.target.name]: e.target.value });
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
  const addTaxRow = () =>
    setTaxes([
      ...taxes,
      {
        type: 'Actual',
        account_head: '',
        tax_rate: 0,
        net_amount: totals.net_total,
        amount: 0,
        total: 0,
      },
    ]);
  const addPaymentRow = () =>
    setPaymentSchedules([
      ...paymentSchedules,
      { payment_term: '', description: '', due_date: '', invoice_portion: '', payment_amount: 0 },
    ]);

  const applyPaymentTermsTemplate = (templateName, templateList) => {
    const ptFull = templateList.find(t => t.template_name === templateName || t.name === templateName);
    if (ptFull && ptFull.rows && ptFull.rows.length > 0) {
      const newSchedules = ptFull.rows.map(row => {
        const portion = parseFloat(row.invoice_portion) || 0;
        const termData = row.payment_term || {};
        return {
          payment_term: termData.term_name || '',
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
      in_words: `INR ${grandTotal} Only`,
    });

    if (taxes.length > 0) {
      const updatedTaxes = taxes.map((tax) => {
        const taxAmount = (netTotal * (parseFloat(tax.tax_rate) || 0)) / 100;
        return { ...tax, net_amount: netTotal, amount: taxAmount, total: netTotal + taxAmount };
      });
      if (JSON.stringify(taxes) !== JSON.stringify(updatedTaxes)) setTaxes(updatedTaxes);
    }
  }, [items, header.disable_rounded_total, taxes]);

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

    const finalHeader = { ...header };
    if (finalHeader.valid_till === "") finalHeader.valid_till = null;
    if (finalHeader.date === "") finalHeader.date = null;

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
      addresses: addresses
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
  const styles = `
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600;700&display=swap');

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    body {
      background: #f4f5fa;
      font-family: 'DM Sans', sans-serif;
    }

    .quotation-container {
      background: #f4f5fa;
      min-height: 100vh;
      padding: 32px 40px;
    }

    .quotation-main-card {
      background: #ffffff;
      border-radius: 24px;
      box-shadow: 0 20px 35px -8px rgba(0, 0, 0, 0.05);
      overflow: hidden;
      display: flex;
      flex-direction: column;
      width: 100%;
    }

    /* Header */
    .quotation-header {
      padding: 20px 32px;
      border-bottom: 1px solid #e9ecf2;
      display: flex;
      align-items: center;
      gap: 16px;
      background: #ffffff;
    }

    .quotation-icon {
      width: 36px;
      height: 36px;
      background: #099268;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .quotation-title {
      font-family: 'Sora', sans-serif;
      font-size: 24px;
      font-weight: 700;
      color: #0f172a;
      margin: 0;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .quotation-subtitle {
      font-size: 12px;
      color: #64748b;
      font-weight: 400;
    }

    .sidebar-tab-list { display: flex; flex-direction: column; gap: 4px; padding: 0 16px; margin-top: 16px; list-style: none; }
    .sidebar-tab-item { font-size: 14px; font-weight: 500; padding: 12px 16px; cursor: pointer; color: #64748b; border-radius: 8px; transition: all 0.2s; display: flex; align-items: center; }
    .sidebar-tab-item:hover { background: #f8fafc; color: #1e293b; }
    .sidebar-tab-item.active { background: #e6f4ea; color: #099268; }
      display: flex;
      gap: 32px;
      margin: 0;
      padding: 0;
      list-style: none;
    }

    .tab-item {
      font-size: 14px;
      font-weight: 600;
      padding: 14px 0;
      cursor: pointer;
      color: #64748b;
      border-bottom: 2px solid transparent;
      transition: all 0.2s;
    }

    .tab-item.active {
      color: #099268;
      border-bottom-color: #099268;
    }

    /* Scrollable Body */
    .quotation-body {
      padding: 32px;
      overflow-y: auto;
      max-height: calc(100vh - 120px);
    }

    /* Section Cards */
    .form-section-card {
      background: #ffffff;
      border: 1px solid #e9ecf2;
      border-radius: 20px;
      padding: 28px;
      margin-bottom: 28px;
      box-shadow: 0 6px 14px rgba(0, 0, 0, 0.02);
      position: relative;
    }
    .form-section-card:focus-within {
      z-index: 10;
    }

    .section-title-wrapper {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 24px;
      padding-bottom: 12px;
      border-bottom: 1px solid #f1f5f9;
    }

    .section-number {
      background: #099268;
      color: white;
      width: 28px;
      height: 28px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 13px;
      font-weight: 700;
      font-family: 'Sora', sans-serif;
    }

    .section-title {
      font-family: 'Sora', sans-serif;
      font-size: 18px;
      font-weight: 600;
      color: #0f172a;
      margin: 0;
    }

    /* Two‑column grid for forms */
    .two-column-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px 28px;
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .form-group label {
      font-size: 14px;
      font-weight: 500;
      color: #475569;
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .required-star {
      color: #ef4444;
      font-size: 14px;
    }

    .form-group input,
    .form-group select,
    .form-group textarea {
      height: 44px;
      padding: 0 16px;
      border: 1.5px solid #dee2e6;
      border-radius: 12px;
      font-size: 14px;
      font-family: 'DM Sans', sans-serif;
      color: #1e293b;
      background: #ffffff;
      transition: all 0.2s;
      outline: none;
      width: 100%;
    }

    .form-group textarea {
      height: auto;
      padding: 12px 16px;
      resize: vertical;
    }

    .form-group input:focus,
    .form-group select:focus,
    .form-group textarea:focus {
      border-color: #099268;
      box-shadow: 0 0 0 3px rgba(9, 146, 104, 0.1);
    }

    /* Hide up/down arrows in input[type=number] */
    input::-webkit-outer-spin-button,
    input::-webkit-inner-spin-button {
      -webkit-appearance: none;
      margin: 0;
    }

    input[type=number] {
      -moz-appearance: textfield;
    }

    /* Tables */
    .data-table {
      width: 100%;
      border-collapse: separate;
      border-spacing: 0;
      font-size: 14px;
      font-weight: 400;
      margin-top: 10px;
    }

    .data-table th {
      text-align: left;
      padding: 14px 16px;
      background: #f8fafc;
      color: #475569;
      font-weight: 600;
      font-size: 14px;
      border-bottom: 2px solid #e2e8f0;
      border-top: 1px solid #e2e8f0;
    }

    .data-table th:first-child {
      border-top-left-radius: 12px;
      border-left: 1px solid #e2e8f0;
    }

    .data-table th:last-child {
      border-top-right-radius: 12px;
      border-right: 1px solid #e2e8f0;
    }

    .data-table td {
      padding: 12px 16px;
      border-bottom: 1px solid #e2e8f0;
      border-left: 1px solid #f1f5f9;
      background: #ffffff;
      color: #1e293b;
      vertical-align: middle;
      transition: background-color 0.2s ease;
    }

    .data-table td:first-child {
      border-left: 1px solid #e2e8f0;
    }

    .data-table td:last-child {
      border-right: 1px solid #e2e8f0;
    }

    .data-table tr:last-child td:first-child {
      border-bottom-left-radius: 12px;
    }

    .data-table tr:last-child td:last-child {
      border-bottom-right-radius: 12px;
    }

    .data-table tr:hover td {
      background-color: #f8fafc;
    }

    .data-table td input,
    .data-table td select {
      height: 38px !important;
      padding: 0 12px !important;
      border: 1px solid #e2e8f0 !important;
      border-radius: 8px !important;
      font-size: 13px !important;
      background: #ffffff !important;
      transition: all 0.2s !important;
    }
    .data-table td input:focus,
    .data-table td select:focus {
      border-color: #099268 !important;
      box-shadow: 0 0 0 2px rgba(9, 146, 104, 0.1) !important;
    }

    /* Buttons */
    .btn-icon {
      background: none;
      border: none;
      cursor: pointer;
      font-size: 18px;
      color: #64748b;
    }

    .btn-light-sm {
      background: #ffffff;
      border: 1px solid #cbd5e1;
      border-radius: 10px;
      padding: 8px 16px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      transition: 0.2s;
    }

    .btn-light-sm:hover {
      background: #f8fafc;
      border-color: #94a3b8;
    }

    .btn-success {
      background: #099268;
      border: none;
      border-radius: 12px;
      padding: 10px 24px;
      font-size: 14px;
      font-weight: 600;
      color: white;
      cursor: pointer;
      font-family: 'Sora', sans-serif;
      box-shadow: 0 2px 6px rgba(9, 146, 104, 0.2);
    }

    /* Dropdown menus */
    .custom-dropdown-menu {
      position: absolute;
      top: 100%;
      left: 0;
      background: white;
      border: 1px solid #dee2e6;
      border-radius: 14px;
      box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1);
      z-index: 100;
      max-height: 280px;
      overflow-y: auto;
      width: 100%;
      margin-top: 4px;
    }

    .dropdown-item {
      padding: 10px 16px;
      cursor: pointer;
      font-size: 14px;
      font-weight: 500;
    }

    .dropdown-item:hover {
      background: #f8fafc;
    }

    /* Action buttons */
    .action-bar {
      display: flex;
      justify-content: flex-end;
      align-items: center;
      gap: 16px;
      margin-top: 32px;
      padding-top: 24px;
      border-top: 1px solid #e9ecf2;
    }

    .required-hint {
      font-size: 12px;
      color: #64748b;
      margin-right: auto;
    }

    /* Responsive */
    @media (max-width: 768px) {
      .two-column-grid {
        grid-template-columns: 1fr;
      }
      .quotation-container {
        padding: 16px;
      }
    }
  `;

  // Helper to render section header
  const SectionHeader = ({ number, title }) => (
    <div className="section-title-wrapper">
      <div className="section-number">{number}</div>
      <h3 className="section-title">{title}</h3>
    </div>
  );

  return (
    <>
      <style>{styles}</style>
      <div className="quotation-container">
        <div className="quotation-main-card" style={{ flexDirection: 'row' }}>

          {/* LEFT SIDEBAR */}
          <div className="left-panel" style={{ width: '280px', borderRight: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', backgroundColor: 'white', flexShrink: 0 }}>
            <div className="avatar-box" style={{ padding: '40px 24px 32px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px', borderBottom: '1px solid #e2e8f0' }}>
              <div className="avatar-circle" style={{ width: '120px', height: '120px', background: 'linear-gradient(135deg, #e2e8f0, #cbd5e1)', borderRadius: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '32px', fontWeight: '700', color: '#64748b', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}>
                QTN
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '16px', fontWeight: '700', color: '#1e293b' }}>New Quotation</div>
                <div style={{ fontSize: '13px', color: '#64748b', marginTop: '4px' }}>Draft</div>
              </div>
            </div>

            {/* Sidebar Navigation Tabs */}
            <div className="sidebar-tab-list" style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '16px' }}>
              {['Details', 'Address', 'Terms', 'More Info'].map((tab) => (
                <div
                  key={tab}
                  className={`sidebar-tab-item ${activeTab === tab ? 'active' : ''}`}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab}
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT CONTENT */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            {/* Header */}
            <div className="quotation-header">
              <div className="quotation-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                  <line x1="16" y1="13" x2="8" y2="13" />
                  <line x1="16" y1="17" x2="8" y2="17" />
                  <polyline points="10 9 9 9 8 9" />
                </svg>
              </div>
              <div>
                <div className="quotation-title">
                  Create Quotation
                  <span className="quotation-subtitle">· Fill all required fields</span>
                </div>
              </div>
              <div style={{ marginLeft: 'auto', display: 'flex', gap: 12, alignItems: 'center' }}>
                <div className="required-hint" style={{ marginRight: '16px', color: '#64748b', fontSize: '13px' }}>Fields marked * are required</div>
                <button type="button" className="btn-light-sm" onClick={() => {
                  sessionStorage.removeItem('quotationCreateFormState');
                  navigate(-1);
                }}>Cancel</button>
                <button type="submit" form="quotation-form" className="btn-success">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ marginRight: '6px' }}>
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  Save
                </button>

                <div style={{ position: 'relative' }} ref={moreMenuRef}>
                  <button
                    type="button"
                    className="btn-light-sm"
                    style={{ padding: '6px 8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    onClick={() => setShowMoreMenu(!showMoreMenu)}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="1"></circle>
                      <circle cx="19" cy="12" r="1"></circle>
                      <circle cx="5" cy="12" r="1"></circle>
                    </svg>
                  </button>

                  {showMoreMenu && (
                    <div style={{
                      position: 'absolute',
                      top: '100%',
                      right: 0,
                      marginTop: '8px',
                      background: 'white',
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px',
                      boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.1)',
                      width: '180px',
                      zIndex: 50,
                      overflow: 'hidden'
                    }}>
                      <button
                        type="button"
                        onClick={() => {
                          setShowCustomizeModal(true);
                          setShowMoreMenu(false);
                        }}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          width: '100%',
                          padding: '12px 16px',
                          background: 'none',
                          border: 'none',
                          textAlign: 'left',
                          fontSize: '14px',
                          color: '#475569',
                          cursor: 'pointer',
                          transition: 'background-color 0.2s'
                        }}
                        onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#f1f5f9'}
                        onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '8px' }}>
                          <path d="M12 20h9"></path>
                          <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
                        </svg>
                        Customize Form
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Tabs moved to sidebar */}

            {/* Body */}
            <div className="quotation-body">
              <form id="quotation-form" onSubmit={handleSubmit}>
                {/* ========== DETAILS TAB ========== */}
                {activeTab === 'Details' && (
                  <>
                    {/* Main Information Section */}
                    <div className="form-section-card">
                      <SectionHeader number={1} title="Main Information" />
                      <div className="two-column-grid">
                        <div className="form-group">
                          <label>Naming Series <span className="required-star">*</span></label>
                          <select name="series" value={header.series} onChange={handleHeaderChange}>
                            {namingSeriesOptions.length > 0 ? (
                              namingSeriesOptions.map(option => (
                                <option key={option} value={option}>{option}</option>
                              ))
                            ) : (
                              <option value="SAL-QTN-.YYYY.-.#####">SAL-QTN-.YYYY.-.#####</option>
                            )}
                          </select>
                        </div>
                        <div className="form-group">
                          <label>Quotation To <span className="required-star">*</span></label>
                          <select
                            value={quotationTo}
                            onChange={(e) => {
                              const val = e.target.value;
                              setQuotationTo(val);
                              setSelectedParty('');
                              setPartySearch('');
                              setAddresses([]);
                              // Mark that the user manually switched party type so the
                              // address filter no longer includes old opportunity addresses
                              userSwitchedPartyType.current = true;
                              hasPrefilledAddresses.current = false;
                              setHeader(prev => ({ ...prev, customer: '', quotation_to: val }));
                            }}
                          >
                            <option value="Customer">Customer</option>
                            <option value="Lead">Lead</option>
                          </select>
                        </div>
                        <div className="form-group" style={{ position: 'relative' }} onBlur={() => setTimeout(() => setShowPartyMenu(false), 200)}>
                          <label>{quotationTo} Name <span className="required-star">*</span></label>
                          <input
                            type="text"
                            value={showPartyMenu ? partySearch : getSelectedPartyName()}
                            onChange={(e) => {
                              setPartySearch(e.target.value);
                              setShowPartyMenu(true);
                            }}
                            onFocus={() => setShowPartyMenu(true)}
                            placeholder={`Search ${quotationTo}...`}
                          />
                          {showPartyMenu && (
                            <div className="custom-dropdown-menu">
                              {partyList
                                .filter((party) => {
                                  const displayName = party.customer_name || party.full_name || (party.first_name ? (party.first_name + ' ' + (party.last_name || '')) : '') || party.lead_name || party.name || '';
                                  return displayName.toLowerCase().includes(partySearch.toLowerCase());
                                })
                                .map((party) => {
                                  const displayName = party.customer_name || party.full_name || (party.first_name ? (party.first_name + ' ' + (party.last_name || '')) : '') || party.lead_name || party.name || '';
                                  return (
                                    <div
                                      key={party.id}
                                      className="dropdown-item"
                                      onMouseDown={(e) => e.preventDefault()}
                                      onClick={() => {
                                        setSelectedParty(party.id);
                                        setHeader(prev => ({ ...prev, customer: party.id }));
                                        setPartySearch('');
                                        setShowPartyMenu(false);
                                      }}
                                    >
                                      {displayName}
                                    </div>
                                  );
                                })}
                              {quotationTo === 'Customer' ? (
                                <div
                                  className="dropdown-item"
                                  style={{ color: '#099268', fontWeight: 600, borderTop: '1px solid #eee' }}
                                  onMouseDown={(e) => e.preventDefault()}
                                  onClick={() => {
                                    sessionStorage.setItem('fromQuotation', 'true');
                                    sessionStorage.setItem('quotationReturnPath', window.location.pathname);
                                    sessionStorage.setItem('openCreateCustomerModal', 'true');
                                    setShowPartyMenu(false);
                                    navigate('/customers');
                                  }}
                                >
                                  + Create a new Customer
                                </div>
                              ) : (
                                <div
                                  className="dropdown-item"
                                  style={{ color: '#099268', fontWeight: 600, borderTop: '1px solid #eee' }}
                                  onMouseDown={(e) => e.preventDefault()}
                                  onClick={() => {
                                    window.open('/lead/new', '_blank');
                                    setShowPartyMenu(false);
                                  }}
                                >
                                  + Create a new Lead
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                        <div className="form-group">
                          <label>Date <span className="required-star">*</span></label>
                          <input
                            type="date"
                            name="date"
                            value={header.date}
                            onChange={handleHeaderChange}
                            onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }}
                          />
                        </div>
                        <div className="form-group">
                          <label>Order Type <span className="required-star">*</span></label>
                          <select name="order_type" value={header.order_type} onChange={handleHeaderChange}>
                            <option value="Sales">Sales</option>
                            <option value="Maintenance">Maintenance</option>
                          </select>
                        </div>
                        <div className="form-group">
                          <label>Valid Till</label>
                          <input type="date" name="valid_till" value={header.valid_till} onChange={handleHeaderChange} onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }} min={new Date().toISOString().split('T')[0]} />
                        </div>
                      </div>
                    </div>



                    {/* Currency & Price List (Collapsible) */}
                    <div className="form-section-card">
                      <div
                        style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', marginBottom: isCurrencyOpen ? 20 : 0 }}
                        onClick={() => setIsCurrencyOpen(!isCurrencyOpen)}
                      >
                        <div className="section-title-wrapper" style={{ marginBottom: 0, borderBottom: 'none' }}>
                          <div className="section-number">3</div>
                          <h3 className="section-title">Currency and Price List</h3>
                        </div>
                        <span>{isCurrencyOpen ? '▲' : '▼'}</span>
                      </div>

                      {isCurrencyOpen && (
                        <div className="two-column-grid">



                          {/* 1. Currency Dropdown (Top Left) */}
                          <div className="form-group" style={{ position: 'relative' }}>
                            <label>Currency <span className="required-star">*</span></label>
                            <input
                              type="text"
                              value={(showCurrencyMenu ? currencySearch : header.currency) || ''}
                              onChange={(e) => {
                                setCurrencySearch(e.target.value);
                                setShowCurrencyMenu(true);
                              }}
                              onFocus={() => setShowCurrencyMenu(true)}
                              placeholder="Search Currency..."
                            />
                            {showCurrencyMenu && (
                              <div className="custom-dropdown-menu">
                                {currencyList
                                  .filter((c) =>
                                    (c.currency_name || c.name || '')
                                      .toLowerCase()
                                      .includes(currencySearch.toLowerCase())
                                  )
                                  .map((curr) => (
                                    <div
                                      key={curr.id}
                                      className="dropdown-item"
                                      onClick={() => {
                                        handleHeaderChange({
                                          target: { name: 'currency', value: curr.currency_name || curr.name },
                                        });
                                        setCurrencySearch('');
                                        setShowCurrencyMenu(false);
                                      }}
                                    >
                                      {curr.currency_name || curr.name}
                                    </div>
                                  ))}
                                <div className="dropdown-item" style={{ color: '#099268', fontWeight: 600 }} onClick={() => navigate('/currencies/new')}>
                                  + Create a new Currency
                                </div>
                                <div className="dropdown-item" onClick={() => { setShowAdvancedSearch(true); setShowCurrencyMenu(false); }}>
                                  Advanced Search
                                </div>
                              </div>
                            )}
                          </div>

                          {/* 2. Price List Dropdown (Top Right) */}
                          <div className="form-group" style={{ position: 'relative' }}>
                            <label>Price List <span className="required-star">*</span></label>
                            <input
                              type="text"
                              value={(showPriceListMenu ? priceListSearch : header.price_list) || ''}
                              onChange={(e) => {
                                setPriceListSearch(e.target.value);
                                setShowPriceListMenu(true);
                              }}
                              onFocus={() => setShowPriceListMenu(true)}
                              placeholder="Search Price List..."
                            />
                            {showPriceListMenu && (
                              <div className="custom-dropdown-menu">
                                {priceListOptions
                                  .filter((pl) =>
                                    (pl.price_list_name || pl.name || '')
                                      .toLowerCase()
                                      .includes(priceListSearch.toLowerCase())
                                  )
                                  .map((pl) => (
                                    <div
                                      key={pl.id}
                                      className="dropdown-item"
                                      onClick={() => {
                                        handleHeaderChange({
                                          target: { name: 'price_list', value: pl.price_list_name || pl.name },
                                        });
                                        setPriceListSearch('');
                                        setShowPriceListMenu(false);
                                      }}
                                    >
                                      {pl.price_list_name || pl.name}
                                    </div>
                                  ))}
                                <div className="dropdown-item" style={{ color: '#099268', fontWeight: 600 }} onClick={() => {
                                  sessionStorage.setItem('quotationCreateFormState', JSON.stringify({
                                    header, items, taxes, totals, termsData, paymentSchedules, moreInfoData, activeTab, quotationTo, selectedParty
                                  }));
                                  navigate('/price-lists/new');
                                }}>
                                  + Create a new Price List
                                </div>
                                <div className="dropdown-item" onClick={() => { setShowAdvancedPriceListSearch(true); setShowPriceListMenu(false); }}>
                                  Advanced Search
                                </div>
                              </div>
                            )}
                          </div>

                          {/* 3. Exchange Rate (Bottom Left) - Newly added */}
                          <div className="form-group">
                            <label>Exchange Rate <span className="required-star">*</span></label>
                            <input
                              type="number"
                              name="exchange_rate"
                              value={header.exchange_rate || ''}
                              onChange={handleHeaderChange}
                              step="any"
                              placeholder="1.000000000"
                            />
                            <div style={{ fontSize: '12px', color: '#6c757d', marginTop: '4px' }}>
                              1 = {header.currency || '[?]'} AED
                            </div>
                          </div>

                          {/* 4. Ignore Pricing Rule Checkbox (Bottom Right) */}
                          <div className="form-group" style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: '28px' }}>
                            <input
                              type="checkbox"
                              name="ignore_pricing_rule"
                              checked={header.ignore_pricing_rule || false}
                              onChange={handleHeaderChange}
                              style={{ width: 18, height: 18, cursor: 'pointer' }}
                            />
                            <label style={{ margin: 0, textTransform: 'none', fontSize: 14, cursor: 'pointer' }} onClick={() => handleHeaderChange({ target: { name: 'ignore_pricing_rule', type: 'checkbox', checked: !header.ignore_pricing_rule } })}>
                              Ignore Pricing Rule
                            </label>
                          </div>

                        </div>
                      )}
                    </div>






                    {/* Scan Barcode */}
                    <div className="form-section-card">
                      <div className="two-column-grid">
                        <div className="form-group">
                          <label>Scan Barcode</label>
                          <input type="text" name="scan_barcode" value={header.scan_barcode} onChange={handleHeaderChange} placeholder="🔍" />
                        </div>
                      </div>
                    </div>

                    {/* Items Table */}
                    <ItemTable
                      items={items}
                      setItems={setItems}
                      onCreateNewItem={(index) => {
                        setPendingItemRowIndex(index);
                        setShowItemModal(true);
                      }}
                    />
                    {/* Taxes and Charges Section */}
                    <div className="form-section-card">
                      <SectionHeader number={4} title="Taxes and Charges" />
                      <div className="two-column-grid">



                        <div className="form-group" style={{ position: 'relative' }} onBlur={() => setTimeout(() => setShowTaxMenu(false), 200)}>
                          <label>Tax Category</label>
                          <input
                            type="text"
                            value={(showTaxMenu ? taxSearch : header.tax_category) || ''}
                            onChange={(e) => {
                              setTaxSearch(e.target.value);
                              setShowTaxMenu(true);
                            }}
                            onFocus={() => {
                              setTaxSearch(header.tax_category || '');
                              setShowTaxMenu(true);
                            }}
                            placeholder="Search Tax Category..."
                          />

                          {/* Replace old code with this */}
                          {showTaxMenu && (
                            <div className="custom-dropdown-menu">
                              {taxCategoryList
                                .filter((tc) => {
                                  // Use the correct field name from the Backend
                                  const searchName = tc.tax_category_name || tc.name || tc.title || '';
                                  return searchName.toLowerCase().includes(taxSearch.toLowerCase());
                                })
                                .map((tc) => {
                                  const displayName = tc.tax_category_name || tc.name || tc.title;

                                  return (
                                    <div
                                      key={tc.id}
                                      className="dropdown-item"
                                      onMouseDown={(e) => {
                                        e.preventDefault();
                                        handleHeaderChange({ target: { name: 'tax_category', value: displayName } });
                                        setTaxSearch('');
                                        setShowTaxMenu(false);
                                      }}
                                    >
                                      {displayName}
                                    </div>
                                  );
                                })}
                              <div
                                className="dropdown-item"
                                style={{ color: '#099268', fontWeight: 600 }}
                                onMouseDown={(e) => e.preventDefault()}
                                onTouchStart={(e) => e.preventDefault()}
                                onClick={() => {
                                  sessionStorage.setItem('quotationCreateFormState', JSON.stringify({
                                    header, items, taxes, totals, termsData, paymentSchedules, moreInfoData, activeTab, quotationTo, selectedParty
                                  }));
                                  navigate('/create-tax-category');
                                  setShowTaxMenu(false);
                                }}
                              >
                                + Create a new Tax Category
                              </div>

                              {/* Update the Advanced Search button */}
                              <div
                                className="dropdown-item"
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


                        <div className="form-group">
                          <label>Shipping Rule</label>
                          <input type="text" name="shipping_rule" value={header.shipping_rule} onChange={handleHeaderChange} />
                        </div>
                        <div className="form-group">
                          <label>Incoterm</label>
                          <input type="text" name="incoterm" value={header.incoterm} onChange={handleHeaderChange} />
                        </div>
                        <div className="form-group" style={{ position: 'relative' }} onBlur={() => setTimeout(() => setShowSalesTaxMenu(false), 200)}>
                          <label>Sales Taxes Template</label>
                          <input
                            type="text"
                            value={(showSalesTaxMenu ? salesTaxSearch : header.tax_template) || ''}
                            onChange={(e) => {
                              setSalesTaxSearch(e.target.value);
                              setShowSalesTaxMenu(true);
                            }}
                            onFocus={() => setShowSalesTaxMenu(true)}
                            placeholder="Search Template..."
                          />

                          {showSalesTaxMenu && (
                            <div className="custom-dropdown-menu">
                              {salesTaxTemplateList
                                .filter((st) => {
                                  const searchName = st.title || st.name || '';
                                  return searchName.toLowerCase().includes(salesTaxSearch.toLowerCase());
                                })
                                .map((st) => {
                                  const displayName = st.title || st.name;
                                  return (
                                    <div
                                      key={st.id}
                                      className="dropdown-item"
                                      onMouseDown={(e) => e.preventDefault()}
                                      onTouchStart={(e) => e.preventDefault()}
                                      onClick={() => {
                                        handleHeaderChange({ target: { name: 'tax_template', value: displayName } });
                                        setSalesTaxSearch('');
                                        setShowSalesTaxMenu(false);
                                      }}
                                    >
                                      {displayName}
                                    </div>
                                  );
                                })}

                              {/* Create New Button */}
                              <div
                                className="dropdown-item"
                                style={{ color: '#099268', fontWeight: 600 }}
                                onMouseDown={(e) => e.preventDefault()}
                                onTouchStart={(e) => e.preventDefault()}
                                onClick={() => {
                                  navigate('/sales-taxes-templates/new');
                                  setShowSalesTaxMenu(false);
                                }}
                              >
                                + Create a new Template
                              </div>

                              <div
                                className="dropdown-item"
                                onMouseDown={(e) => e.preventDefault()}
                                onTouchStart={(e) => e.preventDefault()}
                                onClick={() => {
                                  setShowAdvancedSalesTaxSearch(true);
                                  setShowSalesTaxMenu(false);
                                }}
                              >
                                Advanced Search
                              </div>

                            </div>
                          )}
                        </div>
                      </div>

                      <div style={{ marginTop: 20 }}>
                        <label style={{ fontSize: 13, fontWeight: 600 }}>Sales Taxes and Charges</label>
                        <div style={{ overflow: 'visible', marginTop: 12, minHeight: '300px' }}>
                          <table className="data-table">
                            <thead>
                              <tr>
                                <th style={{ width: 30 }}>
                                  <input
                                    type="checkbox"
                                    checked={taxes.length > 0 && taxes.every(tax => tax.selected)}
                                    onChange={(e) => {
                                      const checked = e.target.checked;
                                      setTaxes(taxes.map(tax => ({ ...tax, selected: checked })));
                                    }}
                                  />
                                </th>
                                <th>#</th>
                                <th>Type</th>
                                <th>Account Head</th>
                                <th>Tax Rate (%)</th>
                                <th>Net Amount</th>
                                <th>Amount</th>
                                <th>Total</th>
                                <th style={{ width: 60 }}>Action</th>
                              </tr>
                            </thead>
                            <tbody>
                              {taxes.map((tax, idx) => (
                                <tr key={idx}>
                                  <td>
                                    <input
                                      type="checkbox"
                                      checked={tax.selected || false}
                                      onChange={(e) => {
                                        const newTaxes = [...taxes];
                                        newTaxes[idx].selected = e.target.checked;
                                        setTaxes(newTaxes);
                                      }}
                                    />
                                  </td>
                                  <td>{idx + 1}</td>
                                  <td>
                                    <select value={tax.type} onChange={(e) => handleTaxChange(idx, 'type', e.target.value)}>
                                      <option>Actual</option>
                                      <option>On Net Total</option>
                                    </select>
                                  </td>

                                  <td style={{ position: 'relative' }} onBlur={() => setTimeout(() => setActiveAccountIndex(null), 200)}>
                                    <input
                                      type="text"
                                      value={activeAccountIndex === idx ? accountSearch : tax.account_head || ''}
                                      onChange={(e) => {
                                        setAccountSearch(e.target.value);
                                        setActiveAccountIndex(idx);
                                      }}
                                      onFocus={() => {
                                        setActiveAccountIndex(idx);
                                        setAccountSearch('');
                                      }}
                                      placeholder="Search Account..."
                                      style={{ width: '100%', padding: '8px', borderRadius: 8, border: '1px solid #dee2e6' }}
                                    />

                                    {activeAccountIndex === idx && (
                                      <div className="custom-dropdown-menu" style={{ width: '250px', zIndex: 1050 }}>
                                        {accountsList
                                          .filter((acc) => {
                                            const searchName = acc.account_name || acc.name || '';
                                            return searchName.toLowerCase().includes(accountSearch.toLowerCase());
                                          })
                                          .map((acc) => {
                                            const displayName = acc.account_name || acc.name;
                                            return (
                                              <div
                                                key={acc.id}
                                                className="dropdown-item"
                                                onMouseDown={(e) => e.preventDefault()}
                                                onClick={() => {
                                                  handleTaxChange(idx, 'account_head', displayName);
                                                  setActiveAccountIndex(null);
                                                }}
                                              >
                                                {displayName}
                                              </div>
                                            );
                                          })}

                                        {/* Create New Account Button */}
                                        <div
                                          className="dropdown-item"
                                          style={{ color: '#099268', fontWeight: 600, borderTop: '1px solid #eee' }}
                                          onMouseDown={(e) => e.preventDefault()}
                                          onClick={() => {
                                            navigate('/accounts/new');
                                            setActiveAccountIndex(null);
                                          }}
                                        >
                                          + Create a new Account
                                        </div>

                                        {/* Advanced Search Button */}
                                        <div
                                          className="dropdown-item"
                                          onMouseDown={(e) => e.preventDefault()}
                                          onClick={() => {
                                            setShowAdvancedAccountSearch(true);
                                            setActiveAccountIndex(null);
                                          }}
                                        >
                                          🔍 Advanced Search
                                        </div>
                                      </div>
                                    )}
                                  </td>

                                  <td><input type="number" value={tax.tax_rate} onChange={(e) => handleTaxChange(idx, 'tax_rate', e.target.value)} /></td>
                                  <td><input type="text" readOnly value={tax.net_amount.toFixed(2)} /></td>
                                  <td><input type="text" readOnly value={tax.amount.toFixed(2)} /></td>
                                  <td><input type="text" readOnly value={tax.total.toFixed(2)} /></td>
                                  <td style={{ display: 'flex', gap: '10px', justifyContent: 'center', alignItems: 'center' }}>
                                    <span className="btn-icon text-danger" onClick={() => {
                                      const newTaxes = [...taxes];
                                      newTaxes.splice(idx, 1);
                                      setTaxes(newTaxes);
                                    }} style={{ cursor: 'pointer' }}>🗑️</span>
                                  </td>
                                </tr>
                              ))}
                              {taxes.length === 0 && (
                                <tr><td colSpan="9" style={{ textAlign: 'center', padding: 24 }}>No rows</td></tr>
                              )}
                            </tbody>
                          </table>
                        </div>
                        <button type="button" className="btn-light-sm" onClick={addTaxRow} style={{ marginTop: 12 }}>Add row</button>
                        {taxes.some(tax => tax.selected) && (
                          <button
                            type="button"
                            className="btn-light-sm"
                            style={{ backgroundColor: '#fff5f5', color: '#fa5252', border: '1px solid #ffa8a8', marginTop: 12, marginLeft: 12 }}
                            onClick={() => {
                              setTaxes(taxes.filter(tax => !tax.selected));
                            }}
                          >
                            Delete Selected
                          </button>
                        )}
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 24 }}>
                        <div style={{ width: '50%' }}>
                          <div className="form-group">
                            <label>Total Taxes and Charges (INR)</label>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                              <span>₹</span>
                              <input type="text" readOnly value={totals.total_taxes.toFixed(2)} />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>





                    {/* Totals Section */}
                    <div className="form-section-card">
                      <SectionHeader number={5} title="Totals" />
                      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <div style={{ width: '50%', display: 'flex', flexDirection: 'column', gap: 20 }}>
                          <div className="form-group">
                            <label>Grand Total (INR)</label>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                              <span>₹</span>
                              <input type="text" readOnly value={totals.grand_total.toFixed(2)} />
                            </div>
                          </div>
                          <div className="form-group" style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                            <input
                              type="checkbox"
                              name="disable_rounded_total"
                              checked={header.disable_rounded_total}
                              onChange={handleHeaderChange}
                              style={{ width: 18, height: 18 }}
                            />
                            <label style={{ margin: 0, textTransform: 'none', fontSize: 14 }}>Disable Rounded Total</label>
                          </div>
                          <div className="form-group">
                            <label>In Words (INR)</label>
                            <input type="text" readOnly value={totals.in_words} />
                          </div>
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {/* ========== ADDRESS TAB ========== */}
      {activeTab === 'Address' && (
        <>
          {/* Address Section */}
          <div className="form-section-card" style={{ minHeight: 'calc(100vh - 200px)' }}>
            <div className="section-title-wrapper">
              <div className="section-number">1</div>
              <h3 className="section-title">Dynamic Mapped Office Locations</h3>
            </div>

            <div className="search-field-control-container" style={{ marginBottom: '20px', position: 'relative' }}>
              <label className="search-box-label" style={{ fontSize: "13px", fontWeight: "400", color: "#475569", display: "block", marginBottom: "8px" }}>Select Address Link Entry Node (Type to search, or open options pool) *</label>
              <input
                type="text"
                className="search-as-you-type-input-box"
                placeholder="🔍 Search address title or city locations..."
                value={addressSearchQuery}
                onFocus={() => { setShowAddressDropdown(true); fetchAddresses(); }}
                onBlur={() => setTimeout(() => setShowAddressDropdown(false), 200)}
                onChange={(e) => setAddressSearchQuery(e.target.value)}
                style={{ width: "100%", height: "40px", padding: "0 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px" }}
              />

              {showAddressDropdown && (
                <div className="dropdown-options-floating-matrix-box" style={{ position: "absolute", top: "100%", left: 0, right: 0, marginTop: "4px", background: "#ffffff", border: "1px solid #cbd5e1", borderRadius: "8px", boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)", zIndex: 50, maxHeight: "250px", overflowY: "auto" }}>
                  {filteredSearchOptions.length > 0 ? (
                    filteredSearchOptions.map(mAddr => (
                      <div key={mAddr.id} className="dropdown-option-row-item" onMouseDown={(e) => { e.preventDefault(); selectExistingAddressRow(mAddr); }} style={{ padding: "10px 16px", cursor: "pointer", borderBottom: "1px solid #f1f5f9" }}>
                        <div className="title-bold" style={{ fontWeight: 600, fontSize: "13px", color: "#1e293b" }}>{mAddr.address_title}</div>
                        <div className="sub-details" style={{ fontSize: "12px", color: "#64748b", marginTop: "4px" }}>{mAddr.address_line1}, {mAddr.city}, {mAddr.country}</div>
                      </div>
                    ))
                  ) : (
                    <div className="no-records-matched-row" style={{ padding: "12px 16px", fontSize: "13px", color: "#64748b" }}>No matching records registered in data rows.</div>
                  )}
                  <div className="dropdown-action-option-footer-row" onMouseDown={(e) => { e.preventDefault(); launchDirectAddressCreationForm(); }} style={{ padding: "12px 16px", fontSize: "13px", fontWeight: 600, color: "#099268", cursor: "pointer", background: "#f8fafc", borderTop: "1px solid #e2e8f0" }}>
                    ➕  Create New Address Node Inline ➡️
                  </div>
                </div>
              )}
            </div>

            {addresses.length === 0 ? (
              <div className="workspace-empty-grid-notice" style={{ padding: "20px", background: "#f8fafc", border: "1px dashed #cbd5e1", borderRadius: "8px", textAlign: "center", fontSize: "13px", color: "#64748b" }}>
                No physical address nodes mapped to this quotation yet. Use the search input box above to generate records layout.
              </div>
            ) : (
              <div className="grid-layout-2-cols-fixed" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: '16px' }}>
                {addresses.map((addr, idx) => (
                  <div key={idx} className="sub-input-matrix-card clean-white-border" style={{ border: "1px solid #e2e8f0", borderRadius: "8px", overflow: "hidden" }}>
                    <div className="card-inner-removal-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 16px", background: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
                      <h4
                        className="card-index-header-title hover:text-blue-600 transition-colors"
                        style={{ margin: 0, fontSize: "13px", fontWeight: 600, color: "#0f172a", cursor: "pointer", textDecoration: "underline" }}
                        onClick={() => navigate(`/addresses/${addr.id || addr.address_id}`)}
                      >
                        Linked Corporate Address Card #{idx + 1}
                      </h4>
                      <button type="button" onClick={() => setAddresses(prev => prev.filter((_, i) => i !== idx))} className="btn-drop-card-cross" style={{ background: "none", border: "none", fontSize: "18px", color: "#94a3b8", cursor: "pointer", padding: "0 4px" }}>&times;</button>
                    </div>
                    <div className="address-linked-summary-preview-card" style={{ padding: "16px" }}>
                      <p style={{ margin: "0 0 8px 0", fontSize: "13px", color: "#334155" }}><strong>Title Identifier:</strong> {addr.address_title}</p>
                      <p style={{ margin: "0 0 16px 0", fontSize: "13px", color: "#334155" }}><strong>Mapped Site Target Location:</strong> {addr.city} ({addr.country})</p>
                      <p style={{ margin: "0 0 16px 0", fontSize: "13px", color: "#334155" }}><strong>Address Link Usage Role Type:</strong> {addr.address_type || "Office"}</p>
                      <div className="check-box-selections-row mt-3" style={{ display: "flex", gap: "16px", marginTop: "12px" }}>
                        <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "13px", color: "#334155", cursor: "pointer" }}>
                          <input type="checkbox" checked={addr.is_primary_address || false} onChange={(e) => updateAddressField(idx, 'is_primary_address', e.target.checked)} />
                          Primary Global Node
                        </label>
                        <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "13px", color: "#334155", cursor: "pointer" }}>
                          <input type="checkbox" checked={addr.is_shipping_address || false} onChange={(e) => updateAddressField(idx, 'is_shipping_address', e.target.checked)} />
                          Routing/Shipping Site
                        </label>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {/* ========== TERMS TAB ========== */}
                {activeTab === 'Terms' && (
                  <>
                    <div className="form-section-card">
                      <SectionHeader number={1} title="Payment Terms" />
                      <div className="two-column-grid">
                        <div className="form-group" style={{ position: 'relative' }} onBlur={() => setTimeout(() => setShowPaymentTermsMenu(false), 200)}>
                          <label>Payment Terms Template</label>
                          <input
                            type="text"
                            value={(showPaymentTermsMenu ? paymentTermsSearch : termsData.payment_terms_template) || ''}
                            onChange={(e) => {
                              setPaymentTermsSearch(e.target.value);
                              setShowPaymentTermsMenu(true);
                            }}
                            onFocus={() => setShowPaymentTermsMenu(true)}
                            placeholder="Search Template..."
                          />

                          {showPaymentTermsMenu && (
                            <div className="custom-dropdown-menu">
                              {paymentTermsTemplateList
                                .filter((pt) => {
                                  const searchName = pt.template_name || pt.name || '';
                                  return searchName.toLowerCase().includes(paymentTermsSearch.toLowerCase());
                                })
                                .map((pt) => {
                                  const displayName = pt.template_name || pt.name;
                                  return (
                                    <div
                                      key={pt.id}
                                      className="dropdown-item"
                                      onMouseDown={(e) => e.preventDefault()}
                                      onTouchStart={(e) => e.preventDefault()}
                                      onClick={() => {
                                        handleTermsChange({ target: { name: 'payment_terms_template', value: displayName } });
                                        applyPaymentTermsTemplate(displayName, paymentTermsTemplateList);
                                        setPaymentTermsSearch('');
                                        setShowPaymentTermsMenu(false);
                                      }}
                                    >
                                      {displayName}
                                    </div>
                                  );
                                })}

                              {/* Create New Button */}
                              <div
                                className="dropdown-item"
                                style={{ color: '#099268', fontWeight: 600 }}
                                onMouseDown={(e) => e.preventDefault()}
                                onTouchStart={(e) => e.preventDefault()}
                                onClick={() => {
                                  navigate('/create-payment-terms-template');
                                  setShowPaymentTermsMenu(false);
                                }}
                              >
                                + Create a new Template
                              </div>

                              {/* Advanced Search Button */}
                              <div
                                className="dropdown-item"
                                onMouseDown={(e) => e.preventDefault()}
                                onTouchStart={(e) => e.preventDefault()}
                                onClick={() => {
                                  setShowAdvancedPaymentTermsSearch(true);
                                  setShowPaymentTermsMenu(false);
                                }}
                              >
                                Advanced Search
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                      <div style={{ marginTop: 20 }}>
                        <label style={{ fontSize: 13, fontWeight: 600 }}>Payment Schedule</label>
                        <div style={{ overflow: 'visible', marginTop: 12, minHeight: '300px', paddingBottom: '100px' }}>
                          <table className="data-table">
                            <thead>
                              <tr>
                                <th><input type="checkbox" /></th>
                                <th>#</th>
                                <th>Payment Term</th>
                                <th>Description</th>
                                <th>Due Date *</th>
                                <th>Invoice Portion</th>
                                <th>Payment Amount *</th>
                                <th></th>
                              </tr>
                            </thead>
                            <tbody>
                              {paymentSchedules.map((sch, idx) => (
                                <tr key={idx}>
                                  <td><input type="checkbox" /></td>
                                  <td>{idx + 1}</td>

                                  <td style={{ position: 'relative' }} onBlur={() => setTimeout(() => setActivePaymentTermIndex(null), 200)}>
                                    <input
                                      type="text"
                                      value={activePaymentTermIndex === idx ? paymentTermSearch : sch.payment_term || ''}
                                      onChange={(e) => {
                                        setPaymentTermSearch(e.target.value);
                                        setActivePaymentTermIndex(idx);
                                      }}
                                      onFocus={() => {
                                        setActivePaymentTermIndex(idx);
                                        setPaymentTermSearch('');
                                      }}
                                      placeholder="Search Term..."
                                      style={{ width: '100%', padding: '8px', borderRadius: 8, border: '1px solid #dee2e6' }}
                                    />

                                    {activePaymentTermIndex === idx && (
                                      <div className="custom-dropdown-menu" style={{ width: '250px', zIndex: 1050 }}>
                                        {paymentTermsList
                                          .filter((pt) => {
                                            const searchName = pt.term_name || pt.name || '';
                                            return searchName.toLowerCase().includes(paymentTermSearch.toLowerCase());
                                          })
                                          .map((pt) => {
                                            const displayName = pt.term_name || pt.name;
                                            return (
                                              <div
                                                key={pt.id}
                                                className="dropdown-item"
                                                onMouseDown={(e) => e.preventDefault()}
                                                onClick={() => {
                                                  handlePaymentScheduleChange(idx, 'payment_term', displayName);
                                                  // Optionally: You can automatically fill description, portion etc. right here if you want
                                                  // handlePaymentScheduleChange(idx, 'description', pt.description);
                                                  // handlePaymentScheduleChange(idx, 'invoice_portion', pt.invoice_portion);
                                                  setActivePaymentTermIndex(null);
                                                }}
                                              >
                                                {displayName}
                                              </div>
                                            );
                                          })}

                                        {/* Create New Payment Term Button */}
                                        {/* Create New Payment Term Button */}
                                        <div
                                          className="dropdown-item"
                                          style={{ color: '#099268', fontWeight: 600, borderTop: '1px solid #eee' }}
                                          onMouseDown={(e) => e.preventDefault()}
                                          onClick={() => {
                                            setShowPaymentTermModal(true); // 👈 this is what was changed 
                                            setActivePaymentTermIndex(null);
                                          }}
                                        >
                                          + Create a new Payment Term
                                        </div>

                                        {/* Advanced Search Button */}
                                        <div
                                          className="dropdown-item"
                                          onMouseDown={(e) => e.preventDefault()}
                                          onClick={() => {
                                            setShowAdvancedPaymentTermSearch(true);
                                            setActivePaymentTermIndex(null);
                                          }}
                                        >
                                          🔍 Advanced Search
                                        </div>
                                      </div>
                                    )}
                                  </td>


                                  <td><input type="text" value={sch.description} onChange={(e) => handlePaymentScheduleChange(idx, 'description', e.target.value)} /></td>
                                  <td><input type="date" value={sch.due_date} onChange={(e) => handlePaymentScheduleChange(idx, 'due_date', e.target.value)} onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }} min={new Date().toISOString().split('T')[0]} /></td>
                                  <td><input type="text" value={sch.invoice_portion} onChange={(e) => handlePaymentScheduleChange(idx, 'invoice_portion', e.target.value)} /></td>
                                  <td><input type="number" value={sch.payment_amount} onChange={(e) => handlePaymentScheduleChange(idx, 'payment_amount', e.target.value)} /></td>
                                  <td className="btn-icon">✎</td>
                                </tr>
                              ))}
                              {paymentSchedules.length === 0 && <tr><td colSpan="8" style={{ textAlign: 'center', padding: 24 }}>No rows</td></tr>}
                            </tbody>
                          </table>
                        </div>
                        <button type="button" className="btn-light-sm" onClick={addPaymentRow} style={{ marginTop: 12 }}>Add row</button>
                      </div>
                    </div>

                    <div className="form-section-card">
                      <SectionHeader number={2} title="Terms and Conditions" />
                      <div className="two-column-grid">
                        <div className="form-group" style={{ position: 'relative' }} onBlur={() => setTimeout(() => setShowTermsMenu(false), 200)}>
                          <label>Terms</label>
                          <input
                            type="text"
                            value={(showTermsMenu ? termsSearch : termsData.terms) || ''}
                            onChange={(e) => {
                              setTermsSearch(e.target.value);
                              setShowTermsMenu(true);
                            }}
                            onFocus={() => setShowTermsMenu(true)}
                            placeholder="Search Terms..."
                          />
                          {showTermsMenu && (
                            <div className="custom-dropdown-menu">
                              {termsList
                                .filter((t) => {
                                  const searchName = t.title || '';
                                  return searchName.toLowerCase().includes(termsSearch.toLowerCase());
                                })
                                .map((t) => (
                                  <div
                                    key={t.id}
                                    className="dropdown-item"
                                    onMouseDown={(e) => e.preventDefault()}
                                    onClick={() => {
                                      handleTermsChange({ target: { name: 'terms', value: t.title } });
                                      handleTermsChange({ target: { name: 'term_details', value: t.terms_and_conditions } });
                                      setTermsSearch('');
                                      setShowTermsMenu(false);
                                    }}
                                  >
                                    {t.title}
                                  </div>
                                ))}
                              <div
                                className="dropdown-item"
                                style={{ color: '#099268', fontWeight: 600, borderTop: '1px solid #eee' }}
                                onMouseDown={(e) => e.preventDefault()}
                                onClick={() => {
                                  navigate('/terms/new');
                                  setShowTermsMenu(false);
                                }}
                              >
                                + Create new Terms
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="form-group">
                        <label>Term Details</label>
                        <textarea name="term_details" value={termsData.term_details} onChange={handleTermsChange} rows={6} />
                      </div>
                    </div>
                  </>
                )}

                {/* ========== MORE INFO TAB ========== */}
                {activeTab === 'More Info' && (
                  <>
                    <div className="form-section-card">
                      <SectionHeader number={1} title="Print Settings" />
                      <div className="two-column-grid">
                        <div className="form-group">
                          <label>Letter Head</label>
                          <input type="text" name="letter_head" value={moreInfoData.letter_head} onChange={handleMoreInfoChange} />
                        </div>
                        <div className="form-group">
                          <label>Print Heading</label>
                          <input type="text" name="print_heading" value={moreInfoData.print_heading} onChange={handleMoreInfoChange} />
                        </div>
                        <div className="form-group" style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                          <input
                            type="checkbox"
                            name="group_same_items"
                            checked={moreInfoData.group_same_items}
                            onChange={handleMoreInfoChange}
                            style={{ width: 18, height: 18 }}
                          />
                          <label style={{ margin: 0 }}>Group same items</label>
                        </div>
                        <div className="form-group">
                          <label>Print Language</label>
                          <input type="text" name="print_language" value={moreInfoData.print_language} onChange={handleMoreInfoChange} />
                        </div>
                      </div>
                    </div>

                    <div className="form-section-card">
                      <SectionHeader number={2} title="Lost Reasons & Competitors" />
                      <div className="two-column-grid">
                        <div className="form-group">
                          <label>Lost Reasons</label>
                          <textarea name="lost_reasons" value={moreInfoData.lost_reasons} onChange={handleMoreInfoChange} rows={2} />
                        </div>
                        <div className="form-group">
                          <label>Competitors</label>
                          <textarea name="competitors" value={moreInfoData.competitors} onChange={handleMoreInfoChange} rows={2} />
                        </div>
                      </div>
                    </div>

                    <div className="form-section-card">
                      <SectionHeader number={3} title="Additional Info" />
                      <div className="two-column-grid">
                        <div className="form-group">
                          <label>Status <span className="required-star">*</span></label>
                          <input type="text" name="status" value="Draft" readOnly style={{ background: '#f8fafc', color: '#64748b' }} />
                        </div>
                        <div className="form-group">
                          <label>Opportunity</label>
                          <input type="text" name="opportunity" value={moreInfoData.opportunity} onChange={handleMoreInfoChange} />
                        </div>
                        <div className="form-group">
                          <label>Territory</label>
                          <input type="text" name="territory" value={moreInfoData.territory} onChange={handleMoreInfoChange} />
                        </div>
                        <div className="form-group">
                          <label>Supplier Quotation</label>
                          <input type="text" name="supplier_quotation" value={moreInfoData.supplier_quotation} onChange={handleMoreInfoChange} />
                        </div>
                      </div>
                    </div>
                  </>
                )}

              </form>
            </div>
          </div>
        </div>
      </div>

      {/* Advanced Search Modals for Currency & Price List (unchanged functionality) */}
      {showAdvancedSearch && (
        <div className="modal-backdrop" style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: 'white', borderRadius: 24, width: 500, maxWidth: '90%', padding: 24 }}>
            <h3 style={{ marginBottom: 16 }}>Select Currency</h3>
            <input
              type="text"
              placeholder="Search..."
              value={modalSearchTerm}
              onChange={(e) => setModalSearchTerm(e.target.value)}
              style={{ width: '100%', padding: 10, marginBottom: 16, borderRadius: 12, border: '1px solid #dee2e6' }}
            />
            <div style={{ maxHeight: 300, overflowY: 'auto' }}>
              {currencyList
                .filter((c) => (c.currency_name || c.name || '').toLowerCase().includes(modalSearchTerm.toLowerCase()))
                .map((curr) => (
                  <div
                    key={curr.id}
                    style={{ padding: 10, cursor: 'pointer', borderBottom: '1px solid #eee' }}
                    onClick={() => {
                      handleHeaderChange({ target: { name: 'currency', value: curr.currency_name || curr.name } });
                      setShowAdvancedSearch(false);
                    }}
                  >
                    {curr.currency_name || curr.name}
                  </div>
                ))}
            </div>
            <div style={{ marginTop: 16, display: 'flex', justifyContent: 'flex-end' }}>
              <button className="btn-light-sm" onClick={() => setShowAdvancedSearch(false)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* 2. Price List Advanced Search Modal */}
      {showAdvancedPriceListSearch && (
        <div className="modal-backdrop" style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: 'white', borderRadius: 24, width: 500, maxWidth: '90%', padding: 24 }}>
            <h3 style={{ marginBottom: 16 }}>Select Price List</h3>
            <input
              type="text"
              placeholder="Search..."
              value={modalPriceListSearchTerm}
              onChange={(e) => setModalPriceListSearchTerm(e.target.value)}
              style={{ width: '100%', padding: 10, marginBottom: 16, borderRadius: 12, border: '1px solid #dee2e6' }}
            />
            <div style={{ maxHeight: 300, overflowY: 'auto' }}>
              {priceListOptions
                .filter((pl) => (pl.price_list_name || pl.name || '').toLowerCase().includes(modalPriceListSearchTerm.toLowerCase()))
                .map((pl) => (
                  <div
                    key={pl.id}
                    style={{ padding: 10, cursor: 'pointer', borderBottom: '1px solid #eee' }}
                    onClick={() => {
                      handleHeaderChange({ target: { name: 'price_list', value: pl.price_list_name || pl.name } });
                      setShowAdvancedPriceListSearch(false);
                    }}
                  >
                    {pl.price_list_name || pl.name}
                  </div>
                ))}
            </div>
            <div style={{ marginTop: 16, display: 'flex', justifyContent: 'flex-end' }}>
              <button className="btn-light-sm" onClick={() => setShowAdvancedPriceListSearch(false)}>Close</button>
            </div>
          </div>
        </div>
      )}
      {/* 🛑 VERY IMPORTANT: Notice the bracket above! It closes the Price List Modal completely BEFORE the Tax Modal starts 🛑 */}


      {/* 3. Tax Category Advanced Search Modal */}
      {showAdvancedTaxSearch && (
        <>
          <div className="modal-backdrop fade show" style={{ zIndex: 1040, backgroundColor: 'rgba(0,0,0,0.5)', position: 'fixed', inset: 0 }}></div>
          <div className="modal d-block" tabIndex="-1" style={{ zIndex: 1050, position: 'fixed', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div className="modal-dialog modal-dialog-centered" style={{ width: 500, maxWidth: '90%' }}>
              <div className="modal-content border-0 shadow-lg rounded-3" style={{ background: 'white' }}>
                <div className="modal-header bg-light border-bottom py-2" style={{ padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h6 className="modal-title fw-bold text-dark mb-0">Select Tax Category</h6>
                  <button type="button" className="btn-close shadow-none" style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer' }} onClick={() => setShowAdvancedTaxSearch(false)}>✕</button>
                </div>
                <div className="modal-body p-3" style={{ padding: '24px' }}>
                  <input
                    type="text"
                    className="form-control form-control-sm mb-3"
                    placeholder="Search..."
                    value={modalTaxSearchTerm}
                    onChange={(e) => setModalTaxSearchTerm(e.target.value)}
                    style={{ width: '100%', padding: '10px', marginBottom: '16px', borderRadius: '12px', border: '1px solid #dee2e6' }}
                  />
                  <div className="table-responsive border rounded-2" style={{ maxHeight: '300px', overflowY: 'auto' }}>
                    <table className="table table-hover table-borderless align-middle mb-0" style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <thead className="table-light text-secondary" style={{ fontSize: '12px', background: '#f8fafc' }}>
                        <tr>
                          <th className="ps-3" style={{ padding: '12px', textAlign: 'left' }}>Name</th>
                          <th className="text-end pe-3" style={{ padding: '12px', textAlign: 'right' }}>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {taxCategoryList
                          .filter(tc => (tc.tax_category_name || tc.name || tc.title || '').toLowerCase().includes(modalTaxSearchTerm.toLowerCase()))
                          .map((tc) => (
                            <tr key={tc.id} className="border-bottom" style={{ borderBottom: '1px solid #eee' }}>
                              <td className="ps-3" style={{ padding: '12px' }}>{tc.tax_category_name || tc.name || tc.title}</td>
                              <td className="text-end pe-3" style={{ padding: '12px', textAlign: 'right' }}>
                                <button className="btn btn-sm btn-light border" style={{ padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', background: 'white', border: '1px solid #dee2e6' }} onClick={() => {
                                  handleHeaderChange({ target: { name: 'tax_category', value: tc.tax_category_name || tc.name || tc.title } });
                                  setShowAdvancedTaxSearch(false);
                                  setModalTaxSearchTerm('');
                                }}>Select</button>
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}


      {/* 4. Sales Taxes Template Advanced Search Modal */}
      {showAdvancedSalesTaxSearch && (
        <>
          <div className="modal-backdrop fade show" style={{ zIndex: 1040, backgroundColor: 'rgba(0,0,0,0.5)', position: 'fixed', inset: 0 }}></div>
          <div className="modal d-block" tabIndex="-1" style={{ zIndex: 1050, position: 'fixed', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div className="modal-dialog modal-dialog-centered" style={{ width: 500, maxWidth: '90%' }}>
              <div className="modal-content border-0 shadow-lg rounded-3" style={{ background: 'white' }}>
                <div className="modal-header bg-light border-bottom py-2" style={{ padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h6 className="modal-title fw-bold text-dark mb-0">Select Sales Taxes Template</h6>
                  <button type="button" className="btn-close shadow-none" style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer' }} onClick={() => setShowAdvancedSalesTaxSearch(false)}>✕</button>
                </div>
                <div className="modal-body p-3" style={{ padding: '24px' }}>
                  <input
                    type="text"
                    className="form-control form-control-sm mb-3"
                    placeholder="Search Template..."
                    value={modalSalesTaxSearchTerm}
                    onChange={(e) => setModalSalesTaxSearchTerm(e.target.value)}
                    style={{ width: '100%', padding: '10px', marginBottom: '16px', borderRadius: '12px', border: '1px solid #dee2e6' }}
                  />
                  <div className="table-responsive border rounded-2" style={{ maxHeight: '300px', overflowY: 'auto' }}>
                    <table className="table table-hover table-borderless align-middle mb-0" style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <thead className="table-light text-secondary" style={{ fontSize: '12px', background: '#f8fafc' }}>
                        <tr>
                          <th className="ps-3" style={{ padding: '12px', textAlign: 'left' }}>Template Name</th>
                          <th className="text-end pe-3" style={{ padding: '12px', textAlign: 'right' }}>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {salesTaxTemplateList
                          .filter(st => (st.title || st.name || '').toLowerCase().includes(modalSalesTaxSearchTerm.toLowerCase()))
                          .map((st) => {
                            const displayName = st.title || st.name;
                            return (
                              <tr key={st.id} className="border-bottom" style={{ borderBottom: '1px solid #eee' }}>
                                <td className="ps-3" style={{ padding: '12px' }}>{displayName}</td>
                                <td className="text-end pe-3" style={{ padding: '12px', textAlign: 'right' }}>
                                  <button className="btn btn-sm btn-light border" style={{ padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', background: 'white', border: '1px solid #dee2e6' }} onClick={() => {
                                    handleHeaderChange({ target: { name: 'tax_template', value: displayName } });
                                    setShowAdvancedSalesTaxSearch(false);
                                    setModalSalesTaxSearchTerm('');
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

      {/* 5. Account Advanced Search Modal */}
      {showAdvancedAccountSearch && (
        <>
          <div className="modal-backdrop fade show" style={{ zIndex: 1040, backgroundColor: 'rgba(0,0,0,0.5)', position: 'fixed', inset: 0 }}></div>
          <div className="modal d-block" tabIndex="-1" style={{ zIndex: 1050, position: 'fixed', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div className="modal-dialog modal-dialog-centered" style={{ width: 500, maxWidth: '90%' }}>
              <div className="modal-content border-0 shadow-lg rounded-3" style={{ background: 'white' }}>
                <div className="modal-header bg-light border-bottom py-2" style={{ padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h6 className="modal-title fw-bold text-dark mb-0">Select Account</h6>
                  <button type="button" className="btn-close shadow-none" style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer' }} onClick={() => setShowAdvancedAccountSearch(false)}>✕</button>
                </div>
                <div className="modal-body p-3" style={{ padding: '24px' }}>
                  <input
                    type="text"
                    className="form-control form-control-sm mb-3"
                    placeholder="Search Account..."
                    value={modalAccountSearchTerm}
                    onChange={(e) => setModalAccountSearchTerm(e.target.value)}
                    style={{ width: '100%', padding: '10px', marginBottom: '16px', borderRadius: '12px', border: '1px solid #dee2e6' }}
                  />
                  <div className="table-responsive border rounded-2" style={{ maxHeight: '300px', overflowY: 'auto' }}>
                    <table className="table table-hover table-borderless align-middle mb-0" style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <thead className="table-light text-secondary" style={{ fontSize: '12px', background: '#f8fafc' }}>
                        <tr>
                          <th className="ps-3" style={{ padding: '12px', textAlign: 'left' }}>Account Name</th>
                          <th className="text-end pe-3" style={{ padding: '12px', textAlign: 'right' }}>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {accountsList
                          .filter(acc => (acc.account_name || acc.name || '').toLowerCase().includes(modalAccountSearchTerm.toLowerCase()))
                          .map((acc) => {
                            const displayName = acc.account_name || acc.name;
                            return (
                              <tr key={acc.id} className="border-bottom" style={{ borderBottom: '1px solid #eee' }}>
                                <td className="ps-3" style={{ padding: '12px' }}>{displayName}</td>
                                <td className="text-end pe-3" style={{ padding: '12px', textAlign: 'right' }}>
                                  <button className="btn btn-sm btn-light border" style={{ padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', background: 'white', border: '1px solid #dee2e6' }} onClick={() => {

                                    handleTaxChange(taxes.length - 1, 'account_head', displayName);
                                    setShowAdvancedAccountSearch(false);
                                    setModalAccountSearchTerm('');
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



      {/* Payment Terms Template Advanced Search Modal */}
      {showAdvancedPaymentTermsSearch && (
        <>
          <div className="modal-backdrop fade show" style={{ zIndex: 1040, backgroundColor: 'rgba(0,0,0,0.5)', position: 'fixed', inset: 0 }}></div>
          <div className="modal d-block" tabIndex="-1" style={{ zIndex: 1050, position: 'fixed', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div className="modal-dialog modal-dialog-centered" style={{ width: 500, maxWidth: '90%' }}>
              <div className="modal-content border-0 shadow-lg rounded-3" style={{ background: 'white' }}>
                <div className="modal-header bg-light border-bottom py-2" style={{ padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h6 className="modal-title fw-bold text-dark mb-0">Select Payment Terms Template</h6>
                  <button type="button" className="btn-close shadow-none" style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer' }} onClick={() => setShowAdvancedPaymentTermsSearch(false)}>✕</button>
                </div>
                <div className="modal-body p-3" style={{ padding: '24px' }}>
                  <input
                    type="text"
                    className="form-control form-control-sm mb-3"
                    placeholder="Search Template..."
                    value={modalPaymentTermsSearchTerm}
                    onChange={(e) => setModalPaymentTermsSearchTerm(e.target.value)}
                    style={{ width: '100%', padding: '10px', marginBottom: '16px', borderRadius: '12px', border: '1px solid #dee2e6' }}
                  />
                  <div className="table-responsive border rounded-2" style={{ maxHeight: '300px', overflowY: 'auto' }}>
                    <table className="table table-hover table-borderless align-middle mb-0" style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <thead className="table-light text-secondary" style={{ fontSize: '12px', background: '#f8fafc' }}>
                        <tr>
                          <th className="ps-3" style={{ padding: '12px', textAlign: 'left' }}>Template Name</th>
                          <th className="text-end pe-3" style={{ padding: '12px', textAlign: 'right' }}>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {paymentTermsTemplateList
                          .filter(pt => (pt.template_name || pt.name || '').toLowerCase().includes(modalPaymentTermsSearchTerm.toLowerCase()))
                          .map((pt) => {
                            const displayName = pt.template_name || pt.name;
                            return (
                              <tr key={pt.id} className="border-bottom" style={{ borderBottom: '1px solid #eee' }}>
                                <td className="ps-3" style={{ padding: '12px' }}>{displayName}</td>
                                <td className="text-end pe-3" style={{ padding: '12px', textAlign: 'right' }}>
                                  <button className="btn btn-sm btn-light border" style={{ padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', background: 'white', border: '1px solid #dee2e6' }} onClick={() => {
                                    handleTermsChange({ target: { name: 'payment_terms_template', value: displayName } });
                                    setShowAdvancedPaymentTermsSearch(false);
                                    setModalPaymentTermsSearchTerm('');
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


      {/* Payment Term (Table Row) Advanced Search Modal */}
      {showAdvancedPaymentTermSearch && (
        <>
          <div className="modal-backdrop fade show" style={{ zIndex: 1040, backgroundColor: 'rgba(0,0,0,0.5)', position: 'fixed', inset: 0 }}></div>
          <div className="modal d-block" tabIndex="-1" style={{ zIndex: 1050, position: 'fixed', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div className="modal-dialog modal-dialog-centered" style={{ width: 500, maxWidth: '90%' }}>
              <div className="modal-content border-0 shadow-lg rounded-3" style={{ background: 'white' }}>
                <div className="modal-header bg-light border-bottom py-2" style={{ padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h6 className="modal-title fw-bold text-dark mb-0">Select Payment Term</h6>
                  <button type="button" className="btn-close shadow-none" style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer' }} onClick={() => setShowAdvancedPaymentTermSearch(false)}>✕</button>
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

      {/* Item Row Detail Modal */}
      {editingItemIndex !== null && (
        <>
          <div className="modal-backdrop fade show" style={{ zIndex: 1040, backgroundColor: 'rgba(0,0,0,0.5)', position: 'fixed', inset: 0 }}></div>
          <div className="modal d-block" tabIndex="-1" style={{ zIndex: 1050, position: 'fixed', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div className="modal-dialog modal-dialog-centered" style={{ width: 1000, maxWidth: '95%' }}>
              <div className="modal-content border-0 shadow-lg rounded-3" style={{ background: 'white', padding: '28px' }}>
                <div className="modal-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #eee', paddingBottom: '16px', marginBottom: '24px' }}>
                  <h5 className="modal-title" style={{ fontWeight: 700, fontSize: '20px', color: '#0f172a', margin: 0 }}>Edit Item Row {editingItemIndex + 1}</h5>
                  <button type="button" className="close" onClick={() => setEditingItemIndex(null)} style={{ border: 'none', background: 'transparent', fontSize: '28px', color: '#64748b', cursor: 'pointer' }}>&times;</button>
                </div>
                <div className="modal-body" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px', maxHeight: '75vh', overflowY: 'auto' }}>

                  <div className="form-group" style={{ gridColumn: 'span 1' }}>
                    <label>Item Code</label>
                    <input type="text" readOnly value={items[editingItemIndex]?.item_code || ''} style={{ background: '#f1f3f5' }} />
                  </div>

                  <div className="form-group" style={{ gridColumn: 'span 2' }}>
                    <label>Item Name</label>
                    <input
                      type="text"
                      value={items[editingItemIndex]?.item_name || ''}
                      onChange={(e) => handleItemChange(editingItemIndex, 'item_name', e.target.value)}
                    />
                  </div>

                  <div className="form-group" style={{ gridColumn: 'span 1' }}>
                    <label>Quantity</label>
                    <input
                      type="number"
                      value={items[editingItemIndex]?.qty || 0}
                      onChange={(e) => handleItemChange(editingItemIndex, 'qty', e.target.value)}
                    />
                  </div>

                  <div className="form-group" style={{ gridColumn: 'span 1' }}>
                    <label>Rate</label>
                    <input
                      type="number"
                      value={items[editingItemIndex]?.rate || 0}
                      onChange={(e) => handleItemChange(editingItemIndex, 'rate', e.target.value)}
                    />
                  </div>

                  <div className="form-group" style={{ gridColumn: 'span 1' }}>
                    <label>Amount</label>
                    <input type="text" readOnly value={items[editingItemIndex]?.amount?.toFixed(2) || '0.00'} style={{ background: '#f1f3f5' }} />
                  </div>

                  <div className="form-group" style={{ gridColumn: 'span 1' }}>
                    <label>UOM</label>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <select
                        value={items[editingItemIndex]?.uom || ''}
                        onChange={(e) => handleItemChange(editingItemIndex, 'uom', e.target.value)}
                        style={{ flex: 1, padding: '8px', borderRadius: 8, border: '1px solid #dee2e6' }}
                      >
                        <option value="">Select UOM...</option>
                        {uomList.map(u => (
                          <option key={u.id} value={u.uom_name}>{u.uom_name}</option>
                        ))}
                      </select>
                      <button
                        type="button"
                        className="btn-light-sm"
                        onClick={() => setShowUomModal(true)}
                        style={{ padding: '8px 12px', fontSize: '16px', fontWeight: 'bold', color: '#099268' }}
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="form-group" style={{ gridColumn: 'span 1' }}>
                    <label>Stock UOM</label>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <select
                        value={items[editingItemIndex]?.stock_uom || ''}
                        onChange={(e) => handleItemChange(editingItemIndex, 'stock_uom', e.target.value)}
                        style={{ flex: 1, padding: '8px', borderRadius: 8, border: '1px solid #dee2e6' }}
                      >
                        <option value="">Select Stock UOM...</option>
                        {uomList.map(u => (
                          <option key={u.id} value={u.uom_name}>{u.uom_name}</option>
                        ))}
                      </select>
                      <button
                        type="button"
                        className="btn-light-sm"
                        onClick={() => setShowUomModal(true)}
                        style={{ padding: '8px 12px', fontSize: '16px', fontWeight: 'bold', color: '#099268' }}
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="form-group" style={{ gridColumn: 'span 1' }}>
                    <label>UOM Conversion Factor</label>
                    <input
                      type="number"
                      value={items[editingItemIndex]?.conversion_factor ?? 1.0}
                      onChange={(e) => handleItemChange(editingItemIndex, 'conversion_factor', parseFloat(e.target.value) || 1.0)}
                    />
                  </div>

                  <div className="form-group" style={{ gridColumn: 'span 2' }}>
                    <label>Warehouse</label>
                    <select
                      value={items[editingItemIndex]?.warehouse || ''}
                      onChange={(e) => handleItemChange(editingItemIndex, 'warehouse', e.target.value)}
                      style={{ width: '100%', padding: '8px', borderRadius: 8, border: '1px solid #dee2e6' }}
                    >
                      <option value="">Select Warehouse...</option>
                      {warehouseList.map(w => (
                        <option key={w.id} value={w.warehouse_name}>{w.warehouse_name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group" style={{ gridColumn: 'span 1' }}>
                    <label>Valuation Rate</label>
                    <input
                      type="number"
                      value={items[editingItemIndex]?.valuation_rate || 0}
                      onChange={(e) => handleItemChange(editingItemIndex, 'valuation_rate', parseFloat(e.target.value) || 0)}
                    />
                  </div>

                </div>
                <div className="modal-footer" style={{ borderTop: '1px solid #eee', paddingTop: '16px', marginTop: '20px', display: 'flex', justifyContent: 'flex-end' }}>
                  <button type="button" className="btn-light-sm" onClick={() => setEditingItemIndex(null)}>Close</button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}



      {showItemModal && (
        <ItemModal
          isOpen={showItemModal}
          onClose={() => {
            setShowItemModal(false);
            fetchItemMaster();
          }}
          onSubmit={(newItem) => {
            setShowItemModal(false);
            fetchItemMaster();
            // Automatically populate the row that triggered item creation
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

      {showAddressModal && (
        <div style={{ position: "fixed", inset: 0, zIndex: 99999 }}>
          <AddressModal
            isOpen={showAddressModal}
            onClose={() => setShowAddressModal(false)}
            onSubmit={(newAddress) => {
              if (newAddress) {
                setAddressOptions(prev => [...prev, newAddress]);
                selectExistingAddressRow(newAddress);
              }
              fetchAddresses();
              setShowAddressModal(false);
            }}
          />
        </div>
      )}

      {showCustomizeModal && (
        <CustomizeFormModal
          isOpen={showCustomizeModal}
          onClose={() => setShowCustomizeModal(false)}
          doctype="Quotation"
          defaultSections={QUOTATION_DEFAULT_SECTIONS}
          onSave={() => {
            // handle refresh or success toast if needed
          }}
        />
      )}

    </>
  );
};

export default CreateQuotation;