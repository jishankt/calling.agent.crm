import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import SearchableSelect from "../common/SearchableSelect";
import { useCompanyCurrency } from "../../hooks/useCompanyCurrency";
import { API_BASE_URL } from "../../config";
import TaxTableComponent from "../taxTable/TaxTableComponent";
import { fetchAndApplyTaxTemplate } from "../salestaxtable/SalesTaxTable";

const CreatePaymentEntry = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const companyCurrency = useCompanyCurrency();
    

    // --- Document Status ---
    const [docStatus, setDocStatus] = useState("Draft");
    const [isSaved, setIsSaved] = useState(false);
    const [isDirty, setIsDirty] = useState(false);
    const [entryId, setEntryId] = useState(null);
    const [loading, setLoading] = useState(false);

    const isReadOnly = docStatus === "Submitted" || docStatus === "Cancelled";

    const [formData, setFormData] = useState(() => {
        let initial = {
            series: "",
            posting_date: new Date().toISOString().split("T")[0],
            payment_type: "Receive", // Options: Receive, Pay, Internal Transfer
            mode_of_payment: "",

            party_type: "Customer",
            party: "",
            party_name: "",

            account_paid_to: "",
            account_paid_from: "",

            company_bank_account: "",
            party_bank_account: "",
            contact: "",
            party_balance: "",
            account_currency: "",
            account_balance: "",

            sales_taxes_template: "",
            purchase_taxes_template: "",
            apply_tax_withholding: false,

            project: "",
            cost_center: ""
        };

        if (location.state && location.state.sourceData) {
            const sd = location.state.sourceData;
            initial.party_type = "Customer";
            initial.party = sd.customer || "";
            initial.party_name = sd.customer_name || sd.customer || "";
            initial.party_balance = sd.grand_total ? String(sd.grand_total) : "";
            initial.project = sd.project || "";
            initial.cost_center = sd.cost_center || "";
            initial.sales_taxes_template = sd.sales_taxes_template || "";
            initial.account_currency = sd.currency || "";
            return initial;
        }

        const saved = sessionStorage.getItem('peFormData');
        if (saved) {
            try { return JSON.parse(saved); } catch (e) { }
        }

        return initial;
    });

    // --- Advance Taxes Table State with SessionStorage Persistence ---
    const [advanceTaxes, setAdvanceTaxes] = useState(() => {
        if (location.state && location.state.sourceData && location.state.sourceData.sales_taxes && location.state.sourceData.sales_taxes.length > 0) {
            return location.state.sourceData.sales_taxes.map(t => ({
                id: Date.now() + Math.random(),
                type: t.type || t.tax_type || "Actual",
                account_head: t.account_head || "",
                tax_rate: t.tax_rate || t.rate || 0,
                amount: t.amount || 0,
                total: t.total || 0
            }));
        }

        const saved = sessionStorage.getItem('peAdvanceTaxes');
        if (saved) {
            try { return JSON.parse(saved); } catch (e) { }
        }
        
        return [
            { id: Date.now(), type: "", account_head: "", tax_rate: 0, amount: 0, total: 0 }
        ];
    });

    // --- Save form state to sessionStorage before navigating away ---
    useEffect(() => {
        sessionStorage.setItem('peFormData', JSON.stringify(formData));
        sessionStorage.setItem('peAdvanceTaxes', JSON.stringify(advanceTaxes));
    }, [formData, advanceTaxes]);

    // --- Clean up sessionStorage on unmount / page reload ---
    useEffect(() => {
        const clearData = () => {
            sessionStorage.removeItem('peFormData');
            sessionStorage.removeItem('peAdvanceTaxes');
        };
        window.addEventListener('beforeunload', clearData);
        return () => window.removeEventListener('beforeunload', clearData);
    }, []);

    // --- Fetched Options Lists (Linked from Masters) ---
    const [paymentModes, setPaymentModes] = useState([]);
    const [accounts, setAccounts] = useState([]);
    const [projects, setProjects] = useState([]);
    const [costCenters, setCostCenters] = useState([]);
    const [salesTaxesTemplates, setSalesTaxesTemplates] = useState([]);
    const [purchaseTaxesTemplates, setPurchaseTaxesTemplates] = useState([]);
    const [namingSeriesList, setNamingSeriesList] = useState([]);
    const [parties, setParties] = useState([]);
    const [bankAccounts, setBankAccounts] = useState([]);
    const [contacts, setContacts] = useState([]);

    // --- Fetch Options on Mount / Return ---
    useEffect(() => {
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        const headers = {
            ...(token && { "Authorization": `Bearer ${token}` })
        };

        // 1. Fetch Mode of Payment
        fetch(`${API_BASE_URL}/mode-of-payment`, { method: "GET", headers })
            .then(res => res.ok ? res.json() : [])
            .then(data => {
                if (Array.isArray(data)) setPaymentModes(data);
                else if (data && Array.isArray(data.data)) setPaymentModes(data.data);
                else setPaymentModes([]);
            })
            .catch(err => console.error("Error fetching payment modes:", err));

        // 2. Fetch Accounts
        fetch(`${API_BASE_URL}/accounts?is_group=false&disabled=false`, { method: "GET", headers })
            .then(res => res.ok ? res.json() : [])
            .then(data => {
                if (Array.isArray(data)) setAccounts(data);
                else if (data && Array.isArray(data.data)) setAccounts(data.data);
                else setAccounts([]);
            })
            .catch(err => console.error("Error fetching accounts:", err));

        // 2.5 Fetch Bank Accounts
        fetch(`${API_BASE_URL}/bank-accounts`, { method: "GET", headers })
            .then(res => res.ok ? res.json() : [])
            .then(data => {
                if (Array.isArray(data)) setBankAccounts(data);
                else if (data && Array.isArray(data.data)) setBankAccounts(data.data);
                else setBankAccounts([]);
            })
            .catch(err => console.error("Error fetching bank accounts:", err));

        // 2.75 Fetch Contacts
        fetch(`${API_BASE_URL}/contacts`, { method: "GET", headers })
            .then(res => res.ok ? res.json() : [])
            .then(data => {
                if (Array.isArray(data)) setContacts(data);
                else if (data && Array.isArray(data.data)) setContacts(data.data);
                else setContacts([]);
            })
            .catch(err => console.error("Error fetching contacts:", err));

        // 3. Fetch Projects
        fetch(`${API_BASE_URL}/projects`, { method: "GET", headers })
            .then(res => res.ok ? res.json() : [])
            .then(data => {
                if (Array.isArray(data)) setProjects(data);
                else if (data && Array.isArray(data.data)) setProjects(data.data);
                else setProjects([]);
            })
            .catch(err => console.error("Error fetching projects:", err));

        // 4. Fetch Cost Centers
        fetch(`${API_BASE_URL}/cost-centers`, { method: "GET", headers })
            .then(res => res.ok ? res.json() : [])
            .then(data => {
                if (Array.isArray(data)) setCostCenters(data);
                else if (data && Array.isArray(data.data)) setCostCenters(data.data);
                else setCostCenters([]);
            })
            .catch(err => console.error("Error fetching cost centers:", err));

        // 5. Fetch Sales Taxes Templates
        fetch(`${API_BASE_URL}/sales-taxes-templates`, { method: "GET", headers })
            .then(res => res.ok ? res.json() : [])
            .then(data => {
                if (Array.isArray(data)) setSalesTaxesTemplates(data);
                else if (data && Array.isArray(data.data)) setSalesTaxesTemplates(data.data);
                else setSalesTaxesTemplates([]);
            })
            .catch(err => console.error("Error fetching tax templates:", err));

        // 6. Fetch Purchase Taxes Templates
        fetch(`${API_BASE_URL}/purchase-taxes-templates`, { method: "GET", headers })
            .then(res => res.ok ? res.json() : [])
            .then(data => {
                if (Array.isArray(data)) setPurchaseTaxesTemplates(data);
                else if (data && Array.isArray(data.data)) setPurchaseTaxesTemplates(data.data);
                else setPurchaseTaxesTemplates([]);
            })
            .catch(err => console.error("Error fetching purchase tax templates:", err));

        // 7. Fetch Naming Series for Payment Entry
        fetch(`${API_BASE_URL}/naming-series-setup/Payment Entry`, { method: "GET", headers })
            .then(res => res.ok ? res.json() : {})
            .then(data => {
                if (data && data.series_list) {
                    const seriesArray = data.series_list.split('\n').map(s => s.trim()).filter(s => s);
                    setNamingSeriesList(seriesArray);
                    setFormData(prev => {
                        const currentSeries = prev.series;
                        // Force set to the first available series if current is empty or not in the list
                        if (!currentSeries || !seriesArray.includes(currentSeries)) {
                            return { ...prev, series: seriesArray.length > 0 ? seriesArray[0] : "" };
                        }
                        return prev;
                    });
                }
            })
            .catch(err => console.error("Error fetching naming series:", err));
    }, [API_BASE_URL]);

    // --- Check location.state and sessionStorage for newly created items when returning from creation page ---
    useEffect(() => {
        let updated = false;
        const nextState = location.state ? { ...location.state } : {};

        // Project
        const newProject = nextState.newProject || sessionStorage.getItem('newlyCreatedProject');
        if (newProject) {
            setFormData(prev => ({ ...prev, project: newProject }));
            delete nextState.newProject;
            sessionStorage.removeItem('newlyCreatedProject');
            updated = true;
        }

        // Populate from Purchase Invoice
        if (nextState.sourceData && nextState.sourceData.isFromPurchaseInvoice) {
            const sd = nextState.sourceData;
            setFormData(prev => ({
                ...prev,
                payment_type: "Pay",
                party_type: "Supplier",
                party: sd.supplier || "",
                party_name: sd.supplier || "",
                account_balance: sd.grand_total || "",
                account_currency: sd.currency || "",
                project: sd.project || "",
                cost_center: sd.cost_center || "",
                sales_taxes_template: sd.sales_taxes_template || "",
                purchase_taxes_template: sd.purchase_taxes_template || "",
                purchase_invoice_id: sd.series || sd.id || ""
            }));

            // Attempt to fetch supplier's currency if not present in sourceData
            if (!sd.currency && sd.supplier) {
                const token = localStorage.getItem("access_token") || localStorage.getItem("token");
                fetch(`${API_BASE_URL}/suppliers`, {
                    headers: { ...(token && { "Authorization": `Bearer ${token}` }) }
                })
                .then(res => res.ok ? res.json() : [])
                .then(data => {
                    const suppliers = Array.isArray(data) ? data : data.data || [];
                    const supplier = suppliers.find(s => (s.full_name || s.supplier_name || s.name || s.id) === sd.supplier);
                    if (supplier) {
                        setFormData(prev => ({ ...prev, account_currency: supplier.currency || (formData?.account_currency || companyCurrency || '') || "" }));
                    }
                })
                .catch(() => {});
            }
        }

        // Populate from Sales Invoice
        if (nextState.sourceData && nextState.sourceData.isFromSalesInvoice) {
            const sd = nextState.sourceData;
            setFormData(prev => ({
                ...prev,
                payment_type: "Receive",
                party_type: "Customer",
                party: sd.customer || "",
                party_name: sd.customer || "",
                account_balance: sd.grand_total || "",
                account_currency: sd.currency || "",
                project: sd.project || "",
                cost_center: sd.cost_center || "",
                sales_taxes_template: sd.sales_taxes_template || "",
                purchase_taxes_template: sd.purchase_taxes_template || "",
                sales_invoice_id: sd.series || sd.id || ""
            }));

            // Attempt to fetch customer's currency if not present in sourceData
            if (!sd.currency && sd.customer) {
                const token = localStorage.getItem("access_token") || localStorage.getItem("token");
                fetch(`${API_BASE_URL}/customers`, {
                    headers: { ...(token && { "Authorization": `Bearer ${token}` }) }
                })
                .then(res => res.ok ? res.json() : [])
                .then(data => {
                    const customers = Array.isArray(data) ? data : data.data || [];
                    const customer = customers.find(c => (c.full_name || c.customer_name || c.name || c.id) === sd.customer);
                    if (customer) {
                        setFormData(prev => ({ ...prev, account_currency: customer.currency || (formData?.account_currency || companyCurrency || '') || "" }));
                    }
                })
                .catch(err => console.error("Error fetching customer currency:", err));
            }
            if (sd.taxes && Array.isArray(sd.taxes) && sd.taxes.length > 0) {
                setAdvanceTaxes(sd.taxes.map(t => ({
                    ...t,
                    id: t.id || Date.now() + Math.random(),
                    total: t.total || t.tax_amount || t.amount || 0
                })));
            }
            delete nextState.sourceData;
            updated = true;
        }

        // Populate from Purchase Invoice
        if (nextState.sourceData && nextState.sourceData.isFromPurchaseInvoice) {
            const sd = nextState.sourceData;
            setFormData(prev => ({
                ...prev,
                payment_type: "Pay",
                party_type: "Supplier",
                party: sd.supplier || "",
                party_name: sd.supplier || "",
                account_balance: sd.grand_total || "",
                account_currency: sd.currency || (formData?.account_currency || companyCurrency || '') || "",
                project: sd.project || "",
                cost_center: sd.cost_center || "",
                sales_taxes_template: sd.sales_taxes_template || "",
                purchase_taxes_template: sd.purchase_taxes_and_charges_template || sd.purchase_taxes_template || ""
            }));

            // Attempt to fetch supplier's currency if not correctly present in sourceData
            if (!sd.currency && sd.supplier) {
                const token = localStorage.getItem("access_token") || localStorage.getItem("token");
                fetch(`${API_BASE_URL}/suppliers`, {
                    headers: { ...(token && { "Authorization": `Bearer ${token}` }) }
                })
                .then(res => res.ok ? res.json() : [])
                .then(data => {
                    const suppliers = Array.isArray(data) ? data : data.data || [];
                    const supplier = suppliers.find(s => (s.full_name || s.supplier_name || s.name || s.id) === sd.supplier);
                    if (supplier) {
                        setFormData(prev => ({ ...prev, account_currency: supplier.currency || (formData?.account_currency || companyCurrency || '') || "" }));
                    }
                })
                .catch(err => console.error("Error fetching supplier currency:", err));
            }
            if (sd.taxes && Array.isArray(sd.taxes) && sd.taxes.length > 0) {
                setAdvanceTaxes(sd.taxes.map(t => ({
                    ...t,
                    id: t.id || Date.now() + Math.random(),
                    total: t.total || t.tax_amount || t.amount || 0
                })));
            }
            delete nextState.sourceData;
            updated = true;
        }

        // Cost Center
        const newCostCenter = nextState.newCostCenter || sessionStorage.getItem('newlyCreatedCostCenter');
        if (newCostCenter) {
            setFormData(prev => ({ ...prev, cost_center: newCostCenter }));
            delete nextState.newCostCenter;
            sessionStorage.removeItem('newlyCreatedCostCenter');
            updated = true;
        }

        // Bank Account
        const newBankAccount = nextState.newBankAccount || sessionStorage.getItem('newlyCreatedBankAccount');
        if (newBankAccount) {
            const target = nextState.targetField || sessionStorage.getItem('bankAccountTargetField');
            if (target === "company_bank_account") {
                setFormData(prev => ({ ...prev, company_bank_account: newBankAccount }));
            } else if (target === "party_bank_account") {
                setFormData(prev => ({ ...prev, party_bank_account: newBankAccount }));
            }
            delete nextState.newBankAccount;
            delete nextState.targetField;
            sessionStorage.removeItem('newlyCreatedBankAccount');
            sessionStorage.removeItem('bankAccountTargetField');
            updated = true;
        }

        // Contact
        const newContact = nextState.newContact || sessionStorage.getItem('newlyCreatedContact');
        if (newContact) {
            setFormData(prev => ({ ...prev, contact: newContact }));
            delete nextState.newContact;
            sessionStorage.removeItem('newlyCreatedContact');
            updated = true;
        }

        // Mode of Payment
        const newModeOfPayment = nextState.newModeOfPayment || sessionStorage.getItem('newlyCreatedModeOfPayment');
        if (newModeOfPayment) {
            setFormData(prev => ({ ...prev, mode_of_payment: newModeOfPayment }));
            delete nextState.newModeOfPayment;
            sessionStorage.removeItem('newlyCreatedModeOfPayment');
            updated = true;
        }

        // Account
        const newAccount = nextState.newAccount || sessionStorage.getItem('newlyCreatedAccount');
        const accountTargetField = sessionStorage.getItem('accountTargetField');
        if (newAccount) {
            if (accountTargetField) {
                setFormData(prev => ({ ...prev, [accountTargetField]: newAccount }));
                sessionStorage.removeItem('accountTargetField');
            } else {
                if (formData.payment_type === "Receive" && !formData.account_paid_to) {
                    setFormData(prev => ({ ...prev, account_paid_to: newAccount }));
                } else if ((formData.payment_type === "Pay" || formData.payment_type === "Internal Transfer") && !formData.account_paid_from) {
                    setFormData(prev => ({ ...prev, account_paid_from: newAccount }));
                } else if (formData.payment_type === "Internal Transfer" && !formData.account_paid_to) {
                    setFormData(prev => ({ ...prev, account_paid_to: newAccount }));
                }
            }
            delete nextState.newAccount;
            sessionStorage.removeItem('newlyCreatedAccount');
            updated = true;
        }

        if (updated) {
            setIsDirty(true);
            navigate(location.pathname, { replace: true, state: nextState });
        }
    }, [location.state, location.pathname, navigate, formData.payment_type, formData.account_paid_to, formData.account_paid_from]);

    // Handle newly created Sales Taxes Template
    useEffect(() => {
        const newSalesTpl = sessionStorage.getItem('newlyCreatedSalesTaxesTemplate');
        if (newSalesTpl && salesTaxesTemplates.length > 0) {
            setFormData(prev => ({ ...prev, sales_taxes_template: newSalesTpl }));
            fetchAndApplyTaxTemplate(newSalesTpl, salesTaxesTemplates, setAdvanceTaxes);
            setIsDirty(true);
            sessionStorage.removeItem('newlyCreatedSalesTaxesTemplate');
        }
    }, [salesTaxesTemplates]);

    // Handle newly created Purchase Taxes Template
    useEffect(() => {
        const newPurchaseTpl = sessionStorage.getItem('newlyCreatedPurchaseTaxesTemplate');
        if (newPurchaseTpl && purchaseTaxesTemplates.length > 0) {
            setFormData(prev => ({ ...prev, purchase_taxes_template: newPurchaseTpl }));
            fetchAndApplyTaxTemplate(newPurchaseTpl, purchaseTaxesTemplates, setAdvanceTaxes, true);
            setIsDirty(true);
            sessionStorage.removeItem('newlyCreatedPurchaseTaxesTemplate');
        }
    }, [purchaseTaxesTemplates]);

    // Handle Contact created from customer modal trick
    useEffect(() => {
        const newContactId = sessionStorage.getItem('newlyCreatedContactId');
        if (newContactId && contacts.length > 0) {
            const createdContact = contacts.find(c => String(c.id) === String(newContactId));
            if (createdContact) {
                const cName = createdContact.first_name ? `${createdContact.first_name} ${createdContact.last_name || ""}`.trim() : createdContact.name || createdContact.id;
                setFormData(prev => ({ ...prev, contact: cName }));
                sessionStorage.removeItem('newlyCreatedContactId');
                sessionStorage.removeItem('navigatingFromCustomerModal');
            }
        }
    }, [contacts]);

    // Handle Account created from routing trick
    useEffect(() => {
        const accountTargetField = sessionStorage.getItem('accountTargetField');
        if (accountTargetField && accounts.length > 0) {
            const existingIdsStr = sessionStorage.getItem('existingAccountIds');
            if (existingIdsStr) {
                try {
                    const existingIds = JSON.parse(existingIdsStr);
                    // Find the account that is NOT in the old existingIds list
                    const newAccount = accounts.find(a => !existingIds.includes(a.id));
                    if (newAccount) {
                        const aName = newAccount.account_name || newAccount.name || newAccount.id;
                        setFormData(prev => ({ ...prev, [accountTargetField]: aName }));
                        sessionStorage.removeItem('accountTargetField');
                        sessionStorage.removeItem('existingAccountIds');
                    }
                } catch (e) {
                    console.error("Error parsing existingAccountIds", e);
                }
            }
        }
    }, [accounts]);

    // Auto-populate Account Currency and Balance based on Payment Type and selected account
    useEffect(() => {
        let targetAccountName = "";

        if (formData.payment_type === "Receive") {
            targetAccountName = formData.account_paid_from;
        } else if (formData.payment_type === "Pay") {
            targetAccountName = formData.account_paid_to;
        }

        if (targetAccountName && targetAccountName !== "CREATE_NEW" && accounts.length > 0) {
            const selectedAcc = accounts.find(a => (a.name || a.account_name || a.id) === targetAccountName);
            if (selectedAcc) {
                // If account_currency is a string like "INR" or "USD", use it. If it's a number (ID), fallback to empty.
                let currency = "";
                if (selectedAcc.account_currency_name) currency = selectedAcc.account_currency_name;
                else if (selectedAcc.currency_name) currency = selectedAcc.currency_name;
                else if (selectedAcc.account_currency && isNaN(selectedAcc.account_currency)) currency = selectedAcc.account_currency;
                else if (selectedAcc.currency && isNaN(selectedAcc.currency)) currency = selectedAcc.currency;

                const balance = selectedAcc.balance || selectedAcc.current_balance || 0;

                setFormData(prev => {
                    const updates = {};
                    // Only update if currently empty so we don't overwrite values fetched from PI/SI
                    if (!prev.account_currency && currency) {
                        updates.account_currency = currency;
                    }
                    if (!prev.account_balance && balance) {
                        updates.account_balance = balance;
                    }
                    if (Object.keys(updates).length > 0) {
                        return { ...prev, ...updates };
                    }
                    return prev;
                });
            }
        }
    }, [formData.payment_type, formData.account_paid_from, formData.account_paid_to, accounts, formData.account_currency, formData.account_balance]);

    // --- Handle Payment Type Change Dynamically ---
    const prevPaymentTypeRef = React.useRef(formData.payment_type);
    useEffect(() => {
        if (prevPaymentTypeRef.current !== formData.payment_type) {
            if (formData.payment_type === "Receive") {
                setFormData(prev => ({ ...prev, party_type: "Customer", account_paid_from: "", purchase_taxes_template: "", apply_tax_withholding: false }));
            } else if (formData.payment_type === "Pay") {
                setFormData(prev => ({ ...prev, party_type: "Supplier", account_paid_to: "", sales_taxes_template: "" }));
            } else if (formData.payment_type === "Internal Transfer") {
                setFormData(prev => ({ ...prev, party_type: "", party: "", party_name: "", sales_taxes_template: "", purchase_taxes_template: "" }));
            }
            prevPaymentTypeRef.current = formData.payment_type;
        }
    }, [formData.payment_type]);

    // --- Fetch Parties based on Party Type ---
    useEffect(() => {
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        const headers = { ...(token && { "Authorization": `Bearer ${token}` }) };

        if (formData.party_type === "Customer") {
            fetch(`${API_BASE_URL}/customers`, { headers })
                .then(res => res.ok ? res.json() : [])
                .then(data => setParties(Array.isArray(data) ? data : data.data || []))
                .catch(err => console.error("Error fetching customers:", err));
        } else if (formData.party_type === "Supplier") {
            fetch(`${API_BASE_URL}/suppliers`, { headers })
                .then(res => res.ok ? res.json() : [])
                .then(data => setParties(Array.isArray(data) ? data : data.data || []))
                .catch(err => console.error("Error fetching suppliers:", err));
        } else {
            setParties([]);
        }
    }, [formData.party_type, API_BASE_URL]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        // Navigation checks for "+ Create a new ..."
        if (value === "CREATE_NEW") {
            if (name === "series") {
                navigate("/naming-series", { state: { returnTo: location.pathname } });
            } else if (name === "party") {
                navigate(formData.party_type === "Customer" ? "/customers/new" : "/create-supplier", { state: { returnUrl: location.pathname, returnTo: location.pathname } });
            } else if (name === "mode_of_payment") {
                navigate("/mode-of-payment/new", { state: { returnUrl: location.pathname, returnTo: location.pathname } });
            } else if (name === "account_paid_from" || name === "account_paid_to") {
                sessionStorage.setItem('accountTargetField', name);
                sessionStorage.setItem('existingAccountIds', JSON.stringify(accounts.map(a => a.id)));
                navigate("/accounts/new", { state: { returnTo: location.pathname } });
            } else if (name === "project") {
                navigate("/create-project", { state: { returnTo: location.pathname } });
            } else if (name === "cost_center") {
                navigate("/cost-centers/new", { state: { returnUrl: location.pathname, returnTo: location.pathname } });
            } else if (name === "company_bank_account" || name === "party_bank_account") {
                sessionStorage.setItem('bankAccountTargetField', name);
                navigate("/bank-accounts/new", { state: { returnTo: location.pathname, targetField: name } });
            } else if (name === "contact") {
                sessionStorage.setItem('navigatingFromCustomerModal', 'true');
                navigate("/create-contact");
            }
            return;
        }

        if (name === "party") {
            const selectedParty = parties.find(p => String(p.id) === String(value));
            const pName = selectedParty ? (selectedParty.full_name || selectedParty.customer_name || selectedParty.supplier_name || selectedParty.name || selectedParty.id) : "";
            setFormData(prev => ({
                ...prev,
                party: value,
                party_name: pName
            }));
            return;
        }

        setFormData(prev => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value
        }));
        setIsDirty(true);
    };

    // --- Taxes Table Handlers ---
    const handleAddTaxRow = () => {
        setAdvanceTaxes([...advanceTaxes, { id: Date.now(), type: "", account_head: "", tax_rate: 0, amount: 0, total: 0 }]);
        setIsDirty(true);
    };

    const handleRemoveTaxRow = (id) => {
        if (advanceTaxes.length > 1) {
            setAdvanceTaxes(advanceTaxes.filter(t => t.id !== id));
            setIsDirty(true);
        } else {
            setAdvanceTaxes([{ id: Date.now(), type: "", account_head: "", tax_rate: 0, amount: 0, total: 0 }]);
            setIsDirty(true);
        }
    };

    const handleTaxChange = (id, field, value) => {
        if (field === "account_head" && value === "CREATE_NEW") {
            navigate("/accounts/new", { state: { returnTo: location.pathname } });
            return;
        }

        setAdvanceTaxes(prev => prev.map(tax => {
            if (tax.id !== id) return tax;
            const updated = { ...tax, [field]: value };
            if (field === "amount" || field === "tax_rate") {
                updated.total = (Number(updated.amount || 0) * Number(updated.tax_rate || 0)) / 100;
            }
            return updated;
        }));
        setIsDirty(true);
    };

    // --- API Save & Submit Handlers ---
    const buildPayload = (targetStatus = null) => {
        const validTaxes = advanceTaxes
            .filter(t => t.type.trim() !== "" || t.account_head.trim() !== "")
            .map(t => ({
                type: t.type || "Actual",
                account_head: t.account_head || "Default Tax Account",
                tax_rate: Number(t.tax_rate) || 0,
                amount: Number(t.amount) || 0,
                total: Number(t.total) || 0
            }));

        return {
            series: formData.series,
            posting_date: formData.posting_date,
            payment_type: formData.payment_type,
            mode_of_payment: formData.mode_of_payment || null,
            party_type: formData.party_type || null,
            party: formData.party || null,
            party_name: formData.party_name || null,
            account_paid_from: formData.account_paid_from || null,
            account_paid_to: formData.account_paid_to || null,
            sales_taxes_template: formData.sales_taxes_template || null,
            purchase_taxes_template: formData.purchase_taxes_template || null,
            apply_tax_withholding: formData.apply_tax_withholding || false,
            project: formData.project || null,
            cost_center: formData.cost_center || null,
            docstatus: targetStatus || docStatus,
            amended_from: formData.amended_from ? String(formData.amended_from) : null,
            company_bank_account: formData.company_bank_account || null,
            party_bank_account: formData.party_bank_account || null,
            contact: formData.contact || null,
            party_balance: formData.party_balance ? Number(formData.party_balance) : 0,
            account_currency_from: formData.account_currency || null,
            account_balance_from: formData.account_balance ? Number(formData.account_balance) : 0,
            sales_invoice_id: formData.sales_invoice_id || null,
            purchase_invoice_id: formData.purchase_invoice_id || null,
            taxes: validTaxes
        };
    };

    const handleSave = async () => {
        if (!formData.series || !formData.posting_date || !formData.payment_type) {
            alert("Please fill in all required fields (Series, Posting Date, Payment Type).");
            return;
        }
        if (formData.payment_type === "Receive" && !formData.account_paid_to) {
            alert("Please specify Account Paid To for a Receive payment.");
            return;
        }
        if (formData.payment_type === "Pay" && !formData.account_paid_from) {
            alert("Please specify Account Paid From for a Pay payment.");
            return;
        }
        if (formData.payment_type === "Internal Transfer" && (!formData.account_paid_from || !formData.account_paid_to)) {
            alert("Please specify both Account Paid From and Account Paid To for an Internal Transfer.");
            return;
        }

        setLoading(true);
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        const headers = {
            "Content-Type": "application/json",
            ...(token && { "Authorization": `Bearer ${token}` })
        };

        const payload = buildPayload("Draft");

        try {
            const url = !isSaved
                ? `${API_BASE_URL}/payment-entries/`
                : `${API_BASE_URL}/payment-entries/${entryId}`;
            const method = !isSaved ? "POST" : "PUT";

            const res = await fetch(url, {
                method: method,
                headers: headers,
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                const data = await res.json();
                setEntryId(data.id);
                setIsSaved(true);
                setIsDirty(false);
                sessionStorage.removeItem('peFormData');
                sessionStorage.removeItem('peAdvanceTaxes');
                alert(`Payment Entry ${!isSaved ? "Created" : "Updated"} Successfully!`);
            } else {
                const err = await res.json();
                alert(`Failed to save: ${err.detail || JSON.stringify(err)}`);
            }
        } catch (error) {
            console.error("Error saving payment entry:", error);
            alert("Network error while saving Payment Entry. Make sure backend server is running.");
        } finally {
            setLoading(false);
        }
    };

    const handleSubmitDocument = async () => {
    const confirmSubmit = window.confirm("Would you like to submit?");
    if (!confirmSubmit) return;
        if (!entryId) {
            alert("Please save the Payment Entry first before submitting.");
            return;
        }
        if (!window.confirm("Are you sure you want to submit this Payment Entry? It cannot be edited after submission.")) {
            return;
        }

        setLoading(true);
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        const headers = {
            "Content-Type": "application/json",
            ...(token && { "Authorization": `Bearer ${token}` })
        };

        const payload = buildPayload("Submitted");

        try {
            const res = await fetch(`${API_BASE_URL}/payment-entries/${entryId}`, {
                method: "PUT",
                headers: headers,
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                setDocStatus("Submitted");
                setIsDirty(false);
                sessionStorage.removeItem('peFormData');
                sessionStorage.removeItem('peAdvanceTaxes');
                alert("Payment Entry Submitted Successfully!");
            } else {
                const err = await res.json();
                alert(`Failed to submit: ${err.detail || JSON.stringify(err)}`);
            }
        } catch (error) {
            console.error("Error submitting payment entry:", error);
            alert("Network error while submitting Payment Entry.");
        } finally {
            setLoading(false);
        }
    };

    const handleCancelDocument = async () => {
        if (!window.confirm("Are you sure you want to cancel this Payment Entry?")) {
            return;
        }

        setLoading(true);
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        const headers = {
            "Content-Type": "application/json",
            ...(token && { "Authorization": `Bearer ${token}` })
        };

        const payload = buildPayload("Cancelled");

        try {
            const res = await fetch(`${API_BASE_URL}/payment-entries/${entryId}`, {
                method: "PUT",
                headers: headers,
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                setDocStatus("Cancelled");
                sessionStorage.removeItem('peFormData');
                sessionStorage.removeItem('peAdvanceTaxes');
                alert("Payment Entry Cancelled Successfully.");
            } else {
                const err = await res.json();
                alert(`Failed to cancel: ${err.detail || JSON.stringify(err)}`);
            }
        } catch (error) {
            console.error("Cancel error:", error);
            alert("Error cancelling document.");
        } finally {
            setLoading(false);
        }
    };

    const handleAmendDocument = async () => {
        if (!window.confirm("Are you sure you want to amend this Payment Entry? It will revert to a draft.")) return;
        setLoading(true);
        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const res = await fetch(`${API_BASE_URL}/payment-entries/${entryId}/amend`, {
                method: "POST",
                headers: {
                    ...(token && { "Authorization": `Bearer ${token}` })
                }
            });
            if (res.ok) {
                alert("Payment Entry amended. Status reverted to Draft.");
                setDocStatus("Draft");
            } else {
                const err = await res.json();
                alert(`Failed to amend: ${err.detail || JSON.stringify(err)}`);
            }
        } catch (err) {
            console.error("Amend error:", err);
            alert("Error amending document.");
        } finally {
            setLoading(false);
        }
    };

    // --- CSS Styles (Reused from Sales Order) ---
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
    .so-btn-danger { background: #ef4444; color: #ffffff; border: 1px solid transparent; }
    .so-btn-danger:hover { background: #dc2626; }
    .so-btn-icon { width: 36px; height: 36px; padding: 0; border-radius: 7px; background: #ffffff; border: 1px solid #e2e8f0; color: #64748b; font-size: 17px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.18s; }
    
    .so-body { flex: 1; display: flex; overflow: hidden; }
    
    .so-main { flex: 1; overflow-y: auto; padding: 28px 32px 40px; background: #f4f5fa; }
    .so-card { background: #ffffff; border: 1px solid #e9ecf2; border-radius: 12px; padding: 24px; box-shadow: 0 2px 8px rgba(15,14,30,0.03); margin-bottom: 20px; }
    .so-card-header { display: flex; align-items: center; gap: 12px; margin-bottom: 22px; padding-bottom: 14px; border-bottom: 1px solid #f1f5f9; }
    .so-section-badge { background: #099268; color: #fff; width: 24px; height: 24px; border-radius: 50%; font-size: 12px; font-weight: 700; font-family: 'Sora', sans-serif; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .so-card-title { font-family: 'Sora', sans-serif; font-size: 14.5px; font-weight: 700; color: #0f172a; }
    .so-two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 16px 20px; }
    .so-fg { display: flex; flex-direction: column; gap: 6px; }
    .so-label { font-size: 11px; font-weight: 700; color: #475569; text-transform: uppercase; letter-spacing: 0.5px; }
    .so-star { color: #ef4444; }
    .so-input, .so-select { height: 38px; padding: 0 11px; border: 1px solid #cbd5e1; border-radius: 7px; font-size: 13.5px; font-family: 'DM Sans', sans-serif; color: #1e293b; background: #ffffff; outline: none; width: 100%; transition: border-color 0.15s; }
    .so-input:focus, .so-select:focus { border-color: #099268; box-shadow: 0 0 0 3px rgba(9,146,104,0.08); }
    .so-input:disabled, .so-select:disabled { background: #f8fafc; color: #64748b; cursor: not-allowed; }
    
    .so-table-wrap { border: 1px solid #e2e8f0; border-radius: 8px; overflow-x: auto; }
    .so-table { min-width: 820px; width: 100%; border-collapse: collapse; }
    .so-table th { background: #f8fafc; padding: 10px 13px; font-size: 11.5px; font-weight: 600; color: #475569; border-bottom: 1px solid #e2e8f0; white-space: nowrap; text-align: left; }
    .so-table td { padding: 7px 10px; border-bottom: 1px solid #f1f5f9; vertical-align: middle; }
    .so-ti { width: 100%; height: 32px; padding: 0 9px; border: 1px solid transparent; border-radius: 6px; font-size: 13px; font-family: 'DM Sans', sans-serif; background: transparent; outline: none; color: #1e293b; transition: border-color 0.15s; }
    .so-ti:hover, .so-ti:focus { border-color: #cbd5e1; background: #ffffff; }
    .so-ti.num { border: 1px solid #e2e8f0; text-align: right; background: #fafafa; }
    .so-ti:disabled { background: #f8fafc; color: #64748b; }
    .del-btn { cursor: pointer; color: #cbd5e1; font-size: 15px; font-weight: 700; display: flex; align-items: center; justify-content: center; background: none; border: none; padding: 4px; border-radius: 4px; }
    .del-btn:hover { color: #ef4444; background: #fef2f2; }
    .so-btn-ghost { background: #ffffff; border: 1px solid #e2e8f0; color: #475569; padding: 5px 13px; border-radius: 6px; font-size: 12.5px; font-weight: 500; cursor: pointer; margin-top: 14px; }
    .so-btn-ghost:hover { background: #f8fafc; }
    .so-divider { border: 0; border-top: 1px solid #e9ecf2; margin: 16px 0; }
    .so-totals-row { display: flex; justify-content: flex-end; margin-top: 16px; }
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
                                <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                            </svg>
                        </div>
                        <span className="so-topbar-title" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                            <span onClick={() => navigate('/payment-entries')} style={{ cursor: 'pointer', color: '#64748b', fontSize: '13px', fontWeight: 500, textDecoration: 'underline' }}>Payment Entries</span> <span style={{ color: '#cbd5e1' }}>/</span>
                            <span>{!isSaved ? "New Payment Entry" : (formData.series || `PE-${entryId}`)}</span>
                            <span className="so-topbar-sub">
                                {docStatus === "Draft" && !isSaved ? "Not Saved" : `${docStatus}${isDirty ? " (Unsaved Changes)" : ""}`}
                            </span>
                        </span>
                    </div>
                    <div className="so-topbar-right">
                        {docStatus === "Draft" && (!isSaved || isDirty) && (
                            <button type="button" className="so-btn so-btn-primary" onClick={handleSave} disabled={loading || isReadOnly}>
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}>
                                    <polyline points="20 6 9 17 4 12" />
                                </svg>
                                {loading ? "Saving..." : isSaved ? "Update" : "Save"}
                            </button>
                        )}

                        {docStatus === "Draft" && isSaved && !isDirty && (
                            <button type="button" className="so-btn so-btn-primary" onClick={handleSubmitDocument} disabled={loading}>
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}>
                                    <polyline points="20 6 9 17 4 12" />
                                </svg>
                                {loading ? "Submitting..." : "Submit"}
                            </button>
                        )}

                        {docStatus === "Submitted" && (
                            <button type="button" className="so-btn so-btn-danger" onClick={handleCancelDocument} disabled={loading}>
                                {loading ? "Cancelling..." : "Cancel"}
                            </button>
                        )}

                        {docStatus === "Cancelled" && (
                            <button type="button" className="so-btn so-btn-primary" onClick={handleAmendDocument} disabled={loading}>
                                {loading ? "Amending..." : "Amend"}
                            </button>
                        )}

                        <button type="button" className="so-btn-icon">✕</button>
                    </div>
                </div>

                {/* body */}
                <div className="so-body">

                    {/* MAIN CONTENT */}
                    <main className="so-main">
                        <form>

                            {/* 1. Type of Payment */}
                            <div className="so-card">
                                <div className="so-card-header">
                                    <div className="so-section-badge">1</div>
                                    <span className="so-card-title">Type of Payment</span>
                                </div>
                                <div className="so-two-col">
                                    <div className="so-fg">
                                        <label className="so-label">Series <span className="so-star">*</span></label>
                                        {namingSeriesList.length > 0 ? (
                                            <select className="so-select" name="series" value={formData.series} onChange={handleChange} required disabled={isReadOnly}>
                                                <option value="">Select Series...</option>
                                                {namingSeriesList.map((s, idx) => (
                                                    <option key={idx} value={s}>{s}</option>
                                                ))}
                                                <option value="CREATE_NEW" style={{ fontWeight: "bold", color: "#099268" }}>+ Create a new Naming Series</option>
                                            </select>
                                        ) : (
                                            <input type="text" className="so-input" name="series" value={formData.series} onChange={handleChange} required disabled={isReadOnly} />
                                        )}
                                    </div>
                                    <div className="so-fg">
                                        <label className="so-label">Posting Date <span className="so-star">*</span></label>
                                        <input type="date" className="so-input" name="posting_date" value={formData.posting_date} onChange={handleChange} required disabled={isReadOnly} />
                                    </div>
                                    <div className="so-fg">
                                        <label className="so-label">Payment Type <span className="so-star">*</span></label>
                                        <select className="so-select" name="payment_type" value={formData.payment_type} onChange={handleChange} required disabled={isReadOnly}>
                                            <option value="Receive">Receive</option>
                                            <option value="Pay">Pay</option>
                                            <option value="Internal Transfer">Internal Transfer</option>
                                        </select>
                                    </div>
                                    <div className="so-fg">
                                        <label className="so-label">Mode of Payment</label>
                                        <select className="so-select" name="mode_of_payment" value={formData.mode_of_payment} onChange={handleChange} disabled={isReadOnly}>
                                            <option value="">Select Mode...</option>
                                            {formData.mode_of_payment && formData.mode_of_payment !== "CREATE_NEW" && !paymentModes.some(m => (m.mode_name || m.name || m.mode_of_payment || m.id) === formData.mode_of_payment) && (
                                                <option value={formData.mode_of_payment}>{formData.mode_of_payment}</option>
                                            )}
                                            {paymentModes.map((item, index) => (
                                                <option key={item.id || index} value={item.mode_name || item.name || item.mode_of_payment || item.id}>
                                                    {item.mode_name || item.name || item.mode_of_payment || item.id}
                                                </option>
                                            ))}
                                            <option value="CREATE_NEW" style={{ fontWeight: "bold", color: "#099268" }}>+ Create a new Mode of Payment</option>
                                        </select>
                                    </div>
                                </div>
                            </div>

                            {/* 2. Payment From / To (Hidden for Internal Transfer) */}
                            {formData.payment_type !== "Internal Transfer" && (
                                <div className="so-card">
                                    <div className="so-card-header">
                                        <div className="so-section-badge">2</div>
                                        <span className="so-card-title">Payment {formData.payment_type === "Receive" ? "From" : "To"}</span>
                                    </div>
                                    <div className="so-two-col">
                                        <div className="so-fg">
                                            <div style={{ marginBottom: '16px' }}>
                                                <label className="so-label">Party Type</label>
                                                <select className="so-select" name="party_type" value={formData.party_type} onChange={handleChange} disabled={isReadOnly}>
                                                    <option value="Customer">Customer</option>
                                                    <option value="Supplier">Supplier</option>
                                                    <option value="Employee">Employee</option>
                                                </select>
                                            </div>
                                        </div>
                                        <div className="so-fg">
                                            {formData.party && (
                                                <div style={{ marginBottom: '16px' }}>
                                                    <label className="so-label">Company Bank Account</label>
                                                    <select className="so-select" name="company_bank_account" value={formData.company_bank_account || ""} onChange={handleChange} disabled={isReadOnly}>
                                                        <option value="">Select Company Bank Account...</option>
                                                        {formData.company_bank_account && formData.company_bank_account !== "CREATE_NEW" && !bankAccounts.some(acc => (acc.account_name || acc.name || acc.id) === formData.company_bank_account) && (
                                                            <option value={formData.company_bank_account}>{formData.company_bank_account}</option>
                                                        )}
                                                        {bankAccounts.map(acc => (
                                                            <option key={acc.id} value={acc.account_name || acc.name || acc.id}>
                                                                {acc.account_name || acc.name || acc.id}
                                                            </option>
                                                        ))}
                                                        <option value="CREATE_NEW" style={{ fontWeight: "bold", color: "#099268" }}>+ Create a new Bank Account</option>
                                                    </select>
                                                </div>
                                            )}
                                        </div>
                                        <div className="so-fg">
                                            <div style={{ marginBottom: '16px' }}>
                                                <label className="so-label">Party</label>
                                                <SearchableSelect
                                                    value={formData.party || ""}
                                                    onChange={(val) => {
                                                        if (val === "CREATE_NEW") {
                                                            let pType = formData.party_type;
                                                            if (!pType) return;
                                                            let pPath = pType.toLowerCase() === "customer" ? "/customers/new" : "/suppliers/new";
                                                            navigate(pPath, { state: { returnUrl: "/payment-entries/new" } });
                                                        } else {
                                                            handleChange({ target: { name: "party", value: val } });
                                                        }
                                                    }}
                                                    options={parties.map(p => ({ value: p.id, label: p.full_name || p.customer_name || p.supplier_name || p.name || p.id }))}
                                                    placeholder="Select Party..."
                                                    isReadOnly={isReadOnly || !formData.party_type}
                                                    onCreateNew={formData.party_type ? () => {
                                                        let pType = formData.party_type;
                                                        let pPath = pType.toLowerCase() === "customer" ? "/customers/new" : "/suppliers/new";
                                                        navigate(pPath, { state: { returnUrl: "/payment-entries/new" } });
                                                    } : undefined}
                                                    createNewText={formData.party_type ? `+ Create a new ${formData.party_type}` : ""}
                                                />
                                            </div>
                                        </div>
                                        <div className="so-fg">
                                            {formData.party && (
                                                <div style={{ marginBottom: '16px' }}>
                                                    <label className="so-label">Party Bank Account</label>
                                                    <SearchableSelect
                                                        value={formData.party_bank_account || ""}
                                                        onChange={(val) => {
                                                            if (val === "CREATE_NEW") {
                                                                navigate("/bank-accounts/new", { state: { returnUrl: "/payment-entries/new" } });
                                                            } else {
                                                                handleChange({ target: { name: "party_bank_account", value: val } });
                                                            }
                                                        }}
                                                        options={bankAccounts.map(acc => ({ value: acc.account_name || acc.name || acc.id, label: acc.account_name || acc.name || acc.id }))}
                                                        placeholder="Select Party Bank Account..."
                                                        isReadOnly={isReadOnly}
                                                        onCreateNew={() => navigate("/bank-accounts/new", { state: { returnUrl: "/payment-entries/new" } })}
                                                        createNewText="+ Create a new Bank Account"
                                                    />
                                                </div>
                                            )}
                                        </div>
                                        <div className="so-fg">
                                            {formData.party && (
                                                <div style={{ marginBottom: '16px' }}>
                                                    <label className="so-label">Party Name</label>
                                                    <input type="text" className="so-input" name="party_name" value={formData.party_name} onChange={handleChange} readOnly style={{ background: "#f8fafc" }} />
                                                </div>
                                            )}
                                        </div>
                                        <div className="so-fg">
                                            {formData.party && (
                                                <div>
                                                    <label className="so-label">Contact</label>
                                                    <SearchableSelect
                                                        value={formData.contact || ""}
                                                        onChange={(val) => {
                                                            if (val === "CREATE_NEW") {
                                                                navigate("/create-contact", { state: { returnUrl: "/payment-entries/new" } });
                                                            } else {
                                                                handleChange({ target: { name: "contact", value: val } });
                                                            }
                                                        }}
                                                        options={contacts.map(c => ({ value: c.first_name ? `${c.first_name} ${c.last_name || ""}`.trim() : c.name || c.id, label: c.first_name ? `${c.first_name} ${c.last_name || ""}`.trim() : c.name || c.id }))}
                                                        placeholder="Select Contact..."
                                                        isReadOnly={isReadOnly}
                                                        onCreateNew={() => navigate("/create-contact", { state: { returnUrl: "/payment-entries/new" } })}
                                                        createNewText="+ Create a new Contact"
                                                    />
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* 3. Accounts */}
                            <div className="so-card">
                                <div className="so-card-header">
                                    <div className="so-section-badge">3</div>
                                    <span className="so-card-title">Accounts</span>
                                </div>
                                <div className="so-two-col">
                                    <div className="so-fg">
                                        {/* Party Balance - Always Left if Party is selected */}
                                        {formData.party && (
                                            <div style={{ marginBottom: '16px' }}>
                                                <label className="so-label">Party Balance</label>
                                                <input type="text" className="so-input" name="party_balance" value={formData.party_balance || ""} onChange={handleChange} disabled={isReadOnly} />
                                            </div>
                                        )}

                                        {/* Account Paid From - Always present */}
                                        <div style={{ marginBottom: formData.party && formData.payment_type === "Receive" ? '16px' : '0' }}>
                                            <label className="so-label">Account Paid From <span className="so-star">*</span></label>
                                            <SearchableSelect
                                                value={formData.account_paid_from || ""}
                                                onChange={(val) => {
                                                    if (val === "CREATE_NEW") {
                                                        navigate("/accounts/new", { state: { returnUrl: "/payment-entries/new" } });
                                                    } else {
                                                        handleChange({ target: { name: "account_paid_from", value: val } });
                                                    }
                                                }}
                                                options={accounts.map(acc => ({ value: acc.name || acc.account_name || acc.id, label: acc.name || acc.account_name || acc.id }))}
                                                placeholder="Select Account..."
                                                isReadOnly={isReadOnly}
                                                onCreateNew={() => navigate("/accounts/new", { state: { returnUrl: "/payment-entries/new" } })}
                                                createNewText="+ Create a new Account"
                                            />
                                        </div>

                                        {/* Receive Specific fields on Left */}
                                        {formData.party && formData.payment_type === "Receive" && (
                                            <>
                                                <div style={{ marginTop: '16px', marginBottom: '16px' }}>
                                                    <label className="so-label">Account Currency (From) <span className="so-star">*</span></label>
                                                    <input type="text" className="so-input" name="account_currency" value={formData.account_currency || ""} onChange={handleChange} disabled={isReadOnly} />
                                                </div>
                                                <div>
                                                    <label className="so-label">Account Balance (From)</label>
                                                    <input type="text" className="so-input" name="account_balance" value={formData.account_balance || ""} onChange={handleChange} disabled={isReadOnly} />
                                                </div>
                                            </>
                                        )}
                                    </div>
                                    <div className="so-fg">
                                        {/* Account Paid To - Always present */}
                                        <div style={{ marginBottom: formData.party && formData.payment_type === "Pay" ? '16px' : '0' }}>
                                            <label className="so-label">Account Paid To <span className="so-star">*</span></label>
                                            <SearchableSelect
                                                value={formData.account_paid_to || ""}
                                                onChange={(val) => {
                                                    if (val === "CREATE_NEW") {
                                                        navigate("/accounts/new", { state: { returnUrl: "/payment-entries/new" } });
                                                    } else {
                                                        handleChange({ target: { name: "account_paid_to", value: val } });
                                                    }
                                                }}
                                                options={accounts.map(acc => ({ value: acc.name || acc.account_name || acc.id, label: acc.name || acc.account_name || acc.id }))}
                                                placeholder="Select Account..."
                                                isReadOnly={isReadOnly}
                                                onCreateNew={() => navigate("/accounts/new", { state: { returnUrl: "/payment-entries/new" } })}
                                                createNewText="+ Create a new Account"
                                            />
                                        </div>

                                        {/* Pay Specific fields on Right */}
                                        {formData.party && formData.payment_type === "Pay" && (
                                            <>
                                                <div style={{ marginBottom: '16px' }}>
                                                    <label className="so-label">Account Currency (To) <span className="so-star">*</span></label>
                                                    <input type="text" className="so-input" name="account_currency" value={formData.account_currency || ""} onChange={handleChange} disabled={isReadOnly} />
                                                </div>
                                                <div>
                                                    <label className="so-label">Account Balance (To)</label>
                                                    <input type="text" className="so-input" name="account_balance" value={formData.account_balance || ""} onChange={handleChange} disabled={isReadOnly} />
                                                </div>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* 4. Taxes and Charges */}
                            {formData.payment_type !== "Internal Transfer" && (
                                <div className="so-card">
                                    <div className="so-card-header">
                                        <div className="so-section-badge">4</div>
                                        <span className="so-card-title">Taxes and Charges</span>
                                    </div>
                                    <div className="so-two-col" style={{ marginBottom: "20px" }}>
                                        {formData.payment_type === "Receive" && (
                                            <div className="so-fg">
                                                <label className="so-label">Sales Taxes and Charges Template</label>
                                                <SearchableSelect
                                                    value={formData.sales_taxes_template || ""}
                                                    onChange={(val) => {
                                                        if (val === "CREATE_NEW") {
                                                            navigate("/sales-taxes-templates/new", { state: { returnUrl: "/payment-entries/new" } });
                                                        } else {
                                                            handleChange({ target: { name: "sales_taxes_template", value: val } });
                                                            fetchAndApplyTaxTemplate(val, salesTaxesTemplates, setAdvanceTaxes);
                                                        }
                                                    }}
                                                    options={salesTaxesTemplates.map(t => ({ value: t.title || t.name || t.id, label: t.title || t.name }))}
                                                    placeholder="Select Sales Taxes Template..."
                                                    isReadOnly={isReadOnly}
                                                    onCreateNew={() => navigate("/sales-taxes-templates/new", { state: { returnUrl: "/payment-entries/new" } })}
                                                    createNewText="+ Create a new Sales Taxes Template"
                                                />
                                            </div>
                                        )}
                                        {formData.payment_type === "Pay" && (
                                            <>
                                                <div className="so-fg">
                                                    <label className="so-label">Purchase Taxes and Charges Template</label>
                                                    <SearchableSelect
                                                        value={formData.purchase_taxes_template || ""}
                                                        onChange={(val) => {
                                                            if (val === "CREATE_NEW") {
                                                                navigate("/purchase-taxes-templates/new", { state: { returnUrl: "/payment-entries/new" } });
                                                            } else {
                                                                handleChange({ target: { name: "purchase_taxes_template", value: val } });
                                                                fetchAndApplyTaxTemplate(val, purchaseTaxesTemplates, setAdvanceTaxes, true);
                                                            }
                                                        }}
                                                        options={purchaseTaxesTemplates.map(t => ({ value: t.title || t.name || t.id, label: t.title || t.name }))}
                                                        placeholder="Select Purchase Taxes Template..."
                                                        isReadOnly={isReadOnly}
                                                        onCreateNew={() => navigate("/purchase-taxes-templates/new", { state: { returnUrl: "/payment-entries/new" } })}
                                                        createNewText="+ Create a new Purchase Taxes Template"
                                                    />
                                                </div>
                                                <div className="so-fg">
                                                    <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px", marginTop: "20px", color: "#475569" }}>
                                                        <input type="checkbox" name="apply_tax_withholding" checked={formData.apply_tax_withholding} onChange={handleChange} disabled={isReadOnly} />
                                                        Apply Tax Withholding Amount
                                                    </label>
                                                </div>
                                            </>
                                        )}
                                    </div>

                                    {/* Advance Taxes Table */}
                                    <label className="so-label" style={{ display: "block", marginBottom: "10px", textTransform: "none" }}>Advance Taxes and Charges</label>
                                    <TaxTableComponent
                                        // title="Purchase Taxes and Charges"
                                        taxes={advanceTaxes}
                                        accounts={accounts}
                                        navigate={navigate}
                                        onTableChange={handleTaxChange}
                                        onAddRow={handleAddTaxRow}
                                        onRemoveRow={handleRemoveTaxRow}
                                        isReadOnly={isReadOnly}
                                    />
                                    <hr className="so-divider" />
                                    <div className="so-totals-row">
                                        <div className="so-totals-panel">
                                            <div>
                                                <span className="so-sum-label">Total Taxes and Charges ({(formData?.account_currency || companyCurrency || '')})</span>
                                                <input
                                                    className="so-sum-input"
                                                    value={`${(formData?.account_currency || companyCurrency || '')} ${advanceTaxes.reduce((sum, t) => sum + (Number(t.total) || 0), 0).toFixed(2)}`}
                                                    readOnly
                                                    disabled={isReadOnly}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* 5. Accounting Dimensions */}
                            <div className="so-card">
                                <div className="so-card-header">
                                    <div className="so-section-badge">5</div>
                                    <span className="so-card-title">Accounting Dimensions</span>
                                </div>
                                <div className="so-two-col">
                                    <div className="so-fg">
                                        <label className="so-label">Project</label>
                                        <SearchableSelect
                                            value={formData.project || ""}
                                            onChange={(val) => {
                                                if (val === "CREATE_NEW") {
                                                    navigate("/projects/new", { state: { returnUrl: "/payment-entries/new" } });
                                                } else {
                                                    handleChange({ target: { name: "project", value: val } });
                                                }
                                            }}
                                            options={projects.map(p => ({ value: p.project_name || p.name || p.id, label: p.project_name || p.name }))}
                                            placeholder="Select Project..."
                                            isReadOnly={isReadOnly}
                                            onCreateNew={() => navigate("/projects/new", { state: { returnUrl: "/payment-entries/new" } })}
                                            createNewText="+ Create a new Project"
                                        />
                                    </div>
                                    <div className="so-fg">
                                        <label className="so-label">Cost Center</label>
                                        <SearchableSelect
                                            value={formData.cost_center || ""}
                                            onChange={(val) => {
                                                if (val === "CREATE_NEW") {
                                                    navigate("/cost-centers/new", { state: { returnUrl: "/payment-entries/new" } });
                                                } else {
                                                    handleChange({ target: { name: "cost_center", value: val } });
                                                }
                                            }}
                                            options={costCenters.map(c => ({ value: c.cost_center_name || c.costCenterName || c.name || c.id, label: c.cost_center_name || c.costCenterName || c.name }))}
                                            placeholder="Select Cost Center..."
                                            isReadOnly={isReadOnly}
                                            onCreateNew={() => navigate("/cost-centers/new", { state: { returnUrl: "/payment-entries/new" } })}
                                            createNewText="+ Create a new Cost Center"
                                        />
                                    </div>
                                </div>
                            </div>

                        </form>
                    </main>
                </div>
            </div>
        </>
    );
};

export default CreatePaymentEntry;





