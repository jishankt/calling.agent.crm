import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation, useSearchParams } from "react-router-dom";
import ItemTable from "../item/ItemTable";
import SalesTaxTable, { fetchAndApplyTaxTemplate } from "../salestaxtable/SalesTaxTable";
import CustomerModal from "../customer/CustomerModal";
import AddToDoModal from '../lead/AddToDoModal';
import ShareModal from "../lead/ShareModal";
import RecordSidebar from "../common/RecordSidebar";
import PaymentScheduleTable from "../payment/PaymentScheduleTable";
import TermsandCondition from "../Terms/TermsandCondition";
import SalesPersonTable from "../salesperson/SalesPersonTable";
import SearchableSelect from "../common/SearchableSelect";
import { useCompanyCurrency } from "../../hooks/useCompanyCurrency";
import { API_BASE_URL } from "../../config";
import GlobalAddressSection from "../common/GlobalAddressSection";
import { getExchangeRate } from "../../services/exchangeRateService";
import "../../styles/clp-theme.css";
import { ChevronLeft, ChevronRight, Check, Trash2, Plus, Barcode } from "lucide-react";
import { scanBarcodeAndAddItem } from "../../utils/barcodeScanner";

const CreateSalesInvoice = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const companyCurrency = useCompanyCurrency();

    const [activeSection, setActiveSection] = useState("Details");
    const [isSaved, setIsSaved] = useState(false);
    const [isDirty, setIsDirty] = useState(false);
    const [invoiceId, setInvoiceId] = useState(null);
    const justSaved = useRef(false);

    const STEP_CONFIG = [
        { id: "Details", num: "01", title: "Details" },
        { id: "Payments", num: "02", title: "Payments" },
        { id: "Address", num: "03", title: "Address" },
        { id: "Terms", num: "04", title: "Terms" },
        { id: "More Info", num: "05", title: "More Info" }
    ];

    const [searchParams] = useSearchParams();
    const salesOrderIdParam = searchParams.get("sales_order_id") || "";
    const deliveryNoteIdParam = searchParams.get("delivery_note_id") || "";

    const [docStatus, setDocStatus] = useState("Draft");
    const isReadOnly = docStatus === "Submitted" || docStatus === "Cancelled";

    // Form State
    const [formData, setFormData] = useState(() => {
        const saved = sessionStorage.getItem('siFormData');
        if (saved && !location.state?.invoiceData && !location.state?.sourceData) {
            const parsed = JSON.parse(saved);
            if (location.state?.newCustomer) parsed.customer = location.state.newCustomer;
            if (location.state?.newCostCenter) parsed.cost_center = location.state.newCostCenter;
            if (location.state?.newProject) parsed.project = location.state.newProject;
            const newTaxCategory = sessionStorage.getItem('newlyCreatedTaxCategory');
            if (newTaxCategory) {
                parsed.tax_category = newTaxCategory;
                sessionStorage.removeItem('newlyCreatedTaxCategory');
            }
            return parsed;
        }
        if (location.state && location.state.invoiceData) {
            const data = { ...location.state.invoiceData, doc_status: "Draft", is_return: false, amended_from: location.state.amendFrom };
            return data;
        }
        if (location.state && location.state.sourceData) {
            const data = { doc_status: "Draft", is_return: false, amended_from: "", ...location.state.sourceData };
            data.series = "";
            data.date = new Date().toISOString().split('T')[0];
            data.posting_time = new Date().toTimeString().split(' ')[0];
            data.sales_order = salesOrderIdParam || data.sales_order || "";
            data.delivery_note = deliveryNoteIdParam || "";
            if (location.state.sourceData && location.state.sourceData.currency) {
                data.currency = location.state.sourceData.currency;
            }
            return data;
        }
        return {
            series: "",
            date: new Date().toISOString().split('T')[0],
            customer: location.state?.newCustomer || "",
            sales_order: salesOrderIdParam,
            delivery_note: deliveryNoteIdParam,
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
            cost_center: location.state?.newCostCenter || "",
            project: location.state?.newProject || "",
            company: localStorage.getItem("setup_company_name") || "",
            currency: localStorage.getItem("company_currency") || "",
            exchange_rate: 1,
            base_currency: localStorage.getItem("company_currency") || "",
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
            coupon_code: "",
            coupon_discount_amount: 0,
            payment_terms: "",
            tc_name: "",
            letter_head: "",
            group_same_items: false
        };
    });

    // Dynamic Table States
    const [items, setItems] = useState(() => {
        let initialItems = [{ id: Date.now(), item_code: "", item_name: "", qty: 0, rate: 0, amount: 0, tax: 0, discount: 0, total: 0 }];
        const saved = sessionStorage.getItem('siItemsData');
        if (saved && !location.state?.invoiceData && !location.state?.sourceData) {
            try { initialItems = JSON.parse(saved); } catch (e) { }
        } else if (location.state && location.state.invoiceData && location.state.invoiceData.items) {
            initialItems = location.state.invoiceData.items;
        } else if (location.state && location.state.sourceData && location.state.sourceData.items) {
            initialItems = location.state.sourceData.items;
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

    const [taxes, setTaxes] = useState(() => {
        const saved = sessionStorage.getItem('siSalesTaxesData');
        if (saved && !location.state?.invoiceData && !location.state?.sourceData) return JSON.parse(saved);
        if (location.state && location.state.invoiceData && location.state.invoiceData.sales_taxes) return location.state.invoiceData.sales_taxes;
        if (location.state && location.state.sourceData && location.state.sourceData.sales_taxes) return location.state.sourceData.sales_taxes;
        return [{ id: Date.now(), type: "", account_head: "", tax_rate: 0, amount: 0, total: 0 }];
    });

    const [payment_schedule, setPaymentSchedule] = useState(() => {
        const saved = sessionStorage.getItem('siPaymentScheduleData');
        if (saved && !location.state?.invoiceData && !location.state?.sourceData) return JSON.parse(saved);
        if (location.state && location.state.invoiceData && location.state.invoiceData.payment_schedule) return location.state.invoiceData.payment_schedule;
        if (location.state && location.state.sourceData && location.state.sourceData.payment_schedule) return location.state.sourceData.payment_schedule;
        return [];
    });
    const [paymentTermTemplates, setPaymentTermTemplates] = useState([]);
    const [paymentTermsList, setPaymentTermsList] = useState([]);
    const [termsList, setTermsList] = useState([]);
    const [tcDetails, setTcDetails] = useState(() => {
        if (location.state?.invoiceData?.tc_details) return location.state.invoiceData.tc_details;
        if (location.state?.sourceData?.tc_details) return location.state.sourceData.tc_details;
        return "";
    });

    const [creditStatus, setCreditStatus] = useState(null);

    const [salesTeam, setSalesTeam] = useState(() => {
        if (location.state && location.state.invoiceData && location.state.invoiceData.sales_team) return location.state.invoiceData.sales_team;
        if (location.state && location.state.sourceData && location.state.sourceData.sales_team) return location.state.sourceData.sales_team;
        return [{ id: Date.now(), sales_person: "", contribution: 100, contribution_net_total: 0, commission_rate: 0, incentives: 0 }];
    });

    const [advances, setAdvances] = useState(() => {
        if (location.state && location.state.invoiceData && location.state.invoiceData.advances) return location.state.invoiceData.advances;
        return [];
    });

    const [addresses, setAddresses] = useState(() => {
        const saved = sessionStorage.getItem('siAddressesData');
        if (saved && !location.state?.invoiceData && !location.state?.sourceData) {
            try { return JSON.parse(saved); } catch (e) { }
        }
        if (location.state && location.state.sourceData && location.state.sourceData.addresses) {
            return location.state.sourceData.addresses.map(a => ({ ...a, id: a.id || Date.now() + Math.random() }));
        }
        return [];
    });

    useEffect(() => {
        sessionStorage.setItem('siFormData', JSON.stringify(formData));
        sessionStorage.setItem('siItemsData', JSON.stringify(items));
        sessionStorage.setItem('siSalesTaxesData', JSON.stringify(taxes));
        sessionStorage.setItem('siPaymentScheduleData', JSON.stringify(payment_schedule));
        sessionStorage.setItem('siAddressesData', JSON.stringify(addresses));
    }, [formData, items, taxes, payment_schedule, addresses]);

    useEffect(() => {
        const clearData = () => {
            sessionStorage.removeItem('siFormData');
            sessionStorage.removeItem('siItemsData');
            sessionStorage.removeItem('siSalesTaxesData');
            sessionStorage.removeItem('siPaymentScheduleData');
            sessionStorage.removeItem('siAddressesData');
        };
        window.addEventListener('beforeunload', clearData);
        return () => window.removeEventListener('beforeunload', clearData);
    }, []);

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
    const [coupons, setCoupons] = useState([]);

    useEffect(() => {
        const newSalesTaxesTemplate = sessionStorage.getItem('newlyCreatedSalesTaxesTemplate');
        if (newSalesTaxesTemplate) {
            setFormData(prev => ({ ...prev, sales_taxes_template: newSalesTaxesTemplate }));
            sessionStorage.removeItem('newlyCreatedSalesTaxesTemplate');

            const token = localStorage.getItem('access_token') || localStorage.getItem('token');
            fetch(`${API_BASE_URL}/sales-taxes-templates`, { headers: { 'Authorization': `Bearer ${token}` } })
                .then(res => res.json())
                .then(freshList => {
                    if (Array.isArray(freshList)) {
                        setSalesTaxesTemplates(freshList);
                        fetchAndApplyTaxTemplate(newSalesTaxesTemplate, freshList, setTaxes);
                    } else if (freshList && Array.isArray(freshList.data)) {
                        setSalesTaxesTemplates(freshList.data);
                        fetchAndApplyTaxTemplate(newSalesTaxesTemplate, freshList.data, setTaxes);
                    }
                })
                .catch(err => console.error('Error fetching sales tax templates after creation:', err));
        }
    }, []);

    // Sidebar Feature States
    const [assignedTo, setAssignedTo] = useState("");
    const [showAddToDoModal, setShowAddToDoModal] = useState(false);
    const [pendingAttachments, setPendingAttachments] = useState([]);
    const [sidebarRefresh, setSidebarRefresh] = useState(0);
    const [tags, setTags] = useState([]);
    const [tagInput, setTagInput] = useState("");
    const [isTagInputOpen, setIsTagInputOpen] = useState(false);
    const [shareEmails, setShareEmails] = useState([]);
    const [shareInput, setShareInput] = useState("");
    const [isShareInputOpen, setIsShareInputOpen] = useState(false);
    const [ownerOptions, setOwnerOptions] = useState([]);
    const [contacts, setContacts] = useState([]);
    const [territories, setTerritories] = useState([]);

    const [customerAddresses, setCustomerAddresses] = useState([]);
    const [customerContacts, setCustomerContacts] = useState([]);
    const [isAddressLoading, setIsAddressLoading] = useState(false);

    const userSwitchedCustomer = useRef(false);
    const hasAutoPopulatedAddresses = useRef(addresses.length > 0);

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

                if (userSwitchedCustomer.current) {
                    setAddresses(mappedLinkedAddresses);
                    userSwitchedCustomer.current = false;
                    hasAutoPopulatedAddresses.current = true;
                } else if (!hasAutoPopulatedAddresses.current) {
                    setAddresses(mappedLinkedAddresses);
                    hasAutoPopulatedAddresses.current = true;
                }

                const linkedContacts = contactData.filter(c => c.company_name === formData.customer);
                const primaryContact = linkedContacts.find(c => c.is_primary_contact) || linkedContacts[0] || null;

                setFormData(prev => ({
                    ...prev,
                    customer_address: primaryAddress ? (primaryAddress.address_title || primaryAddress.name || primaryAddress.id) : prev.customer_address,
                    contact_person: primaryContact ? (primaryContact.first_name || primaryContact.name || primaryContact.id) : prev.contact_person,
                    shipping_address_name: shippingAddress ? (shippingAddress.address_title || shippingAddress.name || shippingAddress.id) : prev.shipping_address_name,
                    dispatch_address_name: primaryAddress ? (primaryAddress.address_title || primaryAddress.name || primaryAddress.id) : prev.dispatch_address_name,
                    customer_gstin: selectedCustomerObj.tax_registration_no || prev.customer_gstin || "",
                    company_address_name: "",
                    company_contact_person: "",
                    company_trn: "",
                    company_address_display: "",
                    price_list: prev.price_list || selectedCustomerObj.price_list || "",
                    currency: selectedCustomerObj.currency || selectedCustomerObj.default_currency || prev.currency || companyCurrency || "INR"
                }));

                const autoCurrency = selectedCustomerObj.currency || selectedCustomerObj.default_currency;
                if (autoCurrency) {
                    fetchExchangeRate(autoCurrency);
                }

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
        if (!selectedCustomerObj || !selectedCustomerObj.payment_terms) return;

        const baseDate = new Date(formData.date || new Date().toISOString().split('T')[0]);
        if (isNaN(baseDate.getTime())) return;

        let resolvedTerm = null;

        if (paymentTermsList && paymentTermsList.length > 0) {
            resolvedTerm = paymentTermsList.find(t =>
                t.term_name === selectedCustomerObj.payment_terms ||
                String(t.id) === String(selectedCustomerObj.payment_terms)
            ) || null;
        }

        if (!resolvedTerm && paymentTermTemplates && paymentTermTemplates.length > 0) {
            const tmpl = paymentTermTemplates.find(t =>
                t.template_name === selectedCustomerObj.payment_terms ||
                String(t.id) === String(selectedCustomerObj.payment_terms)
            );
            if (tmpl && tmpl.rows && tmpl.rows.length > 0) {
                resolvedTerm = tmpl.rows[0].payment_term || null;
            }
        }

        if (resolvedTerm) {
            const days = Number(resolvedTerm.credit_days) || 0;
            let dueDateObj = new Date(baseDate);
            if (resolvedTerm.due_date_based_on && resolvedTerm.due_date_based_on.toLowerCase().includes("end of")) {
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
    }, [formData.customer, formData.date, customers, paymentTermsList, paymentTermTemplates]);

    // Fetch Payment Terms and Schedule from linked Sales Order when creating from Delivery Note
    const fetchedLinkedSoRef = useRef(false);
    useEffect(() => {
        const fetchLinkedSalesOrderTerms = async () => {
            const linkedDeliveryNote = deliveryNoteIdParam || formData.delivery_note;
            if (!linkedDeliveryNote) return;

            let linkedSoId = formData.sales_order || location.state?.sourceData?.sales_order || "";

            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const headers = {
                "Content-Type": "application/json",
                ...(token ? { "Authorization": `Bearer ${token}` } : {})
            };

            // If sales_order isn't in form/state, fetch delivery note to find its sales_order
            if (!linkedSoId) {
                try {
                    const dnRes = await fetch(`${API_BASE_URL}/delivery-notes/${linkedDeliveryNote}`, { headers });
                    if (dnRes.ok) {
                        const dnData = await dnRes.json();
                        if (dnData.sales_order) {
                            linkedSoId = dnData.sales_order;
                            setFormData(prev => ({ ...prev, sales_order: dnData.sales_order }));
                        }
                    }
                } catch (err) {
                    console.error("Error fetching delivery note for sales order link:", err);
                }
            }

            if (!linkedSoId) return;

            // Fetch Sales Order details
            try {
                const soRes = await fetch(`${API_BASE_URL}/sales-orders/${linkedSoId}`, { headers });
                if (soRes.ok) {
                    const soData = await soRes.json();
                    
                    if (soData.payment_terms) {
                        setFormData(prev => ({ ...prev, payment_terms: soData.payment_terms }));
                    }

                    if (soData.payment_schedule && Array.isArray(soData.payment_schedule) && soData.payment_schedule.length > 0) {
                        const grandTotal = parseFloat(formData.grand_total) || 0;
                        const mappedSchedule = soData.payment_schedule.map(ps => {
                            const portion = parseFloat(ps.invoice_portion) || 0;
                            return {
                                id: Date.now() + Math.random(),
                                payment_term: ps.payment_term || "",
                                description: ps.description || "",
                                due_date: ps.due_date || "",
                                invoice_portion: String(portion),
                                payment_amount: grandTotal > 0 ? (grandTotal * (portion / 100)).toFixed(2) : String(ps.payment_amount || 0)
                            };
                        });
                        setPaymentSchedule(mappedSchedule);
                    } else if (soData.payment_terms && paymentTermTemplates && paymentTermTemplates.length > 0) {
                        applyPaymentTermsTemplate(soData.payment_terms, paymentTermTemplates);
                    }
                }
            } catch (err) {
                console.error("Error fetching linked sales order payment terms:", err);
            }
        };

        if (!fetchedLinkedSoRef.current && (deliveryNoteIdParam || formData.delivery_note)) {
            fetchedLinkedSoRef.current = true;
            fetchLinkedSalesOrderTerms();
        }
    }, [deliveryNoteIdParam, formData.delivery_note, formData.sales_order, paymentTermTemplates]);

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

    const removePendingAttachment = (indexToRemove) => setPendingAttachments(prev => prev.filter((_, index) => index !== indexToRemove));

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
                    base_currency: data.to_currency,
                    rate_date: data.rate_date || new Date().toISOString().split("T")[0],
                    rate_source: data.source || "System"
                }));
            }
        } catch (error) {
            console.error("Error fetching exchange rate:", error);
            alert(`Could not fetch live exchange rate: ${error.message}.`);
        }
    };

    // Handlers
    const handleCouponChange = async (couponCode) => {
        setFormData(prev => ({ ...prev, coupon_code: couponCode }));
        if (!couponCode) {
            setFormData(prev => ({
                ...prev,
                coupon_discount_amount: 0,
                additional_discount_percentage: 0,
                additional_discount_amount: 0
            }));
            setIsDirty(true);
            return;
        }

        const selectedCoupon = coupons.find(c => c.coupon_code === couponCode);
        if (selectedCoupon) {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            try {
                const res = await fetch(`${API_BASE_URL}/coupons/${selectedCoupon.id}`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (res.ok) {
                    const fullCoupon = await res.json();

                    if (fullCoupon.coupon_type === 'Percentage') {
                        setFormData(prev => ({
                            ...prev,
                            additional_discount_percentage: fullCoupon.discount_percentage || 0,
                            additional_discount_amount: 0
                        }));
                        setIsDirty(true);
                    } else if (fullCoupon.coupon_type === 'Amount') {
                        setFormData(prev => ({
                            ...prev,
                            additional_discount_percentage: 0,
                            additional_discount_amount: fullCoupon.discount_amount || 0
                        }));
                        setIsDirty(true);
                    }
                }
            } catch (err) {
                console.error("Error fetching coupon details:", err);
            }
        }
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => {
            const newData = { ...prev, [name]: type === "checkbox" ? checked : value };
            if (name === "customer" && value) {
                const foundCustomer = customers.find(c => c.customer_name === value || c.name === value || c.id === value);
                if (foundCustomer && foundCustomer.price_list) {
                    newData.price_list = foundCustomer.price_list;
                }
                const custCurr = foundCustomer?.currency || foundCustomer?.default_currency;
                if (custCurr) {
                    newData.currency = custCurr;
                }
            }
            return newData;
        });

        if (name === "currency" && value) {
            fetchExchangeRate(value);
        }

        if (name === "customer" && value) {
            const foundCustomer = customers.find(c => c.customer_name === value || c.name === value || c.id === value);
            const custCurr = foundCustomer?.currency || foundCustomer?.default_currency;
            if (custCurr) {
                fetchExchangeRate(custCurr);
            }
        }

        setIsDirty(true);
    };

    const [isScanningBarcode, setIsScanningBarcode] = useState(false);
    const handleBarcodeScan = async (e) => {
        if (e && e.key && e.key !== 'Enter') return;
        if (e && e.preventDefault) e.preventDefault();
        const code = formData.scan_barcode;
        if (!code || !code.trim() || isScanningBarcode) return;
        setIsScanningBarcode(true);
        await scanBarcodeAndAddItem({
            barcode: code,
            items,
            setItems,
            priceType: "selling",
            onSuccess: () => {
                setFormData(prev => ({ ...prev, scan_barcode: "" }));
            },
        });
        setIsScanningBarcode(false);
    };

    const applyPaymentTermsTemplate = (templateName, templateList) => {
        const ptFull = templateList.find(t => t.template_name === templateName || t.name === templateName || String(t.id) === String(templateName));
        if (ptFull && ptFull.rows && ptFull.rows.length > 0) {
            const grandTotal = parseFloat(formData.grand_total) || 0;
            const newSchedules = ptFull.rows.map(row => {
                const portion = parseFloat(row.invoice_portion) || 0;
                const termData = row.payment_term || {};
                const termName = termData.term_name || termData.name || row.payment_term_id || '';

                // Auto calculate due date based on term credit days or name
                let days = null;
                if (termData && termData.credit_days !== undefined && termData.credit_days !== null && Number(termData.credit_days) > 0) {
                    days = Number(termData.credit_days);
                } else if (paymentTermsList && paymentTermsList.length > 0) {
                    const matched = paymentTermsList.find(pt => pt.term_name === termName || pt.name === termName || (row.payment_term_id && String(pt.id) === String(row.payment_term_id)));
                    if (matched && matched.credit_days && Number(matched.credit_days) > 0) {
                        days = Number(matched.credit_days);
                    }
                }
                if (days === null) {
                    const match = String(termName || row.description || "").match(/(\d+)\s*(?:day|days|d)?/i);
                    if (match) days = parseInt(match[1], 10);
                }

                let calculatedDueDate = "";
                if (days !== null && !isNaN(days)) {
                    const base = formData.date ? new Date(formData.date) : new Date();
                    if (!isNaN(base.getTime())) {
                        const target = new Date(base.getTime());
                        target.setDate(target.getDate() + days);
                        calculatedDueDate = target.toISOString().split('T')[0];
                    }
                } else if (row.due_date) {
                    calculatedDueDate = row.due_date;
                }

                return {
                    id: Date.now() + Math.random(),
                    payment_term: termName,
                    description: termData.description || row.description || '',
                    due_date: calculatedDueDate,
                    invoice_portion: String(portion),
                    payment_amount: (grandTotal * (portion / 100)).toFixed(2)
                };
            });
            setPaymentSchedule(newSchedules);
        }
    };

    const launchItemCreationForm = (rowIndex) => {
        sessionStorage.setItem('itemTableRowIndex', rowIndex);
        sessionStorage.setItem('siFormData', JSON.stringify(formData));
        sessionStorage.setItem('siItemsData', JSON.stringify(items));
        sessionStorage.setItem('siSalesTaxesData', JSON.stringify(taxes));
        sessionStorage.setItem('siPaymentScheduleData', JSON.stringify(payment_schedule));
        sessionStorage.setItem('siAddressesData', JSON.stringify(addresses));
        sessionStorage.setItem('itemTableReturnUrl', window.location.pathname + window.location.search);
        navigate('/create-item');
    };

    const handleTableChange = (setter, id, field, value) => {
        setter(prev => prev.map(row => (row.id === id ? { ...row, [field]: value } : row)));
        setIsDirty(true);
    };

    const handleAddRow = (setter, emptyRow) => setter(prev => [...prev, emptyRow]);
    const handleRemoveRow = (setter, id) => setter(prev => prev.filter(row => row.id !== id));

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

            const paymentSchedulePayload = payment_schedule.map(ps => ({
                ...ps,
                payment_term: String(ps.payment_term || ""),
                due_date: ps.due_date === "" ? null : ps.due_date,
                invoice_portion: String(ps.invoice_portion || "0"),
                payment_amount: Number(ps.payment_amount || 0)
            }));

            const payload = {
                ...cleanData,
                items: items.filter(item => item.item_code),
                sales_taxes: taxes.filter(tax => tax.type).map(tax => ({
                    type: tax.type,
                    account_head: tax.account_head,
                    tax_rate: parseFloat(tax.tax_rate) || 0,
                    amount: parseFloat(tax.amount) || 0,
                    total: parseFloat(tax.total) || 0
                })),
                addresses: addresses,
                payment_schedule: paymentSchedulePayload,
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
            const headers = { "Content-Type": "application/json", ...(token && { "Authorization": `Bearer ${token}` }) };

            if (!isSaved) {
                const response = await fetch(`${API_BASE_URL}/sales-invoices/`, {
                    method: "POST", headers, body: JSON.stringify(payload)
                });
                if (response.ok) {
                    const data = await response.json();
                    let currentInvoiceId = data.id;
                    setInvoiceId(currentInvoiceId);
                    justSaved.current = true;
                    setIsSaved(true);
                    setIsDirty(false);
                    if (pendingAttachments.length > 0 && currentInvoiceId) {
                        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
                        for (const file of pendingAttachments) {
                            const formDataUpload = new FormData();
                            formDataUpload.append("file", file);
                            const uploadRes = await fetch(`${API_BASE_URL}/document-attachments/sales-invoices/${currentInvoiceId}`, {
                                method: "POST",
                                headers: { ...(token && { "Authorization": `Bearer ${token}` }) },
                                body: formDataUpload
                            });
                            if (!uploadRes.ok) console.error(`Failed to upload attachment: ${file.name}`);
                        }
                        setPendingAttachments([]);
                        setSidebarRefresh(prev => prev + 1);
                    }
                    navigate(`/sales-invoices/${currentInvoiceId}`);
                } else {
                    const errorData = await response.json().catch(() => ({}));
                    alert(errorData.detail || "Failed to save document");
                }
            } else if (isDirty) {
                const response = await fetch(`${API_BASE_URL}/sales-invoices/${invoiceId}`, {
                    method: "PUT", headers, body: JSON.stringify(payload)
                });
                if (response.ok) {
                    justSaved.current = true;
                    setIsDirty(false);
                    if (pendingAttachments.length > 0 && invoiceId) {
                        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
                        for (const file of pendingAttachments) {
                            const formDataUpload = new FormData();
                            formDataUpload.append("file", file);
                            const uploadRes = await fetch(`${API_BASE_URL}/document-attachments/sales-invoices/${invoiceId}`, {
                                method: "POST",
                                headers: { ...(token && { "Authorization": `Bearer ${token}` }) },
                                body: formDataUpload
                            });
                            if (!uploadRes.ok) console.error(`Failed to upload attachment: ${file.name}`);
                        }
                        setPendingAttachments([]);
                        setSidebarRefresh(prev => prev + 1);
                    }
                } else {
                    const errorData = await response.json().catch(() => ({}));
                    alert(errorData.detail || "Failed to update document");
                }
            }
        } catch (e) {
            alert("Network error. Make sure the backend server is running.");
        }
    };

    const handleSubmitDocument = async () => {
        const confirmSubmit = window.confirm("Would you like to submit?");
        if (!confirmSubmit) return;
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
            const paymentSchedulePayload = payment_schedule.map(ps => ({
                ...ps,
                payment_term: String(ps.payment_term || ""),
                due_date: ps.due_date === "" ? null : ps.due_date,
                invoice_portion: String(ps.invoice_portion || "0"),
                payment_amount: Number(ps.payment_amount || 0)
            }));

            payload.items = items.filter(item => item.item_code);
            payload.sales_taxes = taxes.filter(tax => tax.type);
            payload.payment_schedule = paymentSchedulePayload;
            payload.sales_team = salesTeam.filter(team => team.sales_person);
            payload.advances = advances.filter(adv => adv.advance_amount > 0);
            payload.addresses = addresses;

            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const res = await fetch(`${API_BASE_URL}/sales-invoices/${invoiceId}`, {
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
            const paymentSchedulePayload = payment_schedule.map(ps => ({
                ...ps,
                payment_term: String(ps.payment_term || ""),
                due_date: ps.due_date === "" ? null : ps.due_date,
                invoice_portion: String(ps.invoice_portion || "0"),
                payment_amount: Number(ps.payment_amount || 0)
            }));

            payload.items = items.filter(item => item.item_code);
            payload.sales_taxes = taxes.filter(tax => tax.type);
            payload.payment_schedule = paymentSchedulePayload;
            payload.sales_team = salesTeam.filter(team => team.sales_person);
            payload.advances = advances.filter(adv => adv.advance_amount > 0);
            payload.addresses = addresses;

            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const res = await fetch(`${API_BASE_URL}/sales-invoices/${invoiceId}`, {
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
            const res = await fetch(`${API_BASE_URL}/sales-invoices/${invoiceId}/amend`, {
                method: "POST",
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (res.ok) {
                alert("Sales invoice amended successfully.");
                setDocStatus("Draft");
                setFormData(prev => ({ ...prev, doc_status: "Draft" }));
                setIsSaved(true);
                setIsDirty(false);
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
    const emptyAdvance = { id: Date.now(), reference_name: "", remarks: "", advance_amount: 0, allocated_amount: 0, difference_posting_date: "" };

    useEffect(() => {
        const fetchAllData = async () => {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const headers = {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            };
            try {
                fetch(`${API_BASE_URL}/customers?t=${new Date().getTime()}`, { method: "GET", headers })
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
                fetch(`${API_BASE_URL}/cost-centers?t=${new Date().getTime()}`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        if (Array.isArray(data)) setCostCenters(data);
                        else if (data && Array.isArray(data.data)) setCostCenters(data.data);
                        else setCostCenters([]);
                    })
                    .catch(err => console.error("Error fetching cost centers:", err));
                fetch(`${API_BASE_URL}/projects?t=${new Date().getTime()}`, { method: "GET", headers })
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

                fetch(`${API_BASE_URL}/coupons`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        let fetchedCoupons = [];
                        if (Array.isArray(data)) fetchedCoupons = data;
                        else if (data && Array.isArray(data.data)) fetchedCoupons = data.data;
                        setCoupons(fetchedCoupons);
                        
                        if (location.state?.newlyCreatedCoupon) {
                            setFormData(prev => ({ ...prev, coupon_code: location.state.newlyCreatedCoupon }));
                            handleCouponChange(location.state.newlyCreatedCoupon, fetchedCoupons);
                            window.history.replaceState({}, document.title);
                        }
                    })
                    .catch(err => console.error("Error fetching coupons:", err));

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
    .so-totals-row { display: flex; justify-content: flex-end; margin-top: 16px; }
    .so-totals-panel { width: 100%; max-width: 440px; display: flex; flex-direction: column; gap: 12px; }
    .so-sum-label { font-size: 11.5px; font-weight: 600; color: var(--clp-text-secondary); margin-bottom: 5px; display: block; }
    .so-sum-input { height: 36px; padding: 0 12px; border: 1px solid var(--clp-input-border); border-radius: 7px; font-size: 12.5px; font-family: 'Inter', sans-serif; color: var(--clp-text-secondary); background: var(--clp-card-subtle); width: 100%; outline: none; font-weight: 600; }
    .so-checkbox-row { display: flex; align-items: center; gap: 8px; font-size: 12.5px; color: var(--clp-text-primary); margin-top: 4px; }
    .so-checkbox-row input[type="checkbox"] { width: 15px; height: 15px; accent-color: var(--clp-primary); cursor: pointer; border-radius: 4px; }
    .so-table-wrap { border: 1px solid var(--clp-border); border-radius: 8px; overflow-x: auto; margin-bottom: 12px; background: var(--clp-card-bg); }
    .so-table { width: 100%; border-collapse: collapse; }
    .so-table th { background: var(--clp-card-subtle); padding: 9px 12px; font-size: 11.5px; font-weight: 600; color: var(--clp-text-secondary); border-bottom: 1px solid var(--clp-border); border-right: 1px solid var(--clp-border-subtle); text-align: left; white-space: nowrap; }
    .so-table th:last-child { border-right: none; text-align: center; }
    .so-table td { padding: 0; border-bottom: 1px solid var(--clp-border-subtle); border-right: 1px solid var(--clp-border-subtle); vertical-align: middle; background: var(--clp-card-bg); }
    .so-table td:last-child { border-right: none; padding: 0 12px; text-align: center; }
    .so-ti { width: 100%; height: 36px; padding: 0 12px; border: none; font-size: 12.5px; font-family: 'Inter', sans-serif; background: transparent; outline: none; color: var(--clp-text-primary); }
    .so-ti:focus { background: var(--clp-card-subtle); }
    .so-ti.num { text-align: right; }
    .del-btn { cursor: pointer; color: var(--clp-text-muted); font-size: 14px; background: none; border: none; padding: 4px; display: inline-flex; align-items: center; justify-content: center; width: 24px; height: 24px; border-radius: 4px; }
    .del-btn:hover { color: #ef4444; background: #fee2e2; }
    .empty-state { padding: 32px; display: flex; flex-direction: column; align-items: center; gap: 12px; color: var(--clp-text-muted); background: var(--clp-card-bg); }
    .empty-state svg { width: 32px; height: 32px; opacity: 0.5; }
    .empty-state span { font-size: 12.5px; font-weight: 500; }
    .so-collapsible-icon { transition: transform 0.2s; }
    .so-collapsible-icon.open { transform: rotate(180deg); }
    `;

    const renderNavButtons = () => {
        const currentIndex = STEP_CONFIG.findIndex(s => s.id === activeSection);
        const hasPrev = currentIndex > 0;
        const hasNext = currentIndex >= 0 && currentIndex < STEP_CONFIG.length - 1;

        return (
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px', paddingTop: '16px', borderTop: '1px solid var(--clp-border-subtle)' }}>
                <div>
                    {hasPrev && (
                        <button type="button" className="clp-btn clp-btn-ghost" onClick={() => setActiveSection(STEP_CONFIG[currentIndex - 1].id)}>
                            <ChevronLeft size={16} /> Previous
                        </button>
                    )}
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                    {hasNext && (
                        <button type="button" className="clp-btn clp-btn-primary" onClick={() => setActiveSection(STEP_CONFIG[currentIndex + 1].id)}>
                            Next <ChevronRight size={15} />
                        </button>
                    )}
                </div>
            </div>
        );
    };

    return (
        <>
            <style>{css}</style>
            <div className="clp-page">

                {/* STICKY TOP HEADER */}
                <header className="clp-header">
                    <div className="clp-header-left">
                        <button
                            type="button"
                            className="uiverse-back-btn"
                            onClick={() => navigate('/sales-invoices')}
                            title="Go Back"
                        >
                            <div className="green-box">
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" className="back-arrow-icon">
                                    <path d="M224 480h640a32 32 0 1 1 0 64H224a32 32 0 0 1 0-64z" fill="#ffffff" />
                                    <path d="m237.248 512 265.408 265.344a32 32 0 0 1-45.312 45.312l-288-288a32 32 0 0 1 0-45.312l288-288a32 32 0 1 1 45.312 45.312L237.248 512z" fill="#ffffff" />
                                </svg>
                            </div>
                            <span className="btn-label">Go Back</span>
                        </button>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                            <div className="clp-title-row">
                                <h1 className="clp-title">
                                    {invoiceId ? `Edit ${getDoctypeAlias('Sales Invoice')}` : `Create ${getDoctypeAlias('Sales Invoice')}`}
                                </h1>
                                <span className="clp-status-pill">
                                    <span className="clp-status-dot" />
                                    {docStatus || "Draft"}
                                </span>
                            </div>
                        </div>
                    </div>
                    <div className="clp-header-actions">
                        <button type="button" className="clp-btn clp-btn-ghost" onClick={() => navigate('/sales-invoices')}>Cancel</button>
                        {docStatus === "Draft" && (!isSaved || isDirty) && (
                            <button type="button" className="primary-btn-3d clp-save-btn-compact" onClick={handleSaveDocument}>
                                <div className="button-outer">
                                    <div className="button-inner">
                                        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}>
                                                <polyline points="20 6 9 17 4 12" />
                                            </svg>
                                            <span className="save-text-desktop">Save {getDoctypeAlias('Sales Invoice')}</span>
                                            <span className="save-text-mobile">Save</span>
                                        </span>
                                    </div>
                                </div>
                            </button>
                        )}
                        {docStatus === "Draft" && isSaved && !isDirty && (
                            <button type="button" className="clp-btn clp-btn-primary" onClick={handleSubmitDocument} style={{ background: "#16a34a" }}>Submit</button>
                        )}
                        {docStatus === "Submitted" && (
                            <button type="button" className="clp-btn clp-btn-primary" onClick={handleCancelDocument} style={{ background: "#dc2626" }}>Cancel Invoice</button>
                        )}
                        {docStatus === "Cancelled" && (
                            <button type="button" className="clp-btn clp-btn-primary" onClick={handleAmendDocument} style={{ background: "#2563eb" }}>Amend</button>
                        )}
                    </div>
                </header>

                {/* MAIN CONTAINER FULL WIDTH */}
                <div className="clp-workspace">
                    <div className="clp-container">
                        <div className="clp-main-content-layout">
                            <div className="clp-form-column">

                                {/* HORIZONTAL STEPPER BAR ACROSS FULL WIDTH */}
                                <div className="clp-stepper-bar">
                                    {STEP_CONFIG.map(step => (
                                        <div
                                            key={step.id}
                                            className={`clp-step-item ${activeSection === step.id ? 'active' : ''}`}
                                            onClick={() => setActiveSection(step.id)}
                                        >
                                            <div className="clp-step-badge">{step.num}</div>
                                            <div className="clp-step-info">
                                                <span className="clp-step-title">{step.title}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                <fieldset disabled={isReadOnly} style={{ border: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '14px' }}>

                                    {/* -- DETAILS TAB -- */}
                                    {activeSection === "Details" && (
                                        <>
                                            {/* 1. General Details */}
                                            <div className="clp-section-card">
                                                <div className="clp-section-header">
                                                    <div className="clp-section-header-left">
                                                        <div className="clp-section-number-badge">01</div>
                                                        <div className="clp-section-title-wrap">
                                                            <h3 className="clp-section-title">{getDoctypeAlias('General')} Details</h3>
                                                            <p className="clp-section-desc">Basic sales invoice identity and classification</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="clp-section-body">
                                                    <div className="clp-grid-2">
                                                        <div className="clp-form-group">
                                                            <label className="clp-label">Series <span className="clp-required-star">*</span></label>
                                                            {isSaved && formData.series && !seriesOptions.includes(formData.series) ? (
                                                                <input
                                                                    className="clp-input"
                                                                    type="text"
                                                                    name="series"
                                                                    value={formData.series}
                                                                    readOnly
                                                                    style={{ background: "#f1f5f9", cursor: "not-allowed", color: "#475569" }}
                                                                />
                                                            ) : (
                                                                <select className="clp-select" name="series" value={formData.series} onChange={handleChange}>
                                                                    {seriesOptions.map((opt, i) => (
                                                                        <option key={i} value={opt}>{opt}</option>
                                                                    ))}
                                                                </select>
                                                            )}
                                                        </div>
                                                        <div className="clp-form-group">
                                                            <label className="clp-label">Date <span className="clp-required-star">*</span></label>
                                                            <style>{`.hide-date-icon::-webkit-calendar-picker-indicator { display: none; }`}</style>
                                                            <input className="clp-input hide-date-icon" type="date" name="date" value={formData.date} onChange={handleChange} readOnly={!formData.edit_posting_date} style={!formData.edit_posting_date ? { background: "#f1f5f9", cursor: "not-allowed", color: "#475569" } : { cursor: "pointer" }} onClick={(e) => { if (formData.edit_posting_date && e.target.showPicker) e.target.showPicker(); }} />
                                                        </div>
                                                        <div className="clp-form-group">
                                                            <label className="clp-label">Customer <span className="clp-required-star">*</span></label>
                                                            <SearchableSelect
                                                                value={formData.customer}
                                                                onChange={(val) => {
                                                                    userSwitchedCustomer.current = true;
                                                                    handleChange({ target: { name: "customer", value: val } });
                                                                }}
                                                                options={customers.map(c => ({ value: c.customer_name || c.customerName || c.name || c.id, label: c.customer_name || c.customerName || c.name || c.id }))}
                                                                placeholder="Select a customer..."
                                                                isReadOnly={isReadOnly}
                                                                onCreateNew={() => navigate("/create-customer", { state: { returnUrl: "/sales-invoices/new" } })}
                                                                createNewText="+ Create a new Customer"
                                                            />
                                                        </div>
                                                        <div className="clp-form-group">
                                                            <label className="clp-label">Posting Time</label>
                                                            <style>{`.hide-time-icon::-webkit-calendar-picker-indicator { display: none; }`}</style>
                                                            <input className="clp-input hide-time-icon" type="time" step="1" name="posting_time" value={formData.posting_time} onChange={handleChange} readOnly={!formData.edit_posting_date} style={!formData.edit_posting_date ? { background: "#f1f5f9", cursor: "not-allowed", color: "#475569" } : { cursor: "pointer" }} onClick={(e) => { if (formData.edit_posting_date && e.target.showPicker) e.target.showPicker(); }} />
                                                            <div className="so-checkbox-row" style={{ marginTop: 8 }}>
                                                                <input type="checkbox" id="edit_posting_date" name="edit_posting_date" checked={formData.edit_posting_date || false} onChange={handleChange} />
                                                                <label htmlFor="edit_posting_date" style={{ fontSize: '12px', color: '#475569' }}>Edit Posting Date &amp; Time</label>
                                                            </div>
                                                            <div className="so-checkbox-row" style={{ marginTop: 6 }}>
                                                                <input type="checkbox" id="is_return" name="is_return" checked={formData.is_return || false} onChange={handleChange} />
                                                                <label htmlFor="is_return" style={{ fontSize: '12px', color: '#475569', fontWeight: 'bold' }}>Is Return (Credit Note)</label>
                                                            </div>
                                                        </div>
                                                        <div className="clp-form-group">
                                                            <label className="clp-label">Company Tax ID</label>
                                                            <input className="clp-input" type="text" name="company_tax_id" value={formData.company_tax_id} onChange={handleChange} />
                                                        </div>
                                                        <div className="clp-form-group">
                                                            <label className="clp-label">Payment Due Date <span className="clp-required-star">*</span></label>
                                                            <input className="clp-input" type="date" name="payment_due_date" value={formData.payment_due_date || ""} onChange={handleChange} onClick={(e) => { if (e.target.showPicker) e.target.showPicker(); }} />
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                            {/* 2. Accounting Dimensions */}
                                            <div className="clp-section-card">
                                                <div className="clp-section-header">
                                                    <div className="clp-section-header-left">
                                                        <div className="clp-section-number-badge">02</div>
                                                        <div className="clp-section-title-wrap">
                                                            <h3 className="clp-section-title">Accounting Dimensions</h3>
                                                            <p className="clp-section-desc">Project, Cost Center, and Currency tracking</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="clp-section-body">
                                                    <div className="clp-grid-2">
                                                        <div className="clp-form-group">
                                                            <label className="clp-label">Cost Center <span className="clp-required-star">*</span></label>
                                                            <SearchableSelect
                                                                value={formData.cost_center}
                                                                onChange={(val) => handleChange({ target: { name: "cost_center", value: val } })}
                                                                options={costCenters.map(cc => ({ value: cc.cost_center_name || cc.costCenterName || cc.name || cc.id, label: cc.cost_center_name || cc.costCenterName || cc.name || cc.id }))}
                                                                placeholder="Select Cost Center..."
                                                                isReadOnly={isReadOnly}
                                                                onCreateNew={() => navigate("/cost-centers/new", { state: { returnUrl: "/sales-invoices/new" } })}
                                                                createNewText="+ Create a new Cost Center"
                                                            />
                                                        </div>
                                                        <div className="clp-form-group">
                                                            <label className="clp-label">Project</label>
                                                            <SearchableSelect
                                                                value={formData.project}
                                                                onChange={(val) => handleChange({ target: { name: "project", value: val } })}
                                                                options={projects.map(p => ({ value: p.project_name || p.name || p.id, label: p.project_name || p.name }))}
                                                                placeholder="Select Project..."
                                                                isReadOnly={isReadOnly}
                                                                onCreateNew={() => navigate("/create-project", { state: { returnTo: "/sales-invoices/new" } })}
                                                                createNewText="+ Create a new Project"
                                                            />
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                            {/* 3. Currency and Price List */}
                                            <div className="clp-section-card">
                                                <div className="clp-section-header" style={{ cursor: "pointer" }} onClick={() => setIsCurrencyOpen(!isCurrencyOpen)}>
                                                    <div className="clp-section-header-left">
                                                        <div className="clp-section-number-badge">03</div>
                                                        <div className="clp-section-title-wrap">
                                                            <h3 className="clp-section-title">Currency and Price List</h3>
                                                            <p className="clp-section-desc">Currency selection and price list configuration</p>
                                                        </div>
                                                    </div>
                                                    <svg className={`so-collapsible-icon ${isCurrencyOpen ? 'open' : ''}`} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                        <polyline points="6 9 12 15 18 9"></polyline>
                                                    </svg>
                                                </div>
                                                {isCurrencyOpen && (
                                                    <div className="clp-section-body">
                                                        <div className="clp-grid-2">
                                                            <div className="clp-form-group">
                                                                <label className="clp-label">Currency</label>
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
                                                                />
                                                            </div>
                                                            {formData.currency && companyCurrency && formData.currency.trim().substring(0, 3) !== companyCurrency.trim().substring(0, 3) && (
                                                                <>
                                                                    <div className="clp-form-group">
                                                                        <label className="clp-label">Exchange Rate</label>
                                                                        <input
                                                                            type="number"
                                                                            className="clp-input"
                                                                            name="exchange_rate"
                                                                            value={formData.exchange_rate ?? ''}
                                                                            onChange={handleChange}
                                                                            readOnly={isReadOnly}
                                                                        />
                                                                        <div style={{ fontSize: '12px', color: '#6c757d', marginTop: '4px' }}>
                                                                            1 {formData.currency || '[?]'} = {formData.exchange_rate || 0} {companyCurrency || ''}
                                                                        </div>
                                                                    </div>
                                                                    <div className="clp-form-group">
                                                                        <label className="clp-label">Base Currency</label>
                                                                        <input
                                                                            type="text"
                                                                            className="clp-input"
                                                                            name="base_currency"
                                                                            value={formData.base_currency}
                                                                            readOnly
                                                                        />
                                                                    </div>
                                                                    <div className="clp-form-group">
                                                                        <label className="clp-label">Base Amount</label>
                                                                        <input
                                                                            type="number"
                                                                            className="clp-input"
                                                                            name="base_amount"
                                                                            value={formData.base_amount ?? ''}
                                                                            onChange={handleChange}
                                                                            readOnly={isReadOnly}
                                                                        />
                                                                    </div>
                                                                </>
                                                            )}
                                                            <div className="clp-form-group">
                                                                <label className="clp-label">Price List</label>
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
                                                    </div>
                                                )}
                                            </div>
                                            {/* 4. Item Details */}
                                            <div className="clp-section-card">
                                                <div className="clp-section-header">
                                                    <div className="clp-section-header-left">
                                                        <div className="clp-section-number-badge">04</div>
                                                        <div className="clp-section-title-wrap">
                                                            <h3 className="clp-section-title">{getDoctypeAlias('Item')} Details</h3>
                                                            <p className="clp-section-desc">Manage invoice items, rates, and stock settings</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="clp-section-body">
                                                    <div className="clp-grid-2" style={{ marginBottom: 16 }}>
                                                        <div className="clp-form-group">
                                                            <label className="clp-label">Scan Barcode</label>
                                                            <div style={{ position: 'relative' }}>
                                                                <input
                                                                    className="clp-input"
                                                                    type="text"
                                                                    name="scan_barcode"
                                                                    value={formData.scan_barcode}
                                                                    onChange={handleChange}
                                                                    onKeyDown={handleBarcodeScan}
                                                                    placeholder={isScanningBarcode ? "Scanning..." : "Scan barcode & press Enter..."}
                                                                    disabled={isReadOnly || isScanningBarcode}
                                                                />
                                                                <Barcode
                                                                    onClick={handleBarcodeScan}
                                                                    style={{ position: 'absolute', right: 12, top: 10, width: 16, height: 16, color: isScanningBarcode ? '#10b981' : '#94a3b8', cursor: 'pointer' }}
                                                                    title="Scan barcode"
                                                                />
                                                            </div>
                                                        </div>
                                                        <div className="so-checkbox-row" style={{ marginTop: 24 }}>
                                                            <input type="checkbox" id="update_stock" name="update_stock" checked={formData.update_stock} onChange={handleChange} />
                                                            <label htmlFor="update_stock" style={{ fontWeight: 600 }}>Update Stock</label>
                                                        </div>
                                                    </div>
                                                    <ItemTable items={items} setItems={setItems} currency={formData.currency || ""} isReadOnly={isReadOnly} onCreateNewItem={launchItemCreationForm} hideHeader={true} />
                                                </div>
                                            </div>
                                            {/* 5. Taxes and Charges */}
                                            <div className="clp-section-card">
                                                <div className="clp-section-header">
                                                    <div className="clp-section-header-left">
                                                        <div className="clp-section-number-badge">05</div>
                                                        <div className="clp-section-title-wrap">
                                                            <h3 className="clp-section-title">Taxes and Charges</h3>
                                                            <p className="clp-section-desc">Tax category and sales tax template selection</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="clp-section-body">
                                                    <div className="clp-grid-2" style={{ marginBottom: 16 }}>
                                                        <div className="clp-form-group">
                                                            <label className="clp-label">Tax Category</label>
                                                            <SearchableSelect
                                                                value={formData.tax_category}
                                                                onChange={(val) => handleChange({ target: { name: "tax_category", value: val } })}
                                                                options={taxCategories.map(t => ({ value: t.title || t.name || t.tax_category_name || t.id, label: t.title || t.name || t.tax_category_name }))}
                                                                placeholder="Select Tax Category..."
                                                                isReadOnly={isReadOnly}
                                                                onCreateNew={() => navigate("/create-tax-category", { state: { returnUrl: "/sales-invoices/new" } })}
                                                                createNewText="+ Create a new Tax Category"
                                                            />
                                                        </div>
                                                        <div className="clp-form-group">
                                                            <label className="clp-label">Sales Taxes and Charges Template <span className="clp-required-star">*</span></label>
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
                                                                onCreateNew={() => navigate("/sales-taxes-templates/new", { state: { returnUrl: "/sales-invoices/new" } })}
                                                                createNewText="+ Create a new Template"
                                                            />
                                                        </div>
                                                    </div>
                                                    <label className="clp-label" style={{ marginBottom: 8, display: 'block', fontWeight: 600 }}>Sales Taxes and Charges</label>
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
                                                    />
                                                </div>
                                            </div>
                                            {/* 6. Totals */}
                                            <div className="clp-section-card">
                                                <div className="clp-section-header">
                                                    <div className="clp-section-header-left">
                                                        <div className="clp-section-number-badge">06</div>
                                                        <div className="clp-section-title-wrap">
                                                            <h3 className="clp-section-title">Totals</h3>
                                                            <p className="clp-section-desc">Invoice subtotal, taxes, rounding, and net total calculation</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="clp-section-body">
                                                    <div className="clp-grid-2">
                                                        <div className="clp-form-group">
                                                            <label className="clp-label">Grand Total ({(formData?.currency || companyCurrency || '')}) <span className="clp-required-star">*</span></label>
                                                            <input className="clp-input" disabled readOnly value={`${(formData?.currency || companyCurrency || '')} ${formData.grand_total || 0}`} />
                                                        </div>
                                                        <div className="clp-form-group">
                                                            <label className="clp-label">Rounding Adjustment ({(formData?.currency || companyCurrency || '')})</label>
                                                            <input className="clp-input" disabled readOnly value={`${(formData?.currency || companyCurrency || '')} ${formData.rounding_adjustment || 0}`} />
                                                        </div>
                                                        <div className="clp-form-group" style={{ gridColumn: 'span 2' }}>
                                                            <div className="so-checkbox-row" style={{ marginTop: 4 }}>
                                                                <input type="checkbox" id="use_default_cost" name="use_default_cost_center" checked={formData.use_default_cost_center || false} onChange={handleChange} />
                                                                <label htmlFor="use_default_cost" className="clp-label" style={{ marginBottom: 0, cursor: 'pointer' }}>Use Company default Cost Center for Round off</label>
                                                            </div>
                                                        </div>
                                                        <div className="clp-form-group">
                                                            <label className="clp-label">Rounded Total ({(formData?.currency || companyCurrency || '')})</label>
                                                            <input className="clp-input" disabled readOnly value={`${(formData?.currency || companyCurrency || '')} ${formData.rounded_total || 0}`} />
                                                        </div>
                                                        <div className="clp-form-group">
                                                            <label className="clp-label">Total Advance ({(formData?.currency || companyCurrency || '')})</label>
                                                            <input className="clp-input" disabled readOnly value={`${(formData?.currency || companyCurrency || '')} ${formData.total_advance || 0}`} />
                                                        </div>
                                                        <div className="clp-form-group">
                                                            <label className="clp-label">Outstanding Amount ({(formData?.currency || companyCurrency || '')})</label>
                                                            <input className="clp-input" disabled readOnly value={`${(formData?.currency || companyCurrency || '')} ${formData.outstanding_amount || 0}`} />
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                            {/* 7. Additional Discount */}
                                            <div className="clp-section-card">
                                                <div className="clp-section-header">
                                                    <div className="clp-section-header-left">
                                                        <div className="clp-section-number-badge">07</div>
                                                        <div className="clp-section-title-wrap">
                                                            <h3 className="clp-section-title">Additional Discount</h3>
                                                            <p className="clp-section-desc">Apply discount on net or grand total</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="clp-section-body">
                                                    <div className="clp-grid-2">
                                                        <div className="clp-form-group">
                                                            <label className="clp-label">Apply Additional Discount On</label>
                                                            <select className="clp-select" name="apply_additional_discount_on" value={formData.apply_additional_discount_on} onChange={handleChange}>
                                                                <option value="Grand Total">Grand Total</option>
                                                                <option value="Net Total">Net Total</option>
                                                            </select>
                                                        </div>
                                                        <div className="clp-form-group">
                                                            <label className="clp-label">Additional Discount Percentage</label>
                                                            <input className="clp-input" type="number" name="additional_discount_percentage" value={formData.additional_discount_percentage} onChange={handleChange} placeholder="0.00" />
                                                        </div>
                                                        <div className="clp-form-group">
                                                            <label className="clp-label">Coupon Code</label>
                                                            <SearchableSelect
                                                                value={formData.coupon_code}
                                                                onChange={(val) => handleCouponChange(val)}
                                                                options={coupons.map(c => ({ value: c.coupon_code, label: `${c.coupon_code} - ${c.coupon_name}` }))}
                                                                placeholder="Select a coupon..."
                                                                isReadOnly={isReadOnly}
                                                                onCreateNew={() => navigate("/coupons/new", { state: { returnUrl: location.pathname } })}
                                                                createNewText="+ Create a new Coupon"
                                                            />
                                                        </div>
                                                        <div className="clp-form-group">
                                                            <label className="clp-label">Additional Discount Amount ({(formData?.currency || companyCurrency || '')})</label>
                                                            <input className="clp-input" type="number" name="additional_discount_amount" value={formData.additional_discount_amount} onChange={handleChange} placeholder="0.00" />
                                                        </div>
                                                        <div className="so-checkbox-row" style={{ alignItems: 'flex-start', marginTop: 8, gridColumn: 'span 2' }}>
                                                            <input type="checkbox" id="cash_discount" name="is_cash_or_non_trade" checked={formData.is_cash_or_non_trade} onChange={handleChange} />
                                                            <label htmlFor="cash_discount">Is Cash or Non Trade Discount</label>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </>
                                    )}

                                    {/* -- PAYMENTS TAB -- */}
                                    {activeSection === "Payments" && (
                                        <>
                                            <div className="clp-section-card">
                                                <div className="clp-section-header">
                                                    <div className="clp-section-header-left">
                                                        <div className="clp-section-number-badge">01</div>
                                                        <div className="clp-section-title-wrap">
                                                            <h3 className="clp-section-title">Advance Payments</h3>
                                                            <p className="clp-section-desc">Manage advance payments and allocation</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="clp-section-body">
                                                    <div className="so-checkbox-row" style={{ marginBottom: 16 }}>
                                                        <input type="checkbox" id="allocate_advances" name="allocate_advances_automatically" checked={formData.allocate_advances_automatically || false} onChange={handleChange} />
                                                        <label htmlFor="allocate_advances" style={{ fontWeight: 600 }}>Allocate Advances Automatically (FIFO)</label>
                                                    </div>
                                                    <button type="button" className="clp-btn clp-btn-ghost" style={{ marginBottom: 16 }}>
                                                        Get Advances Received
                                                    </button>

                                                    <label className="clp-label" style={{ marginBottom: 8, display: 'block', fontWeight: 600 }}>Advances</label>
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
                                                                    <th style={{ width: 40 }}></th>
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
                                                                                <span>No Advances Found</span>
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
                                                                            <td><input className="so-ti" type="date" value={row.difference_posting_date || ""} onChange={(e) => handleTableChange(setAdvances, row.id, 'difference_posting_date', e.target.value)} onClick={(e) => { if (e.target.showPicker) e.target.showPicker(); }} /></td>
                                                                            <td><button type="button" className="del-btn" onClick={() => handleRemoveRow(setAdvances, row.id)}><Trash2 size={14} /></button></td>
                                                                        </tr>
                                                                    ))
                                                                )}
                                                            </tbody>
                                                        </table>
                                                    </div>
                                                    <button type="button" className="clp-btn clp-btn-ghost" onClick={() => handleAddRow(setAdvances, emptyAdvance)}>
                                                        <Plus size={14} /> Add Row
                                                    </button>
                                                </div>
                                            </div>
                                            <div className="clp-section-card">
                                                <div className="clp-section-header">
                                                    <div className="clp-section-header-left">
                                                        <div className="clp-section-number-badge">02</div>
                                                        <div className="clp-section-title-wrap">
                                                            <h3 className="clp-section-title">Loyalty Points Redemption</h3>
                                                            <p className="clp-section-desc">Redeem customer loyalty points on this invoice</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="clp-section-body">
                                                    <div className="so-checkbox-row" style={{ marginBottom: 16 }}>
                                                        <input type="checkbox" id="redeem_loyalty_points" name="redeem_loyalty_points" checked={formData.redeem_loyalty_points || false} onChange={handleChange} />
                                                        <label htmlFor="redeem_loyalty_points" style={{ fontWeight: 600 }}>Redeem Loyalty Points</label>
                                                    </div>
                                                    {formData.redeem_loyalty_points && (
                                                        <div className="clp-grid-2">
                                                            <div className="clp-form-group">
                                                                <label className="clp-label">Loyalty Points</label>
                                                                <input className="clp-input" type="number" name="loyalty_points" value={formData.loyalty_points || ''} onChange={handleChange} />
                                                            </div>
                                                            <div className="clp-form-group">
                                                                <label className="clp-label">Redemption Account</label>
                                                                <input className="clp-input" type="text" name="redemption_account" value={formData.redemption_account || ''} onChange={handleChange} />
                                                            </div>
                                                            <div className="clp-form-group"></div>
                                                            <div className="clp-form-group">
                                                                <label className="clp-label">Redemption Cost Center</label>
                                                                <input className="clp-input" type="text" name="redemption_cost_center" value={formData.redemption_cost_center || ''} onChange={handleChange} />
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </>
                                    )}

                                    {/* -- ADDRESS TAB -- */}
                                    {activeSection === "Address" && (
                                        <div className="clp-section-card">
                                            <div className="clp-section-header">
                                                <div className="clp-section-header-left">
                                                    <div className="clp-section-number-badge">01</div>
                                                    <div className="clp-section-title-wrap">
                                                        <h3 className="clp-section-title">Address &amp; Office Locations</h3>
                                                        <p className="clp-section-desc">Billing and shipping addresses for the customer</p>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="clp-section-body">
                                                <GlobalAddressSection addresses={addresses} setAddresses={setAddresses} />
                                            </div>
                                        </div>
                                    )}

                                    {/* -- TERMS TAB -- */}
                                    {activeSection === "Terms" && (
                                        <div className="clp-section-card">
                                            <div className="clp-section-header">
                                                <div className="clp-section-header-left">
                                                    <div className="clp-section-number-badge">01</div>
                                                    <div className="clp-section-title-wrap">
                                                        <h3 className="clp-section-title">Payment Terms &amp; Conditions</h3>
                                                        <p className="clp-section-desc">Payment schedules and contract terms</p>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="clp-section-body">

                                                {/* Payment Terms */}
                                                <div style={{ marginBottom: 28 }}>
                                                    <p style={{ fontFamily: "'Sora', sans-serif", fontSize: 13.5, fontWeight: 700, color: "var(--clp-text-primary)", marginBottom: 14 }}>Payment Terms</p>

                                                    <div className="clp-form-group" style={{ maxWidth: 380, marginBottom: 20 }}>
                                                        <label className="clp-label">Payment Terms Template</label>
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
                                                    <div style={{ marginTop: 16 }}>
                                                        <PaymentScheduleTable
                                                            payment_schedule={payment_schedule}
                                                            setPaymentSchedule={setPaymentSchedule}
                                                            paymentTermsList={paymentTermsList}
                                                            baseDate={formData.date}
                                                            isReadOnly={false}
                                                        />
                                                    </div>
                                                </div>
                                                <hr style={{ border: 0, borderTop: "1px solid var(--clp-border-subtle)", margin: "24px 0" }} />

                                                {/* Terms & Conditions */}
                                                <TermsandCondition
                                                    tcName={formData.tc_name}
                                                    onTcNameChange={(val) => handleChange({ target: { name: 'tc_name', value: val } })}
                                                    tcDetails={tcDetails}
                                                    onTcDetailsChange={setTcDetails}
                                                    termsList={termsList}
                                                    isReadOnly={false}
                                                />
                                            </div>
                                        </div>
                                    )}

                                    {/* -- MORE INFO TAB -- */}
                                    {activeSection === "More Info" && (
                                        <>
                                            {/* Accounting Details */}
                                            <div className="clp-section-card">
                                                <div className="clp-section-header">
                                                    <div className="clp-section-header-left">
                                                        <div className="clp-section-number-badge">01</div>
                                                        <div className="clp-section-title-wrap">
                                                            <h3 className="clp-section-title">{getDoctypeAlias('Accounting')} Details</h3>
                                                            <p className="clp-section-desc">Debit account and entry settings</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="clp-section-body">
                                                    <div className="clp-grid-2">
                                                        <div className="clp-form-group">
                                                            <label className="clp-label">Debit To <span className="clp-required-star">*</span></label>
                                                            <SearchableSelect
                                                                value={formData.debit_to || formData.receivable_account || ''}
                                                                onChange={(val) => {
                                                                    handleChange({ target: { name: "debit_to", value: val } });
                                                                    handleChange({ target: { name: "receivable_account", value: val } });
                                                                }}
                                                                options={accounts.map(acc => ({ value: acc.account_name || acc.name || acc.id, label: acc.account_name || acc.name || acc.id }))}
                                                                placeholder="Select Account..."
                                                                isReadOnly={isReadOnly}
                                                                onCreateNew={() => navigate("/accounts/new", { state: { returnUrl: "/sales-invoices/new" } })}
                                                                createNewText="+ Create a new Account"
                                                            />
                                                        </div>
                                                        <div className="clp-form-group">
                                                            <label className="clp-label">Is Opening Entry</label>
                                                            <select
                                                                className="clp-select"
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
                                            </div>
                                            {/* Sales Team */}
                                            <div className="clp-section-card">
                                                <div className="clp-section-header">
                                                    <div className="clp-section-header-left">
                                                        <div className="clp-section-number-badge">02</div>
                                                        <div className="clp-section-title-wrap">
                                                            <h3 className="clp-section-title">Sales Team</h3>
                                                            <p className="clp-section-desc">Salesperson allocation and commission settings</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="clp-section-body">
                                                    <SalesPersonTable
                                                        salesTeam={salesTeam}
                                                        setSalesTeam={setSalesTeam}
                                                        isReadOnly={isReadOnly}
                                                        prefix="so"
                                                        netTotal={formData.net_total || 0}
                                                    />
                                                </div>
                                            </div>

                                        </>
                                    )}

                                    {renderNavButtons()}

                                </fieldset>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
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

export default CreateSalesInvoice;
