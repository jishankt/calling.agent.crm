import "../../styles/clp-theme.css";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Settings, MoreVertical } from "lucide-react";
import SearchableSelect from "../common/SearchableSelect";
import ToggleSwitch from "../common/ToggleSwitch";
import { useCompanyCurrency } from "../../hooks/useCompanyCurrency";
import { API_BASE_URL } from "../../config";
import TaxTableComponent from "../taxTable/TaxTableComponent";
import { fetchAndApplyTaxTemplate } from "../salestaxtable/SalesTaxTable";
import CustomizeFormModal from "../CustomizeFormModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import DynamicCustomField from "../common/DynamicCustomField";
import CustomFormField from "../common/CustomFormField";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";
import PermissionGuard from "../PermissionGuard";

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
            cost_center: "",
            custom_fields: {}
        };

        if (location.state && location.state.sourceData) {
            const sd = location.state.sourceData;
            const urlParams = new URLSearchParams(location.search);
            const soParam = urlParams.get("sales_order_id") || sd.sales_order_id || sd.series || "";
            const soPk = sd.sales_order_pk || (sd.isFromSalesOrder ? sd.id : "") || "";
            initial.party_type = "Customer";
            initial.party = sd.customer || "";
            initial.party_name = sd.customer_name || sd.customer || "";
            initial.party_balance = sd.grand_total ? String(sd.grand_total) : "";
            initial.project = sd.project || "";
            initial.cost_center = sd.cost_center || "";
            initial.sales_taxes_template = sd.sales_taxes_template || "";
            initial.account_currency = sd.currency || "";
            initial.custom_fields = {
                ...(initial.custom_fields || {}),
                ...(soParam ? { sales_order_id: String(soParam) } : {}),
                ...(soPk ? { sales_order_pk: String(soPk) } : {}),
                ...(sd.series ? { sales_order_series: String(sd.series) } : {})
            };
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
    const [currencies, setCurrencies] = useState([]);
    const [projects, setProjects] = useState([]);
    const [costCenters, setCostCenters] = useState([]);
    const [salesTaxesTemplates, setSalesTaxesTemplates] = useState([]);
    const [purchaseTaxesTemplates, setPurchaseTaxesTemplates] = useState([]);
    const [namingSeriesList, setNamingSeriesList] = useState([]);
    const [parties, setParties] = useState([]);
    const [bankAccounts, setBankAccounts] = useState([]);
    const [contacts, setContacts] = useState([]);

    // --- Customization Engine ---
    const [showCustomizeModal, setShowCustomizeModal] = useState(false);
    const [discoveredSections, setDiscoveredSections] = useState([]);
    const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
    const moreMenuRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
                setIsMoreMenuOpen(false);
            }
        };
        if (isMoreMenuOpen) {
            document.addEventListener("mousedown", handleClickOutside);
        }
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [isMoreMenuOpen]);

    const paymentEntryCustom = useDocTypeCustomization("Payment Entry", {
        form: formData,
        setForm: setFormData,
        custom_fields: formData.custom_fields,
    });

    const handleOpenCustomize = () => {
        const formEl = document.getElementById("payment-entry-form");
        if (formEl) {
            const discovered = discoverFormLayoutFromDOM(formEl);
            setDiscoveredSections(discovered);
        }
        setShowCustomizeModal(true);
    };

    const handleCustomFieldChange = (fieldname, value) => {
        setFormData(prev => ({
            ...prev,
            custom_fields: {
                ...(prev.custom_fields || {}),
                [fieldname]: value
            }
        }));
        setIsDirty(true);
    };

    const renderCustomFieldsForSection = (sectionKey) => {
        const fields = paymentEntryCustom?.getSectionCustomFields(sectionKey) || [];
        return fields.map((cf, idx) => (
            <div key={cf.fieldname} className="so-fg" style={{ order: paymentEntryCustom.getFieldOrder(cf.fieldname, 100 + idx) }}>
                <DynamicCustomField
                    field={cf}
                    value={formData.custom_fields?.[cf.fieldname]}
                    onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                    disabled={isReadOnly || cf.read_only}
                />
            </div>
        ));
    };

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
        fetch(`${API_BASE_URL}/accounts/?disabled=false&limit=500`, { method: "GET", headers })
            .then(res => res.ok ? res.json() : [])
            .then(data => {
                if (Array.isArray(data)) setAccounts(data);
                else if (data && Array.isArray(data.data)) setAccounts(data.data);
                else setAccounts([]);
            })
            .catch(err => console.error("Error fetching accounts:", err));

        // 2.2 Fetch Currencies
        fetch(`${API_BASE_URL}/currencies`, { method: "GET", headers })
            .then(res => res.ok ? res.json() : [])
            .then(data => {
                if (Array.isArray(data)) setCurrencies(data);
                else if (data && Array.isArray(data.data)) setCurrencies(data.data);
                else setCurrencies([]);
            })
            .catch(err => console.error("Error fetching currencies:", err));

        // 2.5 Fetch Bank Accounts
        fetch(`${API_BASE_URL}/bank-accounts/`, { method: "GET", headers })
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
                    .catch(() => { });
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
        const accountTargetField = nextState.targetField || sessionStorage.getItem('accountTargetField');
        if (newAccount) {
            if (accountTargetField) {
                setFormData(prev => ({ ...prev, [accountTargetField]: newAccount }));
                sessionStorage.removeItem('accountTargetField');
            } else {
                setFormData(prev => {
                    if (prev.account_paid_from === newAccount || prev.account_paid_to === newAccount) {
                        return prev;
                    }
                    if (prev.payment_type === "Receive" && !prev.account_paid_to) {
                        return { ...prev, account_paid_to: newAccount };
                    } else if ((prev.payment_type === "Pay" || prev.payment_type === "Internal Transfer") && !prev.account_paid_from) {
                        return { ...prev, account_paid_from: newAccount };
                    } else if (prev.payment_type === "Internal Transfer" && !prev.account_paid_to) {
                        return { ...prev, account_paid_to: newAccount };
                    }
                    return prev;
                });
            }
            delete nextState.newAccount;
            delete nextState.targetField;
            sessionStorage.removeItem('newlyCreatedAccount');
            updated = true;
        }

        const newCustomer = nextState.newCustomer || sessionStorage.getItem('newlyCreatedCustomer');
        if (newCustomer) {
            setFormData(prev => ({ ...prev, party_type: "Customer", party: newCustomer }));
            delete nextState.newCustomer;
            sessionStorage.removeItem('newlyCreatedCustomer');
            updated = true;
        }

        const newSupplier = nextState.newSupplier || sessionStorage.getItem('newlyCreatedSupplier');
        if (newSupplier) {
            setFormData(prev => ({ ...prev, party_type: "Supplier", party: newSupplier }));
            delete nextState.newSupplier;
            sessionStorage.removeItem('newlyCreatedSupplier');
            updated = true;
        }

        const newEmployee = nextState.newEmployee || sessionStorage.getItem('newlyCreatedEmployee');
        if (newEmployee) {
            setFormData(prev => ({ ...prev, party_type: "Employee", party: newEmployee }));
            delete nextState.newEmployee;
            sessionStorage.removeItem('newlyCreatedEmployee');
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
        } else if (formData.party_type === "Employee") {
            fetch(`${API_BASE_URL}/employees/`, { headers })
                .then(res => res.ok ? res.json() : [])
                .then(data => setParties(Array.isArray(data) ? data : data.data || []))
                .catch(err => console.error("Error fetching employees:", err));
        } else {
            setParties([]);
        }
    }, [formData.party_type, API_BASE_URL]);

    const getPartyCreatePath = (partyType) => {
        const t = (partyType || "").toLowerCase();
        if (t === "customer") return "/customers/new";
        if (t === "supplier") return "/create-supplier";
        if (t === "employee") return "/employee-create";
        return "/customers/new";
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        // Navigation checks for "+ Create a new ..."
        if (value === "CREATE_NEW") {
            if (name === "series") {
                navigate("/naming-series", { state: { returnTo: location.pathname } });
            } else if (name === "party") {
                navigate(getPartyCreatePath(formData.party_type), { state: { returnUrl: location.pathname, returnTo: location.pathname } });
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
            const empFull = selectedParty ? [selectedParty.first_name, selectedParty.middle_name, selectedParty.last_name].filter(Boolean).join(" ") : "";
            const pName = selectedParty ? (selectedParty.full_name || selectedParty.employee_name || empFull || selectedParty.customer_name || selectedParty.supplier_name || selectedParty.name || selectedParty.id) : "";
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
                updated.total = ((Number(updated.amount || 0) * Number(updated.tax_rate || 0)) / 100).toFixed(2);
            }
            return updated;
        }));
        setIsDirty(true);
    };

    const [paidAmount, setPaidAmount] = useState(() => {
        const sd = location.state?.sourceData;
        if (sd) return String(sd.outstanding_amount || sd.grand_total || sd.paid_amount || "");
        return "";
    });
    const [references, setReferences] = useState([]);

    const handleGetOutstandingInvoices = async () => {
        if (!formData.party_type || !formData.party) {
            alert("Please select Party Type and Party first.");
            return;
        }
        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const qp = new URLSearchParams({
                party_type: formData.party_type,
                party: formData.party,
            });
            const res = await fetch(`${API_BASE_URL}/payment-reconciliation/unreconciled?${qp.toString()}`, {
                headers: { Authorization: token ? `Bearer ${token}` : "" },
            });
            if (!res.ok) throw new Error("Failed to fetch outstanding invoices");
            const data = await res.json();
            const invs = data.invoices || [];
            let rem = Number(paidAmount || 0);
            const rows = invs.map((inv) => {
                const out = Number(inv.outstanding_amount || 0);
                const alloc = rem > 0 ? Math.min(rem, out) : 0;
                rem -= alloc;
                return {
                    id: Date.now() + Math.random(),
                    reference_doctype: inv.doctype,
                    reference_name: inv.invoice_number,
                    posting_date: inv.posting_date,
                    grand_total: inv.invoice_amount,
                    outstanding_amount: out,
                    allocated_amount: alloc,
                };
            });
            setReferences(rows);
        } catch (err) {
            alert(err.message);
        }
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
            paid_amount: Number(paidAmount || 0),
            received_amount: Number(paidAmount || 0),
            references: references
                .filter((r) => r.reference_name && Number(r.allocated_amount || 0) > 0)
                .map((r) => ({
                    reference_doctype: r.reference_doctype,
                    reference_name: r.reference_name,
                    allocated_amount: Number(r.allocated_amount || 0),
                    allocated_amount_in_company_currency: Number(r.allocated_amount || 0),
                    exchange_rate: 1,
                })),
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
            custom_fields: formData.custom_fields || {},
            taxes: validTaxes
        };
    };

    const handleSave = async () => {
        // Validate custom fields
        if (paymentEntryCustom && typeof paymentEntryCustom.validateForm === 'function') {
            const validation = paymentEntryCustom.validateForm(formData);
            if (!validation.valid) {
                alert(validation.error);
                return;
            }
        }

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
                const wasCreate = !isSaved;
                setEntryId(data.id);
                setIsSaved(true);
                setIsDirty(false);
                sessionStorage.removeItem('peFormData');
                sessionStorage.removeItem('peAdvanceTaxes');
                alert(`Payment Entry ${wasCreate ? "Created" : "Updated"} Successfully!`);
                if (wasCreate && data?.id) {
                    navigate(`/payment-entries/${data.id}`, { replace: true });
                }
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

    // --- CSS Styles (Matching Delivery Note & CLP Theme) ---
    const css = `
    @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Inter:wght@400;500;600;700&display=swap');
    
    .pe-page {
        font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif !important;
        background: var(--clp-bg, #f8f9fa);
        min-height: 100vh;
        color: var(--clp-text-primary, #1e293b);
    }

    .pe-workspace {
        flex: 1 1 auto;
        min-height: 0;
        overflow-y: auto;
        overflow-x: hidden;
        padding: 16px 24px 32px;
        box-sizing: border-box;
        width: 100%;
    }

    .so-card {
        background: var(--clp-card-bg, #ffffff);
        border: 1px solid var(--clp-border, #e2e8f0);
        border-radius: 10px;
        box-shadow: 0 1px 2px rgba(15, 23, 42, 0.03);
        margin-bottom: 12px;
        padding: 13px 18px;
        transition: border-color 0.2s ease, box-shadow 0.2s ease;
        width: 100%;
        box-sizing: border-box;
        overflow: visible;
    }

    .so-card-header {
        display: flex;
        align-items: center;
        gap: 10px;
        margin-bottom: 12px;
        padding-bottom: 8px;
        border-bottom: 1px solid var(--clp-border-subtle, #f1f5f9);
    }

    .so-section-badge {
        background: var(--clp-primary-tint, #eff6ff);
        color: var(--clp-primary, #2563eb);
        border: 1px solid rgba(37, 99, 235, 0.25);
        width: 24px;
        height: 24px;
        border-radius: 6px;
        font-size: 11px;
        font-weight: 700;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
    }

    .so-card-title {
        font-size: 12.5px;
        font-weight: 700;
        color: var(--clp-text-primary, #0f172a);
        letter-spacing: -0.01em;
    }

    .so-two-col {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 12px 18px;
    }

    @media (max-width: 900px) {
        .pe-workspace {
            padding: 12px 14px 24px;
        }
        .so-card {
            padding: 13px 14px;
        }
        .so-two-col {
            grid-template-columns: 1fr;
            gap: 12px;
        }
    }

    .so-fg {
        display: flex;
        flex-direction: column;
        gap: 5px;
    }

    .so-label {
        font-size: 11.5px;
        font-weight: 600;
        color: var(--clp-text-secondary, #475569);
        text-transform: none;
        letter-spacing: 0.01em;
        display: flex;
        align-items: center;
        gap: 3px;
        margin-bottom: 0;
    }

    .so-star {
        color: #ef4444;
    }

    .so-input, .so-select {
        height: 30px;
        padding: 0 10px;
        border: 1px solid var(--clp-input-border, #cbd5e1);
        border-radius: 6px;
        font-size: 12px;
        font-family: inherit;
        color: var(--clp-text-primary, #1e293b);
        background: var(--clp-input-bg, #ffffff);
        outline: none;
        width: 100%;
        box-sizing: border-box;
        transition: border-color 0.15s, box-shadow 0.15s;
    }

    .so-input:focus, .so-select:focus {
        border-color: var(--clp-primary, #2563eb);
        box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.12);
    }

    .so-input:disabled, .so-select:disabled {
        background: var(--clp-input-disabled-bg, #f8fafc);
        color: var(--clp-text-muted, #94a3b8);
        cursor: not-allowed;
    }

    .so-table-wrap {
        border: 1px solid var(--clp-border, #e2e8f0);
        border-radius: 8px;
        overflow-x: auto;
    }

    .so-table {
        min-width: 820px;
        width: 100%;
        border-collapse: collapse;
    }

    .so-table th {
        background: var(--clp-card-header-bg, #f8fafc);
        padding: 10px 14px;
        font-size: 11.5px;
        font-weight: 600;
        color: var(--clp-text-secondary, #475569);
        border-bottom: 1px solid var(--clp-border, #e2e8f0);
        white-space: nowrap;
        text-align: left;
    }

    .so-table td {
        padding: 8px 12px;
        border-bottom: 1px solid var(--clp-border-subtle, #f1f5f9);
        vertical-align: middle;
    }

    .so-ti {
        width: 100%;
        height: 32px;
        padding: 0 9px;
        border: 1px solid transparent;
        border-radius: 6px;
        font-size: 13px;
        font-family: inherit;
        background: transparent;
        outline: none;
        color: var(--clp-text-primary, #1e293b);
        transition: border-color 0.15s;
    }

    .so-ti:hover, .so-ti:focus {
        border-color: var(--clp-input-border, #cbd5e1);
        background: var(--clp-input-bg, #ffffff);
    }

    .so-ti.num {
        border: 1px solid var(--clp-border, #e2e8f0);
        text-align: right;
        background: var(--clp-card-header-bg, #fafafa);
    }

    .so-ti:disabled {
        background: var(--clp-input-disabled-bg, #f8fafc);
        color: var(--clp-text-muted, #94a3b8);
    }

    .del-btn {
        cursor: pointer;
        color: var(--clp-text-muted, #94a3b8);
        font-size: 15px;
        font-weight: 700;
        display: flex;
        align-items: center;
        justify-content: center;
        background: none;
        border: none;
        padding: 4px;
        border-radius: 6px;
        transition: all 0.15s;
    }

    .del-btn:hover {
        color: #ef4444;
        background: #fee2e2;
    }

    .so-btn-ghost {
        background: var(--clp-card-bg, #ffffff);
        border: 1px solid var(--clp-border, #e2e8f0);
        color: var(--clp-text-primary, #475569);
        padding: 6px 14px;
        border-radius: 6px;
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
        margin-top: 14px;
        transition: all 0.15s;
    }

    .so-btn-ghost:hover {
        background: var(--clp-card-header-bg, #f8fafc);
        border-color: var(--clp-input-border, #cbd5e1);
    }

    .pe-page .clp-btn-secondary {
        background: var(--clp-card-subtle, #f8fafc);
        color: var(--clp-text-primary, #1e293b);
        border: 1px solid var(--clp-input-border, #cbd5e1);
        padding: 6px 12px;
        border-radius: 7px;
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
        transition: background 0.15s ease, border-color 0.15s ease;
    }

    .pe-page .clp-btn-secondary:hover {
        background: var(--clp-btn-ghost-hover, #e2e8f0);
    }

    .so-divider {
        border: 0;
        border-top: 1px solid var(--clp-border-subtle, #e9ecf2);
        margin: 16px 0;
    }

    .so-totals-row {
        display: flex;
        justify-content: flex-end;
        margin-top: 16px;
    }

    /* Primary Save Button Styling (Matching Delivery Note) */
    .primary-btn-3d {
        all: unset;
        cursor: pointer;
        position: relative;
        border-radius: 6px;
        background-color: rgba(37, 99, 235, 0.25);
        display: inline-block;
        flex-shrink: 0 !important;
        white-space: nowrap !important;
    }

    .primary-btn-3d .button-outer {
        position: relative;
        z-index: 1;
        border-radius: inherit;
        transition: box-shadow 300ms ease;
    }

    .primary-btn-3d .button-inner {
        position: relative;
        z-index: 1;
        border-radius: inherit;
        padding: 0 12px !important;
        height: 30px !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        box-sizing: border-box !important;
        background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%) !important;
        border: 1px solid rgba(255, 255, 255, 0.45) !important;
        box-shadow: 0 1px 4px rgba(37, 99, 235, 0.22), inset 0 1px 1px rgba(255, 255, 255, 0.5) !important;
    }

    .primary-btn-3d .button-inner span {
        font-family: inherit;
        font-weight: 600 !important;
        font-size: 11.5px !important;
        color: #ffffff !important;
        display: flex !important;
        align-items: center !important;
        gap: 6px !important;
    }
  `;

    return (
        <>
            <div className="clp-page pe-page">
                <style>{css}</style>

                {/* TOP BAR */}
                <header className="clp-header">
                    <div className="clp-header-left">
                        <button
                            type="button"
                            className="uiverse-back-btn"
                            onClick={() => navigate('/payment-entries')}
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
                                    {!isSaved ? `New ${getDoctypeAlias('Payment Entry')}` : (formData.series || `PE-${entryId}`)}
                                </h1>
                                <span className="clp-status-pill" style={{ borderRadius: "8px" }}>
                                    <span className="clp-status-dot" />
                                    {docStatus === "Draft" && !isSaved ? "Draft / Not Saved" : `${docStatus}${isDirty ? " (Unsaved Changes)" : ""}`}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="clp-header-actions">
                        <div ref={moreMenuRef} style={{ position: 'relative' }}>
                            <button
                                type="button"
                                className="clp-btn clp-btn-ghost"
                                onClick={() => setIsMoreMenuOpen(prev => !prev)}
                                style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '32px', padding: 0 }}
                                title="More Actions"
                                aria-label="More Actions - Customize Form"
                            >
                                <MoreVertical size={14} />
                            </button>
                            {isMoreMenuOpen && (
                                <div style={{
                                    position: 'absolute',
                                    top: 'calc(100% + 4px)',
                                    right: 0,
                                    background: 'var(--clp-card-bg, #ffffff)',
                                    border: '1px solid var(--clp-border, #e2e8f0)',
                                    borderRadius: '8px',
                                    boxShadow: '0 8px 24px rgba(0,0,0,0.18)',
                                    zIndex: 1000,
                                    minWidth: '170px',
                                    padding: '6px'
                                }}>
                                    <div
                                        onClick={() => { setIsMoreMenuOpen(false); handleOpenCustomize(); }}
                                        style={{ padding: '8px 12px', fontSize: '13px', cursor: 'pointer', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--clp-text-primary, #1e293b)' }}
                                        onMouseEnter={e => { e.currentTarget.style.background = 'var(--clp-card-subtle, #f8fafc)'; }}
                                        onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}
                                    >
                                        <Settings size={14} /> Customize Form
                                    </div>
                                </div>
                            )}
                        </div>

                        {docStatus === "Draft" && (!isSaved || isDirty) && (
                            <button type="button" className="primary-btn-3d" onClick={handleSave} disabled={loading || isReadOnly}>
                                <div className="button-outer">
                                    <div className="button-inner">
                                        <span>
                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}>
                                                <polyline points="20 6 9 17 4 12" />
                                            </svg>
                                            {loading ? "Saving..." : isSaved ? "Update Payment Entry" : "Save Payment Entry"}
                                        </span>
                                    </div>
                                </div>
                            </button>
                        )}

                        {docStatus === "Draft" && (
                            <button
                                type="button"
                                className="clp-btn clp-btn-ghost"
                                onClick={() => navigate('/payment-entries')}
                            >
                                Cancel
                            </button>
                        )}

                        {docStatus === "Draft" && isSaved && (
                            <PermissionGuard doctype="Payment Entry" action="submit">
                                <button
                                    type="button"
                                    className="clp-btn-action clp-btn-submit"
                                    onClick={handleSubmitDocument}
                                    disabled={loading}
                                >
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}>
                                        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                                        <polyline points="22 4 12 14.01 9 11.01" />
                                    </svg>
                                    <span>{loading ? "Submitting..." : "Submit"}</span>
                                </button>
                            </PermissionGuard>
                        )}

                        {docStatus === "Submitted" && (
                            <PermissionGuard doctype="Payment Entry" action="cancel">
                                <button type="button" className="clp-btn clp-btn-primary" style={{ background: "#dc2626" }} onClick={handleCancelDocument} disabled={loading}>
                                    {loading ? "Cancelling..." : "Cancel"}
                                </button>
                            </PermissionGuard>
                        )}

                        {docStatus === "Cancelled" && (
                            <PermissionGuard doctype="Payment Entry" action="amend">
                                <button type="button" className="clp-btn clp-btn-primary" onClick={handleAmendDocument} disabled={loading}>
                                    {loading ? "Amending..." : "Amend"}
                                </button>
                            </PermissionGuard>
                        )}
                    </div>
                </header>

                {/* WORKSPACE */}
                <div className="pe-workspace">
                    <main style={{ width: '100%' }}>
                        <form id="payment-entry-form" style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>

                            {/* 1. Type of Payment */}
                            {!paymentEntryCustom?.isSectionHidden('type_of_payment') && (
                                <div className="so-card" data-section="type_of_payment" style={{ order: paymentEntryCustom?.getSectionOrder('type_of_payment', 1) }}>
                                    <div className="so-card-header">
                                        <div className="so-section-badge">01</div>
                                        <span className="so-card-title">
                                            {paymentEntryCustom?.getSectionProperty('type_of_payment', { label: 'Type of Payment' })?.label || 'Type of Payment'}
                                        </span>
                                    </div>
                                    <div className="so-two-col">
                                        {!paymentEntryCustom?.isFieldHidden('series') && (
                                            <div className="so-fg" data-fieldname="series" data-fieldtype="Data" data-original-label="Series" data-required="true">
                                                <label className="so-label">
                                                    {paymentEntryCustom?.getFieldProperty('series', { label: 'Series' })?.label || 'Series'}
                                                    {paymentEntryCustom?.isFieldRequired('series', true) && <span className="so-star"> *</span>}
                                                </label>
                                                {namingSeriesList.length > 0 ? (
                                                    <select className="so-select" name="series" value={formData.series} onChange={handleChange} required={paymentEntryCustom?.isFieldRequired('series', true)} disabled={isReadOnly || paymentEntryCustom?.isFieldReadOnly('series')}>
                                                        <option value="">Select Series...</option>
                                                        {namingSeriesList.map((s, idx) => (
                                                            <option key={idx} value={s}>{s}</option>
                                                        ))}
                                                        <option value="CREATE_NEW" style={{ fontWeight: "bold", color: "#2563EB" }}>+ Create a new Naming Series</option>
                                                    </select>
                                                ) : (
                                                    <input type="text" className="so-input" name="series" value={formData.series} onChange={handleChange} required={paymentEntryCustom?.isFieldRequired('series', true)} disabled={isReadOnly || paymentEntryCustom?.isFieldReadOnly('series')} />
                                                )}
                                            </div>
                                        )}
                                        {!paymentEntryCustom?.isFieldHidden('posting_date') && (
                                            <div className="so-fg" data-fieldname="posting_date" data-fieldtype="Date" data-original-label="Posting Date" data-required="true">
                                                <label className="so-label">
                                                    {paymentEntryCustom?.getFieldProperty('posting_date', { label: 'Posting Date' })?.label || 'Posting Date'}
                                                    {paymentEntryCustom?.isFieldRequired('posting_date', true) && <span className="so-star"> *</span>}
                                                </label>
                                                <input type="date" className="so-input" name="posting_date" value={formData.posting_date} onChange={handleChange} required={paymentEntryCustom?.isFieldRequired('posting_date', true)} disabled={isReadOnly || paymentEntryCustom?.isFieldReadOnly('posting_date')} />
                                            </div>
                                        )}
                                        {!paymentEntryCustom?.isFieldHidden('payment_type') && (
                                            <div className="so-fg" data-fieldname="payment_type" data-fieldtype="Select" data-original-label="Payment Type" data-required="true">
                                                <label className="so-label">
                                                    {paymentEntryCustom?.getFieldProperty('payment_type', { label: 'Payment Type' })?.label || 'Payment Type'}
                                                    {paymentEntryCustom?.isFieldRequired('payment_type', true) && <span className="so-star"> *</span>}
                                                </label>
                                                <select className="so-select" name="payment_type" value={formData.payment_type} onChange={handleChange} required={paymentEntryCustom?.isFieldRequired('payment_type', true)} disabled={isReadOnly || paymentEntryCustom?.isFieldReadOnly('payment_type')}>
                                                    <option value="Receive">Receive</option>
                                                    <option value="Pay">Pay</option>
                                                    <option value="Internal Transfer">Internal Transfer</option>
                                                </select>
                                            </div>
                                        )}
                                        {!paymentEntryCustom?.isFieldHidden('mode_of_payment') && (
                                            <div className="so-fg" data-fieldname="mode_of_payment" data-fieldtype="Link" data-original-label="Mode of Payment">
                                                <label className="so-label">
                                                    {paymentEntryCustom?.getFieldProperty('mode_of_payment', { label: 'Mode of Payment' })?.label || 'Mode of Payment'}
                                                    {paymentEntryCustom?.isFieldRequired('mode_of_payment', false) && <span className="so-star"> *</span>}
                                                </label>
                                                <SearchableSelect
                                                    name="mode_of_payment"
                                                    value={formData.mode_of_payment || ""}
                                                    options={paymentModes.map((item) => {
                                                        const modeLabel = item.mode_name || item.name || item.mode_of_payment || item.id;
                                                        return { value: modeLabel, label: modeLabel };
                                                    })}
                                                    onChange={(val) => handleChange({ target: { name: "mode_of_payment", value: val } })}
                                                    placeholder="Select Mode..."
                                                    createLabel="Mode of Payment"
                                                    onCreateNew={() => navigate("/mode-of-payment/new", { state: { returnUrl: location.pathname, returnTo: location.pathname } })}
                                                    isReadOnly={isReadOnly || paymentEntryCustom?.isFieldReadOnly('mode_of_payment')}
                                                />
                                            </div>
                                        )}
                                        {renderCustomFieldsForSection('type_of_payment')}
                                    </div>
                                </div>
                            )}

                            {/* 2. Payment From / To (Hidden for Internal Transfer) */}
                            {formData.payment_type !== "Internal Transfer" && !paymentEntryCustom?.isSectionHidden('payment_from_to') && (
                                <div className="so-card" data-section="payment_from_to" style={{ order: paymentEntryCustom?.getSectionOrder('payment_from_to', 2) }}>
                                    <div className="so-card-header">
                                        <div className="so-section-badge">02</div>
                                        <span className="so-card-title">
                                            {(() => {
                                                const customLabel = paymentEntryCustom?.getSectionProperty('payment_from_to')?.label;
                                                if (customLabel && customLabel !== 'Payment From / To' && customLabel !== 'Payment From' && customLabel !== 'Payment To') {
                                                    return customLabel;
                                                }
                                                return `Payment ${formData.payment_type === "Receive" ? "From" : "To"}`;
                                            })()}
                                        </span>
                                    </div>
                                    <div className="so-two-col">
                                        {!paymentEntryCustom?.isFieldHidden('party_type') && (
                                            <div className="so-fg" data-fieldname="party_type" data-fieldtype="Select" data-original-label="Party Type">
                                                <div>
                                                    <label className="so-label">
                                                        {paymentEntryCustom?.getFieldProperty('party_type', { label: 'Party Type' })?.label || 'Party Type'}
                                                        {paymentEntryCustom?.isFieldRequired('party_type', false) && <span className="so-star"> *</span>}
                                                    </label>
                                                    <select className="so-select" name="party_type" value={formData.party_type} onChange={(e) => { handleChange(e); setFormData(prev => ({ ...prev, party_type: e.target.value, party: "", party_name: "", party_bank_account: "" })); }} disabled={isReadOnly || paymentEntryCustom?.isFieldReadOnly('party_type')}>
                                                        <option value="Customer">Customer</option>
                                                        <option value="Supplier">Supplier</option>
                                                        <option value="Employee">Employee</option>
                                                    </select>
                                                </div>
                                            </div>
                                        )}
                                        {!paymentEntryCustom?.isFieldHidden('company_bank_account') && formData.party && (
                                            <div className="so-fg" data-fieldname="company_bank_account" data-fieldtype="Link" data-original-label="Company Bank Account">
                                                <div>
                                                    <label className="so-label">
                                                        {paymentEntryCustom?.getFieldProperty('company_bank_account', { label: 'Company Bank Account' })?.label || 'Company Bank Account'}
                                                        {paymentEntryCustom?.isFieldRequired('company_bank_account', false) && <span className="so-star"> *</span>}
                                                    </label>
                                                    <SearchableSelect
                                                        name="company_bank_account"
                                                        value={formData.company_bank_account || ""}
                                                        options={bankAccounts.map(acc => {
                                                            const accLabel = acc.account_name || acc.name || acc.id;
                                                            return { value: accLabel, label: accLabel };
                                                        })}
                                                        onChange={(val) => handleChange({ target: { name: "company_bank_account", value: val } })}
                                                        placeholder="Select Company Bank Account..."
                                                        createLabel="Bank Account"
                                                        onCreateNew={() => {
                                                            sessionStorage.setItem('bankAccountTargetField', 'company_bank_account');
                                                            navigate("/bank-accounts/new", { state: { returnTo: location.pathname, returnUrl: location.pathname, targetField: "company_bank_account" } });
                                                        }}
                                                        isReadOnly={isReadOnly || paymentEntryCustom?.isFieldReadOnly('company_bank_account')}
                                                    />
                                                </div>
                                            </div>
                                        )}
                                        {!paymentEntryCustom?.isFieldHidden('party') && (
                                            <div className="so-fg" data-fieldname="party" data-fieldtype="Dynamic Link" data-original-label="Party">
                                                <div>
                                                    <label className="so-label">
                                                        {paymentEntryCustom?.getFieldProperty('party', { label: 'Party' })?.label || 'Party'}
                                                        {paymentEntryCustom?.isFieldRequired('party', false) && <span className="so-star"> *</span>}
                                                    </label>
                                                    <SearchableSelect
                                                        name="party"
                                                        value={(() => {
                                                            const matched = parties.find(p => String(p.id) === String(formData.party));
                                                            if (!matched) return formData.party || "";
                                                            const empFull = [matched.first_name, matched.middle_name, matched.last_name].filter(Boolean).join(" ");
                                                            return matched.full_name || matched.employee_name || empFull || matched.customer_name || matched.supplier_name || matched.name || matched.id;
                                                        })()}
                                                        onChange={(val) => {
                                                            if (val === "CREATE_NEW") {
                                                                if (!formData.party_type) return;
                                                                navigate(getPartyCreatePath(formData.party_type), { state: { returnUrl: "/payment-entries/new", returnTo: "/payment-entries/new" } });
                                                            } else {
                                                                handleChange({ target: { name: "party", value: val } });
                                                            }
                                                        }}
                                                        options={parties.map(p => {
                                                            const empFull = [p.first_name, p.middle_name, p.last_name].filter(Boolean).join(" ");
                                                            return { value: p.id, label: p.full_name || p.employee_name || empFull || p.customer_name || p.supplier_name || p.name || p.id };
                                                        })}
                                                        placeholder="Select Party..."
                                                        isReadOnly={isReadOnly || !formData.party_type || paymentEntryCustom?.isFieldReadOnly('party')}
                                                        onCreateNew={formData.party_type ? () => {
                                                            navigate(getPartyCreatePath(formData.party_type), { state: { returnUrl: "/payment-entries/new", returnTo: "/payment-entries/new" } });
                                                        } : undefined}
                                                        createNewText={formData.party_type ? `+ Create a new ${formData.party_type}` : ""}
                                                    />
                                                </div>
                                            </div>
                                        )}
                                        {!paymentEntryCustom?.isFieldHidden('party_bank_account') && (
                                            <div className="so-fg" data-fieldname="party_bank_account" data-fieldtype="Link" data-original-label="Party Bank Account">
                                                {formData.party && (
                                                    <div>
                                                        <label className="so-label">
                                                            {paymentEntryCustom?.getFieldProperty('party_bank_account', { label: 'Party Bank Account' })?.label || 'Party Bank Account'}
                                                            {paymentEntryCustom?.isFieldRequired('party_bank_account', false) && <span className="so-star"> *</span>}
                                                        </label>
                                                        <SearchableSelect
                                                            name="party_bank_account"
                                                            value={formData.party_bank_account || ""}
                                                            onChange={(val) => {
                                                                if (val === "CREATE_NEW") {
                                                                    sessionStorage.setItem('bankAccountTargetField', 'party_bank_account');
                                                                    navigate("/bank-accounts/new", { state: { returnTo: "/payment-entries/new", returnUrl: "/payment-entries/new", targetField: "party_bank_account" } });
                                                                } else {
                                                                    handleChange({ target: { name: "party_bank_account", value: val } });
                                                                }
                                                            }}
                                                            options={bankAccounts.map(acc => ({ value: acc.account_name || acc.name || acc.id, label: acc.account_name || acc.name || acc.id }))}
                                                            placeholder="Select Party Bank Account..."
                                                            isReadOnly={isReadOnly || paymentEntryCustom?.isFieldReadOnly('party_bank_account')}
                                                            onCreateNew={() => {
                                                                sessionStorage.setItem('bankAccountTargetField', 'party_bank_account');
                                                                navigate("/bank-accounts/new", { state: { returnTo: "/payment-entries/new", returnUrl: "/payment-entries/new", targetField: "party_bank_account" } });
                                                            }}
                                                            createNewText="+ Create a new Bank Account"
                                                        />
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                        {!paymentEntryCustom?.isFieldHidden('party_name') && (
                                            <div className="so-fg" data-fieldname="party_name" data-fieldtype="Data" data-original-label="Party Name" data-readonly="true">
                                                {formData.party && (
                                                    <div>
                                                        <label className="so-label">
                                                            {paymentEntryCustom?.getFieldProperty('party_name', { label: 'Party Name' })?.label || 'Party Name'}
                                                        </label>
                                                        <input type="text" className="so-input" name="party_name" value={formData.party_name} onChange={handleChange} readOnly style={{ background: "var(--clp-input-disabled-bg, #f8fafc)" }} />
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                        {!paymentEntryCustom?.isFieldHidden('contact') && (
                                            <div className="so-fg" data-fieldname="contact" data-fieldtype="Link" data-original-label="Contact">
                                                {formData.party && (
                                                    <div>
                                                        <label className="so-label">
                                                            {paymentEntryCustom?.getFieldProperty('contact', { label: 'Contact' })?.label || 'Contact'}
                                                            {paymentEntryCustom?.isFieldRequired('contact', false) && <span className="so-star"> *</span>}
                                                        </label>
                                                        <SearchableSelect
                                                            name="contact"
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
                                                            isReadOnly={isReadOnly || paymentEntryCustom?.isFieldReadOnly('contact')}
                                                            onCreateNew={() => navigate("/create-contact", { state: { returnUrl: "/payment-entries/new" } })}
                                                            createNewText="+ Create a new Contact"
                                                        />
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                        {renderCustomFieldsForSection('payment_from_to')}
                                    </div>
                                </div>
                            )}

                            {/* 3. Accounts */}
                            {!paymentEntryCustom?.isSectionHidden('accounts') && (
                                <div className="so-card" data-section="accounts" style={{ order: paymentEntryCustom?.getSectionOrder('accounts', 3) }}>
                                    <div className="so-card-header">
                                        <div className="so-section-badge">03</div>
                                        <span className="so-card-title">
                                            {paymentEntryCustom?.getSectionProperty('accounts', { label: 'Accounts' })?.label || 'Accounts'}
                                        </span>
                                    </div>
                                    <div className="so-two-col">
                                        <div className="so-fg">
                                            {/* Party Balance - Always Left if Party is selected */}
                                            {formData.party && !paymentEntryCustom?.isFieldHidden('party_balance') && (
                                                <div className="so-fg" data-fieldname="party_balance" data-fieldtype="Currency" data-original-label="Party Balance">
                                                    <label className="so-label">
                                                        {paymentEntryCustom?.getFieldProperty('party_balance', { label: 'Party Balance' })?.label || 'Party Balance'}
                                                    </label>
                                                    <input type="text" className="so-input" name="party_balance" placeholder="0.00" value={formData.party_balance || ""} onChange={handleChange} onBlur={() => { if (formData.party_balance !== "" && !isNaN(Number(formData.party_balance))) setFormData(prev => ({ ...prev, party_balance: Number(prev.party_balance).toFixed(2) })); }} disabled={isReadOnly || paymentEntryCustom?.isFieldReadOnly('party_balance')} style={{ textAlign: "right" }} />
                                                </div>
                                            )}

                                            {/* Account Paid From - Always present */}
                                            {!paymentEntryCustom?.isFieldHidden('account_paid_from') && (
                                                <div className="so-fg" data-fieldname="account_paid_from" data-fieldtype="Link" data-original-label="Account Paid From" data-required="true" style={{ marginBottom: formData.party && formData.payment_type === "Receive" ? '16px' : '0' }}>
                                                    <label className="so-label">
                                                        {paymentEntryCustom?.getFieldProperty('account_paid_from', { label: 'Account Paid From' })?.label || 'Account Paid From'}
                                                        {paymentEntryCustom?.isFieldRequired('account_paid_from', true) && <span className="so-star"> *</span>}
                                                    </label>
                                                    <SearchableSelect
                                                        name="account_paid_from"
                                                        value={formData.account_paid_from || ""}
                                                        onChange={(val) => {
                                                            if (val === "CREATE_NEW") {
                                                                sessionStorage.setItem('accountTargetField', 'account_paid_from');
                                                                sessionStorage.setItem('existingAccountIds', JSON.stringify(accounts.map(a => a.id)));
                                                                navigate("/accounts/new", { state: { returnUrl: "/payment-entries/new", returnTo: "/payment-entries/new" } });
                                                            } else {
                                                                handleChange({ target: { name: "account_paid_from", value: val } });
                                                            }
                                                        }}
                                                        options={accounts.map(acc => ({ value: acc.name || acc.account_name || acc.id, label: acc.name || acc.account_name || acc.id }))}
                                                        placeholder="Select Account..."
                                                        isReadOnly={isReadOnly || paymentEntryCustom?.isFieldReadOnly('account_paid_from')}
                                                        onCreateNew={() => {
                                                            sessionStorage.setItem('accountTargetField', 'account_paid_from');
                                                            sessionStorage.setItem('existingAccountIds', JSON.stringify(accounts.map(a => a.id)));
                                                            navigate("/accounts/new", { state: { returnUrl: "/payment-entries/new", returnTo: "/payment-entries/new" } });
                                                        }}
                                                        createNewText="+ Create a new Account"
                                                    />
                                                </div>
                                            )}

                                            {/* Receive Specific fields on Left */}
                                            {formData.party && formData.payment_type === "Receive" && (
                                                <>
                                                    {!paymentEntryCustom?.isFieldHidden('account_currency') && (
                                                        <div className="so-fg" data-fieldname="account_currency" data-fieldtype="Link" data-original-label="Account Currency" data-required="true">
                                                            <label className="so-label">
                                                                {paymentEntryCustom?.getFieldProperty('account_currency', { label: 'Account Currency (From)' })?.label || 'Account Currency (From)'}
                                                                {paymentEntryCustom?.isFieldRequired('account_currency', true) && <span className="so-star"> *</span>}
                                                            </label>
                                                            <SearchableSelect
                                                                name="account_currency"
                                                                value={formData.account_currency || ""}
                                                                options={currencies.map(c => {
                                                                    const code = c.name || c.currency_name || c.code || c.id;
                                                                    return { value: code, label: code };
                                                                })}
                                                                onChange={(val) => {
                                                                    handleChange({ target: { name: "account_currency", value: val } });
                                                                }}
                                                                placeholder="Select Currency..."
                                                                isReadOnly={isReadOnly || paymentEntryCustom?.isFieldReadOnly('account_currency')}
                                                            />
                                                        </div>
                                                    )}
                                                    {!paymentEntryCustom?.isFieldHidden('account_balance') && (
                                                        <div className="so-fg" data-fieldname="account_balance" data-fieldtype="Currency" data-original-label="Account Balance">
                                                            <label className="so-label">
                                                                {paymentEntryCustom?.getFieldProperty('account_balance', { label: 'Account Balance (From)' })?.label || 'Account Balance (From)'}
                                                            </label>
                                                            <input type="text" className="so-input" name="account_balance" placeholder="0.00" value={formData.account_balance || ""} onChange={handleChange} onBlur={() => { if (formData.account_balance !== "" && !isNaN(Number(formData.account_balance))) setFormData(prev => ({ ...prev, account_balance: Number(prev.account_balance).toFixed(2) })); }} disabled={isReadOnly || paymentEntryCustom?.isFieldReadOnly('account_balance')} style={{ textAlign: "right" }} />
                                                        </div>
                                                    )}
                                                </>
                                            )}
                                        </div>
                                        <div className="so-fg">
                                            {/* Account Paid To - Always present */}
                                            {!paymentEntryCustom?.isFieldHidden('account_paid_to') && (
                                                <div className="so-fg" data-fieldname="account_paid_to" data-fieldtype="Link" data-original-label="Account Paid To" data-required="true" style={{ marginBottom: formData.party && formData.payment_type === "Pay" ? '16px' : '0' }}>
                                                    <label className="so-label">
                                                        {paymentEntryCustom?.getFieldProperty('account_paid_to', { label: 'Account Paid To' })?.label || 'Account Paid To'}
                                                        {paymentEntryCustom?.isFieldRequired('account_paid_to', true) && <span className="so-star"> *</span>}
                                                    </label>
                                                    <SearchableSelect
                                                        name="account_paid_to"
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
                                                        isReadOnly={isReadOnly || paymentEntryCustom?.isFieldReadOnly('account_paid_to')}
                                                        onCreateNew={() => navigate("/accounts/new", { state: { returnUrl: "/payment-entries/new" } })}
                                                        createNewText="+ Create a new Account"
                                                    />
                                                </div>
                                            )}

                                            {/* Pay Specific fields on Right */}
                                            {formData.party && formData.payment_type === "Pay" && (
                                                <>
                                                    {!paymentEntryCustom?.isFieldHidden('account_currency') && (
                                                        <div className="so-fg" data-fieldname="account_currency" data-fieldtype="Data" data-original-label="Account Currency" data-required="true">
                                                            <label className="so-label">
                                                                {paymentEntryCustom?.getFieldProperty('account_currency', { label: 'Account Currency (To)' })?.label || 'Account Currency (To)'}
                                                                {paymentEntryCustom?.isFieldRequired('account_currency', true) && <span className="so-star"> *</span>}
                                                            </label>
                                                            <input type="text" className="so-input" name="account_currency" value={formData.account_currency || ""} onChange={handleChange} disabled={isReadOnly || paymentEntryCustom?.isFieldReadOnly('account_currency')} />
                                                        </div>
                                                    )}
                                                    {!paymentEntryCustom?.isFieldHidden('account_balance') && (
                                                        <div className="so-fg" data-fieldname="account_balance" data-fieldtype="Currency" data-original-label="Account Balance">
                                                            <label className="so-label">
                                                                {paymentEntryCustom?.getFieldProperty('account_balance', { label: 'Account Balance (To)' })?.label || 'Account Balance (To)'}
                                                            </label>
                                                            <input type="text" className="so-input" name="account_balance" placeholder="0.00" value={formData.account_balance || ""} onChange={handleChange} onBlur={() => { if (formData.account_balance !== "" && !isNaN(Number(formData.account_balance))) setFormData(prev => ({ ...prev, account_balance: Number(prev.account_balance).toFixed(2) })); }} disabled={isReadOnly || paymentEntryCustom?.isFieldReadOnly('account_balance')} style={{ textAlign: "right" }} />
                                                        </div>
                                                    )}
                                                </>
                                            )}
                                        </div>
                                        {renderCustomFieldsForSection('accounts')}
                                    </div>
                                </div>
                            )}

                            {/* 4. Taxes and Charges */}
                            {formData.payment_type !== "Internal Transfer" && !paymentEntryCustom?.isSectionHidden('taxes_and_charges') && (
                                <div className="so-card" data-section="taxes_and_charges" style={{ order: paymentEntryCustom?.getSectionOrder('taxes_and_charges', 4) }}>
                                    <div className="so-card-header">
                                        <div className="so-section-badge">04</div>
                                        <span className="so-card-title">
                                            {paymentEntryCustom?.getSectionProperty('taxes_and_charges', { label: 'Taxes and Charges' })?.label || 'Taxes and Charges'}
                                        </span>
                                    </div>
                                    <div className="so-two-col" style={{ marginBottom: "20px" }}>
                                        {formData.payment_type === "Receive" && !paymentEntryCustom?.isFieldHidden('sales_taxes_template') && (
                                            <div className="so-fg" data-fieldname="sales_taxes_template" data-fieldtype="Link" data-original-label="Sales Taxes and Charges Template">
                                                <label className="so-label">
                                                    {paymentEntryCustom?.getFieldProperty('sales_taxes_template', { label: 'Sales Taxes and Charges Template' })?.label || 'Sales Taxes and Charges Template'}
                                                    {paymentEntryCustom?.isFieldRequired('sales_taxes_template', false) && <span className="so-star"> *</span>}
                                                </label>
                                                <SearchableSelect
                                                    name="sales_taxes_template"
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
                                                    isReadOnly={isReadOnly || paymentEntryCustom?.isFieldReadOnly('sales_taxes_template')}
                                                    onCreateNew={() => navigate("/sales-taxes-templates/new", { state: { returnUrl: "/payment-entries/new" } })}
                                                    createNewText="+ Create a new Sales Taxes Template"
                                                />
                                            </div>
                                        )}
                                        {formData.payment_type === "Pay" && (
                                            <>
                                                {!paymentEntryCustom?.isFieldHidden('purchase_taxes_template') && (
                                                    <div className="so-fg" data-fieldname="purchase_taxes_template" data-fieldtype="Link" data-original-label="Purchase Taxes and Charges Template">
                                                        <label className="so-label">
                                                            {paymentEntryCustom?.getFieldProperty('purchase_taxes_template', { label: 'Purchase Taxes and Charges Template' })?.label || 'Purchase Taxes and Charges Template'}
                                                            {paymentEntryCustom?.isFieldRequired('purchase_taxes_template', false) && <span className="so-star"> *</span>}
                                                        </label>
                                                        <SearchableSelect
                                                            name="purchase_taxes_template"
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
                                                            isReadOnly={isReadOnly || paymentEntryCustom?.isFieldReadOnly('purchase_taxes_template')}
                                                            onCreateNew={() => navigate("/purchase-taxes-templates/new", { state: { returnUrl: "/payment-entries/new" } })}
                                                            createNewText="+ Create a new Purchase Taxes Template"
                                                        />
                                                    </div>
                                                )}
                                                {!paymentEntryCustom?.isFieldHidden('apply_tax_withholding') && (
                                                    <div className="so-fg" data-fieldname="apply_tax_withholding" data-fieldtype="Check" data-original-label="Apply Tax Withholding Amount">
                                                        <div style={{ marginTop: "20px" }}>
                                                            <ToggleSwitch
                                                                id="pe-create-apply-tax-withholding"
                                                                checked={Boolean(formData.apply_tax_withholding)}
                                                                onChange={(e) => handleChange({ target: { name: "apply_tax_withholding", type: "checkbox", checked: e.target.checked } })}
                                                                disabled={isReadOnly || paymentEntryCustom?.isFieldReadOnly('apply_tax_withholding')}
                                                                label={paymentEntryCustom?.getFieldProperty('apply_tax_withholding', { label: 'Apply Tax Withholding Amount' })?.label || 'Apply Tax Withholding Amount'}
                                                            />
                                                        </div>
                                                    </div>
                                                )}
                                            </>
                                        )}
                                        {renderCustomFieldsForSection('taxes_and_charges')}
                                    </div>

                                    {/* Advance Taxes Table */}
                                    {!paymentEntryCustom?.isFieldHidden('advance_taxes') && (
                                        <div data-fieldname="advance_taxes" data-fieldtype="Table" data-original-label="Advance Taxes and Charges">
                                            <label className="so-label" style={{ display: "block", marginBottom: "10px", textTransform: "none" }}>
                                                {paymentEntryCustom?.getFieldProperty('advance_taxes', { label: 'Advance Taxes and Charges' })?.label || 'Advance Taxes and Charges'}
                                            </label>
                                            <TaxTableComponent
                                                taxes={advanceTaxes}
                                                accounts={accounts}
                                                navigate={navigate}
                                                onTableChange={handleTaxChange}
                                                onAddRow={handleAddTaxRow}
                                                onRemoveRow={handleRemoveTaxRow}
                                                isReadOnly={isReadOnly || paymentEntryCustom?.isFieldReadOnly('advance_taxes')}
                                            />
                                            <hr className="so-divider" />
                                            <div className="so-totals-row">
                                                <div className="so-totals-panel">
                                                    <div>
                                                        <span className="so-sum-label">Total Taxes and Charges ({(formData?.account_currency || companyCurrency || '')})</span>
                                                        <input
                                                            className="so-sum-input"
                                                            style={{ textAlign: 'right', height: '38px', fontSize: '13.5px' }}
                                                            value={`${(formData?.account_currency || companyCurrency || '')} ${advanceTaxes.reduce((sum, t) => sum + (Number(t.total) || 0), 0).toFixed(2)}`}
                                                            readOnly
                                                            disabled={isReadOnly}
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* 5. Accounting Dimensions */}
                            {/* 4b. Amount & Reference (only when created from Sales Invoice) */}
                            {Boolean(formData?.sales_invoice_id || location.state?.sourceData?.isFromSalesInvoice) && (
                            <div className="so-card" data-section="amount_and_reference" style={{ order: 4 }}>
                                <div className="so-card-header">
                                    <div className="so-section-badge">05</div>
                                    <span className="so-card-title">Amount & Reference</span>
                                </div>
                                <div className="so-card-body">
                                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "14px", alignItems: "end" }}>
                                        <div className="so-fg">
                                            <label style={{ fontSize: "12px", fontWeight: 500, color: "#475569" }}>Paid Amount</label>
                                            <input
                                                type="number"
                                                className="so-input"
                                                placeholder="0.00"
                                                style={{ textAlign: "right" }}
                                                value={paidAmount}
                                                onChange={(e) => setPaidAmount(e.target.value)}
                                                onBlur={() => {
                                                    if (paidAmount !== "" && paidAmount !== null && paidAmount !== undefined && !isNaN(Number(paidAmount))) {
                                                        setPaidAmount(Number(paidAmount).toFixed(2));
                                                    }
                                                }}
                                            />
                                        </div>
                                        <div className="so-fg" style={{ display: "flex", alignItems: "flex-end" }}>
                                            <button
                                                type="button"
                                                className="clp-btn clp-btn-secondary"
                                                onClick={handleGetOutstandingInvoices}
                                            >
                                                Get Outstanding Invoices
                                            </button>
                                        </div>
                                    </div>

                                    <div style={{ overflowX: "auto", marginBottom: "12px" }}>
                                        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12px" }}>
                                            <thead>
                                                <tr style={{ background: "var(--clp-card-header-bg, #f8fafc)", textAlign: "left", color: "var(--clp-text-secondary, #64748b)" }}>
                                                    <th style={{ padding: "8px" }}>Type</th>
                                                    <th style={{ padding: "8px" }}>Name</th>
                                                    <th style={{ padding: "8px" }}>Date</th>
                                                    <th style={{ padding: "8px", textAlign: "right" }}>Grand Total</th>
                                                    <th style={{ padding: "8px", textAlign: "right" }}>Outstanding</th>
                                                    <th style={{ padding: "8px", textAlign: "right" }}>Allocated</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {references.length === 0 ? (
                                                    <tr>
                                                        <td colSpan={6} style={{ padding: "16px", textAlign: "center", color: "#94a3b8" }}>
                                                            No rows
                                                        </td>
                                                    </tr>
                                                ) : (
                                                    references.map((r, idx) => (
                                                        <tr key={r.id} style={{ borderTop: "1px solid var(--clp-border-subtle, #f1f5f9)" }}>
                                                            <td style={{ padding: "8px" }}>{r.reference_doctype}</td>
                                                            <td style={{ padding: "8px", fontWeight: 600 }}>{r.reference_name}</td>
                                                            <td style={{ padding: "8px" }}>{r.posting_date}</td>
                                                            <td style={{ padding: "8px", textAlign: "right" }}>{Number(r.grand_total || 0).toFixed(2)}</td>
                                                            <td style={{ padding: "8px", textAlign: "right" }}>{Number(r.outstanding_amount || 0).toFixed(2)}</td>
                                                            <td style={{ padding: "8px", textAlign: "right" }}>
                                                                <input
                                                                    type="number"
                                                                    value={r.allocated_amount}
                                                                    onFocus={() => {
                                                                        if (Number(r.allocated_amount) === 0) {
                                                                            setReferences((prev) => prev.map((row, i) => (i === idx ? { ...row, allocated_amount: "" } : row)));
                                                                        }
                                                                    }}
                                                                    onChange={(e) => {
                                                                        const val = e.target.value;
                                                                        setReferences((prev) => prev.map((row, i) => (i === idx ? { ...row, allocated_amount: val } : row)));
                                                                    }}
                                                                    onBlur={() => {
                                                                        if (r.allocated_amount !== "" && r.allocated_amount !== null && r.allocated_amount !== undefined && !isNaN(Number(r.allocated_amount))) {
                                                                            const formatted = Number(r.allocated_amount).toFixed(2);
                                                                            setReferences((prev) => prev.map((row, i) => (i === idx ? { ...row, allocated_amount: formatted } : row)));
                                                                        }
                                                                    }}
                                                                    style={{ width: "110px", padding: "4px 8px", borderRadius: "6px", border: "1px solid var(--clp-input-border, #cbd5e1)", background: "var(--clp-input-bg, #ffffff)", color: "var(--clp-text-primary, #1e293b)", textAlign: "right" }}
                                                                />
                                                            </td>
                                                        </tr>
                                                    ))
                                                )}
                                            </tbody>
                                        </table>
                                    </div>

                                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                                        <div className="so-fg">
                                            <label style={{ fontSize: "12px", fontWeight: 500, color: "#475569" }}>Total Allocated Amount</label>
                                            <input
                                                type="text"
                                                className="so-input"
                                                style={{ textAlign: "right" }}
                                                readOnly
                                                value={references.reduce((s, r) => s + Number(r.allocated_amount || 0), 0).toFixed(2)}
                                            />
                                        </div>
                                        <div className="so-fg">
                                            <label style={{ fontSize: "12px", fontWeight: 500, color: "#475569" }}>Unallocated Amount</label>
                                            <input
                                                type="text"
                                                className="so-input"
                                                style={{ textAlign: "right" }}
                                                readOnly
                                                value={Math.max(0, Number(paidAmount || 0) - references.reduce((s, r) => s + Number(r.allocated_amount || 0), 0)).toFixed(2)}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                            )}

                            {!paymentEntryCustom?.isSectionHidden('accounting_dimensions') && (
                                <div className="so-card" data-section="accounting_dimensions" style={{ order: paymentEntryCustom?.getSectionOrder('accounting_dimensions', 5) }}>
                                    <div className="so-card-header">
                                        <div className="so-section-badge">
                                            {(formData?.sales_invoice_id || location.state?.sourceData?.isFromSalesInvoice) ? '06' : '05'}
                                        </div>
                                        <span className="so-card-title">
                                            {paymentEntryCustom?.getSectionProperty('accounting_dimensions', { label: 'Accounting Dimensions' })?.label || 'Accounting Dimensions'}
                                        </span>
                                    </div>
                                    <div className="so-two-col">
                                        {!paymentEntryCustom?.isFieldHidden('project') && (
                                            <div className="so-fg" data-fieldname="project" data-fieldtype="Link" data-original-label="Project">
                                                <label className="so-label">
                                                    {paymentEntryCustom?.getFieldProperty('project', { label: 'Project' })?.label || 'Project'}
                                                    {paymentEntryCustom?.isFieldRequired('project', false) && <span className="so-star"> *</span>}
                                                </label>
                                                <SearchableSelect
                                                    name="project"
                                                    value={formData.project || ""}
                                                    onChange={(val) => {
                                                        if (val === "CREATE_NEW") {
                                                            navigate("/projects/new", { state: { returnTo: location.pathname, returnUrl: location.pathname } });
                                                        } else {
                                                            handleChange({ target: { name: "project", value: val } });
                                                        }
                                                    }}
                                                    options={projects.map(p => ({ value: p.project_name || p.name || p.id, label: p.project_name || p.name }))}
                                                    placeholder="Select Project..."
                                                    isReadOnly={isReadOnly || paymentEntryCustom?.isFieldReadOnly('project')}
                                                    onCreateNew={() => navigate("/projects/new", { state: { returnTo: location.pathname, returnUrl: location.pathname } })}
                                                    createNewText="+ Create a new Project"
                                                />
                                            </div>
                                        )}
                                        {!paymentEntryCustom?.isFieldHidden('cost_center') && (
                                            <div className="so-fg" data-fieldname="cost_center" data-fieldtype="Link" data-original-label="Cost Center">
                                                <label className="so-label">
                                                    {paymentEntryCustom?.getFieldProperty('cost_center', { label: 'Cost Center' })?.label || 'Cost Center'}
                                                    {paymentEntryCustom?.isFieldRequired('cost_center', false) && <span className="so-star"> *</span>}
                                                </label>
                                                <SearchableSelect
                                                    name="cost_center"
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
                                                    isReadOnly={isReadOnly || paymentEntryCustom?.isFieldReadOnly('cost_center')}
                                                    onCreateNew={() => navigate("/cost-centers/new", { state: { returnUrl: "/payment-entries/new" } })}
                                                    createNewText="+ Create a new Cost Center"
                                                />
                                            </div>
                                        )}
                                        {renderCustomFieldsForSection('accounting_dimensions')}
                                    </div>
                                </div>
                            )}

                            {/* Dynamic Custom Sections */}
                            {paymentEntryCustom?.getCustomSections()?.map((sec, sIdx) => {
                                if (paymentEntryCustom.isSectionHidden(sec.key)) return null;
                                const secCustomFields = paymentEntryCustom.getSectionCustomFields(sec.key) || [];
                                return (
                                    <div key={sec.key} className="so-card" data-section={sec.key} style={{ order: paymentEntryCustom.getSectionOrder(sec.key, 10 + sIdx) }}>
                                        <div className="so-card-header">
                                            <div className="so-section-badge">
                                                {String(((formData?.sales_invoice_id || location.state?.sourceData?.isFromSalesInvoice) ? 7 : 6) + sIdx).padStart(2, '0')}
                                            </div>
                                            <span className="so-card-title">{sec.label}</span>
                                        </div>
                                        <div className="so-two-col">
                                            {secCustomFields.map((cf, idx) => (
                                                <div key={cf.fieldname} className="so-fg" style={{ order: paymentEntryCustom.getFieldOrder(cf.fieldname, 100 + idx) }}>
                                                    <DynamicCustomField
                                                        field={cf}
                                                        value={formData.custom_fields?.[cf.fieldname]}
                                                        onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                                                        disabled={isReadOnly || cf.read_only}
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                );
                            })}

                        </form>
                    </main>
                </div>
            </div>

            {/* Customization Modal */}
            {showCustomizeModal && (
                <CustomizeFormModal
                    isOpen={showCustomizeModal}
                    onClose={() => setShowCustomizeModal(false)}
                    doctype="Payment Entry"
                    discoveredSections={discoveredSections}
                    onSave={() => {
                        if (paymentEntryCustom && typeof paymentEntryCustom.refresh === 'function') {
                            paymentEntryCustom.refresh();
                        }
                    }}
                />
            )}
        </>
    );
};

export default CreatePaymentEntry;



