import "../../styles/clp-theme.css";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation, useParams } from "react-router-dom";
import { Settings, MoreVertical, Printer, FileText, DollarSign, Calendar, User, Activity, ChevronDown, ChevronRight, Sparkles, Phone, Mail, Edit3, Trash2 } from "lucide-react";
import SearchableSelect from "../common/SearchableSelect";
import ToggleSwitch from "../common/ToggleSwitch";
import RecordSidebar from "../common/RecordSidebar";
import { useCompanyCurrency } from "../../hooks/useCompanyCurrency";
import { API_BASE_URL } from "../../config";
import SalesTaxTable, { fetchAndApplyTaxTemplate } from "../salestaxtable/SalesTaxTable";
import CustomizeFormModal from "../CustomizeFormModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import DynamicCustomField from "../common/DynamicCustomField";
import CustomFormField from "../common/CustomFormField";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";
import PermissionGuard from "../PermissionGuard";

const DetailsPaymentEntry = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { id } = useParams();
    const companyCurrency = useCompanyCurrency();


    // --- Document Status ---
    const [docStatus, setDocStatus] = useState("Draft");
    const [isSaved, setIsSaved] = useState(true);
    const [isDirty, setIsDirty] = useState(false);
    const [entryId, setEntryId] = useState(id);
    const [loading, setLoading] = useState(false);

    const isReadOnly = docStatus === "Submitted" || docStatus === "Cancelled";
    const [assignedTo, setAssignedTo] = useState("");
    const [tags, setTags] = useState([]);
    const [pendingAttachments, setPendingAttachments] = useState([]);
    const [sidebarRefresh, setSidebarRefresh] = useState(0);
    const [openSummarySections, setOpenSummarySections] = useState({
        financial: true,
        details: false,
        accounts: false,
    });
    const toggleSummarySection = (key) =>
        setOpenSummarySections((prev) => ({ ...prev, [key]: !prev[key] }));

    // --- Form State ---
    const [formData, setFormData] = useState({
        series: "",
        posting_date: new Date().toISOString().split("T")[0],
        payment_type: "Receive",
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
    });

    // --- Advance Taxes Table State ---
    const [advanceTaxes, setAdvanceTaxes] = useState([
        { id: Date.now(), type: "", account_head: "", tax_rate: 0, amount: 0, total: 0 }
    ]);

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

    // --- Customization Engine & 3-Dots Menu ---
    const [showCustomizeModal, setShowCustomizeModal] = useState(false);
    const [discoveredSections, setDiscoveredSections] = useState([]);
    const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
    const moreMenuRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (moreMenuRef.current && !moreMenuRef.current.contains(event.target)) {
                setIsMoreMenuOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const paymentEntryCustom = useDocTypeCustomization("Payment Entry", {
        form: formData,
        setForm: setFormData,
        custom_fields: formData.custom_fields,
    });

    const handleOpenCustomize = () => {
        const formEl = document.getElementById("payment-entry-details-form");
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

    useEffect(() => {
        if (isDirty && id && !loading && isSaved) {
            try {
                sessionStorage.setItem(`peDetailFormData_${id}`, JSON.stringify(formData));
            } catch (e) { }
        }
    }, [formData, isDirty, id, loading, isSaved]);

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
        fetch(`${API_BASE_URL}/accounts?is_group=false&disabled=false`, { method: "GET", headers })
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
    }, [API_BASE_URL]);

    // --- Fetch Existing Payment Entry by ID ---
    useEffect(() => {
        if (id && id !== "new") {
            setLoading(true);
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const headers = { ...(token && { "Authorization": `Bearer ${token}` }) };

            fetch(`${API_BASE_URL}/payment-entries/${id}`, { method: "GET", headers })
                .then(res => res.ok ? res.json() : null)
                .then(data => {
                    if (data) {
                        setEntryId(data.id);
                        setIsSaved(true);
                        setDocStatus(data.docstatus || "Draft");
                        if (data.assigned_to) setAssignedTo(data.assigned_to);
                        if (data.tags) {
                            setTags(typeof data.tags === "string" ? data.tags.split(",").map(t => t.trim()).filter(Boolean) : (Array.isArray(data.tags) ? data.tags : []));
                        }
                        let savedDraft = {};
                        try {
                            const rawDraft = sessionStorage.getItem(`peDetailFormData_${id}`);
                            if (rawDraft) savedDraft = JSON.parse(rawDraft);
                        } catch (e) { }
                        setFormData(prev => ({
                            ...prev,
                            series: data.series || "",
                            posting_date: data.posting_date || new Date().toISOString().split("T")[0],
                            payment_type: data.payment_type || "Receive",
                            mode_of_payment: location.state?.newModeOfPayment || sessionStorage.getItem('newlyCreatedModeOfPayment') || data.mode_of_payment || "",
                            party_type: data.party_type || getDoctypeAlias('Customer'),
                            party: location.state?.newParty || sessionStorage.getItem('newlyCreatedParty') || data.party || "",
                            party_name: data.party_name || "",
                            account_paid_to: ((location.state?.targetField || sessionStorage.getItem('accountTargetField')) === 'account_paid_to' ? (location.state?.newAccount || sessionStorage.getItem('newlyCreatedAccount')) : null) || data.account_paid_to || "",
                            account_paid_from: ((location.state?.targetField || sessionStorage.getItem('accountTargetField')) === 'account_paid_from' ? (location.state?.newAccount || sessionStorage.getItem('newlyCreatedAccount')) : null) || data.account_paid_from || "",
                            company_bank_account: ((location.state?.targetField || sessionStorage.getItem('bankAccountTargetField')) === 'company_bank_account' ? (location.state?.newBankAccount || sessionStorage.getItem('newlyCreatedBankAccount')) : null) || data.company_bank_account || "",
                            party_bank_account: ((location.state?.targetField || sessionStorage.getItem('bankAccountTargetField')) === 'party_bank_account' ? (location.state?.newBankAccount || sessionStorage.getItem('newlyCreatedBankAccount')) : null) || data.party_bank_account || "",
                            contact: location.state?.newContact || sessionStorage.getItem('newlyCreatedContact') || data.contact || "",
                            party_balance: data.party_balance != null && data.party_balance !== "" ? Number(data.party_balance).toFixed(2) : "",
                            account_currency: data.account_currency_from ?? "",
                            account_balance: data.account_balance_from != null && data.account_balance_from !== "" ? Number(data.account_balance_from).toFixed(2) : "",
                            sales_taxes_template: sessionStorage.getItem('newlyCreatedSalesTaxesTemplate') || data.sales_taxes_template || "",
                            purchase_taxes_template: sessionStorage.getItem('newlyCreatedPurchaseTaxesTemplate') || data.purchase_taxes_template || "",
                            apply_tax_withholding: data.apply_tax_withholding || false,
                            project: location.state?.newProject || sessionStorage.getItem('newlyCreatedProject') || data.project || "",
                            cost_center: location.state?.newCostCenter || sessionStorage.getItem('newlyCreatedCostCenter') || data.cost_center || "",
                            sales_invoice_id: data.sales_invoice_id || "",
                            purchase_invoice_id: data.purchase_invoice_id || "",
                            paid_amount: data.paid_amount ?? 0,
                            received_amount: data.received_amount ?? 0,
                            references: data.references || [],
                            custom_fields: data.custom_fields || {},
                            ...savedDraft,
                            ...(location.state?.newModeOfPayment || sessionStorage.getItem('newlyCreatedModeOfPayment') ? { mode_of_payment: location.state?.newModeOfPayment || sessionStorage.getItem('newlyCreatedModeOfPayment') } : {}),
                            ...(location.state?.newParty || sessionStorage.getItem('newlyCreatedParty') ? { party: location.state?.newParty || sessionStorage.getItem('newlyCreatedParty') } : {}),
                            ...(location.state?.newContact || sessionStorage.getItem('newlyCreatedContact') ? { contact: location.state?.newContact || sessionStorage.getItem('newlyCreatedContact') } : {}),
                            ...(location.state?.newProject || sessionStorage.getItem('newlyCreatedProject') ? { project: location.state?.newProject || sessionStorage.getItem('newlyCreatedProject') } : {}),
                            ...(location.state?.newCostCenter || sessionStorage.getItem('newlyCreatedCostCenter') ? { cost_center: location.state?.newCostCenter || sessionStorage.getItem('newlyCreatedCostCenter') } : {}),
                            ...(sessionStorage.getItem('newlyCreatedSalesTaxesTemplate') ? { sales_taxes_template: sessionStorage.getItem('newlyCreatedSalesTaxesTemplate') } : {}),
                            ...(sessionStorage.getItem('newlyCreatedPurchaseTaxesTemplate') ? { purchase_taxes_template: sessionStorage.getItem('newlyCreatedPurchaseTaxesTemplate') } : {}),
                            ...((location.state?.newAccount || sessionStorage.getItem('newlyCreatedAccount')) && (location.state?.targetField || sessionStorage.getItem('accountTargetField')) ? { [location.state?.targetField || sessionStorage.getItem('accountTargetField')]: location.state?.newAccount || sessionStorage.getItem('newlyCreatedAccount') } : {}),
                            ...((location.state?.newBankAccount || sessionStorage.getItem('newlyCreatedBankAccount')) && (location.state?.targetField || sessionStorage.getItem('bankAccountTargetField')) ? { [location.state?.targetField || sessionStorage.getItem('bankAccountTargetField')]: location.state?.newBankAccount || sessionStorage.getItem('newlyCreatedBankAccount') } : {}),
                        }));
                        if (data.taxes && Array.isArray(data.taxes) && data.taxes.length > 0) {
                            setAdvanceTaxes(data.taxes.map(t => ({
                                id: t.id || Date.now() + Math.random(),
                                type: t.type || "",
                                account_head: t.account_head || "",
                                tax_rate: Number(t.tax_rate) || 0,
                                amount: Number(t.amount) || 0,
                                total: Number(t.total) || 0
                            })));
                        } else {
                            setAdvanceTaxes([{ id: Date.now(), type: "", account_head: "", tax_rate: 0, amount: 0, total: 0 }]);
                        }
                        const hasPendingCreated = Boolean(
                            Object.keys(savedDraft).length > 0 ||
                            location.state?.newModeOfPayment ||
                            location.state?.newBankAccount ||
                            location.state?.newParty ||
                            location.state?.newAccount ||
                            location.state?.newContact ||
                            location.state?.newProject ||
                            location.state?.newCostCenter ||
                            sessionStorage.getItem('newlyCreatedModeOfPayment') ||
                            sessionStorage.getItem('newlyCreatedBankAccount') ||
                            sessionStorage.getItem('newlyCreatedParty') ||
                            sessionStorage.getItem('newlyCreatedAccount') ||
                            sessionStorage.getItem('newlyCreatedContact') ||
                            sessionStorage.getItem('newlyCreatedProject') ||
                            sessionStorage.getItem('newlyCreatedCostCenter') ||
                            sessionStorage.getItem('newlyCreatedSalesTaxesTemplate') ||
                            sessionStorage.getItem('newlyCreatedPurchaseTaxesTemplate')
                        );
                        setIsDirty(hasPendingCreated);
                    }
                })
                .catch(err => console.error("Error fetching payment entry details:", err))
                .finally(() => setLoading(false));
        }
    }, [id, API_BASE_URL]);

    // --- Check location.state for newly created items when returning from creation page ---
    useEffect(() => {
        if (loading) return;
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

        if (updated) {
            setIsDirty(true);
            navigate(location.pathname, { replace: true, state: nextState });
        }
    }, [loading, location.state, location.pathname, navigate, formData.payment_type, formData.account_paid_to, formData.account_paid_from]);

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
                setIsDirty(true);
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
                    const newAccount = accounts.find(a => !existingIds.includes(a.id));
                    if (newAccount) {
                        const aName = newAccount.account_name || newAccount.name || newAccount.id;
                        setFormData(prev => ({ ...prev, [accountTargetField]: aName }));
                        setIsDirty(true);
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

        if (!isReadOnly && targetAccountName && targetAccountName !== "CREATE_NEW" && accounts.length > 0) {
            const selectedAcc = accounts.find(a => (a.name || a.account_name || a.id) === targetAccountName);
            if (selectedAcc) {
                // If account_currency is a string like "INR" or "USD", use it. If it's a number (ID), fallback to empty.
                let currency = "";
                if (selectedAcc.account_currency_name) currency = selectedAcc.account_currency_name;
                else if (selectedAcc.currency_name) currency = selectedAcc.currency_name;
                else if (selectedAcc.account_currency && isNaN(selectedAcc.account_currency)) currency = selectedAcc.account_currency;
                else if (selectedAcc.currency && isNaN(selectedAcc.currency)) currency = selectedAcc.currency;

                const balance = selectedAcc.balance || selectedAcc.current_balance || 0;

                if (formData.account_currency !== currency || formData.account_balance !== balance) {
                    setFormData(prev => ({ ...prev, account_currency: currency, account_balance: balance }));
                    setIsDirty(true);
                }
            }
        }
    }, [formData.payment_type, formData.account_paid_from, formData.account_paid_to, accounts]);

    // --- Handle Payment Type Change Dynamically ---
    useEffect(() => {
        if (!isReadOnly) {
            if (formData.payment_type === "Receive") {
                setFormData(prev => ({ ...prev, party_type: "Customer", account_paid_from: "", purchase_taxes_template: "", apply_tax_withholding: false }));
            } else if (formData.payment_type === "Pay") {
                setFormData(prev => ({ ...prev, party_type: "Supplier", account_paid_to: "", sales_taxes_template: "" }));
            } else if (formData.payment_type === "Internal Transfer") {
                setFormData(prev => ({ ...prev, party_type: "", party: "", party_name: "", sales_taxes_template: "", purchase_taxes_template: "" }));
            }
        }
    }, [formData.payment_type, isReadOnly]);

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
            paid_amount: Number(formData.paid_amount || 0),
            received_amount: Number(formData.received_amount || formData.paid_amount || 0),
            references: (formData.references || []).map((r) => ({
                reference_doctype: r.reference_doctype,
                reference_name: r.reference_name,
                allocated_amount: Number(r.allocated_amount || 0),
                allocated_amount_in_company_currency: Number(r.allocated_amount_in_company_currency || r.allocated_amount || 0),
                exchange_rate: Number(r.exchange_rate || 1),
            })),
            posting_date: formData.posting_date,
            payment_type: formData.payment_type,
            mode_of_payment: formData.mode_of_payment || null,
            party_type: formData.party_type || null,
            party: formData.party || null,
            party_name: formData.party_name || null,
            company_bank_account: formData.company_bank_account || null,
            party_bank_account: formData.party_bank_account || null,
            contact: formData.contact || null,
            party_balance: formData.party_balance ? Number(formData.party_balance) : 0,
            account_currency_from: formData.account_currency || null,
            account_balance_from: formData.account_balance ? Number(formData.account_balance) : 0,
            account_paid_from: formData.account_paid_from || null,
            account_paid_to: formData.account_paid_to || null,
            sales_invoice_id: formData.sales_invoice_id || null,
            purchase_invoice_id: formData.purchase_invoice_id || null,
            sales_taxes_template: formData.sales_taxes_template || null,
            purchase_taxes_template: formData.purchase_taxes_template || null,
            apply_tax_withholding: formData.apply_tax_withholding || false,
            project: formData.project || null,
            cost_center: formData.cost_center || null,
            docstatus: targetStatus || docStatus,
            amended_from: formData.amended_from ? String(formData.amended_from) : null,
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
            const res = await fetch(`${API_BASE_URL}/payment-entries/${entryId || id}`, {
                method: "PUT",
                headers: headers,
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                const data = await res.json();
                setEntryId(data.id);
                setIsSaved(true);
                sessionStorage.removeItem(`peDetailFormData_${id}`);
                setIsDirty(false);
                alert("Payment Entry Updated Successfully!");
            } else {
                const err = await res.json();
                alert(`Failed to update: ${err.detail || JSON.stringify(err)}`);
            }
        } catch (error) {
            console.error("Error updating payment entry:", error);
            alert("Network error while updating Payment Entry. Make sure backend server is running.");
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteDocument = async () => {
        if (docStatus !== "Draft") {
            alert("Cannot delete a submitted or cancelled document.");
            return;
        }
        if (!window.confirm("Are you sure you want to delete this Payment Entry?")) return;
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        try {
            const res = await fetch(`${API_BASE_URL}/payment-entries/${entryId || id}`, {
                method: "DELETE",
                headers: token ? { Authorization: `Bearer ${token}` } : {}
            });
            if (res.ok) {
                navigate("/payment-entries");
            } else {
                const err = await res.json().catch(() => ({}));
                alert(err.detail || "Failed to delete Payment Entry.");
            }
        } catch (err) {
            console.error(err);
            alert("Network error while deleting Payment Entry.");
        }
    };

    const handleSubmitDocument = async () => {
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
            const res = await fetch(`${API_BASE_URL}/payment-entries/${entryId || id}`, {
                method: "PUT",
                headers: headers,
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                setDocStatus("Submitted");
                sessionStorage.removeItem(`peDetailFormData_${id}`);
                setIsDirty(false);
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
            const res = await fetch(`${API_BASE_URL}/payment-entries/${entryId || id}`, {
                method: "PUT",
                headers: headers,
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                setDocStatus("Cancelled");
                alert("Payment Entry Cancelled Successfully.");
            } else {
                const err = await res.json();
                alert(`Failed to cancel: ${err.detail || JSON.stringify(err)}`);
            }
        } catch (error) {
            console.error("Error cancelling payment entry:", error);
            alert("Network error while cancelling Payment Entry.");
        } finally {
            setLoading(false);
        }
    };

    const handleAmendDocument = async () => {
        if (!window.confirm("Are you sure you want to amend this Payment Entry? It will revert to a draft.")) return;
        setLoading(true);
        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const res = await fetch(`${API_BASE_URL}/payment-entries/${entryId || id}/amend`, {
                method: "POST",
                headers: {
                    ...(token && { "Authorization": `Bearer ${token}` })
                }
            });
            if (res.ok) {
                alert("Payment Entry amended. Status reverted to Draft.");
                setDocStatus("Draft");
                setIsSaved(false);
                setIsDirty(true);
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

    .clp-page--detail.pe-page .clp-btn-submit,
    .clp-page--detail.pe-page .clp-btn-submit:hover,
    [data-theme="dark"] .clp-page--detail.pe-page .clp-btn-submit,
    [data-theme="dark"] .clp-page--detail.pe-page .clp-btn-submit:hover,
    html[data-theme="dark"] .clp-page--detail.pe-page .clp-btn-submit,
    html[data-theme="dark"] .clp-page--detail.pe-page .clp-btn-submit:hover {
        background: #2563eb !important;
        color: #ffffff !important;
        border: 1px solid #1d4ed8 !important;
        box-shadow: 0 1px 3px rgba(37, 99, 235, 0.2);
    }

    .clp-page--detail.pe-page .clp-btn-amend,
    .clp-page--detail.pe-page .clp-btn-amend:hover,
    [data-theme="dark"] .clp-page--detail.pe-page .clp-btn-amend,
    [data-theme="dark"] .clp-page--detail.pe-page .clp-btn-amend:hover,
    html[data-theme="dark"] .clp-page--detail.pe-page .clp-btn-amend,
    html[data-theme="dark"] .clp-page--detail.pe-page .clp-btn-amend:hover {
        background: #f59e0b !important;
        color: #ffffff !important;
        border: 1px solid #d97706 !important;
        box-shadow: 0 1px 3px rgba(245, 158, 11, 0.2);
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

    .clp-metric-strip {
        padding: 10px 24px;
        background: var(--clp-header-bg, #ffffff);
        border-bottom: 1px solid var(--clp-border-subtle, #f1f5f9);
        display: grid;
        grid-template-columns: repeat(5, minmax(0, 1fr));
        gap: 12px;
        flex-shrink: 0;
    }

    .clp-metric-card {
        background: var(--clp-card-bg, #ffffff);
        border: 1px solid var(--clp-border, #e2e8f0);
        border-radius: 10px;
        padding: 10px 14px;
        display: flex;
        align-items: center;
        gap: 10px;
        min-width: 0;
    }

    .clp-metric-icon {
        width: 32px;
        height: 32px;
        border-radius: 8px;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
    }

    .clp-metric-label {
        font-size: 10px;
        font-weight: 700;
        color: var(--clp-text-muted, #64748b);
        text-transform: uppercase;
        letter-spacing: 0.4px;
    }

    .clp-metric-value {
        font-size: 12.5px;
        font-weight: 700;
        color: var(--clp-text-primary, #0f172a);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    .pe-detail-grid {
        display: grid;
        grid-template-columns: minmax(0, 1fr) 300px;
        gap: 18px;
        align-items: start;
        width: 100%;
    }

    .pe-summary-card {
        background: var(--clp-card-bg, #ffffff);
        border: 1px solid var(--clp-border, #e2e8f0);
        border-radius: 10px;
        padding: 14px 16px;
        position: sticky;
        top: 12px;
        box-shadow: 0 1px 2px rgba(15, 23, 42, 0.03);
    }

    .pe-summary-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding-bottom: 10px;
        margin-bottom: 12px;
        border-bottom: 1px solid var(--clp-border-subtle, #f1f5f9);
        font-size: 13px;
        font-weight: 700;
        color: var(--clp-text-primary, #0f172a);
    }

    .pe-summary-pill {
        font-size: 10.5px;
        font-weight: 600;
        padding: 2px 8px;
        border-radius: 6px;
        background: var(--clp-primary-tint, #eff6ff);
        color: var(--clp-primary, #2563eb);
        border: 1px solid rgba(37, 99, 235, 0.25);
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

    .pe-summary-acc {
        border: 1px solid var(--clp-border-subtle, #f1f5f9);
        border-radius: 8px;
        margin-bottom: 8px;
        overflow: hidden;
    }

    .pe-summary-acc-btn {
        width: 100%;
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 9px 12px;
        background: var(--clp-card-header-bg, #f8fafc);
        border: none;
        cursor: pointer;
        font-size: 12px;
        font-weight: 600;
        color: var(--clp-text-primary, #0f172a);
        text-align: left;
    }

    .pe-summary-kv {
        display: flex;
        justify-content: space-between;
        gap: 8px;
        padding: 5px 12px;
        font-size: 11.5px;
    }

    .pe-summary-k {
        color: var(--clp-text-muted, #64748b);
    }

    .pe-summary-v {
        color: var(--clp-text-primary, #0f172a);
        font-weight: 600;
        text-align: right;
        word-break: break-word;
    }

    @media (max-width: 1100px) {
        .clp-metric-strip {
            grid-template-columns: repeat(2, minmax(0, 1fr));
        }
        .pe-detail-grid {
            grid-template-columns: 1fr;
        }
        .pe-summary-card {
            position: static;
        }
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
            <div className="clp-page clp-page--detail pe-page">
                <style>{css}</style>

                {/* TOP BAR */}
                <header className="clp-header">
                    <div className="clp-header-left">
                        <button
                            type="button"
                            className="uiverse-back-btn"
                            onClick={() => {
                                sessionStorage.removeItem(`peDetailFormData_${id}`);
                                navigate('/payment-entries');
                            }}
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
                                    {getDoctypeAlias('Payment Entry')}{" "}
                                    <span className="clp-lead-subtitle" style={{ fontSize: '12px', fontWeight: 400, color: 'var(--clp-text-muted)' }}>
                                        · {formData.series || `PE-${id}`}
                                    </span>
                                </h1>
                                <div className="clp-status-pill" style={{ borderRadius: "6px" }}>
                                    <div className="clp-status-dot" style={{ background: "#f59e0b" }} />
                                    {`${docStatus}${isDirty ? " (Unsaved Changes)" : ""}`}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="clp-header-actions">
                        {docStatus === "Draft" && (!isSaved || isDirty) && (
                            <PermissionGuard doctype="Payment Entry" action="write">
                                <button type="button" className="primary-btn-3d clp-save-btn-compact" onClick={handleSave} disabled={loading || isReadOnly}>
                                    <div className="button-outer">
                                        <div className="button-inner">
                                            <span>
                                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}>
                                                    <polyline points="20 6 9 17 4 12" />
                                                </svg>
                                                {loading ? "Saving..." : "Save"}
                                            </span>
                                        </div>
                                    </div>
                                </button>
                            </PermissionGuard>
                        )}

                        {docStatus === "Draft" && isSaved && !isDirty && (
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
                                <button type="button" className="clp-btn-action clp-btn-cancel" onClick={handleCancelDocument} disabled={loading}>
                                    <span>{loading ? "Cancelling..." : "Cancel"}</span>
                                </button>
                            </PermissionGuard>
                        )}

                        {docStatus === "Cancelled" && (
                            <PermissionGuard doctype="Payment Entry" action="amend">
                                <button type="button" className="clp-btn-action clp-btn-amend" onClick={handleAmendDocument} disabled={loading}>
                                    <span>{loading ? "Amending..." : "Amend"}</span>
                                </button>
                            </PermissionGuard>
                        )}

                        <div ref={moreMenuRef} style={{ position: "relative" }}>
                            <button
                                type="button"
                                className="clp-btn clp-btn-secondary"
                                onClick={() => setIsMoreMenuOpen((prev) => !prev)}
                                title="More Actions"
                                style={{
                                    width: "32px",
                                    height: "32px",
                                    padding: 0,
                                    display: "inline-flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    borderRadius: "8px",
                                }}
                            >
                                <MoreVertical size={15} />
                            </button>
                            {isMoreMenuOpen && (
                                <div
                                    style={{
                                        position: "absolute",
                                        top: "calc(100% + 6px)",
                                        right: 0,
                                        minWidth: "150px",
                                        background: "var(--clp-card-bg, #ffffff)",
                                        border: "1px solid var(--clp-border, #e2e8f0)",
                                        borderRadius: "8px",
                                        boxShadow: "0 8px 24px rgba(15, 23, 42, 0.14)",
                                        padding: "4px",
                                        zIndex: 1000,
                                    }}
                                >
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setIsMoreMenuOpen(false);
                                            window.print();
                                        }}
                                        style={{
                                            width: "100%",
                                            padding: "8px 10px",
                                            border: "none",
                                            background: "transparent",
                                            color: "var(--clp-text-primary, #1e293b)",
                                            fontSize: "13px",
                                            fontWeight: 500,
                                            borderRadius: "6px",
                                            display: "flex",
                                            alignItems: "center",
                                            gap: "8px",
                                            cursor: "pointer",
                                            textAlign: "left",
                                        }}
                                        onMouseEnter={(e) => { e.currentTarget.style.background = "var(--clp-hover-bg, #f1f5f9)"; }}
                                        onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
                                    >
                                        <Printer size={14} />
                                        <span>Print</span>
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </header>

                {/* METRIC STRIP (Matching Quotation Detail) */}
                <div className="clp-metric-strip">
                    <div className="clp-metric-card">
                        <div className="clp-metric-icon" style={{ background: "rgba(37, 99, 235, 0.14)", color: "#3b82f6" }}>
                            <FileText size={16} />
                        </div>
                        <div style={{ minWidth: 0 }}>
                            <div className="clp-metric-label">Payment ID</div>
                            <div className="clp-metric-value">{formData.series || `PE-${entryId}`}</div>
                        </div>
                    </div>
                    <div className="clp-metric-card">
                        <div className="clp-metric-icon" style={{ background: "rgba(5, 150, 105, 0.14)", color: "#10b981" }}>
                            <DollarSign size={16} />
                        </div>
                        <div style={{ minWidth: 0 }}>
                            <div className="clp-metric-label">Paid Amount</div>
                            <div className="clp-metric-value">
                                {(formData.account_currency || companyCurrency || "INR")} {Number(formData.paid_amount || 0).toFixed(2)}
                            </div>
                        </div>
                    </div>
                    <div className="clp-metric-card">
                        <div className="clp-metric-icon" style={{ background: "rgba(79, 70, 229, 0.14)", color: "#6366f1" }}>
                            <Calendar size={16} />
                        </div>
                        <div style={{ minWidth: 0 }}>
                            <div className="clp-metric-label">Posting Date</div>
                            <div className="clp-metric-value">{formData.posting_date || "Not Set"}</div>
                        </div>
                    </div>
                    <div className="clp-metric-card">
                        <div className="clp-metric-icon" style={{ background: "rgba(2, 132, 199, 0.14)", color: "#0ea5e9" }}>
                            <User size={16} />
                        </div>
                        <div style={{ minWidth: 0 }}>
                            <div className="clp-metric-label">Party</div>
                            <div className="clp-metric-value">{formData.party_name || formData.party || "—"}</div>
                        </div>
                    </div>
                    <div className="clp-metric-card">
                        <div className="clp-metric-icon" style={{ background: "var(--clp-card-subtle, #f8fafc)", color: "var(--clp-text-secondary, #475569)" }}>
                            <Activity size={16} />
                        </div>
                        <div style={{ minWidth: 0 }}>
                            <div className="clp-metric-label">Status &amp; Type</div>
                            <div className="clp-metric-value">{docStatus} · {formData.payment_type}</div>
                        </div>
                    </div>
                </div>

                {/* WORKSPACE */}
                <div className="pe-workspace">
                    <div className="pe-detail-grid">
                        <main style={{ width: '100%' }}>
                            <form id="payment-entry-details-form" style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>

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
                                                    <input type="text" className="so-input" name="series" value={formData.series} onChange={handleChange} required={paymentEntryCustom?.isFieldRequired('series', true)} disabled={isReadOnly || paymentEntryCustom?.isFieldReadOnly('series')} />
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
                                                        <select className="so-select" name="party_type" value={formData.party_type} onChange={handleChange} disabled={isReadOnly || paymentEntryCustom?.isFieldReadOnly('party_type')}>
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
                                                            value={formData.party || ""}
                                                            options={parties.map((p) => {
                                                                const empFull = [p.first_name, p.middle_name, p.last_name].filter(Boolean).join(" ");
                                                                const pLabel = p.full_name || p.employee_name || empFull || p.customer_name || p.supplier_name || p.name || p.id;
                                                                return { value: String(p.id), label: pLabel };
                                                            })}
                                                            onChange={(val) => handleChange({ target: { name: "party", value: val } })}
                                                            placeholder="Select Party..."
                                                            createLabel={formData.party_type || "Party"}
                                                            onCreateNew={formData.party_type ? () => handleChange({ target: { name: "party", value: "CREATE_NEW" } }) : undefined}
                                                            isReadOnly={isReadOnly || !formData.party_type || paymentEntryCustom?.isFieldReadOnly('party')}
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
                                                                options={bankAccounts.map(acc => {
                                                                    const accLabel = acc.account_name || acc.name || acc.id;
                                                                    return { value: accLabel, label: accLabel };
                                                                })}
                                                                onChange={(val) => handleChange({ target: { name: "party_bank_account", value: val } })}
                                                                placeholder="Select Party Bank Account..."
                                                                createLabel="Bank Account"
                                                                onCreateNew={() => {
                                                                    sessionStorage.setItem('bankAccountTargetField', 'party_bank_account');
                                                                    navigate("/bank-accounts/new", { state: { returnTo: location.pathname, returnUrl: location.pathname, targetField: "party_bank_account" } });
                                                                }}
                                                                isReadOnly={isReadOnly || paymentEntryCustom?.isFieldReadOnly('party_bank_account')}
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
                                                            <input type="text" className="so-input" name="party_name" value={formData.party_name} onChange={handleChange} readOnly style={{ background: "#f8fafc" }} />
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
                                                                options={contacts.map(c => {
                                                                    const cName = c.first_name ? `${c.first_name} ${c.last_name || ""}`.trim() : c.name || c.id;
                                                                    return { value: String(cName), label: String(cName) };
                                                                })}
                                                                onChange={(val) => handleChange({ target: { name: "contact", value: val } })}
                                                                placeholder="Select Contact..."
                                                                createLabel="Contact"
                                                                onCreateNew={() => handleChange({ target: { name: "contact", value: "CREATE_NEW" } })}
                                                                isReadOnly={isReadOnly || paymentEntryCustom?.isFieldReadOnly('contact')}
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
                                                        <input type="text" className="so-input" name="party_balance" placeholder="0.00" value={formData.party_balance || ""} onChange={handleChange} onFocus={() => { if (Number(formData.party_balance) === 0) setFormData(prev => ({ ...prev, party_balance: "" })); }} onBlur={() => { if (formData.party_balance !== "" && !isNaN(Number(formData.party_balance))) setFormData(prev => ({ ...prev, party_balance: Number(prev.party_balance).toFixed(2) })); }} disabled={isReadOnly || paymentEntryCustom?.isFieldReadOnly('party_balance')} style={{ textAlign: "right" }} />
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
                                                            options={accounts.map(acc => {
                                                                const accLabel = acc.name || acc.account_name || acc.id;
                                                                return { value: accLabel, label: accLabel };
                                                            })}
                                                            onChange={(val) => handleChange({ target: { name: "account_paid_from", value: val } })}
                                                            placeholder="Select Account..."
                                                            createLabel="Account"
                                                            onCreateNew={() => {
                                                                sessionStorage.setItem('accountTargetField', 'account_paid_from');
                                                                handleChange({ target: { name: "account_paid_from", value: "CREATE_NEW" } });
                                                            }}
                                                            isReadOnly={isReadOnly || paymentEntryCustom?.isFieldReadOnly('account_paid_from')}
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
                                                                <input type="text" className="so-input" name="account_balance" placeholder="0.00" value={formData.account_balance || ""} onChange={handleChange} onFocus={() => { if (Number(formData.account_balance) === 0) setFormData(prev => ({ ...prev, account_balance: "" })); }} onBlur={() => { if (formData.account_balance !== "" && !isNaN(Number(formData.account_balance))) setFormData(prev => ({ ...prev, account_balance: Number(prev.account_balance).toFixed(2) })); }} disabled={isReadOnly || paymentEntryCustom?.isFieldReadOnly('account_balance')} style={{ textAlign: "right" }} />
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
                                                            options={accounts.map(acc => {
                                                                const accLabel = acc.name || acc.account_name || acc.id;
                                                                return { value: accLabel, label: accLabel };
                                                            })}
                                                            onChange={(val) => handleChange({ target: { name: "account_paid_to", value: val } })}
                                                            placeholder="Select Account..."
                                                            createLabel="Account"
                                                            onCreateNew={() => {
                                                                sessionStorage.setItem('accountTargetField', 'account_paid_to');
                                                                handleChange({ target: { name: "account_paid_to", value: "CREATE_NEW" } });
                                                            }}
                                                            isReadOnly={isReadOnly || paymentEntryCustom?.isFieldReadOnly('account_paid_to')}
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
                                                                <input type="text" className="so-input" name="account_balance" placeholder="0.00" value={formData.account_balance || ""} onChange={handleChange} onFocus={() => { if (Number(formData.account_balance) === 0) setFormData(prev => ({ ...prev, account_balance: "" })); }} onBlur={() => { if (formData.account_balance !== "" && !isNaN(Number(formData.account_balance))) setFormData(prev => ({ ...prev, account_balance: Number(prev.account_balance).toFixed(2) })); }} disabled={isReadOnly || paymentEntryCustom?.isFieldReadOnly('account_balance')} style={{ textAlign: "right" }} />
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
                                                        options={salesTaxesTemplates.map((item) => {
                                                            const tLabel = item.title || item.name || item.id;
                                                            return { value: tLabel, label: tLabel };
                                                        })}
                                                        onChange={(val) => {
                                                            handleChange({ target: { name: "sales_taxes_template", value: val } });
                                                            fetchAndApplyTaxTemplate(val, salesTaxesTemplates, setAdvanceTaxes);
                                                        }}
                                                        placeholder="Select Sales Taxes Template..."
                                                        createLabel="Sales Taxes Template"
                                                        onCreateNew={() => navigate("/sales-taxes-templates/new", { state: { returnUrl: `/payment-entries/${id}` } })}
                                                        isReadOnly={isReadOnly || paymentEntryCustom?.isFieldReadOnly('sales_taxes_template')}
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
                                                                options={purchaseTaxesTemplates.map((item) => {
                                                                    const tLabel = item.title || item.name || item.id;
                                                                    return { value: tLabel, label: tLabel };
                                                                })}
                                                                onChange={(val) => {
                                                                    handleChange({ target: { name: "purchase_taxes_template", value: val } });
                                                                    fetchAndApplyTaxTemplate(val, purchaseTaxesTemplates, setAdvanceTaxes, true);
                                                                }}
                                                                placeholder="Select Purchase Taxes Template..."
                                                                createLabel="Purchase Taxes Template"
                                                                onCreateNew={() => navigate("/purchase-taxes-templates/new", { state: { returnUrl: `/payment-entries/${id}` } })}
                                                                isReadOnly={isReadOnly || paymentEntryCustom?.isFieldReadOnly('purchase_taxes_template')}
                                                            />
                                                        </div>
                                                    )}
                                                    {!paymentEntryCustom?.isFieldHidden('apply_tax_withholding') && (
                                                        <div className="so-fg" data-fieldname="apply_tax_withholding" data-fieldtype="Check" data-original-label="Apply Tax Withholding Amount">
                                                            <div style={{ marginTop: "20px" }}>
                                                                <ToggleSwitch
                                                                    id="pe-detail-apply-tax-withholding"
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
                                                <SalesTaxTable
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
                                                                style={{ textAlign: 'right' }}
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

                                {/* 4b. Amount & Reference (only when created from Sales Invoice) */}
                                {Boolean(formData?.sales_invoice_id || (formData?.references || []).some(r => r.reference_doctype === "Sales Invoice")) && (
                                    <div className="so-card" data-section="amount_and_reference" style={{ order: 4 }}>
                                        <div className="so-card-header">
                                            <div className="so-section-badge">05</div>
                                            <span className="so-card-title">Amount & Reference</span>
                                        </div>
                                        <div className="so-card-body">
                                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "14px" }}>
                                                <div className="so-fg">
                                                    <label style={{ fontSize: "12px", fontWeight: 500, color: "#475569" }}>Paid Amount</label>
                                                    <input
                                                        type="text"
                                                        className="so-input"
                                                        readOnly
                                                        style={{ textAlign: "right" }}
                                                        value={Number(formData?.paid_amount || formData?.received_amount || 0).toFixed(2)}
                                                    />
                                                </div>
                                            </div>
                                            <div style={{ overflowX: "auto", marginBottom: "12px" }}>
                                                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12px" }}>
                                                    <thead>
                                                        <tr style={{ background: "#f8fafc", textAlign: "left", color: "#64748b" }}>
                                                            <th style={{ padding: "8px" }}>Type</th>
                                                            <th style={{ padding: "8px" }}>Name</th>
                                                            <th style={{ padding: "8px", textAlign: "right" }}>Allocated</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {(!formData?.references || formData.references.length === 0) ? (
                                                            <tr>
                                                                <td colSpan={3} style={{ padding: "16px", textAlign: "center", color: "#94a3b8" }}>
                                                                    No rows
                                                                </td>
                                                            </tr>
                                                        ) : (
                                                            formData.references.map((r, idx) => (
                                                                <tr key={r.id || idx} style={{ borderTop: "1px solid #f1f5f9" }}>
                                                                    <td style={{ padding: "8px" }}>{r.reference_doctype}</td>
                                                                    <td style={{ padding: "8px", fontWeight: 600 }}>{r.reference_name}</td>
                                                                    <td style={{ padding: "8px", textAlign: "right" }}>{Number(r.allocated_amount || 0).toFixed(2)}</td>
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
                                                        value={(formData?.references || []).reduce((s, r) => s + Number(r.allocated_amount || 0), 0).toFixed(2)}
                                                    />
                                                </div>
                                                <div className="so-fg">
                                                    <label style={{ fontSize: "12px", fontWeight: 500, color: "#475569" }}>Unallocated Amount</label>
                                                    <input
                                                        type="text"
                                                        className="so-input"
                                                        style={{ textAlign: "right" }}
                                                        readOnly
                                                        value={Math.max(
                                                            0,
                                                            Number(formData?.paid_amount || formData?.received_amount || 0) -
                                                            (formData?.references || []).reduce((s, r) => s + Number(r.allocated_amount || 0), 0)
                                                        ).toFixed(2)}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* 5. Accounting Dimensions */}
                                {!paymentEntryCustom?.isSectionHidden('accounting_dimensions') && (
                                    <div className="so-card" data-section="accounting_dimensions" style={{ order: paymentEntryCustom?.getSectionOrder('accounting_dimensions', 5) }}>
                                        <div className="so-card-header">
                                            <div className="so-section-badge">
                                                {(formData?.sales_invoice_id || (formData?.references || []).some(r => r.reference_doctype === "Sales Invoice")) ? '06' : '05'}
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
                                                        options={projects.map((item) => {
                                                            const pLabel = item.project_name || item.name || item.id;
                                                            return { value: pLabel, label: pLabel };
                                                        })}
                                                        onChange={(val) => handleChange({ target: { name: "project", value: val } })}
                                                        placeholder="Select Project..."
                                                        createLabel="Project"
                                                        onCreateNew={() => handleChange({ target: { name: "project", value: "CREATE_NEW" } })}
                                                        isReadOnly={isReadOnly || paymentEntryCustom?.isFieldReadOnly('project')}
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
                                                        options={costCenters.map((item) => {
                                                            const cLabel = item.cost_center_name || item.costCenterName || item.id;
                                                            return { value: cLabel, label: cLabel };
                                                        })}
                                                        onChange={(val) => handleChange({ target: { name: "cost_center", value: val } })}
                                                        placeholder="Select Cost Center..."
                                                        createLabel="Cost Center"
                                                        onCreateNew={() => handleChange({ target: { name: "cost_center", value: "CREATE_NEW" } })}
                                                        isReadOnly={isReadOnly || paymentEntryCustom?.isFieldReadOnly('cost_center')}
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
                                                    {String(((formData?.sales_invoice_id || (formData?.references || []).some(r => r.reference_doctype === "Sales Invoice")) ? 7 : 6) + sIdx).padStart(2, '0')}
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

                        <div className="clp-live-summary-sidebar">
                            <div className="clp-summary-header">
                                <div className="clp-summary-header-left">
                                    <Sparkles size={16} className="clp-summary-sparkle-icon" style={{ color: 'var(--clp-primary)' }} />
                                    <span>Live Summary</span>
                                </div>
                                <span className="clp-summary-doctype-badge" style={{ borderRadius: "6px" }}>Payment Entry</span>
                            </div>

                            {(() => {
                                const selectedParty = parties.find(
                                    (p) => (p.full_name || p.customer_name || p.supplier_name || p.employee_name || p.name || p.id) === (formData.party_name || formData.party)
                                );
                                const partyPhone = selectedParty?.mobile_no || selectedParty?.phone || selectedParty?.phone_no || "";
                                const partyEmail = selectedParty?.email_id || selectedParty?.email || "";
                                return (
                                    <div className="clp-summary-actions-grid">
                                        <a
                                            href={partyPhone ? `tel:${partyPhone}` : undefined}
                                            className="clp-summary-action-btn"
                                            title={partyPhone ? `Call: ${partyPhone}` : "No phone number configured"}
                                            style={{ pointerEvents: partyPhone ? "auto" : "none", opacity: partyPhone ? 1 : 0.45 }}
                                            onClick={(e) => !partyPhone && e.preventDefault()}
                                        >
                                            <span className="clp-summary-action-icon call">
                                                <Phone size={15} />
                                            </span>
                                            <span className="clp-summary-action-label">Call</span>
                                        </a>
                                        <button
                                            type="button"
                                            className="clp-summary-action-btn"
                                            title={partyEmail ? `Email: ${partyEmail}` : "No email address configured"}
                                            style={{ opacity: partyEmail ? 1 : 0.45 }}
                                            onClick={() => {
                                                if (partyEmail) {
                                                    window.location.href = `mailto:${partyEmail}`;
                                                } else {
                                                    alert("No email address configured for this record.");
                                                }
                                            }}
                                        >
                                            <span className="clp-summary-action-icon email">
                                                <Mail size={15} />
                                            </span>
                                            <span className="clp-summary-action-label">Email</span>
                                        </button>
                                        <PermissionGuard doctype="Payment Entry" action="write">
                                            <button
                                                type="button"
                                                className="clp-summary-action-btn"
                                                title="Edit Payment Entry Details"
                                                onClick={() => {
                                                    const el = document.getElementById("payment-entry-details-form");
                                                    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
                                                }}
                                            >
                                                <span className="clp-summary-action-icon edit">
                                                    <Edit3 size={15} />
                                                </span>
                                                <span className="clp-summary-action-label">Edit</span>
                                            </button>
                                        </PermissionGuard>
                                        <PermissionGuard doctype="Payment Entry" action="delete">
                                            <button
                                                type="button"
                                                className="clp-summary-action-btn"
                                                title={docStatus === "Draft" ? "Delete Payment Entry" : "Only draft entries can be deleted"}
                                                style={{ pointerEvents: docStatus === "Draft" ? "auto" : "none", opacity: docStatus === "Draft" ? 1 : 0.45 }}
                                                onClick={handleDeleteDocument}
                                            >
                                                <span className="clp-summary-action-icon delete">
                                                    <Trash2 size={15} />
                                                </span>
                                                <span className="clp-summary-action-label">Delete</span>
                                            </button>
                                        </PermissionGuard>
                                    </div>
                                );
                            })()}

                            <div className="clp-summary-identity-header" style={{ padding: '12px 14px 10px', display: 'flex', alignItems: 'center', gap: '11px', borderBottom: '1px solid var(--clp-border-subtle)', background: 'var(--clp-card-bg)' }}>
                                <div style={{ position: 'relative', flexShrink: 0 }}>
                                    <div className="clp-summary-avatar" style={{ width: '38px', height: '38px', borderRadius: '50%', background: 'rgba(0, 168, 120, 0.15)', color: '#00A878', fontWeight: 700, fontSize: '13.5px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        {((formData.party_name || formData.party || formData.series || `PE-${entryId}`).trim().replace(/^[^a-zA-Z0-9]+/, '')[0] || 'P').toUpperCase()}
                                    </div>
                                </div>
                                <div style={{ minWidth: 0, flex: 1 }}>
                                    <h3 className="clp-summary-identity-name" style={{ margin: 0, fontSize: '13.5px', fontWeight: 700, color: 'var(--clp-text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                        {formData.party_name || formData.party || "No Party Selected"}
                                    </h3>
                                    <span className="clp-summary-identity-sub" style={{ fontSize: '11px', color: 'var(--clp-text-secondary)', display: 'block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                        {(formData.series || `PE-${entryId}`)} · {formData.payment_type || "Receive"}
                                    </span>
                                </div>
                            </div>

                            <div className="clp-summary-accordion-list">
                                <div className={`clp-summary-section-box ${openSummarySections.financial ? "is-active-step" : ""}`}>
                                    <div className="clp-summary-section-header" onClick={() => toggleSummarySection("financial")}>
                                        <div className="clp-summary-section-title-wrap">
                                            {openSummarySections.financial ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                                            <DollarSign size={13} style={{ color: 'var(--clp-primary)' }} />
                                            <span>Financial &amp; Totals</span>
                                        </div>
                                        <span className="clp-summary-count-badge has-filled" style={{ width: 'auto', padding: '0 6px', borderRadius: '4px', fontSize: '10.5px' }}>
                                            {formData.account_currency || companyCurrency || "INR"}
                                        </span>
                                    </div>
                                    {openSummarySections.financial && (
                                        <div className="clp-summary-section-body">
                                            <div className="clp-summary-field-row">
                                                <span className="clp-summary-field-label">Mode of Payment</span>
                                                <span className="clp-summary-field-val">{formData.mode_of_payment || "—"}</span>
                                            </div>
                                            <div className="clp-summary-field-row">
                                                <span className="clp-summary-field-label">Received Amount</span>
                                                <span className="clp-summary-field-val">
                                                    {(formData.account_currency || companyCurrency || "INR")} {Number(formData.received_amount || 0).toFixed(2)}
                                                </span>
                                            </div>
                                            <div className="clp-summary-field-row" style={{ borderTop: '1px solid var(--clp-border-subtle)', paddingTop: '6px', marginTop: '2px' }}>
                                                <span className="clp-summary-field-label" style={{ fontWeight: 700, color: 'var(--clp-text-primary)' }}>Paid Amount</span>
                                                <span className="clp-summary-field-val" style={{ color: 'var(--clp-primary)', fontWeight: 800, fontSize: '13px' }}>
                                                    {(formData.account_currency || companyCurrency || "INR")} {Number(formData.paid_amount || 0).toFixed(2)}
                                                </span>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div className={`clp-summary-section-box ${openSummarySections.details ? "is-active-step" : ""}`}>
                                    <div className="clp-summary-section-header" onClick={() => toggleSummarySection("details")}>
                                        <div className="clp-summary-section-title-wrap">
                                            {openSummarySections.details ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                                            <User size={13} style={{ color: 'var(--clp-primary)' }} />
                                            <span>Payment &amp; Party Details</span>
                                        </div>
                                        <span className="clp-summary-count-badge has-filled" style={{ width: 'auto', padding: '0 6px', borderRadius: '4px', fontSize: '10.5px' }}>
                                            {docStatus}
                                        </span>
                                    </div>
                                    {openSummarySections.details && (
                                        <div className="clp-summary-section-body">
                                            <div className="clp-summary-field-row"><span className="clp-summary-field-label">Series</span><span className="clp-summary-field-val">{formData.series || "—"}</span></div>
                                            <div className="clp-summary-field-row"><span className="clp-summary-field-label">Posting Date</span><span className="clp-summary-field-val">{formData.posting_date || "—"}</span></div>
                                            <div className="clp-summary-field-row"><span className="clp-summary-field-label">Payment Type</span><span className="clp-summary-field-val">{formData.payment_type || "—"}</span></div>
                                            <div className="clp-summary-field-row"><span className="clp-summary-field-label">Party Type</span><span className="clp-summary-field-val">{formData.party_type || "—"}</span></div>
                                            <div className="clp-summary-field-row"><span className="clp-summary-field-label">Party</span><span className="clp-summary-field-val">{formData.party_name || formData.party || "—"}</span></div>
                                        </div>
                                    )}
                                </div>

                                <div className={`clp-summary-section-box ${openSummarySections.accounts ? "is-active-step" : ""}`}>
                                    <div className="clp-summary-section-header" onClick={() => toggleSummarySection("accounts")}>
                                        <div className="clp-summary-section-title-wrap">
                                            {openSummarySections.accounts ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                                            <FileText size={13} style={{ color: 'var(--clp-primary)' }} />
                                            <span>Accounts &amp; Dimensions</span>
                                        </div>
                                    </div>
                                    {openSummarySections.accounts && (
                                        <div className="clp-summary-section-body">
                                            <div className="clp-summary-field-row"><span className="clp-summary-field-label">Paid From</span><span className="clp-summary-field-val">{formData.account_paid_from || "—"}</span></div>
                                            <div className="clp-summary-field-row"><span className="clp-summary-field-label">Paid To</span><span className="clp-summary-field-val">{formData.account_paid_to || "—"}</span></div>
                                            <div className="clp-summary-field-row"><span className="clp-summary-field-label">Project</span><span className="clp-summary-field-val">{formData.project || "—"}</span></div>
                                            <div className="clp-summary-field-row"><span className="clp-summary-field-label">Cost Center</span><span className="clp-summary-field-val">{formData.cost_center || "—"}</span></div>
                                        </div>
                                    )}
                                </div>

                                <div style={{ marginTop: '6px' }}>
                                    <RecordSidebar
                                        doctype="payment-entries"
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
                            </div>
                        </div>
                    </div>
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

export default DetailsPaymentEntry;


