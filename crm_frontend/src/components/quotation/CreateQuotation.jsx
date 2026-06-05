import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import PaymentTermModal from '../modeOfPayment/PaymentTermModal';
import AccountModal from '../accounts/AccountModal';

const CreateQuotation = () => {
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

  // --- Accounts സ്റ്റേറ്റുകൾ ---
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

  // ---------- Fetch Data ----------


  const fetchPaymentTerms = async () => {
    try {
      const token = localStorage.getItem('access_token');
      // നിങ്ങളുടെ ബാക്കെൻഡ് URL ശരിയാണെന്ന് ഉറപ്പുവരുത്തുക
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
    
    // ഗ്രൂപ്പ് അല്ലാത്ത അക്കൗണ്ടുകൾ (Ledger) മാത്രം എടുക്കാൻ
    const response = await axios.get('http://localhost:8000/api/accounts/', {
  headers: { Authorization: `Bearer ${token}` }
});
    
    // 1. ഡാറ്റ കൃത്യമായി വരുന്നുണ്ടോ എന്നറിയാൻ ഇത് കൺസോളിൽ പ്രിന്റ് ചെയ്യും
    console.log("Accounts Data from Backend:", response.data);
    
    setAccountsList(response.data);
  } catch (error) {
    // 2. എറർ ഉണ്ടെങ്കിൽ അത് എന്താണെന്ന് കൂടുതൽ വ്യക്തമായി കാണിക്കും
    console.error("Error fetching accounts:");
    if (error.response) {
      // ബാക്കെൻഡിൽ നിന്നുള്ള എറർ (ഉദാ: 401 Unauthorized, 500 Server Error)
      console.error("Backend Error:", error.response.data);
      console.error("Status Code:", error.response.status);
    } else {
      // നെറ്റ്‌വർക്ക് പ്രശ്നങ്ങളോ CORS എററോ ആണെങ്കിൽ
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
      const endpoint = type === 'Customer' ? '/api/customers/' : '/api/leads/';
      const response = await axios.get(`http://localhost:8000${endpoint}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setPartyList(response.data);
      setSelectedParty('');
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
      console.log("Tax Categories Data:", response.data); // 👈 ithu check cheyyuka
      setTaxCategoryList(response.data);
    } catch (error) {
      console.error("Error fetching tax categories:", error);
    }
  };

  // ഡാറ്റ എടുക്കാനുള്ള ഫംഗ്ഷൻ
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

  // നിലവിലുള്ള useEffect-ൽ ഇതുകൂടി വിളിക്കുക
  useEffect(() => {
    fetchCurrencies();
    fetchPriceLists();
    fetchTaxCategories();
    fetchSalesTaxTemplates(); // 👈 ഇത് പുതുതായി ചേർത്തത്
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

  // ---------- Submit ----------
  const handleSubmit = async (e) => {
    e.preventDefault();
    const finalData = { ...header, items, taxes, totals, termsData, paymentSchedules, moreInfoData };
    try {
      const response = await axios.post('http://localhost:8000/api/quotations/', finalData);
      alert(`Success! Quotation saved with ID: ${response.data.quotation_id}`);
    } catch (error) {
      console.error('Error saving quotation:', error.response?.data || error);
      alert('Failed to save quotation. Check console.');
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
      font-size: 18px;
      font-weight: 700;
      color: #0f172a;
      margin: 0;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .quotation-subtitle {
      font-size: 13px;
      color: #64748b;
      font-weight: 400;
    }

    /* Tabs */
    .tab-bar {
      padding: 0 32px;
      border-bottom: 1px solid #e9ecf2;
      background: #ffffff;
    }

    .tab-list {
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
      max-height: calc(100vh - 180px);
    }

    /* Section Cards */
    .form-section-card {
      background: #ffffff;
      border: 1px solid #e9ecf2;
      border-radius: 20px;
      padding: 28px;
      margin-bottom: 28px;
      box-shadow: 0 6px 14px rgba(0, 0, 0, 0.02);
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
      font-size: 16px;
      font-weight: 700;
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
      font-size: 11px;
      font-weight: 700;
      color: #475569;
      text-transform: uppercase;
      letter-spacing: 0.6px;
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

    /* Tables */
    .data-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 13px;
    }

    .data-table th {
      text-align: left;
      padding: 12px 12px;
      background: #f8fafc;
      color: #475569;
      font-weight: 600;
      border-bottom: 1px solid #e2e8f0;
    }

    .data-table td {
      padding: 10px 12px;
      border-bottom: 1px solid #f1f5f9;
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
      font-size: 13px;
      font-weight: 500;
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
      font-weight: 600;
      color: white;
      cursor: pointer;
      font-family: 'Sora', sans-serif;
      box-shadow: 0 2px 6px rgba(9, 146, 104, 0.2);
    }

    /* Dropdown menus */
    .custom-dropdown-menu {
      position: absolute;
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
                Create Quotation
                <span className="quotation-subtitle">· Fill all required fields</span>
              </div>
            </div>
            <div style={{ marginLeft: 'auto', display: 'flex', gap: 12 }}>
              <button className="btn-light-sm">Customise Form</button>
              <button className="btn-light-sm" onClick={() => navigate(-1)}>✕</button>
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

          {/* Body */}
          <div className="quotation-body">
            <form onSubmit={handleSubmit}>
              {/* ========== DETAILS TAB ========== */}
              {activeTab === 'Details' && (
                <>
                  {/* Main Information Section */}
                  <div className="form-section-card">
                    <SectionHeader number={1} title="Main Information" />
                    <div className="two-column-grid">
                      <div className="form-group">
                        <label>Quotation To <span className="required-star">*</span></label>
                        <select
                          value={quotationTo}
                          onChange={(e) => setQuotationTo(e.target.value)}
                        >
                          <option value="Customer">Customer</option>
                          <option value="Lead">Lead</option>
                        </select>
                      </div>
                     <div className="form-group">
  <label>{quotationTo} Name <span className="required-star">*</span></label>
  <select
    value={selectedParty}
    onChange={(e) => {
      setSelectedParty(e.target.value);
      setHeader({ ...header, customer: e.target.value }); 
    }}
  >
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
                        <input
                          type="date"
                          name="date"
                          value={header.date}
                          onChange={handleHeaderChange}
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
                        <input type="date" name="valid_till" value={header.valid_till} onChange={handleHeaderChange} />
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
                        <div className="section-number">2</div>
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
                              <div className="dropdown-item" style={{ color: '#099268', fontWeight: 600 }} onClick={() => navigate('/currencies')}>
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
                              <div className="dropdown-item" style={{ color: '#099268', fontWeight: 600 }} onClick={() => navigate('/price-lists')}>
                                + Create a new Price List
                              </div>
                              <div className="dropdown-item" onClick={() => { setShowAdvancedPriceListSearch(true); setShowPriceListMenu(false); }}>
                                Advanced Search
                              </div>
                            </div>
                          )}
                        </div>

                        {/* 3. Exchange Rate (Bottom Left) - പുതിയതായി ചേർത്തത് */}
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
                          <label style={{ margin: 0, textTransform: 'none', fontSize: 14, cursor: 'pointer' }} onClick={() => handleHeaderChange({ target: { name: 'ignore_pricing_rule', type: 'checkbox', checked: !header.ignore_pricing_rule }})}>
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
                  <div className="form-section-card">
                    <SectionHeader number={3} title="Items" />
                    <div style={{ overflowX: 'auto' }}>
                      <table className="data-table">
                        <thead>
                          <tr>
                            <th style={{ width: 30 }}><input type="checkbox" /></th>
                            <th>#</th>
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
                              <td><input type="checkbox" /></td>
                              <td>{idx + 1}</td>
                              <td>
                                <input
                                  type="text"
                                  value={item.item_code}
                                  onChange={(e) => handleItemChange(idx, 'item_code', e.target.value)}
                                  style={{ width: '100%', border: 'none', background: 'transparent', padding: '8px 0' }}
                                />
                              </td>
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
                              <td className="btn-icon">✎</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 16 }}>
                      <div style={{ display: 'flex', gap: 12 }}>
                        <button type="button" className="btn-light-sm" onClick={addItemRow}>Add row</button>
                        <button type="button" className="btn-light-sm">Add multiple</button>
                      </div>
                      <div style={{ display: 'flex', gap: 12 }}>
                        <button type="button" className="btn-light-sm">Download</button>
                        <button type="button" className="btn-light-sm">Upload</button>
                      </div>
                    </div>

                    <div className="two-column-grid" style={{ marginTop: 24 }}>
                      <div className="form-group">
                        <label>Total Quantity</label>
                        <input type="text" readOnly value={totals.total_qty} />
                      </div>
                      <div className="form-group">
                        <label>Total (INR)</label>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                          <span>₹</span>
                          <input type="text" readOnly value={totals.net_total.toFixed(2)} />
                        </div>
                      </div>
                    </div>
                  </div>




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
    onFocus={() => setShowTaxMenu(true)}
    placeholder="Search Tax Category..."
  />
  
  {/* പഴയ കോഡ് മാറ്റി ഇത് നൽകുക */}
{showTaxMenu && (
  <div className="custom-dropdown-menu">
    {taxCategoryList
      .filter((tc) => {
        // Backend-ൽ നിന്നുള്ള ശരിയായ ഫീൽഡ് name ഉപയോഗിക്കുക
        const searchName = tc.tax_category_name || tc.name || tc.title || '';
        return searchName.toLowerCase().includes(taxSearch.toLowerCase());
      })
      .map((tc) => {
        const displayName = tc.tax_category_name || tc.name || tc.title;
        
        return (
          <div
            key={tc.id}
            className="dropdown-item"
            onClick={() => {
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
    navigate('/tax-categories');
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
                     <div style={{ overflowX: 'auto', marginTop: 12, minHeight: '300px' }}> 
                        <table className="data-table">
                          <thead>
                            <tr>
                              <th><input type="checkbox" /></th>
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
                                <td><input type="checkbox" /></td>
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
      {/* Create New Account Button */}
      <div 
        className="dropdown-item" 
        style={{ color: '#099268', fontWeight: 600, borderTop: '1px solid #eee' }} 
        onMouseDown={(e) => e.preventDefault()} 
        onClick={() => {
          navigate('/accounts/new'); // 👈 പേജിലേക്ക് പോകാൻ ഇത് കൊടുക്കുക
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
                                <td className="btn-icon">✎</td>
                              </tr>
                            ))}
                            {taxes.length === 0 && (
                              <tr><td colSpan="9" style={{ textAlign: 'center', padding: 24 }}>No rows</td></tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                      <button type="button" className="btn-light-sm" onClick={addTaxRow} style={{ marginTop: 12 }}>Add row</button>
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
          navigate('/payment-terms-templates/new'); // 👈 Create പേജിന്റെ ശരിയായ URL കൊടുക്കുക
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
                      <div style={{ overflowX: 'auto', marginTop: 12, minHeight: '300px', paddingBottom: '100px' }}>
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
                // Optionally: നിങ്ങൾക്ക് വേണമെങ്കിൽ description, portion ഒക്കെ ഇവിടെ തന്നെ ഓട്ടോമാറ്റിക് ആയി ഫിൽ ചെയ്യാം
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
    setShowPaymentTermModal(true); // 👈 ഇതാണ് മാറ്റിയത് 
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
                                <td><input type="date" value={sch.due_date} onChange={(e) => handlePaymentScheduleChange(idx, 'due_date', e.target.value)} /></td>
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
                      <div className="form-group">
                        <label>Terms</label>
                        <input type="text" name="terms" value={termsData.terms} onChange={handleTermsChange} />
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
                    <SectionHeader number={1} title="Additional Information" />
                    <div className="two-column-grid">
                      <div className="form-group">
                        <label>Auto Repeat</label>
                        <input type="text" name="auto_repeat" value={moreInfoData.auto_repeat} onChange={handleMoreInfoChange} />
                      </div>
                    </div>
                  </div>

                  <div className="form-section-card">
                    <SectionHeader number={2} title="Print Settings" />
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
                    <SectionHeader number={3} title="Lost Reasons & Competitors" />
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
                    <SectionHeader number={4} title="UTM Analytics" />
                    <div className="two-column-grid">
                      <div className="form-group">
                        <label>Source</label>
                        <input type="text" name="source" value={moreInfoData.source} onChange={handleMoreInfoChange} />
                      </div>
                      <div className="form-group">
                        <label>Campaign</label>
                        <input type="text" name="campaign" value={moreInfoData.campaign} onChange={handleMoreInfoChange} />
                      </div>
                      <div className="form-group">
                        <label>Medium</label>
                        <input type="text" name="medium" value={moreInfoData.medium} onChange={handleMoreInfoChange} />
                      </div>
                      <div className="form-group">
                        <label>Content</label>
                        <input type="text" name="content" value={moreInfoData.content} onChange={handleMoreInfoChange} />
                      </div>
                    </div>
                  </div>

                  <div className="form-section-card">
                    <SectionHeader number={5} title="Additional Info" />
                    <div className="two-column-grid">
                      <div className="form-group">
                        <label>Status <span className="required-star">*</span></label>
                        <select name="status" value={moreInfoData.status} onChange={handleMoreInfoChange}>
                          <option value="Draft">Draft</option>
                          <option value="Submitted">Submitted</option>
                          <option value="Ordered">Ordered</option>
                          <option value="Expired">Expired</option>
                        </select>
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

              {/* Action Buttons */}
              <div className="action-bar">
                <div className="required-hint">Fields marked * are required</div>
                <button type="button" className="btn-light-sm" onClick={() => navigate(-1)}>Cancel</button>
                <button type="submit" className="btn-success">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  Create Quotation
                </button>
              </div>
            </form>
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
      fetchPaymentTerms(); // 👈 പുതിയത് ഉണ്ടാക്കിയ ശേഷം ലിസ്റ്റ് അപ്ഡേറ്റ് ചെയ്യാൻ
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

    </>
  );
};

export default CreateQuotation;