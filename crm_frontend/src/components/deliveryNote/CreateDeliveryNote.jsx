import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { ChevronLeft, ChevronRight, Barcode, Settings, MoreVertical } from "lucide-react";
import CustomizeFormModal from "../CustomizeFormModal";
import CustomFormField from "../common/CustomFormField";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";
import DynamicCustomField from "../common/DynamicCustomField";
import { scanBarcodeAndAddItem } from "../../utils/barcodeScanner";
import { useNavigate, useLocation, useSearchParams } from "react-router-dom";
import ItemTable from "../item/ItemTable";
import SalesTaxTable, { fetchAndApplyTaxTemplate } from "../salestaxtable/SalesTaxTable";
import { API_BASE_URL } from "../../config";
import GlobalAddressSection from "../common/GlobalAddressSection";
import AddressModal from "../addressList/AddressModal";
import CustomerModal from "../customer/CustomerModal";
import AddToDoModal from '../lead/AddToDoModal';
import TermsandCondition from "../Terms/TermsandCondition";
import SalesPersonTable from "../salesperson/SalesPersonTable";
import SearchableSelect from "../common/SearchableSelect";
import ToggleSwitch from "../common/ToggleSwitch";
import { useCompanyCurrency } from "../../hooks/useCompanyCurrency";
import { getExchangeRate } from "../../services/exchangeRateService";
import "../../styles/clp-theme.css";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import PermissionGuard from "../PermissionGuard";

const CreateDeliveryNote = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [searchParams] = useSearchParams();
    const salesOrderIdParam = searchParams.get("sales_order_id") || "";
    const companyCurrency = useCompanyCurrency();

    const [formData, setFormData] = useState(() => {
        const defaultState = {
            series: "",
            date: new Date().toISOString().split("T")[0],
            is_return: false,
            customer: location.state?.newCustomer || "",
            sales_order: salesOrderIdParam,
            posting_time: new Date().toTimeString().split(' ')[0],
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

        if (location.state?.sourceData) {
            const sd = location.state.sourceData;
            const customFieldsFromSource = {
                ...(sd.custom_fields || {}),
                ...(sd.isFromSalesInvoice && (sd.sales_invoice_id || sd.series || sd.id) ? {
                    sales_invoice_id: String(sd.sales_invoice_id || sd.series || sd.id),
                    ...(sd.sales_invoice_pk || sd.id ? { sales_invoice_pk: String(sd.sales_invoice_pk || sd.id) } : {}),
                    ...(sd.series ? { sales_invoice_series: String(sd.series) } : {})
                } : {}),
                ...(sd.return_against ? { return_against: String(sd.return_against) } : {}),
                ...(sd.return_against_series ? { return_against_series: String(sd.return_against_series) } : {})
            };
            return {
                ...defaultState,
                ...sd,
                date: defaultState.date,
                posting_time: defaultState.posting_time,
                series: "",
                amended_from: null,
                sales_order: salesOrderIdParam || sd.sales_order || "",
                custom_fields: customFieldsFromSource
            };
        }

        const saved = sessionStorage.getItem('dnCreateFormData');
        if (saved) {
            let parsed = JSON.parse(saved);
            if (parsed.posting_time && typeof parsed.posting_time === 'string') {
                const timePart = parsed.posting_time.includes('T') ? parsed.posting_time.split('T')[1] : parsed.posting_time;
                parsed.posting_time = timePart.split('.')[0];
            }
            return parsed;
        }

        return defaultState;
    });

    // Link Fields States
    const [customers, setCustomers] = useState([]);
    const [warehouses, setWarehouses] = useState([]);
    const [seriesOptions, setSeriesOptions] = useState([]);
    const [currencies, setCurrencies] = useState([]);
    const [priceLists, setPriceLists] = useState([]);
    const [paymentModes, setPaymentModes] = useState([]);
    const [taxCategories, setTaxCategories] = useState([]);
    const [salesTaxesTemplates, setSalesTaxesTemplates] = useState([]);
    const [costCenters, setCostCenters] = useState([]);
    const [projects, setProjects] = useState([]);
    const [accounts, setAccounts] = useState([]);
    const [availableItems, setAvailableItems] = useState([]);
    const [ownerOptions, setOwnerOptions] = useState([]);
    const [coupons, setCoupons] = useState([]);

    const deliveryNoteCustom = useDocTypeCustomization("DeliveryNote", {
        form: formData,
        setForm: setFormData,
        custom_fields: formData?.custom_fields
    });
    const {
        validateForm: validateDeliveryForm,
        getSectionGridProps,
        registerStandardFields,
        registerStandardSections,
        getSectionOrder,
        getSectionNumber,
        isSectionHidden,
        getSectionProperty,
        getCustomSections,
        getCustomSectionsAfter,
        getDynamicStepConfig,
        doesSectionBelongToTab,
        getFieldProperty,
        isFieldRequired,
        isFieldReadOnly
    } = deliveryNoteCustom;

    const [activeSection, setActiveSection] = useState(() => sessionStorage.getItem('dnActiveSection') || "details");

    const [showCustomizeModal, setShowCustomizeModal] = useState(false);
    const [showMoreMenu, setShowMoreMenu] = useState(false);
    const moreMenuRef = useRef(null);
    const [discoveredSections, setDiscoveredSections] = useState([]);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
                setShowMoreMenu(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Standard Sections Registration for Delivery Note
    const standardSections = useMemo(() => [
        { key: 'details', label: 'Details', columns: 2 },
        { key: 'accounting_dimensions', label: 'Accounting Dimensions', columns: 2 },
        { key: 'currency_and_price_list', label: 'Currency And Price List', columns: 2 },
        { key: 'items', label: 'Items', columns: 2 },
        { key: 'taxes_and_charges', label: 'Taxes And Charges', columns: 1 },
        { key: 'additional_discount', label: 'Additional Discount', columns: 2 },
        { key: 'address_and_contact', label: 'Address & Contact', columns: 1 },
        { key: 'terms', label: 'Terms & Conditions', columns: 1 },
        { key: 'sales_team', label: 'Sales Team', columns: 1 }
    ], []);

    if (typeof registerStandardSections === 'function') {
        registerStandardSections(standardSections);
    }

    // Standard Fields Registration for Delivery Note Create
    const standardFields = useMemo(() => [
        { fieldname: 'series', label: 'Series', defaultSection: 'details', custom_column: 'col_0' },
        { fieldname: 'customer', label: 'Customer', defaultSection: 'details', custom_column: 'col_0' },
        { fieldname: 'date', label: 'Date', defaultSection: 'details', custom_column: 'col_1' },
        { fieldname: 'posting_time', label: 'Posting Time', defaultSection: 'details', custom_column: 'col_1' },
        { fieldname: 'edit_posting_date', label: 'Edit Posting Date & Time', defaultSection: 'details', custom_column: 'col_1' },
        { fieldname: 'is_return', label: 'Is Return', defaultSection: 'details', custom_column: 'col_1' },
        ...(formData.sales_order ? [{ fieldname: 'sales_order', label: 'Sales Order', defaultSection: 'details', custom_column: 'col_0' }] : []),
        { fieldname: 'cost_center', label: 'Cost Center', defaultSection: 'accounting_dimensions', custom_column: 'col_0' },
        { fieldname: 'project', label: 'Project', defaultSection: 'accounting_dimensions', custom_column: 'col_1' },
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
    ], [formData.sales_order]);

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
        const discovered = typeof deliveryNoteCustom?.getDiscoveredLayout === 'function'
            ? deliveryNoteCustom.getDiscoveredLayout()
            : [];
        if (discovered && discovered.length > 0) {
            setDiscoveredSections(discovered);
        } else {
            const formEl = document.getElementById('delivery-note-form') || document.querySelector('.clp-form-card');
            if (formEl) {
                setDiscoveredSections(discoverFormLayoutFromDOM(formEl));
            }
        }
        setShowCustomizeModal(true);
    };

    const renderCustomSection = (sec) => {
        if (!sec || sec.hidden || isSectionHidden?.(sec.key)) return null;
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
                        <div className="clp-section-number-badge">{sectionNumbers[sec.key] || '#'}</div>
                        <div className="clp-section-title-wrap">
                            <h3 className="clp-section-title">{sec.label || 'Custom Section'}</h3>
                            {sec.description && <p className="clp-section-desc">{sec.description}</p>}
                        </div>
                    </div>
                </div>
                <div className="clp-section-body">
                    {renderCustomFieldsForSection(sec.key)}
                </div>
            </div>
        );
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
                    showLabel={false}>
                    <DynamicCustomField
                        field={f}
                        value={formData.custom_fields?.[fn] || ''}
                        onChange={(val) => {
                            setFormData(prev => ({
                                ...prev,
                                custom_fields: { ...(prev.custom_fields || {}), [fn]: val }
                            }));
                        }}
                    />
                </CustomFormField>
            );
        });
    };
    useEffect(() => {
        sessionStorage.setItem('dnActiveSection', activeSection);
    }, [activeSection]);

    const BASE_STEP_CONFIG = [
        { id: "details", num: "01", title: "Details", label: "Details", badge: "01" },
        { id: "Address & Contact", num: "02", title: "Address & Contact", label: "Address & Contact", badge: "02" },
        { id: "terms", num: "03", title: "Terms", label: "Terms", badge: "03" },
        { id: "More Info", num: "04", title: "More Info", label: "More Info", badge: "04" }
    ];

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


    const [items, setItems] = useState(() => {
        let initialItems = [{ id: Date.now(), item_code: "", qty: 0, rate: 0, amount: 0, serial_batch_bundle: "" }];

        if (location.state?.sourceData?.items && Array.isArray(location.state.sourceData.items)) {
            initialItems = location.state.sourceData.items;
        } else {
            const saved = sessionStorage.getItem('dnCreateItemsData');
            if (saved) {
                try { initialItems = JSON.parse(saved); } catch (e) { }
            }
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
                }
            } catch (err) { }
            sessionStorage.removeItem('itemTableCreatedItem');
            sessionStorage.removeItem('itemTableRowIndex');
        }
        return initialItems;
    });

    const [sales_taxes, setSalesTaxes] = useState(() => {
        if (location.state?.sourceData?.sales_taxes && Array.isArray(location.state.sourceData.sales_taxes)) {
            return location.state.sourceData.sales_taxes;
        }
        const saved = sessionStorage.getItem('dnCreateSalesTaxesData');
        if (saved) return JSON.parse(saved);
        return [{ id: Date.now(), type: "", account_head: "", tax_rate: 0, amount: 0, total: 0 }];
    });

    useEffect(() => {
        sessionStorage.setItem('dnCreateFormData', JSON.stringify(formData));
        sessionStorage.setItem('dnCreateItemsData', JSON.stringify(items));
        sessionStorage.setItem('dnCreateSalesTaxesData', JSON.stringify(sales_taxes));
    }, [formData, items, sales_taxes]);

    useEffect(() => {
        const clearData = () => {
            sessionStorage.removeItem('dnCreateFormData');
            sessionStorage.removeItem('dnCreateItemsData');
            sessionStorage.removeItem('dnCreateSalesTaxesData');
            sessionStorage.removeItem('dnActiveSection');
        };
        window.addEventListener('beforeunload', clearData);
        return () => window.removeEventListener('beforeunload', clearData);
    }, []);

    useEffect(() => {
        if (companyCurrency && !formData.currency && !location.state?.sourceData?.currency) {
            setFormData(prev => ({
                ...prev,
                currency: prev.currency || companyCurrency,
                base_currency: prev.base_currency || companyCurrency
            }));
        }
    }, [companyCurrency]);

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


    // Dynamic Address & Contact States
    const [addresses, setAddresses] = useState(() => {
        if (location.state?.sourceData?.addresses && Array.isArray(location.state.sourceData.addresses)) {
            return location.state.sourceData.addresses;
        }
        return [];
    });
    const [territories, setTerritories] = useState([]);

    // Auto-fetch addresses when customer is selected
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

                            setAddresses(prev => {
                                const merged = [...prev];
                                mapped.forEach(la => {
                                    if (!merged.find(pa => pa.id === la.id || pa.address_title === la.address_title)) {
                                        merged.push(la);
                                    }
                                });
                                return merged;
                            });
                        } else {
                            setAddresses([]);
                        }
                    }
                } catch (err) {
                    console.error("Error fetching linked addresses:", err);
                }
            };
            fetchLinkedAddresses();
        }
    }, [formData.customer, customers]);

    const handleCouponChange = async (couponCode) => {
        setFormData(prev => ({ ...prev, coupon_code: couponCode }));
        if (!couponCode) {
            setFormData(prev => ({
                ...prev,
                coupon_discount_amount: 0,
                additional_discount_percent: 0,
                additional_discount_amount: 0
            }));
            return;
        }

        const selectedCoupon = coupons.find(c => c.coupon_code === couponCode);
        if (selectedCoupon) {
            const token = localStorage.getItem("access_token");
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
                    } else if (fullCoupon.coupon_type === 'Amount') {
                        setFormData(prev => ({
                            ...prev,
                            additional_discount_percent: 0,
                            additional_discount_amount: fullCoupon.discount_amount || 0
                        }));
                    }
                }
            } catch (err) {
                console.error("Error fetching coupon details:", err);
            }
        }
    };

    // Terms States
    const [termsList, setTermsList] = useState([]);
    const [tcDetails, setTcDetails] = useState(() => {
        if (location.state?.sourceData?.tc_details) return location.state.sourceData.tc_details;
        return "";
    });

    // More Info States
    const [salesTeam, setSalesTeam] = useState(() => {
        if (location.state && location.state.sourceData && location.state.sourceData.sales_team) {
            return location.state.sourceData.sales_team;
        }
        return [];
    });

    // Sidebar Feature States
    const [assignedTo, setAssignedTo] = useState("");
    const [pendingAttachments, setPendingAttachments] = useState([]);
    const [sidebarRefresh, setSidebarRefresh] = useState(0);
    const [tags, setTags] = useState([]);

    const [isSaved, setIsSaved] = useState(false);
    const [isDirty, setIsDirty] = useState(false);
    const [deliveryNoteId, setDeliveryNoteId] = useState(null);
    const justSaved = useRef(false);

    const [docStatus, setDocStatus] = useState("Draft");
    const [isCreateDropdownOpen, setIsCreateDropdownOpen] = useState(false);
    const isReadOnly = docStatus === "Submitted" || docStatus === "Cancelled";

    useEffect(() => {
        if (justSaved.current) {
            justSaved.current = false;
            return;
        }
        if (isSaved) {
            setIsDirty(true);
        }
    }, [formData, items, sales_taxes, assignedTo, salesTeam]);

    useEffect(() => {
        const fetchAllData = async () => {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const headers = {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            };

            try {
                fetch(`${API_BASE_URL}/territories`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        if (Array.isArray(data)) setTerritories(data);
                        else if (data && Array.isArray(data.data)) setTerritories(data.data);
                        else setTerritories([]);
                    })
                    .catch(err => console.error("Error fetching territories:", err));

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
                    .catch(err => console.error("Error fetching users:", err));

                fetch(`${API_BASE_URL}/terms`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        if (Array.isArray(data)) setTermsList(data);
                        else if (data && Array.isArray(data.data)) setTermsList(data.data);
                        else setTermsList([]);
                    })
                    .catch(err => console.error("Error fetching terms:", err));

                fetch(`${API_BASE_URL}/cost-centers?t=${new Date().getTime()}`, { method: "GET", headers })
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

                fetch(`${API_BASE_URL}/accounts`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        if (Array.isArray(data)) setAccounts(data);
                        else if (data && Array.isArray(data.data)) setAccounts(data.data);
                        else setAccounts([]);
                    })
                    .catch(err => console.error("Error fetching accounts:", err));

                fetch(`${API_BASE_URL}/items`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        if (Array.isArray(data)) setAvailableItems(data);
                        else if (data && Array.isArray(data.data)) setAvailableItems(data.data);
                        else setAvailableItems([]);
                    })
                    .catch(err => console.error("Error fetching items:", err));

                fetch(`${API_BASE_URL}/warehouses`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => setWarehouses(data))
                    .catch(err => console.error("Error fetching warehouses:", err));

                fetch(`${API_BASE_URL}/customers`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        setCustomers(data);
                        if (location.state?.newlyCreatedCustomer || location.state?.newCustomer) {
                            setFormData(prev => ({ ...prev, customer: location.state.newlyCreatedCustomer || location.state.newCustomer }));
                            window.history.replaceState({}, document.title);
                        }
                    })
                    .catch(err => console.error("Error fetching customers:", err));

                fetch(`${API_BASE_URL}/naming-series-setup/Delivery Note`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : {})
                    .then(data => {
                        if (data && data.series_list) {
                            const seriesArray = data.series_list.split('\\n').map(s => s.trim()).filter(s => s);
                            setSeriesOptions(seriesArray);
                            setFormData(prev => ({ ...prev, series: prev.series || seriesArray[0] || "" }));
                        } else {
                            setSeriesOptions([]);
                        }
                    })
                    .catch(err => console.error("Error fetching series:", err));

                fetch(`${API_BASE_URL}/currencies?t=${new Date().getTime()}`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => setCurrencies(data))
                    .catch(err => console.error("Error fetching currencies:", err));

                fetch(`${API_BASE_URL}/price-lists`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => setPriceLists(data))
                    .catch(err => console.error("Error fetching price lists:", err));

                fetch(`${API_BASE_URL}/mode-of-payment`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => setPaymentModes(data))
                    .catch(err => console.error("Error fetching payment modes:", err));

                fetch(`${API_BASE_URL}/tax-categories`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => setTaxCategories(data))
                    .catch(err => console.error("Error fetching tax categories:", err));

                fetch(`${API_BASE_URL}/sales-taxes-templates`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => setSalesTaxesTemplates(data))
                    .catch(err => console.error("Error fetching tax templates:", err));

                fetch(`${API_BASE_URL}/coupons`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        setCoupons(data);
                        if (location.state?.newlyCreatedCoupon) {
                            setFormData(prev => ({ ...prev, coupon_code: location.state.newlyCreatedCoupon }));
                            handleCouponChange(location.state.newlyCreatedCoupon, data);
                            window.history.replaceState({}, document.title);
                        }
                    })
                    .catch(err => console.error("Error fetching coupons:", err));

            } catch (err) {
                console.error("Network error while fetching API data:", err);
            }
        };

        fetchAllData().then(() => {
            const updates = {};
            if (location.state?.newCostCenter) updates.cost_center = location.state.newCostCenter;
            if (location.state?.newProject || sessionStorage.getItem('newlyCreatedProject')) {
                updates.project = location.state?.newProject || sessionStorage.getItem('newlyCreatedProject');
                sessionStorage.removeItem('newlyCreatedProject');
            }
            if (sessionStorage.getItem('newlyCreatedWarehouse')) {
                updates.set_source_warehouse = sessionStorage.getItem('newlyCreatedWarehouse');
                sessionStorage.removeItem('newlyCreatedWarehouse');
            }
            if (sessionStorage.getItem('newlyCreatedTaxCategory')) {
                updates.tax_category = sessionStorage.getItem('newlyCreatedTaxCategory');
                sessionStorage.removeItem('newlyCreatedTaxCategory');
            }
            if (sessionStorage.getItem('newlyCreatedSalesTaxesTemplate')) {
                updates.sales_taxes_template = sessionStorage.getItem('newlyCreatedSalesTaxesTemplate');
                sessionStorage.removeItem('newlyCreatedSalesTaxesTemplate');
            }
            if (sessionStorage.getItem('newlyCreatedPriceList')) {
                updates.price_list = sessionStorage.getItem('newlyCreatedPriceList');
                sessionStorage.removeItem('newlyCreatedPriceList');
            }

            if (Object.keys(updates).length > 0) {
                setFormData(prev => ({ ...prev, ...updates }));
            }
        });
    }, []);

    React.useEffect(() => {
        if (companyCurrency && !formData.currency) {
            setFormData(prev => ({
                ...prev,
                currency: prev.currency || companyCurrency,
                base_currency: prev.base_currency || companyCurrency
            }));
        }
    }, [companyCurrency, formData.currency]);

    // Calculation Effect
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
            console.error("Error fetching exchange rate:", error);
            alert(`Could not fetch live exchange rate: ${error.message}.`);
        }
    };

    React.useEffect(() => {
        let tQty = 0;
        let tSubtotal = 0;
        items.forEach(i => {
            tQty += Number(i.qty || 0);
            tSubtotal += Number(i.amount || 0);
        });

        let currentTaxes = 0;
        if (Array.isArray(sales_taxes)) {
            sales_taxes.forEach(tax => {
                if (tax.type && tax.account_head) {
                    currentTaxes += Number(tax.amount || 0);
                }
            });
        }

        let baseTotal = tSubtotal + currentTaxes;
        let finalGrandTotal = baseTotal;

        if (formData.additional_discount_on === "Grand Total") {
            if (Number(formData.additional_discount_percent) > 0) {
                const discount = (baseTotal * Number(formData.additional_discount_percent)) / 100;
                finalGrandTotal = baseTotal - discount;
            } else if (Number(formData.additional_discount_amount) > 0) {
                finalGrandTotal = baseTotal - Number(formData.additional_discount_amount);
            }
        } else if (formData.additional_discount_on === "Net Total") {
            let discountedNet = tSubtotal;
            if (Number(formData.additional_discount_percent) > 0) {
                const discount = (tSubtotal * Number(formData.additional_discount_percent)) / 100;
                discountedNet = tSubtotal - discount;
            } else if (Number(formData.additional_discount_amount) > 0) {
                discountedNet = tSubtotal - Number(formData.additional_discount_amount);
            }
            finalGrandTotal = discountedNet + currentTaxes;
        }

        setFormData(prev => ({
            ...prev,
            total_quantity: tQty,
            subtotal: tSubtotal,
            net_total: tSubtotal,
            total_taxes: currentTaxes,
            grand_total: Math.max(0, finalGrandTotal)
        }));
    }, [items, sales_taxes, formData.additional_discount_on, formData.additional_discount_percent, formData.additional_discount_amount]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        const val = type === 'checkbox' ? checked : value;

        setFormData(prev => {
            const newData = { ...prev, [name]: val };
            if (name === "customer" && value) {
                const foundCustomer = customers.find(c => c.customer_name === value || c.name === value || c.id === value);
                if (foundCustomer && (foundCustomer.disabled || String(foundCustomer.status).toLowerCase() === 'disabled')) {
                    alert(`Customer "${foundCustomer.customer_name || value}" is disabled and cannot be selected for a Delivery Note.`);
                    return { ...prev, customer: "" };
                }
                if (foundCustomer) {
                    if (foundCustomer.tax_category) {
                        newData.tax_category = foundCustomer.tax_category;
                    }
                    if (foundCustomer.customer_primary_contact) {
                        newData.contact_person = foundCustomer.customer_primary_contact;
                    }
                    if (foundCustomer.territory) {
                        newData.territory = foundCustomer.territory;
                    }
                    if (foundCustomer.primary_address) {
                        newData.customer_address = foundCustomer.primary_address;
                    }
                    const custCurr = foundCustomer.currency || foundCustomer.default_currency;
                    if (custCurr) {
                        newData.currency = custCurr;
                    }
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
            },
        });
        setIsScanningBarcode(false);
    };

    const launchItemCreationForm = (rowIndex) => {
        sessionStorage.setItem('itemTableRowIndex', rowIndex);
        sessionStorage.setItem('dnCreateFormData', JSON.stringify(formData));
        sessionStorage.setItem('dnCreateItemsData', JSON.stringify(items));
        sessionStorage.setItem('dnCreateSalesTaxesData', JSON.stringify(sales_taxes));
        sessionStorage.setItem('itemTableReturnUrl', window.location.pathname + window.location.search);
        navigate('/create-item');
    };

    const handleTableChange = (setter, id, field, value) => {
        setter(prev => prev.map(row => (row.id === id ? { ...row, [field]: value } : row)));
    };

    const handleAddRow = (setter, emptyRow) => setter(prev => [...prev, emptyRow]);
    const handleRemoveRow = (setter, id) => setter(prev => prev.filter(row => row.id !== id));

    const getPayload = (statusOverride) => {
        let finalCustomerAddress = formData.customer_address;
        let finalShippingAddress = formData.shipping_address_name;
        let finalDispatchAddress = formData.dispatch_address_name;

        if (addresses && addresses.length > 0) {
            const billAddr = addresses.find(a => a.is_billing_address || a.address_type === "Billing");
            if (billAddr) finalCustomerAddress = billAddr.address_title || billAddr.address_line1 || billAddr.id;

            const shipAddr = addresses.find(a => a.is_shipping_address || a.address_type === "Shipping");
            if (shipAddr) finalShippingAddress = shipAddr.address_title || shipAddr.address_line1 || shipAddr.id;

            const dispAddr = addresses.find(a => a.address_type === "Dispatch");
            if (dispAddr) finalDispatchAddress = dispAddr.address_title || dispAddr.address_line1 || dispAddr.id;
        }

        return {
            ...formData,
            posting_time: formData.posting_time ? formData.posting_time.split('.')[0] : new Date().toTimeString().split(' ')[0],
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
            sales_taxes: sales_taxes.filter(tax => tax.type && tax.account_head).map(tax => ({
                type: tax.type,
                account_head: tax.account_head,
                tax_rate: parseFloat(tax.tax_rate) || 0,
                amount: parseFloat(tax.amount) || 0,
                total: parseFloat(tax.total) || 0
            })),
            sales_team: salesTeam.map(member => ({
                sales_person: member.sales_person,
                contribution: parseFloat(member.contribution) || 0,
                contribution_net_total: parseFloat(member.contribution_net_total) || 0,
                commission_rate: parseFloat(member.commission_rate) || 0,
                incentives: parseFloat(member.incentives) || 0
            })),
            tc_details: tcDetails,
            assigned_to: assignedTo,
            tags: tags.length > 0 ? tags.join(",") : null,
            doc_status: statusOverride || docStatus
        };
    };

    const handleSubmit = async (e) => {
        if (e) e.preventDefault();
        if (validateDeliveryForm) {
            const valRes = validateDeliveryForm(formData);
            if (!valRes.valid) {
                alert(valRes.message || `Please fill in required fields: ${valRes.errors.join(", ")}`);
                return;
            }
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

            if (!isSaved) {
                const response = await fetch(`${API_BASE_URL}/delivery-notes/`, {
                    method: "POST", headers, body: JSON.stringify(payload)
                });
                if (response.ok) {
                    const data = await response.json();
                    const newId = data.id || data.name || data.delivery_note_id;
                    setDeliveryNoteId(newId);
                    justSaved.current = true;
                    setIsSaved(true);
                    setIsDirty(false);

                    if (pendingAttachments.length > 0 && newId) {
                        const uploadToken = localStorage.getItem("access_token") || localStorage.getItem("token");
                        for (const file of pendingAttachments) {
                            const formDataUpload = new FormData();
                            formDataUpload.append("file", file);
                            await fetch(`${API_BASE_URL}/document-attachments/delivery-notes/${newId}`, {
                                method: "POST",
                                headers: { ...(uploadToken && { "Authorization": `Bearer ${uploadToken}` }) },
                                body: formDataUpload
                            });
                        }
                        setPendingAttachments([]);
                        setSidebarRefresh(prev => prev + 1);
                    }
                    sessionStorage.removeItem('dnCreateFormData');
                    sessionStorage.removeItem('dnCreateItemsData');
                    sessionStorage.removeItem('dnCreateSalesTaxesData');
                    sessionStorage.removeItem('dnActiveSection');
                    if (location.state?.returnTo) {
                        navigate(location.state.returnTo, { replace: true });
                    } else {
                        navigate(`/delivery-notes/${newId}`);
                    }
                } else {
                    const err = await response.json();
                    console.error("Save Error:", err);
                    alert(`Failed to save:\n${JSON.stringify(err.detail || err, null, 2)}`);
                }
            } else if (isDirty) {
                const response = await fetch(`${API_BASE_URL}/delivery-notes/${deliveryNoteId}`, {
                    method: "PUT", headers, body: JSON.stringify(payload)
                });
                if (response.ok) {
                    justSaved.current = true;
                    setIsDirty(false);
                } else {
                    const err = await response.json();
                    console.error("Save Error:", err);
                    alert(`Failed to update:\n${JSON.stringify(err.detail || err, null, 2)}`);
                }
            }
        } catch (error) {
            alert("Network error occurred while saving.");
        }
    };

    const handleSubmitDocument = async () => {
        const confirmSubmit = window.confirm("Would you like to submit?");
        if (!confirmSubmit) return;
        if (isDirty) return alert("Please save changes before submitting.");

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
                if (formData.is_return) {
                    if (items[i].qty === undefined || items[i].qty >= 0) {
                        alert(`Please enter a valid negative Quantity for Return Item ${i + 1} (${items[i].item_code})`);
                        return;
                    }
                } else {
                    if (!items[i].qty || items[i].qty <= 0) {
                        alert(`Please enter a valid Quantity for Item ${i + 1} (${items[i].item_code})`);
                        return;
                    }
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
            if (res.ok) setDocStatus("Submitted");
            else alert("Failed to submit document");
        } catch (e) {
            alert("Error connecting to server");
        }
    };

    const handleCancelDocument = async () => {
        try {
            const payload = getPayload("Cancelled");
            const token = localStorage.getItem("token") || localStorage.getItem("access_token");
            const headers = { "Content-Type": "application/json", ...(token && { "Authorization": `Bearer ${token}` }) };
            const res = await fetch(`${API_BASE_URL}/delivery-notes/${deliveryNoteId}`, {
                method: "PUT", headers, body: JSON.stringify(payload)
            });
            if (res.ok) setDocStatus("Cancelled");
            else alert("Failed to cancel document");
        } catch (e) {
            alert("Error connecting to server");
        }
    };

    const handleAmendDocument = () => {
        setFormData(prev => ({ ...prev, amended_from: deliveryNoteId }));
        setDeliveryNoteId(null);
        setDocStatus("Draft");
        setIsSaved(false);
        setIsDirty(true);
    };

    const renderNavButtons = () => {
        const currentIndex = STEP_CONFIG.findIndex(s => s.id === activeSection);
        const hasPrev = currentIndex > 0;
        const hasNext = currentIndex >= 0 && currentIndex < STEP_CONFIG.length - 1;
        const isLast = currentIndex === STEP_CONFIG.length - 1;

        return (
            <div className="nav-buttons-container" style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px', paddingTop: '16px', borderTop: '1px solid #e9ecf2' }}>
                <div>
                    {hasPrev && (
                        <button type="button" className="so-btn so-btn-primary" onClick={() => setActiveSection(STEP_CONFIG[currentIndex - 1].id)}>
                            <ChevronLeft size={16} /> Previous
                        </button>
                    )}
                </div>
                <div>
                    {hasNext && (
                        <button type="button" className="so-btn so-btn-primary" onClick={() => setActiveSection(STEP_CONFIG[currentIndex + 1].id)}>
                            Next <ChevronRight size={15} />
                        </button>
                    )}
                    {isLast && docStatus === "Draft" && (
                        <button type="button" className="so-btn so-btn-primary" onClick={handleSubmit}>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}>
                                <polyline points="20 6 9 17 4 12" />
                            </svg>
                            Save Delivery Note
                        </button>
                    )}
                </div>
            </div>
        );
    };

    const css = `
    .so-main { flex: 1; padding: 0 !important; background: transparent !important; margin: 0 !important; }
    .clp-stepper-bar { padding: 0 0 2px !important; margin: 0 !important; }
    .clp-form-column { gap: 12px !important; }

    .so-btn { height: 34px; padding: 0 16px; border-radius: 7px; font-size: 13px; font-weight: 600; cursor: pointer; transition: all 0.15s; border: none; display: inline-flex; align-items: center; gap: 6px; font-family: 'DM Sans', sans-serif; }
    .so-btn-primary { 
      background: #2563eb !important; 
      color: #ffffff !important; 
      box-shadow: 0 2px 6px rgba(37, 99, 235, 0.25) !important;
    }
    .so-btn-primary:hover { 
      background: #1d4ed8 !important; 
      box-shadow: 0 4px 12px rgba(37, 99, 235, 0.35) !important;
    }
    .so-btn-ghost { background: #ffffff; border: 1px solid #e2e8f0; color: #475569; }
    .so-btn-ghost:hover { background: #f8fafc; border-color: #94a3b8; }

    .so-totals-grid-split { display: grid; grid-template-columns: repeat(2, 1fr); gap: 24px; width: 100%; margin-top: 14px; }
    .so-totals-split-pair { display: flex; align-items: center; gap: 8px; min-width: 0; }
    .so-totals-split-label { flex: 2; border: 1px solid #e2e8f0; border-radius: 7px; height: 38px; background: #f8fafc; display: flex; align-items: center; padding: 0 12px; font-size: 13px; color: #475569; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .so-totals-split-value { flex: 1; min-width: 140px; border: 1px solid #e2e8f0; border-radius: 7px; height: 38px; background: #f8fafc; display: flex; align-items: center; padding: 0 12px; position: relative; overflow: hidden; }
    .so-totals-split-value.editable { background: #ffffff; border-color: #cbd5e1; transition: border-color 0.15s, box-shadow 0.15s; }
    .so-totals-split-value.editable:focus-within { border-color: var(--clp-primary); box-shadow: 0 0 0 3px rgba(9,146,104,0.08); }
    .so-totals-currency { position: absolute; left: 12px; color: #94a3b8; font-size: 13.5px; pointer-events: none; display: flex; align-items: center; height: 100%; top: 0; }
    .so-totals-field-input { flex: 1; min-width: 0; width: 100%; border: none; background: transparent; font-size: 13.5px; font-family: 'DM Sans', sans-serif; color: #64748b; outline: none; text-align: right; height: 100%; padding: 0; }
    .so-totals-split-value.editable .so-totals-field-input { color: var(--clp-text-primary); }
    .so-totals-field-input.bold { font-weight: 700; color: #0f172a; font-size: 14.5px; }

    /* Dark Theme Overrides */
    html[data-theme="dark"] .nav-buttons-container, [data-theme="dark"] .nav-buttons-container { border-top-color: #263445 !important; }
    html[data-theme="dark"] .so-totals-split-label, [data-theme="dark"] .so-totals-split-label { background: #0D141D; border-color: #263445; color: #94A3B8; }
    html[data-theme="dark"] .so-totals-split-value, [data-theme="dark"] .so-totals-split-value { background: #0D141D; border-color: #263445; }
    html[data-theme="dark"] .so-totals-split-value.editable, [data-theme="dark"] .so-totals-split-value.editable { background: #0B1118; border-color: #334155; }
    html[data-theme="dark"] .so-totals-field-input, [data-theme="dark"] .so-totals-field-input { color: #94A3B8; }
    html[data-theme="dark"] .so-totals-split-value.editable .so-totals-field-input, [data-theme="dark"] .so-totals-split-value.editable .so-totals-field-input { color: #F1F5F9; }
    html[data-theme="dark"] .so-totals-field-input.bold, [data-theme="dark"] .so-totals-field-input.bold { color: #F8FAFC; }
    html[data-theme="dark"] .so-totals-split-value.editable:focus-within, [data-theme="dark"] .so-totals-split-value.editable:focus-within { border-color: var(--clp-primary); box-shadow: 0 0 0 3px rgba(9,146,104,0.15); }
    html[data-theme="dark"] .so-btn-primary, [data-theme="dark"] .so-btn-primary { 
      background: #2563eb !important; 
      color: #ffffff !important; 
      box-shadow: 0 2px 6px rgba(37, 99, 235, 0.3) !important;
    }
    html[data-theme="dark"] .so-btn-primary:hover, [data-theme="dark"] .so-btn-primary:hover { 
      background: #1d4ed8 !important; 
      box-shadow: 0 4px 12px rgba(37, 99, 235, 0.45) !important;
    }

    @media (max-width: 800px) { .so-totals-grid-split { grid-template-columns: 1fr; gap: 16px; } }
    @media (max-width: 480px) { .so-totals-split-value { min-width: 110px; } .so-totals-split-label { font-size: 12px; } }
    `;

    const standardDetailsFields = useMemo(() => [
        {
            fieldname: 'series',
            label: 'Series',
            required: true,
            order: 1,
            custom_column: 'col_0',
            render: () => (
                <div key="series" className="clp-form-group">
                    <label className="clp-label">
                        {getFieldProperty('series', { label: 'Series' }).label}
                        {(isFieldRequired('series') || true) && <span className="clp-required-star">*</span>}
                    </label>
                    <select
                        className="clp-select"
                        name="series"
                        value={formData.series || ""}
                        onChange={handleChange}
                        disabled={isReadOnly || isFieldReadOnly('series')}
                    >
                        {(Array.isArray(seriesOptions) ? seriesOptions : []).map((s, idx) => (
                            <option key={idx} value={s}>{s}</option>
                        ))}
                    </select>
                </div>
            )
        },
        {
            fieldname: 'customer',
            label: 'Customer',
            required: true,
            order: 2,
            custom_column: 'col_0',
            render: () => (
                <div key="customer" className="clp-form-group">
                    <label className="clp-label">
                        {getFieldProperty('customer', { label: 'Customer' }).label}
                        {(isFieldRequired('customer') || true) && <span className="clp-required-star">*</span>}
                    </label>
                    <SearchableSelect
                        value={formData.customer}
                        onChange={(val) => handleChange({ target: { name: "customer", value: val } })}
                        options={customers.map(c => ({ value: c.customer_name || c.name || c.id, label: c.customer_name || c.name }))}
                        placeholder="Select a customer..."
                        isReadOnly={isReadOnly || isFieldReadOnly('customer')}
                        onCreateNew={() => navigate("/create-customer", { state: { returnUrl: "/delivery-notes/new" } })}
                        createNewText="+ Create a new Customer"
                    />
                </div>
            )
        },
        {
            fieldname: 'date',
            label: 'Date',
            required: true,
            order: 3,
            custom_column: 'col_1',
            render: () => (
                <div key="date" className="clp-form-group">
                    <label className="clp-label">
                        {getFieldProperty('date', { label: 'Date' }).label}
                        {(isFieldRequired('date') || true) && <span className="clp-required-star">*</span>}
                    </label>
                    <input
                        type="date"
                        className="clp-input"
                        name="date"
                        value={formData.date}
                        onChange={handleChange}
                        readOnly={!formData.edit_posting_date || isReadOnly || isFieldReadOnly('date')}
                        onClick={(e) => { if (formData.edit_posting_date && !isReadOnly && e.target.showPicker) e.target.showPicker(); }}
                    />
                </div>
            )
        },
        {
            fieldname: 'posting_time',
            label: 'Posting Time',
            required: true,
            order: 4,
            custom_column: 'col_1',
            render: () => (
                <div key="posting_time" className="clp-form-group">
                    <label className="clp-label">
                        {getFieldProperty('posting_time', { label: 'Posting Time' }).label}
                        {(isFieldRequired('posting_time') || true) && <span className="clp-required-star">*</span>}
                    </label>
                    <input
                        className="clp-input"
                        type="time"
                        step="1"
                        name="posting_time"
                        value={formData.posting_time}
                        onChange={handleChange}
                        readOnly={!formData.edit_posting_date || isReadOnly || isFieldReadOnly('posting_time')}
                        onClick={(e) => { if (formData.edit_posting_date && !isReadOnly && e.target.showPicker) e.target.showPicker(); }}
                    />
                </div>
            )
        },
        {
            fieldname: 'edit_posting_date',
            label: 'Edit Posting Date & Time',
            order: 5,
            custom_column: 'col_1',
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
                            labelStyle={{ fontSize: '12.5px', color: 'var(--clp-text-secondary)' }}
                        />
                    </div>
                </div>
            )
        },
        {
            fieldname: 'is_return',
            label: 'Is Return (Sales Return)',
            order: 6,
            custom_column: 'col_1',
            render: () => (
                <div key="is_return" className="clp-form-group">
                    <div style={{ display: 'flex', alignItems: 'center', minHeight: '32px' }}>
                        <ToggleSwitch
                            id="is_return"
                            name="is_return"
                            checked={formData.is_return || false}
                            onChange={handleChange}
                            disabled={isReadOnly || isFieldReadOnly('is_return')}
                            label={getFieldProperty('is_return', { label: 'Is Return (Sales Return)' }).label}
                            labelClassName=""
                            labelStyle={{ fontSize: '12.5px', color: 'var(--clp-text-primary)', fontWeight: '600' }}
                        />
                    </div>
                </div>
            )
        },
        ...(formData.sales_order ? [{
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
        }] : [])
    ], [formData.series, formData.date, formData.customer, formData.posting_time, formData.edit_posting_date, formData.is_return, formData.sales_order, seriesOptions, customers, isReadOnly, handleChange, getFieldProperty, isFieldRequired, isFieldReadOnly, navigate]);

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
                        options={costCenters.map(c => ({ value: c.cost_center_name || c.costCenterName || c.id, label: c.cost_center_name || c.costCenterName || c.id }))}
                        placeholder="Select Cost Center..."
                        isReadOnly={isReadOnly || isFieldReadOnly('cost_center')}
                        onCreateNew={() => navigate("/cost-centers/new", { state: { returnUrl: "/delivery-notes/new" } })}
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
                        options={projects.map(p => ({ value: p.project_name || p.name || p.id, label: p.project_name || p.name }))}
                        placeholder="Select Project..."
                        isReadOnly={isReadOnly || isFieldReadOnly('project')}
                        onCreateNew={() => navigate("/create-project", { state: { returnTo: location.pathname } })}
                        createNewText="+ Create a new Project"
                    />
                </div>
            )
        }
    ], [formData.cost_center, formData.project, costCenters, projects, isReadOnly, handleChange, getFieldProperty, isFieldRequired, isFieldReadOnly, navigate]);

    const allStandardDeliveryNoteFields = useMemo(() => [
        ...standardDetailsFields,
        ...standardAccountingFields
    ], [standardDetailsFields, standardAccountingFields]);

    if (typeof registerStandardFields === 'function') {
        registerStandardFields(allStandardDeliveryNoteFields);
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
            <div className="clp-page">

                {/* TOP BAR */}
                <header className="clp-header">
                    <div className="clp-header-left">
                        <button
                            type="button"
                            className="uiverse-back-btn"
                            onClick={() => {
                                sessionStorage.removeItem('dnActiveSection');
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

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                            <div className="clp-title-row">
                                <h1 className="clp-title">
                                    Create {getDoctypeAlias('Delivery Note')}
                                </h1>
                                <span className="clp-status-pill">
                                    <span className="clp-status-dot" />
                                    {docStatus || "Draft / Not Saved"}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="clp-header-actions">
                        <div ref={moreMenuRef} style={{ position: "relative", display: "inline-flex", alignItems: "center" }}>
                            <button
                                type="button"
                                className="clp-btn clp-btn-secondary"
                                onClick={() => setShowMoreMenu((prev) => !prev)}
                                title="More Options"
                                aria-label="More Options / Customize Form"
                                style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: "30px", height: "30px", padding: 0 }}
                            >
                                <MoreVertical size={15} />
                            </button>
                            {showMoreMenu && (
                                <div
                                    style={{
                                        position: "absolute",
                                        top: "calc(100% + 6px)",
                                        right: 0,
                                        minWidth: "170px",
                                        background: "var(--clp-card-bg, #ffffff)",
                                        border: "1px solid var(--clp-border, #e2e8f0)",
                                        borderRadius: "8px",
                                        boxShadow: "0 10px 25px rgba(15, 23, 42, 0.12)",
                                        padding: "4px",
                                        zIndex: 1200
                                    }}
                                >
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setShowMoreMenu(false);
                                            handleOpenCustomize();
                                        }}
                                        style={{
                                            width: "100%",
                                            display: "flex",
                                            alignItems: "center",
                                            gap: "8px",
                                            padding: "8px 10px",
                                            border: "none",
                                            background: "transparent",
                                            borderRadius: "6px",
                                            fontSize: "12.5px",
                                            fontWeight: 500,
                                            color: "var(--clp-text-primary, #0f172a)",
                                            cursor: "pointer",
                                            textAlign: "left"
                                        }}
                                        onMouseEnter={(e) => { e.currentTarget.style.background = "var(--clp-card-hover, #f8fafc)"; }}
                                        onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
                                    >
                                        <Settings size={14} /> Customize Form
                                    </button>
                                </div>
                            )}
                        </div>
                        {(!docStatus || docStatus === "Draft") && (
                            <button
                                type="button"
                                className="clp-btn clp-btn-ghost"
                                onClick={() => {
                                    sessionStorage.removeItem('dnActiveSection');
                                    sessionStorage.removeItem('dnCreateFormData');
                                    sessionStorage.removeItem('dnCreateItemsData');
                                    sessionStorage.removeItem('dnCreateSalesTaxesData');
                                    navigate('/delivery-notes');
                                }}
                            >
                                Cancel
                            </button>
                        )}

                        {docStatus === "Draft" && (!isSaved || isDirty) && (
                            <button type="button" className="primary-btn-3d clp-save-btn-compact" onClick={handleSubmit}>
                                <div className="button-outer">
                                    <div className="button-inner">
                                        <span>
                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}>
                                                <polyline points="20 6 9 17 4 12" />
                                            </svg>
                                            <span className="save-text-desktop">Save Delivery Note</span>
                                            <span className="save-text-mobile">Save</span>
                                        </span>
                                    </div>
                                </div>
                            </button>
                        )}

                        {docStatus === "Draft" && isSaved && !isDirty && (
                            <button type="button" className="primary-btn-3d clp-save-btn-compact" onClick={handleSubmitDocument}>
                                <div className="button-outer">
                                    <div className="button-inner">
                                        <span>
                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}>
                                                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                                                <polyline points="22 4 12 14.01 9 11.01" />
                                            </svg>
                                            Submit
                                        </span>
                                    </div>
                                </div>
                            </button>
                        )}

                        {(docStatus === "Submitted" || docStatus === "Cancelled") && (
                            <div style={{ position: "relative" }}>
                                <button
                                    type="button"
                                    className="clp-btn clp-btn-primary"
                                    style={{ display: "flex", alignItems: "center", gap: "4px" }}
                                    onClick={() => setIsCreateDropdownOpen(!isCreateDropdownOpen)}
                                    onBlur={() => setTimeout(() => setIsCreateDropdownOpen(false), 200)}
                                >
                                    Create
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}>
                                        <polyline points="6 9 12 15 18 9" />
                                    </svg>
                                </button>
                                {isCreateDropdownOpen && (
                                    <div style={{
                                        position: "absolute", top: "100%", left: 0, marginTop: "4px",
                                        background: "#ffffff", border: "1px solid #cbd5e1", borderRadius: "8px",
                                        boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)", zIndex: 50, minWidth: "160px"
                                    }}>
                                        <div
                                            style={{ padding: "10px 16px", cursor: "pointer", fontSize: "14px", color: "#334155" }}
                                            onMouseEnter={(e) => { e.currentTarget.style.background = "#f8fafc"; }}
                                            onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
                                            onMouseDown={() => {
                                                const returnItems = items.map(i => ({ ...i, qty: -Math.abs(i.qty || 0), amount: -Math.abs(i.amount || 0) }));
                                                const returnTaxes = sales_taxes.map(t => ({ ...t, amount: -Math.abs(t.amount || 0), total: -Math.abs(t.total || 0) }));
                                                navigate('/delivery-notes/new', { state: { sourceData: { ...formData, items: returnItems, sales_taxes: returnTaxes, sales_team: salesTeam, isFromDeliveryNote: true, is_return: true, return_against: deliveryNoteId || formData.id || '', return_against_series: formData.series || '' } } });
                                            }}
                                        >
                                            Sales Return
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {docStatus === "Submitted" && (
                            <PermissionGuard doctype="Delivery Note" action="cancel">
                                <button type="button" className="so-btn so-btn-primary" style={{ background: "#ef4444" }} onClick={handleCancelDocument}>
                                    Cancel
                                </button>
                            </PermissionGuard>
                        )}

                        {docStatus === "Cancelled" && (
                            <PermissionGuard doctype="Delivery Note" action="amend">
                                <button type="button" className="so-btn so-btn-primary" onClick={handleAmendDocument}>
                                    Amend
                                </button>
                            </PermissionGuard>
                        )}
                    </div>
                </header>

                {/* WORKSPACE */}
                <div className="clp-workspace">
                    <div className="clp-container">
                        <div className="clp-main-content-layout">
                            <div className="clp-form-column">

                                {/* HORIZONTAL TABS */}
                                <div className="clp-stepper-bar">
                                    {STEP_CONFIG.map(step => {
                                        const isActive = activeSection === step.id;
                                        return (
                                            <div
                                                key={step.id}
                                                className={`clp-step-item ${isActive ? "active" : ""}`}
                                                onClick={() => setActiveSection(step.id)}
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
                                <form onSubmit={handleSubmit} id="delivery-note-form" style={{ margin: 0, padding: 0, width: '100%' }}>
                                    <fieldset disabled={isReadOnly} style={{ border: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '14px' }}>

                                        {/* ─── TAB 1: DETAILS ─── */}
                                        <div style={{ display: activeSection === "details" ? "flex" : "none", flexDirection: "column", gap: "14px" }}>
                                            <>
                                                {/* 1. Details */}
                                                <>
                                                    {orderedDetailsSections.map((secMeta) => {
                                                        if (secMeta.isCustom) {
                                                            return renderCustomSection(secMeta.customData);
                                                        }
                                                        if (secMeta.key === 'details') {
                                                            return (
                                                                <div key="details" className="clp-section-card" data-section="details" data-section-key="details" data-section-label="Details" data-section-columns={getSectionProperty("details", { columns: 2 }).columns || 2} style={{ order: getSectionOrder("details", 1) }}>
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
                                                                <div key="accounting_dimensions" className="clp-section-card" data-section="accounting_dimensions" data-section-key="accounting_dimensions" data-section-label="Accounting Dimensions" data-section-columns={getSectionProperty("accounting_dimensions", { columns: 2 }).columns || 2} style={{ order: getSectionOrder("accounting_dimensions", 2) }}>
                                                                    <div id="slot-section-accounting_dimensions" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                                                    <div className="clp-section-header">
                                                                        <div className="clp-section-header-left">
                                                                            <div className="clp-section-number-badge">{sectionNumbers["accounting_dimensions"] || "02"}</div>
                                                                            <div className="clp-section-title-wrap">
                                                                                <h3 className="clp-section-title">{getSectionProperty("accounting_dimensions", { label: "Accounting Dimensions" }).label}</h3>
                                                                                <p className="clp-section-desc">Cost Center and Project tracking</p>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                    <div className="clp-section-body">
                                                                        {renderSectionGrid('accounting_dimensions', standardAccountingFields)}
                                                                    </div>
                                                                </div>
                                                            );
                                                        }
                                                        if (secMeta.key === 'currency_and_price_list') {
                                                            return (
                                                                <div key="currency_and_price_list" className="clp-section-card" data-section="currency_and_price_list" data-section-key="currency_and_price_list" data-section-label="Currency And Price List" data-section-columns={getSectionProperty("currency_and_price_list", { columns: 2 }).columns || 2} style={{ order: getSectionOrder("currency_and_price_list", 3) }}>
                                                                    <div id="slot-section-currency_and_price_list" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                                                    <div className="clp-section-header">
                                                                        <div className="clp-section-header-left">
                                                                            <div className="clp-section-number-badge">{sectionNumbers["currency_and_price_list"] || "03"}</div>
                                                                            <div className="clp-section-title-wrap">
                                                                                <h3 className="clp-section-title">{getSectionProperty("currency_and_price_list", { label: "Currency and Price List" }).label}</h3>
                                                                                <p className="clp-section-desc">Pricing, Currency and Exchange rate settings</p>
                                                                            </div>
                                                                        </div>
                                                                    </div>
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
                                                                                                readOnly={isReadOnly}
                                                                                            />
                                                                                            <div style={{ fontSize: '12px', color: '#6c757d', marginTop: '4px' }}>
                                                                                                1 {formData.currency || '[?]'} = {formData.exchange_rate || 0} {companyCurrency || ''}
                                                                                            </div>
                                                                                        </div>
                                                                                    </CustomFormField>

                                                                                    <CustomFormField fieldname="base_currency" label="Base Currency" section="currency_and_price_list" customization={deliveryNoteCustom} showLabel={false}>
                                                                                        <div className="clp-form-group">
                                                                                            <label className="clp-label">Base Currency</label>
                                                                                            <input
                                                                                                type="text"
                                                                                                className="clp-input bg-gray-50"
                                                                                                name="base_currency"
                                                                                                value={formData.base_currency || ''}
                                                                                                readOnly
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
                                                                                                readOnly={isReadOnly}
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
                                                                                        onCreateNew={() => navigate("/price-lists/new", { state: { returnUrl: "/delivery-notes/new" } })}
                                                                                        createNewText="+ Create a new Price List"
                                                                                    />
                                                                                </div>
                                                                            </CustomFormField>
                                                                        </div>
                                                                    </div>

                                                                    {renderCustomFieldsForSection("currency_and_price_list")}
                                                                </div>
                                                            );
                                                        }
                                                        if (secMeta.key === 'items') {
                                                            return (
                                                                <div key="items" className="clp-section-card" data-section="items" data-section-key="items" data-section-label="Items" data-section-columns={getSectionProperty("items", { columns: 2 }).columns || 2} style={{ order: getSectionOrder("items", 4) }}>
                                                                    <div id="slot-section-items" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                                                    <div className="clp-section-header">
                                                                        <div className="clp-section-header-left">
                                                                            <div className="clp-section-number-badge">{sectionNumbers["items"] || "04"}</div>
                                                                            <div className="clp-section-title-wrap">
                                                                                <h3 className="clp-section-title">{getSectionProperty("items", { label: "Items" }).label}</h3>
                                                                                <p className="clp-section-desc">Delivery items and source warehouse details</p>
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
                                                                    </div>
                                                                </div>
                                                            );
                                                        }
                                                        if (secMeta.key === 'taxes_and_charges') {
                                                            return (
                                                                <div key="taxes_and_charges" className="clp-section-card" data-section="taxes_and_charges" data-section-key="taxes_and_charges" data-section-label="Taxes And Charges" data-section-columns={getSectionProperty("taxes_and_charges", { columns: 1 }).columns || 1} style={{ order: getSectionOrder("taxes_and_charges", 5) }}>
                                                                    <div id="slot-section-taxes_and_charges" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                                                    <div className="clp-section-header">
                                                                        <div className="clp-section-header-left">
                                                                            <div className="clp-section-number-badge">{sectionNumbers["taxes_and_charges"] || "05"}</div>
                                                                            <div className="clp-section-title-wrap">
                                                                                <h3 className="clp-section-title">{getSectionProperty("taxes_and_charges", { label: "Taxes and Charges" }).label}</h3>
                                                                                <p className="clp-section-desc">Tax categories and template calculations</p>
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
                                                                                        onCreateNew={() => navigate("/create-tax-category", { state: { returnUrl: "/delivery-notes/new" } })}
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
                                                                                        onCreateNew={() => navigate("/sales-taxes-templates/new", { state: { returnUrl: "/delivery-notes/new" } })}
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
                                                                                currency={formData.currency || companyCurrency || ""}
                                                                                companyCurrency={companyCurrency || ""}
                                                                                isReadOnly={isReadOnly}
                                                                            />
                                                                        </CustomFormField>

                                                                        <div className="so-totals-grid-split">
                                                                            <div></div>
                                                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                                                                <div className="so-totals-split-pair">
                                                                                    <div className="so-totals-split-label">Total Taxes and Charges ({(formData?.currency || companyCurrency || '')})</div>
                                                                                    <div className="so-totals-split-value">
                                                                                        <input className="so-totals-field-input" value={`${(formData?.currency || companyCurrency || '')} ${(parseFloat(formData.total_taxes) || 0).toFixed(2)}`} readOnly />
                                                                                    </div>
                                                                                </div>
                                                                                <div className="so-totals-split-pair">
                                                                                    <div className="so-totals-split-label" style={{ fontWeight: '700', color: 'var(--clp-text-primary)' }}>Grand Total ({(formData?.currency || companyCurrency || '')})</div>
                                                                                    <div className="so-totals-split-value">
                                                                                        <input className="so-totals-field-input bold" value={`${(formData?.currency || companyCurrency || '')} ${(parseFloat(formData.grand_total) || 0).toFixed(2)}`} readOnly />
                                                                                    </div>
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                    </div>

                                                                    {renderCustomFieldsForSection("taxes_and_charges")}
                                                                </div>
                                                            );
                                                        }
                                                        if (secMeta.key === 'additional_discount') {
                                                            return (
                                                                <div key="additional_discount" className="clp-section-card" data-section="additional_discount" data-section-key="additional_discount" data-section-label="Additional Discount" data-section-columns={getSectionProperty("additional_discount", { columns: 2 }).columns || 2} style={{ order: getSectionOrder("additional_discount", 6) }}>
                                                                    <div id="slot-section-additional_discount" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                                                    <div className="clp-section-header">
                                                                        <div className="clp-section-header-left">
                                                                            <div className="clp-section-number-badge">{sectionNumbers["additional_discount"] || "06"}</div>
                                                                            <div className="clp-section-title-wrap">
                                                                                <h3 className="clp-section-title">{getSectionProperty("additional_discount", { label: "Additional Discount" }).label}</h3>
                                                                                <p className="clp-section-desc">Discounts applied on net total or grand total</p>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                    <div className="clp-section-body">
                                                                        <div className="clp-grid-2">
                                                                            <CustomFormField fieldname="additional_discount_on" label="Apply Additional Discount On" section="additional_discount" customization={deliveryNoteCustom} showLabel={false}>
                                                                                <div className="clp-form-group">
                                                                                    <label className="clp-label">Apply Additional Discount On</label>
                                                                                    <select className="clp-select" name="additional_discount_on" value={formData.additional_discount_on} onChange={handleChange} disabled={isReadOnly}>
                                                                                        <option value="Net Total">Net Total</option>
                                                                                        <option value="Grand Total">Grand Total</option>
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
                                                                                        value={formData.additional_discount_percent}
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
                                                                                    <label className="clp-label">Additional Discount Amount ({(formData?.currency || companyCurrency || '')})</label>
                                                                                    <input
                                                                                        type="number"
                                                                                        step="any"
                                                                                        className="clp-input"
                                                                                        style={{ textAlign: 'right' }}
                                                                                        name="additional_discount_amount"
                                                                                        value={formData.additional_discount_amount}
                                                                                        onChange={(e) => {
                                                                                            setFormData(prev => ({
                                                                                                ...prev,
                                                                                                additional_discount_amount: parseFloat(e.target.value) || 0,
                                                                                                additional_discount_percent: 0
                                                                                            }));
                                                                                        }}
                                                                                        disabled={isReadOnly}
                                                                                    />
                                                                                </div>
                                                                            </CustomFormField>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            );
                                                        }
                                                        return null;
                                                    })}
                                                </>
                                            </>
                                        </div>

                                        {/* ─── TAB 2: ADDRESS & CONTACT ─── */}
                                        <div style={{ display: activeSection === "Address & Contact" ? "flex" : "none", flexDirection: "column", gap: "14px" }}>
                                            <div className="clp-section-card" data-section="address_and_contact" data-section-key="address_and_contact" data-section-label="Address & Contact" data-section-columns={getSectionProperty("address_and_contact", { columns: 1 }).columns || 1} style={{ order: getSectionOrder("address_and_contact", 7) }}><div id="slot-section-address_and_contact" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                                <div className="clp-section-header">
                                                    <div className="clp-section-header-left">
                                                        <div className="clp-section-number-badge">01</div>
                                                        <div className="clp-section-title-wrap">
                                                            <h3 className="clp-section-title">Address &amp; Contact</h3>
                                                            <p className="clp-section-desc">Billing, Shipping, and Dispatch addresses</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="clp-section-body">
                                                    <CustomFormField fieldname="customer_address" label="Address & Contact Details" section="address_and_contact" customization={deliveryNoteCustom} showLabel={false}>
                                                        <GlobalAddressSection addresses={addresses} setAddresses={setAddresses} />
                                                    </CustomFormField>
                                                    {renderCustomFieldsForSection("address_and_contact")}
                                                </div>
                                            </div>
                                        </div>

                                        {/* ─── TAB 3: TERMS ─── */}
                                        <div style={{ display: activeSection === "terms" ? "flex" : "none", flexDirection: "column", gap: "14px" }}>
                                            <div className="clp-section-card" data-section="terms" data-section-key="terms" data-section-label="Terms & Conditions" data-section-columns={getSectionProperty("terms", { columns: 1 }).columns || 1} style={{ order: getSectionOrder("terms", 8) }}><div id="slot-section-terms" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                                <div className="clp-section-header">
                                                    <div className="clp-section-header-left">
                                                        <div className="clp-section-number-badge">01</div>
                                                        <div className="clp-section-title-wrap">
                                                            <h3 className="clp-section-title">Terms &amp; Conditions</h3>
                                                            <p className="clp-section-desc">Contractual terms and delivery conditions</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="clp-section-body">
                                                    <CustomFormField fieldname="tc_name" label="Terms and Conditions" section="terms" customization={deliveryNoteCustom} showLabel={false}>
                                                        <TermsandCondition
                                                            tcName={formData.tc_name}
                                                            onTcNameChange={(val) => handleChange({ target: { name: 'tc_name', value: val } })}
                                                            tcDetails={tcDetails}
                                                            onTcDetailsChange={setTcDetails}
                                                            termsList={termsList}
                                                            isReadOnly={isReadOnly}
                                                        />
                                                    </CustomFormField>
                                                    {renderCustomFieldsForSection("terms")}
                                                </div>
                                            </div>
                                        </div>

                                        {/* ─── TAB 4: MORE INFO ─── */}
                                        <div style={{ display: activeSection === "More Info" ? "flex" : "none", flexDirection: "column", gap: "14px" }}>
                                            <div className="clp-section-card" data-section="sales_team" data-section-key="sales_team" data-section-label="Sales Team" data-section-columns={getSectionProperty("sales_team", { columns: 1 }).columns || 1} style={{ order: getSectionOrder("sales_team", 9) }}><div id="slot-section-sales_team" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                                <div className="clp-section-header">
                                                    <div className="clp-section-header-left">
                                                        <div className="clp-section-number-badge">01</div>
                                                        <div className="clp-section-title-wrap">
                                                            <h3 className="clp-section-title">Sales Team</h3>
                                                            <p className="clp-section-desc">Sales person contribution and commission details</p>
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
                                                            netTotal={formData.net_total || 0}
                                                        />
                                                    </CustomFormField>
                                                    {renderCustomFieldsForSection("sales_team")}
                                                </div>
                                            </div>
                                            {(getCustomSections?.() || [])
                                                .filter((sec) => doesSectionBelongToTab ? doesSectionBelongToTab(sec, "More Info", { defaultTabId: "details" }) : false)
                                                .map(renderCustomSection)}
                                        </div>

                                        {STEP_CONFIG
                                            .filter((step) => !BASE_STEP_CONFIG.some((b) => b.id === step.id))
                                            .map((customTab) => (
                                                <div key={customTab.id} style={{ display: activeSection === customTab.id ? "flex" : "none", flexDirection: "column", gap: "14px" }}>
                                                    {(getCustomSections?.() || [])
                                                        .filter((sec) => doesSectionBelongToTab ? doesSectionBelongToTab(sec, customTab.id, { defaultTabId: "details" }) : false)
                                                        .map(renderCustomSection)}
                                                </div>
                                            ))}

                                        {/* NAVIGATION BUTTONS */}
                                        {renderNavButtons()}


                                        <CustomizeFormModal
                                            isOpen={showCustomizeModal}
                                            onClose={() => setShowCustomizeModal(false)}
                                            doctype="Delivery Note"
                                            customization={deliveryNoteCustom}
                                            defaultSections={discoveredSections}
                                            onSave={() => {
                                                if (typeof deliveryNoteCustom?.refetchCustomFields === "function") {
                                                    deliveryNoteCustom.refetchCustomFields();
                                                }
                                            }}
                                        />
                                    </fieldset>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default CreateDeliveryNote;