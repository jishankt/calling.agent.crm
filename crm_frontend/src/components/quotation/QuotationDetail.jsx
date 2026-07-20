import React, { useState, useEffect, useRef } from 'react';
import { API_BASE_URL, MEDIA_URL } from "../../config";
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import AccountModal from '../accounts/AccountModal';
import PaymentTermModal from '../modeOfPayment/PaymentTermModal';


import ItemModal from '../item/ItemModal';
import ItemTableModal from '../item/ItemTableModal';
import UOMModal from '../uom/UOMModal';
import { User, Paperclip, Tag, Share2, Plus, MoreHorizontal } from 'lucide-react';
import ShareModal from '../lead/ShareModal';
import AddToDoModal from '../lead/AddToDoModal';
import CustomizeFormModal from '../CustomizeFormModal';

const QuotationDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  // ---------- Tab State ----------
  const [activeTab, setActiveTab] = useState('Details');

  // ---------- Quotation To & Party ----------
  const [quotationTo, setQuotationTo] = useState('Customer');
  const [partyList, setPartyList] = useState([]);
  const [selectedParty, setSelectedParty] = useState('');
  const [showPartyMenu, setShowPartyMenu] = useState(false);
  const [partySearch, setPartySearch] = useState('');
  const [showCustomerModal, setShowCustomerModal] = useState(false);
  const [showLeadModal, setShowLeadModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showAddToDoModal, setShowAddToDoModal] = useState(false);
  const [attachments, setAttachments] = useState([]);
  const [showAttachments, setShowAttachments] = useState(false);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [showMoreOptions, setShowMoreOptions] = useState(false);
  const moreOptionsRef = React.useRef(null);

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
    status: 'Draft',
    docstatus: 0,
    amended_from: null,
  });

  const [isCurrencyOpen, setIsCurrencyOpen] = useState(true);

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

  const [isLoading, setIsLoading] = useState(true);

  // Helper to fetch display name of selected customer/lead
  const getSelectedPartyName = () => {
    const partyObj = partyList.find(p => String(p.id) === String(selectedParty));
    if (!partyObj) return selectedParty || '';
    return partyObj.customer_name || partyObj.full_name || (partyObj.first_name ? (partyObj.first_name + ' ' + (partyObj.last_name || '')) : '') || partyObj.lead_name || partyObj.name || selectedParty || '';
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

  // ---------- Fetch Existing Quotation Details ----------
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
        setHeader({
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
        });

        const partyType = data.quotation_to || 'Customer';
        setQuotationTo(partyType);
        setSelectedParty(data.customer || data.lead || '');

        // Fetch the correct party list immediately so getSelectedPartyName() works on first render
        const partyEndpoint = partyType === 'Customer' ? '/customers' : '/leads';
        axios.get(`${API_BASE_URL}${partyEndpoint}`, {
          headers: { Authorization: `Bearer ${token}` },
        }).then(r => {
            const list = r.data;
            setPartyList(list);
            
            const selectedId = data.customer || data.lead;
            if (selectedId && !list.find(p => String(p.id) === String(selectedId))) {
                axios.get(`${API_BASE_URL}${partyEndpoint}/${selectedId}`, {
                    headers: { Authorization: `Bearer ${token}` },
                }).then(specificPartyRes => {
                    setPartyList(prev => {
                        if (!prev.find(p => String(p.id) === String(specificPartyRes.data.id))) {
                            return [...prev, specificPartyRes.data];
                        }
                        return prev;
                    });
                }).catch(() => {});
            }
        }).catch(() => { });

        if (data.items && data.items.length > 0) setItems(data.items);
        if (data.taxes && data.taxes.length > 0) setTaxes(data.taxes);
        if (data.payment_schedules && data.payment_schedules.length > 0) setPaymentSchedules(data.payment_schedules);

        setTotals({
          total_qty: data.total_qty || 0,
          net_total: data.net_total || 0,
          total_taxes: data.total_taxes || 0,
          grand_total: data.grand_total || 0,
          in_words: data.in_words || '',
        });

        setTermsData({
          payment_terms_template: data.payment_terms_template || '',
          terms: data.terms || '',
          term_details: data.term_details || '',
        });

        // 5. Set More Info Data (Flattened data)
        setMoreInfoData({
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
          supplier_quotation: data.supplier_quotation || '',
        });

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
      const token = localStorage.getItem('access_token');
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
      const response = await axios.get(`${API_BASE_URL}/accounts/`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAccountsList(response.data);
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
      const token = localStorage.getItem('access_token');
      const endpoint = type === 'Customer' ? '/customers' : '/leads';
      const response = await axios.get(`${API_BASE_URL}${endpoint}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const list = response.data;
      setPartyList(list);
      
      if (selectedParty && !list.find(p => String(p.id) === String(selectedParty))) {
          axios.get(`${API_BASE_URL}${endpoint}/${selectedParty}`, {
              headers: { Authorization: `Bearer ${token}` },
          }).then(specificPartyRes => {
              setPartyList(prev => {
                  if (!prev.find(p => String(p.id) === String(specificPartyRes.data.id))) {
                      return [...prev, specificPartyRes.data];
                  }
                  return prev;
              });
          }).catch(() => {});
      }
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
      setPriceListOptions(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('Error fetching price lists:', error);
      setPriceListOptions([]);
    }
  };

  const fetchTaxCategories = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await axios.get(`${API_BASE_URL}/tax-categories/`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setTaxCategoryList(response.data);
    } catch (error) {
      console.error("Error fetching tax categories:", error);
    }
  };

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
        headers: { 'Authorization': `Bearer ${token}` }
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
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setWarehouseList(response.data);
    } catch (error) {
      console.error('Error fetching warehouses:', error);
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

  useEffect(() => {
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

          // ── LEAD / OPPORTUNITY PREFILL: use generic address pool ──
          const addrRes = await axios.get(`${API_BASE_URL}/addresses?limit=500`, { headers: { Authorization: `Bearer ${token}` } });
          const allAddrs = Array.isArray(addrRes.data) ? addrRes.data : (addrRes.data.data || []);
          const partyObj = partyList.find(p => String(p.id) === String(selectedParty));
          const partyName = partyObj ? (partyObj.customer_name || partyObj.full_name || (partyObj.first_name ? (partyObj.first_name + ' ' + (partyObj.last_name || '')) : '') || partyObj.lead_name || partyObj.name || '') : '';
          const partyObjNameStr = partyObj ? partyObj.name : ''; // e.g. CUST-2026-00005
          const partyObjCustomerNameStr = partyObj ? (partyObj.customer_name || partyObj.lead_name || partyObj.full_name) : ''; // e.g. customer5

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
              const oppId = String(moreInfoData?.opportunity || "").toLowerCase();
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
                (oppId && lDoctype === "opportunity" && (lName === oppId || lTitle === oppId)) ||
                (lDoctype === qTo && (
                  (pId && (lName === pId || lTitle === pId)) ||
                  (pNameStr && (lName === pNameStr || lTitle === pNameStr)) ||
                  (pObjNameStr && (lName === pObjNameStr || lTitle === pObjNameStr)) ||
                  (pObjCustStr && (lName === pObjCustStr || lTitle === pObjCustStr))
                )) ||
                (lDoctype === "lead" && qTo === "customer" && (
                  (pId && (lName === pId || lTitle === pId)) ||
                  (pNameStr && (lName === pNameStr || lTitle === pNameStr))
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
  const handleHeaderChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setHeader({ ...header, [e.target.name]: value });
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
      { type: 'Actual', account_head: '', tax_rate: 0, net_amount: totals.net_total, amount: 0, total: 0 },
    ]);
  const addPaymentRow = () =>
    setPaymentSchedules([
      ...paymentSchedules,
      { payment_term: '', description: '', due_date: '', invoice_portion: '', payment_amount: 0 },
    ]);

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

  // ---------- Submit Update Function ----------
  const handleUpdate = async (e) => {
    e.preventDefault();
    const cleanedItems = items.map(({ selected, ...rest }) => rest);
    const cleanedTaxes = taxes.map(({ selected, ...rest }) => rest);
    const cleanedPaymentSchedules = paymentSchedules.map(({ selected, ...rest }) => {
      if (rest.due_date === "") rest.due_date = null;
      return rest;
    });
    const finalHeader = { ...header };
    if (finalHeader.valid_till === "") finalHeader.valid_till = null;
    if (finalHeader.date === "") finalHeader.date = null;

    const finalData = { ...finalHeader, items: cleanedItems, taxes: cleanedTaxes, totals, termsData, paymentSchedules: cleanedPaymentSchedules, moreInfoData, customer: selectedParty, addresses: addresses };
    try {
      const token = localStorage.getItem('access_token');
      await axios.put(`${API_BASE_URL}/quotations/${id}`, finalData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert(`Success! Quotation updated.`);
      setSavedHash(currentHash);
    } catch (error) {
      console.error('Error updating quotation:', error.response?.data || error);
      alert('Failed to update quotation. Check console.');
    }
  };

  const handleAction = async (actionType) => {
    const confirmMsg = {
      'submit': 'Are you sure you want to submit this quotation? It will become read-only.',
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
      alert(`Failed to ${actionType} quotation. Check console.`);
    }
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
      alert("Failed to delete quotation. Check console.");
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

  // ---------- Styling ----------
  const styles = `
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600;700&display=swap');

    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { background: #f4f5fa; font-family: 'DM Sans', sans-serif; }
    .quotation-container { background: #f4f5fa; min-height: 100vh; padding: 32px 40px; }
    .quotation-main-card { background: #ffffff; border-radius: 24px; box-shadow: 0 20px 35px -8px rgba(0, 0, 0, 0.05); overflow: hidden; display: flex; flex-direction: column; width: 100%; }
    .quotation-header { padding: 20px 32px; border-bottom: 1px solid #e9ecf2; display: flex; align-items: center; gap: 16px; background: #ffffff; }
    .quotation-icon { width: 36px; height: 36px; background: #099268; border-radius: 10px; display: flex; align-items: center; justify-content: center; }
    .quotation-title { font-family: 'Sora', sans-serif; font-size: 24px; font-weight: 700; color: #0f172a; margin: 0; display: flex; align-items: center; gap: 8px; }
    .quotation-subtitle { font-size: 12px; color: #64748b; font-weight: 400; }
    .sidebar-tab-list { display: flex; flex-direction: column; gap: 4px; padding: 0 16px; margin-top: 16px; list-style: none; }
    .sidebar-tab-item { font-size: 14px; font-weight: 500; padding: 12px 16px; cursor: pointer; color: #64748b; border-radius: 8px; transition: all 0.2s; display: flex; align-items: center; }
    .sidebar-tab-item:hover { background: #f8fafc; color: #1e293b; }
    .sidebar-tab-item.active { background: #e6f4ea; color: #099268; }
    .quotation-body { padding: 32px; overflow-y: auto; max-height: calc(100vh - 120px); }
    .form-section-card { background: #ffffff; border: 1px solid #e9ecf2; border-radius: 20px; padding: 28px; margin-bottom: 28px; box-shadow: 0 6px 14px rgba(0, 0, 0, 0.02); position: relative; }
    .form-section-card:focus-within { z-index: 10; }
    .section-title-wrapper { display: flex; align-items: center; gap: 12px; margin-bottom: 24px; padding-bottom: 12px; border-bottom: 1px solid #f1f5f9; }
    .section-number { background: #099268; color: white; width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 700; font-family: 'Sora', sans-serif; }
    .section-title { font-family: 'Sora', sans-serif; font-size: 18px; font-weight: 600; color: #0f172a; margin: 0; }
    .two-column-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px 28px; }
    .form-group { display: flex; flex-direction: column; gap: 8px; }
    .form-group label { font-size: 14px; font-weight: 500; color: #475569; display: flex; align-items: center; gap: 6px; }
    .required-star { color: #ef4444; font-size: 14px; }
    .form-group input, .form-group select, .form-group textarea { height: 44px; padding: 0 16px; border: 1.5px solid #dee2e6; border-radius: 12px; font-size: 14px; font-family: 'DM Sans', sans-serif; color: #1e293b; background: #ffffff; transition: all 0.2s; outline: none; width: 100%; }
    .form-group textarea { height: auto; padding: 12px 16px; resize: vertical; }
    .form-group input:focus, .form-group select:focus, .form-group textarea:focus { border-color: #099268; box-shadow: 0 0 0 3px rgba(9, 146, 104, 0.1); }
    .payment-sch-input {
      width: 100%;
      padding: 8px 12px;
      border: 1.5px solid #dee2e6;
      border-radius: 8px;
      font-size: 13px;
      background: #ffffff;
      outline: none;
      transition: all 0.2s;
      height: 38px;
      box-sizing: border-box;
    }
    .payment-sch-input:focus {
      border-color: #099268;
      box-shadow: 0 0 0 3px rgba(9, 146, 104, 0.1);
    }
    input.payment-sch-date-input::-webkit-calendar-picker-indicator {
      display: none;
      -webkit-appearance: none;
      margin: 0;
    }
    input.payment-sch-date-input.date-empty::-webkit-datetime-edit {
      color: transparent;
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

    /* Modern Tables Unique Design */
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
    .btn-icon { background: none; border: none; cursor: pointer; font-size: 18px; color: #64748b; }
    .btn-light-sm { background: #ffffff; border: 1px solid #cbd5e1; border-radius: 10px; padding: 8px 16px; font-size: 14px; font-weight: 600; cursor: pointer; transition: 0.2s; }
    .btn-light-sm:hover { background: #f8fafc; border-color: #94a3b8; }
    .btn-success { background: #099268; border: none; border-radius: 12px; padding: 10px 24px; font-size: 14px; font-weight: 600; color: white; cursor: pointer; font-family: 'Sora', sans-serif; box-shadow: 0 2px 6px rgba(9, 146, 104, 0.2); }
    .custom-dropdown-menu { position: absolute; top: 100%; left: 0; background: white; border: 1px solid #dee2e6; border-radius: 14px; box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1); z-index: 100; max-height: 280px; overflow-y: auto; width: 100%; margin-top: 4px; }
    .dropdown-item { padding: 10px 16px; cursor: pointer; font-size: 14px; font-weight: 500; }
    .dropdown-item:hover { background: #f8fafc; }
    .action-bar { display: flex; justify-content: flex-end; align-items: center; gap: 16px; margin-top: 32px; padding-top: 24px; border-top: 1px solid #e9ecf2; }
    .required-hint { font-size: 12px; color: #64748b; margin-right: auto; }
    @media (max-width: 768px) { .two-column-grid { grid-template-columns: 1fr; } .quotation-container { padding: 16px; } }
  `;

  const SectionHeader = ({ number, title }) => (
    <div className="section-title-wrapper">
      <div className="section-number">{number}</div>
      <h3 className="section-title">{title}</h3>
    </div>
  );

  if (isLoading) return <div style={{ padding: '40px', textAlign: 'center' }}>Loading Quotation Details...</div>;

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
                <div style={{ fontSize: '16px', fontWeight: '700', color: '#1e293b' }}>{header.series}</div>
                <div style={{ fontSize: '13px', color: '#64748b', marginTop: '4px' }}>{header.status}</div>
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

            <div className="meta-items" style={{ padding: '16px 0', flex: 1 }}>
              <div className="meta-row" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 24px', cursor: 'pointer' }} onClick={() => setShowAddToDoModal(true)}>
                <div className="meta-row-left" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <User size={18} />
                  <span style={{ fontSize: '14px', fontWeight: '500' }}>Assigned To</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '12px', color: '#64748b' }}>
                    Unassigned
                  </span>
                  <button type="button" className="meta-add" onClick={(e) => { e.stopPropagation(); setShowAddToDoModal(true); }} style={{ background: '#f1f5f9', border: 'none', width: '28px', height: '28px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b' }}>
                    <Plus size={16} />
                  </button>
                </div>
              </div>

              <div className="meta-row" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 24px', cursor: 'pointer' }} onClick={() => setShowAttachments(!showAttachments)}>
                <div className="meta-row-left" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <Paperclip size={18} />
                  <span style={{ fontSize: '14px', fontWeight: '500' }}>Attachments {attachments.length > 0 && `(${attachments.length})`}</span>
                </div>
                <button type="button" className="meta-add" onClick={(e) => { e.stopPropagation(); document.getElementById('global-quotation-upload').click(); }} style={{ background: '#f1f5f9', border: 'none', width: '28px', height: '28px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b' }}>
                  <Plus size={16} />
                </button>
              </div>
              {showAttachments && attachments.length > 0 && (
                <div style={{ padding: '0 24px 12px 24px' }}>
                  {attachments.map((att) => (
                    <div key={att.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px', background: '#f8fafc', borderRadius: '8px', marginBottom: '8px' }}>
                      <a href={`${MEDIA_URL}${att.file_path.startsWith('/') ? att.file_path.slice(1) : att.file_path}`} target="_blank" rel="noopener noreferrer" style={{ fontSize: '12px', color: '#0f172a', textDecoration: 'none', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '150px' }}>
                        {att.file_name}
                      </a>
                      <button type="button" onClick={() => handleDeleteAttachment(att.id)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '16px', lineHeight: '1' }}>&times;</button>
                    </div>
                  ))}
                </div>
              )}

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
                  <span style={{ fontSize: '14px', fontWeight: '500' }}>Shared With</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div className="avatar-group" style={{ display: 'flex' }}>
                    <div className="avatar-sm" style={{ width: '24px', height: '24px', borderRadius: '50%', background: '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', fontWeight: '600', color: '#475569', border: '2px solid white' }}>
                      ME
                    </div>
                  </div>
                </div>
              </div>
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
                  Quotation Details: {header.series}
                  {header.docstatus === 1 && <span style={{ marginLeft: 8, padding: '4px 8px', borderRadius: 4, background: '#e0f2fe', color: '#0284c7', fontSize: 12 }}>Submitted</span>}
                  {header.docstatus === 2 && <span style={{ marginLeft: 8, padding: '4px 8px', borderRadius: 4, background: '#fee2e2', color: '#dc2626', fontSize: 12 }}>Cancelled</span>}
                  {header.status === 'Lost' && <span style={{ marginLeft: 8, padding: '4px 8px', borderRadius: 4, background: '#f3f4f6', color: '#4b5563', fontSize: 12 }}>Lost</span>}
                  {header.amended_from && <span style={{ marginLeft: 8, padding: '4px 8px', borderRadius: 4, background: '#fef3c7', color: '#d97706', fontSize: 12 }}>Amended</span>}
                  <span className="quotation-subtitle">· View and Edit details</span>
                </div>
              </div>
              <div style={{ marginLeft: 'auto', display: 'flex', gap: 12, alignItems: 'center' }}>
                {header.docstatus === 1 && (
                  <div style={{ position: 'relative' }}>
                    <button
                    type="button"
                    className="btn-success"
                    style={{ background: '#099268', display: 'flex', alignItems: 'center', gap: '8px', padding: '0 16px', height: '36px' }}
                    onClick={(e) => {
                      const dropdown = e.currentTarget.nextElementSibling;
                      dropdown.style.display = dropdown.style.display === 'none' ? 'block' : 'none';
                    }}
                    onBlur={(e) => {
                      const dropdown = e.currentTarget.nextElementSibling;
                      setTimeout(() => { if (dropdown) dropdown.style.display = 'none'; }, 200);
                    }}
                  >
                    Create
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="6 9 12 15 18 9"></polyline></svg>
                  </button>
                  <div style={{ display: 'none', position: 'absolute', top: '100%', right: 0, background: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', minWidth: '150px', zIndex: 100, marginTop: '8px' }}>
                    <div
                      style={{ padding: '10px 16px', fontSize: '14px', fontWeight: '500', color: '#334155', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                      onMouseDown={() => {
                        if (header.quotation_to === 'Lead') {
                          setShowLeadAlert(true);
                          return;
                        }
                        const partyObj = partyList.find(p => String(p.id) === String(header.customer));
                        const partyName = partyObj ? (partyObj.customer_name || partyObj.full_name || partyObj.name || header.customer) : header.customer;

                        sessionStorage.setItem('soPrefillData', JSON.stringify({
                          customer: header.quotation_to === 'Customer' ? partyName : "",
                          currency: header.currency,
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
                        }));
                        navigate('/sales-orders/new');
                      }}
                      onMouseEnter={(e) => e.target.style.backgroundColor = '#f8fafc'}
                      onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
                    >
                      Sales Order
                    </div>
                  </div>
                </div>
              )}

                {header.docstatus === 0 ? (
                  isDirty ? (
                    <button type="submit" form="quotationForm" className="btn-success">Save</button>
                  ) : (
                    <button type="button" className="btn-success" style={{ background: '#0284c7' }} onClick={() => handleAction('submit')}>Submit</button>
                  )
                ) : header.docstatus === 1 && header.status !== 'Lost' ? (
                  <>
                    <button type="button" className="btn-light-sm" style={{ color: '#4b5563', borderColor: '#d1d5db' }} onClick={() => setShowLostModal(true)}>Mark as Lost</button>
                    <button type="button" className="btn-success" style={{ background: '#dc2626' }} onClick={() => handleAction('cancel')}>Cancel Document</button>
                  </>
                ) : header.docstatus === 2 ? (
                  <button type="button" className="btn-success" style={{ background: '#d97706' }} onClick={() => handleAction('amend')}>Amend</button>
                ) : null}

                {/* More Options Button */}
                <div style={{ position: 'relative' }} ref={moreOptionsRef}>
                  <button
                    type="button"
                    className="btn-light-sm"
                    style={{ padding: '0 12px', height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b' }}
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
                      {header.docstatus === 1 && header.status !== 'Lost' && (
                        <div
                          style={{ padding: '10px 16px', fontSize: '14px', fontWeight: '500', color: '#dc2626', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', borderTop: '1px solid #f1f5f9' }}
                          onClick={() => { setShowMoreOptions(false); handleAction('cancel'); }}
                          onMouseEnter={(e) => e.target.style.backgroundColor = '#fef2f2'}
                          onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
                        >
                          Cancel Document
                        </div>
                      )}
                      <div
                        style={{ padding: '10px 16px', fontSize: '14px', fontWeight: '500', color: '#ef4444', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', borderTop: '1px solid #f1f5f9' }}
                        onClick={() => { setShowMoreOptions(false); handleDeleteQuotation(); }}
                        onMouseEnter={(e) => e.target.style.backgroundColor = '#fef2f2'}
                        onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
                      >
                        Delete
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Tabs moved to sidebar */}

            {/* Body Forms */}
            <div className="quotation-body">
              <form id="quotationForm" onSubmit={(e) => { e.preventDefault(); handleUpdate(e); }}>
                <fieldset disabled={header.docstatus > 0} style={{ border: 'none', padding: 0, margin: 0 }}>
                  {/* ========== DETAILS TAB ========== */}
                  {activeTab === 'Details' && (
                    <>
                      <div className="form-section-card">
                        <SectionHeader number={1} title="Main Information" />
                        <div className="two-column-grid">
                          <div className="form-group">
                            <label>Naming Series <span className="required-star">*</span></label>
                            <input type="text" value={header.series} readOnly style={{ background: '#f8fafc', color: '#64748b', cursor: 'not-allowed' }} title="Auto-generated quotation ID" />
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
                                userSwitchedPartyType.current = true;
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
                                      };
                                      sessionStorage.setItem(`quotationDetailFormState_${id}`, JSON.stringify(state));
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
                            <input type="date" name="date" value={header.date} onChange={handleHeaderChange} onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }} />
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



                      {/* Currency & Price List Section */}
                      <div className="form-section-card">
                        <div
                          style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', marginBottom: isCurrencyOpen ? 20 : 0 }}
                          onClick={() => setIsCurrencyOpen(!isCurrencyOpen)}
                        >
                          <div className="section-title-wrapper" style={{ marginBottom: 0, borderBottom: 'none' }}>
                            <div className="section-number">2</div>
                            <h3 className="section-title">Currency and Price List</h3>
                          </div>
                          <span>{isCurrencyOpen ? '▲' : '▼'}</span>
                        </div>

                        {isCurrencyOpen && (
                          <div className="two-column-grid">
                            <div className="form-group" style={{ position: 'relative' }}>
                              <label>Currency <span className="required-star">*</span></label>
                              <input
                                type="text"
                                value={(showCurrencyMenu ? currencySearch : header.currency) || ''}
                                onChange={(e) => { setCurrencySearch(e.target.value); setShowCurrencyMenu(true); }}
                                onFocus={() => setShowCurrencyMenu(true)}
                                placeholder="Search Currency..."
                              />
                              {showCurrencyMenu && (
                                <div className="custom-dropdown-menu">
                                  {currencyList
                                    .filter((c) => (c.currency_name || c.name || '').toLowerCase().includes(currencySearch.toLowerCase()))
                                    .map((curr) => (
                                      <div key={curr.id} className="dropdown-item" onClick={() => {
                                        handleHeaderChange({ target: { name: 'currency', value: curr.currency_name || curr.name } });
                                        setCurrencySearch(''); setShowCurrencyMenu(false);
                                      }}>
                                        {curr.currency_name || curr.name}
                                      </div>
                                    ))}
                                  <div className="dropdown-item" style={{ color: '#099268', fontWeight: 600 }} onClick={() => navigate('/currencies/new')}>+ Create a new Currency</div>
                                  <div className="dropdown-item" onClick={() => { setShowAdvancedSearch(true); setShowCurrencyMenu(false); }}>Advanced Search</div>
                                </div>
                              )}
                            </div>

                            <div className="form-group" style={{ position: 'relative' }}>
                              <label>Price List <span className="required-star">*</span></label>
                              <input
                                type="text"
                                value={(showPriceListMenu ? priceListSearch : header.price_list) || ''}
                                onChange={(e) => { setPriceListSearch(e.target.value); setShowPriceListMenu(true); }}
                                onFocus={() => setShowPriceListMenu(true)}
                                placeholder="Search Price List..."
                              />
                              {showPriceListMenu && (
                                <div className="custom-dropdown-menu">
                                  {priceListOptions
                                    .filter((pl) => (pl.price_list_name || pl.name || '').toLowerCase().includes(priceListSearch.toLowerCase()))
                                    .map((pl) => (
                                      <div key={pl.id} className="dropdown-item" onClick={() => {
                                        handleHeaderChange({ target: { name: 'price_list', value: pl.price_list_name || pl.name } });
                                        setPriceListSearch(''); setShowPriceListMenu(false);
                                      }}>
                                        {pl.price_list_name || pl.name}
                                      </div>
                                    ))}
                                  <div className="dropdown-item" style={{ color: '#099268', fontWeight: 600 }} onClick={() => navigate('/price-lists/new')}>+ Create a new Price List</div>
                                  <div className="dropdown-item" onClick={() => { setShowAdvancedPriceListSearch(true); setShowPriceListMenu(false); }}>Advanced Search</div>
                                </div>
                              )}
                            </div>

                            <div className="form-group">
                              <label>Exchange Rate <span className="required-star">*</span></label>
                              <input type="number" name="exchange_rate" value={header.exchange_rate || ''} onChange={handleHeaderChange} step="any" />
                            </div>

                            <div className="form-group" style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: '28px' }}>
                              <input type="checkbox" name="ignore_pricing_rule" checked={header.ignore_pricing_rule || false} onChange={handleHeaderChange} style={{ width: 18, height: 18 }} />
                              <label style={{ margin: 0, textTransform: 'none', fontSize: 14 }}>Ignore Pricing Rule</label>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Items Section */}
                      <div className="form-section-card">
                        <SectionHeader number={3} title="Items" />
                        <div style={{ overflow: 'visible' }}>
                          <table className="data-table">
                            <thead>
                              <tr>
                                <th style={{ width: 30 }}>
                                  <input
                                    type="checkbox"
                                    checked={items.length > 0 && items.every(item => item.selected)}
                                    onChange={(e) => {
                                      const checked = e.target.checked;
                                      setItems(items.map(item => ({ ...item, selected: checked })));
                                    }}
                                  />
                                </th>
                                <th style={{ width: 35 }}>#</th>
                                <th>Item Code</th>
                                {columnVisibility.item_name && <th>Item Name</th>}
                                {columnVisibility.uom && <th>UOM</th>}
                                {columnVisibility.stock_uom && <th>Stock UOM</th>}
                                {columnVisibility.conversion_factor && <th>Conversion Factor</th>}
                                {columnVisibility.warehouse && <th>Warehouse</th>}
                                {columnVisibility.valuation_rate && <th>Valuation Rate</th>}
                                <th style={{ width: 120 }}>Qty *</th>
                                <th style={{ width: 150 }}>Rate (INR)</th>
                                <th style={{ width: 150 }}>Amount (INR)</th>
                                <th style={{ width: 60 }}>Action</th>
                              </tr>
                            </thead>
                            <tbody>
                              {items.map((item, idx) => (
                                <tr key={idx}>
                                  <td>
                                    <input
                                      type="checkbox"
                                      checked={item.selected || false}
                                      onChange={(e) => {
                                        const newItems = [...items];
                                        newItems[idx].selected = e.target.checked;
                                        setItems(newItems);
                                      }}
                                    />
                                  </td>
                                  <td>{idx + 1}</td>
                                  <td>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                      <div style={{ position: 'relative', flex: 1 }} onBlur={() => setTimeout(() => setActiveItemDropdownIndex(null), 250)}>
                                        <input
                                          type="text"
                                          value={activeItemDropdownIndex === idx ? itemSearchText : item.item_code}
                                          onChange={(e) => {
                                            setItemSearchText(e.target.value);
                                            setActiveItemDropdownIndex(idx);
                                            handleItemChange(idx, 'item_code', e.target.value);
                                          }}
                                          onFocus={() => {
                                            setItemSearchText(item.item_code || '');
                                            setActiveItemDropdownIndex(idx);
                                          }}
                                          placeholder="Search/Type Item..."
                                          style={{ width: '100%', border: 'none', background: 'transparent', padding: '8px 0' }}
                                        />
                                        {activeItemDropdownIndex === idx && (
                                          <div className="custom-dropdown-menu" style={{ display: 'block', position: 'absolute', top: '100%', left: 0, zIndex: 1000, background: 'white', border: '1px solid #ccc', width: '300px', maxHeight: '200px', overflowY: 'auto', boxShadow: '0 4px 8px rgba(0,0,0,0.1)' }}>
                                            {itemMasterList
                                              .filter(im =>
                                                (im.item_code || '').toLowerCase().includes(itemSearchText.toLowerCase()) ||
                                                (im.item_name || '').toLowerCase().includes(itemSearchText.toLowerCase())
                                              )
                                              .slice(0, 50)
                                              .map(im => (
                                                <div
                                                  key={im.item_code}
                                                  className="dropdown-item"
                                                  onMouseDown={(e) => e.preventDefault()}
                                                  onClick={() => {
                                                    const updatedItems = [...items];
                                                    updatedItems[idx].item_code = im.item_code;
                                                    updatedItems[idx].item_name = im.item_name || '';
                                                    updatedItems[idx].stock_uom = im.stock_uom_name || '';
                                                    updatedItems[idx].uom = im.sales_uom_name || im.stock_uom_name || '';
                                                    updatedItems[idx].valuation_rate = im.valuation_rate || 0;
                                                    updatedItems[idx].warehouse = im.default_warehouse_name || '';
                                                    updatedItems[idx].rate = im.standard_rate || 0;
                                                    updatedItems[idx].conversion_factor = 1.0;

                                                    const qty = parseFloat(updatedItems[idx].qty) || 0;
                                                    updatedItems[idx].amount = qty * updatedItems[idx].rate;

                                                    setItems(updatedItems);
                                                    setActiveItemDropdownIndex(null);
                                                  }}
                                                  style={{ padding: '8px 12px', cursor: 'pointer', borderBottom: '1px solid #eee' }}
                                                >
                                                  <strong>{im.item_code}</strong> - {im.item_name}
                                                </div>
                                              ))
                                            }
                                            <div
                                              className="dropdown-item"
                                              onMouseDown={(e) => e.preventDefault()}
                                              onClick={() => {
                                                setPendingItemRowIndex(idx);
                                                setShowItemModal(true);
                                                setActiveItemDropdownIndex(null);
                                              }}
                                              style={{ padding: '8px 12px', cursor: 'pointer', borderTop: '1px solid #eee', color: '#099268', fontWeight: 600 }}
                                            >
                                              + Create a new Item
                                            </div>
                                          </div>
                                        )}
                                      </div>
                                      <button
                                        type="button"
                                        onClick={() => { setPendingItemRowIndex(idx); setShowItemModal(true); }}
                                        style={{ border: 'none', background: 'transparent', color: '#099268', cursor: 'pointer', fontSize: '16px', fontWeight: 'bold', padding: '0 4px', display: 'flex', alignItems: 'center' }}
                                        title="Create New Item"
                                      >
                                        +
                                      </button>
                                      {item.item_code && (
                                        <a
                                          href={`/items/${item.item_code}`}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          style={{ color: '#099268', textDecoration: 'none', display: 'flex', alignItems: 'center' }}
                                          title="Open Item Details"
                                        >
                                          🔗
                                        </a>
                                      )}
                                    </div>
                                  </td>
                                  {columnVisibility.item_name && (
                                    <td>
                                      <input
                                        type="text"
                                        value={item.item_name || ''}
                                        onChange={(e) => handleItemChange(idx, 'item_name', e.target.value)}
                                        style={{ width: '100%', border: 'none', background: 'transparent', padding: '8px 0' }}
                                      />
                                    </td>
                                  )}
                                  {columnVisibility.uom && (
                                    <td>
                                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                        <select
                                          value={item.uom || ''}
                                          onChange={(e) => handleItemChange(idx, 'uom', e.target.value)}
                                          style={{ flex: 1, border: 'none', background: 'transparent', padding: '8px 0' }}
                                        >
                                          <option value="">Select UOM...</option>
                                          {uomList.map(u => (
                                            <option key={u.id} value={u.uom_name}>{u.uom_name}</option>
                                          ))}
                                        </select>
                                        <button
                                          type="button"
                                          onClick={() => setShowUomModal(true)}
                                          style={{ border: 'none', background: 'transparent', color: '#099268', cursor: 'pointer', fontSize: '16px', fontWeight: 'bold' }}
                                          title="Create New UOM"
                                        >
                                          +
                                        </button>
                                      </div>
                                    </td>
                                  )}
                                  {columnVisibility.stock_uom && (
                                    <td>
                                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                        <select
                                          value={item.stock_uom || ''}
                                          onChange={(e) => handleItemChange(idx, 'stock_uom', e.target.value)}
                                          style={{ flex: 1, border: 'none', background: 'transparent', padding: '8px 0' }}
                                        >
                                          <option value="">Select Stock UOM...</option>
                                          {uomList.map(u => (
                                            <option key={u.id} value={u.uom_name}>{u.uom_name}</option>
                                          ))}
                                        </select>
                                        <button
                                          type="button"
                                          onClick={() => setShowUomModal(true)}
                                          style={{ border: 'none', background: 'transparent', color: '#099268', cursor: 'pointer', fontSize: '16px', fontWeight: 'bold' }}
                                          title="Create New UOM"
                                        >
                                          +
                                        </button>
                                      </div>
                                    </td>
                                  )}
                                  {columnVisibility.conversion_factor && (
                                    <td>
                                      <input
                                        type="number"
                                        value={item.conversion_factor ?? 1.0}
                                        onChange={(e) => handleItemChange(idx, 'conversion_factor', parseFloat(e.target.value) || 1.0)}
                                        style={{ width: '100%', border: 'none', background: 'transparent', padding: '8px 0' }}
                                      />
                                    </td>
                                  )}
                                  {columnVisibility.warehouse && (
                                    <td>
                                      <select
                                        value={item.warehouse || ''}
                                        onChange={(e) => handleItemChange(idx, 'warehouse', e.target.value)}
                                        style={{ width: '100%', border: 'none', background: 'transparent', padding: '8px 0' }}
                                      >
                                        <option value="">Select Warehouse...</option>
                                        {warehouseList.map(w => (
                                          <option key={w.id} value={w.warehouse_name}>{w.warehouse_name}</option>
                                        ))}
                                      </select>
                                    </td>
                                  )}
                                  {columnVisibility.valuation_rate && (
                                    <td>
                                      <input
                                        type="number"
                                        value={item.valuation_rate || 0}
                                        onChange={(e) => handleItemChange(idx, 'valuation_rate', parseFloat(e.target.value) || 0)}
                                        style={{ width: '100%', border: 'none', background: 'transparent', padding: '8px 0' }}
                                      />
                                    </td>
                                  )}
                                  <td>
                                    <input
                                      type="number"
                                      value={item.qty}
                                      onChange={(e) => handleItemChange(idx, 'qty', e.target.value)}
                                      style={{ width: '100%', padding: '8px', borderRadius: 8, border: '1px solid #dee2e6' }}
                                    />
                                  </td>
                                  <td>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                      <span>₹</span>
                                      <input
                                        type="number"
                                        value={item.rate}
                                        onChange={(e) => handleItemChange(idx, 'rate', e.target.value)}
                                        style={{ width: '100%', padding: '8px', borderRadius: 8, border: '1px solid #dee2e6' }}
                                      />
                                    </div>
                                  </td>
                                  <td>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                      <span>₹</span>
                                      <input type="text" readOnly value={item.amount.toFixed(2)} style={{ width: '100%', background: '#f8fafc', border: 'none' }} />
                                    </div>
                                  </td>
                                  <td style={{ display: 'flex', gap: '10px', justifyContent: 'center', alignItems: 'center' }}>
                                    <span className="btn-icon" onClick={() => setEditingItemIndex(idx)} style={{ cursor: 'pointer' }}>✎</span>
                                    <span className="btn-icon text-danger" onClick={() => {
                                      const newItems = [...items];
                                      newItems.splice(idx, 1);
                                      setItems(newItems);
                                    }} style={{ cursor: 'pointer' }}>🗑️</span>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                        <div style={{ display: 'flex', gap: 12, marginTop: 12, alignItems: 'center', position: 'relative' }}>
                          <button type="button" className="btn-light-sm" onClick={addItemRow}>Add row</button>
                          {items.some(item => item.selected) && (
                            <button
                              type="button"
                              className="btn-light-sm"
                              style={{ backgroundColor: '#fff5f5', color: '#fa5252', border: '1px solid #ffa8a8' }}
                              onClick={() => {
                                setItems(items.filter(item => !item.selected));
                              }}
                            >
                              Delete Selected
                            </button>
                          )}

                          <button
                            type="button"
                            className="btn-light-sm"
                            onClick={() => setShowColumnPicker(!showColumnPicker)}
                          >
                            ⚙️ Choose Columns
                          </button>
                          {showColumnPicker && (
                            <div
                              style={{
                                position: 'absolute',
                                top: '100%',
                                left: 100,
                                zIndex: 100,
                                background: 'white',
                                border: '1px solid #dee2e6',
                                borderRadius: '8px',
                                padding: '12px',
                                boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                                minWidth: '220px',
                                textAlign: 'left',
                                marginTop: '8px'
                              }}
                            >
                              <div style={{ fontWeight: 600, marginBottom: '8px', fontSize: '13px', color: '#495057' }}>Select Columns</div>
                              {Object.keys(columnVisibility).map(col => (
                                <label key={col} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '4px 0', fontSize: '13px', cursor: 'pointer', textTransform: 'none', fontWeight: 'normal', color: '#333' }}>
                                  <input
                                    type="checkbox"
                                    checked={columnVisibility[col]}
                                    onChange={(e) => setColumnVisibility({ ...columnVisibility, [col]: e.target.checked })}
                                  />
                                  {col.replace('_', ' ').toUpperCase()}
                                </label>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Taxes Section */}
                      <div className="form-section-card">
                        <SectionHeader number={4} title="Taxes and Charges" />
                        <div className="two-column-grid">
                          <div className="form-group" style={{ position: 'relative' }} onBlur={() => setTimeout(() => setShowTaxMenu(false), 200)}>
                            <label>Tax Category</label>
                            <input
                              type="text"
                              value={(showTaxMenu ? taxSearch : header.tax_category) || ''}
                              onChange={(e) => { setTaxSearch(e.target.value); setShowTaxMenu(true); }}
                              onFocus={() => setShowTaxMenu(true)}
                              placeholder="Search Tax Category..."
                            />
                            {showTaxMenu && (
                              <div className="custom-dropdown-menu">
                                {taxCategoryList
                                  .filter((tc) => (tc.tax_category_name || tc.name || tc.title || '').toLowerCase().includes(taxSearch.toLowerCase()))
                                  .map((tc) => {
                                    const displayName = tc.tax_category_name || tc.name || tc.title;
                                    return (
                                      <div key={tc.id} className="dropdown-item" onClick={() => {
                                        handleHeaderChange({ target: { name: 'tax_category', value: displayName } });
                                        autoFillTaxesFromCategory(displayName);
                                        setTaxSearch(''); setShowTaxMenu(false);
                                      }}>
                                        {displayName}
                                      </div>
                                    );
                                  })}
                                <div className="dropdown-item" style={{ color: '#099268', fontWeight: 600 }} onMouseDown={(e) => e.preventDefault()} onClick={() => { navigate('/tax-categories'); setShowTaxMenu(false); }}>+ Create a new Tax Category</div>
                                <div className="dropdown-item" onMouseDown={(e) => e.preventDefault()} onClick={() => { setShowAdvancedTaxSearch(true); setShowTaxMenu(false); }}>Advanced Search</div>
                              </div>
                            )}
                          </div>

                          <div className="form-group">
                            <label>Shipping Rule</label>
                            <input type="text" name="shipping_rule" value={header.shipping_rule} onChange={handleHeaderChange} />
                          </div>

                          <div className="form-group" style={{ position: 'relative' }} onBlur={() => setTimeout(() => setShowSalesTaxMenu(false), 200)}>
                            <label>Sales Taxes Template</label>
                            <input
                              type="text"
                              value={(showSalesTaxMenu ? salesTaxSearch : header.tax_template) || ''}
                              onChange={(e) => { setSalesTaxSearch(e.target.value); setShowSalesTaxMenu(true); }}
                              onFocus={() => setShowSalesTaxMenu(true)}
                              placeholder="Search Template..."
                            />
                            {showSalesTaxMenu && (
                              <div className="custom-dropdown-menu">
                                {salesTaxTemplateList
                                  .filter((st) => (st.title || st.name || '').toLowerCase().includes(salesTaxSearch.toLowerCase()))
                                  .map((st) => {
                                    const displayName = st.title || st.name;
                                    return (
                                      <div key={st.id} className="dropdown-item" onMouseDown={(e) => e.preventDefault()} onClick={() => {
                                        handleHeaderChange({ target: { name: 'tax_template', value: displayName } });
                                        setSalesTaxSearch(''); setShowSalesTaxMenu(false);
                                      }}>
                                        {displayName}
                                      </div>
                                    );
                                  })}
                                <div className="dropdown-item" style={{ color: '#099268', fontWeight: 600 }} onMouseDown={(e) => e.preventDefault()} onClick={() => { navigate('/sales-taxes-templates/new'); setShowSalesTaxMenu(false); }}>+ Create a new Template</div>
                                <div className="dropdown-item" onMouseDown={(e) => e.preventDefault()} onClick={() => { setShowAdvancedSalesTaxSearch(true); setShowSalesTaxMenu(false); }}>Advanced Search</div>
                              </div>
                            )}
                          </div>
                        </div>

                        <div style={{ marginTop: 20 }}>
                          <label style={{ fontSize: 13, fontWeight: 600 }}>Sales Taxes and Charges</label>
                          <div style={{ overflow: 'visible', marginTop: 12 }}>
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
                                  <th></th>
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
                                        onChange={(e) => { setAccountSearch(e.target.value); setActiveAccountIndex(idx); }}
                                        onFocus={() => { setActiveAccountIndex(idx); setAccountSearch(''); }}
                                        placeholder="Search Account..."
                                        style={{ width: '100%', padding: '8px', borderRadius: 8, border: '1px solid #dee2e6' }}
                                      />
                                      {activeAccountIndex === idx && (
                                        <div className="custom-dropdown-menu" style={{ width: '250px', zIndex: 1050 }}>
                                          {accountsList
                                            .filter((acc) => (acc.account_name || acc.name || '').toLowerCase().includes(accountSearch.toLowerCase()))
                                            .map((acc) => (
                                              <div key={acc.id} className="dropdown-item" onMouseDown={(e) => e.preventDefault()} onClick={() => {
                                                handleTaxChange(idx, 'account_head', acc.account_name || acc.name);
                                                setActiveAccountIndex(null);
                                              }}>
                                                {acc.account_name || acc.name}
                                              </div>
                                            ))}
                                          <div className="dropdown-item" style={{ color: '#099268', fontWeight: 600, borderTop: '1px solid #eee' }} onMouseDown={(e) => e.preventDefault()} onClick={() => { navigate('/accounts/new'); setActiveAccountIndex(null); }}>+ Create a new Account</div>
                                          <div className="dropdown-item" onMouseDown={(e) => e.preventDefault()} onClick={() => { setShowAdvancedAccountSearch(true); setActiveAccountIndex(null); }}>🔍 Advanced Search</div>
                                        </div>
                                      )}
                                    </td>
                                    <td><input type="number" value={tax.tax_rate} onChange={(e) => handleTaxChange(idx, 'tax_rate', e.target.value)} /></td>
                                    <td><input type="text" readOnly value={tax.net_amount.toFixed(2)} /></td>
                                    <td><input type="text" readOnly value={tax.amount.toFixed(2)} /></td>
                                    <td><input type="text" readOnly value={tax.total.toFixed(2)} /></td>
                                    <td className="btn-icon text-danger" onClick={() => {
                                      const newTaxes = [...taxes];
                                      newTaxes.splice(idx, 1);
                                      setTaxes(newTaxes);
                                    }}>🗑️</td>
                                  </tr>
                                ))}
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
                      </div>

                      {/* Totals Block */}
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
                              onChange={(e) => { setPaymentTermsSearch(e.target.value); setShowPaymentTermsMenu(true); }}
                              onFocus={() => setShowPaymentTermsMenu(true)}
                              placeholder="Search Template..."
                            />
                            {showPaymentTermsMenu && (
                              <div className="custom-dropdown-menu">
                                {paymentTermsTemplateList
                                  .filter((pt) => (pt.template_name || pt.name || '').toLowerCase().includes(paymentTermsSearch.toLowerCase()))
                                  .map((pt) => {
                                    const displayName = pt.template_name || pt.name;
                                    return (
                                      <div key={pt.id} className="dropdown-item" onMouseDown={(e) => e.preventDefault()} onClick={() => {
                                        handleTermsChange({ target: { name: 'payment_terms_template', value: displayName } });
                                        setPaymentTermsSearch(''); setShowPaymentTermsMenu(false);
                                      }}>
                                        {displayName}
                                      </div>
                                    );
                                  })}
                                <div className="dropdown-item" style={{ color: '#099268', fontWeight: 600 }} onMouseDown={(e) => e.preventDefault()} onClick={() => { navigate('/create-payment-terms-template'); setShowPaymentTermsMenu(false); }}>+ Create a new Template</div>
                                <div className="dropdown-item" onMouseDown={(e) => e.preventDefault()} onClick={() => { setShowAdvancedPaymentTermsSearch(true); setShowPaymentTermsMenu(false); }}>Advanced Search</div>
                              </div>
                            )}
                          </div>
                        </div>

                        <div style={{ marginTop: 20 }}>
                          <label style={{ fontSize: 13, fontWeight: 600 }}>Payment Schedule</label>
                          <div style={{ overflow: 'visible', marginTop: 12 }}>
                            <table className="data-table">
                              <thead>
                                <tr>
                                  <th style={{ width: '40px' }}>
                                    <input
                                      type="checkbox"
                                      checked={paymentSchedules.length > 0 && paymentSchedules.every(sch => sch.selected)}
                                      onChange={(e) => {
                                        const checked = e.target.checked;
                                        setPaymentSchedules(paymentSchedules.map(sch => ({ ...sch, selected: checked })));
                                      }}
                                    />
                                  </th>
                                  <th style={{ width: '40px' }}>#</th>
                                  <th style={{ width: '25%' }}>Payment Term</th>
                                  <th style={{ width: '35%' }}>Description</th>
                                  <th style={{ width: '15%' }}>Due Date *</th>
                                  <th style={{ width: '10%' }}>Invoice Portion</th>
                                  <th style={{ width: '12%' }}>Payment Amount *</th>
                                  <th style={{ width: '40px' }}></th>
                                </tr>
                              </thead>
                              <tbody>
                                {paymentSchedules.map((sch, idx) => (
                                  <tr key={idx}>
                                    <td>
                                      <input
                                        type="checkbox"
                                        checked={sch.selected || false}
                                        onChange={(e) => {
                                          const newSchedules = [...paymentSchedules];
                                          newSchedules[idx].selected = e.target.checked;
                                          setPaymentSchedules(newSchedules);
                                        }}
                                      />
                                    </td>
                                    <td>{idx + 1}</td>
                                    <td style={{ position: 'relative' }} onBlur={() => setTimeout(() => setActivePaymentTermIndex(null), 200)}>
                                      <input
                                        type="text"
                                        className="payment-sch-input"
                                        value={activePaymentTermIndex === idx ? paymentTermSearch : sch.payment_term || ''}
                                        onChange={(e) => { setPaymentTermSearch(e.target.value); setActivePaymentTermIndex(idx); }}
                                        onFocus={() => { setActivePaymentTermIndex(idx); setPaymentTermSearch(''); }}
                                        placeholder="Search Term..."
                                      />
                                      {activePaymentTermIndex === idx && (
                                        <div className="custom-dropdown-menu" style={{ width: '250px', zIndex: 1050 }}>
                                          {paymentTermsList
                                            .filter((pt) => (pt.term_name || pt.name || '').toLowerCase().includes(paymentTermSearch.toLowerCase()))
                                            .map((pt) => (
                                              <div key={pt.id} className="dropdown-item" onMouseDown={(e) => e.preventDefault()} onClick={() => {
                                                handlePaymentScheduleChange(idx, 'payment_term', pt.term_name || pt.name);
                                                setActivePaymentTermIndex(null);
                                              }}>
                                                {pt.term_name || pt.name}
                                              </div>
                                            ))}
                                          <div className="dropdown-item" style={{ color: '#099268', fontWeight: 600, borderTop: '1px solid #eee' }} onMouseDown={(e) => e.preventDefault()} onClick={() => { setShowPaymentTermModal(true); setActivePaymentTermIndex(null); }}>+ Create a new Payment Term</div>
                                          <div className="dropdown-item" onMouseDown={(e) => e.preventDefault()} onClick={() => { setShowAdvancedPaymentTermSearch(true); setActivePaymentTermIndex(null); }}>🔍 Advanced Search</div>
                                        </div>
                                      )}
                                    </td>
                                    <td><input type="text" className="payment-sch-input" value={sch.description || ''} onChange={(e) => handlePaymentScheduleChange(idx, 'description', e.target.value)} /></td>
                                    <td><input type="date" className={`payment-sch-input payment-sch-date-input ${!sch.due_date ? 'date-empty' : ''}`} value={sch.due_date || ''} onChange={(e) => handlePaymentScheduleChange(idx, 'due_date', e.target.value)} onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }} min={new Date().toISOString().split('T')[0]} /></td>
                                    <td><input type="text" className="payment-sch-input" value={sch.invoice_portion || ''} onChange={(e) => handlePaymentScheduleChange(idx, 'invoice_portion', e.target.value)} /></td>
                                    <td><input type="number" className="payment-sch-input" value={sch.payment_amount || 0} onChange={(e) => handlePaymentScheduleChange(idx, 'payment_amount', e.target.value)} /></td>
                                    <td className="btn-icon text-danger" onClick={() => {
                                      const newSchedules = [...paymentSchedules];
                                      newSchedules.splice(idx, 1);
                                      setPaymentSchedules(newSchedules);
                                    }}>🗑️</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                          <button type="button" className="btn-light-sm" onClick={addPaymentRow} style={{ marginTop: 12 }}>Add row</button>
                          {paymentSchedules.some(sch => sch.selected) && (
                            <button
                              type="button"
                              className="btn-light-sm"
                              style={{ backgroundColor: '#fff5f5', color: '#fa5252', border: '1px solid #ffa8a8', marginTop: 12, marginLeft: 12 }}
                              onClick={() => {
                                setPaymentSchedules(paymentSchedules.filter(sch => !sch.selected));
                              }}
                            >
                              Delete Selected
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="form-section-card">
                        <SectionHeader number={2} title="Terms and Conditions" />
                        <div className="form-group">
                          <label>Terms</label>
                          <input type="text" name="terms" value={termsData.terms} onChange={handleTermsChange} />
                        </div>
                        <div className="form-group" style={{ marginTop: 16 }}>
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
                        <SectionHeader number={1} title="Additional Information" />
                        <div className="two-column-grid">
                          <div className="form-group">
                            <label>Status <span className="required-star">*</span></label>
                            <input type="text" name="status" value={header.status} readOnly style={{ background: '#f8fafc', color: '#64748b' }} />
                          </div>
                        </div>
                      </div>
                    </>
                  )}

                </fieldset>
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* Lost Modal */}
      {showLostModal && (
        <div className="modal-backdrop" style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: 'white', borderRadius: 24, width: 500, maxWidth: '90%', padding: 24 }}>
            <h3 style={{ marginTop: 0, marginBottom: 16 }}>Mark as Lost</h3>
            <div className="form-group" style={{ marginBottom: 12 }}>
              <label>Reason <span className="required-star">*</span></label>
              <select value={lostPayload.lost_reasons} onChange={(e) => setLostPayload({ ...lostPayload, lost_reasons: e.target.value })}>
                <option value="">-- Select Reason --</option>
                <option value="Price too high">Price too high</option>
                <option value="Bought from competitor">Bought from competitor</option>
                <option value="No response">No response</option>
                <option value="Project cancelled">Project cancelled</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div className="form-group" style={{ marginBottom: 12 }}>
              <label>Competitor</label>
              <input type="text" value={lostPayload.competitors} onChange={(e) => setLostPayload({ ...lostPayload, competitors: e.target.value })} />
            </div>
            <div className="form-group" style={{ marginBottom: 16 }}>
              <label>Detailed Reason</label>
              <textarea value={lostPayload.detailed_reason} onChange={(e) => setLostPayload({ ...lostPayload, detailed_reason: e.target.value })} rows={3} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
              <button type="button" className="btn-light-sm" onClick={() => setShowLostModal(false)}>Close</button>
              <button type="button" className="btn-success" style={{ background: '#dc2626' }} onClick={handleLostSubmit}>Confirm Lost</button>
            </div>
          </div>
        </div>
      )}

      {/* Advanced Search Modals Context */}
      {showAdvancedSearch && (
        <div className="modal-backdrop" style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: 'white', borderRadius: 24, width: 500, maxWidth: '90%', padding: 24 }}>
            <h3 style={{ marginBottom: 16 }}>Select Currency</h3>
            <input type="text" placeholder="Search..." value={modalSearchTerm} onChange={(e) => setModalSearchTerm(e.target.value)} style={{ width: '100%', padding: 10, marginBottom: 16, borderRadius: 12, border: '1px solid #dee2e6' }} />
            <div style={{ maxHeight: 300, overflowY: 'auto' }}>
              {currencyList.filter(c => (c.currency_name || c.name || '').toLowerCase().includes(modalSearchTerm.toLowerCase())).map(curr => (
                <div key={curr.id} style={{ padding: 10, cursor: 'pointer', borderBottom: '1px solid #eee' }} onClick={() => { handleHeaderChange({ target: { name: 'currency', value: curr.currency_name || curr.name } }); setShowAdvancedSearch(false); }}>
                  {curr.currency_name || curr.name}
                </div>
              ))}
            </div>
            <button className="btn-light-sm" style={{ marginTop: 16 }} onClick={() => setShowAdvancedSearch(false)}>Close</button>
          </div>
        </div>
      )}

      {showAdvancedPriceListSearch && (
        <div className="modal-backdrop" style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: 'white', borderRadius: 24, width: 500, maxWidth: '90%', padding: 24 }}>
            <h3 style={{ marginBottom: 16 }}>Select Price List</h3>
            <input type="text" placeholder="Search..." value={modalPriceListSearchTerm} onChange={(e) => setModalPriceListSearchTerm(e.target.value)} style={{ width: '100%', padding: 10, marginBottom: 16, borderRadius: 12, border: '1px solid #dee2e6' }} />
            <div style={{ maxHeight: 300, overflowY: 'auto' }}>
              {priceListOptions.filter(pl => (pl.price_list_name || pl.name || '').toLowerCase().includes(modalPriceListSearchTerm.toLowerCase())).map(pl => (
                <div key={pl.id} style={{ padding: 10, cursor: 'pointer', borderBottom: '1px solid #eee' }} onClick={() => { handleHeaderChange({ target: { name: 'price_list', value: pl.price_list_name || pl.name } }); setShowAdvancedPriceListSearch(false); }}>
                  {pl.price_list_name || pl.name}
                </div>
              ))}
            </div>
            <button className="btn-light-sm" style={{ marginTop: 16 }} onClick={() => setShowAdvancedPriceListSearch(false)}>Close</button>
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
            fetchItemMaster();
            setPendingItemRowIndex(null);
          }}
          onSubmit={(newItem) => {
            setShowItemModal(false);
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

      {showShareModal && (
        <ShareModal
          onClose={() => setShowShareModal(false)}
          entityId={id || header.series}
          entityType="Quotation"
        />
      )}

      {showAddToDoModal && (
        <AddToDoModal
          onClose={() => setShowAddToDoModal(false)}
          onSubmit={async (todoData) => {
            alert('To-Do / Assignment added (Mock)');
            setShowAddToDoModal(false);
          }}
          leadId={id}
        />
      )}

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
              {window.location.host} says
            </div>
            <div style={{ fontSize: '14px', color: '#444', marginBottom: '24px', lineHeight: '1.5' }}>
              Please change Quotation To from Lead to Customer before creating a Sales Order.
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button 
                onClick={() => setShowLeadAlert(false)}
                style={{
                  backgroundColor: '#0d6efd', color: '#fff', border: 'none', 
                  borderRadius: '20px', padding: '8px 24px', fontSize: '14px', 
                  fontWeight: 600, cursor: 'pointer'
                }}
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default QuotationDetail;