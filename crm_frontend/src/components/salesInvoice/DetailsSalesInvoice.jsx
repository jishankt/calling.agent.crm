import React, { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation, useParams } from "react-router-dom";
import ItemTable from "../item/ItemTable";
const DetailsSalesInvoice = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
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
        company_trn: "100398696300003",
        company_address_display: "",
        posting_time: "14:14:36",
        company_tax_id: "100398696300003",
        edit_posting_date: false,
        payment_due_date: "",
        against_issue: "",
        include_payment_pos: false,
        is_return: false,
        is_rate_adjustment: false,
        discount_approval: "",
        cost_center: "",
        project: "",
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
    const [items, setItems] = useState([
        { id: Date.now(), item_code: "", item_name: "", qty: 0, rate: 0, amount: 0, tax: 0, discount: 0, total: 0 }
    ]);
    const [taxes, setTaxes] = useState([]);
    const [timeSheets, setTimeSheets] = useState([]); // Default empty to show "No Data"

    const [payment_schedule, setPaymentSchedule] = useState([]);
    const [paymentTermTemplates, setPaymentTermTemplates] = useState([]);
    const [paymentTermsList, setPaymentTermsList] = useState([]);
    const [termsList, setTermsList] = useState([]);
    const [tcDetails, setTcDetails] = useState("");
    const [tcActiveFormats, setTcActiveFormats] = useState({ bold: false, italic: false, underline: false });
    const tcEditorRef = useRef(null);

    const [salesTeam, setSalesTeam] = useState([
        { id: Date.now(), sales_person: "", contribution: 100, contribution_net_total: 0, commission_rate: 0, incentives: 0 }
    ]);
    const [advances, setAdvances] = useState([]);
    const [activities, setActivities] = useState([]);
    const [isPrintSettingsOpen, setIsPrintSettingsOpen] = useState(true);
    const [letterHeads, setLetterHeads] = useState([]);

    const [customers, setCustomers] = useState([]);
    const [seriesOptions, setSeriesOptions] = useState([]);
    const [costCenters, setCostCenters] = useState([]);
    const [projects, setProjects] = useState([]);
    const [availableItems, setAvailableItems] = useState([]);
    const [taxCategories, setTaxCategories] = useState([]);
    const [salesTaxesTemplates, setSalesTaxesTemplates] = useState([]);
    const [accounts, setAccounts] = useState([]);
    const API_BASE_URL = "http://127.0.0.1:8000/api";

    const navLinks = ["Details", "Payments", "Address & Contact", "Terms", "More Info"];

    // Sidebar Feature States
    const [assignedTo, setAssignedTo] = useState("");
    const [isOwnerAdvSearchOpen, setIsOwnerAdvSearchOpen] = useState(false);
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

                const addrData = addrRes.ok ? await addrRes.json() : [];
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
                    company_address_name: prev.company_address_name || "Kepler Tech LLC-Billing-1",
                    company_contact_person: prev.company_contact_person || "Default Admin",
                    company_trn: prev.company_trn || "123456789012345",
                    company_address_display: prev.company_address_display || "Office No 1 Al Awar Building D79 Bur Dubai\nUnited Arab Emirates\nPhone: +971 4 323 1008\nEmail: info@keplertech.ae"
                }));

            } catch (err) {
                console.error("Error auto-fetching customer address & contact:", err);
            } finally {
                setIsAddressLoading(false);
            }
        };

        fetchCustomerData();
    }, [formData.customer, customers]);

    // Recalculate totals
    useEffect(() => {
        const tQty = items.reduce((s, i) => s + Number(i.qty || 0), 0);
        const tSubtotal = items.reduce((s, i) => s + Number(i.amount || 0), 0);

        // Auto-calculate tax amounts based on tax_rate and subtotal
        let currentTaxes = [...taxes];
        let taxesChanged = false;
        currentTaxes = currentTaxes.map(tax => {
            const rate = Number(tax.tax_rate || 0);
            if (rate > 0) {
                const calculatedAmount = (tSubtotal * rate) / 100;
                if (Number(tax.amount) !== calculatedAmount || Number(tax.total) !== calculatedAmount) {
                    taxesChanged = true;
                    return { ...tax, amount: calculatedAmount.toFixed(2), total: calculatedAmount.toFixed(2) };
                }
            }
            return tax;
        });

        if (taxesChanged) {
            setTaxes(currentTaxes);
            return; // wait for next render with updated taxes
        }

        const tTaxes = currentTaxes.reduce((s, t) => s + Number(t.total || 0), 0);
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
            rounded_total: rounded.toFixed(2),
            rounding_adjustment: roundingAdj.toFixed(2),
            additional_discount_amount: discount.toFixed(2)
        }));
    }, [items, taxes, formData.additional_discount_percentage, formData.apply_additional_discount_on, formData.use_default_cost_center]);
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

    // Handlers
    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
        setIsDirty(true);
    };

    const handleTableChange = (setter, id, field, value) => {
        setter(prev => prev.map(row => (row.id === id ? { ...row, [field]: value } : row)));
        setIsDirty(true);
    };

    const handleAddRow = (setter, emptyRow) => setter(prev => [...prev, emptyRow]);
    const handleRemoveRow = (setter, id) => setter(prev => prev.filter(row => row.id !== id));

    const handleAddPaymentRow = () => setPaymentSchedule([...payment_schedule, { id: Date.now(), payment_term: "", description: "", due_date: "", invoice_portion: 0, payment_amount: 0 }]);
    const handleRemovePaymentRow = (id) => setPaymentSchedule(payment_schedule.filter(r => r.id !== id));
    const handlePaymentRowChange = (id, field, value) => {
        if (field === "payment_term" && value === "CREATE_NEW") {
            navigate("/create-payment-terms");
            return;
        }
        setPaymentSchedule(payment_schedule.map(r => r.id === id ? { ...r, [field]: value } : r));
    };

    const handleRemoveTax = (id) => setTaxes(prev => prev.filter(row => row.id !== id));

    const handleAddSalesTeamRow = () => setSalesTeam([...salesTeam, { id: Date.now(), sales_person: "", contribution: 0, contribution_net_total: 0, commission_rate: 0, incentives: 0 }]);
    const handleRemoveSalesTeamRow = (id) => setSalesTeam(salesTeam.filter(row => row.id !== id));
    const handleSalesTeamChange = (id, field, value) => setSalesTeam(prev => prev.map(row => {
        if (row.id !== id) return row;
        return { ...row, [field]: value };
    }));

    const execTcFormat = (cmd) => { document.execCommand(cmd, false, null); tcEditorRef.current?.focus(); updateTcFormats(); };
    const updateTcFormats = () => setTcActiveFormats({ bold: document.queryCommandState("bold"), italic: document.queryCommandState("italic"), underline: document.queryCommandState("underline") });

    const handleSaveDocument = async () => {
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
                payment_schedule: payment_schedule,
                sales_team: salesTeam.filter(team => team.sales_person),
                advances: advances.filter(adv => adv.advance_amount > 0),
                doc_status: docStatus
            };

            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const headers = { "Content-Type": "application/json", "Authorization": `Bearer ${token}` };

            const response = await fetch(`${API_BASE_URL}/sales-invoices/${id}`, {
                method: "PUT", headers, body: JSON.stringify(payload)
            });
            if (response.ok) {
                setIsDirty(false);
                alert("Sales Invoice Updated Successfully!");
            } else {
                const err = await response.text();
                alert(`Error updating invoice: ${err}`);
            }
        } catch (e) {
            alert("Network error. Make sure the backend server is running.");
        }
    };

    const handleSubmitDocument = async () => {
        if (isDirty) return alert("Please save changes before submitting.");
        try {
            const payload = { ...formData, doc_status: "Submitted" };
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
            payload.payment_schedule = payment_schedule;
            payload.sales_team = salesTeam.filter(team => team.sales_person);
            payload.advances = advances.filter(adv => adv.advance_amount > 0);

            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const res = await fetch(`${API_BASE_URL}/sales-invoices/${id}`, {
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
            const payload = { ...formData, doc_status: "Cancelled" };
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
            payload.payment_schedule = payment_schedule;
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

    const handleAmendDocument = () => {
        const fullInvoiceData = {
            ...formData,
            items: items,
            sales_taxes: taxes,
            payment_schedule: payment_schedule,
            sales_team: salesTeam,
            advances: advances
        };
        navigate("/create-sales-invoice", { state: { amendFrom: id, invoiceData: fullInvoiceData } });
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
                    setFormData(data);
                    setDocStatus(data.doc_status || "Draft");
                    if (data.items) setItems(data.items);
                    if (data.sales_taxes) setTaxes(data.sales_taxes);
                    if (data.payment_schedule) setPaymentSchedule(data.payment_schedule);
                    if (data.sales_team) setSalesTeam(data.sales_team);
                    if (data.advances) setAdvances(data.advances);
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

                fetch(`${API_BASE_URL}/addresses?skip=0&limit=100`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        if (Array.isArray(data)) setAddresses(data);
                        else if (data && Array.isArray(data.data)) setAddresses(data.data);
                        else setAddresses([]);
                    })
                    .catch(err => console.error("Error fetching addresses:", err));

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

                fetch(`${API_BASE_URL}/letter-heads`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        if (Array.isArray(data)) setLetterHeads(data);
                        else if (data && Array.isArray(data.data)) setLetterHeads(data.data);
                        else setLetterHeads([]);
                    })
                    .catch(err => console.error("Error fetching letter heads:", err));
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

    .so-main-container { background: #ffffff; width: 100%; max-width: 100%; border: 1px solid #e2e8f0; border-radius: 12px; box-shadow: 0 2px 12px rgba(0,0,0,0.03); overflow: hidden; display: flex; flex-direction: column;}
    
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
                        </div>

                        <div className="so-meta-divider"></div>

                        <div className="so-meta-list">
                            {/* ASSIGNED TO */}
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
                            <div className="so-meta-item" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div className="so-meta-item-left">
                                        <span className="so-meta-icon">
                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"></path></svg>
                                        </span>
                                        Attachments
                                    </div>
                                    <button type="button" className="so-meta-add" onClick={(e) => {
                                        e.stopPropagation();
                                        document.getElementById('so-attachment-upload').click();
                                    }}>
                                        +
                                    </button>
                                    <input type="file" id="so-attachment-upload" multiple style={{ display: "none" }} onChange={handleFileSelect} />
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

                            {/* TAGS */}
                            <div className="so-meta-item" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div className="so-meta-item-left">
                                        <span className="so-meta-icon">
                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"></path><line x1="7" y1="7" x2="7.01" y2="7"></line></svg>
                                        </span>
                                        Tags
                                    </div>
                                    <button type="button" className="so-meta-add" onClick={() => setIsTagInputOpen(v => !v)}>+</button>
                                </div>
                                {isTagInputOpen && (
                                    <div style={{ display: 'flex', gap: '6px', marginTop: '8px' }}>
                                        <input
                                            type="text" value={tagInput} onChange={e => setTagInput(e.target.value)}
                                            onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleAddTag(); } }}
                                            placeholder="Add a tag..." autoFocus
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
                            <div className="so-meta-item" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div className="so-meta-item-left">
                                        <span className="so-meta-icon">
                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line></svg>
                                        </span>
                                        Share
                                    </div>
                                    <button type="button" className="so-meta-add" onClick={() => setIsShareInputOpen(v => !v)}>+</button>
                                </div>
                                {isShareInputOpen && (
                                    <div style={{ display: 'flex', gap: '6px', marginTop: '8px' }}>
                                        <input
                                            type="email" value={shareInput} onChange={e => setShareInput(e.target.value)}
                                            onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleAddShare(); } }}
                                            placeholder="Enter email to share..." autoFocus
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

                    <main className="so-main">
                        <form>
                            <fieldset disabled={isReadOnly} style={{ border: 'none', padding: 0, margin: 0 }}>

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
                                                    <label className="so-label">Customer</label>
                                                    <select className="so-select" name="customer" value={formData.customer} onChange={(e) => {
                                                        if (e.target.value === "CREATE_NEW") {
                                                            navigate("/create-customer");
                                                        } else {
                                                            handleChange(e);
                                                        }
                                                    }}>
                                                        <option value="">Select a customer...</option>
                                                        {customers.map((cust, index) => (
                                                            <option key={cust.id || index} value={cust.customer_name || cust.customerName || cust.name || cust.id}>
                                                                {cust.customer_name || cust.customerName || cust.name || cust.id}
                                                            </option>
                                                        ))}
                                                        <option value="CREATE_NEW" style={{ fontWeight: "bold", color: "#099268" }}>+ Create a new Customer</option>
                                                    </select>
                                                </div>

                                                <div className="so-fg">
                                                    <label className="so-label">Date <span className="so-star">*</span></label>
                                                    <input className="so-input" type="date" name="date" value={formData.date || ""} onChange={handleChange} />
                                                </div>

                                                <div className="so-fg">
                                                    <label className="so-label">Payment Due Date <span className="so-star">*</span></label>
                                                    <input className="so-input" type="date" name="payment_due_date" value={formData.payment_due_date || ""} onChange={handleChange} min={new Date().toISOString().split('T')[0]} />
                                                </div>

                                                <div className="so-fg">
                                                    <label className="so-label">Company Tax ID</label>
                                                    <input className="so-input" type="text" name="company_tax_id" value={formData.company_tax_id || ""} onChange={handleChange} />
                                                </div>

                                                <div className="so-fg">
                                                    <label className="so-label">Posting Time</label>
                                                    <input className="so-input" type="time" step="1" name="posting_time" value={formData.posting_time || ""} onChange={handleChange} />
                                                </div>

                                                <div className="so-fg">
                                                    <label className="so-label">Series <span className="so-star">*</span></label>
                                                    <select className="so-select" name="series" value={formData.series} onChange={handleChange}>
                                                        <option value=""></option>
                                                        {seriesOptions.map((opt, i) => (
                                                            <option key={i} value={opt}>{opt}</option>
                                                        ))}
                                                    </select>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Accounting Dimensions */}
                                        <div className="so-card">
                                            <div className="so-card-header">
                                                <div className="so-section-badge">2</div>
                                                <span className="so-card-title">Accounting Dimensions</span>
                                            </div>
                                            <div className="so-two-col">
                                                <div className="so-fg">
                                                    <label className="so-label">Cost Center <span className="so-star">*</span></label>
                                                    <select className="so-select" name="cost_center" value={formData.cost_center} onChange={(e) => {
                                                        if (e.target.value === "CREATE_NEW") navigate("/cost-centers/new");
                                                        else handleChange(e);
                                                    }}>
                                                        <option value="">Select Cost Center...</option>
                                                        {costCenters.map((cc, i) => (
                                                            <option key={cc.id || i} value={cc.cost_center_name || cc.costCenterName || cc.name || cc.id}>
                                                                {cc.cost_center_name || cc.costCenterName || cc.name || cc.id}
                                                            </option>
                                                        ))}
                                                        <option value="CREATE_NEW" style={{ fontWeight: "bold", color: "#099268" }}>+ Create a new Cost Center</option>
                                                    </select>
                                                </div>
                                                <div className="so-fg">
                                                    <label className="so-label">Project</label>
                                                    <select className="so-select" name="project" value={formData.project} onChange={(e) => {
                                                        if (e.target.value === "CREATE_NEW") navigate("/create-project");
                                                        else handleChange(e);
                                                    }}>
                                                        <option value="">Select Project...</option>
                                                        {projects.map((proj, i) => (
                                                            <option key={proj.id || i} value={proj.project_name || proj.name || proj.id}>{proj.project_name || proj.name}</option>
                                                        ))}
                                                        <option value="CREATE_NEW" style={{ fontWeight: "bold", color: "#099268" }}>+ Create a new Project</option>
                                                    </select>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Items */}
                                        <div className="so-card">
                                            <div className="so-card-header">
                                                <div className="so-section-badge">3</div>
                                                <span className="so-card-title">Item Details</span>
                                            </div>
                                            <div className="so-fg" style={{ marginBottom: 16 }}>
                                                <label className="so-label">Scan Barcode</label>
                                                <div style={{ position: 'relative' }}>
                                                    <input className="so-input" type="text" name="scan_barcode" value={formData.scan_barcode} onChange={handleChange} />
                                                    <svg style={{ position: 'absolute', right: 12, top: 10, width: 16, height: 16, color: '#94a3b8' }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect></svg>
                                                </div>
                                            </div>
                                            <div className="so-checkbox-row" style={{ marginBottom: 16 }}>
                                                <input type="checkbox" id="update_stock" name="update_stock" checked={formData.update_stock} onChange={handleChange} />
                                                <label htmlFor="update_stock">Update Stock</label>
                                            </div>

                                            <div style={{ marginBottom: "24px" }}>
                                                <ItemTable items={items} setItems={setItems} isReadOnly={isReadOnly} />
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
                                                    <select className="so-select" name="tax_category" value={formData.tax_category} onChange={(e) => {
                                                        if (e.target.value === "CREATE_NEW") navigate("/create-tax-category");
                                                        else handleChange(e);
                                                    }}>
                                                        <option value="">Select Tax Category...</option>
                                                        {taxCategories.map((item, index) => (
                                                            <option key={item.id || index} value={item.title || item.name || item.tax_category_name || item.id}>
                                                                {item.title || item.name || item.tax_category_name}
                                                            </option>
                                                        ))}
                                                        <option value="CREATE_NEW" style={{ fontWeight: "bold", color: "#099268" }}>+ Create a new Tax Category</option>
                                                    </select>
                                                </div>
                                                <div className="so-fg">
                                                    <label className="so-label">Sales Taxes and Charges Template</label>
                                                    <select className="so-select" name="sales_taxes_template" value={formData.sales_taxes_template} onChange={(e) => {
                                                        if (e.target.value === "CREATE_NEW") navigate("/sales-taxes-templates/new");
                                                        else {
                                                            handleChange(e);
                                                            const selected = salesTaxesTemplates.find(t => (t.title || t.name || t.id)?.toString() === e.target.value.toString());
                                                            if (selected && selected.taxes && selected.taxes.length > 0) {
                                                                const newTaxes = selected.taxes.map(tax => ({
                                                                    id: Date.now() + Math.random(),
                                                                    type: tax.type || "",
                                                                    account_head: tax.account_head || "",
                                                                    tax_rate: tax.tax_rate || 0,
                                                                    amount: tax.amount || 0,
                                                                    total: tax.total || 0
                                                                }));
                                                                setTaxes(newTaxes);
                                                            } else if (e.target.value === "") {
                                                                setTaxes([]);
                                                            }
                                                        }
                                                    }}>
                                                        <option value="">Select Template...</option>
                                                        {salesTaxesTemplates.map((item, index) => (
                                                            <option key={item.id || index} value={item.title || item.name || item.id}>
                                                                {item.title || item.name}
                                                            </option>
                                                        ))}
                                                        <option value="CREATE_NEW" style={{ fontWeight: "bold", color: "#099268" }}>+ Create a new Template</option>
                                                    </select>
                                                </div>
                                            </div>

                                            <label className="so-label" style={{ marginBottom: 6, display: 'block' }}>Sales Taxes and Charges</label>
                                            <div className="so-table-wrap">
                                                <table className="so-table">
                                                    <thead>
                                                        <tr>
                                                            <th style={{ width: 40, textAlign: 'center' }}><input type="checkbox" /></th>
                                                            <th style={{ width: 60 }}>No.</th>
                                                            <th>Type <span className="so-star">*</span></th>
                                                            <th>Account Head <span className="so-star">*</span></th>
                                                            <th style={{ textAlign: 'right' }}>Tax Rate</th>
                                                            <th style={{ textAlign: 'right' }}>Amount</th>
                                                            <th style={{ textAlign: 'right' }}>Total</th>
                                                            <th style={{ width: 40 }}>⚙️</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {taxes.map((row, idx) => (
                                                            <tr key={row.id || idx}>
                                                                <td style={{ textAlign: 'center' }}><input type="checkbox" /></td>
                                                                <td style={{ paddingLeft: 12 }}>{idx + 1}</td>
                                                                <td>
                                                                    <div style={{ display: 'flex', alignItems: 'center' }}>
                                                                        <input className="so-ti" value={row.type} onChange={(e) => handleTableChange(setTaxes, row.id, 'type', e.target.value)} />
                                                                        <svg style={{ width: 14, height: 14, marginRight: 8, color: '#94a3b8' }} viewBox="0 0 24 24" fill="none" stroke="currentColor"><polyline points="8 9 12 5 16 9"></polyline><polyline points="16 15 12 19 8 15"></polyline></svg>
                                                                    </div>
                                                                </td>
                                                                <td>
                                                                    <select className="so-ti" value={row.account_head} onChange={(e) => {
                                                                        if (e.target.value === "CREATE_NEW") {
                                                                            navigate("/accounts/new");
                                                                        } else {
                                                                            handleTableChange(setTaxes, row.id, 'account_head', e.target.value);
                                                                        }
                                                                    }}>
                                                                        <option value="">Select Account</option>
                                                                        {accounts.map((acc, aIdx) => (
                                                                            <option key={acc.id || aIdx} value={acc.account_name || acc.accountName || acc.name || acc.id}>
                                                                                {acc.account_name || acc.accountName || acc.name || acc.id}
                                                                            </option>
                                                                        ))}
                                                                        <option value="CREATE_NEW" style={{ fontWeight: "bold", color: "#099268" }}>+ Create a new Account</option>
                                                                    </select>
                                                                </td>
                                                                <td><input className="so-ti num" type="number" value={row.tax_rate} onChange={(e) => handleTableChange(setTaxes, row.id, 'tax_rate', e.target.value)} /></td>
                                                                <td><input className="so-ti num" type="number" value={row.amount} onChange={(e) => handleTableChange(setTaxes, row.id, 'amount', e.target.value)} /></td>
                                                                <td><input className="so-ti num" type="number" value={row.total} onChange={(e) => handleTableChange(setTaxes, row.id, 'total', e.target.value)} /></td>
                                                                <td><button className="del-btn" onClick={() => handleRemoveTax(row.id)}>✕</button></td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>

                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                                <button className="so-btn-ghost" onClick={() => handleAddRow(setTaxes, emptyTax)}>Add Row</button>
                                                <div className="so-totals-panel">
                                                    <span className="so-sum-label">Total Taxes and Charges (AED)</span>
                                                    <input className="so-sum-input" disabled value={`AED ${formData.total_taxes}`} />
                                                </div>
                                            </div>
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
                                                        <span className="so-sum-label">Grand Total (AED) <span className="so-star">*</span></span>
                                                        <input className="so-sum-input" disabled value={`AED ${formData.grand_total}`} />
                                                    </div>
                                                    <div>
                                                        <span className="so-sum-label">Rounding Adjustment (AED)</span>
                                                        <input className="so-sum-input" disabled value={`AED ${formData.rounding_adjustment}`} />
                                                    </div>
                                                    <div className="so-checkbox-row">
                                                        <input type="checkbox" id="use_default_cost" name="use_default_cost_center" checked={formData.use_default_cost_center} onChange={handleChange} />
                                                        <label htmlFor="use_default_cost">Use Company default Cost Center for Round off</label>
                                                    </div>
                                                    <div>
                                                        <span className="so-sum-label">Rounded Total (AED)</span>
                                                        <input className="so-sum-input" disabled value={`AED ${formData.rounded_total}`} />
                                                    </div>
                                                    <div>
                                                        <span className="so-sum-label">Total Advance (AED)</span>
                                                        <input className="so-sum-input" disabled value={`AED ${formData.total_advance}`} />
                                                    </div>
                                                    <div>
                                                        <span className="so-sum-label">Outstanding Amount (AED)</span>
                                                        <input className="so-sum-input" disabled value={`AED ${formData.outstanding_amount}`} />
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
                                                    <label className="so-label">Additional Discount Amount (AED)</label>
                                                    <input className="so-input" type="number" name="additional_discount_amount" value={formData.additional_discount_amount} onChange={handleChange} />
                                                </div>
                                            </div>
                                        </div>

                                    </>
                                )}

                                {/* ══ PAYMENTS TAB ══ */}
                                {activeSection === "Payments" && (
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
                                        <button type="button" className="so-btn-ghost" onClick={() => handleAddRow(setAdvances, emptyAdvance)} style={{ marginTop: 10, padding: "6px 12px", border: "1px solid #cbd5e1" }}>Add Row</button>

                                        <div className="so-section-title" style={{ marginTop: 40 }}>
                                            Loyalty Points Redemption
                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="18 15 12 9 6 15"></polyline></svg>
                                        </div>
                                        <div className="so-checkbox-row" style={{ marginBottom: 16 }}>
                                            <input type="checkbox" id="redeem_loyalty" name="redeem_loyalty_points" checked={formData.redeem_loyalty_points || false} onChange={handleChange} />
                                            <label htmlFor="redeem_loyalty">Redeem Loyalty Points</label>
                                        </div>
                                    </div>
                                )}
                                {/* ══ ADDRESS & CONTACT TAB ══ */}
                                {activeSection === "Address & Contact" && (
                                    <div className="so-card">

                                        {/* Billing Address */}
                                        <div className="so-section-title" style={{ marginTop: 0 }}>
                                            Billing Address
                                        </div>
                                        <div className="so-two-col">
                                            <div className="so-fg">
                                                <label className="so-label">Customer Address</label>
                                                <select className="so-input" name="customer_address" value={formData.customer_address || ""} onChange={(e) => {
                                                    if (e.target.value === "CREATE_NEW") {
                                                        navigate("/addresses/new");
                                                    } else {
                                                        handleChange(e);
                                                    }
                                                }} disabled={isReadOnly || isAddressLoading}>
                                                    <option value="">{isAddressLoading ? "Loading..." : "Select Address..."}</option>
                                                    {customerAddresses.map((addr, idx) => (
                                                        <option key={addr.id || idx} value={addr.address_title || addr.id || addr.name}>{addr.address_title || addr.id || addr.name || `Address ${idx + 1}`}</option>
                                                    ))}
                                                    {!isReadOnly && <option value="CREATE_NEW" style={{ fontWeight: "bold", color: "#099268" }}>+ Create a new Address</option>}
                                                </select>
                                            </div>
                                            <div className="so-fg">
                                                <label className="so-label">Contact Person</label>
                                                <select className="so-input" name="contact_person" value={formData.contact_person || ""} onChange={(e) => {
                                                    if (e.target.value === "CREATE_NEW") {
                                                        navigate("/create-contact");
                                                    } else {
                                                        handleChange(e);
                                                    }
                                                }} disabled={isReadOnly || isAddressLoading}>
                                                    <option value="">{isAddressLoading ? "Loading..." : "Select Contact..."}</option>
                                                    {customerContacts.map((contact, idx) => (
                                                        <option key={contact.id || idx} value={contact.first_name || contact.name || contact.id}>{contact.first_name || contact.name || `Contact ${idx + 1}`} {contact.last_name || ""}</option>
                                                    ))}
                                                    {!isReadOnly && <option value="CREATE_NEW" style={{ fontWeight: "bold", color: "#099268" }}>+ Create a new Contact</option>}
                                                </select>
                                            </div>
                                            <div></div>
                                            <div className="so-fg">
                                                <label className="so-label">Territory</label>
                                                <select className="so-input" name="territory" value={formData.territory || "All Territories"} onChange={(e) => {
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

                                        <hr className="so-divider" style={{ margin: "24px 0" }} />

                                        {/* Shipping Address */}
                                        <div className="so-section-title">
                                            Shipping Address
                                        </div>
                                        <div className="so-two-col">
                                            <div className="so-fg">
                                                <label className="so-label">Shipping Address Name</label>
                                                <select className="so-input" name="shipping_address_name" value={formData.shipping_address_name || ""} onChange={(e) => {
                                                    if (e.target.value === "CREATE_NEW") {
                                                        navigate("/addresses/new");
                                                    } else {
                                                        handleChange(e);
                                                    }
                                                }} disabled={isReadOnly || isAddressLoading}>
                                                    <option value="">{isAddressLoading ? "Loading..." : "Select Address..."}</option>
                                                    {customerAddresses.map((addr, idx) => (
                                                        <option key={addr.id || idx} value={addr.address_title || addr.id || addr.name}>{addr.address_title || addr.id || addr.name || `Address ${idx + 1}`}</option>
                                                    ))}
                                                    {!isReadOnly && <option value="CREATE_NEW" style={{ fontWeight: "bold", color: "#099268" }}>+ Create a new Address</option>}
                                                </select>
                                            </div>
                                            <div className="so-fg">
                                                <label className="so-label">Dispatch Address Name</label>
                                                <select className="so-input" name="dispatch_address_name" value={formData.dispatch_address_name || ""} onChange={(e) => {
                                                    if (e.target.value === "CREATE_NEW") {
                                                        navigate("/addresses/new");
                                                    } else {
                                                        handleChange(e);
                                                    }
                                                }} disabled={isReadOnly || isAddressLoading}>
                                                    <option value="">{isAddressLoading ? "Loading..." : "Select Address..."}</option>
                                                    {customerAddresses.map((addr, idx) => (
                                                        <option key={addr.id || idx} value={addr.address_title || addr.id || addr.name}>{addr.address_title || addr.id || addr.name || `Address ${idx + 1}`}</option>
                                                    ))}
                                                    {!isReadOnly && <option value="CREATE_NEW" style={{ fontWeight: "bold", color: "#099268" }}>+ Create a new Address</option>}
                                                </select>
                                            </div>
                                            <div className="so-fg">
                                                <label className="so-label">Customer GSTIN</label>
                                                <input className="so-input" type="text" name="customer_gstin" value={formData.customer_gstin || ""} onChange={handleChange} />
                                            </div>
                                        </div>

                                        <hr className="so-divider" style={{ margin: "24px 0" }} />

                                        {/* Company Address */}
                                        <div className="so-section-title">
                                            Company Address
                                        </div>
                                        <div className="so-two-col">
                                            <div className="so-fg">
                                                <label className="so-label">Company Address Name</label>
                                                <select className="so-input" name="company_address_name" value={formData.company_address_name || "Kepler Tech LLC-Billing-1"} onChange={(e) => {
                                                    if (e.target.value === "CREATE_NEW") {
                                                        navigate("/addresses/new");
                                                    } else {
                                                        handleChange(e);
                                                    }
                                                }} disabled={isReadOnly || isAddressLoading}>
                                                    <option value="">{isAddressLoading ? "Loading..." : "Select Address..."}</option>
                                                    {customerAddresses.map((addr, idx) => (
                                                        <option key={addr.id || idx} value={addr.address_title || addr.id || addr.name}>{addr.address_title || addr.id || addr.name || `Address ${idx + 1}`}</option>
                                                    ))}
                                                    {!isReadOnly && <option value="CREATE_NEW" style={{ fontWeight: "bold", color: "#099268" }}>+ Create a new Address</option>}
                                                </select>
                                            </div>
                                            <div className="so-fg">
                                                <label className="so-label">Company Contact Person</label>
                                                <select className="so-input" name="company_contact_person" value={formData.company_contact_person || ""} onChange={(e) => {
                                                    if (e.target.value === "CREATE_NEW") {
                                                        navigate("/create-contact");
                                                    } else {
                                                        handleChange(e);
                                                    }
                                                }} disabled={isReadOnly || isAddressLoading}>
                                                    <option value="">{isAddressLoading ? "Loading..." : "Select Contact..."}</option>
                                                    {customerContacts.map((contact, idx) => (
                                                        <option key={contact.id || idx} value={contact.first_name || contact.name || contact.id}>{contact.first_name || contact.name || `Contact ${idx + 1}`} {contact.last_name || ""}</option>
                                                    ))}
                                                    {!isReadOnly && <option value="CREATE_NEW" style={{ fontWeight: "bold", color: "#099268" }}>+ Create a new Contact</option>}
                                                </select>
                                            </div>
                                            <div className="so-fg">
                                                <label className="so-label">Company TRN</label>
                                                <input className="so-input" type="text" name="company_trn" value={formData.company_trn || "100398696300003"} onChange={handleChange} />
                                            </div>
                                            <div className="so-fg">
                                                <label className="so-label">Company Address</label>
                                                <textarea
                                                    className="so-input"
                                                    name="company_address_display"
                                                    style={{ minHeight: "80px", resize: "vertical", padding: "8px 12px", lineHeight: "1.5" }}
                                                    value={formData.company_address_display || "Office No 1 Al Awar BuildingD79 Bur DubaiDubai\nUnited Arab Emirates\nPhone: +971 4 323 1008Email: info@keplertech.ae"}
                                                    onChange={handleChange}
                                                />
                                            </div>
                                        </div>

                                    </div>
                                )}

                                {/* ══ TERMS TAB ══ */}
                                {activeSection === "Terms" && (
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
                                                                <td style={{ color: "#94a3b8", fontSize: 12, paddingLeft: 12 }}>{idx + 1}</td>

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

                                        <hr className="so-divider" style={{ border: 0, borderTop: "1px solid #e9ecf2", margin: "20px 0" }} />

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
                                )}

                                {/* ══ MORE INFO TAB ══ */}
                                {activeSection === "More Info" && (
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
                                                                <td style={{ color: "#94a3b8", fontSize: 12, paddingLeft: 12 }}>{idx + 1}</td>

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
                                                                    <div className="so-ti num" style={{ display: 'flex', alignItems: 'center', justifyContent: "flex-end", background: '#f8fafc' }}>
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
                                                                    <div className="so-ti num" style={{ display: 'flex', alignItems: 'center', justifyContent: "flex-end", background: '#f8fafc' }}>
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

                                        <div className="so-card">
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
                                                <div className="so-two-col">
                                                    <div className="so-fg">
                                                        <label className="so-label" style={{ textTransform: "none" }}>Letter Head</label>
                                                        <select
                                                            className="so-select"
                                                            name="letter_head"
                                                            value={formData.letter_head || ""}
                                                            onChange={(e) => {
                                                                if (e.target.value === "CREATE_NEW") {
                                                                    navigate("/letter-heads/new");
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

                                                    <div className="so-fg" style={{ display: "flex", flexDirection: "row", alignItems: "center", gap: 8, marginTop: 4 }}>
                                                        <input
                                                            type="checkbox"
                                                            id="group_same_items"
                                                            name="group_same_items"
                                                            checked={formData.group_same_items || false}
                                                            onChange={(e) => setFormData(prev => ({ ...prev, group_same_items: e.target.checked }))}
                                                            style={{ cursor: "pointer", width: 15, height: 15, accentColor: "#099268" }}
                                                        />
                                                        <label htmlFor="group_same_items" style={{ fontSize: 13, color: "#475569", cursor: "pointer", userSelect: "none", marginTop: 2 }}>
                                                            Group same items
                                                        </label>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </>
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
                                                        else if (diffInSeconds < 31536000) timeAgoStr = `${Math.floor(diffInSeconds / 2592000)} months ago`;
                                                        else timeAgoStr = `${Math.floor(diffInSeconds / 31536000)} years ago`;

                                                        const isCreate = activity.action === "Created";
                                                        const isUpdate = activity.action === "Updated";

                                                        return (
                                                            <div key={activity.id || idx} style={{ display: 'flex', gap: 16, alignItems: 'flex-start', position: 'relative', zIndex: 1, padding: '12px 0' }}>
                                                                {/* Avatar / Icon */}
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

                            </fieldset>
                        </form>
                    </main>
                </div>
            </div>

            {/* ── Owner / Assigned To Advanced Search Modal ── */}
            {isOwnerAdvSearchOpen && (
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
                                                            setIsOwnerAdvSearchOpen(false);
                                                            setOwnerAdvSearchTerm("");
                                                        }}
                                                        style={{ padding: "6px 12px", background: "#099268", color: "#fff", border: "none", borderRadius: "6px", fontSize: "12px", cursor: "pointer", fontWeight: 600 }}
                                                    >
                                                        Assign
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    {ownerOptions.length === 0 && (
                                        <tr>
                                            <td colSpan="3" style={{ padding: "16px", textAlign: "center", color: "#64748b", fontSize: "13px" }}>
                                                No users found
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default DetailsSalesInvoice;