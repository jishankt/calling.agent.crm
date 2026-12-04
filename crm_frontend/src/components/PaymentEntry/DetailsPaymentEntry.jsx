import "../../styles/clp-theme.css";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation, useParams } from "react-router-dom";
import { Settings, MoreVertical, Printer, FileText, DollarSign, Calendar, User, Activity, ChevronDown, ChevronRight } from "lucide-react";
import SearchableSelect from "../common/SearchableSelect";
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
    const [openSummarySections, setOpenSummarySections] = useState({
        financial: false,
        details: true,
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
                        setFormData(prev => ({
                            ...prev,
                            series: data.series || "",
                            posting_date: data.posting_date || new Date().toISOString().split("T")[0],
                            payment_type: data.payment_type || "Receive",
                            mode_of_payment: data.mode_of_payment || "",
                            party_type: data.party_type || getDoctypeAlias('Customer'),
                            party: data.party || "",
                            party_name: data.party_name || "",
                            account_paid_to: data.account_paid_to || "",
                            account_paid_from: data.account_paid_from || "",
                            company_bank_account: data.company_bank_account || "",
                            party_bank_account: data.party_bank_account || "",
                            contact: data.contact || "",
                            party_balance: data.party_balance ?? "",
                            account_currency: data.account_currency_from ?? "",
                            account_balance: data.account_balance_from ?? "",
                            sales_taxes_template: data.sales_taxes_template || "",
                            purchase_taxes_template: data.purchase_taxes_template || "",
                            apply_tax_withholding: data.apply_tax_withholding || false,
                            project: data.project || "",
                            cost_center: data.cost_center || "",
                            sales_invoice_id: data.sales_invoice_id || "",
                            purchase_invoice_id: data.purchase_invoice_id || "",
                            paid_amount: data.paid_amount ?? 0,
                            received_amount: data.received_amount ?? 0,
                            references: data.references || [],
                            custom_fields: data.custom_fields || {}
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
                        setIsDirty(false);
                    }
                })
                .catch(err => console.error("Error fetching payment entry details:", err))
                .finally(() => setLoading(false));
        }
    }, [id, API_BASE_URL]);

    // --- Check location.state for newly created items when returning from creation page ---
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
    }, [formData.payment_type, formData.account_paid_from, formData.account_paid_to, accounts, formData.account_currency, formData.account_balance]);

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
        background: var(--clp-page-bg, #f8f9fa);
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
        background: #eff6ff;
        color: #2563eb;
        border: 1px solid #dbeafe;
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
        background: #eff6ff;
        color: #2563eb;
        border: 1px solid #dbeafe;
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
                                {formData.series ? `${formData.series} (${id})` : `Payment Entry ${id}`}
                            </h1>
                            <span className="clp-status-pill">
                                <span className="clp-status-dot" />
                                {`${docStatus}${isDirty ? " (Unsaved Changes)" : ""}`}
                            </span>
                        </div>
                    </div>
                </div>

                <div className="clp-header-actions">
                    <button
                        type="button"
                        className="clp-btn clp-btn-secondary"
                        onClick={() => window.print()}
                        style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
                    >
                        <Printer size={14} /> Print
                    </button>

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

                    <button
                        type="button"
                        className="clp-btn clp-btn-secondary"
                        onClick={handleOpenCustomize}
                        style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
                    >
                        <Settings size={14} /> Customize Form
                    </button>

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
                </div>
            </header>

            {/* METRIC STRIP (Matching Quotation Detail) */}
            <div className="clp-metric-strip">
                <div className="clp-metric-card">
                    <div className="clp-metric-icon" style={{ background: "#eff6ff", color: "#2563eb" }}>
                        <FileText size={16} />
                    </div>
                    <div style={{ minWidth: 0 }}>
                        <div className="clp-metric-label">Payment ID</div>
                        <div className="clp-metric-value">{formData.series || `PE-${entryId}`}</div>
                    </div>
                </div>
                <div className="clp-metric-card">
                    <div className="clp-metric-icon" style={{ background: "#ecfdf5", color: "#059669" }}>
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
                    <div className="clp-metric-icon" style={{ background: "#eef2ff", color: "#4f46e5" }}>
                        <Calendar size={16} />
                    </div>
                    <div style={{ minWidth: 0 }}>
                        <div className="clp-metric-label">Posting Date</div>
                        <div className="clp-metric-value">{formData.posting_date || "Not Set"}</div>
                    </div>
                </div>
                <div className="clp-metric-card">
                    <div className="clp-metric-icon" style={{ background: "#f0f9ff", color: "#0284c7" }}>
                        <User size={16} />
                    </div>
                    <div style={{ minWidth: 0 }}>
                        <div className="clp-metric-label">Party</div>
                        <div className="clp-metric-value">{formData.party_name || formData.party || "—"}</div>
                    </div>
                </div>
                <div className="clp-metric-card">
                    <div className="clp-metric-icon" style={{ background: "#f8fafc", color: "#475569" }}>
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
                                                <select className="so-select" name="mode_of_payment" value={formData.mode_of_payment} onChange={handleChange} required={paymentEntryCustom?.isFieldRequired('mode_of_payment', false)} disabled={isReadOnly || paymentEntryCustom?.isFieldReadOnly('mode_of_payment')}>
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
                                                <div style={{ marginBottom: '16px' }}>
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
                                                <div style={{ marginBottom: '16px' }}>
                                                        <label className="so-label">
                                                            {paymentEntryCustom?.getFieldProperty('company_bank_account', { label: 'Company Bank Account' })?.label || 'Company Bank Account'}
                                                            {paymentEntryCustom?.isFieldRequired('company_bank_account', false) && <span className="so-star"> *</span>}
                                                        </label>
                                                        <select className="so-select" name="company_bank_account" value={formData.company_bank_account || ""} onChange={handleChange} disabled={isReadOnly || paymentEntryCustom?.isFieldReadOnly('company_bank_account')}>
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
                                            </div>
                                        )}
                                        {!paymentEntryCustom?.isFieldHidden('party') && (
                                            <div className="so-fg" data-fieldname="party" data-fieldtype="Dynamic Link" data-original-label="Party">
                                                <div style={{ marginBottom: '16px' }}>
                                                    <label className="so-label">
                                                        {paymentEntryCustom?.getFieldProperty('party', { label: 'Party' })?.label || 'Party'}
                                                        {paymentEntryCustom?.isFieldRequired('party', false) && <span className="so-star"> *</span>}
                                                    </label>
                                                    <select className="so-select" name="party" value={formData.party || ""} onChange={handleChange} disabled={isReadOnly || !formData.party_type || paymentEntryCustom?.isFieldReadOnly('party')}>
                                                        <option value="">Select Party...</option>
                                                        {formData.party && formData.party !== "CREATE_NEW" && !parties.some(p => String(p.id) === String(formData.party)) && (
                                                            <option value={formData.party}>{formData.party}</option>
                                                        )}
                                                        {parties.map(p => (
                                                            <option key={p.id} value={p.id}>
                                                                {p.full_name || p.customer_name || p.supplier_name || p.name || p.id}
                                                            </option>
                                                        ))}
                                                        {formData.party_type && (
                                                            <option value="CREATE_NEW" style={{ fontWeight: "bold", color: "#099268" }}>
                                                                + Create a new {formData.party_type}
                                                            </option>
                                                        )}
                                                    </select>
                                                </div>
                                            </div>
                                        )}
                                        {!paymentEntryCustom?.isFieldHidden('party_bank_account') && (
                                            <div className="so-fg" data-fieldname="party_bank_account" data-fieldtype="Link" data-original-label="Party Bank Account">
                                                {formData.party && (
                                                    <div style={{ marginBottom: '16px' }}>
                                                        <label className="so-label">
                                                            {paymentEntryCustom?.getFieldProperty('party_bank_account', { label: 'Party Bank Account' })?.label || 'Party Bank Account'}
                                                            {paymentEntryCustom?.isFieldRequired('party_bank_account', false) && <span className="so-star"> *</span>}
                                                        </label>
                                                        <select className="so-select" name="party_bank_account" value={formData.party_bank_account || ""} onChange={handleChange} disabled={isReadOnly || paymentEntryCustom?.isFieldReadOnly('party_bank_account')}>
                                                            <option value="">Select Party Bank Account...</option>
                                                            {formData.party_bank_account && formData.party_bank_account !== "CREATE_NEW" && !bankAccounts.some(acc => (acc.account_name || acc.name || acc.id) === formData.party_bank_account) && (
                                                                <option value={formData.party_bank_account}>{formData.party_bank_account}</option>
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
                                        )}
                                        {!paymentEntryCustom?.isFieldHidden('party_name') && (
                                            <div className="so-fg" data-fieldname="party_name" data-fieldtype="Data" data-original-label="Party Name" data-readonly="true">
                                                {formData.party && (
                                                    <div style={{ marginBottom: '16px' }}>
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
                                                        <select className="so-select" name="contact" value={formData.contact || ""} onChange={handleChange} disabled={isReadOnly || paymentEntryCustom?.isFieldReadOnly('contact')}>
                                                            <option value="">Select Contact...</option>
                                                            {formData.contact && formData.contact !== "CREATE_NEW" && !contacts.some(c => {
                                                                const cName = c.first_name ? `${c.first_name} ${c.last_name || ""}`.trim() : c.name || c.id;
                                                                return String(cName) === String(formData.contact);
                                                            }) && (
                                                                <option value={formData.contact}>{formData.contact}</option>
                                                            )}
                                                            {contacts.map(c => {
                                                                const cName = c.first_name ? `${c.first_name} ${c.last_name || ""}`.trim() : c.name || c.id;
                                                                return (
                                                                    <option key={c.id} value={cName}>
                                                                        {cName}
                                                                    </option>
                                                                );
                                                            })}
                                                            <option value="CREATE_NEW" style={{ fontWeight: "bold", color: "#099268" }}>+ Create a new Contact</option>
                                                        </select>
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
                                                <div className="so-fg" data-fieldname="party_balance" data-fieldtype="Currency" data-original-label="Party Balance" style={{ marginBottom: '16px' }}>
                                                    <label className="so-label">
                                                        {paymentEntryCustom?.getFieldProperty('party_balance', { label: 'Party Balance' })?.label || 'Party Balance'}
                                                    </label>
                                                    <input type="text" className="so-input" name="party_balance" value={formData.party_balance || ""} onChange={handleChange} disabled={isReadOnly || paymentEntryCustom?.isFieldReadOnly('party_balance')} />
                                                </div>
                                            )}

                                            {/* Account Paid From - Always present */}
                                            {!paymentEntryCustom?.isFieldHidden('account_paid_from') && (
                                                <div className="so-fg" data-fieldname="account_paid_from" data-fieldtype="Link" data-original-label="Account Paid From" data-required="true" style={{ marginBottom: formData.party && formData.payment_type === "Receive" ? '16px' : '0' }}>
                                                    <label className="so-label">
                                                        {paymentEntryCustom?.getFieldProperty('account_paid_from', { label: 'Account Paid From' })?.label || 'Account Paid From'}
                                                        {paymentEntryCustom?.isFieldRequired('account_paid_from', true) && <span className="so-star"> *</span>}
                                                    </label>
                                                    <select className="so-select" name="account_paid_from" value={formData.account_paid_from} onChange={handleChange} disabled={isReadOnly || paymentEntryCustom?.isFieldReadOnly('account_paid_from')}>
                                                        <option value="">Select Account...</option>
                                                        {formData.account_paid_from && formData.account_paid_from !== "CREATE_NEW" && !accounts.some(acc => (acc.name || acc.account_name || acc.id) === formData.account_paid_from) && (
                                                            <option value={formData.account_paid_from}>{formData.account_paid_from}</option>
                                                        )}
                                                        {accounts.map(acc => (
                                                            <option key={acc.id} value={acc.name || acc.account_name || acc.id}>
                                                                {acc.name || acc.account_name || acc.id}
                                                            </option>
                                                        ))}
                                                        <option value="CREATE_NEW" style={{ fontWeight: "bold", color: "#099268" }}>+ Create a new Account</option>
                                                    </select>
                                                </div>
                                            )}

                                            {/* Receive Specific fields on Left */}
                                            {formData.party && formData.payment_type === "Receive" && (
                                                <>
                                                    {!paymentEntryCustom?.isFieldHidden('account_currency') && (
                                                        <div className="so-fg" data-fieldname="account_currency" data-fieldtype="Data" data-original-label="Account Currency" data-required="true" style={{ marginTop: '16px', marginBottom: '16px' }}>
                                                            <label className="so-label">
                                                                {paymentEntryCustom?.getFieldProperty('account_currency', { label: 'Account Currency (From)' })?.label || 'Account Currency (From)'}
                                                                {paymentEntryCustom?.isFieldRequired('account_currency', true) && <span className="so-star"> *</span>}
                                                            </label>
                                                            <input type="text" className="so-input" name="account_currency" value={formData.account_currency || ""} onChange={handleChange} disabled={isReadOnly || paymentEntryCustom?.isFieldReadOnly('account_currency')} />
                                                        </div>
                                                    )}
                                                    {!paymentEntryCustom?.isFieldHidden('account_balance') && (
                                                        <div className="so-fg" data-fieldname="account_balance" data-fieldtype="Currency" data-original-label="Account Balance">
                                                            <label className="so-label">
                                                                {paymentEntryCustom?.getFieldProperty('account_balance', { label: 'Account Balance (From)' })?.label || 'Account Balance (From)'}
                                                            </label>
                                                            <input type="text" className="so-input" name="account_balance" value={formData.account_balance || ""} onChange={handleChange} disabled={isReadOnly || paymentEntryCustom?.isFieldReadOnly('account_balance')} />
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
                                                    <select className="so-select" name="account_paid_to" value={formData.account_paid_to} onChange={handleChange} disabled={isReadOnly || paymentEntryCustom?.isFieldReadOnly('account_paid_to')}>
                                                        <option value="">Select Account...</option>
                                                        {formData.account_paid_to && formData.account_paid_to !== "CREATE_NEW" && !accounts.some(acc => (acc.name || acc.account_name || acc.id) === formData.account_paid_to) && (
                                                            <option value={formData.account_paid_to}>{formData.account_paid_to}</option>
                                                        )}
                                                        {accounts.map(acc => (
                                                            <option key={acc.id} value={acc.name || acc.account_name || acc.id}>
                                                                {acc.name || acc.account_name || acc.id}
                                                            </option>
                                                        ))}
                                                        <option value="CREATE_NEW" style={{ fontWeight: "bold", color: "#099268" }}>+ Create a new Account</option>
                                                    </select>
                                                </div>
                                            )}

                                            {/* Pay Specific fields on Right */}
                                            {formData.party && formData.payment_type === "Pay" && (
                                                <>
                                                    {!paymentEntryCustom?.isFieldHidden('account_currency') && (
                                                        <div className="so-fg" data-fieldname="account_currency" data-fieldtype="Data" data-original-label="Account Currency" data-required="true" style={{ marginBottom: '16px' }}>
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
                                                            <input type="text" className="so-input" name="account_balance" value={formData.account_balance || ""} onChange={handleChange} disabled={isReadOnly || paymentEntryCustom?.isFieldReadOnly('account_balance')} />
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
                                                <select
                                                    className="so-select"
                                                    name="sales_taxes_template"
                                                    value={formData.sales_taxes_template}
                                                    onChange={(e) => {
                                                        if (e.target.value === "CREATE_NEW") {
                                                            navigate("/sales-taxes-templates/new", { state: { returnUrl: `/payment-entries/${id}` } });
                                                        } else {
                                                            handleChange(e);
                                                            fetchAndApplyTaxTemplate(e.target.value, salesTaxesTemplates, setAdvanceTaxes);
                                                        }
                                                    }}
                                                    disabled={isReadOnly || paymentEntryCustom?.isFieldReadOnly('sales_taxes_template')}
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
                                        )}
                                        {formData.payment_type === "Pay" && (
                                            <>
                                                {!paymentEntryCustom?.isFieldHidden('purchase_taxes_template') && (
                                                    <div className="so-fg" data-fieldname="purchase_taxes_template" data-fieldtype="Link" data-original-label="Purchase Taxes and Charges Template">
                                                        <label className="so-label">
                                                            {paymentEntryCustom?.getFieldProperty('purchase_taxes_template', { label: 'Purchase Taxes and Charges Template' })?.label || 'Purchase Taxes and Charges Template'}
                                                            {paymentEntryCustom?.isFieldRequired('purchase_taxes_template', false) && <span className="so-star"> *</span>}
                                                        </label>
                                                        <select
                                                            className="so-select"
                                                            name="purchase_taxes_template"
                                                            value={formData.purchase_taxes_template}
                                                            onChange={(e) => {
                                                                if (e.target.value === "CREATE_NEW") {
                                                                    navigate("/purchase-taxes-templates/new", { state: { returnUrl: `/payment-entries/${id}` } });
                                                                } else {
                                                                    handleChange(e);
                                                                    fetchAndApplyTaxTemplate(e.target.value, purchaseTaxesTemplates, setAdvanceTaxes, true);
                                                                }
                                                            }}
                                                            disabled={isReadOnly || paymentEntryCustom?.isFieldReadOnly('purchase_taxes_template')}
                                                        >
                                                            <option value="" disabled>Select Purchase Taxes Template...</option>
                                                            {formData.purchase_taxes_template && formData.purchase_taxes_template !== "CREATE_NEW" && !purchaseTaxesTemplates.some(t => (t.title || t.name || t.id) === formData.purchase_taxes_template) && (
                                                                <option value={formData.purchase_taxes_template}>{formData.purchase_taxes_template}</option>
                                                            )}
                                                            {purchaseTaxesTemplates.map((item, index) => (
                                                                <option key={item.id || index} value={item.title || item.name || item.id}>
                                                                    {item.title || item.name}
                                                                </option>
                                                            ))}
                                                            <option value="CREATE_NEW" style={{ fontWeight: "bold", color: "#099268" }}>+ Create a new Purchase Taxes Template</option>
                                                        </select>
                                                    </div>
                                                )}
                                                {!paymentEntryCustom?.isFieldHidden('apply_tax_withholding') && (
                                                    <div className="so-fg" data-fieldname="apply_tax_withholding" data-fieldtype="Check" data-original-label="Apply Tax Withholding Amount">
                                                        <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px", marginTop: "20px", color: "#475569" }}>
                                                            <input type="checkbox" name="apply_tax_withholding" checked={formData.apply_tax_withholding} onChange={handleChange} disabled={isReadOnly || paymentEntryCustom?.isFieldReadOnly('apply_tax_withholding')} />
                                                            {paymentEntryCustom?.getFieldProperty('apply_tax_withholding', { label: 'Apply Tax Withholding Amount' })?.label || 'Apply Tax Withholding Amount'}
                                                        </label>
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

                            {/* 4b. Amount & Reference */}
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
                                                readOnly
                                                value={(formData?.references || []).reduce((s, r) => s + Number(r.allocated_amount || 0), 0).toFixed(2)}
                                            />
                                        </div>
                                        <div className="so-fg">
                                            <label style={{ fontSize: "12px", fontWeight: 500, color: "#475569" }}>Unallocated Amount</label>
                                            <input
                                                type="text"
                                                className="so-input"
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

                            {/* 5. Accounting Dimensions */}
                            {!paymentEntryCustom?.isSectionHidden('accounting_dimensions') && (
                                <div className="so-card" data-section="accounting_dimensions" style={{ order: paymentEntryCustom?.getSectionOrder('accounting_dimensions', 5) }}>
                                    <div className="so-card-header">
                                        <div className="so-section-badge">05</div>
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
                                                <select className="so-select" name="project" value={formData.project} onChange={handleChange} disabled={isReadOnly || paymentEntryCustom?.isFieldReadOnly('project')}>
                                                    <option value="">Select Project...</option>
                                                    {formData.project && formData.project !== "CREATE_NEW" && !projects.some(p => (p.project_name || p.name || p.id) === formData.project) && (
                                                        <option value={formData.project}>{formData.project}</option>
                                                    )}
                                                    {projects.map((item, index) => (
                                                        <option key={item.id || index} value={item.project_name || item.name || item.id}>
                                                            {item.project_name || item.name || item.id}
                                                        </option>
                                                    ))}
                                                    <option value="CREATE_NEW" style={{ fontWeight: "bold", color: "#099268" }}>+ Create a new Project</option>
                                                </select>
                                            </div>
                                        )}
                                        {!paymentEntryCustom?.isFieldHidden('cost_center') && (
                                            <div className="so-fg" data-fieldname="cost_center" data-fieldtype="Link" data-original-label="Cost Center">
                                                <label className="so-label">
                                                    {paymentEntryCustom?.getFieldProperty('cost_center', { label: 'Cost Center' })?.label || 'Cost Center'}
                                                    {paymentEntryCustom?.isFieldRequired('cost_center', false) && <span className="so-star"> *</span>}
                                                </label>
                                                <select className="so-select" name="cost_center" value={formData.cost_center} onChange={handleChange} disabled={isReadOnly || paymentEntryCustom?.isFieldReadOnly('cost_center')}>
                                                    <option value="">Select Cost Center...</option>
                                                    {formData.cost_center && formData.cost_center !== "CREATE_NEW" && !costCenters.some(c => (c.cost_center_name || c.costCenterName || c.id) === formData.cost_center) && (
                                                        <option value={formData.cost_center}>{formData.cost_center}</option>
                                                    )}
                                                    {costCenters.map((item, index) => (
                                                        <option key={item.id || index} value={item.cost_center_name || item.costCenterName || item.id}>
                                                            {item.cost_center_name || item.costCenterName || item.id}
                                                        </option>
                                                    ))}
                                                    <option value="CREATE_NEW" style={{ fontWeight: "bold", color: "#099268" }}>+ Create a new Cost Center</option>
                                                </select>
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
                                            <div className="so-section-badge">{String(6 + sIdx).padStart(2, '0')}</div>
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

                <aside className="pe-summary-card">
                    <div className="pe-summary-header">
                        <span>Live Summary</span>
                        <span className="pe-summary-pill">Payment Entry</span>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "12px" }}>
                        <div style={{ width: 34, height: 34, borderRadius: "50%", background: "#d1fae5", color: "#059669", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 13, flexShrink: 0 }}>
                            {(formData.party_name || formData.party || "P").charAt(0).toUpperCase()}
                        </div>
                        <div style={{ minWidth: 0 }}>
                            <div style={{ fontSize: 12.5, fontWeight: 700, color: "var(--clp-text-primary, #0f172a)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                                {formData.party_name || formData.party || "No Party Selected"}
                            </div>
                            <div style={{ fontSize: 11, color: "var(--clp-text-muted, #64748b)" }}>
                                {(formData.series || `PE-${entryId}`)} · {formData.payment_type}
                            </div>
                        </div>
                    </div>

                    <div className="pe-summary-acc">
                        <button type="button" className="pe-summary-acc-btn" onClick={() => toggleSummarySection("financial")}>
                            <span>Financial &amp; Totals</span>
                            {openSummarySections.financial ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                        </button>
                        {openSummarySections.financial && (
                            <div style={{ padding: "6px 0" }}>
                                <div className="pe-summary-kv">
                                    <span className="pe-summary-k">Paid Amount</span>
                                    <span className="pe-summary-v">{(formData.account_currency || companyCurrency || "INR")} {Number(formData.paid_amount || 0).toFixed(2)}</span>
                                </div>
                                <div className="pe-summary-kv">
                                    <span className="pe-summary-k">Mode</span>
                                    <span className="pe-summary-v">{formData.mode_of_payment || "—"}</span>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="pe-summary-acc">
                        <button type="button" className="pe-summary-acc-btn" onClick={() => toggleSummarySection("details")}>
                            <span>Payment &amp; Party Details</span>
                            {openSummarySections.details ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                        </button>
                        {openSummarySections.details && (
                            <div style={{ padding: "6px 0" }}>
                                <div className="pe-summary-kv"><span className="pe-summary-k">Series</span><span className="pe-summary-v">{formData.series || "—"}</span></div>
                                <div className="pe-summary-kv"><span className="pe-summary-k">Posting Date</span><span className="pe-summary-v">{formData.posting_date || "—"}</span></div>
                                <div className="pe-summary-kv"><span className="pe-summary-k">Payment Type</span><span className="pe-summary-v">{formData.payment_type || "—"}</span></div>
                                <div className="pe-summary-kv"><span className="pe-summary-k">Party Type</span><span className="pe-summary-v">{formData.party_type || "—"}</span></div>
                                <div className="pe-summary-kv"><span className="pe-summary-k">Party</span><span className="pe-summary-v">{formData.party_name || formData.party || "—"}</span></div>
                            </div>
                        )}
                    </div>

                    <div className="pe-summary-acc">
                        <button type="button" className="pe-summary-acc-btn" onClick={() => toggleSummarySection("accounts")}>
                            <span>Accounts &amp; Dimensions</span>
                            {openSummarySections.accounts ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                        </button>
                        {openSummarySections.accounts && (
                            <div style={{ padding: "6px 0" }}>
                                <div className="pe-summary-kv"><span className="pe-summary-k">Paid From</span><span className="pe-summary-v">{formData.account_paid_from || "—"}</span></div>
                                <div className="pe-summary-kv"><span className="pe-summary-k">Paid To</span><span className="pe-summary-v">{formData.account_paid_to || "—"}</span></div>
                                <div className="pe-summary-kv"><span className="pe-summary-k">Project</span><span className="pe-summary-v">{formData.project || "—"}</span></div>
                                <div className="pe-summary-kv"><span className="pe-summary-k">Cost Center</span><span className="pe-summary-v">{formData.cost_center || "—"}</span></div>
                            </div>
                        )}
                    </div>
                </aside>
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




