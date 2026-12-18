import "../../styles/clp-theme.css";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation, useParams } from "react-router-dom";
import { ChevronDown, Plus, ChevronLeft, ChevronRight, FileText, DollarSign, Calendar, User, TrendingUp, Copy, Check, Sparkles, Phone, Mail, Edit3, Trash2, MapPin, Package, Info, MoreVertical, Settings, Printer, Share2, Barcode, ShoppingBag, Truck, CreditCard, RotateCcw } from "lucide-react";
import ConnectionsSection from "../common/ConnectionsSection";
import { scanBarcodeAndAddItem } from "../../utils/barcodeScanner";
import ItemTable from "../item/ItemTable";
import SalesTaxTable, { fetchAndApplyTaxTemplate } from "../salestaxtable/SalesTaxTable";
import AddToDoModal from '../lead/AddToDoModal';
import { listTransactionTerritories, mergeSavedTerritory } from "../../services/territoryService";
import ShareModal from "../lead/ShareModal";
import RecordSidebar from "../common/RecordSidebar";
import PaymentScheduleTable from "../payment/PaymentScheduleTable";
import TermsandCondition from "../Terms/TermsandCondition";
import SalesPersonTable from "../salesperson/SalesPersonTable";
import CustomerModal from "../customer/CustomerModal";
import SearchableSelect from "../common/SearchableSelect";
import ToggleSwitch from "../common/ToggleSwitch";
import ClickToCopy from "../common/ClickToCopy";
import { useCompanyCurrency } from "../../hooks/useCompanyCurrency";
import { API_BASE_URL } from "../../config";
import GlobalAddressSection from "../common/GlobalAddressSection";
import { getExchangeRate } from "../../services/exchangeRateService";
import CustomizeFormModal from "../CustomizeFormModal";
import CustomFormField from "../common/CustomFormField";
import DynamicCustomField from "../common/DynamicCustomField";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";
import { toSnake } from "../../utils/metaEngine";
import PermissionGuard from "../PermissionGuard";

const DetailsSalesInvoice = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const companyCurrency = useCompanyCurrency();


    const [activeSection, setActiveSection] = useState("Details");
    const [isSaved, setIsSaved] = useState(false);
    const [isDirty, setIsDirty] = useState(false);
    const [docStatus, setDocStatus] = useState("Draft");
    const [isInvoiceIdCopied, setIsInvoiceIdCopied] = useState(false);
    const isReadOnly = docStatus === "Submitted" || docStatus === "Cancelled";

    const [expandedBoxes, setExpandedBoxes] = useState({
        general: true,
        dimensions: true,
        currency: true,
        items: true,
        taxes: true,
        totals: true,
        discount: true,
        advances: true,
        loyalty: true,
        address: true,
        terms: true,
        accounting: true,
        salesTeam: true
    });

    const toggleBox = (boxKey) => {
        setExpandedBoxes(prev => ({ ...prev, [boxKey]: !prev[boxKey] }));
    };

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
        cost_center: "",
        project: "",
        company: localStorage.getItem("setup_company_name") || "",
        currency: "",
        exchange_rate: 1,
        base_currency: "",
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
        group_same_items: false,
        custom_fields: {}
    });

    // Dynamic Table States
    const [items, setItems] = useState(() => {
        let initialItems = [{ id: Date.now(), item_code: "", item_name: "", qty: 0, rate: 0, amount: 0, tax: 0, discount: 0, total: 0 }];
        const saved = sessionStorage.getItem(`siDetailsItemsData_${id}`);
        if (saved) {
            try { initialItems = JSON.parse(saved); } catch (e) { }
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
    const [taxes, setTaxes] = useState([]);
    const [timeSheets, setTimeSheets] = useState([]); // Default empty to show "No Data"

    const [payment_schedule, setPaymentSchedule] = useState([]);
    const [paymentTermTemplates, setPaymentTermTemplates] = useState([]);
    const [paymentTermsList, setPaymentTermsList] = useState([]);
    const [termsList, setTermsList] = useState([]);
    const [tcDetails, setTcDetails] = useState("");
    const [creditStatus, setCreditStatus] = useState(null);

    const [salesTeam, setSalesTeam] = useState([
        { id: Date.now(), sales_person: "", contribution: 100, contribution_net_total: 0, commission_rate: 0, incentives: 0 }
    ]);
    const [advances, setAdvances] = useState([]);
    const [activities, setActivities] = useState([]);
    const [isPrintSettingsOpen, setIsPrintSettingsOpen] = useState(true);
    const [letterHeads, setLetterHeads] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [currencies, setCurrencies] = useState([]);
    const [priceLists, setPriceLists] = useState([]);
    const [isCurrencyOpen, setIsCurrencyOpen] = useState(false);
    const [seriesOptions, setSeriesOptions] = useState([]);
    const [costCenters, setCostCenters] = useState([]);
    const [projects, setProjects] = useState([]);
    const [availableItems, setAvailableItems] = useState([]);
    const [taxCategories, setTaxCategories] = useState([]);
    const [salesTaxesTemplates, setSalesTaxesTemplates] = useState([]);
    const [accounts, setAccounts] = useState([]);


    const navLinks = ["Details", "Payments", "Address", "Terms", "More Info"];


    // Live Summary Accordion State
    const [openSummarySections, setOpenSummarySections] = useState({
        financial: false,
        details: true,
        items: false,
        addresses_terms: false,
        more_info: false
    });

    const toggleSummarySection = (secKey) => {
        setOpenSummarySections(prev => {
            const isCurrentlyOpen = !!prev[secKey];
            return {
                financial: false,
                details: false,
                items: false,
                addresses_terms: false,
                more_info: false,
                [secKey]: !isCurrentlyOpen
            };
        });
    };

    // Connections State
    const [isSidebarConnectionsOpen, setIsSidebarConnectionsOpen] = useState(false);
    const [salesOrderCount, setSalesOrderCount] = useState(0);
    const [deliveryNoteCount, setDeliveryNoteCount] = useState(0);
    const [paymentEntryCount, setPaymentEntryCount] = useState(0);
    const [creditNoteCount, setCreditNoteCount] = useState(0);

    // Sidebar Feature States
    const [isCreateDropdownOpen, setIsCreateDropdownOpen] = useState(false);
    const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
    const moreMenuRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
                setIsMoreMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Customization Hook Integration
    const [showCustomizeModal, setShowCustomizeModal] = useState(false);
    const [discoveredSections, setDiscoveredSections] = useState([]);

    const salesInvoiceCustom = useDocTypeCustomization("Sales Invoice", {
        form: formData,
        setForm: setFormData,
        custom_fields: formData?.custom_fields
    });

    const {
        getFieldProperty,
        isFieldHidden,
        isFieldRequired,
        isFieldReadOnly,
        getFieldOrder,
        isSectionHidden,
        getSectionProperty,
        getSectionOrder,
        getSectionNumber,
        getCustomSections,
        doesSectionBelongToTab,
        validateForm: validateSIForm,
        refetchCustomFields
    } = salesInvoiceCustom;

    const getTabCustomSections = (tabTarget, includeUntabbed = false) => {
        return getCustomSections().filter((sec) => {
            const hasExplicitTab = Boolean(sec?.tab_key || sec?.tab);
            if (!hasExplicitTab) return includeUntabbed;
            return Boolean(doesSectionBelongToTab?.(sec, tabTarget));
        });
    };

    const BASE_STEP_CONFIG = React.useMemo(() => [
        { id: "Details", num: "01", title: "Invoice Details", aliases: ["Details", "Invoice Details"] },
        { id: "Payments", num: "02", title: "Payments" },
        { id: "Address", num: "03", title: "Address" },
        { id: "Terms", num: "04", title: "Terms" },
        { id: "More Info", num: "05", title: "More Info" },
    ], []);

    const STEP_CONFIG = React.useMemo(() => {
        if (typeof salesInvoiceCustom?.getDynamicStepConfig === "function") {
            const dynamic = salesInvoiceCustom.getDynamicStepConfig(BASE_STEP_CONFIG, { includeReview: false });
            if (Array.isArray(dynamic) && dynamic.length > 0) return dynamic;
        }
        return BASE_STEP_CONFIG;
    }, [salesInvoiceCustom, BASE_STEP_CONFIG]);

    useEffect(() => {
        if (STEP_CONFIG.length > 0 && !STEP_CONFIG.some(s => s.id === activeSection)) {
            setActiveSection(STEP_CONFIG[0].id);
        }
    }, [STEP_CONFIG, activeSection]);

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

    const handleOpenCustomize = () => {
        setShowCustomizeModal(true);
    };

    const renderCustomFieldsForSection = (secKeyOrLabel) => {
        let fields = [];
        if (salesInvoiceCustom && typeof salesInvoiceCustom.getSectionCustomFields === 'function') {
            fields = salesInvoiceCustom.getSectionCustomFields(secKeyOrLabel);
        }
        if ((!fields || fields.length === 0) && salesInvoiceCustom?.customFields && salesInvoiceCustom.customFields.length > 0) {
            const targetNorm = String(secKeyOrLabel || '').toLowerCase().replace(/[^a-z0-9]/g, '');
            fields = salesInvoiceCustom.customFields.filter(f => {
                const fSecNorm = String(f.section || '').toLowerCase().replace(/[^a-z0-9]/g, '');
                return fSecNorm === targetNorm || fSecNorm.includes(targetNorm) || targetNorm.includes(fSecNorm) ||
                    (targetNorm.includes('general') && (fSecNorm === '' || fSecNorm === 'default'));
            });
        }
        if (!fields || fields.length === 0) return null;
        return fields.map(f => {
            const fn = f.fieldname;
            if (salesInvoiceCustom?.isFieldHidden?.(fn)) return null;
            return (
                <CustomFormField
                    key={fn}
                    fieldname={fn}
                    section={secKeyOrLabel}
                    customization={salesInvoiceCustom}
                    label={f.label}
                    required={f.reqd || f.required}
                    readOnly={f.read_only}
                    showLabel={false}
                >
                    <div className="clp-form-group">
                        <DynamicCustomField
                            field={f}
                            value={formData.custom_fields?.[fn] !== undefined ? formData.custom_fields[fn] : ""}
                            onChange={(val) => setFormData(prev => ({
                                ...prev,
                                custom_fields: { ...(prev.custom_fields || {}), [fn]: val }
                            }))}
                            disabled={Boolean(f.read_only || salesInvoiceCustom?.isFieldReadOnly?.(fn))}
                        />
                    </div>
                </CustomFormField>
            );
        });
    };

    const renderCustomSection = (sec, idx) => {
        if (!sec || sec.hidden || isSectionHidden(sec.key)) return null;
        const secOrder = getSectionOrder(sec.key, sec.layoutOrder || (idx + 20));
        const resolvedCols = Math.min(Math.max(sec.columns || getSectionProperty(sec.key, { columns: 2 })?.columns || 2, 1), 4);

        const visibleFields = (sec.fields && sec.fields.length > 0)
            ? sec.fields.filter(f => !f.hidden && !isFieldHidden(f.fieldname))
            : [];

        // Distribute fields into resolved column buckets according to custom_column
        const columnBuckets = Array.from({ length: resolvedCols }, () => []);
        visibleFields.forEach((f, fIdx) => {
            let cIdx = -1;
            if (f.custom_column && f.custom_column.startsWith('col_')) {
                cIdx = parseInt(f.custom_column.replace('col_', ''), 10);
            }
            if (isNaN(cIdx) || cIdx < 0 || cIdx >= resolvedCols) {
                cIdx = fIdx % resolvedCols;
            }
            columnBuckets[cIdx].push(f);
        });

        return (
            <div
                key={sec.key}
                className="clp-section-card"
                data-section={sec.key}
                data-section-key={sec.key}
                data-section-label={sec.label || 'Custom Section'}
                data-section-columns={resolvedCols}
                data-custom-section="true"
                style={{ order: secOrder }}
            >
                <div className="clp-section-header">
                    <div className="clp-section-header-left">
                        <div className="clp-section-number-badge">C{idx + 1}</div>
                        <div className="clp-section-title-wrap">
                            <h3 className="clp-section-title">
                                {sec.label || 'Custom Section'}
                                {sec.mandatory && <span className="clp-required-star">*</span>}
                            </h3>
                            <p className="clp-section-desc">Custom section configured for Sales Invoice</p>
                        </div>
                    </div>
                </div>
                <div className="clp-section-body">
                    <div id={`slot-section-${sec.key}`} className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                    <div id={`slot-section-${toSnake(sec.key)}`} className="section-dynamic-slot" style={{ display: 'contents' }}></div>

                    {visibleFields.length > 0 ? (
                        <div
                            className="clp-multi-column-grid"
                            style={{
                                display: 'grid',
                                gridTemplateColumns: `repeat(${resolvedCols}, minmax(0, 1fr))`,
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
                                    {colItems.map((f) => (
                                        <div key={f.fieldname} className="clp-form-group" data-fieldname={f.fieldname} data-is-custom="true" style={{ order: getFieldOrder(f.fieldname, 0) }}>
                                            <DynamicCustomField
                                                field={f}
                                                value={formData.custom_fields?.[f.fieldname] !== undefined ? formData.custom_fields[f.fieldname] : ""}
                                                onChange={(val) => setFormData(prev => ({
                                                    ...prev,
                                                    custom_fields: { ...(prev.custom_fields || {}), [f.fieldname]: val }
                                                }))}
                                                disabled={f.read_only || sec.read_only || isFieldReadOnly(f.fieldname)}
                                            />
                                        </div>
                                    ))}
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p style={{ fontSize: '13px', color: 'var(--clp-text-muted)', margin: 0, fontStyle: 'italic' }}>
                            No fields added to this section yet.
                        </p>
                    )}
                </div>
            </div>
        );
    };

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
    const [ownerAdvSearchTerm, setOwnerAdvSearchTerm] = useState("");
    const [addresses, setAddresses] = useState([]);
    const [contacts, setContacts] = useState([]);
    const [territories, setTerritories] = useState([]);
    const [coupons, setCoupons] = useState([]);

    const [customerAddresses, setCustomerAddresses] = useState([]);
    const [customerContacts, setCustomerContacts] = useState([]);
    const [isAddressLoading, setIsAddressLoading] = useState(false);
    const [addressSearchQuery, setAddressSearchQuery] = useState('');
    const [showAddressDropdown, setShowAddressDropdown] = useState(false);
    const [addressOptions, setAddressOptions] = useState([]);

    useEffect(() => {
        if (!formData.customer && !id) {
            setCustomerAddresses([]);
            setCustomerContacts([]);
            return;
        }

        let ignore = false;
        const fetchCustomerData = async () => {
            try {
                setIsAddressLoading(true);

                const customerStr = String(formData.customer || "").trim().toLowerCase();
                const selectedCustomerObj = (customers || []).find(c =>
                    (c.customer_name && String(c.customer_name).trim().toLowerCase() === customerStr) ||
                    (c.customerName && String(c.customerName).trim().toLowerCase() === customerStr) ||
                    (c.name && String(c.name).trim().toLowerCase() === customerStr) ||
                    (c.id !== undefined && String(c.id) === String(formData.customer))
                );

                const customerId = formData.customer_id || (selectedCustomerObj ? selectedCustomerObj.id : null);
                const token = localStorage.getItem("access_token") || localStorage.getItem("token");
                const headers = {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                };

                const [addrRes, globalAddrRes, contactsRes, creditRes] = await Promise.all([
                    customerId
                        ? fetch(`${API_BASE_URL}/customers/${customerId}/addresses`, { headers })
                        : Promise.resolve({ ok: false }),
                    fetch(`${API_BASE_URL}/addresses?limit=500`, { headers }),
                    formData.customer
                        ? fetch(`${API_BASE_URL}/contacts`, { headers })
                        : Promise.resolve({ ok: false }),
                    customerId
                        ? fetch(`${API_BASE_URL}/customers/${customerId}/credit-status`, { headers })
                        : Promise.resolve({ ok: false })
                ]);

                if (ignore) return;

                const custAddrs = addrRes.ok ? await addrRes.json() : [];
                let globalAddrs = [];
                if (globalAddrRes.ok) {
                    const gData = await globalAddrRes.json();
                    const allAddrs = Array.isArray(gData) ? gData : (gData.data || []);

                    const customerMatchValues = [
                        customerId,
                        selectedCustomerObj?.name,
                        selectedCustomerObj?.customer_name,
                        selectedCustomerObj?.customerName,
                        formData.customer,
                    ]
                        .filter(Boolean)
                        .map(v => String(v).trim().toLowerCase());

                    const invoiceMatchValues = [
                        id,
                        formData.id,
                        formData.series,
                        formData.name,
                    ]
                        .filter(Boolean)
                        .map(v => String(v).trim().toLowerCase());

                    globalAddrs = allAddrs.filter(a => Array.isArray(a.links) && a.links.some(l => {
                        const doctype = String(l.link_doctype || "").trim().toLowerCase();
                        const linkName = String(l.link_name || "").trim().toLowerCase();
                        const linkTitle = String(l.link_title || "").trim().toLowerCase();

                        if (doctype === 'sales invoice' || doctype === 'salesinvoice') {
                            return invoiceMatchValues.includes(linkName) || (linkTitle && invoiceMatchValues.includes(linkTitle));
                        }
                        if (doctype === 'customer' || doctype === 'lead') {
                            return customerMatchValues.includes(linkName) || (linkTitle && customerMatchValues.includes(linkTitle));
                        }
                        return false;
                    }));
                }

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

                globalAddrs.forEach(a => {
                    if (!mappedLinkedAddresses.some(m => String(m.id) === String(a.id) || (m.address_title && a.address_title && m.address_title.toLowerCase() === a.address_title.toLowerCase()))) {
                        mappedLinkedAddresses.push({
                            id: a.id,
                            address_id: a.id,
                            address_title: a.address_title || '',
                            address_type: a.address_type || 'Billing',
                            city: a.city || '',
                            state: a.state || '',
                            country: a.country || 'India',
                            address_line1: a.address_line1 || '',
                            address_line2: a.address_line2 || '',
                            is_primary_address: a.is_primary_address || false,
                            is_shipping_address: a.is_shipping_address || false,
                            is_billing_address: a.is_billing_address || false,
                            postal_code: a.postal_code || '',
                        });
                    }
                });

                setCustomerAddresses(mappedLinkedAddresses);
                setCustomerContacts(contactData);

                const primaryAddress = mappedLinkedAddresses.find(a => a.is_primary_address) || mappedLinkedAddresses[0] || null;
                const shippingAddress = mappedLinkedAddresses.find(a => a.is_shipping_address) || primaryAddress || null;

                setAddresses(prev => {
                    const merged = [...prev];
                    mappedLinkedAddresses.forEach(la => {
                        if (!merged.some(pa => String(pa.id) === String(la.id) || (la.address_title && pa.address_title && pa.address_title.toLowerCase() === la.address_title.toLowerCase()))) {
                            merged.push(la);
                        }
                    });
                    return merged;
                });

                const linkedContacts = contactData.filter(c => c.company_name === formData.customer);
                const primaryContact = linkedContacts.find(c => c.is_primary_contact) || linkedContacts[0] || null;

                setFormData(prev => ({
                    ...prev,
                    customer_address: prev.customer_address || (primaryAddress ? (primaryAddress.address_title || primaryAddress.name || primaryAddress.id) : ""),
                    contact_person: prev.contact_person || (primaryContact ? (primaryContact.first_name || primaryContact.name || primaryContact.id) : ""),
                    shipping_address_name: prev.shipping_address_name || (shippingAddress ? (shippingAddress.address_title || shippingAddress.name || shippingAddress.id) : ""),
                    dispatch_address_name: prev.dispatch_address_name || (primaryAddress ? (primaryAddress.address_title || primaryAddress.name || primaryAddress.id) : ""),
                    customer_gstin: selectedCustomerObj?.tax_registration_no || prev.customer_gstin || "",
                    company_address_name: prev.company_address_name || "",
                    company_contact_person: prev.company_contact_person || "",
                    company_trn: prev.company_trn || "",
                    company_address_display: prev.company_address_display || "",
                    price_list: prev.price_list || selectedCustomerObj?.price_list || "",
                    debit_to: prev.debit_to || selectedCustomerObj?.default_receivable_account || selectedCustomerObj?.receivable_account || prev.receivable_account || "",
                    receivable_account: prev.receivable_account || selectedCustomerObj?.default_receivable_account || selectedCustomerObj?.receivable_account || prev.debit_to || ""
                }));

            } catch (err) {
                console.error("Error auto-fetching customer address & contact:", err);
            } finally {
                if (!ignore) setIsAddressLoading(false);
            }
        };

        fetchCustomerData();
        return () => { ignore = true; };
    }, [id, formData.id, formData.series, formData.customer, formData.customer_id, customers]);

    // Auto-calculate Due Date based on Customer's Payment Term and Invoice Date
    useEffect(() => {
        if (!formData.customer || !customers || customers.length === 0) return;
        const selectedCustomerObj = customers.find(c =>
            (c.customer_name === formData.customer) ||
            (c.customerName === formData.customer) ||
            (c.name === formData.customer) ||
            (c.id === formData.customer)
        );

        if (selectedCustomerObj && selectedCustomerObj.payment_terms && paymentTermsList && paymentTermsList.length > 0) {
            const pt = paymentTermsList.find(t => t.term_name === selectedCustomerObj.payment_terms || String(t.id) === String(selectedCustomerObj.payment_terms));
            if (pt) {
                const days = Number(pt.credit_days) || 0;
                const baseDate = new Date(formData.date || new Date().toISOString().split('T')[0]);
                if (isNaN(baseDate.getTime())) return;

                let dueDateObj = new Date(baseDate);
                if (pt.due_date_based_on && pt.due_date_based_on.toLowerCase().includes("end of")) {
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
        }
    }, [formData.customer, formData.date, customers, paymentTermsList]);

    const fetchAddresses = async () => {
        setIsAddressLoading(true);
        try {
            const token = localStorage.getItem('access_token');
            const response = await fetch(`${API_BASE_URL}/addresses?limit=500`, { headers: { 'Authorization': `Bearer ${token}` } });
            if (response.ok) {
                const data = await response.json();
                setAddressOptions(Array.isArray(data) ? data : (data.data || []));
            }
        } catch (err) { console.error("Error fetching addresses:", err); }
        finally { setIsAddressLoading(false); }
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

        }
    };

    useEffect(() => {
        if (formData.currency && companyCurrency && !formData.base_currency) {
            fetchExchangeRate(formData.currency);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [formData.currency, companyCurrency, formData.base_currency]);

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
            }
            return newData;
        });

        if (name === "currency" && value) {
            fetchExchangeRate(value);
        }

        setIsDirty(true);
        setIsSaved(false);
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
                setIsDirty(true);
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
                const termName = termData.term_name || termData.name || termData.id || row.payment_term_id || '';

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

                const matchedTerm = Array.isArray(paymentTermsList)
                    ? paymentTermsList.find(pt => pt.term_name === termName || pt.name === termName || (row.payment_term_id && String(pt.id) === String(row.payment_term_id)))
                    : null;

                return {
                    id: Date.now() + Math.random(),
                    payment_term: termName,
                    description: row.description || termData.description || matchedTerm?.description || ptFull.description || '',
                    due_date: calculatedDueDate,
                    invoice_portion: String(portion),
                    payment_amount: (grandTotal * (portion / 100)).toFixed(2)
                };
            });
            setPaymentSchedule(newSchedules);
            setIsDirty(true);
        }
    };

    useEffect(() => {
        if (formData.payment_terms && paymentTermTemplates.length > 0 && (!payment_schedule || payment_schedule.length === 0 || payment_schedule.every(r => !r.payment_term))) {
            applyPaymentTermsTemplate(formData.payment_terms, paymentTermTemplates);
        }
    }, [formData.payment_terms, paymentTermTemplates, paymentTermsList]);

    const launchItemCreationForm = (rowIndex) => {
        sessionStorage.setItem('itemTableRowIndex', rowIndex);
        sessionStorage.setItem(`siDetailsFormData_${id}`, JSON.stringify(formData));
        sessionStorage.setItem(`siDetailsItemsData_${id}`, JSON.stringify(items));
        sessionStorage.setItem(`siDetailsSalesTaxesData_${id}`, JSON.stringify(taxes));
        sessionStorage.setItem(`siDetailsPaymentScheduleData_${id}`, JSON.stringify(payment_schedule));
        sessionStorage.setItem('itemTableReturnUrl', window.location.pathname + window.location.search);
        navigate('/create-item');
    };

    const handleTableChange = (setter, id, field, value) => {
        setter(prev => prev.map(row => (row.id === id ? { ...row, [field]: value } : row)));
        setIsDirty(true);
    };

    const handleAddRow = (setter, emptyRow) => setter(prev => [...prev, emptyRow]);
    const handleRemoveRow = (setter, id) => setter(prev => prev.filter(row => row.id !== id));


    const handleRemoveTax = (id) => setTaxes(prev => prev.filter(row => row.id !== id));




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

        if (typeof validateSIForm === 'function') {
            const valError = validateSIForm(formData);
            if (valError && (valError.valid === false || typeof valError === 'string')) {
                const msg = typeof valError === 'string' ? valError : (valError.error || valError.message);
                if (msg) {
                    alert(msg);
                    return;
                }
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

            const payload = {
                ...cleanData,
                items: items.filter(item => item.item_code),
                sales_taxes: taxes.filter(tax => tax.type),
                payment_schedule: payment_schedule.map(ps => ({
                    ...ps,
                    payment_term: ps.payment_term ? String(ps.payment_term) : "",
                    due_date: ps.due_date === "" ? null : ps.due_date,
                    invoice_portion: String(ps.invoice_portion || "0"),
                    payment_amount: Number(ps.payment_amount || 0)
                })),
                sales_team: salesTeam.filter(team => team.sales_person).map(st => ({
                    ...st,
                    contribution: parseFloat(st.contribution) || 0,
                    contribution_net_total: parseFloat(st.contribution_net_total) || 0,
                    commission_rate: parseFloat(st.commission_rate) || 0,
                    incentives: parseFloat(st.incentives) || 0
                })),
                advances: advances.filter(adv => adv.advance_amount > 0),
                addresses: addresses,
                assigned_to: assignedTo,
                tags: Array.isArray(tags) ? tags.join(",") : tags,
                doc_status: docStatus,
                tc_details: tcDetails,
                custom_fields: cleanData.custom_fields || {}
            };

            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const headers = { "Content-Type": "application/json", "Authorization": `Bearer ${token}` };

            const response = await fetch(`${API_BASE_URL}/sales-invoices/${id}`, {
                method: "PUT", headers, body: JSON.stringify(payload)
            });
            if (response.ok) {
                setIsDirty(false);
                setIsSaved(true);
                // alert("Sales Invoice Updated Successfully!");
            } else {
                const errorData = await response.json().catch(() => ({}));
                alert(errorData.detail || "Failed to update document");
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
            payload.items = items.filter(item => item.item_code);
            payload.sales_taxes = taxes.filter(tax => tax.type);
            payload.payment_schedule = payment_schedule.map(ps => ({
                ...ps,
                payment_term: ps.payment_term ? String(ps.payment_term) : "",
                due_date: ps.due_date === "" ? null : ps.due_date,
                invoice_portion: String(ps.invoice_portion || "0"),
                payment_amount: Number(ps.payment_amount || 0)
            }));
            payload.sales_team = salesTeam.filter(team => team.sales_person);
            payload.addresses = addresses;
            payload.advances = advances.filter(adv => adv.advance_amount > 0);

            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const res = await fetch(`${API_BASE_URL}/sales-invoices/${id}`, {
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

    const handleCreateCreditNote = () => {
        navigate('/sales-invoices/new', {
            state: {
                sourceData: {
                    ...formData,
                    items,
                    taxes,
                    payment_schedule,
                    addresses,
                    sales_team: salesTeam,
                    is_return: true,
                    isFromSalesInvoice: true,
                    return_against: id,
                    return_against_series: formData.series || id
                },
                returnTo: `/sales-invoices/${id}`
            }
        });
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
            payload.items = items.filter(item => item.item_code);
            payload.sales_taxes = taxes.filter(tax => tax.type);
            payload.payment_schedule = payment_schedule.map(ps => ({
                ...ps,
                payment_term: ps.payment_term ? String(ps.payment_term) : "",
                due_date: ps.due_date === "" ? null : ps.due_date,
                invoice_portion: String(ps.invoice_portion || "0"),
                payment_amount: Number(ps.payment_amount || 0)
            }));
            payload.sales_team = salesTeam.filter(team => team.sales_person);
            payload.addresses = addresses;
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

    const handleAmendDocument = async () => {
        if (!window.confirm("Are you sure you want to amend this sales invoice? It will revert to a draft.")) return;
        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const res = await fetch(`${API_BASE_URL}/sales-invoices/${id}/amend`, {
                method: "POST",
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (res.ok) {
                alert("Sales invoice amended successfully.");
                window.location.reload();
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
                    const savedDetailStr = sessionStorage.getItem('siDetailFormData');
                    let savedDetail = null;
                    if (savedDetailStr) {
                        try { savedDetail = JSON.parse(savedDetailStr); } catch (_) { savedDetail = null; }
                        setTimeout(() => sessionStorage.removeItem('siDetailFormData'), 500);
                    }
                    const newProject = location.state?.newProject || sessionStorage.getItem('newlyCreatedProject');
                    if (newProject) sessionStorage.removeItem('newlyCreatedProject');
                    const newPaymentTermsTemplate = location.state?.newPaymentTermsTemplate || sessionStorage.getItem('newlyCreatedPaymentTermsTemplate');
                    setFormData(prev => ({
                        ...data,
                        ...(savedDetail || {}),
                        ...(newProject ? { project: newProject } : {}),
                        ...(newPaymentTermsTemplate ? { payment_terms: newPaymentTermsTemplate } : {}),
                        series: (data.name && !data.name.includes('#')) ? data.name : (data.series && !data.series.includes('#')) ? data.series : (prev.series && !prev.series.includes('#')) ? prev.series : data.name || data.series || id,
                        custom_fields: data.custom_fields || {}
                    }));
                    setDocStatus(data.doc_status || "Draft");
                    if (data.items) setItems(data.items);
                    if (data.sales_taxes) setTaxes(data.sales_taxes);
                    if (data.payment_schedule && !newPaymentTermsTemplate) setPaymentSchedule(data.payment_schedule);
                    if (data.sales_team) setSalesTeam(data.sales_team);
                    if (data.advances) setAdvances(data.advances);
                    if (data.tc_details) setTcDetails(data.tc_details);
                    if (data.assigned_to) {
                        setAssignedTo(data.assigned_to);
                    }
                    if (data.tags) {
                        setTags(data.tags.split(",").map(t => t.trim()).filter(Boolean));
                    }

                    // Fetch Connections
                    try {
                        const token2 = localStorage.getItem("access_token") || localStorage.getItem("token");
                        const authHeaders = { "Content-Type": "application/json", "Authorization": `Bearer ${token2}` };
                        fetch(`${API_BASE_URL}/sales-orders/count-by-sales-invoice/${id}`, { headers: authHeaders })
                            .then(res => res.json())
                            .then(d => setSalesOrderCount(d.count || 0))
                            .catch(() => setSalesOrderCount(0));
                        fetch(`${API_BASE_URL}/delivery-notes/count-by-sales-invoice/${id}`, { headers: authHeaders })
                            .then(res => res.json())
                            .then(d => setDeliveryNoteCount(d.count || 0))
                            .catch(() => setDeliveryNoteCount(0));
                        fetch(`${API_BASE_URL}/payment-entries/count-by-sales-invoice/${id}`, { headers: authHeaders })
                            .then(res => res.json())
                            .then(d => setPaymentEntryCount(d.count || 0))
                            .catch(() => setPaymentEntryCount(0));
                        fetch(`${API_BASE_URL}/sales-invoices/count-returns/${id}`, { headers: authHeaders })
                            .then(res => res.json())
                            .then(d => setCreditNoteCount(d.count || 0))
                            .catch(() => setCreditNoteCount(0));
                    } catch (e) {
                        console.error("Error fetching connections counts:", e);
                    }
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
        if (formData?.territory) {
            setTerritories(prev => mergeSavedTerritory(prev, formData.territory));
        }
    }, [formData?.territory]);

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

                // Addresses are loaded on-demand via fetchAddresses() when user clicks the search box
                // Do NOT auto-populate address cards here

                fetch(`${API_BASE_URL}/contacts?skip=0&limit=100`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        if (Array.isArray(data)) setContacts(data);
                        else if (data && Array.isArray(data.data)) setContacts(data.data);
                        else setContacts([]);
                    })
                    .catch(err => console.error("Error fetching contacts:", err));

                listTransactionTerritories()
                    .then(data => {
                        setTerritories(mergeSavedTerritory(Array.isArray(data) ? data : [], formData?.territory));
                    })
                    .catch(err => console.error("Error fetching territories:", err));

                fetch(`${API_BASE_URL}/naming-series-setup/Sales Invoice`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : {})
                    .then(data => {
                        if (data && data.series_list) {
                            const seriesArray = data.series_list.split('\n').map(s => s.trim()).filter(s => s);
                            setSeriesOptions(seriesArray);
                            if (!id || id === 'new') {
                                setFormData(prev => ({ ...prev, series: prev.series || seriesArray[0] || "" }));
                            }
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
                        let accList = [];
                        if (Array.isArray(data)) accList = data;
                        else if (data && Array.isArray(data.data)) accList = data.data;
                        setAccounts(accList);
                        setFormData(prev => {
                            if (!prev.debit_to && !prev.receivable_account && accList.length > 0) {
                                const defaultDebit = accList.find(a =>
                                    (a.account_type && a.account_type.toLowerCase() === 'receivable') ||
                                    (a.account_name && a.account_name.toLowerCase().includes('debtor')) ||
                                    (a.name && a.name.toLowerCase().includes('debtor'))
                                ) || accList[0];
                                const chosenVal = defaultDebit?.account_name || defaultDebit?.name || defaultDebit?.id;
                                if (chosenVal) {
                                    return { ...prev, debit_to: chosenVal, receivable_account: chosenVal };
                                }
                            }
                            return prev;
                        });
                    })
                    .catch(err => console.error("Error fetching accounts:", err));

                fetch(`${API_BASE_URL}/coupons`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        if (Array.isArray(data)) setCoupons(data);
                        else if (data && Array.isArray(data.data)) setCoupons(data.data);
                        else setCoupons([]);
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

                fetch(`${API_BASE_URL}/payment-terms-templates?t=${Date.now()}`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        const list = Array.isArray(data) ? data : (data && Array.isArray(data.data) ? data.data : []);
                        setPaymentTermTemplates(list);
                        const newTemplate = location.state?.newPaymentTermsTemplate || sessionStorage.getItem('newlyCreatedPaymentTermsTemplate');
                        if (newTemplate) {
                            setTimeout(() => sessionStorage.removeItem('newlyCreatedPaymentTermsTemplate'), 500);
                            setFormData(prev => ({ ...prev, payment_terms: newTemplate }));
                            applyPaymentTermsTemplate(newTemplate, list);
                        }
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

    .so-main-container { background: #ffffff; width: 100%; max-width: 100%; border: 1px solid #e2e8f0; border-radius: 12px; box-shadow: 0 2px 12px rgba(0,0,0,0.03); overflow: visible; display: flex; flex-direction: column;}
    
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

    /* ── 2-COLUMN WORKSPACE GRID (Left Form / Right Sidebar) ── */
    .clp-workspace {
      flex: 1;
      overflow-y: auto;
      overflow-x: hidden;
      padding: 16px 24px 32px;
      box-sizing: border-box;
      width: 100%;
    }
    @media (max-width: 767px) { .clp-workspace { padding: 12px 14px 24px; } }

    .clp-container {
      max-width: 100%;
      margin: 0 auto;
    }

    .clp-main-content-layout {
      display: grid !important;
      grid-template-columns: minmax(0, 1fr) 330px !important;
      gap: 20px !important;
      align-items: start !important;
      align-content: start !important;
      width: 100% !important;
      margin: 0 !important;
      margin-top: 0 !important;
      padding: 0 !important;
      box-sizing: border-box !important;
    }
    @media (max-width: 1023px) {
      .clp-main-content-layout { grid-template-columns: minmax(0, 1fr) !important; }
    }

    .clp-form-column {
      width: 100% !important;
      min-width: 0 !important;
      display: flex !important;
      flex-direction: column !important;
      gap: 12px !important;
      margin: 0 !important;
      margin-top: 0 !important;
      padding: 0 !important;
    }

    .clp-stepper-bar {
      width: 100% !important;
      background: transparent !important;
      padding: 0 !important;
      margin: 0 !important;
      margin-top: 0 !important;
      display: flex !important;
      align-items: center !important;
      gap: 10px !important;
      position: relative !important;
      box-sizing: border-box !important;
      height: 42px !important;
    }

    .clp-step-item {
      flex: 1 1 0 !important;
      min-width: 0 !important;
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      gap: 8px !important;
      padding: 8px 14px !important;
      border-radius: 10px !important;
      background: var(--clp-card-bg, #FFFFFF) !important;
      border: 1px solid var(--clp-border, #e2e8f0) !important;
      cursor: pointer !important;
      transition: all 0.2s ease !important;
      user-select: none !important;
      margin: 0 !important;
      height: 42px !important;
      box-sizing: border-box !important;
    }

    [data-theme="dark"] .clp-step-item,
    html[data-theme="dark"] .clp-step-item {
      background: var(--clp-card-bg, #111a24) !important;
      border-color: var(--clp-border, #263445) !important;
    }

    .clp-step-item.active {
      background: #eff6ff !important;
      border-color: #bfdbfe !important;
    }

    [data-theme="dark"] .clp-step-item.active,
    html[data-theme="dark"] .clp-step-item.active {
      background: linear-gradient(rgba(0, 168, 120, 0.18), rgba(0, 168, 120, 0.18)), var(--clp-card-bg, #111a24) !important;
      border-color: #00A878 !important;
      box-shadow: 0 2px 6px rgba(0, 168, 120, 0.2) !important;
    }

    .clp-step-badge {
      width: 22px !important;
      height: 22px !important;
      border-radius: 50% !important;
      background: #f1f5f9 !important;
      color: #64748b !important;
      font-size: 11px !important;
      font-weight: 700 !important;
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
      flex-shrink: 0 !important;
      transition: all 0.2s ease !important;
    }

    [data-theme="dark"] .clp-step-badge,
    html[data-theme="dark"] .clp-step-badge {
      background: #1e293b !important;
      color: #94a3b8 !important;
    }

    .clp-step-item.active .clp-step-badge {
      background: #2563eb !important;
      color: #FFFFFF !important;
    }

    [data-theme="dark"] .clp-step-item.active .clp-step-badge {
      background: #00A878 !important;
      color: #FFFFFF !important;
    }

    .clp-step-title {
      font-size: 12.5px !important;
      font-weight: 600 !important;
      color: var(--clp-text-primary, #0f172a) !important;
      white-space: nowrap !important;
      overflow: hidden !important;
      text-overflow: ellipsis !important;
    }

    [data-theme="dark"] .clp-step-title,
    html[data-theme="dark"] .clp-step-title {
      color: #e2e8f0 !important;
    }

    .clp-step-item.active .clp-step-title {
      color: #1d4ed8 !important;
      font-weight: 700 !important;
    }

    [data-theme="dark"] .clp-step-item.active .clp-step-title {
      color: #34d399 !important;
      font-weight: 700 !important;
    }

    .clp-section-card {
      margin: 0 !important;
    }

    /* ── HEADER BUTTONS ── */
    .top-more-btn {
      width: 32px;
      height: 32px;
      border-radius: 8px;
      border: 1px solid #cbd5e1;
      background: #ffffff;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      color: #475569;
      transition: all 0.15s ease;
      padding: 0;
    }
    .top-more-btn:hover {
      background: #f8fafc;
      border-color: #94a3b8;
      color: #1e293b;
    }
    .clp-save-btn-compact {
      background-color: rgba(37, 99, 235, 0.45) !important;
      box-shadow: -0.12em -0.12em 0.12em -0.06em rgba(37, 99, 235, 0.35), 0.0375em 0.0375em 0.0675em 0 rgba(15, 23, 42, 0.2) !important;
      border-radius: 9999px !important;
      border: none !important;
      cursor: pointer !important;
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      padding: 0 !important;
      outline: none !important;
    }
    .clp-save-btn-compact .button-outer {
      border-radius: 9999px !important;
      box-shadow: 0 0.05em 0.05em -0.01em rgba(30, 58, 138, 0.6), 0 0.01em 0.01em -0.01em rgba(30, 58, 138, 0.4), 0.12em 0.25em 0.1em -0.01em rgba(37, 99, 235, 0.25) !important;
    }
    .clp-save-btn-compact .button-inner {
      border-radius: 9999px !important;
      height: 32px !important;
      padding: 0 16px !important;
      background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%) !important;
      border: 1px solid rgba(255, 255, 255, 0.45) !important;
      box-shadow: 0 2px 8px rgba(37, 99, 235, 0.35), inset 0 1px 1px rgba(255, 255, 255, 0.5), inset 0 -1px 2px rgba(15, 23, 42, 0.25) !important;
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
    }
    .clp-save-btn-compact .button-inner span {
      font-size: 13px !important;
      font-weight: 700 !important;
      gap: 6px !important;
      color: #ffffff !important;
      display: flex !important;
      align-items: center !important;
      text-shadow: 0 1px 2px rgba(15, 23, 42, 0.45) !important;
    }

    /* ── SERIES ID PILL BADGE ── */
    .clp-series-id-badge {
      font-size: 12px !important;
      font-weight: 700 !important;
      color: #0284c7 !important;
      background: rgba(2, 132, 199, 0.09) !important;
      border: 1px solid rgba(2, 132, 199, 0.28) !important;
      padding: 2px 9px !important;
      border-radius: 6px !important;
      font-family: 'JetBrains Mono', 'DM Mono', monospace, sans-serif !important;
      display: inline-flex !important;
      align-items: center !important;
      letter-spacing: 0.02em !important;
    }
    [data-theme="dark"] .clp-series-id-badge,
    html[data-theme="dark"] .clp-series-id-badge {
      color: #38bdf8 !important;
      background: rgba(56, 189, 248, 0.12) !important;
      border-color: rgba(56, 189, 248, 0.3) !important;
    }

    /* ── LIVE SUMMARY SIDEBAR ── */
    .clp-live-summary-sidebar {
      background: var(--lp-bg-card, #ffffff) !important;
      border: 1px solid var(--lp-border, #edf0f5) !important;
      border-radius: 12px !important;
      box-shadow: 0 4px 20px rgba(15, 23, 42, 0.04) !important;
      display: flex !important;
      flex-direction: column !important;
      position: sticky !important;
      top: 0 !important;
      margin: 0 !important;
      margin-top: 0 !important;
      margin-bottom: 0 !important;
      padding: 0 !important;
      overflow: hidden !important;
      box-sizing: border-box !important;
      width: 100% !important;
      max-width: 330px !important;
      height: calc(100vh - 170px) !important;
      max-height: calc(100vh - 170px) !important;
      align-self: start !important;
    }
    .clp-summary-header {
      height: 42px !important;
      padding: 0 14px !important;
      display: flex !important;
      align-items: center !important;
      justify-content: space-between !important;
      border-bottom: 1px solid var(--lp-border-subtle, #EEF1F6) !important;
      background: var(--lp-bg-card, #ffffff) !important;
      box-sizing: border-box !important;
      flex-shrink: 0 !important;
    }
    .clp-summary-header-left {
      display: flex;
      align-items: center;
      gap: 7px;
      font-size: 13.5px;
      font-weight: 700;
      color: var(--lp-text-primary, #0f172a);
    }
    .clp-summary-sparkle-icon { color: #2563eb; }
    .clp-summary-doctype-badge {
      font-size: 11px;
      font-weight: 600;
      padding: 2px 8px;
      border-radius: 9999px;
      background: #eff6ff;
      color: #2563eb;
      border: 1px solid #bfdbfe;
    }
    .clp-summary-actions-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 6px;
      padding: 10px 12px;
      border-bottom: 1px solid var(--lp-border-subtle, #EEF1F6);
      background: var(--lp-bg-card-secondary, #f8fafc);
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
    .clp-summary-action-icon.call { color: #10b981; }
    .clp-summary-action-icon.email { color: #3b82f6; }
    .clp-summary-action-icon.edit { color: #8b5cf6; }
    .clp-summary-action-icon.delete { color: #ef4444; }
    .clp-summary-action-label {
      font-size: 10.5px;
      font-weight: 600;
      color: var(--lp-text-primary, #0f172a);
    }
    .clp-summary-accordion-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
      padding: 10px 12px 14px;
    }
    .clp-summary-section-box {
      border: 1px solid var(--lp-border, #edf0f5) !important;
      border-radius: 10px !important;
      background: var(--lp-bg-card, #ffffff) !important;
      overflow: hidden !important;
      transition: border-color 0.18s ease !important;
    }
    .clp-summary-section-box.is-active-step {
      border-color: #93c5fd !important;
      box-shadow: 0 0 0 1px rgba(37, 99, 235, 0.15) !important;
    }
    .clp-summary-section-header {
      display: flex !important;
      align-items: center !important;
      justify-content: space-between !important;
      padding: 10px 14px !important;
      cursor: pointer !important;
      user-select: none !important;
      background: var(--lp-bg-card, #ffffff) !important;
      transition: background 0.15s ease !important;
    }
    .clp-summary-section-header:hover {
      background: var(--lp-bg-card-secondary, #f8fafc) !important;
    }
    .clp-summary-section-title-wrap {
      display: flex !important;
      align-items: center !important;
      gap: 7px !important;
      font-size: 12.5px !important;
      font-weight: 700 !important;
      color: var(--lp-text-primary, #0f172a) !important;
    }
    .clp-summary-count-badge {
      width: auto !important;
      min-width: unset !important;
      height: auto !important;
      min-height: 20px !important;
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      padding: 2px 8px !important;
      border-radius: 4px !important;
      background: #eff6ff !important;
      color: #2563eb !important;
      font-size: 11px !important;
      font-weight: 700 !important;
      line-height: 1.2 !important;
      letter-spacing: 0.01em !important;
      white-space: nowrap !important;
    }
    .clp-summary-count-badge.has-filled {
      background: #dbeafe !important;
      color: #1d4ed8 !important;
    }
    [data-theme="dark"] .clp-summary-count-badge,
    html[data-theme="dark"] .clp-summary-count-badge {
      background: #1e293b !important;
      color: #94a3b8 !important;
    }
    [data-theme="dark"] .clp-summary-count-badge.has-filled,
    html[data-theme="dark"] .clp-summary-count-badge.has-filled {
      background: rgba(0, 168, 120, 0.15) !important;
      color: #34d399 !important;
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

    .so-card { padding: 28px 32px; display: flex; flex-direction: column; gap: 20px; }
    .so-card-header { display: flex; align-items: center; gap: 12px; margin-bottom: 8px; }
    .so-card-title { font-family: 'Sora', sans-serif; font-size: 15px; font-weight: 700; color: #0f172a; }
    .so-section-badge { width: 26px; height: 26px; border-radius: 8px; background: #e8f7ee; color: #099268; font-size: 12px; font-weight: 700; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .so-divider { border: 0; border-top: 1px solid #e9ecf2; margin: 0; }
  `;

    const displayInvoiceId = (() => {
        if (formData.series && !formData.series.includes('#')) return formData.series;
        if (formData.name && !formData.name.includes('#')) return formData.name;
        if (id && id !== 'new') {
            if (String(id).startsWith('SAL-')) return String(id);
            const numMatch = String(id).match(/\d+/);
            const num = numMatch ? String(numMatch[0]).padStart(5, '0') : '00001';
            const year = new Date().getFullYear();
            return `SAL-${year}-${num}`;
        }
        return formData.series || 'Draft';
    })();

    return (
        <>
            <style>{css}</style>
            <div className="clp-page clp-page--detail">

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
                            <div className="clp-title-row" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <h1 className="clp-title" style={{ margin: 0 }}>
                                    {getDoctypeAlias('Sales Invoice')}
                                </h1>
                                {displayInvoiceId && (
                                    <span style={{ fontSize: "14px", fontWeight: 500, color: "var(--clp-text-muted, #8898aa)", paddingLeft: "10px", borderLeft: "1px solid var(--clp-border, #cbd5e1)", whiteSpace: "nowrap", display: "inline-flex", alignItems: "center" }}>
                                        {displayInvoiceId}
                                    </span>
                                )}
                                <span className="clp-status-pill">
                                    <span className="clp-status-dot" />
                                    {docStatus || "Draft"}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="clp-header-actions" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {docStatus === "Submitted" && (
                            <div style={{ position: "relative" }}>
                                <button
                                    type="button"
                                    className="top-create-dropdown-btn"
                                    style={{
                                        height: '32px', padding: '0 12px',
                                        background: 'var(--clp-card-bg)', border: '1px solid var(--clp-border)', borderRadius: '8px',
                                        fontSize: '12px', fontWeight: 600, color: 'var(--clp-text-primary)', cursor: 'pointer',
                                        display: 'flex', alignItems: 'center', gap: '6px'
                                    }}
                                    onClick={() => setIsCreateDropdownOpen(!isCreateDropdownOpen)}
                                    onBlur={() => setTimeout(() => setIsCreateDropdownOpen(false), 200)}
                                >
                                    <Plus size={13} />
                                    <span>Create</span>
                                    <ChevronDown size={13} style={{ transform: isCreateDropdownOpen ? 'rotate(180deg)' : 'none', transition: '0.2s' }} />
                                </button>
                                {isCreateDropdownOpen && (
                                    <div style={{
                                        position: "absolute", top: "calc(100% + 4px)", right: 0,
                                        background: "var(--clp-card-bg)", border: "1px solid var(--clp-border)", borderRadius: "8px",
                                        boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)", zIndex: 50, minWidth: "160px"
                                    }}>
                                        <div
                                            style={{ padding: "10px 16px", cursor: "pointer", borderBottom: "1px solid var(--clp-border-subtle)", fontSize: "13px", color: "var(--clp-text-primary)" }}
                                            onMouseEnter={(e) => { e.currentTarget.style.background = "var(--clp-card-subtle)"; }}
                                            onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
                                            onMouseDown={() => navigate(`/delivery-notes/new?sales_invoice_id=${formData.series || id}`, {
                                                state: {
                                                    sourceData: {
                                                        ...formData,
                                                        isFromSalesInvoice: true,
                                                        sales_invoice_id: formData.series || id,
                                                        items,
                                                        taxes,
                                                        payment_schedule,
                                                        addresses,
                                                        sales_team: salesTeam
                                                    }
                                                }
                                            })}
                                        >
                                            Delivery Note
                                        </div>
                                        <div
                                            style={{ padding: "10px 16px", cursor: "pointer", borderBottom: !formData.is_return ? "1px solid var(--clp-border-subtle)" : "none", fontSize: "13px", color: "var(--clp-text-primary)" }}
                                            onMouseEnter={(e) => { e.currentTarget.style.background = "var(--clp-card-subtle)"; }}
                                            onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
                                            onMouseDown={() => navigate(`/payment-entries/new?sales_invoice_id=${formData.series || id}`, {
                                                state: {
                                                    sourceData: {
                                                        ...formData,
                                                        isFromSalesInvoice: true,
                                                        sales_invoice_id: formData.series || id,
                                                        taxes,
                                                        items,
                                                        payment_schedule,
                                                        addresses
                                                    }
                                                }
                                            })}
                                        >
                                            Payment Entry
                                        </div>
                                        {!formData.is_return && (
                                            <div
                                                style={{ padding: "10px 16px", cursor: "pointer", fontSize: "13px", color: "var(--clp-text-primary)" }}
                                                onMouseEnter={(e) => { e.currentTarget.style.background = "var(--clp-card-subtle)"; }}
                                                onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
                                                onMouseDown={handleCreateCreditNote}
                                            >
                                                Credit Note
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}

                        {docStatus === "Submitted" && (
                            <PermissionGuard doctype="Sales Invoice" action="cancel">
                                <button type="button" className="clp-btn clp-btn-primary" onClick={handleCancelDocument} style={{ background: "#dc2626" }}>Cancel Invoice</button>
                            </PermissionGuard>
                        )}
                        {docStatus === "Cancelled" && (
                            <PermissionGuard doctype="Sales Invoice" action="amend">
                                <button type="button" className="clp-btn clp-btn-primary" onClick={handleAmendDocument} style={{ background: "#2563eb" }}>Amend</button>
                            </PermissionGuard>
                        )}

                        {/* In Draft Mode: Show Submit after saving, otherwise show Save Changes */}
                        {docStatus === "Draft" && isSaved && !isDirty ? (
                            <PermissionGuard doctype="Sales Invoice" action="submit">
                                <button
                                    type="button"
                                    className="clp-btn-action clp-btn-submit"
                                    onClick={handleSubmitDocument}
                                >
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>
                                    <span>Submit</span>
                                </button>
                            </PermissionGuard>
                        ) : docStatus === "Draft" ? (
                            <PermissionGuard doctype="Sales Invoice" action="write">
                                <button
                                    type="button"
                                    className="primary-btn-3d clp-save-btn-compact"
                                    onClick={handleSaveDocument}
                                    title="Save Changes"
                                >
                                    <div className="button-outer">
                                        <div className="button-inner">
                                            <span>
                                                <Check size={13} strokeWidth={2.5} />
                                                Save Changes
                                            </span>
                                        </div>
                                    </div>
                                </button>
                            </PermissionGuard>
                        ) : null}

                        {/* 3-Dots Action Menu */}
                        <div style={{ position: 'relative' }} ref={moreMenuRef}>
                            <button
                                type="button"
                                className="clp-btn clp-btn-ghost"
                                onClick={() => setIsMoreMenuOpen(prev => !prev)}
                                style={{
                                    width: '32px',
                                    height: '32px',
                                    borderRadius: '50%',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    padding: 0,
                                    background: isMoreMenuOpen ? '#f1f5f9' : 'transparent',
                                    border: '1px solid var(--clp-border, #e2e8f0)',
                                    cursor: 'pointer'
                                }}
                                title="More Actions"
                            >
                                <MoreVertical size={16} />
                            </button>
                            {isMoreMenuOpen && (
                                <div style={{
                                    position: 'absolute',
                                    top: '100%',
                                    right: 0,
                                    marginTop: '6px',
                                    background: '#ffffff',
                                    border: '1px solid var(--clp-border, #e2e8f0)',
                                    borderRadius: '8px',
                                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
                                    zIndex: 50,
                                    minWidth: '170px',
                                    padding: '6px'
                                }}>

                                    <div
                                        onClick={() => { setIsMoreMenuOpen(false); navigate(`/print/Sales%20Invoice/${id}`); }}
                                        style={{ padding: '8px 12px', fontSize: '13px', cursor: 'pointer', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '8px', color: '#334155' }}
                                        onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
                                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                                    >
                                        <Printer size={14} /> Print
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </header>

                {/* 5-CARD METRIC STRIP */}
                <div className="clp-metric-strip">
                    {/* Card 1: Invoice ID */}
                    <div className="clp-metric-card">
                        <div className="clp-metric-icon" style={{
                            width: '34px', height: '34px', borderRadius: '8px',
                            background: 'var(--lp-metric-icon-bg-green)', color: 'var(--lp-metric-icon-color-green)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                        }}>
                            <FileText size={17} />
                        </div>
                        <div style={{ minWidth: 0, overflow: 'visible', flex: 1 }}>
                            <div className="clp-metric-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <span>INVOICE ID</span>
                                {isInvoiceIdCopied && (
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
                                <span title={displayInvoiceId} style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                    {displayInvoiceId}
                                </span>
                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        if (displayInvoiceId) {
                                            navigator.clipboard.writeText(displayInvoiceId);
                                            setIsInvoiceIdCopied(true);
                                            setTimeout(() => setIsInvoiceIdCopied(false), 2000);
                                        }
                                    }}
                                    title="Copy Invoice ID"
                                    style={{
                                        background: 'none', border: 'none', cursor: 'pointer',
                                        color: isInvoiceIdCopied ? '#10b981' : 'var(--clp-text-muted)',
                                        padding: '2px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                                        borderRadius: '4px', flexShrink: 0,
                                        transition: 'all 0.15s'
                                    }}
                                    onMouseEnter={e => !isInvoiceIdCopied && (e.currentTarget.style.color = '#10b981')}
                                    onMouseLeave={e => !isInvoiceIdCopied && (e.currentTarget.style.color = 'var(--clp-text-muted)')}
                                >
                                    {isInvoiceIdCopied ? <Check size={13} color="#10b981" /> : <Copy size={13} />}
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Card 2: Grand Total */}
                    <div className="clp-metric-card">
                        <div className="clp-metric-icon" style={{
                            width: '34px', height: '34px', borderRadius: '8px',
                            background: 'var(--lp-metric-icon-bg-green)', color: 'var(--lp-metric-icon-color-green)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                        }}>
                            <DollarSign size={17} />
                        </div>
                        <div style={{ minWidth: 0, overflow: 'hidden', flex: 1 }}>
                            <div className="clp-metric-label">GRAND TOTAL</div>
                            <div className="clp-metric-value" style={{ marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {(formData?.currency || companyCurrency || '')} {formData.grand_total || '0.00'}
                            </div>
                        </div>
                    </div>

                    {/* Card 3: Payment Due Date */}
                    <div className="clp-metric-card">
                        <div className="clp-metric-icon" style={{
                            width: '34px', height: '34px', borderRadius: '8px',
                            background: 'var(--lp-metric-icon-bg-green)', color: 'var(--lp-metric-icon-color-green)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                        }}>
                            <Calendar size={17} />
                        </div>
                        <div style={{ minWidth: 0, overflow: 'hidden', flex: 1 }}>
                            <div className="clp-metric-label">PAYMENT DUE DATE</div>
                            <div className="clp-metric-value" style={{ marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {formData.payment_due_date || 'Not Set'}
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
                                {formData.customer || 'Not Selected'}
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
                                {docStatus || 'Draft'} · Sales
                            </div>
                        </div>
                    </div>
                </div>

                {/* MAIN CONTAINER (2-COLUMN WORKSPACE) */}
                <div className="clp-workspace">
                    <div className="clp-main-content-layout">

                        {/* LEFT COLUMN: Form Section Cards */}
                        <div className="clp-form-column" id="sales-invoice-form">

                            {/* HORIZONTAL STEPPER BAR */}
                            <div className="clp-stepper-bar">
                                {STEP_CONFIG.map(step => (
                                    <div
                                        key={step.id}
                                        className={"clp-step-item " + (activeSection === step.id ? 'active' : '')}
                                        onClick={() => setActiveSection(step.id)}
                                    >
                                        <div className="clp-step-badge">{step.num}</div>
                                        <div className="clp-step-info">
                                            <span className="clp-step-title">{step.title}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <fieldset disabled={isReadOnly} style={{ border: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '12px' }}>

                                {/* -- DETAILS TAB -- */}
                                <div style={{ display: activeSection === "Details" ? "flex" : "none", flexDirection: "column", gap: "12px" }}>
                                    {!isSectionHidden('general_details') && (
                                        /* 1. General Details */
                                        <div
                                            className={"clp-section-card " + (!expandedBoxes.general ? 'is-collapsed' : '')}
                                            data-section="general_details"
                                            data-section-key="general_details"
                                            data-section-label="General Details"
                                            data-section-columns="2"
                                            style={{ order: getSectionOrder('general_details', 1) }}
                                        >
                                            <div id="slot-section-general_details" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                            <div id="slot-section-general" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                            <div className="clp-section-header" onClick={() => toggleBox('general')} style={{ cursor: 'pointer' }}>
                                                <div className="clp-section-header-left">
                                                    <div className="clp-section-number-badge">01</div>
                                                    <div className="clp-section-title-wrap">
                                                        <h3 className="clp-section-title">
                                                            {getSectionProperty('general_details', { label: `${getDoctypeAlias('General')} Details` }).label}
                                                            {getSectionProperty('general_details', {}).mandatory && <span className="clp-required-star">*</span>}
                                                        </h3>
                                                        <p className="clp-section-desc">Basic sales invoice identity and classification</p>
                                                    </div>
                                                </div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    {expandedBoxes.general ? <ChevronDown size={18} color="var(--clp-text-muted)" /> : <ChevronRight size={18} color="var(--clp-text-muted)" />}
                                                </div>
                                            </div>
                                            {expandedBoxes.general && (
                                                <div className="clp-section-body">
                                                    <div className="clp-grid-2">
                                                        <CustomFormField fieldname="series" section="general_details" customization={salesInvoiceCustom} label="Series" required={true} defaultOrder={1} showLabel={false}>
                                                            <div className="clp-form-group">
                                                                <label className="clp-label">{getFieldProperty('series', { label: 'Series' }).label} <span className="clp-required-star">*</span></label>
                                                                <ClickToCopy text={displayInvoiceId || formData.series || ""} disabled={true}>
                                                                    <input
                                                                        className="clp-input"
                                                                        type="text"
                                                                        name="series"
                                                                        value={displayInvoiceId || formData.series || ""}
                                                                        readOnly
                                                                        disabled
                                                                        style={{ backgroundColor: "var(--clp-bg-subtle, #f1f5f9)", cursor: "pointer" }}
                                                                        title="Click to copy Series"
                                                                    />
                                                                </ClickToCopy>
                                                            </div>
                                                        </CustomFormField>
                                                        <CustomFormField fieldname="date" section="general_details" customization={salesInvoiceCustom} label="Date" required={true} defaultOrder={2} showLabel={false}>
                                                            <div className="clp-form-group">
                                                                <label className="clp-label">{getFieldProperty('date', { label: 'Date' }).label} <span className="clp-required-star">*</span></label>
                                                                <input className="clp-input" type="date" name="date" value={formData.date} onChange={handleChange} />
                                                            </div>
                                                        </CustomFormField>

                                                        <CustomFormField fieldname="customer" section="general_details" customization={salesInvoiceCustom} label="Customer" required={true} defaultOrder={3} showLabel={false}>
                                                            <div className="clp-form-group">
                                                                <label className="clp-label">{getFieldProperty('customer', { label: 'Customer' }).label} <span className="clp-required-star">*</span></label>
                                                                <SearchableSelect
                                                                    value={formData.customer}
                                                                    onChange={(val) => handleChange({ target: { name: "customer", value: val } })}
                                                                    options={customers.map(c => ({ value: c.customer_name || c.name || c.id, label: c.customer_name || c.name }))}
                                                                    placeholder="Select a customer..."
                                                                    isReadOnly={isReadOnly}
                                                                    onCreateNew={() => navigate("/create-customer", { state: { returnUrl: location.pathname } })}
                                                                    createNewText="+ Create a new Customer"
                                                                />
                                                            </div>
                                                        </CustomFormField>

                                                        <CustomFormField fieldname="posting_time" section="general_details" customization={salesInvoiceCustom} label="Posting Time" defaultOrder={4} showLabel={false}>
                                                            <div className="clp-form-group">
                                                                <label className="clp-label">{getFieldProperty('posting_time', { label: 'Posting Time' }).label}</label>
                                                                <style>{".hide-time-icon::-webkit-calendar-picker-indicator { display: none; }"}</style>
                                                                <input className="clp-input hide-time-icon" type="time" step="1" name="posting_time" value={formData.posting_time} onChange={handleChange} readOnly={!formData.edit_posting_date} style={!formData.edit_posting_date ? { background: "#f1f5f9", cursor: "not-allowed", color: "#475569" } : { cursor: "pointer" }} onClick={(e) => { if (formData.edit_posting_date && e.target.showPicker) e.target.showPicker(); }} />
                                                                <div className="so-checkbox-row" style={{ marginTop: 8 }}>
                                                                    <ToggleSwitch
                                                                        id="edit_posting_date"
                                                                        name="edit_posting_date"
                                                                        checked={formData.edit_posting_date || false}
                                                                        onChange={handleChange}
                                                                        disabled={isReadOnly}
                                                                        label="Edit Posting Date & Time"
                                                                        labelClassName=""
                                                                        labelStyle={{ fontSize: '12px', color: '#475569' }}
                                                                    />
                                                                </div>
                                                                <div className="so-checkbox-row" style={{ marginTop: 6 }}>
                                                                    <ToggleSwitch
                                                                        id="is_return"
                                                                        name="is_return"
                                                                        checked={formData.is_return || false}
                                                                        onChange={handleChange}
                                                                        disabled={isReadOnly}
                                                                        label="Is Return (Credit Note)"
                                                                        labelClassName=""
                                                                        labelStyle={{ fontSize: '12px', color: '#475569', fontWeight: 'bold' }}
                                                                    />
                                                                </div>
                                                            </div>
                                                        </CustomFormField>

                                                        <CustomFormField fieldname="company_tax_id" section="general_details" customization={salesInvoiceCustom} label="Company Tax ID" defaultOrder={5} showLabel={false}>
                                                            <div className="clp-form-group">
                                                                <label className="clp-label">{getFieldProperty('company_tax_id', { label: 'Company Tax ID' }).label}</label>
                                                                <input className="clp-input" type="text" name="company_tax_id" value={formData.company_tax_id} onChange={handleChange} />
                                                            </div>
                                                        </CustomFormField>

                                                        <CustomFormField fieldname="payment_due_date" section="general_details" customization={salesInvoiceCustom} label="Payment Due Date" required={true} defaultOrder={6} showLabel={false}>
                                                            <div className="clp-form-group">
                                                                <label className="clp-label">{getFieldProperty('payment_due_date', { label: 'Payment Due Date' }).label} <span className="clp-required-star">*</span></label>
                                                                <input className="clp-input" type="date" name="payment_due_date" value={formData.payment_due_date} onChange={handleChange} />
                                                            </div>
                                                        </CustomFormField>

                                                        {renderCustomFieldsForSection('general_details')}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {!isSectionHidden('accounting_dimensions') && (
                                        /* 2. Accounting Dimensions */
                                        <div
                                            className={"clp-section-card " + (!expandedBoxes.dimensions ? 'is-collapsed' : '')}
                                            data-section="accounting_dimensions"
                                            data-section-key="accounting_dimensions"
                                            data-section-label="Accounting Dimensions"
                                            data-section-columns="2"
                                            style={{ order: getSectionOrder('accounting_dimensions', 2) }}
                                        >
                                            <div id="slot-section-accounting_dimensions" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                            <div className="clp-section-header" onClick={() => toggleBox('dimensions')} style={{ cursor: 'pointer' }}>
                                                <div className="clp-section-header-left">
                                                    <div className="clp-section-number-badge">02</div>
                                                    <div className="clp-section-title-wrap">
                                                        <h3 className="clp-section-title">
                                                            {getSectionProperty('accounting_dimensions', { label: 'Accounting Dimensions' }).label}
                                                            {getSectionProperty('accounting_dimensions', {}).mandatory && <span className="clp-required-star">*</span>}
                                                        </h3>
                                                        <p className="clp-section-desc">Project, Cost Center, and Currency tracking</p>
                                                    </div>
                                                </div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    {expandedBoxes.dimensions ? <ChevronDown size={18} color="var(--clp-text-muted)" /> : <ChevronRight size={18} color="var(--clp-text-muted)" />}
                                                </div>
                                            </div>
                                            {expandedBoxes.dimensions && (
                                                <div className="clp-section-body">
                                                    <div className="clp-grid-2">
                                                        <CustomFormField fieldname="cost_center" section="accounting_dimensions" customization={salesInvoiceCustom} label="Cost Center" required={true} defaultOrder={1} showLabel={false}>
                                                            <div className="clp-form-group">
                                                                <label className="clp-label">{getFieldProperty('cost_center', { label: 'Cost Center' }).label} <span className="clp-required-star">*</span></label>
                                                                <SearchableSelect
                                                                    value={formData.cost_center}
                                                                    onChange={(val) => handleChange({ target: { name: "cost_center", value: val } })}
                                                                    options={costCenters.map(cc => ({ value: cc.cost_center_name || cc.costCenterName || cc.name || cc.id, label: cc.cost_center_name || cc.costCenterName || cc.name || cc.id }))}
                                                                    placeholder="Select Cost Center..."
                                                                    isReadOnly={isReadOnly}
                                                                    onCreateNew={() => navigate("/cost-centers/new", { state: { returnUrl: location.pathname } })}
                                                                    createNewText="+ Create a new Cost Center"
                                                                />
                                                            </div>
                                                        </CustomFormField>
                                                        <CustomFormField fieldname="project" section="accounting_dimensions" customization={salesInvoiceCustom} label="Project" defaultOrder={2} showLabel={false}>
                                                            <div className="clp-form-group">
                                                                <label className="clp-label">{getFieldProperty('project', { label: 'Project' }).label}</label>
                                                                <SearchableSelect
                                                                    value={formData.project}
                                                                    onChange={(val) => handleChange({ target: { name: "project", value: val } })}
                                                                    options={projects.map(p => ({ value: p.project_name || p.name || p.id, label: p.project_name || p.name }))}
                                                                    placeholder="Select Project..."
                                                                    isReadOnly={isReadOnly}
                                                                    onCreateNew={() => {
                                                                        sessionStorage.setItem('siDetailFormData', JSON.stringify(formData));
                                                                        navigate("/create-project", { state: { returnTo: location.pathname, returnUrl: location.pathname } });
                                                                    }}
                                                                    createNewText="+ Create a new Project"
                                                                />
                                                            </div>
                                                        </CustomFormField>

                                                        {renderCustomFieldsForSection('accounting_dimensions')}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {!isSectionHidden('currency_pricelist') && (
                                        /* 3. Currency and Price List */
                                        <div
                                            className={"clp-section-card " + (!expandedBoxes.currency ? 'is-collapsed' : '')}
                                            data-section="currency_pricelist"
                                            data-section-key="currency_pricelist"
                                            data-section-label="Currency and Price List"
                                            data-section-columns="2"
                                            style={{ order: getSectionOrder('currency_pricelist', 3) }}
                                        >
                                            <div id="slot-section-currency_pricelist" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                            <div className="clp-section-header" style={{ cursor: "pointer" }} onClick={() => toggleBox('currency')}>
                                                <div className="clp-section-header-left">
                                                    <div className="clp-section-number-badge">03</div>
                                                    <div className="clp-section-title-wrap">
                                                        <h3 className="clp-section-title">
                                                            {getSectionProperty('currency_pricelist', { label: 'Currency and Price List' }).label}
                                                            {getSectionProperty('currency_pricelist', {}).mandatory && <span className="clp-required-star">*</span>}
                                                        </h3>
                                                        <p className="clp-section-desc">Currency selection and price list configuration</p>
                                                    </div>
                                                </div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    {expandedBoxes.currency ? <ChevronDown size={18} color="var(--clp-text-muted)" /> : <ChevronRight size={18} color="var(--clp-text-muted)" />}
                                                </div>
                                            </div>
                                            {expandedBoxes.currency && (
                                                <div className="clp-section-body">
                                                    <div className="clp-grid-2">
                                                        <CustomFormField fieldname="currency" section="currency_pricelist" customization={salesInvoiceCustom} label="Currency" defaultOrder={1} showLabel={false}>
                                                            <div className="clp-form-group">
                                                                <label className="clp-label">{getFieldProperty('currency', { label: 'Currency' }).label}</label>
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
                                                        </CustomFormField>
                                                        {formData.currency && companyCurrency && formData.currency.trim().substring(0, 3) !== companyCurrency.trim().substring(0, 3) && (
                                                            <>
                                                                <CustomFormField fieldname="exchange_rate" section="currency_pricelist" customization={salesInvoiceCustom} label="Exchange Rate" defaultOrder={2} showLabel={false}>
                                                                    <div className="clp-form-group">
                                                                        <label className="clp-label">{getFieldProperty('exchange_rate', { label: 'Exchange Rate' }).label}</label>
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
                                                                </CustomFormField>
                                                                <CustomFormField fieldname="base_currency" section="currency_pricelist" customization={salesInvoiceCustom} label="Base Currency" defaultOrder={3} showLabel={false}>
                                                                    <div className="clp-form-group">
                                                                        <label className="clp-label">{getFieldProperty('base_currency', { label: 'Base Currency' }).label}</label>
                                                                        <input
                                                                            type="text"
                                                                            className="clp-input"
                                                                            name="base_currency"
                                                                            value={formData.base_currency}
                                                                            readOnly
                                                                        />
                                                                    </div>
                                                                </CustomFormField>
                                                                <CustomFormField fieldname="base_amount" section="currency_pricelist" customization={salesInvoiceCustom} label="Base Amount" defaultOrder={4} showLabel={false}>
                                                                    <div className="clp-form-group">
                                                                        <label className="clp-label">{getFieldProperty('base_amount', { label: 'Base Amount' }).label}</label>
                                                                        <input
                                                                            type="number"
                                                                            className="clp-input"
                                                                            name="base_amount"
                                                                            value={formData.base_amount ?? ''}
                                                                            onChange={handleChange}
                                                                            readOnly={isReadOnly}
                                                                        />
                                                                    </div>
                                                                </CustomFormField>
                                                            </>
                                                        )}
                                                        <CustomFormField fieldname="price_list" section="currency_pricelist" customization={salesInvoiceCustom} label="Price List" defaultOrder={5} showLabel={false}>
                                                            <div className="clp-form-group">
                                                                <label className="clp-label">{getFieldProperty('price_list', { label: 'Price List' }).label}</label>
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

                                                        {renderCustomFieldsForSection('currency_pricelist')}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {!isSectionHidden('item_details') && (
                                        /* 4. Item Details */
                                        <div
                                            className={"clp-section-card " + (!expandedBoxes.items ? 'is-collapsed' : '')}
                                            data-section="item_details"
                                            data-section-key="item_details"
                                            data-section-label="Item Details"
                                            data-section-columns="1"
                                            style={{ order: getSectionOrder('item_details', 4) }}
                                        >
                                            <div id="slot-section-item_details" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                            <div className="clp-section-header" onClick={() => toggleBox('items')} style={{ cursor: 'pointer' }}>
                                                <div className="clp-section-header-left">
                                                    <div className="clp-section-number-badge">04</div>
                                                    <div className="clp-section-title-wrap">
                                                        <h3 className="clp-section-title">
                                                            {getSectionProperty('item_details', { label: `${getDoctypeAlias('Item')} Details` }).label}
                                                            {getSectionProperty('item_details', {}).mandatory && <span className="clp-required-star">*</span>}
                                                        </h3>
                                                        <p className="clp-section-desc">Manage invoice items, rates, and stock settings</p>
                                                    </div>
                                                </div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    {expandedBoxes.items ? <ChevronDown size={18} color="var(--clp-text-muted)" /> : <ChevronRight size={18} color="var(--clp-text-muted)" />}
                                                </div>
                                            </div>
                                            {expandedBoxes.items && (
                                                <div className="clp-section-body">
                                                    <div className="clp-grid-2" style={{ marginBottom: 16 }}>
                                                        <CustomFormField fieldname="scan_barcode" section="item_details" customization={salesInvoiceCustom} label="Scan Barcode" defaultOrder={1} showLabel={false}>
                                                            <div className="clp-form-group">
                                                                <label className="clp-label">{getFieldProperty('scan_barcode', { label: 'Scan Barcode' }).label}</label>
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
                                                        </CustomFormField>
                                                        <CustomFormField fieldname="update_stock" section="item_details" customization={salesInvoiceCustom} label="Update Stock" defaultOrder={2} showLabel={false}>
                                                            <div className="so-checkbox-row" style={{ marginTop: 24 }}>
                                                                <ToggleSwitch
                                                                    id="update_stock"
                                                                    name="update_stock"
                                                                    checked={formData.update_stock}
                                                                    onChange={handleChange}
                                                                    disabled={isReadOnly}
                                                                    labelClassName=""
                                                                    labelStyle={{ fontWeight: 600 }}
                                                                    label={getFieldProperty('update_stock', { label: 'Update Stock' }).label}
                                                                />
                                                            </div>
                                                        </CustomFormField>
                                                    </div>

                                                    <CustomFormField fieldname="items" section="item_details" customization={salesInvoiceCustom} label="Items" defaultOrder={3} showLabel={false}>
                                                        <ItemTable items={items} setItems={setItems} currency={formData.currency || ""} isReadOnly={isReadOnly} onCreateNewItem={launchItemCreationForm} hideHeader={true} />
                                                    </CustomFormField>

                                                    {renderCustomFieldsForSection('item_details')}
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {!isSectionHidden('taxes_charges') && (
                                        /* 5. Taxes and Charges */
                                        <div
                                            className={"clp-section-card " + (!expandedBoxes.taxes ? 'is-collapsed' : '')}
                                            data-section="taxes_charges"
                                            data-section-key="taxes_charges"
                                            data-section-label="Taxes and Charges"
                                            data-section-columns="2"
                                            style={{ order: getSectionOrder('taxes_charges', 5) }}
                                        >
                                            <div id="slot-section-taxes_charges" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                            <div className="clp-section-header" onClick={() => toggleBox('taxes')} style={{ cursor: 'pointer' }}>
                                                <div className="clp-section-header-left">
                                                    <div className="clp-section-number-badge">05</div>
                                                    <div className="clp-section-title-wrap">
                                                        <h3 className="clp-section-title">
                                                            {getSectionProperty('taxes_charges', { label: 'Taxes and Charges' }).label}
                                                            {getSectionProperty('taxes_charges', {}).mandatory && <span className="clp-required-star">*</span>}
                                                        </h3>
                                                        <p className="clp-section-desc">Tax category and sales tax template selection</p>
                                                    </div>
                                                </div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    {expandedBoxes.taxes ? <ChevronDown size={18} color="var(--clp-text-muted)" /> : <ChevronRight size={18} color="var(--clp-text-muted)" />}
                                                </div>
                                            </div>
                                            {expandedBoxes.taxes && (
                                                <div className="clp-section-body">
                                                    <div className="clp-grid-2" style={{ marginBottom: 16 }}>
                                                        <CustomFormField fieldname="tax_category" section="taxes_charges" customization={salesInvoiceCustom} label="Tax Category" defaultOrder={1} showLabel={false}>
                                                            <div className="clp-form-group">
                                                                <label className="clp-label">{getFieldProperty('tax_category', { label: 'Tax Category' }).label}</label>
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
                                                        <CustomFormField fieldname="sales_taxes_template" section="taxes_charges" customization={salesInvoiceCustom} label="Sales Taxes and Charges Template" required={true} defaultOrder={2} showLabel={false}>
                                                            <div className="clp-form-group">
                                                                <label className="clp-label">{getFieldProperty('sales_taxes_template', { label: 'Sales Taxes and Charges Template' }).label} <span className="clp-required-star">*</span></label>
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
                                                                    onCreateNew={() => navigate("/sales-taxes-templates/new", { state: { returnUrl: location.pathname } })}
                                                                    createNewText="+ Create a new Template"
                                                                />
                                                            </div>
                                                        </CustomFormField>
                                                    </div>

                                                    <CustomFormField fieldname="sales_taxes" section="taxes_charges" customization={salesInvoiceCustom} label="Sales Taxes and Charges" defaultOrder={3} showLabel={false}>
                                                        <div>
                                                            <label className="clp-label" style={{ marginBottom: 8, display: 'block', fontWeight: 600 }}>{getFieldProperty('sales_taxes', { label: 'Sales Taxes and Charges' }).label}</label>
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
                                                    </CustomFormField>

                                                    {renderCustomFieldsForSection('taxes_charges')}
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {!isSectionHidden('totals') && (
                                        /* 6. Totals */
                                        <div
                                            className={"clp-section-card " + (!expandedBoxes.totals ? 'is-collapsed' : '')}
                                            data-section="totals"
                                            data-section-key="totals"
                                            data-section-label="Totals"
                                            data-section-columns="2"
                                            style={{ order: getSectionOrder('totals', 6) }}
                                        >
                                            <div id="slot-section-totals" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                            <div className="clp-section-header" onClick={() => toggleBox('totals')} style={{ cursor: 'pointer' }}>
                                                <div className="clp-section-header-left">
                                                    <div className="clp-section-number-badge">06</div>
                                                    <div className="clp-section-title-wrap">
                                                        <h3 className="clp-section-title">
                                                            {getSectionProperty('totals', { label: 'Totals' }).label}
                                                            {getSectionProperty('totals', {}).mandatory && <span className="clp-required-star">*</span>}
                                                        </h3>
                                                        <p className="clp-section-desc">Invoice subtotal, taxes, rounding, and net total calculation</p>
                                                    </div>
                                                </div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    {expandedBoxes.totals ? <ChevronDown size={18} color="var(--clp-text-muted)" /> : <ChevronRight size={18} color="var(--clp-text-muted)" />}
                                                </div>
                                            </div>
                                            {expandedBoxes.totals && (
                                                <div className="clp-section-body">
                                                    <div className="clp-grid-2">
                                                        <CustomFormField fieldname="grand_total" section="totals" customization={salesInvoiceCustom} label="Grand Total" required={true} defaultOrder={1} showLabel={false}>
                                                            <div className="clp-form-group">
                                                                <label className="clp-label">{getFieldProperty('grand_total', { label: `Grand Total (${formData?.currency || companyCurrency || ''})` }).label} <span className="clp-required-star">*</span></label>
                                                                <input className="clp-input" style={{ textAlign: 'right' }} disabled readOnly value={((formData?.currency || companyCurrency || '')) + " " + (formData.grand_total || 0)} />
                                                            </div>
                                                        </CustomFormField>
                                                        <CustomFormField fieldname="rounding_adjustment" section="totals" customization={salesInvoiceCustom} label="Rounding Adjustment" defaultOrder={2} showLabel={false}>
                                                            <div className="clp-form-group">
                                                                <label className="clp-label">{getFieldProperty('rounding_adjustment', { label: `Rounding Adjustment (${formData?.currency || companyCurrency || ''})` }).label}</label>
                                                                <input className="clp-input" style={{ textAlign: 'right' }} disabled readOnly value={((formData?.currency || companyCurrency || '')) + " " + (formData.rounding_adjustment || 0)} />
                                                            </div>
                                                        </CustomFormField>
                                                        <CustomFormField fieldname="use_default_cost_center" section="totals" customization={salesInvoiceCustom} label="Use Company default Cost Center for Round off" defaultOrder={3} showLabel={false}>
                                                            <div className="clp-form-group" style={{ gridColumn: 'span 2' }}>
                                                                <div className="so-checkbox-row" style={{ marginTop: 4 }}>
                                                                    <ToggleSwitch
                                                                        id="use_default_cost"
                                                                        name="use_default_cost_center"
                                                                        checked={formData.use_default_cost_center || false}
                                                                        onChange={handleChange}
                                                                        disabled={isReadOnly}
                                                                        label={getFieldProperty('use_default_cost_center', { label: 'Use Company default Cost Center for Round off' }).label}
                                                                    />
                                                                </div>
                                                            </div>
                                                        </CustomFormField>
                                                        <CustomFormField fieldname="rounded_total" section="totals" customization={salesInvoiceCustom} label="Rounded Total" defaultOrder={4} showLabel={false}>
                                                            <div className="clp-form-group">
                                                                <label className="clp-label">{getFieldProperty('rounded_total', { label: `Rounded Total (${formData?.currency || companyCurrency || ''})` }).label}</label>
                                                                <input className="clp-input" style={{ textAlign: 'right' }} disabled readOnly value={((formData?.currency || companyCurrency || '')) + " " + (formData.rounded_total || 0)} />
                                                            </div>
                                                        </CustomFormField>
                                                        <CustomFormField fieldname="total_advance" section="totals" customization={salesInvoiceCustom} label="Total Advance" defaultOrder={5} showLabel={false}>
                                                            <div className="clp-form-group">
                                                                <label className="clp-label">{getFieldProperty('total_advance', { label: `Total Advance (${formData?.currency || companyCurrency || ''})` }).label}</label>
                                                                <input className="clp-input" style={{ textAlign: 'right' }} disabled readOnly value={((formData?.currency || companyCurrency || '')) + " " + (formData.total_advance || 0)} />
                                                            </div>
                                                        </CustomFormField>
                                                        <CustomFormField fieldname="outstanding_amount" section="totals" customization={salesInvoiceCustom} label="Outstanding Amount" defaultOrder={6} showLabel={false}>
                                                            <div className="clp-form-group">
                                                                <label className="clp-label">{getFieldProperty('outstanding_amount', { label: `Outstanding Amount (${formData?.currency || companyCurrency || ''})` }).label}</label>
                                                                <input className="clp-input" style={{ textAlign: 'right' }} disabled readOnly value={((formData?.currency || companyCurrency || '')) + " " + (formData.outstanding_amount || 0)} />
                                                            </div>
                                                        </CustomFormField>

                                                        {renderCustomFieldsForSection('totals')}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {!isSectionHidden('additional_discount') && (
                                        /* 7. Additional Discount */
                                        <div
                                            className={"clp-section-card " + (!expandedBoxes.discount ? 'is-collapsed' : '')}
                                            data-section="additional_discount"
                                            data-section-key="additional_discount"
                                            data-section-label="Additional Discount"
                                            data-section-columns="2"
                                            style={{ order: getSectionOrder('additional_discount', 7) }}
                                        >
                                            <div id="slot-section-additional_discount" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                            <div className="clp-section-header" onClick={() => toggleBox('discount')} style={{ cursor: 'pointer' }}>
                                                <div className="clp-section-header-left">
                                                    <div className="clp-section-number-badge">07</div>
                                                    <div className="clp-section-title-wrap">
                                                        <h3 className="clp-section-title">
                                                            {getSectionProperty('additional_discount', { label: 'Additional Discount' }).label}
                                                            {getSectionProperty('additional_discount', {}).mandatory && <span className="clp-required-star">*</span>}
                                                        </h3>
                                                        <p className="clp-section-desc">Apply discount on net or grand total</p>
                                                    </div>
                                                </div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    {expandedBoxes.discount ? <ChevronDown size={18} color="var(--clp-text-muted)" /> : <ChevronRight size={18} color="var(--clp-text-muted)" />}
                                                </div>
                                            </div>
                                            {expandedBoxes.discount && (
                                                <div className="clp-section-body">
                                                    <div className="clp-grid-2">
                                                        <CustomFormField fieldname="apply_additional_discount_on" section="additional_discount" customization={salesInvoiceCustom} label="Apply Additional Discount On" defaultOrder={1} showLabel={false}>
                                                            <div className="clp-form-group">
                                                                <label className="clp-label">{getFieldProperty('apply_additional_discount_on', { label: 'Apply Additional Discount On' }).label}</label>
                                                                <select className="clp-select" name="apply_additional_discount_on" value={formData.apply_additional_discount_on} onChange={handleChange}>
                                                                    <option value="Grand Total">Grand Total</option>
                                                                    <option value="Net Total">Net Total</option>
                                                                </select>
                                                            </div>
                                                        </CustomFormField>
                                                        <CustomFormField fieldname="additional_discount_percentage" section="additional_discount" customization={salesInvoiceCustom} label="Additional Discount Percentage" defaultOrder={2} showLabel={false}>
                                                            <div className="clp-form-group">
                                                                <label className="clp-label">{getFieldProperty('additional_discount_percentage', { label: 'Additional Discount Percentage' }).label}</label>
                                                                <input className="clp-input" type="number" name="additional_discount_percentage" value={formData.additional_discount_percentage} onChange={handleChange} placeholder="0.00" />
                                                            </div>
                                                        </CustomFormField>
                                                        <CustomFormField fieldname="coupon_code" section="additional_discount" customization={salesInvoiceCustom} label="Coupon Code" defaultOrder={3} showLabel={false}>
                                                            <div className="clp-form-group">
                                                                <label className="clp-label">{getFieldProperty('coupon_code', { label: 'Coupon Code' }).label}</label>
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
                                                        <CustomFormField fieldname="additional_discount_amount" section="additional_discount" customization={salesInvoiceCustom} label="Additional Discount Amount" defaultOrder={4} showLabel={false}>
                                                            <div className="clp-form-group">
                                                                <label className="clp-label">{getFieldProperty('additional_discount_amount', { label: `Additional Discount Amount (${formData?.currency || companyCurrency || ''})` }).label}</label>
                                                                <input className="clp-input" style={{ textAlign: 'right' }} type="number" name="additional_discount_amount" value={formData.additional_discount_amount} onChange={handleChange} placeholder="0.00" />
                                                            </div>
                                                        </CustomFormField>
                                                        <CustomFormField fieldname="is_cash_or_non_trade" section="additional_discount" customization={salesInvoiceCustom} label="Is Cash or Non Trade Discount" defaultOrder={5} showLabel={false}>
                                                            <div className="so-checkbox-row" style={{ alignItems: 'flex-start', marginTop: 8, gridColumn: 'span 2' }}>
                                                                <ToggleSwitch
                                                                    id="cash_discount"
                                                                    name="is_cash_or_non_trade"
                                                                    checked={formData.is_cash_or_non_trade}
                                                                    onChange={handleChange}
                                                                    disabled={isReadOnly}
                                                                    labelClassName=""
                                                                    label={getFieldProperty('is_cash_or_non_trade', { label: 'Is Cash or Non Trade Discount' }).label}
                                                                />
                                                            </div>
                                                        </CustomFormField>

                                                        {renderCustomFieldsForSection('additional_discount')}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {getTabCustomSections({ id: "Details", title: "Invoice Details", aliases: ["Details", "Invoice Details"] }, true).map(renderCustomSection)}
                                </div>

                                {/* -- PAYMENTS TAB -- */}
                                <div style={{ display: activeSection === "Payments" ? "flex" : "none", flexDirection: "column", gap: "12px" }}>
                                    {!isSectionHidden('advance_payments') && (
                                        /* 8. Advance Payments */
                                        <div
                                            className={"clp-section-card " + (!expandedBoxes.advances ? 'is-collapsed' : '')}
                                            data-section="advance_payments"
                                            data-section-key="advance_payments"
                                            data-section-label="Advance Payments"
                                            data-section-columns="1"
                                            style={{ order: getSectionOrder('advance_payments', 8) }}
                                        >
                                            <div id="slot-section-advance_payments" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                            <div className="clp-section-header" onClick={() => toggleBox('advances')} style={{ cursor: 'pointer' }}>
                                                <div className="clp-section-header-left">
                                                    <div className="clp-section-number-badge">01</div>
                                                    <div className="clp-section-title-wrap">
                                                        <h3 className="clp-section-title">
                                                            {getSectionProperty('advance_payments', { label: 'Advance Payments' }).label}
                                                            {getSectionProperty('advance_payments', {}).mandatory && <span className="clp-required-star">*</span>}
                                                        </h3>
                                                        <p className="clp-section-desc">Manage advance payments and allocation</p>
                                                    </div>
                                                </div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    {expandedBoxes.advances ? <ChevronDown size={18} color="var(--clp-text-muted)" /> : <ChevronRight size={18} color="var(--clp-text-muted)" />}
                                                </div>
                                            </div>
                                            {expandedBoxes.advances && (
                                                <div className="clp-section-body">
                                                    <CustomFormField fieldname="allocate_advances_automatically" section="advance_payments" customization={salesInvoiceCustom} label="Allocate Advances Automatically (FIFO)" defaultOrder={1} showLabel={false}>
                                                        <div className="so-checkbox-row" style={{ marginBottom: 16 }}>
                                                            <ToggleSwitch
                                                                id="allocate_advances"
                                                                name="allocate_advances_automatically"
                                                                checked={formData.allocate_advances_automatically || false}
                                                                onChange={handleChange}
                                                                disabled={isReadOnly}
                                                                labelClassName=""
                                                                labelStyle={{ fontWeight: 600 }}
                                                                label={getFieldProperty('allocate_advances_automatically', { label: 'Allocate Advances Automatically (FIFO)' }).label}
                                                            />
                                                        </div>
                                                    </CustomFormField>

                                                    <button type="button" className="clp-btn clp-btn-ghost" style={{ marginBottom: 16 }}>
                                                        Get Advances Received
                                                    </button>

                                                    <CustomFormField fieldname="advances" section="advance_payments" customization={salesInvoiceCustom} label="Advances" defaultOrder={2} showLabel={false}>
                                                        <div>
                                                            <label className="clp-label" style={{ marginBottom: 8, display: 'block', fontWeight: 600 }}>{getFieldProperty('advances', { label: 'Advances' }).label}</label>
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
                                                                                    <td><input className="so-ti" type="date" value={row.difference_posting_date} onChange={(e) => handleTableChange(setAdvances, row.id, 'difference_posting_date', e.target.value)} /></td>
                                                                                    <td><button type="button" className="del-btn" onClick={() => handleRemoveRow(setAdvances, row.id)}>×</button></td>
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
                                                    </CustomFormField>

                                                    {renderCustomFieldsForSection('advance_payments')}
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {!isSectionHidden('loyalty_points') && (
                                        /* 9. Loyalty Points Redemption */
                                        <div
                                            className={"clp-section-card " + (!expandedBoxes.loyalty ? 'is-collapsed' : '')}
                                            data-section="loyalty_points"
                                            data-section-key="loyalty_points"
                                            data-section-label="Loyalty Points Redemption"
                                            data-section-columns="2"
                                            style={{ order: getSectionOrder('loyalty_points', 9) }}
                                        >
                                            <div id="slot-section-loyalty_points" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                            <div className="clp-section-header" onClick={() => toggleBox('loyalty')} style={{ cursor: 'pointer' }}>
                                                <div className="clp-section-header-left">
                                                    <div className="clp-section-number-badge">02</div>
                                                    <div className="clp-section-title-wrap">
                                                        <h3 className="clp-section-title">
                                                            {getSectionProperty('loyalty_points', { label: 'Loyalty Points Redemption' }).label}
                                                            {getSectionProperty('loyalty_points', {}).mandatory && <span className="clp-required-star">*</span>}
                                                        </h3>
                                                        <p className="clp-section-desc">Redeem customer loyalty points on this invoice</p>
                                                    </div>
                                                </div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    {expandedBoxes.loyalty ? <ChevronDown size={18} color="var(--clp-text-muted)" /> : <ChevronRight size={18} color="var(--clp-text-muted)" />}
                                                </div>
                                            </div>
                                            {expandedBoxes.loyalty && (
                                                <div className="clp-section-body">
                                                    <CustomFormField fieldname="redeem_loyalty_points" section="loyalty_points" customization={salesInvoiceCustom} label="Redeem Loyalty Points" defaultOrder={1} showLabel={false}>
                                                        <div className="so-checkbox-row" style={{ marginBottom: 16 }}>
                                                            <ToggleSwitch
                                                                id="redeem_loyalty_points"
                                                                name="redeem_loyalty_points"
                                                                checked={formData.redeem_loyalty_points || false}
                                                                onChange={handleChange}
                                                                disabled={isReadOnly}
                                                                labelClassName=""
                                                                labelStyle={{ fontWeight: 600 }}
                                                                label={getFieldProperty('redeem_loyalty_points', { label: 'Redeem Loyalty Points' }).label}
                                                            />
                                                        </div>
                                                    </CustomFormField>

                                                    {formData.redeem_loyalty_points && (
                                                        <div className="clp-grid-2">
                                                            <CustomFormField fieldname="loyalty_points" section="loyalty_points" customization={salesInvoiceCustom} label="Loyalty Points" defaultOrder={2} showLabel={false}>
                                                                <div className="clp-form-group">
                                                                    <label className="clp-label">{getFieldProperty('loyalty_points', { label: 'Loyalty Points' }).label}</label>
                                                                    <input className="clp-input" type="number" name="loyalty_points" value={formData.loyalty_points || ''} onChange={handleChange} />
                                                                </div>
                                                            </CustomFormField>
                                                            <CustomFormField fieldname="redemption_account" section="loyalty_points" customization={salesInvoiceCustom} label="Redemption Account" defaultOrder={3} showLabel={false}>
                                                                <div className="clp-form-group">
                                                                    <label className="clp-label">{getFieldProperty('redemption_account', { label: 'Redemption Account' }).label}</label>
                                                                    <input className="clp-input" type="text" name="redemption_account" value={formData.redemption_account || ''} onChange={handleChange} />
                                                                </div>
                                                            </CustomFormField>
                                                            <div className="clp-form-group"></div>
                                                            <CustomFormField fieldname="redemption_cost_center" section="loyalty_points" customization={salesInvoiceCustom} label="Redemption Cost Center" defaultOrder={4} showLabel={false}>
                                                                <div className="clp-form-group">
                                                                    <label className="clp-label">{getFieldProperty('redemption_cost_center', { label: 'Redemption Cost Center' }).label}</label>
                                                                    <input className="clp-input" type="text" name="redemption_cost_center" value={formData.redemption_cost_center || ''} onChange={handleChange} />
                                                                </div>
                                                            </CustomFormField>
                                                        </div>
                                                    )}

                                                    {renderCustomFieldsForSection('loyalty_points')}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                    {getTabCustomSections("Payments").map(renderCustomSection)}
                                </div>

                                {/* -- ADDRESS TAB -- */}
                                <div style={{ display: activeSection === "Address" ? "flex" : "none", flexDirection: "column", gap: "12px" }}>
                                    {!isSectionHidden('address') && (
                                        <div
                                            className={"clp-section-card " + (!expandedBoxes.address ? 'is-collapsed' : '')}
                                            data-section="address"
                                            data-section-key="address"
                                            data-section-label="Address & Office Locations"
                                            data-section-columns="1"
                                            style={{ order: getSectionOrder('address', 10) }}
                                        >
                                            <div id="slot-section-address" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                            <div className="clp-section-header" onClick={() => toggleBox('address')} style={{ cursor: 'pointer' }}>
                                                <div className="clp-section-header-left">
                                                    <div className="clp-section-number-badge">01</div>
                                                    <div className="clp-section-title-wrap">
                                                        <h3 className="clp-section-title">
                                                            {getSectionProperty('address', { label: 'Address & Office Locations' }).label}
                                                            {getSectionProperty('address', {}).mandatory && <span className="clp-required-star">*</span>}
                                                        </h3>
                                                        <p className="clp-section-desc">Billing and shipping addresses for the customer</p>
                                                    </div>
                                                </div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    {expandedBoxes.address ? <ChevronDown size={18} color="var(--clp-text-muted)" /> : <ChevronRight size={18} color="var(--clp-text-muted)" />}
                                                </div>
                                            </div>
                                            {expandedBoxes.address && (
                                                <div className="clp-section-body">
                                                    <CustomFormField fieldname="addresses" section="address" customization={salesInvoiceCustom} label="Address & Office Locations" defaultOrder={1} showLabel={false}>
                                                        <GlobalAddressSection addresses={addresses} setAddresses={setAddresses} />
                                                    </CustomFormField>
                                                    {renderCustomFieldsForSection('address')}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                    {getTabCustomSections("Address").map(renderCustomSection)}
                                </div>

                                {/* -- TERMS TAB -- */}
                                <div style={{ display: activeSection === "Terms" ? "flex" : "none", flexDirection: "column", gap: "12px" }}>
                                    {!isSectionHidden('terms') && (
                                        <div
                                            className={"clp-section-card " + (!expandedBoxes.terms ? 'is-collapsed' : '')}
                                            data-section="terms"
                                            data-section-key="terms"
                                            data-section-label="Payment Terms & Conditions"
                                            data-section-columns="1"
                                            style={{ order: getSectionOrder('terms', 11) }}
                                        >
                                            <div id="slot-section-terms" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                            <div className="clp-section-header" onClick={() => toggleBox('terms')} style={{ cursor: 'pointer' }}>
                                                <div className="clp-section-header-left">
                                                    <div className="clp-section-number-badge">01</div>
                                                    <div className="clp-section-title-wrap">
                                                        <h3 className="clp-section-title">
                                                            {getSectionProperty('terms', { label: 'Payment Terms & Conditions' }).label}
                                                            {getSectionProperty('terms', {}).mandatory && <span className="clp-required-star">*</span>}
                                                        </h3>
                                                        <p className="clp-section-desc">Payment schedules and contract terms</p>
                                                    </div>
                                                </div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    {expandedBoxes.terms ? <ChevronDown size={18} color="var(--clp-text-muted)" /> : <ChevronRight size={18} color="var(--clp-text-muted)" />}
                                                </div>
                                            </div>
                                            {expandedBoxes.terms && (
                                                <div className="clp-section-body">
                                                    <div style={{ marginBottom: 28 }}>
                                                        <p style={{ fontFamily: "'Sora', sans-serif", fontSize: 13.5, fontWeight: 700, color: "var(--clp-text-primary)", marginBottom: 14 }}>Payment Terms</p>

                                                        <CustomFormField fieldname="payment_terms" section="terms" customization={salesInvoiceCustom} label="Payment Terms Template" defaultOrder={1} showLabel={false}>
                                                            <div className="clp-form-group" style={{ maxWidth: 380, marginBottom: 20 }}>
                                                                <label className="clp-label">{getFieldProperty('payment_terms', { label: 'Payment Terms Template' }).label}</label>
                                                                <SearchableSelect
                                                                    value={formData.payment_terms}
                                                                    onChange={(val) => {
                                                                        handleChange({ target: { name: "payment_terms", value: val } });
                                                                        if (val) applyPaymentTermsTemplate(val, paymentTermTemplates);
                                                                    }}
                                                                    options={paymentTermTemplates.map(p => ({ value: p.template_name || p.name || p.id, label: p.template_name || p.name }))}
                                                                    placeholder="Select Template..."
                                                                    isReadOnly={isReadOnly}
                                                                    onCreateNew={() => {
                                                                        sessionStorage.setItem('siDetailFormData', JSON.stringify(formData));
                                                                        navigate("/create-payment-terms-template", { state: { returnUrl: location.pathname + (location.search || '') } });
                                                                    }}
                                                                    createNewText="+ Create a new Template"
                                                                />
                                                            </div>
                                                        </CustomFormField>

                                                        <CustomFormField fieldname="payment_schedule" section="terms" customization={salesInvoiceCustom} label="Payment Schedule Table" defaultOrder={2} showLabel={false}>
                                                            <div style={{ marginTop: 16 }}>
                                                                <PaymentScheduleTable
                                                                    payment_schedule={payment_schedule}
                                                                    setPaymentSchedule={setPaymentSchedule}
                                                                    paymentTermsList={paymentTermsList}
                                                                    baseDate={formData.date}
                                                                    isReadOnly={false}
                                                                />
                                                            </div>
                                                        </CustomFormField>
                                                    </div>

                                                    <hr style={{ border: 0, borderTop: "1px solid var(--clp-border-subtle)", margin: "24px 0" }} />

                                                    <CustomFormField fieldname="tc_name" section="terms" customization={salesInvoiceCustom} label="Terms and Conditions Template" defaultOrder={3} showLabel={false}>
                                                        <TermsandCondition
                                                            tcName={formData.tc_name}
                                                            onTcNameChange={(val) => handleChange({ target: { name: 'tc_name', value: val } })}
                                                            tcDetails={tcDetails}
                                                            onTcDetailsChange={setTcDetails}
                                                            termsList={termsList}
                                                            isReadOnly={false}
                                                        />
                                                    </CustomFormField>

                                                    {renderCustomFieldsForSection('terms')}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                    {getTabCustomSections("Terms").map(renderCustomSection)}
                                </div>

                                {/* -- MORE INFO TAB -- */}
                                <div style={{ display: activeSection === "More Info" ? "flex" : "none", flexDirection: "column", gap: "12px" }}>
                                    {!isSectionHidden('accounting_details') && (
                                        /* 12. Accounting Details */
                                        <div
                                            className={"clp-section-card " + (!expandedBoxes.accounting ? 'is-collapsed' : '')}
                                            data-section="accounting_details"
                                            data-section-key="accounting_details"
                                            data-section-label="Accounting Details"
                                            data-section-columns="2"
                                            style={{ order: getSectionOrder('accounting_details', 12) }}
                                        >
                                            <div id="slot-section-accounting_details" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                            <div className="clp-section-header" onClick={() => toggleBox('accounting')} style={{ cursor: 'pointer' }}>
                                                <div className="clp-section-header-left">
                                                    <div className="clp-section-number-badge">01</div>
                                                    <div className="clp-section-title-wrap">
                                                        <h3 className="clp-section-title">
                                                            {getSectionProperty('accounting_details', { label: `${getDoctypeAlias('Accounting')} Details` }).label}
                                                            {getSectionProperty('accounting_details', {}).mandatory && <span className="clp-required-star">*</span>}
                                                        </h3>
                                                        <p className="clp-section-desc">Debit account and entry settings</p>
                                                    </div>
                                                </div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    {expandedBoxes.accounting ? <ChevronDown size={18} color="var(--clp-text-muted)" /> : <ChevronRight size={18} color="var(--clp-text-muted)" />}
                                                </div>
                                            </div>
                                            {expandedBoxes.accounting && (
                                                <div className="clp-section-body">
                                                    <div className="clp-grid-2">
                                                        <CustomFormField fieldname="debit_to" section="accounting_details" customization={salesInvoiceCustom} label="Debit To" required={true} defaultOrder={1} showLabel={false}>
                                                            <div className="clp-form-group">
                                                                <label className="clp-label">{getFieldProperty('debit_to', { label: 'Debit To' }).label} <span className="clp-required-star">*</span></label>
                                                                <SearchableSelect
                                                                    value={formData.debit_to || formData.receivable_account || ''}
                                                                    onChange={(val) => {
                                                                        handleChange({ target: { name: "debit_to", value: val } });
                                                                        handleChange({ target: { name: "receivable_account", value: val } });
                                                                    }}
                                                                    options={accounts.map(acc => ({ value: acc.account_name || acc.name || acc.id, label: acc.account_name || acc.name || acc.id }))}
                                                                    placeholder="Select Account..."
                                                                    isReadOnly={isReadOnly}
                                                                    onCreateNew={() => navigate("/accounts/new", { state: { returnUrl: location.pathname } })}
                                                                    createNewText="+ Create a new Account"
                                                                />
                                                            </div>
                                                        </CustomFormField>
                                                        <CustomFormField fieldname="is_opening_entry" section="accounting_details" customization={salesInvoiceCustom} label="Is Opening Entry" defaultOrder={2} showLabel={false}>
                                                            <div className="clp-form-group">
                                                                <label className="clp-label">{getFieldProperty('is_opening_entry', { label: 'Is Opening Entry' }).label}</label>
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
                                                        </CustomFormField>

                                                        {renderCustomFieldsForSection('accounting_details')}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {!isSectionHidden('sales_team') && (
                                        /* 13. Sales Team */
                                        <div
                                            className={"clp-section-card " + (!expandedBoxes.salesTeam ? 'is-collapsed' : '')}
                                            data-section="sales_team"
                                            data-section-key="sales_team"
                                            data-section-label="Sales Team"
                                            data-section-columns="1"
                                            style={{ order: getSectionOrder('sales_team', 13) }}
                                        >
                                            <div id="slot-section-sales_team" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                            <div className="clp-section-header" onClick={() => toggleBox('salesTeam')} style={{ cursor: 'pointer' }}>
                                                <div className="clp-section-header-left">
                                                    <div className="clp-section-number-badge">02</div>
                                                    <div className="clp-section-title-wrap">
                                                        <h3 className="clp-section-title">
                                                            {getSectionProperty('sales_team', { label: 'Sales Team' }).label}
                                                            {getSectionProperty('sales_team', {}).mandatory && <span className="clp-required-star">*</span>}
                                                        </h3>
                                                        <p className="clp-section-desc">Salesperson allocation and commission settings</p>
                                                    </div>
                                                </div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    {expandedBoxes.salesTeam ? <ChevronDown size={18} color="var(--clp-text-muted)" /> : <ChevronRight size={18} color="var(--clp-text-muted)" />}
                                                </div>
                                            </div>
                                            {expandedBoxes.salesTeam && (
                                                <div className="clp-section-body">
                                                    <CustomFormField fieldname="sales_team" section="sales_team" customization={salesInvoiceCustom} label="Sales Team" defaultOrder={1} showLabel={false}>
                                                        <SalesPersonTable
                                                            salesTeam={salesTeam}
                                                            setSalesTeam={setSalesTeam}
                                                            isReadOnly={isReadOnly}
                                                            prefix="so"
                                                            netTotal={formData.net_total || 0}
                                                        />
                                                    </CustomFormField>

                                                    {renderCustomFieldsForSection('sales_team')}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                    {getTabCustomSections("More Info").map(renderCustomSection)}
                                </div>

                                {STEP_CONFIG.filter(step => !BASE_STEP_CONFIG.some(b => b.id === step.id)).map(step => (
                                    <div key={step.id} style={{ display: activeSection === step.id ? "flex" : "none", flexDirection: "column", gap: "12px" }}>
                                        {getTabCustomSections(step).map(renderCustomSection)}
                                    </div>
                                ))}

                                {renderNavButtons()}

                            </fieldset>

                            <ConnectionsSection
                                connections={[
                                    {
                                        key: "delivery_note",
                                        label: "Delivery Note",
                                        count: deliveryNoteCount,
                                        unitSingular: "delivery",
                                        unitPlural: "deliveries",
                                        color: "#059669",
                                        bgColor: "#ecfdf5",
                                        icon: <Truck size={18} />,
                                        onClick: () => navigate(`/delivery-notes?sales_invoice_id=${encodeURIComponent(formData.series || id)}&sales_invoice_pk=${encodeURIComponent(id)}`),
                                        onCreate: docStatus === "Submitted" ? () => navigate('/delivery-notes/new', {
                                            state: {
                                                sourceData: { ...formData, id, items, taxes, sales_team: salesTeam, isFromSalesInvoice: true, sales_invoice_id: formData.series || id, sales_invoice_pk: id },
                                                returnTo: `/sales-invoices/${id}`
                                            }
                                        }) : undefined,
                                        createTitle: "Create Delivery Note",
                                        viewTitle: "View linked Delivery Notes"
                                    },
                                    {
                                        key: "payment_entry",
                                        label: "Payment Entry",
                                        count: paymentEntryCount,
                                        unitSingular: "payment",
                                        unitPlural: "payments",
                                        color: "#2563eb",
                                        bgColor: "#eff6ff",
                                        icon: <CreditCard size={18} />,
                                        onClick: () => navigate(`/payment-entries?sales_invoice_id=${encodeURIComponent(formData.series || id)}&sales_invoice_pk=${encodeURIComponent(id)}`),
                                        onCreate: docStatus === "Submitted" ? () => navigate('/payment-entries/new', {
                                            state: {
                                                sourceData: { ...formData, id, items, taxes, payment_schedule, advances, isFromSalesInvoice: true },
                                                returnTo: `/sales-invoices/${id}`
                                            }
                                        }) : undefined,
                                        createTitle: "Create Payment Entry",
                                        viewTitle: "View linked Payment Entries"
                                    },
                                    {
                                        key: "credit_note",
                                        label: "Credit Note",
                                        count: creditNoteCount,
                                        unitSingular: "credit note",
                                        unitPlural: "credit notes",
                                        color: "#7c3aed",
                                        bgColor: "#f5f3ff",
                                        icon: <RotateCcw size={18} />,
                                        onClick: () => navigate(`/sales-invoices?return_against=${encodeURIComponent(id)}&return_against_series=${encodeURIComponent(formData.series || id)}`),
                                        onCreate: docStatus === "Submitted" ? handleCreateCreditNote : undefined,
                                        createTitle: "Create Credit Note",
                                        viewTitle: "View linked Credit Notes"
                                    }
                                ]}
                            />
                        </div>

                        {/* RIGHT COLUMN: Activity Sidebar & Connections */}
                        <aside className="clp-live-summary-sidebar" style={{ marginTop: 0, top: 0, alignSelf: 'start' }}>
                            <div className="clp-summary-header">
                                <div className="clp-summary-header-left">
                                    <Sparkles size={16} className="clp-summary-sparkle-icon" />
                                    <span>Live Summary</span>
                                </div>
                                <span className="clp-summary-doctype-badge" style={{ borderRadius: '6px' }}>Sales Invoice</span>
                            </div>

                            <div className="clp-summary-actions-grid">
                                <button type="button" className="clp-summary-action-btn" onClick={() => { alert('Call feature: ' + (formData.customer || 'No customer')); }}>
                                    <span className="clp-summary-action-icon call"><Phone size={15} /></span>
                                    <span className="clp-summary-action-label">Call</span>
                                </button>
                                <button type="button" className="clp-summary-action-btn" onClick={() => { alert('Email feature: ' + (formData.customer || 'No customer')); }}>
                                    <span className="clp-summary-action-icon email"><Mail size={15} /></span>
                                    <span className="clp-summary-action-label">Email</span>
                                </button>
                                <PermissionGuard doctype="Sales Invoice" action="write">
                                    <button type="button" className="clp-summary-action-btn" onClick={() => setActiveSection('Details')}>
                                        <span className="clp-summary-action-icon edit"><Edit3 size={15} /></span>
                                        <span className="clp-summary-action-label">Edit</span>
                                    </button>
                                </PermissionGuard>
                                <PermissionGuard doctype="Sales Invoice" action="delete">
                                    <button type="button" className="clp-summary-action-btn" onClick={handleCancelDocument}>
                                        <span className="clp-summary-action-icon delete"><Trash2 size={15} /></span>
                                        <span className="clp-summary-action-label">Delete</span>
                                    </button>
                                </PermissionGuard>
                            </div>

                            <div className="clp-summary-identity-header">
                                <div className="clp-summary-identity-avatar">
                                    {(formData.customer?.[0] || displayInvoiceId?.[0] || 'S').toUpperCase()}
                                </div>
                                <div style={{ minWidth: 0, flex: 1 }}>
                                    <h3 className="clp-summary-identity-name">
                                        {formData.customer || displayInvoiceId}
                                    </h3>
                                    <span className="clp-summary-identity-sub">
                                        {displayInvoiceId} • Sales Invoice
                                    </span>
                                </div>
                            </div>

                            <div className="clp-summary-accordion-list">
                                {/* 1. Financial & Totals */}
                                <div className={"clp-summary-section-box " + (openSummarySections.financial ? "is-active-step" : "")}>
                                    <div className="clp-summary-section-header" onClick={() => toggleSummarySection("financial")}>
                                        <div className="clp-summary-section-title-wrap">
                                            {openSummarySections.financial ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                                            <DollarSign size={13} color="#2563eb" />
                                            <span>Financial &amp; Totals</span>
                                        </div>
                                        <span className="clp-summary-count-badge has-filled">
                                            {formData.currency || companyCurrency || 'INR'}
                                        </span>
                                    </div>
                                    {openSummarySections.financial && (
                                        <div className="clp-summary-section-body">
                                            <div className="clp-summary-field-row">
                                                <span className="clp-summary-field-label">Total Quantity</span>
                                                <span className="clp-summary-field-val">{formData.total_qty || items.reduce((s, it) => s + (parseFloat(it.qty) || 0), 0)}</span>
                                            </div>
                                            <div className="clp-summary-field-row">
                                                <span className="clp-summary-field-label">Net Total</span>
                                                <span className="clp-summary-field-val">{(formData.currency || companyCurrency || '')} {parseFloat(formData.net_total || 0).toFixed(2)}</span>
                                            </div>
                                            <div className="clp-summary-field-row">
                                                <span className="clp-summary-field-label">Taxes &amp; Charges</span>
                                                <span className="clp-summary-field-val">{(formData.currency || companyCurrency || '')} {parseFloat(formData.total_taxes_and_charges || 0).toFixed(2)}</span>
                                            </div>
                                            <div className="clp-summary-field-row" style={{ borderTop: '1px solid #EEF1F6', paddingTop: '6px', marginTop: '2px' }}>
                                                <span className="clp-summary-field-label" style={{ fontWeight: 700 }}>Grand Total</span>
                                                <span className="clp-summary-field-val" style={{ color: '#2563eb', fontWeight: 800, fontSize: '13px' }}>{(formData.currency || companyCurrency || '')} {parseFloat(formData.grand_total || 0).toFixed(2)}</span>
                                            </div>
                                            <div className="clp-summary-field-row">
                                                <span className="clp-summary-field-label">Outstanding Amount</span>
                                                <span className="clp-summary-field-val" style={{ color: '#dc2626', fontWeight: 700 }}>{(formData.currency || companyCurrency || '')} {parseFloat(formData.outstanding_amount || formData.grand_total || 0).toFixed(2)}</span>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* 2. Invoice & Party Details */}
                                <div className={"clp-summary-section-box " + (openSummarySections.details ? "is-active-step" : "")}>
                                    <div className="clp-summary-section-header" onClick={() => toggleSummarySection("details")}>
                                        <div className="clp-summary-section-title-wrap">
                                            {openSummarySections.details ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                                            <FileText size={13} color="#2563eb" />
                                            <span>Invoice &amp; Party Details</span>
                                        </div>
                                        <span className="clp-summary-count-badge has-filled">
                                            {docStatus || 'Draft'}
                                        </span>
                                    </div>
                                    {openSummarySections.details && (
                                        <div className="clp-summary-section-body">
                                            <div className="clp-summary-field-row">
                                                <span className="clp-summary-field-label">Series</span>
                                                <span className="clp-summary-field-val">{displayInvoiceId || "--"}</span>
                                            </div>
                                            <div className="clp-summary-field-row">
                                                <span className="clp-summary-field-label">Customer</span>
                                                <span className="clp-summary-field-val">{formData.customer || '--'}</span>
                                            </div>
                                            <div className="clp-summary-field-row">
                                                <span className="clp-summary-field-label">Posting Date</span>
                                                <span className="clp-summary-field-val">{formData.posting_date || '--'}</span>
                                            </div>
                                            <div className="clp-summary-field-row">
                                                <span className="clp-summary-field-label">Posting Time</span>
                                                <span className="clp-summary-field-val">{formData.posting_time || '--'}</span>
                                            </div>
                                            <div className="clp-summary-field-row">
                                                <span className="clp-summary-field-label">Payment Due Date</span>
                                                <span className="clp-summary-field-val">{formData.payment_due_date || '--'}</span>
                                            </div>
                                            <div className="clp-summary-field-row">
                                                <span className="clp-summary-field-label">Selling Price List</span>
                                                <span className="clp-summary-field-val">{formData.selling_price_list || '--'}</span>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* 3. Items & Pricing */}
                                <div className={"clp-summary-section-box " + (openSummarySections.items ? "is-active-step" : "")}>
                                    <div className="clp-summary-section-header" onClick={() => toggleSummarySection("items")}>
                                        <div className="clp-summary-section-title-wrap">
                                            {openSummarySections.items ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                                            <Package size={13} color="#2563eb" />
                                            <span>Items &amp; Pricing</span>
                                        </div>
                                        <span className="clp-summary-count-badge has-filled">
                                            {items.filter(it => it.item_code || it.item_name).length} items
                                        </span>
                                    </div>
                                    {openSummarySections.items && (
                                        <div className="clp-summary-section-body">
                                            {items.filter(it => it.item_code || it.item_name).length > 0 ? (
                                                items.filter(it => it.item_code || it.item_name).map((it, idx) => (
                                                    <div key={idx} className="clp-summary-field-row">
                                                        <span className="clp-summary-field-label">{it.item_name || it.item_code}</span>
                                                        <span className="clp-summary-field-val">{it.qty || 1} x {(formData.currency || companyCurrency || '')} {parseFloat(it.rate || 0).toFixed(2)}</span>
                                                    </div>
                                                ))
                                            ) : (
                                                <div className="clp-summary-field-row">
                                                    <span className="clp-summary-field-label">No items added</span>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>

                                {/* 4. Addresses & Terms */}
                                <div className={"clp-summary-section-box " + (openSummarySections.addresses_terms ? "is-active-step" : "")}>
                                    <div className="clp-summary-section-header" onClick={() => toggleSummarySection("addresses_terms")}>
                                        <div className="clp-summary-section-title-wrap">
                                            {openSummarySections.addresses_terms ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                                            <MapPin size={13} color="#2563eb" />
                                            <span>Addresses &amp; Terms</span>
                                        </div>
                                        <span className="clp-summary-count-badge has-filled">
                                            {formData.payment_terms_template ? '1 term' : '0 terms'}
                                        </span>
                                    </div>
                                    {openSummarySections.addresses_terms && (
                                        <div className="clp-summary-section-body">
                                            <div className="clp-summary-field-row">
                                                <span className="clp-summary-field-label">Terms Template</span>
                                                <span className="clp-summary-field-val">{formData.payment_terms_template || '--'}</span>
                                            </div>
                                            <div className="clp-summary-field-row">
                                                <span className="clp-summary-field-label">Taxes Template</span>
                                                <span className="clp-summary-field-val">{formData.taxes_and_charges || '--'}</span>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* 5. More Information */}
                                <div className={"clp-summary-section-box " + (openSummarySections.more_info ? "is-active-step" : "")}>
                                    <div className="clp-summary-section-header" onClick={() => toggleSummarySection("more_info")}>
                                        <div className="clp-summary-section-title-wrap">
                                            {openSummarySections.more_info ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                                            <Info size={13} color="#2563eb" />
                                            <span>More Information</span>
                                        </div>
                                        <span className="clp-summary-count-badge has-filled">
                                            {docStatus || 'Draft'}
                                        </span>
                                    </div>
                                    {openSummarySections.more_info && (
                                        <div className="clp-summary-section-body">
                                            <div className="clp-summary-field-row">
                                                <span className="clp-summary-field-label">Company Tax ID</span>
                                                <span className="clp-summary-field-val">{formData.company_tax_id || '--'}</span>
                                            </div>
                                            <div className="clp-summary-field-row">
                                                <span className="clp-summary-field-label">Cost Center</span>
                                                <span className="clp-summary-field-val">{formData.cost_center || '--'}</span>
                                            </div>
                                            <div className="clp-summary-field-row">
                                                <span className="clp-summary-field-label">Is Return</span>
                                                <span className="clp-summary-field-val">{formData.is_return ? 'Yes' : 'No'}</span>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Record Sidebar utilities (Assigned To, Tags, Share, Attachments) */}
                                <div style={{ marginTop: '6px' }}>
                                    <RecordSidebar
                                        doctype="sales-invoices"
                                        docId={id || "new"}
                                        assignedTo={assignedTo || ""}
                                        onAssignedTo={(email) => setAssignedTo(email)}
                                        ownerOptions={ownerOptions}
                                        tags={Array.isArray(tags) ? tags.join(", ") : ""}
                                        onTagsChange={(newTags) => {
                                            setTags(newTags.split(",").map(t => t.trim()).filter(Boolean));
                                        }}
                                        pendingAttachments={pendingAttachments}
                                        onAddPendingAttachment={(file) => setPendingAttachments(prev => [...prev, file])}
                                        onRemovePendingAttachment={removePendingAttachment}
                                        refreshTrigger={sidebarRefresh}
                                    />
                                </div>

                                {/* Connections card */}
                                <div className="clp-section-card" style={{ marginTop: 6 }}>
                                    <div className="clp-section-header" style={{ cursor: "pointer" }} onClick={() => setIsSidebarConnectionsOpen(!isSidebarConnectionsOpen)}>
                                        <div className="clp-section-header-left">
                                            <h3 className="clp-section-title" style={{ fontSize: 13 }}>Connections</h3>
                                        </div>
                                        <ChevronDown size={16} style={{ transform: isSidebarConnectionsOpen ? "rotate(180deg)" : "rotate(0deg)", transition: "0.2s" }} />
                                    </div>
                                    {isSidebarConnectionsOpen && (
                                        <div className="clp-section-body" style={{ padding: '12px 16px' }}>
                                            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 12px", borderRadius: "6px", background: "var(--clp-bg-subtle, #f8fafc)" }}>
                                                <span onClick={() => { navigate(`/payment-entries?sales_invoice_id=${id}`); }} style={{ fontSize: "13px", color: "var(--clp-text-primary)", cursor: "pointer", fontWeight: 500 }}>Payment Entry</span>
                                                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                                    <span style={{ fontSize: "11px", fontWeight: 600, color: "#2563eb", background: "#dbeafe", padding: "2px 8px", borderRadius: "4px" }}>{paymentEntryCount}</span>
                                                    <button type="button" onClick={(e) => {
                                                        e.stopPropagation();
                                                        navigate('/payment-entries/new', { state: { sourceData: { ...formData, items, taxes, payment_schedule, advances, isFromSalesInvoice: true } } });
                                                    }} style={{ background: "none", border: "none", color: "#64748b", cursor: "pointer", display: "flex", alignItems: "center" }}><Plus size={14} /></button>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </aside>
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

            {showCustomizeModal && (
                <CustomizeFormModal
                    isOpen={showCustomizeModal}
                    onClose={() => setShowCustomizeModal(false)}
                    doctype="Sales Invoice"
                    onSave={() => {
                        if (salesInvoiceCustom && typeof salesInvoiceCustom.refresh === 'function') {
                            salesInvoiceCustom.refresh();
                        }
                    }}
                />
            )}
        </>
    );
};

export default DetailsSalesInvoice;