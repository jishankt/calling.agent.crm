/* eslint-disable no-unused-vars, react-hooks/exhaustive-deps, no-undef */
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef } from "react";
import {
    Link as LinkIcon, Plus, ChevronDown, ChevronRight, Settings, Check, MoreVertical,
    Copy, DollarSign, Calendar, User, TrendingUp, Sparkles, Phone, Mail, Edit3, Trash2,
    FileText, Package, MapPin, Info, ShoppingCart
} from "lucide-react";
import "../../styles/clp-theme.css";
import ToggleSwitch from "../common/ToggleSwitch";
import { listTransactionTerritories, mergeSavedTerritory } from "../../services/territoryService";
import ConnectionsSection from "../common/ConnectionsSection";
import { useNavigate, useLocation, useParams } from "react-router-dom";
import ItemTable from "../item/ItemTable";
import PurchaseTaxTable, { fetchAndApplyTaxTemplate } from "../purchaseOrder/PurchaseTaxTable";
import GlobalAddressSection from "../common/GlobalAddressSection";
import CustomerModal from "../customer/CustomerModal";
import SupplierModal from "../supplier/SupplierModal";
import PaymentScheduleTable from "../payment/PaymentScheduleTable";
import AddToDoModal from '../lead/AddToDoModal';
import ShareModal from "../lead/ShareModal";
import RecordSidebar from "../common/RecordSidebar";
import AddressModal from "../addressList/AddressModal";
import CostCenterForm from "../CostCenter/CostCenterForm";
import ModeOfPaymentDetail from "../modeOfPayment/ModeOfPaymentDetails";
import TermsandCondition from "../Terms/TermsandCondition";
import SalesPersonTable from "../salesperson/SalesPersonTable";
import SearchableSelect from "../common/SearchableSelect";
import { useCompanyCurrency } from "../../hooks/useCompanyCurrency";
import { getExchangeRate } from "../../services/exchangeRateService";
import { API_BASE_URL } from "../../config";
import CustomizeFormModal from "../CustomizeFormModal";
import CustomFormField from "../common/CustomFormField";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";
import DynamicCustomField from "../common/DynamicCustomField";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import { toSnake } from "../../utils/metaEngine";
import PermissionGuard from "../PermissionGuard";

const DetailsSupplierQuotation = () => {
    const { id } = useParams();
    const [isReadOnly, setIsReadOnly] = useState(false);
    const [activeSection, setActiveSection] = useState("details");

    const navigate = useNavigate();
    const location = useLocation();
    const companyCurrency = useCompanyCurrency();
    React.useEffect(() => {
        sessionStorage.setItem('sqActiveSection', activeSection);
    }, [activeSection]);
    const hasPrefilledAddresses = useRef(false);

    const [isItemModalOpen, setIsItemModalOpen] = useState(false);
    const [selectedItemIndex, setSelectedItemIndex] = useState(null);
    const [isPrintSettingsOpen, setIsPrintSettingsOpen] = useState(true);
    const [isConnectionsOpen, setIsConnectionsOpen] = useState(true);
    const [purchaseOrderCount, setPurchaseOrderCount] = useState(0);
    const [supplierCount, setSupplierCount] = useState(0);

    useEffect(() => {
        if (!id) return;
        const fetchSQConnections = async () => {
            try {
                const token = localStorage.getItem("access_token") || localStorage.getItem("token");
                const headers = token ? { Authorization: `Bearer ${token}` } : {};
                const res = await fetch(`${API_BASE_URL}/purchase-orders/`, { headers });
                if (res.ok) {
                    const data = await res.json();
                    const poList = Array.isArray(data) ? data : (data.data || []);
                    const linked = poList.filter(po =>
                        po.tags &&
                        po.tags.includes(`Supplier Quotation:${id}`) &&
                        (po.status === "Submitted" || po.doc_status === "Submitted")
                    );
                    setPurchaseOrderCount(linked.length);
                }
            } catch (err) {
                console.error("Error fetching Supplier Quotation connections:", err);
            }
        };
        fetchSQConnections();
    }, [id]);

    const isReturningFromSubpage = Boolean(
        sessionStorage.getItem('sqDetailDocId') === String(id) && (
            sessionStorage.getItem('itemTableCreatedItem') ||
            sessionStorage.getItem('newlyCreatedCostCenter') ||
            sessionStorage.getItem('newlyCreatedTaxCategory') ||
            sessionStorage.getItem('newlyCreatedSalesTaxesTemplate') ||
            sessionStorage.getItem('newlyCreatedPurchaseTaxesTemplate') ||
            sessionStorage.getItem('newlyCreatedProject') ||
            sessionStorage.getItem('newlyCreatedPriceList') ||
            sessionStorage.getItem('newlyCreatedPaymentTermsTemplate') ||
            sessionStorage.getItem('newlyCreatedSupplier') ||
            sessionStorage.getItem('newlyCreatedTerms') ||
            (location.state && (
                location.state.newCostCenter ||
                location.state.newCostCenterValue ||
                location.state.newTaxCategory ||
                location.state.newTaxCategoryValue ||
                location.state.newSalesTaxesTemplate ||
                location.state.newProject ||
                location.state.newPriceList ||
                location.state.newPaymentTermsTemplate ||
                location.state.newSupplierValue
            ))
        )
    );
    const isReturningRef = useRef(isReturningFromSubpage);

    const [formData, setFormData] = useState(() => {
        const hasPrefill = location.state?.sqPrefillData || sessionStorage.getItem('sqPrefillData');
        const saved = isReturningFromSubpage ? sessionStorage.getItem('sqFormData') : null;
        if (!isReturningFromSubpage) {
            sessionStorage.removeItem('sqFormData');
        }
        if (saved && !hasPrefill) {
            try { return JSON.parse(saved); } catch (e) { console.error(e); }
        }
        return {
            supplier: "", valid_till: "", quotation_number: "", date: new Date().toISOString().split("T")[0],
            company: "", amended_from: "", sales_partner: "", commission_rate: 0, total_commission: 0, mode_of_payment: "",
            letter_head: "", group_same_items: false, exchange_rate: 1.0, base_currency: "", base_amount: 0,
            custom_fields: {}
        };
    });

    const sqCustom = useDocTypeCustomization("SupplierQuotation", {
        form: formData,
        setForm: setFormData,
        custom_fields: formData?.custom_fields
    });
    const { validateForm: validateSqForm } = sqCustom;

    const [showCustomizeModal, setShowCustomizeModal] = useState(false);
    const [discoveredSections, setDiscoveredSections] = useState([]);

    const handleOpenCustomize = () => {
        const formEl = document.getElementById('supplier-quotation-form') || document.querySelector('.so-main') || document.body;
        if (formEl) {
            const discovered = discoverFormLayoutFromDOM(formEl);
            if (discovered && discovered.length > 0) {
                setDiscoveredSections(discovered);
            }
        }
        setShowCustomizeModal(true);
    };

    const renderCustomFieldsForSection = (secKeyOrLabel) => {
        let fields = [];
        if (sqCustom && typeof sqCustom.getSectionCustomFields === 'function') {
            fields = sqCustom.getSectionCustomFields(secKeyOrLabel);
        }
        if ((!fields || fields.length === 0) && sqCustom?.customFields && sqCustom.customFields.length > 0) {
            const targetNorm = String(secKeyOrLabel || '').toLowerCase().replace(/[^a-z0-9]/g, '');
            fields = sqCustom.customFields.filter(f => {
                const fSecNorm = String(f.section || '').toLowerCase().replace(/[^a-z0-9]/g, '');
                return fSecNorm === targetNorm || fSecNorm.includes(targetNorm) || targetNorm.includes(fSecNorm) ||
                    (targetNorm.includes('general') && (fSecNorm === '' || fSecNorm === 'default'));
            });
        }
        if (!fields || fields.length === 0) return null;
        return fields.map(f => {
            const fn = f.fieldname;
            if (sqCustom?.isFieldHidden?.(fn)) return null;
            return (
                <CustomFormField
                    key={fn}
                    fieldname={fn}
                    section={secKeyOrLabel}
                    customization={sqCustom}
                    label={f.label}
                    required={f.reqd || f.required}
                    readOnly={f.read_only || isReadOnly}
                    wrapperClassName="so-fg"
                    showLabel={false}
                >
                    <DynamicCustomField
                        field={f}
                        value={formData.custom_fields?.[fn] !== undefined ? formData.custom_fields[fn] : (formData[fn] !== undefined ? formData[fn] : '')}
                        onChange={(val) => {
                            setFormData(prev => ({
                                ...prev,
                                [fn]: val,
                                custom_fields: { ...(prev.custom_fields || {}), [fn]: val }
                            }));
                        }}
                        disabled={isReadOnly}
                    />
                </CustomFormField>
            );
        });
    };

    const getCustomSections = () => {
        if (!sqCustom?.sections || sqCustom.sections.length === 0) return [];
        const STANDARD_KEYS = new Set([
            'basic_information', 'accounting_dimensions', 'currency_and_price_list',
            'items', 'taxes_and_charges', 'additional_discount', 'totals',
            'address_and_contact', 'terms', 'printing_settings', 'additional_info'
        ]);
        return sqCustom.sections.filter(s => {
            const k = toSnake(s.key || s.id || s.label || '');
            return !STANDARD_KEYS.has(k);
        });
    };

    const renderCustomSection = (sec) => {
        if (!sec || sec.hidden || sqCustom?.isSectionHidden?.(sec.key)) return null;
        const customFieldsContent = renderCustomFieldsForSection(sec.key);
        if (!customFieldsContent) return null;
        return (
            <section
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
                        <div className="clp-section-number-badge">+</div>
                        <div className="clp-section-title-wrap">
                            <h2 className="clp-section-title">
                                {sec.label || 'Custom Section'}
                                {sec.mandatory && <span className="clp-required-star"> *</span>}
                            </h2>
                        </div>
                    </div>
                </div>
                <div className="clp-section-body">
                    <div className="clp-grid-2">
                        {customFieldsContent}
                    </div>
                </div>
            </section>
        );
    };

    const [items, setItems] = useState(() => {
        let savedItems = null;
        const isExistingRecord = !window.location.pathname.endsWith('/new');
        const hasPrefill = location.state?.sqPrefillData || sessionStorage.getItem('sqPrefillData');
        const saved = sessionStorage.getItem('soItemsData');
        if (saved && !hasPrefill && !isExistingRecord) {
            try {
                savedItems = JSON.parse(saved);
            } catch (e) { /* ignore */ }
        }
        if (!savedItems) {
            savedItems = [{ id: Date.now(), item_code: "", item_name: "", qty: 0, rate: 0, amount: 0, tax: 0, discount: 0, total: 0 }];
        }

        const createdItemStr = sessionStorage.getItem('itemTableCreatedItem');
        const rowIndexStr = sessionStorage.getItem('itemTableRowIndex');
        if (createdItemStr && rowIndexStr !== null) {
            try {
                const createdItem = JSON.parse(createdItemStr);
                const rowIndex = parseInt(rowIndexStr, 10);
                if (savedItems[rowIndex]) {
                    savedItems[rowIndex] = {
                        ...savedItems[rowIndex],
                        item_code: createdItem.item_code || createdItem.name || createdItem.id,
                        item_name: createdItem.item_name || createdItem.name || "",
                        description: createdItem.description || createdItem.item_name || createdItem.name || "",
                        uom: createdItem.stock_uom_id || createdItem.uom || "Nos",
                        rate: createdItem.selling_price || 0
                    };
                    savedItems[rowIndex].amount = (parseFloat(savedItems[rowIndex].qty) || 0) * (parseFloat(savedItems[rowIndex].rate) || 0);
                }
            } catch (e) { /* ignore */ }
            sessionStorage.removeItem('itemTableCreatedItem');
            sessionStorage.removeItem('itemTableRowIndex');
        }

        return savedItems;
    });
    const [taxes, setTaxes] = useState(() => {
        const isExistingRecord = !window.location.pathname.endsWith('/new');
        const hasPrefill = location.state?.sqPrefillData || sessionStorage.getItem('sqPrefillData');
        const saved = sessionStorage.getItem('sqTaxesData');
        return (saved && !hasPrefill && !isExistingRecord) ? JSON.parse(saved) : [{ id: Date.now(), type: "", account_head: "", tax_rate: 0, amount: 0, total: 0 }];
    });
    const [payment_schedule, setPaymentSchedule] = useState(() => {
        const hasPrefill = location.state?.sqPrefillData || sessionStorage.getItem('sqPrefillData');
        const saved = sessionStorage.getItem('soPaymentScheduleData');
        return (saved && !hasPrefill) ? JSON.parse(saved) : [];
    });
    const [tcDetails, setTcDetails] = useState("");
    const [justSavedOrder, setJustSavedOrder] = useState(false);
    const justSaved = useRef(false);
    const projectRef = useRef(null);

    const [suppliers, setSuppliers] = useState([]);
    const [showSupplierModal, setShowSupplierModal] = useState(false);
    const [seriesOptions, setSeriesOptions] = useState([]);
    const [currencies, setCurrencies] = useState([]);
    const [priceLists, setPriceLists] = useState([]);
    const [paymentModes, setPaymentModes] = useState([]);
    const [taxCategories, setTaxCategories] = useState([]);
    const [purchaseTaxesTemplates, setTaxesTemplates] = useState([]);
    const [availableItems, setAvailableItems] = useState([]);
    const [accounts, setAccounts] = useState([]);
    const [costCenters, setCostCenters] = useState([]);

    const [projects, setProjects] = useState([]);
    const [paymentTermTemplates, setPaymentTermTemplates] = useState([]);
    const [paymentTermsList, setPaymentTermsList] = useState([]);
    const [termsList, setTermsList] = useState([]);
    const [letterHeads, setLetterHeads] = useState([]);

    const [isSaved, setIsSaved] = useState(false);
    const [isDirty, setIsDirty] = useState(false);
    const [orderId, setOrderId] = useState(null);
    const [docStatus, setDocStatus] = useState('Draft');
    const isReadOnly_status = docStatus === "Submitted" || docStatus === "Cancelled";

    const fetchExchangeRate = async (selectedCurrency) => {
        if (!companyCurrency) return;
        let baseCompanyCurrency = companyCurrency.trim().substring(0, 3);
        let targetCode = selectedCurrency ? selectedCurrency.trim().substring(0, 3) : "";

        if (!targetCode || targetCode === baseCompanyCurrency) {
            setFormData(prev => ({ ...prev, exchange_rate: 1, base_currency: baseCompanyCurrency }));
            return;
        }

        try {
            const data = await getExchangeRate(baseCompanyCurrency, targetCode);
            if (data.rate) {
                setFormData(prev => ({ ...prev, exchange_rate: data.rate, base_currency: data.to_currency }));
            }
        } catch (error) {
            console.error("Error fetching exchange rate:", error);
        }
    };

    useEffect(() => {
        if (formData.currency && companyCurrency && !formData.base_currency) {
            fetchExchangeRate(formData.currency);
        }
    }, [formData.currency, companyCurrency, formData.base_currency]);

    const [assignedTo, setAssignedTo] = useState("");
    const [assignedToName, setAssignedToName] = useState("");
    const [ownerOptions, setOwnerOptions] = useState([]);
    const [showAddToDoModal, setShowAddToDoModal] = useState(false);
    const [isCreateDropdownOpen, setIsCreateDropdownOpen] = useState(false);
    const [isSeriesDropdownOpen, setIsSeriesDropdownOpen] = useState(false);
    const [seriesSearchTerm, setSeriesSearchTerm] = useState("");
    const [ownerAdvSearchTerm, setOwnerAdvSearchTerm] = useState("");
    const [pendingAttachments, setPendingAttachments] = useState([]);
    const [sidebarRefresh, setSidebarRefresh] = useState(0);
    const [showCostCenterModal, setShowCostCenterModal] = useState(false);
    const [showModeOfPaymentModal, setShowModeOfPaymentModal] = useState(false);

    const [tags, setTags] = useState([]);
    const [tagInput, setTagInput] = useState("");
    const [isTagInputOpen, setIsTagInputOpen] = useState(false);

    const [shareEmails, setShareEmails] = useState([]);
    const [shareInput, setShareInput] = useState("");
    const [isShareInputOpen, setIsShareInputOpen] = useState(false);

    const currentCurrency = formData.currency || companyCurrency || '';

    const handleAddTag = () => {
        const trimmed = tagInput.trim();
        if (trimmed && !tags.includes(trimmed)) {
            setTags(prev => [...prev, trimmed]);
        }
        setTagInput("");
        setIsTagInputOpen(false);
    };

    const handleRemoveTag = (tagToRemove) => {
        setTags(prev => prev.filter(t => t !== tagToRemove));
    };

    const handleAddShare = () => {
        const trimmed = shareInput.trim();
        if (trimmed && !shareEmails.includes(trimmed)) {
            setShareEmails(prev => [...prev, trimmed]);
        }
        setShareInput("");
        setIsShareInputOpen(false);
    };

    const handleRemoveShare = (emailToRemove) => {
        setShareEmails(prev => prev.filter(e => e !== emailToRemove));
    };

    const handlePendingFileUpload = (event) => {
        const files = event.target.files;
        if (files && files.length > 0) {
            setPendingAttachments(prev => [...prev, ...Array.from(files)]);
        }
    };

    const removePendingAttachment = (indexToRemove) => {
        setPendingAttachments(prev => prev.filter((_, index) => index !== indexToRemove));
    };







    // ---------- Addresses ----------
    const [addresses, setAddresses] = useState([]);
    const [addressSearchQuery, setAddressSearchQuery] = useState('');
    const [showAddressDropdown, setShowAddressDropdown] = useState(false);
    const [addressOptions, setAddressOptions] = useState([]);
    const [addressLoading, setAddressLoading] = useState(false);
    const [showAddressModal, setShowAddressModal] = useState(false);
    const [prefillQuotationId, setPrefillQuotationId] = useState(null);
    const [prefillPartyId, setPrefillPartyId] = useState(null);

    // Auto-fetch addresses when customer is selected or prefilled
    useEffect(() => {
        if (formData.supplier || prefillQuotationId) {
            const fetchLinkedAddresses = async () => {
                try {
                    const token = localStorage.getItem("access_token") || localStorage.getItem("token");

                    // Try to resolve the supplier ID from the local suppliers list
                    const selectedSupplierObj = suppliers.find(s => (s.supplier_name || s.name || s.id) === formData.supplier);
                    const supplierIdToFetch = selectedSupplierObj ? selectedSupplierObj.id : formData.supplier;

                    if (supplierIdToFetch) {
                        let mapped = [];
                        try {
                            const res = await fetch(`${API_BASE_URL}/suppliers/${supplierIdToFetch}`, {
                                headers: { Authorization: `Bearer ${token}` }
                            });
                            if (res.ok) {
                                const supplierData = await res.json();
                                const suppAddrs = supplierData.addresses || [];
                                mapped = suppAddrs.map(a => ({
                                    id: a.id,
                                    address_id: a.id,
                                    supplier_id: a.supplier_id,
                                    is_supplier_address: true,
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
                            }
                        } catch (err) {
                            console.error("Error fetching supplier details:", err);
                        }

                        let customerLinkedAddrs = [];
                        try {
                            const addrRes = await fetch(`${API_BASE_URL}/addresses?limit=500`, { headers: { Authorization: `Bearer ${token}` } });
                            if (addrRes.ok) {
                                const addrData = await addrRes.json();
                                const allAddrs = Array.isArray(addrData) ? addrData : (addrData.data || []);

                                // Find addresses linked to the selected Supplier
                                customerLinkedAddrs = allAddrs.filter(a => a.links && a.links.some(l =>
                                    (l.link_doctype === 'Supplier' || l.link_doctype === 'Lead') &&
                                    (String(l.link_name) === String(supplierIdToFetch) || String(l.link_name) === String(formData.supplier))
                                ));
                            }
                        } catch (err) {
                            console.error("Error fetching global addresses:", err);
                        }

                        setAddresses(prev => {
                            const merged = [...prev];

                            // Merge mapped (SupplierAddresses)
                            mapped.forEach(la => {
                                if (!merged.find(pa => pa.id === la.id || pa.address_title === la.address_title)) {
                                    merged.push(la);
                                }
                            });

                            // Merge addresses linked to the Supplier from Address table
                            customerLinkedAddrs.forEach(cAddr => {
                                if (!merged.find(c => c.id === cAddr.id || c.address_title === cAddr.address_title)) {
                                    merged.push({
                                        id: cAddr.id,
                                        address_id: cAddr.id,
                                        address_title: cAddr.address_title || '',
                                        address_type: cAddr.address_type || 'Billing',
                                        city: cAddr.city || '',
                                        state: cAddr.state || '',
                                        country: cAddr.country || 'India',
                                        address_line1: cAddr.address_line1 || cAddr.street || cAddr.building_name || '',
                                        address_line2: cAddr.address_line2 || cAddr.area || '',
                                        is_primary_address: cAddr.is_primary_address || false,
                                        is_shipping_address: cAddr.is_shipping_address || false,
                                        is_billing_address: cAddr.is_billing_address || false,
                                        postal_code: cAddr.postal_code || '',
                                    });
                                }
                            });

                            return merged;
                        });
                    }
                } catch (err) {
                    console.error("Error fetching linked addresses:", err);
                }
            };
            fetchLinkedAddresses();
        }
    }, [formData.supplier, prefillQuotationId, suppliers, prefillPartyId]);

    // Automatically set the primary address in the form data
    useEffect(() => {
        if (addresses.length > 0 && !isReadOnly) {
            const primary = addresses.find(a => a.is_primary_address) || addresses[0];
            if (primary && primary.address_title !== formData.supplier_address) {
                setFormData(prev => ({ ...prev, supplier_address: primary.address_title || primary.id }));
            }
        }
    }, [addresses, isReadOnly]);

    const fetchAddresses = async () => {
        setAddressLoading(true);
        try {
            const token = localStorage.getItem('access_token');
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
        navigate("/addresses/new", { state: { returnUrl: location.pathname, returnTo: location.pathname } });
    };
    const [customerContacts, setCustomerContacts] = useState([]);
    const [isAddressLoading, setIsAddressLoading] = useState(false);
    const [territories, setTerritories] = useState([]);

    // Fetch all required data on component mount

    // SessionStorage Persistence & Return State Handling
    useEffect(() => {
        if (id) sessionStorage.setItem('sqDetailDocId', String(id));
        sessionStorage.setItem('sqFormData', JSON.stringify(formData));
        sessionStorage.setItem('soItemsData', JSON.stringify(items));
        sessionStorage.setItem('sqTaxesData', JSON.stringify(taxes));
        sessionStorage.setItem('soPaymentScheduleData', JSON.stringify(payment_schedule));
    }, [id, formData, items, taxes, payment_schedule]);

    useEffect(() => {
        let updated = false;
        const nextState = location.state ? { ...location.state } : {};

        const newSupplier = nextState.newSupplierValue || sessionStorage.getItem('newlyCreatedSupplier');
        if (newSupplier) {
            setFormData(prev => ({ ...prev, supplier: newSupplier }));
            setSuppliers(prev => prev.some(s => (s.supplier_name || s.name) === newSupplier) ? prev : [...prev, { supplier_name: newSupplier, name: newSupplier }]);
            delete nextState.newSupplierValue;
            sessionStorage.removeItem('newlyCreatedSupplier');
            updated = true;
        }

        const newCostCenter = nextState.newCostCenter || nextState.newCostCenterValue || sessionStorage.getItem('newlyCreatedCostCenter');
        if (newCostCenter) {
            setFormData(prev => ({ ...prev, cost_center: newCostCenter }));
            setCostCenters(prev => prev.some(c => (c.cost_center_name || c.name) === newCostCenter) ? prev : [...prev, { cost_center_name: newCostCenter, name: newCostCenter }]);
            delete nextState.newCostCenter;
            delete nextState.newCostCenterValue;
            sessionStorage.removeItem('newlyCreatedCostCenter');
            updated = true;
        }
        if (nextState.newModeOfPayment) {
            setFormData(prev => ({ ...prev, mode_of_payment: nextState.newModeOfPayment }));
            delete nextState.newModeOfPayment;
            updated = true;
        }

        // Check location.state first, then fallback to sessionStorage
        const newTaxCat = nextState.newTaxCategory || nextState.newTaxCategoryValue || sessionStorage.getItem('newlyCreatedTaxCategory');
        if (newTaxCat) {
            setFormData(prev => ({ ...prev, tax_category: newTaxCat }));
            setTaxCategories(prev => prev.some(t => (t.title || t.name) === newTaxCat) ? prev : [...prev, { title: newTaxCat, name: newTaxCat }]);
            delete nextState.newTaxCategory;
            delete nextState.newTaxCategoryValue;
            sessionStorage.removeItem('newlyCreatedTaxCategory');
            updated = true;
        }

        const newSalesTaxTpl = nextState.newSalesTaxesTemplate
            || sessionStorage.getItem('newlyCreatedSalesTaxesTemplate')
            || sessionStorage.getItem('newlyCreatedPurchaseTaxesTemplate');
        if (newSalesTaxTpl) {
            setFormData(prev => ({ ...prev, taxes_template: newSalesTaxTpl, purchase_taxes_and_charges_template: newSalesTaxTpl }));
            delete nextState.newSalesTaxesTemplate;
            sessionStorage.removeItem('newlyCreatedSalesTaxesTemplate');
            sessionStorage.removeItem('newlyCreatedPurchaseTaxesTemplate');
            updated = true;

            // Re-fetch the template list and apply tax rows
            const token = localStorage.getItem('access_token');
            fetch(`${API_BASE_URL}/purchase-taxes-templates`, { headers: { 'Authorization': `Bearer ${token}` } })
                .then(res => res.json())
                .then(freshList => {
                    setTaxesTemplates(freshList);
                    fetchAndApplyTaxTemplate(newSalesTaxTpl, freshList, setTaxes);
                })
                .catch(err => console.error('Error fetching sales tax templates after creation:', err));
        }

        const newProject = nextState.newProject || sessionStorage.getItem('newlyCreatedProject');
        if (newProject) {
            setFormData(prev => ({ ...prev, project: newProject }));
            setProjects(prev => prev.some(p => (p.project_name || p.name) === newProject) ? prev : [...prev, { project_name: newProject, name: newProject }]);
            delete nextState.newProject;
            sessionStorage.removeItem('newlyCreatedProject');
            updated = true;
            setTimeout(() => {
                if (projectRef.current) {
                    projectRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    projectRef.current.focus({ preventScroll: true });
                }
            }, 500);
        }

        const newPriceList = nextState.newPriceList || sessionStorage.getItem('newlyCreatedPriceList');
        if (newPriceList) {
            setFormData(prev => ({ ...prev, price_list: newPriceList }));
            setPriceLists(prev => prev.some(p => (p.price_list_name || p.name) === newPriceList) ? prev : [...prev, { price_list_name: newPriceList, name: newPriceList }]);
            delete nextState.newPriceList;
            sessionStorage.removeItem('newlyCreatedPriceList');
            updated = true;
        }

        const newPaymentTermsTemplate = nextState.newPaymentTermsTemplate || sessionStorage.getItem('newlyCreatedPaymentTermsTemplate');
        if (newPaymentTermsTemplate) {
            setFormData(prev => ({ ...prev, payment_terms: newPaymentTermsTemplate }));
            delete nextState.newPaymentTermsTemplate;
            sessionStorage.removeItem('newlyCreatedPaymentTermsTemplate');
            updated = true;
        }

        if (updated) {
            setIsDirty(true);
            navigate(location.pathname, { replace: true, state: nextState });
        }
    }, [location.state, location.pathname, navigate]);

    useEffect(() => {
        const clearData = () => {
            sessionStorage.removeItem('sqFormData');
            sessionStorage.removeItem('soItemsData');
            sessionStorage.removeItem('sqTaxesData');
            sessionStorage.removeItem('soPaymentScheduleData');
            sessionStorage.removeItem('sqActiveSection');
        };
        window.addEventListener('beforeunload', clearData);
        return () => window.removeEventListener('beforeunload', clearData);
    }, []);

    // Pre-fill from Quotation "Create → Supplier Quotation"
    useEffect(() => {
        let prefill = null;
        if (location.state && location.state.sqPrefillData) {
            prefill = location.state.sqPrefillData;
        } else {
            const prefillStr = sessionStorage.getItem('sqPrefillData');
            if (prefillStr) {
                prefill = JSON.parse(prefillStr);
                sessionStorage.removeItem('sqPrefillData');
            }
        }

        if (!prefill) return;
        try {
            if (prefill.quotation) setPrefillQuotationId(prefill.quotation);
            if (prefill.addresses && prefill.addresses.length > 0) {
                hasPrefilledAddresses.current = true;
                setAddresses(prefill.addresses);
            }

            if (prefill.quotation && !prefill.customer) {
                const token = localStorage.getItem("access_token") || localStorage.getItem("token");
                fetch(`${API_BASE_URL}/quotations/${prefill.quotation}`, {
                    headers: { "Authorization": `Bearer ${token}` }
                })
                    .then(res => res.json())
                    .then(data => {
                        if (data && data.customer) {
                            setPrefillPartyId(data.customer);
                            if (data.quotation_to === 'Lead') {
                                fetch(`${API_BASE_URL}/leads/${data.customer}`, {
                                    headers: { "Authorization": `Bearer ${token}` }
                                })
                                    .then(res => res.json())
                                    .then(leadData => {
                                        const leadName = [leadData.first_name, leadData.last_name].filter(Boolean).join(" ") || leadData.company || data.customer;
                                        setFormData(prev => ({ ...prev, customer: leadName }));
                                    })
                                    .catch(() => setFormData(prev => ({ ...prev, customer: data.customer })));
                            } else {
                                setFormData(prev => ({ ...prev, customer: data.customer }));
                            }
                        }
                    })
                    .catch(err => console.error("Error fetching quotation for prefill:", err));
            }

            setFormData(prev => ({
                ...prev,
                customer: prefill.customer || prev.customer,
                currency: prefill.currency || prev.currency,
                price_list: prefill.price_list || prev.price_list,
                tax_category: prefill.tax_category || prev.tax_category,
                taxes_template: prefill.taxes_template || prev.taxes_template,
                payment_terms: prefill.payment_terms || prev.payment_terms,
                tc_name: prefill.tc_name || prev.tc_name,
                tc_details: prefill.tc_details || prev.tc_details,
            }));

            if (Array.isArray(prefill.items) && prefill.items.length > 0) {
                setItems(prefill.items.map(it => ({
                    id: Date.now() + Math.random(),
                    item_code: it.item_code || "",
                    item_name: it.item_name || "",
                    qty: it.qty || 0,
                    rate: it.rate || 0,
                    amount: it.amount || 0,
                    tax: it.tax || 0,
                    discount: it.discount || 0,
                    total: it.total || 0,
                    uom: it.uom || "",
                })));
            }

            if (Array.isArray(prefill.taxes) && prefill.taxes.length > 0) {
                setTaxes(prefill.taxes.map(tx => ({
                    id: Date.now() + Math.random(),
                    type: tx.type || "",
                    account_head: tx.account_head || "",
                    tax_rate: tx.tax_rate || 0,
                    amount: tx.amount || 0,
                    total: tx.total || 0,
                })));
            }

            if (Array.isArray(prefill.payment_schedule) && prefill.payment_schedule.length > 0) {
                setPaymentSchedule(prefill.payment_schedule);
            }

            if (prefill.tc_details) {
                setTcDetails(prefill.tc_details);
            }
        } catch (e) {
            console.error("Error reading sqPrefillData:", e);
        }
    }, []);

    // Fetch existing supplier quotation when navigating from the list (id present in URL)
    useEffect(() => {
        if (!id || id === 'new') return;

        const fetchExistingRecord = async () => {
            const token = localStorage.getItem('access_token') || localStorage.getItem('token');
            const headers = {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            };
            try {
                const response = await fetch(`${API_BASE_URL}/supplier-quotations/${id}`, { headers });
                if (!response.ok) {
                    console.error('Failed to fetch supplier quotation:', response.status);
                    return;
                }
                const data = await response.json();

                if (isReturningRef.current) {
                    setOrderId(id);
                    setIsSaved(true);
                    setIsDirty(true);
                    setDocStatus(data.status || 'Draft');
                    setIsReadOnly(data.status === 'Submitted' || data.status === 'Cancelled');
                    return;
                }

                // Populate formData from API response
                setFormData(prev => ({
                    ...prev,
                    supplier: data.supplier || '',
                    date: data.date ? data.date.split('T')[0] : '',
                    valid_till: data.valid_till ? data.valid_till.split('T')[0] : '',
                    quotation_number: data.quotation_number || '',
                    series: data.series || '',
                    status: data.status || 'Draft',
                    currency: data.currency || '',
                    price_list: data.price_list || '',
                    tax_category: data.tax_category || '',
                    taxes_template: data.purchase_taxes_and_charges_template || data.taxes_template || '',
                    cost_center: data.cost_center || '',
                    project: data.project || '',
                    payment_terms: data.payment_terms || '',
                    tc_name: data.tc_name || '',
                    tc_details: data.tc_details || '',
                    mode_of_payment: data.mode_of_payment || '',
                    letter_head: data.letter_head || '',
                    amended_from: data.amended_from || '',
                    shipping_rule: data.shipping_rule || '',
                    incoterm: data.incoterm || '',
                    coupon_code: data.coupon_code || '',
                    delivery_terms: data.delivery_terms || '',
                    apply_additional_discount_on: data.apply_additional_discount_on || 'Grand Total',
                    additional_discount_percentage: data.additional_discount_percentage || 0,
                    additional_discount_amount: data.additional_discount_amount || 0,
                    disable_rounded_total: data.disable_rounded_total || false,
                    total_quantity: data.total_quantity || 0,
                    subtotal: data.subtotal || 0,
                    total_taxes: data.total_taxes || data.total_taxes_and_charges || 0,
                    total_taxes_and_charges: data.total_taxes_and_charges || data.total_taxes || 0,
                    taxes_and_charges_added: data.taxes_and_charges_added || 0,
                    taxes_and_charges_deducted: data.taxes_and_charges_deducted || 0,
                    net_total: data.net_total || 0,
                    grand_total: data.grand_total || 0,
                    rounded_total: data.rounded_total || 0,
                    rounding_adjustment: data.rounding_adjustment || 0,
                    advance_paid: data.advance_paid || 0,
                    source: data.source || '',
                    campaign: data.campaign || '',
                    inter_company_order_reference: data.inter_company_order_reference || '',
                    company: data.company || '',
                    sales_partner: data.sales_partner || '',
                    commission_rate: data.commission_rate || 0,
                    total_commission: data.total_commission || 0,
                    group_same_items: data.group_same_items || false,
                    delivery_date: data.delivery_date ? data.delivery_date.split('T')[0] : '',
                    supplier_address: data.supplier_address || data.customer_address || '',
                    shipping_address_name: data.shipping_address_name || '',
                    custom_fields: data.custom_fields || {},
                    ...(data.custom_fields && typeof data.custom_fields === 'object' ? data.custom_fields : {}),
                    ...data,
                }));

                // Populate items
                if (Array.isArray(data.items) && data.items.length > 0) {
                    setItems(data.items.map(item => ({
                        id: item.id || Date.now() + Math.random(),
                        item_code: item.item_code || '',
                        item_name: item.item_name || '',
                        description: item.description || '',
                        qty: item.qty || 0,
                        rate: item.rate || 0,
                        amount: item.amount || 0,
                        tax: item.tax || 0,
                        discount: item.discount || 0,
                        total: item.total || 0,
                        uom: item.uom || '',
                    })));
                }

                // Populate taxes
                if (Array.isArray(data.taxes) && data.taxes.length > 0) {
                    setTaxes(data.taxes.map(tx => ({
                        id: tx.id || Date.now() + Math.random(),
                        type: tx.type || tx.tax_type || '',
                        account_head: tx.account_head || '',
                        tax_rate: tx.tax_rate || 0,
                        amount: tx.amount || 0,
                        total: tx.total || 0,
                    })));
                }

                // Populate payment schedule
                if (Array.isArray(data.payment_schedule) && data.payment_schedule.length > 0) {
                    setPaymentSchedule(data.payment_schedule);
                }

                // Populate tc_details
                if (data.tc_details) {
                    setTcDetails(data.tc_details);
                }

                // Populate addresses
                if (Array.isArray(data.addresses) && data.addresses.length > 0) {
                    setAddresses(data.addresses);
                } else if (data.supplier_address || data.shipping_address_name) {
                    try {
                        const addrRes = await fetch(`${API_BASE_URL}/addresses?limit=500`, { headers });
                        if (addrRes.ok) {
                            const allAddrs = await addrRes.json();
                            const addrList = Array.isArray(allAddrs) ? allAddrs : (allAddrs.data || []);

                            const matchedAddrs = [];
                            const pAddr = addrList.find(a => a.address_title === data.supplier_address || a.id === data.supplier_address);
                            if (pAddr) {
                                matchedAddrs.push({ ...pAddr, is_primary_address: true, is_shipping_address: pAddr.address_title === data.shipping_address_name || pAddr.id === data.shipping_address_name });
                            }
                            const sAddr = addrList.find(a => a.address_title === data.shipping_address_name || a.id === data.shipping_address_name);
                            if (sAddr && (!pAddr || sAddr.id !== pAddr.id)) {
                                matchedAddrs.push({ ...sAddr, is_primary_address: false, is_shipping_address: true });
                            }

                            if (matchedAddrs.length > 0) {
                                setAddresses(matchedAddrs);
                            }
                        }
                    } catch (e) { }
                }

                // Populate tags and assigned_to
                if (data.tags) {
                    setTags(typeof data.tags === 'string' ? data.tags.split(',').map(t => t.trim()).filter(Boolean) : data.tags);
                }
                if (data.assigned_to) {
                    setAssignedTo(data.assigned_to);
                }

                // Mark as already saved
                setOrderId(id);
                setIsSaved(true);
                setDocStatus(data.status || 'Draft');
                setIsReadOnly(data.status === 'Submitted' || data.status === 'Cancelled');

            } catch (err) {
                console.error('Error fetching existing supplier quotation:', err);
            }
        };

        fetchExistingRecord();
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

                // Fetch Territories
                listTransactionTerritories()
                    .then(data => {
                        setTerritories(mergeSavedTerritory(Array.isArray(data) ? data : [], formData?.territory));
                    })
                    .catch(err => console.error("Error fetching territories:", err));

                // Fetch Users for Assigned To owner search (matching CreateOpportunityPage pattern)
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

                // Fetch Payment Terms List
                fetch(`${API_BASE_URL}/payment-terms`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        console.log("🔥 Payment Terms List Data:", data);
                        if (Array.isArray(data)) setPaymentTermsList(data);
                        else if (data && Array.isArray(data.data)) setPaymentTermsList(data.data);
                        else setPaymentTermsList([]);
                    })
                    .catch(err => console.error("Error fetching payment terms:", err));



                // Fetch Payment Terms Templates
                fetch(`${API_BASE_URL}/payment-terms-templates`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        console.log("🔥 Payment Term Templates Data:", data);
                        if (Array.isArray(data)) setPaymentTermTemplates(data);
                        else if (data && Array.isArray(data.data)) setPaymentTermTemplates(data.data);
                        else setPaymentTermTemplates([]);
                    })
                    .catch(err => console.error("Error fetching templates:", err));

                // Fetch Payment Terms List
                fetch(`${API_BASE_URL}/payment-terms`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        console.log("🔥 Payment Terms Data:", data);
                        if (Array.isArray(data)) setPaymentTermsList(data);
                        else if (data && Array.isArray(data.data)) setPaymentTermsList(data.data);
                        else setPaymentTermsList([]);
                    })
                    .catch(err => console.error("Error fetching payment terms:", err));

                // Fetch Terms List
                fetch(`${API_BASE_URL}/terms`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        console.log("🔥 Terms Data:", data);
                        if (Array.isArray(data)) setTermsList(data);
                        else if (data && Array.isArray(data.data)) setTermsList(data.data);
                        else setTermsList([]);
                    })
                    .catch(err => console.error("Error fetching terms:", err));

                // Fetch Cost Centers in React
                fetch(`${API_BASE_URL}/cost-centers`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        console.log("🔥 Cost Centers Data:", data);
                        if (Array.isArray(data)) setCostCenters(data);
                        else if (data && Array.isArray(data.data)) setCostCenters(data.data);
                        else setCostCenters([]);
                    })
                    .catch(err => console.error("Error fetching cost centers:", err));



                // fetch letter heads
                // fetch projects
                fetch(`${API_BASE_URL}/projects`, { method: "GET", headers })
                    .then(res => {
                        if (!res.ok) throw new Error("Network response was not ok");
                        return res.json();
                    })
                    .then(data => {
                        console.log("🔥 Projects API Response:", data);

                        if (Array.isArray(data)) setProjects(data);
                        else if (data && Array.isArray(data.data)) setProjects(data.data);
                        else setProjects([]);
                    })
                    .catch(err => console.error("Error fetching projects:", err));

                // fetch account
                fetch(`${API_BASE_URL}/accounts`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        if (Array.isArray(data)) setAccounts(data);
                        else if (data && Array.isArray(data.data)) setAccounts(data.data);
                        else setAccounts([]);
                    })
                    .catch(err => console.error("Error fetching accounts:", err));
                // fetch Items
                fetch(`${API_BASE_URL}/items`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        if (Array.isArray(data)) setAvailableItems(data);
                        else if (data && Array.isArray(data.data)) setAvailableItems(data.data);
                        else setAvailableItems([]);
                    })
                    .catch(err => console.error("Error fetching items:", err));
                // 0. Fetch Suppliers
                fetch(`${API_BASE_URL}/suppliers`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        if (Array.isArray(data)) setSuppliers(data);
                        else if (data && Array.isArray(data.data)) setSuppliers(data.data);
                        else setSuppliers([]);
                    })
                    .catch(err => console.error("Error fetching suppliers:", err));

                // 2. Fetch Naming Series
                fetch(`${API_BASE_URL}/naming-series-setup/Supplier Quotation?t=${new Date().getTime()}`, { method: "GET", headers })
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

                // 3. Fetch Currencies
                fetch(`${API_BASE_URL}/currencies?t=${new Date().getTime()}`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => setCurrencies(data))
                    .catch(err => console.error("Error fetching currencies:", err));

                // 4. Fetch Price Lists
                fetch(`${API_BASE_URL}/price-lists`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => setPriceLists(data))
                    .catch(err => console.error("Error fetching price lists:", err));

                // 5. Fetch Mode of Payment
                fetch(`${API_BASE_URL}/mode-of-payment`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => setPaymentModes(data))
                    .catch(err => console.error("Error fetching payment modes:", err));

                // 6. Fetch Tax Categories
                fetch(`${API_BASE_URL}/tax-categories`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => setTaxCategories(data))
                    .catch(err => console.error("Error fetching tax categories:", err));

                // 7. Fetch Sales Taxes Templates
                fetch(`${API_BASE_URL}/purchase-taxes-templates`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => setTaxesTemplates(data))
                    .catch(err => console.error("Error fetching tax templates:", err));

            } catch (err) {
                console.error("Network error while fetching API data:", err);
            }
        };

        fetchAllData();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => {
            const newData = { ...prev, [name]: value };

            if (name === "payment_terms" && value && value !== "CREATE_NEW") {
                const foundTemplate = paymentTermTemplates.find(t =>
                    t.template_name === value || t.name === value || (t.id && t.id.toString() === value)
                );

                if (foundTemplate && foundTemplate.rows) {
                    const netTotal = newData.grand_total || newData.net_total || 0;
                    const newSchedule = foundTemplate.rows.map(row => {
                        const portion = parseFloat(row.invoice_portion) || 0;
                        return {
                            id: Date.now() + Math.random(),
                            payment_term: row.payment_term_id || row.payment_term?.id || "",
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

    const handleAddItemRow = () => setItems([...items, { id: Date.now(), item_code: "", item_name: "", qty: 0, rate: 0, amount: 0, tax: 0, discount: 0, total: 0 }]);
    const handleRemoveItemRow = (id) => { if (items.length > 1) setItems(items.filter(item => item.id !== id)); };

    const openItemModal = (index) => {
        setSelectedItemIndex(index);
        setIsItemModalOpen(true);
    };

    const handleSaveItemDetails = (updatedItemData) => {
        setItems(prevItems => {
            const newItems = [...prevItems];
            if (selectedItemIndex !== null && selectedItemIndex < newItems.length) {
                const currentItem = newItems[selectedItemIndex];
                const updated = {
                    ...currentItem,
                    ...updatedItemData,
                    qty: updatedItemData.quantity !== undefined ? updatedItemData.quantity : (updatedItemData.qty !== undefined ? updatedItemData.qty : currentItem.qty)
                };
                // Calculations
                updated.amount = Number(updated.qty || 0) * Number(updated.rate || 0);
                updated.total = updated.amount + (updated.amount * Number(updated.tax || 0)) / 100 - Number(updated.discount || 0);

                newItems[selectedItemIndex] = updated;
            }
            return newItems;
        });
        setIsItemModalOpen(false);
        setSelectedItemIndex(null);
    };

    const handleItemChange = (id, field, value) => {
        setItems(prevItems => prevItems.map(item => {
            if (item.id !== id) return item;
            const updated = { ...item, [field]: value };

            // Calculations
            if (field === "qty" || field === "rate") updated.amount = Number(updated.qty || 0) * Number(updated.rate || 0);
            if (["tax", "discount", "qty", "rate"].includes(field)) {
                const amount = updated.amount;
                updated.total = amount + (amount * Number(updated.tax || 0)) / 100 - Number(updated.discount || 0);
            }
            return updated;
        }));
    };


    const handleAddTaxRow = () => {
        setTaxes(prev => {
            const lastRow = prev.length > 0 ? prev[prev.length - 1] : { type: "", account_head: "", tax_rate: 0 };
            return [...prev, {
                id: Date.now() + Math.random(),
                type: "",
                account_head: lastRow.account_head || "",
                tax_rate: lastRow.tax_rate || 0,
                amount: 0,
                total: 0
            }];
        });
    };
    const handleRemoveTaxRow = (id) => { if (taxes.length > 1) setTaxes(taxes.filter(t => t.id !== id)); };
    const handleTaxChange = (id, field, value) => {
        setTaxes(prevTaxes => prevTaxes.map(tax => {
            if (tax.id !== id) return tax;
            return { ...tax, [field]: value };
        }));
    };

    const handleDiscountPercentChange = (percent) => {
        const percentVal = Number(percent) || 0;
        let base = formData.additional_discount_on === "Net Total" ? formData.net_total : formData.grand_total;
        if (isNaN(base)) base = 0;
        setFormData(prev => ({ ...prev, additional_discount_percent: percentVal, additional_discount_amount: (base * percentVal) / 100 }));
    };
    const handleDiscountAmountChange = (amount) => setFormData(prev => ({ ...prev, additional_discount_amount: Number(amount) || 0, additional_discount_percent: 0 }));

    useEffect(() => {
        const tQty = items.reduce((s, i) => s + Number(i.qty || 0), 0);
        const tSubtotal = items.reduce((s, i) => s + Number(i.amount || 0), 0);
        const tTaxes = taxes.reduce((s, t) => s + Number(t.amount || 0), 0);

        let addedTaxes = 0;
        let deductedTaxes = 0;
        taxes.forEach(t => {
            const amt = Number(t.amount || 0);
            if (amt > 0) addedTaxes += amt;
            else if (amt < 0) deductedTaxes += Math.abs(amt);
        });
        const netBeforeDiscount = tSubtotal + tTaxes;
        let discount = formData.additional_discount_amount;
        if (formData.additional_discount_percent > 0) {
            let base = formData.additional_discount_on === "Net Total" ? netBeforeDiscount : formData.grand_total;
            if (isNaN(base)) base = 0;
            discount = (base * formData.additional_discount_percent) / 100;
        }
        const netTotal = netBeforeDiscount - discount;

        let roundingAdjustment = 0;
        let roundedTotal = netTotal;
        if (!formData.disable_rounded_total) {
            roundedTotal = Math.round(netTotal);
            roundingAdjustment = roundedTotal - netTotal;
        }

        const exchangeRate = formData.exchange_rate || 1.0;
        const baseAmount = roundedTotal * exchangeRate;

        setFormData(prev => ({
            ...prev,
            total_quantity: tQty,
            subtotal: tSubtotal,
            total_taxes: tTaxes, taxes_and_charges_added: addedTaxes, taxes_and_charges_deducted: deductedTaxes,
            net_total: netTotal,
            grand_total: netTotal,
            rounded_total: roundedTotal,
            rounding_adjustment: parseFloat(roundingAdjustment.toFixed(2)),
            additional_discount_amount: discount,
            base_amount: baseAmount
        }));
    }, [items, taxes, formData.additional_discount_percent, formData.additional_discount_on, formData.disable_rounded_total]);


    // Form-il enthenkilum field change aavunnundo ennu kandupidikkan

    useEffect(() => {
        // Save cheytha thottudane ee effect run aayal athu ignore cheyyan
        if (justSaved.current) {
            justSaved.current = false;
            return;
        }

        // Order save aayathinu shesham enthenkilum change vannal isDirty true aakkunnu
        if (isSaved) {
            setIsDirty(true);
        }
    }, [formData, items, taxes, activeSection, assignedTo]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            const activeDropdown = event.target.closest('.dropdown-container-class');
            if (!activeDropdown) {
                setIsSeriesDropdownOpen(false);
            } else {
                const activeId = activeDropdown.getAttribute('data-dropdown-id');
                if (activeId !== 'series') setIsSeriesDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);


    const handleSubmit = async (e) => {
        if (e) e.preventDefault();

        if (typeof validateSqForm === "function" && !validateSqForm()) {
            return;
        }

        const requiredFields = [
            { field: 'supplier', name: 'Supplier' },
            { field: 'date', name: 'Date' }
        ];

        for (const req of requiredFields) {
            if (!formData[req.field]) {
                alert(`Please fill in the required field: ${req.name}`);
                return;
            }
        }

        // Determine address logic Dynamically
        const primaryAddr = addresses.find(a => a.is_primary_address) || addresses[0];
        const shippingAddr = addresses.find(a => a.is_shipping_address) || primaryAddr;
        const finalCustomerAddress = primaryAddr ? (primaryAddr.address_title || primaryAddr.id) : formData.supplier_address;
        const finalShippingAddress = shippingAddr ? (shippingAddr.address_title || shippingAddr.id) : formData.shipping_address_name;
        const finalDispatchAddress = finalCustomerAddress; // Default to primary

        const itemsPayload = items.map(item => ({
            ...item,
            tax: item.tax !== undefined ? item.tax : 0,
            discount: item.discount !== undefined ? item.discount : 0
        }));

        const salesTaxesPayload = taxes.map(tax => ({
            ...tax,
            type: tax.type || tax.tax_type || ""
        }));

        const paymentSchedulePayload = payment_schedule.map(ps => ({
            ...ps,
            payment_term: String(ps.payment_term || ""),
            due_date: ps.due_date === "" ? null : ps.due_date,
            invoice_portion: String(ps.invoice_portion || "0"),
            payment_amount: Number(ps.payment_amount || 0)
        }));

        // 1. Add the new fields to the payload
        const payload = {
            ...formData,
            amended_from: formData.amended_from ? String(formData.amended_from) : null,
            purchase_taxes_and_charges_template: formData.purchase_taxes_and_charges_template
                ? String(formData.purchase_taxes_and_charges_template)
                : (formData.taxes_template ? String(formData.taxes_template) : null),
            taxes_template: formData.taxes_template
                ? String(formData.taxes_template)
                : (formData.purchase_taxes_and_charges_template ? String(formData.purchase_taxes_and_charges_template) : null),
            supplier_address: finalCustomerAddress,
            shipping_address_name: finalShippingAddress,
            dispatch_address_name: finalDispatchAddress,
            delivery_date: formData.delivery_date === "" ? null : formData.delivery_date,
            valid_till: formData.valid_till === "" ? null : formData.valid_till,
            items: itemsPayload,
            taxes: salesTaxesPayload,
            payment_schedule: paymentSchedulePayload,
            tc_details: tcDetails,

            assigned_to: assignedTo, // New
            tags: Array.isArray(tags) ? tags.join(", ") : tags, // New
            status: formData.status || "Draft"
        };

        payload.custom_fields = formData.custom_fields || {};
        if (sqCustom?.customFields?.length > 0) {
            sqCustom.customFields.forEach(cf => {
                if (cf && cf.fieldname && formData[cf.fieldname] !== undefined) {
                    payload[cf.fieldname] = formData[cf.fieldname];
                    payload.custom_fields[cf.fieldname] = formData[cf.fieldname];
                }
            });
        }

        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        const headers = {
            "Content-Type": "application/json",
            ...(token && { "Authorization": `Bearer ${token}` })
        };

        try {
            let currentOrderId = orderId;

            if (!isSaved) {
                const response = await fetch(`${API_BASE_URL}/supplier-quotations/`, {
                    method: "POST",
                    headers: headers,
                    body: JSON.stringify(payload)
                });

                if (response.ok) {
                    const data = await response.json();
                    currentOrderId = data.quotation_id || data.order_id || data.id;
                    setOrderId(currentOrderId);
                    justSaved.current = true;
                    setIsSaved(true);
                    setIsDirty(false);
                    setDocStatus('Draft');
                    sessionStorage.removeItem('sqFormData');
                    isReturningRef.current = false;
                    // Navigate to the persisted record URL so id param is available for Submit/Cancel/Amend
                    if (currentOrderId) {
                        navigate(`/supplier-quotations/${currentOrderId}`, { replace: true });
                    }
                } else {
                    const err = await response.json();
                    return alert(`Error: ${JSON.stringify(err)}`);
                }
            } else if (isDirty) {
                const response = await fetch(`${API_BASE_URL}/supplier-quotations/${orderId}`, {
                    method: "PUT",
                    headers: headers,
                    body: JSON.stringify(payload)
                });

                if (response.ok) {
                    justSaved.current = true;
                    setIsDirty(false);
                    isReturningRef.current = false;
                } else {
                    const err = await response.json();
                    return alert(`Error: ${JSON.stringify(err)}`);
                }
            }

            // 2. Handle File Uploads after order is successfully saved/updated
            if (pendingAttachments.length > 0 && currentOrderId) {
                const token = localStorage.getItem("access_token") || localStorage.getItem("token");
                for (const file of pendingAttachments) {
                    const formDataUpload = new FormData();
                    formDataUpload.append("file", file); // Must be "file" (singular)

                    const uploadRes = await fetch(`${API_BASE_URL}/document-attachments/supplier-quotations/${currentOrderId}`, {
                        method: "POST",
                        headers: {
                            ...(token && { "Authorization": `Bearer ${token}` })
                        },
                        body: formDataUpload
                    });

                    if (!uploadRes.ok) {
                        console.error(`Failed to upload attachment: ${file.name}`);
                    }
                }
                // Clear attachments from state if they are fully uploaded
                setPendingAttachments([]);
                setSidebarRefresh(prev => prev + 1);
            }

            // 3. Link addresses to this Supplier Quotation via address_links table
            if (addresses.length > 0 && currentOrderId) {
                const linkToken = localStorage.getItem("access_token") || localStorage.getItem("token");
                for (const addr of addresses) {
                    const addrId = addr.address_id || addr.id;
                    if (!addrId) continue;
                    try {
                        await fetch(`${API_BASE_URL}/addresses/${addrId}/links`, {
                            method: "POST",
                            headers: {
                                "Content-Type": "application/json",
                                ...(linkToken && { "Authorization": `Bearer ${linkToken}` })
                            },
                            body: JSON.stringify({
                                link_doctype: "Supplier Quotation",
                                link_name: String(currentOrderId),
                                link_title: formData.series || `SO-${currentOrderId}`
                            })
                        });
                        // Silently ignore 400 (duplicate link already exists)
                    } catch (linkErr) {
                        console.error("Error linking address to Supplier Quotation:", linkErr);
                    }
                }
            }

            alert("Supplier Quotation Saved Successfully!");

        } catch {
            alert("Network error. Make sure the backend server is running.");
        }
    };

    const handleSubmitDocument = async () => {
        const confirmSubmit = window.confirm("Would you like to submit?");
        if (!confirmSubmit) return;
        if (isDirty) return alert("Please save changes before submitting.");
        try {
            const itemsPayload = items.map(item => ({
                ...item,
                tax: item.tax !== undefined ? item.tax : 0,
                discount: item.discount !== undefined ? item.discount : 0
            }));

            const salesTaxesPayload = taxes.map(tax => ({
                ...tax,
                type: tax.type || tax.tax_type || ""
            }));

            const paymentSchedulePayload = payment_schedule.map(ps => ({
                ...ps,
                payment_term: String(ps.payment_term || ""),
                due_date: ps.due_date === "" ? null : ps.due_date,
                invoice_portion: String(ps.invoice_portion || "0"),
                payment_amount: Number(ps.payment_amount || 0)
            }));

            const payload = {
                ...formData,
                amended_from: formData.amended_from ? String(formData.amended_from) : null,
                purchase_taxes_and_charges_template: formData.purchase_taxes_and_charges_template
                    ? String(formData.purchase_taxes_and_charges_template)
                    : (formData.taxes_template ? String(formData.taxes_template) : null),
                taxes_template: formData.taxes_template
                    ? String(formData.taxes_template)
                    : (formData.purchase_taxes_and_charges_template ? String(formData.purchase_taxes_and_charges_template) : null),
                date: formData.date === "" ? null : (formData.date || null),
                valid_till: formData.valid_till === "" ? null : (formData.valid_till || null),
                delivery_date: formData.delivery_date === "" ? null : (formData.delivery_date || null),
                items: itemsPayload,
                taxes: salesTaxesPayload,
                payment_schedule: paymentSchedulePayload,
                tc_details: tcDetails,

                assigned_to: assignedTo,
                tags: Array.isArray(tags) ? tags.join(", ") : tags,
                status: "Submitted"
            };

            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const res = await fetch(`${API_BASE_URL}/supplier-quotations/${id || orderId}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
                body: JSON.stringify(payload)
            });
            if (res.ok) {
                setDocStatus("Submitted");
                setFormData(prev => ({ ...prev, status: "Submitted" }));
                setIsReadOnly(true);
                alert("Document submitted successfully!");
            } else {
                const errData = await res.json().catch(() => ({}));
                alert(`Failed to submit: ${JSON.stringify(errData.detail || errData)}`);
            }
        } catch (e) {
            alert("Error connecting to server");
        }
    };

    const handleCancelDocument = async () => {
        try {
            const paymentSchedulePayload = payment_schedule.map(ps => ({
                ...ps,
                payment_term: String(ps.payment_term || ""),
                due_date: ps.due_date === "" ? null : ps.due_date,
                invoice_portion: String(ps.invoice_portion || "0"),
                payment_amount: Number(ps.payment_amount || 0)
            }));

            const payload = {
                ...formData,
                amended_from: formData.amended_from ? String(formData.amended_from) : null,
                purchase_taxes_and_charges_template: formData.purchase_taxes_and_charges_template
                    ? String(formData.purchase_taxes_and_charges_template)
                    : (formData.taxes_template ? String(formData.taxes_template) : null),
                taxes_template: formData.taxes_template
                    ? String(formData.taxes_template)
                    : (formData.purchase_taxes_and_charges_template ? String(formData.purchase_taxes_and_charges_template) : null),
                date: formData.date === "" ? null : (formData.date || null),
                valid_till: formData.valid_till === "" ? null : (formData.valid_till || null),
                delivery_date: formData.delivery_date === "" ? null : (formData.delivery_date || null),
                items,
                taxes,
                payment_schedule: paymentSchedulePayload,
                tc_details: tcDetails,

                assigned_to: assignedTo,
                tags: Array.isArray(tags) ? tags.join(", ") : tags,
                status: "Cancelled"
            };
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const res = await fetch(`${API_BASE_URL}/supplier-quotations/${id || orderId}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
                body: JSON.stringify(payload)
            });
            if (res.ok) {
                setDocStatus("Cancelled");
                setFormData(prev => ({ ...prev, status: "Cancelled" }));
                setIsReadOnly(true);
                alert("Document cancelled successfully!");
            } else {
                const errData = await res.json().catch(() => ({}));
                alert(`Failed to cancel: ${JSON.stringify(errData.detail || errData)}`);
            }
        } catch (e) {
            alert("Error connecting to server");
        }
    };

    const handleAmendDocument = async () => {
        if (!window.confirm("Are you sure you want to amend this supplier quotation? It will revert to a draft.")) return;
        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const res = await fetch(`${API_BASE_URL}/supplier-quotations/${id || orderId}/amend`, {
                method: "POST",
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (res.ok) {
                const amendData = await res.json().catch(() => ({}));
                // Clear sessionStorage so stale data doesn't interfere
                sessionStorage.removeItem('sqFormData');
                sessionStorage.removeItem('soItemsData');
                sessionStorage.removeItem('sqTaxesData');
                sessionStorage.removeItem('soPaymentScheduleData');
                sessionStorage.removeItem('sqActiveSection');
                const newAmendId = amendData.new_id || amendData.quotation_id || amendData.id;
                alert("Supplier quotation amended successfully. Status reverted to Draft.");
                if (newAmendId) {
                    // Navigate to the newly created amended record
                    navigate(`/supplier-quotations/${newAmendId}`, { replace: true });
                } else {
                    // Fallback: reload current record
                    setDocStatus("Draft");
                    setIsReadOnly(false);
                    setFormData(prev => ({ ...prev, status: "Draft", amended_from: String(id || orderId) }));
                }
            } else {
                const errorData = await res.json().catch(() => ({}));
                alert(`Failed to amend: ${errorData.detail || "Unknown error"}`);
            }
        } catch (e) {
            alert("Network error. Make sure the backend server is running.");
        }
    };





    const getInitials = (name) => { if (!name) return "SO"; return name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2); };

    const navLinks = [
        { key: "details", label: "Details" },
        { key: "Address & Contact", label: "Address" },
        { key: "terms", label: "Terms" },
        { key: "More Info", label: "More Info" }
    ];

    const metaItems = [
        {
            key: "assignedTo",
            label: "Assigned To",
            icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
        },
        {
            key: "attachments",
            label: "Attachments",
            icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"></path></svg>
        },
        {
            key: "tags",
            label: "Tags",
            icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"></path><line x1="7" y1="7" x2="7.01" y2="7"></line></svg>
        },
        {
            key: "share",
            label: "Share",
            icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line></svg>
        },
    ];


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
    .so-btn-secondary { background: #ffffff; border: 1px solid #cbd5e1; color: #475569; }
    .so-btn-secondary:hover { background: #f8fafc; border-color: #94a3b8; }
    .so-btn-primary { background: #099268; color: #ffffff; border: 1px solid transparent; }
    .so-btn-primary:hover { background: #087f5b; }
    .so-btn-icon { width: 36px; height: 36px; padding: 0; border-radius: 7px; background: #ffffff; border: 1px solid #e2e8f0; color: #64748b; font-size: 17px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.18s; }
    .so-btn-icon:hover { background: #f8fafc; color: #1e293b; }
    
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
    .so-meta-expand { font-size: 13px; color: #475569; }
    /* SIDEBAR MODIFIED END */
    
    .so-main { flex: 1; overflow-y: auto; padding: 28px 32px 40px; background: #f4f5fa; }
    .so-main::-webkit-scrollbar { width: 6px; }
    .so-main::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
    .so-card { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px; box-shadow: 0 1px 3px rgba(15,23,42,0.04); margin-bottom: 16px; overflow: visible; }
    .so-card-header { display: flex; align-items: center; gap: 12px; margin-bottom: 20px; padding-bottom: 14px; border-bottom: 1px solid #f1f5f9; }
    .so-section-badge { background: #eff6ff; color: #2563eb; border: 1px solid #dbeafe; width: 28px; height: 28px; border-radius: 8px; font-size: 12px; font-weight: 700; font-family: 'Sora', sans-serif; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .so-card-title { font-family: 'Sora', sans-serif; font-size: 14.5px; font-weight: 700; color: #0f172a; }
    .so-two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 16px 20px; }
    .so-span2 { grid-column: span 2; }
    .so-fg { display: flex; flex-direction: column; gap: 6px; }
    .so-label { font-size: 11px; font-weight: 700; color: #475569; text-transform: uppercase; letter-spacing: 0.5px; }
    .so-star { color: #ef4444; }
    .so-input, .so-select { height: 38px; padding: 0 11px; border: 1px solid #cbd5e1; border-radius: 7px; font-size: 13.5px; font-family: 'DM Sans', sans-serif; color: #1e293b; background: #ffffff; outline: none; width: 100%; transition: border-color 0.15s, box-shadow 0.15s; }
    .so-input:focus, .so-select:focus { border-color: #099268; box-shadow: 0 0 0 3px rgba(9,146,104,0.08); }
    .so-input.ro { background: #f8fafc; cursor: not-allowed; color: #64748b; }
    .so-input[type="date"] { position: relative; cursor: pointer; }
    .so-input[type="date"]::-webkit-calendar-picker-indicator { opacity: 0; position: absolute; top: 0; left: 0; width: 100%; height: 100%; cursor: pointer; }
    .so-table-wrap { border: 1px solid #e2e8f0; border-radius: 8px; overflow-x: auto; }
    .so-table { min-width: 820px; width: 100%; border-collapse: collapse; }
    .so-table th { background: #f8fafc; padding: 10px 13px; font-size: 11.5px; font-weight: 600; color: #475569; border-bottom: 1px solid #e2e8f0; white-space: nowrap; }
    .so-table td { padding: 7px 10px; border-bottom: 1px solid #f1f5f9; vertical-align: middle; }
    .so-table tr:last-child td { border-bottom: none; }
    .so-ti { width: 100%; min-width: 80px; height: 32px; padding: 0 9px; border: 1px solid transparent; border-radius: 6px; font-size: 13px; font-family: 'DM Sans', sans-serif; background: transparent; outline: none; color: #1e293b; transition: border-color 0.15s; }
    .so-ti:hover, .so-ti:focus { border-color: #cbd5e1; background: #ffffff; }
    .so-ti.num { border: 1px solid #e2e8f0; text-align: right; background: #fafafa; }
    .so-ti.num:focus { border-color: #099268; background: #fff; }
    .ro-cell { display: flex; align-items: center; background: #f8fafc; border-radius: 6px; padding: 0 9px; height: 32px; color: #475569; font-size: 13px; }
    .ro-cell.green { color: #099268; font-weight: 600; }
    .del-btn { cursor: pointer; color: #cbd5e1; font-size: 15px; font-weight: 700; display: flex; align-items: center; justify-content: center; transition: color 0.15s; background: none; border: none; padding: 4px; border-radius: 4px; }
    .del-btn:hover { color: #ef4444; background: #fef2f2; }
    .so-table-actions { display: flex; justify-content: space-between; align-items: center; margin-top: 14px; flex-wrap: wrap; gap: 10px; }
    .so-btn-ghost { background: #ffffff; border: 1px solid #e2e8f0; color: #475569; padding: 5px 13px; border-radius: 6px; font-size: 12.5px; font-weight: 500; cursor: pointer; transition: all 0.15s; font-family: 'DM Sans', sans-serif; }
    .so-btn-ghost:hover { background: #f8fafc; border-color: #94a3b8; }
    .so-totals-row { display: flex; justify-content: flex-end; margin-top: 20px; }
    .so-totals-panel { width: 100%; max-width: 440px; display: flex; flex-direction: column; gap: 12px; }
    .so-sum-label { font-size: 12.5px; color: #64748b; font-weight: 500; margin-bottom: 4px; display: block; }
    .so-sum-input { height: 38px; padding: 0 11px; border: 1px solid #e2e8f0; border-radius: 7px; font-size: 13.5px; font-family: 'DM Sans', sans-serif; color: #64748b; background: #f8fafc; width: 100%; outline: none; }
    .so-sum-input.editable { background: #ffffff; border-color: #cbd5e1; color: #1e293b; transition: border-color 0.15s, box-shadow 0.15s; }
    .so-sum-input.editable:focus { border-color: #099268; box-shadow: 0 0 0 3px rgba(9,146,104,0.08); }
    .so-sum-input.bold { font-weight: 700; color: #0f172a; font-size: 14.5px; }
    .so-divider { border: 0; border-top: 1px solid #e9ecf2; margin: 20px 0; }
    .so-itemfooter { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-top: 20px; }
    .so-disc-card { border: 1px solid #e9ecf2; border-radius: 9px; padding: 18px 20px; background: #fafbfc; }
    .so-disc-head { display: flex; align-items: center; gap: 7px; font-family: 'Sora', sans-serif; font-size: 13.5px; font-weight: 600; color: #1e293b; margin-bottom: 16px; }
    .so-footer { height: 62px; padding: 0 32px; border-top: 1px solid #e2e8f0; background: #ffffff; display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; }
    .so-footer-hint { font-size: 12px; color: #94a3b8; font-weight: 500; }
    @media (max-width: 900px) { .so-sidebar { display: none; } .so-two-col { grid-template-columns: 1fr; } .so-span2 { grid-column: span 1; } .so-itemfooter { grid-template-columns: 1fr; } }
  `;



    const [showMoreMenu, setShowMoreMenu] = useState(false);
    const moreMenuRef = useRef(null);
    const [isIdCopied, setIsIdCopied] = useState(false);
    const [openSummarySections, setOpenSummarySections] = useState({
        financial: false,
        details: true,
        items: false,
        addresses: false,
        moreInfo: false,
    });

    const toggleSummarySection = (key) => {
        setOpenSummarySections((prev) => ({ ...prev, [key]: !prev[key] }));
    };

    useEffect(() => {
        const handleOutside = (e) => {
            if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
                setShowMoreMenu(false);
            }
        };
        document.addEventListener("mousedown", handleOutside);
        return () => document.removeEventListener("mousedown", handleOutside);
    }, []);

    const handleDeleteSupplierQuotation = async () => {
        if (formData.status === "Submitted") {
            alert("Cannot delete a submitted document. Please cancel it first before deleting.");
            return;
        }
        if (!window.confirm("Are you sure you want to delete this supplier quotation?")) return;
        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const res = await fetch(`${API_BASE_URL}/supplier-quotations/${id}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok) {
                alert("Supplier Quotation deleted successfully.");
                navigate("/supplier-quotations");
            } else {
                const errData = await res.json().catch(() => ({}));
                alert(errData.detail || "Failed to delete supplier quotation.");
            }
        } catch (err) {
            console.error(err);
            alert("Network error while deleting.");
        }
    };

    const selectedSupplierObj = (suppliers || []).find(
        (s) => (s.supplier_name || s.name || String(s.id)) === formData.supplier
    );
    const supplierPhone = selectedSupplierObj?.mobile_no || selectedSupplierObj?.phone || "";
    const supplierEmail = selectedSupplierObj?.email_id || selectedSupplierObj?.email || "";
    const statusBadgeClass =
        formData.status === "Submitted"
            ? "status-submitted"
            : formData.status === "Ordered"
                ? "status-ordered"
                : formData.status === "Cancelled"
                    ? "status-expired"
                    : "status-draft";

    return (
        <>
            <style>{`
              .sq-detail-shell .clp-metric-strip {
                display: grid;
                grid-template-columns: repeat(5, minmax(0, 1fr));
                gap: 12px;
                padding: 12px 20px 0;
              }
              @media (max-width: 1100px) {
                .sq-detail-shell .clp-metric-strip { grid-template-columns: repeat(2, minmax(0, 1fr)); }
              }
              .sq-detail-shell .clp-metric-card {
                background: var(--lp-bg-card, #ffffff);
                border: 1px solid var(--lp-border, #e2e8f0);
                border-radius: 10px;
                padding: 10px 14px;
                display: flex;
                align-items: center;
                gap: 12px;
                min-width: 0;
              }
              .sq-detail-shell .clp-metric-label {
                font-size: 10px;
                font-weight: 700;
                letter-spacing: 0.05em;
                color: var(--lp-text-muted, #94a3b8);
              }
              .sq-detail-shell .clp-metric-value {
                font-size: 13px;
                font-weight: 700;
                color: var(--lp-text-primary, #0f172a);
              }
            `}</style>
            <div className="clp-page clp-page--detail sq-detail-shell">
                {/* 1. COMPACT 48px TOP HEADER */}
                <header className="clp-header">
                    <div className="clp-header-left">
                        <button
                            type="button"
                            className="uiverse-back-btn"
                            onClick={() => {
                                sessionStorage.removeItem('sqFormData');
                                sessionStorage.removeItem('soItemsData');
                                sessionStorage.removeItem('sqTaxesData');
                                sessionStorage.removeItem('soPaymentScheduleData');
                                sessionStorage.removeItem('sqDetailDocId');
                                navigate("/supplier-quotations");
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
                            background: "linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)",
                            color: "#ffffff", display: "flex", alignItems: "center", justifyContent: "center",
                            fontWeight: 700, fontSize: "13px", flexShrink: 0
                        }}>
                            {getInitials(formData.supplier)}
                        </div>
                        <div className="clp-lead-name-col" style={{ display: "flex", flexDirection: "row", alignItems: "center", justifyContent: "flex-start", gap: "8px", minWidth: 0, flex: "1 1 auto", overflow: "hidden" }}>
                            <div className="clp-lead-name-row" style={{ display: "flex", alignItems: "center", justifyContent: "flex-start", gap: "8px", minWidth: 0, flex: "1 1 auto", overflow: "hidden" }}>
                                <span className="clp-lead-name" title={formData.supplier || formData.series} style={{ fontSize: "14px", fontWeight: 700, color: "var(--lp-text-primary, #0f172a)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                                    {formData.supplier || formData.series || getDoctypeAlias("Supplier Quotation")}
                                </span>
                                {formData.series && (
                                    <span className="clp-lead-subtitle" title={formData.series} style={{ fontSize: "12px", color: "var(--lp-text-muted, #64748b)", paddingLeft: "8px", borderLeft: "1px solid var(--lp-border, #e2e8f0)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                                        {formData.series}
                                    </span>
                                )}
                                <span className={`clp-status-pill ${statusBadgeClass}`} style={{ borderRadius: "6px" }}>
                                    <span className="clp-status-dot" />
                                    {formData.status || "Draft"}
                                </span>
                                {isDirty && (
                                    <span className="clp-unsaved-badge" style={{ height: "18px", padding: "0 6px", background: "#fef3c7", color: "#92400e", borderRadius: "6px", fontSize: "10px", fontWeight: 600, display: "inline-flex", alignItems: "center", flexShrink: 0 }}>
                                        Unsaved
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="clp-header-actions">
                        {formData.status === "Submitted" && (
                            <>
                                <div style={{ position: "relative" }}>
                                    <button
                                        type="button"
                                        className="top-create-dropdown-btn"
                                        onClick={() => setIsCreateDropdownOpen(!isCreateDropdownOpen)}
                                        onBlur={() => setTimeout(() => setIsCreateDropdownOpen(false), 200)}
                                        style={{
                                            height: "32px",
                                            padding: "0 12px",
                                            background: "var(--clp-card-bg, #ffffff)",
                                            border: "1px solid var(--clp-border, #e2e8f0)",
                                            borderRadius: "8px",
                                            fontSize: "12px",
                                            fontWeight: 600,
                                            color: "var(--clp-text-primary, #1e293b)",
                                            cursor: "pointer",
                                            display: "inline-flex",
                                            alignItems: "center",
                                            gap: "6px"
                                        }}
                                    >
                                        <Plus size={13} />
                                        <span>Create</span>
                                        <ChevronDown size={13} style={{ transform: isCreateDropdownOpen ? "rotate(180deg)" : "none", transition: "0.2s" }} />
                                    </button>
                                    {isCreateDropdownOpen && (
                                        <div className="clp-more-dropdown-menu" style={{ minWidth: "170px" }}>
                                            <div
                                                className="clp-more-dropdown-item"
                                                onMouseDown={() => {
                                                    const { series: _series, id: _id, doc_status: _docStatus, status: _status, ...cleanFormData } = formData;
                                                    navigate("/purchase-orders/new", { state: { sourceData: { ...cleanFormData, items, taxes, payment_schedule, addresses, tags: `Supplier Quotation:${id}` } } });
                                                }}
                                            >
                                                <ShoppingCart size={14} color="#10b981" />
                                                <span>Purchase Order</span>
                                            </div>
                                        </div>
                                    )}
                                </div>
                                <PermissionGuard doctype="Supplier Quotation" action="cancel">
                                    <button type="button" className="clp-btn-action clp-btn-cancel" onClick={handleCancelDocument}>
                                        <span>Cancel</span>
                                    </button>
                                </PermissionGuard>
                            </>
                        )}

                        {formData.status === "Cancelled" && (
                            <PermissionGuard doctype="Supplier Quotation" action="amend">
                                <button type="button" className="clp-btn-action clp-btn-amend" onClick={handleAmendDocument}>
                                    <span>Amend</span>
                                </button>
                            </PermissionGuard>
                        )}

                        {(!formData.status || formData.status === "Draft") && (
                            (!isSaved || isDirty) ? (
                                <PermissionGuard doctype="Supplier Quotation" action="write">
                                    <button type="button" className="primary-btn-3d clp-save-btn-compact" onClick={handleSubmit}>
                                        <div className="button-outer">
                                            <div className="button-inner">
                                                <span>
                                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}>
                                                        <polyline points="20 6 9 17 4 12" />
                                                    </svg>
                                                    <span>Save</span>
                                                </span>
                                            </div>
                                        </div>
                                    </button>
                                </PermissionGuard>
                            ) : (
                                <PermissionGuard doctype="Supplier Quotation" action="submit">
                                    <button type="button" className="clp-btn-action clp-btn-submit" onClick={handleSubmitDocument}>
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}>
                                            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                                            <polyline points="22 4 12 14.01 9 11.01" />
                                        </svg>
                                        <span>Submit</span>
                                    </button>
                                </PermissionGuard>
                            )
                        )}

                        {/* 3-Dots Action Menu */}
                        <div style={{ position: "relative" }} ref={moreMenuRef}>
                            <button
                                type="button"
                                className="clp-more-menu-btn"
                                onClick={() => setShowMoreMenu(!showMoreMenu)}
                                title="More Options"
                                aria-label="More Actions - Customize Form"
                            >
                                <MoreVertical size={14} />
                            </button>
                            {showMoreMenu && (
                                <div className="clp-more-dropdown-menu" style={{ minWidth: "180px" }}>
                                    <div
                                        className="clp-more-dropdown-item"
                                        onClick={() => {
                                            setShowMoreMenu(false);
                                            handleOpenCustomize();
                                        }}
                                    >
                                        <Settings size={14} />
                                        <span>Customize Form</span>
                                    </div>
                                    <PermissionGuard doctype="Supplier Quotation" action="delete">
                                        <div
                                            className="clp-more-dropdown-item"
                                            style={{ color: "#ef4444" }}
                                            onClick={() => {
                                                setShowMoreMenu(false);
                                                handleDeleteSupplierQuotation();
                                            }}
                                        >
                                            <Trash2 size={14} />
                                            <span>Delete</span>
                                        </div>
                                    </PermissionGuard>
                                </div>
                            )}
                        </div>
                    </div>
                </header>

                {/* 2. METRIC CARDS STRIP (5 Cards) */}
                <div className="clp-metric-strip">
                    <div className="clp-metric-card">
                        <div style={{ width: "34px", height: "34px", borderRadius: "8px", background: "rgba(16, 185, 129, 0.12)", color: "#10b981", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                            <FileText size={17} />
                        </div>
                        <div style={{ minWidth: 0, flex: 1 }}>
                            <div className="clp-metric-label" style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                                <span>QUOTATION ID</span>
                                {isIdCopied && <span style={{ background: "#10b981", color: "#fff", padding: "1px 6px", borderRadius: "4px", fontSize: "10px", fontWeight: 700, textTransform: "none" }}>Copied!</span>}
                            </div>
                            <div className="clp-metric-value" style={{ marginTop: "2px", display: "flex", alignItems: "center", gap: "6px" }}>
                                <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{formData.series || `SUP-${id}`}</span>
                                <button
                                    type="button"
                                    onClick={() => {
                                        const val = formData.series || `SUP-${id}`;
                                        navigator.clipboard.writeText(val);
                                        setIsIdCopied(true);
                                        setTimeout(() => setIsIdCopied(false), 2000);
                                    }}
                                    style={{ background: "none", border: "none", cursor: "pointer", color: isIdCopied ? "#10b981" : "var(--lp-text-muted, #94a3b8)", padding: "2px", display: "inline-flex" }}
                                >
                                    {isIdCopied ? <Check size={13} /> : <Copy size={13} />}
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="clp-metric-card">
                        <div style={{ width: "34px", height: "34px", borderRadius: "8px", background: "rgba(16, 185, 129, 0.12)", color: "#10b981", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                            <DollarSign size={17} />
                        </div>
                        <div style={{ minWidth: 0, flex: 1 }}>
                            <div className="clp-metric-label">GRAND TOTAL</div>
                            <div className="clp-metric-value" style={{ marginTop: "2px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                                {currentCurrency} {Number(formData.grand_total || 0).toFixed(2)}
                            </div>
                        </div>
                    </div>

                    <div className="clp-metric-card">
                        <div style={{ width: "34px", height: "34px", borderRadius: "8px", background: "rgba(37, 99, 235, 0.12)", color: "#2563eb", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                            <Calendar size={17} />
                        </div>
                        <div style={{ minWidth: 0, flex: 1 }}>
                            <div className="clp-metric-label">VALID TILL</div>
                            <div className="clp-metric-value" style={{ marginTop: "2px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                                {formData.valid_till || "Not Set"}
                            </div>
                        </div>
                    </div>

                    <div className="clp-metric-card">
                        <div style={{ width: "34px", height: "34px", borderRadius: "8px", background: "rgba(100, 116, 139, 0.12)", color: "#64748b", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                            <User size={17} />
                        </div>
                        <div style={{ minWidth: 0, flex: 1 }}>
                            <div className="clp-metric-label">SUPPLIER</div>
                            <div className="clp-metric-value" style={{ marginTop: "2px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                                {formData.supplier || "Not Set"}
                            </div>
                        </div>
                    </div>

                    <div className="clp-metric-card">
                        <div style={{ width: "34px", height: "34px", borderRadius: "8px", background: "rgba(100, 116, 139, 0.12)", color: "#64748b", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                            <TrendingUp size={17} />
                        </div>
                        <div style={{ minWidth: 0, flex: 1 }}>
                            <div className="clp-metric-label">STATUS &amp; DATE</div>
                            <div className="clp-metric-value" style={{ marginTop: "2px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                                {formData.status || "Draft"} · {formData.date || "--"}
                            </div>
                        </div>
                    </div>
                </div>

                {/* 3. MAIN WORKSPACE (2 Column Layout) */}
                <main className="clp-workspace">
                    <div className="clp-container">
                        <div className="clp-main-content-layout">
                            {/* LEFT COLUMN: Stepper + Form Sections */}
                            <div className="clp-form-column">
                                <div className="clp-stepper-bar">
                                    {[
                                        { key: "details", num: "01", label: "Quotation Details" },
                                        { key: "Address & Contact", num: "02", label: "Address & Contact" },
                                        { key: "terms", num: "03", label: "Terms & Conditions" },
                                        { key: "More Info", num: "04", label: "More Information" },
                                    ].map((step) => (
                                        <div
                                            key={step.key}
                                            className={`clp-step-item ${activeSection === step.key ? "active" : ""}`}
                                            onClick={() => setActiveSection(step.key)}
                                        >
                                            <div className="clp-step-badge">{step.num}</div>
                                            <div className="clp-step-info">
                                                <span className="clp-step-title">{step.label}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <form onSubmit={handleSubmit} id="supplier-quotation-form">
                                    <fieldset disabled={isReadOnly} style={{ border: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "16px" }}>

                                        {/* ══ DETAILS TAB ══ */}
                                        <div style={{ display: activeSection === "details" ? "flex" : "none", flexDirection: "column", gap: "16px" }}>
                                            {/* 01. Basic Information */}
                                            <section className="clp-section-card" data-section="basic_information" data-section-key="basic_information" data-section-label="Basic Information">
                                                <div id="slot-section-basic_information" className="section-dynamic-slot" style={{ display: "contents" }}></div>
                                                <div className="clp-section-header">
                                                    <div className="clp-section-header-left">
                                                        <div className="clp-section-number-badge">01</div>
                                                        <div className="clp-section-title-wrap">
                                                            <h2 className="clp-section-title">Basic Information</h2>
                                                            <p className="clp-section-desc">Series, Supplier identification, quotation number &amp; dates</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="clp-section-body">
                                                    <div className="clp-grid-2">
                                                        <CustomFormField fieldname="series" label="Series" section="basic_information" customization={sqCustom} showLabel={false}>
                                                            <div className="clp-form-group">
                                                                <label className="clp-label">Series <span className="clp-required-star">*</span></label>
                                                                <SearchableSelect
                                                                    className="clp-input"
                                                                    value={formData.series}
                                                                    onChange={(val) => setFormData({ ...formData, series: val })}
                                                                    options={seriesOptions.map(opt => ({ value: opt.name || opt, label: opt.name || opt }))}
                                                                    placeholder="Select Series..."
                                                                    isReadOnly={isReadOnly}
                                                                />
                                                            </div>
                                                        </CustomFormField>
                                                        <CustomFormField fieldname="status" label="Status" section="basic_information" customization={sqCustom} showLabel={false}>
                                                            <div className="clp-form-group">
                                                                <label className="clp-label">Status</label>
                                                                <input disabled={isReadOnly} type="text" className="clp-input" value={formData.status || "Draft"} readOnly />
                                                            </div>
                                                        </CustomFormField>
                                                        <CustomFormField fieldname="supplier" label="Supplier" section="basic_information" customization={sqCustom} showLabel={false}>
                                                            <div className="clp-form-group">
                                                                <label className="clp-label">Supplier <span className="clp-required-star">*</span></label>
                                                                <SearchableSelect
                                                                    className="clp-input"
                                                                    value={formData.supplier}
                                                                    onChange={(val) => setFormData({ ...formData, supplier: val })}
                                                                    options={(suppliers || []).map(s => ({ value: s.supplier_name || s.name || s.id, label: s.supplier_name || s.name }))}
                                                                    placeholder="Select a supplier..."
                                                                    isReadOnly={isReadOnly}
                                                                    onCreateNew={() => navigate("/create-supplier", { state: { returnTo: location.pathname, returnUrl: location.pathname } })}
                                                                    createNewText="+ Create a new Supplier"
                                                                />
                                                            </div>
                                                        </CustomFormField>
                                                        <CustomFormField fieldname="date" label="Date" section="basic_information" customization={sqCustom} showLabel={false}>
                                                            <div className="clp-form-group">
                                                                <label className="clp-label">Date <span className="clp-required-star">*</span></label>
                                                                <input disabled={isReadOnly} type="date" className="clp-input" value={formData.date || ""} onChange={(e) => setFormData({ ...formData, date: e.target.value })} readOnly={isReadOnly} />
                                                            </div>
                                                        </CustomFormField>
                                                        <CustomFormField fieldname="quotation_number" label="Quotation Number" section="basic_information" customization={sqCustom} showLabel={false}>
                                                            <div className="clp-form-group">
                                                                <label className="clp-label">Quotation Number</label>
                                                                <input disabled={isReadOnly} type="text" className="clp-input" value={formData.quotation_number || ""} onChange={(e) => setFormData({ ...formData, quotation_number: e.target.value })} readOnly={isReadOnly} />
                                                            </div>
                                                        </CustomFormField>
                                                        <CustomFormField fieldname="valid_till" label="Valid Till" section="basic_information" customization={sqCustom} showLabel={false}>
                                                            <div className="clp-form-group">
                                                                <label className="clp-label">Valid Till</label>
                                                                <input disabled={isReadOnly} type="date" className="clp-input" value={formData.valid_till || ""} onChange={(e) => setFormData({ ...formData, valid_till: e.target.value })} readOnly={isReadOnly} />
                                                            </div>
                                                        </CustomFormField>
                                                    </div>
                                                    {renderCustomFieldsForSection("basic_information")}
                                                </div>
                                            </section>

                                            {/* 02. Accounting Dimensions */}
                                            <section className="clp-section-card" data-section="accounting_dimensions" data-section-key="accounting_dimensions" data-section-label="Accounting Dimensions">
                                                <div id="slot-section-accounting_dimensions" className="section-dynamic-slot" style={{ display: "contents" }}></div>
                                                <div className="clp-section-header">
                                                    <div className="clp-section-header-left">
                                                        <div className="clp-section-number-badge">02</div>
                                                        <div className="clp-section-title-wrap">
                                                            <h2 className="clp-section-title">Accounting Dimensions</h2>
                                                            <p className="clp-section-desc">Cost center and project allocation</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="clp-section-body">
                                                    <div className="clp-grid-2">
                                                        <CustomFormField fieldname="cost_center" label="Cost Center" section="accounting_dimensions" customization={sqCustom} showLabel={false}>
                                                            <div className="clp-form-group">
                                                                <label className="clp-label">Cost Center</label>
                                                                <SearchableSelect
                                                                    className="clp-input"
                                                                    value={formData.cost_center}
                                                                    onChange={(val) => setFormData({ ...formData, cost_center: val })}
                                                                    options={costCenters.map(c => ({ value: c.title || c.cost_center_name || c.id, label: c.title || c.cost_center_name }))}
                                                                    placeholder="Select Cost Center..."
                                                                    isReadOnly={isReadOnly}
                                                                    onCreateNew={() => navigate("/cost-centers/new", { state: { returnUrl: location.pathname } })}
                                                                    createNewText="+ Create new Cost Center"
                                                                />
                                                            </div>
                                                        </CustomFormField>
                                                        <CustomFormField fieldname="project" label="Project" section="accounting_dimensions" customization={sqCustom} showLabel={false}>
                                                            <div className="clp-form-group">
                                                                <label className="clp-label">Project</label>
                                                                <SearchableSelect
                                                                    className="clp-input"
                                                                    value={formData.project}
                                                                    onChange={(val) => setFormData({ ...formData, project: val })}
                                                                    options={projects.map(p => ({ value: p.project_name || p.id, label: p.project_name }))}
                                                                    placeholder="Select Project..."
                                                                    isReadOnly={isReadOnly}
                                                                    onCreateNew={() => navigate("/create-project", { state: { returnTo: location.pathname } })}
                                                                    createNewText="+ Create new Project"
                                                                />
                                                            </div>
                                                        </CustomFormField>
                                                    </div>
                                                    {renderCustomFieldsForSection("accounting_dimensions")}
                                                </div>
                                            </section>

                                            {/* 03. Currency and Price List */}
                                            <section className="clp-section-card" data-section="currency_and_price_list" data-section-key="currency_and_price_list" data-section-label="Currency and Price List">
                                                <div id="slot-section-currency_and_price_list" className="section-dynamic-slot" style={{ display: "contents" }}></div>
                                                <div className="clp-section-header">
                                                    <div className="clp-section-header-left">
                                                        <div className="clp-section-number-badge">03</div>
                                                        <div className="clp-section-title-wrap">
                                                            <h2 className="clp-section-title">Currency &amp; Price List</h2>
                                                            <p className="clp-section-desc">Quotation currency, price list &amp; exchange rates</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="clp-section-body">
                                                    <div className="clp-grid-2">
                                                        <CustomFormField fieldname="currency" label="Currency" section="currency_and_price_list" customization={sqCustom} showLabel={false}>
                                                            <div className="clp-form-group">
                                                                <label className="clp-label">Currency <span className="clp-required-star">*</span></label>
                                                                <SearchableSelect
                                                                    className="clp-input"
                                                                    value={formData.currency}
                                                                    onChange={(val) => {
                                                                        setFormData({ ...formData, currency: val });
                                                                        if (val) fetchExchangeRate(val);
                                                                    }}
                                                                    options={currencies.map(c => ({ value: c.currency_name || c.id, label: c.currency_name }))}
                                                                    placeholder="Select Currency..."
                                                                    isReadOnly={isReadOnly}
                                                                />
                                                            </div>
                                                        </CustomFormField>
                                                        <CustomFormField fieldname="price_list" label="Price List" section="currency_and_price_list" customization={sqCustom} showLabel={false}>
                                                            <div className="clp-form-group">
                                                                <label className="clp-label">Price List</label>
                                                                <SearchableSelect
                                                                    className="clp-input"
                                                                    value={formData.price_list}
                                                                    onChange={(val) => setFormData({ ...formData, price_list: val })}
                                                                    options={priceLists.map(p => ({ value: p.price_list_name || p.id, label: p.price_list_name }))}
                                                                    placeholder="Select Price List..."
                                                                    isReadOnly={isReadOnly}
                                                                    onCreateNew={() => navigate("/price-lists/new", { state: { returnUrl: location.pathname } })}
                                                                    createNewText="+ Create new Price List"
                                                                />
                                                            </div>
                                                        </CustomFormField>
                                                        {formData.currency && companyCurrency && formData.currency !== companyCurrency && (
                                                            <>
                                                                <div className="clp-form-group">
                                                                    <label className="clp-label">Exchange Rate</label>
                                                                    <input
                                                                        type="number"
                                                                        className="clp-input"
                                                                        style={{ textAlign: "right" }}
                                                                        value={formData.exchange_rate || 1}
                                                                        onChange={(e) => setFormData(prev => ({ ...prev, exchange_rate: parseFloat(e.target.value) || 1 }))}
                                                                        readOnly={isReadOnly}
                                                                    />
                                                                    <span style={{ fontSize: "11px", color: "var(--lp-text-muted, #64748b)", marginTop: "4px" }}>
                                                                        1 {formData.currency} = {formData.exchange_rate} {companyCurrency}
                                                                    </span>
                                                                </div>
                                                                <div className="clp-form-group">
                                                                    <label className="clp-label">Base Currency</label>
                                                                    <input type="text" className="clp-input" value={companyCurrency} readOnly />
                                                                </div>
                                                                <div className="clp-form-group">
                                                                    <label className="clp-label">Base Amount ({companyCurrency})</label>
                                                                    <input type="number" className="clp-input" style={{ textAlign: "right" }} value={Number(formData.base_amount || 0).toFixed(2)} readOnly />
                                                                </div>
                                                            </>
                                                        )}
                                                    </div>
                                                    {renderCustomFieldsForSection("currency_and_price_list")}
                                                </div>
                                            </section>

                                            {/* 04. Items */}
                                            <section className="clp-section-card" data-section="items" data-section-key="items" data-section-label="Items">
                                                <div id="slot-section-items" className="section-dynamic-slot" style={{ display: "contents" }}></div>
                                                <div className="clp-section-header">
                                                    <div className="clp-section-header-left">
                                                        <div className="clp-section-number-badge">04</div>
                                                        <div className="clp-section-title-wrap">
                                                            <h2 className="clp-section-title">Item Details</h2>
                                                            <p className="clp-section-desc">Manage line items and quantities</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="clp-section-body">
                                                    <ItemTable items={items} setItems={setItems} isReadOnly={isReadOnly} sectionNumber={4} currency={currentCurrency} />
                                                    {renderCustomFieldsForSection("items")}
                                                </div>
                                            </section>

                                            {/* 05. Taxes and Charges */}
                                            <section className="clp-section-card" data-section="taxes_and_charges" data-section-key="taxes_and_charges" data-section-label="Taxes and Charges">
                                                <div id="slot-section-taxes_and_charges" className="section-dynamic-slot" style={{ display: "contents" }}></div>
                                                <div className="clp-section-header">
                                                    <div className="clp-section-header-left">
                                                        <div className="clp-section-number-badge">05</div>
                                                        <div className="clp-section-title-wrap">
                                                            <h2 className="clp-section-title">Taxes &amp; Charges</h2>
                                                            <p className="clp-section-desc">Tax category, templates and calculation table</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="clp-section-body">
                                                    <div className="clp-grid-2">
                                                        <CustomFormField fieldname="tax_category" label="Tax Category" section="taxes_and_charges" customization={sqCustom} showLabel={false}>
                                                            <div className="clp-form-group">
                                                                <label className="clp-label">Tax Category</label>
                                                                <SearchableSelect
                                                                    className="clp-input"
                                                                    value={formData.tax_category}
                                                                    onChange={(val) => setFormData({ ...formData, tax_category: val })}
                                                                    options={taxCategories.map(t => ({ value: t.title || t.tax_category_name || t.id, label: t.title || t.tax_category_name }))}
                                                                    placeholder="Select Tax Category..."
                                                                    isReadOnly={isReadOnly}
                                                                    onCreateNew={() => navigate("/create-tax-category", { state: { returnUrl: location.pathname } })}
                                                                    createNewText="+ Create new Tax Category"
                                                                />
                                                            </div>
                                                        </CustomFormField>
                                                        <CustomFormField fieldname="taxes_template" label="Purchase Taxes and Charges Template" section="taxes_and_charges" customization={sqCustom} showLabel={false}>
                                                            <div className="clp-form-group">
                                                                <label className="clp-label">Purchase Taxes and Charges Template</label>
                                                                <SearchableSelect
                                                                    className="clp-input"
                                                                    value={formData.taxes_template || formData.purchase_taxes_and_charges_template || ""}
                                                                    onChange={(val) => {
                                                                        setFormData({ ...formData, taxes_template: val, purchase_taxes_and_charges_template: val });
                                                                        fetchAndApplyTaxTemplate(val, purchaseTaxesTemplates, setTaxes);
                                                                    }}
                                                                    options={(purchaseTaxesTemplates || []).map(t => ({ value: t.title || t.template_name || t.name || String(t.id || ""), label: t.title || t.template_name || t.name || String(t.id || "") }))}
                                                                    placeholder="Select Template..."
                                                                    isReadOnly={isReadOnly}
                                                                    onCreateNew={() => navigate("/purchase-taxes-templates/new", { state: { returnUrl: location.pathname } })}
                                                                    createNewText="+ Create new Template"
                                                                />
                                                            </div>
                                                        </CustomFormField>
                                                    </div>

                                                    <div style={{ marginTop: "16px" }}>
                                                        <PurchaseTaxTable
                                                            taxes={taxes}
                                                            setTaxes={setTaxes}
                                                            subtotal={formData.subtotal || 0}
                                                            totalQuantity={formData.total_quantity || 0}
                                                            isReadOnly={isReadOnly}
                                                        />
                                                    </div>

                                                    <div className="clp-grid-2" style={{ marginTop: "16px" }}>
                                                        <div className="clp-form-group">
                                                            <label className="clp-label">Taxes and Charges Added ({currentCurrency})</label>
                                                            <input disabled={isReadOnly} type="text" className="clp-input" style={{ textAlign: "right" }} value={`${currentCurrency} ${Number(formData.taxes_and_charges_added || 0).toFixed(2)}`} readOnly />
                                                        </div>
                                                        <div className="clp-form-group">
                                                            <label className="clp-label">Taxes and Charges Deducted ({currentCurrency})</label>
                                                            <input disabled={isReadOnly} type="text" className="clp-input" style={{ textAlign: "right" }} value={`${currentCurrency} ${Number(formData.taxes_and_charges_deducted || 0).toFixed(2)}`} readOnly />
                                                        </div>
                                                        <div className="clp-form-group">
                                                            <label className="clp-label">Total Taxes and Charges ({currentCurrency})</label>
                                                            <input disabled={isReadOnly} type="text" className="clp-input" style={{ textAlign: "right", fontWeight: 600 }} value={`${currentCurrency} ${Number(formData.total_taxes || 0).toFixed(2)}`} readOnly />
                                                        </div>
                                                    </div>
                                                    {renderCustomFieldsForSection("taxes_and_charges")}
                                                </div>
                                            </section>

                                            {/* 06. Additional Discount */}
                                            <section className="clp-section-card" data-section="additional_discount" data-section-key="additional_discount" data-section-label="Additional Discount">
                                                <div id="slot-section-additional_discount" className="section-dynamic-slot" style={{ display: "contents" }}></div>
                                                <div className="clp-section-header">
                                                    <div className="clp-section-header-left">
                                                        <div className="clp-section-number-badge">06</div>
                                                        <div className="clp-section-title-wrap">
                                                            <h2 className="clp-section-title">Additional Discount</h2>
                                                            <p className="clp-section-desc">Percentage or flat discount configuration</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="clp-section-body">
                                                    <div className="clp-grid-2">
                                                        <CustomFormField fieldname="apply_additional_discount_on" label="Apply Additional Discount On" section="additional_discount" customization={sqCustom} showLabel={false}>
                                                            <div className="clp-form-group">
                                                                <label className="clp-label">Apply Additional Discount On</label>
                                                                <select disabled={isReadOnly} className="clp-input" value={formData.apply_additional_discount_on || "Grand Total"} onChange={(e) => setFormData({ ...formData, apply_additional_discount_on: e.target.value })}>
                                                                    <option value="Grand Total">Grand Total</option>
                                                                    <option value="Net Total">Net Total</option>
                                                                </select>
                                                            </div>
                                                        </CustomFormField>
                                                        <CustomFormField fieldname="additional_discount_percentage" label="Additional Discount Percentage" section="additional_discount" customization={sqCustom} showLabel={false}>
                                                            <div className="clp-form-group">
                                                                <label className="clp-label">Additional Discount Percentage</label>
                                                                <input
                                                                    disabled={isReadOnly}
                                                                    type="number"
                                                                    step="0.01"
                                                                    className="clp-input"
                                                                    style={{ textAlign: "right" }}
                                                                    value={formData.additional_discount_percentage ?? 0}
                                                                    onFocus={(e) => { if (Number(e.target.value) === 0) setFormData(prev => ({ ...prev, additional_discount_percentage: "" })); }}
                                                                    onChange={(e) => setFormData({ ...formData, additional_discount_percentage: e.target.value })}
                                                                    onBlur={(e) => { if (e.target.value === "") setFormData(prev => ({ ...prev, additional_discount_percentage: 0 })); }}
                                                                    readOnly={isReadOnly}
                                                                />
                                                            </div>
                                                        </CustomFormField>
                                                        <CustomFormField fieldname="additional_discount_amount" label="Additional Discount Amount" section="additional_discount" customization={sqCustom} showLabel={false}>
                                                            <div className="clp-form-group">
                                                                <label className="clp-label">Additional Discount Amount ({currentCurrency})</label>
                                                                <input
                                                                    disabled={isReadOnly}
                                                                    type="number"
                                                                    step="0.01"
                                                                    className="clp-input"
                                                                    style={{ textAlign: "right" }}
                                                                    value={formData.additional_discount_amount ?? 0}
                                                                    onFocus={(e) => { if (Number(e.target.value) === 0) setFormData(prev => ({ ...prev, additional_discount_amount: "" })); }}
                                                                    onChange={(e) => setFormData({ ...formData, additional_discount_amount: e.target.value })}
                                                                    onBlur={(e) => { if (e.target.value === "") setFormData(prev => ({ ...prev, additional_discount_amount: 0 })); }}
                                                                    readOnly={isReadOnly}
                                                                />
                                                            </div>
                                                        </CustomFormField>
                                                    </div>
                                                    {renderCustomFieldsForSection("additional_discount")}
                                                </div>
                                            </section>

                                            {/* 07. Totals */}
                                            <section className="clp-section-card" data-section="totals" data-section-key="totals" data-section-label="Totals">
                                                <div id="slot-section-totals" className="section-dynamic-slot" style={{ display: "contents" }}></div>
                                                <div className="clp-section-header">
                                                    <div className="clp-section-header-left">
                                                        <div className="clp-section-number-badge">07</div>
                                                        <div className="clp-section-title-wrap">
                                                            <h2 className="clp-section-title">Totals</h2>
                                                            <p className="clp-section-desc">Grand total and rounding summary</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="clp-section-body">
                                                    <div className="clp-grid-2">
                                                        <div className="clp-form-group">
                                                            <label className="clp-label">Grand Total ({currentCurrency})</label>
                                                            <input disabled={isReadOnly} type="text" className="clp-input" style={{ textAlign: "right", fontWeight: 700 }} value={`${currentCurrency} ${Number(formData.grand_total || 0).toFixed(2)}`} readOnly />
                                                        </div>
                                                        {!formData.disable_rounded_total && (
                                                            <>
                                                                <div className="clp-form-group">
                                                                    <label className="clp-label">Rounding Adjustment ({currentCurrency})</label>
                                                                    <input disabled={isReadOnly} type="text" className="clp-input" style={{ textAlign: "right" }} value={`${currentCurrency} ${Number(formData.rounding_adjustment || 0).toFixed(2)}`} readOnly />
                                                                </div>
                                                                <div className="clp-form-group">
                                                                    <label className="clp-label">Rounded Total ({currentCurrency})</label>
                                                                    <input disabled={isReadOnly} type="text" className="clp-input" style={{ textAlign: "right", fontWeight: 600 }} value={`${currentCurrency} ${Number(formData.rounded_total || 0).toFixed(2)}`} readOnly />
                                                                </div>
                                                            </>
                                                        )}
                                                        <div className="clp-form-group" style={{ justifyContent: "center", paddingTop: "18px" }}>
                                                            <ToggleSwitch
                                                                checked={!!formData.disable_rounded_total}
                                                                onChange={(e) => setFormData({ ...formData, disable_rounded_total: e.target.checked })}
                                                                disabled={isReadOnly}
                                                                label="Disable Rounded Total"
                                                            />
                                                        </div>
                                                    </div>
                                                    {renderCustomFieldsForSection("totals")}
                                                </div>
                                            </section>

                                            {/* Connections */}
                                            <ConnectionsSection
                                                title="Connections"
                                                subtitle={`Linked supplier (${supplierCount}) and purchase order (${purchaseOrderCount}) records`}
                                                connections={[
                                                    {
                                                        key: "supplier",
                                                        label: "Supplier",
                                                        count: supplierCount,
                                                        unit: supplierCount === 1 ? "record" : "records",
                                                        color: "#8b5cf6",
                                                        bgColor: "rgba(139, 92, 246, 0.12)",
                                                        icon: <User size={18} />,
                                                        onClick: () => {
                                                            sessionStorage.setItem("returnToSQScreen", "true");
                                                            navigate(`/suppliers?supplier_quotation_id=${id}`);
                                                        },
                                                        onCreate: () => navigate(`/suppliers/new?supplier_quotation_id=${id}`),
                                                        createTitle: "Create Supplier",
                                                        viewTitle: "View linked Suppliers",
                                                    },
                                                    {
                                                        key: "purchase_order",
                                                        label: "Purchase Order",
                                                        count: purchaseOrderCount,
                                                        unit: purchaseOrderCount === 1 ? "order" : "orders",
                                                        color: "#059669",
                                                        bgColor: "rgba(5, 150, 105, 0.12)",
                                                        icon: <ShoppingCart size={18} />,
                                                        onClick: () => {
                                                            sessionStorage.setItem("returnToSQScreen", "true");
                                                            navigate(`/purchase-orders?supplier_quotation_id=${id}`);
                                                        },
                                                        onCreate: () => {
                                                            const { series: _series, id: _id, doc_status: _docStatus, status: _status, ...cleanFormData } = formData;
                                                            navigate(`/purchase-orders/new?supplier_quotation_id=${id}`, {
                                                                state: {
                                                                    sourceData: {
                                                                        ...cleanFormData,
                                                                        items,
                                                                        taxes,
                                                                        payment_schedule,
                                                                        addresses,
                                                                        tags: `Supplier Quotation:${id}`
                                                                    }
                                                                }
                                                            });
                                                        },
                                                        createTitle: "Create Purchase Order",
                                                        viewTitle: "View linked Purchase Orders",
                                                    },
                                                ]}
                                            />
                                        </div>

                                        {/* ══ ADDRESS & CONTACT TAB ══ */}
                                        <div style={{ display: activeSection === "Address & Contact" ? "flex" : "none", flexDirection: "column", gap: "16px" }}>
                                            <section className="clp-section-card" data-section="address_and_contact" data-section-key="address_and_contact" data-section-label="Address & Contact">
                                                <div id="slot-section-address_and_contact" className="section-dynamic-slot" style={{ display: "contents" }}></div>
                                                <div className="clp-section-header">
                                                    <div className="clp-section-header-left">
                                                        <div className="clp-section-number-badge">01</div>
                                                        <div className="clp-section-title-wrap">
                                                            <h2 className="clp-section-title">Address &amp; Contact</h2>
                                                            <p className="clp-section-desc">Dynamic mapped office locations</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="clp-section-body">
                                                    <GlobalAddressSection addresses={addresses} setAddresses={setAddresses} isReadOnly={isReadOnly} />
                                                    {renderCustomFieldsForSection("address_and_contact")}
                                                </div>
                                            </section>
                                        </div>

                                        {/* ══ TERMS TAB ══ */}
                                        <div style={{ display: activeSection === "terms" ? "flex" : "none", flexDirection: "column", gap: "16px" }}>
                                            <section className="clp-section-card" data-section="terms" data-section-key="terms" data-section-label="Terms & Conditions">
                                                <div id="slot-section-terms" className="section-dynamic-slot" style={{ display: "contents" }}></div>
                                                <div className="clp-section-header">
                                                    <div className="clp-section-header-left">
                                                        <div className="clp-section-number-badge">01</div>
                                                        <div className="clp-section-title-wrap">
                                                            <h2 className="clp-section-title">Terms &amp; Conditions</h2>
                                                            <p className="clp-section-desc">Terms and conditions details</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="clp-section-body">
                                                    <TermsandCondition
                                                        tcName={formData.tc_name}
                                                        onTcNameChange={(val) => handleChange({ target: { name: "tc_name", value: val } })}
                                                        tcDetails={tcDetails}
                                                        onTcDetailsChange={setTcDetails}
                                                        termsList={termsList}
                                                        isReadOnly={false}
                                                    />
                                                    {renderCustomFieldsForSection("terms")}
                                                </div>
                                            </section>
                                        </div>

                                        {/* ══ MORE INFO TAB ══ */}
                                        <div style={{ display: activeSection === "More Info" ? "flex" : "none", flexDirection: "column", gap: "16px" }}>
                                            <section className="clp-section-card" data-section="printing_settings" data-section-key="printing_settings" data-section-label="Printing Settings">
                                                <div id="slot-section-printing_settings" className="section-dynamic-slot" style={{ display: "contents" }}></div>
                                                <div className="clp-section-header">
                                                    <div className="clp-section-header-left">
                                                        <div className="clp-section-number-badge">01</div>
                                                        <div className="clp-section-title-wrap">
                                                            <h2 className="clp-section-title">Printing Settings</h2>
                                                            <p className="clp-section-desc">Letter head, print heading and grouping</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="clp-section-body">
                                                    <div className="clp-grid-2">
                                                        <CustomFormField fieldname="letter_head" label="Letter Head" section="printing_settings" customization={sqCustom} showLabel={false}>
                                                            <div className="clp-form-group">
                                                                <label className="clp-label">Letter Head</label>
                                                                <input disabled={isReadOnly} type="text" className="clp-input" value={formData.letter_head || ""} onChange={(e) => setFormData({ ...formData, letter_head: e.target.value })} readOnly={isReadOnly} />
                                                            </div>
                                                        </CustomFormField>
                                                        <CustomFormField fieldname="print_heading" label="Print Heading" section="printing_settings" customization={sqCustom} showLabel={false}>
                                                            <div className="clp-form-group">
                                                                <label className="clp-label">Print Heading</label>
                                                                <input disabled={isReadOnly} type="text" className="clp-input" value={formData.print_heading || ""} onChange={(e) => setFormData({ ...formData, print_heading: e.target.value })} readOnly={isReadOnly} />
                                                            </div>
                                                        </CustomFormField>
                                                        <div className="clp-form-group">
                                                            <ToggleSwitch
                                                                checked={!!formData.group_same_items}
                                                                onChange={(e) => setFormData({ ...formData, group_same_items: e.target.checked })}
                                                                disabled={isReadOnly}
                                                                label="Group same items"
                                                            />
                                                        </div>
                                                    </div>
                                                    {renderCustomFieldsForSection("printing_settings")}
                                                </div>
                                            </section>

                                            <section className="clp-section-card" data-section="additional_info" data-section-key="additional_info" data-section-label="Additional Info">
                                                <div id="slot-section-additional_info" className="section-dynamic-slot" style={{ display: "contents" }}></div>
                                                <div className="clp-section-header">
                                                    <div className="clp-section-header-left">
                                                        <div className="clp-section-number-badge">02</div>
                                                        <div className="clp-section-title-wrap">
                                                            <h2 className="clp-section-title">Additional Info</h2>
                                                            <p className="clp-section-desc">Subcontracting settings</p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="clp-section-body">
                                                    <div className="clp-grid-2">
                                                        <CustomFormField fieldname="is_subcontracted" label="Is Subcontracted" section="additional_info" customization={sqCustom} showLabel={false}>
                                                            <div className="clp-form-group">
                                                                <ToggleSwitch
                                                                    checked={!!formData.is_subcontracted}
                                                                    onChange={(e) => setFormData({ ...formData, is_subcontracted: e.target.checked })}
                                                                    disabled={isReadOnly}
                                                                    label="Is Subcontracted"
                                                                />
                                                            </div>
                                                        </CustomFormField>
                                                    </div>
                                                    {renderCustomFieldsForSection("additional_info")}
                                                </div>
                                            </section>
                                        </div>

                                        {getCustomSections().map(renderCustomSection)}

                                        {/* Hidden file input for Attachments */}
                                        <input
                                            type="file"
                                            id="so-attachment-upload"
                                            style={{ display: "none" }}
                                            multiple
                                            onChange={handlePendingFileUpload}
                                            disabled={isReadOnly}
                                        />
                                    </fieldset>
                                </form>
                            </div>

                            {/* RIGHT COLUMN: Live Summary Sidebar & Record Utilities */}
                            <aside className="clp-live-summary-sidebar">
                                <div className="clp-summary-header">
                                    <div className="clp-summary-header-left">
                                        <Sparkles size={16} className="clp-summary-sparkle-icon" />
                                        <span>Live Summary</span>
                                    </div>
                                    <span className="clp-summary-doctype-badge" style={{ borderRadius: "6px" }}>Supplier Quotation</span>
                                </div>

                                {/* 4 Action Buttons: Call, Email, Edit, Delete */}
                                <div className="clp-summary-actions-grid">
                                    <a
                                        href={supplierPhone ? `tel:${supplierPhone}` : undefined}
                                        className="clp-summary-action-btn"
                                        title={supplierPhone ? `Call: ${supplierPhone}` : "No phone number configured"}
                                        style={{ pointerEvents: supplierPhone ? "auto" : "none", opacity: supplierPhone ? 1 : 0.45 }}
                                        onClick={(e) => !supplierPhone && e.preventDefault()}
                                    >
                                        <span className="clp-summary-action-icon call"><Phone size={15} /></span>
                                        <span className="clp-summary-action-label">Call</span>
                                    </a>
                                    <button
                                        type="button"
                                        className="clp-summary-action-btn"
                                        title={supplierEmail ? `Email: ${supplierEmail}` : "No email address configured"}
                                        style={{ opacity: supplierEmail ? 1 : 0.45 }}
                                        onClick={() => {
                                            if (supplierEmail) {
                                                window.location.href = `mailto:${supplierEmail}`;
                                            } else {
                                                alert("No email address configured for this supplier.");
                                            }
                                        }}
                                    >
                                        <span className="clp-summary-action-icon email"><Mail size={15} /></span>
                                        <span className="clp-summary-action-label">Email</span>
                                    </button>
                                    <button
                                        type="button"
                                        className="clp-summary-action-btn"
                                        title="Edit Supplier Quotation Details"
                                        onClick={() => setActiveSection("details")}
                                    >
                                        <span className="clp-summary-action-icon edit"><Edit3 size={15} /></span>
                                        <span className="clp-summary-action-label">Edit</span>
                                    </button>
                                    <button
                                        type="button"
                                        className="clp-summary-action-btn"
                                        title="Delete Supplier Quotation"
                                        onClick={handleDeleteSupplierQuotation}
                                    >
                                        <span className="clp-summary-action-icon delete"><Trash2 size={15} /></span>
                                        <span className="clp-summary-action-label">Delete</span>
                                    </button>
                                </div>

                                {/* Identity Header */}
                                <div className="clp-summary-identity-header" style={{ padding: "12px 14px 10px", display: "flex", alignItems: "center", gap: "11px", borderBottom: "1px solid var(--lp-border-subtle, #EEF1F6)", background: "var(--lp-bg-card, #ffffff)" }}>
                                    <div className="clp-summary-avatar" style={{ width: "38px", height: "38px", borderRadius: "50%", background: "rgba(0, 168, 120, 0.15)", color: "#00A878", fontWeight: 700, fontSize: "13.5px", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                                        {getInitials(formData.supplier)}
                                    </div>
                                    <div style={{ minWidth: 0, flex: 1 }}>
                                        <h3 className="clp-summary-identity-name" style={{ margin: 0, fontSize: "13.5px", fontWeight: 700, color: "var(--lp-text-primary, #0f172a)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                                            {formData.supplier || formData.series || "Supplier Quotation"}
                                        </h3>
                                        <span className="clp-summary-identity-sub" style={{ fontSize: "11px", color: "var(--lp-text-secondary, #64748b)", display: "block", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                                            {formData.series || `SUP-${id}`} · {formData.status || "Draft"}
                                        </span>
                                    </div>
                                </div>

                                {/* Accordion Sections List */}
                                <div className="clp-summary-accordion-list">
                                    <div className={`clp-summary-section-box ${openSummarySections.financial ? "is-active-step" : ""}`}>
                                        <div className="clp-summary-section-header" onClick={() => toggleSummarySection("financial")}>
                                            <div className="clp-summary-section-title-wrap">
                                                {openSummarySections.financial ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                                                <DollarSign size={13} color="var(--lp-accent-primary, #2563eb)" />
                                                <span>Financial &amp; Totals</span>
                                            </div>
                                            <span className="clp-summary-count-badge has-filled" style={{ width: "auto", padding: "0 6px", borderRadius: "6px", fontSize: "10.5px" }}>
                                                {currentCurrency || "INR"}
                                            </span>
                                        </div>
                                        {openSummarySections.financial && (
                                            <div className="clp-summary-section-body">
                                                <div className="clp-summary-field-row">
                                                    <span className="clp-summary-field-label">Total Quantity</span>
                                                    <span className="clp-summary-field-val">{items.reduce((s, it) => s + (parseFloat(it.qty) || 0), 0)}</span>
                                                </div>
                                                <div className="clp-summary-field-row">
                                                    <span className="clp-summary-field-label">Subtotal</span>
                                                    <span className="clp-summary-field-val">{currentCurrency} {Number(formData.subtotal || 0).toFixed(2)}</span>
                                                </div>
                                                <div className="clp-summary-field-row">
                                                    <span className="clp-summary-field-label">Taxes &amp; Charges</span>
                                                    <span className="clp-summary-field-val">{currentCurrency} {Number(formData.total_taxes || 0).toFixed(2)}</span>
                                                </div>
                                                <div className="clp-summary-field-row" style={{ borderTop: "1px solid var(--lp-border-subtle, #EEF1F6)", paddingTop: "6px", marginTop: "2px" }}>
                                                    <span className="clp-summary-field-label" style={{ fontWeight: 700, color: "var(--lp-text-primary)" }}>Grand Total</span>
                                                    <span className="clp-summary-field-val" style={{ color: "var(--lp-accent-primary, #2563eb)", fontWeight: 800, fontSize: "13px" }}>
                                                        {currentCurrency} {Number(formData.grand_total || 0).toFixed(2)}
                                                    </span>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    <div className={`clp-summary-section-box ${openSummarySections.details ? "is-active-step" : ""}`}>
                                        <div className="clp-summary-section-header" onClick={() => toggleSummarySection("details")}>
                                            <div className="clp-summary-section-title-wrap">
                                                {openSummarySections.details ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                                                <FileText size={13} color="var(--lp-accent-primary, #2563eb)" />
                                                <span>Quotation &amp; Supplier Details</span>
                                            </div>
                                            <span className="clp-summary-count-badge has-filled" style={{ width: "auto", padding: "0 6px", borderRadius: "6px", fontSize: "10px" }}>
                                                {formData.status || "Draft"}
                                            </span>
                                        </div>
                                        {openSummarySections.details && (
                                            <div className="clp-summary-section-body">
                                                <div className="clp-summary-field-row">
                                                    <span className="clp-summary-field-label">Series</span>
                                                    <span className="clp-summary-field-val">{formData.series || "--"}</span>
                                                </div>
                                                <div className="clp-summary-field-row">
                                                    <span className="clp-summary-field-label">Supplier</span>
                                                    <span className="clp-summary-field-val">{formData.supplier || "--"}</span>
                                                </div>
                                                <div className="clp-summary-field-row">
                                                    <span className="clp-summary-field-label">Date</span>
                                                    <span className="clp-summary-field-val">{formData.date || "--"}</span>
                                                </div>
                                                <div className="clp-summary-field-row">
                                                    <span className="clp-summary-field-label">Valid Till</span>
                                                    <span className="clp-summary-field-val">{formData.valid_till || "--"}</span>
                                                </div>
                                                <div className="clp-summary-field-row">
                                                    <span className="clp-summary-field-label">Price List</span>
                                                    <span className="clp-summary-field-val">{formData.price_list || "--"}</span>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    <div className={`clp-summary-section-box ${openSummarySections.items ? "is-active-step" : ""}`}>
                                        <div className="clp-summary-section-header" onClick={() => toggleSummarySection("items")}>
                                            <div className="clp-summary-section-title-wrap">
                                                {openSummarySections.items ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                                                <Package size={13} color="var(--lp-accent-primary, #2563eb)" />
                                                <span>Items &amp; Pricing</span>
                                            </div>
                                            <span className="clp-summary-count-badge has-filled" style={{ width: "auto", padding: "0 6px", borderRadius: "6px", fontSize: "10px" }}>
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
                                                    <span className="clp-summary-field-label">Currency</span>
                                                    <span className="clp-summary-field-val">{currentCurrency || "--"}</span>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    <div className={`clp-summary-section-box ${openSummarySections.addresses ? "is-active-step" : ""}`}>
                                        <div className="clp-summary-section-header" onClick={() => toggleSummarySection("addresses")}>
                                            <div className="clp-summary-section-title-wrap">
                                                {openSummarySections.addresses ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                                                <MapPin size={13} color="var(--lp-accent-primary, #2563eb)" />
                                                <span>Addresses &amp; Terms</span>
                                            </div>
                                            <span className="clp-summary-count-badge has-filled" style={{ width: "auto", padding: "0 6px", borderRadius: "6px", fontSize: "10px" }}>
                                                {(addresses || []).length} addr
                                            </span>
                                        </div>
                                        {openSummarySections.addresses && (
                                            <div className="clp-summary-section-body">
                                                <div className="clp-summary-field-row">
                                                    <span className="clp-summary-field-label">Addresses</span>
                                                    <span className="clp-summary-field-val">{(addresses || []).length}</span>
                                                </div>
                                                <div className="clp-summary-field-row">
                                                    <span className="clp-summary-field-label">Terms</span>
                                                    <span className="clp-summary-field-val">{formData.tc_name || "--"}</span>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    <div className={`clp-summary-section-box ${openSummarySections.moreInfo ? "is-active-step" : ""}`}>
                                        <div className="clp-summary-section-header" onClick={() => toggleSummarySection("moreInfo")}>
                                            <div className="clp-summary-section-title-wrap">
                                                {openSummarySections.moreInfo ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                                                <Info size={13} color="var(--lp-accent-primary, #2563eb)" />
                                                <span>More Information</span>
                                            </div>
                                            <span className="clp-summary-count-badge has-filled" style={{ width: "auto", padding: "0 6px", borderRadius: "6px", fontSize: "10px" }}>
                                                {formData.status || "Draft"}
                                            </span>
                                        </div>
                                        {openSummarySections.moreInfo && (
                                            <div className="clp-summary-section-body">
                                                <div className="clp-summary-field-row">
                                                    <span className="clp-summary-field-label">Cost Center</span>
                                                    <span className="clp-summary-field-val">{formData.cost_center || "--"}</span>
                                                </div>
                                                <div className="clp-summary-field-row">
                                                    <span className="clp-summary-field-label">Project</span>
                                                    <span className="clp-summary-field-val">{formData.project || "--"}</span>
                                                </div>
                                                <div className="clp-summary-field-row">
                                                    <span className="clp-summary-field-label">Is Subcontracted</span>
                                                    <span className="clp-summary-field-val">{formData.is_subcontracted ? "Yes" : "No"}</span>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div style={{ padding: "8px 12px" }}>
                                    <RecordSidebar
                                        doctype="sales-orders"
                                        docId={orderId || "new"}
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
                            </aside>
                        </div>
                    </div>
                </main>
            </div>

            {/* ── Owner / Assigned To Advanced Search Modal ── */}
            {showAddToDoModal && (
                <AddToDoModal
                    onClose={() => setShowAddToDoModal(false)}
                    onSubmit={(data) => {
                        if (data.assignedTo) {
                            setAssignedTo(data.assignedTo);
                            setAssignedToName(data.assignedTo.split('@')[0]);
                        }
                        setShowAddToDoModal(false);
                    }}
                />
            )}

            {/*isItemModalOpen && selectedItemIndex !== null && (
        <ItemDetailsModal
          isOpen={isItemModalOpen}
          onClose={() => setIsItemModalOpen(false)}
          rowData={items[selectedItemIndex]}
          rowIndex={selectedItemIndex}
          onSave={handleSaveItemDetails}
        />
      )*/}

            {showCostCenterModal && (
                <CostCenterForm
                    isModal={true}
                    onClose={() => setShowCostCenterModal(false)}
                    onSuccess={(newCostCenter) => {
                        setShowCostCenterModal(false);
                        if (newCostCenter) {
                            const ccName = newCostCenter.cost_center_name || newCostCenter.id;
                            setCostCenters(prev => [...prev, newCostCenter]);
                            setFormData(prev => ({ ...prev, cost_center: ccName }));
                        }
                    }}
                />
            )}

            {showModeOfPaymentModal && (
                <ModeOfPaymentDetail
                    isModal={true}
                    onClose={() => setShowModeOfPaymentModal(false)}
                    onSuccess={(newMode) => {
                        setShowModeOfPaymentModal(false);
                        if (newMode) {
                            const mopName = newMode.mode_name || newMode.id;
                            setPaymentModes(prev => [...prev, newMode]);
                            setFormData(prev => ({ ...prev, mode_of_payment: mopName }));
                        }
                    }}
                />
            )}


            {showSupplierModal && (
                <SupplierModal
                    isOpen={showSupplierModal}
                    onClose={() => setShowSupplierModal(false)}
                    onSuccess={(newSupplier) => {
                        setSuppliers(prev => [...prev, newSupplier]);
                        setFormData(prev => ({ ...prev, supplier: newSupplier.supplier_name || newSupplier.name || newSupplier.id }));
                        setShowSupplierModal(false);
                    }}
                />
            )}
        </>
    );
};

export default DetailsSupplierQuotation;



