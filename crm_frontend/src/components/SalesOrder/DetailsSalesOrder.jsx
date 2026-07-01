import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

const DetailsSalesOrder = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [activeSection, setActiveSection] = useState("details");
  const [expandedSidebarItems, setExpandedSidebarItems] = useState({ 
    assignedTo: false, 
    attachments: false, 
    tags: false, 
    share: false 
  });

  const toggleSidebarItem = (key) => setExpandedSidebarItems(prev => ({ ...prev, [key]: !prev[key] }));

  // ---------- Main Form Data ----------
  const [formData, setFormData] = useState({
    customer: '', delivery_date: '', order_type: '',
    current_date: new Date().toISOString().split('T')[0],
    series: '', cost_center: '', project: '', currency: 'AED',
    price_list: '', tax_category: '', sales_taxes_template: '',
    total_quantity: 0, subtotal: 0, total_taxes: 0, net_total: 0,
    grand_total: 0, advance_paid: 0, additional_discount_amount: 0,
    additional_discount_percent: 0, additional_discount_on: 'Grand Total', 
    coupon_code: '', payment_terms: '', delivery_terms: '',
    tc_name: '', tc_details: '', source: '', campaign: '',
    inter_company_order_reference: '', company: '', amended_from: '',
    sales_partner: '', commission_rate: 0, total_commission: 0, mode_of_payment: '',
  });

  // ---------- Lists State ----------
  const [items, setItems] = useState([]);
  const [sales_taxes, setSalesTaxes] = useState([]);
  const [payment_schedule, setPaymentSchedule] = useState([]);
  const [tcDetails, setTcDetails] = useState("");
  const tcEditorRef = useRef(null);
  const [tcActiveFormats, setTcActiveFormats] = useState({ bold: false, italic: false, underline: false });

  // ---------- Fetched Data for Dropdowns ----------
  const [customers, setCustomers] = useState([]);
  const [seriesOptions, setSeriesOptions] = useState([]);
  const [currencies, setCurrencies] = useState([]);
  const [priceLists, setPriceLists] = useState([]);
  const [paymentModes, setPaymentModes] = useState([]);
  const [taxCategories, setTaxCategories] = useState([]);
  const [salesTaxesTemplates, setSalesTaxesTemplates] = useState([]);
  const [availableItems, setAvailableItems] = useState([]);
  const [accounts, setAccounts] = useState([]);

  const API_BASE_URL = "http://127.0.0.1:8000/api";

  // ---------- Fetch All Dropdown Data ----------
  useEffect(() => {
    const fetchAllData = async () => {
      const token = localStorage.getItem("token"); 
      const headers = {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}` 
      };

      try {
        // Fetch Accounts
        fetch(`${API_BASE_URL}/accounts/`, { method: "GET", headers })
          .then(res => res.ok ? res.json() : [])
          .then(data => {
            if (Array.isArray(data)) setAccounts(data);
            else if (data && Array.isArray(data.data)) setAccounts(data.data);
            else setAccounts([]);
          })
          .catch(err => console.error("Error fetching accounts:", err));

        // Fetch Items
        fetch(`${API_BASE_URL}/items/`, { method: "GET", headers })
          .then(res => res.ok ? res.json() : [])
          .then(data => {
            if (Array.isArray(data)) setAvailableItems(data);
            else if (data && Array.isArray(data.data)) setAvailableItems(data.data);
            else setAvailableItems([]);
          })
          .catch(err => console.error("Error fetching items:", err));

        // Fetch Customers
        fetch(`${API_BASE_URL}/customers/`, { method: "GET", headers })
          .then(res => res.ok ? res.json() : [])
          .then(data => setCustomers(data))
          .catch(err => console.error("Error fetching customers:", err));

        // Fetch Naming Series
        fetch(`${API_BASE_URL}/naming-series-setup/Opportunity`, { method: "GET", headers })
          .then(res => res.ok ? res.json() : [])
          .then(data => setSeriesOptions(data))
          .catch(err => console.error("Error fetching series:", err));

        // Fetch Currencies
        fetch(`${API_BASE_URL}/currencies?t=${new Date().getTime()}`, { method: "GET", headers })
          .then(res => res.ok ? res.json() : [])
          .then(data => setCurrencies(data))
          .catch(err => console.error("Error fetching currencies:", err));

        // Fetch Price Lists
        fetch(`${API_BASE_URL}/price-lists`, { method: "GET", headers })
          .then(res => res.ok ? res.json() : [])
          .then(data => setPriceLists(data))
          .catch(err => console.error("Error fetching price lists:", err));

        // Fetch Mode of Payment
        fetch(`${API_BASE_URL}/mode-of-payment`, { method: "GET", headers })
          .then(res => res.ok ? res.json() : [])
          .then(data => setPaymentModes(data))
          .catch(err => console.error("Error fetching payment modes:", err));

        // Fetch Tax Categories
        fetch(`${API_BASE_URL}/tax-categories/`, { method: "GET", headers })
          .then(res => res.ok ? res.json() : [])
          .then(data => setTaxCategories(data))
          .catch(err => console.error("Error fetching tax categories:", err));

        // Fetch Sales Taxes Templates
        fetch(`${API_BASE_URL}/sales-taxes-templates`, { method: "GET", headers })
          .then(res => res.ok ? res.json() : [])
          .then(data => setSalesTaxesTemplates(data))
          .catch(err => console.error("Error fetching tax templates:", err));

      } catch (err) {
        console.error("Network error while fetching API data:", err);
      }
    };

    fetchAllData();
  }, []);

  // ---------- Fetch Order Details on Load ----------
  useEffect(() => {
    const fetchOrderDetails = async () => {
      try {
        const response = await fetch(`http://127.0.0.1:8000/api/sales-orders/${id}`);
        if (response.ok) {
          const data = await response.json();
          // Populate main form
          setFormData({
            customer: data.customer || '',
            delivery_date: data.delivery_date || '',
            order_type: data.order_type || '',
            current_date: data.current_date || new Date().toISOString().split('T')[0],
            series: data.series || '',
            cost_center: data.cost_center || '',
            project: data.project || '',
            currency: data.currency || 'AED',
            price_list: data.price_list || '',
            tax_category: data.tax_category || '',
            sales_taxes_template: data.sales_taxes_template || '',
            mode_of_payment: data.mode_of_payment || '',
            payment_terms: data.payment_terms || '',
            delivery_terms: data.delivery_terms || '',
            tc_name: data.tc_name || '',
            tc_details: data.tc_details || '',
            source: data.source || '',
            campaign: data.campaign || '',
            inter_company_order_reference: data.inter_company_order_reference || '',
            company: data.company || '',
            amended_from: data.amended_from || '',
            sales_partner: data.sales_partner || '',
            commission_rate: data.commission_rate || 0,
            total_commission: data.total_commission || 0,
            total_quantity: data.total_quantity || 0,
            subtotal: data.subtotal || 0,
            total_taxes: data.total_taxes || 0,
            net_total: data.net_total || 0,
            grand_total: data.grand_total || 0,
            advance_paid: data.advance_paid || 0,
            additional_discount_amount: data.additional_discount_amount || 0,
            additional_discount_percent: data.additional_discount_percent || 0,
            additional_discount_on: data.additional_discount_on || 'Grand Total',
            coupon_code: data.coupon_code || ''
          });

          // Populate items array
          if (data.items && data.items.length > 0) {
             setItems(data.items.map(item => ({...item, id: item.id || Date.now() + Math.random()})));
          } else {
             setItems([{ id: Date.now(), item_code: '', item_name: '', qty: 0, rate: 0, amount: 0, tax: 0, discount: 0, total: 0 }]);
          }

          // Populate taxes array
          if (data.sales_taxes && data.sales_taxes.length > 0) {
             setSalesTaxes(data.sales_taxes.map(tax => ({...tax, id: tax.id || Date.now() + Math.random()})));
          } else {
             setSalesTaxes([{ id: Date.now(), type: '', account_head: '', tax_rate: 0, amount: 0, total: 0 }]);
          }

          // Populate payment schedule
          if (data.payment_schedule && data.payment_schedule.length > 0) {
            setPaymentSchedule(data.payment_schedule.map(p => ({...p, id: p.id || Date.now() + Math.random()})));
          }

          // Populate TC details
          if (data.tc_details) {
            setTcDetails(data.tc_details);
          }

        } else {
          setError("Failed to load order details");
        }
      } catch (err) {
        setError("Network error. Please check backend.");
      } finally {
        setLoading(false);
      }
    };
    fetchOrderDetails();
  }, [id]);

  // ---------- Handlers for Main Form ----------
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // ---------- Items Handlers ----------
  const handleAddItemRow = () => {
    setItems([...items, { id: Date.now(), item_code: '', item_name: '', qty: 0, rate: 0, amount: 0, tax: 0, discount: 0, total: 0 }]);
  };

  const handleRemoveItemRow = (idToRemove) => {
    if (items.length > 1) setItems(items.filter(item => item.id !== idToRemove));
  };

  const handleItemChange = (idToChange, field, value) => {
    const updatedItems = items.map(item => {
      if (item.id === idToChange) {
        const updated = { ...item, [field]: value };
        if (field === 'qty' || field === 'rate') {
          updated.amount = Number(updated.qty || 0) * Number(updated.rate || 0);
        }
        if (field === 'tax' || field === 'discount' || field === 'qty' || field === 'rate') {
          const amount = updated.amount;
          const taxVal = Number(updated.tax || 0);
          const discountVal = Number(updated.discount || 0);
          updated.total = amount + (amount * taxVal / 100) - discountVal;
        }
        return updated;
      }
      return item;
    });
    setItems(updatedItems);
  };

  // ---------- Sales Taxes Handlers ----------
  const handleAddTaxRow = () => {
    setSalesTaxes([...sales_taxes, { id: Date.now(), type: '', account_head: '', tax_rate: 0, amount: 0, total: 0 }]);
  };

  const handleRemoveTaxRow = (idToRemove) => {
    if (sales_taxes.length > 1) setSalesTaxes(sales_taxes.filter(tax => tax.id !== idToRemove));
  };

  const handleTaxChange = (idToChange, field, value) => {
    const updatedTaxes = sales_taxes.map(tax => {
      if (tax.id === idToChange) {
        const updated = { ...tax, [field]: value };
        if (field === 'amount' || field === 'tax_rate') {
          updated.total = (Number(updated.amount || 0) * Number(updated.tax_rate || 0)) / 100;
        }
        return updated;
      }
      return tax;
    });
    setSalesTaxes(updatedTaxes);
  };

  // ---------- Payment Schedule Handlers ----------
  const handleAddPaymentRow = () => setPaymentSchedule([...payment_schedule, { id: Date.now(), payment_term: "", description: "", due_date: "", invoice_portion: 0, payment_amount: 0 }]);
  const handleRemovePaymentRow = (id) => setPaymentSchedule(payment_schedule.filter(r => r.id !== id));
  const handlePaymentRowChange = (id, field, value) => setPaymentSchedule(payment_schedule.map(r => r.id === id ? { ...r, [field]: value } : r));

  // ---------- TC Editor Handlers ----------
  const execTcFormat = (cmd) => { document.execCommand(cmd, false, null); tcEditorRef.current?.focus(); updateTcFormats(); };
  const updateTcFormats = () => setTcActiveFormats({ bold: document.queryCommandState("bold"), italic: document.queryCommandState("italic"), underline: document.queryCommandState("underline") });

  // ---------- Additional Discount Handlers ----------
  const handleDiscountPercentChange = (percent) => {
    const percentVal = Number(percent) || 0;
    let base = formData.additional_discount_on === 'Net Total' ? formData.net_total : formData.grand_total;
    if (isNaN(base)) base = 0;
    const discountAmount = (base * percentVal) / 100;
    setFormData(prev => ({ ...prev, additional_discount_percent: percentVal, additional_discount_amount: discountAmount }));
  };

  const handleDiscountAmountChange = (amount) => {
    const amountVal = Number(amount) || 0;
    setFormData(prev => ({ ...prev, additional_discount_amount: amountVal, additional_discount_percent: 0 }));
  };

  // ---------- Global Recalculation Effect ----------
  useEffect(() => {
    if (loading) return;
    const tQty = items.reduce((sum, i) => sum + Number(i.qty || 0), 0);
    const tSubtotal = items.reduce((sum, i) => sum + Number(i.amount || 0), 0);
    const tTaxes = sales_taxes.reduce((sum, tax) => sum + Number(tax.total || 0), 0);
    const netBeforeDiscount = tSubtotal + tTaxes;

    let discount = formData.additional_discount_amount;
    if (formData.additional_discount_percent > 0 && (formData.additional_discount_on === 'Net Total' || formData.additional_discount_on === 'Grand Total')) {
      let base = formData.additional_discount_on === 'Net Total' ? netBeforeDiscount : formData.grand_total;
      if (isNaN(base)) base = 0;
      discount = (base * formData.additional_discount_percent) / 100;
    }

    const netTotal = netBeforeDiscount - discount;
    const grandTotal = netTotal;

    setFormData(prev => ({
      ...prev, total_quantity: tQty, subtotal: tSubtotal, total_taxes: tTaxes,
      net_total: netTotal, grand_total: grandTotal, additional_discount_amount: discount
    }));
  }, [items, sales_taxes, formData.additional_discount_percent, formData.additional_discount_amount, formData.additional_discount_on, loading]);

  // ---------- UPDATE Action (PUT Request) ----------
  const handleUpdate = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    const payload = { ...formData, items, sales_taxes, payment_schedule, tc_details: tcDetails };
    
    try {
      const response = await fetch(`http://127.0.0.1:8000/api/sales-orders/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        alert("Sales Order Updated Successfully!");
        navigate('/sales-orders');
      } else {
        const errorData = await response.json();
        alert(`Error: ${errorData.detail || 'Failed to update order'}`);
      }
    } catch (error) {
      alert("Network error. Make sure the backend server is running.");
    } finally {
      setIsSaving(false);
    }
  };

  const getInitials = (name) => { if (!name) return "SO"; return name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2); };

  const navLinks = [
    { key: "details", label: "Details" },
    { key: "terms", label: "Terms" },
    { key: "more", label: "More Info" }
  ];

  const metaItems = [
    { key: "assignedTo", label: "Assigned To" },
    { key: "attachments", label: "Attachments" },
    { key: "tags", label: "Tags" },
    { key: "share", label: "Share" },
  ];

  // ---------- Styles (Same as CreateSalesOrder) ----------
  const css = `
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600;700&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    .so-shell { background: #f4f5fa; min-height: 100vh; display: flex; flex-direction: column; font-family: 'DM Sans', sans-serif; }
    .so-topbar { height: 58px; padding: 0 24px; border-bottom: 1px solid #e2e8f0; background: #ffffff; display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; z-index: 20; }
    .so-topbar-left { display: flex; align-items: center; gap: 12px; }
    .so-topbar-icon { width: 32px; height: 32px; border-radius: 8px; background: linear-gradient(135deg, #0e8a66, #0a6b50); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .so-topbar-title { font-family: 'Sora', sans-serif; font-size: 15px; font-weight: 600; color: #1c1b2e; }
    .so-topbar-sub { font-size: 12px; color: #9b98b8; font-weight: 400; margin-left: 6px; }
    .so-topbar-right { display: flex; align-items: center; gap: 10px; }
    .so-btn { height: 36px; padding: 0 18px; border-radius: 7px; font-size: 13.5px; font-weight: 600; cursor: pointer; font-family: 'DM Sans', sans-serif; transition: all 0.18s; border: none; display: flex; align-items: center; gap: 7px; outline: none; }
    .so-btn-secondary { background: #ffffff; border: 1px solid #cbd5e1; color: #475569; }
    .so-btn-secondary:hover { background: #f8fafc; border-color: #94a3b8; }
    .so-btn-primary { background: #099268; color: #ffffff; border: 1px solid transparent; }
    .so-btn-primary:hover { background: #087f5b; }
    .so-btn-primary:disabled { background: #94a3b8; cursor: not-allowed; }
    .so-btn-icon { width: 36px; height: 36px; padding: 0; border-radius: 7px; background: #ffffff; border: 1px solid #e2e8f0; color: #64748b; font-size: 17px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.18s; }
    .so-btn-icon:hover { background: #f8fafc; color: #1e293b; }
    .so-body { flex: 1; display: flex; overflow: hidden; }
    .so-sidebar { width: 220px; flex-shrink: 0; background: #ffffff; border-right: 1px solid #e2e8f0; display: flex; flex-direction: column; overflow-y: auto; padding-bottom: 24px; }
    .so-sidebar::-webkit-scrollbar { width: 4px; }
    .so-sidebar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 4px; }
    .so-avatar-block { padding: 28px 20px 20px; display: flex; flex-direction: column; align-items: center; gap: 8px; border-bottom: 1px solid #f1f5f9; }
    .so-avatar { width: 80px; height: 80px; border-radius: 16px; background: #e2e8f0; display: flex; align-items: center; justify-content: center; font-family: 'Sora', sans-serif; font-size: 22px; font-weight: 700; color: #64748b; letter-spacing: 1px; flex-shrink: 0; }
    .so-avatar-name { font-size: 12.5px; font-weight: 600; color: #475569; text-align: center; word-break: break-all; }
    .so-nav { padding: 14px 10px 0; }
    .so-nav-link { display: flex; align-items: center; gap: 9px; padding: 9px 12px; border-radius: 8px; font-size: 13.5px; font-weight: 500; color: #64748b; cursor: pointer; transition: all 0.15s; border: none; background: transparent; width: 100%; text-align: left; position: relative; }
    .so-nav-link:hover { background: #f8fafc; color: #1e293b; }
    .so-nav-link.active { background: #f0fdf9; color: #099268; font-weight: 600; }
    .so-nav-link.active::before { content: ''; position: absolute; left: 0; top: 6px; bottom: 6px; width: 3px; background: #099268; border-radius: 0 3px 3px 0; }
    .so-nav-link-dot { width: 6px; height: 6px; border-radius: 50%; background: currentColor; flex-shrink: 0; opacity: 0.5; }
    .so-nav-link.active .so-nav-link-dot { opacity: 1; }
    .so-meta-divider { height: 1px; background: #f1f5f9; margin: 14px 10px; }
    .so-meta-item { display: flex; align-items: center; justify-content: space-between; padding: 8px 14px; cursor: pointer; transition: background 0.15s; border-radius: 8px; margin: 1px 6px; }
    .so-meta-item:hover { background: #f8fafc; }
    .so-meta-item-left { display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 500; color: #475569; }
    .so-meta-add { width: 22px; height: 22px; border-radius: 6px; background: #f1f5f9; display: flex; align-items: center; justify-content: center; color: #64748b; font-size: 14px; font-weight: 700; transition: all 0.15s; flex-shrink: 0; border: none; cursor: pointer; }
    .so-meta-add:hover { background: #e2e8f0; color: #1e293b; }
    .so-meta-expand { padding: 6px 20px 10px; font-size: 12px; color: #94a3b8; font-style: italic; }
    .so-main { flex: 1; overflow-y: auto; padding: 28px 32px 40px; background: #f4f5fa; }
    .so-main::-webkit-scrollbar { width: 6px; }
    .so-main::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
    .so-card { background: #ffffff; border: 1px solid #e9ecf2; border-radius: 12px; padding: 24px; box-shadow: 0 2px 8px rgba(15,14,30,0.03); margin-bottom: 20px; }
    .so-card-header { display: flex; align-items: center; gap: 12px; margin-bottom: 22px; padding-bottom: 14px; border-bottom: 1px solid #f1f5f9; }
    .so-section-badge { background: #099268; color: #fff; width: 24px; height: 24px; border-radius: 50%; font-size: 12px; font-weight: 700; font-family: 'Sora', sans-serif; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .so-card-title { font-family: 'Sora', sans-serif; font-size: 14.5px; font-weight: 700; color: #0f172a; }
    .so-two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 16px 20px; }
    .so-span2 { grid-column: span 2; }
    .so-fg { display: flex; flex-direction: column; gap: 6px; }
    .so-label { font-size: 11px; font-weight: 700; color: #475569; text-transform: uppercase; letter-spacing: 0.5px; }
    .so-star { color: #ef4444; }
    .so-input, .so-select { height: 38px; padding: 0 11px; border: 1px solid #cbd5e1; border-radius: 7px; font-size: 13.5px; font-family: 'DM Sans', sans-serif; color: #1e293b; background: #ffffff; outline: none; width: 100%; transition: border-color 0.15s, box-shadow 0.15s; }
    .so-input:focus, .so-select:focus { border-color: #099268; box-shadow: 0 0 0 3px rgba(9,146,104,0.08); }
    .so-input.ro { background: #f8fafc; cursor: not-allowed; color: #64748b; }
    .so-table-wrap { border: 1px solid #e2e8f0; border-radius: 8px; overflow-x: auto; }
    .so-table { min-width: 820px; width: 100%; border-collapse: collapse; }
    .so-table th { background: #f8fafc; padding: 10px 13px; font-size: 11.5px; font-weight: 600; color: #475569; border-bottom: 1px solid #e2e8f0; white-space: nowrap; }
    .so-table td { padding: 7px 10px; border-bottom: 1px solid #f1f5f9; vertical-align: middle; }
    .so-table tr:last-child td { border-bottom: none; }
    .so-ti { width: 100%; min-width: 80px; height: 32px; padding: 0 9px; border: 1px solid transparent; border-radius: 6px; font-size: 13px; font-family: 'DM Sans', sans-serif; background: transparent; outline: none; color: #1e293b; transition: border-color 0.15s; }
    .so-ti:hover, .so-ti:focus { border-color: #cbd5e1; background: #ffffff; }
    .so-ti.num { border: 1px solid #e2e8f0; text-align: right; background: #fafafa; }
    .so-ti.num:focus { border-color: #099268; background: #fff; }
    .ro-cell { display: flex; align-items: center; background: #f8fafc; border-radius: 6px; padding: 0 9px; height: 32px; color: #475569; font-size: 13px; }
    .ro-cell.green { color: #099268; font-weight: 600; }
    .del-btn { cursor: pointer; color: #cbd5e1; font-size: 15px; font-weight: 700; display: flex; align-items: center; justify-content: center; transition: color 0.15s; background: none; border: none; padding: 4px; border-radius: 4px; }
    .del-btn:hover { color: #ef4444; background: #fef2f2; }
    .so-table-actions { display: flex; justify-content: space-between; align-items: center; margin-top: 14px; flex-wrap: wrap; gap: 10px; }
    .so-btn-ghost { background: #ffffff; border: 1px solid #e2e8f0; color: #475569; padding: 5px 13px; border-radius: 6px; font-size: 12.5px; font-weight: 500; cursor: pointer; transition: all 0.15s; font-family: 'DM Sans', sans-serif; }
    .so-btn-ghost:hover { background: #f8fafc; border-color: #94a3b8; }
    .so-totals-row { display: flex; justify-content: flex-end; margin-top: 20px; }
    .so-totals-panel { width: 100%; max-width: 440px; display: flex; flex-direction: column; gap: 12px; }
    .so-sum-label { font-size: 12.5px; color: #64748b; font-weight: 500; margin-bottom: 4px; display: block; }
    .so-sum-input { height: 38px; padding: 0 11px; border: 1px solid #e2e8f0; border-radius: 7px; font-size: 13.5px; font-family: 'DM Sans', sans-serif; color: #64748b; background: #f8fafc; width: 100%; outline: none; }
    .so-sum-input.editable { background: #ffffff; border-color: #cbd5e1; color: #1e293b; transition: border-color 0.15s, box-shadow 0.15s; }
    .so-sum-input.editable:focus { border-color: #099268; box-shadow: 0 0 0 3px rgba(9,146,104,0.08); }
    .so-sum-input.bold { font-weight: 700; color: #0f172a; font-size: 14.5px; }
    .so-divider { border: 0; border-top: 1px solid #e9ecf2; margin: 20px 0; }
    .so-itemfooter { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-top: 20px; }
    .so-disc-card { border: 1px solid #e9ecf2; border-radius: 9px; padding: 18px 20px; background: #fafbfc; }
    .so-disc-head { display: flex; align-items: center; gap: 7px; font-family: 'Sora', sans-serif; font-size: 13.5px; font-weight: 600; color: #1e293b; margin-bottom: 16px; }
    .so-footer { height: 62px; padding: 0 32px; border-top: 1px solid #e2e8f0; background: #ffffff; display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; }
    .so-footer-hint { font-size: 12px; color: #94a3b8; font-weight: 500; }
    .so-editor-wrap { border: 1px solid #cbd5e1; border-radius: 7px; overflow: hidden; background: #fff; }
    .so-editor-toolbar { background: #f8fafc; padding: 6px 10px; border-bottom: 1px solid #cbd5e1; display: flex; gap: 4px; flex-wrap: wrap; align-items: center; }
    .so-editor-content { min-height: 180px; padding: 12px 14px; outline: none; font-size: 13.5px; font-family: 'DM Sans', sans-serif; color: #1e293b; line-height: 1.7; }
    @media (max-width: 900px) { .so-sidebar { display: none; } .so-two-col { grid-template-columns: 1fr; } .so-span2 { grid-column: span 1; } .so-itemfooter { grid-template-columns: 1fr; } }
  `;

  if (loading) return (
    <>
      <style>{css}</style>
      <div className="so-shell" style={{ justifyContent: 'center', alignItems: 'center' }}>
        <div style={{ fontSize: '18px', color: '#64748b' }}>Loading Order Data...</div>
      </div>
    </>
  );
  
  if (error) return (
    <>
      <style>{css}</style>
      <div className="so-shell" style={{ justifyContent: 'center', alignItems: 'center' }}>
        <div style={{ fontSize: '18px', color: '#ef4444' }}>{error}</div>
      </div>
    </>
  );

  return (
    <>
      <style>{css}</style>
      <div className="so-shell">

        {/* TOP BAR */}
        <div className="so-topbar">
          <div className="so-topbar-left">
            <div className="so-topbar-icon">
              <svg viewBox="0 0 24 24" style={{ width: 15, height: 15, stroke: "#fff", fill: "none", strokeWidth: 2 }}>
                <path d="M9 11l3 3L22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
              </svg>
            </div>
            <span className="so-topbar-title">
              Edit Sales Order
              <span className="so-topbar-sub">· {formData.series || `SO-${id}`}</span>
            </span>
          </div>
          <div className="so-topbar-right">
            <button type="button" className="so-btn so-btn-secondary" onClick={() => navigate('/sales-orders')}>Cancel</button>
            <button type="button" className="so-btn so-btn-primary" onClick={handleUpdate} disabled={isSaving}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}>
                <polyline points="20 6 9 17 4 12" />
              </svg>
              {isSaving ? "Updating..." : "Update"}
            </button>
            <button type="button" className="so-btn-icon">⋮</button>
            <button type="button" className="so-btn-icon" onClick={() => navigate('/sales-orders')}>✕</button>
          </div>
        </div>

        {/* BODY */}
        <div className="so-body">

          {/* SIDEBAR */}
          <aside className="so-sidebar">
            <div className="so-avatar-block">
              <div className="so-avatar">{getInitials(formData.customer)}</div>
              <div className="so-avatar-name">{formData.customer || "Sales Order"}</div>
            </div>
            <div className="so-nav">
              {navLinks.map(link => (
                <button
                  key={link.key}
                  className={`so-nav-link${activeSection === link.key ? " active" : ""}`}
                  onClick={() => setActiveSection(link.key)}
                >
                  <span className="so-nav-link-dot" />
                  {link.label}
                </button>
              ))}
            </div>
            <div className="so-meta-divider" />
            {metaItems.map(item => (
              <div key={item.key}>
                <div className="so-meta-item" onClick={() => toggleSidebarItem(item.key)}>
                  <div className="so-meta-item-left">{item.label}</div>
                  <button className="so-meta-add" onClick={e => { e.stopPropagation(); toggleSidebarItem(item.key); }}>
                    {expandedSidebarItems[item.key] ? "−" : "+"}
                  </button>
                </div>
                {expandedSidebarItems[item.key] && (
                  <div className="so-meta-expand">No {item.label.toLowerCase()} yet.</div>
                )}
              </div>
            ))}
          </aside>

          {/* MAIN */}
          <main className="so-main">
            <form onSubmit={handleUpdate}>

              {/* ══ DETAILS TAB ══ */}
              {activeSection === "details" && (
                <>
                  {/* 1. General Details */}
                  <div className="so-card">
                    <div className="so-card-header">
                      <div className="so-section-badge">1</div>
                      <span className="so-card-title">General Details</span>
                    </div>
                    <div className="so-two-col">
                      <div className="so-fg so-span2">
                        <label className="so-label">Customer <span className="so-star">*</span></label>
                        <select 
                          className="so-select" 
                          name="customer" 
                          value={formData.customer} 
                          onChange={(e) => {
                            if (e.target.value === "CREATE_NEW") {
                              navigate("/create-customer");   
                            } else {
                              handleChange(e);
                            }
                          }} 
                          required
                        >
                          <option value="" disabled>Select a customer...</option>
                          {customers.map((cust, index) => (
                            <option key={cust.id || index} value={cust.customer_name || cust.name || cust.id}> 
                              {cust.customer_name || cust.name} 
                            </option>
                          ))}
                          <option value="CREATE_NEW" style={{ fontWeight: "bold", color: "#099268" }}>+ Create a new Customer</option>
                        </select>
                      </div>

                      <div className="so-fg">
                        <label className="so-label">Current Date</label>
                        <input className="so-input" type="date" name="current_date" value={formData.current_date} onChange={handleChange} />
                      </div>
                      <div className="so-fg">
                        <label className="so-label">Delivery Date</label>
                        <input className="so-input" type="date" name="delivery_date" value={formData.delivery_date} onChange={handleChange} />
                      </div>
                      <div className="so-fg">
                        <label className="so-label">Order Type</label>
                        <select className="so-select" name="order_type" value={formData.order_type} onChange={handleChange}>
                          <option value="">Select Type</option>
                          <option value="Sales">Sales</option>
                          <option value="Maintenance">Maintenance</option>
                        </select>
                      </div>
                      <div className="so-fg">
                        <label className="so-label">Series</label>
                        <select 
                          className="so-select" 
                          name="series" 
                          value={formData.series} 
                          onChange={(e) => {
                            if (e.target.value === "CREATE_NEW") {
                              navigate("/naming-series");  
                            } else {
                              handleChange(e);
                            }
                          }}
                        >
                          <option value="" disabled>Select Series...</option>
                          {(Array.isArray(seriesOptions) ? seriesOptions : []).map((item, index) => (
                            <option key={item.id || index} value={item.name || item.id}> 
                              {item.name} 
                            </option>
                          ))}
                          <option value="CREATE_NEW" style={{ fontWeight: "bold", color: "#099268" }}>
                            + Create a new Series
                          </option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* 2. Accounting & Links */}
                  <div className="so-card">
                    <div className="so-card-header">
                      <div className="so-section-badge">2</div>
                      <span className="so-card-title">Accounting &amp; Links</span>
                    </div>
                    <div className="so-two-col">
                      <div className="so-fg">
                        <label className="so-label">Project</label>
                        <input className="so-input" type="text" name="project" value={formData.project} onChange={handleChange} placeholder="Link to project" />
                      </div>
                      <div className="so-fg">
                        <label className="so-label">Cost Center</label>
                        <input className="so-input" type="text" name="cost_center" value={formData.cost_center} onChange={handleChange} placeholder="Cost center code" />
                      </div>
                      <div className="so-fg">
                        <label className="so-label">Currency</label>
                        <select 
                          className="so-select" 
                          name="currency" 
                          value={formData.currency} 
                          onChange={(e) => {
                            if (e.target.value === "CREATE_NEW") {
                              navigate("/create-currency");   
                            } else {
                              handleChange(e);
                            }
                          }}
                        >
                          <option value="" disabled>Select Currency...</option>
                          {currencies.map((item, index) => (
                            <option key={item.id || index} value={item.name || item.currency_name || item.id}> 
                              {item.name || item.currency_name} 
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="so-fg">
                        <label className="so-label">Price List</label>
                        <select 
                          className="so-select" 
                          name="price_list" 
                          value={formData.price_list} 
                          onChange={(e) => {
                            if (e.target.value === "CREATE_NEW") {
                              navigate("/price-lists/new");   
                            } else {
                              handleChange(e);
                            }
                          }}
                        >
                          <option value="" disabled>Select Price List...</option>
                          {priceLists.map((item, index) => (
                            <option key={item.id || index} value={item.name || item.price_list_name || item.id}> 
                              {item.name || item.price_list_name} 
                            </option>
                          ))}
                          <option value="CREATE_NEW" style={{ fontWeight: "bold", color: "#099268" }}>+ Create a new Price List</option>
                        </select>
                      </div>
                      <div className="so-fg">
                        <label className="so-label">Mode of Payment</label>
                        <select 
                          className="so-select" 
                          name="mode_of_payment" 
                          value={formData.mode_of_payment} 
                          onChange={(e) => {
                            if (e.target.value === "CREATE_NEW") {
                              navigate("/create-mop");   
                            } else {
                              handleChange(e);
                            }
                          }}
                        >
                          <option value="" disabled>Select Mode...</option>
                          {paymentModes.map((item, index) => (
                            <option key={item.id || index} value={item.name || item.mode_of_payment || item.id}> 
                              {item.name || item.mode_of_payment} 
                            </option>
                          ))}
                          <option value="CREATE_NEW" style={{ fontWeight: "bold", color: "#099268" }}>+ Create a new Mode of Payment</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* 3. Tax Settings */}
                  <div className="so-card">
                    <div className="so-card-header">
                      <div className="so-section-badge">3</div>
                      <span className="so-card-title">Tax Settings</span>
                    </div>
                    <div className="so-two-col">
                      <div className="so-fg">
                        <label className="so-label">Tax Category</label>
                        <select 
                          className="so-select" 
                          name="tax_category" 
                          value={formData.tax_category} 
                          onChange={(e) => {
                            if (e.target.value === "CREATE_NEW") {
                              navigate("/create-tax-category");   
                            } else {
                              handleChange(e);
                            }
                          }}
                        >
                          <option value="" disabled>Select Tax Category...</option>
                          {taxCategories.map((item, index) => (
                            <option key={item.id || index} value={item.name || item.id}> 
                              {item.name} 
                            </option>
                          ))}
                          <option value="CREATE_NEW" style={{ fontWeight: "bold", color: "#099268" }}>+ Create a new Tax Category</option>
                        </select>
                      </div>
                      <div className="so-fg">
                        <label className="so-label">Sales Taxes Template</label>
                        <select 
                          className="so-select" 
                          name="sales_taxes_template" 
                          value={formData.sales_taxes_template} 
                          onChange={(e) => {
                            if (e.target.value === "CREATE_NEW") {
                              navigate("/create-sales-taxes-template");   
                            } else {
                              handleChange(e);
                            }
                          }}
                        >
                          <option value="" disabled>Select Template...</option>
                          {salesTaxesTemplates.map((item, index) => (
                            <option key={item.id || index} value={item.name || item.id}> 
                              {item.name} 
                            </option>
                          ))}
                          <option value="CREATE_NEW" style={{ fontWeight: "bold", color: "#099268" }}>+ Create a new Template</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* 4. Item Details */}
                  <div className="so-card">
                    <div className="so-card-header">
                      <div className="so-section-badge">4</div>
                      <span className="so-card-title">Item Details</span>
                    </div>
                    <div className="so-table-wrap">
                      <table className="so-table">
                        <thead>
                          <tr>
                            <th><input type="checkbox" /></th>
                            <th>#</th>
                            <th>Item Code</th>
                            <th>Description</th>
                            <th>Qty *</th>
                            <th>Rate ({formData.currency})</th>
                            <th>Amount</th>
                            <th>Tax (%)</th>
                            <th>Discount</th>
                            <th>Total</th>
                            <th></th>
                          </tr>
                        </thead>
                        <tbody>
                          {items.map((item, idx) => (
                            <tr key={item.id}>
                              <td><input type="checkbox" /></td>
                              <td style={{ color: "#94a3b8", fontSize: 12 }}>{idx + 1}</td>
                              <td>
                                <select 
                                  className="so-ti" 
                                  value={item.item_code} 
                                  onChange={e => {
                                    const val = e.target.value;
                                    if (val === "CREATE_NEW") {
                                      navigate("/create-item");
                                    } else {
                                      handleItemChange(item.id, "item_code", val);
                                      const selectedItem = availableItems.find(i => (i.item_code || i.name || i.id).toString() === val);
                                      if (selectedItem) {
                                        handleItemChange(item.id, "item_name", selectedItem.item_name || selectedItem.name || "");
                                      }
                                    }
                                  }}
                                >
                                  <option value="" disabled>Select Item</option>
                                  {(Array.isArray(availableItems) ? availableItems : []).map((opt, oIdx) => (
                                    <option key={opt.id || oIdx} value={opt.item_code || opt.name || opt.id}>
                                      {opt.item_code || opt.name}
                                    </option>
                                  ))}
                                  <option disabled>──────────</option>
                                  <option value="CREATE_NEW" style={{ fontWeight: "bold", color: "#099268" }}>+ Create a new Item</option>
                                </select>
                              </td>
                              <td><input className="so-ti" value={item.item_name} onChange={e => handleItemChange(item.id, "item_name", e.target.value)} placeholder="Description" /></td>
                              <td><input type="number" className="so-ti num" value={item.qty} onChange={e => handleItemChange(item.id, "qty", parseFloat(e.target.value) || 0)} /></td>
                              <td>
                                <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                                  <span style={{ fontSize: 11, color: "#94a3b8", whiteSpace: "nowrap" }}>{formData.currency}</span>
                                  <input type="number" className="so-ti num" value={item.rate} onChange={e => handleItemChange(item.id, "rate", parseFloat(e.target.value) || 0)} />
                                </div>
                              </td>
                              <td><div className="ro-cell">{formData.currency} {item.amount.toFixed(2)}</div></td>
                              <td><input type="number" className="so-ti num" value={item.tax} onChange={e => handleItemChange(item.id, "tax", parseFloat(e.target.value) || 0)} placeholder="%" /></td>
                              <td>
                                <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                                  <span style={{ fontSize: 11, color: "#94a3b8", whiteSpace: "nowrap" }}>{formData.currency}</span>
                                  <input type="number" className="so-ti num" value={item.discount} onChange={e => handleItemChange(item.id, "discount", parseFloat(e.target.value) || 0)} />
                                </div>
                              </td>
                              <td><div className="ro-cell green">{formData.currency} {item.total.toFixed(2)}</div></td>
                              <td><button type="button" className="del-btn" onClick={() => handleRemoveItemRow(item.id)}>✕</button></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <div className="so-table-actions">
                      <button type="button" className="so-btn-ghost" onClick={handleAddItemRow}>+ Add row</button>
                      <button type="button" className="so-btn-ghost">+ Add multiple</button>
                    </div>
                    <hr className="so-divider" />
                    <div className="so-itemfooter">
                      <div className="so-fg">
                        <label className="so-label" style={{ textTransform: "none", fontSize: 12 }}>Total Quantity</label>
                        <input className="so-input ro" value={formData.total_quantity} readOnly />
                      </div>
                      <div className="so-fg">
                        <label className="so-label" style={{ textTransform: "none", fontSize: 12 }}>Total ({formData.currency})</label>
                        <input className="so-input ro" value={`${formData.currency} ${formData.subtotal.toFixed(2)}`} readOnly />
                      </div>
                    </div>
                  </div>

                  {/* 5. Sales Taxes and Charges */}
                  <div className="so-card">
                    <div className="so-card-header">
                      <div className="so-section-badge">5</div>
                      <span className="so-card-title">Sales Taxes and Charges</span>
                    </div>
                    <div className="so-table-wrap">
                      <table className="so-table">
                        <thead>
                          <tr>
                            <th>No.</th>
                            <th>Type *</th>
                            <th>Account Head *</th>
                            <th>Tax Rate (%)</th>
                            <th>Amount ({formData.currency})</th>
                            <th>Total ({formData.currency})</th>
                            <th></th>
                          </tr>
                        </thead>
                        <tbody>
                          {sales_taxes.map((tax, idx) => (
                            <tr key={tax.id}>
                              <td style={{ color: "#94a3b8", fontSize: 12 }}>{idx + 1}</td>
                              <td>
                                <select className="so-ti" value={tax.type || ""} onChange={e => handleTaxChange(tax.id, "type", e.target.value)}>
                                  <option value="" disabled>Select Type</option>
                                  <option value="Actual">Actual</option>
                                  <option value="On Net Total">On Net Total</option>
                                  <option value="On Previous Row Amount">On Previous Row Amount</option>
                                  <option value="On Previous Row Total">On Previous Row Total</option>
                                  <option value="On Item Quantity">On Item Quantity</option>
                                </select>
                              </td>
                              <td>
                                <select 
                                  className="so-ti" 
                                  value={tax.account_head || ""} 
                                  onChange={e => {
                                    const val = e.target.value;
                                    if (val === "CREATE_NEW") {
                                      navigate("/accounts/new"); 
                                    } else {
                                      handleTaxChange(tax.id, "account_head", val);
                                    }
                                  }}
                                >
                                  <option value="" disabled>Select Account</option>
                                  {(Array.isArray(accounts) ? accounts : []).map((acc, aIdx) => (
                                    <option key={acc.id || aIdx} value={acc.name || acc.account_name || acc.id}>
                                      {acc.name || acc.account_name}
                                    </option>
                                  ))}
                                  <option value="CREATE_NEW" style={{ fontWeight: "bold", color: "#099268" }}>+ Create a new Account</option>
                                </select>
                              </td>
                              <td><input type="number" className="so-ti num" value={tax.tax_rate} onChange={e => handleTaxChange(tax.id, "tax_rate", parseFloat(e.target.value) || 0)} step="any" /></td>
                              <td><input type="number" className="so-ti num" value={tax.amount} onChange={e => handleTaxChange(tax.id, "amount", parseFloat(e.target.value) || 0)} step="any" /></td>
                              <td><div className="ro-cell">{formData.currency} {tax.total.toFixed(2)}</div></td>
                              <td><button type="button" className="del-btn" onClick={() => handleRemoveTaxRow(tax.id)}>✕</button></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <div className="so-table-actions">
                      <button type="button" className="so-btn-ghost" onClick={handleAddTaxRow}>+ Add row</button>
                    </div>
                    <hr className="so-divider" />
                    <div className="so-totals-row">
                      <div className="so-totals-panel">
                        <div>
                          <span className="so-sum-label">Total Taxes and Charges ({formData.currency})</span>
                          <input className="so-sum-input" value={`${formData.currency} ${formData.total_taxes.toFixed(2)}`} readOnly />
                        </div>
                        <hr className="so-divider" style={{ margin: "4px 0" }} />
                        <div>
                          <span className="so-sum-label">Net Total ({formData.currency})</span>
                          <input className="so-sum-input" value={`${formData.currency} ${formData.net_total.toFixed(2)}`} readOnly />
                        </div>
                        <div>
                          <span className="so-sum-label">Grand Total ({formData.currency})</span>
                          <input className="so-sum-input bold" value={`${formData.currency} ${formData.grand_total.toFixed(2)}`} readOnly />
                        </div>
                        <div>
                          <span className="so-sum-label">Advance Paid</span>
                          <div style={{ position: "relative" }}>
                            <span style={{ position: "absolute", left: 11, top: "50%", transform: "translateY(-50%)", color: "#94a3b8", fontSize: 13 }}>{formData.currency}</span>
                            <input type="number" name="advance_paid" className="so-sum-input editable" style={{ paddingLeft: 44 }} value={formData.advance_paid} onChange={handleChange} />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 6. Discounts */}
                  <div className="so-card">
                    <div className="so-card-header">
                      <div className="so-section-badge">6</div>
                      <span className="so-card-title">Discounts &amp; Net Total</span>
                    </div>
                    <div className="so-disc-card">
                      <div className="so-disc-head">
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#099268" strokeWidth="2">
                          <circle cx="12" cy="12" r="10" /><line x1="8" y1="12" x2="16" y2="12" />
                        </svg>
                        Additional Discount
                      </div>
                      <div className="so-two-col">
                        <div className="so-fg">
                          <label className="so-label" style={{ textTransform: "none" }}>Apply Additional Discount On</label>
                          <select className="so-select" value={formData.additional_discount_on} onChange={e => setFormData(prev => ({ ...prev, additional_discount_on: e.target.value }))}>
                            <option value="Net Total">Net Total</option>
                            <option value="Grand Total">Grand Total</option>
                          </select>
                        </div>
                        <div className="so-fg">
                          <label className="so-label" style={{ textTransform: "none" }}>Discount Percentage</label>
                          <input type="number" step="any" className="so-input" value={formData.additional_discount_percent} onChange={e => handleDiscountPercentChange(e.target.value)} />
                        </div>
                        <div className="so-fg">
                          <label className="so-label" style={{ textTransform: "none" }}>Coupon Code</label>
                          <input type="text" className="so-input" value={formData.coupon_code} onChange={e => setFormData(prev => ({ ...prev, coupon_code: e.target.value }))} placeholder="Enter coupon" />
                        </div>
                        <div className="so-fg">
                          <label className="so-label" style={{ textTransform: "none" }}>Discount Amount ({formData.currency})</label>
                          <input type="number" step="any" className="so-input" value={formData.additional_discount_amount} onChange={e => handleDiscountAmountChange(e.target.value)} />
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* ══ TERMS TAB ══ */}
              {activeSection === "terms" && (
                <div className="so-card">
                  <div className="so-card-header">
                    <div className="so-section-badge">7</div>
                    <span className="so-card-title">Terms</span>
                  </div>

                  {/* Payment Terms */}
                  <div style={{ marginBottom: 28 }}>
                    <p style={{ fontFamily: "'Sora', sans-serif", fontSize: 14, fontWeight: 700, color: "#1e293b", marginBottom: 16 }}>Payment Terms</p>
                    <div className="so-fg" style={{ maxWidth: 380, marginBottom: 20 }}>
                      <label className="so-label" style={{ textTransform: "none", fontSize: 12, color: "#64748b", fontWeight: 500, marginBottom: 6, display: "block" }}>
                        Payment Terms Template
                      </label>
                      <input className="so-input" type="text" name="payment_terms" value={formData.payment_terms} onChange={handleChange} placeholder="" />
                    </div>
                    <p style={{ fontSize: 12.5, color: "#64748b", fontWeight: 500, marginBottom: 8 }}>Payment Schedule</p>
                    <div className="so-table-wrap">
                      <table className="so-table">
                        <thead>
                          <tr>
                            <th style={{ width: 36 }}><input type="checkbox" /></th>
                            <th style={{ width: 44 }}>No.</th>
                            <th>Payment Term</th>
                            <th>Description</th>
                            <th>Due Date <span style={{ color: "#ef4444" }}>*</span></th>
                            <th style={{ textAlign: "right" }}>Invoice Portion</th>
                            <th style={{ textAlign: "right" }}>Payment Amount <span style={{ color: "#ef4444" }}>*</span></th>
                            <th style={{ width: 36 }}></th>
                          </tr>
                        </thead>
                        <tbody>
                          {payment_schedule.length === 0 ? (
                            <tr>
                              <td colSpan={8}>
                                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "32px 0", gap: 10 }}>
                                  <svg width="38" height="38" viewBox="0 0 38 38" fill="none" style={{ opacity: 0.25 }}>
                                    <rect x="6" y="4" width="26" height="30" rx="3" stroke="#64748b" strokeWidth="2" />
                                    <line x1="11" y1="12" x2="27" y2="12" stroke="#64748b" strokeWidth="1.5" />
                                    <line x1="11" y1="17" x2="27" y2="17" stroke="#64748b" strokeWidth="1.5" />
                                    <line x1="11" y1="22" x2="20" y2="22" stroke="#64748b" strokeWidth="1.5" />
                                  </svg>
                                  <span style={{ fontSize: 13, color: "#94a3b8", fontWeight: 500 }}>No Data</span>
                                </div>
                              </td>
                            </tr>
                          ) : payment_schedule.map((row, idx) => (
                            <tr key={row.id}>
                              <td><input type="checkbox" /></td>
                              <td style={{ color: "#94a3b8", fontSize: 12 }}>{idx + 1}</td>
                              <td><input className="so-ti" value={row.payment_term} onChange={e => handlePaymentRowChange(row.id, "payment_term", e.target.value)} placeholder="Term name" /></td>
                              <td><input className="so-ti" value={row.description} onChange={e => handlePaymentRowChange(row.id, "description", e.target.value)} placeholder="Description" /></td>
                              <td><input type="date" className="so-ti" value={row.due_date} onChange={e => handlePaymentRowChange(row.id, "due_date", e.target.value)} /></td>
                              <td><input type="number" className="so-ti num" value={row.invoice_portion} onChange={e => handlePaymentRowChange(row.id, "invoice_portion", parseFloat(e.target.value) || 0)} placeholder="%" step="any" /></td>
                              <td><input type="number" className="so-ti num" value={row.payment_amount} onChange={e => handlePaymentRowChange(row.id, "payment_amount", parseFloat(e.target.value) || 0)} step="any" /></td>
                              <td><button type="button" className="del-btn" onClick={() => handleRemovePaymentRow(row.id)}>✕</button></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <div style={{ marginTop: 12 }}>
                      <button type="button" className="so-btn-ghost" onClick={handleAddPaymentRow}>Add Row</button>
                    </div>
                  </div>

                  <hr className="so-divider" />

                  {/* Terms & Conditions */}
                  <div>
                    <p style={{ fontFamily: "'Sora', sans-serif", fontSize: 14, fontWeight: 700, color: "#1e293b", marginBottom: 16 }}>Terms &amp; Conditions</p>
                    <div className="so-fg" style={{ maxWidth: 380, marginBottom: 20 }}>
                      <label className="so-label" style={{ textTransform: "none", fontSize: 12, color: "#64748b", fontWeight: 500, marginBottom: 6, display: "block" }}>Terms</label>
                      <input className="so-input" type="text" name="tc_name" value={formData.tc_name} onChange={handleChange} placeholder="" />
                    </div>
                    <div className="so-fg">
                      <label className="so-label" style={{ textTransform: "none", fontSize: 12, color: "#64748b", fontWeight: 500, marginBottom: 8, display: "block" }}>
                        Terms and Conditions Details
                      </label>
                      <div className="so-editor-wrap">
                        <div className="so-editor-toolbar">
                          <select style={{ height: 26, fontSize: 12, border: "1px solid #e2e8f0", borderRadius: 4, background: "#fff", color: "#475569", padding: "0 6px", cursor: "pointer", outline: "none" }}
                            onChange={e => { document.execCommand("formatBlock", false, e.target.value); tcEditorRef.current?.focus(); }} defaultValue="p">
                            <option value="p">Normal</option>
                            <option value="h1">Heading 1</option>
                            <option value="h2">Heading 2</option>
                            <option value="h3">Heading 3</option>
                          </select>
                          <div style={{ width: 1, height: 18, background: "#e2e8f0", margin: "0 4px" }} />
                          {[
                            { cmd: "bold", icon: "B", style: { fontWeight: 700 }, title: "Bold" },
                            { cmd: "italic", icon: "I", style: { fontStyle: "italic" }, title: "Italic" },
                            { cmd: "underline", icon: "U", style: { textDecoration: "underline" }, title: "Underline" },
                            { cmd: "strikeThrough", icon: "S", style: { textDecoration: "line-through" }, title: "Strikethrough" },
                          ].map(({ cmd, icon, style, title }) => (
                            <button key={cmd} type="button" title={title}
                              onMouseDown={e => { e.preventDefault(); execTcFormat(cmd); }}
                              style={{ width: 26, height: 26, border: "1px solid transparent", borderRadius: 4, background: tcActiveFormats[cmd] ? "#e0f2fe" : "transparent", color: tcActiveFormats[cmd] ? "#0284c7" : "#475569", cursor: "pointer", fontSize: 12.5, display: "flex", alignItems: "center", justifyContent: "center", ...style }}>
                              {icon}
                            </button>
                          ))}
                          <div style={{ width: 1, height: 18, background: "#e2e8f0", margin: "0 4px" }} />
                          {[
                            { cmd: "insertUnorderedList", icon: "≡", title: "Bullet List" },
                            { cmd: "insertOrderedList", icon: "1.", title: "Ordered List" },
                          ].map(({ cmd, icon, title }) => (
                            <button key={cmd} type="button" title={title}
                              onMouseDown={e => { e.preventDefault(); document.execCommand(cmd, false, null); tcEditorRef.current?.focus(); }}
                              style={{ width: 26, height: 26, border: "1px solid transparent", borderRadius: 4, background: "transparent", color: "#475569", cursor: "pointer", fontSize: 13, display: "flex", alignItems: "center", justifyContent: "center" }}>
                              {icon}
                            </button>
                          ))}
                          <div style={{ width: 1, height: 18, background: "#e2e8f0", margin: "0 4px" }} />
                          {[
                            { cmd: "outdent", icon: "←", title: "Outdent" },
                            { cmd: "indent", icon: "→", title: "Indent" },
                          ].map(({ cmd, icon, title }) => (
                            <button key={cmd} type="button" title={title}
                              onMouseDown={e => { e.preventDefault(); document.execCommand(cmd, false, null); tcEditorRef.current?.focus(); }}
                              style={{ width: 26, height: 26, border: "1px solid transparent", borderRadius: 4, background: "transparent", color: "#475569", cursor: "pointer", fontSize: 13, display: "flex", alignItems: "center", justifyContent: "center" }}>
                              {icon}
                            </button>
                          ))}
                          <div style={{ width: 1, height: 18, background: "#e2e8f0", margin: "0 4px" }} />
                          {[
                            { cmd: "justifyLeft", icon: "⬅", title: "Align Left" },
                            { cmd: "justifyCenter", icon: "↔", title: "Center" },
                            { cmd: "justifyRight", icon: "➡", title: "Align Right" },
                          ].map(({ cmd, icon, title }) => (
                            <button key={cmd} type="button" title={title}
                              onMouseDown={e => { e.preventDefault(); document.execCommand(cmd, false, null); tcEditorRef.current?.focus(); }}
                              style={{ width: 26, height: 26, border: "1px solid transparent", borderRadius: 4, background: "transparent", color: "#475569", cursor: "pointer", fontSize: 13, display: "flex", alignItems: "center", justifyContent: "center" }}>
                              {icon}
                            </button>
                          ))}
                        </div>
                        <div
                          ref={tcEditorRef}
                          contentEditable
                          suppressContentEditableWarning
                          onInput={e => setTcDetails(e.currentTarget.innerHTML)}
                          onKeyUp={updateTcFormats}
                          onMouseUp={updateTcFormats}
                          className="so-editor-content"
                          dangerouslySetInnerHTML={{ __html: tcDetails }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ══ MORE INFO TAB ══ */}
              {activeSection === "more" && (
                <div className="so-card">
                  <div className="so-card-header">
                    <div className="so-section-badge">8</div>
                    <span className="so-card-title">More Information</span>
                  </div>
                  <div className="so-two-col">
                    <div className="so-fg">
                      <label className="so-label">Source</label>
                      <input className="so-input" type="text" name="source" value={formData.source} onChange={handleChange} placeholder="Source" />
                    </div>
                    <div className="so-fg">
                      <label className="so-label">Campaign</label>
                      <input className="so-input" type="text" name="campaign" value={formData.campaign} onChange={handleChange} placeholder="Campaign" />
                    </div>
                    <div className="so-fg">
                      <label className="so-label">Inter Company Order Reference</label>
                      <input className="so-input" type="text" name="inter_company_order_reference" value={formData.inter_company_order_reference} onChange={handleChange} placeholder="Reference" />
                    </div>
                    <div className="so-fg">
                      <label className="so-label">Company</label>
                      <input className="so-input" type="text" name="company" value={formData.company} onChange={handleChange} placeholder="Company" />
                    </div>
                    <div className="so-fg">
                      <label className="so-label">Amended From</label>
                      <input className="so-input" type="text" name="amended_from" value={formData.amended_from} onChange={handleChange} placeholder="Amended from" />
                    </div>
                    <div className="so-fg">
                      <label className="so-label">Sales Partner</label>
                      <input className="so-input" type="text" name="sales_partner" value={formData.sales_partner} onChange={handleChange} placeholder="Sales Partner" />
                    </div>
                    <div className="so-fg">
                      <label className="so-label">Commission Rate (%)</label>
                      <input className="so-input" type="number" step="any" name="commission_rate" value={formData.commission_rate} onChange={handleChange} placeholder="0" />
                    </div>
                    <div className="so-fg">
                      <label className="so-label">Total Commission</label>
                      <input className="so-input" type="number" step="any" name="total_commission" value={formData.total_commission} onChange={handleChange} placeholder="0" />
                    </div>
                    <div className="so-fg">
                      <label className="so-label">Delivery Terms</label>
                      <input className="so-input" type="text" name="delivery_terms" value={formData.delivery_terms} onChange={handleChange} placeholder="Delivery terms" />
                    </div>
                  </div>
                </div>
              )}

            </form>
          </main>
        </div>

        {/* FOOTER */}
        <div className="so-footer">
          <span className="so-footer-hint">Fields marked <span style={{ color: "#ef4444" }}>*</span> are required</span>
          <div style={{ display: "flex", gap: 10 }}>
            <button type="button" className="so-btn so-btn-secondary" onClick={() => navigate('/sales-orders')}>Cancel</button>
            <button type="button" className="so-btn so-btn-primary" onClick={handleUpdate} disabled={isSaving}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 13, height: 13 }}>
                <polyline points="20 6 9 17 4 12" />
              </svg>
              {isSaving ? "Updating..." : "Update Sales Order"}
            </button>
          </div>
        </div>

      </div>
    </>
  );
};

export default DetailsSalesOrder;