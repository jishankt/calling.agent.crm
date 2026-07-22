import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation, useParams } from "react-router-dom";
import ItemTable from "../item/ItemTable";
import SalesTaxTable, { fetchAndApplyTaxTemplate } from "../salestaxtable/SalesTaxTable";

const DetailsDeliveryNote = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const [activeSection, setActiveSection] = useState("details");
    const API_BASE_URL = "http://127.0.0.1:8000/api";

    const [formData, setFormData] = useState(() => {
        const saved = sessionStorage.getItem(`dnDetailsFormData_${id}`);
        if (saved) return JSON.parse(saved);
        return {
            series: "",
            date: new Date().toISOString().split("T")[0],
            is_return: false,
            customer: "",
            posting_time: "",
            edit_posting_date_time: false,

            // Accounting Dimensions
            cost_center: "",
            project: "",

            // Currency and Price List
            currency: "AED",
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

                    const savedForm = sessionStorage.getItem(`dnDetailsFormData_${id}`);
                    if (!savedForm) {
                        setFormData(data);
                        if (data.items) setItems(data.items);
                        if (data.sales_taxes) setSalesTaxes(data.sales_taxes);
                        if (data.sales_team) setSalesTeam(data.sales_team);
                        if (data.tc_details && tcEditorRef.current) {
                            tcEditorRef.current.innerHTML = data.tc_details;
                        }
                    }

                    if (data.doc_status) setDocStatus(data.doc_status);

                    setDeliveryNoteId(data.id || data.name);
                    setIsSaved(true);
                    if (!savedForm) setIsDirty(false);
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
            try { initialItems = JSON.parse(saved); } catch (e) {}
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
            } catch (err) {}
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

    // Address & Contact States
    const [customerAddresses, setCustomerAddresses] = useState([]);
    const [customerContacts, setCustomerContacts] = useState([]);
    const [isAddressLoading, setIsAddressLoading] = useState(false);
    const [territories, setTerritories] = useState([]);

    // Terms States
    const [termsList, setTermsList] = useState([]);
    const [tcDetails, setTcDetails] = useState("");
    const [tcActiveFormats, setTcActiveFormats] = useState({ bold: false, italic: false, underline: false });
    const tcEditorRef = useRef(null);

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
    const isReadOnly = docStatus === "Submitted" || docStatus === "Cancelled";

    useEffect(() => {
        if (justSaved.current) {
            justSaved.current = false;
            return;
        }
        if (isSaved) {
            setIsDirty(true);
        }
    }, [formData, items, sales_taxes, activeSection, assignedTo, salesTeam]);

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

                const [addrRes, contactsRes] = await Promise.all([
                    fetch(`${API_BASE_URL}/addresses`, { headers }),
                    fetch(`${API_BASE_URL}/contacts`, { headers })
                ]);

                let addrData = addrRes.ok ? await addrRes.json() : [];
                if (addrData.data) addrData = addrData.data;
                let contactData = contactsRes.ok ? await contactsRes.json() : [];
                if (contactData.data) contactData = contactData.data;

                setCustomerAddresses(addrData);
                setCustomerContacts(contactData);

                const linkedAddresses = addrData.filter(a => a.links && a.links.some(l => l.link_doctype === 'Customer' && (l.link_name === customerId || l.link_name === formData.customer)));
                const primaryAddress = linkedAddresses.find(a => a.is_primary_address) || linkedAddresses[0] || null;
                const shippingAddress = linkedAddresses.find(a => a.is_shipping_address) || primaryAddress || null;

                const linkedContacts = contactData.filter(c => c.company_name === formData.customer);
                const primaryContact = linkedContacts.find(c => c.is_primary_contact) || linkedContacts[0] || null;

                setFormData(prev => ({
                    ...prev,
                    customer_address: primaryAddress ? (primaryAddress.address_title || primaryAddress.name || primaryAddress.id) : prev.customer_address,
                    contact_person: primaryContact ? (primaryContact.first_name || primaryContact.name || primaryContact.id) : prev.contact_person,
                    shipping_address_name: shippingAddress ? (shippingAddress.address_title || shippingAddress.name || shippingAddress.id) : prev.shipping_address_name,
                    dispatch_address_name: primaryAddress ? (primaryAddress.address_title || primaryAddress.name || primaryAddress.id) : prev.dispatch_address_name,
                    customer_gstin: selectedCustomerObj.tax_registration_no || prev.customer_gstin || "",
                    company_address_name: "Kepler Tech LLC-Billing-1",
                    company_contact_person: "Default Admin",
                    company_trn: "123456789012345",
                    company_address_display: "Office No 1 Al Awar Building D79 Bur Dubai\nUnited Arab Emirates\nPhone: +971 4 323 1008\nEmail: info@keplertech.ae"
                }));

            } catch (err) {
                console.error("Error auto-fetching customer address & contact:", err);
            } finally {
                setIsAddressLoading(false);
            }
        };

        fetchCustomerData();
    }, [formData.customer, customers]);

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

                fetch(`${API_BASE_URL}/letter-heads`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        if (Array.isArray(data)) setLetterHeads(data);
                        else if (data && Array.isArray(data.data)) setLetterHeads(data.data);
                        else setLetterHeads([]);
                    })
                    .catch(err => console.error("Error fetching letter heads:", err));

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
    const execTcFormat = (cmd) => { document.execCommand(cmd, false, null); tcEditorRef.current?.focus(); updateTcFormats(); };
    const updateTcFormats = () => setTcActiveFormats({ bold: document.queryCommandState("bold"), italic: document.queryCommandState("italic"), underline: document.queryCommandState("underline") });

    const handleAddSalesTeamRow = () => {
        setSalesTeam([...salesTeam, { id: Date.now(), sales_person: "", contribution: 0, contribution_net_total: 0, commission_rate: 0, incentives: 0 }]);
    };
    const handleRemoveSalesTeamRow = (id) => {
        setSalesTeam(salesTeam.filter(row => row.id !== id));
    };
    const handleSalesTeamChange = (id, field, value) => {
        setSalesTeam(prev => prev.map(row => {
            if (row.id !== id) return row;
            return { ...row, [field]: value };
        }));
    };

    // Collapsible States
    const [isAccountingOpen, setIsAccountingOpen] = useState(true);
    const [isCurrencyOpen, setIsCurrencyOpen] = useState(true);
    const [isDiscountOpen, setIsDiscountOpen] = useState(true);

    // Calculation Effect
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

        setFormData(prev => ({
            ...prev,
            total_quantity: tQty,
            subtotal: tSubtotal,
            total_taxes: tTaxes,
            grand_total: grandTotal,
            additional_discount_amount: discount
        }));
    }, [items, sales_taxes, formData.additional_discount_percent, formData.additional_discount_on]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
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

        return {
            ...cleanData,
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
            if (items[i].item_code && (!items[i].qty || items[i].qty <= 0)) {
                alert(`Please enter a valid Quantity for Item ${i + 1} (${items[i].item_code})`);
                return;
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
                    alert("Delivery Note saved successfully!");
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
                    alert("Delivery Note updated successfully!");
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
        if (isDirty) return alert("Please save changes before submitting.");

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
            if (items[i].item_code && (!items[i].qty || items[i].qty <= 0)) {
                alert(`Please enter a valid Quantity for Item ${i + 1} (${items[i].item_code})`);
                return;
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

    const handleAmendDocument = () => {
        setFormData(prev => ({ ...prev, amended_from: deliveryNoteId }));
        setDeliveryNoteId(null);
        setDocStatus("Draft");
        setIsSaved(false);
        setIsDirty(true);
    };

    return (
        <>
            <style>{css}</style>
            <div className="dn-shell">

                <div className="dn-topbar">
                    <div className="dn-topbar-left">
                        <div className="dn-topbar-icon">
                            <svg viewBox="0 0 24 24" style={{ width: 15, height: 15, stroke: "#fff", fill: "none", strokeWidth: 2 }}>
                                <path d="M5 12h14M12 5l7 7-7 7" />
                            </svg>
                        </div>
                        <span className="dn-topbar-title">
                            Edit Delivery Note #{id}
                            <span className="dn-topbar-sub">· Fill all required fields</span>
                        </span>
                    </div>

                    <div className="dn-topbar-right">
                        <button type="button" className="dn-btn dn-btn-secondary" onClick={() => navigate(-1)}>
                            Cancel
                        </button>

                        {docStatus === "Draft" && !isSaved && (
                            <button type="button" className="dn-btn dn-btn-primary" onClick={handleSubmit}>
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}>
                                    <polyline points="20 6 9 17 4 12" />
                                </svg>
                                Save
                            </button>
                        )}

                        {docStatus === "Draft" && isSaved && isDirty && (
                            <button type="button" className="dn-btn dn-btn-primary" onClick={handleSubmit}>
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}>
                                    <path d="M21 2v6h-6" />
                                    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                                    <path d="M3 3v5h5" />
                                </svg>
                                Update
                            </button>
                        )}

                        {docStatus === "Draft" && isSaved && !isDirty && (
                            <button type="button" className="dn-btn dn-btn-primary" onClick={handleSubmitDocument}>
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}>
                                    <polyline points="20 6 9 17 4 12" />
                                </svg>
                                Submit
                            </button>
                        )}

                        {docStatus === "Submitted" && (
                            <button type="button" className="dn-btn dn-btn-primary" style={{ background: "#ef4444" }} onClick={handleCancelDocument}>
                                Cancel Document
                            </button>
                        )}

                        {docStatus === "Cancelled" && (
                            <button type="button" className="dn-btn dn-btn-primary" onClick={handleAmendDocument}>
                                Amend
                            </button>
                        )}

                        <button type="button" className="dn-btn-icon">⋮</button>
                        <button type="button" className="dn-btn-icon" onClick={() => navigate(-1)}>✕</button>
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
                        </div>

                        <div className="dn-meta-divider" />
                        <input
                            type="file"
                            id="dn-attachment-upload"
                            multiple
                            style={{ display: 'none' }}
                            onChange={handlePendingFileUpload}
                        />

                        <div className="dn-meta-list">
                            {/* Assigned To */}
                            <div className="dn-meta-item" onClick={() => setIsOwnerAdvSearchOpen(true)} style={{ cursor: 'pointer' }}>
                                <div className="dn-meta-item-left">
                                    <span className="dn-meta-icon">
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                                            <circle cx="12" cy="7" r="4"></circle>
                                        </svg>
                                    </span>
                                    Assigned To
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <span style={{ fontSize: '12px', color: '#64748b' }}>
                                        {assignedToName ? assignedToName.substring(0, 10) + "..." : (assignedTo ? assignedTo.split('@')[0].substring(0, 10) + "..." : '')}
                                    </span>
                                    <button type="button" className="dn-meta-add" onClick={(e) => {
                                        e.stopPropagation();
                                        setIsOwnerAdvSearchOpen(true);
                                    }}>
                                        +
                                    </button>
                                </div>
                            </div>

                            {/* Attachments */}
                            <div key="attachments-container" className="dn-meta-item" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div className="dn-meta-item-left">
                                        <span className="dn-meta-icon">
                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"></path></svg>
                                        </span>
                                        Attachments
                                    </div>
                                    <button
                                        type="button"
                                        className="dn-meta-add"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            document.getElementById('dn-attachment-upload').click();
                                        }}
                                    >
                                        +
                                    </button>
                                </div>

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

                            {/* Tags */}
                            <div key="tags-container" className="dn-meta-item" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div className="dn-meta-item-left">
                                        <span className="dn-meta-icon">
                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"></path><line x1="7" y1="7" x2="7.01" y2="7"></line></svg>
                                        </span>
                                        Tags
                                    </div>
                                    <button type="button" className="dn-meta-add" onClick={() => setIsTagInputOpen(v => !v)}>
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

                            {/* Share */}
                            <div key="share-container" className="dn-meta-item" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div className="dn-meta-item-left">
                                        <span className="dn-meta-icon">
                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line></svg>
                                        </span>
                                        Share
                                    </div>
                                    <button type="button" className="dn-meta-add" onClick={() => setIsShareInputOpen(v => !v)}>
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
                                            placeholder="Email address..."
                                            autoFocus
                                            style={{ flex: 1, fontSize: '12px', padding: '4px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none' }}
                                        />
                                        <button type="button" onClick={handleAddShare} style={{ fontSize: '12px', padding: '4px 10px', borderRadius: '6px', background: '#099268', color: '#fff', border: 'none', cursor: 'pointer' }}>Share</button>
                                    </div>
                                )}
                                {shareEmails.length > 0 && (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginTop: '8px' }}>
                                        {shareEmails.map(email => (
                                            <div key={email} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc', padding: '4px 8px', borderRadius: '6px', fontSize: '11px', border: '1px solid #e2e8f0', color: '#334155' }}>
                                                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{email}</span>
                                                <button type="button" onClick={() => handleRemoveShare(email)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontWeight: 'bold' }}>×</button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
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
                                                <select className="dn-select" name="series" value={formData.series} onChange={handleChange}>
                                                    {seriesOptions.map((s, idx) => (
                                                        <option key={idx} value={s}>{s}</option>
                                                    ))}
                                                </select>
                                            </div>
                                            <div className="dn-fg">
                                                <label className="dn-label">Date <span className="dn-star">*</span></label>
                                                <style>{`.hide-date-icon::-webkit-calendar-picker-indicator { display: none; }`}</style>
                                                <input type="date" className="dn-input hide-date-icon" name="date" value={formData.date} onChange={handleChange} readOnly={!formData.edit_posting_date} style={!formData.edit_posting_date ? { background: "#f1f5f9", cursor: "not-allowed", color: "#475569" } : { cursor: "pointer" }} onClick={(e) => { if (formData.edit_posting_date && e.target.showPicker) e.target.showPicker(); }} />
                                            </div>

                                            <div className="dn-fg">
                                                <label className="dn-label">Customer <span className="dn-star">*</span></label>
                                                <select
                                                    className="dn-select"
                                                    name="customer"
                                                    value={formData.customer}
                                                    onChange={(e) => {
                                                        if (e.target.value === "CREATE_NEW") {
                                                            navigate("/create-customer", { state: { returnUrl: "/delivery-notes/new" } });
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



                                            <div className="dn-fg">
                                                <label className="dn-label">Posting Time <span className="dn-star">*</span></label>
                                                <style>{`.hide-time-icon::-webkit-calendar-picker-indicator { display: none; }`}</style>
                                                <input className="dn-input hide-time-icon" type="time" step="1" name="posting_time" value={formData.posting_time} onChange={handleChange} readOnly={!formData.edit_posting_date} style={!formData.edit_posting_date ? { background: "#f1f5f9", cursor: "not-allowed", color: "#475569" } : { cursor: "pointer" }} onClick={(e) => { if (formData.edit_posting_date && e.target.showPicker) e.target.showPicker(); }} />
                                                <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    <input type="checkbox" id="edit_posting_date" name="edit_posting_date" checked={formData.edit_posting_date || false} onChange={handleChange} />
                                                    <label htmlFor="edit_posting_date" style={{ fontSize: '13px', color: '#475569' }}>Edit Posting Date & Time</label>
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
                                                    <select
                                                        className="dn-select"
                                                        name="cost_center"
                                                        value={formData.cost_center}
                                                        onChange={(e) => {
                                                            if (e.target.value === "CREATE_NEW") {
                                                                navigate("/cost-centers/new", { state: { returnUrl: "/delivery-notes/new" } });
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
                                                <div className="dn-fg">
                                                    <label className="dn-label">Project</label>
                                                    <select
                                                        className="dn-select"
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
                                                    <select
                                                        className="dn-select"
                                                        name="currency"
                                                        value={formData.currency}
                                                        onChange={(e) => {
                                                            if (e.target.value === "CREATE_NEW") {
                                                                navigate("/create-currency", { state: { returnUrl: "/delivery-notes/new" } });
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
                                                <div className="dn-fg">
                                                    <label className="dn-label">Price List <span className="dn-star">*</span></label>
                                                    <select
                                                        className="dn-select"
                                                        name="price_list"
                                                        value={formData.price_list}
                                                        onChange={(e) => {
                                                            if (e.target.value === "CREATE_NEW") {
                                                                navigate("/price-lists/new", { state: { returnUrl: "/delivery-notes/new" } });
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
                                                <select
                                                    className="dn-select"
                                                    name="set_source_warehouse"
                                                    value={formData.set_source_warehouse || ""}
                                                    onChange={(e) => {
                                                        if (e.target.value === "CREATE_NEW") {
                                                            sessionStorage.setItem('warehouseModalIsOpen', 'true');
                                                            navigate("/warehouses", { state: { returnUrl: location.pathname } });
                                                        } else {
                                                            handleChange(e);
                                                        }
                                                    }}
                                                >
                                                    <option value="" disabled>Search Warehouse...</option>
                                                    {warehouses.map((wh, index) => (
                                                        <option key={wh.id || index} value={wh.warehouse_name || wh.name || wh.id}>
                                                            {wh.warehouse_name || wh.name}
                                                        </option>
                                                    ))}
                                                    <option value="CREATE_NEW" style={{ fontWeight: "bold", color: "#099268" }}>+ Create a new Warehouse</option>
                                                </select>
                                            </div>
                                        </div>

                                        <div style={{ marginBottom: "24px" }}>
                                            <ItemTable items={items} setItems={setItems} isReadOnly={isReadOnly} onCreateNewItem={launchItemCreationForm} />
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
                                                <select
                                                    className="dn-select"
                                                    name="tax_category"
                                                    value={formData.tax_category}
                                                    onChange={(e) => {
                                                        if (e.target.value === "CREATE_NEW") {
                                                            navigate("/create-tax-category", { state: { returnUrl: "/delivery-notes/new" } });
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
                                            <div className="dn-fg">
                                                <label className="dn-label">Sales Taxes and Charges Template</label>
                                                <select
                                                    className="dn-select"
                                                    name="sales_taxes_template"
                                                    value={formData.sales_taxes_template}
                                                    onChange={(e) => {
                                                        if (e.target.value === "CREATE_NEW") {
                                                            navigate("/sales-taxes-templates/new", { state: { returnUrl: "/delivery-notes/new" } });
                                                        } else {
                                                            handleChange(e);
                                                            if (e.target.value === "") {
                                                                setSalesTaxes([]);
                                                            } else {
                                                                fetchAndApplyTaxTemplate(e.target.value, salesTaxesTemplates, setSalesTaxes);
                                                            }
                                                        }
                                                    }}
                                                >
                                                    <option value="" disabled>Select Template...</option>
                                                    {formData.sales_taxes_template && formData.sales_taxes_template !== "CREATE_NEW" && !salesTaxesTemplates.some(t => (t.title || t.name || t.id) === formData.sales_taxes_template) && (
                                                        <option value={formData.sales_taxes_template}>{formData.sales_taxes_template}</option>
                                                    )}
                                                    {salesTaxesTemplates.map((item, index) => (
                                                        <option key={item.id || index} value={item.title || item.name || item.id}>
                                                            {item.title || item.name}
                                                        </option>
                                                    ))}
                                                    <option value="CREATE_NEW" style={{ fontWeight: "bold", color: "#099268" }}>+ Create a new Template</option>
                                                </select>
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
                                                <span className="dn-sum-label">Total Taxes and Charges (AED)</span>
                                                <input className="dn-sum-input" value={`AED ${formData.total_taxes.toFixed(2)}`} readOnly />
                                            </div>
                                        </div>
                                    </div>

                                    {/* 6. Totals Section */}
                                    <div className="dn-card">
                                        <div className="dn-totals-panel">
                                            <div>
                                                <span className="dn-sum-label">Grand Total (AED)</span>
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
                                                        <label className="dn-label" style={{ textTransform: "none" }}>Additional Discount Amount (AED)</label>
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

                            {activeSection === "Address & Contact" && (
                                <div className="dn-card">
                                    <div className="dn-card-header">
                                        <div className="dn-section-badge">8</div>
                                        <span className="dn-card-title">Address and Contact</span>
                                    </div>
                                    <div style={{ fontSize: "15px", fontWeight: 600, color: "#334155", marginBottom: "16px", marginTop: 0 }}>
                                        Billing Address
                                    </div>
                                    <div className="dn-two-col">
                                        <div className="dn-fg">
                                            <label className="dn-label">Customer Address</label>
                                            <select className="dn-select" name="customer_address" value={formData.customer_address || ""} onChange={(e) => {
                                                if (e.target.value === "CREATE_NEW") {
                                                    navigate("/addresses/new");
                                                } else {
                                                    handleChange(e);
                                                }
                                            }} disabled={isAddressLoading}>
                                                <option value="">{isAddressLoading ? "Loading..." : "Select Address..."}</option>
                                                {customerAddresses.map((addr, idx) => (
                                                    <option key={addr.id || idx} value={addr.address_title || addr.id || addr.name}>{addr.address_title || addr.id || addr.name || `Address ${idx + 1}`}</option>
                                                ))}
                                                <option value="CREATE_NEW" style={{ fontWeight: "bold", color: "#099268" }}>+ Create a new Address</option>
                                            </select>
                                        </div>
                                        <div className="dn-fg">
                                            <label className="dn-label">Contact Person</label>
                                            <select className="dn-select" name="contact_person" value={formData.contact_person || ""} onChange={(e) => {
                                                if (e.target.value === "CREATE_NEW") {
                                                    navigate("/create-contact");
                                                } else {
                                                    handleChange(e);
                                                }
                                            }} disabled={isAddressLoading}>
                                                <option value="">{isAddressLoading ? "Loading..." : "Select Contact..."}</option>
                                                {customerContacts.map((contact, idx) => (
                                                    <option key={contact.id || idx} value={contact.first_name || contact.name || contact.id}>{contact.first_name || contact.name || `Contact ${idx + 1}`} {contact.last_name || ""}</option>
                                                ))}
                                                <option value="CREATE_NEW" style={{ fontWeight: "bold", color: "#099268" }}>+ Create a new Contact</option>
                                            </select>
                                        </div>
                                        <div></div>
                                        <div className="dn-fg">
                                            <label className="dn-label">Territory</label>
                                            <select className="dn-select" name="territory" value={formData.territory || "All Territories"} onChange={(e) => {
                                                if (e.target.value === "CREATE_NEW") {
                                                    navigate("/territories/new");
                                                } else {
                                                    handleChange(e);
                                                }
                                            }}>
                                                <option value="All Territories">All Territories</option>
                                                {territories.map((t, idx) => (
                                                    <option key={t.id || idx} value={t.territory_name || t.id}>{t.territory_name || t.id}</option>
                                                ))}
                                                <option value="CREATE_NEW" style={{ fontWeight: "bold", color: "#099268" }}>+ Create a new Territory</option>
                                            </select>
                                        </div>
                                    </div>

                                    <hr className="dn-divider" style={{ margin: "24px 0" }} />

                                    {/* Shipping Address */}
                                    <div style={{ fontSize: "15px", fontWeight: 600, color: "#334155", marginBottom: "16px", marginTop: "8px" }}>
                                        Shipping Address
                                    </div>
                                    <div className="dn-two-col">
                                        <div className="dn-fg">
                                            <label className="dn-label">Shipping Address Name</label>
                                            <select className="dn-select" name="shipping_address_name" value={formData.shipping_address_name || ""} onChange={(e) => {
                                                if (e.target.value === "CREATE_NEW") {
                                                    navigate("/addresses/new");
                                                } else {
                                                    handleChange(e);
                                                }
                                            }} disabled={isAddressLoading}>
                                                <option value="">{isAddressLoading ? "Loading..." : "Select Address..."}</option>
                                                {customerAddresses.map((addr, idx) => (
                                                    <option key={addr.id || idx} value={addr.address_title || addr.id || addr.name}>{addr.address_title || addr.id || addr.name || `Address ${idx + 1}`}</option>
                                                ))}
                                                <option value="CREATE_NEW" style={{ fontWeight: "bold", color: "#099268" }}>+ Create a new Address</option>
                                            </select>
                                        </div>
                                        <div className="dn-fg">
                                            <label className="dn-label">Dispatch Address Name</label>
                                            <select className="dn-select" name="dispatch_address_name" value={formData.dispatch_address_name || ""} onChange={(e) => {
                                                if (e.target.value === "CREATE_NEW") {
                                                    navigate("/addresses/new");
                                                } else {
                                                    handleChange(e);
                                                }
                                            }} disabled={isAddressLoading}>
                                                <option value="">{isAddressLoading ? "Loading..." : "Select Address..."}</option>
                                                {customerAddresses.map((addr, idx) => (
                                                    <option key={addr.id || idx} value={addr.address_title || addr.id || addr.name}>{addr.address_title || addr.id || addr.name || `Address ${idx + 1}`}</option>
                                                ))}
                                                <option value="CREATE_NEW" style={{ fontWeight: "bold", color: "#099268" }}>+ Create a new Address</option>
                                            </select>
                                        </div>
                                        <div className="dn-fg">
                                            <label className="dn-label">Customer GSTIN</label>
                                            <input className="dn-input" type="text" name="customer_gstin" value={formData.customer_gstin || ""} onChange={handleChange} />
                                        </div>
                                    </div>

                                    <hr className="dn-divider" style={{ margin: "24px 0" }} />

                                    {/* Company Address */}
                                    <div style={{ fontSize: "15px", fontWeight: 600, color: "#334155", marginBottom: "16px", marginTop: "8px" }}>
                                        Company Address
                                    </div>
                                    <div className="dn-two-col">
                                        <div className="dn-fg">
                                            <label className="dn-label">Company Address Name</label>
                                            <select className="dn-select" name="company_address_name" value={formData.company_address_name || "Kepler Tech LLC-Billing-1"} onChange={(e) => {
                                                if (e.target.value === "CREATE_NEW") {
                                                    navigate("/addresses/new");
                                                } else {
                                                    handleChange(e);
                                                }
                                            }} disabled={isAddressLoading}>
                                                <option value="">{isAddressLoading ? "Loading..." : "Select Address..."}</option>
                                                {customerAddresses.map((addr, idx) => (
                                                    <option key={addr.id || idx} value={addr.address_title || addr.id || addr.name}>{addr.address_title || addr.id || addr.name || `Address ${idx + 1}`}</option>
                                                ))}
                                                <option value="CREATE_NEW" style={{ fontWeight: "bold", color: "#099268" }}>+ Create a new Address</option>
                                            </select>
                                        </div>
                                        <div className="dn-fg">
                                            <label className="dn-label">Company Contact Person</label>
                                            <select className="dn-select" name="company_contact_person" value={formData.company_contact_person || ""} onChange={(e) => {
                                                if (e.target.value === "CREATE_NEW") {
                                                    navigate("/create-contact");
                                                } else {
                                                    handleChange(e);
                                                }
                                            }} disabled={isAddressLoading}>
                                                <option value="">{isAddressLoading ? "Loading..." : "Select Contact..."}</option>
                                                {customerContacts.map((contact, idx) => (
                                                    <option key={contact.id || idx} value={contact.first_name || contact.name || contact.id}>{contact.first_name || contact.name || `Contact ${idx + 1}`} {contact.last_name || ""}</option>
                                                ))}
                                                <option value="CREATE_NEW" style={{ fontWeight: "bold", color: "#099268" }}>+ Create a new Contact</option>
                                            </select>
                                        </div>
                                        <div className="dn-fg">
                                            <label className="dn-label">Company TRN</label>
                                            <input className="dn-input" type="text" name="company_trn" value={formData.company_trn || ""} onChange={handleChange} />
                                        </div>
                                        <div className="dn-fg">
                                            <label className="dn-label">Company Address</label>
                                            <textarea
                                                className="dn-input"
                                                name="company_address_display"
                                                style={{ minHeight: "80px", resize: "vertical", padding: "8px 12px", lineHeight: "1.5" }}
                                                value={formData.company_address_display || ""}
                                                onChange={handleChange}
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}

                            {activeSection === "terms" && (
                                <div className="dn-card">
                                    <div className="dn-card-header">
                                        <div className="dn-section-badge">8</div>
                                        <span className="dn-card-title">Terms</span>
                                    </div>

                                    {/* Terms & Conditions */}
                                    <div>
                                        <p style={{ fontFamily: "'Sora', sans-serif", fontSize: 14, fontWeight: 700, color: "#1e293b", marginBottom: 16 }}>Terms &amp; Conditions</p>
                                        <div className="dn-fg" style={{ maxWidth: 380, marginBottom: 20 }}>
                                            <label className="dn-label" style={{ textTransform: "none", fontSize: 12, color: "#64748b", fontWeight: 500, marginBottom: 6, display: "block" }}>Terms</label>
                                            <select
                                                className="dn-select"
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
                                        <div className="dn-fg">
                                            <label className="dn-label" style={{ textTransform: "none", fontSize: 12, color: "#64748b", fontWeight: 500, marginBottom: 8, display: "block" }}>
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
                            )}

                            {activeSection === "More Info" && (
                                <>
                                    <div className="dn-card">
                                        <div className="dn-card-header">
                                            <div className="dn-section-badge">9</div>
                                            <span className="dn-card-title">Sales Team</span>
                                        </div>

                                        <div className="dn-table-wrap">
                                            <table className="dn-table">
                                                <thead>
                                                    <tr>
                                                        <th style={{ width: 36 }}><input type="checkbox" disabled={isReadOnly} /></th>
                                                        <th style={{ width: 44 }}>No.</th>
                                                        <th>Sales Person <span className="dn-star">*</span></th>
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
                                                                    className="dn-ti"
                                                                    value={row.sales_person}
                                                                    onChange={e => handleSalesTeamChange(row.id, "sales_person", e.target.value)}
                                                                    placeholder="Select Sales Person..."
                                                                />

                                                            </td>

                                                            <td>
                                                                <input
                                                                    type="number"
                                                                    className="dn-ti num"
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
                                                                    className="dn-ti num"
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
                                            {!isReadOnly && <button type="button" className="dn-btn-ghost" onClick={handleAddSalesTeamRow}>Add Row</button>}
                                        </div>
                                    </div>

                                    <div className="dn-card">
                                        <div
                                            style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer", marginBottom: isPrintSettingsOpen ? "16px" : "0" }}
                                            onClick={() => setIsPrintSettingsOpen(!isPrintSettingsOpen)}
                                        >
                                            <span style={{ fontSize: "14.5px", fontWeight: 700, color: "#0f172a", fontFamily: "'Sora', sans-serif" }}>Print Settings</span>
                                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ transform: isPrintSettingsOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s', color: '#64748b' }}>
                                                <polyline points="6 9 12 15 18 9"></polyline>
                                            </svg>
                                        </div>

                                        {isPrintSettingsOpen && (
                                            <div className="dn-two-col">
                                                <div className="dn-fg">
                                                    <label className="dn-label" style={{ textTransform: "none" }}>Letter Head</label>
                                                    <select
                                                        className="dn-select"
                                                        name="letter_head"
                                                        value={formData.letter_head || ""}
                                                        onChange={(e) => {
                                                            if (e.target.value === "CREATE_NEW") {
                                                                navigate("/letter-heads/new", { state: { returnTo: location.pathname } });
                                                            } else {
                                                                handleChange(e);
                                                            }
                                                        }}
                                                    >
                                                        <option value="">Select Letter Head...</option>
                                                        {letterHeads.map((lh, idx) => (
                                                            <option key={lh.id || idx} value={lh.letter_head_name || lh.name || lh.id}>
                                                                {lh.letter_head_name || lh.name}
                                                            </option>
                                                        ))}
                                                        <option value="CREATE_NEW" style={{ fontWeight: "bold", color: "#099268" }}>+ Create a new Letter Head</option>
                                                    </select>
                                                </div>


                                            </div>
                                        )}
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
