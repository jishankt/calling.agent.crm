import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation, useParams } from "react-router-dom";
import ItemTable from "../item/ItemTable";

const DetailsSalesOrder = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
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
        series: "", cost_center: "", project: "", currency: "AED", price_list: "", tax_category: "",
        sales_taxes_template: "", total_quantity: 0, subtotal: 0, total_taxes: 0, net_total: 0,
        grand_total: 0, advance_paid: 0, additional_discount_amount: 0, additional_discount_percent: 0,
        additional_discount_on: "Grand Total", coupon_code: "", payment_terms: "", delivery_terms: "",
        tc_name: "", tc_details: "", source: "", campaign: "", inter_company_order_reference: "",
        company: "", amended_from: "", sales_partner: "", commission_rate: 0, total_commission: 0, mode_of_payment: "",
        letter_head: "", group_same_items: false,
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
  const [tcActiveFormats, setTcActiveFormats] = useState({ bold: false, italic: false, underline: false });
  const tcEditorRef = useRef(null);
  const API_BASE_URL = "http://127.0.0.1:8000/api";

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
  const [isOwnerAdvSearchOpen, setIsOwnerAdvSearchOpen] = useState(false);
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
    if (formData.customer) {
      const fetchLinkedAddresses = async () => {
        try {
          const token = localStorage.getItem("access_token") || localStorage.getItem("token");
          
          const selectedCustomerObj = customers.find(c => (c.customer_name || c.name || c.id) === formData.customer);
          const customerIdToFetch = selectedCustomerObj ? selectedCustomerObj.id : formData.customer;

          if (customerIdToFetch) {
            const res = await fetch(`${API_BASE_URL}/customers/${customerIdToFetch}/addresses`, {
              headers: { Authorization: `Bearer ${token}` }
            });
            
            if (res.ok) {
              const custAddrs = await res.json();
              const mapped = (custAddrs || []).map(a => ({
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

              let soMapped = [];
              if (id) {
                const addrRes = await fetch(`${API_BASE_URL}/addresses?limit=500`, { headers: { Authorization: `Bearer ${token}` } });
                if (addrRes.ok) {
                   const addrData = await addrRes.json();
                   const allAddrs = Array.isArray(addrData) ? addrData : (addrData.data || []);
                   soMapped = allAddrs.filter(a => a.links && a.links.some(l => 
                     l.link_doctype === 'Sales Order' && (String(l.link_name) === String(id) || String(l.link_title) === String(formData.series))
                   ));
                }
              }

              setAddresses(prev => {
                const combined = [...mapped];
                soMapped.forEach(soAddr => {
                  if (!combined.find(c => c.id === soAddr.id || c.address_title === soAddr.address_title)) {
                    combined.push(soAddr);
                  }
                });
                // We overwrite because this runs initially or when customer changes
                return combined; 
              });
            } else {
              setAddresses([]);
            }
          }
        } catch (err) {
          console.error("Error fetching linked addresses:", err);
        }
      };
      fetchLinkedAddresses();
    }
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

  const handleAddSalesTeamRow = () => {
    setSalesTeam([...salesTeam, { id: Date.now(), sales_person: "", contribution: 0, contribution_net_total: 0, commission_rate: 0, incentives: 0 }]);
  };

  const handleRemoveSalesTeamRow = (id) => {
    setSalesTeam(salesTeam.filter(row => row.id !== id));
  };

  const handleSalesTeamChange = (id, field, value) => {
    setSalesTeam(prev => prev.map(row => {
      if (row.id !== id) return row;
      const updated = { ...row, [field]: value };
      return updated;
    }));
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

        // Fetch Territories
        fetch(`${API_BASE_URL}/territories`, { method: "GET", headers })
          .then(res => res.ok ? res.json() : [])
          .then(data => {
            if (Array.isArray(data)) setTerritories(data);
            else if (data && Array.isArray(data.data)) setTerritories(data.data);
            else setTerritories([]);
          })
          .catch(err => console.error("Error fetching territories:", err));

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
        fetch(`${API_BASE_URL}/letter-heads`, { method: "GET", headers })
          .then(res => res.ok ? res.json() : [])
          .then(data => {
            if (Array.isArray(data)) setLetterHeads(data);
            else if (data && Array.isArray(data.data)) setLetterHeads(data.data);
            else setLetterHeads([]);
          })
          .catch(err => console.error("Error fetching letter heads:", err));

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
        fetch(`${API_BASE_URL}/naming-series-setup/Sales Order`, { method: "GET", headers })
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
            currency: data.currency || "AED",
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
          setIsSaved(true);
          setIsDirty(false);
        }
      } catch (err) {
        console.error("Error loading order details:", err);
      }
    };

    if (id) {
      fetchOrderDetails();
    }
  }, [id]);

  const handleAddPaymentRow = () => setPaymentSchedule([...payment_schedule, { id: Date.now(), payment_term: "", description: "", due_date: "", invoice_portion: 0, payment_amount: 0 }]);
  const handleRemovePaymentRow = (id) => setPaymentSchedule(payment_schedule.filter(r => r.id !== id));
  const handlePaymentRowChange = (id, field, value) => {
    if (field === "payment_term" && value === "CREATE_NEW") {
      navigate("/create-payment-terms");
      return;
    }
    setPaymentSchedule(payment_schedule.map(r => r.id === id ? { ...r, [field]: value } : r));
  };

  const execTcFormat = (cmd) => { document.execCommand(cmd, false, null); tcEditorRef.current?.focus(); updateTcFormats(); };
  const updateTcFormats = () => setTcActiveFormats({ bold: document.queryCommandState("bold"), italic: document.queryCommandState("italic"), underline: document.queryCommandState("underline") });

  const handleChange = (e) => { const { name, value } = e.target; setFormData(prev => ({ ...prev, [name]: value })); };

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


  const handleAddTaxRow = () => setSalesTaxes([...sales_taxes, { id: Date.now(), type: "", account_head: "", tax_rate: 0, amount: 0, total: 0 }]);
  const handleRemoveTaxRow = (id) => { if (sales_taxes.length > 1) setSalesTaxes(sales_taxes.filter(t => t.id !== id)); };
  const handleTaxChange = (id, field, value) => {
    setSalesTaxes(prevTaxes => prevTaxes.map(tax => {
      if (tax.id !== id) return tax;
      const updated = { ...tax, [field]: value };
      if (field === "amount" || field === "tax_rate") updated.total = (Number(updated.amount || 0) * Number(updated.tax_rate || 0)) / 100;
      return updated;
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
    const tTaxes = sales_taxes.reduce((s, t) => s + Number(t.total || 0), 0);
    const netBeforeDiscount = tSubtotal + tTaxes;
    let discount = formData.additional_discount_amount;
    if (formData.additional_discount_percent > 0) {
      let base = formData.additional_discount_on === "Net Total" ? netBeforeDiscount : formData.grand_total;
      if (isNaN(base)) base = 0;
      discount = (base * formData.additional_discount_percent) / 100;
    }
    const netTotal = netBeforeDiscount - discount;
    setFormData(prev => ({ ...prev, total_quantity: tQty, subtotal: tSubtotal, total_taxes: tTaxes, net_total: netTotal, grand_total: netTotal, additional_discount_amount: discount }));
  }, [items, sales_taxes, formData.additional_discount_percent, formData.additional_discount_on]);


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
  }, [formData, items, sales_taxes, activeSection, assignedTo]);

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

    const itemsPayload = items.map(item => ({
      ...item,
      tax: item.tax !== undefined ? item.tax : 0,
      discount: item.discount !== undefined ? item.discount : 0
    }));

    const salesTaxesPayload = sales_taxes.map(tax => ({
      ...tax,
      type: tax.type || tax.tax_type || ""
    }));

    const payload = {
      ...formData,
      amended_from: formData.amended_from ? String(formData.amended_from) : null,
      delivery_date: formData.delivery_date === "" ? null : formData.delivery_date,
      items: itemsPayload,
      sales_taxes: salesTaxesPayload,
      payment_schedule,
      tc_details: tcDetails,
      sales_team: salesTeam,
      assigned_to: assignedTo, // New
      tags: tags, // New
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
        const formDataUpload = new FormData();
        pendingAttachments.forEach(file => {
          formDataUpload.append("files", file);
        });

        // NOTE: Ensure your FastAPI backend has an endpoint for this
        const uploadRes = await fetch(`${API_BASE_URL}/sales-orders/${currentOrderId}/upload`, {
          method: "POST",
          // Do NOT set Content-Type header manually here; let the browser set the boundary for multipart/form-data
          body: formDataUpload
        });

        if (!uploadRes.ok) {
          console.error("Failed to upload attachments");
        } else {
          // Clear attachments from state if they are fully uploaded and handled by backend
          setPendingAttachments([]);
        }
      }

      alert("Sales Order Saved Successfully!");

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

      const payload = {
        ...formData,
        amended_from: formData.amended_from ? String(formData.amended_from) : null,
        delivery_date: formData.delivery_date === "" ? null : formData.delivery_date,
        items: itemsPayload,
        sales_taxes: salesTaxesPayload,
        payment_schedule,
        tc_details: tcDetails,
        sales_team: salesTeam,
        assigned_to: assignedTo,
        tags: tags,
        doc_status: "Submitted"
      };

      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/sales-orders/${orderId}/`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify(payload)
      });
      if (res.ok) setDocStatus("Submitted");
      else alert("Failed to submit document");
    } catch (e) {
      alert("Error connecting to server");
    }
  };

  const handleCancelDocument = async () => {
    try {
      const payload = {
        ...formData,
        delivery_date: formData.delivery_date === "" ? null : formData.delivery_date,
        items,
        sales_taxes,
        payment_schedule,
        tc_details: tcDetails,
        sales_team: salesTeam,
        assigned_to: assignedTo,
        tags: tags,
        doc_status: "Cancelled"
      };

      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/sales-orders/${orderId}/`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify(payload)
      });
      if (res.ok) setDocStatus("Cancelled");
      else alert("Failed to cancel document");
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
                        onMouseDown={() => navigate('/sales-invoices/new', { state: { sourceData: { ...formData, items, sales_taxes, payment_schedule, addresses } } })}
                      >
                        Sales Invoice
                      </div>
                      <div 
                        style={{ padding: "10px 16px", cursor: "pointer", fontSize: "14px", color: "#334155" }}
                        onMouseEnter={(e) => { e.currentTarget.style.background = "#f8fafc"; }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
                        onMouseDown={() => navigate('/delivery-notes/new', { state: { sourceData: { ...formData, items, sales_taxes, payment_schedule, addresses } } })}
                      >
                        Delivery Note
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
            </div>

            <div className="so-meta-divider" />

            <div className="so-meta-list">
              {/* ASSIGNED TO */}
              {/* Assigned To */}
              <div className="so-meta-item" onClick={() => setIsOwnerAdvSearchOpen(true)}>
                <div className="so-meta-item-left">
                  <span className="so-meta-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                      <circle cx="12" cy="7" r="4"></circle>
                    </svg>
                  </span>
                  Assigned To
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '12px', color: '#64748b' }}>
                    {assignedTo ? assignedTo.split('@')[0].substring(0, 8) + "..." : ''}
                  </span>
                  <button type="button" className="so-meta-add" onClick={(e) => {
                    e.stopPropagation();
                    setIsOwnerAdvSearchOpen(true);
                  }}>
                    +
                  </button>
                </div>
              </div>


              {/* ATTACHMENTS */}
              <div key="attachments-container" className="so-meta-item" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div className="so-meta-item-left">
                    <span className="so-meta-icon">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"></path></svg>
                    </span>
                    Attachments
                  </div>
                  <button
                    type="button"
                    className="so-meta-add"
                    onClick={(e) => {
                      e.stopPropagation();
                      document.getElementById('so-attachment-upload').click();
                    }}
                  >
                    +
                  </button>
                </div>

                {/* Selected files list */}
                {pendingAttachments.length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '10px' }}>
                    {pendingAttachments.map((file, index) => (
                      <div key={index} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc', padding: '6px 10px', borderRadius: '6px', fontSize: '12px', border: '1px solid #e2e8f0' }}>
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '150px' }}>{file.name}</span>
                        <button type="button" onClick={() => removePendingAttachment(index)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontWeight: 'bold' }}>×</button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* TAGS */}
              <div key="tags-container" className="so-meta-item" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div className="so-meta-item-left">
                    <span className="so-meta-icon">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"></path><line x1="7" y1="7" x2="7.01" y2="7"></line></svg>
                    </span>
                    Tags
                  </div>
                  <button type="button" className="so-meta-add" onClick={() => setIsTagInputOpen(v => !v)}>
                    +
                  </button>
                </div>
                {isTagInputOpen && (
                  <div style={{ display: 'flex', gap: '6px', marginTop: '8px' }}>
                    <input
                      type="text"
                      value={tagInput}
                      onChange={e => setTagInput(e.target.value)}
                      onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleAddTag(); } }}
                      placeholder="Add a tag..."
                      autoFocus
                      style={{ flex: 1, fontSize: '12px', padding: '4px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none' }}
                    />
                    <button type="button" onClick={handleAddTag} style={{ fontSize: '12px', padding: '4px 10px', borderRadius: '6px', background: '#099268', color: '#fff', border: 'none', cursor: 'pointer' }}>Add</button>
                  </div>
                )}
                {tags.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginTop: '8px' }}>
                    {tags.map(tag => (
                      <span key={tag} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', background: '#e0f2f1', color: '#065f46', fontSize: '11px', padding: '2px 8px', borderRadius: '12px', fontWeight: 500 }}>
                        {tag}
                        <button type="button" onClick={() => handleRemoveTag(tag)} style={{ background: 'none', border: 'none', color: '#065f46', cursor: 'pointer', padding: 0, lineHeight: 1, fontWeight: 'bold', fontSize: '13px' }}>×</button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* SHARE */}
              <div key="share-container" className="so-meta-item" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div className="so-meta-item-left">
                    <span className="so-meta-icon">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line></svg>
                    </span>
                    Share
                  </div>
                  <button type="button" className="so-meta-add" onClick={() => setIsShareInputOpen(v => !v)}>
                    +
                  </button>
                </div>
                {isShareInputOpen && (
                  <div style={{ display: 'flex', gap: '6px', marginTop: '8px' }}>
                    <input
                      type="email"
                      value={shareInput}
                      onChange={e => setShareInput(e.target.value)}
                      onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleAddShare(); } }}
                      placeholder="Enter email to share..."
                      autoFocus
                      style={{ flex: 1, fontSize: '12px', padding: '4px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none' }}
                    />
                    <button type="button" onClick={handleAddShare} style={{ fontSize: '12px', padding: '4px 10px', borderRadius: '6px', background: '#099268', color: '#fff', border: 'none', cursor: 'pointer' }}>Share</button>
                  </div>
                )}
                {shareEmails.length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginTop: '8px' }}>
                    {shareEmails.map(email => (
                      <span key={email} style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'space-between', background: '#eff6ff', color: '#1e40af', fontSize: '11px', padding: '3px 8px', borderRadius: '6px' }}>
                        {email}
                        <button type="button" onClick={() => handleRemoveShare(email)} style={{ background: 'none', border: 'none', color: '#1e40af', cursor: 'pointer', padding: 0, lineHeight: 1, fontWeight: 'bold', fontSize: '13px', marginLeft: '6px' }}>×</button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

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
                      <div className="so-fg dropdown-container-class" data-dropdown-id="series" style={{ position: "relative" }}>
                        <label className="so-label">Series</label>
                        <div
                          onClick={() => setIsSeriesDropdownOpen(!isSeriesDropdownOpen)}
                          className="so-input"
                          style={{
                            display: "flex", alignItems: "center", cursor: "pointer",
                            borderColor: isSeriesDropdownOpen ? "#099268" : "#cbd5e1",
                            boxShadow: isSeriesDropdownOpen ? "0 0 0 3px rgba(9, 146, 104, 0.15)" : "none", transition: "all 0.2s ease",
                            height: "36px", padding: "0 10px", borderRadius: "6px"
                          }}
                        >
                          {formData.series || "Select Series..."}
                        </div>

                        {isSeriesDropdownOpen && (
                          <div style={{
                            position: "absolute", top: "100%", left: 0, right: 0, marginTop: "4px", background: "#ffffff",
                            border: "1px solid #cbd5e1", borderRadius: "8px", boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)", zIndex: 50, overflow: "hidden"
                          }}>
                            <div style={{ maxHeight: "160px", overflowY: "auto" }}>
                              {(Array.isArray(seriesOptions) ? seriesOptions : [])
                                .filter(s => s?.toLowerCase().includes(seriesSearchTerm.toLowerCase()))
                                .map((s, index) => (
                                  <div
                                    key={index}
                                    onClick={() => {
                                      setFormData(prev => ({ ...prev, series: s }));
                                      setIsSeriesDropdownOpen(false);
                                      setSeriesSearchTerm("");
                                    }}
                                    style={{ padding: "10px 16px", fontSize: "14px", color: "#334155", cursor: "pointer", borderBottom: "1px solid #f1f5f9" }}
                                    onMouseEnter={(e) => e.target.style.background = "#f8fafc"}
                                    onMouseLeave={(e) => e.target.style.background = "transparent"}
                                  >
                                    {s}
                                  </div>
                                ))}
                              {(Array.isArray(seriesOptions) ? seriesOptions : []).filter(s => s?.toLowerCase().includes(seriesSearchTerm.toLowerCase())).length === 0 && (
                                <div style={{ padding: "10px 16px", fontSize: "13px", color: "#94a3b8", textAlign: "center" }}>No series found</div>
                              )}
                            </div>
                            <div style={{ background: "#f8fafc", borderTop: "1px solid #e2e8f0" }}>

                            </div>
                          </div>
                        )}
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
                        <select
                          className="so-select"
                          name="project"
                          value={formData.project}
                          onChange={(e) => {
                            if (e.target.value === "CREATE_NEW") {
                              navigate("/create-project", { state: { returnTo: location.pathname } });
                            } else {
                              handleChange(e);
                            }
                          }}
                        >
                          <option value="" disabled>Select Project...</option>
                          {projects.map((item, index) => (
                            <option key={item.id || index} value={item.project_name || item.name || item.id}>
                              {item.project_name || item.name}
                            </option>
                          ))}

                          <option value="CREATE_NEW" style={{ fontWeight: "bold", color: "#099268" }}>+ Create a new Project</option>
                        </select>
                      </div>
                      <div className="so-fg">
                        <label className="so-label">Cost Center</label>
                        <select
                          className="so-select"
                          name="cost_center"
                          value={formData.cost_center}
                          onChange={(e) => {
                            if (e.target.value === "CREATE_NEW") {
                              navigate("/cost-centers/new", { state: { returnUrl: "/sales-orders/new" } });
                            } else {
                              handleChange(e);
                            }
                          }}
                        >
                          <option value="" disabled>Select Cost Center...</option>
                          {costCenters.map((item, index) => (
                            <option key={item.id || index} value={item.cost_center_name || item.costCenterName || item.id}>
                              {item.cost_center_name || item.costCenterName || item.id}
                            </option>
                          ))}

                          <option value="CREATE_NEW" style={{ fontWeight: "bold", color: "#099268" }}>+ Create a new Cost Center</option>
                        </select>
                      </div>

                      {/* --- Currency Dropdown --- */}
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

                      {/* --- Price List Dropdown --- */}
                      <div className="so-fg">
                        <label className="so-label">Price List</label>
                        <select
                          className="so-select"
                          name="price_list"
                          value={formData.price_list}
                          onChange={(e) => {
                            if (e.target.value === "CREATE_NEW") {
                              navigate("/price-lists/new", { state: { returnUrl: "/sales-orders/new" } });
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

                      {/* --- Mode of Payment Dropdown --- */}
                      <div className="so-fg">
                        <label className="so-label">Mode of Payment</label>
                        <select
                          className="so-select"
                          name="mode_of_payment"
                          value={formData.mode_of_payment}
                          onChange={(e) => {
                            if (e.target.value === "CREATE_NEW") {
                              navigate("/create-mop", { state: { returnUrl: "/sales-orders/new" } });
                            } else {
                              handleChange(e);
                            }
                          }}
                        >
                          <option value="" disabled>Select Mode of Payment...</option>
                          {formData.mode_of_payment && formData.mode_of_payment !== "CREATE_NEW" && !paymentModes.some(m => (m.mode_name || m.name || m.mode_of_payment || m.id) === formData.mode_of_payment) && (
                            <option value={formData.mode_of_payment}>{formData.mode_of_payment}</option>
                          )}
                          {paymentModes.map((item, index) => (
                            <option key={item.id || index} value={item.mode_name || item.name || item.mode_of_payment || item.id}>
                              {item.mode_name || item.name || item.mode_of_payment}
                            </option>
                          ))}

                          <option value="CREATE_NEW" style={{ fontWeight: "bold", color: "#099268" }}>+ Create a new Mode of Payment</option>
                        </select>
                      </div>

                    </div>
                  </div>

                  <div style={{ marginBottom: "24px" }}>
                    <ItemTable items={items} setItems={setItems} isReadOnly={isReadOnly} />
                  </div>

                  {/* 3. Tax Settings */}
                  <div className="so-card">
                    <div className="so-card-header">
                      <div className="so-section-badge">3</div>
                      <span className="so-card-title">Tax Settings</span>
                    </div>
                    <div className="so-two-col">

                      {/* --- Tax Category Dropdown --- */}
                      <div className="so-fg">
                        <label className="so-label">Tax Category</label>
                        <select
                          className="so-select"
                          name="tax_category"
                          value={formData.tax_category}
                          onChange={(e) => {
                            if (e.target.value === "CREATE_NEW") {
                              navigate("/create-tax-category", { state: { returnUrl: "/sales-orders/new" } });
                            } else {
                              handleChange(e);
                            }
                          }}
                        >
                          <option value="" disabled>Select Tax Category...</option>
                          {formData.tax_category && formData.tax_category !== "CREATE_NEW" && !taxCategories.some(t => (t.title || t.name || t.tax_category_name || t.id) === formData.tax_category) && (
                            <option value={formData.tax_category}>{formData.tax_category}</option>
                          )}
                          {taxCategories.map((item, index) => (
                            <option key={item.id || index} value={item.title || item.name || item.tax_category_name || item.id}>
                              {item.title || item.name || item.tax_category_name}
                            </option>
                          ))}

                          <option value="CREATE_NEW" style={{ fontWeight: "bold", color: "#099268" }}>+ Create a new Tax Category</option>
                        </select>
                      </div>

                      {/* --- Sales Taxes Template Dropdown --- */}
                      <div className="so-fg">
                        <label className="so-label">Sales Taxes Template</label>
                        <select
                          className="so-select"
                          name="sales_taxes_template"
                          value={formData.sales_taxes_template}
                          onChange={(e) => {
                            if (e.target.value === "CREATE_NEW") {
                              navigate("/sales-taxes-templates/new", { state: { returnUrl: "/sales-orders/new" } });
                            } else {
                              handleChange(e);
                            }
                          }}
                        >
                          <option value="" disabled>Select Sales Taxes Template...</option>
                          {formData.sales_taxes_template && formData.sales_taxes_template !== "CREATE_NEW" && !salesTaxesTemplates.some(t => (t.title || t.name || t.id) === formData.sales_taxes_template) && (
                            <option value={formData.sales_taxes_template}>{formData.sales_taxes_template}</option>
                          )}
                          {salesTaxesTemplates.map((item, index) => (
                            <option key={item.id || index} value={item.title || item.name || item.id}>
                              {item.title || item.name}
                            </option>
                          ))}

                          <option value="CREATE_NEW" style={{ fontWeight: "bold", color: "#099268" }}>+ Create a new Sales Taxes Template</option>
                        </select>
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
                    <div className="so-table-wrap">
                      <table className="so-table">
                        <thead>
                          <tr>
                            <th>No.</th>
                            <th>Type *</th>
                            <th>Account Head *</th>
                            <th>Tax Rate (%)</th>
                            <th>Amount (AED)</th>
                            <th>Total (AED)</th>
                            <th></th>
                          </tr>
                        </thead>
                        <tbody>
                          {sales_taxes.map((tax, idx) => (
                            <tr key={tax.id}>
                              <td style={{ color: "#94a3b8", fontSize: 12 }}>{idx + 1}</td>

                              <td>
                                <select
                                  className="so-ti"
                                  value={tax.type || ""}
                                  onChange={e => handleTaxChange(tax.id, "type", e.target.value)}
                                  style={{ appearance: "auto" }}
                                >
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
                              <td><div className="ro-cell">AED {tax.total.toFixed(2)}</div></td>
                              <td>{!isReadOnly && <button type="button" className="del-btn" onClick={() => handleRemoveTaxRow(tax.id)}>✕</button>}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <div className="so-table-actions">
                      {!isReadOnly && <button type="button" className="so-btn-ghost" onClick={handleAddTaxRow}>+ Add row</button>}
                    </div>
                    <hr className="so-divider" />
                    <div className="so-totals-row">
                      <div className="so-totals-panel">
                        <div>
                          <span className="so-sum-label">Total Taxes and Charges (AED)</span>
                          <input className="so-sum-input" value={`AED ${formData.total_taxes.toFixed(2)}`} readOnly disabled={isReadOnly} />
                        </div>
                        <hr className="so-divider" style={{ margin: "4px 0" }} />
                        <div>
                          <span className="so-sum-label">Net Total (AED)</span>
                          <input className="so-sum-input" value={`AED ${formData.net_total.toFixed(2)}`} readOnly disabled={isReadOnly} />
                        </div>
                        <div>
                          <span className="so-sum-label">Grand Total (AED)</span>
                          <input className="so-sum-input bold" value={`AED ${formData.grand_total.toFixed(2)}`} readOnly disabled={isReadOnly} />
                        </div>
                        <div>
                          <span className="so-sum-label">Advance Paid</span>
                          <div style={{ position: "relative" }}>
                            <span style={{ position: "absolute", left: 11, top: "50%", transform: "translateY(-50%)", color: "#94a3b8", fontSize: 13 }}>AED</span>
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
                          <label className="so-label" style={{ textTransform: "none" }}>Discount Amount (AED)</label>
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

                      <p style={{ fontSize: 12.5, color: "#64748b", fontWeight: 500, marginBottom: 8 }}>Payment Schedule</p>
                      <div className="so-table-wrap">
                        <table className="so-table">
                          <thead>
                            <tr>
                              <th style={{ width: 36 }}><input type="checkbox" disabled={isReadOnly} /></th>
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
                                <td><input type="checkbox" disabled={isReadOnly} /></td>
                                <td style={{ color: "#94a3b8", fontSize: 12 }}>{idx + 1}</td>

                                <td>
                                  <select
                                    className="so-ti"
                                    value={row.payment_term}
                                    onChange={e => handlePaymentRowChange(row.id, "payment_term", e.target.value)}
                                  >
                                    <option value="" disabled>Select Term</option>
                                    {paymentTermsList.map((term, tIdx) => (
                                      <option key={term.id || tIdx} value={term.id}>
                                        {term.term_name || term.name || "No Name"}
                                      </option>
                                    ))}
                                    <option value="CREATE_NEW" style={{ fontWeight: "bold", color: "#099268" }}>+ Create a new Payment Term</option>
                                  </select>
                                </td>

                                <td><input className="so-ti" value={row.description} onChange={e => handlePaymentRowChange(row.id, "description", e.target.value)} placeholder="Description" /></td>
                                <td><input type="date" className="so-ti" value={row.due_date} onChange={e => handlePaymentRowChange(row.id, "due_date", e.target.value)} min={new Date().toISOString().split('T')[0]} /></td>
                                <td><input type="number" className="so-ti num" value={row.invoice_portion} onChange={e => handlePaymentRowChange(row.id, "invoice_portion", parseFloat(e.target.value) || 0)} placeholder="%" step="any" /></td>
                                <td><input type="number" className="so-ti num" value={row.payment_amount} onChange={e => handlePaymentRowChange(row.id, "payment_amount", parseFloat(e.target.value) || 0)} step="any" /></td>
                                <td>{!isReadOnly && <button type="button" className="del-btn" onClick={() => handleRemovePaymentRow(row.id)}>✕</button>}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      <div style={{ marginTop: 12 }}>
                        {!isReadOnly && <button type="button" className="so-btn-ghost" onClick={handleAddPaymentRow}>Add Row</button>}
                      </div>
                    </div>

                    <hr className="so-divider" />

                    {/* Terms & Conditions */}
                    <div>
                      <p style={{ fontFamily: "'Sora', sans-serif", fontSize: 14, fontWeight: 700, color: "#1e293b", marginBottom: 16 }}>Terms &amp; Conditions</p>
                      <div className="so-fg" style={{ maxWidth: 380, marginBottom: 20 }}>
                        <label className="so-label" style={{ textTransform: "none", fontSize: 12, color: "#64748b", fontWeight: 500, marginBottom: 6, display: "block" }}>Terms</label>
                        <select
                          className="so-select"
                          name="tc_name"
                          value={formData.tc_name}
                          onChange={(e) => {
                            if (e.target.value === "CREATE_NEW") {
                              navigate("/terms/new");
                            } else {
                              handleChange(e);
                              const selectedTerm = termsList.find(t => (t.title || t.name || t.id).toString() === e.target.value);
                              if (selectedTerm && selectedTerm.terms_and_conditions) {
                                setTcDetails(selectedTerm.terms_and_conditions);
                                if (tcEditorRef.current) {
                                  tcEditorRef.current.innerHTML = selectedTerm.terms_and_conditions;
                                }
                              }
                            }
                          }}
                        >
                          <option value="" disabled>Select Terms...</option>
                          {termsList.map((term) => (
                            <option key={term.id} value={term.title}>
                              {term.title}
                            </option>
                          ))}
                          <option value="CREATE_NEW" style={{ fontWeight: "bold", color: "#099268" }}>+ Create a new Terms and Conditions</option>
                        </select>
                      </div>
                      <div className="so-fg">
                        <label className="so-label" style={{ textTransform: "none", fontSize: 12, color: "#64748b", fontWeight: 500, marginBottom: 8, display: "block" }}>
                          Terms and Conditions Details
                        </label>
                        <div style={{ border: "1px solid #cbd5e1", borderRadius: "7px 7px 0 0", background: "#f8fafc", padding: "6px 10px", display: "flex", alignItems: "center", gap: 2, flexWrap: "wrap", borderBottom: "1px solid #e2e8f0" }}>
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
                          contentEditable={!isReadOnly} suppressContentEditableWarning
                          onInput={e => setTcDetails(e.currentTarget.innerHTML)}
                          onKeyUp={updateTcFormats}
                          onMouseUp={updateTcFormats}
                          style={{ minHeight: 200, border: "1px solid #cbd5e1", borderTop: "none", borderRadius: "0 0 7px 7px", padding: "12px 14px", fontSize: 13.5, fontFamily: "'DM Sans', sans-serif", color: "#1e293b", background: "#ffffff", outline: "none", lineHeight: 1.7, cursor: "text" }}
                          onFocus={e => { e.currentTarget.style.borderColor = "#099268"; e.currentTarget.style.boxShadow = "0 0 0 3px rgba(9,146,104,0.08)"; }}
                          onBlur={e => { e.currentTarget.style.borderColor = "#cbd5e1"; e.currentTarget.style.boxShadow = "none"; }}
                        />
                      </div>
                    </div>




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

                      <div className="so-table-wrap">
                        <table className="so-table">
                          <thead>
                            <tr>
                              <th style={{ width: 36 }}><input type="checkbox" disabled={isReadOnly} /></th>
                              <th style={{ width: 44 }}>No.</th>
                              <th>Sales Person <span className="so-star">*</span></th>
                              <th style={{ textAlign: "right" }}>Contribution (%)</th>
                              <th style={{ textAlign: "right" }}>Contribution to Net Total</th>
                              <th style={{ textAlign: "right" }}>Commission Rate</th>
                              <th style={{ textAlign: "right" }}>Incentives</th>
                              <th style={{ width: 36 }}></th>
                            </tr>
                          </thead>
                          <tbody>
                            {salesTeam.length === 0 ? (
                              <tr><td colSpan={8} style={{ textAlign: "center", padding: "20px", color: "#94a3b8" }}>No Sales Team Added</td></tr>
                            ) : salesTeam.map((row, idx) => (
                              <tr key={row.id}>
                                <td><input type="checkbox" disabled={isReadOnly} /></td>
                                <td style={{ color: "#94a3b8", fontSize: 12 }}>{idx + 1}</td>

                                <td>
                                  <input
                                    className="so-ti"
                                    value={row.sales_person}
                                    onChange={e => handleSalesTeamChange(row.id, "sales_person", e.target.value)}
                                    placeholder="Select Sales Person..."
                                  />

                                </td>

                                <td>
                                  <input
                                    type="number"
                                    className="so-ti num"
                                    value={row.contribution}
                                    onChange={e => handleSalesTeamChange(row.id, "contribution", parseFloat(e.target.value) || 0)}
                                  />
                                </td>

                                <td>
                                  <div className="ro-cell" style={{ justifyContent: "flex-end" }}>
                                    {row.contribution_net_total.toFixed(2)}
                                  </div>
                                </td>

                                <td>
                                  <input
                                    type="number"
                                    className="so-ti num"
                                    value={row.commission_rate}
                                    onChange={e => handleSalesTeamChange(row.id, "commission_rate", parseFloat(e.target.value) || 0)}
                                  />
                                </td>

                                <td>
                                  <div className="ro-cell" style={{ justifyContent: "flex-end" }}>
                                    {row.incentives.toFixed(2)}
                                  </div>
                                </td>

                                <td>
                                  {!isReadOnly && <button type="button" className="del-btn" onClick={() => handleRemoveSalesTeamRow(row.id)}>✕</button>}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      <div style={{ marginTop: 12 }}>
                        {!isReadOnly && <button type="button" className="so-btn-ghost" onClick={handleAddSalesTeamRow}>Add Row</button>}
                      </div>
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

      {/* ── Owner / Assigned To Advanced Search Modal ── */}
      {
        isOwnerAdvSearchOpen && (
          <div style={{ position: "fixed", inset: 0, background: "rgba(15, 14, 30, 0.4)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1100 }}>
            <div style={{ width: "600px", maxHeight: "80vh", display: "flex", flexDirection: "column", background: "#ffffff", padding: "24px", borderRadius: "16px", boxShadow: "0 20px 25px -5px rgba(0,0,0,0.1)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
                <h3 style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "16px", fontWeight: 600, color: "#0f172a" }}>
                  Advanced Search: Assigned To
                </h3>
                <button type="button" onClick={() => { setIsOwnerAdvSearchOpen(false); setOwnerAdvSearchTerm(""); }}
                  style={{ background: "none", border: "none", fontSize: "20px", cursor: "pointer", color: "#64748b", fontWeight: "bold" }}>
                  ×
                </button>
              </div>
              <div style={{ marginBottom: "16px" }}>
                <input
                  type="text"
                  placeholder="Type to filter users by name or email..."
                  value={ownerAdvSearchTerm}
                  onChange={(e) => setOwnerAdvSearchTerm(e.target.value)}
                  autoFocus
                  style={{ width: "100%", height: "42px", padding: "0 14px", border: "1px solid #cbd5e1", borderRadius: "8px", outline: "none", fontSize: "14px", fontFamily: "'DM Sans', sans-serif" }}
                />
              </div>
              <div style={{ flex: 1, overflowY: "auto", border: "1px solid #e2e8f0", borderRadius: "8px", maxHeight: "320px" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
                  <thead>
                    <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
                      <th style={{ padding: "12px 16px", fontSize: "12px", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px" }}>Email</th>
                      <th style={{ padding: "12px 16px", fontSize: "12px", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px" }}>Name</th>
                      <th style={{ padding: "12px 16px", fontSize: "12px", color: "#64748b", textTransform: "uppercase", textAlign: "right" }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ownerOptions
                      .filter(opt =>
                        (opt.email && opt.email.toLowerCase().includes(ownerAdvSearchTerm.toLowerCase())) ||
                        (opt.name && opt.name.toLowerCase().includes(ownerAdvSearchTerm.toLowerCase()))
                      )
                      .map((opt, idx) => (
                        <tr key={idx} style={{ borderBottom: "1px solid #f1f5f9" }}>
                          <td style={{ padding: "12px 16px", fontSize: "14px", fontWeight: 600, color: "#0f172a" }}>{opt.email}</td>
                          <td style={{ padding: "12px 16px", fontSize: "13px", color: "#64748b" }}>{opt.name}</td>
                          <td style={{ padding: "12px 16px", textAlign: "right" }}>
                            <button
                              type="button"
                              onClick={() => {
                                setAssignedTo(opt.email);
                                setAssignedToName(opt.name || opt.email.split('@')[0]);
                                setIsOwnerAdvSearchOpen(false);
                                setOwnerAdvSearchTerm("");
                              }}
                              style={{ padding: "6px 14px", background: "#099268", color: "#fff", border: "none", borderRadius: "6px", fontSize: "12.5px", fontWeight: 600, cursor: "pointer" }}
                              onMouseEnter={(e) => e.target.style.background = "#087f5b"}
                              onMouseLeave={(e) => e.target.style.background = "#099268"}
                            >
                              Select
                            </button>
                          </td>
                        </tr>
                      ))}
                    {ownerOptions.filter(opt =>
                      (opt.email && opt.email.toLowerCase().includes(ownerAdvSearchTerm.toLowerCase())) ||
                      (opt.name && opt.name.toLowerCase().includes(ownerAdvSearchTerm.toLowerCase()))
                    ).length === 0 && (
                        <tr>
                          <td colSpan="3" style={{ padding: "32px", textAlign: "center", color: "#94a3b8", fontSize: "14px", fontWeight: 500 }}>
                            No users match your search.
                          </td>
                        </tr>
                      )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )
      }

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