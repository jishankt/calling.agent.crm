/* eslint-disable no-unused-vars, react-hooks/exhaustive-deps, no-undef */
import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import ItemTable from "../item/ItemTable";
import PurchaseTaxTable, { fetchAndApplyTaxTemplate } from "../purchaseOrder/PurchaseTaxTable";
import CustomerModal from "../customer/CustomerModal";
import SupplierModal from "../supplier/SupplierModal";
import PaymentScheduleTable from "../payment/PaymentScheduleTable";
import AddToDoModal from '../lead/AddToDoModal';
import ShareModal from "../lead/ShareModal";
import { listTransactionTerritories } from "../../services/territoryService";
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
import GlobalAddressSection from "../common/GlobalAddressSection";
import ClickToCopy from "../common/ClickToCopy";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import { Settings, MoreVertical, Check } from "lucide-react";
import "../../styles/clp-theme.css";
import ToggleSwitch from "../common/ToggleSwitch";
import CustomizeFormModal from "../CustomizeFormModal";
import CustomFormField from "../common/CustomFormField";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";
import DynamicCustomField from "../common/DynamicCustomField";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import PermissionGuard from "../PermissionGuard";

const CreateSupplierQuotation = () => {
    const sqCustom = useDocTypeCustomization("SupplierQuotation");
    const { validateForm: validateSqForm } = sqCustom;
    const navigate = useNavigate();
    const location = useLocation();
    const companyCurrency = useCompanyCurrency();
    const [activeSection, setActiveSection] = useState(() => sessionStorage.getItem('sqActiveSection') || "details");
    React.useEffect(() => {
        sessionStorage.setItem('sqActiveSection', activeSection);
    }, [activeSection]);
    const hasPrefilledAddresses = useRef(false);

    const [isItemModalOpen, setIsItemModalOpen] = useState(false);
    const [selectedItemIndex, setSelectedItemIndex] = useState(null);
    const [isPrintSettingsOpen, setIsPrintSettingsOpen] = useState(true);

    const [showCustomizeModal, setShowCustomizeModal] = useState(false);
    const [discoveredSections, setDiscoveredSections] = useState([]);

    const handleOpenCustomize = () => {
        const formEl = document.getElementById('supplier-quotation-form');
        if (formEl) {
            const discovered = discoverFormLayoutFromDOM(formEl);
            setDiscoveredSections(discovered);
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
                    readOnly={f.read_only}
                    wrapperClassName="so-fg"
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

    const [formData, setFormData] = useState(() => {
        const hasPrefill = location.state?.sqPrefillData || location.state?.sourceData || sessionStorage.getItem('sqPrefillData');
        const saved = sessionStorage.getItem('sqFormData');
        if (saved && !hasPrefill) {
            try { return JSON.parse(saved); } catch (e) { console.error(e); }
        }
        return {
            supplier: "", valid_till: "", quotation_number: "", date: new Date().toISOString().split("T")[0],
            series: "", cost_center: "", project: "", currency: "", price_list: "", tax_category: "",
            taxes_template: "", total_quantity: 0, subtotal: 0, total_taxes: 0, net_total: 0,
            grand_total: 0, advance_paid: 0, additional_discount_amount: 0, additional_discount_percent: 0,
            additional_discount_on: "Grand Total", coupon_code: "", payment_terms: "", delivery_terms: "",
            tc_name: "", tc_details: "", source: "", campaign: "", inter_company_order_reference: "",
            company: "", amended_from: "", sales_partner: "", commission_rate: 0, total_commission: 0, mode_of_payment: "",
            letter_head: "", group_same_items: false, exchange_rate: 1.0, base_currency: "", base_amount: 0,
        };
    });

    const [items, setItems] = useState(() => {
        let savedItems = null;
        const hasPrefill = location.state?.sqPrefillData || location.state?.sourceData || sessionStorage.getItem('sqPrefillData');
        const saved = sessionStorage.getItem('soItemsData');
        if (saved && !hasPrefill) {
            try {
                savedItems = JSON.parse(saved);
            } catch (e) { }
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
            } catch (e) { }
            sessionStorage.removeItem('itemTableCreatedItem');
            sessionStorage.removeItem('itemTableRowIndex');
        }

        return savedItems;
    });
    const [taxes, setTaxes] = useState(() => {
        const hasPrefill = location.state?.sqPrefillData || location.state?.sourceData || sessionStorage.getItem('sqPrefillData');
        const saved = sessionStorage.getItem('sqTaxesData');
        return (saved && !hasPrefill) ? JSON.parse(saved) : [{ id: Date.now(), type: "", account_head: "", tax_rate: 0, amount: 0, total: 0 }];
    });
    const [payment_schedule, setPaymentSchedule] = useState(() => {
        const hasPrefill = location.state?.sqPrefillData || location.state?.sourceData || sessionStorage.getItem('sqPrefillData');
        const saved = sessionStorage.getItem('soPaymentScheduleData');
        return (saved && !hasPrefill) ? JSON.parse(saved) : [];
    });
    const [tcDetails, setTcDetails] = useState("");
    const [justSavedOrder, setJustSavedOrder] = useState(false);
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
    const justSaved = useRef(false);

    const [docStatus, setDocStatus] = useState("Draft");
    const isReadOnly = docStatus === "Submitted" || docStatus === "Cancelled";

    useEffect(() => {
        if (companyCurrency) {
            setFormData(prev => {
                if (prev.currency) return prev;
                return {
                    ...prev,
                    currency: companyCurrency,
                    base_currency: prev.base_currency || companyCurrency.trim().substring(0, 3),
                };
            });
        }
    }, [companyCurrency]);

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
            setFormData(prev => ({ ...prev, base_currency: baseCompanyCurrency }));
            alert(`Could not fetch live exchange rate: ${error.message}.`);
        }
    };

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
        if (addresses.length > 0) {
            const primary = addresses.find(a => a.is_primary_address) || addresses[0];
            if (primary && primary.address_title !== formData.supplier_address) {
                setFormData(prev => ({ ...prev, supplier_address: primary.address_title || primary.id }));
            }
        }
    }, [addresses]);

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
        sessionStorage.setItem('sqFormData', JSON.stringify(formData));
        sessionStorage.setItem('soItemsData', JSON.stringify(items));
        sessionStorage.setItem('sqTaxesData', JSON.stringify(taxes));
        sessionStorage.setItem('soPaymentScheduleData', JSON.stringify(payment_schedule));
    }, [formData, items, taxes, payment_schedule]);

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
            delete nextState.returnUrl;
            delete nextState.returnTo;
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
        } else if (location.state && location.state.sourceData) {
            prefill = location.state.sourceData;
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
                supplier: prefill.supplier || prev.supplier,
                project: prefill.project || prev.project,
                cost_center: prefill.cost_center || prev.cost_center,
                company: prefill.company || prev.company,
                valid_till: prefill.valid_till || prefill.required_by || prefill.schedule_date || prev.valid_till,
                currency: prefill.currency || prev.currency,
                price_list: prefill.price_list || prev.price_list,
                tax_category: prefill.tax_category || prev.tax_category,
                taxes_template: prefill.taxes_template || prev.taxes_template,
                payment_terms: prefill.payment_terms || prev.payment_terms,
                tc_name: prefill.tc_name || prev.tc_name,
                tc_details: prefill.tc_details || prev.tc_details,
            }));

            if (prefill.tags) {
                const parsedTags = Array.isArray(prefill.tags)
                    ? prefill.tags
                    : String(prefill.tags).split(",").map(t => t.trim()).filter(Boolean);
                if (parsedTags.length > 0) {
                    setTags(prev => Array.from(new Set([...(Array.isArray(prev) ? prev : []), ...parsedTags])));
                }
            }

            if (Array.isArray(prefill.items) && prefill.items.length > 0) {
                setItems(prefill.items.map(it => {
                    const q = Number(it.qty ?? it.quantity ?? 0);
                    const r = Number(it.rate ?? it.valuation_rate ?? 0);
                    return {
                        id: Date.now() + Math.random(),
                        item_code: it.item_code || "",
                        item_name: it.item_name || "",
                        description: it.description || it.item_name || "",
                        qty: q,
                        rate: r,
                        amount: Number(it.amount ?? (q * r)),
                        tax: it.tax || 0,
                        discount: it.discount || 0,
                        total: Number(it.total ?? (q * r)),
                        uom: it.uom || "",
                        warehouse: it.warehouse || "",
                    };
                }));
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
                        if (Array.isArray(data)) setTerritories(data);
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
        if (validateSqForm) {
            const valRes = validateSqForm(formData);
            if (!valRes.valid) {
                alert(valRes.message || `Please fill in required fields: ${valRes.errors.join(", ")}`);
                return;
            }
        }

        const requiredFields = [
            { field: 'supplier', name: 'Supplier' },
            { field: 'date', name: 'Date' },
            { field: 'currency', name: 'Currency' }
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
        const finalSupplierAddress = formData.supplier_address || (primaryAddr ? (primaryAddr.address_title || primaryAddr.id) : null);
        const finalShippingAddress = formData.shipping_address_name || (shippingAddr ? (shippingAddr.address_title || shippingAddr.id) : null);
        const finalDispatchAddress = formData.dispatch_address_name || finalSupplierAddress;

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
            supplier_address: finalSupplierAddress,
            customer_address: finalSupplierAddress, // Fallback for legacy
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
            status: docStatus
        };

        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        const headers = {
            "Content-Type": "application/json",
            ...(token && { "Authorization": `Bearer ${token}` })
        };

        try {
            let currentOrderId = orderId;
            let createdSeries = formData.series;

            if (!isSaved) {
                const response = await fetch(`${API_BASE_URL}/supplier-quotations/`, {
                    method: "POST",
                    headers: headers,
                    body: JSON.stringify(payload)
                });

                if (response.ok) {
                    const data = await response.json();
                    currentOrderId = data.quotation_id || data.order_id || data.id;
                    createdSeries = data.series || createdSeries;
                    if (currentOrderId && (!createdSeries || createdSeries.includes('.YYYY.'))) {
                        try {
                            const sqRes = await fetch(`${API_BASE_URL}/supplier-quotations/${currentOrderId}`, { headers });
                            if (sqRes.ok) {
                                const sqData = await sqRes.json();
                                if (sqData?.series) createdSeries = sqData.series;
                            }
                        } catch (_) { }
                    }
                    setOrderId(currentOrderId);
                    justSaved.current = true;
                    setIsSaved(true);
                    setIsDirty(false);
                    sessionStorage.removeItem('sqFormData');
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
            if (currentOrderId) {
                const returnUrl = location.state?.returnUrl || location.state?.returnTo;
                if (returnUrl && returnUrl !== location.pathname) {
                    const sqVal = createdSeries || String(currentOrderId);
                    sessionStorage.setItem('newlyCreatedSupplierQuotation', sqVal);
                    navigate(returnUrl, {
                        replace: true,
                        state: {
                            newlyCreatedSupplierQuotation: sqVal,
                            newlyCreatedSupplierQuotationId: currentOrderId,
                        },
                    });
                } else {
                    sessionStorage.removeItem('sqFormData');
                    sessionStorage.removeItem('soItemsData');
                    sessionStorage.removeItem('sqTaxesData');
                    sessionStorage.removeItem('soPaymentScheduleData');
                    navigate(`/supplier-quotations/${currentOrderId}`, { replace: true });
                }
            }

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
            const res = await fetch(`${API_BASE_URL}/supplier-quotations/${orderId}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
                body: JSON.stringify(payload)
            });
            if (res.ok) {
                alert("Document submitted successfully!");
                const returnUrl = location.state?.returnUrl;
                if (returnUrl) {
                    let selectedSqVal = formData.series || String(orderId);
                    try {
                        const sqRes = await fetch(`${API_BASE_URL}/supplier-quotations/${orderId}`, {
                            headers: { "Authorization": `Bearer ${token}` }
                        });
                        if (sqRes.ok) {
                            const sqData = await sqRes.json();
                            selectedSqVal = sqData?.series || selectedSqVal;
                        }
                    } catch (_) { }
                    sessionStorage.setItem('newlyCreatedSupplierQuotation', selectedSqVal);
                    navigate(returnUrl);
                    return;
                }
                navigate(`/supplier-quotations/${orderId}`);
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
            const res = await fetch(`${API_BASE_URL}/supplier-quotations/${orderId}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
                body: JSON.stringify(payload)
            });
            if (res.ok) {
                setDocStatus("Cancelled");
                setFormData(prev => ({ ...prev, status: "Cancelled" }));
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
            const res = await fetch(`${API_BASE_URL}/supplier-quotations/${orderId}/amend`, {
                method: "POST",
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (res.ok) {
                // Clear sessionStorage so stale data doesn't interfere
                sessionStorage.removeItem('sqFormData');
                sessionStorage.removeItem('soItemsData');
                sessionStorage.removeItem('sqTaxesData');
                sessionStorage.removeItem('soPaymentScheduleData');
                sessionStorage.removeItem('sqActiveSection');
                setDocStatus("Draft");
                setFormData(prev => ({ ...prev, status: "Draft", amended_from: String(orderId) }));
                alert("Supplier quotation amended successfully. Status reverted to Draft.");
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

    useEffect(() => {
        const handleOutside = (e) => {
            if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
                setShowMoreMenu(false);
            }
        };
        document.addEventListener('mousedown', handleOutside);
        return () => document.removeEventListener('mousedown', handleOutside);
    }, []);

    return (
        <>
            <div className="clp-page">
                {/* ── 1. COMPACT 48px TOP HEADER ── */}
                <header className="clp-header">
                    <div className="clp-header-left">
                        <button
                            type="button"
                            className="uiverse-back-btn"
                            onClick={() => {
                                const backTarget = location.state?.returnUrl || location.state?.returnTo;
                                navigate(backTarget || '/supplier-quotations', { replace: true });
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
                                <h1 className="clp-title">New {getDoctypeAlias('Supplier Quotation')}</h1>
                                <span className="clp-status-pill" style={{ borderRadius: '6px' }}>
                                    <span className="clp-status-dot" />
                                    {docStatus}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="clp-header-actions">
                        <button
                            type="button"
                            className="clp-btn clp-btn-ghost"
                            onClick={() => {
                                const backTarget = location.state?.returnUrl || location.state?.returnTo;
                                navigate(backTarget || '/supplier-quotations', { replace: true });
                            }}
                        >
                            Cancel
                        </button>

                        <button
                            type="button"
                            className="primary-btn-3d clp-save-btn-compact"
                            onClick={handleSubmit}
                        >
                            <div className="button-outer">
                                <div className="button-inner">
                                    <span>
                                        <Check size={13} strokeWidth={2.5} />
                                        <span className="save-text-desktop">Save {getDoctypeAlias('Supplier Quotation')}</span>
                                        <span className="save-text-mobile">Save</span>
                                    </span>
                                </div>
                            </div>
                        </button>

                        {/* 3-Dots Action Menu */}
                        <div style={{ position: 'relative' }} ref={moreMenuRef}>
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
                                <div className="clp-more-dropdown-menu">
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
                                </div>
                            )}
                        </div>
                    </div>
                </header>

                {/* ── MAIN SCROLLABLE WORKSPACE ── */}
                <main className="clp-workspace">
                    <div className="clp-container">
                        <div className="clp-main-content-layout">
                            <form onSubmit={handleSubmit} id="supplier-quotation-form" className="clp-form-column">
                                <fieldset disabled={isReadOnly} style={{ border: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '16px' }}>

                                    {/* 01. Basic Information */}
                                    <section className="clp-section-card" data-section="basic_information" data-section-key="basic_information" data-section-label="Basic Information">
                                        <div id="slot-section-basic_information" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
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
                                                            options={seriesOptions.map(opt => ({ value: opt, label: opt }))}
                                                            placeholder="Select Series..."
                                                            isReadOnly={isReadOnly}
                                                        />
                                                    </div>
                                                </CustomFormField>
                                                <CustomFormField fieldname="status" label="Status" section="basic_information" customization={sqCustom} showLabel={false}>
                                                    <div className="clp-form-group">
                                                        <label className="clp-label">Status</label>
                                                        <input type="text" name="status" className="clp-input" value={docStatus} readOnly />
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
                                                            onCreateNew={() => navigate('/create-supplier', { state: { returnTo: location.pathname, returnUrl: location.pathname } })}
                                                            createNewText="+ Create a new Supplier"
                                                        />
                                                    </div>
                                                </CustomFormField>
                                                <CustomFormField fieldname="date" label="Date" section="basic_information" customization={sqCustom} showLabel={false}>
                                                    <div className="clp-form-group">
                                                        <label className="clp-label">Date <span className="clp-required-star">*</span></label>
                                                        <input type="date" className="clp-input" value={formData.date || ''} onChange={(e) => setFormData({ ...formData, date: e.target.value })} readOnly={isReadOnly} />
                                                    </div>
                                                </CustomFormField>
                                                <CustomFormField fieldname="quotation_number" label="Quotation Number" section="basic_information" customization={sqCustom} showLabel={false}>
                                                    <div className="clp-form-group">
                                                        <label className="clp-label">Quotation Number</label>
                                                        <input type="text" name="quotation_number" className="clp-input" value={formData.quotation_number || ''} onChange={(e) => setFormData({ ...formData, quotation_number: e.target.value })} readOnly={isReadOnly} />
                                                    </div>
                                                </CustomFormField>
                                                <CustomFormField fieldname="valid_till" label="Valid Till" section="basic_information" customization={sqCustom} showLabel={false}>
                                                    <div className="clp-form-group">
                                                        <label className="clp-label">Valid Till</label>
                                                        <input type="date" className="clp-input" value={formData.valid_till || ''} onChange={(e) => setFormData({ ...formData, valid_till: e.target.value })} readOnly={isReadOnly} />
                                                    </div>
                                                </CustomFormField>
                                            </div>
                                            {renderCustomFieldsForSection("basic_information")}
                                        </div>
                                    </section>

                                    {/* 02. Accounting Dimensions */}
                                    <section className="clp-section-card" data-section="accounting_dimensions" data-section-key="accounting_dimensions" data-section-label="Accounting Dimensions">
                                        <div id="slot-section-accounting_dimensions" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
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
                                                            onCreateNew={() => navigate('/cost-centers/new', { state: { returnUrl: '/supplier-quotations/new' } })}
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
                                                            onCreateNew={() => navigate('/create-project', { state: { returnTo: '/supplier-quotations/new' } })}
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
                                        <div id="slot-section-currency_and_price_list" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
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
                                                            onCreateNew={() => navigate('/price-lists/new', { state: { returnUrl: '/supplier-quotations/new' } })}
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
                                                                style={{ textAlign: 'right' }}
                                                                value={formData.exchange_rate || 1}
                                                                onChange={(e) => setFormData(prev => ({ ...prev, exchange_rate: parseFloat(e.target.value) || 1 }))}
                                                                readOnly={isReadOnly}
                                                            />
                                                            <span style={{ fontSize: '11px', color: 'var(--clp-text-muted, #64748b)', marginTop: '4px' }}>
                                                                1 {formData.currency} = {formData.exchange_rate} {companyCurrency}
                                                            </span>
                                                        </div>
                                                        <div className="clp-form-group">
                                                            <label className="clp-label">Base Currency</label>
                                                            <input type="text" className="clp-input" value={companyCurrency} readOnly />
                                                        </div>
                                                        <div className="clp-form-group">
                                                            <label className="clp-label">Base Amount ({companyCurrency})</label>
                                                            <input type="number" className="clp-input" style={{ textAlign: 'right' }} value={Number(formData.base_amount || 0).toFixed(2)} readOnly />
                                                        </div>
                                                    </>
                                                )}
                                            </div>
                                            {renderCustomFieldsForSection("currency_and_price_list")}
                                        </div>
                                    </section>

                                    {/* 04. Items */}
                                    <section className="clp-section-card" data-section="items" data-section-key="items" data-section-label="Items">
                                        <div id="slot-section-items" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                        <div className="clp-section-header">
                                            <div className="clp-section-header-left">
                                                <div className="clp-section-number-badge">04</div>
                                                <div className="clp-section-title-wrap">
                                                    <h2 className="clp-section-title">Item Details</h2>
                                                    <p className="clp-section-desc">Line items, quantities, rates &amp; amounts</p>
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
                                        <div id="slot-section-taxes_and_charges" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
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
                                                            onCreateNew={() => navigate('/create-tax-category', { state: { returnUrl: '/supplier-quotations/new' } })}
                                                            createNewText="+ Create new Tax Category"
                                                        />
                                                    </div>
                                                </CustomFormField>
                                                <CustomFormField fieldname="taxes_template" label="Purchase Taxes and Charges Template" section="taxes_and_charges" customization={sqCustom} showLabel={false}>
                                                    <div className="clp-form-group">
                                                        <label className="clp-label">Purchase Taxes and Charges Template</label>
                                                        <SearchableSelect
                                                            className="clp-input"
                                                            value={formData.taxes_template || formData.purchase_taxes_and_charges_template || ''}
                                                            onChange={(val) => {
                                                                setFormData({ ...formData, taxes_template: val, purchase_taxes_and_charges_template: val });
                                                                fetchAndApplyTaxTemplate(val, purchaseTaxesTemplates, setTaxes);
                                                            }}
                                                            options={(purchaseTaxesTemplates || []).map(t => ({ value: t.title || t.template_name || t.name || String(t.id || ''), label: t.title || t.template_name || t.name || String(t.id || '') }))}
                                                            placeholder="Select Template..."
                                                            isReadOnly={isReadOnly}
                                                            onCreateNew={() => navigate('/purchase-taxes-templates/new', { state: { returnUrl: '/supplier-quotations/new' } })}
                                                            createNewText="+ Create new Template"
                                                        />
                                                    </div>
                                                </CustomFormField>
                                            </div>

                                            <div style={{ marginTop: '16px' }}>
                                                <PurchaseTaxTable
                                                    taxes={taxes}
                                                    setTaxes={setTaxes}
                                                    subtotal={formData.subtotal || 0}
                                                    totalQuantity={formData.total_quantity || 0}
                                                    isReadOnly={isReadOnly}
                                                />
                                            </div>

                                            <div className="clp-grid-2" style={{ marginTop: '16px' }}>
                                                <div className="clp-form-group">
                                                    <label className="clp-label">Taxes and Charges Added ({currentCurrency})</label>
                                                    <input type="text" className="clp-input" style={{ textAlign: 'right' }} value={`${currentCurrency} ${Number(formData.taxes_and_charges_added || 0).toFixed(2)}`} readOnly />
                                                </div>
                                                <div className="clp-form-group">
                                                    <label className="clp-label">Taxes and Charges Deducted ({currentCurrency})</label>
                                                    <input type="text" className="clp-input" style={{ textAlign: 'right' }} value={`${currentCurrency} ${Number(formData.taxes_and_charges_deducted || 0).toFixed(2)}`} readOnly />
                                                </div>
                                                <div className="clp-form-group">
                                                    <label className="clp-label">Total Taxes and Charges ({currentCurrency})</label>
                                                    <input type="text" className="clp-input" style={{ textAlign: 'right', fontWeight: 600 }} value={`${currentCurrency} ${Number(formData.total_taxes || 0).toFixed(2)}`} readOnly />
                                                </div>
                                            </div>
                                            {renderCustomFieldsForSection("taxes_and_charges")}
                                        </div>
                                    </section>

                                    {/* 06. Additional Discount */}
                                    <section className="clp-section-card" data-section="additional_discount" data-section-key="additional_discount" data-section-label="Additional Discount">
                                        <div id="slot-section-additional_discount" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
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
                                                <div className="clp-form-group">
                                                    <label className="clp-label">Apply Additional Discount On</label>
                                                    <select className="clp-input" value={formData.apply_additional_discount_on || 'Grand Total'} onChange={(e) => setFormData({ ...formData, apply_additional_discount_on: e.target.value })} disabled={isReadOnly}>
                                                        <option value="Grand Total">Grand Total</option>
                                                        <option value="Net Total">Net Total</option>
                                                    </select>
                                                </div>
                                                <div className="clp-form-group">
                                                    <label className="clp-label">Additional Discount Percentage</label>
                                                    <input
                                                        type="number"
                                                        step="0.01"
                                                        className="clp-input"
                                                        style={{ textAlign: 'right' }}
                                                        value={formData.additional_discount_percentage ?? 0}
                                                        onFocus={(e) => { if (Number(e.target.value) === 0) setFormData(prev => ({ ...prev, additional_discount_percentage: '' })); }}
                                                        onChange={(e) => setFormData({ ...formData, additional_discount_percentage: e.target.value })}
                                                        onBlur={(e) => { if (e.target.value === '') setFormData(prev => ({ ...prev, additional_discount_percentage: 0 })); }}
                                                        readOnly={isReadOnly}
                                                    />
                                                </div>
                                                <div className="clp-form-group">
                                                    <label className="clp-label">Additional Discount Amount ({currentCurrency})</label>
                                                    <input
                                                        type="number"
                                                        step="0.01"
                                                        className="clp-input"
                                                        style={{ textAlign: 'right' }}
                                                        value={formData.additional_discount_amount ?? 0}
                                                        onFocus={(e) => { if (Number(e.target.value) === 0) setFormData(prev => ({ ...prev, additional_discount_amount: '' })); }}
                                                        onChange={(e) => setFormData({ ...formData, additional_discount_amount: e.target.value })}
                                                        onBlur={(e) => { if (e.target.value === '') setFormData(prev => ({ ...prev, additional_discount_amount: 0 })); }}
                                                        readOnly={isReadOnly}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </section>

                                    {/* 07. Totals */}
                                    <section className="clp-section-card" data-section="totals" data-section-key="totals" data-section-label="Totals">
                                        <div id="slot-section-totals" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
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
                                                    <input type="text" className="clp-input" style={{ textAlign: 'right', fontWeight: 700 }} value={`${currentCurrency} ${Number(formData.grand_total || 0).toFixed(2)}`} readOnly />
                                                </div>
                                                {!formData.disable_rounded_total && (
                                                    <>
                                                        <div className="clp-form-group">
                                                            <label className="clp-label">Rounding Adjustment ({currentCurrency})</label>
                                                            <input type="text" className="clp-input" style={{ textAlign: 'right' }} value={`${currentCurrency} ${Number(formData.rounding_adjustment || 0).toFixed(2)}`} readOnly />
                                                        </div>
                                                        <div className="clp-form-group">
                                                            <label className="clp-label">Rounded Total ({currentCurrency})</label>
                                                            <input type="text" className="clp-input" style={{ textAlign: 'right', fontWeight: 600 }} value={`${currentCurrency} ${Number(formData.rounded_total || 0).toFixed(2)}`} readOnly />
                                                        </div>
                                                    </>
                                                )}
                                                <div className="clp-form-group" style={{ justifyContent: 'center', paddingTop: '18px' }}>
                                                    <ToggleSwitch
                                                        checked={!!formData.disable_rounded_total}
                                                        onChange={(e) => setFormData({ ...formData, disable_rounded_total: e.target.checked })}
                                                        disabled={isReadOnly}
                                                        label="Disable Rounded Total"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </section>

                                    {/* 08. Address & Contact */}
                                    <section className="clp-section-card" data-section="address_and_contact" data-section-key="address_and_contact" data-section-label="Address & Contact">
                                        <div id="slot-section-address_and_contact" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                        <div className="clp-section-header">
                                            <div className="clp-section-header-left">
                                                <div className="clp-section-number-badge">08</div>
                                                <div className="clp-section-title-wrap">
                                                    <h2 className="clp-section-title">Address &amp; Contact</h2>
                                                    <p className="clp-section-desc">Dynamic mapped office locations</p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="clp-section-body">
                                            <GlobalAddressSection addresses={addresses} setAddresses={setAddresses} />
                                        </div>
                                    </section>

                                    {/* 09. Terms & Conditions */}
                                    <section className="clp-section-card" data-section="terms" data-section-key="terms" data-section-label="Terms & Conditions">
                                        <div id="slot-section-terms" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                        <div className="clp-section-header">
                                            <div className="clp-section-header-left">
                                                <div className="clp-section-number-badge">09</div>
                                                <div className="clp-section-title-wrap">
                                                    <h2 className="clp-section-title">Terms &amp; Conditions</h2>
                                                    <p className="clp-section-desc">Payment terms and quotation conditions</p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="clp-section-body">
                                            <TermsandCondition
                                                tcName={formData.tc_name}
                                                onTcNameChange={(val) => handleChange({ target: { name: 'tc_name', value: val } })}
                                                tcDetails={tcDetails}
                                                onTcDetailsChange={setTcDetails}
                                                termsList={termsList}
                                                isReadOnly={false}
                                            />
                                        </div>
                                    </section>

                                    {/* 10. Printing Settings */}
                                    <section className="clp-section-card" data-section="printing_settings" data-section-key="printing_settings" data-section-label="Printing Settings">
                                        <div id="slot-section-printing_settings" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                        <div className="clp-section-header">
                                            <div className="clp-section-header-left">
                                                <div className="clp-section-number-badge">10</div>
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
                                                        <input type="text" name="letter_head" className="clp-input" value={formData.letter_head || ''} onChange={(e) => setFormData({ ...formData, letter_head: e.target.value })} readOnly={isReadOnly} />
                                                    </div>
                                                </CustomFormField>
                                                <CustomFormField fieldname="print_heading" label="Print Heading" section="printing_settings" customization={sqCustom} showLabel={false}>
                                                    <div className="clp-form-group">
                                                        <label className="clp-label">Print Heading</label>
                                                        <input type="text" name="print_heading" className="clp-input" value={formData.print_heading || ''} onChange={(e) => setFormData({ ...formData, print_heading: e.target.value })} readOnly={isReadOnly} />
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
                                        </div>
                                    </section>

                                    {/* 11. Additional Info */}
                                    <section className="clp-section-card" data-section="additional_info" data-section-key="additional_info" data-section-label="Additional Info">
                                        <div id="slot-section-additional_info" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                        <div className="clp-section-header">
                                            <div className="clp-section-header-left">
                                                <div className="clp-section-number-badge">11</div>
                                                <div className="clp-section-title-wrap">
                                                    <h2 className="clp-section-title">Additional Info</h2>
                                                    <p className="clp-section-desc">Subcontracting and assignment</p>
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
                                        </div>
                                    </section>

                                    {/* Hidden file input for Attachments */}
                                    <input
                                        type="file"
                                        id="so-attachment-upload"
                                        style={{ display: 'none' }}
                                        multiple
                                        onChange={handlePendingFileUpload}
                                        disabled={isReadOnly}
                                    />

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
                                </fieldset>
                            </form>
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

export default CreateSupplierQuotation;




