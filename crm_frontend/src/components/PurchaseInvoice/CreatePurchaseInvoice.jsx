import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef, useMemo } from "react";
import { useNavigate, useLocation, useSearchParams } from "react-router-dom";
import { ChevronDown, ChevronUp, Barcode, Settings, MoreVertical } from "lucide-react";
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
import { getShippingRuleLookup as getShippingRules } from "../../services/shippingRuleService";
import { getIncotermLookup as getIncoterms } from "../../services/incotermService";

const CreatePurchaseInvoice = () => {
    const companyCurrency = useCompanyCurrency();
    const navigate = useNavigate();
    const location = useLocation();
    const [searchParams] = useSearchParams();
    const purchaseOrderId = searchParams.get("purchase_order_id") || "";

    const navLinks = ["Details", "Payments", "Address & Contact", "Terms", "More Info"];

    // Collapsible states
    const [isSupplierInvoiceOpen, setIsSupplierInvoiceOpen] = useState(true);
    const [isAccountingOpen, setIsAccountingOpen] = useState(true);
    const [isCurrencyOpen, setIsCurrencyOpen] = useState(true);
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
    const [actionMenuOpen, setActionMenuOpen] = useState(false);
    const actionMenuRef = useRef(null);

    useEffect(() => {
        const handleMenuClickOutside = (e) => {
            if (actionMenuRef.current && !actionMenuRef.current.contains(e.target)) {
                setActionMenuOpen(false);
            }
        };
        document.addEventListener("mousedown", handleMenuClickOutside);
        return () => document.removeEventListener("mousedown", handleMenuClickOutside);
    }, []);

    const handleOpenCustomize = () => {
        setActionMenuOpen(false);
        const formEl = document.getElementById('purchase-invoice-form');
        if (formEl) {
            const discovered = discoverFormLayoutFromDOM(formEl);
            setDiscoveredSections(discovered);
        }
        setShowCustomizeModal(true);
    };

    const isReturningFromSubpage = useMemo(() => {
        const navEntries = window.performance?.getEntriesByType?.("navigation");
        const isReload = navEntries && navEntries.length > 0 && navEntries[0].type === "reload";
        const returning = Boolean(
            sessionStorage.getItem('piReturningFromSubpage') === 'true' ||
            sessionStorage.getItem('piCreateFormState') ||
            sessionStorage.getItem('itemTableCreatedItem') ||
            sessionStorage.getItem('newlyCreatedCostCenter') ||
            sessionStorage.getItem('newlyCreatedPriceList') ||
            sessionStorage.getItem('newlyCreatedTaxCategory') ||
            sessionStorage.getItem('newlyCreatedPurchaseTaxesTemplate') ||
            sessionStorage.getItem('newlyCreatedShippingRule') ||
            sessionStorage.getItem('newlyCreatedIncoterm') ||
            sessionStorage.getItem('newlyCreatedPaymentTermsTemplate') ||
            sessionStorage.getItem('newlyCreatedPaymentTerm') ||
            sessionStorage.getItem('newlyCreatedTerms') ||
            sessionStorage.getItem('newlyCreatedAccount') ||
            (location.state && (
                location.state.preservedForm ||
                location.state.newSupplierValue ||
                location.state.newProject ||
                location.state.newCostCenterValue ||
                location.state.newCostCenter ||
                location.state.newlyCreatedShippingRule ||
                location.state.newlyCreatedIncoterm ||
                location.state.returnTo ||
                location.state.returnUrl
            ))
        );
        if (isReload && !returning) {
            sessionStorage.removeItem('piFormData');
            sessionStorage.removeItem('piItemsData');
            sessionStorage.removeItem('piTaxesData');
            sessionStorage.removeItem('piPaymentScheduleData');
            sessionStorage.removeItem('piAddressesData');
            sessionStorage.removeItem('piAdvancesData');
            sessionStorage.removeItem('piTcDetails');
            sessionStorage.removeItem('piActiveTab');
        }
        return !isReload || returning;
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const [activeTab, setActiveTab] = useState(() => {
        if (isReturningFromSubpage && !location.state?.sourceData) {
            const savedTab = sessionStorage.getItem('piActiveTab');
            if (savedTab && navLinks.includes(savedTab)) return savedTab;
        }
        return "Details";
    });

    const [form, setForm] = useState(() => {
        if (isReturningFromSubpage) {
            const saved = sessionStorage.getItem('piCreateFormState') || sessionStorage.getItem('piFormData');
            if (saved && !location.state?.sourceData) {
                try { return JSON.parse(saved); } catch (e) { }
            }
        }
        return {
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
        };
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
                                {sec.mandatory && <span className="req clp-required-star">*</span>}
                            </span>
                        </div>
                    </div>
                </div>
                <div className="clp-section-body">
                    <div className="pl-grid-2">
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
                                    <div className="pl-field-group clp-form-group">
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
                    wrapperclassName="pl-field-group clp-form-group"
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

    const [items, setItems] = useState(() => {
        if (isReturningFromSubpage && !location.state?.sourceData) {
            const saved = sessionStorage.getItem('piCreateItemsState') || sessionStorage.getItem('piItemsData');
            if (saved) {
                try { return JSON.parse(saved); } catch (e) { }
            }
        }
        return [{ id: Date.now(), item_code: "", qty: 0, uom: "Nos", rate: 0, amount: 0 }];
    });
    const [advances, setAdvances] = useState(() => {
        if (isReturningFromSubpage && !location.state?.sourceData) {
            const saved = sessionStorage.getItem('piAdvancesData');
            if (saved) {
                try { return JSON.parse(saved); } catch (e) { }
            }
        }
        return [];
    });

    // Address mapped states
    const [addresses, setAddresses] = useState(() => {
        if (isReturningFromSubpage && !location.state?.sourceData) {
            const saved = sessionStorage.getItem('piAddressesData');
            if (saved) {
                try { return JSON.parse(saved); } catch (e) { }
            }
        }
        return [];
    });
    const [addressSearchQuery, setAddressSearchQuery] = useState("");
    const [addressOptions, setAddressOptions] = useState([]);
    const [addressLoading, setAddressLoading] = useState(false);
    const [showAddressDropdown, setShowAddressDropdown] = useState(false);
    const [taxes, setTaxes] = useState(() => {
        if (isReturningFromSubpage && !location.state?.sourceData) {
            const saved = sessionStorage.getItem('piCreateTaxesState') || sessionStorage.getItem('piTaxesData');
            if (saved) {
                try { return JSON.parse(saved); } catch (e) { }
            }
        }
        return [{ id: Date.now(), type: "", account_head: "", tax_rate: 0, amount: 0, total: 0 }];
    });

    // Terms mapped states
    const [paymentTermsList, setPaymentTermsList] = useState([]);
    const [paymentTermTemplates, setPaymentTermTemplates] = useState([]);
    const [termsList, setTermsList] = useState([]);
    const [payment_schedule, setPaymentSchedule] = useState(() => {
        if (isReturningFromSubpage && !location.state?.sourceData) {
            const saved = sessionStorage.getItem('piPaymentScheduleData');
            if (saved) {
                try { return JSON.parse(saved); } catch (e) { }
            }
        }
        return [];
    });
    const [tcDetails, setTcDetails] = useState(() => (isReturningFromSubpage ? (sessionStorage.getItem('piTcDetails') || "") : ""));

    useEffect(() => {
        sessionStorage.setItem('piFormData', JSON.stringify(form));
        sessionStorage.setItem('piItemsData', JSON.stringify(items));
        sessionStorage.setItem('piTaxesData', JSON.stringify(taxes));
        sessionStorage.setItem('piPaymentScheduleData', JSON.stringify(payment_schedule));
        sessionStorage.setItem('piAddressesData', JSON.stringify(addresses));
        sessionStorage.setItem('piAdvancesData', JSON.stringify(advances));
        sessionStorage.setItem('piTcDetails', tcDetails || "");
        sessionStorage.setItem('piActiveTab', activeTab);
    }, [form, items, taxes, payment_schedule, addresses, advances, tcDetails, activeTab]);

    const savePiDraftForSubpage = () => {
        sessionStorage.setItem('piReturningFromSubpage', 'true');
        sessionStorage.setItem('piFormData', JSON.stringify(form));
        sessionStorage.setItem('piItemsData', JSON.stringify(items));
        sessionStorage.setItem('piTaxesData', JSON.stringify(taxes));
        sessionStorage.setItem('piPaymentScheduleData', JSON.stringify(payment_schedule));
        sessionStorage.setItem('piAddressesData', JSON.stringify(addresses));
        sessionStorage.setItem('piAdvancesData', JSON.stringify(advances));
        sessionStorage.setItem('piTcDetails', tcDetails || "");
        sessionStorage.setItem('piActiveTab', activeTab);
    };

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
    const [shippingRules, setShippingRules] = useState([]);
    const [incoterms, setIncoterms] = useState([]);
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
                const { items, taxes, payment_schedule, advances, addresses, id, name, series, status, ...sourceForm } = location.state.sourceData;
                const isReturn = sourceForm.is_return;
                updatedForm = {
                    ...updatedForm,
                    ...sourceForm,
                    ...(isReturn ? {
                        is_return: true,
                        return_against: sourceForm.return_against || series || name || sourceForm.original_invoice_id || id || "",
                        original_invoice_id: sourceForm.original_invoice_id || id || series || ""
                    } : {}),
                    ...(sourceForm.isFromPurchaseReceipt || searchParams.get("purchase_receipt_id") ? {
                        isFromPurchaseReceipt: true,
                        purchase_receipt: sourceForm.purchase_receipt || searchParams.get("purchase_receipt_id") || series || name || sourceForm.original_receipt_id || id || "",
                        original_receipt_id: sourceForm.original_receipt_id || id || ""
                    } : {}),
                    ...(location.state.isAmend && series ? { series } : {}),
                    date: location.state.isAmend && sourceForm.date ? sourceForm.date : new Date().toISOString().split("T")[0],
                    posting_time: location.state.isAmend && sourceForm.posting_time ? sourceForm.posting_time : new Date().toLocaleTimeString('en-US', { hour12: false })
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
                if (advances) setAdvances(advances.map(a => ({ ...a, id: a.id || Date.now() + Math.random() })));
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

        const newPriceList = location.state?.newPriceList || sessionStorage.getItem('newlyCreatedPriceList');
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
        sessionStorage.removeItem('piCreateItemsState');
        sessionStorage.removeItem('piCreateTaxesState');
        sessionStorage.removeItem('piReturningFromSubpage');

        const newShippingRule = location.state?.newlyCreatedShippingRule || sessionStorage.getItem('newlyCreatedShippingRule');
        if (newShippingRule) {
            updatedForm.shipping_rule = newShippingRule;
            setShippingRules(prev => {
                const exists = prev.some(r => (r.shipping_rule_label || r.label || r.title || r.name) === newShippingRule);
                return exists ? prev : [...prev, { shipping_rule_label: newShippingRule, label: newShippingRule, name: newShippingRule }];
            });
            processed = true;
            setTimeout(() => sessionStorage.removeItem('newlyCreatedShippingRule'), 400);
        }

        const newIncoterm = location.state?.newlyCreatedIncoterm || sessionStorage.getItem('newlyCreatedIncoterm');
        if (newIncoterm) {
            updatedForm.incoterm = newIncoterm;
            setIncoterms(prev => {
                const exists = prev.some(inc => (inc.code || inc.title || inc.name) === newIncoterm);
                return exists ? prev : [...prev, { code: newIncoterm, title: newIncoterm, name: newIncoterm }];
            });
            processed = true;
            setTimeout(() => sessionStorage.removeItem('newlyCreatedIncoterm'), 400);
        }

        if (processed) {
            setForm(prev => ({ ...prev, ...updatedForm }));
            hasRestoredState.current = true;
        }
    }, [location.state]);


    const buildPaymentScheduleRows = (foundTemplate, netTotal, termsSource = paymentTermsList) => {
        if (!foundTemplate || !Array.isArray(foundTemplate.rows)) return [];
        return foundTemplate.rows.map(row => {
            const portion = parseFloat(row.invoice_portion) || 0;
            const termName = row.payment_term?.term_name || row.payment_term?.name || "";
            const matchedTerm = (termsSource || []).find(t =>
                (row.payment_term_id && String(t.id) === String(row.payment_term_id)) ||
                (row.payment_term?.id && String(t.id) === String(row.payment_term.id)) ||
                (termName && (t.term_name === termName || t.name === termName))
            );
            return {
                id: Date.now() + Math.random(),
                payment_term:
                    termName ||
                    matchedTerm?.term_name ||
                    matchedTerm?.name ||
                    row.payment_term_id ||
                    row.payment_term?.id ||
                    "",
                description: row.description || row.payment_term?.description || matchedTerm?.description || foundTemplate.description || "",
                due_date: "",
                invoice_portion: portion,
                payment_amount: ((netTotal * portion) / 100).toFixed(2)
            };
        });
    };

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

                getShippingRules({ limit: 200 })
                    .then(data => {
                        const list = Array.isArray(data) ? data : (data?.data || data?.items || []);
                        const newRule = location.state?.newlyCreatedShippingRule || sessionStorage.getItem('newlyCreatedShippingRule');
                        if (newRule) {
                            const exists = list.some(r => (r.shipping_rule_label || r.label || r.title || r.name || String(r.id)) === newRule);
                            setShippingRules(exists ? list : [...list, { shipping_rule_label: newRule, label: newRule, name: newRule }]);
                            setForm(prev => ({ ...prev, shipping_rule: newRule }));
                        } else {
                            setShippingRules(list);
                        }
                    })
                    .catch(err => console.error("Error fetching shipping rules:", err));

                getIncoterms({ limit: 200 })
                    .then(data => {
                        const list = Array.isArray(data) ? data : (data?.data || data?.items || []);
                        const newInc = location.state?.newlyCreatedIncoterm || sessionStorage.getItem('newlyCreatedIncoterm');
                        if (newInc) {
                            const exists = list.some(inc => (inc.code || inc.title || inc.name || String(inc.id)) === newInc);
                            setIncoterms(exists ? list : [...list, { code: newInc, title: newInc, name: newInc }]);
                            setForm(prev => ({ ...prev, incoterm: newInc }));
                        } else {
                            setIncoterms(list);
                        }
                    })
                    .catch(err => console.error("Error fetching incoterms:", err));

                Promise.all([
                    fetch(`${API_BASE_URL}/payment-terms`, { method: "GET", headers })
                        .then(res => res.ok ? res.json() : [])
                        .then(data => Array.isArray(data) ? data : (data.data || []))
                        .catch(err => { console.error(err); return []; }),
                    fetch(`${API_BASE_URL}/payment-terms-templates`, { method: "GET", headers })
                        .then(res => res.ok ? res.json() : [])
                        .then(data => Array.isArray(data) ? data : (data.data || []))
                        .catch(err => { console.error(err); return []; })
                ]).then(([termsFetched, templatesFetched]) => {
                    const newTerm = sessionStorage.getItem('newlyCreatedPaymentTerm');
                    const rowIdxStr = sessionStorage.getItem('newlyCreatedPaymentTermRowIndex');
                    let finalTermsList = termsFetched;
                    if (newTerm) {
                        const matched = termsFetched.find(t => (t.term_name || t.name || String(t.id)) === newTerm);
                        finalTermsList = matched ? termsFetched : [...termsFetched, { name: newTerm, term_name: newTerm }];
                        const rowIdx = rowIdxStr !== null ? parseInt(rowIdxStr, 10) : 0;
                        setPaymentSchedule(prev => prev.map((row, idx) => idx === rowIdx ? {
                            ...row,
                            payment_term: newTerm,
                            ...(matched?.description ? { description: matched.description } : {})
                        } : row));
                        sessionStorage.removeItem('newlyCreatedPaymentTerm');
                        sessionStorage.removeItem('newlyCreatedPaymentTermRowIndex');
                    } else {
                        setPaymentSchedule(prev => prev.map(row => {
                            if (!row.description && row.payment_term) {
                                const m = termsFetched.find(t => (t.term_name || t.name || String(t.id)) === String(row.payment_term));
                                if (m?.description) return { ...row, description: m.description };
                            }
                            return row;
                        }));
                    }
                    setPaymentTermsList(prev => mergeData(finalTermsList, prev, p => p.name || p.payment_term_name || p.id));

                    const newTemplate = sessionStorage.getItem('newlyCreatedPaymentTermsTemplate') || location.state?.newPaymentTermsTemplate;
                    let finalTemplatesList = templatesFetched;
                    if (newTemplate) {
                        const foundTemplate = templatesFetched.find(t =>
                            t.template_name === newTemplate || t.name === newTemplate || (t.id && t.id.toString() === newTemplate)
                        );
                        if (!foundTemplate) {
                            finalTemplatesList = [...templatesFetched, { name: newTemplate, template_name: newTemplate }];
                        }
                        setForm(prev => {
                            const updated = { ...prev, payment_terms: newTemplate };
                            if (foundTemplate && foundTemplate.rows) {
                                const netTotal = Number(updated.grand_total || updated.total || 0);
                                setPaymentSchedule(buildPaymentScheduleRows(foundTemplate, netTotal, finalTermsList));
                            }
                            return updated;
                        });
                        sessionStorage.removeItem('newlyCreatedPaymentTermsTemplate');
                    }
                    setPaymentTermTemplates(prev => mergeData(finalTemplatesList, prev, p => p.name || p.template_name || p.id));
                });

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
                    const netTotal = Number(newData.grand_total || newData.total || 0);
                    setPaymentSchedule(buildPaymentScheduleRows(foundTemplate, netTotal, paymentTermsList));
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
            const valRes = validateInvoiceForm({ ...form, items, taxes });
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
                advances: advances,
                tc_details: tcDetails || "",
                total_advance: parseFloat(form.total_advance) || 0,
                additional_discount_percentage: parseFloat(form.additional_discount_percentage) || 0,
                additional_discount_amount: parseFloat(form.additional_discount_amount) || 0,
                write_off_amount: parseFloat(form.write_off_amount) || 0,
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

            const isAmend = Boolean(
                location.state?.isAmend ||
                location.state?.amendedId ||
                location.state?.sourceData?.amended_from
            );
            const existingDocId = location.state?.amendedId || (isAmend ? (location.state?.sourceData?.id || form?.id) : null);

            const endpoint = existingDocId
                ? `${API_BASE_URL}/purchase-invoices/${existingDocId}`
                : `${API_BASE_URL}/purchase-invoices/`;

            const response = await fetch(endpoint, {
                method: existingDocId ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });

            if (response.ok) {
                const data = await response.json();
                const createdId = existingDocId || data.id;
                if (createdId && (form.is_return || location.state?.sourceData?.is_return)) {
                    try {
                        const invoiceKeys = Array.from(new Set([
                            form.original_invoice_id,
                            form.return_against,
                            location.state?.sourceData?.original_invoice_id,
                            location.state?.sourceData?.id,
                            location.state?.sourceData?.series
                        ].filter(Boolean).map(String)));
                        invoiceKeys.forEach(ik => {
                            const dnKey = `pi_linked_debit_notes_${ik}`;
                            const existing = JSON.parse(localStorage.getItem(dnKey) || "[]").map(String);
                            const updated = Array.from(new Set([...existing, String(createdId)]));
                            localStorage.setItem(dnKey, JSON.stringify(updated));
                        });
                        sessionStorage.removeItem("pi_pending_debit_note_link");
                    } catch (e) { }
                }
                const prParam = searchParams.get("purchase_receipt_id") || "";
                if (createdId && !form.is_return && (form.isFromPurchaseReceipt || form.purchase_receipt || form.original_receipt_id || location.state?.sourceData?.isFromPurchaseReceipt || prParam)) {
                    try {
                        const receiptKeys = Array.from(new Set([
                            form.original_receipt_id,
                            form.purchase_receipt,
                            location.state?.sourceData?.original_receipt_id,
                            prParam
                        ].filter(Boolean).map(String)));
                        receiptKeys.forEach(rk => {
                            const prKey = `pr_linked_invoices_${rk}`;
                            const existing = JSON.parse(localStorage.getItem(prKey) || "[]").map(String);
                            const updated = Array.from(new Set([...existing, String(createdId)]));
                            localStorage.setItem(prKey, JSON.stringify(updated));
                        });
                        sessionStorage.removeItem("pr_pending_invoice_link");
                    } catch (e) { }
                }
                sessionStorage.removeItem('piFormData');
                sessionStorage.removeItem('piItemsData');
                sessionStorage.removeItem('piTaxesData');
                sessionStorage.removeItem('piPaymentScheduleData');
                sessionStorage.removeItem('piAddressesData');
                sessionStorage.removeItem('piAdvancesData');
                sessionStorage.removeItem('piTcDetails');
                sessionStorage.removeItem('piActiveTab');
                alert(data.message || "Purchase Invoice saved successfully!");
                navigate(`/purchase-invoices/${existingDocId || data.id || data.series || ''}`);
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
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=DM+Sans:wght@400;500;600;700&display=swap');

  *, *::before, *::after { box-sizing: border-box; }

  /* ================================================================
     THEME TOKENS: LIGHT THEME (DEFAULT) - MATCHING BOM
     ================================================================ */
  .pl-form-shell {
    --pl-bg: #f8fafc;
    --pl-header-bg: #ffffff;
    --pl-header-border: #e2e8f0;
    --pl-card-bg: #ffffff;
    --pl-card-border: #e2e8f0;
    --pl-card-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
    --pl-card-title-color: #0f172a;
    --pl-text: #0f172a;
    --pl-text-muted: #64748b;
    --pl-field-label: #475569;
    --pl-input-bg: #ffffff;
    --pl-input-border: #cbd5e1;
    --pl-input-text: #0f172a;
    --pl-table-wrapper-bg: #ffffff;
    --pl-table-wrapper-border: #e2e8f0;
    --pl-th-bg: #f8fafc;
    --pl-th-color: #475569;
    --pl-th-border: #e2e8f0;
    --pl-td-border: #f1f5f9;
    --pl-td-color: #334155;
    --pl-td-hover: #f8fafc;
    --pl-table-input-bg: #ffffff;
    --pl-table-input-border: #cbd5e1;
    --pl-table-input-text: #0f172a;
    --pl-btn-secondary-bg: #ffffff;
    --pl-btn-secondary-border: #cbd5e1;
    --pl-btn-secondary-text: #334155;
    --pl-btn-secondary-hover-bg: #f1f5f9;
    --pl-back-bg: #ffffff;
    --pl-back-border: #cbd5e1;
    --pl-back-label: #0f172a;
    --pl-checkbox-title: #0f172a;
    --pl-checkbox-desc: #64748b;
    --pl-scrollbar-thumb: #cbd5e1;
    --clp-bg: #f8fafc;
    --clp-card-bg: #ffffff;
    --clp-card-header-bg: #ffffff;
    --clp-border: #e2e8f0;
    --clp-border-subtle: #f1f5f9;
    --clp-input-bg: #ffffff;
    --clp-input-border: #cbd5e1;
    --clp-input-hover: #94a3b8;
    --clp-text-primary: #0f172a;
    --clp-text-secondary: #475569;
    --clp-text-muted: #64748b;
    --clp-primary: #2563eb;
    --clp-primary-tint: #eff6ff;

    background: var(--pl-bg);
    min-height: calc(100vh - 72px);
    display: flex;
    flex-direction: column;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    color: var(--pl-text);
    font-size: 13.5px;
  }

  /* ================================================================
     THEME TOKENS: DARK THEME (APPLIED WHEN [data-theme="dark"]) - MATCHING BOM
     ================================================================ */
  html[data-theme="dark"] .pl-form-shell,
  [data-theme="dark"] .pl-form-shell {
    color-scheme: dark;
    --pl-bg: #0b0f19;
    --pl-header-bg: #111726;
    --pl-header-border: #1e293b;
    --pl-card-bg: #111726;
    --pl-card-border: #1e293b;
    --pl-card-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
    --pl-card-title-color: #ffffff;
    --pl-text: #f1f5f9;
    --pl-text-muted: #94a3b8;
    --pl-field-label: #94a3b8;
    --pl-input-bg: #0b0e17;
    --pl-input-border: #263445;
    --pl-input-text: #ffffff;
    --pl-table-wrapper-bg: #0b0e17;
    --pl-table-wrapper-border: #1e293b;
    --pl-th-bg: #151d30;
    --pl-th-color: #94a3b8;
    --pl-th-border: #1e293b;
    --pl-td-border: #172033;
    --pl-td-color: #cbd5e1;
    --pl-td-hover: #151e33;
    --pl-table-input-bg: #111726;
    --pl-table-input-border: #263445;
    --pl-table-input-text: #ffffff;
    --pl-btn-secondary-bg: #151d30;
    --pl-btn-secondary-border: #263445;
    --pl-btn-secondary-text: #cbd5e1;
    --pl-btn-secondary-hover-bg: #1c2744;
    --pl-back-bg: #151d30;
    --pl-back-border: #263445;
    --pl-back-label: #cbd5e1;
    --pl-checkbox-title: #e2e8f0;
    --pl-checkbox-desc: #64748b;
    --pl-scrollbar-thumb: #334155;
    --clp-bg: #0b0f19;
    --clp-card-bg: #111726;
    --clp-card-header-bg: #111726;
    --clp-border: #1e293b;
    --clp-border-subtle: #1e293b;
    --clp-input-bg: #0b0e17;
    --clp-input-border: #263445;
    --clp-input-hover: #3e546e;
    --clp-text-primary: #f1f5f9;
    --clp-text-secondary: #94a3b8;
    --clp-text-muted: #64748b;
    --clp-primary: #00A878;
    --clp-primary-tint: rgba(0, 168, 120, 0.15);
  }

  /* Header */
  .clp-header, .pl-header {
    height: 48px;
    min-height: 48px;
    background: #ffffff;
    border-bottom: 1px solid #e2e8f0;
    padding: 0 24px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
    z-index: 40;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.02);
    width: 100%;
    box-sizing: border-box;
  }
  html[data-theme="dark"] .clp-header,
  [data-theme="dark"] .clp-header,
  html[data-theme="dark"] .pl-header,
  [data-theme="dark"] .pl-header {
    background: #0D141D;
    border-color: #263445;
  }

  .clp-header-left, .pl-header-left {
    display: flex;
    align-items: center;
    gap: 16px;
    min-width: 0;
    flex: 1 1 auto;
  }

  /* Back Button (Matching BOM / PickList) */
  .uiverse-back-btn {
    position: relative;
    height: 28px;
    width: 88px;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 7px;
    display: inline-flex;
    align-items: center;
    justify-content: flex-end;
    padding-right: 9px;
    cursor: pointer;
    outline: none;
    overflow: hidden;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
    transition: border-color 0.3s ease, box-shadow 0.3s ease;
    flex-shrink: 0;
    box-sizing: border-box;
  }
  .uiverse-back-btn:hover {
    border-color: #2563eb;
    box-shadow: 0 2px 8px rgba(37, 99, 235, 0.2);
  }
  .uiverse-back-btn .green-box,
  .uiverse-back-btn .back-arrow-box {
    position: absolute;
    left: 2.5px;
    top: 2.5px;
    height: 21px;
    width: 21px;
    background: #2563eb;
    border-radius: 5px;
    display: flex;
    align-items: center;
    justify-content: flex-start;
    padding-left: 4.5px;
    transition: width 0.35s cubic-bezier(0.4, 0, 0.2, 1), background 0.3s ease;
    z-index: 10;
    box-sizing: border-box;
  }
  .uiverse-back-btn:hover .green-box,
  .uiverse-back-btn:hover .back-arrow-box {
    width: calc(100% - 5px);
    background: #2563eb;
  }
  .uiverse-back-btn .back-arrow-icon {
    width: 11px;
    height: 11px;
    fill: #ffffff;
    stroke: none;
    flex-shrink: 0;
  }
  .uiverse-back-btn .btn-label {
    font-size: 11px;
    font-weight: 600;
    color: #1e293b;
    z-index: 11;
    transition: color 0.3s ease;
    user-select: none;
    position: relative;
    pointer-events: none;
    padding-left: 18px;
    font-family: 'DM Sans', sans-serif;
  }
  .uiverse-back-btn:hover .btn-label {
    color: #ffffff;
  }
  html[data-theme="dark"] .uiverse-back-btn,
  [data-theme="dark"] .uiverse-back-btn {
    background: #111A24;
    border-color: #263445;
  }
  html[data-theme="dark"] .uiverse-back-btn:hover,
  [data-theme="dark"] .uiverse-back-btn:hover {
    border-color: #00A878;
    box-shadow: 0 2px 8px rgba(0, 168, 120, 0.25);
  }
  html[data-theme="dark"] .uiverse-back-btn .green-box,
  [data-theme="dark"] .uiverse-back-btn .green-box,
  html[data-theme="dark"] .uiverse-back-btn .back-arrow-box,
  [data-theme="dark"] .uiverse-back-btn .back-arrow-box {
    background: #00A878;
  }
  html[data-theme="dark"] .uiverse-back-btn:hover .green-box,
  [data-theme="dark"] .uiverse-back-btn:hover .green-box,
  html[data-theme="dark"] .uiverse-back-btn:hover .back-arrow-box,
  [data-theme="dark"] .uiverse-back-btn:hover .back-arrow-box {
    background: #00A878;
  }
  html[data-theme="dark"] .uiverse-back-btn .btn-label,
  [data-theme="dark"] .uiverse-back-btn .btn-label {
    color: #CBD5E1;
  }
  html[data-theme="dark"] .uiverse-back-btn:hover .btn-label,
  [data-theme="dark"] .uiverse-back-btn:hover .btn-label {
    color: #ffffff;
  }

  .clp-title-row, .pl-title-row {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
    flex: 1 1 auto;
  }
  .clp-title, .pl-title {
    font-size: 14.5px !important;
    font-weight: 700 !important;
    color: var(--pl-text, #0f172a) !important;
    letter-spacing: -0.01em !important;
    margin: 0 !important;
    white-space: nowrap !important;
    overflow: hidden !important;
    text-overflow: ellipsis !important;
    font-family: 'DM Sans', sans-serif !important;
  }
  html[data-theme="dark"] .clp-title,
  [data-theme="dark"] .clp-title,
  html[data-theme="dark"] .pl-title,
  [data-theme="dark"] .pl-title {
    color: #ffffff !important;
  }

  .clp-status-pill, .pl-status-pill {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 2px 9px;
    border-radius: 6px;
    font-family: var(--clp-font-family, inherit);
    font-size: 10.5px;
    font-weight: 600;
    background: var(--clp-btn-ghost-bg, #f1f5f9);
    color: var(--clp-text-secondary, #475569);
    border: 1px solid var(--clp-border, #e2e8f0);
    flex-shrink: 0;
  }
  .clp-status-dot, .pl-status-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #f59e0b;
    flex-shrink: 0;
  }
  html[data-theme="dark"] .clp-status-pill,
  [data-theme="dark"] .clp-status-pill,
  html[data-theme="dark"] .pl-status-pill,
  [data-theme="dark"] .pl-status-pill {
    background: #1e293b;
    border-color: #334155;
    color: #94a3b8;
  }

  .clp-header-actions, .pl-header-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
    margin-left: auto !important;
  }

  /* 3D Primary Button (Exact from BOM / PickList) */
  .primary-btn-3d {
    all: unset;
    cursor: pointer;
    position: relative;
    border-radius: 6px;
    background-color: rgba(0, 0, 0, 0.5);
    box-shadow: -0.1em -0.1em 0.1em -0.05em rgba(5, 5, 5, 0.18), 0.025em 0.025em 0.05em 0 rgba(5, 5, 5, 0.08);
    display: inline-block;
    flex-shrink: 0 !important;
    white-space: nowrap !important;
  }
  .primary-btn-3d::after {
    content: "";
    position: absolute;
    z-index: 0;
    width: calc(100% + 0.3em);
    height: calc(100% + 0.3em);
    top: -0.15em;
    left: -0.15em;
    border-radius: inherit;
    background: linear-gradient(-135deg, rgba(5, 5, 5, 0.5), transparent 20%, transparent 100%);
    filter: blur(0.0125em);
    opacity: 0.15;
    mix-blend-mode: multiply;
  }
  .primary-btn-3d .button-outer {
    position: relative;
    z-index: 1;
    border-radius: inherit;
    transition: box-shadow 300ms ease;
    box-shadow: 0 0.04em 0.04em -0.01em rgba(5, 5, 5, 0.7), 0 0.01em 0.01em -0.01em rgba(5, 5, 5, 0.35), 0.1em 0.2em 0.08em -0.01em rgba(5, 5, 5, 0.18);
  }
  .primary-btn-3d:hover .button-outer {
    box-shadow: 0 0 0 0 rgba(5, 5, 5, 1), 0 0 0 0 rgba(5, 5, 5, 0.5), 0 0 0 0 rgba(5, 5, 5, 0.25);
  }
  .primary-btn-3d .button-inner {
    position: relative;
    z-index: 1;
    border-radius: inherit;
    padding: 0 11px !important;
    height: 27px !important;
    min-height: 27px !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    box-sizing: border-box !important;
    white-space: nowrap !important;
    background-image: linear-gradient(135deg, #1e293b, #0f172a);
    border: 1px solid rgba(255, 255, 255, 0.15);
    transition: box-shadow 300ms ease, clip-path 250ms ease, background-image 250ms ease, transform 250ms ease;
    overflow: clip;
    clip-path: inset(0 0 0 0 round 6px);
  }
  .primary-btn-3d:hover .button-inner {
    clip-path: inset(clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) round 6px);
  }
  .primary-btn-3d .button-inner span {
    position: relative;
    z-index: 4;
    font-family: "Inter", sans-serif;
    letter-spacing: -0.01em;
    font-weight: 600;
    font-size: 11px;
    color: #ffffff;
    display: flex;
    align-items: center;
    gap: 5px;
    white-space: nowrap !important;
    text-shadow: rgba(0, 0, 0, 0.5) 0 1px 2px;
  }

  .clp-save-btn-compact .button-inner {
    height: 27px !important;
    min-height: 27px !important;
    padding: 0 11px !important;
  }
  .clp-save-btn-compact .button-inner span {
    font-size: 11px !important;
    gap: 5px !important;
    font-weight: 600 !important;
  }

  /* Blue 3D in Light Mode */
  html[data-theme="light"] .clp-save-btn-compact,
  [data-theme="light"] .clp-save-btn-compact,
  :root:not([data-theme="dark"]) .clp-save-btn-compact {
    background-color: rgba(37, 99, 235, 0.25) !important;
    box-shadow: -0.08em -0.08em 0.08em -0.04em rgba(37, 99, 235, 0.2), 0.025em 0.025em 0.05em 0 rgba(15, 23, 42, 0.12) !important;
  }
  html[data-theme="light"] .clp-save-btn-compact .button-outer,
  [data-theme="light"] .clp-save-btn-compact .button-outer,
  :root:not([data-theme="dark"]) .clp-save-btn-compact .button-outer {
    box-shadow: 0 0.03em 0.03em -0.01em rgba(30, 58, 138, 0.35), 0 0.01em 0.01em -0.01em rgba(30, 58, 138, 0.25), 0.08em 0.15em 0.08em -0.01em rgba(37, 99, 235, 0.15) !important;
  }
  html[data-theme="light"] .clp-save-btn-compact:hover .button-outer,
  [data-theme="light"] .clp-save-btn-compact:hover .button-outer,
  :root:not([data-theme="dark"]) .clp-save-btn-compact:hover .button-outer {
    box-shadow: 0 0 0 0 rgba(30, 58, 138, 0.6), 0 0 0 0 rgba(30, 58, 138, 0.4), 0 0 0 0 rgba(37, 99, 235, 0.25) !important;
  }
  html[data-theme="light"] .clp-save-btn-compact .button-inner,
  [data-theme="light"] .clp-save-btn-compact .button-inner,
  :root:not([data-theme="dark"]) .clp-save-btn-compact .button-inner {
    height: 27px !important;
    min-height: 27px !important;
    padding: 0 11px !important;
    background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%) !important;
    border: 1px solid rgba(255, 255, 255, 0.45) !important;
    box-shadow: 0 1px 4px rgba(37, 99, 235, 0.22), inset 0 1px 1px rgba(255, 255, 255, 0.5), inset 0 -1px 1px rgba(15, 23, 42, 0.18) !important;
  }
  html[data-theme="light"] .clp-save-btn-compact .button-inner span,
  [data-theme="light"] .clp-save-btn-compact .button-inner span,
  :root:not([data-theme="dark"]) .clp-save-btn-compact .button-inner span {
    font-size: 11px !important;
    gap: 5px !important;
    color: #ffffff !important;
    text-shadow: 0 1px 2px rgba(15, 23, 42, 0.45) !important;
    font-weight: 600 !important;
  }

  /* ================================================================
     HORIZONTAL TABS / STEPPER BAR (From BOM Create Page)
     ================================================================ */
  .clp-stepper-bar {
    width: 100%;
    background: transparent;
    padding: 4px 0 16px 0 !important;
    border-bottom: none;
    display: flex;
    align-items: center;
    justify-content: flex-start;
    gap: 10px;
    position: relative;
    box-sizing: border-box;
    overflow-x: auto !important;
    overflow-y: hidden !important;
    -webkit-overflow-scrolling: touch !important;
    scrollbar-width: none !important;
    flex-shrink: 0;
  }
  .clp-stepper-bar::-webkit-scrollbar { display: none !important; }
  .clp-step-item {
    flex: 1 0 auto !important;
    min-width: max-content !important;
    height: 38px !important;
    min-height: 38px !important;
    max-height: 38px !important;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    gap: 8px !important;
    padding: 0 16px !important;
    border-radius: 9px;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    cursor: pointer;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
    box-sizing: border-box !important;
    transform: none !important;
    transition: all 0.15s ease;
    white-space: nowrap !important;
  }
  .clp-step-item:not(.active):hover {
    background: #f8fafc !important;
    border-color: #cbd5e1 !important;
  }
  .clp-step-item.active {
    background: #eff6ff !important;
    border: 1px solid #93c5fd !important;
    box-shadow: 0 2px 6px rgba(37, 99, 235, 0.15) !important;
  }
  .clp-step-badge {
    width: 20px !important;
    height: 20px !important;
    border-radius: 50% !important;
    background: #f1f5f9;
    color: #64748b;
    font-size: 10.5px !important;
    font-weight: 700 !important;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    font-family: 'DM Sans', sans-serif !important;
    flex-shrink: 0 !important;
  }
  .clp-step-item.active .clp-step-badge {
    background: #2563eb !important;
    color: #ffffff !important;
  }
  .clp-step-info {
    min-width: max-content !important;
    overflow: visible !important;
    display: inline-flex !important;
    flex-direction: row !important;
    align-items: center !important;
  }
  .clp-step-title {
    display: inline-block !important;
    font-size: 12.5px !important;
    font-weight: 600 !important;
    color: #0f172a;
    font-family: 'DM Sans', sans-serif !important;
    white-space: nowrap !important;
    overflow: visible !important;
    text-overflow: clip !important;
  }
  .clp-step-item.active .clp-step-title {
    color: #1d4ed8 !important;
    font-weight: 700;
  }

  /* Stepper Bar in Dark Mode */
  html[data-theme="dark"] .clp-step-item,
  [data-theme="dark"] .clp-step-item {
    background: #111726;
    border-color: #1e293b;
    box-shadow: 0 1px 3px rgba(0,0,0,0.2);
  }
  html[data-theme="dark"] .clp-step-item:not(.active):hover,
  [data-theme="dark"] .clp-step-item:not(.active):hover {
    background: #151d30 !important;
    border-color: #263445 !important;
  }
  html[data-theme="dark"] .clp-step-item:not(.active):hover .clp-step-title,
  [data-theme="dark"] .clp-step-item:not(.active):hover .clp-step-title {
    color: #f1f5f9 !important;
  }
  html[data-theme="dark"] .clp-step-item:not(.active):hover .clp-step-badge,
  [data-theme="dark"] .clp-step-item:not(.active):hover .clp-step-badge {
    background: #1e293b !important;
    color: #94a3b8 !important;
  }
  html[data-theme="dark"] .clp-step-item.active,
  [data-theme="dark"] .clp-step-item.active {
    background: rgba(0, 168, 120, 0.15) !important;
    border: 1px solid #00A878 !important;
    box-shadow: 0 2px 8px rgba(0, 168, 120, 0.25) !important;
  }
  html[data-theme="dark"] .clp-step-badge,
  [data-theme="dark"] .clp-step-badge {
    background: #1e293b;
    color: #94a3b8;
  }
  html[data-theme="dark"] .clp-step-item.active .clp-step-badge,
  [data-theme="dark"] .clp-step-item.active .clp-step-badge {
    background: #00A878 !important;
    color: #ffffff !important;
  }
  html[data-theme="dark"] .clp-step-title,
  [data-theme="dark"] .clp-step-title {
    color: #f1f5f9;
  }
  html[data-theme="dark"] .clp-step-item.active .clp-step-title,
  [data-theme="dark"] .clp-step-item.active .clp-step-title {
    color: #34D399 !important;
    font-weight: 700;
  }

  /* Form Body & Unified Container */
  .pl-body {
    flex: 1;
    overflow-y: auto;
    padding: 20px 24px 40px;
    display: flex;
    flex-direction: column;
    gap: 16px;
    width: 100%;
    max-width: 100%;
    margin: 0;
    box-sizing: border-box;
  }
  .pl-body::-webkit-scrollbar { width: 6px; }
  .pl-body::-webkit-scrollbar-thumb { background: var(--pl-scrollbar-thumb); border-radius: 3px; }

  .pl-form-container {
    background: var(--pl-card-bg);
    border: 1px solid var(--pl-card-border);
    border-radius: 12px;
    padding: 24px 28px;
    box-shadow: var(--pl-card-shadow);
    box-sizing: border-box;
    width: 100%;
    max-width: 100%;
  }

  /* Reset any nested so-card container to avoid double borders/padding */
  .pl-form-container .so-card,
  .clp-section-card .so-card {
    background: transparent !important;
    border: none !important;
    border-radius: 0 !important;
    padding: 0 !important;
    box-shadow: none !important;
    margin-bottom: 0 !important;
  }
  .pl-form-container .so-card-header,
  .clp-section-card .so-card-header {
    display: none !important;
  }

  /* ================================================================
     SECTION CARDS & GRID LAYOUT (MATCHING TERRITORY CREATE PAGE)
     ================================================================ */
  .clp-form-column {
    width: 100%;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 14px;
    box-sizing: border-box;
  }

  .pl-form-shell .clp-section-card {
    background: var(--pl-card-bg);
    border: 1px solid var(--pl-card-border);
    border-radius: 10px;
    box-shadow: var(--pl-card-shadow);
    transition: border-color 0.2s ease, box-shadow 0.2s ease;
    overflow: visible;
    width: 100%;
    box-sizing: border-box;
  }
  .pl-form-shell .clp-section-card:hover {
    border-color: var(--clp-input-hover);
  }

  .pl-form-shell .clp-section-header {
    padding: 10px 18px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    cursor: default;
    user-select: none;
    border-bottom: 1px solid var(--clp-border-subtle);
    background: var(--clp-card-header-bg);
    border-radius: 9px 9px 0 0;
  }

  .clp-section-header-left {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
  }

  .clp-section-title-wrap {
    display: flex;
    flex-direction: column;
    gap: 1px;
    min-width: 0;
  }

  .clp-section-title {
    font-size: 13px !important;
    font-weight: 700 !important;
    color: var(--pl-card-title-color) !important;
    letter-spacing: -0.01em !important;
    margin: 0 !important;
    display: flex !important;
    align-items: center !important;
    gap: 7px !important;
    word-break: break-word;
    font-family: 'DM Sans', sans-serif !important;
  }

  .clp-section-desc {
    font-size: 11px;
    color: var(--pl-text-muted);
    margin: 0;
    word-break: break-word;
  }

  .clp-section-body {
    padding: 14px 18px;
    box-sizing: border-box;
    width: 100%;
  }

  /* ================================================================
     HEADINGS & SECTION STYLES (MATCHING BOM EXACTLY)
     ================================================================ */
  .pl-section-title {
    font-size: 13px !important;
    font-weight: 700 !important;
    color: var(--pl-card-title-color) !important;
    margin-bottom: 12px !important;
    display: flex !important;
    align-items: center !important;
    gap: 8px !important;
    font-family: 'DM Sans', sans-serif !important;
    letter-spacing: normal !important;
    text-transform: none !important;
  }

  .clp-section-number-badge {
    width: 22px !important;
    height: 22px !important;
    border-radius: 5px !important;
    background: #eff6ff !important;
    color: #2563eb !important;
    font-size: 10.5px !important;
    font-weight: 700 !important;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    border: 1px solid rgba(37, 99, 235, 0.25) !important;
    flex-shrink: 0 !important;
    font-family: 'DM Sans', sans-serif !important;
  }
  html[data-theme="dark"] .clp-section-number-badge,
  [data-theme="dark"] .clp-section-number-badge {
    background: rgba(0, 168, 120, 0.15) !important;
    color: #00A878 !important;
    border: 1px solid rgba(0, 168, 120, 0.25) !important;
  }

  .pl-section-divider {
    border-top: 1px solid var(--pl-card-border);
    margin: 18px 0;
  }

  .pl-grid-2,
  .clp-grid-2:not([data-custom-grid-override="true"]) {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
    column-gap: 24px;
    row-gap: 14px;
    width: 100%;
    min-width: 0;
    box-sizing: border-box;
  }

  .pl-col {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .pl-field-group,
  .clp-form-group {
    display: flex;
    flex-direction: column;
    gap: 5px;
    width: 100%;
    min-width: 0;
  }
  .pl-field-label, .so-label, .clp-label {
    display: flex !important;
    align-items: center !important;
    justify-content: flex-start !important;
    gap: 3px !important;
    font-size: 11.5px !important;
    font-weight: 600 !important;
    color: var(--pl-field-label) !important;
    font-family: inherit !important;
    text-transform: none !important;
    letter-spacing: normal !important;
    margin-bottom: 0 !important;
  }
  .pl-field-label .req, .so-label .so-star, .clp-required-star {
    color: #ef4444 !important;
    margin-left: 2px !important;
    font-weight: 600 !important;
  }

  /* ================================================================
     INPUT FIELDS & SELECTS (MATCHING BOM EXACTLY)
     ================================================================ */
  .pl-input, .pl-select, .so-input, .so-select, .pl-form-shell .clp-input, .pl-form-shell .clp-select {
    height: 32px !important;
    background: var(--pl-input-bg) !important;
    border: 1px solid var(--pl-input-border) !important;
    border-radius: 7px !important;
    padding: 0 10px !important;
    color: var(--pl-input-text) !important;
    font-size: 12px !important;
    outline: none !important;
    transition: border-color 0.2s, box-shadow 0.2s !important;
    width: 100% !important;
    box-sizing: border-box !important;
    font-family: inherit !important;
  }
  .pl-input:focus, .pl-input.dropdown-open, .pl-select:focus, .so-input:focus, .so-select:focus, .pl-form-shell .clp-input:focus, .pl-form-shell .clp-select:focus {
    border-color: #3b82f6 !important;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15) !important;
  }
  html[data-theme="dark"] .pl-input:focus,
  [data-theme="dark"] .pl-input:focus,
  html[data-theme="dark"] .pl-input.dropdown-open,
  [data-theme="dark"] .pl-input.dropdown-open,
  html[data-theme="dark"] .pl-select:focus,
  [data-theme="dark"] .pl-select:focus,
  html[data-theme="dark"] .so-input:focus,
  [data-theme="dark"] .so-input:focus,
  html[data-theme="dark"] .so-select:focus,
  [data-theme="dark"] .so-select:focus,
  html[data-theme="dark"] .clp-input:focus,
  [data-theme="dark"] .clp-input:focus,
  html[data-theme="dark"] .clp-select:focus,
  [data-theme="dark"] .clp-select:focus {
    border-color: #00A878 !important;
    box-shadow: 0 0 0 3px rgba(0, 168, 120, 0.25) !important;
  }
  .pl-input:disabled, .pl-input[readonly], .so-input:disabled, .so-input[readonly], .pl-form-shell .clp-input:disabled, .pl-form-shell .clp-input[readonly] {
    background: #f8fafc !important;
    color: #475569 !important;
    cursor: not-allowed !important;
    border-color: #e2e8f0 !important;
  }
  html[data-theme="dark"] .pl-input:disabled,
  html[data-theme="dark"] .pl-input[readonly],
  html[data-theme="dark"] .so-input:disabled,
  html[data-theme="dark"] .so-input[readonly],
  html[data-theme="dark"] .clp-input:disabled,
  html[data-theme="dark"] .clp-input[readonly],
  [data-theme="dark"] .pl-input:disabled,
  [data-theme="dark"] .pl-input[readonly],
  [data-theme="dark"] .so-input:disabled,
  [data-theme="dark"] .so-input[readonly],
  [data-theme="dark"] .clp-input:disabled,
  [data-theme="dark"] .clp-input[readonly] {
    background: #0b0e17 !important;
    color: #94a3b8 !important;
    border-color: #1e293b !important;
  }
  .pl-input[type="date"] {
    position: relative;
    cursor: pointer;
  }
  .pl-input[type="date"]::-webkit-calendar-picker-indicator {
    display: block !important;
    -webkit-appearance: auto !important;
    opacity: 0.8 !important;
    cursor: pointer;
    font-size: 14px;
    padding: 0;
    margin-right: -2px;
  }
  html[data-theme="dark"] .pl-input[type="date"],
  [data-theme="dark"] .pl-input[type="date"] {
    color-scheme: dark !important;
  }
  html[data-theme="dark"] .pl-input[type="date"]::-webkit-calendar-picker-indicator,
  [data-theme="dark"] .pl-input[type="date"]::-webkit-calendar-picker-indicator {
    filter: invert(1) brightness(1.2) !important;
  }

  .pl-select option, .so-select option { background: var(--pl-input-bg); color: var(--pl-input-text); }

  .pl-checkbox-group {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .pl-checkbox-label {
    display: flex;
    align-items: center;
    gap: 7px;
    cursor: pointer;
    font-size: 12px !important;
    font-weight: 600 !important;
    color: var(--pl-checkbox-title) !important;
    user-select: none;
    font-family: inherit;
  }
  .pl-checkbox,
  .pl-form-shell input[type="checkbox"],
  .so-table input[type="checkbox"] {
    width: 14px !important;
    height: 14px !important;
    cursor: pointer;
    accent-color: #2563eb !important;
    border-radius: 4px;
    margin: 0;
    flex-shrink: 0;
  }
  .pl-form-shell input[type="number"] {
    text-align: right;
  }
  .pl-form-shell .checkbox-group {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 6px;
  }
  .pl-form-shell .checkbox-group input[type="checkbox"] {
    appearance: none !important;
    -webkit-appearance: none !important;
    position: relative;
    width: 38px !important;
    height: 20px !important;
    border-radius: 6px !important;
    background: #e2e8f0 !important;
    border: 1.2px solid #cbd5e1 !important;
    box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.05);
    cursor: pointer;
    transition: background 0.22s ease, border-color 0.22s ease, box-shadow 0.22s ease;
    flex-shrink: 0;
    margin: 0;
  }
  .pl-form-shell .checkbox-group input[type="checkbox"]::before {
    content: "×";
    position: absolute;
    right: 5px;
    top: 50%;
    transform: translateY(-50%);
    font-size: 11px;
    font-weight: 700;
    color: #475569;
    line-height: 1;
  }
  .pl-form-shell .checkbox-group input[type="checkbox"]::after {
    content: "|||";
    position: absolute;
    left: 1.5px;
    top: 1px;
    width: 16px;
    height: 16px;
    border-radius: 4.5px;
    background: #ffffff;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.18), 0 0.5px 1px rgba(0, 0, 0, 0.08);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 7px;
    letter-spacing: 0.5px;
    color: #cbd5e1;
    font-weight: 700;
    transition: transform 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  }
  .pl-form-shell .checkbox-group input[type="checkbox"]:checked {
    background: #16a34a !important;
    border-color: #15803d !important;
    box-shadow: 0 1.5px 5px rgba(22, 163, 74, 0.28);
  }
  .pl-form-shell .checkbox-group input[type="checkbox"]:checked::before {
    content: "✓";
    left: 5px;
    right: auto;
    color: #ffffff;
    font-size: 11px;
  }
  .pl-form-shell .checkbox-group input[type="checkbox"]:checked::after {
    transform: translateX(17.5px);
  }
  .pl-form-shell .checkbox-group input[type="checkbox"]:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
  .pl-form-shell .checkbox-group label {
    font-size: 12px !important;
    font-weight: 500;
    color: var(--pl-checkbox-title) !important;
    cursor: pointer;
    margin: 0;
    user-select: none;
    line-height: 1.3;
  }
  html[data-theme="dark"] .pl-form-shell .checkbox-group input[type="checkbox"],
  [data-theme="dark"] .pl-form-shell .checkbox-group input[type="checkbox"] {
    background: #1E293B !important;
    border-color: #334155 !important;
    box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.3);
  }
  html[data-theme="dark"] .pl-form-shell .checkbox-group input[type="checkbox"]::before,
  [data-theme="dark"] .pl-form-shell .checkbox-group input[type="checkbox"]::before {
    color: #94A3B8;
  }
  html[data-theme="dark"] .pl-form-shell .checkbox-group input[type="checkbox"]::after,
  [data-theme="dark"] .pl-form-shell .checkbox-group input[type="checkbox"]::after {
    background: #F8FAFC;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.5);
    color: #94A3B8;
  }
  html[data-theme="dark"] .pl-form-shell .checkbox-group input[type="checkbox"]:checked,
  [data-theme="dark"] .pl-form-shell .checkbox-group input[type="checkbox"]:checked {
    background: #16a34a !important;
    border-color: #22c55e !important;
    box-shadow: 0 0 8px rgba(34, 197, 94, 0.4);
  }
  html[data-theme="dark"] .pl-form-shell .checkbox-group input[type="checkbox"]:checked::before,
  [data-theme="dark"] .pl-form-shell .checkbox-group input[type="checkbox"]:checked::before {
    color: #ffffff;
  }
  html[data-theme="dark"] .pl-checkbox,
  [data-theme="dark"] .pl-checkbox,
  html[data-theme="dark"] .pl-form-shell input[type="checkbox"],
  [data-theme="dark"] .pl-form-shell input[type="checkbox"],
  html[data-theme="dark"] .so-table input[type="checkbox"],
  [data-theme="dark"] .so-table input[type="checkbox"] {
    accent-color: #00A878 !important;
  }

  .pl-form-shell table input[type="checkbox"] {
    appearance: auto !important;
    -webkit-appearance: checkbox !important;
    width: 15px !important;
    height: 15px !important;
    border-radius: 4px !important;
    background: transparent !important;
    border: none !important;
    box-shadow: none !important;
    accent-color: #2563eb !important;
  }
  .pl-form-shell table input[type="checkbox"]::before,
  .pl-form-shell table input[type="checkbox"]::after {
    display: none !important;
    content: none !important;
  }
  html[data-theme="dark"] .pl-form-shell table input[type="checkbox"],
  [data-theme="dark"] .pl-form-shell table input[type="checkbox"] {
    accent-color: #00A878 !important;
  }
  /* ================================================================
     TABLE STYLES & SIZES (MATCHING BOM EXACTLY)
     ================================================================ */
  .pl-table-wrapper, .so-table-wrap {
    overflow-x: auto !important;
    -webkit-overflow-scrolling: touch;
    width: 100% !important;
    max-width: 100% !important;
    border: 1px solid var(--pl-table-wrapper-border) !important;
    border-radius: 8px !important;
    background: var(--pl-table-wrapper-bg) !important;
  }
  .pl-table-wrapper::-webkit-scrollbar, .so-table-wrap::-webkit-scrollbar { height: 6px; }
  .pl-table-wrapper::-webkit-scrollbar-thumb, .so-table-wrap::-webkit-scrollbar-thumb {
    background: var(--pl-scrollbar-thumb);
    border-radius: 3px;
  }

  .pl-table, .so-table {
    width: 100% !important;
    border-collapse: collapse !important;
    font-size: 12px !important;
    min-width: 780px;
  }
  .pl-table th, .so-table th {
    background: var(--pl-th-bg) !important;
    color: var(--pl-th-color) !important;
    font-weight: 600 !important;
    padding: 8px 12px !important;
    border-bottom: 1px solid var(--pl-th-border) !important;
    border-right: 1px solid var(--pl-th-border) !important;
    text-align: left !important;
    white-space: nowrap !important;
    font-size: 10.5px !important;
    letter-spacing: 0.02em !important;
    text-transform: uppercase !important;
    font-family: inherit !important;
  }
  .pl-table th:last-child, .so-table th:last-child {
    border-right: none !important;
  }
  .pl-table td, .so-table td {
    padding: 6px 10px !important;
    border-bottom: 1px solid var(--pl-td-border) !important;
    border-right: 1px solid var(--pl-td-border) !important;
    color: var(--pl-td-color) !important;
    vertical-align: middle !important;
    position: relative !important;
    font-size: 12px !important;
    background: transparent !important;
  }
  .pl-table td:last-child, .so-table td:last-child {
    border-right: none !important;
  }
  .pl-table tr:last-child td, .so-table tr:last-child td {
    border-bottom: none !important;
  }
  .pl-table tr:hover td, .so-table tr:hover td {
    background: var(--pl-td-hover) !important;
  }

  /* Table Input Fields */
  .pl-table-input, .so-ti, .pst-input {
    height: 28px !important;
    background: var(--pl-table-input-bg) !important;
    border: 1px solid var(--pl-table-input-border) !important;
    border-radius: 6px !important;
    padding: 0 8px !important;
    color: var(--pl-table-input-text) !important;
    font-size: 11.5px !important;
    outline: none !important;
    width: 100% !important;
    box-sizing: border-box !important;
    font-family: inherit !important;
    transition: border-color 0.15s, box-shadow 0.15s !important;
  }
  .pl-table-input:focus, .so-ti:focus, .pst-input:focus {
    border-color: #3b82f6 !important;
    box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.2) !important;
  }
  html[data-theme="dark"] .pl-table-input:focus,
  [data-theme="dark"] .pl-table-input:focus,
  html[data-theme="dark"] .so-ti:focus,
  [data-theme="dark"] .so-ti:focus,
  html[data-theme="dark"] .pst-input:focus,
  [data-theme="dark"] .pst-input:focus {
    border-color: #00A878 !important;
    box-shadow: 0 0 0 2px rgba(0, 168, 120, 0.25) !important;
  }

  /* Table Select Dropdowns (Type, Account Head, Payment Term) */
  select.so-ti,
  select.pst-input {
    appearance: none !important;
    -webkit-appearance: none !important;
    -moz-appearance: none !important;
    height: 28px !important;
    background-color: var(--pl-table-input-bg) !important;
    background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><polyline points='6 9 12 15 18 9'></polyline></svg>") !important;
    background-repeat: no-repeat !important;
    background-position: right 8px center !important;
    background-size: 12px 12px !important;
    padding: 0 24px 0 8px !important;
    border: 1px solid var(--pl-table-input-border) !important;
    border-radius: 6px !important;
    color: var(--pl-table-input-text) !important;
    font-size: 11.5px !important;
    font-family: inherit !important;
    outline: none !important;
    width: 100% !important;
    box-sizing: border-box !important;
    cursor: pointer !important;
    transition: border-color 0.15s, box-shadow 0.15s !important;
  }
  select.so-ti:focus,
  select.pst-input:focus {
    border-color: #3b82f6 !important;
    box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.2) !important;
  }
  html[data-theme="dark"] select.so-ti,
  [data-theme="dark"] select.so-ti,
  html[data-theme="dark"] select.pst-input,
  [data-theme="dark"] select.pst-input {
    appearance: none !important;
    -webkit-appearance: none !important;
    -moz-appearance: none !important;
    background-color: var(--pl-table-input-bg) !important;
    border-color: var(--pl-table-input-border) !important;
    color: var(--pl-table-input-text) !important;
    background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2364748b' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><polyline points='6 9 12 15 18 9'></polyline></svg>") !important;
    background-repeat: no-repeat !important;
    background-position: right 8px center !important;
    background-size: 12px 12px !important;
  }
  html[data-theme="dark"] select.so-ti:focus,
  [data-theme="dark"] select.so-ti:focus,
  html[data-theme="dark"] select.pst-input:focus,
  [data-theme="dark"] select.pst-input:focus {
    border-color: #00A878 !important;
    box-shadow: 0 0 0 2px rgba(0, 168, 120, 0.25) !important;
  }
  select.so-ti:has(option:checked[value=""]),
  select.pst-input:has(option:checked[value=""]) {
    color: var(--pl-text-muted) !important;
  }
  select.so-ti option,
  select.pst-input option {
    background: var(--pl-card-bg) !important;
    color: var(--pl-text) !important;
    font-size: 12px !important;
    padding: 6px 10px !important;
  }
  html[data-theme="dark"] select.so-ti option,
  [data-theme="dark"] select.so-ti option,
  html[data-theme="dark"] select.pst-input option,
  [data-theme="dark"] select.pst-input option {
    background: #151D27 !important;
    color: #F1F5F9 !important;
  }
  select.so-ti option[value="CREATE_NEW"],
  select.pst-input option[value="CREATE_NEW"] {
    font-weight: 600 !important;
    color: #099268 !important;
  }
  html[data-theme="dark"] select.so-ti option[value="CREATE_NEW"],
  [data-theme="dark"] select.so-ti option[value="CREATE_NEW"],
  html[data-theme="dark"] select.pst-input option[value="CREATE_NEW"],
  [data-theme="dark"] select.pst-input option[value="CREATE_NEW"] {
    color: #00A878 !important;
  }

  .ro-cell {
    display: flex !important;
    align-items: center !important;
    height: 28px !important;
    padding: 0 8px !important;
    font-size: 11.5px !important;
    color: var(--pl-td-color) !important;
    background: var(--pl-table-input-bg) !important;
    border-radius: 6px !important;
    border: 1px solid transparent !important;
  }

  .pl-row-action-btn, .del-btn {
    background: transparent !important;
    border: none !important;
    color: var(--pl-text-muted) !important;
    cursor: pointer !important;
    padding: 4px !important;
    border-radius: 4px !important;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    transition: all 0.15s !important;
    font-size: 14px !important;
  }
  .pl-row-action-btn:hover, .del-btn:hover {
    color: #ef4444 !important;
    background: rgba(239, 68, 68, 0.12) !important;
  }

  .pl-btn-secondary, .so-btn-ghost {
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    gap: 5px !important;
    height: 27px !important;
    min-height: 27px !important;
    padding: 0 10px !important;
    border-radius: 6px !important;
    border: 1px solid var(--pl-btn-secondary-border) !important;
    background: var(--pl-btn-secondary-bg) !important;
    color: var(--pl-btn-secondary-text) !important;
    font-size: 11px !important;
    font-weight: 600 !important;
    cursor: pointer !important;
    transition: all 0.15s ease !important;
    outline: none !important;
    white-space: nowrap !important;
    font-family: inherit !important;
  }
  .pl-btn-secondary:hover, .so-btn-ghost:hover {
    background: var(--pl-btn-secondary-hover-bg) !important;
    border-color: #94a3b8 !important;
  }

  /* ================================================================
     DROPDOWNS & CREATE NEW BUTTONS (MATCHING BOM EXACTLY)
     ================================================================ */
  .status-dropdown-menu,
  .searchable-select-menu,
  .item-table-dropdown {
    background: var(--pl-card-bg) !important;
    border: 1px solid var(--pl-card-border) !important;
    border-radius: 8px !important;
    box-shadow: 0 8px 24px rgba(0,0,0,0.15) !important;
    overflow: hidden !important;
    display: flex !important;
    flex-direction: column !important;
    z-index: 99999 !important;
  }
  html[data-theme="dark"] .status-dropdown-menu,
  [data-theme="dark"] .status-dropdown-menu,
  html[data-theme="dark"] .searchable-select-menu,
  [data-theme="dark"] .searchable-select-menu,
  html[data-theme="dark"] .item-table-dropdown,
  [data-theme="dark"] .item-table-dropdown {
    box-shadow: 0 8px 24px rgba(0,0,0,0.5) !important;
  }

  .status-dropdown-option,
  .searchable-select-item,
  .item-table-dropdown-item {
    padding: 7px 10px !important;
    font-size: 12px !important;
    cursor: pointer !important;
    color: var(--pl-td-color) !important;
    transition: background 0.15s, color 0.15s !important;
    background: transparent !important;
    white-space: nowrap !important;
    text-align: left !important;
    overflow: hidden !important;
    text-overflow: ellipsis !important;
    border-bottom: 1px solid var(--pl-td-border) !important;
    box-sizing: border-box !important;
  }
  .status-dropdown-option:hover,
  .searchable-select-item:hover,
  .item-table-dropdown-item:hover {
    background: var(--pl-td-hover) !important;
    color: var(--pl-text) !important;
  }
  .status-dropdown-option.selected,
  .searchable-select-item.selected {
    background: #eff6ff !important;
    color: #2563eb !important;
    font-weight: 600 !important;
  }
  html[data-theme="dark"] .status-dropdown-option.selected,
  [data-theme="dark"] .status-dropdown-option.selected,
  html[data-theme="dark"] .searchable-select-item.selected,
  [data-theme="dark"] .searchable-select-item.selected {
    background: rgba(59, 130, 246, 0.2) !important;
    color: #60a5fa !important;
  }

  /* Create New Buttons in Dropdowns */
  .status-dropdown-create-btn,
  .searchable-select-action,
  .item-table-dropdown-action {
    display: flex !important;
    align-items: center !important;
    gap: 7px !important;
    padding: 8px 12px !important;
    border-top: 1px solid var(--pl-card-border) !important;
    background: var(--pl-bg) !important;
    color: #2563eb !important;
    font-size: 12px !important;
    font-weight: 600 !important;
    cursor: pointer !important;
    transition: background 0.15s, color 0.15s !important;
    user-select: none !important;
    text-align: left !important;
    box-sizing: border-box !important;
  }
  .status-dropdown-create-btn:hover,
  .searchable-select-action:hover,
  .item-table-dropdown-action:hover {
    background: rgba(37, 99, 235, 0.08) !important;
    color: #1d4ed8 !important;
  }
  html[data-theme="dark"] .status-dropdown-create-btn,
  [data-theme="dark"] .status-dropdown-create-btn,
  html[data-theme="dark"] .searchable-select-action,
  [data-theme="dark"] .searchable-select-action,
  html[data-theme="dark"] .item-table-dropdown-action,
  [data-theme="dark"] .item-table-dropdown-action {
    color: #00A878 !important;
    background: var(--pl-bg) !important;
    border-color: #263445 !important;
  }
  html[data-theme="dark"] .status-dropdown-create-btn:hover,
  [data-theme="dark"] .status-dropdown-create-btn:hover,
  html[data-theme="dark"] .searchable-select-action:hover,
  [data-theme="dark"] .searchable-select-action:hover,
  html[data-theme="dark"] .item-table-dropdown-action:hover,
  [data-theme="dark"] .item-table-dropdown-action:hover {
    background: rgba(0, 168, 120, 0.15) !important;
    color: #34D399 !important;
  }

  /* Responsive Rules */
  @media (max-width: 1024px) {
    .clp-header, .pl-header { padding: 0 16px !important; }
    .pl-body { padding: 16px 16px 36px !important; }
    .pl-form-container { padding: 20px 22px !important; }
    .pl-grid-2, .clp-grid-2:not([data-custom-grid-override="true"]) { column-gap: 20px; }
  }

  @media (max-width: 900px) {
    .clp-stepper-bar {
      display: flex !important;
      flex-wrap: nowrap !important;
      overflow-x: auto !important;
      overflow-y: hidden !important;
      -webkit-overflow-scrolling: touch !important;
      scrollbar-width: none !important;
      padding: 4px 0 12px 0 !important;
      gap: 8px !important;
      width: 100% !important;
    }
    .clp-stepper-bar::-webkit-scrollbar {
      display: none !important;
    }
    #root .pl-form-shell .po-step-item,
    #root .pl-form-shell .clp-step-item,
    .po-step-item,
    .clp-step-item {
      flex: 0 0 auto !important;
      min-width: max-content !important;
      white-space: nowrap !important;
      padding: 0 14px !important;
      height: 36px !important;
      gap: 7px !important;
    }
    .clp-step-badge {
      width: 18px !important;
      height: 18px !important;
      font-size: 10px !important;
      flex-shrink: 0 !important;
    }
    #root .pl-form-shell .po-step-info,
    #root .pl-form-shell .clp-step-info,
    .po-step-info,
    .clp-step-info {
      display: inline-flex !important;
      flex-direction: row !important;
      align-items: center !important;
      min-width: max-content !important;
      overflow: visible !important;
    }
    .clp-step-title {
      display: inline-block !important;
      font-size: 12px !important;
      font-weight: 600 !important;
      white-space: nowrap !important;
      overflow: visible !important;
      text-overflow: clip !important;
    }
  }

  @media (max-width: 768px) {
    .clp-header, .pl-header {
      height: 48px !important;
      min-height: 48px !important;
      max-height: 48px !important;
      padding: 0 12px !important;
      display: flex !important;
      flex-direction: row !important;
      align-items: center !important;
      justify-content: space-between !important;
      flex-wrap: nowrap !important;
      gap: 8px !important;
      overflow: visible !important;
      width: 100% !important;
      box-sizing: border-box !important;
    }
    .clp-header-left, .pl-header-left {
      flex: 1 1 auto !important;
      width: auto !important;
      min-width: 0 !important;
      display: flex !important;
      align-items: center !important;
      flex-wrap: nowrap !important;
      gap: 8px !important;
      overflow: hidden !important;
    }
    .clp-title-row, .pl-title-row {
      display: flex !important;
      align-items: center !important;
      flex-wrap: nowrap !important;
      min-width: 0 !important;
      width: auto !important;
      gap: 8px !important;
      overflow: hidden !important;
    }
    .uiverse-back-btn {
      display: inline-flex !important;
      visibility: visible !important;
      opacity: 1 !important;
      flex-shrink: 0 !important;
      width: 86px !important;
      min-width: 86px !important;
      max-width: 86px !important;
      height: 28px !important;
      box-sizing: border-box !important;
    }
    .uiverse-back-btn .btn-label {
      display: inline-block !important;
      visibility: visible !important;
      opacity: 1 !important;
      font-size: 10.5px !important;
      padding-left: 17px !important;
      white-space: nowrap !important;
    }
    .uiverse-back-btn .green-box,
    .uiverse-back-btn .back-arrow-box {
      display: flex !important;
      visibility: visible !important;
      opacity: 1 !important;
      width: 20px !important;
      height: 20px !important;
      left: 2.5px !important;
      top: 2.5px !important;
    }
    .uiverse-back-btn .back-arrow-icon {
      display: block !important;
      visibility: visible !important;
      opacity: 1 !important;
      width: 11px !important;
      height: 11px !important;
    }
    .clp-title, .pl-title {
      font-size: 13px !important;
      line-height: 1.2 !important;
      margin: 0 !important;
      padding: 0 !important;
      white-space: nowrap !important;
      overflow: hidden !important;
      text-overflow: ellipsis !important;
      min-width: 0 !important;
      flex: 0 1 auto !important;
    }
    .clp-status-pill, .pl-status-pill {
      flex-shrink: 0 !important;
      white-space: nowrap !important;
      font-size: 9.5px !important;
      padding: 2px 6px !important;
    }
    .clp-header-actions, .pl-header-actions {
      flex: 0 0 auto !important;
      width: auto !important;
      margin-left: auto !important;
      display: flex !important;
      align-items: center !important;
      gap: 6px !important;
    }
    .pl-grid-2,
    .clp-grid-2:not([data-custom-grid-override="true"]) {
      grid-template-columns: 1fr !important;
      column-gap: 0 !important;
      row-gap: 14px !important;
    }
    .pl-body {
      padding: 12px 10px 32px !important;
      gap: 12px !important;
    }
    .pl-form-container {
      padding: 16px 12px !important;
      border-radius: 10px !important;
    }
    .clp-form-column {
      gap: 12px !important;
    }
    .clp-section-header {
      padding: 10px 14px !important;
    }
    .clp-section-body {
      padding: 12px 14px !important;
    }
    .clp-stepper-bar {
      display: flex !important;
      flex-wrap: nowrap !important;
      overflow-x: auto !important;
      overflow-y: hidden !important;
      -webkit-overflow-scrolling: touch !important;
      scrollbar-width: none !important;
      padding: 4px 0 10px 0 !important;
      gap: 7px !important;
      width: 100% !important;
    }
    .clp-stepper-bar::-webkit-scrollbar {
      display: none !important;
    }
    #root .pl-form-shell .po-step-item,
    #root .pl-form-shell .clp-step-item,
    .po-step-item,
    .clp-step-item {
      flex: 0 0 auto !important;
      min-width: max-content !important;
      white-space: nowrap !important;
      padding: 0 13px !important;
      height: 34px !important;
      gap: 7px !important;
    }
    .clp-step-badge {
      width: 18px !important;
      height: 18px !important;
      font-size: 10px !important;
      flex-shrink: 0 !important;
    }
    #root .pl-form-shell .po-step-info,
    #root .pl-form-shell .clp-step-info,
    .po-step-info,
    .clp-step-info {
      display: inline-flex !important;
      flex-direction: row !important;
      align-items: center !important;
      min-width: max-content !important;
      overflow: visible !important;
    }
    .clp-step-title {
      font-size: 11.5px !important;
      font-weight: 600 !important;
      display: inline-block !important;
      white-space: nowrap !important;
      overflow: visible !important;
      text-overflow: clip !important;
    }
  }

  /* HIGH-SPECIFICITY OVERRIDES - GUARANTEES STEPPER TAB NAMES ALWAYS VISIBLE ON ALL SCREENS */
  #root .pl-form-shell .po-stepper-bar,
  #root .pl-form-shell .clp-stepper-bar,
  .pl-form-shell .po-stepper-bar,
  .pl-form-shell .clp-stepper-bar,
  div.pl-form-shell .po-stepper-bar,
  div.pl-form-shell .clp-stepper-bar,
  .po-stepper-bar,
  .clp-stepper-bar {
    display: flex !important;
    align-items: center !important;
    justify-content: flex-start !important;
    gap: 8px !important;
    padding: 4px 0 12px 0 !important;
    overflow-x: auto !important;
    overflow-y: hidden !important;
    -webkit-overflow-scrolling: touch !important;
    scrollbar-width: none !important;
    flex-wrap: nowrap !important;
    width: 100% !important;
  }
  #root .pl-form-shell .po-stepper-bar::-webkit-scrollbar,
  #root .pl-form-shell .clp-stepper-bar::-webkit-scrollbar,
  .pl-form-shell .po-stepper-bar::-webkit-scrollbar,
  .pl-form-shell .clp-stepper-bar::-webkit-scrollbar {
    display: none !important;
  }

  #root .pl-form-shell .po-step-item,
  #root .pl-form-shell .clp-step-item,
  #root .pl-form-shell .clp-stepper-bar .po-step-item,
  #root .pl-form-shell .clp-stepper-bar .clp-step-item,
  .pl-form-shell .po-step-item,
  .pl-form-shell .clp-step-item,
  div.pl-form-shell .po-step-item,
  div.pl-form-shell .clp-step-item,
  .po-step-item,
  .clp-step-item {
    flex: 1 0 auto !important;
    width: auto !important;
    min-width: max-content !important;
    max-width: none !important;
    height: 36px !important;
    min-height: 36px !important;
    padding: 0 14px !important;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    gap: 8px !important;
    white-space: nowrap !important;
    box-sizing: border-box !important;
    border-radius: 9px !important;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    cursor: pointer;
  }

  #root .pl-form-shell .po-step-info,
  #root .pl-form-shell .clp-step-info,
  #root .pl-form-shell .po-step-item .po-step-info,
  #root .pl-form-shell .clp-step-item .clp-step-info,
  .pl-form-shell .po-step-info,
  .pl-form-shell .clp-step-info,
  div.pl-form-shell .po-step-info,
  div.pl-form-shell .clp-step-info,
  .po-step-info,
  .clp-step-info {
    display: inline-flex !important;
    visibility: visible !important;
    opacity: 1 !important;
    flex-direction: row !important;
    align-items: center !important;
    min-width: max-content !important;
    width: auto !important;
    overflow: visible !important;
  }

  #root .pl-form-shell .po-step-title,
  #root .pl-form-shell .clp-step-title,
  #root .pl-form-shell .po-step-item .po-step-title,
  #root .pl-form-shell .clp-step-item .clp-step-title,
  .pl-form-shell .po-step-title,
  .pl-form-shell .clp-step-title,
  div.pl-form-shell .po-step-title,
  div.pl-form-shell .clp-step-title,
  .po-step-title,
  .clp-step-title {
    display: inline-block !important;
    visibility: visible !important;
    opacity: 1 !important;
    font-size: 12px !important;
    font-weight: 600 !important;
    white-space: nowrap !important;
    overflow: visible !important;
    text-overflow: clip !important;
    width: auto !important;
    color: #0f172a !important;
    font-family: 'DM Sans', sans-serif !important;
  }

  #root .pl-form-shell .po-step-item.active,
  #root .pl-form-shell .clp-step-item.active,
  .pl-form-shell .po-step-item.active,
  .pl-form-shell .clp-step-item.active,
  .po-step-item.active,
  .clp-step-item.active {
    background: #eff6ff !important;
    border: 1px solid #93c5fd !important;
    box-shadow: 0 2px 6px rgba(37, 99, 235, 0.15) !important;
  }

  #root .pl-form-shell .po-step-item.active .po-step-title,
  #root .pl-form-shell .clp-step-item.active .clp-step-title,
  .pl-form-shell .po-step-item.active .po-step-title,
  .pl-form-shell .clp-step-item.active .clp-step-title,
  .po-step-item.active .po-step-title,
  .clp-step-item.active .clp-step-title {
    color: #1d4ed8 !important;
    font-weight: 700 !important;
  }

  #root .pl-form-shell .po-step-badge,
  #root .pl-form-shell .clp-step-badge,
  .pl-form-shell .po-step-badge,
  .pl-form-shell .clp-step-badge,
  .po-step-badge,
  .clp-step-badge {
    width: 20px !important;
    height: 20px !important;
    border-radius: 50% !important;
    background: #f1f5f9;
    color: #64748b;
    font-size: 10.5px !important;
    font-weight: 700 !important;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    flex-shrink: 0 !important;
  }

  #root .pl-form-shell .po-step-item.active .po-step-badge,
  #root .pl-form-shell .clp-step-item.active .clp-step-badge,
  .pl-form-shell .po-step-item.active .po-step-badge,
  .pl-form-shell .clp-step-item.active .clp-step-badge,
  .po-step-item.active .po-step-badge,
  .clp-step-item.active .clp-step-badge {
    background: #2563eb !important;
    color: #ffffff !important;
  }

  html[data-theme="dark"] #root .pl-form-shell .po-step-item,
  [data-theme="dark"] #root .pl-form-shell .po-step-item,
  html[data-theme="dark"] #root .pl-form-shell .clp-step-item,
  [data-theme="dark"] #root .pl-form-shell .clp-step-item,
  html[data-theme="dark"] .po-step-item,
  [data-theme="dark"] .po-step-item,
  html[data-theme="dark"] .clp-step-item,
  [data-theme="dark"] .clp-step-item {
    background: #111726 !important;
    border: 1px solid #1e293b !important;
    box-shadow: 0 1px 3px rgba(0,0,0,0.2);
  }

  html[data-theme="dark"] #root .pl-form-shell .po-step-item:not(.active):hover,
  [data-theme="dark"] #root .pl-form-shell .po-step-item:not(.active):hover,
  html[data-theme="dark"] #root .pl-form-shell .clp-step-item:not(.active):hover,
  [data-theme="dark"] #root .pl-form-shell .clp-step-item:not(.active):hover {
    background: #151d30 !important;
    border-color: #263445 !important;
  }

  html[data-theme="dark"] #root .pl-form-shell .po-step-item.active,
  [data-theme="dark"] #root .pl-form-shell .po-step-item.active,
  html[data-theme="dark"] #root .pl-form-shell .clp-step-item.active,
  [data-theme="dark"] #root .pl-form-shell .clp-step-item.active,
  html[data-theme="dark"] .po-step-item.active,
  [data-theme="dark"] .po-step-item.active,
  html[data-theme="dark"] .clp-step-item.active,
  [data-theme="dark"] .clp-step-item.active {
    background: rgba(0, 168, 120, 0.15) !important;
    border: 1px solid #00A878 !important;
    box-shadow: 0 2px 8px rgba(0, 168, 120, 0.25) !important;
  }

  html[data-theme="dark"] #root .pl-form-shell .po-step-badge,
  [data-theme="dark"] #root .pl-form-shell .po-step-badge,
  html[data-theme="dark"] #root .pl-form-shell .clp-step-badge,
  [data-theme="dark"] #root .pl-form-shell .clp-step-badge {
    background: #1e293b !important;
    color: #94a3b8 !important;
  }

  html[data-theme="dark"] #root .pl-form-shell .po-step-item.active .po-step-badge,
  [data-theme="dark"] #root .pl-form-shell .po-step-item.active .po-step-badge,
  html[data-theme="dark"] #root .pl-form-shell .clp-step-item.active .clp-step-badge,
  [data-theme="dark"] #root .pl-form-shell .clp-step-item.active .clp-step-badge {
    background: #00A878 !important;
    color: #ffffff !important;
  }

  html[data-theme="dark"] #root .pl-form-shell .po-step-title,
  [data-theme="dark"] #root .pl-form-shell .po-step-title,
  html[data-theme="dark"] #root .pl-form-shell .clp-step-title,
  [data-theme="dark"] #root .pl-form-shell .clp-step-title,
  html[data-theme="dark"] .po-step-title,
  [data-theme="dark"] .po-step-title,
  html[data-theme="dark"] .clp-step-title,
  [data-theme="dark"] .clp-step-title {
    color: #f1f5f9 !important;
  }

  html[data-theme="dark"] #root .pl-form-shell .po-step-item.active .po-step-title,
  [data-theme="dark"] #root .pl-form-shell .po-step-item.active .po-step-title,
  html[data-theme="dark"] #root .pl-form-shell .clp-step-item.active .clp-step-title,
  [data-theme="dark"] #root .pl-form-shell .clp-step-item.active .clp-step-title,
  html[data-theme="dark"] .po-step-item.active .po-step-title,
  [data-theme="dark"] .po-step-item.active .po-step-title,
  html[data-theme="dark"] .clp-step-item.active .clp-step-title,
  [data-theme="dark"] .clp-step-item.active .clp-step-title {
    color: #34D399 !important;
    font-weight: 700 !important;
  }

  @media (max-width: 600px) {
    #root .pl-form-shell .po-stepper-bar,
    #root .pl-form-shell .clp-stepper-bar,
    .po-stepper-bar,
    .clp-stepper-bar {
      gap: 7px !important;
      padding: 3px 0 10px 0 !important;
      display: flex !important;
      overflow-x: auto !important;
      width: 100% !important;
    }
    #root .pl-form-shell .po-step-item,
    #root .pl-form-shell .clp-step-item,
    .po-step-item,
    .clp-step-item {
      flex: 0 0 auto !important;
      width: auto !important;
      min-width: max-content !important;
      max-width: none !important;
      height: 34px !important;
      min-height: 34px !important;
      padding: 0 12px !important;
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      gap: 7px !important;
    }
    #root .pl-form-shell .po-step-info,
    #root .pl-form-shell .clp-step-info,
    .po-step-info,
    .clp-step-info {
      display: inline-flex !important;
      visibility: visible !important;
      opacity: 1 !important;
      min-width: max-content !important;
      width: auto !important;
    }
    #root .pl-form-shell .po-step-title,
    #root .pl-form-shell .clp-step-title,
    .po-step-title,
    .clp-step-title {
      font-size: 11.5px !important;
      font-weight: 600 !important;
      display: inline-block !important;
      visibility: visible !important;
      opacity: 1 !important;
      white-space: nowrap !important;
      width: auto !important;
    }
    #root .pl-form-shell .po-step-badge,
    #root .pl-form-shell .clp-step-badge,
    .po-step-badge,
    .clp-step-badge {
      width: 18px !important;
      height: 18px !important;
      font-size: 10px !important;
      flex-shrink: 0 !important;
    }
  }

  @media (max-width: 480px) {
    #root .pl-form-shell .clp-header,
    .clp-header, .pl-header {
      height: 44px !important;
      min-height: 44px !important;
      max-height: 44px !important;
      padding: 0 8px !important;
      gap: 6px !important;
    }
    #root .pl-form-shell .clp-header-left,
    .clp-header-left, .pl-header-left,
    #root .pl-form-shell .clp-title-row,
    .clp-title-row, .pl-title-row {
      gap: 6px !important;
    }
    #root .pl-form-shell .uiverse-back-btn,
    .uiverse-back-btn {
      width: 78px !important;
      min-width: 78px !important;
      max-width: 78px !important;
      height: 26px !important;
      padding-right: 6px !important;
    }
    #root .pl-form-shell .uiverse-back-btn .btn-label,
    .uiverse-back-btn .btn-label {
      font-size: 9.5px !important;
      padding-left: 15px !important;
    }
    #root .pl-form-shell .uiverse-back-btn .green-box,
    #root .pl-form-shell .uiverse-back-btn .back-arrow-box,
    .uiverse-back-btn .green-box,
    .uiverse-back-btn .back-arrow-box {
      width: 18px !important;
      height: 18px !important;
      left: 2px !important;
      top: 2px !important;
      padding-left: 3.5px !important;
    }
    #root .pl-form-shell .clp-title,
    .clp-title, .pl-title {
      font-size: 11.5px !important;
    }
    #root .pl-form-shell .clp-status-pill,
    .clp-status-pill, .pl-status-pill {
      font-size: 8.5px !important;
      padding: 1.5px 5px !important;
    }
    #root .pl-form-shell .clp-save-btn-compact .button-inner,
    .clp-save-btn-compact .button-inner {
      height: 26px !important;
      min-height: 26px !important;
      padding: 0 8px !important;
    }
    #root .pl-form-shell .clp-save-btn-compact .button-inner span,
    .clp-save-btn-compact .button-inner span {
      font-size: 10px !important;
      gap: 4px !important;
    }
    #root .pl-form-shell .po-stepper-bar,
    #root .pl-form-shell .clp-stepper-bar,
    .po-stepper-bar,
    .clp-stepper-bar {
      gap: 6px !important;
      padding: 2px 0 8px 0 !important;
    }
    #root .pl-form-shell .po-step-item,
    #root .pl-form-shell .clp-step-item,
    #root .pl-form-shell .clp-stepper-bar .po-step-item,
    #root .pl-form-shell .clp-stepper-bar .clp-step-item,
    .pl-form-shell .po-step-item,
    .pl-form-shell .clp-step-item,
    .po-step-item,
    .clp-step-item {
      padding: 0 11px !important;
      height: 32px !important;
      min-height: 32px !important;
      width: auto !important;
      min-width: max-content !important;
      gap: 6px !important;
      display: inline-flex !important;
      align-items: center !important;
    }
    #root .pl-form-shell .po-step-info,
    #root .pl-form-shell .clp-step-info,
    #root .pl-form-shell .po-step-item .po-step-info,
    #root .pl-form-shell .clp-step-item .clp-step-info,
    .pl-form-shell .po-step-info,
    .pl-form-shell .clp-step-info,
    .po-step-info,
    .clp-step-info {
      display: inline-flex !important;
      visibility: visible !important;
      opacity: 1 !important;
      min-width: max-content !important;
      width: auto !important;
    }
    #root .pl-form-shell .po-step-title,
    #root .pl-form-shell .clp-step-title,
    #root .pl-form-shell .po-step-item .po-step-title,
    #root .pl-form-shell .clp-step-item .clp-step-title,
    .pl-form-shell .po-step-title,
    .pl-form-shell .clp-step-title,
    .po-step-title,
    .clp-step-title {
      font-size: 11px !important;
      font-weight: 600 !important;
      white-space: nowrap !important;
      display: inline-block !important;
      visibility: visible !important;
      opacity: 1 !important;
      overflow: visible !important;
      text-overflow: clip !important;
      width: auto !important;
    }
    #root .pl-form-shell .po-step-badge,
    #root .pl-form-shell .clp-step-badge,
    .po-step-badge,
    .clp-step-badge {
      width: 17px !important;
      height: 17px !important;
      font-size: 9.5px !important;
      flex-shrink: 0 !important;
    }
  }
`;

    renderedCustomSectionsSet.current.clear();

    return (
        <>
            <style dangerouslySetInnerHTML={{ __html: css }} />
            <div className="pl-form-shell">
                <div className="clp-header pl-header">
                    <div className="clp-header-left pl-header-left">
                        <div className="clp-title-row pl-title-row">
                            <button
                                type="button"
                                className="uiverse-back-btn"
                                onClick={() => navigate("/purchase-invoices")}
                                title="Back to Purchase Invoices"
                            >
                                <div className="green-box">
                                    <svg className="back-arrow-icon" viewBox="0 0 1024 1024">
                                        <path d="M872 474H286.9l255.1-255c16.6-16.6 16.6-43.7 0-60.3-16.6-16.6-43.7-16.6-60.3 0L123.3 481.1c-8.3 8.3-12.5 19.2-12.5 30.1s4.2 21.8 12.5 30.1l358.4 358.4c16.6 16.6 43.7 16.6 60.3 0 16.6-16.6 16.6-43.7 0-60.3L286.9 550H872c23.2 0 42-18.8 42-42s-18.8-34-42-34z" />
                                    </svg>
                                </div>
                                <span className="btn-label"> Go Back</span>
                            </button>

                            <h1 className="clp-title pl-title">
                                {form.is_return ? "New Debit Note" : "New Purchase Invoice"}
                            </h1>

                            <div className="clp-status-pill pl-status-pill">
                                <div
                                    className="clp-status-dot pl-status-dot"
                                    style={{ background: "#f59e0b" }}
                                />
                                Draft
                            </div>
                        </div>
                    </div>
                    <div className="clp-header-actions pl-header-actions">
                        <button
                            type="button"
                            className="pl-btn-secondary"
                            style={{ borderRadius: "8px", height: "32px" }}
                            onClick={() => {
                                sessionStorage.removeItem('piFormData');
                                sessionStorage.removeItem('piItemsData');
                                sessionStorage.removeItem('piTaxesData');
                                sessionStorage.removeItem('piPaymentScheduleData');
                                sessionStorage.removeItem('piAddressesData');
                                sessionStorage.removeItem('piAdvancesData');
                                sessionStorage.removeItem('piTcDetails');
                                sessionStorage.removeItem('piActiveTab');
                                sessionStorage.removeItem('piReturningFromSubpage');
                                navigate("/purchase-invoices");
                            }}
                        >
                            Cancel
                        </button>
                        <button type="button" className="primary-btn-3d clp-save-btn-compact" onClick={handleSave}>
                            <div className="button-outer">
                                <div className="button-inner">
                                    <span>
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 11, height: 11 }} strokeLinecap="round" strokeLinejoin="round">
                                            <polyline points="20 6 9 17 4 12" />
                                        </svg>
                                        {form.is_return ? "Save Debit Note" : "Save Purchase Invoice"}
                                    </span>
                                </div>
                            </div>
                        </button>
                        <div style={{ position: "relative" }} ref={actionMenuRef} data-has-customize-form="true">
                            <button
                                type="button"
                                className="pl-btn-secondary"
                                style={{ padding: "0 8px", height: "32px", display: "flex", alignItems: "center", justifyContent: "center" }}
                                onClick={() => setActionMenuOpen((prev) => !prev)}
                                title="More Actions"
                            >
                                <MoreVertical size={16} />
                            </button>
                            {actionMenuOpen && (
                                <div
                                    style={{
                                        position: "absolute",
                                        top: "calc(100% + 4px)",
                                        right: 0,
                                        background: "var(--pl-card-bg, #ffffff)",
                                        border: "1px solid var(--pl-card-border, #e2e8f0)",
                                        borderRadius: "8px",
                                        boxShadow: "0 10px 25px rgba(0,0,0,0.12)",
                                        zIndex: 1000,
                                        minWidth: "160px",
                                        padding: "4px 0",
                                    }}
                                >
                                    <button
                                        type="button"
                                        onClick={handleOpenCustomize}
                                        style={{
                                            width: "100%",
                                            padding: "8px 14px",
                                            background: "none",
                                            border: "none",
                                            textAlign: "left",
                                            fontSize: "13px",
                                            color: "var(--pl-text, #1e293b)",
                                            cursor: "pointer",
                                            display: "flex",
                                            alignItems: "center",
                                            gap: "8px",
                                        }}
                                    >
                                        <Settings size={14} color="#64748b" />
                                        Customize Form
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="pl-body">
                    <div className="clp-stepper-bar po-stepper-bar" role="tablist">
                        {navLinks.map((link, idx) => (
                            <div
                                key={link}
                                role="tab"
                                aria-selected={activeTab === link}
                                className={`clp-step-item po-step-item ${activeTab === link ? "active" : ""}`}
                                onClick={() => setActiveTab(link)}
                            >
                                <div className="clp-step-badge po-step-badge">{String(idx + 1).padStart(2, '0')}</div>
                                <div className="po-step-info">
                                    <span className="clp-step-title po-step-title">{link}</span>
                                </div>
                            </div>
                        ))}
                    </div>

                    <main className="pl-main" id="purchase-invoice-form">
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
                                                        {getSectionProperty('primary_details', {}).mandatory && <span className="req clp-required-star">*</span>}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="clp-section-body">
                                            <div className="pl-grid-2">
                                                <div id="slot-section-primary_details" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                                <div>
                                                    <CustomFormField fieldname="series" label="Series" section="primary_details" customization={purchaseInvoiceCustom} required={true} defaultOrder={1} showLabel={false}>
                                                        {!isFieldHidden('series') && (
                                                            <div className="pl-field-group clp-form-group" style={{ order: getFieldOrder('series', 1) }}>
                                                                <label className="pl-field-label clp-label">
                                                                    {getFieldProperty('series', { label: 'Series' }).label}
                                                                    {(isFieldRequired('series') || true) && <span className="req clp-required-star">*</span>}
                                                                </label>
                                                                <select className="pl-select clp-select" value={form.series || ""} onChange={e => handleChange("series", e.target.value)} disabled={isFieldReadOnly('series')}>
                                                                    {seriesOptions.map((opt, i) => (
                                                                        <option key={i} value={opt}>{opt}</option>
                                                                    ))}
                                                                </select>
                                                            </div>
                                                        )}
                                                    </CustomFormField>
                                                    <CustomFormField fieldname="supplier" label="Supplier" section="primary_details" customization={purchaseInvoiceCustom} required={true} defaultOrder={2} showLabel={false}>
                                                        {!isFieldHidden('supplier') && (
                                                            <div className="pl-field-group clp-form-group" style={{ order: getFieldOrder('supplier', 2) }}>
                                                                <label className="pl-field-label clp-label">
                                                                    {getFieldProperty('supplier', { label: 'Supplier' }).label}
                                                                    {(isFieldRequired('supplier') || true) && <span className="req clp-required-star">*</span>}
                                                                </label>
                                                                <SearchableSelect
                                                                    options={suppliers.map(s => ({ value: s.supplier_name || s.name || s.id, label: s.supplier_name || s.name }))}
                                                                    value={form.supplier}
                                                                    onChange={(val) => handleChange("supplier", val)}
                                                                    placeholder="Select a supplier..."
                                                                    onCreateNew={() => { savePiDraftForSubpage(); navigate('/create-supplier', { state: { returnTo: location.pathname, preservedForm: form, preservedItems: items } }); }}
                                                                    isReadOnly={isFieldReadOnly('supplier')}
                                                                />
                                                            </div>
                                                        )}
                                                    </CustomFormField>
                                                    <CustomFormField fieldname="due_date" label="Due Date" section="primary_details" customization={purchaseInvoiceCustom} defaultOrder={3} showLabel={false}>
                                                        {!isFieldHidden('due_date') && (
                                                            <div className="pl-field-group clp-form-group" style={{ marginTop: '16px', order: getFieldOrder('due_date', 3) }}>
                                                                <label className="pl-field-label clp-label">
                                                                    {getFieldProperty('due_date', { label: 'Due Date' }).label}
                                                                    {isFieldRequired('due_date') && <span className="req clp-required-star">*</span>}
                                                                </label>
                                                                <input type="date" className="pl-input clp-input" value={form.due_date} onChange={e => handleChange("due_date", e.target.value)} readOnly={isFieldReadOnly('due_date')} />
                                                            </div>
                                                        )}
                                                    </CustomFormField>
                                                </div>
                                                <div>
                                                    <CustomFormField fieldname="date" label="Date" section="primary_details" customization={purchaseInvoiceCustom} required={true} defaultOrder={4} showLabel={false}>
                                                        {!isFieldHidden('date') && !isFieldHidden('posting_date') && (
                                                            <div className="pl-field-group clp-form-group" style={{ order: getFieldOrder('date', 4) }}>
                                                                <label className="pl-field-label clp-label">
                                                                    {getFieldProperty('date', { label: 'Date' }).label}
                                                                    {(isFieldRequired('date') || true) && <span className="req clp-required-star">*</span>}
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
                                                            <div className="pl-field-group clp-form-group" style={{ order: getFieldOrder('posting_time', 5) }}>
                                                                <label className="pl-field-label clp-label">
                                                                    {getFieldProperty('posting_time', { label: 'Posting Time' }).label}
                                                                    {isFieldRequired('posting_time') && <span className="req clp-required-star">*</span>}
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
                                                            <div className="checkbox-group" style={{ marginTop: '24px', height: '34px', marginBottom: 0, order: getFieldOrder('edit_posting_date_and_time', 6) }}>
                                                                <input type="checkbox" id="edit_posting" checked={form.edit_posting_date_and_time} onChange={e => handleChange("edit_posting_date_and_time", e.target.checked)} disabled={isFieldReadOnly('edit_posting_date_and_time')} />
                                                                <label htmlFor="edit_posting">{getFieldProperty('edit_posting_date_and_time', { label: 'Edit Posting Date and Time' }).label}</label>
                                                            </div>
                                                        )}
                                                    </CustomFormField>
                                                </div>
                                            </div>

                                            <div style={{ marginTop: '12px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '24px' }}>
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
                                                                className="pl-input clp-input"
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
                                                        {getSectionProperty('supplier_invoice', {}).mandatory && <span className="req clp-required-star">*</span>}
                                                    </span>
                                                </div>
                                            </div>
                                            {isSupplierInvoiceOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                        </div>
                                        {isSupplierInvoiceOpen && (
                                            <div className="clp-section-body">
                                                <div className="pl-grid-2">
                                                    <div id="slot-section-supplier_invoice" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                                    <CustomFormField fieldname="supplier_invoice_no" label="Supplier Invoice No" section="supplier_invoice" customization={purchaseInvoiceCustom} defaultOrder={1} showLabel={false}>
                                                        {!isFieldHidden('supplier_invoice_no') && (
                                                            <div className="pl-field-group clp-form-group" style={{ order: getFieldOrder('supplier_invoice_no', 1) }}>
                                                                <label className="pl-field-label clp-label">
                                                                    {getFieldProperty('supplier_invoice_no', { label: 'Supplier Invoice No' }).label}
                                                                    {isFieldRequired('supplier_invoice_no') && <span className="req clp-required-star">*</span>}
                                                                </label>
                                                                <input type="text" className="pl-input clp-input" value={form.supplier_invoice_no} onChange={e => handleChange("supplier_invoice_no", e.target.value)} readOnly={isFieldReadOnly('supplier_invoice_no')} />
                                                            </div>
                                                        )}
                                                    </CustomFormField>
                                                    <CustomFormField fieldname="supplier_invoice_date" label="Supplier Invoice Date" section="supplier_invoice" customization={purchaseInvoiceCustom} defaultOrder={2} showLabel={false}>
                                                        {!isFieldHidden('supplier_invoice_date') && (
                                                            <div className="pl-field-group clp-form-group" style={{ order: getFieldOrder('supplier_invoice_date', 2) }}>
                                                                <label className="pl-field-label clp-label">
                                                                    {getFieldProperty('supplier_invoice_date', { label: 'Supplier Invoice Date' }).label}
                                                                    {isFieldRequired('supplier_invoice_date') && <span className="req clp-required-star">*</span>}
                                                                </label>
                                                                <input type="date" className="pl-input clp-input" value={form.supplier_invoice_date} onChange={e => handleChange("supplier_invoice_date", e.target.value)} readOnly={isFieldReadOnly('supplier_invoice_date')} />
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
                                                        {getSectionProperty('accounting_dimensions', {}).mandatory && <span className="req clp-required-star">*</span>}
                                                    </span>
                                                </div>
                                            </div>
                                            {isAccountingOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                        </div>
                                        {isAccountingOpen && (
                                            <div className="clp-section-body">
                                                <div className="pl-grid-2">
                                                    <div id="slot-section-accounting_dimensions" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                                    <CustomFormField fieldname="cost_center" label="Cost Center" section="accounting_dimensions" customization={purchaseInvoiceCustom} required={true} defaultOrder={1} showLabel={false}>
                                                        {!isFieldHidden('cost_center') && (
                                                            <div className="pl-field-group clp-form-group" style={{ order: getFieldOrder('cost_center', 1) }}>
                                                                <label className="pl-field-label clp-label">
                                                                    {getFieldProperty('cost_center', { label: 'Cost Center' }).label}
                                                                    {(isFieldRequired('cost_center') || true) && <span className="req clp-required-star">*</span>}
                                                                </label>
                                                                <SearchableSelect
                                                                    options={costCenters.map(cc => ({ value: cc.name || cc.cost_center_name || cc.id, label: cc.name || cc.cost_center_name || cc.id || JSON.stringify(cc) }))}
                                                                    value={form.cost_center}
                                                                    onChange={(val) => handleChange("cost_center", val)}
                                                                    placeholder="Select Cost Center..."
                                                                    onCreateNew={() => { savePiDraftForSubpage(); navigate('/cost-centers/new', { state: { returnTo: location.pathname, preservedForm: form, preservedItems: items, preservedTaxes: taxes } }); }}
                                                                    createNewText="+ Create a new Cost Center"
                                                                    isReadOnly={isFieldReadOnly('cost_center')}
                                                                />
                                                            </div>
                                                        )}
                                                    </CustomFormField>
                                                    <CustomFormField fieldname="project" label="Project" section="accounting_dimensions" customization={purchaseInvoiceCustom} defaultOrder={2} showLabel={false}>
                                                        {!isFieldHidden('project') && (
                                                            <div className="pl-field-group clp-form-group" style={{ order: getFieldOrder('project', 2) }}>
                                                                <label className="pl-field-label clp-label">
                                                                    {getFieldProperty('project', { label: 'Project' }).label}
                                                                    {isFieldRequired('project') && <span className="req clp-required-star">*</span>}
                                                                </label>
                                                                <SearchableSelect
                                                                    options={projects.map(p => ({ value: p.name || p.project_name || p.id, label: p.name || p.project_name || p.id || JSON.stringify(p) }))}
                                                                    value={form.project}
                                                                    onChange={(val) => handleChange("project", val)}
                                                                    placeholder="Select Project..."
                                                                    onCreateNew={() => { savePiDraftForSubpage(); navigate('/create-project', { state: { returnTo: location.pathname, preservedForm: form, preservedItems: items, preservedTaxes: taxes } }); }}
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
                                                        {getSectionProperty('currency_and_price_list', {}).mandatory && <span className="req clp-required-star">*</span>}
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
                                                            <div className="pl-field-group clp-form-group" style={{ order: getFieldOrder('currency', 1) }}>
                                                                <label className="pl-field-label clp-label">
                                                                    {getFieldProperty('currency', { label: 'Currency' }).label}
                                                                    {(isFieldRequired('currency') || true) && <span className="req clp-required-star">*</span>}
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
                                                            <div className="pl-field-group clp-form-group" style={{ order: getFieldOrder('price_list', 2) }}>
                                                                <label className="pl-field-label clp-label">
                                                                    {getFieldProperty('price_list', { label: 'Price List' }).label}
                                                                    {isFieldRequired('price_list') && <span className="req clp-required-star">*</span>}
                                                                </label>
                                                                <SearchableSelect
                                                                    options={priceLists.map(pl => ({ value: pl.name || pl.price_list_name || pl.id, label: pl.name || pl.price_list_name || pl.id || JSON.stringify(pl) }))}
                                                                    value={form.price_list}
                                                                    onChange={(val) => handleChange("price_list", val)}
                                                                    placeholder="Select Price List..."
                                                                    onCreateNew={() => { savePiDraftForSubpage(); navigate('/price-lists/new', { state: { returnTo: location.pathname, returnUrl: location.pathname, preservedForm: form, preservedItems: items, preservedTaxes: taxes } }); }}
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
                                                                    <div className="pl-field-group clp-form-group" style={{ order: getFieldOrder('exchange_rate', 3) }}>
                                                                        <label className="pl-field-label clp-label">
                                                                            {getFieldProperty('exchange_rate', { label: 'Exchange Rate' }).label}
                                                                            {isFieldRequired('exchange_rate') && <span className="req clp-required-star">*</span>}
                                                                        </label>
                                                                        <input
                                                                            type="number"
                                                                            className="pl-input clp-input"
                                                                            name="exchange_rate"
                                                                            style={{ textAlign: "right" }}
                                                                            value={form.exchange_rate ?? ''}
                                                                            onFocus={() => { if (form.exchange_rate === 0 || form.exchange_rate === "0" || form.exchange_rate === "0.00") handleChange("exchange_rate", ""); }}
                                                                            onBlur={() => { if (form.exchange_rate === "" || form.exchange_rate === null || form.exchange_rate === undefined) handleChange("exchange_rate", 0); }}
                                                                            onChange={(e) => handleChange("exchange_rate", e.target.value)}
                                                                            readOnly={isFieldReadOnly('exchange_rate')}
                                                                        />
                                                                        <div style={{ fontSize: '12px', color: '#6c757d', marginTop: '4px' }}>
                                                                            1 {form.currency || '[?]'} = {form.exchange_rate || 0} {companyCurrency || ''}
                                                                        </div>
                                                                    </div>
                                                                )}
                                                            </CustomFormField>
                                                            <div className="pl-field-group clp-form-group">
                                                                <label className="pl-field-label clp-label">Base Currency</label>
                                                                <input
                                                                    type="text"
                                                                    className="so-input bg-gray-50"
                                                                    name="base_currency"
                                                                    value={form.base_currency || ''}
                                                                    readOnly
                                                                />
                                                            </div>
                                                            <div className="pl-field-group clp-form-group">
                                                                <label className="pl-field-label clp-label">Base Amount</label>
                                                                <input
                                                                    type="text"
                                                                    className="so-input bg-gray-50"
                                                                    name="base_amount"
                                                                    style={{ textAlign: "right" }}
                                                                    value={Number(form.base_amount || 0).toFixed(2)}
                                                                    readOnly
                                                                />
                                                            </div>
                                                            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '24px', marginTop: '24px' }}>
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
                                                        {getSectionProperty('items', {}).mandatory && <span className="req clp-required-star">*</span>}
                                                    </span>
                                                </div>
                                            </div>
                                            {isItemsOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                        </div>
                                        {isItemsOpen && (
                                            <div className="clp-section-body">
                                                <div id="slot-section-items" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                                <div className="pl-grid-2" style={{ marginBottom: "16px" }}>
                                                    <CustomFormField fieldname="scan_barcode" label="Scan Barcode" section="items" customization={purchaseInvoiceCustom} defaultOrder={1} showLabel={false}>
                                                        {!isFieldHidden('scan_barcode') && (
                                                            <div className="pl-field-group clp-form-group" style={{ order: getFieldOrder('scan_barcode', 1) }}>
                                                                <label className="pl-field-label clp-label">
                                                                    {getFieldProperty('scan_barcode', { label: 'Scan Barcode' }).label}
                                                                    {isFieldRequired('scan_barcode') && <span className="req clp-required-star">*</span>}
                                                                </label>
                                                                <div style={{ position: 'relative' }}>
                                                                    <input
                                                                        type="text"
                                                                        className="pl-input clp-input"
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
                                                    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '24px', marginTop: '24px' }}>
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
                                                        <div className="pl-field-group clp-form-group" style={{ order: getFieldOrder('items', 4) }}>
                                                            <label className="pl-field-label clp-label" style={{ textTransform: "none" }}>
                                                                {getFieldProperty('items', { label: 'Items' }).label}
                                                                {(isFieldRequired('items') || true) && <span className="req clp-required-star">*</span>}
                                                            </label>
                                                            <ItemTable items={items} setItems={setItems} currency={form.currency || ""} onCreateNewItem={(index) => {
                                                                savePiDraftForSubpage();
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
                                                        {getSectionProperty('taxes_and_charges', {}).mandatory && <span className="req clp-required-star">*</span>}
                                                    </span>
                                                </div>
                                            </div>
                                            {isTaxesOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                        </div>
                                        {isTaxesOpen && (
                                            <div className="clp-section-body">
                                                <div id="slot-section-taxes_and_charges" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                                <div className="pl-grid-2" style={{ marginBottom: "16px" }}>
                                                    <CustomFormField fieldname="tax_category" label="Tax Category" section="taxes_and_charges" customization={purchaseInvoiceCustom} defaultOrder={1} showLabel={false}>
                                                        {!isFieldHidden('tax_category') && (
                                                            <div className="pl-field-group clp-form-group" style={{ order: getFieldOrder('tax_category', 1) }}>
                                                                <label className="pl-field-label clp-label">
                                                                    {getFieldProperty('tax_category', { label: 'Tax Category' }).label}
                                                                    {isFieldRequired('tax_category') && <span className="req clp-required-star">*</span>}
                                                                </label>
                                                                <SearchableSelect
                                                                    options={taxCategories.map(tc => ({ value: tc.title || tc.name || tc.tax_category_name || tc.id, label: tc.title || tc.name || tc.tax_category_name || tc.id || JSON.stringify(tc) }))}
                                                                    value={form.tax_category}
                                                                    onChange={(val) => handleChange("tax_category", val)}
                                                                    placeholder="Select Tax Category..."
                                                                    onCreateNew={() => { savePiDraftForSubpage(); navigate('/create-tax-category', { state: { returnTo: location.pathname, preservedForm: form, preservedItems: items, preservedTaxes: taxes } }); }}
                                                                    createNewText="+ Create a new Tax Category"
                                                                    isReadOnly={isFieldReadOnly('tax_category')}
                                                                />
                                                            </div>
                                                        )}
                                                    </CustomFormField>
                                                    <CustomFormField fieldname="shipping_rule" label="Shipping Rule" section="taxes_and_charges" customization={purchaseInvoiceCustom} defaultOrder={2} showLabel={false}>
                                                        {!isFieldHidden('shipping_rule') && (
                                                            <div className="pl-field-group clp-form-group" style={{ order: getFieldOrder('shipping_rule', 2) }}>
                                                                <label className="pl-field-label clp-label">
                                                                    {getFieldProperty('shipping_rule', { label: 'Shipping Rule' }).label}
                                                                    {isFieldRequired('shipping_rule') && <span className="req clp-required-star">*</span>}
                                                                </label>
                                                                <SearchableSelect
                                                                    options={shippingRules.map(r => ({
                                                                        value: r.shipping_rule_label || r.label || r.title || r.name || r.id,
                                                                        label: r.shipping_rule_label || r.label || r.title || r.name
                                                                    }))}
                                                                    value={form.shipping_rule}
                                                                    onChange={(val) => handleChange("shipping_rule", val)}
                                                                    placeholder="Select Shipping Rule..."
                                                                    onCreateNew={() => {
                                                                        savePiDraftForSubpage();
                                                                        navigate("/shipping-rules/new", {
                                                                            state: {
                                                                                returnUrl: location.pathname,
                                                                                preservedForm: form,
                                                                                preservedItems: items,
                                                                                preservedTaxes: taxes
                                                                            }
                                                                        });
                                                                    }}
                                                                    createNewText="+ Create a new Shipping Rule"
                                                                    isReadOnly={isFieldReadOnly('shipping_rule')}
                                                                />
                                                            </div>
                                                        )}
                                                    </CustomFormField>
                                                    <CustomFormField fieldname="incoterm" label="Incoterm" section="taxes_and_charges" customization={purchaseInvoiceCustom} defaultOrder={3} showLabel={false}>
                                                        {!isFieldHidden('incoterm') && (
                                                            <div className="pl-field-group clp-form-group" style={{ order: getFieldOrder('incoterm', 3) }}>
                                                                <label className="pl-field-label clp-label">
                                                                    {getFieldProperty('incoterm', { label: 'Incoterm' }).label}
                                                                    {isFieldRequired('incoterm') && <span className="req clp-required-star">*</span>}
                                                                </label>
                                                                <SearchableSelect
                                                                    options={incoterms.map(inc => ({
                                                                        value: inc.code || inc.title || inc.name || inc.id,
                                                                        label: inc.code && inc.title ? `${inc.code} - ${inc.title}` : (inc.title || inc.code || inc.name)
                                                                    }))}
                                                                    value={form.incoterm}
                                                                    onChange={(val) => handleChange("incoterm", val)}
                                                                    placeholder="Select Incoterm..."
                                                                    onCreateNew={() => {
                                                                        savePiDraftForSubpage();
                                                                        navigate("/incoterms/new", {
                                                                            state: {
                                                                                returnUrl: location.pathname,
                                                                                preservedForm: form,
                                                                                preservedItems: items,
                                                                                preservedTaxes: taxes
                                                                            }
                                                                        });
                                                                    }}
                                                                    createNewText="+ Create a new Incoterm"
                                                                    isReadOnly={isFieldReadOnly('incoterm')}
                                                                />
                                                            </div>
                                                        )}
                                                    </CustomFormField>
                                                    <CustomFormField fieldname="purchase_taxes_and_charges_template" label="Purchase Taxes and Charges Template" section="taxes_and_charges" customization={purchaseInvoiceCustom} defaultOrder={4} showLabel={false}>
                                                        {!isFieldHidden('purchase_taxes_and_charges_template') && (
                                                            <div className="pl-field-group clp-form-group" style={{ order: getFieldOrder('purchase_taxes_and_charges_template', 4) }}>
                                                                <label className="pl-field-label clp-label">
                                                                    {getFieldProperty('purchase_taxes_and_charges_template', { label: 'Purchase Taxes and Charges Template' }).label}
                                                                    {isFieldRequired('purchase_taxes_and_charges_template') && <span className="req clp-required-star">*</span>}
                                                                </label>
                                                                <SearchableSelect
                                                                    options={purchaseTaxesTemplates.map(t => ({ value: t.name || t.title || t.id, label: t.name || t.title || t.id || JSON.stringify(t) }))}
                                                                    value={form.purchase_taxes_and_charges_template}
                                                                    onChange={(val) => {
                                                                        handleChange("purchase_taxes_and_charges_template", val);
                                                                        fetchAndApplyTaxTemplate(val, purchaseTaxesTemplates, setTaxes);
                                                                    }}
                                                                    placeholder="Select Template..."
                                                                    onCreateNew={() => { savePiDraftForSubpage(); navigate('/purchase-taxes-templates/new', { state: { returnTo: location.pathname, returnUrl: location.pathname, preservedForm: form, preservedItems: items, preservedTaxes: taxes } }); }}
                                                                    createNewText="+ Create a new Template"
                                                                    isReadOnly={isFieldReadOnly('purchase_taxes_and_charges_template')}
                                                                />
                                                            </div>
                                                        )}
                                                    </CustomFormField>
                                                </div>

                                                <CustomFormField fieldname="taxes" label="Purchase Taxes and Charges Table" section="taxes_and_charges" customization={purchaseInvoiceCustom} defaultOrder={5} showLabel={false}>
                                                    {!isFieldHidden('taxes') && (
                                                        <div className="pl-field-group clp-form-group" style={{ marginTop: "16px", order: getFieldOrder('taxes', 5) }}>
                                                            <label className="pl-field-label clp-label" style={{ textTransform: "none" }}>
                                                                {getFieldProperty('taxes', { label: 'Purchase Taxes and Charges' }).label}
                                                                {isFieldRequired('taxes') && <span className="req clp-required-star">*</span>}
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

                                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '16px', marginTop: '20px', width: '100%' }}>
                                                    <div className="pl-field-group clp-form-group">
                                                        <label className="pl-field-label clp-label">Taxes and Charges Added ({form?.currency || companyCurrency || ''})</label>
                                                        <input type="text" className="pl-input clp-input" style={{ background: "#f8fafc", borderColor: "transparent", textAlign: "right" }} readOnly value={form.taxes_and_charges_added} />
                                                    </div>
                                                    <div className="pl-field-group clp-form-group">
                                                        <label className="pl-field-label clp-label">Taxes and Charges Deducted ({form?.currency || companyCurrency || ''})</label>
                                                        <input type="text" className="pl-input clp-input" style={{ background: "#f8fafc", borderColor: "transparent", textAlign: "right" }} readOnly value={form.taxes_and_charges_deducted} />
                                                    </div>
                                                    <div className="pl-field-group clp-form-group">
                                                        <label className="pl-field-label clp-label">Total Taxes and Charges ({form?.currency || companyCurrency || ''})</label>
                                                        <input type="text" className="pl-input clp-input" style={{ background: "#f8fafc", borderColor: "transparent", textAlign: "right" }} readOnly value={form.total_taxes_and_charges} />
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
                                                        {getSectionProperty('totals', {}).mandatory && <span className="req clp-required-star">*</span>}
                                                    </span>
                                                </div>
                                            </div>
                                            {isTotalsOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                        </div>
                                        <div className="clp-section-body">
                                            {isTotalsOpen && (
                                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '16px', alignItems: 'end', width: '100%' }}>
                                                    <div id="slot-section-totals" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                                    <CustomFormField fieldname="grand_total" label="Grand Total" section="totals" customization={purchaseInvoiceCustom} required={true} defaultOrder={1} showLabel={false}>
                                                        {!isFieldHidden('grand_total') && (
                                                            <div className="pl-field-group clp-form-group" style={{ order: getFieldOrder('grand_total', 1) }}>
                                                                <label className="pl-field-label clp-label">
                                                                    {getFieldProperty('grand_total', { label: `Grand Total (${form?.currency || companyCurrency || ''})` }).label}
                                                                    {(isFieldRequired('grand_total') || true) && <span className="req clp-required-star">*</span>}
                                                                </label>
                                                                <input type="text" className="pl-input clp-input" style={{ background: "#f8fafc", borderColor: "transparent", textAlign: "right" }} readOnly value={form.grand_total} />
                                                            </div>
                                                        )}
                                                    </CustomFormField>
                                                    <CustomFormField fieldname="use_company_default_round_off_cost_center" label="Use Company Default Round Off Cost Center" section="totals" customization={purchaseInvoiceCustom} defaultOrder={2} showLabel={false}>
                                                        {!isFieldHidden('use_company_default_round_off_cost_center') && (
                                                            <div className="checkbox-group" style={{ order: getFieldOrder('use_company_default_round_off_cost_center', 2), height: '34px', marginBottom: 0 }}>
                                                                <input type="checkbox" id="round_off" checked={form.use_company_default_round_off_cost_center} onChange={e => handleChange("use_company_default_round_off_cost_center", e.target.checked)} disabled={isFieldReadOnly('use_company_default_round_off_cost_center')} />
                                                                <label htmlFor="round_off">{getFieldProperty('use_company_default_round_off_cost_center', { label: 'Use Company Default Round Off Cost Center' }).label}</label>
                                                            </div>
                                                        )}
                                                    </CustomFormField>
                                                    <CustomFormField fieldname="total_advance" label="Total Advance" section="totals" customization={purchaseInvoiceCustom} defaultOrder={3} showLabel={false}>
                                                        {!isFieldHidden('total_advance') && (
                                                            <div className="pl-field-group clp-form-group" style={{ order: getFieldOrder('total_advance', 3) }}>
                                                                <label className="pl-field-label clp-label">{getFieldProperty('total_advance', { label: `Total Advance (${form?.currency || companyCurrency || ''})` }).label}</label>
                                                                <input type="text" className="pl-input clp-input" style={{ background: "#f8fafc", borderColor: "transparent", textAlign: "right" }} readOnly value={form.total_advance} />
                                                            </div>
                                                        )}
                                                    </CustomFormField>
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
                                                        {getSectionProperty('additional_discount', {}).mandatory && <span className="req clp-required-star">*</span>}
                                                    </span>
                                                </div>
                                            </div>
                                            {isAdditionalDiscountOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                        </div>
                                        {isAdditionalDiscountOpen && (
                                            <div className="clp-section-body">
                                                <div className="pl-grid-2">
                                                    <div id="slot-section-additional_discount" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                                    <CustomFormField fieldname="apply_additional_discount_on" label="Apply Additional Discount On" section="additional_discount" customization={purchaseInvoiceCustom} defaultOrder={1} showLabel={false}>
                                                        {!isFieldHidden('apply_additional_discount_on') && (
                                                            <div className="pl-field-group clp-form-group" style={{ order: getFieldOrder('apply_additional_discount_on', 1) }}>
                                                                <label className="pl-field-label clp-label">
                                                                    {getFieldProperty('apply_additional_discount_on', { label: 'Apply Additional Discount On' }).label}
                                                                    {isFieldRequired('apply_additional_discount_on') && <span className="req clp-required-star">*</span>}
                                                                </label>
                                                                <select className="pl-select clp-select" value={form.apply_additional_discount_on} onChange={e => handleChange("apply_additional_discount_on", e.target.value)} disabled={isFieldReadOnly('apply_additional_discount_on')}>
                                                                    <option>Grand Total</option>
                                                                    <option>Net Total</option>
                                                                </select>
                                                            </div>
                                                        )}
                                                    </CustomFormField>
                                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                                        <CustomFormField fieldname="additional_discount_percentage" label="Additional Discount Percentage" section="additional_discount" customization={purchaseInvoiceCustom} defaultOrder={2} showLabel={false}>
                                                            {!isFieldHidden('additional_discount_percentage') && (
                                                                <div className="pl-field-group clp-form-group" style={{ order: getFieldOrder('additional_discount_percentage', 2) }}>
                                                                    <label className="pl-field-label clp-label">
                                                                        {getFieldProperty('additional_discount_percentage', { label: 'Additional Discount Percentage' }).label}
                                                                        {isFieldRequired('additional_discount_percentage') && <span className="req clp-required-star">*</span>}
                                                                    </label>
                                                                    <input type="text" className="pl-input clp-input" style={{ textAlign: "right" }} placeholder="0" value={form.additional_discount_percentage ?? ""} onFocus={() => { if (form.additional_discount_percentage === 0 || form.additional_discount_percentage === "0" || form.additional_discount_percentage === "0.00") handleChange("additional_discount_percentage", ""); }} onBlur={() => { if (form.additional_discount_percentage === "" || form.additional_discount_percentage === null || form.additional_discount_percentage === undefined) handleChange("additional_discount_percentage", "0"); }} onChange={e => handleChange("additional_discount_percentage", e.target.value)} readOnly={isFieldReadOnly('additional_discount_percentage')} />
                                                                </div>
                                                            )}
                                                        </CustomFormField>
                                                        <CustomFormField fieldname="additional_discount_amount" label="Additional Discount Amount" section="additional_discount" customization={purchaseInvoiceCustom} defaultOrder={3} showLabel={false}>
                                                            {!isFieldHidden('additional_discount_amount') && (
                                                                <div className="pl-field-group clp-form-group" style={{ order: getFieldOrder('additional_discount_amount', 3) }}>
                                                                    <label className="pl-field-label clp-label">
                                                                        {getFieldProperty('additional_discount_amount', { label: `Additional Discount Amount (${form?.currency || companyCurrency || ''})` }).label}
                                                                        {isFieldRequired('additional_discount_amount') && <span className="req clp-required-star">*</span>}
                                                                    </label>
                                                                    <input type="text" className="pl-input clp-input" style={{ textAlign: "right" }} placeholder="0.00" value={form.additional_discount_amount ?? ""} onFocus={() => { if (form.additional_discount_amount === 0 || form.additional_discount_amount === "0" || form.additional_discount_amount === "0.00") handleChange("additional_discount_amount", ""); }} onBlur={() => handleChange("additional_discount_amount", Number(form.additional_discount_amount || 0).toFixed(2))} onChange={e => handleChange("additional_discount_amount", e.target.value)} readOnly={isFieldReadOnly('additional_discount_amount')} />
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
                                            <div className="pl-field-group clp-form-group" style={{ width: '50%' }}>
                                                <label className="pl-field-label clp-label">Write Off Amount (AED)</label>
                                                <input
                                                    type="text"
                                                    className="pl-input clp-input"
                                                    style={{ textAlign: "right" }}
                                                    placeholder="0.00"
                                                    value={form.write_off_amount ?? ""}
                                                    onFocus={() => { if (form.write_off_amount === 0 || form.write_off_amount === "0" || form.write_off_amount === "0.00") handleChange("write_off_amount", ""); }}
                                                    onBlur={() => handleChange("write_off_amount", Number(form.write_off_amount || 0).toFixed(2))}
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

                                        <div className="pl-field-group clp-form-group" style={{ maxWidth: 380, marginBottom: 20 }}>
                                            <label className="pl-field-label clp-label" style={{ textTransform: "none", fontSize: 12, color: "#64748b", fontWeight: 500, marginBottom: 6, display: "block" }}>
                                                Payment Terms Template
                                            </label>
                                            <SearchableSelect
                                                value={form.payment_terms}
                                                onChange={(val) => handleChange("payment_terms", val)}
                                                options={paymentTermTemplates.map(p => ({ value: p.template_name || p.name || p.id, label: p.template_name || p.name }))}
                                                placeholder="Select Template..."
                                                isReadOnly={false}
                                                onCreateNew={() => {
                                                    savePiDraftForSubpage();
                                                    navigate("/create-payment-terms-template", {
                                                        state: {
                                                            returnUrl: location.pathname,
                                                            preservedForm: form,
                                                            preservedItems: items,
                                                            preservedTaxes: taxes
                                                        }
                                                    });
                                                }}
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
                                        onCreateNew={() => {
                                            savePiDraftForSubpage();
                                            navigate("/terms/new", {
                                                state: {
                                                    returnUrl: location.pathname,
                                                    returnTo: location.pathname,
                                                    preservedForm: form
                                                }
                                            });
                                        }}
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
                                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", cursor: "pointer", marginBottom: "12px" }} onClick={() => setIsStatusOpen(!isStatusOpen)}>
                                            <h3 className="clp-section-title" style={{ margin: 0 }}>Status</h3>
                                            {isStatusOpen ? <ChevronUp size={16} color="#64748b" /> : <ChevronDown size={16} color="#64748b" />}
                                        </div>
                                        {isStatusOpen && (
                                            <div style={{ borderTop: "1px solid #e2e8f0", paddingTop: "16px" }}>
                                                <div className="pl-grid-2">
                                                    <CustomFormField fieldname="status" label="Status" section="status" customization={purchaseInvoiceCustom} showLabel={false}>
                                                        <div className="pl-field-group clp-form-group">
                                                            <label className="pl-field-label clp-label">Status</label>
                                                            <select className="pl-input clp-input" value={form.status} onChange={(e) => handleChange("status", e.target.value)}>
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
                                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", cursor: "pointer", marginBottom: "12px" }} onClick={() => setIsAccountingOpen(!isAccountingOpen)}>
                                            <h3 className="clp-section-title" style={{ margin: 0 }}> {getDoctypeAlias('Accounting')} Details </h3>
                                            {isAccountingOpen ? <ChevronUp size={16} color="#64748b" /> : <ChevronDown size={16} color="#64748b" />}
                                        </div>
                                        {isAccountingOpen && (
                                            <div style={{ borderTop: "1px solid #e2e8f0", paddingTop: "16px" }}>
                                                <div className="pl-grid-2">
                                                    <div className="pl-field-group clp-form-group">
                                                        <label className="pl-field-label clp-label">Credit To <span style={{ color: 'red' }}>*</span></label>
                                                        <SearchableSelect
                                                            value={form.credit_to}
                                                            onChange={(val) => handleChange("credit_to", val)}
                                                            options={accountsList}
                                                            placeholder="Select Account"
                                                            onCreateNew={() => setShowAccountModal(true)}
                                                            createNewText="+ Create a new Account"
                                                        />
                                                    </div>
                                                    <div className="pl-field-group clp-form-group">
                                                        <label className="pl-field-label clp-label">Is Opening Entry</label>
                                                        <select className="pl-input clp-input" value={form.is_opening_entry} onChange={(e) => handleChange("is_opening_entry", e.target.value)}>
                                                            <option value="No">No</option>
                                                            <option value="Yes">Yes</option>
                                                        </select>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    <div style={{ marginBottom: '24px' }}>
                                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", cursor: "pointer", marginBottom: "12px" }} onClick={() => setIsVatDetailsOpen(!isVatDetailsOpen)}>
                                            <h3 className="clp-section-title" style={{ margin: 0 }}> {getDoctypeAlias('VAT')} Details </h3>
                                            {isVatDetailsOpen ? <ChevronUp size={16} color="#64748b" /> : <ChevronDown size={16} color="#64748b" />}
                                        </div>
                                        {isVatDetailsOpen && (
                                            <div style={{ borderTop: "1px solid #e2e8f0", paddingTop: "16px" }}>
                                                <div className="pl-grid-2">
                                                    <div>
                                                        <div className="pl-field-group clp-form-group" style={{ marginBottom: '16px' }}>
                                                            <label className="pl-field-label clp-label">Permit Number</label>
                                                            <input type="text" className="pl-input clp-input" value={form.permit_number} onChange={(e) => handleChange("permit_number", e.target.value)} />
                                                        </div>
                                                        <div className="pl-field-group clp-form-group" style={{ marginBottom: '16px' }}>
                                                            <label className="pl-field-label clp-label">Reverse Charge Applicable</label>
                                                            <select className="pl-input clp-input" value={form.reverse_charge_applicable_vat1} onChange={(e) => handleChange("reverse_charge_applicable_vat1", e.target.value)}>
                                                                <option value="N">N</option>
                                                                <option value="Y">Y</option>
                                                            </select>
                                                        </div>
                                                        <div className="pl-field-group clp-form-group" style={{ marginBottom: '16px' }}>
                                                            <label className="pl-field-label clp-label">Recoverable Standard Rated Expenses (AED)</label>
                                                            <input type="text" className="pl-input clp-input" style={{ textAlign: "right" }} placeholder="0.00" value={form.recoverable_standard_rated_expenses ?? ""} onFocus={() => { if (form.recoverable_standard_rated_expenses === 0 || form.recoverable_standard_rated_expenses === "0" || form.recoverable_standard_rated_expenses === "0.00") handleChange("recoverable_standard_rated_expenses", ""); }} onBlur={() => handleChange("recoverable_standard_rated_expenses", Number(form.recoverable_standard_rated_expenses || 0).toFixed(2))} onChange={(e) => handleChange("recoverable_standard_rated_expenses", e.target.value)} />
                                                        </div>
                                                        <div className="pl-field-group clp-form-group">
                                                            <label className="pl-field-label clp-label">Reverse Charge Applicable</label>
                                                            <select className="pl-input clp-input" value={form.reverse_charge_applicable_vat2} onChange={(e) => handleChange("reverse_charge_applicable_vat2", e.target.value)}>
                                                                <option value="N">N</option>
                                                                <option value="Y">Y</option>
                                                            </select>
                                                        </div>
                                                    </div>
                                                    <div>
                                                        <div className="pl-field-group clp-form-group" style={{ marginBottom: '16px' }}>
                                                            <label className="pl-field-label clp-label">Print Heading</label>
                                                            <input type="text" className="pl-input clp-input" value={form.print_heading} onChange={(e) => handleChange("print_heading", e.target.value)} />
                                                        </div>
                                                        <div className="pl-field-group clp-form-group">
                                                            <label className="pl-field-label clp-label">Print Language</label>
                                                            <input type="text" className="pl-input clp-input" value={form.print_language} onChange={(e) => handleChange("print_language", e.target.value)} />
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    <div style={{ marginBottom: '24px' }}>
                                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", cursor: "pointer", marginBottom: "12px" }} onClick={() => setIsGstDetailsOpen(!isGstDetailsOpen)}>
                                            <h3 className="clp-section-title" style={{ margin: 0 }}> {getDoctypeAlias('GST')} Details </h3>
                                            {isGstDetailsOpen ? <ChevronUp size={16} color="#64748b" /> : <ChevronDown size={16} color="#64748b" />}
                                        </div>
                                        {isGstDetailsOpen && (
                                            <div style={{ borderTop: "1px solid #e2e8f0", paddingTop: "16px" }}>
                                                <div className="pl-grid-2">
                                                    <div>
                                                        <div className="pl-field-group clp-form-group" style={{ marginBottom: "16px" }}>
                                                            <label className="pl-field-label clp-label">GST Category</label>
                                                            <select className="pl-input clp-input" value={form.gst_category} onChange={(e) => handleChange("gst_category", e.target.value)}>
                                                                <option value="">Select...</option>
                                                                <option value="Registered Regular">Registered Regular</option>
                                                                <option value="Registered Composition">Registered Composition</option>
                                                                <option value="Unregistered">Unregistered</option>
                                                                <option value="SEZ">SEZ</option>
                                                                <option value="Overseas">Overseas</option>
                                                                <option value="UIN Holders">UIN Holders</option>
                                                            </select>
                                                        </div>
                                                        <div className="pl-field-group clp-form-group" style={{ marginBottom: "16px" }}>
                                                            <label className="pl-field-label clp-label">Invoice Copy</label>
                                                            <select className="pl-input clp-input" value={form.invoice_copy} onChange={(e) => handleChange("invoice_copy", e.target.value)}>
                                                                <option value="Original for Recipient">Original for Recipient</option>
                                                                <option value="Duplicate for Transporter">Duplicate for Transporter</option>
                                                                <option value="Duplicate for Supplier">Duplicate for Supplier</option>
                                                                <option value="Triplicate for Supplier">Triplicate for Supplier</option>
                                                            </select>
                                                        </div>
                                                        <div className="pl-field-group clp-form-group" style={{ marginBottom: "16px" }}>
                                                            <label className="pl-field-label clp-label">Reverse Charge Applicable</label>
                                                            <select className="pl-input clp-input" value={form.reverse_charge_applicable} onChange={(e) => handleChange("reverse_charge_applicable", e.target.value)}>
                                                                <option value="N">N</option>
                                                                <option value="Y">Y</option>
                                                            </select>
                                                        </div>
                                                        <div className="pl-field-group clp-form-group" style={{ marginBottom: "16px" }}>
                                                            <label className="pl-field-label clp-label">Invoice Type</label>
                                                            <select className="pl-input clp-input" value={form.invoice_type} onChange={(e) => handleChange("invoice_type", e.target.value)}>
                                                                <option value="Regular">Regular</option>
                                                                <option value="SEZ">SEZ</option>
                                                                <option value="Export">Export</option>
                                                                <option value="Deemed Export">Deemed Export</option>
                                                            </select>
                                                        </div>
                                                        <div className="pl-field-group clp-form-group">
                                                            <label className="pl-field-label clp-label">E-commerce GSTIN</label>
                                                            <input type="text" className="pl-input clp-input" value={form.ecommerce_gstin} onChange={(e) => handleChange("ecommerce_gstin", e.target.value)} />
                                                        </div>
                                                    </div>
                                                    <div>
                                                        <div className="pl-field-group clp-form-group" style={{ marginBottom: "16px" }}>
                                                            <label className="pl-field-label clp-label">Eligibility For ITC</label>
                                                            <select className="pl-input clp-input" value={form.eligibility_for_itc} onChange={(e) => handleChange("eligibility_for_itc", e.target.value)}>
                                                                <option value="Input Service Distributor">Input Service Distributor</option>
                                                                <option value="Import Of Service">Import Of Service</option>
                                                                <option value="Import Of Capital Goods">Import Of Capital Goods</option>
                                                                <option value="ITC on Reverse Charge">ITC on Reverse Charge</option>
                                                                <option value="Ineligible As Per Section 17(5)">Ineligible As Per Section 17(5)</option>
                                                                <option value="Ineligible Others">Ineligible Others</option>
                                                                <option value="All Other ITC">All Other ITC</option>
                                                            </select>
                                                        </div>
                                                        <div className="pl-field-group clp-form-group" style={{ marginBottom: "16px" }}>
                                                            <label className="pl-field-label clp-label">Availed ITC Integrated Tax</label>
                                                            <input type="text" className="pl-input clp-input" style={{ textAlign: "right" }} placeholder="0.00" value={form.availed_itc_integrated_tax ?? ""} onFocus={() => { if (form.availed_itc_integrated_tax === 0 || form.availed_itc_integrated_tax === "0" || form.availed_itc_integrated_tax === "0.00") handleChange("availed_itc_integrated_tax", ""); }} onBlur={() => handleChange("availed_itc_integrated_tax", Number(form.availed_itc_integrated_tax || 0).toFixed(2))} onChange={(e) => handleChange("availed_itc_integrated_tax", e.target.value)} />
                                                        </div>
                                                        <div className="pl-field-group clp-form-group" style={{ marginBottom: "16px" }}>
                                                            <label className="pl-field-label clp-label">Availed ITC Central Tax</label>
                                                            <input type="text" className="pl-input clp-input" style={{ textAlign: "right" }} placeholder="0.00" value={form.availed_itc_central_tax ?? ""} onFocus={() => { if (form.availed_itc_central_tax === 0 || form.availed_itc_central_tax === "0" || form.availed_itc_central_tax === "0.00") handleChange("availed_itc_central_tax", ""); }} onBlur={() => handleChange("availed_itc_central_tax", Number(form.availed_itc_central_tax || 0).toFixed(2))} onChange={(e) => handleChange("availed_itc_central_tax", e.target.value)} />
                                                        </div>
                                                        <div className="pl-field-group clp-form-group" style={{ marginBottom: "16px" }}>
                                                            <label className="pl-field-label clp-label">Availed ITC State/UT Tax</label>
                                                            <input type="text" className="pl-input clp-input" style={{ textAlign: "right" }} placeholder="0.00" value={form.availed_itc_state_tax ?? ""} onFocus={() => { if (form.availed_itc_state_tax === 0 || form.availed_itc_state_tax === "0" || form.availed_itc_state_tax === "0.00") handleChange("availed_itc_state_tax", ""); }} onBlur={() => handleChange("availed_itc_state_tax", Number(form.availed_itc_state_tax || 0).toFixed(2))} onChange={(e) => handleChange("availed_itc_state_tax", e.target.value)} />
                                                        </div>
                                                        <div className="pl-field-group clp-form-group">
                                                            <label className="pl-field-label clp-label">Availed ITC Cess</label>
                                                            <input type="text" className="pl-input clp-input" style={{ textAlign: "right" }} placeholder="0.00" value={form.availed_itc_cess ?? ""} onFocus={() => { if (form.availed_itc_cess === 0 || form.availed_itc_cess === "0" || form.availed_itc_cess === "0.00") handleChange("availed_itc_cess", ""); }} onBlur={() => handleChange("availed_itc_cess", Number(form.availed_itc_cess || 0).toFixed(2))} onChange={(e) => handleChange("availed_itc_cess", e.target.value)} />
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    <div style={{ marginBottom: '24px' }}>
                                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", cursor: "pointer", marginBottom: "12px" }} onClick={() => setIsAdditionalInfoOpen(!isAdditionalInfoOpen)}>
                                            <h3 className="clp-section-title" style={{ margin: 0 }}>Additional Info</h3>
                                            {isAdditionalInfoOpen ? <ChevronUp size={16} color="#64748b" /> : <ChevronDown size={16} color="#64748b" />}
                                        </div>
                                        {isAdditionalInfoOpen && (
                                            <div style={{ borderTop: "1px solid #e2e8f0", paddingTop: "16px" }}>
                                                <div className="pl-grid-2" style={{ marginBottom: "16px" }}>
                                                    <div className="pl-field-group clp-form-group">
                                                        <label className="pl-field-label clp-label">Instructions</label>
                                                        <textarea className="pl-input clp-input" rows="4" style={{ resize: "vertical" }} value={form.instructions} onChange={(e) => handleChange("instructions", e.target.value)} />
                                                    </div>
                                                    <div className="pl-field-group clp-form-group">
                                                        <label className="pl-field-label clp-label">Remarks</label>
                                                        <textarea className="pl-input clp-input" rows="4" style={{ resize: "vertical" }} value={form.remarks} onChange={(e) => handleChange("remarks", e.target.value)} />
                                                    </div>
                                                </div>
                                                <div className="checkbox-group" style={{ marginTop: "8px" }}>
                                                    <input type="checkbox" id="is_internal_supplier" checked={form.is_internal_supplier} onChange={(e) => handleChange("is_internal_supplier", e.target.checked)} />
                                                    <label htmlFor="is_internal_supplier">Is Internal Supplier</label>
                                                </div>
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


