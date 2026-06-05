import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import AccountModal from '../accounts/AccountModal';
import PaymentTermModal from '../modeOfPayment/PaymentTermModal';

const QuotationDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  // ---------- Tab State ----------
  const [activeTab, setActiveTab] = useState('Details');

  // ---------- Quotation To & Party ----------
  const [quotationTo, setQuotationTo] = useState('Customer');
  const [partyList, setPartyList] = useState([]);
  const [selectedParty, setSelectedParty] = useState('');

  // ---------- Currency & Price List ----------
  const [currencyList, setCurrencyList] = useState([]);
  const [showCurrencyMenu, setShowCurrencyMenu] = useState(false);
  const [currencySearch, setCurrencySearch] = useState('');
  const [priceListOptions, setPriceListOptions] = useState([]);
  const [showPriceListMenu, setShowPriceListMenu] = useState(false);
  const [priceListSearch, setPriceListSearch] = useState('');
  const [showAdvancedSearch, setShowAdvancedSearch] = useState(false);
  const [modalSearchTerm, setModalSearchTerm] = useState('');
  const [showAdvancedPriceListSearch, setShowAdvancedPriceListSearch] = useState(false);
  const [modalPriceListSearchTerm, setModalPriceListSearchTerm] = useState('');

  // --- Tax Category സ്റ്റേറ്റുകൾ ---
  const [taxCategoryList, setTaxCategoryList] = useState([]);
  const [showTaxMenu, setShowTaxMenu] = useState(false);
  const [taxSearch, setTaxSearch] = useState('');
  const [showAdvancedTaxSearch, setShowAdvancedTaxSearch] = useState(false);
  const [modalTaxSearchTerm, setModalTaxSearchTerm] = useState('');

  // --- Sales Taxes Template സ്റ്റേറ്റുകൾ ---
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

  // --- Payment Terms Template സ്റ്റേറ്റുകൾ ---
  const [paymentTermsTemplateList, setPaymentTermsTemplateList] = useState([]);
  const [showPaymentTermsMenu, setShowPaymentTermsMenu] = useState(false);
  const [paymentTermsSearch, setPaymentTermsSearch] = useState('');
  const [showAdvancedPaymentTermsSearch, setShowAdvancedPaymentTermsSearch] = useState(false);
  const [modalPaymentTermsSearchTerm, setModalPaymentTermsSearchTerm] = useState('');

  // --- Payment Terms (Table Row) സ്റ്റേറ്റുകൾ ---
  const [paymentTermsList, setPaymentTermsList] = useState([]);
  const [activePaymentTermIndex, setActivePaymentTermIndex] = useState(null);
  const [paymentTermSearch, setPaymentTermSearch] = useState('');
  const [showAdvancedPaymentTermSearch, setShowAdvancedPaymentTermSearch] = useState(false);
  const [modalPaymentTermSearchTerm, setModalPaymentTermSearchTerm] = useState('');
  const [showPaymentTermModal, setShowPaymentTermModal] = useState(false);

  // ---------- Header State ----------
  const [header, setHeader] = useState({
    series: 'SAL-QTN-.YYYY.-',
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
  const [items, setItems] = useState([{ item_code: '', qty: 0, rate: 0, amount: 0 }]);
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

  // ---------- Fetch Existing Quotation Details ----------
  useEffect(() => {
    const fetchQuotationDetails = async () => {
      try {
        const token = localStorage.getItem('access_token');
        const response = await axios.get(`http://localhost:8000/api/quotations/${id}`, {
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
        });

        setQuotationTo(data.quotation_to || 'Customer');
        setSelectedParty(data.customer || data.lead || '');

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

        // 5. Set More Info Data (Flattened ഡാറ്റ)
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

  // ---------- Fetch Master Dropdown Data ----------
  const fetchPaymentTerms = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await axios.get('http://localhost:8000/api/payment-terms', {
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
      const response = await axios.get('http://localhost:8000/api/payment-terms-templates', {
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
      const response = await axios.get('http://localhost:8000/api/accounts/', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAccountsList(response.data);
    } catch (error) {
      console.error("Error fetching accounts:", error);
    }
  };

  useEffect(() => {
    fetchPartyData(quotationTo);
  }, [quotationTo]);

  const fetchPartyData = async (type) => {
    try {
      const token = localStorage.getItem('access_token');
      const endpoint = type === 'Customer' ? '/api/customers/' : '/api/leads/';
      const response = await axios.get(`http://localhost:8000${endpoint}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setPartyList(response.data);
    } catch (error) {
      console.error(`Error fetching ${type}s:`, error);
      setPartyList([]);
    }
  };

  const fetchCurrencies = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await axios.get('http://localhost:8000/api/currencies/', {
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
      const response = await axios.get('http://localhost:8000/api/price-lists/', {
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
      const response = await axios.get('http://localhost:8000/api/tax-categories/', {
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
      const response = await axios.get('http://localhost:8000/api/sales-taxes-templates', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setSalesTaxTemplateList(response.data);
    } catch (error) {
      console.error("Error fetching sales taxes templates:", error);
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
  }, []);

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

  const addItemRow = () => setItems([...items, { item_code: '', qty: 0, rate: 0, amount: 0 }]);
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
    const finalData = { ...header, items, taxes, totals, termsData, paymentSchedules, moreInfoData, customer: selectedParty };
    try {
      const token = localStorage.getItem('access_token');
      await axios.put(`http://localhost:8000/api/quotations/${id}`, finalData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert(`Success! Quotation updated.`);
    } catch (error) {
      console.error('Error updating quotation:', error.response?.data || error);
      alert('Failed to update quotation. Check console.');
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
    .quotation-title { font-family: 'Sora', sans-serif; font-size: 18px; font-weight: 700; color: #0f172a; margin: 0; display: flex; align-items: center; gap: 8px; }
    .quotation-subtitle { font-size: 13px; color: #64748b; font-weight: 400; }
    .tab-bar { padding: 0 32px; border-bottom: 1px solid #e9ecf2; background: #ffffff; }
    .tab-list { display: flex; gap: 32px; margin: 0; padding: 0; list-style: none; }
    .tab-item { font-size: 14px; font-weight: 600; padding: 14px 0; cursor: pointer; color: #64748b; border-bottom: 2px solid transparent; transition: all 0.2s; }
    .tab-item.active { color: #099268; border-bottom-color: #099268; }
    .quotation-body { padding: 32px; overflow-y: auto; max-height: calc(100vh - 180px); }
    .form-section-card { background: #ffffff; border: 1px solid #e9ecf2; border-radius: 20px; padding: 28px; margin-bottom: 28px; box-shadow: 0 6px 14px rgba(0, 0, 0, 0.02); }
    .section-title-wrapper { display: flex; align-items: center; gap: 12px; margin-bottom: 24px; padding-bottom: 12px; border-bottom: 1px solid #f1f5f9; }
    .section-number { background: #099268; color: white; width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 700; font-family: 'Sora', sans-serif; }
    .section-title { font-family: 'Sora', sans-serif; font-size: 16px; font-weight: 700; color: #0f172a; margin: 0; }
    .two-column-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px 28px; }
    .form-group { display: flex; flex-direction: column; gap: 8px; }
    .form-group label { font-size: 11px; font-weight: 700; color: #475569; text-transform: uppercase; letter-spacing: 0.6px; display: flex; align-items: center; gap: 6px; }
    .required-star { color: #ef4444; font-size: 14px; }
    .form-group input, .form-group select, .form-group textarea { height: 44px; padding: 0 16px; border: 1.5px solid #dee2e6; border-radius: 12px; font-size: 14px; font-family: 'DM Sans', sans-serif; color: #1e293b; background: #ffffff; transition: all 0.2s; outline: none; width: 100%; }
    .form-group textarea { height: auto; padding: 12px 16px; resize: vertical; }
    .form-group input:focus, .form-group select:focus, .form-group textarea:focus { border-color: #099268; box-shadow: 0 0 0 3px rgba(9, 146, 104, 0.1); }
    .data-table { width: 100%; border-collapse: collapse; font-size: 13px; }
    .data-table th { text-align: left; padding: 12px 12px; background: #f8fafc; color: #475569; font-weight: 600; border-bottom: 1px solid #e2e8f0; }
    .data-table td { padding: 10px 12px; border-bottom: 1px solid #f1f5f9; }
    .btn-icon { background: none; border: none; cursor: pointer; font-size: 18px; color: #64748b; }
    .btn-light-sm { background: #ffffff; border: 1px solid #cbd5e1; border-radius: 10px; padding: 8px 16px; font-size: 13px; font-weight: 500; cursor: pointer; transition: 0.2s; }
    .btn-light-sm:hover { background: #f8fafc; border-color: #94a3b8; }
    .btn-success { background: #099268; border: none; border-radius: 12px; padding: 10px 24px; font-weight: 600; color: white; cursor: pointer; font-family: 'Sora', sans-serif; box-shadow: 0 2px 6px rgba(9, 146, 104, 0.2); }
    .custom-dropdown-menu { position: absolute; background: white; border: 1px solid #dee2e6; border-radius: 14px; box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1); z-index: 100; max-height: 280px; overflow-y: auto; width: 100%; margin-top: 4px; }
    .dropdown-item { padding: 10px 16px; cursor: pointer; font-size: 14px; }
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
        <div className="quotation-main-card">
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
                <span className="quotation-subtitle">· View and Edit details</span>
              </div>
            </div>
            <div style={{ marginLeft: 'auto', display: 'flex', gap: 12 }}>
              <button type="button" className="btn-light-sm" onClick={() => navigate(-1)}>✕ Back</button>
            </div>
          </div>

          {/* Tabs */}
          <div className="tab-bar">
            <ul className="tab-list">
              {['Details', 'Terms', 'More Info'].map((tab) => (
                <li
                  key={tab}
                  className={`tab-item ${activeTab === tab ? 'active' : ''}`}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab}
                </li>
              ))}
            </ul>
          </div>

          {/* Body Forms */}
          <div className="quotation-body">
            <form onSubmit={handleUpdate}>
              {/* ========== DETAILS TAB ========== */}
              {activeTab === 'Details' && (
                <>
                  <div className="form-section-card">
                    <SectionHeader number={1} title="Main Information" />
                    <div className="two-column-grid">
                      <div className="form-group">
                        <label>Quotation To <span className="required-star">*</span></label>
                        <select value={quotationTo} onChange={(e) => setQuotationTo(e.target.value)}>
                          <option value="Customer">Customer</option>
                          <option value="Lead">Lead</option>
                        </select>
                      </div>
                      <div className="form-group">
                        <label>{quotationTo} Name <span className="required-star">*</span></label>
                        <select value={selectedParty} onChange={(e) => setSelectedParty(e.target.value)}>
                          <option value="">Select {quotationTo}...</option>
                          {partyList.map((party) => (
                            <option key={party.id} value={party.id}>
                              {party.first_name || party.lead_name || party.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="form-group">
                        <label>Date <span className="required-star">*</span></label>
                        <input type="date" name="date" value={header.date} onChange={handleHeaderChange} />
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
                        <input type="date" name="valid_till" value={header.valid_till} onChange={handleHeaderChange} />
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
                              <div className="dropdown-item" style={{ color: '#099268', fontWeight: 600 }} onClick={() => navigate('/currencies')}>+ Create a new Currency</div>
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
                              <div className="dropdown-item" style={{ color: '#099268', fontWeight: 600 }} onClick={() => navigate('/price-lists')}>+ Create a new Price List</div>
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
                    <div style={{ overflowX: 'auto' }}>
                      <table className="data-table">
                        <thead>
                          <tr>
                            <th style={{ width: 30 }}>#</th>
                            <th>Item Code</th>
                            <th style={{ width: 120 }}>Qty *</th>
                            <th style={{ width: 150 }}>Rate (INR)</th>
                            <th style={{ width: 150 }}>Amount (INR)</th>
                            <th style={{ width: 40 }}></th>
                          </tr>
                        </thead>
                        <tbody>
                          {items.map((item, idx) => (
                            <tr key={idx}>
                              <td>{idx + 1}</td>
                              <td><input type="text" value={item.item_code} onChange={(e) => handleItemChange(idx, 'item_code', e.target.value)} style={{ width: '100%', border: 'none', background: 'transparent' }} /></td>
                              <td><input type="number" value={item.qty} onChange={(e) => handleItemChange(idx, 'qty', e.target.value)} style={{ width: '100%', padding: '8px', borderRadius: 8, border: '1px solid #dee2e6' }} /></td>
                              <td><div style={{ display: 'flex', alignItems: 'center', gap: 4 }}><span>₹</span><input type="number" value={item.rate} onChange={(e) => handleItemChange(idx, 'rate', e.target.value)} style={{ width: '100%', padding: '8px', borderRadius: 8, border: '1px solid #dee2e6' }} /></div></td>
                              <td><div style={{ display: 'flex', alignItems: 'center', gap: 4 }}><span>₹</span><input type="text" readOnly value={item.amount.toFixed(2)} style={{ width: '100%', background: '#f8fafc', border: 'none' }} /></div></td>
                              <td className="btn-icon text-danger" onClick={() => {
                                const newItems = [...items];
                                newItems.splice(idx, 1);
                                setItems(newItems);
                              }}>🗑️</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <button type="button" className="btn-light-sm" onClick={addItemRow} style={{ marginTop: 12 }}>Add row</button>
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
                      <div style={{ overflowX: 'auto', marginTop: 12 }}>
                        <table className="data-table">
                          <thead>
                            <tr>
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
                            <div className="dropdown-item" style={{ color: '#099268', fontWeight: 600 }} onMouseDown={(e) => e.preventDefault()} onClick={() => { navigate('/payment-terms-templates/new'); setShowPaymentTermsMenu(false); }}>+ Create a new Template</div>
                            <div className="dropdown-item" onMouseDown={(e) => e.preventDefault()} onClick={() => { setShowAdvancedPaymentTermsSearch(true); setShowPaymentTermsMenu(false); }}>Advanced Search</div>
                          </div>
                        )}
                      </div>
                    </div>

                    <div style={{ marginTop: 20 }}>
                      <label style={{ fontSize: 13, fontWeight: 600 }}>Payment Schedule</label>
                      <div style={{ overflowX: 'auto', marginTop: 12 }}>
                        <table className="data-table">
                          <thead>
                            <tr>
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
                                <td>{idx + 1}</td>
                                <td style={{ position: 'relative' }} onBlur={() => setTimeout(() => setActivePaymentTermIndex(null), 200)}>
                                  <input
                                    type="text"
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
                                <td><input type="text" value={sch.description} onChange={(e) => handlePaymentScheduleChange(idx, 'description', e.target.value)} /></td>
                                <td><input type="date" value={sch.due_date} onChange={(e) => handlePaymentScheduleChange(idx, 'due_date', e.target.value)} /></td>
                                <td><input type="text" value={sch.invoice_portion} onChange={(e) => handlePaymentScheduleChange(idx, 'invoice_portion', e.target.value)} /></td>
                                <td><input type="number" value={sch.payment_amount} onChange={(e) => handlePaymentScheduleChange(idx, 'payment_amount', e.target.value)} /></td>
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
                        <label>Auto Repeat</label>
                        <input type="text" name="auto_repeat" value={moreInfoData.auto_repeat} onChange={handleMoreInfoChange} />
                      </div>
                      <div className="form-group">
                        <label>Status <span className="required-star">*</span></label>
                        <select name="status" value={moreInfoData.status} onChange={handleMoreInfoChange}>
                          <option value="Draft">Draft</option>
                          <option value="Submitted">Submitted</option>
                          <option value="Ordered">Ordered</option>
                          <option value="Expired">Expired</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* Action Update Layer */}
              <div className="action-bar">
                <button type="button" className="btn-light-sm" onClick={() => navigate(-1)}>Cancel</button>
                <button type="submit" className="btn-success">Update Quotation</button>
              </div>
            </form>
          </div>
        </div>
      </div>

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
    </>
  );
};

export default QuotationDetail;