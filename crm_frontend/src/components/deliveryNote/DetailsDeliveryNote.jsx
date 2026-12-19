import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { useNavigate, useLocation, useParams } from "react-router-dom";
import {
    ChevronLeft, ChevronRight, ChevronDown, Plus, Copy,
    Check, Settings, Printer, Share2, MoreVertical,
    FileText, DollarSign, Calendar, User, TrendingUp, Sparkles,
    Trash2, Edit3, Layers, MapPin, Receipt, RefreshCw, X, Package, Info,
    Phone, Mail, Barcode, Truck, RotateCcw
} from "lucide-react";
import ConnectionsSection from "../common/ConnectionsSection";
import { listTransactionTerritories, mergeSavedTerritory } from "../../services/territoryService";
import { scanBarcodeAndAddItem } from "../../utils/barcodeScanner";
import ItemTable from "../item/ItemTable";
import SalesTaxTable, { fetchAndApplyTaxTemplate } from "../salestaxtable/SalesTaxTable";
import GlobalAddressSection from "../common/GlobalAddressSection";
import TermsandCondition from "../Terms/TermsandCondition";
import SalesPersonTable from "../salesperson/SalesPersonTable";
import SearchableSelect from "../common/SearchableSelect";
import ToggleSwitch from "../common/ToggleSwitch";
import ClickToCopy from "../common/ClickToCopy";
import RecordSidebar from "../common/RecordSidebar";
import CustomizeFormModal from "../CustomizeFormModal";
import CustomFormField from "../common/CustomFormField";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";
import DynamicCustomField from "../common/DynamicCustomField";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import { API_BASE_URL } from "../../config";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import { getExchangeRate } from "../../services/exchangeRateService";
import { useCompanyCurrency } from "../../hooks/useCompanyCurrency";
import PermissionGuard from "../PermissionGuard";
import "../../styles/clp-theme.css";

const DetailsDeliveryNote = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const companyCurrency = useCompanyCurrency();

    const [activeSection, setActiveSection] = useState("details");
    const [isLoading, setIsLoading] = useState(true);

    const BASE_STEP_CONFIG = [
        { id: "details", num: "01", title: "Details", label: "Details", badge: "01" },
        { id: "Address & Contact", num: "02", title: "Address & Contact", label: "Address & Contact", badge: "02" },
        { id: "terms", num: "03", title: "Terms", label: "Terms", badge: "03" },
        { id: "More Info", num: "04", title: "More Info", label: "More Info", badge: "04" }
    ];

    const [formData, setFormData] = useState(() => {
        const saved = sessionStorage.getItem(`dnDetailsFormData_${id}`);
        if (saved) {
            try {
                let parsed = JSON.parse(saved);
                if (parsed.posting_time && typeof parsed.posting_time === 'string') {
                    const timePart = parsed.posting_time.includes('T') ? parsed.posting_time.split('T')[1] : parsed.posting_time;
                    parsed.posting_time = timePart.split('.')[0];
                }
                return parsed;
            } catch (e) { }
        }
        return {
            series: "",
            date: new Date().toISOString().split("T")[0],
            is_return: false,
            customer: "",
            posting_time: "",
            edit_posting_date: false,

            // Accounting Dimensions
            cost_center: "",
            project: "",

            // Currency and Price List
            currency: "",
            exchange_rate: 1,
            base_currency: "",
            base_amount: "0.00",
            price_list: "",
            ignore_pricing_rule: false,

            // Items
            scan_barcode: "",
            set_source_warehouse: "",
            total_quantity: 0,
            subtotal: 0,
            net_total: 0,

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
            company_address_name: "",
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
            coupon_code: "",
            coupon_discount_amount: 0,
        };
    });

    const [items, setItems] = useState(() => {
        let initialItems = [{ id: Date.now(), item_code: "", qty: 0, rate: 0, amount: 0, serial_batch_bundle: "" }];
        const saved = sessionStorage.getItem(`dnDetailsItemsData_${id}`);
        if (saved) {
            try { initialItems = JSON.parse(saved); } catch (e) { }
        }
        return initialItems;
    });

    const [sales_taxes, setSalesTaxes] = useState(() => {
        const saved = sessionStorage.getItem(`dnDetailsSalesTaxesData_${id}`);
        if (saved) {
            try { return JSON.parse(saved); } catch (e) { }
        }
        return [{ id: Date.now(), type: "", account_head: "", tax_rate: 0, amount: 0, total: 0 }];
    });

    // Connections State
    const [salesInvoiceCount, setSalesInvoiceCount] = useState(0);
    const [salesOrderCount, setSalesOrderCount] = useState(0);
    const [salesReturnCount, setSalesReturnCount] = useState(0);
    const [deliveryTripCount, setDeliveryTripCount] = useState(0);

    // Dynamic Address & Contact States
    const [addresses, setAddresses] = useState([]);
    const [territories, setTerritories] = useState([]);

    // Terms States
    const [termsList, setTermsList] = useState([]);
    const [tcDetails, setTcDetails] = useState("");

    // More Info States
    const [salesTeam, setSalesTeam] = useState([]);
    const [letterHeads, setLetterHeads] = useState([]);

    // Missing Link Fields States
    const [customers, setCustomers] = useState([]);
    const [warehouses, setWarehouses] = useState([]);
    const [seriesOptions, setSeriesOptions] = useState([]);
    const [currencies, setCurrencies] = useState([]);
    const [priceLists, setPriceLists] = useState([]);
    const [taxCategories, setTaxCategories] = useState([]);
    const [salesTaxesTemplates, setSalesTaxesTemplates] = useState([]);
    const [costCenters, setCostCenters] = useState([]);
    const [projects, setProjects] = useState([]);
    const [accounts, setAccounts] = useState([]);
    const [ownerOptions, setOwnerOptions] = useState([]);
    const [coupons, setCoupons] = useState([]);

    // Sidebar Feature States
    const [assignedTo, setAssignedTo] = useState("");
    const [pendingAttachments, setPendingAttachments] = useState([]);
    const [sidebarRefresh, setSidebarRefresh] = useState(0);
    const [tags, setTags] = useState([]);

    const [isSaved, setIsSaved] = useState(true);
    const [isDirty, setIsDirty] = useState(false);
    const [deliveryNoteId, setDeliveryNoteId] = useState(id);
    const justSaved = useRef(false);

    const [docStatus, setDocStatus] = useState("Draft");
    const [isDeliveryNoteIdCopied, setIsDeliveryNoteIdCopied] = useState(false);
    const [isCreateDropdownOpen, setIsCreateDropdownOpen] = useState(false);
    const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
    const [showCustomizeModal, setShowCustomizeModal] = useState(false);
    const [showShareModal, setShowShareModal] = useState(false);

    const deliveryNoteCustom = useDocTypeCustomization("DeliveryNote", {
        form: formData,
        setForm: setFormData,
        custom_fields: formData?.custom_fields
    });
    const {
        validateForm: validateDeliveryForm,
        getSectionGridProps,
        registerStandardFields,
        getSectionOrder,
        getSectionNumber,
        isSectionHidden,
        getSectionProperty,
        getCustomSectionsAfter,
        getDynamicStepConfig,
        doesSectionBelongToTab,
        getFieldProperty,
        isFieldRequired,
        isFieldReadOnly
    } = deliveryNoteCustom;

    const STEP_CONFIG = useMemo(() => {
        const resolved = getDynamicStepConfig
            ? getDynamicStepConfig(BASE_STEP_CONFIG, { includeReview: false })
            : BASE_STEP_CONFIG;
        return resolved.map((t) => ({ id: t.id, num: t.badge || t.num, title: t.label || t.title }));
    }, [getDynamicStepConfig]);

    useEffect(() => {
        if (STEP_CONFIG.length > 0 && !STEP_CONFIG.some((s) => s.id === activeSection)) {
            setActiveSection(STEP_CONFIG[0].id);
        }
    }, [STEP_CONFIG, activeSection]);
    const [discoveredSections, setDiscoveredSections] = useState([]);

    // Standard Fields Registration for Delivery Note Detail
    const standardFields = useMemo(() => [
        { fieldname: 'series', label: 'Series', defaultSection: 'details' },
        { fieldname: 'date', label: 'Date', defaultSection: 'details' },
        { fieldname: 'customer', label: 'Customer', defaultSection: 'details' },
        { fieldname: 'posting_time', label: 'Posting Time', defaultSection: 'details' },
        { fieldname: 'is_return', label: 'Is Return', defaultSection: 'details' },
        { fieldname: 'edit_posting_date', label: 'Edit Posting Date & Time', defaultSection: 'details' },
        { fieldname: 'sales_order', label: 'Sales Order', defaultSection: 'details' },
        { fieldname: 'cost_center', label: 'Cost Center', defaultSection: 'accounting_dimensions' },
        { fieldname: 'project', label: 'Project', defaultSection: 'accounting_dimensions' },
        { fieldname: 'currency', label: 'Currency', defaultSection: 'currency_and_price_list' },
        { fieldname: 'exchange_rate', label: 'Exchange Rate', defaultSection: 'currency_and_price_list' },
        { fieldname: 'base_currency', label: 'Base Currency', defaultSection: 'currency_and_price_list' },
        { fieldname: 'base_amount', label: 'Base Amount', defaultSection: 'currency_and_price_list' },
        { fieldname: 'price_list', label: 'Price List', defaultSection: 'currency_and_price_list' },
        { fieldname: 'scan_barcode', label: 'Scan Barcode', defaultSection: 'items' },
        { fieldname: 'set_source_warehouse', label: 'Set Source Warehouse', defaultSection: 'items' },
        { fieldname: 'items', label: 'Items Table', defaultSection: 'items' },
        { fieldname: 'tax_category', label: 'Tax Category', defaultSection: 'taxes_and_charges' },
        { fieldname: 'sales_taxes_template', label: 'Sales Taxes and Charges Template', defaultSection: 'taxes_and_charges' },
        { fieldname: 'taxes', label: 'Sales Taxes and Charges Table', defaultSection: 'taxes_and_charges' },
        { fieldname: 'additional_discount_on', label: 'Apply Additional Discount On', defaultSection: 'additional_discount' },
        { fieldname: 'additional_discount_percent', label: 'Additional Discount Percentage', defaultSection: 'additional_discount' },
        { fieldname: 'coupon_code', label: 'Coupon Code', defaultSection: 'additional_discount' },
        { fieldname: 'additional_discount_amount', label: 'Additional Discount Amount', defaultSection: 'additional_discount' },
        { fieldname: 'customer_address', label: 'Address & Contact Details', defaultSection: 'address_and_contact' },
        { fieldname: 'tc_name', label: 'Terms and Conditions', defaultSection: 'terms' },
        { fieldname: 'sales_team', label: 'Sales Team Table', defaultSection: 'sales_team' },
        { fieldname: 'letter_head', label: 'Letter Head', defaultSection: 'print_settings' },
        { fieldname: 'group_same_items', label: 'Group same items', defaultSection: 'print_settings' }
    ], []);

    if (typeof registerStandardFields === 'function') {
        registerStandardFields(standardFields);
    }

    // Dynamic section ordering for Tab 1 (Details & Primary Information)
    const orderedDetailsSections = useMemo(() => {
        const getCustom = typeof getCustomSectionsAfter === 'function' ? getCustomSectionsAfter : () => [];
        const isHidden = typeof isSectionHidden === 'function' ? isSectionHidden : () => false;
        const getOrder = typeof getSectionOrder === 'function' ? getSectionOrder : (k, def) => def;

        const secs = [
            ...getCustom('__start__').map(s => ({ key: s.key, isCustom: true, customData: s })),
            { key: 'details', hidden: isHidden('details') },
            ...getCustom('details').map(s => ({ key: s.key, isCustom: true, customData: s })),
            { key: 'accounting_dimensions', hidden: isHidden('accounting_dimensions') },
            ...getCustom('accounting_dimensions').map(s => ({ key: s.key, isCustom: true, customData: s })),
            { key: 'currency_and_price_list', hidden: isHidden('currency_and_price_list') },
            ...getCustom('currency_and_price_list').map(s => ({ key: s.key, isCustom: true, customData: s })),
            { key: 'items', hidden: isHidden('items') },
            ...getCustom('items').map(s => ({ key: s.key, isCustom: true, customData: s })),
            { key: 'taxes_and_charges', hidden: isHidden('taxes_and_charges') },
            ...getCustom('taxes_and_charges').map(s => ({ key: s.key, isCustom: true, customData: s })),
            { key: 'additional_discount', hidden: isHidden('additional_discount') },
            ...getCustom('additional_discount').map(s => ({ key: s.key, isCustom: true, customData: s }))
        ];

        const defaultOrders = {
            details: 1,
            accounting_dimensions: 2,
            currency_and_price_list: 3,
            items: 4,
            taxes_and_charges: 5,
            additional_discount: 6
        };

        return secs
            .filter(s => !s.hidden)
            .sort((a, b) => getOrder(a.key, defaultOrders[a.key] || 99) - getOrder(b.key, defaultOrders[b.key] || 99));
    }, [deliveryNoteCustom?.savedLayout, isSectionHidden, getCustomSectionsAfter, getSectionOrder]);

    const sectionNumbers = useMemo(() => {
        const map = {};
        let count = 1;
        orderedDetailsSections.forEach(s => {
            map[s.key] = String(count).padStart(2, '0');
            count++;
        });
        return map;
    }, [orderedDetailsSections]);

    const handleOpenCustomize = () => {
        const formEl = document.getElementById('delivery-note-form') || document.querySelector('.clp-form-card');
        if (formEl) {
            const discovered = discoverFormLayoutFromDOM(formEl);
            setDiscoveredSections(discovered);
        }
        setShowCustomizeModal(true);
    };

    const toSnake = (str) => {
        if (!str) return '';
        return str
            .replace(/([a-z])([A-Z])/g, '$1_$2')
            .replace(/[\s\-]+/g, '_')
            .toLowerCase();
    };

    const renderCustomFieldsForSection = (secKeyOrLabel) => {
        let fields = [];
        if (deliveryNoteCustom && typeof deliveryNoteCustom.getSectionCustomFields === 'function') {
            fields = deliveryNoteCustom.getSectionCustomFields(secKeyOrLabel);
        }
        if ((!fields || fields.length === 0) && deliveryNoteCustom?.customFields && deliveryNoteCustom.customFields.length > 0) {
            const targetNorm = String(secKeyOrLabel || '').toLowerCase().replace(/[^a-z0-9]/g, '');
            fields = deliveryNoteCustom.customFields.filter(f => {
                const fSecNorm = String(f.section || '').toLowerCase().replace(/[^a-z0-9]/g, '');
                return fSecNorm === targetNorm || fSecNorm.includes(targetNorm) || targetNorm.includes(fSecNorm) ||
                    (targetNorm.includes('general') && (fSecNorm === '' || fSecNorm === 'default'));
            });
        }
        if (!fields || fields.length === 0) return null;
        return fields.map(f => {
            const fn = f.fieldname;
            if (deliveryNoteCustom?.isFieldHidden?.(fn)) return null;
            return (
                <CustomFormField
                    key={fn}
                    fieldname={fn}
                    section={secKeyOrLabel}
                    customization={deliveryNoteCustom}
                    label={f.label}
                    required={f.reqd || f.required}
                    readOnly={f.read_only}
                    wrapperClassName="clp-form-group"
                    showLabel={false}
                >
                    <DynamicCustomField
                        field={f}
                        value={formData.custom_fields?.[fn] || ''}
                        onChange={(val) => {
                            setFormData(prev => ({
                                ...prev,
                                custom_fields: { ...(prev.custom_fields || {}), [fn]: val }
                            }));
                            setIsDirty(true);
                        }}
                    />
                </CustomFormField>
            );
        });
    };

    const getCustomSections = () => {
        if (!deliveryNoteCustom?.sections || deliveryNoteCustom.sections.length === 0) return [];
        const STANDARD_KEYS = new Set([
            'details', 'accounting_dimensions', 'currency_and_price_list',
            'items', 'taxes_and_charges', 'additional_discount',
            'address_and_contact', 'terms', 'sales_team', 'print_settings'
        ]);
        return deliveryNoteCustom.sections.filter(s => {
            const k = toSnake(s.key || s.id || s.label || '');
            return !STANDARD_KEYS.has(k);
        });
    };

    const renderCustomSection = (sec) => {
        if (!sec || sec.hidden || deliveryNoteCustom?.isSectionHidden?.(sec.key)) return null;
        return (
            <div
                key={sec.key}
                className="clp-section-card"
                data-section={sec.key}
                data-section-key={sec.key}
                data-section-label={sec.label || 'Custom Section'}
                data-custom-section="true"
            >
                <div id={`slot-section-${sec.key}`} className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                <div className="clp-section-header">
                    <div className="clp-section-header-left">
                        <div className="clp-section-number-badge">{sectionNumbers[sec.key] || "#"}</div>
                        <div className="clp-section-title-wrap">
                            <h3 className="clp-section-title">{sec.label || 'Custom Section'}</h3>
                            {sec.mandatory && <span style={{ color: '#ef4444', marginLeft: 4 }}>*</span>}
                        </div>
                    </div>
                </div>
                <div className="clp-section-body">
                    <div className="clp-grid-2">
                        {renderCustomFieldsForSection(sec.key)}
                    </div>
                </div>
            </div>
        );
    };

    const isReadOnly = docStatus === "Submitted" || docStatus === "Cancelled";

    // Accordions for Right Summary Column (Matching QuotationDetail)
    const [openSummarySections, setOpenSummarySections] = useState({
        financial: true,
        details: false,
        items: false,
        addresses_terms: false,
        connections: false
    });

    const toggleSummarySection = (secKey) => {
        setOpenSummarySections(prev => ({
            ...prev,
            [secKey]: !prev[secKey]
        }));
    };

    // Sub-section collapsible states in Tab 1
    const [isAccountingOpen, setIsAccountingOpen] = useState(true);
    const [isCurrencyOpen, setIsCurrencyOpen] = useState(false);
    const [isDiscountOpen, setIsDiscountOpen] = useState(true);

    const topCreateMenuRef = useRef(null);
    const moreMenuRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (topCreateMenuRef.current && !topCreateMenuRef.current.contains(event.target)) {
                setIsCreateDropdownOpen(false);
            }
            if (moreMenuRef.current && !moreMenuRef.current.contains(event.target)) {
                setIsMoreMenuOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Fetch existing Delivery Note details
    useEffect(() => {
        if (!id) return;
        const fetchDeliveryNote = async () => {
            setIsLoading(true);
            try {
                const token = localStorage.getItem("access_token") || localStorage.getItem("token");
                const headers = { "Content-Type": "application/json", "Authorization": `Bearer ${token}` };
                const response = await fetch(`${API_BASE_URL}/delivery-notes/${id}`, { headers });
                if (response.ok) {
                    const data = await response.json();
                    if (data.date) {
                        data.date = data.date.split('T')[0];
                    }
                    if (data.posting_time && typeof data.posting_time === 'string') {
                        const timePart = data.posting_time.includes('T') ? data.posting_time.split('T')[1] : data.posting_time;
                        data.posting_time = timePart.split('.')[0];
                    }

                    const pendingNewProject = location.state?.newProject || location.state?.newlyCreatedProject || sessionStorage.getItem('newlyCreatedProject');
                    if (pendingNewProject) {
                        data.project = pendingNewProject;
                        setProjects(prev => prev.some(p => (p.project_name || p.projectName || p.name) === pendingNewProject) ? prev : [...prev, { project_name: pendingNewProject, name: pendingNewProject }]);
                    }

                    const pendingNewCostCenter = location.state?.newCostCenter || location.state?.newCostCenterValue || sessionStorage.getItem('newlyCreatedCostCenter') || sessionStorage.getItem('lastCreatedCostCenter');
                    if (pendingNewCostCenter) {
                        data.cost_center = pendingNewCostCenter;
                        setCostCenters(prev => prev.some(c => (c.cost_center_name || c.costCenterName || c.name) === pendingNewCostCenter) ? prev : [...prev, { cost_center_name: pendingNewCostCenter, name: pendingNewCostCenter }]);
                    }

                    const pendingNewWarehouse = location.state?.newWarehouse || location.state?.newlyCreatedWarehouse || sessionStorage.getItem('newlyCreatedWarehouse') || sessionStorage.getItem('lastCreatedWarehouse');
                    if (pendingNewWarehouse) {
                        data.set_source_warehouse = pendingNewWarehouse;
                        setWarehouses(prev => prev.some(w => (w.warehouse_name || w.name) === pendingNewWarehouse) ? prev : [...prev, { warehouse_name: pendingNewWarehouse, name: pendingNewWarehouse }]);
                    }

                    const pendingNewTerms = location.state?.newTerms || location.state?.newlyCreatedTerms || sessionStorage.getItem('newlyCreatedTerms');
                    if (pendingNewTerms) {
                        data.tc_name = pendingNewTerms;
                    }

                    const pendingNewTaxCategory = location.state?.newTaxCategory || location.state?.newlyCreatedTaxCategory || sessionStorage.getItem('newlyCreatedTaxCategory');
                    if (pendingNewTaxCategory) {
                        data.tax_category = pendingNewTaxCategory;
                        setTaxCategories(prev => prev.some(tc => (tc.title || tc.name || tc.tax_category_name) === pendingNewTaxCategory) ? prev : [...prev, { title: pendingNewTaxCategory, name: pendingNewTaxCategory }]);
                    }

                    const pendingNewTaxesTemplate = location.state?.newSalesTaxesTemplate || location.state?.newlyCreatedSalesTaxesTemplate || sessionStorage.getItem('newlyCreatedSalesTaxesTemplate');
                    if (pendingNewTaxesTemplate) {
                        data.sales_taxes_template = pendingNewTaxesTemplate;
                        setSalesTaxesTemplates(prev => prev.some(st => (st.title || st.name) === pendingNewTaxesTemplate) ? prev : [...prev, { title: pendingNewTaxesTemplate, name: pendingNewTaxesTemplate }]);
                    }

                    setFormData(data);
                    if (data.items) setItems(data.items);
                    if (data.sales_taxes) setSalesTaxes(data.sales_taxes);
                    if (data.sales_team) {
                        const pendingNewSP = location.state?.newSalesPerson || sessionStorage.getItem('newlyCreatedSalesPerson');
                        const pendingRowId = sessionStorage.getItem('pendingSalesPersonRowId');
                        if (pendingNewSP) {
                            const baseTeam = Array.isArray(data.sales_team) ? data.sales_team : [];
                            if (pendingRowId && baseTeam.some(r => String(r.id) === String(pendingRowId))) {
                                setSalesTeam(baseTeam.map(r => String(r.id) === String(pendingRowId) ? { ...r, sales_person: pendingNewSP } : r));
                            } else if (baseTeam.length > 0) {
                                setSalesTeam(baseTeam.map((r, idx) => idx === 0 ? { ...r, sales_person: pendingNewSP } : r));
                            } else {
                                setSalesTeam([{ id: Date.now(), sales_person: pendingNewSP, contribution: 100, contribution_net_total: 0, commission_rate: 0, incentives: 0 }]);
                            }
                        } else {
                            setSalesTeam(data.sales_team);
                        }
                    }
                    if (data.tc_details) setTcDetails(data.tc_details);
                    if (data.assigned_to) setAssignedTo(data.assigned_to);
                    if (data.tags) {
                        setTags(typeof data.tags === 'string' ? data.tags.split(",").map(t => t.trim()).filter(Boolean) : (Array.isArray(data.tags) ? data.tags : []));
                    }

                    if (data.doc_status) setDocStatus(data.doc_status);
                    setDeliveryNoteId(data.id || data.name || id);
                    setIsSaved(true);

                    // Fetch Connections
                    try {
                        const token2 = localStorage.getItem("access_token") || localStorage.getItem("token");
                        const authHeaders = { "Content-Type": "application/json", "Authorization": `Bearer ${token2}` };
                        fetch(`${API_BASE_URL}/sales-invoices/count-by-delivery-note/${data.series || id}`, { headers: authHeaders })
                            .then(res => res.ok ? res.json() : { count: 0 })
                            .then(d => setSalesInvoiceCount(d.count || 0))
                            .catch(() => setSalesInvoiceCount(0));
                        fetch(`${API_BASE_URL}/delivery-trips/count-by-delivery-note/${data.series || id}`, { headers: authHeaders })
                            .then(res => res.ok ? res.json() : { count: 0 })
                            .then(d => setDeliveryTripCount(d.count || 0))
                            .catch(() => setDeliveryTripCount(0));
                        fetch(`${API_BASE_URL}/delivery-notes/count-returns/${encodeURIComponent(data.series || id)}`, { headers: authHeaders })
                            .then(res => res.ok ? res.json() : { count: 0 })
                            .then(d => setSalesReturnCount(d.count || 0))
                            .catch(() => setSalesReturnCount(0));
                    } catch (e) {
                        console.error("Error fetching connections counts:", e);
                    }
                    justSaved.current = true;
                    setIsDirty(false);
                } else {
                    console.error("Failed to fetch delivery note details");
                }
            } catch (err) {
                console.error(err);
            } finally {
                setIsLoading(false);
            }
        };
        fetchDeliveryNote();
    }, [id]);

    // Session cache update
    useEffect(() => {
        if (!id) return;
        sessionStorage.setItem(`dnDetailsFormData_${id}`, JSON.stringify(formData));
        sessionStorage.setItem(`dnDetailsItemsData_${id}`, JSON.stringify(items));
        sessionStorage.setItem(`dnDetailsSalesTaxesData_${id}`, JSON.stringify(sales_taxes));
    }, [formData, items, sales_taxes, id]);

    // Handle restoring newly created item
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
                            qty: 0,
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

    // Set dirty state on form change
    useEffect(() => {
        if (justSaved.current) {
            justSaved.current = false;
            return;
        }
        if (isSaved && !isLoading && !isReadOnly) {
            setIsDirty(true);
        }
    }, [formData, items, sales_taxes, assignedTo, salesTeam, tcDetails]);

    // Auto-fetch addresses when customer changes
    useEffect(() => {
        if (formData.customer) {
            const fetchLinkedAddresses = async () => {
                try {
                    const token = localStorage.getItem("access_token") || localStorage.getItem("token");
                    const selectedCustomerObj = customers.find(c => (c.customer_name || c.name || c.id) === formData.customer);
                    const customerIdToFetch = selectedCustomerObj ? selectedCustomerObj.id : formData.customer;

                    if (selectedCustomerObj && selectedCustomerObj.price_list) {
                        setFormData(prev => ({
                            ...prev,
                            price_list: prev.price_list || selectedCustomerObj.price_list
                        }));
                    }

                    if (customerIdToFetch) {
                        const res = await fetch(`${API_BASE_URL}/customers/${customerIdToFetch}/addresses`, {
                            headers: { Authorization: `Bearer ${token}` }
                        });

                        if (res.ok) {
                            const custAddrs = await res.json();
                            const mapped = (custAddrs || []).map(a => ({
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

                            let soMapped = [];
                            if (id) {
                                const addrRes = await fetch(`${API_BASE_URL}/addresses?limit=500`, { headers: { Authorization: `Bearer ${token}` } });
                                if (addrRes.ok) {
                                    const addrData = await addrRes.json();
                                    const allAddrs = Array.isArray(addrData) ? addrData : (addrData.data || []);
                                    soMapped = allAddrs.filter(a => a.address_title === formData.customer_address || a.address_title === formData.shipping_address_name || a.id === formData.customer_address || a.id === formData.shipping_address_name);

                                    soMapped = soMapped.map(a => ({
                                        id: a.id,
                                        address_id: a.id,
                                        address_title: a.address_title || '',
                                        address_type: a.address_type || 'Billing',
                                        city: a.city || '',
                                        state: a.state || '',
                                        country: a.country || 'India',
                                        address_line1: a.street || a.building_name || '',
                                        address_line2: a.area || '',
                                        is_primary_address: (a.address_title === formData.customer_address || a.id === formData.customer_address),
                                        is_shipping_address: (a.address_title === formData.shipping_address_name || a.id === formData.shipping_address_name)
                                    }));
                                }
                            }

                            setAddresses(prev => {
                                const combined = [...mapped];
                                soMapped.forEach(soAddr => {
                                    if (!combined.find(c => c.id === soAddr.id || c.address_title === soAddr.address_title)) {
                                        combined.push(soAddr);
                                    } else {
                                        const existing = combined.find(c => c.id === soAddr.id || c.address_title === soAddr.address_title);
                                        if (existing) {
                                            existing.is_primary_address = existing.is_primary_address || soAddr.is_primary_address;
                                            existing.is_shipping_address = existing.is_shipping_address || soAddr.is_shipping_address;
                                        }
                                    }
                                });
                                return combined;
                            });
                        }
                    }
                } catch (err) {
                    console.error("Error fetching linked addresses:", err);
                }
            };
            fetchLinkedAddresses();
        }
    }, [formData.customer, customers, id, formData.customer_address, formData.shipping_address_name]);

    useEffect(() => {
        if (formData?.territory) {
            setTerritories(prev => mergeSavedTerritory(prev, formData.territory));
        }
    }, [formData?.territory]);

    // Fetch master data options
    useEffect(() => {
        const fetchAllData = async () => {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const headers = { "Content-Type": "application/json", "Authorization": `Bearer ${token}` };

            try {
                listTransactionTerritories()
                    .then(data => setTerritories(mergeSavedTerritory(Array.isArray(data) ? data : [], formData?.territory)))
                    .catch(() => setTerritories([]));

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
                    .catch(() => setOwnerOptions([]));

                fetch(`${API_BASE_URL}/terms?t=${Date.now()}`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        const list = Array.isArray(data) ? data : (data?.terms || data?.data || data?.items || []);
                        setTermsList(Array.isArray(list) ? list : []);
                    })
                    .catch(() => setTermsList([]));

                fetch(`${API_BASE_URL}/cost-centers?t=${new Date().getTime()}`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        const list = Array.isArray(data) ? data : (data?.cost_centers || data?.data || data?.items || []);
                        setCostCenters(Array.isArray(list) ? list : []);
                    })
                    .catch(() => setCostCenters([]));

                fetch(`${API_BASE_URL}/projects?t=${Date.now()}`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        const list = Array.isArray(data) ? data : (data?.projects || data?.data || data?.items || []);
                        setProjects(Array.isArray(list) ? list : []);
                    })
                    .catch(() => setProjects([]));

                fetch(`${API_BASE_URL}/accounts`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => setAccounts(Array.isArray(data) ? data : (data?.data || [])))
                    .catch(() => setAccounts([]));

                fetch(`${API_BASE_URL}/warehouses?t=${Date.now()}`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        const list = Array.isArray(data) ? data : (data?.warehouses || data?.data || data?.items || []);
                        setWarehouses(Array.isArray(list) ? list : []);
                        const newWh = location.state?.newWarehouse || location.state?.newlyCreatedWarehouse || sessionStorage.getItem('newlyCreatedWarehouse') || sessionStorage.getItem('lastCreatedWarehouse');
                        if (newWh) {
                            setFormData(prev => ({ ...prev, set_source_warehouse: newWh }));
                            setTimeout(() => {
                                sessionStorage.removeItem('newlyCreatedWarehouse');
                                sessionStorage.removeItem('lastCreatedWarehouse');
                            }, 500);
                        }
                    })
                    .catch(() => setWarehouses([]));

                fetch(`${API_BASE_URL}/customers`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => setCustomers(Array.isArray(data) ? data : []))
                    .catch(() => setCustomers([]));

                fetch(`${API_BASE_URL}/naming-series-setup/Delivery Note`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : {})
                    .then(data => {
                        if (data && data.series_list) {
                            const seriesArray = data.series_list.split('\n').map(s => s.trim()).filter(Boolean);
                            setSeriesOptions(seriesArray);
                            setFormData(prev => ({ ...prev, series: prev.series || seriesArray[0] || "" }));
                        }
                    })
                    .catch(() => setSeriesOptions([]));

                fetch(`${API_BASE_URL}/currencies?t=${new Date().getTime()}`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => setCurrencies(Array.isArray(data) ? data : []))
                    .catch(() => setCurrencies([]));

                fetch(`${API_BASE_URL}/price-lists`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => setPriceLists(Array.isArray(data) ? data : []))
                    .catch(() => setPriceLists([]));

                fetch(`${API_BASE_URL}/tax-categories?t=${Date.now()}`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        const list = Array.isArray(data) ? data : (data?.tax_categories || data?.data || data?.items || []);
                        setTaxCategories(Array.isArray(list) ? list : []);
                    })
                    .catch(() => setTaxCategories([]));

                fetch(`${API_BASE_URL}/sales-taxes-templates?t=${Date.now()}`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        const list = Array.isArray(data) ? data : (data?.sales_taxes_templates || data?.data || data?.items || []);
                        setSalesTaxesTemplates(Array.isArray(list) ? list : []);
                    })
                    .catch(() => setSalesTaxesTemplates([]));

                fetch(`${API_BASE_URL}/coupons/lookup`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => setCoupons(Array.isArray(data) ? data : []))
                    .catch(() => setCoupons([]));

            } catch (err) {
                console.error("Network error while fetching master data:", err);
            }
        };
        fetchAllData();
    }, []);

    // Apply inline-created master values once the Delivery Note record has finished loading
    useEffect(() => {
        if (isLoading) return;
        const updates = {};

        const newCustomer = location.state?.newCustomer || location.state?.newlyCreatedCustomer || sessionStorage.getItem('newlyCreatedCustomer');
        if (newCustomer) {
            updates.customer = newCustomer;
            sessionStorage.removeItem('newlyCreatedCustomer');
        }

        const newCostCenter = location.state?.newCostCenter || location.state?.newCostCenterValue || sessionStorage.getItem('newlyCreatedCostCenter') || sessionStorage.getItem('lastCreatedCostCenter');
        if (newCostCenter) {
            updates.cost_center = newCostCenter;
            setCostCenters(prev => prev.some(c => (c.cost_center_name || c.costCenterName || c.name) === newCostCenter) ? prev : [...prev, { cost_center_name: newCostCenter, name: newCostCenter }]);
            setTimeout(() => {
                sessionStorage.removeItem('newlyCreatedCostCenter');
                sessionStorage.removeItem('lastCreatedCostCenter');
            }, 500);
        }

        const newProject = location.state?.newProject || location.state?.newlyCreatedProject || sessionStorage.getItem('newlyCreatedProject');
        if (newProject) {
            updates.project = newProject;
            setProjects(prev => prev.some(p => (p.project_name || p.name) === newProject) ? prev : [...prev, { project_name: newProject, name: newProject }]);
            setTimeout(() => sessionStorage.removeItem('newlyCreatedProject'), 500);
        }

        const newWarehouse = location.state?.newWarehouse || location.state?.newlyCreatedWarehouse || sessionStorage.getItem('newlyCreatedWarehouse') || sessionStorage.getItem('lastCreatedWarehouse');
        if (newWarehouse) {
            updates.set_source_warehouse = newWarehouse;
            setWarehouses(prev => prev.some(w => (w.warehouse_name || w.name) === newWarehouse) ? prev : [...prev, { warehouse_name: newWarehouse, name: newWarehouse }]);
            setTimeout(() => {
                sessionStorage.removeItem('newlyCreatedWarehouse');
                sessionStorage.removeItem('lastCreatedWarehouse');
            }, 500);
        }

        const newPriceList = sessionStorage.getItem('newlyCreatedPriceList');
        if (newPriceList) {
            updates.price_list = newPriceList;
            sessionStorage.removeItem('newlyCreatedPriceList');
        }

        const newTaxCategory = location.state?.newTaxCategory || location.state?.newlyCreatedTaxCategory || sessionStorage.getItem('newlyCreatedTaxCategory');
        if (newTaxCategory) {
            updates.tax_category = newTaxCategory;
            setTaxCategories(prev => prev.some(tc => (tc.title || tc.name || tc.tax_category_name) === newTaxCategory) ? prev : [...prev, { title: newTaxCategory, name: newTaxCategory }]);
            setTimeout(() => sessionStorage.removeItem('newlyCreatedTaxCategory'), 500);
        }

        const newTaxesTemplate = location.state?.newSalesTaxesTemplate || location.state?.newlyCreatedSalesTaxesTemplate || sessionStorage.getItem('newlyCreatedSalesTaxesTemplate');
        if (newTaxesTemplate) {
            updates.sales_taxes_template = newTaxesTemplate;
            setSalesTaxesTemplates(prev => prev.some(st => (st.title || st.name) === newTaxesTemplate) ? prev : [...prev, { title: newTaxesTemplate, name: newTaxesTemplate }]);
            setTimeout(() => sessionStorage.removeItem('newlyCreatedSalesTaxesTemplate'), 500);
        }

        const newCoupon = location.state?.newlyCreatedCoupon || location.state?.newCouponCode || sessionStorage.getItem('newlyCreatedCoupon') || sessionStorage.getItem('newlyCreatedCouponCode');
        if (newCoupon) {
            updates.coupon_code = newCoupon;
            sessionStorage.removeItem('newlyCreatedCoupon');
            sessionStorage.removeItem('newlyCreatedCouponCode');
        }

        if (Object.keys(updates).length > 0) {
            setFormData(prev => ({ ...prev, ...updates }));
            setIsDirty(true);
            if (updates.coupon_code) {
                handleCouponChange(updates.coupon_code);
            }
        }
    }, [isLoading, location.state]);

    const handleCouponChange = async (couponCode) => {
        setFormData(prev => ({ ...prev, coupon_code: couponCode }));
        if (!couponCode) {
            setFormData(prev => ({
                ...prev,
                coupon_discount_amount: 0,
                additional_discount_percent: 0,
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
                            additional_discount_percent: fullCoupon.discount_percentage || 0,
                            additional_discount_amount: 0
                        }));
                        setIsDirty(true);
                    } else if (fullCoupon.coupon_type === 'Amount') {
                        setFormData(prev => ({
                            ...prev,
                            additional_discount_percent: 0,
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

    // Fetch exchange rate calculation
    const fetchExchangeRate = async (targetCurrency) => {
        if (!targetCurrency) return;
        const targetCode = typeof targetCurrency === 'string' ? targetCurrency.trim().substring(0, 3) : '';
        const baseCompanyCurrency = companyCurrency ? companyCurrency.trim().substring(0, 3) : '';
        if (!targetCode || !baseCompanyCurrency) return;

        if (targetCode === baseCompanyCurrency) {
            setFormData(prev => ({
                ...prev,
                exchange_rate: 1,
                base_currency: baseCompanyCurrency
            }));
            return;
        }

        try {
            const data = await getExchangeRate(baseCompanyCurrency, targetCode);
            if (data.rate) {
                setFormData(prev => ({
                    ...prev,
                    exchange_rate: data.rate,
                    base_currency: data.to_currency
                }));
            }
        } catch (error) {
            // Silently fallback if custom exchange rate table is unconfigured
            setFormData(prev => ({
                ...prev,
                exchange_rate: prev.exchange_rate || 1,
                base_currency: prev.base_currency || baseCompanyCurrency
            }));
        }
    };

    useEffect(() => {
        if (companyCurrency && !formData.currency) {
            setFormData(prev => ({
                ...prev,
                currency: prev.currency || companyCurrency,
                base_currency: prev.base_currency || companyCurrency
            }));
        }
    }, [companyCurrency, formData.currency]);

    useEffect(() => {
        if (formData.currency && companyCurrency && !formData.base_currency) {
            fetchExchangeRate(formData.currency);
        }
    }, [formData.currency, companyCurrency, formData.base_currency]);

    // Totals Calculation Effect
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
        let discount = formData.additional_discount_amount || 0;

        if (Number(formData.additional_discount_percent) > 0) {
            let base = formData.additional_discount_on === "Net Total" ? tSubtotal : netBeforeDiscount;
            discount = (base * Number(formData.additional_discount_percent)) / 100;
        }

        let grandTotal = netBeforeDiscount - discount;

        setFormData(prev => {
            const newBaseAmount = grandTotal * (Number(prev.exchange_rate) || 1);
            if (
                Number(prev.total_quantity) === tQty &&
                Number(prev.subtotal) === tSubtotal &&
                Number(prev.net_total) === tSubtotal &&
                Number(prev.total_taxes) === tTaxes &&
                Number(prev.grand_total) === grandTotal &&
                Number(prev.additional_discount_amount) === discount &&
                Number(prev.base_amount) === newBaseAmount
            ) {
                return prev;
            }
            return {
                ...prev,
                total_quantity: tQty,
                subtotal: tSubtotal,
                net_total: tSubtotal,
                total_taxes: tTaxes,
                grand_total: Math.max(0, grandTotal),
                additional_discount_amount: discount,
                base_amount: newBaseAmount.toFixed(2)
            };
        });
    }, [items, sales_taxes, formData.additional_discount_percent, formData.additional_discount_on, formData.exchange_rate]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        if (name === "currency" && value) {
            fetchExchangeRate(value);
        }
        setFormData(prev => {
            const newData = { ...prev, [name]: type === 'checkbox' ? checked : value };
            if (name === "customer" && value) {
                const foundCustomer = customers.find(c => c.customer_name === value || c.name === value || c.id === value);
                if (foundCustomer && (foundCustomer.disabled || String(foundCustomer.status).toLowerCase() === 'disabled')) {
                    alert(`Customer "${foundCustomer.customer_name || value}" is disabled and cannot be selected for a Delivery Note.`);
                    return { ...prev, customer: "" };
                }
                if (foundCustomer && foundCustomer.price_list) {
                    newData.price_list = foundCustomer.price_list;
                }
            }
            return newData;
        });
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
            defaultWarehouse: formData.set_source_warehouse || "",
            onSuccess: () => {
                setFormData(prev => ({ ...prev, scan_barcode: "" }));
                setIsDirty(true);
            },
        });
        setIsScanningBarcode(false);
    };

    const handleTableChange = (setter, rowId, field, value) => {
        setter(prev => prev.map(row => (row.id === rowId ? { ...row, [field]: value } : row)));
        setIsDirty(true);
    };

    const handleAddRow = (setter, emptyRow) => {
        setter(prev => [...prev, emptyRow]);
        setIsDirty(true);
    };

    const handleRemoveRow = (setter, rowId) => {
        setter(prev => prev.filter(row => row.id !== rowId));
        setIsDirty(true);
    };

    const getPayload = (statusOverride) => {
        const cleanData = { ...formData };

        const readOnlyFields = ['id', 'created_at', 'updated_at', 'owner', 'creation', 'modified', 'modified_by', 'docstatus'];
        for (let field of readOnlyFields) {
            delete cleanData[field];
        }

        const floatFields = ['total_quantity', 'subtotal', 'total_taxes', 'grand_total', 'additional_discount_percent', 'additional_discount_amount'];
        for (let field of floatFields) {
            cleanData[field] = (cleanData[field] === "" || cleanData[field] === null) ? 0.0 : (parseFloat(cleanData[field]) || 0.0);
        }

        if (cleanData.date === "") cleanData.date = null;
        if (cleanData.posting_time === "") cleanData.posting_time = null;

        const primaryAddr = addresses.find(a => a.is_primary_address) || addresses[0];
        const shippingAddr = addresses.find(a => a.is_shipping_address) || primaryAddr;
        const finalCustomerAddress = primaryAddr ? (primaryAddr.address_title || primaryAddr.id) : formData.customer_address;
        const finalShippingAddress = shippingAddr ? (shippingAddr.address_title || shippingAddr.id) : formData.shipping_address_name;
        const finalDispatchAddress = finalCustomerAddress;

        return {
            ...cleanData,
            customer_address: finalCustomerAddress,
            shipping_address_name: finalShippingAddress,
            dispatch_address_name: finalDispatchAddress,
            items: items.map(item => ({
                item_code: item.item_code,
                qty: parseFloat(item.qty) || 0,
                rate: parseFloat(item.rate) || 0,
                amount: parseFloat(item.amount) || 0,
                batch_no: item.batch_no || null,
                serial_no: item.serial_no || null,
                manufacturing_date: item.manufacturing_date || null,
                expiry_date: item.expiry_date || null,
                serial_batch_bundle: item.serial_batch_bundle || null
            })),
            sales_taxes: sales_taxes.filter(t => t.type && t.account_head).map(tax => ({
                type: tax.type,
                account_head: tax.account_head,
                tax_rate: parseFloat(tax.tax_rate) || 0,
                amount: parseFloat(tax.amount) || 0,
                total: parseFloat(tax.total) || 0
            })),
            sales_team: salesTeam.map(member => ({
                sales_person: member.sales_person,
                allocated_percentage: parseFloat(member.allocated_percentage || member.contribution) || 0,
                allocated_amount: parseFloat(member.allocated_amount || member.contribution_net_total) || 0
            })),
            assigned_to: assignedTo,
            tags: tags.length > 0 ? tags.join(",") : null,
            doc_status: statusOverride || docStatus,
            tc_details: tcDetails,
            custom_fields: { ...(formData.custom_fields || {}) },
            amended_from: cleanData.amended_from ? String(cleanData.amended_from) : null
        };
    };

    const handleSubmit = async (e) => {
        if (e) e.preventDefault();

        if (typeof validateDeliveryForm === 'function' && !validateDeliveryForm()) {
            return;
        }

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

        // Check if selected customer is disabled
        const selectedCust = customers.find(c => (c.customer_name || c.name || c.id) === formData.customer || c.id === formData.customer);
        if (selectedCust && (selectedCust.disabled || String(selectedCust.status).toLowerCase() === 'disabled')) {
            alert(`Cannot save Delivery Note. Customer "${selectedCust.customer_name || formData.customer}" is disabled.`);
            return;
        }

        for (let i = 0; i < items.length; i++) {
            if (items[i].item_code) {
                const qty = Number(items[i].qty);
                if (!items[i].qty || qty === 0 || (!formData.is_return && qty < 0) || (formData.is_return && qty > 0)) {
                    alert(`Please enter a valid ${formData.is_return ? 'negative ' : ''}Quantity for Item ${i + 1} (${items[i].item_code})`);
                    return;
                }
            }
        }

        try {
            const payload = getPayload();
            const token = localStorage.getItem("token") || localStorage.getItem("access_token");
            const headers = { "Content-Type": "application/json", ...(token && { "Authorization": `Bearer ${token}` }) };

            const response = await fetch(`${API_BASE_URL}/delivery-notes/${deliveryNoteId}`, {
                method: "PUT", headers, body: JSON.stringify(payload)
            });

            if (response.ok) {
                justSaved.current = true;
                setIsDirty(false);
                setIsSaved(true);

                // Upload pending attachments if any
                if (pendingAttachments.length > 0 && deliveryNoteId) {
                    const uploadToken = localStorage.getItem("access_token") || localStorage.getItem("token");
                    for (const file of pendingAttachments) {
                        const formDataUpload = new FormData();
                        formDataUpload.append("file", file);
                        await fetch(`${API_BASE_URL}/document-attachments/delivery-notes/${deliveryNoteId}`, {
                            method: "POST",
                            headers: { ...(uploadToken && { "Authorization": `Bearer ${uploadToken}` }) },
                            body: formDataUpload
                        });
                    }
                    setPendingAttachments([]);
                    setSidebarRefresh(prev => prev + 1);
                }
            } else {
                const errorText = await response.text();
                try {
                    const errorData = JSON.parse(errorText);
                    alert(`Failed to update: ${errorData.detail || errorText}`);
                } catch (e) {
                    alert(`Failed to update: ${errorText}`);
                }
            }
        } catch (error) {
            alert("Network error occurred while saving.");
        }
    };

    const handleSubmitDocument = async () => {
        const confirmSubmit = window.confirm("Would you like to submit?");
        if (!confirmSubmit) return;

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

        // Check if selected customer is disabled
        const selectedCust = customers.find(c => (c.customer_name || c.name || c.id) === formData.customer || c.id === formData.customer);
        if (selectedCust && (selectedCust.disabled || String(selectedCust.status).toLowerCase() === 'disabled')) {
            alert(`Cannot save Delivery Note. Customer "${selectedCust.customer_name || formData.customer}" is disabled.`);
            return;
        }

        for (let i = 0; i < items.length; i++) {
            if (items[i].item_code) {
                const qty = Number(items[i].qty);
                if (!items[i].qty || qty === 0 || (!formData.is_return && qty < 0) || (formData.is_return && qty > 0)) {
                    alert(`Please enter a valid ${formData.is_return ? 'negative ' : ''}Quantity for Item ${i + 1} (${items[i].item_code})`);
                    return;
                }
            }
        }

        try {
            const payload = getPayload("Submitted");
            const token = localStorage.getItem("token") || localStorage.getItem("access_token");
            const headers = { "Content-Type": "application/json", ...(token && { "Authorization": `Bearer ${token}` }) };
            const res = await fetch(`${API_BASE_URL}/delivery-notes/${deliveryNoteId}`, {
                method: "PUT", headers, body: JSON.stringify(payload)
            });
            if (res.ok) {
                setDocStatus("Submitted");
                setIsDirty(false);
                alert("Delivery Note submitted successfully!");
                window.location.reload();
            } else {
                const errText = await res.text();
                let errMsg = "Failed to submit document";
                try {
                    const errJson = JSON.parse(errText);
                    errMsg = errJson.detail || errMsg;
                } catch {
                    if (errText) errMsg = errText;
                }
                alert(errMsg);
            }
        } catch (e) {
            alert("Error connecting to server");
        }
    };

    const handleCancelDocument = async () => {
        if (!window.confirm("Are you sure you want to cancel this delivery note?")) return;
        try {
            const payload = getPayload("Cancelled");
            const token = localStorage.getItem("token") || localStorage.getItem("access_token");
            const headers = { "Content-Type": "application/json", ...(token && { "Authorization": `Bearer ${token}` }) };
            const res = await fetch(`${API_BASE_URL}/delivery-notes/${deliveryNoteId}`, {
                method: "PUT", headers, body: JSON.stringify(payload)
            });
            if (res.ok) {
                setDocStatus("Cancelled");
                setIsDirty(false);
            } else {
                alert("Failed to cancel document");
            }
        } catch (e) {
            alert("Error connecting to server");
        }
    };

    const handleAmendDocument = async () => {
        if (!window.confirm("Are you sure you want to amend this delivery note? It will revert to a draft.")) return;
        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const res = await fetch(`${API_BASE_URL}/delivery-notes/${id}/amend`, {
                method: "POST",
                headers: { ...(token && { "Authorization": `Bearer ${token}` }) }
            });
            if (res.ok) {
                alert("Delivery note amended successfully.");
                window.location.reload();
            } else {
                const errorData = await res.json();
                alert(`Failed to amend: ${errorData.detail || "Unknown error"}`);
            }
        } catch (e) {
            alert("Error connecting to server");
        }
    };

    const handleDeleteDeliveryNote = async () => {
        if (!window.confirm(`Are you sure you want to delete Delivery Note #${id}? This action cannot be undone.`)) return;
        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const res = await fetch(`${API_BASE_URL}/delivery-notes/${id}`, {
                method: "DELETE",
                headers: { ...(token && { "Authorization": `Bearer ${token}` }) }
            });
            if (res.ok) {
                sessionStorage.removeItem(`dnDetailsFormData_${id}`);
                sessionStorage.removeItem(`dnDetailsItemsData_${id}`);
                sessionStorage.removeItem(`dnDetailsSalesTaxesData_${id}`);
                navigate("/delivery-notes");
            } else {
                const err = await res.json();
                alert(`Failed to delete: ${err.detail || "Unknown error"}`);
            }
        } catch (e) {
            alert("Error connecting to server");
        }
    };

    const handleTabChange = (tabId) => {
        setActiveSection(tabId);
        document.querySelector('.clp-workspace')?.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const renderNavButtons = () => {
        const currentIndex = STEP_CONFIG.findIndex(s => s.id === activeSection);
        const hasPrev = currentIndex > 0;
        const hasNext = currentIndex >= 0 && currentIndex < STEP_CONFIG.length - 1;
        const isLast = currentIndex === STEP_CONFIG.length - 1;

        return (
            <div className="nav-buttons-container" style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px', paddingTop: '16px', borderTop: '1px solid var(--lp-border, #e9ecf2)', order: 999 }}>
                <div>
                    {hasPrev && (
                        <button type="button" className="clp-btn-nav clp-btn-nav-primary" onClick={() => handleTabChange(STEP_CONFIG[currentIndex - 1].id)}>
                            <ChevronLeft size={16} /> Previous
                        </button>
                    )}
                </div>
                <div>
                    {hasNext && (
                        <button type="button" className="clp-btn-nav clp-btn-nav-primary" onClick={() => handleTabChange(STEP_CONFIG[currentIndex + 1].id)}>
                            Next <ChevronRight size={15} />
                        </button>
                    )}
                    {isLast && docStatus === "Draft" && (
                        <button type="button" className="clp-btn-nav clp-btn-nav-primary" onClick={handleSubmit}>
                            <Check size={14} />
                            Save Delivery Note
                        </button>
                    )}
                </div>
            </div>
        );
    };

    const activeCurrency = formData.currency || companyCurrency || '';
    const grandTotalFormatted = Number(formData.grand_total || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const grandTotalDisplay = `${activeCurrency} ${grandTotalFormatted}`;

    const css = `
    /* ── LP DESIGN TOKENS: LIGHT MODE ── */
    :root,
    html[data-theme="light"],
    [data-theme="light"] {
      --lp-bg-main: #f8fafc;
      --lp-bg-header: #ffffff;
      --lp-bg-card: #ffffff;
      --lp-bg-card-hover: #f8fafc;
      --lp-bg-card-secondary: #f8fafc;
      --lp-bg-input: #ffffff;
      --lp-bg-input-hover: #f8fafc;
      --lp-border: #edf0f5;
      --lp-border-subtle: #EEF1F6;
      --lp-border-input: #e2e8f0;
      --lp-text-primary: #0f172a;
      --lp-text-secondary: #64748b;
      --lp-text-muted: #94a3b8;
      --lp-accent-primary: #2563eb;
      --lp-accent-hover: #1d4ed8;
      --lp-accent-soft: #eff6ff;
      --lp-accent-soft-text: #1d4ed8;
      --lp-card-shadow: 0 1px 3px rgba(15, 23, 42, 0.06), 0 1px 2px rgba(15, 23, 42, 0.04);
      --lp-metric-icon-bg-blue: #eff6ff;
      --lp-metric-icon-color-blue: #2563eb;
      --lp-metric-icon-bg-slate: #f1f5f9;
      --lp-metric-icon-color-slate: #475569;
      --lp-btn-secondary-bg: #ffffff;
      --lp-btn-secondary-hover: #f8fafc;
      --lp-btn-secondary-border: #E8ECF2;
      --lp-btn-secondary-text: #0f172a;
      --lp-dropdown-bg: #ffffff;
      --lp-dropdown-border: #E8ECF2;
      --lp-dropdown-hover: #f1f5f9;
      --lp-dropdown-text: #0f172a;
      --lp-stepper-box-bg: #ffffff;
      --lp-uiverse-btn-bg: #ffffff;
      --lp-uiverse-btn-border: #cbd5e1;
      --lp-uiverse-btn-text: #1e293b;
      --clp-bg: #F8FAFC;
      --clp-header-bg: #FFFFFF;
      --clp-card-bg: #FFFFFF;
      --clp-card-header-bg: #FFFFFF;
      --clp-card-hover: #FFFFFF;
      --clp-card-subtle: #F8FAFC;
      --clp-border: #E2E8F0;
      --clp-border-subtle: #F1F5F9;
      --clp-border-focus: #2563EB;
      --clp-input-bg: #FFFFFF;
      --clp-input-border: #CBD5E1;
      --clp-input-hover: #94A3B8;
      --clp-input-focus-ring: rgba(37, 99, 235, 0.18);
      --clp-text-primary: #0F172A;
      --clp-text-secondary: #475569;
      --clp-text-muted: #94A3B8;
      --clp-primary: #2563EB;
      --clp-primary-hover: #1D4ED8;
      --clp-primary-tint: #EFF6FF;
    }

    /* ── LP DESIGN TOKENS: DARK MODE (Emerald Quotation Theme) ── */
    html[data-theme="dark"],
    [data-theme="dark"],
    html[data-theme="dark"] .opp-detail-page,
    [data-theme="dark"] .opp-detail-page,
    html[data-theme="dark"] .clp-page,
    [data-theme="dark"] .clp-page {
      --lp-bg-main: #0B1118;
      --lp-bg-header: #080D13;
      --lp-bg-card: #151D27;
      --lp-bg-card-hover: #1A2430;
      --lp-bg-card-secondary: #1B2634;
      --lp-bg-input: #1B2634;
      --lp-bg-input-hover: #202C39;
      --lp-border: #293646;
      --lp-border-subtle: #202C39;
      --lp-border-input: #293646;
      --lp-text-primary: #F1F5F9;
      --lp-text-secondary: #94A3B8;
      --lp-text-muted: #718096;
      --lp-accent-primary: #00A878;
      --lp-accent-hover: #10B981;
      --lp-accent-soft: rgba(0, 168, 120, 0.12);
      --lp-accent-soft-text: #34d399;
      --lp-card-shadow: 0 4px 20px rgba(0, 0, 0, 0.25);
      --lp-metric-icon-bg-blue: rgba(37, 99, 235, 0.15);
      --lp-metric-icon-color-blue: #60a5fa;
      --lp-metric-icon-bg-slate: #1B2634;
      --lp-metric-icon-color-slate: #94A3B8;
      --lp-btn-secondary-bg: #1B2634;
      --lp-btn-secondary-hover: #202C39;
      --lp-btn-secondary-border: #293646;
      --lp-btn-secondary-text: #F1F5F9;
      --lp-dropdown-bg: #151D27;
      --lp-dropdown-border: #293646;
      --lp-dropdown-hover: #1B2634;
      --lp-dropdown-text: #F1F5F9;
      --lp-stepper-box-bg: #151D27;
      --lp-uiverse-btn-bg: #151D27;
      --lp-uiverse-btn-border: #293646;
      --lp-uiverse-btn-text: #F1F5F9;
      --clp-bg: #0B1118;
      --clp-header-bg: #0D141D;
      --clp-card-bg: #151D27;
      --clp-card-header-bg: #151D27;
      --clp-card-hover: #1A2430;
      --clp-card-subtle: #1B2634;
      --clp-border: #293646;
      --clp-border-subtle: #202C39;
      --clp-border-focus: #00A878;
      --clp-input-bg: #1B2634;
      --clp-input-border: #293646;
      --clp-input-hover: #3E4F63;
      --clp-input-focus-ring: rgba(0, 168, 120, 0.25);
      --clp-text-primary: #F1F5F9;
      --clp-text-secondary: #94A3B8;
      --clp-text-muted: #718096;
      --clp-primary: #00A878;
      --clp-primary-hover: #10B981;
      --clp-primary-tint: rgba(0, 168, 120, 0.12);
      --clp-primary-tint-hover: rgba(0, 168, 120, 0.20);
      --clp-primary-glow: rgba(0, 168, 120, 0.30);
      --clp-accent-blue: #00A878;
      --clp-btn-ghost-bg: #1B2634;
      --clp-btn-ghost-text: #CBD5E1;
      --clp-btn-ghost-hover: #202C39;
    }

    .opp-detail-page {
      width: 100%;
      height: 100%;
      flex: 1 1 auto;
      display: flex;
      flex-direction: column;
      background: var(--lp-bg-main, #f8f9fc);
      color: var(--lp-text-primary, #0f172a);
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      overflow: hidden;
      box-sizing: border-box;
    }

    .clp-header {
      min-height: 48px;
      height: 48px;
      flex-shrink: 0;
    }

    .clp-metric-strip {
      flex-shrink: 0;
    }

    .clp-workspace {
      flex: 1 1 auto;
      min-height: 0;
      overflow-y: auto;
      overflow-x: hidden;
      padding: 16px 24px 32px;
      box-sizing: border-box;
      width: 100%;
    }

    .clp-main-content-layout {
      display: grid !important;
      grid-template-columns: minmax(0, 1fr) 330px !important;
      gap: 20px !important;
      align-items: flex-start !important;
      width: 100% !important;
      box-sizing: border-box !important;
    }

    @media (max-width: 1023px) {
      .clp-main-content-layout {
        grid-template-columns: minmax(0, 1fr) !important;
      }
    }

    .clp-form-column {
      width: 100% !important;
      min-width: 0 !important;
      display: flex !important;
      flex-direction: column !important;
      gap: 10px !important;
    }

    .clp-stepper-bar {
      width: 100% !important;
      max-width: 100% !important;
      background: transparent !important;
      padding: 0 0 2px 0 !important;
      margin: 0 !important;
      display: flex !important;
      align-items: center !important;
      justify-content: flex-start !important;
      gap: 8px !important;
      position: relative !important;
      box-sizing: border-box !important;
      overflow-x: visible !important;
    }

    .clp-btn-nav {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      height: 30px;
      padding: 0 12px;
      border-radius: 6px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s ease;
      border: 1px solid #2563eb !important;
      background: #2563eb !important;
      color: #ffffff !important;
      box-sizing: border-box;
      white-space: nowrap;
      box-shadow: 0 2px 6px rgba(37, 99, 235, 0.25);
    }
    .clp-btn-nav:hover {
      background: #1d4ed8 !important;
      border-color: #1d4ed8 !important;
      box-shadow: 0 4px 12px rgba(37, 99, 235, 0.35);
    }

    [data-theme="dark"] .clp-btn-nav,
    html[data-theme="dark"] .clp-btn-nav {
      background: #2563eb !important;
      border-color: #2563eb !important;
      color: #ffffff !important;
      box-shadow: 0 2px 6px rgba(37, 99, 235, 0.3);
    }
    [data-theme="dark"] .clp-btn-nav:hover,
    html[data-theme="dark"] .clp-btn-nav:hover {
      background: #1d4ed8 !important;
      border-color: #1d4ed8 !important;
      box-shadow: 0 4px 12px rgba(37, 99, 235, 0.45);
    }

    /* ── 3D BLUE SAVE CHANGES BUTTON ── */
    .primary-btn-3d,
    .clp-save-btn-compact {
      cursor: pointer;
    }
    .primary-btn-3d .button-inner,
    .clp-header .primary-btn-3d .button-inner,
    [data-theme="dark"] .clp-header .primary-btn-3d .button-inner,
    html[data-theme="dark"] .clp-header .primary-btn-3d .button-inner,
    [data-theme="light"] .clp-header .primary-btn-3d .button-inner,
    html[data-theme="light"] .clp-header .primary-btn-3d .button-inner {
      background-image: linear-gradient(135deg, #2563eb, #1d4ed8) !important;
      background-color: #2563eb !important;
      border: 1px solid rgba(255, 255, 255, 0.35) !important;
      box-shadow:
        0 0 0 0 inset rgba(5, 5, 5, 0.1),
        -0.05em -0.05em 0.05em 0 inset rgba(0, 0, 0, 0.25),
        0 0.05em 0.2em inset rgba(255, 255, 255, 0.35),
        0 2px 8px rgba(37, 99, 235, 0.4) !important;
    }
    .primary-btn-3d:hover .button-inner,
    .clp-header .primary-btn-3d:hover .button-inner,
    [data-theme="dark"] .clp-header .primary-btn-3d:hover .button-inner,
    html[data-theme="dark"] .clp-header .primary-btn-3d:hover .button-inner,
    [data-theme="light"] .clp-header .primary-btn-3d:hover .button-inner,
    html[data-theme="light"] .clp-header .primary-btn-3d:hover .button-inner {
      background-image: linear-gradient(135deg, #3b82f6, #1d4ed8) !important;
      background-color: #1d4ed8 !important;
      box-shadow:
        0 0 0 0 inset rgba(5, 5, 5, 0.1),
        0 0 0.05em 0.2em inset rgba(255, 255, 255, 0.45),
        0 4px 14px rgba(37, 99, 235, 0.5) !important;
    }
    .primary-btn-3d .button-inner span,
    .clp-header .primary-btn-3d .button-inner span,
    [data-theme="dark"] .clp-header .primary-btn-3d .button-inner span,
    html[data-theme="dark"] .clp-header .primary-btn-3d .button-inner span,
    [data-theme="light"] .clp-header .primary-btn-3d .button-inner span,
    html[data-theme="light"] .clp-header .primary-btn-3d .button-inner span {
      color: #ffffff !important;
      font-weight: 700 !important;
      text-shadow: 0 1px 2px rgba(0, 0, 0, 0.25) !important;
      display: inline-flex !important;
      align-items: center !important;
      gap: 6px !important;
    }

    .so-totals-grid-split { display: grid; grid-template-columns: repeat(2, 1fr); gap: 24px; width: 100%; margin-top: 14px; }
    .so-totals-split-pair { display: flex; align-items: center; gap: 8px; min-width: 0; }
    .so-totals-split-label { flex: 2; border: 1px solid #e2e8f0; border-radius: 7px; height: 38px; background: #f8fafc; display: flex; align-items: center; padding: 0 12px; font-size: 13px; color: #475569; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .so-totals-split-value { flex: 1; min-width: 140px; border: 1px solid #e2e8f0; border-radius: 7px; height: 38px; background: #f8fafc; display: flex; align-items: center; padding: 0 12px; position: relative; overflow: hidden; }
    .so-totals-currency { position: absolute; left: 12px; color: #94a3b8; font-size: 13.5px; pointer-events: none; display: flex; align-items: center; height: 100%; top: 0; }
    .so-totals-field-input { flex: 1; min-width: 0; width: 100%; border: none; background: transparent; font-size: 13.5px; font-family: 'DM Sans', sans-serif; color: #64748b; outline: none; text-align: right; height: 100%; padding: 0; }
    .so-totals-field-input.bold { font-weight: 700; color: #0f172a; font-size: 14.5px; }

    /* Right Live Summary Sidebar (QuotationDetail Style) */
    .clp-live-summary-sidebar {
      position: sticky !important;
      top: 0 !important;
      height: calc(100vh - 170px) !important;
      max-height: calc(100vh - 170px) !important;
      background: var(--lp-bg-card, #ffffff) !important;
      border: 1px solid var(--lp-border, #edf0f5) !important;
      border-radius: 14px !important;
      box-shadow: 0 4px 20px rgba(15, 23, 42, 0.04) !important;
      display: flex !important;
      flex-direction: column !important;
      overflow: hidden !important;
      transition: all 0.2s ease;
      box-sizing: border-box !important;
      width: 100% !important;
      min-height: 0 !important;
    }
    @media (max-width: 1023px) {
      .clp-live-summary-sidebar {
        position: static !important;
        height: auto !important;
        max-height: none !important;
        overflow: visible !important;
        width: 100% !important;
      }
    }

    .clp-summary-header {
      padding: 12px 14px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid var(--lp-border-subtle, #EEF1F6);
      background: var(--lp-bg-card, #ffffff);
      flex-shrink: 0;
      position: sticky;
      top: 0;
      z-index: 5;
    }
    .clp-summary-header-left {
      display: flex;
      align-items: center;
      gap: 7px;
      font-size: 13.5px;
      font-weight: 700;
      color: var(--lp-text-primary, #0f172a);
    }
    .clp-summary-sparkle-icon {
      color: #2563eb;
    }
    .clp-summary-doctype-badge {
      font-size: 11px;
      font-weight: 600;
      padding: 2px 8px;
      border-radius: 5px;
      background: #eff6ff;
      color: #2563eb;
      border: 1px solid #bfdbfe;
      letter-spacing: 0.01em;
    }

    .clp-summary-actions-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 6px;
      padding: 10px 12px;
      border-bottom: 1px solid var(--lp-border-subtle, #EEF1F6);
      background: var(--lp-bg-card-secondary, #f8fafc);
      flex-shrink: 0;
    }
    .clp-summary-action-btn {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 4px;
      padding: 7px 4px;
      border-radius: 9px;
      background: var(--lp-bg-card, #ffffff);
      border: 1px solid var(--lp-border, #edf0f5);
      cursor: pointer;
      transition: all 0.15s ease;
      text-decoration: none;
      color: var(--lp-text-secondary, #64748b);
    }
    .clp-summary-action-btn:hover:not(:disabled) {
      border-color: #93c5fd;
      transform: translateY(-1px);
      box-shadow: 0 2px 6px rgba(15, 23, 42, 0.05);
    }
    .clp-summary-action-label {
      font-size: 10.5px;
      font-weight: 600;
      color: var(--lp-text-primary, #0f172a);
    }
    .clp-summary-action-icon { display: flex; align-items: center; justify-content: center; }
    .clp-summary-action-icon.call   { color: #10b981; }
    .clp-summary-action-icon.email  { color: #3b82f6; }
    .clp-summary-action-icon.edit   { color: #8b5cf6; }
    .clp-summary-action-icon.delete { color: #ef4444; }

    .clp-summary-accordion-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
      padding: 10px 12px 24px;
      flex: 1 1 auto;
      min-height: 0;
      height: 100%;
      overflow-y: auto !important;
      overflow-x: hidden;
      overscroll-behavior: contain;
    }

    .clp-summary-section-box {
      border: 1px solid var(--lp-border, #edf0f5);
      border-radius: 10px;
      background: var(--lp-bg-card, #ffffff);
      overflow: hidden;
      flex-shrink: 0;
      transition: border-color 0.18s ease;
    }
    .clp-summary-section-box.is-active-step {
      border-color: #93c5fd;
      box-shadow: 0 0 0 1px rgba(37, 99, 235, 0.15);
    }

    .clp-summary-section-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 9px 12px;
      cursor: pointer;
      user-select: none;
      background: var(--lp-bg-card-secondary, #f8fafc);
      transition: background 0.15s ease;
    }
    .clp-summary-section-header:hover {
      background: #f1f5f9;
    }

    .clp-summary-section-title-wrap {
      display: flex;
      align-items: center;
      gap: 7px;
      font-size: 12px;
      font-weight: 700;
      color: var(--lp-text-primary, #0f172a);
    }

    .clp-summary-count-badge {
      width: 19px;
      height: 19px;
      border-radius: 50%;
      background: #f1f5f9;
      color: #64748b;
      font-size: 10.5px;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .clp-summary-count-badge.has-filled {
      background: #dbeafe;
      color: #1d4ed8;
    }

    .clp-summary-section-body {
      padding: 8px 12px 10px;
      display: flex;
      flex-direction: column;
      gap: 7px;
      border-top: 1px solid var(--lp-border-subtle, #EEF1F6);
      background: var(--lp-bg-card, #ffffff);
    }

    .clp-summary-field-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 11.5px;
      gap: 8px;
    }
    .clp-summary-field-label {
      color: var(--lp-text-muted, #94a3b8);
      font-weight: 500;
      white-space: nowrap;
    }
    .clp-summary-field-val {
      font-weight: 600;
      color: var(--lp-text-primary, #0f172a);
      text-align: right;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 155px;
    }

    /* ── DARK MODE COMPREHENSIVE OVERRIDES ── */
    html[data-theme="dark"] .opp-detail-page,
    [data-theme="dark"] .opp-detail-page,
    html[data-theme="dark"] .clp-page,
    [data-theme="dark"] .clp-page {
      background: #0B1118 !important;
      color: #F1F5F9 !important;
    }

    html[data-theme="dark"] .clp-header,
    [data-theme="dark"] .clp-header {
      background: #080D13 !important;
      border-bottom-color: #293646 !important;
    }

    html[data-theme="dark"] .clp-metric-strip,
    [data-theme="dark"] .clp-metric-strip {
      background: #0D141D !important;
      border-bottom-color: #293646 !important;
    }

    html[data-theme="dark"] .clp-metric-card,
    [data-theme="dark"] .clp-metric-card {
      background: #151D27 !important;
      border-color: #293646 !important;
    }

    html[data-theme="dark"] .clp-workspace,
    [data-theme="dark"] .clp-workspace {
      background: #0B1118 !important;
    }

    /* Totals */
    html[data-theme="dark"] .so-totals-split-label, [data-theme="dark"] .so-totals-split-label { background: #0D141D !important; border-color: #263445 !important; color: #94A3B8 !important; }
    html[data-theme="dark"] .so-totals-split-value, [data-theme="dark"] .so-totals-split-value { background: #0D141D !important; border-color: #263445 !important; }
    html[data-theme="dark"] .so-totals-field-input, [data-theme="dark"] .so-totals-field-input { color: #94A3B8 !important; }
    html[data-theme="dark"] .so-totals-field-input.bold, [data-theme="dark"] .so-totals-field-input.bold { color: #F8FAFC !important; }

    /* Stepper Tabs */
    [data-theme="dark"] .clp-step-item, html[data-theme="dark"] .clp-step-item { background: #151D27 !important; border-color: #293646 !important; }
    [data-theme="dark"] .clp-step-item.active, html[data-theme="dark"] .clp-step-item.active { background: linear-gradient(rgba(0,168,120,0.18),rgba(0,168,120,0.18)),#151D27 !important; border-color: #00A878 !important; box-shadow: 0 2px 6px rgba(0,168,120,0.2) !important; }
    [data-theme="dark"] .clp-step-item:not(.active), html[data-theme="dark"] .clp-step-item:not(.active) { background: #151D27 !important; border-color: #293646 !important; }
    [data-theme="dark"] .clp-step-badge, html[data-theme="dark"] .clp-step-badge { background: #1e293b !important; color: #94a3b8 !important; }
    [data-theme="dark"] .clp-step-item.active .clp-step-badge, html[data-theme="dark"] .clp-step-item.active .clp-step-badge { background: #00A878 !important; color: #FFFFFF !important; }
    [data-theme="dark"] .clp-step-title, html[data-theme="dark"] .clp-step-title { color: #F1F5F9 !important; }
    [data-theme="dark"] .clp-step-item.active .clp-step-title, html[data-theme="dark"] .clp-step-item.active .clp-step-title { color: #34d399 !important; }

    /* Section Cards */
    [data-theme="dark"] .clp-section-card,
    html[data-theme="dark"] .clp-section-card {
      background: #151D27 !important;
      border-color: #293646 !important;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.25) !important;
    }
    [data-theme="dark"] .clp-section-card:hover,
    html[data-theme="dark"] .clp-section-card:hover {
      border-color: #00A878 !important;
    }
    [data-theme="dark"] .clp-section-header,
    html[data-theme="dark"] .clp-section-header {
      background: #151D27 !important;
      border-bottom-color: #202C39 !important;
    }
    [data-theme="dark"] .clp-section-body,
    html[data-theme="dark"] .clp-section-body {
      background: #151D27 !important;
    }
    [data-theme="dark"] .clp-section-number-badge,
    html[data-theme="dark"] .clp-section-number-badge {
      background: rgba(0,168,120,0.12) !important;
      color: #00A878 !important;
      border: 1px solid rgba(0,168,120,0.25) !important;
    }
    [data-theme="dark"] .clp-section-title,
    html[data-theme="dark"] .clp-section-title {
      color: #F1F5F9 !important;
    }
    [data-theme="dark"] .clp-section-desc,
    html[data-theme="dark"] .clp-section-desc {
      color: #94A3B8 !important;
    }
    [data-theme="dark"] .clp-label,
    html[data-theme="dark"] .clp-label {
      color: #94A3B8 !important;
    }

    /* Form Inputs */
    [data-theme="dark"] .clp-input,
    [data-theme="dark"] .clp-select,
    [data-theme="dark"] .searchable-input,
    [data-theme="dark"] .so-select,
    [data-theme="dark"] .clp-textarea,
    html[data-theme="dark"] .clp-input,
    html[data-theme="dark"] .clp-select,
    html[data-theme="dark"] .searchable-input,
    html[data-theme="dark"] .so-select,
    html[data-theme="dark"] .clp-textarea {
      background: #1B2634 !important;
      border-color: #293646 !important;
      color: #F1F5F9 !important;
    }
    [data-theme="dark"] .clp-input:hover,
    [data-theme="dark"] .clp-select:hover,
    [data-theme="dark"] .searchable-input:hover,
    [data-theme="dark"] .so-select:hover,
    [data-theme="dark"] .clp-textarea:hover {
      border-color: #3E4F63 !important;
    }
    [data-theme="dark"] .clp-input:focus,
    [data-theme="dark"] .clp-select:focus,
    [data-theme="dark"] .searchable-input:focus,
    [data-theme="dark"] .so-select:focus,
    [data-theme="dark"] .clp-textarea:focus {
      border-color: #00A878 !important;
      box-shadow: 0 0 0 3px rgba(0,168,120,0.25) !important;
    }
    [data-theme="dark"] .clp-input:disabled,
    [data-theme="dark"] .clp-select:disabled,
    [data-theme="dark"] .clp-textarea:disabled,
    html[data-theme="dark"] .clp-input:disabled,
    html[data-theme="dark"] .clp-select:disabled,
    html[data-theme="dark"] .clp-textarea:disabled {
      background: #1B2634 !important;
      color: #94A3B8 !important;
      border-color: #293646 !important;
    }

    /* SearchableSelect Dropdowns */
    [data-theme="dark"] .searchable-select-menu,
    [data-theme="dark"] .searchable-dropdown-portal-menu,
    html[data-theme="dark"] .searchable-select-menu,
    html[data-theme="dark"] .searchable-dropdown-portal-menu {
      background: #151D27 !important;
      border-color: #293646 !important;
      color: #F1F5F9 !important;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4) !important;
    }
    [data-theme="dark"] .searchable-select-option,
    html[data-theme="dark"] .searchable-select-option {
      color: #F1F5F9 !important;
    }
    [data-theme="dark"] .searchable-select-option:hover,
    html[data-theme="dark"] .searchable-select-option:hover {
      background: #1B2634 !important;
    }

    /* Live Summary Sidebar */
    html[data-theme="dark"] .clp-live-summary-sidebar, [data-theme="dark"] .clp-live-summary-sidebar { background: #151D27 !important; border-color: #293646 !important; }
    html[data-theme="dark"] .clp-summary-header, [data-theme="dark"] .clp-summary-header { background: #151D27 !important; border-color: #202C39 !important; color: #F1F5F9 !important; }
    html[data-theme="dark"] .clp-summary-actions-grid, [data-theme="dark"] .clp-summary-actions-grid { background: #1B2634 !important; border-color: #202C39 !important; }
    html[data-theme="dark"] .clp-summary-action-btn, [data-theme="dark"] .clp-summary-action-btn { background: #151D27 !important; border-color: #293646 !important; color: #94A3B8 !important; }
    html[data-theme="dark"] .clp-summary-action-label, [data-theme="dark"] .clp-summary-action-label { color: #CBD5E1 !important; }
    html[data-theme="dark"] .clp-summary-section-box, [data-theme="dark"] .clp-summary-section-box { background: #151D27 !important; border-color: #293646 !important; }
    html[data-theme="dark"] .clp-summary-section-header, [data-theme="dark"] .clp-summary-section-header { background: #1B2634 !important; color: #F1F5F9 !important; }
    html[data-theme="dark"] .clp-summary-section-header:hover, [data-theme="dark"] .clp-summary-section-header:hover { background: #202C39 !important; }
    html[data-theme="dark"] .clp-summary-section-body, [data-theme="dark"] .clp-summary-section-body { background: #151D27 !important; border-color: #202C39 !important; }
    html[data-theme="dark"] .clp-summary-field-val, [data-theme="dark"] .clp-summary-field-val { color: #F1F5F9 !important; }
    html[data-theme="dark"] .clp-summary-identity-header, [data-theme="dark"] .clp-summary-identity-header { background: #151D27 !important; border-color: #202C39 !important; }

    /* Action icon colors stay vivid in dark mode */
    html[data-theme="dark"] .clp-summary-action-icon.call, [data-theme="dark"] .clp-summary-action-icon.call { color: #34d399 !important; }
    html[data-theme="dark"] .clp-summary-action-icon.email, [data-theme="dark"] .clp-summary-action-icon.email { color: #60a5fa !important; }
    html[data-theme="dark"] .clp-summary-action-icon.edit, [data-theme="dark"] .clp-summary-action-icon.edit { color: #a78bfa !important; }
    html[data-theme="dark"] .clp-summary-action-icon.delete, [data-theme="dark"] .clp-summary-action-icon.delete { color: #f87171 !important; }

    /* ItemTable and Tables dark */
    [data-theme="dark"] .so-card, html[data-theme="dark"] .so-card { background: #151D27 !important; border-color: #293646 !important; color: #F1F5F9 !important; }
    [data-theme="dark"] .so-card-header, html[data-theme="dark"] .so-card-header { border-bottom-color: #202C39 !important; }
    [data-theme="dark"] .so-card-title, html[data-theme="dark"] .so-card-title { color: #F1F5F9 !important; }
    [data-theme="dark"] .so-table-wrap, html[data-theme="dark"] .so-table-wrap { border-color: #293646 !important; background: #151D27 !important; }
    [data-theme="dark"] .so-table th, html[data-theme="dark"] .so-table th { background: #0B1118 !important; color: #94A3B8 !important; border-bottom-color: #293646 !important; }
    [data-theme="dark"] .so-table td, html[data-theme="dark"] .so-table td { border-bottom-color: #202C39 !important; color: #F1F5F9 !important; }
    [data-theme="dark"] .so-ti, html[data-theme="dark"] .so-ti { color: #F1F5F9 !important; background: transparent !important; border-color: transparent !important; }
    [data-theme="dark"] .so-ti:hover, [data-theme="dark"] .so-ti:focus, html[data-theme="dark"] .so-ti:hover, html[data-theme="dark"] .so-ti:focus { background: #1B2634 !important; border-color: #293646 !important; }
    [data-theme="dark"] .so-ti.num, html[data-theme="dark"] .so-ti.num { background: #1B2634 !important; border-color: #293646 !important; color: #F1F5F9 !important; }
    [data-theme="dark"] .so-ti.num:focus, html[data-theme="dark"] .so-ti.num:focus { border-color: #00A878 !important; }
    [data-theme="dark"] .ro-cell, html[data-theme="dark"] .ro-cell { background: #1B2634 !important; color: #F1F5F9 !important; border: 1px solid #293646 !important; }
    [data-theme="dark"] .so-btn-ghost, html[data-theme="dark"] .so-btn-ghost { background: #1B2634 !important; border-color: #293646 !important; color: #F1F5F9 !important; }
    [data-theme="dark"] .so-btn-ghost:hover, html[data-theme="dark"] .so-btn-ghost:hover { background: #202C39 !important; border-color: #00A878 !important; }
    [data-theme="dark"] .so-label, html[data-theme="dark"] .so-label { color: #94A3B8 !important; }
    [data-theme="dark"] .so-input, html[data-theme="dark"] .so-input, [data-theme="dark"] .so-input-wrapper input, html[data-theme="dark"] .so-input-wrapper input { background: #1B2634 !important; border-color: #293646 !important; color: #F1F5F9 !important; }

    /* Terms and Conditions */
    [data-theme="dark"] .tc-toolbar, html[data-theme="dark"] .tc-toolbar { background: #151D27 !important; border-color: #293646 !important; border-bottom-color: #202C39 !important; }
    [data-theme="dark"] .tc-select, html[data-theme="dark"] .tc-select { background: #1B2634 !important; border-color: #293646 !important; color: #F1F5F9 !important; }
    [data-theme="dark"] .tc-editor, html[data-theme="dark"] .tc-editor { background: #1B2634 !important; border-color: #293646 !important; color: #F1F5F9 !important; }
    [data-theme="dark"] .tc-toolbar button, html[data-theme="dark"] .tc-toolbar button { color: #94A3B8 !important; }
    [data-theme="dark"] .tc-toolbar button:hover, html[data-theme="dark"] .tc-toolbar button:hover { background: #202C39 !important; color: #F1F5F9 !important; }

    /* Global Addresses */
    [data-theme="dark"] .search-as-you-type-input-box, html[data-theme="dark"] .search-as-you-type-input-box { background: #1B2634 !important; border-color: #293646 !important; color: #F1F5F9 !important; }
    [data-theme="dark"] .dropdown-options-floating-matrix-box, html[data-theme="dark"] .dropdown-options-floating-matrix-box { background: #151D27 !important; border-color: #293646 !important; box-shadow: 0 8px 24px rgba(0, 0, 0, 0.45) !important; }
    [data-theme="dark"] .dropdown-option-row-item, html[data-theme="dark"] .dropdown-option-row-item { border-bottom-color: #202C39 !important; }
    [data-theme="dark"] .dropdown-option-row-item:hover, html[data-theme="dark"] .dropdown-option-row-item:hover { background: #1B2634 !important; }
    [data-theme="dark"] .dropdown-option-row-item .title-bold, html[data-theme="dark"] .dropdown-option-row-item .title-bold { color: #F1F5F9 !important; }
    [data-theme="dark"] .dropdown-option-row-item .sub-details, html[data-theme="dark"] .dropdown-option-row-item .sub-details { color: #718096 !important; }

    /* ── HEADER ACTION BUTTONS (SUBMIT, CANCEL, AMEND) ── */
    .clp-btn-action {
      height: 32px;
      padding: 0 12px;
      border-radius: 8px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      white-space: nowrap;
      transition: all 0.18s ease;
      text-decoration: none;
      user-select: none;
      box-sizing: border-box;
      outline: none;
      border: 1px solid transparent;
    }
    .clp-btn-action:hover {
      transform: translateY(-1px);
    }
    .clp-btn-action:active {
      transform: translateY(0);
    }

    /* Submit Button */
    .clp-btn-submit {
      background: rgba(37, 99, 235, 0.12);
      color: #2563eb;
      border: 1px solid rgba(37, 99, 235, 0.35);
    }
    .clp-btn-submit:hover {
      background: #2563eb;
      color: #ffffff;
      border-color: #2563eb;
      box-shadow: 0 2px 8px rgba(37, 99, 235, 0.3);
    }
    [data-theme="dark"] .clp-btn-submit,
    html[data-theme="dark"] .clp-btn-submit {
      background: rgba(37, 99, 235, 0.2) !important;
      color: #60a5fa !important;
      border: 1px solid rgba(59, 130, 246, 0.45) !important;
    }
    [data-theme="dark"] .clp-btn-submit:hover,
    html[data-theme="dark"] .clp-btn-submit:hover {
      background: #2563eb !important;
      color: #ffffff !important;
      box-shadow: 0 2px 8px rgba(37, 99, 235, 0.4) !important;
    }

    /* Cancel Button */
    .clp-btn-cancel {
      background: var(--lp-btn-secondary-bg, #ffffff);
      color: #dc2626;
      border: 1px solid var(--lp-btn-secondary-border, #E8ECF2);
    }
    .clp-btn-cancel:hover {
      background: rgba(239, 68, 68, 0.08);
      border-color: rgba(239, 68, 68, 0.4);
      color: #ef4444;
    }
    [data-theme="dark"] .clp-btn-cancel,
    html[data-theme="dark"] .clp-btn-cancel {
      background: #1B2634 !important;
      color: #f87171 !important;
      border: 1px solid #374151 !important;
    }
    [data-theme="dark"] .clp-btn-cancel:hover,
    html[data-theme="dark"] .clp-btn-cancel:hover {
      background: #202C39 !important;
      border-color: #ef4444 !important;
      color: #f87171 !important;
    }

    /* Amend Button */
    .clp-btn-amend {
      background: var(--lp-btn-secondary-bg, #ffffff);
      color: var(--lp-text-primary, #0f172a);
      border: 1px solid var(--lp-btn-secondary-border, #E8ECF2);
    }
    .clp-btn-amend:hover {
      background: var(--lp-btn-secondary-hover, #f8fafc);
      border-color: #94a3b8;
    }
    [data-theme="dark"] .clp-btn-amend,
    html[data-theme="dark"] .clp-btn-amend {
      background: #1B2634 !important;
      color: #F1F5F9 !important;
      border: 1px solid #293646 !important;
    }
    [data-theme="dark"] .clp-btn-amend:hover,
    html[data-theme="dark"] .clp-btn-amend:hover {
      background: #202C39 !important;
    }

    @media (max-width: 800px) { .so-totals-grid-split { grid-template-columns: 1fr; gap: 16px; } }
    @media (max-width: 480px) { .so-totals-split-value { min-width: 110px; } .so-totals-split-label { font-size: 12px; } }
    `;

    const displayDeliveryNoteId = (() => {
        if (formData.series && !formData.series.includes('#') && !formData.series.includes('.YYYY.')) {
            return formData.series;
        }
        if (formData.name && !formData.name.includes('#') && !formData.name.includes('.YYYY.')) {
            return formData.name;
        }
        if (id && id !== 'new') {
            if (String(id).startsWith('SAL-DN-') || String(id).startsWith('DN-') || String(id).startsWith('SAL-')) {
                return String(id);
            }
            const numMatch = String(id).match(/\d+/);
            const num = numMatch ? String(numMatch[0]).padStart(5, '0') : '00001';
            const year = new Date().getFullYear();
            return `SAL-DN-${year}-${num}`;
        }
        return formData.series || 'Draft';
    })();

    const partyDisplay = formData.customer || '';

    const standardDetailsFields = useMemo(() => [
        {
            fieldname: 'series',
            label: 'Series',
            required: true,
            order: 1,
            render: () => (
                <div key="series" className="clp-form-group">
                    <label className="clp-label">
                        {getFieldProperty('series', { label: 'Series' }).label}
                        {(isFieldRequired('series') || true) && <span className="clp-required-star">*</span>}
                    </label>
                    <ClickToCopy text={formData.series} disabled={true}>
                        <input
                            type="text"
                            className="clp-input"
                            value={formData.series || ""}
                            readOnly
                            disabled
                            style={{ backgroundColor: "var(--clp-bg-subtle, #f1f5f9)", cursor: "pointer" }}
                            title="Click to copy Series"
                        />
                    </ClickToCopy>
                </div>
            )
        },
        {
            fieldname: 'date',
            label: 'Date',
            required: true,
            order: 2,
            render: () => (
                <div key="date" className="clp-form-group">
                    <label className="clp-label">
                        {getFieldProperty('date', { label: 'Date' }).label}
                        {(isFieldRequired('date') || true) && <span className="clp-required-star">*</span>}
                    </label>
                    <ClickToCopy text={formData.date} disabled={isReadOnly}>
                        <style>{`.hide-date-icon::-webkit-calendar-picker-indicator { display: none; }`}</style>
                        <input
                            type="date"
                            className="clp-input hide-date-icon"
                            name="date"
                            value={formData.date || ""}
                            onChange={handleChange}
                            readOnly={!formData.edit_posting_date || isReadOnly || isFieldReadOnly('date')}
                            style={!formData.edit_posting_date ? { background: "var(--lp-bg-card-secondary, #f1f5f9)", cursor: "not-allowed" } : { cursor: "pointer" }}
                            onClick={(e) => { if (formData.edit_posting_date && !isReadOnly && e.target.showPicker) e.target.showPicker(); }}
                        />
                    </ClickToCopy>
                </div>
            )
        },
        {
            fieldname: 'customer',
            label: 'Customer',
            required: true,
            order: 3,
            render: () => (
                <div key="customer" className="clp-form-group">
                    <label className="clp-label">
                        {getFieldProperty('customer', { label: 'Customer' }).label}
                        {(isFieldRequired('customer') || true) && <span className="clp-required-star">*</span>}
                    </label>
                    <ClickToCopy text={formData.customer} disabled={isReadOnly}>
                        <SearchableSelect
                            value={formData.customer}
                            onChange={(val) => handleChange({ target: { name: "customer", value: val } })}
                            options={customers.map(c => ({ value: c.customer_name || c.name || c.id, label: c.customer_name || c.name }))}
                            placeholder="Select a customer..."
                            isReadOnly={isReadOnly || isFieldReadOnly('customer')}
                            onCreateNew={() => navigate("/create-customer", { state: { returnUrl: location.pathname } })}
                            createNewText="+ Create a new Customer"
                        />
                    </ClickToCopy>
                </div>
            )
        },
        {
            fieldname: 'posting_time',
            label: 'Posting Time',
            required: true,
            order: 4,
            render: () => (
                <div key="posting_time" className="clp-form-group">
                    <label className="clp-label">
                        {getFieldProperty('posting_time', { label: 'Posting Time' }).label}
                        {(isFieldRequired('posting_time') || true) && <span className="clp-required-star">*</span>}
                    </label>
                    <style>{`.hide-time-icon::-webkit-calendar-picker-indicator { display: none; }`}</style>
                    <input
                        className="clp-input hide-time-icon"
                        type="time"
                        step="1"
                        name="posting_time"
                        value={formData.posting_time || ""}
                        onChange={handleChange}
                        readOnly={!formData.edit_posting_date || isReadOnly || isFieldReadOnly('posting_time')}
                        style={!formData.edit_posting_date ? { background: "var(--lp-bg-card-secondary, #f1f5f9)", cursor: "not-allowed" } : { cursor: "pointer" }}
                        onClick={(e) => { if (formData.edit_posting_date && !isReadOnly && e.target.showPicker) e.target.showPicker(); }}
                    />
                </div>
            )
        },
        {
            fieldname: 'is_return',
            label: 'Is Return',
            order: 5,
            render: () => (
                <div key="is_return" className="clp-form-group">
                    <div style={{ display: 'flex', alignItems: 'center', minHeight: '32px' }}>
                        <ToggleSwitch
                            id="is_return"
                            name="is_return"
                            checked={formData.is_return || false}
                            onChange={handleChange}
                            disabled={isReadOnly || isFieldReadOnly('is_return')}
                            label={getFieldProperty('is_return', { label: 'Is Return' }).label}
                            labelClassName=""
                            labelStyle={{ fontSize: '13px', color: 'var(--lp-text-primary, #1e293b)', fontWeight: '500' }}
                        />
                    </div>
                </div>
            )
        },
        {
            fieldname: 'edit_posting_date',
            label: 'Edit Posting Date & Time',
            order: 6,
            render: () => (
                <div key="edit_posting_date" className="clp-form-group">
                    <div style={{ display: 'flex', alignItems: 'center', minHeight: '32px' }}>
                        <ToggleSwitch
                            id="edit_posting_date"
                            name="edit_posting_date"
                            checked={formData.edit_posting_date || false}
                            onChange={handleChange}
                            disabled={isReadOnly || isFieldReadOnly('edit_posting_date')}
                            label={getFieldProperty('edit_posting_date', { label: 'Edit Posting Date & Time' }).label}
                            labelClassName=""
                            labelStyle={{ fontSize: '13px', color: 'var(--lp-text-secondary, #64748b)' }}
                        />
                    </div>
                </div>
            )
        },
        {
            fieldname: 'sales_order',
            label: 'Sales Order',
            order: 7,
            render: () => (
                <div key="sales_order" className="clp-form-group">
                    <label className="clp-label">
                        {getFieldProperty('sales_order', { label: 'Sales Order' }).label}
                        {isFieldRequired('sales_order') && <span className="clp-required-star">*</span>}
                    </label>
                    <input
                        type="text"
                        className="clp-input"
                        name="sales_order"
                        value={formData.sales_order || ""}
                        readOnly
                    />
                </div>
            )
        }
    ], [formData.series, formData.date, formData.customer, formData.posting_time, formData.is_return, formData.edit_posting_date, formData.sales_order, customers, isReadOnly, handleChange, getFieldProperty, isFieldRequired, isFieldReadOnly, navigate, location.pathname]);

    const standardAccountingFields = useMemo(() => [
        {
            fieldname: 'cost_center',
            label: 'Cost Center',
            order: 1,
            render: () => (
                <div className="clp-form-group">
                    <label className="clp-label">
                        {getFieldProperty('cost_center', { label: 'Cost Center' }).label}
                        {(isFieldRequired('cost_center') || true) && <span className="clp-required-star">*</span>}
                    </label>
                    <SearchableSelect
                        value={formData.cost_center}
                        onChange={(val) => handleChange({ target: { name: "cost_center", value: val } })}
                        options={costCenters.map(c => ({ value: c.cost_center_name || c.costCenterName || c.id, label: c.cost_center_name || c.costCenterName }))}
                        placeholder="Select Cost Center..."
                        isReadOnly={isReadOnly || isFieldReadOnly('cost_center')}
                        onCreateNew={() => navigate("/cost-centers/new", { state: { returnUrl: location.pathname } })}
                        createNewText="+ Create a new Cost Center"
                    />
                </div>
            )
        },
        {
            fieldname: 'project',
            label: 'Project',
            order: 2,
            render: () => (
                <div className="clp-form-group">
                    <label className="clp-label">
                        {getFieldProperty('project', { label: 'Project' }).label}
                        {isFieldRequired('project') && <span className="clp-required-star">*</span>}
                    </label>
                    <SearchableSelect
                        value={formData.project}
                        onChange={(val) => handleChange({ target: { name: "project", value: val } })}
                        options={projects.map(p => ({ value: p.project_name || p.projectName || p.name || p.id, label: p.project_name || p.projectName || p.name }))}
                        placeholder="Select Project..."
                        isReadOnly={isReadOnly || isFieldReadOnly('project')}
                        onCreateNew={() => navigate("/create-project", { state: { returnTo: location.pathname } })}
                        createNewText="+ Create a new Project"
                    />
                </div>
            )
        }
    ], [formData.cost_center, formData.project, costCenters, projects, isReadOnly, handleChange, getFieldProperty, isFieldRequired, isFieldReadOnly, navigate, location.pathname]);

    const allStandardDeliveryNoteFields = useMemo(() => [
        ...standardDetailsFields,
        ...standardAccountingFields
    ], [standardDetailsFields, standardAccountingFields]);

    if (typeof registerStandardFields === 'function') {
        registerStandardFields(allStandardDeliveryNoteFields);
    }

    if (isLoading) {
        return (
            <div className="quotation-detail-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', color: 'var(--lp-text-muted)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <RefreshCw className="animate-spin" size={20} />
                    <span>Loading {getDoctypeAlias('Delivery Note')} Details...</span>
                </div>
            </div>
        );
    }

    const renderSectionGrid = (secKey, standardSecFields = []) => {
        const { numCols, columnBuckets } = getSectionGridProps(secKey, standardSecFields);
        return (
            <div
                className="clp-multi-column-grid"
                style={{
                    display: 'grid',
                    gridTemplateColumns: `repeat(${numCols}, minmax(0, 1fr))`,
                    gap: '16px',
                    alignItems: 'start',
                    width: '100%'
                }}
            >
                {columnBuckets.map((colItems, cIdx) => (
                    <div
                        key={`col-${cIdx}`}
                        style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '16px',
                            minWidth: 0
                        }}
                    >
                        {colItems.map((item) => {
                            if (item.hidden) return null;
                            if (item.render) {
                                return (
                                    <CustomFormField
                                        key={item.fieldname}
                                        fieldname={item.fieldname}
                                        section={secKey}
                                        customization={deliveryNoteCustom}
                                        label={item.label}
                                        required={item.required}
                                        defaultOrder={item.order}
                                        showLabel={false}
                                    >
                                        {item.render()}
                                    </CustomFormField>
                                );
                            }
                            if (item.is_custom) {
                                const cf = item.field || item;
                                if (!cf || !cf.fieldname) return null;
                                return (
                                    <CustomFormField
                                        key={cf.fieldname}
                                        fieldname={cf.fieldname}
                                        section={secKey}
                                        customization={deliveryNoteCustom}
                                        label={cf.label}
                                        required={cf.reqd || cf.required}
                                        readOnly={cf.read_only}
                                        isCustom={true}
                                        showLabel={false}
                                    >
                                        <div key={cf.fieldname} className="clp-form-group" data-fieldname={cf.fieldname} data-is-custom="true">
                                            <DynamicCustomField
                                                field={cf}
                                                value={formData.custom_fields?.[cf.fieldname] !== undefined ? formData.custom_fields[cf.fieldname] : (formData.custom_fields?.[cf.fieldname.toLowerCase()] || "")}
                                                onChange={(val) => {
                                                    setFormData(prev => ({
                                                        ...prev,
                                                        custom_fields: { ...(prev.custom_fields || {}), [cf.fieldname]: val }
                                                    }));
                                                    setIsDirty(true);
                                                }}
                                            />
                                        </div>
                                    </CustomFormField>
                                );
                            }
                            return null;
                        })}
                    </div>
                ))}
            </div>
        );
    };


    return (
        <>
            <style>{css}</style>
            <div className="opp-detail-page clp-page" style={{ background: 'var(--lp-bg-main, #f8f9fc)', color: 'var(--lp-text-primary)', height: '100%', flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

                {/* ─── 1. TOP HEADER BAR ─── */}
                <header className="clp-header">
                    <div className="clp-header-left">
                        <button
                            type="button"
                            className="uiverse-back-btn"
                            onClick={() => {
                                sessionStorage.removeItem(`dnDetailsFormData_${id}`);
                                sessionStorage.removeItem(`dnDetailsItemsData_${id}`);
                                sessionStorage.removeItem(`dnDetailsSalesTaxesData_${id}`);
                                navigate('/delivery-notes');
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

                        <div style={{
                            width: "30px", height: "30px", borderRadius: "8px",
                            background: "linear-gradient(135deg, var(--lp-accent-primary, #2563eb) 0%, var(--lp-accent-hover, #1d4ed8) 100%)",
                            color: "#ffffff", display: "flex", alignItems: "center", justifyContent: "center",
                            fontWeight: 700, fontSize: "13px", flexShrink: 0
                        }}>
                            {((partyDisplay || displayDeliveryNoteId || 'DN').trim().replace(/^[^a-zA-Z0-9]+/, '')[0] || 'D').toUpperCase()}
                        </div>
                        <div className="clp-lead-name-col" style={{ display: "flex", flexDirection: "row", alignItems: "center", justifyContent: "flex-start", gap: "8px", minWidth: 0, flex: "1 1 auto", overflow: "hidden" }}>
                            <div className="clp-lead-name-row" style={{ display: "flex", alignItems: "center", justifyContent: "flex-start", gap: "8px", minWidth: 0, flex: "1 1 auto", overflow: "hidden" }}>
                                <span className="clp-lead-name" title={partyDisplay || displayDeliveryNoteId} style={{ fontSize: "14px", fontWeight: 700, color: "var(--lp-text-primary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                                    {partyDisplay || displayDeliveryNoteId}
                                </span>
                                {displayDeliveryNoteId && (
                                    <span className="clp-lead-subtitle" title={displayDeliveryNoteId} style={{ fontSize: "12px", color: "var(--lp-text-muted, #94a3b8)", paddingLeft: "8px", borderLeft: "1px solid var(--lp-border, #cbd5e1)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", fontWeight: 500 }}>
                                        {displayDeliveryNoteId}
                                    </span>
                                )}
                                {docStatus && docStatus !== 'Draft' && (
                                    <span
                                        className={`clp-status-pill badge-${docStatus === 'Submitted' ? 'submitted' : docStatus === 'Cancelled' ? 'cancelled' : 'draft'}`}
                                        style={{
                                            background: docStatus === 'Submitted' ? '#dcfce7' : docStatus === 'Cancelled' ? '#fee2e2' : '#fef3c7',
                                            color: docStatus === 'Submitted' ? '#15803d' : docStatus === 'Cancelled' ? '#b91c1c' : '#92400e',
                                            borderColor: docStatus === 'Submitted' ? '#bbf7d0' : docStatus === 'Cancelled' ? '#fecaca' : '#fde68a',
                                            flexShrink: 0
                                        }}
                                    >
                                        <span
                                            className="clp-status-dot"
                                            style={{
                                                background: docStatus === 'Submitted' ? '#16a34a' : docStatus === 'Cancelled' ? '#dc2626' : '#d97706'
                                            }}
                                        />
                                        {docStatus}
                                    </span>
                                )}
                                {!isReadOnly && isDirty && (
                                    <span className="clp-unsaved-badge" style={{ height: '18px', padding: '0 6px', background: '#fef3c7', color: '#92400e', borderRadius: '6px', fontSize: '10px', fontWeight: 600, display: 'inline-flex', alignItems: 'center', flexShrink: 0 }}>
                                        Unsaved
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="clp-header-actions">
                        {/* Status Flow Buttons */}
                        {docStatus === "Draft" && !isDirty && (
                            <PermissionGuard doctype="Delivery Note" action="submit">
                                <button
                                    type="button"
                                    className="clp-btn-action clp-btn-submit"
                                    onClick={handleSubmitDocument}
                                >
                                    <Check size={13} strokeWidth={2.5} />
                                    <span>Submit</span>
                                </button>
                            </PermissionGuard>
                        )}

                        {docStatus === "Submitted" && (
                            <>
                                <div className="top-create-menu-wrap" style={{ position: 'relative' }} ref={topCreateMenuRef}>
                                    <button
                                        type="button"
                                        className="top-create-dropdown-btn"
                                        onClick={() => setIsCreateDropdownOpen(!isCreateDropdownOpen)}
                                        style={{
                                            height: '32px', padding: '0 12px',
                                            background: 'var(--lp-btn-secondary-bg)', border: '1px solid var(--lp-btn-secondary-border)', borderRadius: '8px',
                                            fontSize: '12px', fontWeight: 600, color: 'var(--lp-btn-secondary-text)', cursor: 'pointer',
                                            display: 'flex', alignItems: 'center', gap: '6px'
                                        }}
                                    >
                                        <Plus size={13} />
                                        <span>Create</span>
                                        <ChevronDown size={13} style={{ transform: isCreateDropdownOpen ? 'rotate(180deg)' : 'none', transition: '0.2s' }} />
                                    </button>
                                    {isCreateDropdownOpen && (
                                        <div style={{
                                            position: 'absolute', top: 'calc(100% + 4px)', right: 0,
                                            background: 'var(--lp-dropdown-bg, #ffffff)', border: '1px solid var(--lp-dropdown-border, #cbd5e1)', borderRadius: '10px',
                                            boxShadow: 'var(--lp-card-shadow, 0 4px 12px rgba(0,0,0,0.1))', zIndex: 99,
                                            minWidth: '170px', padding: '6px'
                                        }}>
                                            <div
                                                onClick={() => {
                                                    setIsCreateDropdownOpen(false);
                                                    const returnItems = items.map(item => ({ ...item, qty: -Math.abs(item.qty || 0), amount: -Math.abs(item.amount || 0), total: -Math.abs(item.total || 0) }));
                                                    const returnTaxes = sales_taxes.map(tax => ({ ...tax, amount: -Math.abs(tax.amount || 0), total: -Math.abs(tax.total || 0) }));
                                                    navigate('/delivery-notes/new', { state: { sourceData: { ...formData, items: returnItems, sales_taxes: returnTaxes, sales_team: salesTeam, is_return: true, isFromDeliveryNote: true, return_against: id, return_against_series: formData.series || id }, returnTo: `/delivery-notes/${id}` } });
                                                }}
                                                style={{ padding: '8px 12px', fontSize: '13px', cursor: 'pointer', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--lp-dropdown-text)' }}
                                                onMouseEnter={e => e.currentTarget.style.background = 'var(--lp-dropdown-hover, #f8fafc)'}
                                                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                                            >
                                                <RefreshCw size={14} color="#8b5cf6" /> Sales Return
                                            </div>
                                            <div
                                                onClick={() => {
                                                    setIsCreateDropdownOpen(false);
                                                    navigate(`/sales-invoices/new?delivery_note_id=${encodeURIComponent(formData.series || id)}`, { state: { sourceData: { ...formData, id, items, sales_taxes, sales_team: salesTeam, isFromDeliveryNote: true, delivery_note_pk: id }, returnTo: `/delivery-notes/${id}` } });
                                                }}
                                                style={{ padding: '8px 12px', fontSize: '13px', cursor: 'pointer', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--lp-dropdown-text)' }}
                                                onMouseEnter={e => e.currentTarget.style.background = 'var(--lp-dropdown-hover, #f8fafc)'}
                                                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                                            >
                                                <Receipt size={14} color="#10b981" /> Sales Invoice
                                            </div>
                                            <div
                                                onClick={() => {
                                                    setIsCreateDropdownOpen(false);
                                                    navigate('/delivery-trips/new', { state: { sourceData: { ...formData, items, isFromDeliveryNote: true, deliveryNoteId: formData.series || id }, returnTo: `/delivery-notes/${id}` } });
                                                }}
                                                style={{ padding: '8px 12px', fontSize: '13px', cursor: 'pointer', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--lp-dropdown-text)' }}
                                                onMouseEnter={e => e.currentTarget.style.background = 'var(--lp-dropdown-hover, #f8fafc)'}
                                                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                                            >
                                                <TrendingUp size={14} color="#2563eb" /> Delivery Trip
                                            </div>
                                        </div>
                                    )}
                                </div>
                                <PermissionGuard doctype="Delivery Note" action="cancel">
                                    <button
                                        type="button"
                                        className="clp-btn-action clp-btn-cancel"
                                        onClick={handleCancelDocument}
                                    >
                                        <span>Cancel Document</span>
                                    </button>
                                </PermissionGuard>
                            </>
                        )}

                        {docStatus === "Cancelled" && (
                            <PermissionGuard doctype="Delivery Note" action="amend">
                                <button
                                    type="button"
                                    className="clp-btn-action clp-btn-amend"
                                    onClick={handleAmendDocument}
                                >
                                    <Edit3 size={13} />
                                    <span>Amend</span>
                                </button>
                            </PermissionGuard>
                        )}

                        {/* 3-Dots Action Menu */}
                        <div style={{ position: 'relative' }} ref={moreMenuRef}>
                            <button
                                type="button"
                                className="top-more-btn"
                                onClick={() => setIsMoreMenuOpen(!isMoreMenuOpen)}
                                style={{
                                    width: '32px', height: '32px', borderRadius: '8px', border: '1px solid var(--lp-btn-secondary-border, #cbd5e1)',
                                    background: 'var(--lp-btn-secondary-bg, #ffffff)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    cursor: 'pointer', color: 'var(--lp-text-secondary, #64748b)'
                                }}
                                title="More Options"
                            >
                                <MoreVertical size={14} />
                            </button>
                            {isMoreMenuOpen && (
                                <div style={{
                                    position: 'absolute', top: 'calc(100% + 4px)', right: 0,
                                    background: 'var(--lp-dropdown-bg, #ffffff)', border: '1px solid var(--lp-dropdown-border, #cbd5e1)', borderRadius: '10px',
                                    boxShadow: 'var(--lp-card-shadow, 0 4px 12px rgba(0,0,0,0.1))', zIndex: 99,
                                    minWidth: '170px', padding: '6px'
                                }}>


                                    <div
                                        onClick={() => { setIsMoreMenuOpen(false); navigate(`/print/Delivery%20Note/${id}`); }}
                                        style={{ padding: '8px 12px', fontSize: '13px', cursor: 'pointer', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--lp-dropdown-text)' }}
                                        onMouseEnter={e => e.currentTarget.style.background = 'var(--lp-dropdown-hover, #f8fafc)'}
                                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                                    >
                                        <Printer size={14} /> Print
                                    </div>
                                    <div
                                        onClick={() => { setIsMoreMenuOpen(false); setShowShareModal(true); }}
                                        style={{ padding: '8px 12px', fontSize: '13px', cursor: 'pointer', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--lp-dropdown-text)' }}
                                        onMouseEnter={e => e.currentTarget.style.background = 'var(--lp-dropdown-hover, #f8fafc)'}
                                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                                    >
                                        <Share2 size={14} /> Share
                                    </div>
                                    <PermissionGuard doctype="Delivery Note" action="delete">
                                        <div style={{ height: '1px', background: 'var(--lp-border-subtle, #f1f5f9)', margin: '4px 0' }} />
                                        <div
                                            onClick={() => { setIsMoreMenuOpen(false); handleDeleteDeliveryNote(); }}
                                            style={{ padding: '8px 12px', fontSize: '13px', cursor: 'pointer', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '8px', color: '#ef4444' }}
                                            onMouseEnter={e => e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)'}
                                            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                                        >
                                            <Trash2 size={14} /> Delete Delivery Note
                                        </div>
                                    </PermissionGuard>
                                </div>
                            )}
                        </div>

                        {/* 3D Save Button */}
                        {docStatus === "Draft" && isDirty && (
                            <PermissionGuard doctype="Delivery Note" action="write">
                                <button
                                    type="button"
                                    className="primary-btn-3d clp-save-btn-compact"
                                    onClick={handleSubmit}
                                    title="Save Changes"
                                >
                                    <div className="button-outer">
                                        <div className="button-inner">
                                            <span>
                                                <Check size={13} strokeWidth={2.5} />
                                                <span>Save Changes</span>
                                            </span>
                                        </div>
                                    </div>
                                </button>
                            </PermissionGuard>
                        )}
                    </div>
                </header>

                {/* ─── 2. METRIC CARDS STRIP (5 Cards) ─── */}
                <div className="clp-metric-strip">
                    {/* Card 1: Delivery Note ID */}
                    <div className="clp-metric-card">
                        <div className="clp-metric-icon" style={{
                            width: '34px', height: '34px', borderRadius: '8px',
                            background: 'var(--lp-metric-icon-bg-blue, #eff6ff)', color: 'var(--lp-metric-icon-color-blue, #2563eb)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                        }}>
                            <FileText size={17} />
                        </div>
                        <div style={{ minWidth: 0, overflow: 'visible', flex: 1 }}>
                            <div className="clp-metric-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <span>DELIVERY NOTE ID</span>
                                {isDeliveryNoteIdCopied && (
                                    <span style={{
                                        background: '#10b981',
                                        color: '#ffffff',
                                        padding: '1px 6px',
                                        borderRadius: '4px',
                                        fontSize: '10px',
                                        fontWeight: 700,
                                        letterSpacing: '0.3px',
                                        textTransform: 'none',
                                        animation: 'fadeInOut 2s ease-in-out'
                                    }}>
                                        Copied!
                                    </span>
                                )}
                            </div>
                            <div className="clp-metric-value" style={{ marginTop: '2px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <span title={formData.series || id} style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                    {formData.series || id}
                                </span>
                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        if (formData.series || id) {
                                            navigator.clipboard.writeText(formData.series || id);
                                            setIsDeliveryNoteIdCopied(true);
                                            setTimeout(() => setIsDeliveryNoteIdCopied(false), 2000);
                                        }
                                    }}
                                    title="Copy Delivery Note ID"
                                    style={{
                                        background: 'none', border: 'none', cursor: 'pointer',
                                        color: isDeliveryNoteIdCopied ? '#10b981' : 'var(--lp-text-muted)',
                                        padding: '2px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                                        borderRadius: '4px', flexShrink: 0,
                                        transition: 'all 0.15s'
                                    }}
                                    onMouseEnter={e => !isDeliveryNoteIdCopied && (e.currentTarget.style.color = '#2563eb')}
                                    onMouseLeave={e => !isDeliveryNoteIdCopied && (e.currentTarget.style.color = 'var(--lp-text-muted)')}
                                >
                                    {isDeliveryNoteIdCopied ? <Check size={13} color="#10b981" /> : <Copy size={13} />}
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Card 2: Grand Total */}
                    <div className="clp-metric-card">
                        <div className="clp-metric-icon" style={{
                            width: '34px', height: '34px', borderRadius: '8px',
                            background: 'var(--lp-metric-icon-bg-blue, #eff6ff)', color: 'var(--lp-metric-icon-color-blue, #2563eb)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                        }}>
                            <DollarSign size={17} />
                        </div>
                        <div style={{ minWidth: 0, overflow: 'hidden', flex: 1 }}>
                            <div className="clp-metric-label">GRAND TOTAL</div>
                            <div className="clp-metric-value" style={{ marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {grandTotalDisplay}
                            </div>
                        </div>
                    </div>

                    {/* Card 3: Posting Date */}
                    <div className="clp-metric-card">
                        <div className="clp-metric-icon" style={{
                            width: '34px', height: '34px', borderRadius: '8px',
                            background: 'var(--lp-metric-icon-bg-blue, #eff6ff)', color: 'var(--lp-metric-icon-color-blue, #2563eb)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                        }}>
                            <Calendar size={17} />
                        </div>
                        <div style={{ minWidth: 0, overflow: 'hidden', flex: 1 }}>
                            <div className="clp-metric-label">POSTING DATE</div>
                            <div className="clp-metric-value" style={{ marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {formData.date || 'Not Set'}
                            </div>
                        </div>
                    </div>

                    {/* Card 4: Customer */}
                    <div className="clp-metric-card">
                        <div className="clp-metric-icon" style={{
                            width: '34px', height: '34px', borderRadius: '8px',
                            background: 'var(--lp-metric-icon-bg-slate)', color: 'var(--lp-metric-icon-color-slate)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                        }}>
                            <User size={17} />
                        </div>
                        <div style={{ minWidth: 0, overflow: 'hidden', flex: 1 }}>
                            <div className="clp-metric-label">CUSTOMER</div>
                            <div className="clp-metric-value" style={{ marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {formData.customer || 'Not Specified'}
                            </div>
                        </div>
                    </div>

                    {/* Card 5: Status & Type */}
                    <div className="clp-metric-card">
                        <div className="clp-metric-icon" style={{
                            width: '34px', height: '34px', borderRadius: '8px',
                            background: 'var(--lp-metric-icon-bg-slate)', color: 'var(--lp-metric-icon-color-slate)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                        }}>
                            <TrendingUp size={17} />
                        </div>
                        <div style={{ minWidth: 0, overflow: 'hidden', flex: 1 }}>
                            <div className="clp-metric-label">STATUS &amp; TYPE</div>
                            <div className="clp-metric-value" style={{ marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {docStatus || 'Draft'} · {formData.is_return ? 'Return' : 'Delivery'}
                            </div>
                        </div>
                    </div>
                </div>

                {/* ─── 3. WORKSPACE (2 Column Layout Matching QuotationDetail) ─── */}
                <main className="clp-workspace">
                    <div className="clp-main-content-layout">

                        {/* ── LEFT FORM COLUMN ── */}
                        <div className="clp-form-column">

                            {/* HORIZONTAL STEPPER TABS (4 Tabs) */}
                            <div className="clp-stepper-bar">
                                {STEP_CONFIG.map(step => {
                                    const isActive = activeSection === step.id;
                                    return (
                                        <div
                                            key={step.id}
                                            className={`clp-step-item ${isActive ? "active" : ""}`}
                                            onClick={() => handleTabChange(step.id)}
                                        >
                                            <div className="clp-step-badge">
                                                {step.num}
                                            </div>
                                            <div className="clp-step-info">
                                                <span className="clp-step-title">{step.title}</span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* FORM SECTIONS */}
                            <form id="delivery-note-form" onSubmit={handleSubmit} style={{ margin: 0, padding: 0, width: '100%' }}>
                                <fieldset disabled={isReadOnly} style={{ border: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '10px' }}>

                                    {/* ─── TAB 1: DETAILS ─── */}
                                    <div style={{ display: activeSection === "details" ? "flex" : "none", flexDirection: "column", gap: "14px" }}>
                                        <>
                                            {/* 1. Details Section */}
                                            <>
                                                {orderedDetailsSections.map((secMeta) => {
                                                    if (secMeta.isCustom) {
                                                        return renderCustomSection(secMeta.customData);
                                                    }
                                                    if (secMeta.key === 'details') {
                                                        return (
                                                            <div key="details" className="clp-section-card" data-section="details" data-section-key="details" data-section-label="Details" data-section-columns="2" style={{ order: getSectionOrder("details", 1) }}>
                                                                <div id="slot-section-details" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                                                <div className="clp-section-header">
                                                                    <div className="clp-section-header-left">
                                                                        <div className="clp-section-number-badge">{sectionNumbers["details"] || "01"}</div>
                                                                        <div className="clp-section-title-wrap">
                                                                            <h3 className="clp-section-title">{getSectionProperty("details", { label: "Details" }).label}</h3>
                                                                            <p className="clp-section-desc">Basic delivery note identity and posting details</p>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                                <div className="clp-section-body">
                                                                    {renderSectionGrid('details', standardDetailsFields)}
                                                                </div>
                                                            </div>
                                                        );
                                                    }
                                                    if (secMeta.key === 'accounting_dimensions') {
                                                        return (
                                                            <div key="accounting_dimensions" className="clp-section-card" data-section="accounting_dimensions" data-section-key="accounting_dimensions" data-section-label="Accounting Dimensions" data-section-columns="2" style={{ order: getSectionOrder("accounting_dimensions", 2) }}>
                                                                <div id="slot-section-accounting_dimensions" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                                                <div className="clp-section-header" onClick={() => setIsAccountingOpen(!isAccountingOpen)} style={{ cursor: 'pointer' }}>
                                                                    <div className="clp-section-header-left">
                                                                        <div className="clp-section-number-badge">{sectionNumbers["accounting_dimensions"] || "02"}</div>
                                                                        <div className="clp-section-title-wrap">
                                                                            <h3 className="clp-section-title">{getSectionProperty("accounting_dimensions", { label: "Accounting Dimensions" }).label}</h3>
                                                                            <p className="clp-section-desc">Cost center and project classification</p>
                                                                        </div>
                                                                    </div>
                                                                    <ChevronDown size={18} style={{ transform: isAccountingOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: '0.2s', color: 'var(--lp-text-muted)' }} />
                                                                </div>
                                                                {isAccountingOpen && (
                                                                    <div className="clp-section-body">
                                                                        {renderSectionGrid('accounting_dimensions', standardAccountingFields)}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        );
                                                    }
                                                    if (secMeta.key === 'currency_and_price_list') {
                                                        return (
                                                            <div key="currency_and_price_list" className="clp-section-card" data-section="currency_and_price_list" data-section-key="currency_and_price_list" data-section-label="Currency And Price List" data-section-columns="2" style={{ order: getSectionOrder("currency_and_price_list", 3) }}>
                                                                <div id="slot-section-currency_and_price_list" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                                                <div className="clp-section-header" onClick={() => setIsCurrencyOpen(!isCurrencyOpen)} style={{ cursor: 'pointer' }}>
                                                                    <div className="clp-section-header-left">
                                                                        <div className="clp-section-number-badge">{sectionNumbers["currency_and_price_list"] || "03"}</div>
                                                                        <div className="clp-section-title-wrap">
                                                                            <h3 className="clp-section-title">{getSectionProperty("currency_and_price_list", { label: "Currency and Price List" }).label}</h3>
                                                                            <p className="clp-section-desc">Pricing rules and transaction currency configuration</p>
                                                                        </div>
                                                                    </div>
                                                                    <ChevronDown size={18} style={{ transform: isCurrencyOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: '0.2s', color: 'var(--lp-text-muted)' }} />
                                                                </div>
                                                                {isCurrencyOpen && (
                                                                    <div className="clp-section-body">
                                                                        <div className="clp-grid-2">
                                                                            <CustomFormField fieldname="currency" label="Currency" section="currency_and_price_list" customization={deliveryNoteCustom} showLabel={false}>
                                                                                <div className="clp-form-group">
                                                                                    <label className="clp-label">Currency <span className="clp-required-star">*</span></label>
                                                                                    <SearchableSelect
                                                                                        options={currencies.map(c => ({ value: c.name || c.currency_name || c.id, label: c.name || c.currency_name || c.id }))}
                                                                                        value={formData.currency}
                                                                                        onChange={(val) => handleChange({ target: { name: "currency", value: val } })}
                                                                                        placeholder="Select Currency..."
                                                                                        isReadOnly={isReadOnly}
                                                                                    />
                                                                                </div>
                                                                            </CustomFormField>

                                                                            {formData.currency && companyCurrency && formData.currency.trim().substring(0, 3) !== companyCurrency.trim().substring(0, 3) && (
                                                                                <>
                                                                                    <CustomFormField fieldname="exchange_rate" label="Exchange Rate" section="currency_and_price_list" customization={deliveryNoteCustom} showLabel={false}>
                                                                                        <div className="clp-form-group">
                                                                                            <label className="clp-label">Exchange Rate</label>
                                                                                            <input
                                                                                                type="number"
                                                                                                className="clp-input"
                                                                                                name="exchange_rate"
                                                                                                value={formData.exchange_rate ?? ''}
                                                                                                onChange={handleChange}
                                                                                                disabled={isReadOnly}
                                                                                            />
                                                                                            <div style={{ fontSize: '11.5px', color: 'var(--lp-text-muted)', marginTop: '4px' }}>
                                                                                                1 {formData.currency || '[?]'} = {formData.exchange_rate || 0} {companyCurrency || ''}
                                                                                            </div>
                                                                                        </div>
                                                                                    </CustomFormField>
                                                                                    <CustomFormField fieldname="base_currency" label="Base Currency" section="currency_and_price_list" customization={deliveryNoteCustom} showLabel={false}>
                                                                                        <div className="clp-form-group">
                                                                                            <label className="clp-label">Base Currency</label>
                                                                                            <input
                                                                                                type="text"
                                                                                                className="clp-input"
                                                                                                name="base_currency"
                                                                                                value={formData.base_currency || ''}
                                                                                                readOnly
                                                                                                style={{ background: 'var(--lp-bg-card-secondary, #f8fafc)' }}
                                                                                            />
                                                                                        </div>
                                                                                    </CustomFormField>
                                                                                    <CustomFormField fieldname="base_amount" label="Base Amount" section="currency_and_price_list" customization={deliveryNoteCustom} showLabel={false}>
                                                                                        <div className="clp-form-group">
                                                                                            <label className="clp-label">Base Amount</label>
                                                                                            <input
                                                                                                type="number"
                                                                                                className="clp-input"
                                                                                                name="base_amount"
                                                                                                value={formData.base_amount ?? ''}
                                                                                                onChange={handleChange}
                                                                                                disabled={isReadOnly}
                                                                                            />
                                                                                        </div>
                                                                                    </CustomFormField>
                                                                                </>
                                                                            )}

                                                                            <CustomFormField fieldname="price_list" label="Price List" section="currency_and_price_list" customization={deliveryNoteCustom} showLabel={false}>
                                                                                <div className="clp-form-group">
                                                                                    <label className="clp-label">Price List <span className="clp-required-star">*</span></label>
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
                                                                            </CustomFormField>
                                                                        </div>
                                                                        {renderCustomFieldsForSection("currency_and_price_list")}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        );
                                                    }
                                                    if (secMeta.key === 'items') {
                                                        return (
                                                            <div key="items" className="clp-section-card" data-section="items" data-section-key="items" data-section-label="Items" data-section-columns="2" style={{ order: getSectionOrder("items", 4) }}>
                                                                <div id="slot-section-items" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                                                <div className="clp-section-header">
                                                                    <div className="clp-section-header-left">
                                                                        <div className="clp-section-number-badge">{sectionNumbers["items"] || "04"}</div>
                                                                        <div className="clp-section-title-wrap">
                                                                            <h3 className="clp-section-title">{getSectionProperty("items", { label: "Items" }).label}</h3>
                                                                            <p className="clp-section-desc">Line items to be delivered with quantities and rates</p>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                                <div className="clp-section-body">
                                                                    <div className="clp-grid-2" style={{ marginBottom: 16 }}>
                                                                        <CustomFormField fieldname="scan_barcode" label="Scan Barcode" section="items" customization={deliveryNoteCustom} showLabel={false}>
                                                                            <div className="clp-form-group">
                                                                                <label className="clp-label">Scan Barcode</label>
                                                                                <div style={{ position: 'relative' }}>
                                                                                    <input
                                                                                        type="text"
                                                                                        className="clp-input"
                                                                                        name="scan_barcode"
                                                                                        value={formData.scan_barcode || ""}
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
                                                                        </CustomFormField>
                                                                        <CustomFormField fieldname="set_source_warehouse" label="Set Source Warehouse" section="items" customization={deliveryNoteCustom} showLabel={false}>
                                                                            <div className="clp-form-group">
                                                                                <label className="clp-label">Set Source Warehouse</label>
                                                                                <SearchableSelect
                                                                                    value={formData.set_source_warehouse || ""}
                                                                                    onChange={(val) => handleChange({ target: { name: "set_source_warehouse", value: val } })}
                                                                                    options={warehouses.map((wh) => ({ value: wh.warehouse_name || wh.name || wh.id, label: wh.warehouse_name || wh.name }))}
                                                                                    placeholder="Search Warehouse..."
                                                                                    isReadOnly={isReadOnly}
                                                                                    onCreateNew={() => {
                                                                                        sessionStorage.setItem('warehouseModalIsOpen', 'true');
                                                                                        sessionStorage.setItem('warehouseReturnUrl', location.pathname);
                                                                                        navigate("/warehouses", { state: { returnUrl: location.pathname } });
                                                                                    }}
                                                                                    createNewText="+ Create a new Warehouse"
                                                                                />
                                                                            </div>
                                                                        </CustomFormField>
                                                                    </div>

                                                                    <CustomFormField fieldname="items" label="Items Table" section="items" customization={deliveryNoteCustom} showLabel={false}>
                                                                        <div style={{ marginBottom: "16px" }}>
                                                                            <ItemTable
                                                                                items={items}
                                                                                setItems={setItems}
                                                                                currency={formData.currency || companyCurrency || ""}
                                                                                isReadOnly={isReadOnly}
                                                                                onCreateNewItem={launchItemCreationForm}
                                                                            />
                                                                        </div>
                                                                    </CustomFormField>
                                                                    {renderCustomFieldsForSection("items")}
                                                                </div>
                                                            </div>
                                                        );
                                                    }
                                                    if (secMeta.key === 'taxes_and_charges') {
                                                        return (
                                                            <div key="taxes_and_charges" className="clp-section-card" data-section="taxes_and_charges" data-section-key="taxes_and_charges" data-section-label="Taxes And Charges" data-section-columns="1" style={{ order: getSectionOrder("taxes_and_charges", 5) }}>
                                                                <div id="slot-section-taxes_and_charges" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                                                <div className="clp-section-header">
                                                                    <div className="clp-section-header-left">
                                                                        <div className="clp-section-number-badge">{sectionNumbers["taxes_and_charges"] || "05"}</div>
                                                                        <div className="clp-section-title-wrap">
                                                                            <h3 className="clp-section-title">{getSectionProperty("taxes_and_charges", { label: "Taxes and Charges" }).label}</h3>
                                                                            <p className="clp-section-desc">Tax category, template calculation and overall totals</p>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                                <div className="clp-section-body">
                                                                    <div className="clp-grid-2" style={{ marginBottom: 16 }}>
                                                                        <CustomFormField fieldname="tax_category" label="Tax Category" section="taxes_and_charges" customization={deliveryNoteCustom} showLabel={false}>
                                                                            <div className="clp-form-group">
                                                                                <label className="clp-label">Tax Category</label>
                                                                                <SearchableSelect
                                                                                    value={formData.tax_category}
                                                                                    onChange={(val) => handleChange({ target: { name: "tax_category", value: val } })}
                                                                                    options={taxCategories.map(t => ({ value: t.title || t.name || t.tax_category_name || t.id, label: t.title || t.name || t.tax_category_name }))}
                                                                                    placeholder="Select Tax Category..."
                                                                                    isReadOnly={isReadOnly}
                                                                                    onCreateNew={() => navigate("/create-tax-category", { state: { returnUrl: location.pathname } })}
                                                                                    createNewText="+ Create a new Tax Category"
                                                                                />
                                                                            </div>
                                                                        </CustomFormField>
                                                                        <CustomFormField fieldname="sales_taxes_template" label="Sales Taxes and Charges Template" section="taxes_and_charges" customization={deliveryNoteCustom} showLabel={false}>
                                                                            <div className="clp-form-group">
                                                                                <label className="clp-label">Sales Taxes and Charges Template</label>
                                                                                <SearchableSelect
                                                                                    value={formData.sales_taxes_template}
                                                                                    onChange={(val) => {
                                                                                        handleChange({ target: { name: "sales_taxes_template", value: val } });
                                                                                        if (val === "") {
                                                                                            setSalesTaxes([]);
                                                                                        } else {
                                                                                            fetchAndApplyTaxTemplate(val, salesTaxesTemplates, setSalesTaxes);
                                                                                        }
                                                                                    }}
                                                                                    options={salesTaxesTemplates.map(t => ({ value: t.title || t.name || t.id, label: t.title || t.name }))}
                                                                                    placeholder="Select Template..."
                                                                                    isReadOnly={isReadOnly}
                                                                                    onCreateNew={() => navigate("/sales-taxes-templates/new", { state: { returnUrl: location.pathname } })}
                                                                                    createNewText="+ Create a new Template"
                                                                                />
                                                                            </div>
                                                                        </CustomFormField>
                                                                    </div>

                                                                    <CustomFormField fieldname="taxes" label="Sales Taxes and Charges Table" section="taxes_and_charges" customization={deliveryNoteCustom} showLabel={false}>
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
                                                                    </CustomFormField>

                                                                    {/* Integrated Totals Strip */}
                                                                    <div className="so-totals-grid-split" style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid var(--lp-border, #e2e8f0)' }}>
                                                                        <div className="so-totals-split-pair">
                                                                            <div className="so-totals-split-label">Total Taxes and Charges ({activeCurrency})</div>
                                                                            <div className="so-totals-split-value">
                                                                                <span className="so-totals-currency">{activeCurrency}</span>
                                                                                <input className="so-totals-field-input" value={(parseFloat(formData.total_taxes) || 0).toFixed(2)} readOnly />
                                                                            </div>
                                                                        </div>
                                                                        <div className="so-totals-split-pair">
                                                                            <div className="so-totals-split-label" style={{ fontWeight: 700, color: 'var(--lp-text-primary, #0f172a)' }}>Grand Total ({activeCurrency})</div>
                                                                            <div className="so-totals-split-value">
                                                                                <span className="so-totals-currency">{activeCurrency}</span>
                                                                                <input className="so-totals-field-input bold" value={(parseFloat(formData.grand_total) || 0).toFixed(2)} readOnly />
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                    {renderCustomFieldsForSection("taxes_and_charges")}
                                                                </div>
                                                            </div>
                                                        );
                                                    }
                                                    if (secMeta.key === 'additional_discount') {
                                                        return (
                                                            <div key="additional_discount" className="clp-section-card" data-section="additional_discount" data-section-key="additional_discount" data-section-label="Additional Discount" data-section-columns="2" style={{ order: getSectionOrder("additional_discount", 6) }}>
                                                                <div id="slot-section-additional_discount" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                                                <div className="clp-section-header" onClick={() => setIsDiscountOpen(!isDiscountOpen)} style={{ cursor: 'pointer' }}>
                                                                    <div className="clp-section-header-left">
                                                                        <div className="clp-section-number-badge">{sectionNumbers["additional_discount"] || "06"}</div>
                                                                        <div className="clp-section-title-wrap">
                                                                            <h3 className="clp-section-title">{getSectionProperty("additional_discount", { label: "Additional Discount" }).label}</h3>
                                                                            <p className="clp-section-desc">Overall percent or amount-based discounts</p>
                                                                        </div>
                                                                    </div>
                                                                    <ChevronDown size={18} style={{ transform: isDiscountOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: '0.2s', color: 'var(--lp-text-muted)' }} />
                                                                </div>
                                                                {isDiscountOpen && (
                                                                    <div className="clp-section-body">
                                                                        <div className="clp-grid-2">
                                                                            <CustomFormField fieldname="additional_discount_on" label="Apply Additional Discount On" section="additional_discount" customization={deliveryNoteCustom} showLabel={false}>
                                                                                <div className="clp-form-group">
                                                                                    <label className="clp-label">Apply Additional Discount On</label>
                                                                                    <select className="clp-select" name="additional_discount_on" value={formData.additional_discount_on || "Grand Total"} onChange={handleChange} disabled={isReadOnly}>
                                                                                        <option value="Grand Total">Grand Total</option>
                                                                                        <option value="Net Total">Net Total</option>
                                                                                    </select>
                                                                                </div>
                                                                            </CustomFormField>
                                                                            <CustomFormField fieldname="additional_discount_percent" label="Additional Discount Percentage" section="additional_discount" customization={deliveryNoteCustom} showLabel={false}>
                                                                                <div className="clp-form-group">
                                                                                    <label className="clp-label">Additional Discount Percentage</label>
                                                                                    <input
                                                                                        type="number"
                                                                                        step="any"
                                                                                        className="clp-input"
                                                                                        name="additional_discount_percent"
                                                                                        value={formData.additional_discount_percent || 0}
                                                                                        onChange={handleChange}
                                                                                        disabled={isReadOnly}
                                                                                    />
                                                                                </div>
                                                                            </CustomFormField>
                                                                            <CustomFormField fieldname="coupon_code" label="Coupon Code" section="additional_discount" customization={deliveryNoteCustom} showLabel={false}>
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
                                                                            </CustomFormField>
                                                                            <CustomFormField fieldname="additional_discount_amount" label="Additional Discount Amount" section="additional_discount" customization={deliveryNoteCustom} showLabel={false}>
                                                                                <div className="clp-form-group">
                                                                                    <label className="clp-label">Additional Discount Amount ({activeCurrency})</label>
                                                                                    <input
                                                                                        type="number"
                                                                                        step="any"
                                                                                        className="clp-input"
                                                                                        style={{ textAlign: 'right' }}
                                                                                        name="additional_discount_amount"
                                                                                        value={formData.additional_discount_amount || 0}
                                                                                        onChange={(e) => {
                                                                                            setFormData(prev => ({
                                                                                                ...prev,
                                                                                                additional_discount_amount: parseFloat(e.target.value) || 0,
                                                                                                additional_discount_percent: 0
                                                                                            }));
                                                                                            setIsDirty(true);
                                                                                        }}
                                                                                        disabled={isReadOnly}
                                                                                    />
                                                                                </div>
                                                                            </CustomFormField>
                                                                        </div>
                                                                        {renderCustomFieldsForSection("additional_discount")}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        );
                                                    }
                                                    return null;
                                                })}
                                            </>

                                            {renderNavButtons()}
                                        </>
                                    </div>

                                    {/* ─── TAB 2: ADDRESS & CONTACT ─── */}
                                    <div style={{ display: activeSection === "Address & Contact" ? "flex" : "none", flexDirection: "column", gap: "14px" }}>
                                        <div className="clp-section-card" data-section="address_and_contact" data-section-key="address_and_contact" data-section-label="Address & Contact">
                                            <div id="slot-section-address_and_contact" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                            <div className="clp-section-header">
                                                <div className="clp-section-header-left">
                                                    <div className="clp-section-number-badge">01</div>
                                                    <div className="clp-section-title-wrap">
                                                        <h3 className="clp-section-title">Address &amp; Contact</h3>
                                                        <p className="clp-section-desc">Billing, shipping and dispatch addresses</p>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="clp-section-body">
                                                <CustomFormField fieldname="customer_address" label="Address & Contact Details" section="address_and_contact" customization={deliveryNoteCustom} showLabel={false}>
                                                    <GlobalAddressSection addresses={addresses} setAddresses={setAddresses} isReadOnly={isReadOnly} />
                                                </CustomFormField>
                                                {renderCustomFieldsForSection("address_and_contact")}
                                            </div>
                                        </div>

                                        {renderNavButtons()}
                                    </div>

                                    {/* ─── TAB 3: TERMS ─── */}
                                    <div style={{ display: activeSection === "terms" ? "flex" : "none", flexDirection: "column", gap: "14px" }}>
                                        <div className="clp-section-card" data-section="terms" data-section-key="terms" data-section-label="Terms & Conditions">
                                            <div id="slot-section-terms" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                            <div className="clp-section-header">
                                                <div className="clp-section-header-left">
                                                    <div className="clp-section-number-badge">01</div>
                                                    <div className="clp-section-title-wrap">
                                                        <h3 className="clp-section-title">Terms and Conditions</h3>
                                                        <p className="clp-section-desc">Legal, commercial and warranty clauses</p>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="clp-section-body">
                                                <CustomFormField fieldname="tc_name" label="Terms and Conditions" section="terms" customization={deliveryNoteCustom} showLabel={false}>
                                                    <TermsandCondition
                                                        tcName={formData.tc_name}
                                                        onTcNameChange={(val) => handleChange({ target: { name: 'tc_name', value: val } })}
                                                        tcDetails={tcDetails}
                                                        onTcDetailsChange={(val) => { setTcDetails(val); setIsDirty(true); }}
                                                        termsList={termsList}
                                                        isReadOnly={isReadOnly}
                                                    />
                                                </CustomFormField>
                                                {renderCustomFieldsForSection("terms")}
                                            </div>
                                        </div>

                                        {renderNavButtons()}
                                    </div>

                                    {/* ─── TAB 4: MORE INFO ─── */}
                                    <div style={{ display: activeSection === "More Info" ? "flex" : "none", flexDirection: "column", gap: "14px" }}>
                                        <div className="clp-section-card" data-section="sales_team" data-section-key="sales_team" data-section-label="Sales Team">
                                            <div id="slot-section-sales_team" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                            <div className="clp-section-header">
                                                <div className="clp-section-header-left">
                                                    <div className="clp-section-number-badge">01</div>
                                                    <div className="clp-section-title-wrap">
                                                        <h3 className="clp-section-title">Sales Team</h3>
                                                        <p className="clp-section-desc">Sales commission and incentive allocations</p>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="clp-section-body">
                                                <CustomFormField fieldname="sales_team" label="Sales Team Table" section="sales_team" customization={deliveryNoteCustom} showLabel={false}>
                                                    <SalesPersonTable
                                                        salesTeam={salesTeam}
                                                        setSalesTeam={setSalesTeam}
                                                        isReadOnly={isReadOnly}
                                                        prefix="so"
                                                        netTotal={formData.subtotal || 0}
                                                    />
                                                </CustomFormField>
                                                {renderCustomFieldsForSection("sales_team")}
                                            </div>
                                        </div>

                                        <div className="clp-section-card" data-section="print_settings" data-section-key="print_settings" data-section-label="Print Settings">
                                            <div id="slot-section-print_settings" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                            <div className="clp-section-header">
                                                <div className="clp-section-header-left">
                                                    <div className="clp-section-number-badge">02</div>
                                                    <div className="clp-section-title-wrap">
                                                        <h3 className="clp-section-title">Print Settings</h3>
                                                        <p className="clp-section-desc">Letter head and item display options</p>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="clp-section-body">
                                                <div className="clp-grid-2">
                                                    <CustomFormField fieldname="letter_head" label="Letter Head" section="print_settings" customization={deliveryNoteCustom} showLabel={false}>
                                                        <div className="clp-form-group">
                                                            <label className="clp-label">Letter Head</label>
                                                            <input
                                                                type="text"
                                                                className="clp-input"
                                                                name="letter_head"
                                                                value={formData.letter_head || ""}
                                                                onChange={handleChange}
                                                                placeholder="Select Letter Head..."
                                                                disabled={isReadOnly}
                                                            />
                                                        </div>
                                                    </CustomFormField>
                                                    <CustomFormField fieldname="group_same_items" label="Group same items" section="print_settings" customization={deliveryNoteCustom} showLabel={false}>
                                                        <div className="clp-form-group" style={{ display: 'flex', alignItems: 'center', marginTop: '26px' }}>
                                                            <ToggleSwitch
                                                                id="group_same_items"
                                                                name="group_same_items"
                                                                checked={formData.group_same_items || false}
                                                                onChange={handleChange}
                                                                disabled={isReadOnly}
                                                                label="Group same items"
                                                                labelClassName=""
                                                                labelStyle={{ fontSize: '13.5px', color: 'var(--lp-text-primary, #1e293b)' }}
                                                            />
                                                        </div>
                                                    </CustomFormField>
                                                </div>
                                                {renderCustomFieldsForSection("print_settings")}
                                            </div>
                                        </div>

                                        {renderNavButtons()}
                                    </div>

                                    {/* DYNAMIC CUSTOM SECTIONS SCOPED BY TAB */}
                                    {STEP_CONFIG
                                        .filter((step) => !BASE_STEP_CONFIG.some((b) => b.id === step.id))
                                        .map((customTab) => (
                                            <div key={customTab.id} style={{ display: activeSection === customTab.id ? "flex" : "none", flexDirection: "column", gap: "14px" }}>
                                                {getCustomSections()
                                                    .filter((sec) => doesSectionBelongToTab ? doesSectionBelongToTab(sec, customTab.id, { defaultTabId: "details" }) : false)
                                                    .map(renderCustomSection)}
                                                {renderNavButtons()}
                                            </div>
                                        ))}

                                </fieldset>
                            </form>

                            <ConnectionsSection
                                connections={[
                                    {
                                        key: "sales_return",
                                        label: "Sales Return",
                                        count: salesReturnCount,
                                        unitSingular: "return",
                                        unitPlural: "returns",
                                        color: "#7c3aed",
                                        bgColor: "#f5f3ff",
                                        icon: <RotateCcw size={18} />,
                                        onClick: () => navigate(`/delivery-notes?return_against=${encodeURIComponent(id)}&return_against_series=${encodeURIComponent(formData.series || id)}`),
                                        onCreate: docStatus === "Submitted" ? () => {
                                            const returnItems = items.map(item => ({ ...item, qty: -Math.abs(item.qty || 0), amount: -Math.abs(item.amount || 0), total: -Math.abs(item.total || 0) }));
                                            const returnTaxes = sales_taxes.map(tax => ({ ...tax, amount: -Math.abs(tax.amount || 0), total: -Math.abs(tax.total || 0) }));
                                            navigate('/delivery-notes/new', {
                                                state: {
                                                    sourceData: { ...formData, items: returnItems, sales_taxes: returnTaxes, sales_team: salesTeam, is_return: true, isFromDeliveryNote: true, return_against: id, return_against_series: formData.series || id },
                                                    returnTo: `/delivery-notes/${id}`
                                                }
                                            });
                                        } : undefined,
                                        createTitle: "Create Sales Return",
                                        viewTitle: "View linked Sales Returns"
                                    },
                                    {
                                        key: "sales_invoice",
                                        label: "Sales Invoice",
                                        count: salesInvoiceCount,
                                        unitSingular: "invoice",
                                        unitPlural: "invoices",
                                        color: "#2563eb",
                                        bgColor: "#eff6ff",
                                        icon: <Receipt size={18} />,
                                        onClick: () => navigate(`/sales-invoices?delivery_note_id=${encodeURIComponent(formData.series || id)}&delivery_note_pk=${encodeURIComponent(id)}`),
                                        onCreate: docStatus === "Submitted" ? () => navigate(`/sales-invoices/new?delivery_note_id=${encodeURIComponent(formData.series || id)}`, {
                                            state: {
                                                sourceData: { ...formData, id, items, sales_taxes, sales_team: salesTeam, isFromDeliveryNote: true, delivery_note_pk: id },
                                                returnTo: `/delivery-notes/${id}`
                                            }
                                        }) : undefined,
                                        createTitle: "Create Sales Invoice",
                                        viewTitle: "View linked Sales Invoices"
                                    },
                                    {
                                        key: "delivery_trip",
                                        label: "Delivery Trip",
                                        count: deliveryTripCount,
                                        unitSingular: "trip",
                                        unitPlural: "trips",
                                        color: "#059669",
                                        bgColor: "#ecfdf5",
                                        icon: <Truck size={18} />,
                                        onClick: () => navigate(`/delivery-trips?delivery_note_id=${encodeURIComponent(formData.series || id)}&delivery_note_pk=${encodeURIComponent(id)}`),
                                        onCreate: docStatus === "Submitted" ? () => navigate('/delivery-trips/new', {
                                            state: {
                                                sourceData: { ...formData, items, isFromDeliveryNote: true, deliveryNoteId: formData.series || id },
                                                returnTo: `/delivery-notes/${id}`
                                            }
                                        }) : undefined,
                                        createTitle: "Create Delivery Trip",
                                        viewTitle: "View linked Delivery Trips"
                                    }
                                ]}
                            />
                        </div>

                        {/* ── RIGHT SUMMARY COLUMN (QUOTATION DETAIL STYLE) ── */}
                        <aside className="clp-live-summary-sidebar">
                            {/* Sidebar Header */}
                            <div className="clp-summary-header">
                                <div className="clp-summary-header-left">
                                    <Sparkles size={16} className="clp-summary-sparkle-icon" />
                                    <span>Overview</span>
                                </div>
                                <span className="clp-summary-doctype-badge">
                                    {getDoctypeAlias('Delivery Note')}
                                </span>
                            </div>

                            {/* Quick Actions Grid */}
                            <div className="clp-summary-actions-grid">
                                <a
                                    href={formData.contact_phone ? `tel:${formData.contact_phone}` : undefined}
                                    className="clp-summary-action-btn"
                                    title={formData.contact_phone ? `Call: ${formData.contact_phone}` : "No phone number configured"}
                                    style={{ pointerEvents: formData.contact_phone ? "auto" : "none", opacity: formData.contact_phone ? 1 : 0.45 }}
                                    onClick={(e) => !formData.contact_phone && e.preventDefault()}
                                >
                                    <span className="clp-summary-action-icon call"><Phone size={15} /></span>
                                    <span className="clp-summary-action-label">Call</span>
                                </a>
                                <button
                                    type="button"
                                    className="clp-summary-action-btn"
                                    title={formData.contact_email ? `Email: ${formData.contact_email}` : "No email configured"}
                                    style={{ opacity: formData.contact_email ? 1 : 0.45 }}
                                    onClick={() => {
                                        if (formData.contact_email) {
                                            window.location.href = `mailto:${formData.contact_email}`;
                                        } else {
                                            alert("No email address configured for this record.");
                                        }
                                    }}
                                >
                                    <span className="clp-summary-action-icon email"><Mail size={15} /></span>
                                    <span className="clp-summary-action-label">Email</span>
                                </button>
                                <PermissionGuard doctype="Delivery Note" action="write">
                                    <button
                                        type="button"
                                        className="clp-summary-action-btn"
                                        title="Edit Delivery Note Details"
                                        onClick={() => setActiveSection("details")}
                                    >
                                        <span className="clp-summary-action-icon edit"><Edit3 size={15} /></span>
                                        <span className="clp-summary-action-label">Edit</span>
                                    </button>
                                </PermissionGuard>
                                <PermissionGuard doctype="Delivery Note" action="delete">
                                    <button
                                        type="button"
                                        className="clp-summary-action-btn"
                                        title="Delete Delivery Note"
                                        onClick={handleDeleteDeliveryNote}
                                    >
                                        <span className="clp-summary-action-icon delete"><Trash2 size={15} /></span>
                                        <span className="clp-summary-action-label">Delete</span>
                                    </button>
                                </PermissionGuard>
                            </div>

                            {/* Identity Header */}
                            <div className="clp-summary-identity-header" style={{ padding: '12px 14px 10px', display: 'flex', alignItems: 'center', gap: '11px', borderBottom: '1px solid var(--lp-border-subtle, #EEF1F6)', background: 'var(--lp-bg-card, #ffffff)' }}>
                                <div style={{ position: 'relative', flexShrink: 0 }}>
                                    <div className="clp-summary-avatar" style={{ width: '38px', height: '38px', borderRadius: '50%', background: 'rgba(0, 168, 120, 0.15)', color: '#00A878', fontWeight: 700, fontSize: '13.5px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        {((formData.customer || formData.series || 'D')[0] || 'D').toUpperCase()}
                                    </div>
                                </div>
                                <div style={{ minWidth: 0, flex: 1 }}>
                                    <h3 className="clp-summary-identity-name" style={{ margin: 0, fontSize: '13.5px', fontWeight: 700, color: 'var(--lp-text-primary, #0f172a)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                        {formData.customer || formData.series || 'Delivery Note'}
                                    </h3>
                                    <span className="clp-summary-identity-sub" style={{ fontSize: '11px', color: 'var(--lp-text-secondary, #64748b)', display: 'block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                        {formData.series || id} • Customer ({formData.is_return ? 'Return' : 'Delivery'})
                                    </span>
                                </div>
                            </div>

                            {/* Scrollable Summary Accordion List */}
                            <div className="clp-summary-accordion-list">
                                {/* 1. Financial & Totals Card */}
                                <div className={`clp-summary-section-box ${openSummarySections.financial ? "is-active-step" : ""}`}>
                                    <div className="clp-summary-section-header" onClick={() => toggleSummarySection("financial")}>
                                        <div className="clp-summary-section-title-wrap">
                                            {openSummarySections.financial ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                                            <DollarSign size={13} color="var(--lp-accent-primary, #2563eb)" />
                                            <span>Financial &amp; Totals</span>
                                        </div>
                                        <span className="clp-summary-count-badge has-filled" style={{ width: 'auto', padding: '0 6px', borderRadius: '5px', fontSize: '10.5px' }}>
                                            {activeCurrency}
                                        </span>
                                    </div>
                                    {openSummarySections.financial && (
                                        <div className="clp-summary-section-body">
                                            <div className="clp-summary-field-row">
                                                <span className="clp-summary-field-label">Total Quantity</span>
                                                <span className="clp-summary-field-val">{formData.total_quantity || 0}</span>
                                            </div>
                                            <div className="clp-summary-field-row">
                                                <span className="clp-summary-field-label">Net Total</span>
                                                <span className="clp-summary-field-val">{activeCurrency} {parseFloat(formData.subtotal || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                                            </div>
                                            <div className="clp-summary-field-row">
                                                <span className="clp-summary-field-label">Taxes &amp; Charges</span>
                                                <span className="clp-summary-field-val">{activeCurrency} {parseFloat(formData.total_taxes || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                                            </div>
                                            {Number(formData.additional_discount_amount) > 0 && (
                                                <div className="clp-summary-field-row">
                                                    <span className="clp-summary-field-label">Discount {formData.additional_discount_percent ? `(${formData.additional_discount_percent}%)` : ''}</span>
                                                    <span className="clp-summary-field-val" style={{ color: '#10b981' }}>- {activeCurrency} {parseFloat(formData.additional_discount_amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                                                </div>
                                            )}
                                            <div className="clp-summary-field-row" style={{ borderTop: '1px solid var(--lp-border-subtle, #EEF1F6)', paddingTop: '6px', marginTop: '2px' }}>
                                                <span className="clp-summary-field-label" style={{ fontWeight: 700, color: 'var(--lp-text-primary)' }}>Grand Total</span>
                                                <span className="clp-summary-field-val" style={{ color: 'var(--lp-accent-primary, #2563eb)', fontWeight: 800, fontSize: '13px' }}>{grandTotalDisplay}</span>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* 2. Delivery Note Details */}
                                <div className={`clp-summary-section-box ${openSummarySections.details ? "is-active-step" : ""}`}>
                                    <div className="clp-summary-section-header" onClick={() => toggleSummarySection("details")}>
                                        <div className="clp-summary-section-title-wrap">
                                            {openSummarySections.details ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                                            <FileText size={13} color="var(--lp-accent-primary, #2563eb)" />
                                            <span>Delivery Note Details</span>
                                        </div>
                                        <span className="clp-summary-count-badge has-filled" style={{ width: 'auto', padding: '0 6px', borderRadius: '5px', fontSize: '10px' }}>
                                            {docStatus || 'Draft'}
                                        </span>
                                    </div>
                                    {openSummarySections.details && (
                                        <div className="clp-summary-section-body">
                                            <div className="clp-summary-field-row">
                                                <span className="clp-summary-field-label">Series</span>
                                                <span className="clp-summary-field-val">{formData.series || '--'}</span>
                                            </div>
                                            <div className="clp-summary-field-row">
                                                <span className="clp-summary-field-label">Customer</span>
                                                <span className="clp-summary-field-val">{formData.customer || '--'}</span>
                                            </div>
                                            <div className="clp-summary-field-row">
                                                <span className="clp-summary-field-label">Date</span>
                                                <span className="clp-summary-field-val">{formData.date || '--'}</span>
                                            </div>
                                            <div className="clp-summary-field-row">
                                                <span className="clp-summary-field-label">Posting Time</span>
                                                <span className="clp-summary-field-val">{formData.posting_time || '--'}</span>
                                            </div>
                                            <div className="clp-summary-field-row">
                                                <span className="clp-summary-field-label">Type</span>
                                                <span className="clp-summary-field-val">{formData.is_return ? 'Return' : 'Delivery'}</span>
                                            </div>
                                            <div className="clp-summary-field-row">
                                                <span className="clp-summary-field-label">Cost Center</span>
                                                <span className="clp-summary-field-val">{formData.cost_center || '--'}</span>
                                            </div>
                                            <div className="clp-summary-field-row">
                                                <span className="clp-summary-field-label">Project</span>
                                                <span className="clp-summary-field-val">{formData.project || '--'}</span>
                                            </div>
                                            <div className="clp-summary-field-row">
                                                <span className="clp-summary-field-label">Price List</span>
                                                <span className="clp-summary-field-val">{formData.price_list || '--'}</span>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* 3. Items & Pricing */}
                                <div className={`clp-summary-section-box ${openSummarySections.items ? "is-active-step" : ""}`}>
                                    <div className="clp-summary-section-header" onClick={() => toggleSummarySection("items")}>
                                        <div className="clp-summary-section-title-wrap">
                                            {openSummarySections.items ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                                            <Package size={13} color="var(--lp-accent-primary, #2563eb)" />
                                            <span>Items &amp; Pricing</span>
                                        </div>
                                        <span className="clp-summary-count-badge has-filled" style={{ width: 'auto', padding: '0 6px', borderRadius: '5px', fontSize: '10px' }}>
                                            {items.filter(it => it.item_code || it.item_name).length} items
                                        </span>
                                    </div>
                                    {openSummarySections.items && (
                                        <div className="clp-summary-section-body">
                                            <div className="clp-summary-field-row">
                                                <span className="clp-summary-field-label">Configured Items</span>
                                                <span className="clp-summary-field-val">{items.filter(it => it.item_code || it.item_name).length}</span>
                                            </div>
                                            <div className="clp-summary-field-row">
                                                <span className="clp-summary-field-label">Items Net Total</span>
                                                <span className="clp-summary-field-val">{activeCurrency} {parseFloat(formData.subtotal || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                                            </div>
                                            {items.filter(it => it.item_code || it.item_name).length > 0 && (
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', marginTop: '4px', maxHeight: '160px', overflowY: 'auto' }}>
                                                    {items.filter(it => it.item_code || it.item_name).map((it, idx) => (
                                                        <div key={idx} style={{ padding: '5px 7px', borderRadius: '5px', background: 'var(--lp-bg-card-secondary, #f8fafc)', border: '1px solid var(--lp-border-subtle, #f1f5f9)' }}>
                                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11.5px', fontWeight: 600, color: 'var(--lp-text-primary)' }}>
                                                                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '140px' }} title={it.item_name || it.item_code}>
                                                                    {it.item_name || it.item_code}
                                                                </span>
                                                                <span>{activeCurrency} {parseFloat(it.amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                                                            </div>
                                                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10.5px', color: 'var(--lp-text-muted)', marginTop: '2px' }}>
                                                                <span>{it.qty || 0} × {activeCurrency} {parseFloat(it.rate || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>

                                {/* 4. Addresses & Terms */}
                                <div className={`clp-summary-section-box ${openSummarySections.addresses_terms ? "is-active-step" : ""}`}>
                                    <div className="clp-summary-section-header" onClick={() => toggleSummarySection("addresses_terms")}>
                                        <div className="clp-summary-section-title-wrap">
                                            {openSummarySections.addresses_terms ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                                            <MapPin size={13} color="var(--lp-accent-primary, #2563eb)" />
                                            <span>Addresses &amp; Terms</span>
                                        </div>
                                        <span className="clp-summary-count-badge has-filled" style={{ width: 'auto', padding: '0 6px', borderRadius: '5px', fontSize: '10px' }}>
                                            {addresses.length} addr
                                        </span>
                                    </div>
                                    {openSummarySections.addresses_terms && (
                                        <div className="clp-summary-section-body">
                                            <div className="clp-summary-field-row">
                                                <span className="clp-summary-field-label">Customer Address</span>
                                                <span className="clp-summary-field-val">{formData.customer_address || '--'}</span>
                                            </div>
                                            <div className="clp-summary-field-row">
                                                <span className="clp-summary-field-label">Shipping Address</span>
                                                <span className="clp-summary-field-val">{formData.shipping_address_name || '--'}</span>
                                            </div>
                                            <div className="clp-summary-field-row">
                                                <span className="clp-summary-field-label">Terms Template</span>
                                                <span className="clp-summary-field-val">{formData.tc_name || '--'}</span>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Record Activity / Attachments / Sidebar Features */}
                                <div style={{ marginTop: '6px' }}>
                                    <RecordSidebar
                                        doctype="delivery-notes"
                                        docId={id}
                                        assignedTo={assignedTo || ""}
                                        onAssignedTo={(email) => { setAssignedTo(email); setIsDirty(true); }}
                                        ownerOptions={ownerOptions}
                                        tags={Array.isArray(tags) ? tags.join(", ") : ""}
                                        onTagsChange={(newTags) => {
                                            setTags(newTags.split(",").map(t => t.trim()).filter(Boolean));
                                            setIsDirty(true);
                                        }}
                                        pendingAttachments={pendingAttachments}
                                        onAddPendingAttachment={(file) => setPendingAttachments(prev => [...prev, file])}
                                        onRemovePendingAttachment={(idx) => setPendingAttachments(prev => prev.filter((_, i) => i !== idx))}
                                        refreshTrigger={sidebarRefresh}
                                    />
                                </div>
                            </div>
                        </aside>

                    </div>
                </main>

            </div>


            {/* Share Modal */}
            {showShareModal && (
                <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(15, 23, 42, 0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
                    <div style={{ background: "var(--lp-bg-card, #fff)", borderRadius: "12px", width: "100%", maxWidth: "440px", overflow: "hidden", boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1)" }}>
                        <div style={{ padding: "16px 20px", borderBottom: "1px solid var(--lp-border, #e2e8f0)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                            <h3 style={{ margin: 0, fontSize: "16px", fontWeight: 600, color: "var(--lp-text-primary, #1e293b)" }}>
                                Share Delivery Note
                            </h3>
                            <button
                                type="button"
                                onClick={() => setShowShareModal(false)}
                                style={{ background: "transparent", border: "none", fontSize: "18px", color: "var(--lp-text-muted)", cursor: "pointer" }}
                            >
                                <X size={18} />
                            </button>
                        </div>
                        <div style={{ padding: "20px" }}>
                            <p style={{ fontSize: "13px", color: "var(--lp-text-secondary)", marginBottom: "16px" }}>
                                Copy the link below to share this delivery note with your team:
                            </p>
                            <div style={{ display: "flex", gap: "8px" }}>
                                <input
                                    type="text"
                                    readOnly
                                    value={window.location.href}
                                    style={{ flex: 1, padding: "8px 12px", border: "1px solid var(--lp-border, #cbd5e1)", borderRadius: "6px", fontSize: "13px", background: "var(--lp-bg-card-secondary, #f8fafc)" }}
                                />
                                <button
                                    type="button"
                                    className="clp-btn-nav clp-btn-nav-primary"
                                    style={{ padding: "8px 14px" }}
                                    onClick={() => {
                                        navigator.clipboard.writeText(window.location.href);
                                        alert("Link copied to clipboard!");
                                        setShowShareModal(false);
                                    }}
                                >
                                    Copy
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

        </>
    );
};



export default DetailsDeliveryNote;