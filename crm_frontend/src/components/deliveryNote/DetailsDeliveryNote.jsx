import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation, useParams } from "react-router-dom";
import { ChevronDown, Plus } from "lucide-react";
import ItemTable from "../item/ItemTable";
import SalesTaxTable, { fetchAndApplyTaxTemplate } from "../salestaxtable/SalesTaxTable";
import AddressModal from "../addressList/AddressModal";
import RecordSidebar from "../common/RecordSidebar";
import CustomerModal from '../customer/CustomerModal';
import AddToDoModal from '../lead/AddToDoModal';
import TermsandCondition from "../Terms/TermsandCondition";
import SalesPersonTable from "../salesperson/SalesPersonTable";
import SearchableSelect from "../common/SearchableSelect";
import ClickToCopy from "../common/ClickToCopy";
import { API_BASE_URL } from "../../config";
import { getExchangeRate } from "../../services/exchangeRateService";
import { useCompanyCurrency } from "../../hooks/useCompanyCurrency";


const DetailsDeliveryNote = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const companyCurrency = useCompanyCurrency();
    const [activeSection, setActiveSection] = useState("details");


    const [isRestored] = useState(() => !!sessionStorage.getItem(`dnDetailsFormData_${id}`));

    const [formData, setFormData] = useState(() => {
        const saved = sessionStorage.getItem(`dnDetailsFormData_${id}`);
        if (saved) {
            let parsed = JSON.parse(saved);
            if (parsed.posting_time && typeof parsed.posting_time === 'string') {
                const timePart = parsed.posting_time.includes('T') ? parsed.posting_time.split('T')[1] : parsed.posting_time;
                parsed.posting_time = timePart.split('.')[0];
            }
            return parsed;
        }
        return {
            series: "",
            date: new Date().toISOString().split("T")[0],
            is_return: false,
            customer: "",
            posting_time: "",
            edit_posting_date: false,

            // Accounting Dimensions
            cost_center: "",
            project: "",

            // Currency and Price List
            currency: "",
            exchange_rate: 1,
            base_currency: "",
            base_amount: "0.00",
            price_list: "",
            ignore_pricing_rule: false,

            // Items
            scan_barcode: "",
            set_source_warehouse: "",
            total_quantity: 0,
            subtotal: 0,

            // Taxes
            tax_category: "",
            sales_taxes_template: "",
            total_taxes: 0,

            // Totals
            grand_total: 0,

            // Address & Contact
            customer_address: "",
            contact_person: "",
            territory: "All Territories",
            shipping_address_name: "",
            dispatch_address_name: "",
            customer_gstin: "",
            company_address_name: "Kepler Tech LLC-Billing-1",
            company_contact_person: "",
            company_trn: "",
            company_address_display: "",

            // Terms
            tc_name: "",

            // More Info
            letter_head: "",
            group_same_items: false,

            // Discounts
            additional_discount_on: "Grand Total",
            additional_discount_percent: 0,
            additional_discount_amount: 0,
        };
    });

    useEffect(() => {
        if (!id) return;
        const fetchDeliveryNote = async () => {
            try {
                const token = localStorage.getItem("access_token") || localStorage.getItem("token");
                const headers = { "Content-Type": "application/json", "Authorization": `Bearer ${token}` };
                const response = await fetch(`${API_BASE_URL}/delivery-notes/${id}`, { headers });
                if (response.ok) {
                    const data = await response.json();
                    if (data.date) {
                        data.date = data.date.split('T')[0];
                    }
                    if (data.posting_time && typeof data.posting_time === 'string') {
                        const timePart = data.posting_time.includes('T') ? data.posting_time.split('T')[1] : data.posting_time;
                        data.posting_time = timePart.split('.')[0];
                    }

                    setFormData(data);
                    if (data.items) setItems(data.items);
                    if (data.sales_taxes) setSalesTaxes(data.sales_taxes);
                    if (data.sales_team) setSalesTeam(data.sales_team);
                    if (data.tc_details) setTcDetails(data.tc_details);
                    if (data.assigned_to) setAssignedTo(data.assigned_to);
                    if (data.tags) setTags(data.tags.split(",").map(t => t.trim()).filter(Boolean));

                    if (data.doc_status) setDocStatus(data.doc_status);

                    setDeliveryNoteId(data.id || data.name);
                    setIsSaved(true);

                    // Fetch Connections
                    try {
                        const token2 = localStorage.getItem("access_token") || localStorage.getItem("token");
                        const authHeaders = { "Content-Type": "application/json", "Authorization": `Bearer ${token2}` };
                        fetch(`${API_BASE_URL}/sales-invoices/count-by-delivery-note/${data.series || id}`, { headers: authHeaders })
                            .then(res => res.json())
                            .then(d => setSalesInvoiceCount(d.count || 0))
                            .catch(() => setSalesInvoiceCount(0));
                        fetch(`${API_BASE_URL}/sales-orders/count-by-delivery-note/${data.series || id}`, { headers: authHeaders })
                            .then(res => res.json())
                            .then(d => setSalesOrderCount(d.count || 0))
                            .catch(() => setSalesOrderCount(0));
                        fetch(`${API_BASE_URL}/delivery-notes/count-returns/${id}`, { headers: authHeaders })
                            .then(res => res.json())
                            .then(d => setSalesReturnCount(d.count || 0))
                            .catch(() => setSalesReturnCount(0));
                        fetch(`${API_BASE_URL}/delivery-trips/count-by-delivery-note/${data.series || id}`, { headers: authHeaders })
                            .then(res => res.json())
                            .then(d => setDeliveryTripCount(d.count || 0))
                            .catch(() => setDeliveryTripCount(0));
                    } catch (e) {
                        console.error("Error fetching connections counts:", e);
                    }
                    setIsDirty(false);
                } else {
                    console.error("Failed to fetch delivery note details");
                }
            } catch (err) {
                console.error(err);
            }
        };
        fetchDeliveryNote();
    }, [id]);


    const [items, setItems] = useState(() => {
        let initialItems = [{ id: Date.now(), item_code: "", qty: 0, rate: 0, amount: 0, serial_batch_bundle: "" }];
        const saved = sessionStorage.getItem(`dnDetailsItemsData_${id}`);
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
                }
            } catch (err) { }
            sessionStorage.removeItem('itemTableCreatedItem');
            sessionStorage.removeItem('itemTableRowIndex');
        }
        return initialItems;
    });

    const [sales_taxes, setSalesTaxes] = useState(() => {
        const saved = sessionStorage.getItem(`dnDetailsSalesTaxesData_${id}`);
        if (saved) return JSON.parse(saved);
        return [{ id: Date.now(), type: "", account_head: "", tax_rate: 0, amount: 0, total: 0 }];
    });

    useEffect(() => {
        if (!id) return;
        sessionStorage.setItem(`dnDetailsFormData_${id}`, JSON.stringify(formData));
        sessionStorage.setItem(`dnDetailsItemsData_${id}`, JSON.stringify(items));
        sessionStorage.setItem(`dnDetailsSalesTaxesData_${id}`, JSON.stringify(sales_taxes));
    }, [formData, items, sales_taxes, id]);

    useEffect(() => {
        const clearData = () => {
            if (!id) return;
            sessionStorage.removeItem(`dnDetailsFormData_${id}`);
            sessionStorage.removeItem(`dnDetailsItemsData_${id}`);
            sessionStorage.removeItem(`dnDetailsSalesTaxesData_${id}`);
        };
        window.addEventListener('beforeunload', clearData);
        return () => window.removeEventListener('beforeunload', clearData);
    }, [id]);

    // Handle restoring newly created item (like in Opportunity)
    useEffect(() => {
        const createdItemStr = sessionStorage.getItem('itemTableCreatedItem');
        const rowIndexStr = sessionStorage.getItem('itemTableRowIndex');
        if (createdItemStr && rowIndexStr !== null) {
            try {
                const createdItem = JSON.parse(createdItemStr);
                const rowIndex = parseInt(rowIndexStr, 10);

                setItems(prevItems => {
                    const newItems = [...prevItems];
                    if (rowIndex >= 0 && rowIndex < newItems.length) {
                        newItems[rowIndex] = {
                            ...newItems[rowIndex],
                            item_code: createdItem.item_code || createdItem.id || "",
                            item_name: createdItem.item_name || createdItem.name || "",
                            description: createdItem.description || "",
                            item_group: createdItem.item_group || "",
                            qty: 0, // Keep 0 so user can type
                            rate: createdItem.selling_price || 0,
                            amount: 0,
                            total: 0
                        };
                    }
                    return newItems;
                });
            } catch (err) { }
            sessionStorage.removeItem('itemTableCreatedItem');
            sessionStorage.removeItem('itemTableRowIndex');
        }
    }, []);

    // Connections State
    const [isSidebarConnectionsOpen, setIsSidebarConnectionsOpen] = useState(false);
    const [salesInvoiceCount, setSalesInvoiceCount] = useState(0);
    const [salesOrderCount, setSalesOrderCount] = useState(0);
    const [salesReturnCount, setSalesReturnCount] = useState(0);
    const [deliveryTripCount, setDeliveryTripCount] = useState(0);

    // Dynamic Address & Contact States
    const [addresses, setAddresses] = useState([]);
    const [addressSearchQuery, setAddressSearchQuery] = useState('');
    const [showAddressDropdown, setShowAddressDropdown] = useState(false);
    const [addressOptions, setAddressOptions] = useState([]);
    const [addressLoading, setAddressLoading] = useState(false);

    const [territories, setTerritories] = useState([]);

    // Terms States
    const [termsList, setTermsList] = useState([]);
    const [tcDetails, setTcDetails] = useState("");

    // More Info States
    const [salesTeam, setSalesTeam] = useState([]);
    const [letterHeads, setLetterHeads] = useState([]);
    const [isPrintSettingsOpen, setIsPrintSettingsOpen] = useState(true);

    // Missing Link Fields States
    const [customers, setCustomers] = useState([]);
    const [warehouses, setWarehouses] = useState([]);
    const [seriesOptions, setSeriesOptions] = useState([]);
    const [currencies, setCurrencies] = useState([]);
    const [priceLists, setPriceLists] = useState([]);
    const [paymentModes, setPaymentModes] = useState([]);
    const [taxCategories, setTaxCategories] = useState([]);
    const [salesTaxesTemplates, setSalesTaxesTemplates] = useState([]);
    const [costCenters, setCostCenters] = useState([]);
    const [projects, setProjects] = useState([]);
    const [accounts, setAccounts] = useState([]);
    const [availableItems, setAvailableItems] = useState([]);
    const [ownerOptions, setOwnerOptions] = useState([]);

    // Sidebar Feature States
    const [assignedTo, setAssignedTo] = useState("");
    const [assignedToName, setAssignedToName] = useState("");
    const [isOwnerAdvSearchOpen, setIsOwnerAdvSearchOpen] = useState(false);
    const [ownerAdvSearchTerm, setOwnerAdvSearchTerm] = useState("");
    const [pendingAttachments, setPendingAttachments] = useState([]);
    const [sidebarRefresh, setSidebarRefresh] = useState(0);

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

    const handlePendingFileUpload = (event) => {
        const files = event.target.files;
        if (files && files.length > 0) {
            setPendingAttachments(prev => [...prev, ...Array.from(files)]);
        }
    };

    const removePendingAttachment = (indexToRemove) => {
        setPendingAttachments(prev => prev.filter((_, index) => index !== indexToRemove));
    };

    const [isSaved, setIsSaved] = useState(false);
    const [isDirty, setIsDirty] = useState(false);
    const [deliveryNoteId, setDeliveryNoteId] = useState(id);
    const justSaved = useRef(false);

    const [docStatus, setDocStatus] = useState("Draft");
    const [isCreateDropdownOpen, setIsCreateDropdownOpen] = useState(false);
    const isReadOnly = docStatus === "Submitted" || docStatus === "Cancelled";

    useEffect(() => {
        if (justSaved.current) {
            justSaved.current = false;
            return;
        }
        if (isSaved) {
            setIsDirty(true);
        }
    }, [formData, items, sales_taxes, assignedTo, salesTeam]);

    // Auto-fetch addresses when customer is selected
    useEffect(() => {
        if (formData.customer) {
            const fetchLinkedAddresses = async () => {
                try {
                    const token = localStorage.getItem("access_token") || localStorage.getItem("token");

                    const selectedCustomerObj = customers.find(c => (c.customer_name || c.name || c.id) === formData.customer);
                    const customerIdToFetch = selectedCustomerObj ? selectedCustomerObj.id : formData.customer;

                    // Set price_list from customer if not already set
                    if (selectedCustomerObj && selectedCustomerObj.price_list) {
                        setFormData(prev => ({
                            ...prev,
                            price_list: prev.price_list || selectedCustomerObj.price_list
                        }));
                    }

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
                                    // Normally we would filter by Delivery Note link_doctype but falling back to checking if they match formData
                                    soMapped = allAddrs.filter(a => a.address_title === formData.customer_address || a.address_title === formData.shipping_address_name || a.id === formData.customer_address || a.id === formData.shipping_address_name);

                                    soMapped = soMapped.map(a => ({
                                        id: a.id,
                                        address_id: a.id,
                                        address_title: a.address_title || '',
                                        address_type: a.address_type || 'Billing',
                                        city: a.city || '',
                                        state: a.state || '',
                                        country: a.country || 'India',
                                        address_line1: a.street || a.building_name || '',
                                        address_line2: a.area || '',
                                        is_primary_address: (a.address_title === formData.customer_address || a.id === formData.customer_address),
                                        is_shipping_address: (a.address_title === formData.shipping_address_name || a.id === formData.shipping_address_name)
                                    }));
                                }
                            }

                            setAddresses(prev => {
                                const combined = [...mapped];
                                soMapped.forEach(soAddr => {
                                    if (!combined.find(c => c.id === soAddr.id || c.address_title === soAddr.address_title)) {
                                        combined.push(soAddr);
                                    } else {
                                        // Update is_primary/is_shipping flags based on saved data
                                        const existing = combined.find(c => c.id === soAddr.id || c.address_title === soAddr.address_title);
                                        if (existing) {
                                            existing.is_primary_address = existing.is_primary_address || soAddr.is_primary_address;
                                            existing.is_shipping_address = existing.is_shipping_address || soAddr.is_shipping_address;
                                        }
                                    }
                                });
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
    }, [formData.customer, customers, id, formData.customer_address, formData.shipping_address_name]);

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

    useEffect(() => {
        const fetchAllData = async () => {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const headers = {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            };

            try {
                fetch(`${API_BASE_URL}/territories`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        if (Array.isArray(data)) setTerritories(data);
                        else if (data && Array.isArray(data.data)) setTerritories(data.data);
                        else setTerritories([]);
                    })
                    .catch(err => console.error("Error fetching territories:", err));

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

                fetch(`${API_BASE_URL}/terms`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        if (Array.isArray(data)) setTermsList(data);
                        else if (data && Array.isArray(data.data)) setTermsList(data.data);
                        else setTermsList([]);
                    })
                    .catch(err => console.error("Error fetching terms:", err));

                fetch(`${API_BASE_URL}/cost-centers?t=${new Date().getTime()}`, { method: "GET", headers })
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

                fetch(`${API_BASE_URL}/accounts`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        if (Array.isArray(data)) setAccounts(data);
                        else if (data && Array.isArray(data.data)) setAccounts(data.data);
                        else setAccounts([]);
                    })
                    .catch(err => console.error("Error fetching accounts:", err));

                fetch(`${API_BASE_URL}/items`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        if (Array.isArray(data)) setAvailableItems(data);
                        else if (data && Array.isArray(data.data)) setAvailableItems(data.data);
                        else setAvailableItems([]);
                    })
                    .catch(err => console.error("Error fetching items:", err));

                fetch(`${API_BASE_URL}/warehouses`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => setWarehouses(data))
                    .catch(err => console.error("Error fetching warehouses:", err));



                fetch(`${API_BASE_URL}/customers`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        setCustomers(data);
                        if (location.state?.newlyCreatedCustomer || location.state?.newCustomer) {
                            setFormData(prev => ({ ...prev, customer: location.state.newlyCreatedCustomer || location.state.newCustomer }));
                            window.history.replaceState({}, document.title);
                        }
                    })
                    .catch(err => console.error("Error fetching customers:", err));

                fetch(`${API_BASE_URL}/naming-series-setup/Delivery Note`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : {})
                    .then(data => {
                        if (data && data.series_list) {
                            const seriesArray = data.series_list.split('\\n').map(s => s.trim()).filter(s => s);
                            setSeriesOptions(seriesArray);
                            setFormData(prev => ({ ...prev, series: prev.series || seriesArray[0] || "" }));
                        } else {
                            setSeriesOptions([]);
                        }
                    })
                    .catch(err => console.error("Error fetching series:", err));

                fetch(`${API_BASE_URL}/currencies?t=${new Date().getTime()}`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => setCurrencies(data))
                    .catch(err => console.error("Error fetching currencies:", err));

                fetch(`${API_BASE_URL}/price-lists`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => setPriceLists(data))
                    .catch(err => console.error("Error fetching price lists:", err));

                fetch(`${API_BASE_URL}/mode-of-payment`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => setPaymentModes(data))
                    .catch(err => console.error("Error fetching payment modes:", err));

                fetch(`${API_BASE_URL}/tax-categories`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => setTaxCategories(data))
                    .catch(err => console.error("Error fetching tax categories:", err));

                fetch(`${API_BASE_URL}/sales-taxes-templates`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => setSalesTaxesTemplates(data))
                    .catch(err => console.error("Error fetching tax templates:", err));

            } catch (err) {
                console.error("Network error while fetching API data:", err);
            }
        };

        fetchAllData().then(() => {
            const updates = {};
            if (location.state?.newCostCenter) updates.cost_center = location.state.newCostCenter;
            if (location.state?.newProject || sessionStorage.getItem('newlyCreatedProject')) {
                updates.project = location.state?.newProject || sessionStorage.getItem('newlyCreatedProject');
                sessionStorage.removeItem('newlyCreatedProject');
            }
            if (sessionStorage.getItem('newlyCreatedWarehouse')) {
                updates.set_source_warehouse = sessionStorage.getItem('newlyCreatedWarehouse');
                sessionStorage.removeItem('newlyCreatedWarehouse');
            }
            if (sessionStorage.getItem('newlyCreatedTaxCategory')) {
                updates.tax_category = sessionStorage.getItem('newlyCreatedTaxCategory');
                sessionStorage.removeItem('newlyCreatedTaxCategory');
            }
            if (sessionStorage.getItem('newlyCreatedSalesTaxesTemplate')) {
                updates.sales_taxes_template = sessionStorage.getItem('newlyCreatedSalesTaxesTemplate');
                sessionStorage.removeItem('newlyCreatedSalesTaxesTemplate');
            }
            if (sessionStorage.getItem('newlyCreatedPriceList')) {
                updates.price_list = sessionStorage.getItem('newlyCreatedPriceList');
                sessionStorage.removeItem('newlyCreatedPriceList');
            }

            if (Object.keys(updates).length > 0) {
                setFormData(prev => ({ ...prev, ...updates }));
            }
        });
    }, []);

    // Handlers


    // Collapsible States
    const [isAccountingOpen, setIsAccountingOpen] = useState(true);
    const [isCurrencyOpen, setIsCurrencyOpen] = useState(true);
    const [isDiscountOpen, setIsDiscountOpen] = useState(true);

    // Calculation Effect
    const fetchExchangeRate = async (targetCurrency) => {
        if (!targetCurrency) return;
        const targetCode = typeof targetCurrency === 'string' ? targetCurrency.trim().substring(0, 3) : '';
        const baseCompanyCurrency = companyCurrency ? companyCurrency.trim().substring(0, 3) : '';
        if (!targetCode || !baseCompanyCurrency) return;

        if (targetCode === baseCompanyCurrency) {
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

    React.useEffect(() => {
        if (formData.currency && companyCurrency && !formData.base_currency) {
            fetchExchangeRate(formData.currency);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [formData.currency, companyCurrency, formData.base_currency]);

    useEffect(() => {
        let tQty = 0;
        let tSubtotal = 0;
        items.forEach(i => {
            tQty += Number(i.qty || 0);
            tSubtotal += Number(i.amount || 0);
        });

        let tTaxes = 0;
        sales_taxes.forEach(t => {
            tTaxes += Number(t.amount || 0);
        });

        let netBeforeDiscount = tSubtotal + tTaxes;
        let discount = formData.additional_discount_amount;

        if (formData.additional_discount_percent > 0) {
            let base = formData.additional_discount_on === "Net Total" ? (tSubtotal + tTaxes) : netBeforeDiscount;
            discount = (base * formData.additional_discount_percent) / 100;
        }

        let grandTotal = netBeforeDiscount - discount;

        setFormData(prev => {
            const newBaseAmount = grandTotal * (Number(prev.exchange_rate) || 1);
            if (
                Number(prev.total_quantity) === tQty &&
                Number(prev.subtotal) === tSubtotal &&
                Number(prev.total_taxes) === tTaxes &&
                Number(prev.grand_total) === grandTotal &&
                Number(prev.additional_discount_amount) === discount &&
                Number(prev.base_amount) === newBaseAmount
            ) {
                return prev;
            }
            return {
                ...prev,
                total_quantity: tQty,
                subtotal: tSubtotal,
                total_taxes: tTaxes,
                grand_total: grandTotal,
                additional_discount_amount: discount,
                base_amount: newBaseAmount.toFixed(2)
            };
        });
    }, [items, sales_taxes, formData.additional_discount_percent, formData.additional_discount_on, formData.exchange_rate]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        if (name === "currency" && value) {
            fetchExchangeRate(value);
        }
        setFormData(prev => {
            const newData = { ...prev, [name]: type === 'checkbox' ? checked : value };
            if (name === "customer" && value) {
                const foundCustomer = customers.find(c => c.customer_name === value || c.name === value || c.id === value);
                if (foundCustomer && foundCustomer.price_list) {
                    newData.price_list = foundCustomer.price_list;
                }
            }
            return newData;
        });
        setIsDirty(true);
    };

    const launchItemCreationForm = (rowIndex) => {
        sessionStorage.setItem('itemTableRowIndex', rowIndex);
        sessionStorage.setItem(`dnDetailsFormData_${id}`, JSON.stringify(formData));
        sessionStorage.setItem(`dnDetailsItemsData_${id}`, JSON.stringify(items));
        sessionStorage.setItem(`dnDetailsSalesTaxesData_${id}`, JSON.stringify(sales_taxes));
        sessionStorage.setItem('itemTableReturnUrl', window.location.pathname + window.location.search);
        navigate('/create-item');
    };


    const handleItemChange = (id, field, value) => {
        setItems(prev => prev.map(item => {
            if (item.id !== id) return item;
            const updated = { ...item, [field]: value };
            if (field === "qty" || field === "rate") {
                updated.amount = Number(updated.qty || 0) * Number(updated.rate || 0);
            }
            return updated;
        }));
    };

    const handleTableChange = (setter, id, field, value) => {
        setter(prev => prev.map(row => (row.id === id ? { ...row, [field]: value } : row)));
    };

    const handleAddRow = (setter, emptyRow) => setter(prev => [...prev, emptyRow]);
    const handleRemoveRow = (setter, id) => setter(prev => prev.filter(row => row.id !== id));

    const navLinks = [
        { key: "details", label: "Details" },
        { key: "Address & Contact", label: "Address & Contact" },
        { key: "terms", label: "Terms" },
        { key: "More Info", label: "More Info" }
    ];

    const css = `
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700;800&family=DM+Sans:wght@400;500;600;700&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    .dn-shell { background: #f4f5fa; min-height: 100vh; display: flex; flex-direction: column; font-family: 'DM Sans', sans-serif; }
    
    .dn-topbar { height: 58px; padding: 0 24px; border-bottom: 1px solid #e2e8f0; background: #ffffff; display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; z-index: 20; }
    .dn-topbar-left { display: flex; align-items: center; gap: 12px; }
    .dn-topbar-icon { width: 32px; height: 32px; border-radius: 8px; background: linear-gradient(135deg, #0e8a66, #0a6b50); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .dn-topbar-title { font-family: 'Sora', sans-serif; font-size: 15px; font-weight: 600; color: #1c1b2e; }
    .dn-topbar-sub { font-size: 12px; color: #9b98b8; font-weight: 400; margin-left: 6px; }
    .dn-topbar-right { display: flex; align-items: center; gap: 10px; }
    
    .dn-btn { height: 36px; padding: 0 18px; border-radius: 7px; font-size: 13.5px; font-weight: 600; cursor: pointer; font-family: 'DM Sans', sans-serif; transition: all 0.18s; border: none; display: flex; align-items: center; gap: 7px; outline: none; }
    .dn-btn-secondary { background: #ffffff; border: 1px solid #cbd5e1; color: #475569; }
    .dn-btn-secondary:hover { background: #f8fafc; border-color: #94a3b8; }
    .dn-btn-primary { background: #099268; color: #ffffff; border: 1px solid transparent; }
    .dn-btn-primary:hover { background: #087f5b; }
    .dn-btn-icon { width: 36px; height: 36px; padding: 0; border-radius: 7px; background: #ffffff; border: 1px solid #e2e8f0; color: #64748b; font-size: 17px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.18s; }
    .dn-btn-icon:hover { background: #f8fafc; color: #1e293b; }
    
    .dn-body { flex: 1; display: flex; overflow: hidden; }
    
    .dn-sidebar { width: 260px; flex-shrink: 0; background: #fcfdfe; border-right: 1px solid #e2e8f0; display: flex; flex-direction: column; overflow-y: auto; padding-bottom: 24px; }
    .dn-sidebar::-webkit-scrollbar { width: 4px; }
    .dn-sidebar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 4px; }
    
    .dn-avatar-block { padding: 40px 20px 20px; display: flex; justify-content: center; align-items: center; }
    .dn-avatar-box { width: 140px; height: 140px; background: #dce4ed; border-radius: 28px; display: flex; flex-direction: column; align-items: center; justify-content: center; box-shadow: 0 4px 20px rgba(0,0,0,0.03); }
    .dn-avatar-initials { font-family: 'Sora', sans-serif; font-size: 38px; font-weight: 800; color: #576880; line-height: 1; margin-bottom: 8px; letter-spacing: -1px; }
    .dn-avatar-name { font-size: 14px; font-weight: 500; color: #576880; text-transform: lowercase; }
    
    .dn-nav { padding: 0 20px 30px; display: flex; flex-direction: column; gap: 10px; }
    .dn-nav-link { display: flex; align-items: center; padding: 12px 16px; border-radius: 10px; font-size: 14.5px; font-weight: 500; color: #76879e; cursor: pointer; transition: all 0.2s; border: none; background: transparent; text-align: left; }
    .dn-nav-link:hover { color: #2e3a4f; background: #f1f5f9; }
    .dn-nav-link.active { background: #e8f7ee; color: #159a68; font-weight: 600; }
    
    .dn-meta-divider { height: 1px; background: #e2e8f0; margin: 0 20px 24px; }
    .dn-meta-list { display: flex; flex-direction: column; gap: 16px; padding: 0 20px 30px; }
    .dn-meta-item { display: flex; align-items: center; justify-content: space-between; }
    .dn-meta-item-left { display: flex; align-items: center; gap: 10px; font-size: 14px; font-weight: 500; color: #334155; }
    .dn-meta-icon { display: flex; align-items: center; justify-content: center; width: 24px; height: 24px; color: #64748b; }
    .dn-meta-icon svg { width: 16px; height: 16px; }
    .dn-meta-add { width: 22px; height: 22px; border-radius: 6px; background: #f1f5f9; border: none; color: #64748b; font-size: 14px; display: flex; align-items: center; justify-content: center; cursor: pointer; transition: all 0.2s; }
    .dn-meta-add:hover { background: #e2e8f0; color: #0f172a; }
    
    .dn-main { flex: 1; overflow-y: auto; padding: 28px 32px 40px; background: #f4f5fa; }
    .dn-main::-webkit-scrollbar { width: 6px; }
    .dn-main::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
    
    .dn-card { background: #ffffff; border: 1px solid #e9ecf2; border-radius: 12px; padding: 24px; box-shadow: 0 2px 8px rgba(15,14,30,0.03); margin-bottom: 20px; }
    .dn-card-header { display: flex; align-items: center; gap: 12px; margin-bottom: 22px; padding-bottom: 14px; border-bottom: 1px solid #f1f5f9; cursor: pointer; }
    .dn-card-title { font-family: 'Sora', sans-serif; font-size: 14.5px; font-weight: 700; color: #0f172a; flex: 1; }
    .dn-section-badge { background: #099268; color: #fff; width: 24px; height: 24px; border-radius: 50%; font-size: 12px; font-weight: 700; font-family: 'Sora', sans-serif; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    
    .dn-two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 16px 20px; }
    .dn-span2 { grid-column: span 2; }
    .dn-fg { display: flex; flex-direction: column; gap: 6px; }
    .dn-label { font-size: 11px; font-weight: 700; color: #475569; text-transform: uppercase; letter-spacing: 0.5px; }
    .dn-star { color: #ef4444; }
    
    .dn-input, .dn-select { height: 38px; padding: 0 11px; border: 1px solid #cbd5e1; border-radius: 7px; font-size: 13.5px; font-family: 'DM Sans', sans-serif; color: #1e293b; background: #ffffff; outline: none; width: 100%; transition: border-color 0.15s, box-shadow 0.15s; }
    .dn-input:focus, .dn-select:focus { border-color: #099268; box-shadow: 0 0 0 3px rgba(9,146,104,0.08); }
    .dn-input.ro { background: #f8fafc; cursor: not-allowed; color: #64748b; }
    
    .dn-table-wrap { border: 1px solid #e2e8f0; border-radius: 8px; overflow-x: auto; }
    .dn-table { min-width: 820px; width: 100%; border-collapse: collapse; }
    .dn-table th { background: #f8fafc; padding: 10px 13px; font-size: 11.5px; font-weight: 600; color: #475569; border-bottom: 1px solid #e2e8f0; white-space: nowrap; text-align: left; }
    .dn-table td { padding: 7px 10px; border-bottom: 1px solid #f1f5f9; vertical-align: middle; }
    .dn-ti { width: 100%; min-width: 80px; height: 32px; padding: 0 9px; border: 1px solid transparent; border-radius: 6px; font-size: 13px; font-family: 'DM Sans', sans-serif; background: transparent; outline: none; color: #1e293b; transition: border-color 0.15s; }
    .dn-ti:hover, .dn-ti:focus { border-color: #cbd5e1; background: #ffffff; }
    .dn-ti.num { border: 1px solid #e2e8f0; text-align: right; background: #fafafa; }
    .ro-cell { display: flex; align-items: center; background: #f8fafc; border-radius: 6px; padding: 0 9px; height: 32px; color: #475569; font-size: 13px; justify-content: flex-end; }
    .del-btn { cursor: pointer; color: #cbd5e1; font-size: 15px; font-weight: 700; display: flex; align-items: center; justify-content: center; transition: color 0.15s; background: none; border: none; padding: 4px; border-radius: 4px; }
    .del-btn:hover { color: #ef4444; background: #fef2f2; }
    
    .dn-table-actions { display: flex; justify-content: space-between; align-items: center; margin-top: 14px; flex-wrap: wrap; gap: 10px; }
    .dn-btn-ghost { background: #ffffff; border: 1px solid #e2e8f0; color: #475569; padding: 5px 13px; border-radius: 6px; font-size: 12.5px; font-weight: 500; cursor: pointer; transition: all 0.15s; font-family: 'DM Sans', sans-serif; }
    .dn-btn-ghost:hover { background: #f8fafc; border-color: #94a3b8; }
    
    .dn-divider { border: 0; border-top: 1px solid #e9ecf2; margin: 20px 0; }
    .dn-itemfooter { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-top: 20px; }
    
    .dn-totals-panel { width: 100%; max-width: 440px; display: flex; flex-direction: column; gap: 12px; margin-left: auto; }
    .dn-sum-label { font-size: 12.5px; color: #64748b; font-weight: 500; margin-bottom: 4px; display: block; }
    .dn-sum-input { height: 38px; padding: 0 11px; border: 1px solid #e2e8f0; border-radius: 7px; font-size: 13.5px; font-family: 'DM Sans', sans-serif; color: #64748b; background: #f8fafc; width: 100%; outline: none; }
    .dn-sum-input.bold { font-weight: 700; color: #0f172a; font-size: 14.5px; }
    
    .dn-disc-card { border: 1px solid #e9ecf2; border-radius: 9px; padding: 18px 20px; background: #fafbfc; }
    .dn-disc-head { display: flex; align-items: center; gap: 7px; font-family: 'Sora', sans-serif; font-size: 13.5px; font-weight: 600; color: #1e293b; margin-bottom: 16px; }
    
    .dn-collapsible-icon { transition: transform 0.2s; color: #64748b; }
    .dn-collapsible-icon.open { transform: rotate(180deg); }

    input[type="time"] { position: relative; }
    input[type="time"]::-webkit-calendar-picker-indicator {
      background: transparent;
      bottom: 0;
      color: transparent;
      cursor: pointer;
      height: auto;
      left: 0;
      position: absolute;
      right: 0;
      top: 0;
      width: auto;
    }
    
    fieldset[disabled] {
      pointer-events: none;
      opacity: 0.8;
    }
  `;

    const getPayload = (statusOverride) => {
        const cleanData = { ...formData };

        // Remove read-only/backend fields that might cause 400 Bad Request
        const readOnlyFields = ['id', 'created_at', 'updated_at', 'owner', 'creation', 'modified', 'modified_by', 'docstatus'];
        for (let field of readOnlyFields) {
            delete cleanData[field];
        }

        // Ensure numeric fields are actually numbers
        const floatFields = ['total_quantity', 'subtotal', 'total_taxes', 'grand_total', 'additional_discount_percent', 'additional_discount_amount'];
        for (let field of floatFields) {
            cleanData[field] = (cleanData[field] === "" || cleanData[field] === null) ? 0.0 : (parseFloat(cleanData[field]) || 0.0);
        }

        // Ensure dates are not empty strings
        if (cleanData.date === "") cleanData.date = null;
        if (cleanData.posting_time === "") cleanData.posting_time = null;

        // Determine address logic dynamically
        const primaryAddr = addresses.find(a => a.is_primary_address) || addresses[0];
        const shippingAddr = addresses.find(a => a.is_shipping_address) || primaryAddr;
        const finalCustomerAddress = primaryAddr ? (primaryAddr.address_title || primaryAddr.id) : formData.customer_address;
        const finalShippingAddress = shippingAddr ? (shippingAddr.address_title || shippingAddr.id) : formData.shipping_address_name;
        const finalDispatchAddress = finalCustomerAddress; // Default to primary

        return {
            ...cleanData,
            customer_address: finalCustomerAddress,
            shipping_address_name: finalShippingAddress,
            dispatch_address_name: finalDispatchAddress,
            items: items.map(item => ({
                item_code: item.item_code,
                qty: parseFloat(item.qty) || 0,
                rate: parseFloat(item.rate) || 0,
                amount: parseFloat(item.amount) || 0,
                serial_batch_bundle: item.serial_batch_bundle || null
            })),
            sales_taxes: sales_taxes.map(tax => ({
                type: tax.type,
                account_head: tax.account_head,
                tax_rate: parseFloat(tax.tax_rate) || 0,
                amount: parseFloat(tax.amount) || 0,
                total: parseFloat(tax.total) || 0
            })),
            sales_team: salesTeam.map(member => ({
                sales_person: member.sales_person,
                allocated_percentage: parseFloat(member.allocated_percentage) || 0,
                allocated_amount: parseFloat(member.allocated_amount) || 0
            })),
            assigned_to: assignedTo,
            tags: tags.length > 0 ? tags.join(",") : null,
            doc_status: statusOverride || docStatus,
            tc_details: tcDetails,
            amended_from: cleanData.amended_from ? String(cleanData.amended_from) : null
        };
    };

    const handleSubmit = async (e) => {
        if (e) e.preventDefault();

        const requiredFields = [
            { field: 'series', name: 'Series' },
            { field: 'customer', name: 'Customer' },
            { field: 'date', name: 'Date' },
            { field: 'cost_center', name: 'Cost Center' },
            { field: 'currency', name: 'Currency' },
            { field: 'price_list', name: 'Price List' }
        ];

        for (const req of requiredFields) {
            if (!formData[req.field]) {
                alert(`Please fill in the required field: ${req.name}`);
                return;
            }
        }

        for (let i = 0; i < items.length; i++) {
            if (items[i].item_code) {
                const qty = Number(items[i].qty);
                if (!items[i].qty || qty === 0 || (!formData.is_return && qty < 0) || (formData.is_return && qty > 0)) {
                    alert(`Please enter a valid ${formData.is_return ? 'negative ' : ''}Quantity for Item ${i + 1} (${items[i].item_code})`);
                    return;
                }
            }
        }

        for (let i = 0; i < sales_taxes.length; i++) {
            if (!sales_taxes[i].type || !sales_taxes[i].account_head) {
                alert(`Please select both Type and Account Head for Tax Row ${i + 1}`);
                return;
            }
        }

        try {
            const payload = getPayload();
            const token = localStorage.getItem("token") || localStorage.getItem("access_token");
            const headers = { "Content-Type": "application/json", ...(token && { "Authorization": `Bearer ${token}` }) };

            if (!isSaved) {
                const response = await fetch(`${API_BASE_URL}/delivery-notes/`, {
                    method: "POST", headers, body: JSON.stringify(payload)
                });
                if (response.ok) {
                    const data = await response.json();
                    setDeliveryNoteId(data.id || data.name || data.delivery_note_id);
                    justSaved.current = true;
                    setIsSaved(true);
                    setIsDirty(false);
                    // alert("Delivery Note saved successfully!");
                } else {
                    const err = await response.json();
                    alert(`Failed to save: ${err.detail || JSON.stringify(err)}`);
                }
            } else if (isDirty) {
                const response = await fetch(`${API_BASE_URL}/delivery-notes/${deliveryNoteId}/`, {
                    method: "PUT", headers, body: JSON.stringify(payload)
                });
                if (response.ok) {
                    justSaved.current = true;
                    setIsDirty(false);
                    // alert("Delivery Note updated successfully!");
                    // Upload pending attachments
                    if (pendingAttachments.length > 0 && deliveryNoteId) {
                        const uploadToken = localStorage.getItem("access_token") || localStorage.getItem("token");
                        for (const file of pendingAttachments) {
                            const formDataUpload = new FormData();
                            formDataUpload.append("file", file);
                            await fetch(`${API_BASE_URL}/document-attachments/delivery-notes/${deliveryNoteId}`, {
                                method: "POST",
                                headers: { ...(uploadToken && { "Authorization": `Bearer ${uploadToken}` }) },
                                body: formDataUpload
                            });
                        }
                        setPendingAttachments([]);
                        setSidebarRefresh(prev => prev + 1);
                    }
                    // alert("Delivery Note updated successfully!");
                } else {
                    const errorText = await response.text();
                    try {
                        const errorData = JSON.parse(errorText);
                        alert(`Failed to update: ${errorData.detail || errorText}`);
                    } catch (e) {
                        alert(`Failed to update: ${errorText}`);
                    }
                }
            }
        } catch (error) {
            alert("Network error occurred while saving.");
        }
    };

    const handleSubmitDocument = async () => {

        const requiredFields = [
            { field: 'series', name: 'Series' },
            { field: 'customer', name: 'Customer' },
            { field: 'date', name: 'Date' },
            { field: 'cost_center', name: 'Cost Center' },
            { field: 'currency', name: 'Currency' },
            { field: 'price_list', name: 'Price List' }
        ];

        for (const req of requiredFields) {
            if (!formData[req.field]) {
                alert(`Please fill in the required field: ${req.name}`);
                return;
            }
        }

        for (let i = 0; i < items.length; i++) {
            if (items[i].item_code) {
                const qty = Number(items[i].qty);
                if (!items[i].qty || qty === 0 || (!formData.is_return && qty < 0) || (formData.is_return && qty > 0)) {
                    alert(`Please enter a valid ${formData.is_return ? 'negative ' : ''}Quantity for Item ${i + 1} (${items[i].item_code})`);
                    return;
                }
            }
        }

        for (let i = 0; i < sales_taxes.length; i++) {
            if (!sales_taxes[i].type || !sales_taxes[i].account_head) {
                alert(`Please select both Type and Account Head for Tax Row ${i + 1}`);
                return;
            }
        }

        try {
            const payload = getPayload("Submitted");
            const token = localStorage.getItem("token") || localStorage.getItem("access_token");
            const headers = { "Content-Type": "application/json", ...(token && { "Authorization": `Bearer ${token}` }) };
            const res = await fetch(`${API_BASE_URL}/delivery-notes/${deliveryNoteId}/`, {
                method: "PUT", headers, body: JSON.stringify(payload)
            });
            if (res.ok) setDocStatus("Submitted");
            else alert("Failed to submit document");
        } catch (e) {
            alert("Error connecting to server");
        }
    };

    const handleCancelDocument = async () => {
        try {
            const payload = getPayload("Cancelled");
            const token = localStorage.getItem("token") || localStorage.getItem("access_token");
            const headers = { "Content-Type": "application/json", ...(token && { "Authorization": `Bearer ${token}` }) };
            const res = await fetch(`${API_BASE_URL}/delivery-notes/${deliveryNoteId}/`, {
                method: "PUT", headers, body: JSON.stringify(payload)
            });
            if (res.ok) setDocStatus("Cancelled");
            else alert("Failed to cancel document");
        } catch (e) {
            alert("Error connecting to server");
        }
    };

    const handleAmendDocument = async () => {
        if (!window.confirm("Are you sure you want to amend this delivery note? It will revert to a draft.")) return;
        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const res = await fetch(`${API_BASE_URL}/delivery-notes/${id}/amend`, {
                method: "POST",
                headers: { ...(token && { "Authorization": `Bearer ${token}` }) }
            });
            if (res.ok) {
                alert("Delivery note amended successfully.");
                setDocStatus("Draft");
                setIsDirty(true);
            } else {
                const errorData = await res.json();
                alert(`Failed to amend: ${errorData.detail || "Unknown error"}`);
            }
        } catch (e) {
            alert("Error connecting to server");
        }
    };

    return (
        <>
            <style>{css}</style>
            <div className="dn-shell">

                <div className="dn-topbar">
                    <div className="dn-topbar-left">

                        <span className="dn-topbar-title">
                            Edit Delivery Note #{id}
                            <span className="dn-topbar-sub">· Fill all required fields</span>
                        </span>
                    </div>
                    <div className="dn-topbar-right">
                        {docStatus !== "Submitted" && docStatus !== "Cancelled" && (
                            <button type="button" className="dn-btn dn-btn-secondary" onClick={() => navigate(-1)}>
                                Cancel
                            </button>
                        )}
                        {docStatus === "Draft" && !isSaved && (
                            <button type="button" className="dn-btn dn-btn-primary" onClick={handleSubmit}>
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}>
                                    <polyline points="20 6 9 17 4 12" />
                                </svg>
                                Save
                            </button>
                        )}

                        {docStatus === "Draft" && isSaved && (
                            <button type="button" className="dn-btn dn-btn-primary" onClick={handleSubmitDocument}>
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}>
                                    <polyline points="20 6 9 17 4 12" />
                                </svg>
                                Submit
                            </button>
                        )}

                        {docStatus === "Submitted" && (
                            <>
                                <div style={{ position: "relative" }}>
                                    <button
                                        type="button"
                                        className="dn-btn dn-btn-primary"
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
                                                onMouseDown={() => {
                                                    const returnItems = items.map(item => ({ ...item, qty: -Math.abs(item.qty || 0), amount: -Math.abs(item.amount || 0), total: -Math.abs(item.total || 0) }));
                                                    const returnTaxes = sales_taxes.map(tax => ({ ...tax, amount: -Math.abs(tax.amount || 0), total: -Math.abs(tax.total || 0) }));
                                                    navigate('/delivery-notes/new', { state: { sourceData: { ...formData, items: returnItems, sales_taxes: returnTaxes, sales_team: salesTeam, is_return: true, isFromDeliveryNote: true } } });
                                                }}
                                                style={{ padding: "10px 16px", fontSize: "14px", color: "#1e293b", cursor: "pointer", borderRadius: "8px 8px 0 0", borderBottom: "1px solid #f1f5f9" }}
                                                onMouseEnter={(e) => e.target.style.background = "#f8fafc"}
                                                onMouseLeave={(e) => e.target.style.background = "transparent"}
                                            >
                                                Sales Return
                                            </div>
                                            <div
                                                onMouseDown={() => navigate(`/sales-invoices/new?delivery_note_id=${formData.series || id}`, { state: { sourceData: { ...formData, items, sales_taxes, sales_team: salesTeam, isFromDeliveryNote: true } } })}
                                                style={{ padding: "10px 16px", fontSize: "14px", color: "#1e293b", cursor: "pointer", borderBottom: "1px solid #f1f5f9" }}
                                                onMouseEnter={(e) => e.target.style.background = "#f8fafc"}
                                                onMouseLeave={(e) => e.target.style.background = "transparent"}
                                            >
                                                Sales Invoice
                                            </div>
                                            <div
                                                onMouseDown={() => navigate('/delivery-trips/new', { state: { sourceData: { ...formData, items, isFromDeliveryNote: true, deliveryNoteId: id } } })}
                                                style={{ padding: "10px 16px", fontSize: "14px", color: "#1e293b", cursor: "pointer", borderRadius: "0 0 8px 8px" }}
                                                onMouseEnter={(e) => e.target.style.background = "#f8fafc"}
                                                onMouseLeave={(e) => e.target.style.background = "transparent"}
                                            >
                                                Delivery Trip
                                            </div>
                                        </div>
                                    )}
                                </div>
                                <button type="button" className="dn-btn dn-btn-primary" style={{ background: "#ef4444" }} onClick={handleCancelDocument}>
                                    Cancel Document
                                </button>
                            </>
                        )}

                        {docStatus === "Cancelled" && (
                            <button type="button" className="dn-btn dn-btn-primary" onClick={handleAmendDocument}>
                                Amend
                            </button>
                        )}

                        <button type="button" className="dn-btn-icon">⋮</button>

                    </div>
                </div>

                <div className="dn-body">
                    <aside className="dn-sidebar">
                        <div className="dn-avatar-block">
                            <div className="dn-avatar-box">
                                <div className="dn-avatar-initials">{formData.customer ? formData.customer.charAt(0).toUpperCase() : "DN"}</div>
                                <div className="dn-avatar-name">{formData.customer || "Delivery Note"}</div>
                            </div>
                        </div>

                        <div className="dn-nav">
                            {navLinks.map(link => (
                                <button
                                    key={link.key}
                                    className={`dn-nav-link${activeSection === link.key ? " active" : ""}`}
                                    onClick={() => setActiveSection(link.key)}
                                >
                                    {link.label}
                                </button>
                            ))}
                            {/* 👇 Connections (Dropdown in Sidebar) 👇 */}
                            <div style={{ display: "flex", flexDirection: "column", marginTop: "4px" }}>
                                <button
                                    type="button"
                                    className="dn-nav-link"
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
                                            <span onClick={() => { navigate(`/sales-invoices?delivery_note_id=${formData.series || id}`); }} style={{ fontSize: "13px", color: "#475569", flex: 1, fontWeight: 500 }}>Sales Invoice</span>
                                            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                                <span style={{ fontSize: "11px", fontWeight: 600, color: "#4361ee", background: "#e0e7ff", padding: "2px 6px", borderRadius: "10px" }}>{salesInvoiceCount}</span>
                                                <button type="button" onClick={(e) => {
                                                    e.stopPropagation();
                                                    navigate(`/sales-invoices/new?delivery_note_id=${formData.series || id}`, { state: { sourceData: { ...formData, items, sales_taxes, sales_team: salesTeam } } });
                                                }} style={{ background: "none", border: "none", color: "#64748b", cursor: "pointer", display: "flex", alignItems: "center" }}><Plus size={14} /></button>
                                            </div>
                                        </div>

                                        {/* Sales Order
                                        <div
                                            style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 12px", borderRadius: "6px", cursor: "pointer", transition: "0.2s" }}
                                            onMouseEnter={e => e.currentTarget.style.background = "#f1f5f9"}
                                            onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                                        >
                                            <span onClick={() => { navigate(`/sales-orders?delivery_note_id=${formData.series || id}`); }} style={{ fontSize: "13px", color: "#475569", flex: 1, fontWeight: 500 }}>Sales Order</span>
                                            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                                <span style={{ fontSize: "11px", fontWeight: 600, color: "#4361ee", background: "#e0e7ff", padding: "2px 6px", borderRadius: "10px" }}>{salesOrderCount}</span>
                                            </div>
                                        </div>
                                        */}

                                        {/* Sales Return
                                        <div
                                            style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 12px", borderRadius: "6px", cursor: "pointer", transition: "0.2s" }}
                                            onMouseEnter={e => e.currentTarget.style.background = "#f1f5f9"}
                                            onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                                        >
                                            <span onClick={() => { navigate(`/delivery-notes?return_against=${id}`); }} style={{ fontSize: "13px", color: "#475569", flex: 1, fontWeight: 500 }}>Sales Return</span>
                                            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                                <span style={{ fontSize: "11px", fontWeight: 600, color: "#4361ee", background: "#e0e7ff", padding: "2px 6px", borderRadius: "10px" }}>{salesReturnCount}</span>
                                                <button type="button" onClick={(e) => {
                                                    e.stopPropagation();
                                                    const returnItems = items.map(item => ({ ...item, qty: -Math.abs(item.qty || 0), amount: -Math.abs(item.amount || 0), total: -Math.abs(item.total || 0) }));
                                                    const returnTaxes = sales_taxes.map(tax => ({ ...tax, amount: -Math.abs(tax.amount || 0), total: -Math.abs(tax.total || 0) }));
                                                    navigate('/delivery-notes/new', { state: { sourceData: { ...formData, items: returnItems, sales_taxes: returnTaxes, sales_team: salesTeam, is_return: true, isFromDeliveryNote: true, return_against: id } } });
                                                }} style={{ background: "none", border: "none", color: "#64748b", cursor: "pointer", display: "flex", alignItems: "center" }}><Plus size={14} /></button>
                                            </div>
                                        </div>
                                        */}

                                        {/* Delivery Trip */}
                                        <div
                                            style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 12px", borderRadius: "6px", cursor: "pointer", transition: "0.2s" }}
                                            onMouseEnter={e => e.currentTarget.style.background = "#f1f5f9"}
                                            onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                                        >
                                            <span onClick={() => { navigate(`/delivery-trips?delivery_note_id=${id}`); }} style={{ fontSize: "13px", color: "#475569", flex: 1, fontWeight: 500 }}>Delivery Trip</span>
                                            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                                <span style={{ fontSize: "11px", fontWeight: 600, color: "#4361ee", background: "#e0e7ff", padding: "2px 6px", borderRadius: "10px" }}>{deliveryTripCount}</span>
                                                <button type="button" onClick={(e) => {
                                                    e.stopPropagation();
                                                    navigate('/delivery-trips/new', { state: { sourceData: { ...formData, items, isFromDeliveryNote: true, deliveryNoteId: id } } });
                                                }} style={{ background: "none", border: "none", color: "#64748b", cursor: "pointer", display: "flex", alignItems: "center" }}><Plus size={14} /></button>
                                            </div>
                                        </div>

                                    </div>
                                )}
                            </div>

                        </div>

                        <div className="dn-meta-divider" />
                        <input
                            type="file"
                            id="dn-attachment-upload"
                            multiple
                            style={{ display: 'none' }}
                            onChange={handlePendingFileUpload}
                        />

                        <div className="dn-meta-list" style={{ padding: '16px' }}>
                            <RecordSidebar
                                doctype="delivery-notes"
                                docId={id}
                                assignedTo={assignedTo || ""}
                                onAssignedTo={(email) => setAssignedTo(email)}
                                ownerOptions={ownerOptions}
                                tags={Array.isArray(tags) ? tags.join(", ") : ""}
                                onTagsChange={(newTags) => {
                                    setTags(newTags.split(",").map(t => t.trim()).filter(Boolean));
                                }}
                                pendingAttachments={pendingAttachments}
                                onAddPendingAttachment={(file) => setPendingAttachments(prev => [...prev, file])}
                                onRemovePendingAttachment={(idx) => setPendingAttachments(prev => prev.filter((_, i) => i !== idx))}
                                refreshTrigger={sidebarRefresh}
                            />
                        </div>
                    </aside>

                    <main className="dn-main">
                        <fieldset disabled={isReadOnly} style={{ border: 'none', padding: 0, margin: 0 }}>
                            {activeSection === "details" && (
                                <>
                                    {/* 1. Details Section */}
                                    <div className="dn-card">
                                        <div className="dn-card-header">
                                            <div className="dn-section-badge">1</div>
                                            <span className="dn-card-title">Details</span>
                                        </div>
                                        <div className="dn-two-col">
                                            <div className="dn-fg">
                                                <label className="dn-label">Series <span className="dn-star">*</span></label>
                                                <ClickToCopy text={formData.series} disabled={isReadOnly}>
                                                    <select className="dn-select" name="series" value={formData.series} onChange={handleChange}>
                                                        {formData.series && !seriesOptions.includes(formData.series) && (
                                                            <option value={formData.series}>{formData.series}</option>
                                                        )}
                                                        {seriesOptions.map((s, idx) => (
                                                            <option key={idx} value={s}>{s}</option>
                                                        ))}
                                                    </select>
                                                </ClickToCopy>
                                            </div>
                                            <div className="dn-fg">
                                                <label className="dn-label">Date <span className="dn-star">*</span></label>
                                                <ClickToCopy text={formData.date} disabled={isReadOnly}>
                                                    <style>{`.hide-date-icon::-webkit-calendar-picker-indicator { display: none; }`}</style>
                                                    <input type="date" className="dn-input hide-date-icon" name="date" value={formData.date} onChange={handleChange} readOnly={!formData.edit_posting_date} style={!formData.edit_posting_date ? { background: "#f1f5f9", cursor: "not-allowed", color: "#475569" } : { cursor: "pointer" }} onClick={(e) => { if (formData.edit_posting_date && e.target.showPicker) e.target.showPicker(); }} />
                                                </ClickToCopy>
                                            </div>

                                            <div className="dn-fg">
                                                <label className="dn-label">Customer <span className="dn-star">*</span></label>
                                                <ClickToCopy text={formData.customer} disabled={isReadOnly}>
                                                    <SearchableSelect
                                                        value={formData.customer}
                                                        onChange={(val) => handleChange({ target: { name: "customer", value: val } })}
                                                        options={customers.map(c => ({ value: c.customer_name || c.name || c.id, label: c.customer_name || c.name }))}
                                                        placeholder="Select a customer..."
                                                        isReadOnly={isReadOnly}
                                                        onCreateNew={() => navigate("/create-customer", { state: { returnUrl: "/delivery-notes/new" } })}
                                                        createNewText="+ Create a new Customer"
                                                    />
                                                </ClickToCopy>
                                            </div>



                                            <div className="dn-fg">
                                                <label className="dn-label">Posting Time <span className="dn-star">*</span></label>
                                                <style>{`.hide-time-icon::-webkit-calendar-picker-indicator { display: none; }`}</style>
                                                <input className="dn-input hide-time-icon" type="time" step="1" name="posting_time" value={formData.posting_time} onChange={handleChange} readOnly={!formData.edit_posting_date} style={!formData.edit_posting_date ? { background: "#f1f5f9", cursor: "not-allowed", color: "#475569" } : { cursor: "pointer" }} onClick={(e) => { if (formData.edit_posting_date && e.target.showPicker) e.target.showPicker(); }} />
                                                <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    <input type="checkbox" id="edit_posting_date" name="edit_posting_date" checked={formData.edit_posting_date || false} onChange={handleChange} disabled={isReadOnly} />
                                                    <label htmlFor="edit_posting_date" style={{ fontSize: '13px', color: '#475569' }}>Edit Posting Date & Time</label>
                                                </div>
                                            </div>

                                            <div className="dn-fg">
                                                <div style={{ marginTop: 32, display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    <input type="checkbox" id="is_return" name="is_return" checked={formData.is_return || false} onChange={handleChange} disabled={isReadOnly} />
                                                    <label htmlFor="is_return" style={{ fontSize: '14px', color: '#1e293b', fontWeight: '500' }}>Is Return</label>
                                                </div>
                                            </div>

                                        </div>
                                    </div>

                                    {/* 2. Accounting Dimensions */}
                                    <div className="dn-card">
                                        <div className="dn-card-header" onClick={() => setIsAccountingOpen(!isAccountingOpen)}>
                                            <div className="dn-section-badge">2</div>
                                            <span className="dn-card-title">Accounting Dimensions</span>
                                            <svg className={`dn-collapsible-icon ${isAccountingOpen ? 'open' : ''}`} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                <polyline points="6 9 12 15 18 9"></polyline>
                                            </svg>
                                        </div>
                                        {isAccountingOpen && (
                                            <div className="dn-two-col">
                                                <div className="dn-fg">
                                                    <label className="dn-label">Cost Center <span className="dn-star">*</span></label>
                                                    <SearchableSelect
                                                        value={formData.cost_center}
                                                        onChange={(val) => handleChange({ target: { name: "cost_center", value: val } })}
                                                        options={costCenters.map(c => ({ value: c.cost_center_name || c.costCenterName || c.id, label: c.cost_center_name || c.costCenterName }))}
                                                        placeholder="Select Cost Center..."
                                                        isReadOnly={isReadOnly}
                                                        onCreateNew={() => navigate("/cost-centers/new", { state: { returnUrl: "/delivery-notes/new" } })}
                                                        createNewText="+ Create a new Cost Center"
                                                    />
                                                </div>
                                                <div className="dn-fg">
                                                    <label className="dn-label">Project</label>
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
                                            </div>
                                        )}
                                    </div>

                                    {/* 3. Currency and Price List */}
                                    <div className="dn-card">
                                        <div className="dn-card-header" onClick={() => setIsCurrencyOpen(!isCurrencyOpen)}>
                                            <div className="dn-section-badge">3</div>
                                            <span className="dn-card-title">Currency and Price List</span>
                                            <svg className={`dn-collapsible-icon ${isCurrencyOpen ? 'open' : ''}`} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                <polyline points="6 9 12 15 18 9"></polyline>
                                            </svg>
                                        </div>
                                        {isCurrencyOpen && (
                                            <div className="dn-two-col">
                                                <div className="dn-fg">
                                                    <label className="dn-label">Currency <span className="dn-star">*</span></label>
                                                    <SearchableSelect
                                                        options={currencies.map(c => ({ value: c.name || c.currency_name || c.id, label: c.name || c.currency_name || c.id || JSON.stringify(c) }))}
                                                        value={formData.currency}
                                                        onChange={(val) => handleChange({ target: { name: "currency", value: val } })}
                                                        placeholder="Select Currency..."
                                                        onCreateNew={() => navigate('/currencies/new', { state: { returnUrl: "/delivery-notes/new" } })}
                                                        createNewText="+ Create a new Currency"
                                                    />
                                                </div>
                                                {formData.currency && companyCurrency && formData.currency.trim().substring(0, 3) !== companyCurrency.trim().substring(0, 3) && (
                                                    <>
                                                        <div className="dn-fg">
                                                            <label className="dn-label">Exchange Rate</label>
                                                            <input
                                                                type="number"
                                                                className="dn-input"
                                                                name="exchange_rate"
                                                                value={formData.exchange_rate ?? ''}
                                                                onChange={handleChange}
                                                            />
                                                            <div style={{ fontSize: '12px', color: '#6c757d', marginTop: '4px' }}>
                                                                1 = {formData.currency || '[?]'} {companyCurrency || ''}
                                                            </div>
                                                        </div>
                                                        <div className="dn-fg">
                                                            <label className="dn-label">Base Currency</label>
                                                            <input
                                                                type="text"
                                                                className="dn-input bg-gray-50"
                                                                name="base_currency"
                                                                value={formData.base_currency || ''}
                                                                readOnly
                                                            />
                                                        </div>
                                                        <div className="dn-fg">
                                                            <label className="dn-label">Base Amount</label>
                                                            <input
                                                                type="number"
                                                                className="dn-input"
                                                                name="base_amount"
                                                                value={formData.base_amount ?? ''}
                                                                onChange={handleChange}
                                                            />
                                                        </div>
                                                    </>
                                                )}
                                                <div className="dn-fg">
                                                    <label className="dn-label">Price List <span className="dn-star">*</span></label>
                                                    <SearchableSelect
                                                        value={formData.price_list}
                                                        onChange={(val) => handleChange({ target: { name: "price_list", value: val } })}
                                                        options={priceLists.map(p => ({ value: p.name || p.price_list_name || p.id, label: p.name || p.price_list_name }))}
                                                        placeholder="Select Price List..."
                                                        isReadOnly={isReadOnly}
                                                        onCreateNew={() => navigate("/price-lists/new", { state: { returnUrl: "/delivery-notes/new" } })}
                                                        createNewText="+ Create a new Price List"
                                                    />
                                                </div>

                                            </div>
                                        )}
                                    </div>

                                    {/* 4. Items */}
                                    <div className="dn-card">
                                        <div className="dn-card-header">
                                            <div className="dn-section-badge">4</div>
                                            <span className="dn-card-title">Items</span>
                                        </div>

                                        <div className="dn-two-col" style={{ marginBottom: 16 }}>
                                            <div className="dn-fg">
                                                <label className="dn-label">Scan Barcode</label>
                                                <input type="text" className="dn-input" name="scan_barcode" value={formData.scan_barcode} onChange={handleChange} placeholder="Scan..." />
                                            </div>
                                            <div className="dn-fg">
                                                <label className="dn-label">Set Source Warehouse</label>
                                                <SearchableSelect
                                                    value={formData.set_source_warehouse || ""}
                                                    onChange={(val) => handleChange({ target: { name: "set_source_warehouse", value: val } })}
                                                    options={warehouses.map((wh) => ({ value: wh.warehouse_name || wh.name || wh.id, label: wh.warehouse_name || wh.name }))}
                                                    placeholder="Search Warehouse..."
                                                    isReadOnly={isReadOnly}
                                                    onCreateNew={() => {
                                                        sessionStorage.setItem('warehouseModalIsOpen', 'true');
                                                        navigate("/warehouses", { state: { returnUrl: location.pathname } });
                                                    }}
                                                    createNewText="+ Create a new Warehouse"
                                                />
                                            </div>
                                        </div>

                                        <div style={{ marginBottom: "24px" }}>
                                            <ItemTable items={items} setItems={setItems} currency={formData.currency || ""} isReadOnly={isReadOnly} onCreateNewItem={launchItemCreationForm} />
                                        </div>
                                    </div>

                                    {/* 5. Taxes and Charges */}
                                    <div className="dn-card">
                                        <div className="dn-card-header">
                                            <div className="dn-section-badge">5</div>
                                            <span className="dn-card-title">Taxes and Charges</span>
                                        </div>

                                        <div className="dn-two-col" style={{ marginBottom: 16 }}>
                                            <div className="dn-fg">
                                                <label className="dn-label">Tax Category</label>
                                                <SearchableSelect
                                                    value={formData.tax_category}
                                                    onChange={(val) => handleChange({ target: { name: "tax_category", value: val } })}
                                                    options={taxCategories.map(t => ({ value: t.title || t.name || t.tax_category_name || t.id, label: t.title || t.name || t.tax_category_name }))}
                                                    placeholder="Select Tax Category..."
                                                    isReadOnly={isReadOnly}
                                                    onCreateNew={() => navigate("/create-tax-category", { state: { returnUrl: "/delivery-notes/new" } })}
                                                    createNewText="+ Create a new Tax Category"
                                                />
                                            </div>
                                            <div className="dn-fg">
                                                <label className="dn-label">Sales Taxes and Charges Template</label>
                                                <SearchableSelect
                                                    value={formData.sales_taxes_template}
                                                    onChange={(val) => {
                                                        handleChange({ target: { name: "sales_taxes_template", value: val } });
                                                        if (val === "") {
                                                            setSalesTaxes([]);
                                                        } else {
                                                            fetchAndApplyTaxTemplate(val, salesTaxesTemplates, setSalesTaxes);
                                                        }
                                                    }}
                                                    options={salesTaxesTemplates.map(t => ({ value: t.title || t.name || t.id, label: t.title || t.name }))}
                                                    placeholder="Select Template..."
                                                    isReadOnly={isReadOnly}
                                                    onCreateNew={() => navigate("/sales-taxes-templates/new", { state: { returnUrl: "/delivery-notes/new" } })}
                                                    createNewText="+ Create a new Template"
                                                />
                                            </div>
                                        </div>

                                        <SalesTaxTable
                                            taxes={sales_taxes}
                                            setTaxes={setSalesTaxes}
                                            accounts={accounts}
                                            navigate={navigate}
                                            handleTableChange={handleTableChange}
                                            handleAddRow={handleAddRow}
                                            handleRemoveRow={handleRemoveRow}
                                            emptyTax={{ id: Date.now(), type: "", account_head: "", tax_rate: 0, amount: 0, total: 0 }}
                                            totalTaxes={formData.total_taxes}
                                            subtotal={formData.subtotal || 0}
                                            totalQuantity={formData.total_quantity || 0}
                                            isReadOnly={isReadOnly}
                                        />

                                        <hr className="dn-divider" />

                                        <div className="dn-totals-panel">
                                            <div>
                                                <span className="dn-sum-label">Total Taxes and Charges ({formData?.currency || ''})</span>
                                                <input className="dn-sum-input" value={`AED ${formData.total_taxes.toFixed(2)}`} readOnly />
                                            </div>
                                        </div>
                                    </div>

                                    {/* 6. Totals Section */}
                                    <div className="dn-card">
                                        <div className="dn-totals-panel">
                                            <div>
                                                <span className="dn-sum-label">Grand Total ({formData?.currency || ''})</span>
                                                <input className="dn-sum-input bold" value={`AED ${formData.grand_total.toFixed(2)}`} readOnly />
                                            </div>
                                        </div>
                                    </div>

                                    {/* 7. Additional Discount */}
                                    <div className="dn-card">
                                        <div className="dn-card-header" onClick={() => setIsDiscountOpen(!isDiscountOpen)}>
                                            <div className="dn-section-badge">7</div>
                                            <span className="dn-card-title">Additional Discount</span>
                                            <svg className={`dn-collapsible-icon ${isDiscountOpen ? 'open' : ''}`} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                <polyline points="6 9 12 15 18 9"></polyline>
                                            </svg>
                                        </div>
                                        {isDiscountOpen && (
                                            <div className="dn-disc-card">
                                                <div className="dn-disc-head">
                                                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#099268" strokeWidth="2">
                                                        <circle cx="12" cy="12" r="10" /><line x1="8" y1="12" x2="16" y2="12" />
                                                    </svg>
                                                    Additional Discount
                                                </div>
                                                <div className="dn-two-col">
                                                    <div className="dn-fg">
                                                        <label className="dn-label" style={{ textTransform: "none" }}>Apply Additional Discount On</label>
                                                        <select className="dn-select" name="additional_discount_on" value={formData.additional_discount_on} onChange={handleChange}>
                                                            <option value="Net Total">Net Total</option>
                                                            <option value="Grand Total">Grand Total</option>
                                                        </select>
                                                    </div>
                                                    <div className="dn-fg">
                                                        <label className="dn-label" style={{ textTransform: "none" }}>Additional Discount Percentage</label>
                                                        <input type="number" step="any" className="dn-input" name="additional_discount_percent" value={formData.additional_discount_percent} onChange={handleChange} />
                                                    </div>
                                                    <div className="dn-fg dn-span2">
                                                        <label className="dn-label" style={{ textTransform: "none" }}>Additional Discount Amount ({formData?.currency || ''})</label>
                                                        <input type="number" step="any" className="dn-input" name="additional_discount_amount" value={formData.additional_discount_amount} onChange={(e) => {
                                                            setFormData(prev => ({
                                                                ...prev,
                                                                additional_discount_amount: parseFloat(e.target.value) || 0,
                                                                additional_discount_percent: 0
                                                            }));
                                                        }} />
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                </>
                            )}

                            {/* ══ ADDRESS & CONTACT TAB ══ */}
                            {activeSection === "Address & Contact" && (
                                <div className="dn-card">
                                    <div className="dn-card-header">
                                        <div className="dn-section-badge">8</div>
                                        <span className="dn-card-title">Address</span>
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
                                            disabled={isReadOnly}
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
                                            No physical address nodes mapped to this delivery note yet. Use the search input box above to generate records layout.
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
                                                        {!isReadOnly && (
                                                            <button type="button" onClick={() => setAddresses(prev => prev.filter((_, i) => i !== idx))} className="btn-drop-card-cross" style={{ background: "none", border: "none", fontSize: "18px", color: "#94a3b8", cursor: "pointer", padding: "0 4px" }}>&times;</button>
                                                        )}
                                                    </div>
                                                    <div className="address-linked-summary-preview-card" style={{ padding: "16px" }}>
                                                        <p style={{ margin: "0 0 8px 0", fontSize: "13px", color: "#334155" }}><strong>Title Identifier:</strong> {addr.address_title}</p>
                                                        <p style={{ margin: "0 0 16px 0", fontSize: "13px", color: "#334155" }}><strong>Mapped Site Target Location:</strong> {addr.city} ({addr.country})</p>
                                                        <p style={{ margin: "0 0 16px 0", fontSize: "13px", color: "#334155" }}><strong>Address Link Usage Role Type:</strong> {addr.address_type || "Office"}</p>
                                                        <div className="check-box-selections-row mt-3" style={{ display: "flex", gap: "16px", marginTop: "12px" }}>
                                                            <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "13px", color: "#334155", cursor: isReadOnly ? "default" : "pointer" }}>
                                                                <input type="checkbox" checked={addr.is_primary_address || false} onChange={(e) => updateAddressField(idx, 'is_primary_address', e.target.checked)} disabled={isReadOnly} />
                                                                Primary Global Node
                                                            </label>
                                                            <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "13px", color: "#334155", cursor: isReadOnly ? "default" : "pointer" }}>
                                                                <input type="checkbox" checked={addr.is_shipping_address || false} onChange={(e) => updateAddressField(idx, 'is_shipping_address', e.target.checked)} disabled={isReadOnly} />
                                                                Routing/Shipping Site
                                                            </label>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}

                            {activeSection === "terms" && (
                                <div className="dn-card">
                                    <div className="dn-card-header">
                                        <div className="dn-section-badge">8</div>
                                        <span className="dn-card-title">Terms</span>
                                    </div>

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
                            )}

                            {activeSection === "More Info" && (
                                <>
                                    <div className="dn-card">
                                        <div className="dn-card-header">
                                            <div className="dn-section-badge">9</div>
                                            <span className="dn-card-title">Sales Team</span>
                                        </div>

                                        <SalesPersonTable
                                            salesTeam={salesTeam}
                                            setSalesTeam={setSalesTeam}
                                            isReadOnly={isReadOnly}
                                            prefix="dn"
                                            netTotal={formData.net_total || 0}
                                        />
                                    </div>


                                </>
                            )}
                        </fieldset>
                    </main>
                </div>
            </div>
            {/* ── Owner / Assigned To Advanced Search Modal ── */}
            {isOwnerAdvSearchOpen && (
                <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(15, 23, 42, 0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
                    <div style={{ background: "#fff", borderRadius: "12px", width: "100%", maxWidth: "480px", overflow: "hidden", boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1)" }}>
                        <div style={{ padding: "16px 20px", borderBottom: "1px solid #e2e8f0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                            <h3 style={{ margin: 0, fontSize: "16px", fontWeight: 600, color: "#1e293b" }}>
                                Advanced Search: Assigned To
                            </h3>
                            <button
                                type="button"
                                onClick={() => setIsOwnerAdvSearchOpen(false)}
                                style={{ background: "transparent", border: "none", fontSize: "20px", color: "#94a3b8", cursor: "pointer" }}
                            >
                                ✕
                            </button>
                        </div>

                        <div style={{ padding: "20px" }}>
                            <input
                                type="text"
                                placeholder="Search by name or email..."
                                value={ownerAdvSearchTerm}
                                onChange={(e) => setOwnerAdvSearchTerm(e.target.value)}
                                style={{ width: "100%", padding: "10px 14px", border: "1px solid #cbd5e1", borderRadius: "8px", fontSize: "14px", outline: "none", marginBottom: "16px" }}
                                autoFocus
                            />

                            <div style={{ maxHeight: "240px", overflowY: "auto", border: "1px solid #e2e8f0", borderRadius: "8px" }}>
                                {ownerOptions
                                    .filter(u =>
                                        (u.name && u.name.toLowerCase().includes(ownerAdvSearchTerm.toLowerCase())) ||
                                        (u.email && u.email.toLowerCase().includes(ownerAdvSearchTerm.toLowerCase()))
                                    )
                                    .map((u, i) => (
                                        <div
                                            key={i}
                                            onClick={() => {
                                                setAssignedTo(u.email);
                                                setAssignedToName(u.name);
                                                setIsOwnerAdvSearchOpen(false);
                                            }}
                                            style={{ padding: "12px 16px", borderBottom: "1px solid #f1f5f9", cursor: "pointer", transition: "background 0.2s", display: "flex", flexDirection: "column" }}
                                            onMouseEnter={e => e.currentTarget.style.background = "#f8fafc"}
                                            onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                                        >
                                            <span style={{ fontSize: "14px", fontWeight: 500, color: "#1e293b" }}>{u.name}</span>
                                            <span style={{ fontSize: "13px", color: "#64748b" }}>{u.email}</span>
                                        </div>
                                    ))}
                                {ownerOptions.filter(u =>
                                    (u.name && u.name.toLowerCase().includes(ownerAdvSearchTerm.toLowerCase())) ||
                                    (u.email && u.email.toLowerCase().includes(ownerAdvSearchTerm.toLowerCase()))
                                ).length === 0 && (
                                        <div style={{ padding: "16px", textAlign: "center", color: "#64748b", fontSize: "14px" }}>
                                            No users found.
                                        </div>
                                    )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default DetailsDeliveryNote;
