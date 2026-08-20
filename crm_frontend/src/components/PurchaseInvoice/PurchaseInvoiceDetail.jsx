import React, { useState, useEffect } from "react";
import { useNavigate, useLocation, useParams } from "react-router-dom";
import { ChevronDown, ChevronUp, Plus } from "lucide-react";
import { API_BASE_URL } from "../../config";
import RecordSidebar from "../common/RecordSidebar";
import ItemTable from "../item/ItemTable";
import AdvanceTable from "../Advance/AdvanceTable";
import PaymentScheduleTable from "../payment/PaymentScheduleTable";
import TermsandCondition from "../Terms/TermsandCondition";
import PurchaseTaxTable, { fetchAndApplyTaxTemplate } from "../purchaseOrder/PurchaseTaxTable";
import SearchableSelect from "../common/SearchableSelect";
import AccountModal from "../accounts/AccountModal";
import { useCompanyCurrency } from "../../hooks/useCompanyCurrency";
import { getExchangeRate } from "../../services/exchangeRateService";
import ClickToCopy from "../common/ClickToCopy";

const PurchaseInvoiceDetail = () => {
    const companyCurrency = useCompanyCurrency();
    const navigate = useNavigate();
    const location = useLocation();
    const { id } = useParams();

    const [activeTab, setActiveTab] = useState("Details");
    const navLinks = ["Details", "Payments", "Address & Contact", "Terms", "More Info"];

    // Collapsible sections for More Info tab
    const [isStatusOpen, setIsStatusOpen] = useState(false);
    const [isAccountingOpen, setIsAccountingOpen] = useState(true);
    const [isVatDetailsOpen, setIsVatDetailsOpen] = useState(false);
    const [isGstDetailsOpen, setIsGstDetailsOpen] = useState(false);
    const [isAdditionalInfoOpen, setIsAdditionalInfoOpen] = useState(false);

    // Connections State
    const [isSidebarConnectionsOpen, setIsSidebarConnectionsOpen] = useState(false);
    const [paymentEntryCount, setPaymentEntryCount] = useState(0);
    const [debitNoteCount, setDebitNoteCount] = useState(0);

    // Collapsible states
    const [isSupplierInvoiceOpen, setIsSupplierInvoiceOpen] = useState(true);
    const [isCurrencyOpen, setIsCurrencyOpen] = useState(true);
    const [isItemsOpen, setIsItemsOpen] = useState(true);
    const [isTaxesOpen, setIsTaxesOpen] = useState(true);
    const [isTotalsOpen, setIsTotalsOpen] = useState(true);
    const [isAdditionalDiscountOpen, setIsAdditionalDiscountOpen] = useState(true);
    const [isAdvancePaymentsOpen, setIsAdvancePaymentsOpen] = useState(true);
    const [isWriteOffOpen, setIsWriteOffOpen] = useState(true);

    const [form, setForm] = useState({
        series: "",
        date: new Date().toISOString().split("T")[0],
        supplier: "",
        posting_time: new Date().toLocaleTimeString('en-US', { hour12: false }),
        edit_posting_date_and_time: false,
        due_date: "",
        is_paid: false,
        is_return: false,
        apply_tax_withholding_amount: false,

        supplier_invoice_no: "",
        supplier_invoice_date: "",

        cost_center: "",
        project: "",

        currency: "",
        exchange_rate: 1,
        base_currency: "",
        base_amount: "0.00",
        price_list: "",
        use_transaction_date_exchange_rate: false,
        ignore_pricing_rule: false,

        scan_barcode: "",
        update_stock: false,
        is_subcontracted: false,

        tax_category: "",
        shipping_rule: "",
        incoterm: "",
        purchase_taxes_and_charges_template: "",
        taxes_and_charges_added: "0.00",
        taxes_and_charges_deducted: "0.00",
        total_taxes_and_charges: "0.00",

        grand_total: "0.00",
        use_company_default_round_off_cost_center: false,
        total_advance: "0.00",

        apply_additional_discount_on: "Grand Total",
        additional_discount_percentage: "",
        additional_discount_amount: "",
        set_advances_and_allocate_fifo: false,
        write_off_amount: "",
        payment_terms: "",
        tc_name: "",

        // More Info fields
        status: "Draft",
        credit_to: "",
        is_opening_entry: "No",
        permit_number: "",
        print_heading: "",
        recoverable_standard_rated_expenses: "0.00",
        reverse_charge_applicable: "N",
        gst_category: "",
        eligibility_for_itc: "All Other ITC",
        invoice_copy: "Original for Recipient",
        availed_itc_integrated_tax: "",
        availed_itc_central_tax: "",
        availed_itc_state_tax: "",
        availed_itc_cess: "",
        invoice_type: "Regular",
        ecommerce_gstin: "",
        hold_invoice: false,
        instructions: "",
        is_internal_supplier: false,
        remarks: "",
        supplier_group: ""
    });

    const [items, setItems] = useState([{ id: Date.now(), item_code: "", qty: 0, uom: "Nos", rate: 0, amount: 0 }]);
    const [advances, setAdvances] = useState([]);

    // Address mapped states
    const [addresses, setAddresses] = useState([]);
    const [addressSearchQuery, setAddressSearchQuery] = useState("");
    const [addressOptions, setAddressOptions] = useState([]);
    const [addressLoading, setAddressLoading] = useState(false);
    const [showAddressDropdown, setShowAddressDropdown] = useState(false);
    const [taxes, setTaxes] = useState([{ id: Date.now(), type: "", account_head: "", tax_rate: 0, amount: 0, total: 0 }]);

    // Terms mapped states
    const [paymentTermsList, setPaymentTermsList] = useState([]);
    const [paymentTermTemplates, setPaymentTermTemplates] = useState([]);
    const [termsList, setTermsList] = useState([]);
    const [payment_schedule, setPaymentSchedule] = useState([]);
    const [tcDetails, setTcDetails] = useState("");

    const [assignedTo, setAssignedTo] = useState("");
    const [isCreateDropdownOpen, setIsCreateDropdownOpen] = useState(false);
    const [tags, setTags] = useState([]);
    const [pendingAttachments, setPendingAttachments] = useState([]);
    const [sidebarRefresh, setSidebarRefresh] = useState(0);

    const [seriesOptions, setSeriesOptions] = useState([]);
    const [isSeriesDropdownOpen, setIsSeriesDropdownOpen] = useState(false);
    const [seriesSearchTerm, setSeriesSearchTerm] = useState("");

    const [suppliers, setSuppliers] = useState([]);
    const [costCenters, setCostCenters] = useState([]);
    const [projects, setProjects] = useState([]);
    const [currencies, setCurrencies] = useState([]);
    const [priceLists, setPriceLists] = useState([]);
    const [taxCategories, setTaxCategories] = useState([]);
    const [purchaseTaxesTemplates, setPurchaseTaxesTemplates] = useState([]);
    const [accountsList, setAccountsList] = useState([]);
    const [showAccountModal, setShowAccountModal] = useState(false);

    useEffect(() => {
        if (location.state) {
            if (location.state.preservedForm) {
                setForm(prev => ({ ...prev, ...location.state.preservedForm }));
            }
            if (location.state.preservedItems) setItems(location.state.preservedItems);
            if (location.state.preservedTaxes) setTaxes(location.state.preservedTaxes);

            if (location.state.newSupplierValue) {
                setForm(prev => ({ ...prev, supplier: location.state.newSupplierValue }));
                setSuppliers(prev => {
                    const exists = prev.some(s => (s.name || s.supplier_name) === location.state.newSupplierValue);
                    return exists ? prev : [...prev, { name: location.state.newSupplierValue, supplier_name: location.state.newSupplierValue }];
                });
            }
            if (location.state.newProject) {
                setForm(prev => ({ ...prev, project: location.state.newProject }));
                setProjects(prev => {
                    const exists = prev.some(p => (p.name || p.project_name) === location.state.newProject);
                    return exists ? prev : [...prev, { name: location.state.newProject, project_name: location.state.newProject }];
                });
            }
            if (location.state.newCostCenterValue || location.state.newCostCenter) {
                const newCC = location.state.newCostCenterValue || location.state.newCostCenter;
                setForm(prev => ({ ...prev, cost_center: newCC }));
                setCostCenters(prev => {
                    const exists = prev.some(c => (c.name || c.cost_center_name) === newCC);
                    return exists ? prev : [...prev, { name: newCC, cost_center_name: newCC }];
                });
            }
            window.history.replaceState({}, document.title);
        }

        const newCostCenterSS = sessionStorage.getItem('newlyCreatedCostCenter');
        if (newCostCenterSS) {
            setForm(prev => ({ ...prev, cost_center: newCostCenterSS }));
            setCostCenters(prev => {
                const exists = prev.some(c => (c.name || c.cost_center_name) === newCostCenterSS);
                return exists ? prev : [...prev, { name: newCostCenterSS, cost_center_name: newCostCenterSS }];
            });
            sessionStorage.removeItem('newlyCreatedCostCenter');
        }

        const newPriceList = sessionStorage.getItem('newlyCreatedPriceList');
        if (newPriceList) {
            setForm(prev => ({ ...prev, price_list: newPriceList }));
            setPriceLists(prev => {
                const exists = prev.some(p => (p.name || p.price_list_name) === newPriceList);
                return exists ? prev : [...prev, { name: newPriceList, price_list_name: newPriceList }];
            });
            sessionStorage.removeItem('newlyCreatedPriceList');
        }

        const newTaxCategory = sessionStorage.getItem('newlyCreatedTaxCategory');
        if (newTaxCategory) {
            setForm(prev => ({ ...prev, tax_category: newTaxCategory }));
            setTaxCategories(prev => {
                const exists = prev.some(t => (t.name || t.tax_category_name || t.title) === newTaxCategory);
                return exists ? prev : [...prev, { name: newTaxCategory, tax_category_name: newTaxCategory, title: newTaxCategory }];
            });
            sessionStorage.removeItem('newlyCreatedTaxCategory');
        }
    }, [location.state]);


    useEffect(() => {
        const fetchTermsData = async () => {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const headers = { "Content-Type": "application/json", "Authorization": `Bearer ${token}` };
            try {
                fetch(`${API_BASE_URL}/suppliers?skip=0&limit=500&t=${new Date().getTime()}`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => setSuppliers(Array.isArray(data) ? data : (data.data || [])))
                    .catch(err => console.error("Error fetching suppliers:", err));

                fetch(`${API_BASE_URL}/accounts`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        const arr = Array.isArray(data) ? data : (data.data || []);
                        setAccountsList(arr.map(a => {
                            const name = a.account_name || a.accountName || a.name || a.id;
                            return { value: name, label: name };
                        }));
                    })
                    .catch(err => console.error("Error fetching accounts:", err));

                fetch(`${API_BASE_URL}/cost-centers`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => setCostCenters(Array.isArray(data) ? data : (data.data || [])))
                    .catch(err => console.error("Error fetching cost centers:", err));

                fetch(`${API_BASE_URL}/projects`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => setProjects(Array.isArray(data) ? data : (data.data || [])))
                    .catch(err => console.error("Error fetching projects:", err));

                fetch(`${API_BASE_URL}/currencies?t=${new Date().getTime()}`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => setCurrencies(Array.isArray(data) ? data : (data.data || [])))
                    .catch(err => console.error("Error fetching currencies:", err));

                fetch(`${API_BASE_URL}/price-lists`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => setPriceLists(Array.isArray(data) ? data : (data.data || [])))
                    .catch(err => console.error("Error fetching price lists:", err));

                fetch(`${API_BASE_URL}/purchase-taxes-templates`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        const templates = Array.isArray(data) ? data : (data.data || []);
                        setPurchaseTaxesTemplates(templates);
                    })
                    .catch(err => console.error("Error fetching purchase taxes templates:", err));

                fetch(`${API_BASE_URL}/tax-categories`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => setTaxCategories(Array.isArray(data) ? data : (data.data || [])))
                    .catch(err => console.error("Error fetching tax categories:", err));

                fetch(`${API_BASE_URL}/payment-terms`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => setPaymentTermsList(Array.isArray(data) ? data : (data.data || [])))
                    .catch(console.error);

                fetch(`${API_BASE_URL}/payment-terms-templates`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => setPaymentTermTemplates(Array.isArray(data) ? data : (data.data || [])))
                    .catch(console.error);

                fetch(`${API_BASE_URL}/terms`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => setTermsList(Array.isArray(data) ? data : (data.data || [])))
                    .catch(console.error);
            } catch (err) {
                console.error("Error fetching terms data:", err);
            }
        };
        fetchTermsData();
    }, []);

    const fetchExchangeRate = async (targetCurrency) => {
        if (!targetCurrency) return;
        const targetCode = typeof targetCurrency === 'string' ? targetCurrency.trim().substring(0, 3) : '';
        const baseCompanyCurrency = companyCurrency ? companyCurrency.trim().substring(0, 3) : '';
        if (!targetCode || !baseCompanyCurrency) return;

        if (targetCode === baseCompanyCurrency) {
            setForm(prev => ({
                ...prev,
                exchange_rate: 1,
                base_currency: baseCompanyCurrency
            }));
            return;
        }

        try {
            const data = await getExchangeRate(baseCompanyCurrency, targetCode);
            if (data.rate) {
                setForm(prev => ({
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
        if (form.currency && companyCurrency && !form.base_currency) {
            fetchExchangeRate(form.currency);
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [form.currency, companyCurrency, form.base_currency]);

    React.useEffect(() => {
        let tQty = 0;
        let tSubtotal = 0;
        items.forEach(i => {
            tQty += Number(i.qty || 0);
            tSubtotal += Number(i.amount || 0);
        });

        let tTaxes = 0;
        taxes.forEach(t => {
            tTaxes += Number(t.amount || 0);
        });

        let grandTotal = tSubtotal + tTaxes;

        setForm(prev => {
            const newBaseAmount = grandTotal * (Number(prev.exchange_rate) || 1);
            if (
                Number(prev.total_quantity) === tQty &&
                Number(prev.total) === tSubtotal &&
                Number(prev.net_total) === tSubtotal &&
                Number(prev.total_taxes_and_charges) === tTaxes &&
                Number(prev.taxes_and_charges_added) === tTaxes &&
                Number(prev.grand_total) === grandTotal &&
                Number(prev.base_amount) === newBaseAmount
            ) {
                return prev;
            }
            return {
                ...prev,
                total_quantity: tQty,
                total: tSubtotal,
                net_total: tSubtotal,
                total_taxes_and_charges: tTaxes,
                taxes_and_charges_added: tTaxes,
                grand_total: grandTotal,
                base_amount: newBaseAmount.toFixed(2)
            };
        });
    }, [items, taxes, form.exchange_rate]);

    useEffect(() => {
        const fetchSeries = async () => {
            try {
                const token = localStorage.getItem('token');
                const headers = token ? { 'Authorization': `Bearer ${token}` } : {};
                const res = await fetch(`${API_BASE_URL}/naming-series-setup/Purchase Invoice?t=${new Date().getTime()}`, { method: "GET", headers });
                if (res.ok) {
                    const data = await res.json();
                    if (data && data.series_list) {
                        const seriesArray = data.series_list.split('\n').map(s => s.trim()).filter(s => s);
                        setSeriesOptions(seriesArray);
                        setForm(prev => ({ ...prev, series: prev.series || seriesArray[0] || "" }));
                    } else {
                        setSeriesOptions([]);
                    }
                }
            } catch (err) {
                console.error("Error fetching naming series:", err);
            }
        };
        fetchSeries();
    }, []);

    useEffect(() => {
        if (!id || id === "new") return;
        const fetchInvoice = async () => {
            try {
                console.log("Fetching Purchase Invoice with ID:", id);
                const token = localStorage.getItem("access_token") || localStorage.getItem("token");
                const res = await fetch(`${API_BASE_URL}/purchase-invoices/${id}`, {
                    headers: { "Authorization": `Bearer ${token}` }
                });
                if (res.ok) {
                    const data = await res.json();
                    // Don't overwrite the form if we're returning from a subpage with preserved data
                    if (!location.state?.preservedForm) {
                        setForm(prev => ({ ...prev, ...data }));
                    }
                    if (data.items && !location.state?.preservedItems) setItems(data.items);
                    if (data.taxes && !location.state?.preservedTaxes) setTaxes(data.taxes);
                    if (data.payment_schedule) setPaymentSchedule(data.payment_schedule);
                    if (data.addresses) setAddresses(data.addresses);

                    // Fetch Connections
                    try {
                        fetch(`${API_BASE_URL}/payment-entries/count-by-purchase-invoice/${data.series || id}`, { headers: { "Content-Type": "application/json", ...(token && { "Authorization": `Bearer ${token}` }) } })
                            .then(res => res.json())
                            .then(data => {
                                setPaymentEntryCount(data.count || 0);
                            }).catch(() => setPaymentEntryCount(0));

                        fetch(`${API_BASE_URL}/purchase-invoices/count-returns/${data.series || id}`, { headers: { "Content-Type": "application/json", ...(token && { "Authorization": `Bearer ${token}` }) } })
                            .then(res => res.json())
                            .then(data => {
                                setDebitNoteCount(data.count || 0);
                            }).catch(() => setDebitNoteCount(0));
                    } catch (e) {
                        console.error("Error fetching connections counts:", e);
                    }
                }
            } catch (err) {
                console.error("Error fetching purchase invoice:", err);
            }
        };
        fetchInvoice();
    }, [id]);

    const fetchAddresses = async () => {
        setAddressLoading(true);
        try {
            const token = localStorage.getItem('access_token') || localStorage.getItem('token');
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

    const handleChange = (field, value) => {
        if (field === "currency" && value) {
            fetchExchangeRate(value);
        }
        if (field === "supplier" && value && value !== "CREATE_NEW") {
            const selectedSupplier = suppliers.find(s => s.supplier_name === value || s.name === value || (s.id && s.id.toString() === value));
            if (selectedSupplier && (selectedSupplier.supplier_code || selectedSupplier.name)) {
                const token = localStorage.getItem('access_token') || localStorage.getItem('token');
                const linkName = selectedSupplier.supplier_code || selectedSupplier.name;
                fetch(`${API_BASE_URL}/addresses?link_doctype=Supplier&link_name=${linkName}`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        const addrs = Array.isArray(data) ? data : (data.data || []);
                        if (addrs.length > 0) {
                            setAddresses(addrs.map(a => ({
                                address_id: a.id,
                                address_title: a.address_title,
                                address_type: a.address_type || "Office",
                                is_primary_address: a.is_primary_address || false,
                                is_shipping_address: a.is_shipping_address || false,
                                city: a.city,
                                country: a.country,
                                address_line1: a.address_line1,
                                address_line2: a.address_line2
                            })));
                        } else {
                            setAddresses([]);
                        }
                    })
                    .catch(err => console.error("Error fetching supplier addresses:", err));
            }
        }

        setForm(prev => {
            const newData = { ...prev, [field]: value };
            if (field === "payment_terms" && value && value !== "CREATE_NEW") {
                const foundTemplate = paymentTermTemplates.find(t =>
                    t.template_name === value || t.name === value || (t.id && t.id.toString() === value)
                );

                if (foundTemplate && foundTemplate.rows) {
                    const netTotal = newData.grand_total || newData.total || 0;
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

    const handleAmendDocument = async () => {
        if (!window.confirm("Are you sure you want to amend this purchase invoice? It will revert to a draft.")) return;
        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const res = await fetch(`${API_BASE_URL}/purchase-invoices/${id}/amend`, {
                method: "POST",
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (res.ok) {
                alert("Purchase Invoice amended successfully.");
                window.location.reload();
            } else {
                const errorData = await res.json();
                alert(`Failed to amend: ${errorData.detail || "Unknown error"}`);
            }
        } catch (e) {
            alert("Error amending document.");
        }
    };

    const handleSave = async (newStatus) => {
        // Validation for required fields
        const requiredFields = [
            { field: 'series', label: 'Series' },
            { field: 'date', label: 'Date' },
            { field: 'supplier', label: 'Supplier' },
            { field: 'cost_center', label: 'Cost Center' }
        ];
        const missingFields = requiredFields.filter(r => !form[r.field]);
        if (missingFields.length > 0) {
            alert(`Please fill in all required fields: ${missingFields.map(f => f.label).join(', ')}`);
            return;
        }

        const formatDate = (dateStr) => {
            if (!dateStr || dateStr === "") return null;
            if (dateStr.includes('-')) {
                const parts = dateStr.split('-');
                if (parts[0].length === 4) return dateStr;
                if (parts.length === 3) return `${parts[2]}-${parts[1]}-${parts[0]}`;
            }
            return dateStr;
        };

        const payload = {
            ...form,
            status: newStatus || form.status,
            date: formatDate(form.date),
            due_date: formatDate(form.due_date),
            supplier_invoice_date: formatDate(form.supplier_invoice_date),
            addresses: addresses,
            taxes_and_charges_added: parseFloat(form.taxes_and_charges_added) || 0,
            taxes_and_charges_deducted: parseFloat(form.taxes_and_charges_deducted) || 0,
            total_taxes_and_charges: parseFloat(form.total_taxes_and_charges) || 0,
            grand_total: parseFloat(form.grand_total) || 0,
            recoverable_standard_rated_expenses: parseFloat(form.recoverable_standard_rated_expenses) || 0,
            availed_itc_integrated_tax: form.availed_itc_integrated_tax ? parseFloat(form.availed_itc_integrated_tax) : null,
            availed_itc_central_tax: form.availed_itc_central_tax ? parseFloat(form.availed_itc_central_tax) : null,
            availed_itc_state_tax: form.availed_itc_state_tax ? parseFloat(form.availed_itc_state_tax) : null,
            availed_itc_cess: form.availed_itc_cess ? parseFloat(form.availed_itc_cess) : null,
            items: items.map(item => ({
                ...item,
                qty: parseFloat(item.qty) || 0,
                rate: parseFloat(item.rate) || 0,
                amount: parseFloat(item.amount) || 0
            })),
            taxes: taxes.map(tax => ({
                ...tax,
                tax_rate: parseFloat(tax.tax_rate) || 0,
                amount: parseFloat(tax.amount) || 0,
                total: parseFloat(tax.total) || 0
            })),
            payment_schedule: payment_schedule.map(ps => ({
                payment_term: ps.payment_term,
                description: ps.description,
                due_date: formatDate(ps.due_date),
                invoice_portion: parseFloat(ps.invoice_portion) || 0,
                payment_amount: parseFloat(ps.payment_amount) || 0
            }))
        };

        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const res = await fetch(`${API_BASE_URL}/purchase-invoices/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                const responseData = await res.json();
                let msg = "Purchase Invoice saved successfully!";
                if (newStatus === "Submitted") msg = "Purchase Invoice submitted successfully!";
                if (newStatus === "Cancelled") msg = "Purchase Invoice cancelled successfully!";
                if (newStatus === "Draft") msg = "Purchase Invoice amended successfully!";
                alert(msg);

                if (responseData.series && responseData.series !== id) {
                    navigate(`/purchase-invoices/${responseData.series}`);
                } else {
                    setForm(prev => ({ ...prev, status: newStatus || prev.status, series: responseData.series || prev.series }));
                }
            } else {
                const err = await res.json();
                alert(`Failed to save: ${err.detail || err.message || "Unknown error"}`);
            }
        } catch (e) {
            console.error(e);
            alert("Error saving Purchase Invoice");
        }
    };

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
    .so-btn-primary { background: #099268; color: #ffffff; border: 1px solid transparent; }
    .so-btn-primary:hover { background: #087f5b; }
    
    .so-body { flex: 1; display: flex; overflow: hidden; }
    .so-sidebar { width: 260px; flex-shrink: 0; background: #fcfdfe; border-right: 1px solid #e2e8f0; display: flex; flex-direction: column; overflow-y: auto; padding-bottom: 24px; }
    .so-avatar-block { padding: 40px 20px 20px; display: flex; justify-content: center; align-items: center; }
    .so-avatar-box { width: 140px; height: 140px; background: #dce4ed; border-radius: 28px; display: flex; flex-direction: column; align-items: center; justify-content: center; box-shadow: 0 4px 20px rgba(0,0,0,0.03); }
    .so-avatar-initials { font-family: 'Sora', sans-serif; font-size: 38px; font-weight: 800; color: #576880; line-height: 1; margin-bottom: 8px; letter-spacing: -1px; }
    .so-avatar-name { font-size: 14px; font-weight: 500; color: #576880; text-transform: lowercase; }
    
    .so-nav { padding: 0 20px 30px; display: flex; flex-direction: column; gap: 10px; }
    .so-nav-link { display: flex; align-items: center; padding: 12px 16px; border-radius: 10px; font-size: 14.5px; font-weight: 500; color: #76879e; cursor: pointer; transition: all 0.2s; border: none; background: transparent; text-align: left; }
    .so-nav-link:hover { color: #2e3a4f; background: #f1f5f9; }
    .so-nav-link.active { background: #e8f7ee; color: #159a68; font-weight: 600; }
    .so-sub-nav-link:hover { background: #f1f5f9; }
    
    .so-meta-divider { height: 1px; background: #eef2f6; margin: 0 20px 20px; }
    .so-meta-list { padding: 0 20px; display: flex; flex-direction: column; gap: 20px; }
    
    .so-main { flex: 1; overflow-y: auto; padding: 28px 32px 40px; background: #f4f5fa; }
    .so-card { background: #ffffff; border: 1px solid #e9ecf2; border-radius: 12px; padding: 24px; margin-bottom: 20px; box-shadow: 0 2px 8px rgba(15,14,30,0.03); }
    .so-card-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 22px; padding-bottom: 14px; border-bottom: 1px solid #f1f5f9; cursor: pointer; }
    .so-card-header-left { display: flex; align-items: center; gap: 12px; }
    .so-card-title { font-family: 'Sora', sans-serif; font-size: 14.5px; font-weight: 700; color: #0f172a; }
    
    .so-fg { display: flex; flex-direction: column; gap: 6px; margin-bottom: 16px; }
    .so-label { font-size: 12px; font-weight: 600; color: #475569; letter-spacing: 0.3px; }
    .so-star { color: #ef4444; }
    .so-input, .so-select { height: 38px; padding: 0 11px; border: 1px solid #cbd5e1; border-radius: 7px; font-size: 13.5px; font-family: 'DM Sans', sans-serif; color: #1e293b; background: #ffffff; outline: none; width: 100%; transition: border-color 0.15s, box-shadow 0.15s; }
    .so-input:focus, .so-select:focus { border-color: #099268; box-shadow: 0 0 0 3px rgba(9,146,104,0.08); }
    
    .checkbox-group { display: flex; align-items: center; gap: 8px; margin-bottom: 12px; }
    .checkbox-group input[type="checkbox"] { width: 16px; height: 16px; accent-color: #099268; cursor: pointer; }
    .checkbox-group label { font-size: 13px; color: #475569; cursor: pointer; }
    
    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
    `;

    return (
        <>
            <style>{css}</style>
            <div className="so-shell">
                <div className="so-topbar">
                    <div className="so-topbar-left">
                        <div className="so-topbar-icon">
                            <svg viewBox="0 0 24 24" style={{ width: 15, height: 15, stroke: "#fff", fill: "none", strokeWidth: 2 }}>
                                <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                                <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
                                <line x1="12" y1="22.08" x2="12" y2="12" />
                            </svg>
                        </div>
                        <span className="so-topbar-title">
                            Purchase Invoice: {id}
                        </span>
                    </div>
                    <div className="so-topbar-right">
                        {form.status !== "Submitted" && form.status !== "Cancelled" && (
                            <div style={{ display: "flex", gap: "10px" }}>
                                <button className="so-btn" style={{ background: '#cbd5e1', color: '#1e293b' }} onClick={() => handleSave()}>
                                    Save
                                </button>
                                <button className="so-btn so-btn-primary" onClick={() => handleSave("Submitted")}>
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}>
                                        <polyline points="20 6 9 17 4 12" />
                                    </svg>
                                    Submit
                                </button>
                            </div>
                        )}
                        {form.status === "Submitted" && (
                            <div style={{ display: "flex", gap: "10px", position: "relative" }}>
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
                                            onMouseDown={() => navigate('/payment-entries/new', { state: { sourceData: { ...form, items, taxes, payment_schedule, advances, isFromPurchaseInvoice: true } } })}
                                        >
                                            Payment Entry
                                        </div>
                                        <div
                                            style={{ padding: "10px 16px", cursor: "pointer", borderRadius: "8px", fontSize: "14px", color: "#334155" }}
                                            onMouseEnter={(e) => { e.currentTarget.style.background = "#f8fafc"; }}
                                            onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
                                            onMouseDown={() => navigate('/purchase-invoices/new', { state: { sourceData: { ...form, items, taxes, payment_schedule, addresses, isFromPurchaseInvoice: true, is_return: true, original_invoice_id: id } } })}
                                        >
                                            Debit Note
                                        </div>
                                    </div>
                                )}
                                <button className="so-btn so-btn-primary" style={{ background: "#ef4444" }} onClick={() => handleSave("Cancelled")}>
                                    Cancel
                                </button>
                            </div>
                        )}
                        {form.status === "Cancelled" && (
                            <button className="so-btn so-btn-primary" style={{ background: "#3b82f6" }} onClick={handleAmendDocument}>
                                Amend
                            </button>
                        )}
                    </div>
                </div>

                <div className="so-body">
                    <aside className="so-sidebar">
                        <div className="so-avatar-block">
                            <div className="so-avatar-box">
                                <span className="so-avatar-initials">PI</span>
                                <span className="so-avatar-name">{form.supplier || "Purchase Invoice"}</span>
                            </div>
                        </div>

                        <div className="so-nav">
                            {navLinks.map(link => (
                                <button
                                    type="button"
                                    key={link}
                                    className={`so-nav-link ${activeTab === link ? "active" : ""}`}
                                    onClick={() => setActiveTab(link)}
                                >
                                    {link}
                                </button>
                            ))}
                            {/* Connections */}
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

                                        {/* Payment Entry */}
                                        <div
                                            style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 12px", borderRadius: "6px", cursor: "pointer", transition: "0.2s" }}
                                            className="so-sub-nav-link"
                                        >
                                            <span onClick={() => { navigate(`/payment-entries?purchase_invoice_id=${form.series || id}`); }} style={{ fontSize: "13px", color: "#475569", flex: 1, fontWeight: 500 }}>Payment Entry</span>
                                            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                                <span style={{ fontSize: "11px", fontWeight: 600, color: "#4361ee", background: "#e0e7ff", padding: "2px 6px", borderRadius: "10px" }}>{paymentEntryCount}</span>
                                                <button type="button" onClick={(e) => {
                                                    e.stopPropagation();
                                                    navigate('/payment-entries/new', { state: { sourceData: { ...form, items, taxes, payment_schedule, advances, isFromPurchaseInvoice: true } } });
                                                }} style={{ background: "none", border: "none", color: "#64748b", cursor: "pointer", display: "flex", alignItems: "center" }}><Plus size={14} /></button>
                                            </div>
                                        </div>

                                        {/* Debit Note */}
                                        <div
                                            style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 12px", borderRadius: "6px", cursor: "pointer", transition: "0.2s" }}
                                            className="so-sub-nav-link"
                                        >
                                            <span onClick={() => { navigate(`/purchase-invoices?is_return=true&return_against=${form.series || id}`); }} style={{ fontSize: "13px", color: "#475569", flex: 1, fontWeight: 500 }}>Debit Note</span>
                                            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                                <span style={{ fontSize: "11px", fontWeight: 600, color: "#4361ee", background: "#e0e7ff", padding: "2px 6px", borderRadius: "10px" }}>{debitNoteCount}</span>
                                                <button type="button" onClick={(e) => {
                                                    e.stopPropagation();
                                                    navigate('/purchase-invoices/new', { state: { sourceData: { ...form, is_return: true, return_against: form.series || id } } });
                                                }} style={{ background: "none", border: "none", color: "#64748b", cursor: "pointer", display: "flex", alignItems: "center" }}><Plus size={14} /></button>
                                            </div>
                                        </div>

                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="so-meta-divider"></div>

                        <div className="so-meta-list">
                            <RecordSidebar
                                doctype="purchase-invoices"
                                docId={id || "new"}
                                assignedTo={assignedTo}
                                onAssignedTo={setAssignedTo}
                                ownerOptions={[]}
                                tags={tags.join(", ")}
                                onTagsChange={(newTags) => setTags(newTags.split(",").map(t => t.trim()).filter(Boolean))}
                                pendingAttachments={pendingAttachments}
                                onAddPendingAttachment={(file) => setPendingAttachments(prev => [...prev, file])}
                                onRemovePendingAttachment={() => { }}
                                refreshTrigger={sidebarRefresh}
                            />
                        </div>
                    </aside>

                    <main className="so-main">
                        <fieldset disabled={form.status === "Submitted" || form.status === "Cancelled"} style={{ border: 'none', padding: 0, margin: 0, minWidth: 0 }}>
                            {activeTab === "Details" && (
                                <>
                                    {/* General Details */}
                                    <div className="so-card" style={{ padding: '24px', marginBottom: '24px' }}>
                                        <div className="grid-2">
                                            <div>
                                                <div className="so-fg">
                                                    <label className="so-label">Series <span className="so-star">*</span></label>
                                                    <ClickToCopy text={form.series} disabled={form.status === "Submitted" || form.status === "Cancelled"}>
                                                        {id && form.series && !seriesOptions.includes(form.series) ? (
                                                            <input
                                                                className="so-input"
                                                                type="text"
                                                                value={form.series}
                                                                readOnly
                                                                style={{ background: "#f1f5f9", cursor: "not-allowed", color: "#475569" }}
                                                            />
                                                        ) : (
                                                            <select className="so-select" value={form.series || ""} onChange={e => handleChange("series", e.target.value)}>
                                                                {seriesOptions.map((opt, i) => (
                                                                    <option key={i} value={opt}>{opt}</option>
                                                                ))}
                                                            </select>
                                                        )}
                                                    </ClickToCopy>
                                                </div>
                                                <div className="so-fg">
                                                    <label className="so-label">Supplier <span className="so-star">*</span></label>
                                                    <ClickToCopy text={form.supplier} disabled={form.status === "Submitted" || form.status === "Cancelled"}>
                                                        <SearchableSelect
                                                            options={suppliers.map(s => ({ value: s.supplier_name || s.name || s.id, label: s.supplier_name || s.name }))}
                                                            value={form.supplier}
                                                            onChange={(val) => handleChange("supplier", val)}
                                                            placeholder="Select a supplier..."
                                                            onCreateNew={() => navigate('/create-supplier', { state: { returnTo: location.pathname, preservedForm: form, preservedItems: items } })}
                                                            disabled={form.status === "Submitted" || form.status === "Cancelled"}
                                                        />
                                                    </ClickToCopy>
                                                </div>
                                                <div className="so-fg" style={{ marginTop: '16px' }}>
                                                    <label className="so-label">Due Date</label>
                                                    <input type="date" className="so-input" value={form.due_date} onChange={e => handleChange("due_date", e.target.value)} disabled={form.status === "Submitted" || form.status === "Cancelled"} />
                                                </div>
                                            </div>
                                            <div>
                                                <div className="so-fg">
                                                    <label className="so-label">Date <span className="so-star">*</span></label>
                                                    <style>{`.hide-date-icon::-webkit-calendar-picker-indicator { display: none; }`}</style>
                                                    <ClickToCopy text={form.date} disabled={form.status === "Submitted" || form.status === "Cancelled"}>
                                                        <input
                                                            type="date"
                                                            className="so-input hide-date-icon"
                                                            value={form.date}
                                                            onChange={(e) => handleChange("date", e.target.value)}
                                                            readOnly={!form.edit_posting_date_and_time || form.status === "Submitted" || form.status === "Cancelled"}
                                                            style={(!form.edit_posting_date_and_time || form.status === "Submitted" || form.status === "Cancelled") ? { background: "#f1f5f9", cursor: "not-allowed", color: "#475569" } : { cursor: "pointer" }}
                                                            onClick={(e) => { if (form.edit_posting_date_and_time && form.status !== "Submitted" && form.status !== "Cancelled" && e.target.showPicker) e.target.showPicker(); }}
                                                        />
                                                    </ClickToCopy>
                                                </div>
                                                <div className="so-fg">
                                                    <label className="so-label">Posting Time</label>
                                                    <style>{`.hide-time-icon::-webkit-calendar-picker-indicator { display: none; }`}</style>
                                                    <input
                                                        type="time"
                                                        step="1"
                                                        className="so-input hide-time-icon"
                                                        value={form.posting_time}
                                                        onChange={(e) => handleChange("posting_time", e.target.value)}
                                                        readOnly={!form.edit_posting_date_and_time || form.status === "Submitted" || form.status === "Cancelled"}
                                                        style={(!form.edit_posting_date_and_time || form.status === "Submitted" || form.status === "Cancelled") ? { background: "#f1f5f9", cursor: "not-allowed", color: "#475569" } : { cursor: "pointer" }}
                                                        onClick={(e) => { if (form.edit_posting_date_and_time && form.status !== "Submitted" && form.status !== "Cancelled" && e.target.showPicker) e.target.showPicker(); }}
                                                    />
                                                </div>
                                                <div className="checkbox-group" style={{ marginTop: '8px' }}>
                                                    <input type="checkbox" id="edit_posting" checked={form.edit_posting_date_and_time} onChange={e => handleChange("edit_posting_date_and_time", e.target.checked)} disabled={form.status === "Submitted" || form.status === "Cancelled"} />
                                                    <label htmlFor="edit_posting">Edit Posting Date and Time</label>
                                                </div>
                                            </div>
                                        </div>

                                        <div style={{ marginTop: '12px' }}>
                                            <div className="checkbox-group">
                                                <input type="checkbox" id="is_paid" checked={form.is_paid} onChange={e => handleChange("is_paid", e.target.checked)} disabled={form.status === "Submitted" || form.status === "Cancelled"} />
                                                <label htmlFor="is_paid">Is Paid</label>
                                            </div>
                                            <div className="checkbox-group">
                                                <input type="checkbox" id="is_return" checked={form.is_return} onChange={e => handleChange("is_return", e.target.checked)} disabled={form.status === "Submitted" || form.status === "Cancelled"} />
                                                <label htmlFor="is_return">Is Return (Debit Note)</label>
                                            </div>
                                            <div className="checkbox-group">
                                                <input type="checkbox" id="apply_tax" checked={form.apply_tax_withholding_amount} onChange={e => handleChange("apply_tax_withholding_amount", e.target.checked)} disabled={form.status === "Submitted" || form.status === "Cancelled"} />
                                                <label htmlFor="apply_tax">Apply Tax Withholding Amount</label>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Supplier Invoice */}
                                    <div className="so-card" style={{ marginTop: '24px' }}>
                                        <div className="so-card-header" onClick={() => setIsSupplierInvoiceOpen(!isSupplierInvoiceOpen)}>
                                            <div className="so-card-header-left">
                                                <span className="so-card-title">Supplier Invoice</span>
                                                {isSupplierInvoiceOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                            </div>
                                        </div>
                                        {isSupplierInvoiceOpen && (
                                            <div className="grid-2">
                                                <div className="so-fg">
                                                    <label className="so-label">Supplier Invoice No</label>
                                                    <input type="text" className="so-input" value={form.supplier_invoice_no} onChange={e => handleChange("supplier_invoice_no", e.target.value)} />
                                                </div>
                                                <div className="so-fg">
                                                    <label className="so-label">Supplier Invoice Date</label>
                                                    <input type="date" className="so-input" value={form.supplier_invoice_date} onChange={e => handleChange("supplier_invoice_date", e.target.value)} />
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {/* Accounting Dimensions */}
                                    <div className="so-card">
                                        <div className="so-card-header" onClick={() => setIsAccountingOpen(!isAccountingOpen)}>
                                            <div className="so-card-header-left">
                                                <span className="so-card-title">Accounting Dimensions</span>
                                                {isAccountingOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                            </div>
                                        </div>
                                        {isAccountingOpen && (
                                            <div className="grid-2">
                                                <div className="so-fg">
                                                    <label className="so-label">Cost Center <span className="so-star">*</span></label>
                                                    <SearchableSelect
                                                        options={costCenters.map(cc => ({ value: cc.name || cc.cost_center_name || cc.id, label: cc.name || cc.cost_center_name || cc.id || JSON.stringify(cc) }))}
                                                        value={form.cost_center}
                                                        onChange={(val) => handleChange("cost_center", val)}
                                                        placeholder="Select Cost Center..."
                                                        isReadOnly={form.status === "Submitted" || form.status === "Cancelled"}
                                                        onCreateNew={() => navigate('/cost-centers/new', { state: { returnTo: location.pathname, preservedForm: form, preservedItems: items, preservedTaxes: taxes } })}
                                                        createNewText="+ Create a new Cost Center"
                                                        disabled={form.status === "Submitted" || form.status === "Cancelled"}
                                                    />
                                                </div>
                                                <div className="so-fg">
                                                    <label className="so-label">Project</label>
                                                    <SearchableSelect
                                                        options={projects.map(p => ({ value: p.name || p.project_name || p.id, label: p.name || p.project_name || p.id || JSON.stringify(p) }))}
                                                        value={form.project}
                                                        onChange={(val) => handleChange("project", val)}
                                                        placeholder="Select Project..."
                                                        isReadOnly={form.status === "Submitted" || form.status === "Cancelled"}
                                                        onCreateNew={() => navigate('/create-project', { state: { returnTo: location.pathname, preservedForm: form, preservedItems: items, preservedTaxes: taxes } })}
                                                        createNewText="+ Create a new Project"
                                                        disabled={form.status === "Submitted" || form.status === "Cancelled"}
                                                    />
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {/* Currency and Price List */}
                                    <div className="so-card">
                                        <div className="so-card-header" onClick={() => setIsCurrencyOpen(!isCurrencyOpen)}>
                                            <div className="so-card-header-left">
                                                <span className="so-card-title">Currency and Price List</span>
                                                {isCurrencyOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                            </div>
                                        </div>
                                        {isCurrencyOpen && (
                                            <div className="grid-2">
                                                <div>
                                                    <div className="so-fg">
                                                        <label className="so-label">Currency</label>
                                                        <SearchableSelect
                                                            options={currencies.map(c => ({ value: c.name || c.currency_name || c.id, label: c.name || c.currency_name || c.id || JSON.stringify(c) }))}
                                                            value={form.currency}
                                                            onChange={(val) => handleChange("currency", val)}
                                                            placeholder="Select Currency..."
                                                            isReadOnly={form.status === "Submitted" || form.status === "Cancelled"}
                                                            onCreateNew={() => navigate('/currencies/new', { state: { returnTo: location.pathname, preservedForm: form, preservedItems: items, preservedTaxes: taxes } })}
                                                            createNewText="+ Create a new Currency"
                                                            disabled={form.status === "Submitted" || form.status === "Cancelled"}
                                                        />
                                                    </div>
                                                    {form.currency && companyCurrency && form.currency.trim().substring(0, 3) !== companyCurrency.trim().substring(0, 3) && (
                                                        <>
                                                            <div className="so-fg">
                                                                <label className="so-label">Exchange Rate</label>
                                                                <input
                                                                    type="number"
                                                                    className="so-input"
                                                                    name="exchange_rate"
                                                                    value={form.exchange_rate ?? ''}
                                                                    onChange={(e) => handleChange("exchange_rate", e.target.value)}
                                                                />
                                                                <div style={{ fontSize: '12px', color: '#6c757d', marginTop: '4px' }}>
                                                                    1 = {form.currency || '[?]'} {companyCurrency || ''}
                                                                </div>
                                                            </div>
                                                            <div className="so-fg">
                                                                <label className="so-label">Base Currency</label>
                                                                <input
                                                                    type="text"
                                                                    className="so-input bg-gray-50"
                                                                    name="base_currency"
                                                                    value={form.base_currency || ''}
                                                                    readOnly
                                                                />
                                                            </div>
                                                            <div className="so-fg">
                                                                <label className="so-label">Base Amount</label>
                                                                <input
                                                                    type="number"
                                                                    className="so-input"
                                                                    name="base_amount"
                                                                    value={form.base_amount ?? ''}
                                                                    onChange={(e) => handleChange("base_amount", e.target.value)}
                                                                />
                                                            </div>
                                                        </>
                                                    )}
                                                    <div className="checkbox-group">
                                                        <input type="checkbox" id="use_trans_date" checked={form.use_transaction_date_exchange_rate} onChange={e => handleChange("use_transaction_date_exchange_rate", e.target.checked)} />
                                                        <label htmlFor="use_trans_date">Use Transaction Date Exchange Rate</label>
                                                    </div>
                                                </div>
                                                <div>
                                                    <div className="so-fg">
                                                        <label className="so-label">Price List</label>
                                                        <SearchableSelect
                                                            options={priceLists.map(pl => ({ value: pl.name || pl.price_list_name || pl.id, label: pl.name || pl.price_list_name || pl.id || JSON.stringify(pl) }))}
                                                            value={form.price_list}
                                                            onChange={(val) => handleChange("price_list", val)}
                                                            placeholder="Select Price List..."
                                                            isReadOnly={form.status === "Submitted" || form.status === "Cancelled"}
                                                            onCreateNew={() => navigate('/price-lists/new', { state: { returnTo: location.pathname, preservedForm: form, preservedItems: items, preservedTaxes: taxes } })}
                                                            createNewText="+ Create a new Price List"
                                                            disabled={form.status === "Submitted" || form.status === "Cancelled"}
                                                        />
                                                    </div>
                                                    <div className="checkbox-group">
                                                        <input type="checkbox" id="ignore_pricing" checked={form.ignore_pricing_rule} onChange={e => handleChange("ignore_pricing_rule", e.target.checked)} />
                                                        <label htmlFor="ignore_pricing">Ignore Pricing Rule</label>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {/* Items */}
                                    <div className="so-card">
                                        <div className="so-card-header" onClick={() => setIsItemsOpen(!isItemsOpen)}>
                                            <div className="so-card-header-left">
                                                <span className="so-card-title">Items</span>
                                                {isItemsOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                            </div>
                                        </div>
                                        {isItemsOpen && (
                                            <div>
                                                <div className="grid-2" style={{ marginBottom: "16px" }}>
                                                    <div className="so-fg">
                                                        <label className="so-label">Scan Barcode</label>
                                                        <input type="text" className="so-input" value={form.scan_barcode} onChange={e => handleChange("scan_barcode", e.target.value)} />
                                                    </div>
                                                    <div>
                                                        <div className="checkbox-group">
                                                            <input type="checkbox" id="update_stock" checked={form.update_stock} onChange={e => handleChange("update_stock", e.target.checked)} />
                                                            <label htmlFor="update_stock">Update Stock</label>
                                                        </div>
                                                        <div className="checkbox-group">
                                                            <input type="checkbox" id="is_sub" checked={form.is_subcontracted} onChange={e => handleChange("is_subcontracted", e.target.checked)} />
                                                            <label htmlFor="is_sub">Is Subcontracted</label>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="so-fg">
                                                    <label className="so-label" style={{ textTransform: "none" }}>Items</label>
                                                    <ItemTable isReadOnly={form.status === "Submitted" || form.status === "Cancelled"} items={items} setItems={setItems} currency={form.currency || ""} />
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {/* Taxes and Charges */}
                                    <div className="so-card">
                                        <div className="so-card-header" onClick={() => setIsTaxesOpen(!isTaxesOpen)}>
                                            <div className="so-card-header-left">
                                                <span className="so-card-title">Taxes and Charges</span>
                                                {isTaxesOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                            </div>
                                        </div>
                                        {isTaxesOpen && (
                                            <div>
                                                <div className="grid-2" style={{ gridTemplateColumns: "1fr 1fr 1fr", marginBottom: "16px" }}>
                                                    <div className="so-fg">
                                                        <label className="so-label">Tax Category</label>
                                                        <SearchableSelect
                                                            options={taxCategories.map(tc => ({ value: tc.title || tc.name || tc.tax_category_name || tc.id, label: tc.title || tc.name || tc.tax_category_name || tc.id || JSON.stringify(tc) }))}
                                                            value={form.tax_category}
                                                            onChange={(val) => handleChange("tax_category", val)}
                                                            placeholder="Select Tax Category..."
                                                            isReadOnly={form.status === "Submitted" || form.status === "Cancelled"}
                                                            onCreateNew={() => navigate('/create-tax-category', { state: { returnTo: location.pathname, preservedForm: form, preservedItems: items, preservedTaxes: taxes } })}
                                                            createNewText="+ Create a new Tax Category"
                                                            disabled={form.status === "Submitted" || form.status === "Cancelled"}
                                                        />
                                                    </div>
                                                    <div className="so-fg">
                                                        <label className="so-label">Shipping Rule</label>
                                                        <input type="text" className="so-input" value={form.shipping_rule} onChange={e => handleChange("shipping_rule", e.target.value)} />
                                                    </div>
                                                    <div className="so-fg">
                                                        <label className="so-label">Incoterm</label>
                                                        <input type="text" className="so-input" value={form.incoterm} onChange={e => handleChange("incoterm", e.target.value)} />
                                                    </div>
                                                </div>
                                                <div className="so-fg" style={{ width: "33%" }}>
                                                    <label className="so-label">Purchase Taxes and Charges Template</label>
                                                    <SearchableSelect
                                                        options={purchaseTaxesTemplates.map(t => ({ value: t.name || t.title || t.id, label: t.name || t.title || t.id || JSON.stringify(t) }))}
                                                        value={form.purchase_taxes_and_charges_template}
                                                        onChange={(val) => {
                                                            handleChange("purchase_taxes_and_charges_template", val);
                                                            fetchAndApplyTaxTemplate(val, purchaseTaxesTemplates, setTaxes);
                                                        }}
                                                        placeholder="Select Template..."
                                                        isReadOnly={form.status === "Submitted" || form.status === "Cancelled"}
                                                        onCreateNew={() => navigate('/purchase-taxes-templates/new', { state: { returnTo: location.pathname, preservedForm: form, preservedItems: items, preservedTaxes: taxes } })}
                                                        createNewText="+ Create a new Template"
                                                        disabled={form.status === "Submitted" || form.status === "Cancelled"}
                                                    />
                                                </div>

                                                <div className="so-fg" style={{ marginTop: "16px" }}>
                                                    <label className="so-label" style={{ textTransform: "none" }}>Purchase Taxes and Charges</label>
                                                    <PurchaseTaxTable
                                                        taxes={taxes}
                                                        setTaxes={setTaxes}
                                                        subtotal={form.total || 0}
                                                        totalQuantity={form.total_quantity || 0}
                                                    />
                                                </div>

                                                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '24px' }}>
                                                    <div style={{ width: '50%', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                                        <div className="so-fg">
                                                            <label className="so-label">Taxes and Charges Added ({form?.currency || companyCurrency || ''})</label>
                                                            <input type="text" className="so-input" style={{ background: "#f8fafc", borderColor: "transparent" }} readOnly value={form.taxes_and_charges_added} />
                                                        </div>
                                                        <div className="so-fg">
                                                            <label className="so-label">Taxes and Charges Deducted ({form?.currency || companyCurrency || ''})</label>
                                                            <input type="text" className="so-input" style={{ background: "#f8fafc", borderColor: "transparent" }} readOnly value={form.taxes_and_charges_deducted} />
                                                        </div>
                                                        <div className="so-fg">
                                                            <label className="so-label">Total Taxes and Charges ({form?.currency || companyCurrency || ''})</label>
                                                            <input type="text" className="so-input" style={{ background: "#f8fafc", borderColor: "transparent" }} readOnly value={form.total_taxes_and_charges} />
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {/* Totals */}
                                    <div className="so-card">
                                        <div className="so-card-header" onClick={() => setIsTotalsOpen(!isTotalsOpen)}>
                                            <div className="so-card-header-left">
                                                <span className="so-card-title">Totals</span>
                                                {isTotalsOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                            </div>
                                        </div>
                                        {isTotalsOpen && (
                                            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                                                <div style={{ width: '50%', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                                    <div className="so-fg">
                                                        <label className="so-label">Grand Total ({form?.currency || companyCurrency || ''})</label>
                                                        <input type="text" className="so-input" style={{ background: "#f8fafc", borderColor: "transparent" }} readOnly value={form.grand_total} />
                                                    </div>
                                                    <div className="checkbox-group">
                                                        <input type="checkbox" id="round_off" checked={form.use_company_default_round_off_cost_center} onChange={e => handleChange("use_company_default_round_off_cost_center", e.target.checked)} />
                                                        <label htmlFor="round_off">Use Company Default Round Off Cost Center</label>
                                                    </div>
                                                    <div className="so-fg">
                                                        <label className="so-label">Total Advance ({form?.currency || companyCurrency || ''})</label>
                                                        <input type="text" className="so-input" style={{ background: "#f8fafc", borderColor: "transparent" }} readOnly value={form.total_advance} />
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {/* Additional Discount */}
                                    <div className="so-card">
                                        <div className="so-card-header" onClick={() => setIsAdditionalDiscountOpen(!isAdditionalDiscountOpen)}>
                                            <div className="so-card-header-left">
                                                <span className="so-card-title">Additional Discount</span>
                                                {isAdditionalDiscountOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                            </div>
                                        </div>
                                        {isAdditionalDiscountOpen && (
                                            <div className="grid-2">
                                                <div className="so-fg">
                                                    <label className="so-label">Apply Additional Discount On</label>
                                                    <select className="so-select" value={form.apply_additional_discount_on} onChange={e => handleChange("apply_additional_discount_on", e.target.value)}>
                                                        <option>Grand Total</option>
                                                        <option>Net Total</option>
                                                    </select>
                                                </div>
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                                    <div className="so-fg">
                                                        <label className="so-label">Additional Discount Percentage</label>
                                                        <input type="text" className="so-input" value={form.additional_discount_percentage} onChange={e => handleChange("additional_discount_percentage", e.target.value)} />
                                                    </div>
                                                    <div className="so-fg">
                                                        <label className="so-label">Additional Discount Amount ({form?.currency || companyCurrency || ''})</label>
                                                        <input type="text" className="so-input" value={form.additional_discount_amount} onChange={e => handleChange("additional_discount_amount", e.target.value)} />
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </>
                            )}

                            {activeTab === "Payments" && (
                                <>
                                    <div className="so-card">
                                        <div className="so-card-header" onClick={() => setIsAdvancePaymentsOpen(!isAdvancePaymentsOpen)}>
                                            <div className="so-card-header-left">
                                                <span className="so-card-title">Advance Payments</span>
                                                {isAdvancePaymentsOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                            </div>
                                        </div>
                                        {isAdvancePaymentsOpen && (
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                                <div className="checkbox-group">
                                                    <input
                                                        type="checkbox"
                                                        id="fifo"
                                                        checked={form.set_advances_and_allocate_fifo}
                                                        onChange={e => handleChange("set_advances_and_allocate_fifo", e.target.checked)}
                                                        disabled={form.status === "Submitted" || form.status === "Cancelled"}
                                                    />
                                                    <label htmlFor="fifo">Set Advances and Allocate (FIFO)</label>
                                                </div>
                                                <div>
                                                    <button type="button" style={{
                                                        border: '1px solid #cbd5e1', background: '#fff', color: '#475569',
                                                        fontSize: '12.5px', padding: '6px 14px', borderRadius: '4px', cursor: 'pointer', fontWeight: 500
                                                    }} disabled={form.status === "Submitted" || form.status === "Cancelled"}>
                                                        Get Advances Paid
                                                    </button>
                                                </div>
                                                <AdvanceTable
                                                    advances={advances}
                                                    setAdvances={setAdvances}
                                                    readOnly={form.status === "Submitted" || form.status === "Cancelled"}
                                                />
                                            </div>
                                        )}
                                    </div>

                                    <div className="so-card">
                                        <div className="so-card-header" onClick={() => setIsWriteOffOpen(!isWriteOffOpen)}>
                                            <div className="so-card-header-left">
                                                <span className="so-card-title">Write Off</span>
                                                {isWriteOffOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                            </div>
                                        </div>
                                        {isWriteOffOpen && (
                                            <div className="so-fg" style={{ width: '50%' }}>
                                                <label className="so-label">Write Off Amount (AED)</label>
                                                <input
                                                    type="text"
                                                    className="so-input"
                                                    value={form.write_off_amount}
                                                    onChange={e => handleChange("write_off_amount", e.target.value)}
                                                    readOnly={form.status === "Submitted" || form.status === "Cancelled"}
                                                />
                                            </div>
                                        )}
                                    </div>
                                </>
                            )}

                            {activeTab === "Address & Contact" && (
                                <div className="so-card">
                                    <div className="so-card-header">
                                        <span className="so-card-title">Address</span>
                                    </div>
                                    <div className="section-title-wrapper">
                                        <h3 className="section-title" style={{ fontSize: '13px', marginBottom: '16px', color: '#475569' }}>Dynamic Mapped Office Locations</h3>
                                    </div>

                                    <div className="search-field-control-container" style={{ marginBottom: '20px', position: 'relative' }}>
                                        <label className="search-box-label" style={{ fontSize: "13px", fontWeight: "400", color: "#475569", display: "block", marginBottom: "8px" }}>Select Address Link Entry Node (Type to search, or open options pool) *</label>
                                        <input
                                            type="text"
                                            className="search-as-you-type-input-box"
                                            placeholder="🔍 Search address title or city locations..."
                                            value={addressSearchQuery}
                                            onFocus={() => { if (form.status !== "Submitted" && form.status !== "Cancelled") { setShowAddressDropdown(true); fetchAddresses(); } }}
                                            onBlur={() => setTimeout(() => setShowAddressDropdown(false), 200)}
                                            onChange={(e) => setAddressSearchQuery(e.target.value)}
                                            style={{ width: "100%", height: "40px", padding: "0 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "13px" }}
                                            disabled={form.status === "Submitted" || form.status === "Cancelled"}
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
                                            No physical address nodes mapped to this invoice yet. Use the search input box above to generate records layout.
                                        </div>
                                    ) : (
                                        <div className="grid-2-fixed" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: '16px' }}>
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
                                                        {form.status !== "Submitted" && form.status !== "Cancelled" && (
                                                            <button type="button" onClick={() => setAddresses(prev => prev.filter((_, i) => i !== idx))} className="btn-drop-card-cross" style={{ background: "none", border: "none", fontSize: "18px", color: "#94a3b8", cursor: "pointer", padding: "0 4px" }}>&times;</button>
                                                        )}
                                                    </div>
                                                    <div className="address-linked-summary-preview-card" style={{ padding: "16px" }}>
                                                        <p style={{ margin: "0 0 8px 0", fontSize: "13px", color: "#334155" }}><strong>Title Identifier:</strong> {addr.address_title}</p>
                                                        <p style={{ margin: "0 0 16px 0", fontSize: "13px", color: "#334155" }}><strong>Mapped Site Target Location:</strong> {addr.city} ({addr.country})</p>
                                                        <p style={{ margin: "0 0 16px 0", fontSize: "13px", color: "#334155" }}><strong>Address Link Usage Role Type:</strong> {addr.address_type || "Office"}</p>
                                                        <div className="check-box-selections-row mt-3" style={{ display: "flex", gap: "16px", marginTop: "12px" }}>
                                                            <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "13px", color: "#334155", cursor: form.status === "Submitted" || form.status === "Cancelled" ? "default" : "pointer" }}>
                                                                <input type="checkbox" checked={addr.is_primary_address || false} onChange={(e) => updateAddressField(idx, 'is_primary_address', e.target.checked)} disabled={form.status === "Submitted" || form.status === "Cancelled"} />
                                                                Primary Global Node
                                                            </label>
                                                            <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "13px", color: "#334155", cursor: form.status === "Submitted" || form.status === "Cancelled" ? "default" : "pointer" }}>
                                                                <input type="checkbox" checked={addr.is_shipping_address || false} onChange={(e) => updateAddressField(idx, 'is_shipping_address', e.target.checked)} disabled={form.status === "Submitted" || form.status === "Cancelled"} />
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

                            {activeTab === "Terms" && (
                                <div className="so-card">
                                    <div className="so-card-header">
                                        <span className="so-card-title">Terms</span>
                                    </div>

                                    <div style={{ marginBottom: 28 }}>
                                        <p style={{ fontFamily: "'Sora', sans-serif", fontSize: 14, fontWeight: 700, color: "#1e293b", marginBottom: 16 }}>Payment Terms</p>

                                        <div className="so-fg" style={{ maxWidth: 380, marginBottom: 20 }}>
                                            <label className="so-label" style={{ textTransform: "none", fontSize: 12, color: "#64748b", fontWeight: 500, marginBottom: 6, display: "block" }}>
                                                Payment Terms Template
                                            </label>
                                            <SearchableSelect
                                                value={form.payment_terms}
                                                onChange={(val) => handleChange("payment_terms", val)}
                                                options={paymentTermTemplates.map(p => ({ value: p.template_name || p.name || p.id, label: p.template_name || p.name }))}
                                                placeholder="Select Template..."
                                                isReadOnly={form.status === "Submitted" || form.status === "Cancelled"}
                                                onCreateNew={() => navigate("/create-payment-terms-template", {
                                                    state: {
                                                        returnUrl: location.pathname,
                                                        preservedForm: form,
                                                        preservedItems: items,
                                                        preservedTaxes: taxes
                                                    }
                                                })}
                                                createNewText="+ Create a new Template"
                                            />
                                        </div>

                                        <PaymentScheduleTable
                                            payment_schedule={payment_schedule}
                                            setPaymentSchedule={setPaymentSchedule}
                                            paymentTermsList={paymentTermsList}
                                            isReadOnly={form.status === "Submitted" || form.status === "Cancelled"}
                                        />
                                    </div>

                                    <hr className="so-divider" style={{ border: 'none', borderTop: '1px solid #eef2f6', margin: '0 0 28px 0' }} />

                                    <TermsandCondition
                                        tcName={form.tc_name}
                                        onTcNameChange={(val) => handleChange('tc_name', val)}
                                        tcDetails={tcDetails}
                                        onTcDetailsChange={setTcDetails}
                                        termsList={termsList}
                                        isReadOnly={form.status === "Submitted" || form.status === "Cancelled"}
                                    />
                                </div>
                            )}

                            {activeTab === "More Info" && (
                                <div className="so-card">
                                    <div className="so-card-header">
                                        <span className="so-card-title">More Info</span>
                                    </div>
                                    <div style={{ marginBottom: '24px' }}>
                                        <div style={{ display: "flex", alignItems: "center", cursor: "pointer", marginBottom: "16px" }} onClick={() => setIsStatusOpen(!isStatusOpen)}>
                                            <h3 style={{ fontSize: "16px", fontWeight: "600", color: "#1e293b", margin: 0, flex: 1 }}>Status</h3>
                                            {isStatusOpen ? <ChevronUp size={20} color="#64748b" /> : <ChevronDown size={20} color="#64748b" />}
                                        </div>
                                        {isStatusOpen && (
                                            <div style={{ borderTop: "1px solid #e2e8f0", paddingTop: "16px" }}>
                                                <div className="grid-2">
                                                    <div className="so-fg">
                                                        <label className="so-label">Status</label>
                                                        <select className="so-input" value={form.status} onChange={(e) => handleChange("status", e.target.value)} disabled={form.status === "Submitted" || form.status === "Cancelled"}>
                                                            <option value="Draft">Draft</option>
                                                            <option value="Return">Return</option>
                                                            <option value="Debit Note Issued">Debit Note Issued</option>
                                                            <option value="Submitted">Submitted</option>
                                                            <option value="Paid">Paid</option>
                                                            <option value="Partly Paid">Partly Paid</option>
                                                            <option value="Unpaid">Unpaid</option>
                                                            <option value="Overdue">Overdue</option>
                                                            <option value="Cancelled">Cancelled</option>
                                                            <option value="Internal Transfer">Internal Transfer</option>
                                                        </select>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    <div style={{ marginBottom: '24px' }}>
                                        <div style={{ display: "flex", alignItems: "center", cursor: "pointer", marginBottom: "16px" }} onClick={() => setIsAccountingOpen(!isAccountingOpen)}>
                                            <h3 style={{ fontSize: "16px", fontWeight: "600", color: "#1e293b", margin: 0, flex: 1 }}>Accounting Details</h3>
                                            {isAccountingOpen ? <ChevronUp size={20} color="#64748b" /> : <ChevronDown size={20} color="#64748b" />}
                                        </div>
                                        {isAccountingOpen && (
                                            <div style={{ borderTop: "1px solid #e2e8f0", paddingTop: "16px" }}>
                                                <div className="grid-2">
                                                    <div className="so-fg">
                                                        <label className="so-label">Credit To <span style={{ color: 'red' }}>*</span></label>
                                                        <SearchableSelect
                                                            value={form.credit_to}
                                                            onChange={(val) => handleChange("credit_to", val)}
                                                            options={accountsList}
                                                            placeholder="Select Account"
                                                            isReadOnly={form.status === "Submitted" || form.status === "Cancelled"}
                                                            onCreateNew={() => setShowAccountModal(true)}
                                                            createNewText="+ Create a new Account"
                                                        />
                                                    </div>
                                                    <div className="so-fg">
                                                        <label className="so-label">Is Opening Entry</label>
                                                        <select className="so-input" value={form.is_opening_entry} onChange={(e) => handleChange("is_opening_entry", e.target.value)} disabled={form.status === "Submitted" || form.status === "Cancelled"}>
                                                            <option value="No">No</option>
                                                            <option value="Yes">Yes</option>
                                                        </select>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    <div style={{ marginBottom: '24px' }}>
                                        <div style={{ display: "flex", alignItems: "center", cursor: "pointer", marginBottom: "16px" }} onClick={() => setIsVatDetailsOpen(!isVatDetailsOpen)}>
                                            <h3 style={{ fontSize: "16px", fontWeight: "600", color: "#1e293b", margin: 0, flex: 1 }}>VAT Details</h3>
                                            {isVatDetailsOpen ? <ChevronUp size={20} color="#64748b" /> : <ChevronDown size={20} color="#64748b" />}
                                        </div>
                                        {isVatDetailsOpen && (
                                            <div style={{ borderTop: "1px solid #e2e8f0", paddingTop: "16px" }}>
                                                <div className="grid-2">
                                                    <div>
                                                        <div className="so-fg" style={{ marginBottom: '16px' }}>
                                                            <label className="so-label">Permit Number</label>
                                                            <input type="text" className="so-input" value={form.permit_number} onChange={(e) => handleChange("permit_number", e.target.value)} readOnly={form.status === "Submitted" || form.status === "Cancelled"} />
                                                        </div>
                                                        <div className="so-fg" style={{ marginBottom: '16px' }}>
                                                            <label className="so-label">Recoverable Standard Rated Expenses (AED)</label>
                                                            <input type="text" className="so-input" value={form.recoverable_standard_rated_expenses} onChange={(e) => handleChange("recoverable_standard_rated_expenses", e.target.value)} readOnly={form.status === "Submitted" || form.status === "Cancelled"} />
                                                        </div>
                                                        <div className="so-fg">
                                                            <label className="so-label">Reverse Charge Applicable</label>
                                                            <select className="so-input" value={form.reverse_charge_applicable} onChange={(e) => handleChange("reverse_charge_applicable", e.target.value)} disabled={form.status === "Submitted" || form.status === "Cancelled"}>
                                                                <option value="N">N</option>
                                                                <option value="Y">Y</option>
                                                            </select>
                                                        </div>
                                                    </div>
                                                    <div>
                                                        <div className="so-fg">
                                                            <label className="so-label">Print Heading</label>
                                                            <input type="text" className="so-input" value={form.print_heading} onChange={(e) => handleChange("print_heading", e.target.value)} readOnly={form.status === "Submitted" || form.status === "Cancelled"} />
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    <div style={{ marginBottom: '24px' }}>
                                        <div style={{ display: "flex", alignItems: "center", cursor: "pointer", marginBottom: "16px" }} onClick={() => setIsGstDetailsOpen(!isGstDetailsOpen)}>
                                            <h3 style={{ fontSize: "16px", fontWeight: "600", color: "#1e293b", margin: 0, flex: 1 }}>GST Details</h3>
                                            {isGstDetailsOpen ? <ChevronUp size={20} color="#64748b" /> : <ChevronDown size={20} color="#64748b" />}
                                        </div>
                                        {isGstDetailsOpen && (
                                            <div style={{ borderTop: "1px solid #e2e8f0", paddingTop: "16px" }}>
                                                <div className="grid-2">
                                                    <div>
                                                        <div className="so-fg" style={{ marginBottom: "16px" }}>
                                                            <label className="so-label">GST Category</label>
                                                            <select className="so-input" value={form.gst_category} onChange={(e) => handleChange("gst_category", e.target.value)} disabled={form.status === "Submitted" || form.status === "Cancelled"}>
                                                                <option value="">Select...</option>
                                                                <option value="Registered Regular">Registered Regular</option>
                                                                <option value="Registered Composition">Registered Composition</option>
                                                                <option value="Unregistered">Unregistered</option>
                                                                <option value="SEZ">SEZ</option>
                                                                <option value="Overseas">Overseas</option>
                                                                <option value="UIN Holders">UIN Holders</option>
                                                            </select>
                                                        </div>
                                                        <div className="so-fg" style={{ marginBottom: "16px" }}>
                                                            <label className="so-label">Invoice Copy</label>
                                                            <select className="so-input" value={form.invoice_copy} onChange={(e) => handleChange("invoice_copy", e.target.value)} disabled={form.status === "Submitted" || form.status === "Cancelled"}>
                                                                <option value="Original for Recipient">Original for Recipient</option>
                                                                <option value="Duplicate for Transporter">Duplicate for Transporter</option>
                                                                <option value="Duplicate for Supplier">Duplicate for Supplier</option>
                                                                <option value="Triplicate for Supplier">Triplicate for Supplier</option>
                                                            </select>
                                                        </div>
                                                        <div className="so-fg" style={{ marginBottom: "16px" }}>
                                                            <label className="so-label">Reverse Charge Applicable</label>
                                                            <select className="so-input" value={form.reverse_charge_applicable} onChange={(e) => handleChange("reverse_charge_applicable", e.target.value)} disabled={form.status === "Submitted" || form.status === "Cancelled"}>
                                                                <option value="N">N</option>
                                                                <option value="Y">Y</option>
                                                            </select>
                                                        </div>
                                                        <div className="so-fg" style={{ marginBottom: "16px" }}>
                                                            <label className="so-label">Invoice Type</label>
                                                            <select className="so-input" value={form.invoice_type} onChange={(e) => handleChange("invoice_type", e.target.value)} disabled={form.status === "Submitted" || form.status === "Cancelled"}>
                                                                <option value="Regular">Regular</option>
                                                                <option value="SEZ">SEZ</option>
                                                                <option value="Export">Export</option>
                                                                <option value="Deemed Export">Deemed Export</option>
                                                            </select>
                                                        </div>
                                                        <div className="so-fg">
                                                            <label className="so-label">E-commerce GSTIN</label>
                                                            <input type="text" className="so-input" value={form.ecommerce_gstin} onChange={(e) => handleChange("ecommerce_gstin", e.target.value)} readOnly={form.status === "Submitted" || form.status === "Cancelled"} />
                                                        </div>
                                                    </div>
                                                    <div>
                                                        <div className="so-fg" style={{ marginBottom: "16px" }}>
                                                            <label className="so-label">Eligibility For ITC</label>
                                                            <select className="so-input" value={form.eligibility_for_itc} onChange={(e) => handleChange("eligibility_for_itc", e.target.value)} disabled={form.status === "Submitted" || form.status === "Cancelled"}>
                                                                <option value="Input Service Distributor">Input Service Distributor</option>
                                                                <option value="Import Of Service">Import Of Service</option>
                                                                <option value="Import Of Capital Goods">Import Of Capital Goods</option>
                                                                <option value="ITC on Reverse Charge">ITC on Reverse Charge</option>
                                                                <option value="Ineligible As Per Section 17(5)">Ineligible As Per Section 17(5)</option>
                                                                <option value="Ineligible Others">Ineligible Others</option>
                                                                <option value="All Other ITC">All Other ITC</option>
                                                            </select>
                                                        </div>
                                                        <div className="so-fg" style={{ marginBottom: "16px" }}>
                                                            <label className="so-label">Availed ITC Integrated Tax</label>
                                                            <input type="text" className="so-input" value={form.availed_itc_integrated_tax} onChange={(e) => handleChange("availed_itc_integrated_tax", e.target.value)} readOnly={form.status === "Submitted" || form.status === "Cancelled"} />
                                                        </div>
                                                        <div className="so-fg" style={{ marginBottom: "16px" }}>
                                                            <label className="so-label">Availed ITC Central Tax</label>
                                                            <input type="text" className="so-input" value={form.availed_itc_central_tax} onChange={(e) => handleChange("availed_itc_central_tax", e.target.value)} readOnly={form.status === "Submitted" || form.status === "Cancelled"} />
                                                        </div>
                                                        <div className="so-fg" style={{ marginBottom: "16px" }}>
                                                            <label className="so-label">Availed ITC State/UT Tax</label>
                                                            <input type="text" className="so-input" value={form.availed_itc_state_tax} onChange={(e) => handleChange("availed_itc_state_tax", e.target.value)} readOnly={form.status === "Submitted" || form.status === "Cancelled"} />
                                                        </div>
                                                        <div className="so-fg">
                                                            <label className="so-label">Availed ITC Cess</label>
                                                            <input type="text" className="so-input" value={form.availed_itc_cess} onChange={(e) => handleChange("availed_itc_cess", e.target.value)} readOnly={form.status === "Submitted" || form.status === "Cancelled"} />
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    <div style={{ marginBottom: '24px' }}>
                                        <div style={{ display: "flex", alignItems: "center", cursor: "pointer", marginBottom: "16px" }} onClick={() => setIsAdditionalInfoOpen(!isAdditionalInfoOpen)}>
                                            <h3 style={{ fontSize: "16px", fontWeight: "600", color: "#1e293b", margin: 0, flex: 1 }}>Additional Info</h3>
                                            {isAdditionalInfoOpen ? <ChevronUp size={20} color="#64748b" /> : <ChevronDown size={20} color="#64748b" />}
                                        </div>
                                        {isAdditionalInfoOpen && (
                                            <div style={{ borderTop: "1px solid #e2e8f0", paddingTop: "16px" }}>
                                                <div className="grid-2" style={{ marginBottom: "16px" }}>
                                                    <div className="so-fg">
                                                        <label className="so-label">Instructions</label>
                                                        <textarea className="so-input" rows="4" style={{ resize: "vertical" }} value={form.instructions} onChange={(e) => handleChange("instructions", e.target.value)} disabled={form.status === "Submitted" || form.status === "Cancelled"} />
                                                    </div>
                                                    <div className="so-fg">
                                                        <label className="so-label">Remarks</label>
                                                        <textarea className="so-input" rows="4" style={{ resize: "vertical" }} value={form.remarks} onChange={(e) => handleChange("remarks", e.target.value)} disabled={form.status === "Submitted" || form.status === "Cancelled"} />
                                                    </div>
                                                </div>
                                                <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "14px", color: "#334155", cursor: "pointer" }}>
                                                    <input type="checkbox" checked={form.is_internal_supplier} onChange={(e) => handleChange("is_internal_supplier", e.target.checked)} disabled={form.status === "Submitted" || form.status === "Cancelled"} style={{ width: "16px", height: "16px" }} />
                                                    Is Internal Supplier
                                                </label>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </fieldset>
                    </main>
                </div>
            </div>

            {/* Account Modal for Credit To */}
            <AccountModal
                isOpen={showAccountModal}
                onClose={() => setShowAccountModal(false)}
                onSuccess={(newAccount) => {
                    const name = newAccount.account_name || newAccount.accountName || newAccount.name || newAccount.id;
                    setAccountsList(prev => [...prev, { value: name, label: name }]);
                    handleChange("credit_to", name);
                    setShowAccountModal(false);
                }}
            />
        </>
    );
};

export default PurchaseInvoiceDetail;
