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
          base_currency: data.from_currency
        }));
      }
    } catch (error) {
      console.error("Error fetching exchange rate:", error);
      alert(`Could not fetch live exchange rate: ${error.message}.`);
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

    // Determine address logic dynamically from the addresses state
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
        const response = await fetch(`${API_BASE_URL}/sales-orders/${orderId}/`, {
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
      const res = await fetch(`${API_BASE_URL}/sales-orders/${orderId}/`, {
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
      const res = await fetch(`${API_BASE_URL}/sales-orders/${orderId}/`, {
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
    .so-btn-icon { width: 36px; height: 36px; padding: 0; border-radius: 7px; background: #ffffff; border: 1px solid #e2e8f0; color: #64748b; font-size: 17px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.18s; }
    .so-btn-icon:hover { background: #f8fafc; color: #1e293b; }
    
    .so-body { flex: 1; display: flex; overflow: hidden; }

    /* SIDEBAR MODIFIED START */
    .so-sidebar { width: 260px; flex-shrink: 0; background: #fcfdfe; border-right: 1px solid #e2e8f0; display: flex; flex-direction: column; overflow-y: auto; padding-bottom: 24px; }
    .so-sidebar::-webkit-scrollbar { width: 4px; }
    .so-sidebar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 4px; }
    
    .so-avatar-block { padding: 40px 20px 20px; display: flex; justify-content: center; align-items: center; }
    .so-avatar-box { width: 140px; height: 140px; background: #dce4ed; border-radius: 28px; display: flex; flex-direction: column; align-items: center; justify-content: center; box-shadow: 0 4px 20px rgba(0,0,0,0.03); }
    .so-avatar-initials { font-family: 'Sora', sans-serif; font-size: 38px; font-weight: 800; color: #576880; line-height: 1; margin-bottom: 8px; letter-spacing: -1px; }
    .so-avatar-name { font-size: 14px; font-weight: 500; color: #576880; text-transform: lowercase; }
    
    .so-nav { padding: 0 20px 30px; display: flex; flex-direction: column; gap: 10px; }
    .so-nav-link { display: flex; align-items: center; padding: 12px 16px; border-radius: 10px; font-size: 14.5px; font-weight: 500; color: #76879e; cursor: pointer; transition: all 0.2s; border: none; background: transparent; text-align: left; }
    .so-nav-link:hover { color: #2e3a4f; background: #f1f5f9; }
    .so-nav-link.active { background: #e8f7ee; color: #159a68; font-weight: 600; }
    
    .so-meta-divider { height: 1px; background: #eef2f6; margin: 0 20px 20px; }
    
    .so-meta-list { padding: 0 20px; display: flex; flex-direction: column; gap: 20px; }
    .so-meta-item { display: flex; align-items: center; justify-content: space-between; cursor: pointer; }
    .so-meta-item-left { display: flex; align-items: center; gap: 14px; font-size: 14.5px; font-weight: 600; color: #2e3b4e; }
    .so-meta-icon { display: flex; align-items: center; color: #2e3b4e; }
    .so-meta-icon svg { width: 18px; height: 18px; }
    
    .so-meta-add { width: 28px; height: 28px; border-radius: 8px; background: #f0f4f8; display: flex; align-items: center; justify-content: center; color: #5c6e86; font-size: 18px; font-weight: 400; transition: all 0.15s; border: none; cursor: pointer; }
    .so-meta-add:hover { background: #e2e8f0; color: #1e293b; }
    .so-meta-expand { font-size: 13px; color: #475569; }
    /* SIDEBAR MODIFIED END */
    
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
    .so-divider { border: 0; border-top: 1px solid #e9ecf2; margin: 20px 0; }
    .so-itemfooter { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-top: 20px; }
    .so-disc-card { border: 1px solid #e9ecf2; border-radius: 9px; padding: 18px 20px; background: #fafbfc; }
    .so-disc-head { display: flex; align-items: center; gap: 7px; font-family: 'Sora', sans-serif; font-size: 13.5px; font-weight: 600; color: #1e293b; margin-bottom: 16px; }
    .so-footer { height: 62px; padding: 0 32px; border-top: 1px solid #e2e8f0; background: #ffffff; display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; }
    .so-footer-hint { font-size: 12px; color: #94a3b8; font-weight: 500; }
    @media (max-width: 900px) { .so-sidebar { display: none; } .so-two-col { grid-template-columns: 1fr; } .so-span2 { grid-column: span 1; } .so-itemfooter { grid-template-columns: 1fr; } }
  `;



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
              Sales Order Details
              <span className="so-topbar-sub">· {formData.series || `SO-${id}`}</span>
            </span>
          </div>

          <div className="so-topbar-right">

            {String(docStatus) === "Draft" && !isSaved && (
              <button type="button" className="so-btn so-btn-primary" onClick={handleSubmit}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}>
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                Save
              </button>
            )}

            {String(docStatus) === "Draft" && isSaved && isDirty && (
              <button type="button" className="so-btn so-btn-primary" onClick={handleSubmit}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}>
                  <path d="M21 2v6h-6" />
                  <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                  <path d="M3 3v5h5" />
                </svg>
                Update
              </button>
            )}

            {String(docStatus) === "Draft" && isSaved && !isDirty && (
              <button type="button" className="so-btn so-btn-primary" onClick={handleSubmitDocument}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}>
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                Submit
              </button>
            )}

            {String(docStatus) === "Submitted" && (
              <>
                <div style={{ position: "relative" }}>
                  <button
                    type="button"
                    className="so-btn so-btn-primary"
                    style={{ background: "#099268", display: "flex", alignItems: "center", gap: "4px" }}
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
                      position: "absolute", top: "100%", left: 0, marginTop: "4px",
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
                <button type="button" className="so-btn so-btn-primary" style={{ background: "#ef4444" }} onClick={handleCancelDocument}>
                  Cancel Document
                </button>
              </>
            )}

            {String(docStatus) === "Cancelled" && (
              <button type="button" className="so-btn so-btn-primary" onClick={handleAmendDocument}>
                Amend
              </button>
            )}

            <button type="button" className="so-btn-icon">⋮</button>
          </div>


        </div>

        {/* BODY */}
        <div className="so-body">

          {/* SIDEBAR */}
          <aside className="so-sidebar">
            {/* AVATAR BLOCK */}
            <div className="so-avatar-block">
              <div className="so-avatar-box">
                <div className="so-avatar-initials">{getInitials(formData.customer)}</div>
                <div className="so-avatar-name">{formData.customer || "kyle"}</div>
              </div>
            </div>

            {/* NAV LINKS */}
            <div className="so-nav">
              {navLinks.map(link => (
                <button
                  key={link.key}
                  className={`so-nav-link${activeSection === link.key ? " active" : ""}`}
                  onClick={() => setActiveSection(link.key)}
                >
                  {link.label}
                </button>
              ))}
              {/* 👇 Connections (Dropdown in Sidebar) 👇 */}
              <div style={{ display: "flex", flexDirection: "column", marginTop: "4px" }}>
                <button
                  type="button"
                  className={`so-nav-link ${activeSection === 'Connections' ? 'active' : ''}`}
                  onClick={() => setIsSidebarConnectionsOpen(!isSidebarConnectionsOpen)}
                  style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}
                >
                  <span>Connections</span>
                  <ChevronDown
                    size={16}
                    style={{ transform: isSidebarConnectionsOpen ? "rotate(180deg)" : "rotate(0deg)", transition: "0.2s" }}
                  />
                </button>

                {isSidebarConnectionsOpen && (
                  <div style={{ display: "flex", flexDirection: "column", paddingLeft: "16px", marginTop: "4px", gap: "4px", paddingRight: "16px" }}>

                    {/* Sales Invoice */}
                    <div
                      style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 12px", borderRadius: "6px", cursor: "pointer", transition: "0.2s" }}
                      onMouseEnter={e => e.currentTarget.style.background = "#f1f5f9"}
                      onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                    >
                      <span onClick={() => { navigate(`/sales-invoices?sales_order_id=${formData.series || id}`); }} style={{ fontSize: "13px", color: "#475569", flex: 1, fontWeight: 500 }}>Sales Invoice</span>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <span style={{ fontSize: "11px", fontWeight: 600, color: "#4361ee", background: "#e0e7ff", padding: "2px 6px", borderRadius: "10px" }}>{salesInvoiceCount}</span>
                        <button type="button" onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/sales-invoices/new?sales_order_id=${formData.series || id}`, { state: { sourceData: { ...formData, items, sales_taxes, payment_schedule, addresses, sales_team: salesTeam } } });
                        }} style={{ background: "none", border: "none", color: "#64748b", cursor: "pointer", display: "flex", alignItems: "center" }}><Plus size={14} /></button>
                      </div>
                    </div>

                    {/* Delivery Note */}
                    <div
                      style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 12px", borderRadius: "6px", cursor: "pointer", transition: "0.2s" }}
                      onMouseEnter={e => e.currentTarget.style.background = "#f1f5f9"}
                      onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                    >
                      <span onClick={() => { navigate(`/delivery-notes?sales_order_id=${formData.series || id}`); }} style={{ fontSize: "13px", color: "#475569", flex: 1, fontWeight: 500 }}>Delivery Note</span>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <span style={{ fontSize: "11px", fontWeight: 600, color: "#4361ee", background: "#e0e7ff", padding: "2px 6px", borderRadius: "10px" }}>{deliveryNoteCount}</span>
                        <button type="button" onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/delivery-notes/new?sales_order_id=${formData.series || id}`, { state: { sourceData: { ...formData, items, sales_taxes, payment_schedule, addresses, sales_team: salesTeam } } });
                        }} style={{ background: "none", border: "none", color: "#64748b", cursor: "pointer", display: "flex", alignItems: "center" }}><Plus size={14} /></button>
                      </div>
                    </div>

                  </div>
                )}
              </div>
              {/* 👆 Connections Dropdown കഴിഞ്ഞു 👆 */}
            </div>

            <div className="so-meta-divider" />

            <div className="so-meta-list" style={{ padding: '16px' }}>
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
          </aside>




          {/* MAIN */}
          <main className="so-main">
            <form onSubmit={handleSubmit}>
              <fieldset disabled={isReadOnly} style={{ border: 'none', padding: 0, margin: 0 }}>
                {/* ══ DETAILS TAB — all sections except Terms ══ */}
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
                          <input className="so-input" type="date" name="delivery_date" value={formData.delivery_date} onChange={handleChange} min={new Date().toISOString().split('T')[0]} required disabled={isReadOnly} />
                        </div>

                        <div className="so-fg">
                          <label className="so-label">Order Type</label>
                          <select className="so-select" name="order_type" value={formData.order_type} onChange={handleChange} disabled={isReadOnly}>
                            <option value="">Select Type</option>
                            <option value="Sales">Sales</option>
                            <option value="Maintenance">Maintenance</option>
                          </select>
                        </div>

                        {/* --- Series Dropdown --- */}
                        <div className="so-fg">
                          <label className="so-label">Series</label>
                          <ClickToCopy text={formData.series} disabled={isReadOnly}>
                            {isReadOnly || (id && formData.series && !(Array.isArray(seriesOptions) ? seriesOptions : []).includes(formData.series)) ? (
                              <input className="so-input" value={formData.series || ""} disabled />
                            ) : (
                              <select className="so-select" value={formData.series || ""} onChange={e => setFormData(prev => ({ ...prev, series: e.target.value }))}>
                                {(Array.isArray(seriesOptions) ? seriesOptions : []).map((opt, i) => (
                                  <option key={i} value={opt}>{opt}</option>
                                ))}
                              </select>
                            )}
                          </ClickToCopy>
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
                          <SearchableSelect
                            value={formData.project}
                            onChange={(val) => handleChange({ target: { name: "project", value: val } })}
                            options={projects.map(p => ({ value: p.project_name || p.name || p.id, label: p.project_name || p.name }))}
                            placeholder="Select Project..."
                            isReadOnly={isReadOnly}
                            onCreateNew={() => navigate("/create-project", { state: { returnTo: location.pathname } })}
                            createNewText="+ Create a new Project"
                          />
                        </div>
                        <div className="so-fg">
                          <label className="so-label">Cost Center</label>
                          <SearchableSelect
                            value={formData.cost_center}
                            onChange={(val) => handleChange({ target: { name: "cost_center", value: val } })}
                            options={costCenters.map(c => ({ value: c.cost_center_name || c.costCenterName || c.id, label: c.cost_center_name || c.costCenterName }))}
                            placeholder="Select Cost Center..."
                            isReadOnly={isReadOnly}
                            onCreateNew={() => navigate("/cost-centers/new", { state: { returnUrl: "/sales-orders/new" } })}
                            createNewText="+ Create a new Cost Center"
                          />
                        </div>

                        {/* --- Currency Dropdown --- */}
                        <div className="so-fg">
                          <label className="so-label">Currency</label>
                          <SearchableSelect
                              value={formData.currency}
                              onChange={(val) => {
                                  if (val === "CREATE_NEW") {
                                      navigate("/create-currency", { state: { returnUrl: location.pathname } });
                                  } else {
                                      handleChange({ target: { name: "currency", value: val } });
                                  }
                              }}
                              options={currencies.map((item) => ({
                                  value: item.name || item.currency_name || item.id,
                                  label: item.name || item.currency_name
                              }))}
                              placeholder="Select Currency..."
                              isReadOnly={isReadOnly}
                              onCreateNew={() => navigate("/create-currency", { state: { returnUrl: location.pathname } })}
                              createNewText="+ Create New Currency"
                          />
                        </div>
                        
                        {formData.currency && companyCurrency && formData.currency.trim().substring(0, 3) !== companyCurrency.trim().substring(0, 3) && (
                          <>
                            <div className="so-fg">
                              <label className="so-label">Exchange Rate</label>
                              <input
                                type="number"
                                className="so-input"
                                name="exchange_rate"
                                value={formData.exchange_rate ?? ''}
                                onChange={handleChange}
                                readOnly={isReadOnly}
                              />
                              <div style={{ fontSize: '12px', color: '#6c757d', marginTop: '4px' }}>
                                1 = {formData.currency || '[?]'} {companyCurrency || ''}
                              </div>
                            </div>
                            
                            <div className="so-fg">
                              <label className="so-label">Base Currency</label>
                              <input
                                type="text"
                                className="so-input bg-gray-50"
                                name="base_currency"
                                value={formData.base_currency}
                                readOnly
                              />
                            </div>
                            
                            <div className="so-fg">
                              <label className="so-label">Base Amount</label>
                              <input
                                type="number"
                                className="so-input"
                                name="base_amount"
                                value={formData.base_amount ?? ''}
                                onChange={handleChange}
                                readOnly={isReadOnly}
                              />
                            </div>
                          </>
                        )}

                        {/* --- Price List Dropdown --- */}
                        <div className="so-fg">
                          <label className="so-label">Price List</label>
                          <SearchableSelect
                            value={formData.price_list}
                            onChange={(val) => handleChange({ target: { name: "price_list", value: val } })}
                            options={priceLists.map(p => ({ value: p.name || p.price_list_name || p.id, label: p.name || p.price_list_name }))}
                            placeholder="Select Price List..."
                            isReadOnly={isReadOnly}
                            onCreateNew={() => navigate("/price-lists/new", { state: { returnUrl: "/sales-orders/new" } })}
                            createNewText="+ Create a new Price List"
                          />
                        </div>

                        {/* --- Mode of Payment Dropdown --- */}
                        <div className="so-fg">
                          <label className="so-label">Mode of Payment</label>
                          <SearchableSelect
                            value={formData.mode_of_payment}
                            onChange={(val) => handleChange({ target: { name: "mode_of_payment", value: val } })}
                            options={[
                              ...(formData.mode_of_payment && formData.mode_of_payment !== "CREATE_NEW" && !paymentModes.some(m => (m.mode_name || m.name || m.mode_of_payment || m.id) === formData.mode_of_payment)
                                ? [{ value: formData.mode_of_payment, label: formData.mode_of_payment }] : []),
                              ...paymentModes.map(m => ({ value: m.mode_name || m.name || m.mode_of_payment || m.id, label: m.mode_name || m.name || m.mode_of_payment }))
                            ]}
                            placeholder="Select Mode of Payment..."
                            isReadOnly={isReadOnly}
                            onCreateNew={() => navigate("/create-mop", { state: { returnUrl: "/sales-orders/new" } })}
                            createNewText="+ Create a new Mode of Payment"
                          />
                        </div>

                      </div>
                    </div>

                    <div style={{ marginBottom: "24px" }}>
                      <ItemTable items={items} setItems={setItems} currency={formData.currency || ""} isReadOnly={isReadOnly} sectionNumber={3} />
                    </div>

                    {/* 3. Tax Settings */}
                    <div className="so-card">
                      <div className="so-card-header">
                        <div className="so-section-badge">4</div>
                        <span className="so-card-title">Tax Settings</span>
                      </div>
                      <div className="so-two-col">

                        {/* --- Tax Category Dropdown --- */}
                        <div className="so-fg">
                          <label className="so-label">Tax Category</label>
                          <SearchableSelect
                            value={formData.tax_category}
                            onChange={(val) => handleChange({ target: { name: "tax_category", value: val } })}
                            options={[
                              ...(formData.tax_category && formData.tax_category !== "CREATE_NEW" && !taxCategories.some(t => (t.title || t.name || t.tax_category_name || t.id) === formData.tax_category)
                                ? [{ value: formData.tax_category, label: formData.tax_category }] : []),
                              ...taxCategories.map(t => ({ value: t.title || t.name || t.tax_category_name || t.id, label: t.title || t.name || t.tax_category_name }))
                            ]}
                            placeholder="Select Tax Category..."
                            isReadOnly={isReadOnly}
                            onCreateNew={() => navigate("/create-tax-category", { state: { returnUrl: "/sales-orders/new" } })}
                            createNewText="+ Create a new Tax Category"
                          />
                        </div>

                        {/* --- Sales Taxes Template Dropdown --- */}
                        <div className="so-fg">
                          <label className="so-label">Sales Taxes Template</label>
                          <SearchableSelect
                            value={formData.sales_taxes_template}
                            onChange={(val) => {
                              handleChange({ target: { name: "sales_taxes_template", value: val } });
                              fetchAndApplyTaxTemplate(val, salesTaxesTemplates, setSalesTaxes);
                            }}
                            options={[
                              ...(formData.sales_taxes_template && formData.sales_taxes_template !== "CREATE_NEW" && !salesTaxesTemplates.some(t => (t.title || t.name || t.id) === formData.sales_taxes_template)
                                ? [{ value: formData.sales_taxes_template, label: formData.sales_taxes_template }] : []),
                              ...salesTaxesTemplates.map(t => ({ value: t.title || t.name || t.id, label: t.title || t.name }))
                            ]}
                            placeholder="Select Sales Taxes Template..."
                            isReadOnly={isReadOnly}
                            onCreateNew={() => navigate("/sales-taxes-templates/new", { state: { returnUrl: "/sales-orders/new" } })}
                            createNewText="+ Create a new Sales Taxes Template"
                          />
                        </div>

                      </div>
                    </div>

                    {/* 4. Item Details */}
                    {/* <div className="so-card">
                    <div className="so-card-header">
                      <div className="so-section-badge">4</div>
                      <span className="so-card-title">Item Details</span>
                    </div>
                    <div className="so-table-wrap">
                      <table className="so-table">
                        <thead>
                          <tr>
                            <th><input type="checkbox"  disabled={isReadOnly} /></th>
                            <th>#</th>
                            <th>Item Code</th>
                            <th>Description</th>
                            <th>Qty *</th>
                            <th>Rate (AED)</th>
                            <th>Amount (AED)</th>
                            <th>Tax (%)</th>
                            <th>Discount (AED)</th>
                            <th>Total (AED)</th>
                            <th style={{ textAlign: "center" }}>⚙️</th>
                          </tr>
                        </thead>
                        <tbody>
                          {items.map((item, idx) => (
                            <tr key={item.id}>
                              <td><input type="checkbox"  disabled={isReadOnly} /></td>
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

                                  <option value="CREATE_NEW" style={{ fontWeight: "bold", color: "#099268" }}>+ Create a new Item</option>
                                </select>
                              </td>


                              <td><input className="so-ti" value={item.item_name} onChange={e => handleItemChange(item.id, "item_name", e.target.value)} placeholder="Description" /></td>
                              <td><input type="number" className="so-ti num" value={item.qty} onChange={e => handleItemChange(item.id, "qty", parseFloat(e.target.value) || 0)} /></td>
                              <td>
                                <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                                  <span style={{ fontSize: 11, color: "#94a3b8", whiteSpace: "nowrap" }}>AED</span>
                                  <input type="number" className="so-ti num" value={item.rate} onChange={e => handleItemChange(item.id, "rate", parseFloat(e.target.value) || 0)} />
                                </div>
                              </td>
                              <td><div className="ro-cell">AED {item.amount.toFixed(2)}</div></td>
                              <td><input type="number" className="so-ti num" value={item.tax} onChange={e => handleItemChange(item.id, "tax", parseFloat(e.target.value) || 0)} placeholder="%" /></td>
                              <td>
                                <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                                  <span style={{ fontSize: 11, color: "#94a3b8", whiteSpace: "nowrap" }}>AED</span>
                                  <input type="number" className="so-ti num" value={item.discount} onChange={e => handleItemChange(item.id, "discount", parseFloat(e.target.value) || 0)} />
                                </div>
                              </td>
                              <td><div className="ro-cell green">AED {item.total.toFixed(2)}</div></td>
                              <td>
                                <div style={{ display: "flex", gap: "8px", justifyContent: "center", alignItems: "center" }}>
                                  <button type="button" onClick={() => openItemModal(idx)} style={{ background: "transparent", border: "none", cursor: "pointer", fontSize: "14px" }} title="Edit Item Details">✏️</button>
                                  {!isReadOnly && <button type="button" className="del-btn" onClick={() => handleRemoveItemRow(item.id)} title="Remove Item">✕</button>}
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <div className="so-table-actions">
                      <div style={{ display: "flex", gap: 8 }}>
                        <button type="button" className="so-btn-ghost" onClick={handleAddItemRow}>+ Add row</button>
                        <button type="button" className="so-btn-ghost">+ Add multiple</button>
                      </div>
                      <div style={{ display: "flex", gap: 8 }}>
                        <button type="button" className="so-btn-ghost">Download</button>
                        <button type="button" className="so-btn-ghost">Upload</button>
                      </div>
                    </div>
                    <hr className="so-divider" />
                    <div className="so-itemfooter">
                      <div className="so-fg">
                        <label className="so-label" style={{ textTransform: "none", fontSize: 12 }}>Total Quantity</label>
                        <input className="so-input ro" value={formData.total_quantity} readOnly  disabled={isReadOnly} />
                      </div>
                      <div className="so-fg">
                        <label className="so-label" style={{ textTransform: "none", fontSize: 12 }}>Total (AED)</label>
                        <input className="so-input ro" value={`AED ${formData.subtotal.toFixed(2)}`} readOnly  disabled={isReadOnly} />
                      </div>
                    </div>
                  </div> */}








                    {/* 5. Sales Taxes and Charges */}
                    <div className="so-card">
                      <div className="so-card-header">
                        <div className="so-section-badge">5</div>
                        <span className="so-card-title">Sales Taxes and Charges</span>
                      </div>
                      <SalesTaxTable
                        taxes={sales_taxes}
                        accounts={accounts}
                        navigate={navigate}
                        onTableChange={handleTaxChange}
                        onAddRow={handleAddTaxRow}
                        onRemoveRow={handleRemoveTaxRow}
                        totalTaxes={formData.total_taxes.toFixed(2)}
                        isReadOnly={isReadOnly}
                        subtotal={formData.subtotal || 0}
                        totalQuantity={formData.total_quantity || 0}
                      />
                      <hr className="so-divider" />
                      <div className="so-totals-row">
                        <div className="so-totals-panel">
                          <div>
                            <span className="so-sum-label">Total Taxes and Charges ({(formData?.currency || companyCurrency || '')})</span>
                            <input className="so-sum-input" value={`${(formData?.currency || companyCurrency || '')} ${formData.total_taxes.toFixed(2)}`} readOnly disabled={isReadOnly} />
                          </div>
                          <hr className="so-divider" style={{ margin: "4px 0" }} />
                          <div>
                            <span className="so-sum-label">Net Total ({(formData?.currency || companyCurrency || '')})</span>
                            <input className="so-sum-input" value={`${(formData?.currency || companyCurrency || '')} ${formData.net_total.toFixed(2)}`} readOnly disabled={isReadOnly} />
                          </div>
                          <div>
                            <span className="so-sum-label">Grand Total ({(formData?.currency || companyCurrency || '')})</span>
                            <input className="so-sum-input bold" value={`${(formData?.currency || companyCurrency || '')} ${formData.grand_total.toFixed(2)}`} readOnly disabled={isReadOnly} />
                          </div>
                          <div>
                            <span className="so-sum-label">Advance Paid</span>
                            <div style={{ position: "relative" }}>
                              <span style={{ position: "absolute", left: 11, top: "50%", transform: "translateY(-50%)", color: "#94a3b8", fontSize: 13 }}>{(formData?.currency || companyCurrency || '')}</span>
                              <input type="number" name="advance_paid" className="so-sum-input editable" style={{ paddingLeft: 44 }} value={formData.advance_paid} onChange={handleChange} disabled={isReadOnly} />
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
                            <label className="so-label" style={{ textTransform: "none" }}>Discount Amount ({(formData?.currency || companyCurrency || '')})</label>
                            <input type="number" step="any" className="so-input" value={formData.additional_discount_amount} onChange={e => handleDiscountAmountChange(e.target.value)} />
                          </div>
                        </div>
                      </div>
                    </div>

                  </>
                )}




                {/* ══ ADDRESS & CONTACT TAB ══ */}
                {
                  activeSection === "Address & Contact" && (
                    <div className="so-card">
                      <div className="so-card-header">
                        <div className="so-section-badge">7</div>
                        <span className="so-card-title">Address</span>
                      </div>
                      <div className="section-title-wrapper">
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
                          No physical address nodes mapped to this sales order yet. Use the search input box above to generate records layout.
                        </div>
                      ) : (
                        <div className="grid-layout-2-cols-fixed" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: '16px' }}>
                          {addresses.map((addr, idx) => (
                            <div
                              key={idx}
                              className="sub-input-matrix-card clean-white-border hover:shadow-md transition-shadow"
                              style={{ border: "1px solid #e2e8f0", borderRadius: "8px", overflow: "hidden", cursor: "pointer" }}
                              onClick={() => navigate(`/addresses/${addr.id || addr.address_id}`)}
                            >
                              <div className="card-inner-removal-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 16px", background: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
                                <h4
                                  className="card-index-header-title hover:text-blue-600 transition-colors"
                                  style={{ margin: 0, fontSize: "13px", fontWeight: 600, color: "#0f172a", cursor: "pointer", textDecoration: "underline" }}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    navigate(`/addresses/${addr.id || addr.address_id}`);
                                  }}
                                >
                                  Linked Corporate Address Card #{idx + 1}
                                </h4>
                                <button type="button" onClick={(e) => { e.stopPropagation(); setAddresses(prev => prev.filter((_, i) => i !== idx)); }} className="btn-drop-card-cross" style={{ background: "none", border: "none", fontSize: "18px", color: "#94a3b8", cursor: "pointer", padding: "0 4px" }}>&times;</button>
                              </div>
                              <div className="address-linked-summary-preview-card" style={{ padding: "16px" }}>
                                <p style={{ margin: "0 0 8px 0", fontSize: "13px", color: "#334155" }}><strong>Title Identifier:</strong> {addr.address_title}</p>
                                <p style={{ margin: "0 0 16px 0", fontSize: "13px", color: "#334155" }}><strong>Mapped Site Target Location:</strong> {addr.city} ({addr.country})</p>
                                <p style={{ margin: "0 0 16px 0", fontSize: "13px", color: "#334155" }}><strong>Address Link Usage Role Type:</strong> {addr.address_type || "Office"}</p>
                                <div className="check-box-selections-row mt-3" style={{ display: "flex", gap: "16px", marginTop: "12px" }}>
                                  <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "13px", color: "#334155", cursor: "pointer" }} onClick={(e) => e.stopPropagation()}>
                                    <input type="checkbox" checked={addr.is_primary_address || false} onChange={(e) => updateAddressField(idx, 'is_primary_address', e.target.checked)} />
                                    Primary Global Node
                                  </label>
                                  <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "13px", color: "#334155", cursor: "pointer" }} onClick={(e) => e.stopPropagation()}>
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
                  )
                }


                {/* ══ TERMS TAB ══ */}
                {
                  activeSection === "terms" && (
                    <div className="so-card">
                      <div className="so-card-header">
                        <div className="so-section-badge">8</div>
                        <span className="so-card-title">Terms</span>
                      </div>

                      {/* Payment Terms */}
                      <div style={{ marginBottom: 28 }}>
                        <p style={{ fontFamily: "'Sora', sans-serif", fontSize: 14, fontWeight: 700, color: "#1e293b", marginBottom: 16 }}>Payment Terms</p>

                        <div className="so-fg" style={{ maxWidth: 380, marginBottom: 20 }}>
                          <label className="so-label" style={{ textTransform: "none", fontSize: 12, color: "#64748b", fontWeight: 500, marginBottom: 6, display: "block" }}>
                            Payment Terms Template
                          </label>
                          <select
                            className="so-select"
                            name="payment_terms"
                            value={formData.payment_terms}
                            onChange={(e) => {
                              if (e.target.value === "CREATE_NEW") {
                                navigate("/create-payment-terms-template");
                              } else {
                                handleChange(e);
                              }
                            }}
                          >
                            <option value="" disabled>Select Template...</option>
                            {paymentTermTemplates.map((item, index) => (
                              <option key={item.id || index} value={item.template_name || item.name || item.id}>
                                {item.template_name || item.name}
                              </option>
                            ))}

                            <option value="CREATE_NEW" style={{ fontWeight: "bold", color: "#099268" }}>+ Create a new Template</option>
                          </select>
                        </div>

                        <PaymentScheduleTable
                          payment_schedule={payment_schedule}
                          setPaymentSchedule={setPaymentSchedule}
                          paymentTermsList={paymentTermsList}
                          isReadOnly={isReadOnly}
                        />
                      </div>

                      <hr className="so-divider" />

                      {/* Terms & Conditions */}
                      <TermsandCondition
                        tcName={formData.tc_name}
                        onTcNameChange={(val) => handleChange({ target: { name: 'tc_name', value: val } })}
                        tcDetails={tcDetails}
                        onTcDetailsChange={setTcDetails}
                        termsList={termsList}
                        isReadOnly={isReadOnly}
                      />




                    </div>
                  )
                }

                {/* ══ MORE INFO TAB ══ */}
                {
                  activeSection === "More Info" && (
                    <>
                      <div className="so-card">
                        <div className="so-card-header">
                          <div className="so-section-badge">9</div>
                          <span className="so-card-title">Sales Team</span>
                        </div>
                        <SalesPersonTable
                          salesTeam={salesTeam}
                          setSalesTeam={setSalesTeam}
                          isReadOnly={isReadOnly}
                          prefix="so"
                          netTotal={formData.net_total || 0}
                        />
                      </div>
                    </>
                  )
                }

                {/* Hidden file input for Attachments */}
                <input
                  type="file"
                  id="so-attachment-upload"
                  style={{ display: 'none' }}
                  multiple
                  onChange={handlePendingFileUpload}
                  disabled={isReadOnly} />

              </fieldset>
            </form >
          </main >
        </div >


      </div >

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


      {/*isItemModalOpen && selectedItemIndex !== null && (
        <ItemDetailsModal
          isOpen={isItemModalOpen}
          onClose={() => setIsItemModalOpen(false)}
          rowData={items[selectedItemIndex]}
          rowIndex={selectedItemIndex}
          onSave={handleSaveItemDetails}
        />
      )*/}
    </>
  );
};

export default DetailsSalesOrder;


