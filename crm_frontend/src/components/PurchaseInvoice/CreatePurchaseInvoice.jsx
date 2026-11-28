import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef, useMemo } from "react";
import { useNavigate, useLocation, useSearchParams } from "react-router-dom";
import { ChevronDown, ChevronUp, Barcode, Settings } from "lucide-react";
import CustomizeFormModal from "../CustomizeFormModal";
import CustomFormField from "../common/CustomFormField";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";
import DynamicCustomField from "../common/DynamicCustomField";
import { scanBarcodeAndAddItem } from "../../utils/barcodeScanner";
import { API_BASE_URL } from "../../config";
import GlobalAddressSection from "../common/GlobalAddressSection";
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
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import { toSnake } from "../../utils/metaEngine";

const CreatePurchaseInvoice = () => {
    const companyCurrency = useCompanyCurrency();
    const navigate = useNavigate();
    const location = useLocation();
    const [searchParams] = useSearchParams();
    const purchaseOrderId = searchParams.get("purchase_order_id") || "";

    const [activeTab, setActiveTab] = useState("Details");
    const navLinks = ["Details", "Payments", "Address & Contact", "Terms", "More Info"];

    // Collapsible states
    const [isSupplierInvoiceOpen, setIsSupplierInvoiceOpen] = useState(true);
    const [isAccountingOpen, setIsAccountingOpen] = useState(true);
    const [isCurrencyOpen, setIsCurrencyOpen] = useState(false);
    const [isItemsOpen, setIsItemsOpen] = useState(true);
    const [isTaxesOpen, setIsTaxesOpen] = useState(true);
    const [isTotalsOpen, setIsTotalsOpen] = useState(true);
    const [isAdditionalDiscountOpen, setIsAdditionalDiscountOpen] = useState(true);
    const [isAdvancePaymentsOpen, setIsAdvancePaymentsOpen] = useState(true);
    const [isWriteOffOpen, setIsWriteOffOpen] = useState(true);

    // Collapsible sections for More Info tab
    const [isStatusOpen, setIsStatusOpen] = useState(false);
    const [isAccountingDetailsOpen, setIsAccountingDetailsOpen] = useState(false);
    const [isVatDetailsOpen, setIsVatDetailsOpen] = useState(false);
    const [isGstDetailsOpen, setIsGstDetailsOpen] = useState(false);
    const [isAdditionalInfoOpen, setIsAdditionalInfoOpen] = useState(false);

    const [showCustomizeModal, setShowCustomizeModal] = useState(false);
    const [discoveredSections, setDiscoveredSections] = useState([]);

    const handleOpenCustomize = () => {
        const formEl = document.getElementById('purchase-invoice-form');
        if (formEl) {
            const discovered = discoverFormLayoutFromDOM(formEl);
            setDiscoveredSections(discovered);
        }
        setShowCustomizeModal(true);
    };

    const [form, setForm] = useState({
        series: "",
        date: new Date().toISOString().split("T")[0],
        supplier: "",
        purchase_order: purchaseOrderId,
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
        reverse_charge_applicable_vat1: "N",
        recoverable_standard_rated_expenses: "",
        reverse_charge_applicable_vat2: "N",
        print_heading: "",
        print_language: "",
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
        remarks: "",
        is_internal_supplier: false,
        supplier_group: ""
    });

    const purchaseInvoiceCustom = useDocTypeCustomization("Purchase Invoice", { form, setForm });
    const {
        isFieldHidden,
        isFieldRequired,
        isFieldReadOnly,
        getFieldOrder,
        getFieldProperty,
        isSectionHidden,
        getSectionOrder,
        getSectionProperty,
        getSectionFields,
        getCustomSections,
        getCustomSectionsAfter,
        getSectionCustomFields,
        validateForm: validateInvoiceForm,
        sections: customizedSections,
    } = purchaseInvoiceCustom;

    const renderCustomSection = (sec, idx) => {
        if (!sec || sec.hidden || isSectionHidden(sec.key)) return null;
        const secOrder = getSectionOrder(sec.key, sec.layoutOrder || (idx + 10));
        const badgeNum = String(idx + 9).padStart(2, '0');

        return (
            <div
                key={sec.key}
                className="clp-section-card"
                data-section={sec.key}
                data-section-label={sec.label || 'Custom Section'}
                data-custom-section="true"
                style={{ order: secOrder }}
            >
                <div className="clp-section-header">
                    <div className="clp-section-header-left">
                        <span className="clp-section-number-badge">{badgeNum}</span>
                        <div className="clp-section-title-wrap">
                            <span className="clp-section-title">
                                {sec.label || 'Custom Section'}
                                {sec.mandatory && <span className="so-star">*</span>}
                            </span>
                        </div>
                    </div>
                </div>
                <div className="clp-section-body">
                <div className="grid-2">
                    <div id={`slot-section-${sec.key}`} className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                    <div id={`slot-section-${toSnake(sec.key)}`} className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                    {sec.label && <div id={`slot-section-${toSnake(sec.label)}`} className="section-dynamic-slot" style={{ display: 'contents' }}></div>}
                    {sec.fields && sec.fields.length > 0
                        ? sec.fields.map(f => (
                            <CustomFormField
                                key={f.fieldname}
                                fieldname={f.fieldname}
                                section={sec.key}
                                customization={purchaseInvoiceCustom}
                                label={f.label}
                                required={f.reqd || f.required}
                                readOnly={f.read_only}
                                showLabel={false}
                            >
                                <div className="so-fg">
                                    <DynamicCustomField
                                        field={f}
                                        value={form.custom_fields?.[f.fieldname] !== undefined ? form.custom_fields[f.fieldname] : ""}
                                        onChange={(val) => setForm(prev => ({
                                            ...prev,
                                            custom_fields: { ...(prev.custom_fields || {}), [f.fieldname]: val }
                                        }))}
                                        disabled={Boolean(f.read_only || isFieldReadOnly(f.fieldname))}
                                    />
                                </div>
                            </CustomFormField>
                        ))
                        : (
                            <div style={{ padding: '12px', color: '#94a3b8', fontStyle: 'italic', fontSize: '13px' }}>
                                No fields in this custom section yet.
                            </div>
                        )}
                    {renderCustomFieldsForSection(sec.key)}
                </div>
                </div>
            </div>
        );
    };

    const renderedCustomSectionsSet = useRef(new Set());
    const renderCustomSectionTracked = (sec, idx) => {
        if (!sec || renderedCustomSectionsSet.current.has(sec.key)) return null;
        renderedCustomSectionsSet.current.add(sec.key);
        return renderCustomSection(sec, idx);
    };

    const renderCustomFieldsForSection = (secKeyOrLabel) => {
        let fields = [];
        if (purchaseInvoiceCustom && typeof purchaseInvoiceCustom.getSectionCustomFields === 'function') {
            fields = purchaseInvoiceCustom.getSectionCustomFields(secKeyOrLabel);
        }
        if ((!fields || fields.length === 0) && purchaseInvoiceCustom?.customFields && purchaseInvoiceCustom.customFields.length > 0) {
            const targetNorm = String(secKeyOrLabel || '').toLowerCase().replace(/[^a-z0-9]/g, '');
            fields = purchaseInvoiceCustom.customFields.filter(f => {
                const fSecNorm = String(f.section || '').toLowerCase().replace(/[^a-z0-9]/g, '');
                return fSecNorm === targetNorm || fSecNorm.includes(targetNorm) || targetNorm.includes(fSecNorm) ||
                       (targetNorm.includes('general') && (fSecNorm === '' || fSecNorm === 'default'));
            });
        }
        if (!fields || fields.length === 0) return null;
        return fields.map(f => {
            const fn = f.fieldname;
            if (purchaseInvoiceCustom?.isFieldHidden?.(fn)) return null;
            return (
                <CustomFormField
                    key={fn}
                    fieldname={fn}
                    section={secKeyOrLabel}
                    customization={purchaseInvoiceCustom}
                    label={f.label}
                    required={f.reqd || f.required}
                    readOnly={f.read_only}
                    wrapperClassName="so-fg"
                    showLabel={false}>
                    <DynamicCustomField
                        field={f}
                        value={form.custom_fields?.[fn] || ''}
                        onChange={(val) => {
                            setForm(prev => ({
                                ...prev,
                                custom_fields: { ...(prev.custom_fields || {}), [fn]: val }
                            }));
                        }}
                    />
                </CustomFormField>
            );
        });
    };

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
    const hasRestoredState = useRef(false);

    //for fetching  into field
    useEffect(() => {
        if (hasRestoredState.current) return;

        let processed = false;
        let updatedForm = {};

        if (location.state) {
            if (location.state.sourceData) {
                const { items, taxes, payment_schedule, addresses, id, name, series, status, ...sourceForm } = location.state.sourceData;
                const isReturn = sourceForm.is_return;
                updatedForm = {
                    ...updatedForm,
                    ...sourceForm,
                    date: new Date().toISOString().split("T")[0],
                    posting_time: new Date().toLocaleTimeString('en-US', { hour12: false })
                };
                if (isReturn) {
                    updatedForm.total_quantity = -(Math.abs(parseFloat(sourceForm.total_quantity) || 0));
                    updatedForm.total = -(Math.abs(parseFloat(sourceForm.total) || 0));
                    updatedForm.total_taxes_and_charges = -(Math.abs(parseFloat(sourceForm.total_taxes_and_charges) || 0));
                    updatedForm.grand_total = -(Math.abs(parseFloat(sourceForm.grand_total) || 0));
                }

                if (items) {
                    setItems(items.map(i => {
                        const qty = isReturn ? -(Math.abs(parseFloat(i.qty) || 0)) : i.qty;
                        const amount = isReturn ? -(Math.abs(parseFloat(i.amount) || 0)) : i.amount;
                        return { ...i, qty, amount, id: i.id || Date.now() + Math.random() };
                    }));
                }
                if (taxes) setTaxes(taxes.map(t => ({ ...t, id: t.id || Date.now() + Math.random() })));
                if (payment_schedule) setPaymentSchedule(payment_schedule.map(ps => ({ ...ps, id: ps.id || Date.now() + Math.random() })));
                if (addresses) setAddresses(addresses.map(a => ({ ...a, id: a.id || Date.now() + Math.random() })));
                processed = true;
            }
            if (location.state.preservedForm) {
                updatedForm = { ...updatedForm, ...location.state.preservedForm };
                processed = true;
            }
            if (location.state.preservedItems) setItems(location.state.preservedItems);
            if (location.state.preservedTaxes) setTaxes(location.state.preservedTaxes);

            if (location.state.newSupplierValue) {
                updatedForm.supplier = location.state.newSupplierValue;
                setSuppliers(prev => {
                    const exists = prev.some(s => (s.name || s.supplier_name) === location.state.newSupplierValue);
                    return exists ? prev : [...prev, { name: location.state.newSupplierValue, supplier_name: location.state.newSupplierValue }];
                });
                processed = true;
            }
            if (location.state.newProject) {
                updatedForm.project = location.state.newProject;
                setProjects(prev => {
                    const exists = prev.some(p => (p.name || p.project_name) === location.state.newProject);
                    return exists ? prev : [...prev, { name: location.state.newProject, project_name: location.state.newProject }];
                });
                processed = true;
            }
            if (location.state.newCostCenterValue || location.state.newCostCenter) {
                const newCC = location.state.newCostCenterValue || location.state.newCostCenter;
                updatedForm.cost_center = newCC;
                setCostCenters(prev => {
                    const exists = prev.some(c => (c.name || c.cost_center_name) === newCC);
                    return exists ? prev : [...prev, { name: newCC, cost_center_name: newCC }];
                });
                processed = true;
            }
            // Use navigate to clear the state so it doesn't persist on reload
            if (processed) {
                setTimeout(() => navigate(location.pathname, { replace: true, state: {} }), 0);
            }
        }

        const newCostCenterSS = sessionStorage.getItem('newlyCreatedCostCenter');
        if (newCostCenterSS) {
            updatedForm.cost_center = newCostCenterSS;
            setCostCenters(prev => {
                const exists = prev.some(c => (c.name || c.cost_center_name) === newCostCenterSS);
                return exists ? prev : [...prev, { name: newCostCenterSS, cost_center_name: newCostCenterSS }];
            });
            sessionStorage.removeItem('newlyCreatedCostCenter');
            processed = true;
        }

        const newPriceList = sessionStorage.getItem('newlyCreatedPriceList');
        if (newPriceList) {
            updatedForm.price_list = newPriceList;
            setPriceLists(prev => {
                const exists = prev.some(p => (p.name || p.price_list_name) === newPriceList);
                return exists ? prev : [...prev, { name: newPriceList, price_list_name: newPriceList }];
            });
            sessionStorage.removeItem('newlyCreatedPriceList');
            processed = true;
        }

        const newTaxCategory = sessionStorage.getItem('newlyCreatedTaxCategory');
        if (newTaxCategory) {
            updatedForm.tax_category = newTaxCategory;
            setTaxCategories(prev => {
                const exists = prev.some(t => (t.name || t.tax_category_name || t.title) === newTaxCategory);
                return exists ? prev : [...prev, { name: newTaxCategory, tax_category_name: newTaxCategory, title: newTaxCategory }];
            });
            sessionStorage.removeItem('newlyCreatedTaxCategory');
            processed = true;
        }

        let skipSavedTaxes = false;

        const newPurchaseTaxTemplate = sessionStorage.getItem('newlyCreatedPurchaseTaxesTemplate');
        if (newPurchaseTaxTemplate) {
            updatedForm.purchase_taxes_and_charges_template = newPurchaseTaxTemplate;
            const newPurchaseTaxTemplateId = sessionStorage.getItem('newlyCreatedPurchaseTaxesTemplateId');

            const newItem = { name: newPurchaseTaxTemplate, title: newPurchaseTaxTemplate };
            if (newPurchaseTaxTemplateId) newItem.id = newPurchaseTaxTemplateId;
            const updatedTemplates = [...purchaseTaxesTemplates, newItem];

            setPurchaseTaxesTemplates(prev => {
                const exists = prev.some(t => (t.name || t.title) === newPurchaseTaxTemplate);
                return exists ? prev : [...prev, newItem];
            });
            sessionStorage.removeItem('newlyCreatedPurchaseTaxesTemplate');
            sessionStorage.removeItem('newlyCreatedPurchaseTaxesTemplateId');

            fetchAndApplyTaxTemplate(newPurchaseTaxTemplate, updatedTemplates, setTaxes);
            processed = true;
            skipSavedTaxes = true;
        }

        // Restore form state after returning from Create Item page
        const savedPIForm = sessionStorage.getItem('piCreateFormState');
        if (savedPIForm) {
            try {
                updatedForm = { ...updatedForm, ...JSON.parse(savedPIForm) };
                processed = true;
            } catch (e) { /* ignore */ }
            sessionStorage.removeItem('piCreateFormState');
        }

        if (processed) {
            setForm(prev => ({ ...prev, ...updatedForm }));
            hasRestoredState.current = true;
        }

        const savedPIItems = sessionStorage.getItem('piCreateItemsState');
        if (savedPIItems) {
            try {
                setItems(JSON.parse(savedPIItems));
            } catch (e) { /* ignore */ }
            sessionStorage.removeItem('piCreateItemsState');
        }

        const savedPITaxes = sessionStorage.getItem('piCreateTaxesState');
        if (savedPITaxes) {
            try {
                if (!skipSavedTaxes) setTaxes(JSON.parse(savedPITaxes));
            } catch (e) { /* ignore */ }
            sessionStorage.removeItem('piCreateTaxesState');
        }

        const createdItem = sessionStorage.getItem('itemTableCreatedItem');
        if (createdItem) {
            try {
                const newItem = JSON.parse(createdItem);
                const rowIndex = parseInt(sessionStorage.getItem('itemTableRowIndex') || '0', 10);
                setItems(prev => {
                    const updated = [...prev];
                    if (rowIndex < updated.length) {
                        const rate = newItem.selling_price || newItem.standard_rate || newItem.rate || 0;
                        const qty = updated[rowIndex].qty || 1;
                        const amount = qty * rate;
                        updated[rowIndex] = {
                            ...updated[rowIndex],
                            item_code: newItem.item_code || newItem.name || newItem.id || '',
                            item_name: newItem.item_name || newItem.name || '',
                            description: newItem.item_name || newItem.name || newItem.description || '',
                            uom: newItem.stock_uom_name || newItem.stock_uom || newItem.uom || '',
                            rate: rate,
                            qty: qty,
                            amount: amount.toFixed(2),
                        };
                    }
                    return updated;
                });
            } catch (e) { /* ignore */ }
            sessionStorage.removeItem('itemTableCreatedItem');
            sessionStorage.removeItem('itemTableRowIndex');
        }
    }, [location.state]);


    useEffect(() => {
        const fetchTermsData = async () => {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const headers = { "Content-Type": "application/json", "Authorization": `Bearer ${token}` };
            const mergeData = (fetched, prev, keyFn) => {
                const keys = new Set(fetched.map(keyFn).filter(Boolean));
                const missing = prev.filter(p => p && !keys.has(keyFn(p)));
                return [...fetched, ...missing];
            };
            try {
                fetch(`${API_BASE_URL}/suppliers?skip=0&limit=500&t=${new Date().getTime()}`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        const fetched = Array.isArray(data) ? data : (data.data || []);
                        setSuppliers(prev => mergeData(fetched, prev, s => s.name || s.supplier_name || s.id));
                    })
                    .catch(err => console.error("Error fetching suppliers:", err));

                fetch(`${API_BASE_URL}/accounts`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        const arr = Array.isArray(data) ? data : (data.data || []);
                        setAccountsList(prev => mergeData(arr.map(a => {
                            const name = a.account_name || a.accountName || a.name || a.id;
                            return { value: name, label: name };
                        }), prev, a => a.value));
                    })
                    .catch(err => console.error("Error fetching accounts:", err));

                fetch(`${API_BASE_URL}/cost-centers`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        const fetched = Array.isArray(data) ? data : (data.data || []);
                        setCostCenters(prev => mergeData(fetched, prev, c => c.name || c.cost_center_name || c.id));
                    })
                    .catch(err => console.error("Error fetching cost centers:", err));

                fetch(`${API_BASE_URL}/projects`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        const fetched = Array.isArray(data) ? data : (data.data || []);
                        setProjects(prev => mergeData(fetched, prev, p => p.name || p.project_name || p.id));
                    })
                    .catch(err => console.error("Error fetching projects:", err));

                fetch(`${API_BASE_URL}/currencies?t=${new Date().getTime()}`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        const fetched = Array.isArray(data) ? data : (data.data || []);
                        setCurrencies(prev => mergeData(fetched, prev, c => c.name || c.currency_name || c.id));
                    })
                    .catch(err => console.error("Error fetching currencies:", err));

                fetch(`${API_BASE_URL}/price-lists`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        const fetched = Array.isArray(data) ? data : (data.data || []);
                        setPriceLists(prev => mergeData(fetched, prev, p => p.name || p.price_list_name || p.id));
                    })
                    .catch(err => console.error("Error fetching price lists:", err));

                fetch(`${API_BASE_URL}/purchase-taxes-templates`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        const fetched = Array.isArray(data) ? data : (data.data || []);
                        setPurchaseTaxesTemplates(prev => mergeData(fetched, prev, t => t.name || t.title || t.id));
                    })
                    .catch(err => console.error("Error fetching purchase taxes templates:", err));

                fetch(`${API_BASE_URL}/tax-categories`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        const fetched = Array.isArray(data) ? data : (data.data || []);
                        setTaxCategories(prev => mergeData(fetched, prev, t => t.name || t.tax_category_name || t.title || t.id));
                    })
                    .catch(err => console.error("Error fetching tax categories:", err));

                fetch(`${API_BASE_URL}/payment-terms`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        const fetched = Array.isArray(data) ? data : (data.data || []);
                        setPaymentTermsList(prev => mergeData(fetched, prev, p => p.name || p.payment_term_name || p.id));
                    })
                    .catch(console.error);

                fetch(`${API_BASE_URL}/payment-terms-templates`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        const fetched = Array.isArray(data) ? data : (data.data || []);
                        setPaymentTermTemplates(prev => mergeData(fetched, prev, p => p.name || p.template_name || p.id));
                    })
                    .catch(console.error);

                fetch(`${API_BASE_URL}/terms`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        const fetched = Array.isArray(data) ? data : (data.data || []);
                        setTermsList(prev => mergeData(fetched, prev, t => t.name || t.title || t.id));
                    })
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
                    base_currency: data.to_currency
                }));
            }
        } catch (error) {
            console.error("Error fetching exchange rate:", error);
            alert(`Could not fetch live exchange rate: ${error.message}.`);
        }
    };

    useEffect(() => {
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
                            payment_term: row.payment_term?.term_name || row.payment_term?.name || "",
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

    const [isScanningBarcode, setIsScanningBarcode] = useState(false);
    const handleBarcodeScan = async (e) => {
        if (e && e.key && e.key !== 'Enter') return;
        if (e && e.preventDefault) e.preventDefault();
        const code = form.scan_barcode;
        if (!code || !code.trim() || isScanningBarcode) return;
        setIsScanningBarcode(true);
        await scanBarcodeAndAddItem({
            barcode: code,
            items,
            setItems,
            priceType: "purchase",
            defaultWarehouse: form.set_warehouse || "",
            onSuccess: () => {
                setForm(prev => ({ ...prev, scan_barcode: "" }));
            },
        });
        setIsScanningBarcode(false);
    };

    const handleSave = async () => {
        const statusBeingSaved = form?.status || "";
        if (statusBeingSaved === "Submitted") {
            const confirmSubmit = window.confirm("Would you like to submit?");
            if (!confirmSubmit) return;
        }
        if (validateInvoiceForm) {
            const valRes = validateInvoiceForm(form);
            if (!valRes.valid) {
                alert(valRes.message || `Please fill in required fields: ${valRes.errors.join(", ")}`);
                return;
            }
        }
        try {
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

            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            // Convert DD-MM-YYYY to YYYY-MM-DD for API
            const formatDate = (dateStr) => {
                if (!dateStr || dateStr === "") return null;
                if (dateStr.includes("-") && dateStr.split("-")[0].length === 2) {
                    const [dd, mm, yyyy] = dateStr.split("-");
                    return `${yyyy}-${mm}-${dd}`;
                }
                return dateStr;
            };

            const payload = {
                ...form,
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

            const response = await fetch(`${API_BASE_URL}/purchase-invoices/`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });

            if (response.ok) {
                const data = await response.json();
                alert(data.message || "Purchase Invoice saved successfully!");
                navigate(`/purchase-invoices/${data.id || data.series || ''}`);
            } else {
                const errorData = await response.json();
                console.error("Save error:", errorData);

                let errorMessage = "Failed to save.\n";
                if (Array.isArray(errorData.detail)) {
                    errorMessage += errorData.detail.map(e => `${e.loc.join('.')}: ${e.msg}`).join('\n');
                } else {
                    errorMessage += errorData.detail || "Unknown error";
                }

                alert(errorMessage);
            }
        } catch (error) {
            console.error("Error saving invoice:", error);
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
    .clp-section-card { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04); overflow: visible; }
    .clp-section-header { display: flex; align-items: center; justify-content: space-between; padding: 14px 20px; border-bottom: 1px solid #f1f5f9; background: #fcfdff; border-radius: 12px 12px 0 0; }
    .clp-section-header-left { display: flex; align-items: center; gap: 12px; min-width: 0; }
    .clp-section-number-badge { display: inline-flex; align-items: center; justify-content: center; width: 28px; height: 28px; border-radius: 8px; background: #eff6ff; color: #2563eb; font-family: 'Sora', sans-serif; font-size: 12px; font-weight: 700; flex-shrink: 0; border: 1px solid #dbeafe; }
    .clp-section-title-wrap { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
    .clp-section-title { font-family: 'Sora', sans-serif; font-size: 14.5px; font-weight: 700; color: #0f172a; }
    .clp-section-body { padding: 20px 24px; }
    [data-theme="dark"] .clp-section-card { background: #1e293b; border-color: #334155; }
    [data-theme="dark"] .clp-section-header { background: #1a2436; border-bottom-color: #334155; }
    [data-theme="dark"] .clp-section-title { color: #f8fafc; }
    [data-theme="dark"] .clp-section-number-badge { background: rgba(59, 130, 246, 0.15); color: #60a5fa; border-color: rgba(59, 130, 246, 0.3); }
    `;

    renderedCustomSectionsSet.current.clear();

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
                            New Purchase Invoice
                        </span>
                    </div>
                    <div className="so-topbar-right">
                        <button
                            type="button"
                            className="so-btn so-btn-secondary"
                            onClick={handleOpenCustomize}
                            style={{ display: "inline-flex", alignItems: "center", gap: "6px", marginRight: "8px" }}
                        >
                            <Settings size={15} /> Customize Form
                        </button>
                        <button className="so-btn so-btn-primary" onClick={handleSave}>
                            Save
                        </button>
                    </div>
                </div>

                <div className="so-body">
                    <aside className="so-sidebar">
                        <div className="so-avatar-block">
                            <div className="so-avatar-box">
                                <span className="so-avatar-initials">PI</span>
                                <span className="so-avatar-name">{form.supplier || (form.is_return ? "New Debit Note" : "New Purchase Invoice")}</span>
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
                        </div>

                        <div className="so-meta-divider"></div>

                        <div className="so-meta-list">
                            <RecordSidebar
                                doctype="purchase-invoices"
                                docId={"new"}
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

                    <main className="so-main" id="purchase-invoice-form">
                        <div style={{ display: activeTab === "Details" ? "flex" : "none", flexDirection: "column", gap: "20px" }}>
                            <>
                                {getCustomSectionsAfter('__start__').map(renderCustomSectionTracked)}

                                {/* 1. General Details */}
                                {!isSectionHidden('primary_details') && (
                                    <div className="clp-section-card" data-section="primary_details" data-section-key="primary_details" data-section-label="Details" style={{ order: getSectionOrder('primary_details', 1) }}>
                                        <div className="clp-section-header">
                                            <div className="clp-section-header-left">
                                                <span className="clp-section-number-badge">01</span>
                                                <div className="clp-section-title-wrap">
                                                    <span className="clp-section-title">
                                                        {getSectionProperty('primary_details', { label: 'Details' }).label}
                                                        {getSectionProperty('primary_details', {}).mandatory && <span className="so-star">*</span>}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="clp-section-body">
                                        <div className="grid-2">
                                            <div id="slot-section-primary_details" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                            <div>
                                                <CustomFormField fieldname="series" label="Series" section="primary_details" customization={purchaseInvoiceCustom} required={true} defaultOrder={1} showLabel={false}>
                                                    {!isFieldHidden('series') && (
                                                        <div className="so-fg" style={{ order: getFieldOrder('series', 1) }}>
                                                            <label className="so-label">
                                                                {getFieldProperty('series', { label: 'Series' }).label}
                                                                {(isFieldRequired('series') || true) && <span className="so-star">*</span>}
                                                            </label>
                                                            <select className="so-select" value={form.series || ""} onChange={e => handleChange("series", e.target.value)} disabled={isFieldReadOnly('series')}>
                                                                {seriesOptions.map((opt, i) => (
                                                                    <option key={i} value={opt}>{opt}</option>
                                                                ))}
                                                            </select>
                                                        </div>
                                                    )}
                                                </CustomFormField>
                                                <CustomFormField fieldname="supplier" label="Supplier" section="primary_details" customization={purchaseInvoiceCustom} required={true} defaultOrder={2} showLabel={false}>
                                                    {!isFieldHidden('supplier') && (
                                                        <div className="so-fg" style={{ order: getFieldOrder('supplier', 2) }}>
                                                            <label className="so-label">
                                                                {getFieldProperty('supplier', { label: 'Supplier' }).label}
                                                                {(isFieldRequired('supplier') || true) && <span className="so-star">*</span>}
                                                            </label>
                                                            <SearchableSelect
                                                                options={suppliers.map(s => ({ value: s.supplier_name || s.name || s.id, label: s.supplier_name || s.name }))}
                                                                value={form.supplier}
                                                                onChange={(val) => handleChange("supplier", val)}
                                                                placeholder="Select a supplier..."
                                                                onCreateNew={() => navigate('/create-supplier', { state: { returnTo: location.pathname, preservedForm: form, preservedItems: items } })}
                                                                isReadOnly={isFieldReadOnly('supplier')}
                                                            />
                                                        </div>
                                                    )}
                                                </CustomFormField>
                                                <CustomFormField fieldname="due_date" label="Due Date" section="primary_details" customization={purchaseInvoiceCustom} defaultOrder={3} showLabel={false}>
                                                    {!isFieldHidden('due_date') && (
                                                        <div className="so-fg" style={{ marginTop: '16px', order: getFieldOrder('due_date', 3) }}>
                                                            <label className="so-label">
                                                                {getFieldProperty('due_date', { label: 'Due Date' }).label}
                                                                {isFieldRequired('due_date') && <span className="so-star">*</span>}
                                                            </label>
                                                            <input type="date" className="so-input" value={form.due_date} onChange={e => handleChange("due_date", e.target.value)} readOnly={isFieldReadOnly('due_date')} />
                                                        </div>
                                                    )}
                                                </CustomFormField>
                                            </div>
                                            <div>
                                                <CustomFormField fieldname="date" label="Date" section="primary_details" customization={purchaseInvoiceCustom} required={true} defaultOrder={4} showLabel={false}>
                                                    {!isFieldHidden('date') && !isFieldHidden('posting_date') && (
                                                        <div className="so-fg" style={{ order: getFieldOrder('date', 4) }}>
                                                            <label className="so-label">
                                                                {getFieldProperty('date', { label: 'Date' }).label}
                                                                {(isFieldRequired('date') || true) && <span className="so-star">*</span>}
                                                            </label>
                                                            <style>{`.hide-date-icon::-webkit-calendar-picker-indicator { display: none; }`}</style>
                                                            <input
                                                                type="date"
                                                                className="so-input hide-date-icon"
                                                                value={form.date}
                                                                onChange={(e) => handleChange("date", e.target.value)}
                                                                readOnly={isFieldReadOnly('date') || !form.edit_posting_date_and_time}
                                                                style={isFieldReadOnly('date') || !form.edit_posting_date_and_time ? { background: "#f1f5f9", cursor: "not-allowed", color: "#475569" } : { cursor: "pointer" }}
                                                                onClick={(e) => { if (!isFieldReadOnly('date') && form.edit_posting_date_and_time && e.target.showPicker) e.target.showPicker(); }}
                                                            />
                                                        </div>
                                                    )}
                                                </CustomFormField>
                                                <CustomFormField fieldname="posting_time" label="Posting Time" section="primary_details" customization={purchaseInvoiceCustom} defaultOrder={5} showLabel={false}>
                                                    {!isFieldHidden('posting_time') && (
                                                        <div className="so-fg" style={{ order: getFieldOrder('posting_time', 5) }}>
                                                            <label className="so-label">
                                                                {getFieldProperty('posting_time', { label: 'Posting Time' }).label}
                                                                {isFieldRequired('posting_time') && <span className="so-star">*</span>}
                                                            </label>
                                                            <style>{`.hide-time-icon::-webkit-calendar-picker-indicator { display: none; }`}</style>
                                                            <input
                                                                type="time"
                                                                step="1"
                                                                className="so-input hide-time-icon"
                                                                value={form.posting_time}
                                                                onChange={(e) => handleChange("posting_time", e.target.value)}
                                                                readOnly={isFieldReadOnly('posting_time') || !form.edit_posting_date_and_time}
                                                                style={isFieldReadOnly('posting_time') || !form.edit_posting_date_and_time ? { background: "#f1f5f9", cursor: "not-allowed", color: "#475569" } : { cursor: "pointer" }}
                                                                onClick={(e) => { if (!isFieldReadOnly('posting_time') && form.edit_posting_date_and_time && e.target.showPicker) e.target.showPicker(); }}
                                                            />
                                                        </div>
                                                    )}
                                                </CustomFormField>
                                                <CustomFormField fieldname="edit_posting_date_and_time" label="Edit Posting Date and Time" section="primary_details" customization={purchaseInvoiceCustom} defaultOrder={6} showLabel={false}>
                                                    {!isFieldHidden('edit_posting_date_and_time') && (
                                                        <div className="checkbox-group" style={{ marginTop: '8px', order: getFieldOrder('edit_posting_date_and_time', 6) }}>
                                                            <input type="checkbox" id="edit_posting" checked={form.edit_posting_date_and_time} onChange={e => handleChange("edit_posting_date_and_time", e.target.checked)} disabled={isFieldReadOnly('edit_posting_date_and_time')} />
                                                            <label htmlFor="edit_posting">{getFieldProperty('edit_posting_date_and_time', { label: 'Edit Posting Date and Time' }).label}</label>
                                                        </div>
                                                    )}
                                                </CustomFormField>
                                            </div>
                                        </div>

                                        <div style={{ marginTop: '12px' }}>
                                            <CustomFormField fieldname="is_paid" label="Is Paid" section="primary_details" customization={purchaseInvoiceCustom} defaultOrder={7} showLabel={false}>
                                                {!isFieldHidden('is_paid') && (
                                                    <div className="checkbox-group" style={{ order: getFieldOrder('is_paid', 7) }}>
                                                        <input type="checkbox" id="is_paid" checked={form.is_paid} onChange={e => handleChange("is_paid", e.target.checked)} disabled={isFieldReadOnly('is_paid')} />
                                                        <label htmlFor="is_paid">{getFieldProperty('is_paid', { label: 'Is Paid' }).label}</label>
                                                    </div>
                                                )}
                                            </CustomFormField>
                                            <CustomFormField fieldname="is_return" label="Is Return (Debit Note)" section="primary_details" customization={purchaseInvoiceCustom} defaultOrder={8} showLabel={false}>
                                                {!isFieldHidden('is_return') && (
                                                    <div className="checkbox-group" style={{ order: getFieldOrder('is_return', 8) }}>
                                                        <input type="checkbox" id="is_return" checked={form.is_return} onChange={e => handleChange("is_return", e.target.checked)} disabled={isFieldReadOnly('is_return') || location.state?.sourceData?.isFromPurchaseInvoice} />
                                                        <label htmlFor="is_return">{getFieldProperty('is_return', { label: 'Is Return (Debit Note)' }).label}</label>
                                                    </div>
                                                )}
                                            </CustomFormField>
                                            <CustomFormField fieldname="return_against" label="Return Against (Purchase Invoice)" section="primary_details" customization={purchaseInvoiceCustom} defaultOrder={9} showLabel={false}>
                                                {!isFieldHidden('return_against') && form.is_return && (
                                                    <div style={{ marginTop: "8px", marginBottom: "12px", order: getFieldOrder('return_against', 9) }}>
                                                        <label style={{ display: "block", marginBottom: "4px", fontSize: "12px", color: "#64748b", fontWeight: "600" }}>{getFieldProperty('return_against', { label: 'Return Against (Purchase Invoice)' }).label}</label>
                                                        <input
                                                            type="text"
                                                            className="so-input"
                                                            value={form.return_against || location.state?.sourceData?.original_invoice_id || location.state?.sourceData?.name || location.state?.sourceData?.id || ""}
                                                            readOnly
                                                            style={{ background: "#f1f5f9", cursor: "not-allowed", color: "#475569" }}
                                                        />
                                                    </div>
                                                )}
                                            </CustomFormField>
                                            <CustomFormField fieldname="apply_tax_withholding_amount" label="Apply Tax Withholding Amount" section="primary_details" customization={purchaseInvoiceCustom} defaultOrder={10} showLabel={false}>
                                                {!isFieldHidden('apply_tax_withholding_amount') && (
                                                    <div className="checkbox-group" style={{ order: getFieldOrder('apply_tax_withholding_amount', 10) }}>
                                                        <input type="checkbox" id="apply_tax" checked={form.apply_tax_withholding_amount} onChange={e => handleChange("apply_tax_withholding_amount", e.target.checked)} disabled={isFieldReadOnly('apply_tax_withholding_amount')} />
                                                        <label htmlFor="apply_tax">{getFieldProperty('apply_tax_withholding_amount', { label: 'Apply Tax Withholding Amount' }).label}</label>
                                                    </div>
                                                )}
                                            </CustomFormField>
                                            {renderCustomFieldsForSection("primary_details")}
                                        </div>
                                        </div>
                                    </div>
                                )}
                                {getCustomSectionsAfter('primary_details').map(renderCustomSectionTracked)}

                                {/* 2. Supplier Invoice */}
                                {!isSectionHidden('supplier_invoice') && (
                                    <div className="clp-section-card" data-section="supplier_invoice" data-section-key="supplier_invoice" data-section-label="Supplier Invoice" style={{ order: getSectionOrder('supplier_invoice', 2) }}>
                                        <div className="clp-section-header" onClick={() => setIsSupplierInvoiceOpen(!isSupplierInvoiceOpen)} style={{ cursor: 'pointer' }}>
                                            <div className="clp-section-header-left">
                                                <span className="clp-section-number-badge">02</span>
                                                <div className="clp-section-title-wrap">
                                                    <span className="clp-section-title">
                                                        {getSectionProperty('supplier_invoice', { label: 'Supplier Invoice' }).label}
                                                        {getSectionProperty('supplier_invoice', {}).mandatory && <span className="so-star">*</span>}
                                                    </span>
                                                </div>
                                            </div>
                                            {isSupplierInvoiceOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                        </div>
                                        {isSupplierInvoiceOpen && (
                                            <div className="clp-section-body">
                                            <div className="grid-2">
                                                <div id="slot-section-supplier_invoice" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                                <CustomFormField fieldname="supplier_invoice_no" label="Supplier Invoice No" section="supplier_invoice" customization={purchaseInvoiceCustom} defaultOrder={1} showLabel={false}>
                                                    {!isFieldHidden('supplier_invoice_no') && (
                                                        <div className="so-fg" style={{ order: getFieldOrder('supplier_invoice_no', 1) }}>
                                                            <label className="so-label">
                                                                {getFieldProperty('supplier_invoice_no', { label: 'Supplier Invoice No' }).label}
                                                                {isFieldRequired('supplier_invoice_no') && <span className="so-star">*</span>}
                                                            </label>
                                                            <input type="text" className="so-input" value={form.supplier_invoice_no} onChange={e => handleChange("supplier_invoice_no", e.target.value)} readOnly={isFieldReadOnly('supplier_invoice_no')} />
                                                        </div>
                                                    )}
                                                </CustomFormField>
                                                <CustomFormField fieldname="supplier_invoice_date" label="Supplier Invoice Date" section="supplier_invoice" customization={purchaseInvoiceCustom} defaultOrder={2} showLabel={false}>
                                                    {!isFieldHidden('supplier_invoice_date') && (
                                                        <div className="so-fg" style={{ order: getFieldOrder('supplier_invoice_date', 2) }}>
                                                            <label className="so-label">
                                                                {getFieldProperty('supplier_invoice_date', { label: 'Supplier Invoice Date' }).label}
                                                                {isFieldRequired('supplier_invoice_date') && <span className="so-star">*</span>}
                                                            </label>
                                                            <input type="date" className="so-input" value={form.supplier_invoice_date} onChange={e => handleChange("supplier_invoice_date", e.target.value)} readOnly={isFieldReadOnly('supplier_invoice_date')} />
                                                        </div>
                                                    )}
                                                </CustomFormField>
                                                {renderCustomFieldsForSection("supplier_invoice")}
                                            </div>
                                            </div>
                                        )}
                                    </div>
                                )}
                                {getCustomSectionsAfter('supplier_invoice').map(renderCustomSectionTracked)}

                                {/* 3. Accounting Dimensions */}
                                {!isSectionHidden('accounting_dimensions') && (
                                    <div className="clp-section-card" data-section="accounting_dimensions" data-section-key="accounting_dimensions" data-section-label="Accounting Dimensions" style={{ order: getSectionOrder('accounting_dimensions', 3) }}>
                                        <div className="clp-section-header" onClick={() => setIsAccountingOpen(!isAccountingOpen)} style={{ cursor: 'pointer' }}>
                                            <div className="clp-section-header-left">
                                                <span className="clp-section-number-badge">03</span>
                                                <div className="clp-section-title-wrap">
                                                    <span className="clp-section-title">
                                                        {getSectionProperty('accounting_dimensions', { label: 'Accounting Dimensions' }).label}
                                                        {getSectionProperty('accounting_dimensions', {}).mandatory && <span className="so-star">*</span>}
                                                    </span>
                                                </div>
                                            </div>
                                            {isAccountingOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                        </div>
                                        {isAccountingOpen && (
                                            <div className="clp-section-body">
                                            <div className="grid-2">
                                                <div id="slot-section-accounting_dimensions" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                                <CustomFormField fieldname="cost_center" label="Cost Center" section="accounting_dimensions" customization={purchaseInvoiceCustom} required={true} defaultOrder={1} showLabel={false}>
                                                    {!isFieldHidden('cost_center') && (
                                                        <div className="so-fg" style={{ order: getFieldOrder('cost_center', 1) }}>
                                                            <label className="so-label">
                                                                {getFieldProperty('cost_center', { label: 'Cost Center' }).label}
                                                                {(isFieldRequired('cost_center') || true) && <span className="so-star">*</span>}
                                                            </label>
                                                            <SearchableSelect
                                                                options={costCenters.map(cc => ({ value: cc.name || cc.cost_center_name || cc.id, label: cc.name || cc.cost_center_name || cc.id || JSON.stringify(cc) }))}
                                                                value={form.cost_center}
                                                                onChange={(val) => handleChange("cost_center", val)}
                                                                placeholder="Select Cost Center..."
                                                                onCreateNew={() => navigate('/cost-centers/new', { state: { returnTo: location.pathname, preservedForm: form, preservedItems: items, preservedTaxes: taxes } })}
                                                                createNewText="+ Create a new Cost Center"
                                                                isReadOnly={isFieldReadOnly('cost_center')}
                                                            />
                                                        </div>
                                                    )}
                                                </CustomFormField>
                                                <CustomFormField fieldname="project" label="Project" section="accounting_dimensions" customization={purchaseInvoiceCustom} defaultOrder={2} showLabel={false}>
                                                    {!isFieldHidden('project') && (
                                                        <div className="so-fg" style={{ order: getFieldOrder('project', 2) }}>
                                                            <label className="so-label">
                                                                {getFieldProperty('project', { label: 'Project' }).label}
                                                                {isFieldRequired('project') && <span className="so-star">*</span>}
                                                            </label>
                                                            <SearchableSelect
                                                                options={projects.map(p => ({ value: p.name || p.project_name || p.id, label: p.name || p.project_name || p.id || JSON.stringify(p) }))}
                                                                value={form.project}
                                                                onChange={(val) => handleChange("project", val)}
                                                                placeholder="Select Project..."
                                                                onCreateNew={() => navigate('/create-project', { state: { returnTo: location.pathname, preservedForm: form, preservedItems: items, preservedTaxes: taxes } })}
                                                                createNewText="+ Create a new Project"
                                                                isReadOnly={isFieldReadOnly('project')}
                                                            />
                                                        </div>
                                                    )}
                                                </CustomFormField>
                                                {renderCustomFieldsForSection("accounting_dimensions")}
                                            </div>
                                            </div>
                                        )}
                                    </div>
                                )}
                                {getCustomSectionsAfter('accounting_dimensions').map(renderCustomSectionTracked)}

                                {/* 4. Currency and Price List */}
                                {!isSectionHidden('currency_and_price_list') && (
                                    <div className="clp-section-card" data-section="currency_and_price_list" data-section-key="currency_and_price_list" data-section-label="Currency and Price List" style={{ order: getSectionOrder('currency_and_price_list', 4) }}>
                                        <div className="clp-section-header" onClick={() => setIsCurrencyOpen(!isCurrencyOpen)} style={{ cursor: 'pointer' }}>
                                            <div className="clp-section-header-left">
                                                <span className="clp-section-number-badge">04</span>
                                                <div className="clp-section-title-wrap">
                                                    <span className="clp-section-title">
                                                        {getSectionProperty('currency_and_price_list', { label: 'Currency and Price List' }).label}
                                                        {getSectionProperty('currency_and_price_list', {}).mandatory && <span className="so-star">*</span>}
                                                    </span>
                                                </div>
                                            </div>
                                            {isCurrencyOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                        </div>
                                        {isCurrencyOpen && (
                                            <div className="clp-section-body">
                                            <div className="so-two-col">
                                                <div id="slot-section-currency_and_price_list" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                                <CustomFormField fieldname="currency" label="Currency" section="currency_and_price_list" customization={purchaseInvoiceCustom} required={true} defaultOrder={1} showLabel={false}>
                                                    {!isFieldHidden('currency') && (
                                                        <div className="so-fg" style={{ order: getFieldOrder('currency', 1) }}>
                                                            <label className="so-label">
                                                                {getFieldProperty('currency', { label: 'Currency' }).label}
                                                                {(isFieldRequired('currency') || true) && <span className="so-star">*</span>}
                                                            </label>
                                                            <SearchableSelect
                                                                options={currencies.map(c => ({ value: c.name || c.currency_name || c.id, label: c.name || c.currency_name || c.id || JSON.stringify(c) }))}
                                                                value={form.currency}
                                                                onChange={(val) => handleChange("currency", val)}
                                                                placeholder="Select Currency..."
                                                                isReadOnly={isFieldReadOnly('currency')}
                                                            />
                                                        </div>
                                                    )}
                                                </CustomFormField>
                                                
                                                <CustomFormField fieldname="price_list" label="Price List" section="currency_and_price_list" customization={purchaseInvoiceCustom} defaultOrder={2} showLabel={false}>
                                                    {!isFieldHidden('price_list') && (
                                                        <div className="so-fg" style={{ order: getFieldOrder('price_list', 2) }}>
                                                            <label className="so-label">
                                                                {getFieldProperty('price_list', { label: 'Price List' }).label}
                                                                {isFieldRequired('price_list') && <span className="so-star">*</span>}
                                                            </label>
                                                            <SearchableSelect
                                                                options={priceLists.map(pl => ({ value: pl.name || pl.price_list_name || pl.id, label: pl.name || pl.price_list_name || pl.id || JSON.stringify(pl) }))}
                                                                value={form.price_list}
                                                                onChange={(val) => handleChange("price_list", val)}
                                                                placeholder="Select Price List..."
                                                                onCreateNew={() => navigate('/price-lists/new', { state: { returnTo: location.pathname, preservedForm: form, preservedItems: items, preservedTaxes: taxes } })}
                                                                createNewText="+ Create a new Price List"
                                                                isReadOnly={isFieldReadOnly('price_list')}
                                                            />
                                                        </div>
                                                    )}
                                                </CustomFormField>

                                                {form.currency && companyCurrency && form.currency.trim().substring(0, 3) !== companyCurrency.trim().substring(0, 3) && (
                                                    <>
                                                        <CustomFormField fieldname="exchange_rate" label="Exchange Rate" section="currency_and_price_list" customization={purchaseInvoiceCustom} defaultOrder={3} showLabel={false}>
                                                            {!isFieldHidden('exchange_rate') && (
                                                                <div className="so-fg" style={{ order: getFieldOrder('exchange_rate', 3) }}>
                                                                    <label className="so-label">
                                                                        {getFieldProperty('exchange_rate', { label: 'Exchange Rate' }).label}
                                                                        {isFieldRequired('exchange_rate') && <span className="so-star">*</span>}
                                                                    </label>
                                                                    <input
                                                                        type="number"
                                                                        className="so-input"
                                                                        name="exchange_rate"
                                                                        value={form.exchange_rate ?? ''}
                                                                        onChange={(e) => handleChange("exchange_rate", e.target.value)}
                                                                        readOnly={isFieldReadOnly('exchange_rate')}
                                                                    />
                                                                    <div style={{ fontSize: '12px', color: '#6c757d', marginTop: '4px' }}>
                                                                        1 {form.currency || '[?]'} = {form.exchange_rate || 0} {companyCurrency || ''}
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </CustomFormField>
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
                                                                className="so-input bg-gray-50"
                                                                name="base_amount"
                                                                value={form.base_amount ?? ''}
                                                                readOnly
                                                            />
                                                        </div>
                                                        <div>
                                                            <div className="checkbox-group">
                                                                <input type="checkbox" id="use_trans_date" checked={form.use_transaction_date_exchange_rate} onChange={e => handleChange("use_transaction_date_exchange_rate", e.target.checked)} />
                                                                <label htmlFor="use_trans_date">Use Transaction Date Exchange Rate</label>
                                                            </div>
                                                            <div className="checkbox-group">
                                                                <input type="checkbox" id="ignore_pricing" checked={form.ignore_pricing_rule} onChange={e => handleChange("ignore_pricing_rule", e.target.checked)} />
                                                                <label htmlFor="ignore_pricing">Ignore Pricing Rule</label>
                                                            </div>
                                                        </div>
                                                    </>
                                                )}
                                                {renderCustomFieldsForSection("currency_and_price_list")}
                                            </div>
                                            </div>
                                        )}
                                    </div>
                                )}
                                {getCustomSectionsAfter('currency_and_price_list').map(renderCustomSectionTracked)}

                                {/* 5. Items */}
                                {!isSectionHidden('items') && (
                                    <div className="clp-section-card" data-section="items" data-section-key="items" data-section-label="Items" style={{ order: getSectionOrder('items', 5) }}>
                                        <div className="clp-section-header" onClick={() => setIsItemsOpen(!isItemsOpen)} style={{ cursor: 'pointer' }}>
                                            <div className="clp-section-header-left">
                                                <span className="clp-section-number-badge">05</span>
                                                <div className="clp-section-title-wrap">
                                                    <span className="clp-section-title">
                                                        {getSectionProperty('items', { label: 'Items' }).label}
                                                        {getSectionProperty('items', {}).mandatory && <span className="so-star">*</span>}
                                                    </span>
                                                </div>
                                            </div>
                                            {isItemsOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                        </div>
                                        {isItemsOpen && (
                                            <div className="clp-section-body">
                                                <div id="slot-section-items" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                                <div className="grid-2" style={{ marginBottom: "16px" }}>
                                                    <CustomFormField fieldname="scan_barcode" label="Scan Barcode" section="items" customization={purchaseInvoiceCustom} defaultOrder={1} showLabel={false}>
                                                        {!isFieldHidden('scan_barcode') && (
                                                            <div className="so-fg" style={{ order: getFieldOrder('scan_barcode', 1) }}>
                                                                <label className="so-label">
                                                                    {getFieldProperty('scan_barcode', { label: 'Scan Barcode' }).label}
                                                                    {isFieldRequired('scan_barcode') && <span className="so-star">*</span>}
                                                                </label>
                                                                <div style={{ position: 'relative' }}>
                                                                    <input
                                                                        type="text"
                                                                        className="so-input"
                                                                        value={form.scan_barcode || ""}
                                                                        onChange={e => handleChange("scan_barcode", e.target.value)}
                                                                        onKeyDown={handleBarcodeScan}
                                                                        placeholder={isScanningBarcode ? "Scanning..." : "Scan barcode & press Enter..."}
                                                                        disabled={isScanningBarcode || isFieldReadOnly('scan_barcode')}
                                                                    />
                                                                    <Barcode
                                                                        onClick={handleBarcodeScan}
                                                                        style={{ position: 'absolute', right: 12, top: 10, width: 16, height: 16, color: isScanningBarcode ? '#10b981' : '#94a3b8', cursor: 'pointer' }}
                                                                        title="Scan barcode"
                                                                    />
                                                                </div>
                                                            </div>
                                                        )}
                                                    </CustomFormField>
                                                    <div>
                                                        <CustomFormField fieldname="update_stock" label="Update Stock" section="items" customization={purchaseInvoiceCustom} defaultOrder={2} showLabel={false}>
                                                            {!isFieldHidden('update_stock') && (
                                                                <div className="checkbox-group" style={{ order: getFieldOrder('update_stock', 2) }}>
                                                                    <input type="checkbox" id="update_stock" checked={form.update_stock} onChange={e => handleChange("update_stock", e.target.checked)} disabled={isFieldReadOnly('update_stock')} />
                                                                    <label htmlFor="update_stock">{getFieldProperty('update_stock', { label: 'Update Stock' }).label}</label>
                                                                </div>
                                                            )}
                                                        </CustomFormField>
                                                        <CustomFormField fieldname="is_subcontracted" label="Is Subcontracted" section="items" customization={purchaseInvoiceCustom} defaultOrder={3} showLabel={false}>
                                                            {!isFieldHidden('is_subcontracted') && (
                                                                <div className="checkbox-group" style={{ order: getFieldOrder('is_subcontracted', 3) }}>
                                                                    <input type="checkbox" id="is_sub" checked={form.is_subcontracted} onChange={e => handleChange("is_subcontracted", e.target.checked)} disabled={isFieldReadOnly('is_subcontracted')} />
                                                                    <label htmlFor="is_sub">{getFieldProperty('is_subcontracted', { label: 'Is Subcontracted' }).label}</label>
                                                                </div>
                                                            )}
                                                        </CustomFormField>
                                                    </div>
                                                </div>
                                                <CustomFormField fieldname="items" label="Items Table" section="items" customization={purchaseInvoiceCustom} required={true} defaultOrder={4} showLabel={false}>
                                                    {!isFieldHidden('items') && (
                                                        <div className="so-fg" style={{ order: getFieldOrder('items', 4) }}>
                                                            <label className="so-label" style={{ textTransform: "none" }}>
                                                                {getFieldProperty('items', { label: 'Items' }).label}
                                                                {(isFieldRequired('items') || true) && <span className="so-star">*</span>}
                                                            </label>
                                                            <ItemTable items={items} setItems={setItems} currency={form.currency || ""} onCreateNewItem={(index) => {
                                                                sessionStorage.setItem('piCreateFormState', JSON.stringify(form));
                                                                sessionStorage.setItem('piCreateItemsState', JSON.stringify(items));
                                                                sessionStorage.setItem('piCreateTaxesState', JSON.stringify(taxes));
                                                                sessionStorage.setItem('itemTableReturnUrl', window.location.pathname);
                                                                sessionStorage.setItem('itemTableRowIndex', index);
                                                                navigate('/create-item');
                                                            }} />
                                                        </div>
                                                    )}
                                                </CustomFormField>
                                                {renderCustomFieldsForSection("items")}
                                            </div>
                                        )}
                                    </div>
                                )}
                                {getCustomSectionsAfter('items').map(renderCustomSectionTracked)}

                                {/* 6. Taxes and Charges */}
                                {!isSectionHidden('taxes_and_charges') && (
                                    <div className="clp-section-card" data-section="taxes_and_charges" data-section-key="taxes_and_charges" data-section-label="Taxes and Charges" style={{ order: getSectionOrder('taxes_and_charges', 6) }}>
                                        <div className="clp-section-header" onClick={() => setIsTaxesOpen(!isTaxesOpen)} style={{ cursor: 'pointer' }}>
                                            <div className="clp-section-header-left">
                                                <span className="clp-section-number-badge">06</span>
                                                <div className="clp-section-title-wrap">
                                                    <span className="clp-section-title">
                                                        {getSectionProperty('taxes_and_charges', { label: 'Taxes and Charges' }).label}
                                                        {getSectionProperty('taxes_and_charges', {}).mandatory && <span className="so-star">*</span>}
                                                    </span>
                                                </div>
                                            </div>
                                            {isTaxesOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                        </div>
                                        {isTaxesOpen && (
                                            <div className="clp-section-body">
                                                <div id="slot-section-taxes_and_charges" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                                <div className="grid-2" style={{ gridTemplateColumns: "1fr 1fr 1fr", marginBottom: "16px" }}>
                                                    <CustomFormField fieldname="tax_category" label="Tax Category" section="taxes_and_charges" customization={purchaseInvoiceCustom} defaultOrder={1} showLabel={false}>
                                                        {!isFieldHidden('tax_category') && (
                                                            <div className="so-fg" style={{ order: getFieldOrder('tax_category', 1) }}>
                                                                <label className="so-label">
                                                                    {getFieldProperty('tax_category', { label: 'Tax Category' }).label}
                                                                    {isFieldRequired('tax_category') && <span className="so-star">*</span>}
                                                                </label>
                                                                <SearchableSelect
                                                                    options={taxCategories.map(tc => ({ value: tc.title || tc.name || tc.tax_category_name || tc.id, label: tc.title || tc.name || tc.tax_category_name || tc.id || JSON.stringify(tc) }))}
                                                                    value={form.tax_category}
                                                                    onChange={(val) => handleChange("tax_category", val)}
                                                                    placeholder="Select Tax Category..."
                                                                    onCreateNew={() => navigate('/create-tax-category', { state: { returnTo: location.pathname, preservedForm: form, preservedItems: items, preservedTaxes: taxes } })}
                                                                    createNewText="+ Create a new Tax Category"
                                                                    isReadOnly={isFieldReadOnly('tax_category')}
                                                                />
                                                            </div>
                                                        )}
                                                    </CustomFormField>
                                                    <CustomFormField fieldname="shipping_rule" label="Shipping Rule" section="taxes_and_charges" customization={purchaseInvoiceCustom} defaultOrder={2} showLabel={false}>
                                                        {!isFieldHidden('shipping_rule') && (
                                                            <div className="so-fg" style={{ order: getFieldOrder('shipping_rule', 2) }}>
                                                                <label className="so-label">
                                                                    {getFieldProperty('shipping_rule', { label: 'Shipping Rule' }).label}
                                                                    {isFieldRequired('shipping_rule') && <span className="so-star">*</span>}
                                                                </label>
                                                                <input type="text" className="so-input" value={form.shipping_rule} onChange={e => handleChange("shipping_rule", e.target.value)} readOnly={isFieldReadOnly('shipping_rule')} />
                                                            </div>
                                                        )}
                                                    </CustomFormField>
                                                    <CustomFormField fieldname="incoterm" label="Incoterm" section="taxes_and_charges" customization={purchaseInvoiceCustom} defaultOrder={3} showLabel={false}>
                                                        {!isFieldHidden('incoterm') && (
                                                            <div className="so-fg" style={{ order: getFieldOrder('incoterm', 3) }}>
                                                                <label className="so-label">
                                                                    {getFieldProperty('incoterm', { label: 'Incoterm' }).label}
                                                                    {isFieldRequired('incoterm') && <span className="so-star">*</span>}
                                                                </label>
                                                                <input type="text" className="so-input" value={form.incoterm} onChange={e => handleChange("incoterm", e.target.value)} readOnly={isFieldReadOnly('incoterm')} />
                                                            </div>
                                                        )}
                                                    </CustomFormField>
                                                </div>
                                                <CustomFormField fieldname="purchase_taxes_and_charges_template" label="Purchase Taxes and Charges Template" section="taxes_and_charges" customization={purchaseInvoiceCustom} defaultOrder={4} showLabel={false}>
                                                    {!isFieldHidden('purchase_taxes_and_charges_template') && (
                                                        <div className="so-fg" style={{ width: "50%", order: getFieldOrder('purchase_taxes_and_charges_template', 4) }}>
                                                            <label className="so-label">
                                                                {getFieldProperty('purchase_taxes_and_charges_template', { label: 'Purchase Taxes and Charges Template' }).label}
                                                                {isFieldRequired('purchase_taxes_and_charges_template') && <span className="so-star">*</span>}
                                                            </label>
                                                            <SearchableSelect
                                                                options={purchaseTaxesTemplates.map(t => ({ value: t.name || t.title || t.id, label: t.name || t.title || t.id || JSON.stringify(t) }))}
                                                                value={form.purchase_taxes_and_charges_template}
                                                                onChange={(val) => {
                                                                    handleChange("purchase_taxes_and_charges_template", val);
                                                                    fetchAndApplyTaxTemplate(val, purchaseTaxesTemplates, setTaxes);
                                                                }}
                                                                placeholder="Select Template..."
                                                                onCreateNew={() => navigate('/purchase-taxes-templates/new', { state: { returnTo: location.pathname, returnUrl: location.pathname, preservedForm: form, preservedItems: items, preservedTaxes: taxes } })}
                                                                createNewText="+ Create a new Template"
                                                                isReadOnly={isFieldReadOnly('purchase_taxes_and_charges_template')}
                                                            />
                                                        </div>
                                                    )}
                                                </CustomFormField>

                                                <CustomFormField fieldname="taxes" label="Purchase Taxes and Charges Table" section="taxes_and_charges" customization={purchaseInvoiceCustom} defaultOrder={5} showLabel={false}>
                                                    {!isFieldHidden('taxes') && (
                                                        <div className="so-fg" style={{ marginTop: "16px", order: getFieldOrder('taxes', 5) }}>
                                                            <label className="so-label" style={{ textTransform: "none" }}>
                                                                {getFieldProperty('taxes', { label: 'Purchase Taxes and Charges' }).label}
                                                                {isFieldRequired('taxes') && <span className="so-star">*</span>}
                                                            </label>
                                                            <PurchaseTaxTable
                                                                taxes={taxes}
                                                                setTaxes={setTaxes}
                                                                subtotal={form.total || 0}
                                                                totalQuantity={form.total_quantity || 0}
                                                            />
                                                        </div>
                                                    )}
                                                </CustomFormField>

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
                                                {renderCustomFieldsForSection("taxes_and_charges")}
                                            </div>
                                        )}
                                    </div>
                                )}
                                {getCustomSectionsAfter('taxes_and_charges').map(renderCustomSectionTracked)}

                                {/* 7. Totals */}
                                {!isSectionHidden('totals') && (
                                    <div className="clp-section-card" data-section="totals" data-section-key="totals" data-section-label="Totals" style={{ order: getSectionOrder('totals', 7) }}>
                                        <div className="clp-section-header" onClick={() => setIsTotalsOpen(!isTotalsOpen)} style={{ cursor: 'pointer' }}>
                                            <div className="clp-section-header-left">
                                                <span className="clp-section-number-badge">07</span>
                                                <div className="clp-section-title-wrap">
                                                    <span className="clp-section-title">
                                                        {getSectionProperty('totals', { label: 'Totals' }).label}
                                                        {getSectionProperty('totals', {}).mandatory && <span className="so-star">*</span>}
                                                    </span>
                                                </div>
                                            </div>
                                            {isTotalsOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                        </div>
                                        <div className="clp-section-body">
                                        {isTotalsOpen && (
                                            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                                                <div id="slot-section-totals" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                                <div style={{ width: '50%', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                                    <CustomFormField fieldname="grand_total" label="Grand Total" section="totals" customization={purchaseInvoiceCustom} required={true} defaultOrder={1} showLabel={false}>
                                                        {!isFieldHidden('grand_total') && (
                                                            <div className="so-fg" style={{ order: getFieldOrder('grand_total', 1) }}>
                                                                <label className="so-label">
                                                                    {getFieldProperty('grand_total', { label: `Grand Total (${form?.currency || companyCurrency || ''})` }).label}
                                                                    {(isFieldRequired('grand_total') || true) && <span className="so-star">*</span>}
                                                                </label>
                                                                <input type="text" className="so-input" style={{ background: "#f8fafc", borderColor: "transparent" }} readOnly value={form.grand_total} />
                                                            </div>
                                                        )}
                                                    </CustomFormField>
                                                    <CustomFormField fieldname="use_company_default_round_off_cost_center" label="Use Company Default Round Off Cost Center" section="totals" customization={purchaseInvoiceCustom} defaultOrder={2} showLabel={false}>
                                                        {!isFieldHidden('use_company_default_round_off_cost_center') && (
                                                            <div className="checkbox-group" style={{ order: getFieldOrder('use_company_default_round_off_cost_center', 2) }}>
                                                                <input type="checkbox" id="round_off" checked={form.use_company_default_round_off_cost_center} onChange={e => handleChange("use_company_default_round_off_cost_center", e.target.checked)} disabled={isFieldReadOnly('use_company_default_round_off_cost_center')} />
                                                                <label htmlFor="round_off">{getFieldProperty('use_company_default_round_off_cost_center', { label: 'Use Company Default Round Off Cost Center' }).label}</label>
                                                            </div>
                                                        )}
                                                    </CustomFormField>
                                                    <CustomFormField fieldname="total_advance" label="Total Advance" section="totals" customization={purchaseInvoiceCustom} defaultOrder={3} showLabel={false}>
                                                        {!isFieldHidden('total_advance') && (
                                                            <div className="so-fg" style={{ order: getFieldOrder('total_advance', 3) }}>
                                                                <label className="so-label">{getFieldProperty('total_advance', { label: `Total Advance (${form?.currency || companyCurrency || ''})` }).label}</label>
                                                                <input type="text" className="so-input" style={{ background: "#f8fafc", borderColor: "transparent" }} readOnly value={form.total_advance} />
                                                            </div>
                                                        )}
                                                    </CustomFormField>
                                                </div>
                                            </div>
                                        )}
                                        {renderCustomFieldsForSection("totals")}
                                        </div>
                                    </div>
                                )}
                                {getCustomSectionsAfter('totals').map(renderCustomSectionTracked)}

                                {/* 8. Additional Discount */}
                                {!isSectionHidden('additional_discount') && (
                                    <div className="clp-section-card" data-section="additional_discount" data-section-key="additional_discount" data-section-label="Additional Discount" style={{ order: getSectionOrder('additional_discount', 8) }}>
                                        <div className="clp-section-header" onClick={() => setIsAdditionalDiscountOpen(!isAdditionalDiscountOpen)} style={{ cursor: 'pointer' }}>
                                            <div className="clp-section-header-left">
                                                <span className="clp-section-number-badge">08</span>
                                                <div className="clp-section-title-wrap">
                                                    <span className="clp-section-title">
                                                        {getSectionProperty('additional_discount', { label: 'Additional Discount' }).label}
                                                        {getSectionProperty('additional_discount', {}).mandatory && <span className="so-star">*</span>}
                                                    </span>
                                                </div>
                                            </div>
                                            {isAdditionalDiscountOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                        </div>
                                        {isAdditionalDiscountOpen && (
                                            <div className="clp-section-body">
                                            <div className="grid-2">
                                                <div id="slot-section-additional_discount" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                                <CustomFormField fieldname="apply_additional_discount_on" label="Apply Additional Discount On" section="additional_discount" customization={purchaseInvoiceCustom} defaultOrder={1} showLabel={false}>
                                                    {!isFieldHidden('apply_additional_discount_on') && (
                                                        <div className="so-fg" style={{ order: getFieldOrder('apply_additional_discount_on', 1) }}>
                                                            <label className="so-label">
                                                                {getFieldProperty('apply_additional_discount_on', { label: 'Apply Additional Discount On' }).label}
                                                                {isFieldRequired('apply_additional_discount_on') && <span className="so-star">*</span>}
                                                            </label>
                                                            <select className="so-select" value={form.apply_additional_discount_on} onChange={e => handleChange("apply_additional_discount_on", e.target.value)} disabled={isFieldReadOnly('apply_additional_discount_on')}>
                                                                <option>Grand Total</option>
                                                                <option>Net Total</option>
                                                            </select>
                                                        </div>
                                                    )}
                                                </CustomFormField>
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                                    <CustomFormField fieldname="additional_discount_percentage" label="Additional Discount Percentage" section="additional_discount" customization={purchaseInvoiceCustom} defaultOrder={2} showLabel={false}>
                                                        {!isFieldHidden('additional_discount_percentage') && (
                                                            <div className="so-fg" style={{ order: getFieldOrder('additional_discount_percentage', 2) }}>
                                                                <label className="so-label">
                                                                    {getFieldProperty('additional_discount_percentage', { label: 'Additional Discount Percentage' }).label}
                                                                    {isFieldRequired('additional_discount_percentage') && <span className="so-star">*</span>}
                                                                </label>
                                                                <input type="text" className="so-input" value={form.additional_discount_percentage} onChange={e => handleChange("additional_discount_percentage", e.target.value)} readOnly={isFieldReadOnly('additional_discount_percentage')} />
                                                            </div>
                                                        )}
                                                    </CustomFormField>
                                                    <CustomFormField fieldname="additional_discount_amount" label="Additional Discount Amount" section="additional_discount" customization={purchaseInvoiceCustom} defaultOrder={3} showLabel={false}>
                                                        {!isFieldHidden('additional_discount_amount') && (
                                                            <div className="so-fg" style={{ order: getFieldOrder('additional_discount_amount', 3) }}>
                                                                <label className="so-label">
                                                                    {getFieldProperty('additional_discount_amount', { label: `Additional Discount Amount (${form?.currency || companyCurrency || ''})` }).label}
                                                                    {isFieldRequired('additional_discount_amount') && <span className="so-star">*</span>}
                                                                </label>
                                                                <input type="text" className="so-input" value={form.additional_discount_amount} onChange={e => handleChange("additional_discount_amount", e.target.value)} readOnly={isFieldReadOnly('additional_discount_amount')} />
                                                            </div>
                                                        )}
                                                    </CustomFormField>
                                                </div>
                                                {renderCustomFieldsForSection("additional_discount")}
                                            </div>
                                            </div>
                                        )}
                                    </div>
                                )}
                                {getCustomSectionsAfter('additional_discount').map(renderCustomSectionTracked)}

                                {/* Any unanchored custom sections for Details tab */}
                                {getCustomSections()
                                    .filter(sec => !renderedCustomSectionsSet.current.has(sec.key))
                                    .map(renderCustomSectionTracked)}
                            </>
                        </div>

                        <div style={{ display: activeTab === "Payments" ? "flex" : "none", flexDirection: "column", gap: "16px" }}>
                            <>
                                <div className="clp-section-card" data-section-key="advance_payments" data-section-label="Advance Payments">
                                    <div className="clp-section-header" onClick={() => setIsAdvancePaymentsOpen(!isAdvancePaymentsOpen)} style={{ cursor: 'pointer' }}>
                                        <div className="clp-section-header-left">
                                            <span className="clp-section-number-badge">01</span>
                                            <div className="clp-section-title-wrap">
                                                <span className="clp-section-title">Advance Payments</span>
                                            </div>
                                        </div>
                                        {isAdvancePaymentsOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                    </div>
                                    {isAdvancePaymentsOpen && (
                                        <div className="clp-section-body" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                            <div id="slot-section-advance_payments" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                            <div className="checkbox-group">
                                                <input
                                                    type="checkbox"
                                                    id="fifo"
                                                    checked={form.set_advances_and_allocate_fifo}
                                                    onChange={e => handleChange("set_advances_and_allocate_fifo", e.target.checked)}
                                                />
                                                <label htmlFor="fifo">Set Advances and Allocate (FIFO)</label>
                                            </div>
                                            <div>
                                                <button type="button" style={{
                                                    border: '1px solid #cbd5e1', background: '#fff', color: '#475569',
                                                    fontSize: '12.5px', padding: '6px 14px', borderRadius: '4px', cursor: 'pointer', fontWeight: 500
                                                }}>
                                                    Get Advances Paid
                                                </button>
                                            </div>
                                            <AdvanceTable
                                                advances={advances}
                                                setAdvances={setAdvances}
                                            />
                                        </div>
                                    )}
                                </div>

                                <div className="clp-section-card" data-section-key="write_off" data-section-label="Write Off">
                                    <div className="clp-section-header" onClick={() => setIsWriteOffOpen(!isWriteOffOpen)} style={{ cursor: 'pointer' }}>
                                        <div className="clp-section-header-left">
                                            <span className="clp-section-number-badge">02</span>
                                            <div className="clp-section-title-wrap">
                                                <span className="clp-section-title">Write Off</span>
                                            </div>
                                        </div>
                                        {isWriteOffOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                    </div>
                                    {isWriteOffOpen && (
                                        <div className="clp-section-body" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                            <div id="slot-section-write_off" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                            <div className="so-fg" style={{ width: '50%' }}>
                                                <label className="so-label">Write Off Amount (AED)</label>
                                                <input
                                                    type="text"
                                                    className="so-input"
                                                    value={form.write_off_amount}
                                                    onChange={e => handleChange("write_off_amount", e.target.value)}
                                                />
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </>
                        </div>

                        <div style={{ display: activeTab === "Address & Contact" ? "block" : "none" }}>
                            <div className="clp-section-card" data-section-key="address_and_contact" data-section-label="Address & Contact">
                                <div className="clp-section-header">
                                    <div className="clp-section-header-left">
                                        <span className="clp-section-number-badge">01</span>
                                        <div className="clp-section-title-wrap">
                                            <span className="clp-section-title">Address</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="clp-section-body">
                                <div id="slot-section-address_and_contact" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                <div className="section-title-wrapper">
                                    <h3 className="section-title" style={{ fontSize: '13px', marginBottom: '16px', color: '#475569' }}>Dynamic Mapped Office Locations</h3>
                                </div>
                                <GlobalAddressSection addresses={addresses} setAddresses={setAddresses} />
                                </div>
                            </div>
                        </div>

                        <div style={{ display: activeTab === "Terms" ? "block" : "none" }}>
                            <div className="clp-section-card" data-section-key="terms" data-section-label="Terms and Conditions">
                                <div className="clp-section-header">
                                    <div className="clp-section-header-left">
                                        <span className="clp-section-number-badge">01</span>
                                        <div className="clp-section-title-wrap">
                                            <span className="clp-section-title">Terms</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="clp-section-body">
                                <div id="slot-section-terms" className="section-dynamic-slot" style={{ display: 'contents' }}></div>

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
                                            isReadOnly={false}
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
                                        isReadOnly={false}
                                    />
                                </div>

                                <hr className="so-divider" style={{ border: 'none', borderTop: '1px solid #eef2f6', margin: '0 0 28px 0' }} />

                                <TermsandCondition
                                    tcName={form.tc_name}
                                    onTcNameChange={(val) => handleChange('tc_name', val)}
                                    tcDetails={tcDetails}
                                    onTcDetailsChange={setTcDetails}
                                    termsList={termsList}
                                    isReadOnly={false}
                                />
                                </div>
                            </div>
                        </div>

                        <div style={{ display: activeTab === "More Info" ? "block" : "none" }}>
                            <div className="clp-section-card" data-section-key="more_info" data-section-label="More Info">
                                <div className="clp-section-header">
                                    <div className="clp-section-header-left">
                                        <span className="clp-section-number-badge">01</span>
                                        <div className="clp-section-title-wrap">
                                            <span className="clp-section-title">More Info</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="clp-section-body">
                                <div id="slot-section-more_info" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                <div style={{ marginBottom: '24px' }}>
                                    <div style={{ display: "flex", alignItems: "center", cursor: "pointer", marginBottom: "16px" }} onClick={() => setIsStatusOpen(!isStatusOpen)}>
                                        <h3 style={{ fontSize: "16px", fontWeight: "600", color: "#1e293b", margin: 0, flex: 1 }}>Status</h3>
                                        {isStatusOpen ? <ChevronUp size={20} color="#64748b" /> : <ChevronDown size={20} color="#64748b" />}
                                    </div>
                                    {isStatusOpen && (
                                        <div style={{ borderTop: "1px solid #e2e8f0", paddingTop: "16px" }}>
                                            <div className="grid-2">
                                                <CustomFormField fieldname="status" label="Status" section="status" customization={purchaseInvoiceCustom} showLabel={false}>
<div className="so-fg">
                                                    <label className="so-label">Status</label>
                                                    <select className="so-input" value={form.status} onChange={(e) => handleChange("status", e.target.value)}>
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
</CustomFormField>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div style={{ marginBottom: '24px' }}>
                                    <div style={{ display: "flex", alignItems: "center", cursor: "pointer", marginBottom: "16px" }} onClick={() => setIsAccountingOpen(!isAccountingOpen)}>
                                        <h3 style={{ fontSize: "16px", fontWeight: "600", color: "#1e293b", margin: 0, flex: 1 }}> {getDoctypeAlias('Accounting')} Details </h3>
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
                                                        onCreateNew={() => setShowAccountModal(true)}
                                                        createNewText="+ Create a new Account"
                                                    />
                                                </div>
                                                <div className="so-fg">
                                                    <label className="so-label">Is Opening Entry</label>
                                                    <select className="so-input" value={form.is_opening_entry} onChange={(e) => handleChange("is_opening_entry", e.target.value)}>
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
                                        <h3 style={{ fontSize: "16px", fontWeight: "600", color: "#1e293b", margin: 0, flex: 1 }}> {getDoctypeAlias('VAT')} Details </h3>
                                        {isVatDetailsOpen ? <ChevronUp size={20} color="#64748b" /> : <ChevronDown size={20} color="#64748b" />}
                                    </div>
                                    {isVatDetailsOpen && (
                                        <div style={{ borderTop: "1px solid #e2e8f0", paddingTop: "16px" }}>
                                            <div className="grid-2">
                                                <div>
                                                    <div className="so-fg" style={{ marginBottom: '16px' }}>
                                                        <label className="so-label">Permit Number</label>
                                                        <input type="text" className="so-input" value={form.permit_number} onChange={(e) => handleChange("permit_number", e.target.value)} />
                                                    </div>
                                                    <div className="so-fg" style={{ marginBottom: '16px' }}>
                                                        <label className="so-label">Reverse Charge Applicable</label>
                                                        <select className="so-input" value={form.reverse_charge_applicable_vat1} onChange={(e) => handleChange("reverse_charge_applicable_vat1", e.target.value)}>
                                                            <option value="N">N</option>
                                                            <option value="Y">Y</option>
                                                        </select>
                                                    </div>
                                                    <div className="so-fg" style={{ marginBottom: '16px' }}>
                                                        <label className="so-label">Recoverable Standard Rated Expenses (AED)</label>
                                                        <input type="text" className="so-input" value={form.recoverable_standard_rated_expenses} onChange={(e) => handleChange("recoverable_standard_rated_expenses", e.target.value)} />
                                                    </div>
                                                    <div className="so-fg">
                                                        <label className="so-label">Reverse Charge Applicable</label>
                                                        <select className="so-input" value={form.reverse_charge_applicable_vat2} onChange={(e) => handleChange("reverse_charge_applicable_vat2", e.target.value)}>
                                                            <option value="N">N</option>
                                                            <option value="Y">Y</option>
                                                        </select>
                                                    </div>
                                                </div>
                                                <div>
                                                    <div className="so-fg" style={{ marginBottom: '16px' }}>
                                                        <label className="so-label">Print Heading</label>
                                                        <input type="text" className="so-input" value={form.print_heading} onChange={(e) => handleChange("print_heading", e.target.value)} />
                                                    </div>
                                                    <div className="so-fg">
                                                        <label className="so-label">Print Language</label>
                                                        <input type="text" className="so-input" value={form.print_language} onChange={(e) => handleChange("print_language", e.target.value)} />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div style={{ marginBottom: '24px' }}>
                                    <div style={{ display: "flex", alignItems: "center", cursor: "pointer", marginBottom: "16px" }} onClick={() => setIsGstDetailsOpen(!isGstDetailsOpen)}>
                                        <h3 style={{ fontSize: "16px", fontWeight: "600", color: "#1e293b", margin: 0, flex: 1 }}> {getDoctypeAlias('GST')} Details </h3>
                                        {isGstDetailsOpen ? <ChevronUp size={20} color="#64748b" /> : <ChevronDown size={20} color="#64748b" />}
                                    </div>
                                    {isGstDetailsOpen && (
                                        <div style={{ borderTop: "1px solid #e2e8f0", paddingTop: "16px" }}>
                                            <div className="grid-2">
                                                <div>
                                                    <div className="so-fg" style={{ marginBottom: "16px" }}>
                                                        <label className="so-label">GST Category</label>
                                                        <select className="so-input" value={form.gst_category} onChange={(e) => handleChange("gst_category", e.target.value)}>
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
                                                        <select className="so-input" value={form.invoice_copy} onChange={(e) => handleChange("invoice_copy", e.target.value)}>
                                                            <option value="Original for Recipient">Original for Recipient</option>
                                                            <option value="Duplicate for Transporter">Duplicate for Transporter</option>
                                                            <option value="Duplicate for Supplier">Duplicate for Supplier</option>
                                                            <option value="Triplicate for Supplier">Triplicate for Supplier</option>
                                                        </select>
                                                    </div>
                                                    <div className="so-fg" style={{ marginBottom: "16px" }}>
                                                        <label className="so-label">Reverse Charge Applicable</label>
                                                        <select className="so-input" value={form.reverse_charge_applicable} onChange={(e) => handleChange("reverse_charge_applicable", e.target.value)}>
                                                            <option value="N">N</option>
                                                            <option value="Y">Y</option>
                                                        </select>
                                                    </div>
                                                    <div className="so-fg" style={{ marginBottom: "16px" }}>
                                                        <label className="so-label">Invoice Type</label>
                                                        <select className="so-input" value={form.invoice_type} onChange={(e) => handleChange("invoice_type", e.target.value)}>
                                                            <option value="Regular">Regular</option>
                                                            <option value="SEZ">SEZ</option>
                                                            <option value="Export">Export</option>
                                                            <option value="Deemed Export">Deemed Export</option>
                                                        </select>
                                                    </div>
                                                    <div className="so-fg">
                                                        <label className="so-label">E-commerce GSTIN</label>
                                                        <input type="text" className="so-input" value={form.ecommerce_gstin} onChange={(e) => handleChange("ecommerce_gstin", e.target.value)} />
                                                    </div>
                                                </div>
                                                <div>
                                                    <div className="so-fg" style={{ marginBottom: "16px" }}>
                                                        <label className="so-label">Eligibility For ITC</label>
                                                        <select className="so-input" value={form.eligibility_for_itc} onChange={(e) => handleChange("eligibility_for_itc", e.target.value)}>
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
                                                        <input type="text" className="so-input" value={form.availed_itc_integrated_tax} onChange={(e) => handleChange("availed_itc_integrated_tax", e.target.value)} />
                                                    </div>
                                                    <div className="so-fg" style={{ marginBottom: "16px" }}>
                                                        <label className="so-label">Availed ITC Central Tax</label>
                                                        <input type="text" className="so-input" value={form.availed_itc_central_tax} onChange={(e) => handleChange("availed_itc_central_tax", e.target.value)} />
                                                    </div>
                                                    <div className="so-fg" style={{ marginBottom: "16px" }}>
                                                        <label className="so-label">Availed ITC State/UT Tax</label>
                                                        <input type="text" className="so-input" value={form.availed_itc_state_tax} onChange={(e) => handleChange("availed_itc_state_tax", e.target.value)} />
                                                    </div>
                                                    <div className="so-fg">
                                                        <label className="so-label">Availed ITC Cess</label>
                                                        <input type="text" className="so-input" value={form.availed_itc_cess} onChange={(e) => handleChange("availed_itc_cess", e.target.value)} />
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
                                                    <textarea className="so-input" rows="4" style={{ resize: "vertical" }} value={form.instructions} onChange={(e) => handleChange("instructions", e.target.value)} />
                                                </div>
                                                <div className="so-fg">
                                                    <label className="so-label">Remarks</label>
                                                    <textarea className="so-input" rows="4" style={{ resize: "vertical" }} value={form.remarks} onChange={(e) => handleChange("remarks", e.target.value)} />
                                                </div>
                                            </div>
                                            <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "14px", color: "#334155", cursor: "pointer" }}>
                                                <input type="checkbox" checked={form.is_internal_supplier} onChange={(e) => handleChange("is_internal_supplier", e.target.checked)} style={{ width: "16px", height: "16px" }} />
                                                Is Internal Supplier
                                            </label>
                                        </div>
                                    )}
                                </div>
                            </div>
                        
{renderCustomFieldsForSection("more_info")}
</div>
</div>
                    
                        <CustomizeFormModal
                            isOpen={showCustomizeModal}
                            onClose={() => setShowCustomizeModal(false)}
                            doctype="Purchase Invoice"
                            defaultSections={discoveredSections}
                            onSave={() => {
                                if (typeof purchaseInvoiceCustom?.refetchCustomFields === "function") {
                                    purchaseInvoiceCustom.refetchCustomFields();
                                }
                            }}
                        />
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

export default CreatePurchaseInvoice;




