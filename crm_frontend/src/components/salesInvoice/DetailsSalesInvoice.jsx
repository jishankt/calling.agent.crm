import React, { useState, useRef, useEffect } from "react";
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
import CustomerModal from "../customer/CustomerModal";
import SearchableSelect from "../common/SearchableSelect";
import ClickToCopy from "../common/ClickToCopy";
import { useCompanyCurrency } from "../../hooks/useCompanyCurrency";
import { API_BASE_URL } from "../../config";
import { getExchangeRate } from "../../services/exchangeRateService";

const DetailsSalesInvoice = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const companyCurrency = useCompanyCurrency();
    

    const [activeSection, setActiveSection] = useState("Details");
    const [isSaved, setIsSaved] = useState(true);
    const [isDirty, setIsDirty] = useState(false);
    const [docStatus, setDocStatus] = useState("Draft");
    const isReadOnly = docStatus === "Submitted" || docStatus === "Cancelled";

    // Form State
    const [formData, setFormData] = useState({
        series: "",
        date: new Date().toISOString().split('T')[0],
        customer: "",
        customer_address: "",
        contact_person: "",
        shipping_address_name: "",
        dispatch_address_name: "",
        customer_gstin: "",
        company_address_name: "",
        company_contact_person: "",
        company_trn: "",
        company_address_display: "",
        posting_time: new Date().toTimeString().split(' ')[0],
        company_tax_id: "",
        edit_posting_date: false,
        payment_due_date: "",
        against_issue: "",
        include_payment_pos: false,
        is_return: false,
        is_rate_adjustment: false,
        discount_approval: "",
        cost_center: "",
        project: "",
        company: localStorage.getItem("setup_company_name") || "",
        currency: "",
        exchange_rate: 1,
        base_currency: "",
        base_amount: 0.00,
        rate_date: "",
        rate_source: "",
        price_list: "",
        scan_barcode: "",
        update_stock: false,
        total_quantity: "0",
        total_aed: "0.00",
        tax_category: "",
        shipping_rule: "",
        incoterm: "",
        sales_taxes_template: "",
        delivery_charges: "",
        total_taxes: "0.00",
        grand_total: "0.00",
        rounding_adjustment: "0.00",
        use_default_cost_center: false,
        rounded_total: "0.00",
        total_advance: "0.00",
        outstanding_amount: "0.00",
        apply_additional_discount_on: "Grand Total",
        additional_discount_percentage: "",
        is_cash_or_non_trade: false,
        additional_discount_amount: "",
        payment_terms: "",
        tc_name: "",
        letter_head: "",
        group_same_items: false
    });

    // Dynamic Table States
    const [items, setItems] = useState(() => {
        let initialItems = [{ id: Date.now(), item_code: "", item_name: "", qty: 0, rate: 0, amount: 0, tax: 0, discount: 0, total: 0 }];
        const saved = sessionStorage.getItem(`siDetailsItemsData_${id}`);
        if (saved) {
            try { initialItems = JSON.parse(saved); } catch (e) { }
        }

        const createdItemStr = sessionStorage.getItem('itemTableCreatedItem');
        const rowIndexStr = sessionStorage.getItem('itemTableRowIndex');
        if (createdItemStr && rowIndexStr !== null) {
            try {
                const createdItem = JSON.parse(createdItemStr);
                const rowIndex = parseInt(rowIndexStr, 10);
                if (initialItems[rowIndex]) {
                    initialItems[rowIndex] = {
                        ...initialItems[rowIndex],
                        item_code: createdItem.item_code || createdItem.id || "",
                        item_name: createdItem.item_name || createdItem.name || "",
                        description: createdItem.description || "",
                        item_group: createdItem.item_group || "",
                        rate: createdItem.selling_price || 0,
                    };
                    initialItems[rowIndex].amount = (Number(initialItems[rowIndex].qty) || 0) * (Number(initialItems[rowIndex].rate) || 0);
                    initialItems[rowIndex].total = initialItems[rowIndex].amount + (Number(initialItems[rowIndex].tax) || 0) - (Number(initialItems[rowIndex].discount) || 0);
                }
            } catch (err) { }
            sessionStorage.removeItem('itemTableCreatedItem');
            sessionStorage.removeItem('itemTableRowIndex');
        }
        return initialItems;
    });
    const [taxes, setTaxes] = useState([]);
    const [timeSheets, setTimeSheets] = useState([]); // Default empty to show "No Data"

    const [payment_schedule, setPaymentSchedule] = useState([]);
    const [paymentTermTemplates, setPaymentTermTemplates] = useState([]);
    const [paymentTermsList, setPaymentTermsList] = useState([]);
    const [termsList, setTermsList] = useState([]);
    const [tcDetails, setTcDetails] = useState("");
    const [creditStatus, setCreditStatus] = useState(null);

    const [salesTeam, setSalesTeam] = useState([
        { id: Date.now(), sales_person: "", contribution: 100, contribution_net_total: 0, commission_rate: 0, incentives: 0 }
    ]);
    const [advances, setAdvances] = useState([]);
    const [activities, setActivities] = useState([]);
    const [isPrintSettingsOpen, setIsPrintSettingsOpen] = useState(true);
    const [letterHeads, setLetterHeads] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [currencies, setCurrencies] = useState([]);
    const [priceLists, setPriceLists] = useState([]);
    const [isCurrencyOpen, setIsCurrencyOpen] = useState(true);
    const [seriesOptions, setSeriesOptions] = useState([]);
    const [costCenters, setCostCenters] = useState([]);
    const [projects, setProjects] = useState([]);
    const [availableItems, setAvailableItems] = useState([]);
    const [taxCategories, setTaxCategories] = useState([]);
    const [salesTaxesTemplates, setSalesTaxesTemplates] = useState([]);
    const [accounts, setAccounts] = useState([]);


    const navLinks = ["Details", "Payments", "Address", "Terms", "More Info"];

    // Connections State
    const [isSidebarConnectionsOpen, setIsSidebarConnectionsOpen] = useState(false);
    const [salesOrderCount, setSalesOrderCount] = useState(0);
    const [deliveryNoteCount, setDeliveryNoteCount] = useState(0);
    const [paymentEntryCount, setPaymentEntryCount] = useState(0);
    const [creditNoteCount, setCreditNoteCount] = useState(0);

    // Sidebar Feature States
    const [isCreateDropdownOpen, setIsCreateDropdownOpen] = useState(false);
    const [assignedTo, setAssignedTo] = useState("");
    const [showAddToDoModal, setShowAddToDoModal] = useState(false);
    const [pendingAttachments, setPendingAttachments] = useState([]);
    const [tags, setTags] = useState([]);
    const [tagInput, setTagInput] = useState("");
    const [isTagInputOpen, setIsTagInputOpen] = useState(false);
    const [shareEmails, setShareEmails] = useState([]);
    const [shareInput, setShareInput] = useState("");
    const [isShareInputOpen, setIsShareInputOpen] = useState(false);
    const [ownerOptions, setOwnerOptions] = useState([]);
    const [ownerAdvSearchTerm, setOwnerAdvSearchTerm] = useState("");
    const [addresses, setAddresses] = useState([]);
    const [contacts, setContacts] = useState([]);
    const [territories, setTerritories] = useState([]);

    const [customerAddresses, setCustomerAddresses] = useState([]);
    const [customerContacts, setCustomerContacts] = useState([]);
    const [isAddressLoading, setIsAddressLoading] = useState(false);
    const [addressSearchQuery, setAddressSearchQuery] = useState('');
    const [showAddressDropdown, setShowAddressDropdown] = useState(false);
    const [addressOptions, setAddressOptions] = useState([]);

    useEffect(() => {
        if (!formData.customer || !customers || customers.length === 0) {
            setCustomerAddresses([]);
            setCustomerContacts([]);
            return;
        }

        const fetchCustomerData = async () => {
            try {
                setIsAddressLoading(true);

                const selectedCustomerObj = customers.find(c =>
                    (c.customer_name === formData.customer) ||
                    (c.customerName === formData.customer) ||
                    (c.name === formData.customer) ||
                    (c.id === formData.customer)
                );

                if (!selectedCustomerObj) {
                    setIsAddressLoading(false);
                    return;
                }

                const customerId = selectedCustomerObj.id;
                const token = localStorage.getItem("access_token") || localStorage.getItem("token");
                const headers = {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                };

                const [addrRes, contactsRes, creditRes] = await Promise.all([
                    fetch(`${API_BASE_URL}/customers/${customerId}/addresses`, { headers }),
                    fetch(`${API_BASE_URL}/contacts`, { headers }),
                    fetch(`${API_BASE_URL}/customers/${customerId}/credit-status`, { headers })
                ]);

                const custAddrs = addrRes.ok ? await addrRes.json() : [];
                let contactData = contactsRes.ok ? await contactsRes.json() : [];
                if (contactData.data) contactData = contactData.data;

                if (creditRes.ok) {
                    const creditData = await creditRes.json();
                    setCreditStatus(creditData);
                } else {
                    setCreditStatus(null);
                }

                const mappedLinkedAddresses = (custAddrs || []).map(a => ({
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

                setCustomerAddresses(mappedLinkedAddresses);
                setCustomerContacts(contactData);

                const primaryAddress = mappedLinkedAddresses.find(a => a.is_primary_address) || mappedLinkedAddresses[0] || null;
                const shippingAddress = mappedLinkedAddresses.find(a => a.is_shipping_address) || primaryAddress || null;

                setAddresses(mappedLinkedAddresses);

                const linkedContacts = contactData.filter(c => c.company_name === formData.customer);
                const primaryContact = linkedContacts.find(c => c.is_primary_contact) || linkedContacts[0] || null;

                setFormData(prev => ({
                    ...prev,
                    customer_address: primaryAddress ? (primaryAddress.address_title || primaryAddress.name || primaryAddress.id) : prev.customer_address,
                    contact_person: primaryContact ? (primaryContact.first_name || primaryContact.name || primaryContact.id) : prev.contact_person,
                    shipping_address_name: shippingAddress ? (shippingAddress.address_title || shippingAddress.name || shippingAddress.id) : prev.shipping_address_name,
                    dispatch_address_name: primaryAddress ? (primaryAddress.address_title || primaryAddress.name || primaryAddress.id) : prev.dispatch_address_name,
                    customer_gstin: selectedCustomerObj.tax_registration_no || prev.customer_gstin || "",
                    company_address_name: prev.company_address_name || "Kepler Tech LLC-Billing-1",
                    company_contact_person: prev.company_contact_person || "Default Admin",
                    company_trn: prev.company_trn || "123456789012345",
                    company_address_display: prev.company_address_display || "Office No 1 Al Awar Building D79 Bur Dubai\nUnited Arab Emirates\nPhone: +971 4 323 1008\nEmail: info@keplertech.ae",
                    price_list: prev.price_list || selectedCustomerObj.price_list || ""
                }));

            } catch (err) {
                console.error("Error auto-fetching customer address & contact:", err);
            } finally {
                setIsAddressLoading(false);
            }
        };

        fetchCustomerData();
    }, [formData.customer, customers]);

    // Auto-calculate Due Date based on Customer's Payment Term and Invoice Date
    useEffect(() => {
        if (!formData.customer || !customers || customers.length === 0) return;
        const selectedCustomerObj = customers.find(c =>
            (c.customer_name === formData.customer) ||
            (c.customerName === formData.customer) ||
            (c.name === formData.customer) ||
            (c.id === formData.customer)
        );
        
        if (selectedCustomerObj && selectedCustomerObj.payment_terms && paymentTermsList && paymentTermsList.length > 0) {
            const pt = paymentTermsList.find(t => t.term_name === selectedCustomerObj.payment_terms || String(t.id) === String(selectedCustomerObj.payment_terms));
            if (pt) {
                const days = Number(pt.credit_days) || 0;
                const baseDate = new Date(formData.date || new Date().toISOString().split('T')[0]);
                if (isNaN(baseDate.getTime())) return;
                
                let dueDateObj = new Date(baseDate);
                if (pt.due_date_based_on && pt.due_date_based_on.toLowerCase().includes("end of")) {
                    const year = baseDate.getFullYear();
                    const month = baseDate.getMonth();
                    dueDateObj = new Date(year, month + 1, 0); 
                }
                dueDateObj.setDate(dueDateObj.getDate() + days);
                const calculatedDueDate = dueDateObj.toISOString().split('T')[0];
                
                if (formData.payment_due_date !== calculatedDueDate) {
                    setFormData(prev => ({ ...prev, payment_due_date: calculatedDueDate }));
                }
            }
        }
    }, [formData.customer, formData.date, customers, paymentTermsList]);

    const fetchAddresses = async () => {
        setIsAddressLoading(true);
        try {
            const token = localStorage.getItem('access_token');
            const response = await fetch(`${API_BASE_URL}/addresses?limit=500`, { headers: { 'Authorization': `Bearer ${token}` } });
            if (response.ok) {
                const data = await response.json();
                setAddressOptions(Array.isArray(data) ? data : (data.data || []));
            }
        } catch (err) { console.error("Error fetching addresses:", err); }
        finally { setIsAddressLoading(false); }
    };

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

    // Recalculate totals
    useEffect(() => {
        const tQty = items.reduce((s, i) => s + Number(i.qty || 0), 0);
        const tSubtotal = items.reduce((s, i) => s + Number(i.amount || 0), 0);

        const tTaxes = taxes.reduce((s, t) => s + Number(t.amount || 0), 0);
        const netBeforeDiscount = tSubtotal + tTaxes;

        let discount = Number(formData.additional_discount_amount || 0);
        if (Number(formData.additional_discount_percentage || 0) > 0) {
            let base = formData.apply_additional_discount_on === "Net Total" ? tSubtotal : netBeforeDiscount;
            if (isNaN(base)) base = 0;
            discount = (base * Number(formData.additional_discount_percentage)) / 100;
        }

        const grandTotal = netBeforeDiscount - discount;
        const rounded = formData.use_default_cost_center ? Math.round(grandTotal) : grandTotal;
        const roundingAdj = rounded - grandTotal;

        setFormData(prev => ({
            ...prev,
            total_quantity: tQty,
            total_aed: tSubtotal.toFixed(2),
            total_taxes: tTaxes.toFixed(2),
            grand_total: grandTotal.toFixed(2),
            base_amount: (grandTotal * (Number(prev.exchange_rate) || 1)).toFixed(2),
            rounded_total: rounded.toFixed(2),
            rounding_adjustment: roundingAdj.toFixed(2),
            additional_discount_amount: discount.toFixed(2)
        }));
    }, [items, taxes, formData.additional_discount_percentage, formData.apply_additional_discount_on, formData.use_default_cost_center, formData.exchange_rate]);
    const handleNavClick = (section) => setActiveSection(section);

    const handleAddTag = () => {
        const trimmed = tagInput.trim();
        if (trimmed && !tags.includes(trimmed)) setTags(prev => [...prev, trimmed]);
        setTagInput("");
        setIsTagInputOpen(false);
    };
    const handleRemoveTag = (tagToRemove) => setTags(prev => prev.filter(t => t !== tagToRemove));

    const handleAddShare = () => {
        const trimmed = shareInput.trim();
        if (trimmed && !shareEmails.includes(trimmed)) setShareEmails(prev => [...prev, trimmed]);
        setShareInput("");
        setIsShareInputOpen(false);
    };
    const handleRemoveShare = (emailToRemove) => setShareEmails(prev => prev.filter(e => e !== emailToRemove));

    const removePendingAttachment = (indexToRemove) => setPendingAttachments(prev => prev.filter((_, index) => index !== indexToRemove));

    const handleFileSelect = (e) => {
        if (e.target.files) {
            setPendingAttachments(prev => [...prev, ...Array.from(e.target.files)]);
        }
    };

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
                base_currency: baseCompanyCurrency, 
                rate_source: "System Default", 
                rate_date: new Date().toISOString().split("T")[0] 
            }));
            return;
        }

        try {
            const data = await getExchangeRate(baseCompanyCurrency, targetCode);
            if (data.rate) {
                setFormData(prev => ({ 
                    ...prev, 
                    exchange_rate: data.rate,
                    base_currency: data.from_currency,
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
        if (formData.currency && companyCurrency && !formData.base_currency) {
            fetchExchangeRate(formData.currency);
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [formData.currency, companyCurrency, formData.base_currency]);

    // Handlers
    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => {
            
            const newData = { ...prev, [name]: type === "checkbox" ? checked : value };
            if (name === "customer" && value) {
                const foundCustomer = customers.find(c => c.customer_name === value || c.name === value || c.id === value);
                if (foundCustomer && foundCustomer.price_list) {
                    newData.price_list = foundCustomer.price_list;
                }
            }
            return newData;
        });

        if (name === "currency" && value) {
            fetchExchangeRate(value);
        }

        setIsDirty(true);
    };

    const applyPaymentTermsTemplate = (templateName, templateList) => {
        const ptFull = templateList.find(t => t.template_name === templateName || t.name === templateName || String(t.id) === String(templateName));
        if (ptFull && ptFull.rows && ptFull.rows.length > 0) {
            const newSchedules = ptFull.rows.map(row => {
                const portion = parseFloat(row.invoice_portion) || 0;
                const termData = row.payment_term || {};
                const grandTotal = parseFloat(formData.grand_total) || 0;
                return {
                    id: Date.now() + Math.random(),
                    payment_term: termData.term_name || termData.name || termData.id || row.payment_term_id || '',
                    description: termData.description || row.description || '',
                    due_date: row.due_date || null,
                    invoice_portion: String(portion),
                    payment_amount: (grandTotal * (portion / 100)).toFixed(2)
                };
            });
            setPaymentSchedule(newSchedules);
            setIsDirty(true);
        }
    };

    const launchItemCreationForm = (rowIndex) => {
        sessionStorage.setItem('itemTableRowIndex', rowIndex);
        sessionStorage.setItem(`siDetailsFormData_${id}`, JSON.stringify(formData));
        sessionStorage.setItem(`siDetailsItemsData_${id}`, JSON.stringify(items));
        sessionStorage.setItem(`siDetailsSalesTaxesData_${id}`, JSON.stringify(taxes));
        sessionStorage.setItem(`siDetailsPaymentScheduleData_${id}`, JSON.stringify(payment_schedule));
        sessionStorage.setItem('itemTableReturnUrl', window.location.pathname + window.location.search);
        navigate('/create-item');
    };

    const handleTableChange = (setter, id, field, value) => {
        setter(prev => prev.map(row => (row.id === id ? { ...row, [field]: value } : row)));
        setIsDirty(true);
    };

    const handleAddRow = (setter, emptyRow) => setter(prev => [...prev, emptyRow]);
    const handleRemoveRow = (setter, id) => setter(prev => prev.filter(row => row.id !== id));


    const handleRemoveTax = (id) => setTaxes(prev => prev.filter(row => row.id !== id));




    const handleSaveDocument = async () => {
        const requiredFields = [
            { field: 'series', name: 'Series' },
            { field: 'customer', name: 'Customer' },
            { field: 'date', name: 'Date' },
            { field: 'payment_due_date', name: 'Payment Due Date' },
            { field: 'cost_center', name: 'Cost Center' },
            { field: 'sales_taxes_template', name: 'Sales Taxes and Charges Template' }
        ];

        for (const req of requiredFields) {
            if (!formData[req.field]) {
                alert(`Please fill in the required field: ${req.name}`);
                return;
            }
        }

        for (let i = 0; i < taxes.length; i++) {
            if (!taxes[i].type || !taxes[i].account_head) {
                alert(`Please fill in Type and Account Head for Sales Tax at row ${i + 1}`);
                return;
            }
        }

        try {
            const cleanData = { ...formData };
            const floatFields = [
                "total_quantity", "total_aed", "delivery_charges", "total_taxes", "grand_total",
                "rounding_adjustment", "rounded_total", "total_advance", "outstanding_amount",
                "additional_discount_percentage", "additional_discount_amount"
            ];
            for (let field of floatFields) {
                cleanData[field] = (cleanData[field] === "" || cleanData[field] === null) ? 0.0 : (parseFloat(cleanData[field]) || 0.0);
            }
            const dateFields = ["date", "payment_due_date"];
            for (let field of dateFields) {
                if (cleanData[field] === "") cleanData[field] = null;
            }

            const payload = {
                ...cleanData,
                items: items.filter(item => item.item_code),
                sales_taxes: taxes.filter(tax => tax.type),
                payment_schedule: payment_schedule.map(ps => ({
                    ...ps,
                    payment_term: ps.payment_term ? String(ps.payment_term) : "",
                    due_date: ps.due_date === "" ? null : ps.due_date,
                    invoice_portion: String(ps.invoice_portion || "0"),
                    payment_amount: Number(ps.payment_amount || 0)
                })),
                sales_team: salesTeam.filter(team => team.sales_person).map(st => ({
                    ...st,
                    contribution: parseFloat(st.contribution) || 0,
                    contribution_net_total: parseFloat(st.contribution_net_total) || 0,
                    commission_rate: parseFloat(st.commission_rate) || 0,
                    incentives: parseFloat(st.incentives) || 0
                })),
                advances: advances.filter(adv => adv.advance_amount > 0),
                assigned_to: assignedTo,
                tags: Array.isArray(tags) ? tags.join(",") : tags,
                doc_status: docStatus,
                tc_details: tcDetails
            };

            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const headers = { "Content-Type": "application/json", "Authorization": `Bearer ${token}` };

            const response = await fetch(`${API_BASE_URL}/sales-invoices/${id}`, {
                method: "PUT", headers, body: JSON.stringify(payload)
            });
            if (response.ok) {
                setIsDirty(false);
                // alert("Sales Invoice Updated Successfully!");
            } else {
                const errorData = await response.json().catch(() => ({}));
                alert(errorData.detail || "Failed to update document");
            }
        } catch (e) {
            alert("Network error. Make sure the backend server is running.");
        }
    };

    const handleSubmitDocument = async () => {
        if (isDirty) return alert("Please save changes before submitting.");
        try {
            for (let i = 0; i < taxes.length; i++) {
                if (!taxes[i].type || !taxes[i].account_head) {
                    alert(`Please fill in Type and Account Head for Sales Tax at row ${i + 1}`);
                    return;
                }
            }

            const payload = { ...formData, doc_status: "Submitted", assigned_to: assignedTo, tc_details: tcDetails, tags: Array.isArray(tags) ? tags.join(",") : tags };
            const floatFields = [
                "total_quantity", "total_aed", "delivery_charges", "total_taxes", "grand_total",
                "rounding_adjustment", "rounded_total", "total_advance", "outstanding_amount",
                "additional_discount_percentage", "additional_discount_amount"
            ];
            for (let field of floatFields) {
                payload[field] = (payload[field] === "" || payload[field] === null) ? 0.0 : (parseFloat(payload[field]) || 0.0);
            }
            const dateFields = ["date", "payment_due_date"];
            for (let field of dateFields) {
                if (payload[field] === "") payload[field] = null;
            }
            payload.items = items.filter(item => item.item_code);
            payload.sales_taxes = taxes.filter(tax => tax.type);
            payload.payment_schedule = payment_schedule.map(ps => ({
                ...ps,
                payment_term: ps.payment_term ? String(ps.payment_term) : "",
                due_date: ps.due_date === "" ? null : ps.due_date,
                invoice_portion: String(ps.invoice_portion || "0"),
                payment_amount: Number(ps.payment_amount || 0)
            }));
            payload.sales_team = salesTeam.filter(team => team.sales_person);
            payload.advances = advances.filter(adv => adv.advance_amount > 0);

            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const res = await fetch(`${API_BASE_URL}/sales-invoices/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
                body: JSON.stringify(payload)
            });
            if (res.ok) {
                setDocStatus("Submitted");
                window.location.reload();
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
            const payload = { ...formData, doc_status: "Cancelled", assigned_to: assignedTo, tc_details: tcDetails };
            const floatFields = [
                "total_quantity", "total_aed", "delivery_charges", "total_taxes", "grand_total",
                "rounding_adjustment", "rounded_total", "total_advance", "outstanding_amount",
                "additional_discount_percentage", "additional_discount_amount"
            ];
            for (let field of floatFields) {
                payload[field] = (payload[field] === "" || payload[field] === null) ? 0.0 : (parseFloat(payload[field]) || 0.0);
            }
            const dateFields = ["date", "payment_due_date"];
            for (let field of dateFields) {
                if (payload[field] === "") payload[field] = null;
            }
            payload.items = items.filter(item => item.item_code);
            payload.sales_taxes = taxes.filter(tax => tax.type);
            payload.payment_schedule = payment_schedule.map(ps => ({
                ...ps,
                payment_term: ps.payment_term ? String(ps.payment_term) : "",
                due_date: ps.due_date === "" ? null : ps.due_date,
                invoice_portion: String(ps.invoice_portion || "0"),
                payment_amount: Number(ps.payment_amount || 0)
            }));
            payload.sales_team = salesTeam.filter(team => team.sales_person);
            payload.advances = advances.filter(adv => adv.advance_amount > 0);

            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const res = await fetch(`${API_BASE_URL}/sales-invoices/${id}`, {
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
        if (!window.confirm("Are you sure you want to amend this sales invoice? It will revert to a draft.")) return;
        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const res = await fetch(`${API_BASE_URL}/sales-invoices/${id}/amend`, {
                method: "POST",
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (res.ok) {
                alert("Sales invoice amended successfully.");
                window.location.reload();
            } else {
                const errorData = await res.json();
                alert(`Failed to amend: ${errorData.detail || "Unknown error"}`);
            }
        } catch (e) {
            alert("Error connecting to server");
        }
    };

    // Shared empty row objects
    const emptyItem = { id: Date.now(), item_code: "", item_name: "", qty: 0, rate: 0, amount: 0, tax: 0, discount: 0, total: 0 };
    const emptyTax = { id: Date.now(), type: "", account_head: "", tax_rate: 0, amount: 0, total: 0 };
    const emptyTimeSheet = { id: Date.now(), activity_type: "", description: "", billing_hours: 0, billing_amount: 0 };
    const emptyAdvance = { id: Date.now(), reference_name: "", remarks: "", advance_amount: 0, allocated_amount: 0, difference_posting_date: "" };


    useEffect(() => {
        if (!id) return;
        const fetchInvoice = async () => {
            try {
                const token = localStorage.getItem("access_token") || localStorage.getItem("token");
                const headers = { "Content-Type": "application/json", "Authorization": `Bearer ${token}` };
                const response = await fetch(`${API_BASE_URL}/sales-invoices/${id}`, { headers });
                if (response.ok) {
                    const data = await response.json();
                    // Remove ID from objects to avoid pydantic issues, or backend ignores it.
                    const savedForm = sessionStorage.getItem(`siDetailsFormData_${id}`);
                    if (!savedForm) {
                        setFormData(data);
                        setDocStatus(data.doc_status || "Draft");
                        if (data.items) setItems(data.items);
                        if (data.sales_taxes) setTaxes(data.sales_taxes);
                        if (data.payment_schedule) setPaymentSchedule(data.payment_schedule);
                        if (data.sales_team) setSalesTeam(data.sales_team);
                        if (data.advances) setAdvances(data.advances);
                        if (data.tc_details) setTcDetails(data.tc_details);
                        if (data.assigned_to) {
                            setAssignedTo(data.assigned_to);
                        }
                        if (data.tags) {
                            setTags(data.tags.split(",").map(t => t.trim()).filter(Boolean));
                        }

                        // Fetch Connections
                        try {
                            const token2 = localStorage.getItem("access_token") || localStorage.getItem("token");
                            const authHeaders = { "Content-Type": "application/json", "Authorization": `Bearer ${token2}` };
                            fetch(`${API_BASE_URL}/sales-orders/count-by-sales-invoice/${id}`, { headers: authHeaders })
                                .then(res => res.json())
                                .then(d => setSalesOrderCount(d.count || 0))
                                .catch(() => setSalesOrderCount(0));
                            fetch(`${API_BASE_URL}/delivery-notes/count-by-sales-invoice/${id}`, { headers: authHeaders })
                                .then(res => res.json())
                                .then(d => setDeliveryNoteCount(d.count || 0))
                                .catch(() => setDeliveryNoteCount(0));
                            fetch(`${API_BASE_URL}/payment-entries/count-by-sales-invoice/${id}`, { headers: authHeaders })
                                .then(res => res.json())
                                .then(d => setPaymentEntryCount(d.count || 0))
                                .catch(() => setPaymentEntryCount(0));
                            fetch(`${API_BASE_URL}/sales-invoices/count-returns/${id}`, { headers: authHeaders })
                                .then(res => res.json())
                                .then(d => setCreditNoteCount(d.count || 0))
                                .catch(() => setCreditNoteCount(0));
                        } catch (e) {
                            console.error("Error fetching connections counts:", e);
                        }

                    } else {
                        // Already initialized from sessionStorage on mount, but docStatus might need update
                        setDocStatus(data.doc_status || "Draft");
                        if (data.assigned_to && !assignedTo) setAssignedTo(data.assigned_to);
                    }
                } else {
                    console.error("Failed to fetch invoice details");
                }
            } catch (err) {
                console.error(err);
            }
        };

        const fetchActivities = async () => {
            try {
                const token = localStorage.getItem("access_token") || localStorage.getItem("token");
                const res = await fetch(`${API_BASE_URL}/activities/SalesInvoice/${id}`, {
                    method: "GET",
                    headers: { "Authorization": `Bearer ${token}` }
                });
                if (res.ok) {
                    const data = await res.json();
                    setActivities(data);
                }
            } catch (err) {
                console.error("Error fetching activities:", err);
            }
        };

        fetchInvoice();
        fetchActivities();
    }, [id]);

    useEffect(() => {
        const fetchAllData = async () => {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const headers = {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            };
            try {
                fetch(`${API_BASE_URL}/customers`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        if (Array.isArray(data)) setCustomers(data);
                        else if (data && Array.isArray(data.data)) setCustomers(data.data);
                        else setCustomers([]);
                    })
                    .catch(err => console.error("Error fetching customers:", err));
                fetch(`${API_BASE_URL}/users`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        if (Array.isArray(data)) setOwnerOptions(data);
                        else if (data && Array.isArray(data.data)) setOwnerOptions(data.data);
                        else setOwnerOptions([]);
                    })
                    .catch(err => console.error("Error fetching users:", err));

                // Addresses are loaded on-demand via fetchAddresses() when user clicks the search box
                // Do NOT auto-populate address cards here

                fetch(`${API_BASE_URL}/contacts?skip=0&limit=100`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        if (Array.isArray(data)) setContacts(data);
                        else if (data && Array.isArray(data.data)) setContacts(data.data);
                        else setContacts([]);
                    })
                    .catch(err => console.error("Error fetching contacts:", err));

                fetch(`${API_BASE_URL}/territories`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        if (Array.isArray(data)) setTerritories(data);
                        else if (data && Array.isArray(data.data)) setTerritories(data.data);
                        else setTerritories([]);
                    })
                    .catch(err => console.error("Error fetching territories:", err));

                fetch(`${API_BASE_URL}/naming-series-setup/Sales Invoice`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : {})
                    .then(data => {
                        if (data && data.series_list) {
                            const seriesArray = data.series_list.split('\n').map(s => s.trim()).filter(s => s);
                            setSeriesOptions(seriesArray);
                            setFormData(prev => ({ ...prev, series: prev.series || seriesArray[0] || "" }));
                        } else {
                            setSeriesOptions([]);
                        }
                    })
                    .catch(err => console.error("Error fetching series:", err));
                fetch(`${API_BASE_URL}/cost-centers`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        if (Array.isArray(data)) setCostCenters(data);
                        else if (data && Array.isArray(data.data)) setCostCenters(data.data);
                        else setCostCenters([]);
                    })
                    .catch(err => console.error("Error fetching cost centers:", err));
                fetch(`${API_BASE_URL}/projects`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        if (Array.isArray(data)) setProjects(data);
                        else if (data && Array.isArray(data.data)) setProjects(data.data);
                        else setProjects([]);
                    })
                    .catch(err => console.error("Error fetching projects:", err));
                fetch(`${API_BASE_URL}/items`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        if (Array.isArray(data)) setAvailableItems(data);
                        else if (data && Array.isArray(data.data)) setAvailableItems(data.data);
                        else setAvailableItems([]);
                    })
                    .catch(err => console.error("Error fetching items:", err));
                fetch(`${API_BASE_URL}/tax-categories`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        if (Array.isArray(data)) setTaxCategories(data);
                        else if (data && Array.isArray(data.data)) setTaxCategories(data.data);
                        else setTaxCategories([]);
                    })
                    .catch(err => console.error("Error fetching tax categories:", err));

                fetch(`${API_BASE_URL}/currencies`, { method: "GET", headers })
                    .then(res => res.json()).then(data => setCurrencies(data.data || data)).catch(err => console.error(err));

                fetch(`${API_BASE_URL}/price-lists`, { method: "GET", headers })
                    .then(res => res.json()).then(data => setPriceLists(data.data || data)).catch(err => console.error(err));

                fetch(`${API_BASE_URL}/sales-taxes-templates`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        if (Array.isArray(data)) setSalesTaxesTemplates(data);
                        else if (data && Array.isArray(data.data)) setSalesTaxesTemplates(data.data);
                        else setSalesTaxesTemplates([]);
                    })
                    .catch(err => console.error("Error fetching tax templates:", err));
                fetch(`${API_BASE_URL}/accounts`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        if (Array.isArray(data)) setAccounts(data);
                        else if (data && Array.isArray(data.data)) setAccounts(data.data);
                        else setAccounts([]);
                    })
                    .catch(err => console.error("Error fetching accounts:", err));

                fetch(`${API_BASE_URL}/payment-terms`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        if (Array.isArray(data)) setPaymentTermsList(data);
                        else if (data && Array.isArray(data.data)) setPaymentTermsList(data.data);
                        else setPaymentTermsList([]);
                    })
                    .catch(err => console.error("Error fetching payment terms:", err));

                fetch(`${API_BASE_URL}/payment-terms-templates`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        if (Array.isArray(data)) setPaymentTermTemplates(data);
                        else if (data && Array.isArray(data.data)) setPaymentTermTemplates(data.data);
                        else setPaymentTermTemplates([]);
                    })
                    .catch(err => console.error("Error fetching payment term templates:", err));

                fetch(`${API_BASE_URL}/terms`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        if (Array.isArray(data)) setTermsList(data);
                        else if (data && Array.isArray(data.data)) setTermsList(data.data);
                        else setTermsList([]);
                    })
                    .catch(err => console.error("Error fetching terms:", err));

            } catch (err) {
                console.error("Network error while fetching API data:", err);
            }
        };
        fetchAllData();
    }, []);

    const css = `
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700;800&family=DM+Sans:wght@400;500;600;700&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    
    .so-shell { background: #f4f5fa; min-height: 100vh; display: flex; flex-direction: column; font-family: 'DM Sans', sans-serif; }
    
    .so-topbar { height: 58px; padding: 0 24px; border-bottom: 1px solid #e2e8f0; background: #ffffff; display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; z-index: 20; }
    .so-topbar-left { display: flex; align-items: center; gap: 12px; }
    .so-topbar-icon { width: 32px; height: 32px; border-radius: 8px; background: #2563eb; display: flex; align-items: center; justify-content: center; flex-shrink: 0; color: #fff; font-weight: bold; font-family: 'Sora', sans-serif;}
    .so-topbar-title { font-family: 'Sora', sans-serif; font-size: 16px; font-weight: 600; color: #1c1b2e; display: flex; align-items: center; gap: 12px; }
    .so-badge-unsaved { font-size: 11px; background: #ffedd5; color: #c2410c; padding: 2px 8px; border-radius: 4px; font-weight: 600; font-family: 'DM Sans', sans-serif;}
    
    .so-topbar-right { display: flex; align-items: center; gap: 10px; }
    .so-btn { height: 32px; padding: 0 16px; border-radius: 6px; font-size: 13px; font-weight: 600; cursor: pointer; font-family: 'DM Sans', sans-serif; transition: all 0.18s; border: none; display: flex; align-items: center; gap: 6px; outline: none; }
    .so-btn-primary { background: #1e293b; color: #ffffff; }
    .so-btn-primary:hover { background: #0f172a; }
    .so-btn-blue { background: #3b82f6; color: #ffffff; }
    .so-btn-blue:hover { background: #2563eb; }
    .so-btn-icon { width: 32px; height: 32px; padding: 0; border-radius: 6px; background: #ffffff; border: 1px solid #cbd5e1; color: #64748b; font-size: 16px; cursor: pointer; display: flex; align-items: center; justify-content: center; }
    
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
    /* SIDEBAR MODIFIED END */
    
    .so-main { flex: 1; overflow-y: auto; padding: 28px 32px 40px; background: #f4f5fa; }
    .so-main::-webkit-scrollbar { width: 6px; }
    .so-main::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }

    .so-main-container { background: #ffffff; width: 100%; max-width: 100%; border: 1px solid #e2e8f0; border-radius: 12px; box-shadow: 0 2px 12px rgba(0,0,0,0.03); overflow: visible; display: flex; flex-direction: column;}
    
    .so-content { padding: 32px; display: flex; flex-direction: column; gap: 32px; }
    
    .so-section-title { font-family: 'Sora', sans-serif; font-size: 14.5px; font-weight: 600; color: #1e293b; margin-bottom: 16px; display: flex; align-items: center; gap: 8px; }
    .so-section-title svg { width: 16px; height: 16px; color: #94a3b8; }
    
    .so-two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 16px 24px; }
    .so-three-col { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 16px 24px; }
    .so-fg { display: flex; flex-direction: column; gap: 6px; }
    .so-label { font-size: 12px; font-weight: 500; color: #475569; }
    .so-star { color: #ef4444; }
    
    .so-input, .so-select { height: 36px; padding: 0 12px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 13px; font-family: 'DM Sans', sans-serif; color: #1e293b; background: #ffffff; outline: none; width: 100%; transition: border-color 0.15s; }
    .so-input:focus, .so-select:focus { border-color: #3b82f6; }
    .so-input:disabled { background: #f8fafc; color: #94a3b8; }
    
    .so-checkbox-row { display: flex; align-items: center; gap: 8px; font-size: 13px; color: #1e293b; margin-top: 4px; }
    .so-checkbox-row input[type="checkbox"] { width: 14px; height: 14px; accent-color: #099268; cursor: pointer; }
    
    .so-table-wrap { border: 1px solid #cbd5e1; border-radius: 6px; overflow-x: auto; margin-bottom: 12px; }
    .so-table { min-width: 800px; width: 100%; border-collapse: collapse; }
    .so-table th { background: #f8fafc; padding: 10px 12px; font-size: 12px; font-weight: 500; color: #64748b; border-bottom: 1px solid #cbd5e1; border-right: 1px solid #cbd5e1; text-align: left; white-space: nowrap; }
    .so-table th:last-child { border-right: none; text-align: center; }
    .so-table td { padding: 0; border-bottom: 1px solid #e2e8f0; border-right: 1px solid #cbd5e1; vertical-align: middle; background: #fff;}
    .so-table td:last-child { border-right: none; padding: 0 12px;}
    .so-table tr:last-child td { border-bottom: none; }
    
    .so-ti { width: 100%; height: 36px; padding: 0 12px; border: none; font-size: 13px; font-family: 'DM Sans', sans-serif; background: transparent; outline: none; color: #1e293b; }
    .so-ti:focus { background: #f8fafc; }
    .so-ti.num { text-align: right; }
    
    .so-table-actions { display: flex; justify-content: space-between; align-items: center; }
    .so-btn-ghost { background: #ffffff; border: 1px solid #cbd5e1; color: #475569; padding: 6px 12px; border-radius: 6px; font-size: 12.5px; font-weight: 500; cursor: pointer; transition: all 0.15s; font-family: 'DM Sans', sans-serif; }
    .so-btn-ghost:hover { background: #f8fafc; border-color: #94a3b8; color: #1e293b; }
    
    .so-totals-row { display: flex; justify-content: flex-end; margin-top: 16px; }
    .so-totals-panel { width: 100%; max-width: 440px; display: flex; flex-direction: column; gap: 12px; }
    .so-sum-label { font-size: 12px; color: #475569; margin-bottom: 6px; display: block; }
    .so-sum-input { height: 36px; padding: 0 12px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 13px; font-family: 'DM Sans', sans-serif; color: #64748b; background: #f8fafc; width: 100%; outline: none; }
    
    .del-btn { cursor: pointer; color: #94a3b8; font-size: 14px; font-weight: 600; background: none; border: none; padding: 4px; display: flex; align-items: center; justify-content: center; width: 100%;}
    .del-btn:hover { color: #ef4444; }
    
    .empty-state { padding: 32px; display: flex; flex-direction: column; align-items: center; gap: 12px; color: #94a3b8; background: #fff;}
    .empty-state svg { width: 32px; height: 32px; opacity: 0.5; }
    .empty-state span { font-size: 13px; font-weight: 500; }

    .so-card { padding: 28px 32px; display: flex; flex-direction: column; gap: 20px; }
    .so-card-header { display: flex; align-items: center; gap: 12px; margin-bottom: 8px; }
    .so-card-title { font-family: 'Sora', sans-serif; font-size: 15px; font-weight: 700; color: #0f172a; }
    .so-section-badge { width: 26px; height: 26px; border-radius: 8px; background: #e8f7ee; color: #099268; font-size: 12px; font-weight: 700; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .so-divider { border: 0; border-top: 1px solid #e9ecf2; margin: 0; }
  `;

    return (
        <>
            <style>{css}</style>
            <div className="so-shell">

                {/* Topbar */}
                <div className="so-topbar">
                    <div className="so-topbar-left">
                        <div className="so-topbar-icon">k</div>
                        <div className="so-topbar-title">
                            Edit Sales Invoice
                            <span className="so-badge-unsaved">Not Saved</span>
                        </div>
                    </div>
                    <div className="so-topbar-right">

                        <button className="so-btn-icon">...</button>
                        {docStatus === "Draft" && isSaved && isDirty && (
                            <button className="so-btn so-btn-primary" onClick={handleSaveDocument}>Save</button>
                        )}
                        {docStatus === "Draft" && isSaved && !isDirty && (
                            <button className="so-btn so-btn-primary" onClick={handleSubmitDocument} style={{ background: "#099268" }}>Submit</button>
                        )}
                        {docStatus === "Submitted" && (
                            <div style={{ position: "relative" }}>
                                <button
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
                                        position: "absolute", top: "100%", right: 0, marginTop: "4px",
                                        background: "#ffffff", border: "1px solid #cbd5e1", borderRadius: "8px",
                                        boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)", zIndex: 50, minWidth: "160px"
                                    }}>
                                        <div
                                            style={{ padding: "10px 16px", cursor: "pointer", borderRadius: "8px", fontSize: "14px", color: "#334155" }}
                                            onMouseEnter={(e) => { e.currentTarget.style.background = "#f8fafc"; }}
                                            onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
                                            onMouseDown={() => navigate('/payment-entries/new', { state: { sourceData: { ...formData, items, taxes, payment_schedule, advances, isFromSalesInvoice: true } } })}
                                        >
                                            Payment Entry
                                        </div>
                                        <div
                                            style={{ padding: "10px 16px", cursor: "pointer", borderRadius: "8px", fontSize: "14px", color: "#334155" }}
                                            onMouseEnter={(e) => { e.currentTarget.style.background = "#f8fafc"; }}
                                            onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
                                            onMouseDown={() => {
                                                const returnItems = items.map(item => ({ ...item, qty: -Math.abs(item.qty || 0), amount: -Math.abs(item.amount || 0), total: -Math.abs(item.total || 0) }));
                                                const returnTaxes = taxes.map(tax => ({ ...tax, amount: -Math.abs(tax.amount || 0), total: -Math.abs(tax.total || 0) }));
                                                navigate('/sales-invoices/new', { state: { sourceData: { ...formData, items: returnItems, sales_taxes: returnTaxes, is_return: true, isFromSalesInvoice: true } } });
                                            }}
                                        >
                                            Credit Note
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                        {docStatus === "Submitted" && (
                            <button className="so-btn so-btn-primary" onClick={handleCancelDocument} style={{ background: "#ef4444" }}>Cancel</button>
                        )}
                        {docStatus === "Cancelled" && (
                            <button className="so-btn so-btn-primary" onClick={handleAmendDocument} style={{ background: "#3b82f6" }}>Amend</button>
                        )}
                    </div>
                </div>

                {/* Body Content */}
                <div className="so-body">
                    <aside className="so-sidebar">
                        <div className="so-avatar-block">
                            <div className="so-avatar-box">
                                <span className="so-avatar-initials">SI</span>
                                <span className="so-avatar-name">Sales Invoice</span>
                            </div>
                        </div>

                        <div className="so-nav">
                            {navLinks.map(link => (
                                <button
                                    type="button"
                                    key={link}
                                    className={`so-nav-link ${activeSection === link ? "active" : ""}`}
                                    onClick={() => setActiveSection(link)}
                                >
                                    {link}
                                </button>
                            ))}
                            {/* 👇 Connections (Dropdown in Sidebar) 👇 */}
                            <div style={{ display: "flex", flexDirection: "column", marginTop: "4px" }}>
                                <button
                                    type="button"
                                    className="so-nav-link"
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
                                        {/* Sales Order
                                        <div
                                            style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 12px", borderRadius: "6px", cursor: "pointer", transition: "0.2s" }}
                                            onMouseEnter={e => e.currentTarget.style.background = "#f1f5f9"}
                                            onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                                        >
                                            <span onClick={() => { navigate(`/sales-orders?sales_invoice_id=${id}`); }} style={{ fontSize: "13px", color: "#475569", flex: 1, fontWeight: 500 }}>Sales Order</span>
                                            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                                <span style={{ fontSize: "11px", fontWeight: 600, color: "#4361ee", background: "#e0e7ff", padding: "2px 6px", borderRadius: "10px" }}>{salesOrderCount}</span>
                                            </div>
                                        </div> */}

                                        {/* Delivery Note
                                        <div
                                            style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 12px", borderRadius: "6px", cursor: "pointer", transition: "0.2s" }}
                                            onMouseEnter={e => e.currentTarget.style.background = "#f1f5f9"}
                                            onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                                        >
                                            <span onClick={() => { navigate(`/delivery-notes?sales_invoice_id=${id}`); }} style={{ fontSize: "13px", color: "#475569", flex: 1, fontWeight: 500 }}>Delivery Note</span>
                                            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                                <span style={{ fontSize: "11px", fontWeight: 600, color: "#4361ee", background: "#e0e7ff", padding: "2px 6px", borderRadius: "10px" }}>{deliveryNoteCount}</span>
                                                <button type="button" onClick={(e) => {
                                                    e.stopPropagation();
                                                    navigate('/delivery-notes/new', { state: { sourceData: { ...formData, items, sales_taxes: taxes, sales_team: salesTeam } } });
                                                }} style={{ background: "none", border: "none", color: "#64748b", cursor: "pointer", display: "flex", alignItems: "center" }}><Plus size={14} /></button>
                                            </div>
                                        </div> */}

                                        {/* Payment Entry */}
                                        <div
                                            style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 12px", borderRadius: "6px", cursor: "pointer", transition: "0.2s" }}
                                            onMouseEnter={e => e.currentTarget.style.background = "#f1f5f9"}
                                            onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                                        >
                                            <span onClick={() => { navigate(`/payment-entries?sales_invoice_id=${id}`); }} style={{ fontSize: "13px", color: "#475569", flex: 1, fontWeight: 500 }}>Payment Entry</span>
                                            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                                <span style={{ fontSize: "11px", fontWeight: 600, color: "#4361ee", background: "#e0e7ff", padding: "2px 6px", borderRadius: "10px" }}>{paymentEntryCount}</span>
                                                <button type="button" onClick={(e) => {
                                                    e.stopPropagation();
                                                    navigate('/payment-entries/new', { state: { sourceData: { ...formData, items, taxes, payment_schedule, advances, isFromSalesInvoice: true } } });
                                                }} style={{ background: "none", border: "none", color: "#64748b", cursor: "pointer", display: "flex", alignItems: "center" }}><Plus size={14} /></button>
                                            </div>
                                        </div>

                                        {/* Credit Note (Sales Return)
                                        <div
                                            style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 12px", borderRadius: "6px", cursor: "pointer", transition: "0.2s" }}
                                            onMouseEnter={e => e.currentTarget.style.background = "#f1f5f9"}
                                            onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                                        >
                                            <span onClick={() => { navigate(`/sales-invoices?return_against=${id}`); }} style={{ fontSize: "13px", color: "#475569", flex: 1, fontWeight: 500 }}>Credit Note</span>
                                            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                                <span style={{ fontSize: "11px", fontWeight: 600, color: "#4361ee", background: "#e0e7ff", padding: "2px 6px", borderRadius: "10px" }}>{creditNoteCount}</span>
                                                <button type="button" onClick={(e) => {
                                                    e.stopPropagation();
                                                    const returnItems = items.map(item => ({ ...item, qty: -Math.abs(item.qty || 0), amount: -Math.abs(item.amount || 0), total: -Math.abs(item.total || 0) }));
                                                    const returnTaxes = taxes.map(tax => ({ ...tax, amount: -Math.abs(tax.amount || 0), total: -Math.abs(tax.total || 0) }));
                                                    navigate('/sales-invoices/new', { state: { sourceData: { ...formData, items: returnItems, sales_taxes: returnTaxes, is_return: true, isFromSalesInvoice: true, return_against: id } } });
                                                }} style={{ background: "none", border: "none", color: "#64748b", cursor: "pointer", display: "flex", alignItems: "center" }}><Plus size={14} /></button>
                                            </div>
                                        </div> */}
                                    </div>
                                )}
                            </div>
                            
                        </div>

                        <div className="so-meta-divider"></div>

                        <div className="so-meta-list">

                            <RecordSidebar
                                doctype="sales-invoices"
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

                    <main className="so-main">
                        <form>
                            <style>{`
                                .so-input:disabled, .so-select:disabled, fieldset:disabled .so-input, fieldset:disabled .so-select, fieldset[disabled] .so-input, fieldset[disabled] .so-select {
                                    background-color: #ffffff !important;
                                    border: 1px solid #cbd5e1 !important;
                                    color: #1e293b !important;
                                    cursor: not-allowed !important;
                                }
                            `}</style>
                            <div style={{ border: 'none', padding: 0, margin: 0 }}>

                                {/* Details Section Content */}
                                {activeSection === "Details" && (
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
                                                            options={customers.map(c => ({ value: c.customer_name || c.customerName || c.name || c.id, label: c.customer_name || c.customerName || c.name || c.id }))}
                                                            placeholder="Select a customer..."
                                                            isReadOnly={isReadOnly}
                                                            onCreateNew={() => navigate("/create-customer")}
                                                            createNewText="+ Create a new Customer"
                                                        />
                                                    </ClickToCopy>
                                                </div>

                                                <div className="so-fg">
                                                    <label className="so-label">Date <span className="so-star">*</span></label>
                                                    <ClickToCopy text={formData.date} disabled={isReadOnly}>
                                                        <style>{`.hide-date-icon::-webkit-calendar-picker-indicator { display: none; }`}</style>
                                                        <input disabled className="so-input hide-date-icon" type="date" name="date" value={formData.date || ""} onChange={handleChange} />
                                                    </ClickToCopy>
                                                </div>

                                                <div className="so-fg">
                                                    <label className="so-label">Payment Due Date <span className="so-star">*</span></label>
                                                    <input disabled={isReadOnly} className="so-input" type="date" name="payment_due_date" value={formData.payment_due_date || ""} onChange={handleChange} min={new Date().toISOString().split('T')[0]} />
                                                </div>

                                                <div className="so-fg">
                                                    <label className="so-label">Company Tax ID</label>
                                                    <input disabled={isReadOnly} className="so-input" type="text" name="company_tax_id" value={formData.company_tax_id || ""} onChange={handleChange} />
                                                </div>

                                                <div className="so-fg">
                                                    <label className="so-label">Posting Time</label>
                                                    <input disabled className="so-input" type="time" step="1" name="posting_time" value={formData.posting_time || ""} onChange={handleChange} />
                                                </div>

                                                <div className="so-fg">
                                                    <label className="so-label">Series <span className="so-star">*</span></label>
                                                    <ClickToCopy text={formData.series} disabled={isReadOnly}>
                                                        <input className="so-input" type="text" name="series" value={formData.series || ""} disabled />
                                                    </ClickToCopy>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Accounting Dimensions */}
                                        <fieldset disabled={isReadOnly} style={{ display: 'contents' }}>
                                            <div className="so-card">
                                                <div className="so-card-header">
                                                    <div className="so-section-badge">2</div>
                                                    <span className="so-card-title">Accounting Dimensions</span>
                                                </div>
                                                <div className="so-two-col">
                                                    <div className="so-fg">
                                                        <label className="so-label">Cost Center <span className="so-star">*</span></label>
                                                        <SearchableSelect
                                                            value={formData.cost_center}
                                                            onChange={(val) => handleChange({ target: { name: "cost_center", value: val } })}
                                                            options={costCenters.map(cc => ({ value: cc.cost_center_name || cc.costCenterName || cc.name || cc.id, label: cc.cost_center_name || cc.costCenterName || cc.name || cc.id }))}
                                                            placeholder="Select Cost Center..."
                                                            isReadOnly={isReadOnly}
                                                            onCreateNew={() => navigate("/cost-centers/new")}
                                                            createNewText="+ Create a new Cost Center"
                                                        />
                                                    </div>
                                                    <div className="so-fg">
                                                        <label className="so-label">Project</label>
                                                        <SearchableSelect
                                                            value={formData.project}
                                                            onChange={(val) => handleChange({ target: { name: "project", value: val } })}
                                                            options={projects.map(p => ({ value: p.project_name || p.name || p.id, label: p.project_name || p.name }))}
                                                            placeholder="Select Project..."
                                                            isReadOnly={isReadOnly}
                                                            onCreateNew={() => navigate("/create-project")}
                                                            createNewText="+ Create a new Project"
                                                        />
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Currency and Price List */}
                                            <div className="so-card">
                                                <div className="so-card-header" style={{ cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center" }} onClick={() => setIsCurrencyOpen(!isCurrencyOpen)}>
                                                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                                        <div className="so-section-badge">3</div>
                                                        <span className="so-card-title">Currency and Price List</span>
                                                    </div>
                                                    <svg className={`so-collapsible-icon ${isCurrencyOpen ? 'open' : ''}`} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                        <polyline points="6 9 12 15 18 9"></polyline>
                                                    </svg>
                                                </div>
                                                {isCurrencyOpen && (
                                                    <div className="so-two-col">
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
                                                        <div className="so-fg">
                                                            <label className="so-label">Price List</label>
                                                            <SearchableSelect
                                                                value={formData.price_list}
                                                                onChange={(val) => handleChange({ target: { name: "price_list", value: val } })}
                                                                options={priceLists.map(p => ({ value: p.name || p.price_list_name || p.id, label: p.name || p.price_list_name }))}
                                                                placeholder="Select Price List..."
                                                                isReadOnly={isReadOnly}
                                                                onCreateNew={() => navigate("/price-lists/new", { state: { returnUrl: location.pathname } })}
                                                                createNewText="+ Create a new Price List"
                                                            />
                                                        </div>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Items */}
                                            <div className="so-card">
                                                <div className="so-card-header">
                                                    <div className="so-section-badge">4</div>
                                                    <span className="so-card-title">Item Details</span>
                                                </div>
                                                <div className="so-fg" style={{ marginBottom: 16 }}>
                                                    <label className="so-label">Scan Barcode</label>
                                                    <div style={{ position: 'relative' }}>
                                                        <input className="so-input" type="text" name="scan_barcode" value={formData.scan_barcode || ''} onChange={handleChange} />
                                                        <svg style={{ position: 'absolute', right: 12, top: 10, width: 16, height: 16, color: '#94a3b8' }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect></svg>
                                                    </div>
                                                </div>
                                                <div className="so-checkbox-row" style={{ marginBottom: 16 }}>
                                                    <input type="checkbox" id="update_stock" name="update_stock" checked={formData.update_stock} onChange={handleChange} />
                                                    <label htmlFor="update_stock">Update Stock</label>
                                                </div>

                                                <div style={{ marginBottom: "24px" }}>
                                                    <ItemTable items={items} setItems={setItems} currency={formData.currency || ""} isReadOnly={isReadOnly} onCreateNewItem={launchItemCreationForm} hideHeader={true} />
                                                </div>
                                            </div>

                                            {/* Taxes and Charges */}
                                            <div className="so-card">
                                                <div className="so-card-header">
                                                    <div className="so-section-badge">4</div>
                                                    <span className="so-card-title">Taxes and Charges</span>
                                                </div>
                                                <div className="so-two-col" style={{ marginBottom: 16 }}>
                                                    <div className="so-fg">
                                                        <label className="so-label">Tax Category</label>
                                                        <SearchableSelect
                                                            value={formData.tax_category}
                                                            onChange={(val) => handleChange({ target: { name: "tax_category", value: val } })}
                                                            options={taxCategories.map(t => ({ value: t.title || t.name || t.tax_category_name || t.id, label: t.title || t.name || t.tax_category_name }))}
                                                            placeholder="Select Tax Category..."
                                                            isReadOnly={isReadOnly}
                                                            onCreateNew={() => navigate("/create-tax-category")}
                                                            createNewText="+ Create a new Tax Category"
                                                        />
                                                    </div>
                                                    <div className="so-fg">
                                                        <label className="so-label">Sales Taxes and Charges Template <span className="so-star">*</span></label>
                                                        <SearchableSelect
                                                            value={formData.sales_taxes_template}
                                                            onChange={(val) => {
                                                                handleChange({ target: { name: "sales_taxes_template", value: val } });
                                                                if (val === "") {
                                                                    setTaxes([]);
                                                                } else {
                                                                    fetchAndApplyTaxTemplate(val, salesTaxesTemplates, setTaxes);
                                                                }
                                                            }}
                                                            options={salesTaxesTemplates.map(t => ({ value: t.title || t.name || t.id, label: t.title || t.name }))}
                                                            placeholder="Select Template..."
                                                            isReadOnly={isReadOnly}
                                                            onCreateNew={() => navigate("/sales-taxes-templates/new")}
                                                            createNewText="+ Create a new Template"
                                                        />
                                                    </div>
                                                </div>

                                                <label className="so-label" style={{ marginBottom: 6, display: 'block' }}>Sales Taxes and Charges</label>
                                                <SalesTaxTable
                                                    taxes={taxes}
                                                    setTaxes={setTaxes}
                                                    accounts={accounts}
                                                    navigate={navigate}
                                                    handleTableChange={handleTableChange}
                                                    handleAddRow={handleAddRow}
                                                    handleRemoveRow={handleRemoveRow}
                                                    emptyTax={emptyTax}
                                                    totalTaxes={formData.total_taxes}
                                                    subtotal={formData.total_aed || 0}
                                                    totalQuantity={formData.total_quantity || 0}
                                                    isReadOnly={isReadOnly}
                                                />
                                            </div>

                                            {/* Totals Section */}
                                            <div className="so-card">
                                                <div className="so-card-header">
                                                    <div className="so-section-badge">5</div>
                                                    <span className="so-card-title">Totals</span>
                                                </div>
                                                <div className="so-totals-row">
                                                    <div className="so-totals-panel" style={{ gap: 16 }}>
                                                        <div>
                                                            <span className="so-sum-label">Grand Total ({(formData?.currency || companyCurrency || '')}) <span className="so-star">*</span></span>
                                                            <input className="so-sum-input" disabled value={`${(formData?.currency || companyCurrency || '')} ${formData.grand_total}`} />
                                                        </div>
                                                        <div>
                                                            <span className="so-sum-label">Rounding Adjustment ({(formData?.currency || companyCurrency || '')})</span>
                                                            <input className="so-sum-input" disabled value={`${(formData?.currency || companyCurrency || '')} ${formData.rounding_adjustment}`} />
                                                        </div>
                                                        <div className="so-checkbox-row">
                                                            <input type="checkbox" id="use_default_cost" name="use_default_cost_center" checked={formData.use_default_cost_center} onChange={handleChange} />
                                                            <label htmlFor="use_default_cost">Use Company default Cost Center for Round off</label>
                                                        </div>
                                                        <div>
                                                            <span className="so-sum-label">Rounded Total ({(formData?.currency || companyCurrency || '')})</span>
                                                            <input className="so-sum-input" disabled value={`${(formData?.currency || companyCurrency || '')} ${formData.rounded_total}`} />
                                                        </div>
                                                        <div>
                                                            <span className="so-sum-label">Total Advance ({(formData?.currency || companyCurrency || '')})</span>
                                                            <input className="so-sum-input" disabled value={`${(formData?.currency || companyCurrency || '')} ${formData.total_advance}`} />
                                                        </div>
                                                        <div>
                                                            <span className="so-sum-label">Outstanding Amount ({(formData?.currency || companyCurrency || '')})</span>
                                                            <input className="so-sum-input" disabled value={`${(formData?.currency || companyCurrency || '')} ${formData.outstanding_amount}`} />
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Additional Discount */}
                                            <div className="so-card">
                                                <div className="so-card-header">
                                                    <div className="so-section-badge">6</div>
                                                    <span className="so-card-title">Additional Discount</span>
                                                </div>
                                                <div className="so-two-col">
                                                    <div className="so-fg">
                                                        <label className="so-label">Apply Additional Discount On</label>
                                                        <select className="so-select" name="apply_additional_discount_on" value={formData.apply_additional_discount_on} onChange={handleChange}>
                                                            <option value="Grand Total">Grand Total</option>
                                                            <option value="Net Total">Net Total</option>
                                                        </select>
                                                    </div>
                                                    <div className="so-fg">
                                                        <label className="so-label">Additional Discount Percentage</label>
                                                        <input className="so-input" type="number" name="additional_discount_percentage" value={formData.additional_discount_percentage} onChange={handleChange} />
                                                    </div>
                                                    <div className="so-checkbox-row" style={{ alignItems: 'flex-start', marginTop: 8 }}>
                                                        <input type="checkbox" id="cash_discount" name="is_cash_or_non_trade" checked={formData.is_cash_or_non_trade} onChange={handleChange} />
                                                        <label htmlFor="cash_discount">Is Cash or Non Trade Discount</label>
                                                    </div>
                                                    <div className="so-fg">
                                                        <label className="so-label">Additional Discount Amount ({(formData?.currency || companyCurrency || '')})</label>
                                                        <input className="so-input" type="number" name="additional_discount_amount" value={formData.additional_discount_amount} onChange={handleChange} />
                                                    </div>
                                                </div>
                                            </div>
                                        </fieldset>

                                    </>
                                )}

                                {/* ══ PAYMENTS TAB ══ */}
                                {activeSection === "Payments" && (
                                    <fieldset disabled={isReadOnly} style={{ display: 'contents' }}>
                                        <div className="so-card">
                                            <div className="so-card-header">
                                                <div className="so-section-badge">1</div>
                                                <span className="so-card-title">Advance Payments</span>
                                            </div>

                                            <div className="so-checkbox-row" style={{ marginBottom: 16 }}>
                                                <input type="checkbox" id="allocate_advances" name="allocate_advances_automatically" checked={formData.allocate_advances_automatically || false} onChange={handleChange} />
                                                <label htmlFor="allocate_advances">Allocate Advances Automatically (FIFO)</label>
                                            </div>

                                            <button type="button" className="so-btn-ghost" style={{ marginBottom: 20, padding: "6px 12px", border: "1px solid #cbd5e1" }}>Get Advances Received</button>

                                            <label className="so-label" style={{ marginBottom: 6, display: 'block' }}>Advances</label>
                                            <div className="so-table-wrap">
                                                <table className="so-table">
                                                    <thead>
                                                        <tr>
                                                            <th style={{ width: 40, textAlign: 'center' }}><input type="checkbox" disabled={advances.length === 0} /></th>
                                                            <th style={{ width: 60 }}>No.</th>
                                                            <th>Reference Name</th>
                                                            <th>Remarks</th>
                                                            <th style={{ textAlign: 'right' }}>Advance amount</th>
                                                            <th style={{ textAlign: 'right' }}>Allocated amount</th>
                                                            <th>Difference Posting Date</th>
                                                            <th style={{ width: 40 }}>⚙️</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {advances.length === 0 ? (
                                                            <tr>
                                                                <td colSpan={8}>
                                                                    <div className="empty-state">
                                                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                                                            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                                                                            <line x1="8" y1="12" x2="16" y2="12"></line>
                                                                            <line x1="8" y1="8" x2="16" y2="8"></line>
                                                                            <line x1="8" y1="16" x2="12" y2="16"></line>
                                                                        </svg>
                                                                        <span>No Data</span>
                                                                    </div>
                                                                </td>
                                                            </tr>
                                                        ) : (
                                                            advances.map((row, idx) => (
                                                                <tr key={row.id}>
                                                                    <td style={{ textAlign: 'center' }}><input type="checkbox" /></td>
                                                                    <td style={{ paddingLeft: 12 }}>{idx + 1}</td>
                                                                    <td><input className="so-ti" value={row.reference_name} onChange={(e) => handleTableChange(setAdvances, row.id, 'reference_name', e.target.value)} /></td>
                                                                    <td><input className="so-ti" value={row.remarks} onChange={(e) => handleTableChange(setAdvances, row.id, 'remarks', e.target.value)} /></td>
                                                                    <td><input className="so-ti num" type="number" value={row.advance_amount} onChange={(e) => handleTableChange(setAdvances, row.id, 'advance_amount', e.target.value)} /></td>
                                                                    <td><input className="so-ti num" type="number" value={row.allocated_amount} onChange={(e) => handleTableChange(setAdvances, row.id, 'allocated_amount', e.target.value)} /></td>
                                                                    <td><input className="so-ti" type="date" value={row.difference_posting_date} onChange={(e) => handleTableChange(setAdvances, row.id, 'difference_posting_date', e.target.value)} /></td>
                                                                    <td><button type="button" className="del-btn" onClick={() => handleRemoveRow(setAdvances, row.id)}>✕</button></td>
                                                                </tr>
                                                            ))
                                                        )}
                                                    </tbody>
                                                </table>
                                            </div>
                                            <button type="button" className="so-btn-ghost" onClick={() => handleAddRow(setAdvances, emptyAdvance)} style={{ marginTop: 10, padding: "6px 12px", border: "1px solid #cbd5e1" }} disabled={isReadOnly}>Add Row</button>
                                            </div>

                                            <div className="so-card">
                                                <div className="so-card-header" style={{ borderBottom: 'none', paddingBottom: 0 }}>
                                                    <span className="so-card-title" style={{ fontSize: '15px' }}>Loyalty Points Redemption </span>
                                                    <span style={{color: '#94a3b8', fontSize: '12px', marginLeft: 8}}>&#x2303;</span>
                                                </div>
                                                <div style={{ padding: '0 20px 20px' }}>
                                                    <div className="so-checkbox-row" style={{ marginBottom: 16 }}>
                                                        <input type="checkbox" id="redeem_loyalty_points" name="redeem_loyalty_points" checked={formData.redeem_loyalty_points || false} onChange={handleChange} disabled={isReadOnly} />
                                                        <label htmlFor="redeem_loyalty_points" style={{ fontWeight: 600 }}>Redeem Loyalty Points</label>
                                                    </div>
                                                    
                                                    {formData.redeem_loyalty_points && (
                                                        <div className="so-two-col">
                                                            <div className="so-fg">
                                                                <label className="so-label">Loyalty Points</label>
                                                                <input className="so-input" type="number" name="loyalty_points" value={formData.loyalty_points || ''} onChange={handleChange} disabled={isReadOnly} />
                                                            </div>
                                                            <div className="so-fg">
                                                                <label className="so-label">Redemption Account</label>
                                                                <input className="so-input" type="text" name="redemption_account" value={formData.redemption_account || ''} onChange={handleChange} disabled={isReadOnly} />
                                                            </div>
                                                            <div className="so-fg"></div>
                                                            <div className="so-fg">
                                                                <label className="so-label">Redemption Cost Center</label>
                                                                <input className="so-input" type="text" name="redemption_cost_center" value={formData.redemption_cost_center || ''} onChange={handleChange} disabled={isReadOnly} />
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </fieldset>
                                )}
                                {/* ══ ADDRESS TAB ══ */}
                                {activeSection === "Address" && (
                                    <fieldset disabled={isReadOnly} style={{ display: 'contents' }}>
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
                                                    No physical address nodes mapped to this sales invoice yet. Use the search input box above to generate records layout.
                                                </div>
                                            ) : (
                                                <div className="grid-layout-2-cols-fixed" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: '16px' }}>
                                                    {addresses.map((addr, idx) => (
                                                        <div key={idx} className="sub-input-matrix-card clean-white-border" style={{ border: "1px solid #e2e8f0", borderRadius: "8px", overflow: "hidden" }}>
                                                            <div className="card-inner-removal-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 16px", background: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
                                                                <h4
                                                                    className="card-index-header-title"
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
                                    </fieldset>
                                )}

                                {/* ══ TERMS TAB ══ */}
                                {activeSection === "Terms" && (
                                    <fieldset disabled={isReadOnly} style={{ display: 'contents' }}>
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
                                                    <SearchableSelect
                                                        value={formData.payment_terms}
                                                        onChange={(val) => {
                                                            handleChange({ target: { name: "payment_terms", value: val } });
                                                            if (val) applyPaymentTermsTemplate(val, paymentTermTemplates);
                                                        }}
                                                        options={paymentTermTemplates.map(p => ({ value: p.template_name || p.name || p.id, label: p.template_name || p.name }))}
                                                        placeholder="Select Template..."
                                                        isReadOnly={isReadOnly}
                                                        onCreateNew={() => navigate("/create-payment-terms-template")}
                                                        createNewText="+ Create a new Template"
                                                    />
                                                </div>

                                                <div style={{ marginTop: 20 }}>
                                                    <PaymentScheduleTable
                                                        payment_schedule={payment_schedule}
                                                        setPaymentSchedule={setPaymentSchedule}
                                                        paymentTermsList={paymentTermsList}
                                                        isReadOnly={isReadOnly}
                                                    />
                                                </div>
                                            </div>

                                            <hr className="so-divider" style={{ border: 0, borderTop: "1px solid #e9ecf2", margin: "20px 0" }} />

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
                                    </fieldset>
                                )}

                                {/* ══ MORE INFO TAB ══ */}
                                {activeSection === "More Info" && (
                                    <fieldset disabled={isReadOnly} style={{ display: 'contents' }}>
                                        {/* Accounting Details */}
                                        <div className="so-card">
                                            <div className="so-card-header">
                                                <div className="so-section-badge">9</div>
                                                <span className="so-card-title">Accounting Details</span>
                                            </div>
                                            <div className="so-two-col">
                                                <div className="so-fg">
                                                    <label className="so-label">Debit To <span className="so-star">*</span></label>
                                                    <SearchableSelect
                                                        value={formData.debit_to || formData.receivable_account || ''}
                                                        onChange={(val) => {
                                                            handleChange({ target: { name: "debit_to", value: val } });
                                                            handleChange({ target: { name: "receivable_account", value: val } });
                                                        }}
                                                        options={accounts.map(acc => ({ value: acc.account_name || acc.name || acc.id, label: acc.account_name || acc.name || acc.id }))}
                                                        placeholder="Select Account..."
                                                        isReadOnly={isReadOnly}
                                                        onCreateNew={() => navigate("/accounts/new", { state: { returnUrl: `/sales-invoices/${id}` } })}
                                                        createNewText="+ Create a new Account"
                                                    />
                                                </div>
                                                <div className="so-fg">
                                                    <label className="so-label">Is Opening Entry</label>
                                                    <select 
                                                        className="so-select" 
                                                        name="is_opening_entry" 
                                                        value={formData.is_opening_entry || 'No'} 
                                                        onChange={handleChange}
                                                        disabled={isReadOnly}
                                                    >
                                                        <option value="No">No</option>
                                                        <option value="Yes">Yes</option>
                                                    </select>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="so-card">
                                            <div className="so-card-header">
                                                <div className="so-section-badge">10</div>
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
                                    </fieldset>
                                )}

                                {/* ── Activity Section ── */}
                                {id && !isReadOnly && (
                                    <div style={{ marginTop: 40, borderTop: "1px solid #e2e8f0", paddingTop: 32 }}>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                                            {/* Comments */}
                                            <div>
                                                <h3 style={{ fontSize: 14, fontWeight: 700, color: "#0f172a", marginBottom: 12 }}>Comments</h3>
                                                <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                                                    <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#38bdf8', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700 }}>MN</div>
                                                    <input
                                                        type="text"
                                                        placeholder="Type a reply / comment"
                                                        style={{ flex: 1, padding: '8px 12px', border: '1px solid #cbd5e1', borderRadius: 8, fontSize: 13 }}
                                                    />
                                                </div>
                                            </div>

                                            {/* Activity */}
                                            <div>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                                                    <h3 style={{ fontSize: 14, fontWeight: 700, color: "#0f172a" }}>Activity</h3>
                                                    <button type="button" style={{ fontSize: 12, fontWeight: 600, color: '#64748b', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 6, padding: '4px 12px' }}>+ New Email</button>
                                                </div>

                                                <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 0, marginTop: 8 }}>
                                                    {/* Vertical Line */}
                                                    {activities.length > 0 && (
                                                        <div style={{ position: 'absolute', left: 15, top: 20, bottom: 20, width: 2, background: '#e2e8f0', zIndex: 0 }}></div>
                                                    )}

                                                    {activities.map((activity, idx) => {
                                                        const d = new Date(activity.created_at);
                                                        const now = new Date();
                                                        const diffInSeconds = Math.floor((now - d) / 1000);
                                                        let timeAgoStr = "";
                                                        if (diffInSeconds < 60) timeAgoStr = `${diffInSeconds} seconds ago`;
                                                        else if (diffInSeconds < 3600) timeAgoStr = `${Math.floor(diffInSeconds / 60)} minutes ago`;
                                                        else if (diffInSeconds < 86400) timeAgoStr = `${Math.floor(diffInSeconds / 3600)} hours ago`;
                                                        else if (diffInSeconds < 2592000) timeAgoStr = `${Math.floor(diffInSeconds / 86400)} days ago`;
                                                        else timeAgoStr = d.toLocaleDateString();

                                                        return (
                                                            <div key={idx} style={{ display: 'flex', gap: 16, position: 'relative', zIndex: 1, paddingBottom: 24 }}>
                                                                {/* Icon */}
                                                                <div style={{
                                                                    width: 32, height: 32, borderRadius: '50%',
                                                                    background: '#f8fafc',
                                                                    border: '1px solid #e2e8f0',
                                                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                                    flexShrink: 0, zIndex: 2,
                                                                    color: '#64748b', fontSize: 13, fontWeight: 600
                                                                }}>
                                                                    {activity.user_email ? activity.user_email.charAt(0).toUpperCase() : "A"}
                                                                </div>

                                                                {/* Content */}
                                                                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', marginTop: 4, background: '#f8fafc', padding: '12px 16px', borderRadius: 8, border: '1px solid #e2e8f0' }}>
                                                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                                                                        <div style={{ fontSize: 13, color: '#1e293b', fontWeight: 600 }}>
                                                                            {activity.user_email || "Administrator"}
                                                                        </div>
                                                                        <div style={{ fontSize: 12, color: '#94a3b8' }}>{timeAgoStr}</div>
                                                                    </div>
                                                                    <div style={{ fontSize: 13, color: '#475569', lineHeight: 1.5 }}>
                                                                        {activity.description.startsWith('You ') ? activity.description.replace('You ', '') : activity.description}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                    {activities.length === 0 && (
                                                        <div style={{ fontSize: 13, color: '#94a3b8', padding: '16px 0' }}>No activity logged yet.</div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}

                            </div>
                        </form>
                    </main>
                </div>
            </div>

            {/* ── Owner / Assigned To Advanced Search Modal ── */}
            {showAddToDoModal && (
                <AddToDoModal
                    onClose={() => setShowAddToDoModal(false)}
                    onSubmit={(data) => {
                        if (data.assignedTo) {
                            setAssignedTo(data.assignedTo);
                        }
                        setShowAddToDoModal(false);
                    }}
                />
            )}
        </>
    );
};

export default DetailsSalesInvoice;


