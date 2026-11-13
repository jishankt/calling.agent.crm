/* eslint-disable no-unused-vars, react-hooks/exhaustive-deps, no-undef */
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef } from "react";
import { Link as LinkIcon, Plus, ChevronDown, Settings } from "lucide-react";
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

    const [formData, setFormData] = useState(() => {
        const isExistingRecord = !window.location.pathname.endsWith('/new');
        const hasPrefill = location.state?.sqPrefillData || sessionStorage.getItem('sqPrefillData');
        const saved = sessionStorage.getItem('sqFormData');
        if (saved && !hasPrefill && !isExistingRecord) {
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
        return (
            <div
                key={sec.key}
                className="so-card"
                data-section={sec.key}
                data-section-key={sec.key}
                data-section-label={sec.label || 'Custom Section'}
                data-custom-section="true"
            >
                <div id={`slot-section-${sec.key}`} className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                <div className="so-card-header">
                    <div className="so-section-badge">#</div>
                    <span className="so-card-title">{sec.label || 'Custom Section'}</span>
                    {sec.mandatory && <span style={{ color: '#ef4444', marginLeft: 4 }}>*</span>}
                </div>
                <div className="so-card-content">
                    <div className="so-two-col">
                        {renderCustomFieldsForSection(sec.key)}
                    </div>
                </div>
            </div>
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
        navigate("/addresses/new");
    };
    const [customerContacts, setCustomerContacts] = useState([]);
    const [isAddressLoading, setIsAddressLoading] = useState(false);
    const [territories, setTerritories] = useState([]);

    // Fetch all required data on component mount

    // SessionStorage Persistence & Return State Handling
    useEffect(() => {
        sessionStorage.setItem('sqFormData', JSON.stringify(formData));
        sessionStorage.setItem('soItemsData', JSON.stringify(items));
        sessionStorage.setItem('sqTaxesData', JSON.stringify(taxes));
        sessionStorage.setItem('soPaymentScheduleData', JSON.stringify(payment_schedule));
    }, [formData, items, taxes, payment_schedule]);

    useEffect(() => {
        let updated = false;
        const nextState = location.state ? { ...location.state } : {};


        const newCostCenter = nextState.newCostCenter || sessionStorage.getItem('newlyCreatedCostCenter');
        if (newCostCenter) {
            setFormData(prev => ({ ...prev, cost_center: newCostCenter }));
            delete nextState.newCostCenter;
            sessionStorage.removeItem('newlyCreatedCostCenter');
            updated = true;
        }
        if (nextState.newModeOfPayment) {
            setFormData(prev => ({ ...prev, mode_of_payment: nextState.newModeOfPayment }));
            delete nextState.newModeOfPayment;
            updated = true;
        }

        // Check location.state first, then fallback to sessionStorage
        const newTaxCat = nextState.newTaxCategory || sessionStorage.getItem('newlyCreatedTaxCategory');
        if (newTaxCat) {
            setFormData(prev => ({ ...prev, tax_category: newTaxCat }));
            delete nextState.newTaxCategory;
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
        const fetchAllData = async () => {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const headers = {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            };

            try {

                // Fetch Territories
                fetch(`${API_BASE_URL}/territories`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        if (Array.isArray(data)) setTerritories(data);
                        else if (data && Array.isArray(data.data)) setTerritories(data.data);
                        else setTerritories([]);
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
    .so-card { background: #ffffff; border: 1px solid #e9ecf2; border-radius: 12px; padding: 24px; box-shadow: 0 2px 8px rgba(15,14,30,0.03); margin-bottom: 20px; }
    .so-card-header { display: flex; align-items: center; gap: 12px; margin-bottom: 22px; padding-bottom: 14px; border-bottom: 1px solid #f1f5f9; }
    .so-section-badge { background: #099268; color: #fff; width: 24px; height: 24px; border-radius: 50%; font-size: 12px; font-weight: 700; font-family: 'Sora', sans-serif; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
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



    return (
        <>
            <style>{css}</style>
            <div className="so-shell">

                {/* TOP BAR */}
                <div className="so-topbar">
                    <div className="so-topbar-left">
                        <div className="so-topbar-icon">
                            <svg viewBox="0 0 24 24" style={{ width: 15, height: 15, stroke: "#fff", fill: "none", strokeWidth: 2 }}>
                                <path d="M9 11l3 3L22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
                            </svg>
                        </div>
                        <span className="so-topbar-title"> {getDoctypeAlias('Supplier Quotation')} Details <span className="so-topbar-sub">- Manage your quotation</span>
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

                        {(!formData.status || formData.status === 'Draft') && (
                            (!isSaved || isDirty)
                                ? (
                                    <PermissionGuard doctype="Supplier Quotation" action="write">
                                        <button type="button" className="so-btn so-btn-primary" onClick={handleSubmit}>
                                            Save
                                        </button>
                                    </PermissionGuard>
                                )
                                : (
                                    <PermissionGuard doctype="Supplier Quotation" action="submit">
                                        <button type="button" className="so-btn so-btn-primary" onClick={handleSubmitDocument}>
                                            Submit
                                        </button>
                                    </PermissionGuard>
                                )
                        )}
                        {formData.status === 'Submitted' && (
                            <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                                <div style={{ position: "relative" }}>
                                    <button
                                        type="button"
                                        className="so-btn so-btn-primary"
                                        style={{ background: "#099268", display: "flex", alignItems: "center", gap: "4px" }}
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
                                            position: "absolute", top: "100%", right: 0, marginTop: "4px",
                                            background: "#ffffff", border: "1px solid #cbd5e1", borderRadius: "8px",
                                            boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)", zIndex: 50, minWidth: "160px"
                                        }}>
                                            <div
                                                style={{ padding: "10px 16px", cursor: "pointer", borderRadius: "8px", fontSize: "14px", color: "#334155" }}
                                                onMouseEnter={(e) => { e.currentTarget.style.background = "#f8fafc"; }}
                                                onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
                                                onMouseDown={() => navigate('/purchase-orders/new', { state: { sourceData: { ...formData, items, taxes, payment_schedule, addresses } } })}
                                            >
                                                Purchase Order
                                            </div>
                                        </div>
                                    )}
                                </div>
                                <PermissionGuard doctype="Supplier Quotation" action="cancel">
                                    <button type="button" className="so-btn" style={{ backgroundColor: '#e53e3e', color: '#fff', border: 'none' }} onClick={handleCancelDocument}>
                                        Cancel
                                    </button>
                                </PermissionGuard>
                            </div>
                        )}
                        {formData.status === 'Cancelled' && (
                            <PermissionGuard doctype="Supplier Quotation" action="amend">
                                <button type="button" className="so-btn so-btn-primary" onClick={handleAmendDocument}>
                                    Amend
                                </button>
                            </PermissionGuard>
                        )}
                    </div>


                </div>

                {/* body */}
                <div className="so-body">

                    {/* SIDEBAR */}
                    <aside className="so-sidebar">
                        {/* AVATAR BLOCK */}
                        <div className="so-avatar-block">
                            <div className="so-avatar-box">
                                <div className="so-avatar-initials">{getInitials(formData.supplier)}</div>
                                <div className="so-avatar-name">{formData.supplier || "kyle"}</div>
                            </div>
                        </div>

                        <div className="so-nav">
                            {navLinks.map(link => (
                                <button
                                    key={link.key}
                                    className={`so-nav-link${activeSection === link.key ? " active" : ""}`}
                                    onClick={() => setActiveSection(link.key)}
                                >
                                    {link.label}
                                </button>
                            ))}

                            {/* 👇 Connections (Dropdown in Sidebar) 👇 */}
                            <div style={{ display: "flex", flexDirection: "column", marginTop: "8px" }}>
                                <button
                                    type="button"
                                    className="so-nav-link"
                                    onClick={() => setIsConnectionsOpen(!isConnectionsOpen)}
                                    style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%", background: "transparent", border: "none" }}
                                >
                                    <span>Connections</span>
                                    <ChevronDown
                                        size={16}
                                        style={{ transform: isConnectionsOpen ? "rotate(180deg)" : "rotate(0deg)", transition: "0.2s" }}
                                    />
                                </button>

                                {isConnectionsOpen && (
                                    <div style={{ display: "flex", flexDirection: "column", paddingLeft: "16px", marginTop: "4px", gap: "4px" }}>

                                        {/* Supplier */}
                                        <div
                                            style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 12px", borderRadius: "6px", cursor: "pointer", transition: "0.2s" }}
                                            onMouseEnter={e => e.currentTarget.style.background = "#f1f5f9"}
                                            onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                                        >
                                            <span onClick={() => { sessionStorage.setItem('returnToSQScreen', 'true'); navigate(`/suppliers?supplier_quotation_id=${id}`); }} style={{ fontSize: "13px", color: "#475569", flex: 1, fontWeight: 500 }}>Supplier</span>
                                            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                                <span style={{ fontSize: "11px", fontWeight: 600, color: "#4361ee", background: "#e0e7ff", padding: "2px 6px", borderRadius: "10px" }}>{supplierCount}</span>
                                                <button type="button" onClick={(e) => {
                                                    e.stopPropagation();
                                                    navigate(`/suppliers/new?supplier_quotation_id=${id}`);
                                                }} style={{ background: "none", border: "none", color: "#64748b", cursor: "pointer", display: "flex", alignItems: "center" }}><Plus size={14} /></button>
                                            </div>
                                        </div>

                                        {/* Purchase Order */}
                                        <div
                                            style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 12px", borderRadius: "6px", cursor: "pointer", transition: "0.2s" }}
                                            onMouseEnter={e => e.currentTarget.style.background = "#f1f5f9"}
                                            onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                                        >
                                            <span onClick={() => { sessionStorage.setItem('returnToSQScreen', 'true'); navigate(`/purchase-orders?supplier_quotation_id=${id}`); }} style={{ fontSize: "13px", color: "#475569", flex: 1, fontWeight: 500 }}>Purchase Order</span>
                                            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                                <span style={{ fontSize: "11px", fontWeight: 600, color: "#4361ee", background: "#e0e7ff", padding: "2px 6px", borderRadius: "10px" }}>{purchaseOrderCount}</span>
                                                <button type="button" onClick={(e) => {
                                                    e.stopPropagation();
                                                    const poData = {
                                                        supplier_quotation_id: id,
                                                        supplier: formData.supplier,
                                                        date: formData.date,
                                                        items: items,
                                                        supplier_address: formData.supplier_address,
                                                        shipping_address_name: formData.shipping_address_name,
                                                        company: formData.company,
                                                        currency: formData.currency,
                                                    };
                                                    sessionStorage.setItem('poPrefillData', JSON.stringify(poData));
                                                    navigate(`/purchase-orders/new?supplier_quotation_id=${id}`);
                                                }} style={{ background: "none", border: "none", color: "#64748b", cursor: "pointer", display: "flex", alignItems: "center" }}><Plus size={14} /></button>
                                            </div>
                                        </div>

                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="so-meta-divider" />

                        <div className="so-meta-list" style={{ padding: '16px' }}>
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




                    {/* MAIN */}
                    <main className="so-main">
                        <div className="flex">
                            <div className="flex-1 max-w-[calc(100%-300px)]">
                                <form onSubmit={handleSubmit} id="supplier-quotation-form">
                                    <fieldset disabled={isReadOnly} style={{ border: 'none', padding: 0, margin: 0 }}>

                                        {/* ══ DETAILS TAB — all sections except Terms ══ */}
                                        <div style={{ display: activeSection === "details" ? "flex" : "none", flexDirection: "column", gap: "14px" }}>
                                            <div className="so-content-section">
                                                {/* 1. Basic Information */}
                                                <div className="so-card" data-section="basic_information" data-section-key="basic_information" data-section-label="Basic Information">
                                                    <div id="slot-section-basic_information" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                                    <div className="so-card-header">
                                                        <div className="so-section-badge">1</div>
                                                        <span className="so-card-title">Basic Information</span>
                                                    </div>
                                                    <div className="so-card-content">
                                                        <div className="so-two-col">
                                                            <CustomFormField fieldname="series" label="Series" section="basic_information" customization={sqCustom} showLabel={false}>
                                                                <div className="so-fg">
                                                                    <label className="so-label">Series<span className="so-required">*</span></label>
                                                                    <SearchableSelect disabled={isReadOnly}
                                                                        value={formData.series}
                                                                        onChange={(val) => setFormData({ ...formData, series: val })}
                                                                        options={seriesOptions.map(opt => ({ value: opt.name || opt, label: opt.name || opt }))}
                                                                        placeholder="Select Series..."
                                                                        isReadOnly={isReadOnly}
                                                                    />
                                                                </div>
                                                            </CustomFormField>
                                                            <CustomFormField fieldname="status" label="Status" section="basic_information" customization={sqCustom} showLabel={false}>
                                                                <div className="so-fg">
                                                                    <label className="so-label">Status</label>
                                                                    <input disabled={isReadOnly} type="text" className="so-input so-readonly" value={formData.status || "Draft"} readOnly />
                                                                </div>
                                                            </CustomFormField>
                                                        </div>

                                                        <div className="so-two-col" style={{ marginTop: '16px' }}>
                                                            <CustomFormField fieldname="supplier" label="Supplier" section="basic_information" customization={sqCustom} showLabel={false}>
                                                                <div className="so-fg">
                                                                    <label className="so-label">Supplier<span className="so-required">*</span></label>
                                                                    <SearchableSelect disabled={isReadOnly}
                                                                        value={formData.supplier}
                                                                        onChange={(val) => setFormData({ ...formData, supplier: val })}
                                                                        options={(suppliers || []).map(s => ({ value: s.supplier_name || s.name || s.id, label: s.supplier_name || s.name }))}
                                                                        placeholder="Select a supplier..."
                                                                        isReadOnly={isReadOnly}
                                                                        onCreateNew={() => navigate('/create-supplier')}
                                                                        createNewText="+ Create a new Supplier"
                                                                    />
                                                                </div>
                                                            </CustomFormField>
                                                            <CustomFormField fieldname="quotation_number" label="Quotation Number" section="basic_information" customization={sqCustom} showLabel={false}>
                                                                <div className="so-fg">
                                                                    <label className="so-label">Quotation Number</label>
                                                                    <input disabled={isReadOnly} type="text" className="so-input" value={formData.quotation_number || ''} onChange={(e) => setFormData({ ...formData, quotation_number: e.target.value })} readOnly={isReadOnly} />
                                                                </div>
                                                            </CustomFormField>
                                                            <CustomFormField fieldname="valid_till" label="Valid Till" section="basic_information" customization={sqCustom} showLabel={false}>
                                                                <div className="so-fg">
                                                                    <label className="so-label">Valid Till</label>
                                                                    <input disabled={isReadOnly} type="date" className="so-input" value={formData.valid_till || ''} onChange={(e) => setFormData({ ...formData, valid_till: e.target.value })} readOnly={isReadOnly} />
                                                                </div>
                                                            </CustomFormField>
                                                            <CustomFormField fieldname="date" label="Date" section="basic_information" customization={sqCustom} showLabel={false}>
                                                                <div className="so-fg">
                                                                    <label className="so-label">Date<span className="so-required">*</span></label>
                                                                    <input disabled={isReadOnly} type="date" className="so-input" value={formData.date || ''} onChange={(e) => setFormData({ ...formData, date: e.target.value })} readOnly={isReadOnly} />
                                                                </div>
                                                            </CustomFormField>
                                                        </div>
                                                    </div>
                                                    {renderCustomFieldsForSection("basic_information")}
                                                </div>

                                                {/* 2. Accounting Dimensions */}
                                                <div className="so-card" data-section="accounting_dimensions" data-section-key="accounting_dimensions" data-section-label="Accounting Dimensions">
                                                    <div id="slot-section-accounting_dimensions" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                                    <div className="so-card-header">
                                                        <div className="so-section-badge">2</div>
                                                        <span className="so-card-title">Accounting Dimensions</span>
                                                    </div>
                                                    <div className="so-card-content">
                                                        <div className="so-two-col">
                                                            <CustomFormField fieldname="cost_center" label="Cost Center" section="accounting_dimensions" customization={sqCustom} showLabel={false}>
                                                                <div className="so-fg">
                                                                    <label className="so-label">Cost Center</label>
                                                                    <SearchableSelect disabled={isReadOnly}
                                                                        value={formData.cost_center}
                                                                        onChange={(val) => setFormData({ ...formData, cost_center: val })}
                                                                        options={costCenters.map(c => ({ value: c.title || c.cost_center_name || c.id, label: c.title || c.cost_center_name }))}
                                                                        placeholder="Select Cost Center..."
                                                                        isReadOnly={isReadOnly}
                                                                        onCreateNew={() => navigate('/cost-centers/new', { state: { returnUrl: location.pathname } })}
                                                                        createNewText="+ Create new Cost Center"
                                                                    />
                                                                </div>
                                                            </CustomFormField>
                                                            <CustomFormField fieldname="project" label="Project" section="accounting_dimensions" customization={sqCustom} showLabel={false}>
                                                                <div className="so-fg">
                                                                    <label className="so-label">Project</label>
                                                                    <SearchableSelect disabled={isReadOnly}
                                                                        value={formData.project}
                                                                        onChange={(val) => setFormData({ ...formData, project: val })}
                                                                        options={projects.map(p => ({ value: p.project_name || p.id, label: p.project_name }))}
                                                                        placeholder="Select Project..."
                                                                        isReadOnly={isReadOnly}
                                                                        onCreateNew={() => navigate('/create-project', { state: { returnTo: location.pathname } })}
                                                                        createNewText="+ Create new Project"
                                                                    />
                                                                </div>
                                                            </CustomFormField>
                                                        </div>
                                                    </div>
                                                    {renderCustomFieldsForSection("accounting_dimensions")}
                                                </div>

                                                {/* 3. Currency and Price List */}
                                                <div className="so-card" data-section="currency_and_price_list" data-section-key="currency_and_price_list" data-section-label="Currency and Price List">
                                                    <div id="slot-section-currency_and_price_list" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                                    <div className="so-card-header">
                                                        <div className="so-section-badge">3</div>
                                                        <span className="so-card-title">Currency and Price List</span>
                                                    </div>
                                                    <div className="so-card-content">
                                                        <div className="so-two-col">
                                                            <CustomFormField fieldname="currency" label="Currency" section="currency_and_price_list" customization={sqCustom} showLabel={false}>
                                                                <div className="so-fg">
                                                                    <label className="so-label">Currency<span className="so-required">*</span></label>
                                                                    <SearchableSelect disabled={isReadOnly}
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
                                                                <div className="so-fg">
                                                                    <label className="so-label">Price List</label>
                                                                    <SearchableSelect disabled={isReadOnly}
                                                                        value={formData.price_list}
                                                                        onChange={(val) => setFormData({ ...formData, price_list: val })}
                                                                        options={priceLists.map(p => ({ value: p.price_list_name || p.id, label: p.price_list_name }))}
                                                                        placeholder="Select Price List..."
                                                                        isReadOnly={isReadOnly}
                                                                        onCreateNew={() => navigate('/price-lists/new', { state: { returnUrl: location.pathname } })}
                                                                        createNewText="+ Create new Price List"
                                                                    />
                                                                </div>
                                                            </CustomFormField>
                                                        </div>
                                                        {formData.currency && companyCurrency && formData.currency !== companyCurrency && (
                                                            <>
                                                                <div className="so-two-col" style={{ marginTop: '16px' }}>
                                                                    <div className="so-fg">
                                                                        <label className="so-label">Exchange Rate</label>
                                                                        <input
                                                                            type="number"
                                                                            className="so-input"
                                                                            value={formData.exchange_rate || 1}
                                                                            onChange={(e) => setFormData(prev => ({ ...prev, exchange_rate: parseFloat(e.target.value) || 1 }))}
                                                                            readOnly={isReadOnly}
                                                                        />
                                                                        <div style={{ fontSize: '0.8rem', color: '#666', marginTop: '4px' }}>
                                                                            1 {formData.currency} = {formData.exchange_rate} {companyCurrency}
                                                                        </div>
                                                                    </div>
                                                                    <div className="so-fg">
                                                                        <label className="so-label">Base Currency</label>
                                                                        <input
                                                                            type="text"
                                                                            className="so-input so-readonly"
                                                                            value={companyCurrency}
                                                                            readOnly
                                                                        />
                                                                    </div>
                                                                </div>
                                                                <div className="so-two-col" style={{ marginTop: '16px' }}>
                                                                    <div className="so-fg">
                                                                        <label className="so-label">Base Amount ({companyCurrency})</label>
                                                                        <input
                                                                            type="number"
                                                                            className="so-input so-readonly"
                                                                            value={formData.base_amount || 0}
                                                                            readOnly
                                                                        />
                                                                    </div>
                                                                    <div className="so-fg"></div>
                                                                </div>
                                                            </>
                                                        )}
                                                        <div className="so-two-col" style={{ marginTop: '16px' }}>
                                                            <div className="so-fg"></div>
                                                            <div className="so-fg"></div>
                                                        </div>
                                                    </div>
                                                    {renderCustomFieldsForSection("currency_and_price_list")}
                                                </div>

                                                {/* 4. Items */}
                                                <div className="so-card" data-section="items" data-section-key="items" data-section-label="Items">
                                                    <div id="slot-section-items" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                                    <div className="so-card-content">
                                                        <ItemTable items={items} setItems={setItems} isReadOnly={isReadOnly} sectionNumber={4} currency={currentCurrency} />
                                                        {renderCustomFieldsForSection("items")}
                                                    </div>
                                                </div>

                                                {/* 5. Taxes and Charges */}
                                                <div className="so-card" data-section="taxes_and_charges" data-section-key="taxes_and_charges" data-section-label="Taxes and Charges">
                                                    <div id="slot-section-taxes_and_charges" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                                    <div className="so-card-header">
                                                        <div className="so-section-badge">5</div>
                                                        <span className="so-card-title">Taxes and Charges</span>
                                                    </div>
                                                    <div className="so-card-content">
                                                        <div className="so-two-col">
                                                            <CustomFormField fieldname="tax_category" label="Tax Category" section="taxes_and_charges" customization={sqCustom} showLabel={false}>
                                                                <div className="so-fg">
                                                                    <label className="so-label">Tax Category</label>
                                                                    <SearchableSelect disabled={isReadOnly}
                                                                        value={formData.tax_category}
                                                                        onChange={(val) => setFormData({ ...formData, tax_category: val })}
                                                                        options={taxCategories.map(t => ({ value: t.title || t.tax_category_name || t.id, label: t.title || t.tax_category_name }))}
                                                                        placeholder="Select Tax Category..."
                                                                        isReadOnly={isReadOnly}
                                                                        onCreateNew={() => navigate('/create-tax-category', { state: { returnUrl: location.pathname } })}
                                                                        createNewText="+ Create new Tax Category"
                                                                    />
                                                                </div>
                                                            </CustomFormField>
                                                        </div>

                                                        <div className="so-two-col">
                                                            <CustomFormField fieldname="taxes_template" label="Purchase Taxes and Charges Template" section="taxes_and_charges" customization={sqCustom} showLabel={false}>
                                                                <div className="so-fg">
                                                                    <label className="so-label">Purchase Taxes and Charges Template</label>
                                                                    <SearchableSelect
                                                                        value={formData.taxes_template || formData.purchase_taxes_and_charges_template || ''}
                                                                        onChange={(val) => {
                                                                            setFormData({ ...formData, taxes_template: val, purchase_taxes_and_charges_template: val });
                                                                            fetchAndApplyTaxTemplate(val, purchaseTaxesTemplates, setTaxes);
                                                                        }}
                                                                        options={(purchaseTaxesTemplates || []).map(t => ({ value: t.title || t.template_name || t.name || String(t.id || ''), label: t.title || t.template_name || t.name || String(t.id || '') }))}
                                                                        placeholder="Select Template..."
                                                                        isReadOnly={isReadOnly}
                                                                        onCreateNew={() => navigate('/purchase-taxes-templates/new', { state: { returnUrl: location.pathname } })}
                                                                        createNewText="+ Create new Template"
                                                                    />
                                                                </div>
                                                            </CustomFormField>
                                                        </div>

                                                        <div style={{ marginTop: '20px' }}>
                                                            <PurchaseTaxTable
                                                                taxes={taxes}
                                                                setTaxes={setTaxes}
                                                                subtotal={formData.subtotal || 0}
                                                                totalQuantity={formData.total_quantity || 0}
                                                                isReadOnly={isReadOnly}
                                                            />
                                                        </div>

                                                        <div className="so-two-col" style={{ marginTop: '20px' }}>
                                                            <div className="so-fg"></div>
                                                            <div className="so-fg">
                                                                <label className="so-label">Taxes and Charges Added ({currentCurrency})</label>
                                                                <input disabled={isReadOnly} type="text" className="so-input so-readonly" value={`${currentCurrency} ${Number(formData.taxes_and_charges_added || 0).toFixed(2)}`} readOnly />
                                                            </div>
                                                        </div>
                                                        <div className="so-two-col" style={{ marginTop: '16px' }}>
                                                            <div className="so-fg"></div>
                                                            <div className="so-fg">
                                                                <label className="so-label">Taxes and Charges Deducted ({currentCurrency})</label>
                                                                <input disabled={isReadOnly} type="text" className="so-input so-readonly" value={`${currentCurrency} ${Number(formData.taxes_and_charges_deducted || 0).toFixed(2)}`} readOnly />
                                                            </div>
                                                        </div>
                                                        <div className="so-two-col" style={{ marginTop: '16px' }}>
                                                            <div className="so-fg"></div>
                                                            <div className="so-fg">
                                                                <label className="so-label">Total Taxes and Charges ({currentCurrency})</label>
                                                                <input disabled={isReadOnly} type="text" className="so-input so-readonly" value={`${currentCurrency} ${Number(formData.total_taxes || 0).toFixed(2)}`} readOnly />
                                                            </div>
                                                        </div>
                                                    </div>
                                                    {renderCustomFieldsForSection("taxes_and_charges")}
                                                </div>

                                                {/* 6. Additional Discount */}
                                                <div className="so-card" data-section="additional_discount" data-section-key="additional_discount" data-section-label="Additional Discount">
                                                    <div id="slot-section-additional_discount" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                                    <div className="so-card-header">
                                                        <div className="so-section-badge">6</div>
                                                        <span className="so-card-title">Additional Discount</span>
                                                    </div>
                                                    <div className="so-card-content">
                                                        <div className="so-two-col">
                                                            <CustomFormField fieldname="apply_additional_discount_on" label="Apply Additional Discount On" section="additional_discount" customization={sqCustom} showLabel={false}>
                                                                <div className="so-fg">
                                                                    <label className="so-label">Apply Additional Discount On</label>
                                                                    <select disabled={isReadOnly} className="so-input" value={formData.apply_additional_discount_on || 'Grand Total'} onChange={(e) => setFormData({ ...formData, apply_additional_discount_on: e.target.value })}>
                                                                        <option value="Grand Total">Grand Total</option>
                                                                        <option value="Net Total">Net Total</option>
                                                                    </select>
                                                                </div>
                                                            </CustomFormField>
                                                            <CustomFormField fieldname="additional_discount_percentage" label="Additional Discount Percentage" section="additional_discount" customization={sqCustom} showLabel={false}>
                                                                <div className="so-fg">
                                                                    <label className="so-label">Additional Discount Percentage</label>
                                                                    <input disabled={isReadOnly} type="number" className="so-input" value={formData.additional_discount_percentage || 0} onChange={(e) => setFormData({ ...formData, additional_discount_percentage: e.target.value })} readOnly={isReadOnly} />
                                                                </div>
                                                            </CustomFormField>
                                                        </div>
                                                        <div className="so-two-col">
                                                            <div className="so-fg"></div>
                                                            <CustomFormField fieldname="additional_discount_amount" label="Additional Discount Amount" section="additional_discount" customization={sqCustom} showLabel={false}>
                                                                <div className="so-fg">
                                                                    <label className="so-label">Additional Discount Amount ({currentCurrency})</label>
                                                                    <input disabled={isReadOnly} type="number" className="so-input" value={formData.additional_discount_amount || 0} onChange={(e) => setFormData({ ...formData, additional_discount_amount: e.target.value })} readOnly={isReadOnly} />
                                                                </div>
                                                            </CustomFormField>
                                                        </div>
                                                    </div>
                                                    {renderCustomFieldsForSection("additional_discount")}
                                                </div>

                                                {/* 7. Totals */}
                                                <div className="so-card" data-section="totals" data-section-key="totals" data-section-label="Totals">
                                                    <div id="slot-section-totals" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                                    <div className="so-card-header">
                                                        <div className="so-section-badge">7</div>
                                                        <span className="so-card-title">Totals</span>
                                                    </div>
                                                    <div className="so-card-content">
                                                        <div className="so-two-col">
                                                            <div className="so-fg"></div>
                                                            <div className="so-fg">
                                                                <label className="so-label">Grand Total ({currentCurrency})</label>
                                                                <input disabled={isReadOnly} type="text" className="so-input so-readonly" value={`${currentCurrency} ${Number(formData.grand_total || 0).toFixed(2)}`} readOnly />
                                                            </div>
                                                        </div>
                                                        {!formData.disable_rounded_total && (
                                                            <>
                                                                <div className="so-two-col" style={{ marginTop: '16px' }}>
                                                                    <div className="so-fg"></div>
                                                                    <div className="so-fg">
                                                                        <label className="so-label">Rounding Adjustment ({currentCurrency})</label>
                                                                        <input disabled={isReadOnly} type="text" className="so-input so-readonly" value={`${currentCurrency} ${Number(formData.rounding_adjustment || 0).toFixed(2)}`} readOnly />
                                                                    </div>
                                                                </div>
                                                                <div className="so-two-col" style={{ marginTop: '16px' }}>
                                                                    <div className="so-fg"></div>
                                                                    <div className="so-fg">
                                                                        <label className="so-label">Rounded Total ({currentCurrency})</label>
                                                                        <input disabled={isReadOnly} type="text" className="so-input so-readonly" value={`${currentCurrency} ${Number(formData.rounded_total || 0).toFixed(2)}`} readOnly />
                                                                    </div>
                                                                </div>
                                                            </>
                                                        )}
                                                        <div className="so-two-col" style={{ marginTop: '16px' }}>
                                                            <div className="so-fg"></div>
                                                            <div className="so-fg">
                                                                <label className="so-checkbox-label" style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                                                                    <input type="checkbox" checked={formData.disable_rounded_total || false} onChange={(e) => setFormData({ ...formData, disable_rounded_total: e.target.checked })} disabled={isReadOnly} />
                                                                    <span className="so-checkbox-text">Disable Rounded Total</span>
                                                                </label>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    {renderCustomFieldsForSection("totals")}
                                                </div>
                                            </div>
                                        </div>

                                        <div style={{ display: activeSection === "Address & Contact" ? "flex" : "none", flexDirection: "column", gap: "14px" }}>
                                            <div className="so-card" data-section="address_and_contact" data-section-key="address_and_contact" data-section-label="Address & Contact">
                                                <div id="slot-section-address_and_contact" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                                <div className="so-card-header">
                                                    <div className="so-section-badge">7</div>
                                                    <span className="so-card-title">Address</span>
                                                </div>
                                                <div className="section-title-wrapper">
                                                    <h3 className="section-title">Dynamic Mapped Office Locations</h3>
                                                </div>
                                                <GlobalAddressSection addresses={addresses} setAddresses={setAddresses} isReadOnly={isReadOnly} />
                                                {renderCustomFieldsForSection("address_and_contact")}
                                            </div>
                                        </div>

                                        {/* ══ TERMS TAB ══ */}
                                        <div style={{ display: activeSection === "terms" ? "flex" : "none", flexDirection: "column", gap: "14px" }}>
                                            <div className="so-card" data-section="terms" data-section-key="terms" data-section-label="Terms & Conditions">
                                                <div id="slot-section-terms" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                                <div className="so-card-header">
                                                    <div className="so-section-badge">8</div>
                                                    <span className="so-card-title">Terms</span>
                                                </div>

                                                {/* Terms & Conditions */}
                                                <TermsandCondition
                                                    tcName={formData.tc_name}
                                                    onTcNameChange={(val) => handleChange({ target: { name: 'tc_name', value: val } })}
                                                    tcDetails={tcDetails}
                                                    onTcDetailsChange={setTcDetails}
                                                    termsList={termsList}
                                                    isReadOnly={false}
                                                />
                                                {renderCustomFieldsForSection("terms")}
                                            </div>
                                        </div>

                                        {/* ══ MORE INFO TAB ══ */}
                                        <div style={{ display: activeSection === "More Info" ? "flex" : "none", flexDirection: "column", gap: "14px" }}>
                                            <>
                                                {/* Printing Settings */}
                                                <div className="so-card" data-section="printing_settings" data-section-key="printing_settings" data-section-label="Printing Settings">
                                                    <div id="slot-section-printing_settings" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                                    <div className="so-card-header">
                                                        <div className="so-section-badge">9</div>
                                                        <span className="so-card-title">Printing Settings</span>
                                                    </div>

                                                    <div className="so-card-content">
                                                        <div className="so-two-col">
                                                            <CustomFormField fieldname="letter_head" label="Letter Head" section="printing_settings" customization={sqCustom} showLabel={false}>
                                                                <div className="so-fg">
                                                                    <label className="so-label">Letter Head</label>
                                                                    <input disabled={isReadOnly}
                                                                        type="text"
                                                                        className="so-input"
                                                                        value={formData.letter_head || ''}
                                                                        onChange={(e) => setFormData({ ...formData, letter_head: e.target.value })}
                                                                        readOnly={isReadOnly}
                                                                    />
                                                                </div>
                                                            </CustomFormField>

                                                            <CustomFormField fieldname="print_heading" label="Print Heading" section="printing_settings" customization={sqCustom} showLabel={false}>
                                                                <div className="so-fg">
                                                                    <label className="so-label">Print Heading</label>
                                                                    <input disabled={isReadOnly}
                                                                        type="text"
                                                                        className="so-input"
                                                                        value={formData.print_heading || ''}
                                                                        onChange={(e) => setFormData({ ...formData, print_heading: e.target.value })}
                                                                        readOnly={isReadOnly}
                                                                    />
                                                                </div>
                                                            </CustomFormField>
                                                        </div>

                                                        <div className="so-two-col" style={{ marginTop: '16px' }}>
                                                            <div className="so-fg" style={{ flexDirection: 'row', alignItems: 'center', gap: '8px' }}>
                                                                <input
                                                                    type="checkbox"
                                                                    id="group_same_items"
                                                                    checked={!!formData.group_same_items}
                                                                    onChange={(e) => setFormData({ ...formData, group_same_items: e.target.checked })}
                                                                    disabled={isReadOnly}
                                                                />
                                                                <label htmlFor="group_same_items" className="so-label" style={{ margin: 0, cursor: 'pointer', textTransform: 'none' }}>Group same items</label>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    {renderCustomFieldsForSection("printing_settings")}
                                                </div>

                                                {/* Additional Info */}
                                                <div className="so-card" data-section="additional_info" data-section-key="additional_info" data-section-label="Additional Info">
                                                    <div id="slot-section-additional_info" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                                    <div className="so-card-header">
                                                        <div className="so-section-badge">10</div>
                                                        <span className="so-card-title">Additional Info</span>
                                                    </div>

                                                    <div className="so-card-content">
                                                        <div className="so-two-col">
                                                            <CustomFormField fieldname="is_subcontracted" label="Is Subcontracted" section="additional_info" customization={sqCustom} showLabel={false}>
                                                                <div className="so-fg" style={{ flexDirection: 'row', alignItems: 'center', gap: '8px' }}>
                                                                    <input
                                                                        type="checkbox"
                                                                        id="is_subcontracted"
                                                                        checked={!!formData.is_subcontracted}
                                                                        onChange={(e) => setFormData({ ...formData, is_subcontracted: e.target.checked })}
                                                                        disabled={isReadOnly}
                                                                    />
                                                                    <label htmlFor="is_subcontracted" className="so-label" style={{ margin: 0, cursor: 'pointer', textTransform: 'none' }}>Is Subcontracted</label>
                                                                </div>
                                                            </CustomFormField>
                                                        </div>
                                                    </div>
                                                    {renderCustomFieldsForSection("additional_info")}
                                                </div>
                                            </>
                                        </div>

                                        {getCustomSections().map(renderCustomSection)}

                                        <CustomizeFormModal
                                            isOpen={showCustomizeModal}
                                            onClose={() => setShowCustomizeModal(false)}
                                            doctype="Supplier Quotation"
                                            defaultSections={discoveredSections}
                                            onSave={() => {
                                                if (typeof sqCustom?.refetchCustomFields === "function") {
                                                    sqCustom.refetchCustomFields();
                                                }
                                            }}
                                        />


                                        {/* Hidden file input for Attachments */}
                                        <input
                                            type="file"
                                            id="so-attachment-upload"
                                            style={{ display: 'none' }}
                                            multiple
                                            onChange={handlePendingFileUpload}
                                            disabled={isReadOnly} />
                                    </fieldset>
                                </form>

                            </div>
                        </div>
                    </main>
                </div>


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




