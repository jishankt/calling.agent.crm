import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef } from 'react';
import { API_BASE_URL, MEDIA_URL } from "../../config";
import GlobalAddressSection from "../common/GlobalAddressSection";
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import AccountModal from '../accounts/AccountModal';
import PaymentTermModal from '../modeOfPayment/PaymentTermModal';


import ItemModal from '../item/ItemModal';
import ItemTableModal from '../item/ItemTableModal';
import ItemTable from '../item/ItemTable';
import { numberToWords } from '../../utils/numberToWords';
import UOMModal from '../uom/UOMModal';
import { User, Paperclip, Tag, Share2, Plus, MoreHorizontal } from 'lucide-react';
// import PrintTemplateSelector from '../PrintTemplateSelector';
import RecordSidebar from '../common/RecordSidebar';
import ClickToCopy from '../common/ClickToCopy';
import CustomizeFormModal from '../CustomizeFormModal';
import PaymentScheduleTable from "../payment/PaymentScheduleTable";
import SalesTaxTable, { fetchAndApplyTaxTemplate } from '../salestaxtable/SalesTaxTable';
import TermsandCondition from "../Terms/TermsandCondition";
import { useCompanyCurrency } from '../../hooks/useCompanyCurrency';
import { getExchangeRate } from "../../services/exchangeRateService";
import SearchableSelect from '../common/SearchableSelect';

const QuotationDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const companyCurrency = useCompanyCurrency();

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
  const [showMoreOptions, setShowMoreOptions] = useState(false);
  const [attachments, setAttachments] = useState([]);
  const [showAttachments, setShowAttachments] = useState(false);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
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

  const [isCurrencyOpen, setIsCurrencyOpen] = useState(false);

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
          assigned_to: data.assigned_to || '',
          tags: data.tags || '',
          apply_additional_discount_on: data.apply_additional_discount_on || 'Grand Total',
          coupon_code: data.coupon_code || '',
          additional_discount_percentage: data.additional_discount_percentage || '',
          additional_discount_amount: data.additional_discount_amount || '',
          referral_sales_partner: data.referral_sales_partner || '',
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
            }).catch(() => { });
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

  const fetchTerms = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await axios.get(`${API_BASE_URL}/terms`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setTermsList(response.data);
    } catch (error) {
      console.error("Error fetching terms:", error);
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
        }).catch(() => { });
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

  const fetchOpportunities = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await axios.get(`${API_BASE_URL}/opportunities`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setOpportunityList(response.data);
    } catch (error) {
      console.error('Error fetching opportunities:', error);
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

    const finalHeader = { ...header };
    if (finalHeader.valid_till === "") finalHeader.valid_till = null;
    if (finalHeader.date === "") finalHeader.date = null;
    finalHeader.additional_discount_percentage = parseFloat(finalHeader.additional_discount_percentage) || 0;
    finalHeader.additional_discount_amount = parseFloat(finalHeader.additional_discount_amount) || 0;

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

  // ---------- Styling ----------
  const styles = `
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600;700&display=swap');

    * { box-sizing: border-box; margin: 0; padding: 0; }
    Body { background: #f4f5fa; font-family: 'DM Sans', sans-serif; }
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

  if (isLoading) return <div style={{ padding: '40px', textAlign: 'center' }}>Loading {getDoctypeAlias('Quotation')} Details...</div>;

  return (
    <>
      <style>{styles}</style>
      <div className="quotation-detail-container">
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
                  {getDoctypeAlias('Quotation')} Details: {header.series}
                  {header.docstatus === 1 && header.status !== 'Lost' && header.status !== 'Ordered' && <span style={{ marginLeft: 8, padding: '4px 8px', borderRadius: 4, background: '#e0f2fe', color: '#0284c7', fontSize: 12 }}>Submitted</span>}
                  {header.docstatus === 1 && header.status === 'Ordered' && <span style={{ marginLeft: 8, padding: '4px 8px', borderRadius: 4, background: '#dcfce7', color: '#16a34a', fontSize: 12 }}>Ordered</span>}
                  {header.docstatus === 2 && <span style={{ marginLeft: 8, padding: '4px 8px', borderRadius: 4, background: '#fee2e2', color: '#dc2626', fontSize: 12 }}>Cancelled</span>}
                  {header.status === 'Lost' && <span style={{ marginLeft: 8, padding: '4px 8px', borderRadius: 4, background: '#f3f4f6', color: '#4b5563', fontSize: 12 }}>Lost</span>}
                  {header.amended_from && <span style={{ marginLeft: 8, padding: '4px 8px', borderRadius: 4, background: '#fef3c7', color: '#d97706', fontSize: 12 }}>Amended</span>}
                  <span className="quotation-subtitle">· View and Edit details</span>
                </div>
              </div>
              <div style={{ marginLeft: 'auto', display: 'flex', gap: 12, alignItems: 'center' }}>
                {header.docstatus === 1 && header.status !== 'Lost' && header.status !== 'Ordered' && (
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
                          const estPrefill = { items: items };
                          sessionStorage.setItem('estPrefillData', JSON.stringify(estPrefill));
                          navigate(`/estimations/new?quotation_id=${header.series}`);
                        }}
                        onMouseEnter={(e) => e.target.style.backgroundColor = '#f8fafc'}
                        onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
                      >
                        Estimation
                      </div>
                      <div
                        style={{ padding: '10px 16px', fontSize: '14px', fontWeight: '500', color: '#334155', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                        onMouseDown={async () => {
                          if (header.quotation_to === 'Lead') {
                            try {
                              const token = localStorage.getItem('access_token');
                              const response = await axios.get(`${API_BASE_URL}/customers`, { headers: { Authorization: `Bearer ${token}` } });
                              const customers = response.data.data || response.data || [];

                              const leadObj = partyList.find(p => String(p.id) === String(header.customer));
                              if (leadObj) {
                                const leadName = leadObj.organization_name || leadObj.company_name || leadObj.customer_name || leadObj.lead_name || leadObj.full_name || '';
                                const leadEmail = leadObj.email_id || leadObj.email || '';
                                const existingCustomer = customers.find(c => {
                                  const cName = String(c.customer_name || '').trim().toLowerCase();
                                  const lName = String(leadName || '').trim().toLowerCase();
                                  const cEmail = String(c.email_id || '').trim().toLowerCase();
                                  const lEmail = String(leadEmail || '').trim().toLowerCase();
                                  const cPhone = String(c.mobile_no || c.phone_no || '').trim();
                                  const lPhone = String(leadObj.mobile_no || leadObj.phone || '').trim();

                                  return (
                                    (lName && cName === lName) ||
                                    (lEmail && cEmail === lEmail) ||
                                    (lPhone && cPhone === lPhone)
                                  );
                                });

                                if (existingCustomer) {
                                  // Customer exists, skip popup and go straight to Sales Order!
                                  const prefillData = {
                                    customer: existingCustomer.customer_name || existingCustomer.name || existingCustomer.id,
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
                                    addresses: [],
                                  };
                                  sessionStorage.removeItem('soFormData');
                                  sessionStorage.removeItem('soItemsData');
                                  sessionStorage.removeItem('soSalesTaxesData');
                                  sessionStorage.removeItem('soPaymentScheduleData');
                                  sessionStorage.setItem('soPrefillData', JSON.stringify(prefillData));
                                  navigate('/sales-orders/new', { state: { soPrefillData: prefillData } });
                                  return;
                                }
                              }
                            } catch (err) {
                              console.error("Error checking for existing customer:", err);
                            }

                            // If no existing customer found, show the alert popup
                            setShowLeadAlert(true);
                            return;
                          }
                          const partyObj = partyList.find(p => String(p.id) === String(header.customer));
                          const partyName = partyObj ? (partyObj.customer_name || partyObj.full_name || partyObj.name || header.customer) : header.customer;

                          const prefillData = {
                            customer: header.quotation_to === 'Customer' ? partyName : "",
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
                          navigate('/sales-orders/new', { state: { soPrefillData: prefillData } });
                        }}
                        onMouseEnter={(e) => e.target.style.backgroundColor = '#f8fafc'}
                        onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
                      >
                        Sales Order
                      </div>
                      {(!header.quotation_to || header.quotation_to !== 'Lead' || !customerExistsForLead) && (
                        <div
                          style={{ padding: '10px 16px', fontSize: '14px', fontWeight: '500', color: '#334155', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                          onMouseDown={async () => {
                            if (header.quotation_to === 'Lead') {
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
                            navigate('/customers/new', { state: { ...customerPrefill, returnUrl: `/quotations/${id}` } });
                          }}
                          onMouseEnter={(e) => e.target.style.backgroundColor = '#f8fafc'}
                          onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
                        >
                          Customer
                        </div>
                      )}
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
                ) : header.docstatus === 1 && header.status === 'Lost' ? (
                  <button type="button" className="btn-success" style={{ background: '#099268' }} onClick={handleReopen}>Reopen</button>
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

            {/* body Forms */}
            <div className="quotation-body">
              <form id="quotationForm" onSubmit={(e) => { e.preventDefault(); handleUpdate(e); }}>
                {/* ========== DETAILS TAB ========== */}
                {activeTab === 'Details' && (
                  <>
                    <fieldset disabled={header.docstatus > 0} style={{ border: 'none', padding: 0, margin: 0 }}>
                      <div className="form-section-card">
                        <SectionHeader number={1} title="Main Information" />
                        <div className="two-column-grid">
                          <div className="form-group">
                            <label>Naming Series <span className="required-star">*</span></label>
                            <ClickToCopy text={header.series} disabled={header.docstatus > 0 || header.status === 'Cancelled'}>
                              <input type="text" value={header.series} readOnly style={{ background: '#f8fafc', color: '#64748b', cursor: 'not-allowed' }} title="Auto-generated quotation ID" />
                            </ClickToCopy>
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
                            <ClickToCopy text={showPartyMenu ? partySearch : getSelectedPartyName()} disabled={header.docstatus > 0 || header.status === 'Cancelled'}>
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
                            </ClickToCopy>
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
                                      navigate('/customers/new', { state: { returnUrl: `/quotations/${id}` } });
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
                            <ClickToCopy text={header.date} disabled={header.docstatus > 0 || header.status === 'Cancelled'}>
                              <input type="date" name="date" value={header.date} onChange={handleHeaderChange} onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }} />
                            </ClickToCopy>
                          </div>
                          <div className="form-group">
                            <label>Order Type <span className="required-star">*</span></label>
                            <select name="order_type" value={header.order_type} onChange={handleHeaderChange}>
                              <option value="Sales">Sales</option>
                              <option value="Maintenance">Maintenance</option>
                            </select>
                          </div>
                          <div className="form-group">
                            <label>Valid Till <span className="required-star">*</span></label>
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
                            <h3 className="section-title">Currency</h3>
                          </div>
                          <span>{isCurrencyOpen ? '▲' : '▼'}</span>
                        </div>

                        {isCurrencyOpen && (
                          <div className="two-column-grid">
                            <div className="form-group" style={{ position: 'relative' }}>
                              <label>Currency <span className="required-star">*</span></label>
                              <SearchableSelect
                                value={header.currency}
                                onChange={(val) => handleHeaderChange({ target: { name: 'currency', value: val } })}
                                options={currencyList.map(c => ({ value: c.currency_name || c.name, label: c.currency_name || c.name }))}
                                placeholder="Search Currency..."
                              />
                            </div>


                            {header.currency && companyCurrency && header.currency.trim().substring(0, 3) !== companyCurrency.trim().substring(0, 3) && (
                              <>
                                <div className="form-group">
                                  <label>Exchange Rate <span className="required-star">*</span></label>
                                  <input
                                    type="number"
                                    name="exchange_rate"
                                    value={header.exchange_rate ?? ''}
                                    onChange={handleHeaderChange}
                                    step="any"
                                  />
                                  <div style={{ fontSize: '12px', color: '#6c757d', marginTop: '4px' }}>
                                    1 {header.currency || '[?]'} = {header.exchange_rate || 0} {companyCurrency || ''}
                                  </div>
                                </div>

                                <div className="form-group">
                                  <label>Base Currency</label>
                                  <input
                                    type="text"
                                    name="base_currency"
                                    value={header.base_currency || ''}
                                    readOnly
                                    className="bg-gray-50"
                                  />
                                </div>

                                <div className="form-group">
                                  <label>Base Amount</label>
                                  <input
                                    type="number"
                                    name="base_amount"
                                    value={totals.base_amount ?? ''}
                                    onChange={(e) => setTotals(prev => ({ ...prev, base_amount: e.target.value }))}
                                  />
                                </div>
                              </>
                            )}

                          </div>
                        )}
                      </div>

                    </fieldset>
                    {/* Items Table */}
                    <ItemTable
                      items={items}
                      setItems={setItems}
                      currency={header.currency || ""}
                      sectionNumber={3}
                      isReadOnly={header.docstatus > 0}
                      onCreateNewItem={(index) => {
                        setPendingItemRowIndex(index);
                        setShowItemModal(true);
                      }}
                    />

                    {/* Taxes Section */}
                    <fieldset disabled={header.docstatus > 0} style={{ border: 'none', padding: 0, margin: 0 }}>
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
                          <label style={{ fontSize: 13, fontWeight: 600 }}>Total Taxes and Charges ({header.currency || companyCurrency})</label>
                          <div style={{ marginTop: 12 }}>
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
                        </div>
                      </div>

                    </fieldset>
                    {/* Totals Block */}
                    <div className="form-section-card">
                      <SectionHeader number={5} title="Totals" />
                      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <div style={{ width: '50%', display: 'flex', flexDirection: 'column', gap: 20 }}>
                          <div className="form-group">
                            <label>Grand Total ({header.currency || companyCurrency})</label>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                              <span>{header.currency || companyCurrency}</span>
                              <input type="text" readOnly style={{ textAlign: 'right' }} value={totals.grand_total.toFixed(2)} />
                            </div>
                          </div>
                          <div className="form-group">
                            <label>In Words ({header.currency || companyCurrency})</label>
                            <input type="text" readOnly value={totals.in_words} />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Additional Discount Section */}
                    <div className="form-section-card" style={{ marginTop: 24 }}>
                      <div
                        className="section-title-wrapper"
                        style={{ cursor: 'pointer', paddingBottom: 16, borderBottom: showAdditionalDiscount ? '1px solid #f1f5f9' : 'none' }}
                        onClick={() => setShowAdditionalDiscount(!showAdditionalDiscount)}
                      >
                        <div className="section-number">6</div>
                        <h3 className="section-title" style={{ flex: 1, margin: 0 }}>Additional Discount</h3>
                        <span style={{ transform: showAdditionalDiscount ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s', color: '#64748b' }}>
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
                        </span>
                      </div>

                      {showAdditionalDiscount && (
                        <div style={{ marginTop: 20, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                          <div className="form-group">
                            <label>Apply Additional Discount On</label>
                            <select
                              name="apply_additional_discount_on"
                              value={header.apply_additional_discount_on || 'Grand Total'}
                              onChange={handleHeaderChange}
                            >
                              <option value="Grand Total">Grand Total</option>
                              <option value="Net Total">Net Total</option>
                            </select>
                          </div>
                          <div className="form-group">
                            <label>Additional Discount Percentage</label>
                            <input
                              type="number"
                              name="additional_discount_percentage"
                              value={header.additional_discount_percentage || ''}
                              onChange={handleHeaderChange}
                              placeholder="0.00"
                            />
                          </div>

                          <div className="form-group">
                            <label>Coupon Code</label>
                            <input
                              type="text"
                              name="coupon_code"
                              value={header.coupon_code || ''}
                              onChange={handleHeaderChange}
                            />
                          </div>
                          <div className="form-group">
                            <label>Additional Discount Amount ({header.currency || companyCurrency})</label>
                            <input
                              type="number"
                              name="additional_discount_amount"
                              value={header.additional_discount_amount || ''}
                              onChange={handleHeaderChange}
                              placeholder="0.00"
                            />
                          </div>

                          <div className="form-group" style={{ gridColumn: 'span 2', width: 'calc(50% - 12px)' }}>
                            <label>Referral Sales Partner</label>
                            <input
                              type="text"
                              name="referral_sales_partner"
                              value={header.referral_sales_partner || ''}
                              onChange={handleHeaderChange}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </>
                )}

                {/* ========== ADDRESS TAB ========== */}
                {activeTab === 'Address' && (
                  <>
                    <fieldset disabled={header.docstatus > 0} style={{ border: 'none', padding: 0, margin: 0 }}>
                      <div className="form-section-card" style={{ minHeight: 'calc(100vh - 200px)' }}>
                        <div className="section-title-wrapper">
                          <div className="section-number">1</div>
                          <h3 className="section-title">Dynamic Mapped Office Locations</h3>
                        </div>
                        <GlobalAddressSection addresses={addresses} setAddresses={setAddresses} />
                      </div>
                    </fieldset>
                  </>
                )}

                {/* ========== TERMS TAB ========== */}
                {activeTab === 'Terms' && (
                  <>
                    <fieldset disabled={header.docstatus > 0} style={{ border: 'none', padding: 0, margin: 0 }}>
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
                          <PaymentScheduleTable
                            payment_schedule={paymentSchedules}
                            setPaymentSchedule={setPaymentSchedules}
                            paymentTermsList={paymentTermsList}
                          />
                        </div>
                      </div>

                      <TermsandCondition
                        tcName={termsData.terms}
                        onTcNameChange={(val) => handleTermsChange({ target: { name: 'terms', value: val } })}
                        tcDetails={termsData.term_details}
                        onTcDetailsChange={(val) => handleTermsChange({ target: { name: 'term_details', value: val } })}
                        termsList={termsList}
                        isReadOnly={false}
                      />
                    </fieldset>
                  </>
                )}

                {/* ========== MORE INFO TAB ========== */}
                {activeTab === 'More Info' && (
                  <>
                    <fieldset disabled={header.docstatus > 0} style={{ border: 'none', padding: 0, margin: 0 }}>
                      <div className="form-section-card">
                        <SectionHeader number={1} title="Lost Reasons & Competitors" />
                        <div className="two-column-grid">
                          <div className="form-group">
                            <label>Lost Reasons</label>
                            <textarea name="lost_reasons" value={moreInfoData.lost_reasons} onChange={handleMoreInfoChange} rows={2} />
                          </div>
                          <div className="form-group">
                            <label>Competitors</label>
                            <textarea name="competitors" value={moreInfoData.competitors} onChange={handleMoreInfoChange} rows={2} />
                          </div>
                          <div className="form-group">
                            <label>Status <span className="required-star">*</span></label>
                            <input type="text" name="status" value={moreInfoData.status || "Draft"} readOnly style={{ background: '#f8fafc', color: '#64748b' }} />
                          </div>
                          <div className="form-group" style={{ position: 'relative' }} onBlur={() => setTimeout(() => setShowOpportunityMenu(false), 200)}>
                            <label>Opportunity</label>
                            <input
                              type="text"
                              name="opportunity"
                              value={(showOpportunityMenu ? opportunitySearch : (opportunityList.find(o => String(o.id) === String(moreInfoData.opportunity))?.series || moreInfoData.opportunity)) || ''}
                              onChange={(e) => {
                                setOpportunitySearch(e.target.value);
                                setShowOpportunityMenu(true);
                              }}
                              onFocus={() => setShowOpportunityMenu(true)}
                              placeholder="Search Opportunity..."
                            />
                            {showOpportunityMenu && (
                              <div className="custom-dropdown-menu">
                                {opportunityList
                                  .filter((opp) => (opp.series || opp.title || opp.name || '').toLowerCase().includes(opportunitySearch.toLowerCase()))
                                  .map((opp) => {
                                    const displayName = opp.series || opp.title || opp.name;
                                    return (
                                      <div key={opp.id} className="dropdown-item" onMouseDown={(e) => e.preventDefault()} onClick={() => {
                                        handleMoreInfoChange({ target: { name: 'opportunity', type: 'text', value: opp.id } });
                                        setOpportunitySearch('');
                                        setShowOpportunityMenu(false);
                                      }}>
                                        {displayName}
                                      </div>
                                    );
                                  })}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="form-section-card">
                        <SectionHeader number={2} title="Additional Info" />
                        <div className="two-column-grid">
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
                    </fieldset>
                  </>
                )}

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
    </>
  );
};

export default QuotationDetail;





