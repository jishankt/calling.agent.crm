import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation, useParams } from "react-router-dom";
import { ChevronDown, Plus } from "lucide-react";
import ItemTable from "../item/ItemTable";
import SalesTaxTable, { fetchAndApplyTaxTemplate } from "../salestaxtable/SalesTaxTable";
import AddToDoModal from '../lead/AddToDoModal';
import ShareModal from "../lead/ShareModal";
import RecordSidebar from "../common/RecordSidebar";
import PaymentScheduleTable from "../payment/PaymentScheduleTable";
import TermsandCondition from "../Terms/TermsandCondition";
import SalesPersonTable from "../salesperson/SalesPersonTable";
import SearchableSelect from "../common/SearchableSelect";
import ClickToCopy from "../common/ClickToCopy";
import { useCompanyCurrency } from "../../hooks/useCompanyCurrency";
import { API_BASE_URL } from "../../config";
import GlobalAddressSection from "../common/GlobalAddressSection";
import { getExchangeRate } from "../../services/exchangeRateService";

const DetailsSalesOrder = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const companyCurrency = useCompanyCurrency();

  // ----- Basic State -----
  const [activeSection, setActiveSection] = useState("details");

  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [selectedItemIndex, setSelectedItemIndex] = useState(null);
  const [isPrintSettingsOpen, setIsPrintSettingsOpen] = useState(true);

  const [formData, setFormData] = useState(() => {
    const saved = sessionStorage.getItem('soFormData');
    let initial = null;
    if (saved) {
      try { initial = JSON.parse(saved); } catch (e) { console.error(e); }
    }
    if (!initial) {
      initial = {
        customer: "", delivery_date: "", order_type: "", current_date: new Date().toISOString().split("T")[0],
        series: "", cost_center: "", project: "", currency: "", price_list: "", tax_category: "",
        sales_taxes_template: "", total_quantity: 0, subtotal: 0, total_taxes: 0, net_total: 0,
        grand_total: 0, advance_paid: 0, additional_discount_amount: 0, additional_discount_percent: 0,
        additional_discount_on: "Grand Total", coupon_code: "", payment_terms: "", delivery_terms: "",
        tc_name: "", tc_details: "", source: "", campaign: "", inter_company_order_reference: "",
        company: "", amended_from: "", sales_partner: "", commission_rate: 0, total_commission: 0, mode_of_payment: "",
        letter_head: "", group_same_items: false,
        exchange_rate: 1, base_currency: "", base_amount: 0,
      };
    }

    if (location.state) {
      if (location.state.newProject) initial.project = location.state.newProject;
      if (location.state.newCostCenter) initial.cost_center = location.state.newCostCenter;
      if (location.state.newModeOfPayment) initial.mode_of_payment = location.state.newModeOfPayment;
      if (location.state.newTaxCategory) initial.tax_category = location.state.newTaxCategory;
      if (location.state.newSalesTaxesTemplate) initial.sales_taxes_template = location.state.newSalesTaxesTemplate;
    }

    const taxCat = sessionStorage.getItem('newlyCreatedTaxCategory');
    if (taxCat) {
      initial.tax_category = taxCat;
      sessionStorage.removeItem('newlyCreatedTaxCategory');
    }

    return initial;
  });

  const [items, setItems] = useState([{ id: Date.now(), item_code: "", item_name: "", qty: 0, rate: 0, amount: 0, tax: 0, discount: 0, total: 0 }]);
  const [sales_taxes, setSalesTaxes] = useState([{ id: Date.now(), type: "", account_head: "", tax_rate: 0, amount: 0, total: 0 }]);
  const [payment_schedule, setPaymentSchedule] = useState([]);
  const [tcDetails, setTcDetails] = useState("");


  // State variables for fetched data
  const [customers, setCustomers] = useState([]);
  const [seriesOptions, setSeriesOptions] = useState([]);
  const [currencies, setCurrencies] = useState([]);
  const [priceLists, setPriceLists] = useState([]);
  const [paymentModes, setPaymentModes] = useState([]);
  const [taxCategories, setTaxCategories] = useState([]);
  const [salesTaxesTemplates, setSalesTaxesTemplates] = useState([]);
  const [availableItems, setAvailableItems] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [costCenters, setCostCenters] = useState([]);

  const [projects, setProjects] = useState([]);
  const [paymentTermTemplates, setPaymentTermTemplates] = useState([]);
  const [paymentTermsList, setPaymentTermsList] = useState([]);
  const [termsList, setTermsList] = useState([]);
  const [letterHeads, setLetterHeads] = useState([]);

  const [isSaved, setIsSaved] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [orderId, setOrderId] = useState(null);
  const justSaved = useRef(false);

  const [docStatus, setDocStatus] = useState(0);
  const isReadOnly = String(docStatus) === "Submitted" || String(docStatus) === "Cancelled";



  // Sidebar Feature States
  const [assignedTo, setAssignedTo] = useState("");       // assigned user email
  const [assignedToName, setAssignedToName] = useState(""); // display name
  const [ownerOptions, setOwnerOptions] = useState([]);    // [{email, name}] list from /api/users
  const [showAddToDoModal, setShowAddToDoModal] = useState(false);
  const [isSeriesDropdownOpen, setIsSeriesDropdownOpen] = useState(false);
  const [seriesSearchTerm, setSeriesSearchTerm] = useState("");
  const [ownerAdvSearchTerm, setOwnerAdvSearchTerm] = useState("");
  const [pendingAttachments, setPendingAttachments] = useState([]);

  // Tags state
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState("");
  const [isTagInputOpen, setIsTagInputOpen] = useState(false);

  // Share state
  const [shareEmails, setShareEmails] = useState([]);
  const [shareInput, setShareInput] = useState("");
  const [isShareInputOpen, setIsShareInputOpen] = useState(false);

  // Connections State
  const [isSidebarConnectionsOpen, setIsSidebarConnectionsOpen] = useState(false);
  const [salesInvoiceCount, setSalesInvoiceCount] = useState(0);
  const [deliveryNoteCount, setDeliveryNoteCount] = useState(0);

  const handleAddTag = () => {
    const trimmed = tagInput.trim();
    if (trimmed && !tags.includes(trimmed)) {
      setTags(prev => [...prev, trimmed]);
    }
    setTagInput("");
    setIsTagInputOpen(false);
  };

  const handleRemoveTag = (tagToRemove) => {
    setTags(prev => prev.filter(t => t !== tagToRemove));
  };

  const handleAddShare = () => {
    const trimmed = shareInput.trim();
    if (trimmed && !shareEmails.includes(trimmed)) {
      setShareEmails(prev => [...prev, trimmed]);
    }
    setShareInput("");
    setIsShareInputOpen(false);
  };

  const handleRemoveShare = (emailToRemove) => {
    setShareEmails(prev => prev.filter(e => e !== emailToRemove));
  };

  const [isCreateDropdownOpen, setIsCreateDropdownOpen] = useState(false);

  const handlePendingFileUpload = (event) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      setPendingAttachments(prev => [...prev, ...Array.from(files)]);
    }
  };

  const removePendingAttachment = (indexToRemove) => {
    setPendingAttachments(prev => prev.filter((_, index) => index !== indexToRemove));
  };





  // --- Sales Team State & Handlers ---
  const [salesTeam, setSalesTeam] = useState([
    { id: Date.now(), sales_person: "", contribution: 100, contribution_net_total: 0, commission_rate: 0, incentives: 0 }
  ]);


  // --- Address & Contact States ---
  const [customerAddresses, setCustomerAddresses] = useState([]);

  // ---------- Addresses ----------
  const [addresses, setAddresses] = useState([]);
  const [addressSearchQuery, setAddressSearchQuery] = useState('');
  const [showAddressDropdown, setShowAddressDropdown] = useState(false);
  const [addressOptions, setAddressOptions] = useState([]);
  const [addressLoading, setAddressLoading] = useState(false);
  const [showAddressModal, setShowAddressModal] = useState(false);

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

  // Auto-fetch addresses when customer is selected or order is loaded
  useEffect(() => {
    let ignore = false;
    if (formData.customer) {
      const fetchLinkedAddresses = async () => {
        try {
          const token = localStorage.getItem("access_token") || localStorage.getItem("token");

          const customerStr = String(formData.customer).toLowerCase();
          const selectedCustomerObj = customers.find(c => String(c.customer_name || c.name || c.id).toLowerCase() === customerStr);
          const customerIdToFetch = formData.customer_id || (selectedCustomerObj ? selectedCustomerObj.id : formData.customer);

          if (customerIdToFetch) {
            let mapped = [];
            try {
              const res = await fetch(`${API_BASE_URL}/customers/${customerIdToFetch}/addresses`, {
                headers: { Authorization: `Bearer ${token}` }
              });
              if (res.ok) {
                const custAddrs = await res.json();
                mapped = (custAddrs || []).map(a => ({
                  id: a.id,
                  address_id: a.id,
                  customer_id: a.customer_id,
                  is_customer_address: true,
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
            } catch (err) {
              console.error("Error fetching customer addresses:", err);
            }

            if (ignore) return;

            let customerLinkedAddrs = [];
            let soMapped = [];
            let allAddrs = [];
            try {
              const addrRes = await fetch(`${API_BASE_URL}/addresses?limit=500`, { headers: { Authorization: `Bearer ${token}` } });
              if (addrRes.ok) {
                const addrData = await addrRes.json();
                allAddrs = Array.isArray(addrData) ? addrData : (addrData.data || []);

                // Find addresses linked to this specific Sales Order
                if (id) {
                  soMapped = allAddrs.filter(a => a.links && a.links.some(l =>
                    l.link_doctype === 'Sales Order' && (String(l.link_name) === String(id) || String(l.link_name) === String(formData.id) || String(l.link_name) === String(orderId) || String(l.link_title) === String(formData.series))
                  ));
                }

                // Find addresses linked to the selected Customer
                customerLinkedAddrs = allAddrs.filter(a => a.links && a.links.some(l =>
                  (l.link_doctype === 'Customer' || l.link_doctype === 'Lead') &&
                  (String(l.link_name) === String(customerIdToFetch) || String(l.link_name) === String(formData.customer))
                ));
              }
            } catch (err) {
              console.error("Error fetching global addresses:", err);
            }

            if (ignore) return;

            setAddresses(prev => {
              const combined = [...mapped];

              // Merge addresses linked to the Sales Order
              soMapped.forEach(soAddr => {
                if (!combined.find(c => String(c.id) === String(soAddr.id) || String(c.address_title).toLowerCase() === String(soAddr.address_title).toLowerCase())) {
                  combined.push({
                    id: soAddr.id,
                    address_id: soAddr.id,
                    address_title: soAddr.address_title || '',
                    address_type: soAddr.address_type || 'Office',
                    city: soAddr.city || '',
                    state: soAddr.state || '',
                    country: soAddr.country || 'India',
                    address_line1: soAddr.address_line1 || soAddr.street || soAddr.building_name || '',
                    address_line2: soAddr.address_line2 || soAddr.area || '',
                    is_primary_address: soAddr.is_primary_address || false,
                    is_shipping_address: soAddr.is_shipping_address || false,
                    is_billing_address: soAddr.is_billing_address || false,
                    postal_code: soAddr.postal_code || '',
                  });
                }
              });

              // Merge addresses linked to the Customer
              customerLinkedAddrs.forEach(cAddr => {
                if (!combined.find(c => String(c.id) === String(cAddr.id) || String(c.address_title).toLowerCase() === String(cAddr.address_title).toLowerCase())) {
                  combined.push({
                    id: cAddr.id,
                    address_id: cAddr.id,
                    address_title: cAddr.address_title || '',
                    address_type: cAddr.address_type || 'Billing',
                    city: cAddr.city || '',
                    state: cAddr.state || '',
                    country: cAddr.country || 'India',
                    address_line1: cAddr.address_line1 || cAddr.street || cAddr.building_name || '',
                    address_line2: cAddr.address_line2 || cAddr.area || '',
                    is_primary_address: cAddr.is_primary_address || false,
                    is_shipping_address: cAddr.is_shipping_address || false,
                    is_billing_address: cAddr.is_billing_address || false,
                    postal_code: cAddr.postal_code || '',
                  });
                }
              });

              // Fallback: If an address was explicitly saved in any of the address fields but not formally linked
              const addressFieldsToCheck = [
                { field: formData.customer_address, type: 'Billing', is_primary: true, is_shipping: false, is_dispatch: false },
                { field: formData.shipping_address_name, type: 'Shipping', is_primary: false, is_shipping: true, is_dispatch: false },
                { field: formData.dispatch_address_name, type: 'Dispatch', is_primary: false, is_shipping: false, is_dispatch: true }
              ];

              addressFieldsToCheck.forEach(({ field, type, is_primary, is_shipping, is_dispatch }) => {
                if (field) {
                  const searchStr = String(field).toLowerCase();
                  const fallbackAddr = allAddrs.find(a =>
                    String(a.address_title).toLowerCase() === searchStr ||
                    String(a.id) === searchStr
                  );
                  if (fallbackAddr && !combined.find(c => String(c.id) === String(fallbackAddr.id) || String(c.address_title).toLowerCase() === searchStr)) {
                    combined.push({
                      id: fallbackAddr.id,
                      address_id: fallbackAddr.id,
                      address_title: fallbackAddr.address_title || '',
                      address_type: fallbackAddr.address_type || type,
                      city: fallbackAddr.city || '',
                      state: fallbackAddr.state || '',
                      country: fallbackAddr.country || 'India',
                      address_line1: fallbackAddr.address_line1 || fallbackAddr.street || fallbackAddr.building_name || '',
                      address_line2: fallbackAddr.address_line2 || fallbackAddr.area || '',
                      is_primary_address: is_primary || fallbackAddr.is_primary_address || false,
                      is_shipping_address: is_shipping || fallbackAddr.is_shipping_address || false,
                      is_billing_address: fallbackAddr.is_billing_address || false,
                      postal_code: fallbackAddr.postal_code || '',
                    });
                  }
                }
              });

              return combined;
            });
          }
        } catch (err) {
          if (!ignore) console.error("Error fetching linked addresses:", err);
        }
      };
      fetchLinkedAddresses();
    }
    return () => { ignore = true; };
  }, [formData.customer, customers, id, formData.series]);

  const filteredSearchOptions = addressOptions.filter(addr =>
    addr.address_title?.toLowerCase().includes(addressSearchQuery.toLowerCase()) ||
    addr.city?.toLowerCase().includes(addressSearchQuery.toLowerCase())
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

  // Fetch all required data on component mount

  // SessionStorage Persistence & Return State Handling
  useEffect(() => {
    sessionStorage.setItem('soFormData', JSON.stringify(formData));
  }, [formData]);

  useEffect(() => {
    if (location.state) {
      let updated = false;
      const nextState = { ...location.state };

      if (nextState.newProject) {
        delete nextState.newProject;
        updated = true;
      }
      if (nextState.newCostCenter) {
        delete nextState.newCostCenter;
        updated = true;
      }
      if (nextState.newModeOfPayment) {
        delete nextState.newModeOfPayment;
        updated = true;
      }
      if (nextState.newTaxCategory) {
        delete nextState.newTaxCategory;
        updated = true;
      }
      if (nextState.newSalesTaxesTemplate) {
        delete nextState.newSalesTaxesTemplate;
        updated = true;
      }

      if (updated) {
        navigate(location.pathname, { replace: true, state: nextState });
      }
    }
  }, [location.state, navigate]);

  useEffect(() => {
    const clearData = () => sessionStorage.removeItem('soFormData');
    window.addEventListener('beforeunload', clearData);
    return () => window.removeEventListener('beforeunload', clearData);
  }, []);

  useEffect(() => {
    const fetchAllData = async () => {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const headers = {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      };

      try {

        // Removed territories fetch as it's not used in this component

        // Fetch Users for Assigned To owner search (matching CreateOpportunityPage pattern)
        fetch(`${API_BASE_URL}/users`, { method: "GET", headers })
          .then(res => res.ok ? res.json() : {})
          .then(data => {
            const rawUsers = data.users || data.data || (Array.isArray(data) ? data : []);
            const usersList = rawUsers.map(user => ({
              email: user.email || user.name || user.id || "No Email",
              name: user.full_name || [user.first_name, user.last_name].filter(Boolean).join(" ") || user.first_name || user.username || ""
            }));
            setOwnerOptions(usersList);
          })
          .catch(err => console.error("Error fetching users:", err));

        // Fetch Payment Terms List
        fetch(`${API_BASE_URL}/payment-terms`, { method: "GET", headers })
          .then(res => res.ok ? res.json() : [])
          .then(data => {
            console.log("🔥 Payment Terms List Data:", data);
            if (Array.isArray(data)) setPaymentTermsList(data);
            else if (data && Array.isArray(data.data)) setPaymentTermsList(data.data);
            else setPaymentTermsList([]);
          })
          .catch(err => console.error("Error fetching payment terms:", err));



        // Fetch Payment Terms Templates
        fetch(`${API_BASE_URL}/payment-terms-templates`, { method: "GET", headers })
          .then(res => res.ok ? res.json() : [])
          .then(data => {
            console.log("🔥 Payment Term Templates Data:", data);
            if (Array.isArray(data)) setPaymentTermTemplates(data);
            else if (data && Array.isArray(data.data)) setPaymentTermTemplates(data.data);
            else setPaymentTermTemplates([]);
          })
          .catch(err => console.error("Error fetching templates:", err));

        // Fetch Payment Terms List
        fetch(`${API_BASE_URL}/payment-terms`, { method: "GET", headers })
          .then(res => res.ok ? res.json() : [])
          .then(data => {
            console.log("🔥 Payment Terms Data:", data);
            if (Array.isArray(data)) setPaymentTermsList(data);
            else if (data && Array.isArray(data.data)) setPaymentTermsList(data.data);
            else setPaymentTermsList([]);
          })
          .catch(err => console.error("Error fetching payment terms:", err));

        // Fetch Terms List
        fetch(`${API_BASE_URL}/terms`, { method: "GET", headers })
          .then(res => res.ok ? res.json() : [])
          .then(data => {
            console.log("🔥 Terms Data:", data);
            if (Array.isArray(data)) setTermsList(data);
            else if (data && Array.isArray(data.data)) setTermsList(data.data);
            else setTermsList([]);
          })
          .catch(err => console.error("Error fetching terms:", err));

        // Fetch Cost Centers in React
        fetch(`${API_BASE_URL}/cost-centers`, { method: "GET", headers })
          .then(res => res.ok ? res.json() : [])
          .then(data => {
            console.log("🔥 Cost Centers Data:", data);
            if (Array.isArray(data)) setCostCenters(data);
            else if (data && Array.isArray(data.data)) setCostCenters(data.data);
            else setCostCenters([]);
          })
          .catch(err => console.error("Error fetching cost centers:", err));



        // fetch letter heads
        // fetch projects
        fetch(`${API_BASE_URL}/projects`, { method: "GET", headers })
          .then(res => {
            if (!res.ok) throw new Error("Network response was not ok");
            return res.json();
          })
          .then(data => {
            console.log("🔥 Projects API Response:", data);

            if (Array.isArray(data)) setProjects(data);
            else if (data && Array.isArray(data.data)) setProjects(data.data);
            else setProjects([]);
          })
          .catch(err => console.error("Error fetching projects:", err));

        // fetch account
        fetch(`${API_BASE_URL}/accounts`, { method: "GET", headers })
          .then(res => res.ok ? res.json() : [])
          .then(data => {
            if (Array.isArray(data)) setAccounts(data);
            else if (data && Array.isArray(data.data)) setAccounts(data.data);
            else setAccounts([]);
          })
          .catch(err => console.error("Error fetching accounts:", err));
        // fetch Items
        fetch(`${API_BASE_URL}/items`, { method: "GET", headers })
          .then(res => res.ok ? res.json() : [])
          .then(data => {
            if (Array.isArray(data)) setAvailableItems(data);
            else if (data && Array.isArray(data.data)) setAvailableItems(data.data);
            else setAvailableItems([]);
          })
          .catch(err => console.error("Error fetching items:", err));
        // 1. Fetch Customers
        fetch(`${API_BASE_URL}/customers`, { method: "GET", headers })
          .then(res => res.ok ? res.json() : [])
          .then(data => setCustomers(data))
          .catch(err => console.error("Error fetching customers:", err));

        // 2. Fetch Naming Series
        fetch(`${API_BASE_URL}/naming-series-setup/Sales Order?t=${new Date().getTime()}`, { method: "GET", headers })
          .then(res => res.ok ? res.json() : {})
          .then(data => {
            if (data && data.series_list) {
              const seriesArray = data.series_list.split('\n')
                .map(s => s.trim())
                .filter(s => s && !s.toLowerCase().includes('projec'));
              setSeriesOptions(seriesArray);
              setFormData(prev => ({ ...prev, series: prev.series || seriesArray[0] || "" }));
            } else {
              setSeriesOptions([]);
            }
          })
          .catch(err => console.error("Error fetching series:", err));

        // 3. Fetch Currencies
        fetch(`${API_BASE_URL}/currencies?t=${new Date().getTime()}`, { method: "GET", headers })
          .then(res => res.ok ? res.json() : [])
          .then(data => setCurrencies(data))
          .catch(err => console.error("Error fetching currencies:", err));

        // 4. Fetch Price Lists
        fetch(`${API_BASE_URL}/price-lists`, { method: "GET", headers })
          .then(res => res.ok ? res.json() : [])
          .then(data => setPriceLists(data))
          .catch(err => console.error("Error fetching price lists:", err));

        // 5. Fetch Mode of Payment
        fetch(`${API_BASE_URL}/mode-of-payment`, { method: "GET", headers })
          .then(res => res.ok ? res.json() : [])
          .then(data => setPaymentModes(data))
          .catch(err => console.error("Error fetching payment modes:", err));

        // 6. Fetch Tax Categories
        fetch(`${API_BASE_URL}/tax-categories`, { method: "GET", headers })
          .then(res => res.ok ? res.json() : [])
          .then(data => setTaxCategories(data))
          .catch(err => console.error("Error fetching tax categories:", err));

        // 7. Fetch Sales Taxes Templates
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

  useEffect(() => {
    const fetchOrderDetails = async () => {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      try {
        const response = await fetch(`${API_BASE_URL}/sales-orders/${id}`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            ...(token && { "Authorization": `Bearer ${token}` })
          }
        });
        if (response.ok) {
          const data = await response.json();
          setFormData({
            ...data,
            customer: data.customer || "",
            delivery_date: data.delivery_date || "",
            order_type: data.order_type || "",
            current_date: data.current_date || new Date().toISOString().split("T")[0],
            series: data.series || "",
            cost_center: data.cost_center || "",
            project: data.project || "",
            currency: data.currency || "",
            price_list: data.price_list || "",
            tax_category: data.tax_category || "",
            sales_taxes_template: data.sales_taxes_template || "",
            mode_of_payment: data.mode_of_payment || "",
            payment_terms: data.payment_terms || "",
            delivery_terms: data.delivery_terms || "",
            tc_name: data.tc_name || "",
            tc_details: data.tc_details || "",
            source: data.source || "",
            campaign: data.campaign || "",
            inter_company_order_reference: data.inter_company_order_reference || "",
            company: data.company || "",
            amended_from: data.amended_from || "",
            sales_partner: data.sales_partner || "",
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
            additional_discount_on: data.additional_discount_on || "Grand Total",
            coupon_code: data.coupon_code || "",
            letter_head: data.letter_head || "",
            group_same_items: data.group_same_items || false
          });

          if (data.items && data.items.length > 0) {
            setItems(data.items.map(item => ({ ...item, id: item.id || Date.now() + Math.random() })));
          }
          if (data.sales_taxes && data.sales_taxes.length > 0) {
            setSalesTaxes(data.sales_taxes.map(tax => ({ ...tax, id: tax.id || Date.now() + Math.random() })));
          }
          if (data.payment_schedule && data.payment_schedule.length > 0) {
            setPaymentSchedule(data.payment_schedule.map(p => ({ ...p, id: p.id || Date.now() + Math.random() })));
          }
          if (data.sales_team && data.sales_team.length > 0) {
            setSalesTeam(data.sales_team.map(st => ({ ...st, id: st.id || Date.now() + Math.random() })));
          }
          if (data.tc_details) setTcDetails(data.tc_details);
          if (data.assigned_to) setAssignedTo(data.assigned_to);
          if (data.tags) setTags(Array.isArray(data.tags) ? data.tags : [data.tags]);
          if (data.doc_status) {
            let statusStr = data.doc_status;
            if (String(statusStr) === "0") statusStr = "Draft";
            if (String(statusStr) === "1") statusStr = "Submitted";
            if (String(statusStr) === "2") statusStr = "Cancelled";
            setDocStatus(statusStr);
          }

          setOrderId(data.id || data.name);
          justSaved.current = true;
          setIsSaved(true);
          setIsDirty(false);

          // Fetch Connections
          try {
            fetch(`${API_BASE_URL}/sales-invoices/count-by-sales-order/${data.series || id}`, { headers: { "Content-Type": "application/json", ...(token && { "Authorization": `Bearer ${token}` }) } })
              .then(res => res.json())
              .then(data => {
                setSalesInvoiceCount(data.count || 0);
              }).catch(() => setSalesInvoiceCount(0));

            fetch(`${API_BASE_URL}/delivery-notes/count-by-sales-order/${data.series || id}`, { headers: { "Content-Type": "application/json", ...(token && { "Authorization": `Bearer ${token}` }) } })
              .then(res => res.json())
              .then(data => {
                setDeliveryNoteCount(data.count || 0);
              }).catch(() => setDeliveryNoteCount(0));
          } catch (e) {
            console.error("Error fetching connections counts:", e);
          }
        }
      } catch (err) {
        console.error("Error loading order details:", err);
      }
    };

    if (id) {
      fetchOrderDetails();
    }
  }, [id]);

  const fetchExchangeRate = async (selectedCurrency) => {
    if (!companyCurrency) {
      alert("Company Currency is not set. Please set it in System Settings.");
      return;
    }
    let baseCompanyCurrency = companyCurrency.trim().substring(0, 3);

    let targetCode = selectedCurrency ? selectedCurrency.trim().substring(0, 3) : "";

    if (!targetCode || targetCode === baseCompanyCurrency) {
      setFormData(prev => ({
        ...prev,
        exchange_rate: 1,
        base_currency: baseCompanyCurrency
      }));
      return;
    }

    try {
      const data = await getExchangeRate(baseCompanyCurrency, targetCode);
      if (data.rate) {
        setFormData(prev => ({
          ...prev,
          exchange_rate: data.rate,
          base_currency: data.to_currency
        }));
      }
    } catch (error) {
      console.error("Error fetching exchange rate:", error);

    }
  };

  useEffect(() => {
    if (formData.currency && companyCurrency && !formData.base_currency) {
      fetchExchangeRate(formData.currency);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData.currency, companyCurrency, formData.base_currency]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => {
      const newData = { ...prev, [name]: value };

      if (name === "currency" && value) {
        fetchExchangeRate(value);
      }

      if (name === "customer" && value) {
        const foundCustomer = customers.find(c => c.customer_name === value || c.name === value || c.id === value);
        if (foundCustomer && foundCustomer.price_list) {
          newData.price_list = foundCustomer.price_list;
        }
      }

      if (name === "payment_terms" && value && value !== "CREATE_NEW") {
        const foundTemplate = paymentTermTemplates.find(t =>
          t.template_name === value || t.name === value || (t.id && t.id.toString() === value)
        );

        if (foundTemplate && foundTemplate.rows) {
          const netTotal = newData.grand_total || newData.net_total || 0;
          const newSchedule = foundTemplate.rows.map(row => {
            const portion = parseFloat(row.invoice_portion) || 0;
            return {
              id: Date.now() + Math.random(),
              payment_term: row.payment_term?.term_name || row.payment_term?.name || row.payment_term_id || row.payment_term?.id || "",
              description: row.description || row.payment_term?.description || "",
              due_date: "",
              invoice_portion: portion,
              payment_amount: (netTotal * portion) / 100
            };
          });
          setPaymentSchedule(newSchedule);
        }
      }

      return newData;
    });
  };

  const handleAddItemRow = () => setItems([...items, { id: Date.now(), item_code: "", item_name: "", qty: 0, rate: 0, amount: 0, tax: 0, discount: 0, total: 0 }]);
  const handleRemoveItemRow = (id) => { if (items.length > 1) setItems(items.filter(item => item.id !== id)); };

  const openItemModal = (index) => {
    setSelectedItemIndex(index);
    setIsItemModalOpen(true);
  };

  const handleSaveItemDetails = (updatedItemData) => {
    setItems(prevItems => {
      const newItems = [...prevItems];
      if (selectedItemIndex !== null && selectedItemIndex < newItems.length) {
        const currentItem = newItems[selectedItemIndex];
        const updated = {
          ...currentItem,
          ...updatedItemData,
          qty: updatedItemData.quantity !== undefined ? updatedItemData.quantity : (updatedItemData.qty !== undefined ? updatedItemData.qty : currentItem.qty)
        };
        // Calculations
        updated.amount = Number(updated.qty || 0) * Number(updated.rate || 0);
        updated.total = updated.amount + (updated.amount * Number(updated.tax || 0)) / 100 - Number(updated.discount || 0);

        newItems[selectedItemIndex] = updated;
      }
      return newItems;
    });
    setIsItemModalOpen(false);
    setSelectedItemIndex(null);
  };

  const handleItemChange = (id, field, value) => {
    setItems(prevItems => prevItems.map(item => {
      if (item.id !== id) return item;
      const updated = { ...item, [field]: value };

      // Calculations
      if (field === "qty" || field === "rate") updated.amount = Number(updated.qty || 0) * Number(updated.rate || 0);
      if (["tax", "discount", "qty", "rate"].includes(field)) {
        const amount = updated.amount;
        updated.total = amount + (amount * Number(updated.tax || 0)) / 100 - Number(updated.discount || 0);
      }
      return updated;
    }));
  };


  const handleAddTaxRow = () => {
    setSalesTaxes(prev => {
      const lastRow = prev.length > 0 ? prev[prev.length - 1] : { type: "", account_head: "", tax_rate: 0 };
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
  const handleRemoveTaxRow = (id) => { if (sales_taxes.length > 1) setSalesTaxes(sales_taxes.filter(t => t.id !== id)); };
  const handleTaxChange = (id, field, value) => {
    setSalesTaxes(prevTaxes => prevTaxes.map(tax => {
      if (tax.id !== id) return tax;
      return { ...tax, [field]: value };
    }));
  };

  const handleDiscountPercentChange = (percent) => {
    const percentVal = Number(percent) || 0;
    let base = formData.additional_discount_on === "Net Total" ? formData.net_total : formData.grand_total;
    if (isNaN(base)) base = 0;
    setFormData(prev => ({ ...prev, additional_discount_percent: percentVal, additional_discount_amount: (base * percentVal) / 100 }));
  };
  const handleDiscountAmountChange = (amount) => setFormData(prev => ({ ...prev, additional_discount_amount: Number(amount) || 0, additional_discount_percent: 0 }));

  useEffect(() => {
    const tQty = items.reduce((s, i) => s + Number(i.qty || 0), 0);
    const tSubtotal = items.reduce((s, i) => s + Number(i.amount || 0), 0);
    const tTaxes = sales_taxes.reduce((s, t) => s + Number(t.amount || 0), 0);
    const netBeforeDiscount = tSubtotal + tTaxes;
    let discount = formData.additional_discount_amount;
    if (formData.additional_discount_percent > 0) {
      let base = formData.additional_discount_on === "Net Total" ? netBeforeDiscount : formData.grand_total;
      if (isNaN(base)) base = 0;
      discount = (base * formData.additional_discount_percent) / 100;
    }
    const netTotal = netBeforeDiscount - discount;
    setFormData(prev => {
      const newBaseAmount = netTotal * (Number(prev.exchange_rate) || 1);
      if (
        Number(prev.total_quantity) === tQty &&
        Number(prev.subtotal) === tSubtotal &&
        Number(prev.total_taxes) === tTaxes &&
        Number(prev.net_total) === netTotal &&
        Number(prev.grand_total) === netTotal &&
        Number(prev.additional_discount_amount) === discount &&
        Number(prev.base_amount) === newBaseAmount
      ) {
        return prev;
      }
      return { ...prev, total_quantity: tQty, subtotal: tSubtotal, total_taxes: tTaxes, net_total: netTotal, grand_total: netTotal, additional_discount_amount: discount, base_amount: newBaseAmount.toFixed(2) };
    });
  }, [items, sales_taxes, formData.additional_discount_percent, formData.additional_discount_on, formData.exchange_rate]);


  // Form-il enthenkilum field change aavunnundo ennu kandupidikkan

  useEffect(() => {
    // Save cheytha thottudane ee effect run aayal athu ignore cheyyan
    if (justSaved.current) {
      justSaved.current = false;
      return;
    }

    // Order save aayathinu shesham enthenkilum change vannal isDirty true aakkunnu
    if (isSaved) {
      setIsDirty(true);
    }
  }, [formData, items, sales_taxes, assignedTo]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      const activeDropdown = event.target.closest('.dropdown-container-class');
      if (!activeDropdown) {
        setIsSeriesDropdownOpen(false);
      } else {
        const activeId = activeDropdown.getAttribute('data-dropdown-id');
        if (activeId !== 'series') setIsSeriesDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);


  const handleSubmit = async (e) => {
    if (e) e.preventDefault();

    // Determine address logic Dynamically from the addresses state
    const primaryAddr = addresses.find(a => a.is_primary_address) || addresses[0];
    const shippingAddr = addresses.find(a => a.is_shipping_address) || primaryAddr;
    const finalCustomerAddress = primaryAddr ? (primaryAddr.address_title || primaryAddr.id) : formData.customer_address;
    const finalShippingAddress = shippingAddr ? (shippingAddr.address_title || shippingAddr.id) : formData.shipping_address_name;
    const finalDispatchAddress = finalCustomerAddress || formData.dispatch_address_name;

    const itemsPayload = items.map(item => ({
      ...item,
      tax: item.tax !== undefined ? item.tax : 0,
      discount: item.discount !== undefined ? item.discount : 0
    }));

    const salesTaxesPayload = sales_taxes.map(tax => ({
      ...tax,
      type: tax.type || tax.tax_type || ""
    }));

    const paymentSchedulePayload = payment_schedule.map(ps => ({
      ...ps,
      payment_term: ps.payment_term ? String(ps.payment_term) : "",
      due_date: ps.due_date === "" ? null : ps.due_date,
      invoice_portion: String(ps.invoice_portion || "0"),
      payment_amount: Number(ps.payment_amount || 0)
    }));

    const payload = {
      ...formData,
      amended_from: formData.amended_from ? String(formData.amended_from) : null,
      customer_address: finalCustomerAddress,
      shipping_address_name: finalShippingAddress,
      dispatch_address_name: finalDispatchAddress,
      delivery_date: formData.delivery_date === "" ? null : formData.delivery_date,
      items: itemsPayload,
      sales_taxes: salesTaxesPayload,
      payment_schedule: paymentSchedulePayload,
      tc_details: tcDetails,
      sales_team: salesTeam.map(st => ({
        ...st,
        contribution: parseFloat(st.contribution) || 0,
        contribution_net_total: parseFloat(st.contribution_net_total) || 0,
        commission_rate: parseFloat(st.commission_rate) || 0,
        incentives: parseFloat(st.incentives) || 0
      })),
      assigned_to: assignedTo, // New
      tags: Array.isArray(tags) ? tags.join(",") : tags, // New
      doc_status: docStatus
    };

    const token = localStorage.getItem("access_token") || localStorage.getItem("token");
    const headers = {
      "Content-Type": "application/json",
      ...(token && { "Authorization": `Bearer ${token}` })
    };

    try {
      let currentOrderId = orderId;

      if (!isSaved) {
        const response = await fetch(`${API_BASE_URL}/sales-orders/`, {
          method: "POST",
          headers: headers,
          body: JSON.stringify(payload)
        });

        if (response.ok) {
          const data = await response.json();
          currentOrderId = data.order_id;
          setOrderId(currentOrderId);
          justSaved.current = true;
          setIsSaved(true);
          setIsDirty(false);
          sessionStorage.removeItem('soFormData');
          navigate(`/sales-orders/details/${currentOrderId}`, { replace: true });
        } else {
          const err = await response.json();
          return alert(`Error: ${JSON.stringify(err.detail) || "Failed to save order"}`);
        }
      } else if (isDirty) {
        const response = await fetch(`${API_BASE_URL}/sales-orders/${orderId}`, {
          method: "PUT",
          headers: headers,
          body: JSON.stringify(payload)
        });

        if (response.ok) {
          justSaved.current = true;
          setIsDirty(false);
        } else {
          const err = await response.json();
          return alert(`Error: ${JSON.stringify(err.detail) || "Failed to update order"}`);
        }
      }

      // 2. Handle File Uploads after order is successfully saved/updated
      if (pendingAttachments.length > 0 && currentOrderId) {
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        for (const file of pendingAttachments) {
          const formDataUpload = new FormData();
          formDataUpload.append("file", file); // Must be "file" (singular)

          const uploadRes = await fetch(`${API_BASE_URL}/document-attachments/sales-orders/${currentOrderId}`, {
            method: "POST",
            headers: {
              ...(token && { "Authorization": `Bearer ${token}` })
            },
            body: formDataUpload
          });

          if (!uploadRes.ok) {
            console.error(`Failed to upload attachment: ${file.name}`);
          }
        }
        // Clear attachments from state if they are fully uploaded
        setPendingAttachments([]);
      }

      // 3. Link addresses to this Sales Order via address_links table
      if (addresses.length > 0 && currentOrderId) {
        const linkToken = localStorage.getItem("access_token") || localStorage.getItem("token");
        for (const addr of addresses) {
          const addrId = addr.address_id || addr.id;
          if (!addrId) continue;
          try {
            await fetch(`${API_BASE_URL}/addresses/${addrId}/links`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                ...(linkToken && { "Authorization": `Bearer ${linkToken}` })
              },
              body: JSON.stringify({
                link_doctype: "Sales Order",
                link_name: String(currentOrderId),
                link_title: formData.series || `SO-${currentOrderId}`
              })
            });
            // Silently ignore 400 (duplicate link already exists)
          } catch (linkErr) {
            console.error("Error linking address to Sales Order:", linkErr);
          }
        }
      }

      // alert("Sales Order Saved Successfully!");

    } catch {
      alert("Network error. Make sure the backend server is running.");
    }
  };

  const handleSubmitDocument = async () => {
    if (isDirty) return alert("Please save changes before submitting.");
    try {
      const itemsPayload = items.map(item => ({
        ...item,
        tax: item.tax !== undefined ? item.tax : 0,
        discount: item.discount !== undefined ? item.discount : 0
      }));

      const salesTaxesPayload = sales_taxes.map(tax => ({
        ...tax,
        type: tax.type || tax.tax_type || ""
      }));

      const paymentSchedulePayload = payment_schedule.map(ps => ({
        ...ps,
        payment_term: ps.payment_term ? String(ps.payment_term) : "",
        due_date: ps.due_date === "" ? null : ps.due_date,
        invoice_portion: String(ps.invoice_portion || "0"),
        payment_amount: Number(ps.payment_amount || 0)
      }));

      const payload = {
        ...formData,
        amended_from: formData.amended_from ? String(formData.amended_from) : null,
        delivery_date: formData.delivery_date === "" ? null : formData.delivery_date,
        items: itemsPayload,
        sales_taxes: salesTaxesPayload,
        payment_schedule: paymentSchedulePayload,
        tc_details: tcDetails,
        sales_team: salesTeam.map(st => ({
          ...st,
          contribution: parseFloat(st.contribution) || 0,
          contribution_net_total: parseFloat(st.contribution_net_total) || 0,
          commission_rate: parseFloat(st.commission_rate) || 0,
          incentives: parseFloat(st.incentives) || 0
        })),
        assigned_to: assignedTo,
        tags: Array.isArray(tags) ? tags.join(",") : tags,
        doc_status: "Submitted"
      };

      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/sales-orders/${orderId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        setDocStatus("Submitted");
        alert("Sales Order submitted successfully!");
      } else {
        const errorData = await res.json().catch(() => ({}));
        alert(errorData.detail || "Failed to submit document");
      }
    } catch (e) {
      alert("Error connecting to server");
    }
  };

  const handleCancelDocument = async () => {
    if (!window.confirm("Are you sure you want to cancel this sales order?")) return;
    try {
      const itemsPayload = items.map(item => ({
        item_code: item.item_code,
        item_name: item.item_name || "",
        qty: parseFloat(item.qty) || 0,
        rate: parseFloat(item.rate) || 0,
        amount: parseFloat(item.amount) || 0,
        tax: item.tax !== undefined ? item.tax : 0,
        discount: item.discount !== undefined ? item.discount : 0,
        total: parseFloat(item.total || item.amount) || 0
      }));
      const salesTaxesPayload = sales_taxes.map(tax => ({
        ...tax,
        type: tax.type || tax.tax_type || ""
      }));
      const paymentSchedulePayload = payment_schedule.map(ps => ({
        ...ps,
        payment_term: ps.payment_term ? String(ps.payment_term) : "",
        due_date: ps.due_date === "" ? null : ps.due_date,
        invoice_portion: String(ps.invoice_portion || "0"),
        payment_amount: Number(ps.payment_amount || 0)
      }));
      const payload = {
        ...formData,
        amended_from: formData.amended_from ? String(formData.amended_from) : null,
        delivery_date: formData.delivery_date === "" ? null : formData.delivery_date,
        items: itemsPayload,
        sales_taxes: salesTaxesPayload,
        payment_schedule: paymentSchedulePayload,
        tc_details: tcDetails,
        sales_team: salesTeam.map(st => ({
          ...st,
          contribution: parseFloat(st.contribution) || 0,
          contribution_net_total: parseFloat(st.contribution_net_total) || 0,
          commission_rate: parseFloat(st.commission_rate) || 0,
          incentives: parseFloat(st.incentives) || 0
        })),
        assigned_to: assignedTo,
        tags: Array.isArray(tags) ? tags.join(",") : tags,
        doc_status: "Cancelled"
      };

      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/sales-orders/${orderId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify(payload)
      });
      if (res.ok) setDocStatus("Cancelled");
      else {
        const err = await res.json().catch(() => ({}));
        alert(`Failed to cancel document: ${err.detail || res.status}`);
      }
    } catch (e) {
      alert("Error connecting to server");
    }
  };

  const handleAmendDocument = async () => {
    if (!window.confirm("Are you sure you want to amend this sales order? It will revert to a draft.")) return;
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/sales-orders/${orderId}/amend`, {
        method: "POST",
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok) {
        alert("Sales order amended successfully.");
        window.location.reload();
      } else {
        const errorData = await res.json();
        alert(`Failed to amend: ${errorData.detail || "Unknown error"}`);
      }
    } catch (e) {
      alert("Network error. Make sure the backend server is running.");
    }
  };





  const getInitials = (name) => { if (!name) return "SO"; return name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2); };

  const navLinks = [
    { key: "details", label: "Details" },
    { key: "Address & Contact", label: "Address" },
    { key: "terms", label: "Terms" },
    { key: "More Info", label: "More Info" }
  ];

  const metaItems = [
    {
      key: "assignedTo",
      label: "Assigned To",
      icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
    },
    {
      key: "attachments",
      label: "Attachments",
      icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"></path></svg>
    },
    {
      key: "tags",
      label: "Tags",
      icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"></path><line x1="7" y1="7" x2="7.01" y2="7"></line></svg>
    },
    {
      key: "share",
      label: "Share",
      icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line></svg>
    },
  ];


  const css = `
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700;800&family=DM+Sans:wght@400;500;600;700&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    .so-shell { background: #f4f5fa; min-height: 100vh; display: flex; flex-direction: column; font-family: 'DM Sans', sans-serif; }
    
    .clp-header { height: 48px; min-height: 48px; background: #ffffff; border-bottom: 1px solid #e2e8f0; padding: 0 24px; display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; z-index: 40; box-shadow: 0 1px 2px rgba(0, 0, 0, 0.02); width: 100%; box-sizing: border-box; }
    .clp-header-left { display: flex; align-items: center; gap: 16px; min-width: 0; flex: 1 1 auto; }
    
    .uiverse-back-btn { position: relative; height: 32px; width: 104px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 9px; display: inline-flex; align-items: center; justify-content: flex-end; padding-right: 12px; cursor: pointer; outline: none; overflow: hidden; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04); transition: border-color 0.3s ease, box-shadow 0.3s ease; flex-shrink: 0; }
    .uiverse-back-btn:hover { border-color: #2563eb; box-shadow: 0 3px 10px rgba(37, 99, 235, 0.25); }
    .uiverse-back-btn .green-box { position: absolute; left: 3px; top: 3px; height: 24px; width: 24px; background: #2563eb; border-radius: 6px; display: flex; align-items: center; justify-content: flex-start; padding-left: 5px; transition: width 0.4s cubic-bezier(0.4, 0, 0.2, 1), background 0.3s ease; z-index: 10; }
    .uiverse-back-btn:hover .green-box { width: calc(100% - 6px); background: #2563eb; }
    .uiverse-back-btn .back-arrow-icon { width: 13px; height: 13px; fill: #ffffff; flex-shrink: 0; }
    .uiverse-back-btn .btn-label { font-size: 11.5px; font-weight: 600; color: #0f172a; z-index: 11; transition: color 0.3s ease; user-select: none; pointer-events: none; padding-left: 24px; }
    .uiverse-back-btn:hover .btn-label { color: #ffffff; }

    .clp-title-row { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
    .clp-title { font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 16px; font-weight: 700; color: #0f172a; letter-spacing: -0.02em; margin: 0; white-space: nowrap; }
    .clp-status-pill { display: inline-flex; align-items: center; gap: 5px; font-size: 10.5px; font-weight: 600; padding: 2px 9px; border-radius: 9999px; background: #f1f5f9; color: #475569; border: 1px solid #e2e8f0; letter-spacing: 0.02em; white-space: nowrap; }
    .clp-status-dot { width: 6px; height: 6px; border-radius: 50%; background: #f59e0b; }

    .clp-header-actions { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }
    .clp-btn-ghost { background: #f1f5f9; color: #334155; border: 1px solid #e2e8f0; height: 30px; min-height: 30px; padding: 0 14px; border-radius: 7px; font-size: 12px; font-weight: 600; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; transition: all 0.18s cubic-bezier(0.4, 0, 0.2, 1); outline: none; white-space: nowrap; }
    .clp-btn-ghost:hover { background: #e2e8f0; color: #0f172a; border-color: #94a3b8; }

    .primary-btn-3d { all: unset; cursor: pointer; position: relative; border-radius: 100em; background-color: rgba(0, 0, 0, 0.75); box-shadow: -0.15em -0.15em 0.15em -0.075em rgba(5, 5, 5, 0.25), 0.0375em 0.0375em 0.0675em 0 rgba(5, 5, 5, 0.1); display: inline-block; flex-shrink: 0 !important; white-space: nowrap !important; }
    .primary-btn-3d::after { content: ""; position: absolute; z-index: 0; width: calc(100% + 0.3em); height: calc(100% + 0.3em); top: -0.15em; left: -0.15em; border-radius: inherit; background: linear-gradient(-135deg, rgba(5, 5, 5, 0.5), transparent 20%, transparent 100%); filter: blur(0.0125em); opacity: 0.25; mix-blend-mode: multiply; }
    .primary-btn-3d .button-outer { position: relative; z-index: 1; border-radius: inherit; transition: box-shadow 300ms ease; box-shadow: 0 0.05em 0.05em -0.01em rgba(5, 5, 5, 1), 0 0.01em 0.01em -0.01em rgba(5, 5, 5, 0.5), 0.15em 0.3em 0.1em -0.01em rgba(5, 5, 5, 0.25); }
    .primary-btn-3d:hover .button-outer { box-shadow: 0 0 0 0 rgba(5, 5, 5, 1), 0 0 0 0 rgba(5, 5, 5, 0.5), 0 0 0 0 rgba(5, 5, 5, 0.25); }
    .primary-btn-3d .button-inner { --inset: 0.035em; position: relative; z-index: 1; border-radius: inherit; padding: 0 16px !important; height: 34px !important; display: flex !important; align-items: center !important; justify-content: center !important; box-sizing: border-box !important; white-space: nowrap !important; background-image: linear-gradient(135deg, #1e293b, #0f172a); border: 1px solid rgba(255, 255, 255, 0.15); transition: box-shadow 300ms ease, clip-path 250ms ease, background-image 250ms ease, transform 250ms ease; overflow: clip; clip-path: inset(0 0 0 0 round 100em); box-shadow: 0 0 0 0 inset rgba(5, 5, 5, 0.1), -0.05em -0.05em 0.05em 0 inset rgba(5, 5, 5, 0.25), 0 0 0 0 inset rgba(5, 5, 5, 0.1), 0 0 0.05em 0.2em inset rgba(255, 255, 255, 0.15), 0.025em 0.05em 0.1em 0 inset rgba(255, 255, 255, 0.2), 0.12em 0.12em 0.12em inset rgba(255, 255, 255, 0.1), -0.075em -0.25em 0.25em 0.1em inset rgba(5, 5, 5, 0.5); }
    .primary-btn-3d:hover .button-inner { clip-path: inset(clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) round 100em); }
    .primary-btn-3d .button-inner span { position: relative; z-index: 4; font-family: "Inter", sans-serif; letter-spacing: -0.02em; font-weight: 700; font-size: 13.5px; color: #ffffff; display: flex; align-items: center; gap: 6px; white-space: nowrap !important; word-break: keep-all !important; flex-shrink: 0 !important; transition: transform 250ms ease; text-shadow: rgba(0, 0, 0, 0.5) 0 1px 2px; user-select: none; }
    .primary-btn-3d:hover .button-inner span { transform: scale(0.975); }
    .primary-btn-3d:active .button-inner { transform: scale(0.975); }

    .clp-save-btn-compact .button-inner { height: 30px !important; padding: 0 13px !important; }
    .clp-save-btn-compact .button-inner span { font-size: 12px !important; gap: 5px !important; }

    html[data-theme="light"] .clp-save-btn-compact, [data-theme="light"] .clp-save-btn-compact { background-color: rgba(37, 99, 235, 0.45) !important; box-shadow: -0.12em -0.12em 0.12em -0.06em rgba(37, 99, 235, 0.35), 0.0375em 0.0375em 0.0675em 0 rgba(15, 23, 42, 0.2) !important; }
    html[data-theme="light"] .clp-save-btn-compact .button-outer, [data-theme="light"] .clp-save-btn-compact .button-outer { box-shadow: 0 0.05em 0.05em -0.01em rgba(30, 58, 138, 0.6), 0 0.01em 0.01em -0.01em rgba(30, 58, 138, 0.4), 0.12em 0.25em 0.1em -0.01em rgba(37, 99, 235, 0.25) !important; }
    html[data-theme="light"] .clp-save-btn-compact:hover .button-outer, [data-theme="light"] .clp-save-btn-compact:hover .button-outer { box-shadow: 0 0 0 0 rgba(30, 58, 138, 0.6), 0 0 0 0 rgba(30, 58, 138, 0.4), 0 0 0 0 rgba(37, 99, 235, 0.25) !important; }
    html[data-theme="light"] .clp-save-btn-compact .button-inner, [data-theme="light"] .clp-save-btn-compact .button-inner { height: 30px !important; padding: 0 14px !important; background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%) !important; border: 1px solid rgba(255, 255, 255, 0.45) !important; box-shadow: 0 2px 8px rgba(37, 99, 235, 0.35), inset 0 1px 1px rgba(255, 255, 255, 0.5), inset 0 -1px 2px rgba(15, 23, 42, 0.25) !important; }
    html[data-theme="light"] .clp-save-btn-compact .button-inner span, [data-theme="light"] .clp-save-btn-compact .button-inner span { font-size: 12px !important; gap: 6px !important; color: #ffffff !important; text-shadow: 0 1px 2px rgba(15, 23, 42, 0.45) !important; font-weight: 700 !important; }

    
    .so-btn { height: 30px; min-height: 30px; padding: 0 14px; border-radius: 7px; font-size: 12px; font-weight: 600; cursor: pointer; font-family: 'DM Sans', sans-serif; transition: all 0.18s; border: none; display: flex; align-items: center; gap: 7px; outline: none; }
    .so-btn-secondary { background: #ffffff; border: 1px solid #cbd5e1; color: #475569; }
    .so-btn-secondary:hover { background: #f8fafc; border-color: #94a3b8; }\n    .so-btn-create { background: #eff6ff; border: 1px solid #bfdbfe; color: #1d4ed8; }\n    .so-btn-create:hover { background: #dbeafe; border-color: #93c5fd; }
    .so-btn-primary { background: #2563eb; color: #ffffff; border: 1px solid transparent; box-shadow: 0 2px 6px rgba(37, 99, 235, 0.25); }
    .so-btn-primary:hover:not(:disabled) { background: #1d4ed8; transform: translateY(-1px); box-shadow: 0 4px 12px rgba(37, 99, 235, 0.25); }
    .so-btn-primary:active:not(:disabled) { transform: translateY(0); }
    .so-btn-primary:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }
    .so-btn-icon { width: 36px; height: 36px; padding: 0; border-radius: 7px; background: #ffffff; border: 1px solid #e2e8f0; color: #64748b; font-size: 17px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.18s; }
    .so-btn-icon:hover { background: #f8fafc; color: #1e293b; }
    
    /* HORIZONTAL TABS START */
    .so-body { flex: 1; display: flex; flex-direction: column; overflow: hidden; background: #f4f5fa; }
    .clp-stepper-bar { width: 100%; background: transparent; padding: 24px 32px 0 32px; border-bottom: none; display: flex; align-items: center; justify-content: space-between; gap: 12px; position: relative; box-sizing: border-box; overflow-x: auto; flex-shrink: 0; scrollbar-width: none; }
    .clp-stepper-bar::-webkit-scrollbar { display: none; }
    .clp-step-item { flex: 1 1 0; min-width: 0; display: inline-flex; align-items: center; justify-content: center; gap: 8px; padding: 10px 14px; border-radius: 10px; background: #ffffff; border: 1px solid #e2e8f0; cursor: pointer; transition: all 0.2s ease; box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04); box-sizing: border-box; }
    .clp-step-item:hover { background: #f8fafc; border-color: #cbd5e1; box-shadow: 0 3px 8px rgba(15, 23, 42, 0.06); }
    .clp-step-item.active { background: #eff6ff; border-color: #93c5fd; box-shadow: 0 2px 6px rgba(37, 99, 235, 0.15); }
    .clp-step-badge { width: 22px; height: 22px; border-radius: 50%; background: #f1f5f9; color: #64748b; font-size: 11px; font-weight: 700; display: flex; align-items: center; justify-content: center; font-family: 'DM Sans', sans-serif; transition: all 0.2s; flex-shrink: 0; }
    .clp-step-item.active .clp-step-badge { background: #2563eb; color: #ffffff; }
    .clp-step-info { min-width: 0; overflow: hidden; display: flex; flex-direction: column; }
    .clp-step-title { font-size: 13.5px; font-weight: 600; color: #0f172a; font-family: 'DM Sans', sans-serif; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .clp-step-item.active .clp-step-title { color: #1d4ed8; font-weight: 700; }
    /* HORIZONTAL TABS END */
    
    .so-main { flex: 1; padding: 0; background: transparent; }
    .so-main::-webkit-scrollbar { width: 6px; }
    .so-main::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
    .so-card { background: #ffffff; border: 1px solid #e9ecf2; border-radius: 12px; padding: 24px; box-shadow: 0 2px 8px rgba(15,14,30,0.03); margin-bottom: 20px; }
    .so-card-header { display: flex; align-items: center; gap: 10px; margin-bottom: 22px; padding-bottom: 12px; border-bottom: 1px solid #f1f5f9; }
    .so-section-badge { width: 24px; height: 24px; border-radius: 6px; background: #eff6ff; color: #2563eb; font-size: 11px; font-weight: 700; display: flex; align-items: center; justify-content: center; border: 1px solid rgba(37, 99, 235, 0.25); flex-shrink: 0; font-family: 'DM Sans', sans-serif; }
    .so-card-title-wrap { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
    .so-card-title { font-family: 'DM Sans', sans-serif; font-size: 13.5px; font-weight: 700; color: #0f172a; margin: 0; display: flex; align-items: center; gap: 8px; word-break: break-word; }
    .so-card-desc { font-family: 'DM Sans', sans-serif; font-size: 11.5px; color: #475569; margin: 0; word-break: break-word; }
    .so-two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 16px 20px; }
    .so-span2 { grid-column: span 2; }
    .so-fg { display: flex; flex-direction: column; gap: 6px; }
    .so-label { font-size: 11px; font-weight: 700; color: #475569; text-transform: uppercase; letter-spacing: 0.5px; }
    .so-star { color: #ef4444; }
    .so-input, .so-select { height: 38px; padding: 0 11px; border: 1px solid #cbd5e1; border-radius: 7px; font-size: 13.5px; font-family: 'DM Sans', sans-serif; color: #1e293b; background: #ffffff; outline: none; width: 100%; transition: border-color 0.15s, box-shadow 0.15s; }
    .so-input:focus, .so-select:focus { border-color: #099268; box-shadow: 0 0 0 3px rgba(9,146,104,0.08); }
    .so-input.ro { background: #f8fafc; cursor: not-allowed; color: #64748b; }
    .so-input[type="date"] { position: relative; cursor: pointer; }
    .so-input[type="date"]::-webkit-calendar-picker-indicator { opacity: 0; position: absolute; top: 0; left: 0; width: 100%; height: 100%; cursor: pointer; }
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
    
    .so-totals-grid-split { display: grid; grid-template-columns: repeat(2, 1fr); gap: 24px; width: 100%; margin-top: 20px; }
    .so-totals-split-pair { display: flex; align-items: center; gap: 8px; min-width: 0; }
    .so-totals-split-label { flex: 2; border: 1px solid #e2e8f0; border-radius: 7px; height: 38px; background: #f8fafc; display: flex; align-items: center; padding: 0 12px; font-size: 13px; color: #475569; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .so-totals-split-value { flex: 1; min-width: 140px; border: 1px solid #e2e8f0; border-radius: 7px; height: 38px; background: #f8fafc; display: flex; align-items: center; padding: 0 12px; position: relative; overflow: hidden; }
    .so-totals-split-value.editable { background: #ffffff; border-color: #cbd5e1; transition: border-color 0.15s, box-shadow 0.15s; }
    .so-totals-split-value.editable:focus-within { border-color: #099268; box-shadow: 0 0 0 3px rgba(9,146,104,0.08); }
    .so-totals-currency { position: absolute; left: 12px; color: #94a3b8; font-size: 13.5px; pointer-events: none; display: flex; align-items: center; height: 100%; top: 0; }
    .so-totals-field-input { flex: 1; min-width: 0; width: 100%; border: none; background: transparent; font-size: 13.5px; font-family: 'DM Sans', sans-serif; color: #64748b; outline: none; text-align: right; height: 100%; padding: 0; }
    .so-totals-split-value.editable .so-totals-field-input { color: #1e293b; }
    .so-totals-field-input.bold { font-weight: 700; color: #0f172a; font-size: 14.5px; }

    .so-divider { border: 0; border-top: 1px solid #e9ecf2; margin: 20px 0; }
    .so-itemfooter { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-top: 20px; }
    .so-disc-card { border: 1px solid #e9ecf2; border-radius: 9px; padding: 18px 20px; background: #fafbfc; }
    .so-disc-head { display: flex; align-items: center; gap: 7px; font-family: 'Sora', sans-serif; font-size: 13.5px; font-weight: 600; color: #1e293b; margin-bottom: 16px; }
    .so-footer { height: 62px; padding: 0 32px; border-top: 1px solid #e2e8f0; background: #ffffff; display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; }
    .so-footer-hint { font-size: 12px; color: #94a3b8; font-weight: 500; }
    @media (max-width: 900px) { .so-two-col { grid-template-columns: 1fr; } .so-span2 { grid-column: span 1; } .so-itemfooter { grid-template-columns: 1fr; } }
    @media (max-width: 800px) { .so-totals-grid-split { grid-template-columns: 1fr; gap: 16px; } }
    @media (max-width: 480px) { .so-totals-split-value { min-width: 110px; } .so-totals-split-label { font-size: 12px; } }
    
    /* Header Responsiveness */
    @media (max-width: 1439px) and (min-width: 1024px) { .clp-header { padding: 0 20px; } }
    @media (max-width: 1023px) and (min-width: 768px) { .clp-header { padding: 0 16px; gap: 12px; } }
    @media (max-width: 767px) { 
      .clp-header { height: auto; min-height: 52px; padding: 12px 14px; flex-direction: column; align-items: flex-start; gap: 10px; display: flex; }
      .clp-header-left { display: flex; flex-direction: row; flex-wrap: wrap; gap: 10px; width: 100%; align-items: center; justify-content: space-between; }
      .clp-title-row { display: flex; flex-direction: row; align-items: center; gap: 8px; margin: 0; width: auto; flex-wrap: wrap; justify-content: flex-end; }
      .clp-title { font-size: 14.5px; white-space: normal; line-height: 1.2; padding: 0; }
      .clp-header-actions { display: flex; width: 100%; justify-content: flex-end; gap: 8px; margin: 0; flex-wrap: wrap; }
      .uiverse-back-btn { width: 88px; height: 28px; flex-shrink: 0; }
      .uiverse-back-btn .btn-label { font-size: 11px; padding-left: 20px; }
      .uiverse-back-btn .green-box { height: 22px; width: 22px; left: 2px; top: 2px; }
      .clp-btn-ghost { height: 28px; min-height: 28px; padding: 0 10px; font-size: 11px; flex: 0 0 auto; }
      .primary-btn-3d { flex: 0 0 auto; }
      .primary-btn-3d .button-inner { height: 28px !important; padding: 0 12px !important; }
      .primary-btn-3d .button-inner span { font-size: 11.5px !important; gap: 5px !important; }
      .so-card { padding: 16px; border-radius: 8px; margin-bottom: 16px; }
    }
    @media (max-width: 429px) { 
      .clp-header { padding: 12px 14px; gap: 14px; } 
      .clp-header-left { flex-wrap: nowrap; justify-content: space-between; align-items: flex-start; gap: 10px; }
      .clp-title-row { flex-direction: column; align-items: flex-start; justify-content: flex-start; gap: 6px; margin: 0; width: auto; }
      .clp-title { font-size: 14px; padding-top: 4px; }
      .clp-header-actions { justify-content: space-between; margin-top: 4px; flex-wrap: nowrap; width: 100%; gap: 10px; }
      .clp-btn-ghost { flex: 1 1 auto; text-align: center; }
      .primary-btn-3d { flex: 1 1 auto; }
      .so-card { padding: 14px; }
    }
    
    /* Ã¢â€â‚¬Ã¢â€â‚¬ DARK THEME OVERRIDES FOR SALES ORDER Ã¢â€â‚¬Ã¢â€â‚¬ */
    html[data-theme="dark"] .so-shell, [data-theme="dark"] .so-shell { background: #0B1118; color: #F1F5F9; }
    html[data-theme="dark"] .so-input[type="date"], [data-theme="dark"] .so-input[type="date"] { color-scheme: dark; accent-color: #099268; }
    
    /* Address Dropdown */
    html[data-theme="dark"] .dropdown-options-floating-matrix-box, [data-theme="dark"] .dropdown-options-floating-matrix-box { background: #0D141D !important; border-color: #263445 !important; }
    html[data-theme="dark"] .dropdown-option-row-item, [data-theme="dark"] .dropdown-option-row-item { border-color: #263445 !important; }
    html[data-theme="dark"] .dropdown-option-row-item:hover, [data-theme="dark"] .dropdown-option-row-item:hover { background: #1E293B !important; }
    html[data-theme="dark"] .dropdown-option-row-item .title-bold, [data-theme="dark"] .dropdown-option-row-item .title-bold { color: #F1F5F9 !important; }
    html[data-theme="dark"] .dropdown-option-row-item .sub-details, [data-theme="dark"] .dropdown-option-row-item .sub-details { color: #94A3B8 !important; }
    html[data-theme="dark"] .no-records-matched-row, [data-theme="dark"] .no-records-matched-row { color: #94A3B8 !important; }
    html[data-theme="dark"] .dropdown-action-option-footer-row, [data-theme="dark"] .dropdown-action-option-footer-row { background: #0D141D !important; border-color: #263445 !important; color: #10B981 !important; }
    html[data-theme="dark"] .dropdown-action-option-footer-row:hover, [data-theme="dark"] .dropdown-action-option-footer-row:hover { background: #1E293B !important; }

    /* Sales Person Dropdown */
    html[data-theme="dark"] .so-autocomplete-dropdown, [data-theme="dark"] .so-autocomplete-dropdown { background: #0D141D !important; border-color: #263445 !important; }
    html[data-theme="dark"] .so-autocomplete-dropdown > div:first-child > div, [data-theme="dark"] .so-autocomplete-dropdown > div:first-child > div { color: #F1F5F9 !important; }
    html[data-theme="dark"] .so-autocomplete-dropdown > div:first-child > div:hover, [data-theme="dark"] .so-autocomplete-dropdown > div:first-child > div:hover { background: #1E293B !important; }
    html[data-theme="dark"] .so-autocomplete-dropdown > div:last-child, [data-theme="dark"] .so-autocomplete-dropdown > div:last-child { background: #0D141D !important; border-color: #263445 !important; color: #10B981 !important; }
    html[data-theme="dark"] .so-autocomplete-dropdown > div:last-child:hover, [data-theme="dark"] .so-autocomplete-dropdown > div:last-child:hover { background: #1E293B !important; }

    /* Totals Overrides */
    html[data-theme="dark"] .so-totals-split-label, [data-theme="dark"] .so-totals-split-label { background: #0D141D; border-color: #263445; color: #94A3B8; }
    html[data-theme="dark"] .so-totals-split-value, [data-theme="dark"] .so-totals-split-value { background: #0D141D; border-color: #263445; }
    html[data-theme="dark"] .so-totals-split-value.editable, [data-theme="dark"] .so-totals-split-value.editable { background: #0B1118; border-color: #334155; }
    html[data-theme="dark"] .so-totals-field-input, [data-theme="dark"] .so-totals-field-input { color: #94A3B8; }
    html[data-theme="dark"] .so-totals-split-value.editable .so-totals-field-input, [data-theme="dark"] .so-totals-split-value.editable .so-totals-field-input { color: #F1F5F9; }
    html[data-theme="dark"] .so-totals-field-input.bold, [data-theme="dark"] .so-totals-field-input.bold { color: #F8FAFC; }
    html[data-theme="dark"] .so-totals-split-value.editable:focus-within, [data-theme="dark"] .so-totals-split-value.editable:focus-within { border-color: #099268; box-shadow: 0 0 0 3px rgba(9,146,104,0.15); }

    html[data-theme="dark"] .clp-header, [data-theme="dark"] .clp-header { background: #0D141D; border-color: #263445; }
    html[data-theme="dark"] .clp-title, [data-theme="dark"] .clp-title { color: #F1F5F9; }
    html[data-theme="dark"] .uiverse-back-btn, [data-theme="dark"] .uiverse-back-btn { background: #111A24; border-color: #263445; }
    html[data-theme="dark"] .uiverse-back-btn:hover, [data-theme="dark"] .uiverse-back-btn:hover { border-color: #099268; box-shadow: 0 3px 10px rgba(9, 146, 104, 0.25); }
    html[data-theme="dark"] .uiverse-back-btn .btn-label, [data-theme="dark"] .uiverse-back-btn .btn-label { color: #CBD5E1; }
    html[data-theme="dark"] .uiverse-back-btn .green-box, [data-theme="dark"] .uiverse-back-btn .green-box { background: #099268; }
    html[data-theme="dark"] .uiverse-back-btn:hover .green-box, [data-theme="dark"] .uiverse-back-btn:hover .green-box { background: #099268; }
    html[data-theme="dark"] .clp-status-pill, [data-theme="dark"] .clp-status-pill { background: #182330; border-color: #263445; color: #94A3B8; }
    html[data-theme="dark"] .clp-btn-ghost, [data-theme="dark"] .clp-btn-ghost { background: #182330; border-color: #263445; color: #CBD5E1; }
    html[data-theme="dark"] .clp-btn-ghost:hover, [data-theme="dark"] .clp-btn-ghost:hover { background: #223042; color: #F1F5F9; }
    
    html[data-theme="dark"] .so-btn-create, [data-theme="dark"] .so-btn-create { background: rgba(0,168,120,0.15); border-color: #00A878; color: #34D399; }
    html[data-theme="dark"] .so-btn-create:hover, [data-theme="dark"] .so-btn-create:hover { background: rgba(0,168,120,0.25); color: #6ee7b7; }
    
    html[data-theme="dark"] .so-body, [data-theme="dark"] .so-body { background: #0B1118; }
    html[data-theme="dark"] .so-page-body, [data-theme="dark"] .so-page-body { background: #0B1118; }
    /* Removed dark theme override for stepper bar */
    html[data-theme="dark"] .clp-step-item, [data-theme="dark"] .clp-step-item { background: #151F2B; border-color: #263445; }
    html[data-theme="dark"] .clp-step-item.active, [data-theme="dark"] .clp-step-item.active { background: rgba(0, 168, 120, 0.15); border-color: #00A878; }
    html[data-theme="dark"] .clp-step-title, [data-theme="dark"] .clp-step-title { color: #F1F5F9; }
    html[data-theme="dark"] .clp-step-item.active .clp-step-title, [data-theme="dark"] .clp-step-item.active .clp-step-title { color: #34D399; }
    html[data-theme="dark"] .clp-step-badge, [data-theme="dark"] .clp-step-badge { background: #1E293B; color: #94A3B8; }
    html[data-theme="dark"] .clp-step-item.active .clp-step-badge, [data-theme="dark"] .clp-step-item.active .clp-step-badge { background: #00A878; color: #ffffff; }

    /* Removed .so-main dark theme override since it's transparent */
    html[data-theme="dark"] .so-card, [data-theme="dark"] .so-card { background: #111A24; border-color: #263445; box-shadow: 0 1px 3px rgba(0,0,0,0.25); }
    html[data-theme="dark"] .so-card-header, [data-theme="dark"] .so-card-header { border-color: #1E293B; }
    html[data-theme="dark"] .so-section-badge, [data-theme="dark"] .so-section-badge { background: rgba(0, 168, 120, 0.14); color: #00A878; border-color: rgba(0, 168, 120, 0.25); }
    html[data-theme="dark"] .so-card-title, [data-theme="dark"] .so-card-title { color: #F1F5F9; }
    html[data-theme="dark"] .so-card-desc, [data-theme="dark"] .so-card-desc { color: #94A3B8; }
    html[data-theme="dark"] .so-label, [data-theme="dark"] .so-label { color: #94A3B8; }
    html[data-theme="dark"] .so-input, html[data-theme="dark"] .so-select, [data-theme="dark"] .so-input, [data-theme="dark"] .so-select { background: #182330; border-color: #263445; color: #F1F5F9; }
    html[data-theme="dark"] .so-input:focus, html[data-theme="dark"] .so-select:focus, [data-theme="dark"] .so-input:focus, [data-theme="dark"] .so-select:focus { border-color: #00A878; box-shadow: 0 0 0 3px rgba(0, 168, 120, 0.25); }
    html[data-theme="dark"] .so-input.ro, [data-theme="dark"] .so-input.ro { background: #151F2B; color: #64748B; }

    html[data-theme="dark"] .so-table-wrap, [data-theme="dark"] .so-table-wrap { border-color: #263445; }
    html[data-theme="dark"] .so-table th, [data-theme="dark"] .so-table th { background: #151F2B; border-color: #263445; color: #94A3B8; }
    html[data-theme="dark"] .so-table td, [data-theme="dark"] .so-table td { border-color: #1E293B; }
    html[data-theme="dark"] .so-ti, [data-theme="dark"] .so-ti { color: #F1F5F9; }
    html[data-theme="dark"] .so-ti:hover, [data-theme="dark"] .so-ti:hover { background: #182330; }
    html[data-theme="dark"] .so-ti.num, [data-theme="dark"] .so-ti.num { background: #111A24; border-color: #263445; }
    html[data-theme="dark"] .so-ti.num:focus, [data-theme="dark"] .so-ti.num:focus { background: #182330; border-color: #00A878; }
    html[data-theme="dark"] .ro-cell, [data-theme="dark"] .ro-cell { background: #151F2B; color: #94A3B8; }
    html[data-theme="dark"] .so-btn-primary, [data-theme="dark"] .so-btn-primary { background: #00A878; box-shadow: 0 2px 6px rgba(0, 168, 120, 0.25); }
    html[data-theme="dark"] .so-btn-primary:hover:not(:disabled), [data-theme="dark"] .so-btn-primary:hover:not(:disabled) { background: #008f66; box-shadow: 0 4px 12px rgba(0, 168, 120, 0.25); }
    html[data-theme="dark"] .ro-cell.green, [data-theme="dark"] .ro-cell.green { color: #34D399; }
    html[data-theme="dark"] .so-btn-ghost, [data-theme="dark"] .so-btn-ghost { background: #182330; border-color: #263445; color: #CBD5E1; }
    html[data-theme="dark"] .so-btn-ghost:hover, [data-theme="dark"] .so-btn-ghost:hover { background: #223042; }
    html[data-theme="dark"] .so-sum-label, [data-theme="dark"] .so-sum-label { color: #94A3B8; }
    html[data-theme="dark"] .so-sum-input, [data-theme="dark"] .so-sum-input { background: #151F2B; border-color: #263445; color: #94A3B8; }
    html[data-theme="dark"] .so-sum-input.editable, [data-theme="dark"] .so-sum-input.editable { background: #182330; border-color: #263445; color: #F1F5F9; }
    html[data-theme="dark"] .so-sum-input.bold, [data-theme="dark"] .so-sum-input.bold { color: #F1F5F9; }
    html[data-theme="dark"] .so-divider, [data-theme="dark"] .so-divider { border-color: #1E293B; }
    html[data-theme="dark"] .so-disc-card, [data-theme="dark"] .so-disc-card { background: #111A24; border-color: #263445; }
    html[data-theme="dark"] .so-disc-head, [data-theme="dark"] .so-disc-head { color: #F1F5F9; }
    html[data-theme="dark"] .so-footer, [data-theme="dark"] .so-footer { background: #0D141D; border-color: #263445; }

    /* Dark Theme Missing Table Overrides */
    html[data-theme="dark"] .so-table th, [data-theme="dark"] .so-table th { background: #111A24 !important; color: #94A3B8 !important; border-color: #263445 !important; }
    html[data-theme="dark"] .so-table td, [data-theme="dark"] .so-table td { border-color: #1E293B !important; background: #0B1118 !important; }
    html[data-theme="dark"] .so-ti, [data-theme="dark"] .so-ti { color: #F1F5F9 !important; border-color: #263445 !important; background: #0B1118 !important; }
    html[data-theme="dark"] .so-ti.num, [data-theme="dark"] .so-ti.num { background: #111A24 !important; }
    html[data-theme="dark"] .so-ti:hover, [data-theme="dark"] .so-ti:focus { background: #111A24 !important; border-color: #00A878 !important; }
    html[data-theme="dark"] .so-sum-input, [data-theme="dark"] .so-sum-input { background: #111A24 !important; border-color: #263445 !important; color: #F1F5F9 !important; }
    html[data-theme="dark"] .so-table-wrap, [data-theme="dark"] .so-table-wrap { border-color: #263445 !important; }
    
    html[data-theme="dark"] .ql-toolbar, [data-theme="dark"] .ql-toolbar,
    html[data-theme="dark"] .ql-snow.ql-toolbar, [data-theme="dark"] .ql-snow.ql-toolbar { background: #111A24 !important; border-color: #263445 !important; color: #94A3B8 !important; }
    
    html[data-theme="dark"] .ql-container, [data-theme="dark"] .ql-container,
    html[data-theme="dark"] .ql-snow.ql-container, [data-theme="dark"] .ql-snow.ql-container { background: #0B1118 !important; border-color: #263445 !important; color: #F1F5F9 !important; }
    
    html[data-theme="dark"] .ql-editor, [data-theme="dark"] .ql-editor { color: #F1F5F9 !important; background: #0B1118 !important; }
    html[data-theme="dark"] .ql-picker-label, [data-theme="dark"] .ql-picker-label { color: #94A3B8 !important; }
    html[data-theme="dark"] .ql-snow .ql-stroke, [data-theme="dark"] .ql-snow .ql-stroke { stroke: #94A3B8 !important; }
    html[data-theme="dark"] .ql-snow .ql-fill, [data-theme="dark"] .ql-snow .ql-fill { fill: #94A3B8 !important; }
    html[data-theme="dark"] .ql-snow .ql-picker, [data-theme="dark"] .ql-snow .ql-picker { color: #94A3B8 !important; }
    html[data-theme="dark"] .ql-snow .ql-picker-options, [data-theme="dark"] .ql-snow .ql-picker-options { background: #111A24 !important; border-color: #263445 !important; }
    
    html[data-theme="dark"] .ro-cell, [data-theme="dark"] .ro-cell { background: #111A24 !important; color: #94A3B8 !important; }
    html[data-theme="dark"] .search-as-you-type-input-box, [data-theme="dark"] .search-as-you-type-input-box { background: #0B1118 !important; color: #F1F5F9 !important; border-color: #263445 !important; }
    html[data-theme="dark"] .so-ti::placeholder, [data-theme="dark"] .so-ti::placeholder { color: #64748B !important; }
    html[data-theme="dark"] .so-input, [data-theme="dark"] .so-input { background: #0B1118 !important; border-color: #263445 !important; color: #F1F5F9 !important; }
    html[data-theme="dark"] .so-input input, [data-theme="dark"] .so-input input { background: transparent !important; color: #F1F5F9 !important; border: none !important; }
    html[data-theme="dark"] .workspace-empty-grid-notice, [data-theme="dark"] .workspace-empty-grid-notice { background: #0B1118 !important; border-color: #263445 !important; color: #94A3B8 !important; }

    /* Custom Terms and Conditions Overrides */
    html[data-theme="dark"] .custom-terms-wrapper .so-fg > div:nth-child(2), [data-theme="dark"] .custom-terms-wrapper .so-fg > div:nth-child(2) { background: #111A24 !important; border-color: #263445 !important; }
    html[data-theme="dark"] .custom-terms-wrapper div[contenteditable], [data-theme="dark"] .custom-terms-wrapper div[contenteditable] { background: #0B1118 !important; border-color: #263445 !important; color: #F1F5F9 !important; }
    html[data-theme="dark"] .custom-terms-wrapper select, [data-theme="dark"] .custom-terms-wrapper select { background: #0B1118 !important; color: #F1F5F9 !important; border-color: #263445 !important; }
    html[data-theme="dark"] .custom-terms-wrapper button, [data-theme="dark"] .custom-terms-wrapper button { color: #94A3B8 !important; }
  
  /* PAGE LAYOUT */
  .so-page-body { flex: 1; overflow-y: auto; display: flex; flex-direction: column; min-height: 0; }
  .so-page-body::-webkit-scrollbar { width: 6px; }
  .so-page-body::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
  
  .so-layout { display: flex; gap: 28px; padding: 28px 32px 40px; max-width: 1500px; margin: 0 auto; width: 100%; align-items: flex-start; box-sizing: border-box; }
  .so-main-column { flex: 1 1 0; min-width: 0; }
  .so-summary-column { flex: 0 0 300px; min-width: 280px; position: sticky; top: 0; display: flex; flex-direction: column; gap: 16px; }
  
  .so-summary-card { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; box-shadow: 0 1px 4px rgba(15,23,42,0.05); overflow: hidden; }
  .so-summary-card-header { display: flex; align-items: center; gap: 8px; margin-bottom: 14px; padding-bottom: 10px; border-bottom: 1px solid #f1f5f9; }
  .so-summary-icon { width: 28px; height: 28px; border-radius: 7px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
  .so-summary-title { font-family: 'DM Sans', sans-serif; font-size: 12.5px; font-weight: 700; color: #0f172a; margin: 0; text-transform: uppercase; letter-spacing: 0.04em; }
  .so-summary-item { margin-bottom: 10px; }
  .so-summary-item:last-child { margin-bottom: 0; }
  .so-summary-label { font-size: 10.5px; color: #94a3b8; text-transform: uppercase; font-weight: 600; margin-bottom: 3px; letter-spacing: 0.04em; }
  .so-summary-val { font-size: 13px; font-weight: 500; color: #1e293b; word-break: break-word; line-height: 1.4; }
  .so-summary-val.bold { font-weight: 700; font-size: 14px; color: #0f172a; }
  
  .so-summary-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }

  .so-status-badge { display: inline-flex; align-items: center; gap: 6px; padding: 5px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; letter-spacing: 0.02em; }
  .so-status-badge.draft { background: #fef9c3; color: #854d0e; border: 1px solid #fde68a; }
  .so-status-badge.submitted { background: #dcfce7; color: #166534; border: 1px solid #86efac; }
  .so-status-badge.cancelled { background: #fee2e2; color: #991b1b; border: 1px solid #fca5a5; }
  .so-status-badge.default { background: #f1f5f9; color: #475569; border: 1px solid #e2e8f0; }
  .so-status-dot-sm { width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0; }
  .so-status-dot-sm.draft { background: #f59e0b; }
  .so-status-dot-sm.submitted { background: #22c55e; }
  .so-status-dot-sm.cancelled { background: #ef4444; }
  .so-status-dot-sm.default { background: #94a3b8; }

  .so-fin-row { display: flex; justify-content: space-between; align-items: center; padding: 6px 0; border-bottom: 1px solid #f1f5f9; }
  .so-fin-row:last-child { border-bottom: none; padding-bottom: 0; }
  .so-fin-label { font-size: 11.5px; color: #64748b; font-weight: 500; }
  .so-fin-val { font-size: 13px; font-weight: 600; color: #0f172a; }
  .so-fin-grand { display: flex; justify-content: space-between; align-items: center; margin-top: 12px; padding: 10px 14px; background: linear-gradient(135deg, #eff6ff, #dbeafe); border-radius: 8px; border: 1px solid #bfdbfe; }
  .so-fin-grand-label { font-size: 12px; font-weight: 700; color: #1e40af; text-transform: uppercase; letter-spacing: 0.04em; }
  .so-fin-grand-val { font-size: 16px; font-weight: 800; color: #1d4ed8; }

  /* Tabs Bar */
  .so-tabs-bar { width: 100%; background: #ffffff; padding: 12px 32px; border-bottom: 1px solid #e2e8f0; display: flex; align-items: center; gap: 8px; box-sizing: border-box; overflow-x: auto; flex-shrink: 0; scrollbar-width: none; }
  .so-tabs-bar::-webkit-scrollbar { display: none; }
  .so-tab-item { display: inline-flex; align-items: center; gap: 7px; padding: 7px 14px; border-radius: 8px; background: transparent; border: 1px solid transparent; cursor: pointer; transition: all 0.18s ease; white-space: nowrap; }
  .so-tab-item:hover { background: #f8fafc; border-color: #e2e8f0; }
  .so-tab-item.active { background: #eff6ff; border-color: #bfdbfe; }
  .so-tab-num { width: 22px; height: 22px; border-radius: 6px; background: #eff6ff; color: #3b82f6; border: 1px solid rgba(59,130,246,0.25); font-size: 11px; font-weight: 700; display: flex; align-items: center; justify-content: center; font-family: 'DM Sans', sans-serif; transition: all 0.18s; flex-shrink: 0; }
  .so-tab-item.active .so-tab-num { background: #2563eb; color: #ffffff; border-color: #2563eb; }
  .so-tab-label { font-size: 13px; font-weight: 600; color: #475569; font-family: 'DM Sans', sans-serif; }
  .so-tab-item.active .so-tab-label { color: #1d4ed8; font-weight: 700; }

  @media (max-width: 1024px) {
    .so-layout { flex-direction: column; padding: 20px; gap: 20px; align-items: stretch; }\n  .so-main-column { width: 100%; flex: 1 1 auto; }
    .so-summary-column { flex: 1 1 auto; width: 100%; min-width: 0; position: static; }
    .so-tabs-bar { padding: 10px 20px; }
  }
  @media (max-width: 767px) {
    .so-layout { padding: 14px; }
    .so-tabs-bar { padding: 8px 14px; }
    .so-fin-grand-val { font-size: 14px; }
  }
  
  /* Summary dark mode */
  html[data-theme="dark"] .so-page-body, [data-theme="dark"] .so-page-body { background: #0B1118; }
  html[data-theme="dark"] .so-tabs-bar, [data-theme="dark"] .so-tabs-bar { background: #111A24; border-color: #263445; }
  html[data-theme="dark"] .so-tab-item:hover, [data-theme="dark"] .so-tab-item:hover { background: #182330; border-color: #263445; }
  html[data-theme="dark"] .so-tab-item.active, [data-theme="dark"] .so-tab-item.active { background: rgba(0,168,120,0.12); border-color: #00A878; }
  html[data-theme="dark"] .so-tab-num, [data-theme="dark"] .so-tab-num { background: rgba(0,168,120,0.12); color: #34D399; border-color: rgba(0,168,120,0.3); }
  html[data-theme="dark"] .so-tab-item.active .so-tab-num, [data-theme="dark"] .so-tab-item.active .so-tab-num { background: #00A878; color: #fff; border-color: #00A878; }
  html[data-theme="dark"] .so-tab-label, [data-theme="dark"] .so-tab-label { color: #94A3B8; }
  html[data-theme="dark"] .so-tab-item.active .so-tab-label, [data-theme="dark"] .so-tab-item.active .so-tab-label { color: #34D399; }
  
  html[data-theme="dark"] .so-summary-card, [data-theme="dark"] .so-summary-card { background: #111A24; border-color: #263445; box-shadow: 0 1px 3px rgba(0,0,0,0.25); }
  html[data-theme="dark"] .so-summary-card-header, [data-theme="dark"] .so-summary-card-header { border-color: #1E293B; }
  html[data-theme="dark"] .so-summary-title, [data-theme="dark"] .so-summary-title { color: #CBD5E1; }
  html[data-theme="dark"] .so-summary-label, [data-theme="dark"] .so-summary-label { color: #64748B; }
  html[data-theme="dark"] .so-summary-val, [data-theme="dark"] .so-summary-val { color: #F1F5F9; }
  html[data-theme="dark"] .so-summary-val.bold, [data-theme="dark"] .so-summary-val.bold { color: #F8FAFC; }
  html[data-theme="dark"] .so-fin-row, [data-theme="dark"] .so-fin-row { border-color: #1E293B; }
  html[data-theme="dark"] .so-fin-label, [data-theme="dark"] .so-fin-label { color: #64748B; }
  html[data-theme="dark"] .so-fin-val, [data-theme="dark"] .so-fin-val { color: #F1F5F9; }
  html[data-theme="dark"] .so-fin-grand, [data-theme="dark"] .so-fin-grand { background: rgba(0,168,120,0.1); border-color: rgba(0,168,120,0.3); }
  html[data-theme="dark"] .so-fin-grand-label, [data-theme="dark"] .so-fin-grand-label { color: #34D399; }
  html[data-theme="dark"] .so-fin-grand-val, [data-theme="dark"] .so-fin-grand-val { color: #34D399; }
  html[data-theme="dark"] .so-status-badge.draft, [data-theme="dark"] .so-status-badge.draft { background: rgba(245,158,11,0.12); color: #FCD34D; border-color: rgba(245,158,11,0.3); }
  html[data-theme="dark"] .so-status-badge.submitted, [data-theme="dark"] .so-status-badge.submitted { background: rgba(34,197,94,0.12); color: #34D399; border-color: rgba(34,197,94,0.3); }
  html[data-theme="dark"] .so-status-badge.cancelled, [data-theme="dark"] .so-status-badge.cancelled { background: rgba(239,68,68,0.12); color: #F87171; border-color: rgba(239,68,68,0.3); }
  html[data-theme="dark"] .so-status-badge.default, [data-theme="dark"] .so-status-badge.default { background: #182330; color: #94A3B8; border-color: #263445; }
  html[data-theme="dark"] .so-layout, [data-theme="dark"] .so-layout { background: #0B1118; }

  /* ===== ACCORDION LIVE SUMMARY ===== */
  .ls-panel { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; overflow-y: auto; max-height: calc(100vh - 120px); box-shadow: 0 1px 4px rgba(15,23,42,0.06); scrollbar-width: none; -ms-overflow-style: none; }
  .ls-panel::-webkit-scrollbar { display: none; }
  .ls-panel-head { display: flex; align-items: center; justify-content: space-between; padding: 13px 16px 11px; border-bottom: 1px solid #f1f5f9; }
  .ls-panel-title-wrap { display: flex; align-items: center; gap: 7px; }
  .ls-panel-icon { width: 24px; height: 24px; display: flex; align-items: center; justify-content: center; border-radius: 6px; flex-shrink: 0; }
  .ls-panel-heading { font-size: 11px; font-weight: 800; color: #0f172a; text-transform: uppercase; letter-spacing: 0.06em; font-family: 'DM Sans', sans-serif; }
  .ls-panel-id { font-size: 11px; font-weight: 600; color: #94a3b8; letter-spacing: 0.02em; }

  .ls-section { border-bottom: 1px solid #f1f5f9; }
  .ls-section:last-child { border-bottom: none; }
  .ls-row { display: flex; align-items: center; justify-content: space-between; padding: 10px 16px; cursor: pointer; transition: background 0.15s ease; gap: 8px; user-select: none; }
  .ls-row:hover { background: #f8fafc; }
  .ls-row-left { display: flex; align-items: center; gap: 8px; min-width: 0; }
  .ls-row-icon { width: 22px; height: 22px; border-radius: 5px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
  .ls-row-label { font-size: 12.5px; font-weight: 600; color: #334155; font-family: 'DM Sans', sans-serif; white-space: nowrap; }
  .ls-row-right { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }
  .ls-row-preview { font-size: 11.5px; font-weight: 600; color: #64748b; white-space: nowrap; max-width: 100px; overflow: hidden; text-overflow: ellipsis; }
  .ls-chevron { width: 14px; height: 14px; color: #94a3b8; flex-shrink: 0; transition: transform 0.22s cubic-bezier(0.4,0,0.2,1); }
  .ls-chevron.open { transform: rotate(90deg); }

  .ls-body { overflow: hidden; max-height: 0; transition: max-height 0.28s cubic-bezier(0.4,0,0.2,1); }
  .ls-body.open { max-height: 600px; }
  .ls-body-inner { padding: 4px 16px 12px; border-top: 1px solid #f1f5f9; }
  .ls-kv { display: flex; justify-content: space-between; align-items: baseline; padding: 5px 0; border-bottom: 1px solid #f8fafc; gap: 8px; }
  .ls-kv:last-child { border-bottom: none; }
  .ls-k { font-size: 11px; color: #94a3b8; font-weight: 500; white-space: nowrap; }
  .ls-v { font-size: 12px; font-weight: 600; color: #1e293b; text-align: right; word-break: break-word; max-width: 150px; }
  .ls-grand-box { margin-top: 8px; padding: 8px 12px; background: linear-gradient(135deg, #eff6ff, #dbeafe); border-radius: 7px; border: 1px solid #bfdbfe; display: flex; justify-content: space-between; align-items: center; }
  .ls-grand-label { font-size: 10.5px; font-weight: 700; color: #1e40af; text-transform: uppercase; letter-spacing: 0.05em; }
  .ls-grand-val { font-size: 14px; font-weight: 800; color: #1d4ed8; }

  /* Dark mode accordion */
  html[data-theme="dark"] .ls-panel, [data-theme="dark"] .ls-panel { background: #111A24; border-color: #263445; box-shadow: 0 1px 3px rgba(0,0,0,0.3); }
  html[data-theme="dark"] .ls-panel-head, [data-theme="dark"] .ls-panel-head { border-color: #1E293B; }
  html[data-theme="dark"] .ls-panel-heading, [data-theme="dark"] .ls-panel-heading { color: #F1F5F9; }
  html[data-theme="dark"] .ls-panel-id, [data-theme="dark"] .ls-panel-id { color: #475569; }
  html[data-theme="dark"] .ls-section, [data-theme="dark"] .ls-section { border-color: #1E293B; }
  html[data-theme="dark"] .ls-row:hover, [data-theme="dark"] .ls-row:hover { background: #182330; }
  html[data-theme="dark"] .ls-row-label, [data-theme="dark"] .ls-row-label { color: #CBD5E1; }
  html[data-theme="dark"] .ls-row-preview, [data-theme="dark"] .ls-row-preview { color: #64748B; }
  html[data-theme="dark"] .ls-chevron, [data-theme="dark"] .ls-chevron { color: #475569; }
  html[data-theme="dark"] .ls-body-inner, [data-theme="dark"] .ls-body-inner { border-color: #1E293B; }
  html[data-theme="dark"] .ls-kv, [data-theme="dark"] .ls-kv { border-color: #182330; }
  html[data-theme="dark"] .ls-k, [data-theme="dark"] .ls-k { color: #475569; }
  html[data-theme="dark"] .ls-v, [data-theme="dark"] .ls-v { color: #F1F5F9; }
  html[data-theme="dark"] .ls-grand-box, [data-theme="dark"] .ls-grand-box { background: rgba(0,168,120,0.1); border-color: rgba(0,168,120,0.28); }
  html[data-theme="dark"] .ls-grand-label, [data-theme="dark"] .ls-grand-label { color: #34D399; }
  html[data-theme="dark"] .ls-grand-val, [data-theme="dark"] .ls-grand-val { color: #34D399; }

  /* Record Actions in sidebar */
  .ls-record-wrap { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; box-shadow: 0 1px 4px rgba(15,23,42,0.06); }
  .ls-record-head { display: flex; align-items: center; gap: 8px; padding: 13px 16px 11px; border-bottom: 1px solid #f1f5f9; }
  .ls-record-heading { font-size: 11px; font-weight: 800; color: #0f172a; text-transform: uppercase; letter-spacing: 0.06em; font-family: 'DM Sans', sans-serif; }
  .ls-record-body { padding: 8px 0 4px; }
  html[data-theme="dark"] .ls-record-wrap, [data-theme="dark"] .ls-record-wrap { background: #111A24; border-color: #263445; box-shadow: 0 1px 3px rgba(0,0,0,0.3); }
  html[data-theme="dark"] .ls-record-head, [data-theme="dark"] .ls-record-head { border-color: #1E293B; }
  html[data-theme="dark"] .ls-panel-icon, html[data-theme="dark"] .ls-row-icon { background: rgba(0, 168, 120, 0.15) !important; }
  html[data-theme="dark"] .ls-panel-icon svg, html[data-theme="dark"] .ls-row-icon svg { stroke: #34D399 !important; }
  html[data-theme="dark"] .ls-record-heading, [data-theme="dark"] .ls-record-heading { color: #CBD5E1; }
  
  /* Overrides for RecordSidebar inline styles */
  .ls-record-body > div { background: transparent !important; border: none !important; padding: 0 16px !important; }
  .ls-record-body > div > div { border-bottom-color: #f1f5f9 !important; }
  html[data-theme="dark"] .ls-record-body > div > div { border-bottom-color: #1E293B !important; }
  html[data-theme="dark"] .ls-record-body span { color: #CBD5E1 !important; }
  html[data-theme="dark"] .ls-record-body svg { stroke: #94A3B8 !important; }
  html[data-theme="dark"] .ls-record-body button { background: #1E293B !important; }
  html[data-theme="dark"] .ls-record-body button svg { stroke: #94A3B8 !important; }
  html[data-theme="dark"] .ls-record-body button:hover { background: #334155 !important; }
  html[data-theme="dark"] .ls-record-body .ls-panel-icon svg { stroke: #34D399 !important; }
  html[data-theme="dark"] .ls-record-body .ls-panel-icon { background: rgba(0, 168, 120, 0.15) !important; }
`;





  const [openSection, setOpenSection] = useState('financials');
  const toggleSection = (key) => setOpenSection(prev => prev === key ? null : key);

  const [openMainAccordion, setOpenMainAccordion] = useState('General Details');
  const toggleMainAccordion = (key) => setOpenMainAccordion(prev => prev === key ? null : key);


  return (
    <>
      <style>{css}</style>
      <div className="so-shell">

        {/* TOP BAR (clp-header style) */}
        <div className="clp-header">
          <div className="clp-header-left">
            <button className="uiverse-back-btn" onClick={() => navigate(-1)}>
              <div className="green-box">
                <svg viewBox="0 0 24 24" className="back-arrow-icon" xmlns="http://www.w3.org/2000/svg">
                  <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" />
                </svg>
              </div>
              <span className="btn-label">Go Back</span>
            </button>
            <div className="clp-title-row">
              <h1 className="clp-title">
                {getDoctypeAlias('Sales Order')} <span style={{ opacity: 0.7, fontWeight: 500 }}>· {formData.series || `SO-${id}`}</span>
              </h1>
              <div className="clp-status-pill">
                <div className="clp-status-dot" />
                {docStatus || "Draft"}
              </div>
            </div>
          </div>

          <div className="clp-header-actions">

            {docStatus === "Draft" && (!isSaved || isDirty) && (
              <button type="button" className="primary-btn-3d clp-save-btn-compact" onClick={handleSubmit}>
                <div className="button-outer"><div className="button-inner"><span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}><polyline points="20 6 9 17 4 12" /></svg> Save</span></div></div>
              </button>
            )}

            {docStatus === "Draft" && isSaved && !isDirty && (
              <button type="button" className="primary-btn-3d clp-save-btn-compact" onClick={handleSubmitDocument}>
                <div className="button-outer">
                  <div className="button-inner">
                    <span>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>
                      Submit
                    </span>
                  </div>
                </div>
              </button>
            )}

            {(docStatus === "Submitted" || docStatus === "Cancelled") && (
              <div style={{ position: "relative" }}>
                <button
                  type="button"
                  className="so-btn so-btn-create"
                  style={{ display: "flex", alignItems: "center", gap: "4px", height: "28px" }}
                  onClick={() => setIsCreateDropdownOpen(!isCreateDropdownOpen)}
                  onBlur={() => setTimeout(() => setIsCreateDropdownOpen(false), 200)}
                >
                  Create
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}>
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </button>
                {isCreateDropdownOpen && (
                  <div style={{
                    position: "absolute", top: "100%", right: 0, marginTop: "4px",
                    background: "#ffffff", border: "1px solid #cbd5e1", borderRadius: "8px",
                    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)", zIndex: 50, minWidth: "160px"
                  }}>
                    <div
                      style={{ padding: "10px 16px", cursor: "pointer", borderBottom: "1px solid #f1f5f9", fontSize: "14px", color: "#334155" }}
                      onMouseEnter={(e) => { e.currentTarget.style.background = "#f8fafc"; }}
                      onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
                      onMouseDown={() => navigate(`/sales-invoices/new?sales_order_id=${formData.series || id}`, { state: { sourceData: { ...formData, items, sales_taxes, payment_schedule, addresses, sales_team: salesTeam } } })}
                    >
                      Sales Invoice
                    </div>
                    <div
                      style={{ padding: "10px 16px", cursor: "pointer", borderBottom: "1px solid #f1f5f9", fontSize: "14px", color: "#334155" }}
                      onMouseEnter={(e) => { e.currentTarget.style.background = "#f8fafc"; }}
                      onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
                      onMouseDown={() => navigate(`/delivery-notes/new?sales_order_id=${formData.series || id}`, { state: { sourceData: { ...formData, items, sales_taxes, payment_schedule, addresses, sales_team: salesTeam } } })}
                    >
                      Delivery Note
                    </div>
                    <div
                      style={{ padding: "10px 16px", cursor: "pointer", fontSize: "14px", color: "#334155" }}
                      onMouseEnter={(e) => { e.currentTarget.style.background = "#f8fafc"; }}
                      onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
                      onMouseDown={() => navigate(`/payment-entries/new?sales_order_id=${formData.series || id}`, { state: { sourceData: { ...formData, items, sales_taxes, payment_schedule, addresses, sales_team: salesTeam } } })}
                    >
                      Payment Entry
                    </div>
                  </div>
                )}
              </div>
            )}

            {docStatus === "Submitted" && (
              <button type="button" className="so-btn so-btn-primary" style={{ background: "#ef4444", height: "28px" }} onClick={handleCancelDocument}>
                Cancel
              </button>
            )}

            {docStatus === "Cancelled" && (
              <button type="button" className="so-btn so-btn-primary" style={{ height: "28px" }} onClick={handleAmendDocument}>
                Amend
              </button>
            )}

          </div>
        </div>

        {/* PAGE BODY: tabs + layout */}
        <div className="so-page-body">
          {/* HORIZONTAL TABS */}
          <div className="clp-stepper-bar">
            {navLinks.map((step, idx) => {
              const isActive = activeSection === step.key;
              return (
                <div
                  key={step.key}
                  className={`clp-step-item ${isActive ? "active" : ""}`}
                  onClick={() => {
                    setActiveSection(step.key);
                    if (step.key === 'details') setOpenMainAccordion('General Details');
                    else if (step.key === 'Address & Contact') setOpenMainAccordion('Address');
                    else if (step.key === 'terms') setOpenMainAccordion('Terms');
                    else if (step.key === 'More Info') setOpenMainAccordion('More Info');
                  }}
                >
                  <div className="clp-step-badge">
                    0{idx + 1}
                  </div>
                  <div className="clp-step-info">
                    <span className="clp-step-title">{step.label}</span>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="so-layout">
            {/* LEFT: MAIN CONTENT */}
            <div className="so-main-column">

              <main className="so-main">
                <form onSubmit={handleSubmit}>
                  <fieldset disabled={isReadOnly} style={{ border: 'none', padding: 0, margin: 0 }}>

                    {/* DETAILS TAB */}
                    {activeSection === "details" && (
                      <>
                        <div className="so-card">
                          <div
                            className="so-card-header"
                            style={{ cursor: 'pointer', marginBottom: openMainAccordion === 'General Details' ? '22px' : '0', borderBottom: openMainAccordion === 'General Details' ? '1px solid #f1f5f9' : 'none' }}
                            onClick={() => toggleMainAccordion('General Details')}
                          >
                            <div className="so-section-badge">1</div>
                            <div className="so-card-title-wrap">
                              <h3 className="so-card-title">{getDoctypeAlias('General')} Details</h3>
                            </div>
                            <div style={{ marginLeft: 'auto', transform: openMainAccordion === 'General Details' ? 'rotate(90deg)' : 'rotate(0deg)', transition: 'transform 0.2s', color: '#64748b' }}>
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 16, height: 16 }}><polyline points="9 18 15 12 9 6" /></svg>
                            </div>
                          </div>
                          {openMainAccordion === 'General Details' && (
                            <div className="so-two-col">
                              <div className="so-fg so-span2">
                                <label className="so-label">Customer <span className="so-star">*</span></label>
                                <ClickToCopy text={formData.customer} disabled={isReadOnly}>
                                  <SearchableSelect
                                    value={formData.customer}
                                    onChange={(val) => handleChange({ target: { name: "customer", value: val } })}
                                    options={customers.map(c => ({ value: c.customer_name || c.name || c.id, label: c.customer_name || c.name }))}
                                    placeholder="Select a customer..."
                                    isReadOnly={isReadOnly}
                                    onCreateNew={() => navigate("/create-customer")}
                                    createNewText="+ Create a new Customer"
                                  />
                                </ClickToCopy>
                              </div>
                              <div className="so-fg">
                                <label className="so-label">Current Date</label>
                                <input className="so-input" type="date" name="current_date" value={formData.current_date} onChange={handleChange} disabled={isReadOnly} />
                              </div>
                              <div className="so-fg">
                                <label className="so-label">Delivery Date <span className="so-star">*</span></label>
                                <input className="so-input" type="date" name="delivery_date" value={formData.delivery_date} onChange={handleChange} required disabled={isReadOnly} />
                              </div>
                              <div className="so-fg">
                                <label className="so-label">Order Type</label>
                                <SearchableSelect
                                  value={formData.order_type}
                                  onChange={(val) => handleChange({ target: { name: "order_type", value: val } })}
                                  options={[
                                    { value: "Sales", label: "Sales" },
                                    { value: "Maintenance", label: "Maintenance" }
                                  ]}
                                  placeholder="Select Type"
                                  isReadOnly={isReadOnly}
                                />
                              </div>
                              <div className="so-fg">
                                <label className="so-label">Series</label>
                                <ClickToCopy text={formData.series} disabled={isReadOnly}>
                                  {isReadOnly || (id && formData.series && !(Array.isArray(seriesOptions) ? seriesOptions : []).includes(formData.series)) ? (
                                    <input className="so-input" value={formData.series || ""} disabled />
                                  ) : (
                                    <SearchableSelect
                                      value={formData.series || ""}
                                      onChange={(val) => setFormData(prev => ({ ...prev, series: val }))}
                                      options={(Array.isArray(seriesOptions) ? seriesOptions : []).map(opt => ({ value: opt, label: opt }))}
                                      placeholder="Select Series"
                                      isReadOnly={false}
                                    />
                                  )}
                                </ClickToCopy>
                              </div>
                              <div className="so-fg">
                                <label className="so-label">Project</label>
                                <SearchableSelect
                                  value={formData.project}
                                  onChange={(val) => handleChange({ target: { name: "project", value: val } })}
                                  options={projects.map(p => ({ value: p.project_name || p.name || p.id, label: p.project_name || p.name }))}
                                  placeholder="Select Project..."
                                  isReadOnly={isReadOnly}
                                />
                              </div>
                              <div className="so-fg">
                                <label className="so-label">Cost Center</label>
                                <SearchableSelect
                                  value={formData.cost_center}
                                  onChange={(val) => handleChange({ target: { name: "cost_center", value: val } })}
                                  options={costCenters.map(c => ({ value: c.cost_center_name || c.costCenterName || c.id, label: c.cost_center_name || c.costCenterName || c.id }))}
                                  placeholder="Select Cost Center..."
                                  isReadOnly={isReadOnly}
                                />
                              </div>
                            </div>
                          )}
                        </div>

                        {/* ITEMS */}
                        <div className="so-card">
                          <div
                            className="so-card-header"
                            style={{ cursor: 'pointer', marginBottom: openMainAccordion === 'Items' ? '22px' : '0', borderBottom: openMainAccordion === 'Items' ? '1px solid #f1f5f9' : 'none' }}
                            onClick={() => toggleMainAccordion('Items')}
                          >
                            <div className="so-section-badge">2</div>
                            <h3 className="so-card-title">Items</h3>
                            <div style={{ marginLeft: 'auto', transform: openMainAccordion === 'Items' ? 'rotate(90deg)' : 'rotate(0deg)', transition: 'transform 0.2s', color: '#64748b' }}>
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 16, height: 16 }}><polyline points="9 18 15 12 9 6" /></svg>
                            </div>
                          </div>
                          {openMainAccordion === 'Items' && (
                            <div>
                              <ItemTable
                                items={items}
                                setItems={setItems}
                                availableItems={availableItems}
                                taxCategories={taxCategories}
                                isReadOnly={isReadOnly}
                                companyCurrency={formData.currency || companyCurrency}
                              />
                            </div>
                          )}
                        </div>

                        {/* TAXES & TOTALS */}
                        <div className="so-card">
                          <div
                            className="so-card-header"
                            style={{ cursor: 'pointer', marginBottom: openMainAccordion === 'Taxes & Totals' ? '22px' : '0', borderBottom: openMainAccordion === 'Taxes & Totals' ? '1px solid #f1f5f9' : 'none' }}
                            onClick={() => toggleMainAccordion('Taxes & Totals')}
                          >
                            <div className="so-section-badge">3</div>
                            <h3 className="so-card-title">Taxes &amp; Totals</h3>
                            <div style={{ marginLeft: 'auto', transform: openMainAccordion === 'Taxes & Totals' ? 'rotate(90deg)' : 'rotate(0deg)', transition: 'transform 0.2s', color: '#64748b' }}>
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 16, height: 16 }}><polyline points="9 18 15 12 9 6" /></svg>
                            </div>
                          </div>
                          {openMainAccordion === 'Taxes & Totals' && (
                            <div>

                              <div style={{ marginBottom: 20 }}>
                                <SalesTaxTable
                                  sales_taxes={sales_taxes}
                                  setSalesTaxes={setSalesTaxes}
                                  accounts={accounts}
                                  isReadOnly={isReadOnly}
                                  companyCurrency={formData.currency || companyCurrency}
                                />
                              </div>

                              <div className="so-totals-grid-split">
                                <div className="so-totals-split-pair">
                                  <div className="so-totals-split-label">Total Taxes and Charges</div>
                                  <div className="so-totals-split-value">
                                    <input className="so-totals-field-input" value={`${(formData?.currency || companyCurrency || '')} ${(formData.total_taxes || 0).toFixed(2)}`} readOnly disabled={isReadOnly} />
                                  </div>
                                </div>
                                <div className="so-totals-split-pair">
                                  <div className="so-totals-split-label">Net Total</div>
                                  <div className="so-totals-split-value">
                                    <input className="so-totals-field-input" value={`${(formData?.currency || companyCurrency || '')} ${(formData.net_total || 0).toFixed(2)}`} readOnly disabled={isReadOnly} />
                                  </div>
                                </div>
                                <div className="so-totals-split-pair">
                                  <div className="so-totals-split-label">Grand Total</div>
                                  <div className="so-totals-split-value">
                                    <input className="so-totals-field-input bold" value={`${(formData?.currency || companyCurrency || '')} ${(formData.grand_total || 0).toFixed(2)}`} readOnly disabled={isReadOnly} />
                                  </div>
                                </div>
                                <div className="so-totals-split-pair">
                                  <div className="so-totals-split-label">Advance Paid</div>
                                  <div className={`so-totals-split-value ${isReadOnly ? '' : 'editable'}`}>
                                    <input type="number" name="advance_paid" className="so-totals-field-input" style={{ paddingRight: 85 }} value={formData.advance_paid} onChange={handleChange} disabled={isReadOnly} />
                                    <div className="so-totals-currency" style={{ position: "absolute", right: 12, left: "auto" }}>{(formData?.currency || companyCurrency || '')}</div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </>
                    )}

                    {/* ADDRESS TAB */}
                    {activeSection === "Address & Contact" && (
                      <div className="so-card">
                        <div
                          className="so-card-header"
                          style={{ cursor: 'pointer', marginBottom: openMainAccordion === 'Address' ? '22px' : '0', borderBottom: openMainAccordion === 'Address' ? '1px solid #f1f5f9' : 'none' }}
                          onClick={() => toggleMainAccordion('Address')}
                        >
                          <div className="so-section-badge">4</div>
                          <span className="so-card-title">Address</span>
                          <div style={{ marginLeft: 'auto', transform: openMainAccordion === 'Address' ? 'rotate(90deg)' : 'rotate(0deg)', transition: 'transform 0.2s', color: '#64748b' }}>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 16, height: 16 }}><polyline points="9 18 15 12 9 6" /></svg>
                          </div>
                        </div>
                        {openMainAccordion === 'Address' && (
                          <div>
                            <div className="section-title-wrapper" style={{ padding: '0 20px', marginBottom: 20 }}>
                              <h3 className="so-card-title" style={{ marginBottom: "16px" }}>Dynamic Mapped Office Locations</h3>
                            </div>
                            <GlobalAddressSection addresses={addresses} setAddresses={setAddresses} />
                          </div>
                        )}
                      </div>
                    )}

                    {/* TERMS TAB */}
                    {activeSection === "terms" && (
                      <div className="so-card">
                        <div
                          className="so-card-header"
                          style={{ cursor: 'pointer', marginBottom: openMainAccordion === 'Terms' ? '22px' : '0', borderBottom: openMainAccordion === 'Terms' ? '1px solid #f1f5f9' : 'none' }}
                          onClick={() => toggleMainAccordion('Terms')}
                        >
                          <div className="so-section-badge">5</div>
                          <span className="so-card-title">Terms</span>
                          <div style={{ marginLeft: 'auto', transform: openMainAccordion === 'Terms' ? 'rotate(90deg)' : 'rotate(0deg)', transition: 'transform 0.2s', color: '#64748b' }}>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 16, height: 16 }}><polyline points="9 18 15 12 9 6" /></svg>
                          </div>
                        </div>
                        {openMainAccordion === 'Terms' && (
                          <div>
                            <div style={{ marginBottom: 28, padding: '0 20px' }}>
                              <p style={{ fontFamily: "'Sora', sans-serif", fontSize: 14, fontWeight: 700, color: "#1e293b", marginBottom: 16 }}>Payment Terms</p>
                              <div className="so-fg" style={{ maxWidth: 380, marginBottom: 20 }}>
                                <label className="so-label" style={{ textTransform: "none", fontSize: 12, color: "#64748b", fontWeight: 500, marginBottom: 6, display: "block" }}>
                                  Payment Terms Template
                                </label>
                                <SearchableSelect
                                  value={formData.payment_terms}
                                  onChange={(val) => {
                                    handleChange({ target: { name: "payment_terms", value: val } });
                                  }}
                                  options={paymentTermTemplates.map((item) => ({
                                    value: item.template_name || item.name || item.id,
                                    label: item.template_name || item.name
                                  }))}
                                  placeholder="Select Template..."
                                  isReadOnly={isReadOnly}
                                  onCreateNew={() => navigate("/create-payment-terms-template")}
                                  createNewText="+ Create a new Template"
                                />
                              </div>
                              <PaymentScheduleTable
                                payment_schedule={payment_schedule}
                                setPaymentSchedule={setPaymentSchedule}
                                paymentTermsList={paymentTermsList}
                                isReadOnly={isReadOnly}
                              />
                            </div>
                            <hr className="so-divider" />
                            <div className="custom-terms-wrapper" style={{ padding: '0 20px 20px' }}>
                              <TermsandCondition
                                tcName={formData.tc_name}
                                onTcNameChange={(val) => handleChange({ target: { name: 'tc_name', value: val } })}
                                tcDetails={tcDetails}
                                onTcDetailsChange={setTcDetails}
                                termsList={termsList}
                                isReadOnly={isReadOnly}
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* MORE INFO TAB */}
                    {activeSection === "More Info" && (
                      <div className="so-card">
                        <div
                          className="so-card-header"
                          style={{ cursor: 'pointer', marginBottom: openMainAccordion === 'More Info' ? '22px' : '0', borderBottom: openMainAccordion === 'More Info' ? '1px solid #f1f5f9' : 'none' }}
                          onClick={() => toggleMainAccordion('More Info')}
                        >
                          <div className="so-section-badge">6</div>
                          <span className="so-card-title">More Info</span>
                          <div style={{ marginLeft: 'auto', transform: openMainAccordion === 'More Info' ? 'rotate(90deg)' : 'rotate(0deg)', transition: 'transform 0.2s', color: '#64748b' }}>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 16, height: 16 }}><polyline points="9 18 15 12 9 6" /></svg>
                          </div>
                        </div>
                        {openMainAccordion === 'More Info' && (
                          <div>
                            <div style={{ padding: '0 20px 20px' }}>
                              <h3 className="so-card-title" style={{ marginBottom: "16px" }}>Sales Team</h3>
                              <SalesPersonTable
                                salesTeam={salesTeam}
                                setSalesTeam={setSalesTeam}
                                isReadOnly={isReadOnly}
                                prefix="so"
                                netTotal={formData.net_total || 0}
                              />


                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Hidden file input for Attachments */}
                    <input
                      type="file"
                      id="so-attachment-upload"
                      style={{ display: 'none' }}
                      multiple
                      onChange={handlePendingFileUpload}
                      disabled={isReadOnly}
                    />

                  </fieldset>
                </form>
              </main>
            </div>
            {/* RIGHT: LIVE SUMMARY ACCORDION */}
            <aside className="so-summary-column">
              <div className="ls-panel">

                {/* PANEL HEADER */}
                <div className="ls-panel-head">
                  <div className="ls-panel-title-wrap">
                    <div className="ls-panel-icon" style={{ background: '#eff6ff' }}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2.5" style={{ width: 13, height: 13 }}><rect x="3" y="3" width="18" height="18" rx="3" /><path d="M9 9h6M9 12h6M9 15h4" /></svg>
                    </div>
                    <span className="ls-panel-heading">Live Summary</span>
                  </div>
                  <span className="ls-panel-id">{formData.series || `SO-${id}`}</span>
                </div>

                {/* ── 1. FINANCIAL & TOTALS ── */}
                <div className="ls-section">
                  <div className="ls-row" onClick={() => toggleSection('financials')}>
                    <div className="ls-row-left">
                      <div className="ls-row-icon" style={{ background: '#eff6ff' }}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2" style={{ width: 12, height: 12 }}><line x1="12" y1="1" x2="12" y2="23" /><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>
                      </div>
                      <span className="ls-row-label">Financial & Totals</span>
                    </div>
                    <div className="ls-row-right">
                      <span className="ls-row-preview">{formData.currency || companyCurrency || '—'}</span>
                      <svg className={`ls-chevron${openSection === 'financials' ? ' open' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="9 18 15 12 9 6" /></svg>
                    </div>
                  </div>
                  <div className={`ls-body${openSection === 'financials' ? ' open' : ''}`}>
                    <div className="ls-body-inner">
                      <div className="ls-kv">
                        <span className="ls-k">Net Total</span>
                        <span className="ls-v">{(formData.currency || companyCurrency || '')} {(formData.net_total || 0).toFixed(2)}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Total Taxes</span>
                        <span className="ls-v">{(formData.currency || companyCurrency || '')} {(formData.total_taxes || 0).toFixed(2)}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Advance Paid</span>
                        <span className="ls-v">{(formData.currency || companyCurrency || '')} {(formData.advance_paid || 0).toFixed(2)}</span>
                      </div>
                      <div className="ls-grand-box">
                        <span className="ls-grand-label">Grand Total</span>
                        <span className="ls-grand-val">{(formData.currency || companyCurrency || '')} {(formData.grand_total || 0).toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* ── 2. CUSTOMER & ORDER DETAILS ── */}
                <div className="ls-section">
                  <div className="ls-row" onClick={() => toggleSection('customer')}>
                    <div className="ls-row-left">
                      <div className="ls-row-icon" style={{ background: '#eff6ff' }}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2" style={{ width: 12, height: 12 }}><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>
                      </div>
                      <span className="ls-row-label">Customer & Order</span>
                    </div>
                    <div className="ls-row-right">
                      <span className="ls-row-preview">{String(docStatus || 'Draft')}</span>
                      <svg className={`ls-chevron${openSection === 'customer' ? ' open' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="9 18 15 12 9 6" /></svg>
                    </div>
                  </div>
                  <div className={`ls-body${openSection === 'customer' ? ' open' : ''}`}>
                    <div className="ls-body-inner">
                      <div className="ls-kv">
                        <span className="ls-k">Customer</span>
                        <span className="ls-v">{formData.customer || '—'}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Status</span>
                        <span className="ls-v">{String(docStatus || 'Draft')}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Order Type</span>
                        <span className="ls-v">{formData.order_type || '—'}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Delivery Date</span>
                        <span className="ls-v">{formData.delivery_date || '—'}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Current Date</span>
                        <span className="ls-v">{formData.current_date || '—'}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* ── 3. ITEMS & PRICING ── */}
                <div className="ls-section">
                  {(() => {
                    const itemCount = items.filter(i => i.item_code || i.item_name).length;
                    return (
                      <>
                        <div className="ls-row" onClick={() => toggleSection('items')}>
                          <div className="ls-row-left">
                            <div className="ls-row-icon" style={{ background: '#eff6ff' }}>
                              <svg viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2" style={{ width: 12, height: 12 }}><rect x="2" y="3" width="20" height="14" rx="2" /><line x1="8" y1="21" x2="16" y2="21" /><line x1="12" y1="17" x2="12" y2="21" /></svg>
                            </div>
                            <span className="ls-row-label">Items & Pricing</span>
                          </div>
                          <div className="ls-row-right">
                            <span className="ls-row-preview">{itemCount} item{itemCount !== 1 ? 's' : ''}</span>
                            <svg className={`ls-chevron${openSection === 'items' ? ' open' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="9 18 15 12 9 6" /></svg>
                          </div>
                        </div>
                        <div className={`ls-body${openSection === 'items' ? ' open' : ''}`}>
                          <div className="ls-body-inner">
                            <div className="ls-kv">
                              <span className="ls-k">Item Count</span>
                              <span className="ls-v">{itemCount}</span>
                            </div>
                            <div className="ls-kv">
                              <span className="ls-k">Total Qty</span>
                              <span className="ls-v">{items.reduce((s, i) => s + (parseFloat(i.qty) || 0), 0)}</span>
                            </div>
                            <div className="ls-kv">
                              <span className="ls-k">Subtotal</span>
                              <span className="ls-v">{(formData.currency || companyCurrency || '')} {(formData.subtotal || 0).toFixed(2)}</span>
                            </div>
                            {formData.additional_discount_percent > 0 && (
                              <div className="ls-kv">
                                <span className="ls-k">Discount</span>
                                <span className="ls-v">{formData.additional_discount_percent}%</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </>
                    );
                  })()}
                </div>

                {/* ── 4. ADDRESSES & TERMS ── */}
                <div className="ls-section">
                  {(() => {
                    const addrCount = addresses ? addresses.length : 0;
                    return (
                      <>
                        <div className="ls-row" onClick={() => toggleSection('addresses')}>
                          <div className="ls-row-left">
                            <div className="ls-row-icon" style={{ background: '#eff6ff' }}>
                              <svg viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2" style={{ width: 12, height: 12 }}><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>
                            </div>
                            <span className="ls-row-label">Addresses & Terms</span>
                          </div>
                          <div className="ls-row-right">
                            <span className="ls-row-preview">{addrCount} addr</span>
                            <svg className={`ls-chevron${openSection === 'addresses' ? ' open' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="9 18 15 12 9 6" /></svg>
                          </div>
                        </div>
                        <div className={`ls-body${openSection === 'addresses' ? ' open' : ''}`}>
                          <div className="ls-body-inner">
                            <div className="ls-kv">
                              <span className="ls-k">Address Count</span>
                              <span className="ls-v">{addrCount}</span>
                            </div>
                            <div className="ls-kv">
                              <span className="ls-k">Payment Terms</span>
                              <span className="ls-v">{formData.payment_terms || '—'}</span>
                            </div>
                            <div className="ls-kv">
                              <span className="ls-k">TC Template</span>
                              <span className="ls-v">{formData.tc_name || '—'}</span>
                            </div>
                            {payment_schedule && payment_schedule.length > 0 && (
                              <div className="ls-kv">
                                <span className="ls-k">Schedule Items</span>
                                <span className="ls-v">{payment_schedule.length}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </>
                    );
                  })()}
                </div>

                {/* ── 5. MORE INFORMATION ── */}
                <div className="ls-section">
                  <div className="ls-row" onClick={() => toggleSection('more')}>
                    <div className="ls-row-left">
                      <div className="ls-row-icon" style={{ background: '#eff6ff' }}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2" style={{ width: 12, height: 12 }}><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
                      </div>
                      <span className="ls-row-label">More Information</span>
                    </div>
                    <div className="ls-row-right">
                      <span className="ls-row-preview">{formData.currency || companyCurrency || '—'}</span>
                      <svg className={`ls-chevron${openSection === 'more' ? ' open' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="9 18 15 12 9 6" /></svg>
                    </div>
                  </div>
                  <div className={`ls-body${openSection === 'more' ? ' open' : ''}`}>
                    <div className="ls-body-inner">
                      <div className="ls-kv">
                        <span className="ls-k">Currency</span>
                        <span className="ls-v">{formData.currency || companyCurrency || '—'}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Project</span>
                        <span className="ls-v">{formData.project || '—'}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Cost Center</span>
                        <span className="ls-v">{formData.cost_center || '—'}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Exchange Rate</span>
                        <span className="ls-v">{formData.exchange_rate || '1'}</span>
                      </div>
                      {formData.amended_from && (
                        <div className="ls-kv">
                          <span className="ls-k">Amended From</span>
                          <span className="ls-v">{formData.amended_from}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* RECORD ACTIONS */}
                <div className="ls-record-wrap" style={{ background: "transparent", border: "none", boxShadow: "none", borderRadius: 0, marginTop: "8px", borderTop: "1px solid #f1f5f9" }}>
                  <div className="ls-record-head" style={{ borderBottom: "none", paddingTop: "16px" }}>
                    <div className="ls-panel-icon" style={{ background: '#eff6ff' }}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2.5" style={{ width: 13, height: 13 }}><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>
                    </div>
                    <span className="ls-record-heading">Record Actions</span>
                  </div>
                  <div className="ls-record-body">
                    <RecordSidebar
                      doctype="sales-orders"
                      docId={id}
                      assignedTo={assignedTo || ""}
                      onAssignedTo={(email) => setAssignedTo(email)}
                      ownerOptions={ownerOptions}
                      tags={Array.isArray(tags) ? tags.join(", ") : ""}
                      onTagsChange={(newTags) => {
                        setTags(newTags.split(",").map(t => t.trim()).filter(Boolean));
                      }}
                    />
                  </div>
                </div>
              </div>

            </aside>
          </div>
        </div>
      </div>

      {showAddToDoModal && (

        <AddToDoModal
          onClose={() => setShowAddToDoModal(false)}
          onSubmit={(data) => {
            if (data.assignedTo) {
              setAssignedTo(data.assignedTo);
              setAssignedToName(data.assignedTo.split('@')[0]);
            }
            setShowAddToDoModal(false);
          }}
        />
      )}
    </>
  );

};

export default DetailsSalesOrder;
