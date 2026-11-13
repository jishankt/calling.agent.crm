import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { ChevronDown, ChevronUp, Settings, Plus, Barcode, MoreVertical } from "lucide-react";
import { scanBarcodeAndAddItem } from "../../utils/barcodeScanner";

import SearchableSelect from "../common/SearchableSelect";
import ItemTable from "../item/ItemTable";
import ConsumedItemsTable from "../consumedItems/ConsumedItemsTable";
import PurchaseTaxTable, { fetchAndApplyTaxTemplate } from "../purchaseOrder/PurchaseTaxTable";
import RecordSidebar from "../common/RecordSidebar";
import PaymentScheduleTable from "../payment/PaymentScheduleTable";
import TermsandCondition from "../Terms/TermsandCondition";
import SupplierModal from "../supplier/SupplierModal";
import CostCenterForm from '../CostCenter/CostCenterForm';
import { API_BASE_URL } from "../../config";
import GlobalAddressSection from "../common/GlobalAddressSection";
import { useCompanyCurrency } from "../../hooks/useCompanyCurrency";
import { getExchangeRate } from "../../services/exchangeRateService";
import ClickToCopy from "../common/ClickToCopy";
import CustomizeFormModal from "../CustomizeFormModal";
import CustomFormField from "../common/CustomFormField";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";
import DynamicCustomField from "../common/DynamicCustomField";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import { toSnake } from "../../utils/metaEngine";
import PermissionGuard from "../PermissionGuard";


const DetailsPurchaseReceipt = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const companyCurrency = useCompanyCurrency();
    const currentCurrency = companyCurrency || 'AED';

    const [activeTab, setActiveTab] = useState("Details");
    const [isAccountingOpen, setIsAccountingOpen] = useState(true);
    const [isCurrencyOpen, setIsCurrencyOpen] = useState(false);
    const [isCreateDropdownOpen, setIsCreateDropdownOpen] = useState(false);
    const [isMoreInfoOpen, setIsMoreInfoOpen] = useState(false);

    // Connections State
    const [isSidebarConnectionsOpen, setIsSidebarConnectionsOpen] = useState(false);
    const [purchaseInvoiceCount, setPurchaseInvoiceCount] = useState(0);
    const [purchaseReturnCount, setPurchaseReturnCount] = useState(0);

    const [isVatDetailsOpen, setIsVatDetailsOpen] = useState(true);
    const [isPrintingSettingsOpen, setIsPrintingSettingsOpen] = useState(false);
    const [isTransporterOpen, setIsTransporterOpen] = useState(false);
    const [isAdditionalInfoOpen, setIsAdditionalInfoOpen] = useState(true);
    const [isAdditionalDiscountOpen, setIsAdditionalDiscountOpen] = useState(true);
    const [isOrderStatusOpen, setIsOrderStatusOpen] = useState(true);
    const [isEditing, setIsEditing] = useState(true);

    const [form, setForm] = useState(() => {
        const saved = sessionStorage.getItem('prDetailFormData');
        const defaultForm = {
            series: "",
            date: new Date().toISOString().split("T")[0],
            posting_time: new Date().toLocaleTimeString('en-US', { hour12: false }),
            supplier: "",
            required_by: "",
            apply_tax_withholding_amount: false,
            is_subcontracted: false,
            cost_center: "",
            project: "",
            scan_barcode: "",
            set_target_warehouse: "",
            accepted_warehouse: "",
            rejected_warehouse: "",
            total_quantity: 0,
            total: 0,
            tax_category: "",
            shipping_rule: "",
            incoterm: "",
            purchase_taxes_and_charges_template: "",
            total_taxes_and_charges: 0,
            grand_total: 0,
            disable_rounded_total: true,
            advance_paid: 0,
            payment_terms: "",
            tc_name: "",
            permit_number: "",
            reverse_charge_applicable_vat1: "N",
            recoverable_standard_rated_expenses: "0.00",
            reverse_charge_applicable_vat2: "N",
            print_heading: "",
            print_language: "",
            from_date: "",
            to_date: "",
            is_internal_supplier: false,
            status: "Draft",
            currency: "",
            exchange_rate: 1,
            base_currency: "",
            base_amount: "0.00",
            price_list: "",
            custom_fields: {}
        };
        return saved ? JSON.parse(saved) : defaultForm;
    });

    const purchaseReceiptCustom = useDocTypeCustomization("PurchaseReceipt", {
        form, setForm, custom_fields: form?.custom_fields
    });
    const { validateForm: validateReceiptForm } = purchaseReceiptCustom;

    const [showCustomizeModal, setShowCustomizeModal] = useState(false);
    const [discoveredSections, setDiscoveredSections] = useState([]);
    const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);

    const handleOpenCustomize = () => {
        const formEl = document.getElementById('purchase-receipt-form');
        if (formEl) {
            const discovered = discoverFormLayoutFromDOM(formEl);
            setDiscoveredSections(discovered);
        }
        setShowCustomizeModal(true);
    };

    const renderCustomFieldsForSection = (secKeyOrLabel) => {
        let fields = [];
        if (purchaseReceiptCustom && typeof purchaseReceiptCustom.getSectionCustomFields === 'function') {
            fields = purchaseReceiptCustom.getSectionCustomFields(secKeyOrLabel);
        }
        if ((!fields || fields.length === 0) && purchaseReceiptCustom?.customFields && purchaseReceiptCustom.customFields.length > 0) {
            const targetNorm = String(secKeyOrLabel || '').toLowerCase().replace(/[^a-z0-9]/g, '');
            fields = purchaseReceiptCustom.customFields.filter(f => {
                const fSecNorm = String(f.section || '').toLowerCase().replace(/[^a-z0-9]/g, '');
                return fSecNorm === targetNorm || fSecNorm.includes(targetNorm) || targetNorm.includes(fSecNorm) ||
                       (targetNorm.includes('general') && (fSecNorm === '' || fSecNorm === 'default'));
            });
        }
        if (!fields || fields.length === 0) return null;
        return fields.map(f => {
            const fn = f.fieldname;
            if (purchaseReceiptCustom?.isFieldHidden?.(fn)) return null;
            return (
                <CustomFormField
                    key={fn}
                    fieldname={fn}
                    section={secKeyOrLabel}
                    customization={purchaseReceiptCustom}
                    label={f.label}
                    required={f.reqd || f.required}
                    readOnly={f.read_only}
                    wrapperClassName="so-fg"
                    showLabel={false}
                >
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

    const getCustomSections = () => {
        if (!purchaseReceiptCustom?.sections || purchaseReceiptCustom.sections.length === 0) return [];
        const STANDARD_KEYS = new Set([
            'general_details', 'accounting_and_links', 'currency_and_price_list',
            'items', 'taxes_and_charges', 'totals', 'additional_discount',
            'address_and_contact', 'terms', 'more_info'
        ]);
        return purchaseReceiptCustom.sections.filter(s => {
            const k = toSnake(s.key || s.id || s.label || '');
            return !STANDARD_KEYS.has(k);
        });
    };

    const renderCustomSection = (sec) => {
        if (!sec || sec.hidden || purchaseReceiptCustom?.isSectionHidden?.(sec.key)) return null;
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
                <div className="so-two-col">
                    {renderCustomFieldsForSection(sec.key)}
                </div>
            </div>
        );
    };

    const [items, setItems] = useState(() => {
        let savedItems = null;
        const saved = sessionStorage.getItem('prDetailItemsData') || sessionStorage.getItem('poDetailItemsData');
        if (saved) {
            try { savedItems = JSON.parse(saved); } catch (e) { }
        }
        if (!savedItems) {
            savedItems = [{ id: Date.now(), item_code: "", qty: 0, uom: "Nos", rate: 0, amount: 0 }];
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
                        rate: createdItem.selling_price || createdItem.standard_rate || 0
                    };
                    savedItems[rowIndex].amount = (parseFloat(savedItems[rowIndex].qty) || 0) * (parseFloat(savedItems[rowIndex].rate) || 0);
                }
            } catch (e) { }
            sessionStorage.removeItem('itemTableCreatedItem');
            sessionStorage.removeItem('itemTableRowIndex');
        }

        return savedItems;
    });
    const [consumedItems, setConsumedItems] = useState(() => {
        let savedItems = null;
        const saved = sessionStorage.getItem('prDetailConsumedItemsData') || sessionStorage.getItem('poDetailConsumedItemsData');
        if (saved) {
            try { savedItems = JSON.parse(saved); } catch (e) { }
        }
        return savedItems || [];
    });
    const [taxes, setTaxes] = useState(() => {
        const saved = sessionStorage.getItem('prDetailTaxesData') || sessionStorage.getItem('poDetailTaxesData');
        return saved ? JSON.parse(saved) : [{ id: Date.now(), type: "", account_head: "", tax_rate: 0, amount: 0, total: 0 }];
    });

    const handleChange = (field, value) => {
        if (field === "currency" && value) {
            fetchExchangeRate(value);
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
            defaultWarehouse: form.accepted_warehouse || form.set_target_warehouse || "",
            onSuccess: () => {
                setForm(prev => ({ ...prev, scan_barcode: "" }));
            },
        });
        setIsScanningBarcode(false);
    };

    const navLinks = ["Details", "Address & Contact", "Terms", "More Info"];

    const [assignedTo, setAssignedTo] = useState("");
    const [tags, setTags] = useState([]);
    const [pendingAttachments, setPendingAttachments] = useState([]);
    const [sidebarRefresh, setSidebarRefresh] = useState(0);

    const [addresses, setAddresses] = useState([]);
    const [addressSearchQuery, setAddressSearchQuery] = useState("");
    const [showAddressDropdown, setShowAddressDropdown] = useState(false);
    const [addressOptions, setAddressOptions] = useState([]);
    const [addressLoading, setAddressLoading] = useState(false);

    const [seriesOptions, setSeriesOptions] = useState([]);
    const [isSeriesDropdownOpen, setIsSeriesDropdownOpen] = useState(false);
    const [seriesSearchTerm, setSeriesSearchTerm] = useState("");

    const [suppliers, setSuppliers] = useState([]);
    const [showSupplierModal, setShowSupplierModal] = useState(false);

    const [paymentTermTemplates, setPaymentTermTemplates] = useState([]);
    const [paymentTermsList, setPaymentTermsList] = useState([]);
    const [termsList, setTermsList] = useState([]);
    const [tcDetails, setTcDetails] = useState("");
    const [payment_schedule, setPaymentSchedule] = useState(() => {
        const saved = sessionStorage.getItem('prDetailPaymentScheduleData') || sessionStorage.getItem('poDetailPaymentScheduleData');
        return saved ? JSON.parse(saved) : [];
    });

    const [costCenters, setCostCenters] = useState([]);
    const [projects, setProjects] = useState([]);
    const [showCostCenterModal, setShowCostCenterModal] = useState(false);
    const [purchaseTaxesTemplates, setPurchaseTaxesTemplates] = useState([]);
    const [taxCategories, setTaxCategories] = useState([]);
    const [currencies, setCurrencies] = useState([]);
    const [priceLists, setPriceLists] = useState([]);
    const [warehouses, setWarehouses] = useState([]);

    React.useEffect(() => {
        sessionStorage.setItem('prDetailFormData', JSON.stringify(form));
        sessionStorage.setItem('prDetailItemsData', JSON.stringify(items));
        sessionStorage.setItem('prDetailConsumedItemsData', JSON.stringify(consumedItems));
        sessionStorage.setItem('prDetailTaxesData', JSON.stringify(taxes));
        sessionStorage.setItem('prDetailPaymentScheduleData', JSON.stringify(payment_schedule));
    }, [form, items, consumedItems, taxes, payment_schedule]);

    React.useEffect(() => {
        if (location.state) {
            if (location.state.preservedForm) setForm(location.state.preservedForm);
            if (location.state.preservedItems) setItems(location.state.preservedItems);
            if (location.state.preservedTaxes) setTaxes(location.state.preservedTaxes);
            if (location.state.newSupplierValue) {
                setForm(prev => ({ ...prev, supplier: location.state.newSupplierValue }));
                setSuppliers(prev => [...prev, { name: location.state.newSupplierValue, supplier_name: location.state.newSupplierValue }]);
            }
            if (location.state.newProject) {
                setForm(prev => ({ ...prev, project: location.state.newProject }));
                setProjects(prev => [...prev, { name: location.state.newProject, project_name: location.state.newProject }]);
            }
            if (location.state.newTaxCategoryValue) {
                setForm(prev => ({ ...prev, tax_category: location.state.newTaxCategoryValue }));
                setTaxCategories(prev => {
                    if (!prev.find(t => (t.title || t.name) === location.state.newTaxCategoryValue)) {
                        return [...prev, { title: location.state.newTaxCategoryValue, name: location.state.newTaxCategoryValue }];
                    }
                    return prev;
                });
            }
            if (location.state.newPurchaseTaxesTemplateValue) {
                setForm(prev => ({ ...prev, purchase_taxes_and_charges_template: location.state.newPurchaseTaxesTemplateValue }));
                setPurchaseTaxesTemplates(prev => {
                    if (!prev.find(t => (t.title || t.name) === location.state.newPurchaseTaxesTemplateValue)) {
                        return [...prev, { title: location.state.newPurchaseTaxesTemplateValue, name: location.state.newPurchaseTaxesTemplateValue }];
                    }
                    return prev;
                });
            }

            const newWarehouse = sessionStorage.getItem('newlyCreatedWarehouse');
            if (newWarehouse) {
                const target = sessionStorage.getItem('warehouseCreationTarget');
                if (target === 'accepted_warehouse') {
                    setForm(prev => ({ ...prev, accepted_warehouse: newWarehouse }));
                } else if (target === 'rejected_warehouse') {
                    setForm(prev => ({ ...prev, rejected_warehouse: newWarehouse }));
                } else {
                    setForm(prev => ({ ...prev, accepted_warehouse: newWarehouse }));
                }
                sessionStorage.removeItem('newlyCreatedWarehouse');
                sessionStorage.removeItem('warehouseCreationTarget');
            }

            window.history.replaceState({}, document.title);
        }
    }, [location.state]);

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

        }
    };

    React.useEffect(() => {
        if (form.currency && companyCurrency && !form.base_currency) {
            fetchExchangeRate(form.currency);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [form.currency, companyCurrency, form.base_currency]);

    React.useEffect(() => {
        let tQty = 0;
        let tSubtotal = 0;
        items.forEach(i => {
            tQty += Number(i.qty || 0);
            tSubtotal += Number(i.amount || 0);
        });

        let tTaxes = 0;
        let tTaxesAdded = 0;
        let tTaxesDeducted = 0;
        
        taxes.forEach(t => {
            const amt = Number(t.amount || 0);
            tTaxes += amt;
            if (amt > 0) {
                tTaxesAdded += amt;
            } else if (amt < 0) {
                tTaxesDeducted += Math.abs(amt);
            }
        });

        let grandTotal = tSubtotal + tTaxes;

        setForm(prev => {
            const newBaseAmount = grandTotal * (Number(prev.exchange_rate) || 1);
            if (
                Number(prev.total_quantity) === tQty &&
                Number(prev.total) === tSubtotal &&
                Number(prev.total_taxes_and_charges) === tTaxes &&
                Number(prev.taxes_and_charges_added) === tTaxesAdded &&
                Number(prev.taxes_and_charges_deducted) === tTaxesDeducted &&
                Number(prev.grand_total) === grandTotal &&
                Number(prev.base_amount) === newBaseAmount
            ) {
                return prev;
            }
            return {
                ...prev,
                total_quantity: tQty,
                total: tSubtotal,
                total_taxes_and_charges: tTaxes,
                taxes_and_charges_added: tTaxesAdded,
                taxes_and_charges_deducted: tTaxesDeducted,
                grand_total: grandTotal,
                base_amount: newBaseAmount.toFixed(2)
            };
        });
    }, [items, taxes, form.exchange_rate]);


    React.useEffect(() => {
        const fetchTermsData = async () => {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const headers = { "Content-Type": "application/json", "Authorization": `Bearer ${token}` };
            try {
                fetch(`${API_BASE_URL}/payment-terms`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => setPaymentTermsList(Array.isArray(data) ? data : (data.data || [])));

                fetch(`${API_BASE_URL}/payment-terms-templates`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        setPaymentTermTemplates(Array.isArray(data) ? data : (data.data || []));
                        const newPaymentTerm = sessionStorage.getItem('newlyCreatedPaymentTermsTemplate');
                        if (newPaymentTerm) {
                            setForm(prev => ({ ...prev, payment_terms: newPaymentTerm }));
                            sessionStorage.removeItem('newlyCreatedPaymentTermsTemplate');
                        }
                    });

                fetch(`${API_BASE_URL}/terms`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => setTermsList(Array.isArray(data) ? data : (data.data || [])));

                fetch(`${API_BASE_URL}/suppliers?skip=0&limit=500&t=${new Date().getTime()}`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        const supplierList = Array.isArray(data) ? data : (data.data || []);
                        setSuppliers(supplierList);
                    })
                    .catch(err => console.error("Error fetching suppliers:", err));

                fetch(`${API_BASE_URL}/cost-centers`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => setCostCenters(Array.isArray(data) ? data : (data.data || [])))
                    .catch(err => console.error("Error fetching cost centers:", err));

                fetch(`${API_BASE_URL}/projects`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => setProjects(Array.isArray(data) ? data : (data.data || [])))
                    .catch(err => console.error("Error fetching projects:", err));

                fetch(`${API_BASE_URL}/warehouses`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => setWarehouses(Array.isArray(data) ? data : (data.data || [])))
                    .catch(err => console.error("Error fetching warehouses:", err));

                fetch(`${API_BASE_URL}/currencies?t=${new Date().getTime()}`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => setCurrencies(Array.isArray(data) ? data : (data.data || [])))
                    .catch(err => console.error("Error fetching currencies:", err));

                fetch(`${API_BASE_URL}/price-lists`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => setPriceLists(Array.isArray(data) ? data : (data.data || [])))
                    .catch(err => console.error("Error fetching price lists:", err));

                fetch(`${API_BASE_URL}/purchase-taxes-templates`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        const templates = Array.isArray(data) ? data : (data.data || []);
                        setPurchaseTaxesTemplates(templates);

                        const newTemplate = sessionStorage.getItem('newlyCreatedPurchaseTaxesTemplate');
                        if (newTemplate) {
                            setForm(prev => ({ ...prev, purchase_taxes_and_charges_template: newTemplate }));
                            fetchAndApplyTaxTemplate(newTemplate, templates, setTaxes);
                            sessionStorage.removeItem('newlyCreatedPurchaseTaxesTemplate');
                        }
                    })
                    .catch(err => console.error("Error fetching purchase taxes templates:", err));

                fetch(`${API_BASE_URL}/tax-categories`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : [])
                    .then(data => {
                        setTaxCategories(Array.isArray(data) ? data : (data.data || []));
                        const newTaxCat = sessionStorage.getItem('newlyCreatedTaxCategory');
                        if (newTaxCat) {
                            setForm(prev => ({ ...prev, tax_category: newTaxCat }));
                            sessionStorage.removeItem('newlyCreatedTaxCategory');
                        }
                    })
                    .catch(err => console.error("Error fetching tax categories:", err));

                fetch(`${API_BASE_URL}/naming-series-setup/Purchase Receipt?t=${new Date().getTime()}`, { method: "GET", headers })
                    .then(res => res.ok ? res.json() : {})
                    .then(data => {
                        if (data && data.series_list) {
                            const seriesArray = data.series_list.split('\n').map(s => s.trim()).filter(s => s);
                            setSeriesOptions(seriesArray);
                            setForm(prev => ({ ...prev, series: prev.series || seriesArray[0] || "" }));
                        } else {
                            setSeriesOptions([]);
                        }
                    })
                    .catch(err => console.error("Error fetching series:", err));
            } catch (err) {
                console.error("Error fetching terms data:", err);
            }
        };
        fetchTermsData();
    }, []);

    useEffect(() => {
        if (!id || id === "new") return;
        const fetchPO = async () => {
            try {
                const token = localStorage.getItem("access_token") || localStorage.getItem("token");
                const res = await fetch(`${API_BASE_URL}/purchase-receipts/${id}`, {
                    headers: { "Authorization": `Bearer ${token}` }
                });
                if (res.ok) {
                    const data = await res.json();
                    setForm({
                        series: data.series || "",
                        date: data.date || "",
                        posting_time: data.posting_time || "",
                        currency: data.currency || "",
                        exchange_rate: data.exchange_rate || 1,
                        base_currency: data.base_currency || "",
                        base_amount: data.base_amount || "0.00",
                        price_list: data.price_list || "",
                        supplier: data.supplier || "",
                        required_by: data.required_by || "",
                        apply_tax_withholding_amount: data.apply_tax_withholding_amount || false,
                        is_subcontracted: data.is_subcontracted || false,
                        cost_center: data.cost_center || "",
                        project: data.project || "",
                        scan_barcode: data.scan_barcode || "",
                        set_target_warehouse: data.set_target_warehouse || data.accepted_warehouse || "",
                        accepted_warehouse: data.accepted_warehouse || data.set_target_warehouse || "",
                        rejected_warehouse: data.rejected_warehouse || "",
                        total_quantity: data.total_quantity || 0,
                        total: data.total || 0,
                        tax_category: data.tax_category || "",
                        shipping_rule: data.shipping_rule || "",
                        incoterm: data.incoterm || "",
                        purchase_taxes_and_charges_template: data.purchase_taxes_and_charges_template || "",
                        total_taxes_and_charges: data.total_taxes_and_charges || 0,
                        grand_total: data.grand_total || 0,
                        disable_rounded_total: data.disable_rounded_total !== false,
                        advance_paid: data.advance_paid || 0,
                        payment_terms: data.payment_terms || "",
                        tc_name: data.tc_name || "",
                        permit_number: data.permit_number || "",
                        reverse_charge_applicable: data.reverse_charge_applicable || "N",
                        recoverable_standard_rated_expenses: data.recoverable_standard_rated_expenses || "0.00",
                        print_heading: data.print_heading || "",
                        print_language: data.print_language || "",
                        from_date: data.from_date || "",
                        to_date: data.to_date || "",
                        is_internal_supplier: data.is_internal_supplier || false,
                        status: data.status || "Draft",
                        custom_fields: data.custom_fields || {}
                    });
                    if (data.items && data.items.length > 0) {
                        setItems(data.items.map(item => ({
                            ...item,
                            warehouse: item.warehouse || item.delivery_warehouse || data.set_target_warehouse || data.accepted_warehouse || "",
                            delivery_warehouse: item.delivery_warehouse || item.warehouse || data.set_target_warehouse || data.accepted_warehouse || "",
                            id: item.id || Date.now() + Math.random()
                        })));
                    }
                    if (data.taxes && data.taxes.length > 0) {
                        setTaxes(data.taxes.map(tax => ({ ...tax, id: tax.id || Date.now() + Math.random() })));
                    }
                    if (data.payment_schedule && data.payment_schedule.length > 0) {
                        setPaymentSchedule(data.payment_schedule.map(ps => ({ ...ps, id: ps.id || Date.now() + Math.random() })));
                    }
                    if (data.addresses && data.addresses.length > 0) {
                        setAddresses(data.addresses.map(a => ({
                            ...a,
                            address_id: a.id || a.address_id,
                            address_title: a.address_title || '',
                            address_type: a.address_type || 'Office',
                            address_line1: a.address_line1 || a.street || a.building_name || '',
                            address_line2: a.address_line2 || a.area || '',
                            is_primary_address: a.is_primary_address || false,
                            is_shipping_address: a.is_shipping_address || false
                        })));
                    }
                    if (data.assigned_to) {
                        setAssignedTo(data.assigned_to);
                    }
                    if (data.tags) {
                        setTags(data.tags.split(",").map(t => t.trim()).filter(Boolean));
                    }
                    // Fetch Connections (Placeholders since DB linking isn't implemented for PR yet)
                    setPurchaseInvoiceCount(0);
                    setPurchaseReturnCount(0);
                } else {
                    console.error("Failed to fetch purchase receipt details");
                    // Fetch Connections (Placeholders)
                    setPurchaseInvoiceCount(0);
                    setPurchaseReturnCount(0);
                }
            } catch (err) {
                console.error("Error fetching purchase receipt details:", err);
            }
        };
        fetchPO();
    }, [id]);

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

    const updateAddressField = (index, field, value) => {
        setAddresses(prev => prev.map((addr, i) => (i === index ? { ...addr, [field]: value } : addr)));
    };

    const launchDirectAddressCreationForm = () => {
        setShowAddressDropdown(false);
        navigate("/addresses/new");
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
    .so-sub-nav-link:hover { background: #f1f5f9; }
    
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

    const handleAmendDocument = async () => {
        if (!window.confirm("Are you sure you want to amend this purchase receipt? It will revert to a draft.")) return;
        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const res = await fetch(`${API_BASE_URL}/purchase-receipts/${id}/amend`, {
                method: "POST",
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (res.ok) {
                alert("Purchase receipt amended successfully.");
                window.location.reload();
            } else {
                const errorData = await res.json();
                alert(`Failed to amend: ${errorData.detail || "Unknown error"}`);
            }
        } catch (e) {
            alert("Error amending document.");
        }
    };

    const handleSave = async (newStatus = null) => {
        const statusBeingSaved = (typeof newStatus === "string" && newStatus) ? newStatus : (form?.status || "");
        if (statusBeingSaved === "Submitted") {
            const confirmSubmit = window.confirm("Would you like to submit?");
            if (!confirmSubmit) return;
        }

        if (typeof validateReceiptForm === 'function' && !validateReceiptForm()) return;

        const missingFields = [];
        if (!form.series) missingFields.push("Series");
        if (!form.date) missingFields.push("Date");
        if (!form.supplier) missingFields.push("Supplier");
        if (!form.cost_center) missingFields.push("Cost Center");
        if (!form.purchase_taxes_and_charges_template) missingFields.push("Purchase Taxes Template");

        if (missingFields.length > 0) {
            alert(`Please fill the following required fields: ${missingFields.join(", ")}`);
            return;
        }
        if (!items || items.length === 0 || items.some(item => !item.item_code || !item.qty || Number(item.qty) === 0)) {
            alert("Please ensure at least one item is added and every item has an Item Code and a valid non-zero Quantity.");
            return;
        }
        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("token");
            const headers = {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            };

            const payload = {
                ...form,
                set_target_warehouse: form.set_target_warehouse || form.accepted_warehouse || "",
                accepted_warehouse: form.accepted_warehouse || form.set_target_warehouse || "",
                rejected_warehouse: form.rejected_warehouse || "",
                status: newStatus || form.status,
                date: form.date || null,
                required_by: form.required_by || null,
                from_date: form.from_date || null,
                to_date: form.to_date || null,
                assigned_to: assignedTo || null,
                tags: tags.length > 0 ? tags.join(", ") : null,
                items: items.map(({ id: _id, purchase_order_id: _pid, ...i }) => ({
                    ...i,
                    qty: Number(i.qty) || 0,
                    rate: Number(i.rate) || 0,
                    amount: Number(i.amount) || 0,
                    warehouse: i.warehouse || i.delivery_warehouse || form.accepted_warehouse || form.set_target_warehouse || null,
                    delivery_warehouse: i.warehouse || i.delivery_warehouse || form.accepted_warehouse || form.set_target_warehouse || null,
                    manufacturing_date: i.manufacturing_date && String(i.manufacturing_date).trim() ? i.manufacturing_date : null,
                    expiry_date: i.expiry_date && String(i.expiry_date).trim() ? i.expiry_date : null,
                    batch_no: i.batch_no && String(i.batch_no).trim() ? i.batch_no : null,
                    serial_no: i.serial_no && String(i.serial_no).trim() ? i.serial_no : null
                })),
                taxes: taxes.map(({ id: _id, purchase_order_id: _pid, ...t }) => ({
                    ...t,
                    tax_rate: Number(t.tax_rate) || 0,
                    amount: Number(t.amount) || 0,
                    total: Number(t.total) || 0
                })),
                payment_schedule: payment_schedule.map(({ id: _id, purchase_order_id: _pid, ...ps }) => ({
                    payment_term: ps.payment_term ? String(ps.payment_term) : "",
                    description: ps.description || null,
                    due_date: ps.due_date || null,
                    invoice_portion: Number(ps.invoice_portion) || 0,
                    payment_amount: Number(ps.payment_amount) || 0
                })),
                addresses: addresses,
                custom_fields: { ...(form.custom_fields || {}) }
            };

            const res = await fetch(`${API_BASE_URL}/purchase-receipts/${id}`, {
                method: "PUT",
                headers,
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                sessionStorage.removeItem('prDetailFormData');
                sessionStorage.removeItem('prDetailItemsData');
                sessionStorage.removeItem('prDetailConsumedItemsData');
                sessionStorage.removeItem('prDetailTaxesData');
                sessionStorage.removeItem('prDetailPaymentScheduleData');
                sessionStorage.removeItem('poDetailFormData');
                sessionStorage.removeItem('poDetailItemsData');
                sessionStorage.removeItem('poDetailConsumedItemsData');
                sessionStorage.removeItem('poDetailTaxesData');
                sessionStorage.removeItem('poDetailPaymentScheduleData');
                setIsEditing(false);

                let msg = "Purchase Receipt saved successfully!";
                if (newStatus === "Submitted") msg = "Purchase Receipt submitted successfully!";
                if (newStatus === "Cancelled") msg = "Purchase Receipt cancelled successfully!";
                if (newStatus === "Draft") msg = "Purchase Receipt amended successfully!";
                alert(msg);
                setForm(prev => ({ ...prev, status: newStatus || prev.status }));
            } else {
                const errData = await res.json();
                const errMsg = typeof errData.detail === 'string'
                    ? errData.detail
                    : Array.isArray(errData.detail)
                        ? errData.detail.map(e => `${e.loc?.join('.')} - ${e.msg}`).join('\n')
                        : JSON.stringify(errData.detail);
                alert(`Failed to update: ${errMsg || "Unknown error"}`);
            }
        } catch (err) {
            console.error("Error updating purchase receipt:", err);
            alert("Error updating purchase receipt");
        }
    };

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
                            Purchase Receipt {id ? `#${id}` : "Details"}
                            <span className="so-topbar-sub">— Fill all required fields</span>
                        </span>
                    </div>
                    <div className="so-topbar-right">
                        {/* 3-Dots Action Menu */}
                        <div style={{ position: 'relative' }}>
                            <button
                                type="button"
                                className="so-btn-icon"
                                onClick={() => setIsMoreMenuOpen(!isMoreMenuOpen)}
                                title="More Options"
                            >
                                <MoreVertical size={16} />
                            </button>
                            {isMoreMenuOpen && (
                                <div style={{
                                    position: 'absolute', top: 'calc(100% + 4px)', right: 0,
                                    background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '10px',
                                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)', zIndex: 99,
                                    minWidth: '170px', padding: '6px'
                                }}>
                                    <div
                                        onClick={() => { setIsMoreMenuOpen(false); handleOpenCustomize(); }}
                                        style={{ padding: '8px 12px', fontSize: '13px', cursor: 'pointer', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '8px', color: '#334155' }}
                                        onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
                                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                                    >
                                        <Settings size={14} /> Customize Form
                                    </div>
                                    <div
                                        onClick={() => { setIsMoreMenuOpen(false); window.print(); }}
                                        style={{ padding: '8px 12px', fontSize: '13px', cursor: 'pointer', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '8px', color: '#334155' }}
                                        onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
                                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                                    >
                                        Print
                                    </div>
                                </div>
                            )}
                        </div>
                        {form.status !== "Submitted" && form.status !== "Cancelled" && (
                            <div style={{ display: "flex", gap: "10px" }}>
                                <PermissionGuard doctype="Purchase Receipt" action="write">
                                    <button className="so-btn so-btn-secondary" onClick={() => handleSave()}>
                                        Save
                                    </button>
                                </PermissionGuard>
                                <PermissionGuard doctype="Purchase Receipt" action="submit">
                                    <button className="so-btn so-btn-primary" onClick={() => handleSave("Submitted")}>
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}>
                                            <polyline points="20 6 9 17 4 12" />
                                        </svg>
                                        Submit
                                    </button>
                                </PermissionGuard>
                            </div>
                        )}
                        {form.status === "Submitted" && (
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
                                                onMouseDown={() => navigate('/purchase-invoices/new', { state: { sourceData: { ...form, items, taxes, payment_schedule, addresses, isFromPurchaseReceipt: true } } })}
                                            >
                                                Purchase Invoice
                                            </div>
                                            <div
                                                style={{ padding: "10px 16px", cursor: "pointer", borderRadius: "8px", fontSize: "14px", color: "#334155" }}
                                                onMouseEnter={(e) => { e.currentTarget.style.background = "#f8fafc"; }}
                                                onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
                                                onMouseDown={() => navigate('/purchase-receipts/new', { state: { sourceData: { ...form, items, taxes, payment_schedule, addresses, isFromPurchaseReceipt: true, is_return: true, original_receipt_id: id } } })}
                                            >
                                                Purchase Return
                                            </div>
                                        </div>
                                    )}
                                </div>
                                <PermissionGuard doctype="Purchase Receipt" action="cancel">
                                    <button className="so-btn so-btn-primary" onClick={() => handleSave("Cancelled")} style={{ background: "#ef4444" }}>Cancel Order</button>
                                </PermissionGuard>
                            </div>
                        )}
                        {form.status === "Cancelled" && (
                            <div style={{ display: "flex", gap: "10px" }}>
                                <PermissionGuard doctype="Purchase Receipt" action="amend">
                                    <button className="so-btn so-btn-primary" onClick={handleAmendDocument}>
                                        Amend
                                    </button>
                                </PermissionGuard>
                            </div>
                        )}
                    </div>
                </div>

                <div className="so-body">
                    <aside className="so-sidebar">
                        <div className="so-avatar-block">
                            <div className="so-avatar-box">
                                <span className="so-avatar-initials">PO</span>
                                <span className="so-avatar-name">{form.supplier || getDoctypeAlias('Purchase Receipt')}</span>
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
                            {/* Connections */}
                            <div style={{ display: "flex", flexDirection: "column", marginTop: "4px" }}>
                                <button
                                    type="button"
                                    className="so-nav-link"
                                    onClick={() => setIsSidebarConnectionsOpen(!isSidebarConnectionsOpen)}
                                    style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}
                                >
                                    <span>Connections</span>
                                    <ChevronDown
                                        size={16}
                                        style={{ transform: isSidebarConnectionsOpen ? "rotate(180deg)" : "rotate(0deg)", transition: "0.2s" }}
                                    />
                                </button>

                                {isSidebarConnectionsOpen && (
                                    <div style={{ display: "flex", flexDirection: "column", paddingLeft: "16px", marginTop: "4px", gap: "4px", paddingRight: "16px" }}>

                                        {/* Purchase Invoice */}
                                        <div
                                            style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 12px", borderRadius: "6px", cursor: "pointer", transition: "0.2s" }}
                                            className="so-sub-nav-link"
                                        >
                                            <span onClick={() => { navigate(`/purchase-invoices`); }} style={{ fontSize: "13px", color: "#475569", flex: 1, fontWeight: 500 }}>Purchase Invoice</span>
                                            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                                <span style={{ fontSize: "11px", fontWeight: 600, color: "#4361ee", background: "#e0e7ff", padding: "2px 6px", borderRadius: "10px" }}>{purchaseInvoiceCount}</span>
                                                <button type="button" onClick={(e) => {
                                                    e.stopPropagation();
                                                    navigate('/purchase-invoices/new', { state: { sourceData: { ...form, items, taxes, payment_schedule, addresses, isFromPurchaseReceipt: true } } });
                                                }} style={{ background: "none", border: "none", color: "#64748b", cursor: "pointer", display: "flex", alignItems: "center" }}><Plus size={14} /></button>
                                            </div>
                                        </div>

                                        {/* Purchase Return */}
                                        <div
                                            style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 12px", borderRadius: "6px", cursor: "pointer", transition: "0.2s" }}
                                            className="so-sub-nav-link"
                                        >
                                            <span onClick={() => { navigate(`/purchase-receipts`); }} style={{ fontSize: "13px", color: "#475569", flex: 1, fontWeight: 500 }}>Purchase Return</span>
                                            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                                <span style={{ fontSize: "11px", fontWeight: 600, color: "#4361ee", background: "#e0e7ff", padding: "2px 6px", borderRadius: "10px" }}>{purchaseReturnCount}</span>
                                                <button type="button" onClick={(e) => {
                                                    e.stopPropagation();
                                                    navigate('/purchase-receipts/new', { state: { sourceData: { ...form, items, taxes, payment_schedule, addresses, isFromPurchaseReceipt: true, is_return: true, original_receipt_id: id } } });
                                                }} style={{ background: "none", border: "none", color: "#64748b", cursor: "pointer", display: "flex", alignItems: "center" }}><Plus size={14} /></button>
                                            </div>
                                        </div>

                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="so-meta-divider"></div>

                        <div className="so-meta-list">
                            <RecordSidebar
                                doctype="purchaseReceipts"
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
                    </aside>

                    <main className="so-main">
                        <div className="so-main-container" id="purchase-receipt-form">
                            <fieldset disabled={form.status === "Submitted" || form.status === "Cancelled"} style={{ border: 'none', padding: 0, margin: 0 }}>
                                <div style={{ display: activeTab === "Details" ? "block" : "none" }}>
                                    <>
                                        {/* 1. General Details */}
                                        <div className="so-card" data-section="general_details" data-section-key="general_details" data-section-label="General Details">
                                            <div id="slot-section-general_details" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                            <div className="so-card-header">
                                                <div className="so-section-badge">1</div>
                                                <span className="so-card-title"> {getDoctypeAlias('General')} Details </span>
                                            </div>
                                            <div className="so-two-col">
                                                <div className="so-fg" style={{ gap: '16px' }}>
                                                    <CustomFormField fieldname="series" label="Series" section="general_details" customization={purchaseReceiptCustom} showLabel={false}>
                                                        <div className="so-fg">
                                                            <label className="so-label">Series <span className="so-star">*</span></label>
                                                            <ClickToCopy text={form.series} disabled={form.status === "Submitted" || form.status === "Cancelled"}>
                                                                {id && form.series && !(Array.isArray(seriesOptions) ? seriesOptions : []).includes(form.series) ? (
                                                                    <input
                                                                        className="so-input"
                                                                        type="text"
                                                                        value={form.series}
                                                                        readOnly
                                                                        style={{ background: "#f1f5f9", cursor: "not-allowed", color: "#475569" }}
                                                                    />
                                                                ) : (
                                                                    <select
                                                                        className="so-select"
                                                                        value={form.series || ""}
                                                                        onChange={e => handleChange("series", e.target.value)}
                                                                        disabled={form.status === "Submitted" || form.status === "Cancelled"}
                                                                    >
                                                                        {(Array.isArray(seriesOptions) ? seriesOptions : []).map((opt, i) => (
                                                                            <option key={i} value={opt}>{opt}</option>
                                                                        ))}
                                                                    </select>
                                                                )}
                                                            </ClickToCopy>
                                                        </div>
                                                    </CustomFormField>
                                                    <CustomFormField fieldname="posting_date" label="Date" section="general_details" customization={purchaseReceiptCustom} showLabel={false}>
                                                        <div className="so-fg">
                                                            <label className="so-label">Date <span className="so-star">*</span></label>
                                                            <style>{`.hide-date-icon::-webkit-calendar-picker-indicator { display: none; }`}</style>
                                                            <ClickToCopy text={form.date} disabled={form.status === "Submitted" || form.status === "Cancelled"}>
                                                                <input
                                                                    type="date"
                                                                    className="so-input hide-date-icon"
                                                                    value={form.date}
                                                                    onChange={(e) => handleChange("date", e.target.value)}
                                                                    readOnly={!form.edit_posting_date_and_time}
                                                                    style={!form.edit_posting_date_and_time ? { background: "#f1f5f9", cursor: "not-allowed", color: "#475569" } : { cursor: "pointer" }}
                                                                    onClick={(e) => { if (form.edit_posting_date_and_time && e.target.showPicker) e.target.showPicker(); }}
                                                                />
                                                            </ClickToCopy>
                                                        </div>
                                                    </CustomFormField>

                                                    <CustomFormField fieldname="posting_time" label="Posting Time" section="general_details" customization={purchaseReceiptCustom} showLabel={false}>
                                                        <div className="so-fg">
                                                            <label className="so-label">Posting Time <span className="so-star">*</span></label>
                                                            <style>{`.hide-time-icon::-webkit-calendar-picker-indicator { display: none; }`}</style>
                                                            <input
                                                                type="time"
                                                                step="1"
                                                                className="so-input hide-time-icon"
                                                                value={form.posting_time || ""}
                                                                onChange={(e) => handleChange("posting_time", e.target.value)}
                                                                readOnly={!form.edit_posting_date_and_time}
                                                                style={!form.edit_posting_date_and_time ? { background: "#f1f5f9", cursor: "not-allowed", color: "#475569" } : { cursor: "pointer" }}
                                                                onClick={(e) => { if (form.edit_posting_date_and_time && e.target.showPicker) e.target.showPicker(); }}
                                                            />
                                                        </div>
                                                    </CustomFormField>

                                                    <div style={{ marginTop: "8px", display: "flex", flexDirection: "column", gap: "10px" }}>
                                                        <label style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer", fontSize: "13px", color: "#475569" }}>
                                                            <input
                                                                type="checkbox"
                                                                checked={form.edit_posting_date_and_time || false}
                                                                onChange={(e) => handleChange({ target: { name: "edit_posting_date_and_time", value: e.target.checked, type: "checkbox", checked: e.target.checked } })}
                                                                style={{ width: "16px", height: "16px", cursor: "pointer" }}
                                                            />
                                                            Edit Posting Date and Time
                                                        </label>
                                                    </div>

                                                </div>
                                                <div className="so-fg" style={{ gap: '16px' }}>
                                                    <CustomFormField fieldname="supplier" label="Supplier" section="general_details" customization={purchaseReceiptCustom} showLabel={false}>
                                                        <div className="so-fg">
                                                            <label className="so-label">Supplier <span className="so-star">*</span></label>
                                                            <ClickToCopy text={form.supplier} disabled={form.status === "Submitted" || form.status === "Cancelled"}>
                                                                <SearchableSelect
                                                                    options={suppliers.map(s => ({ value: s.supplier_name || s.name || s.id, label: s.supplier_name || s.name }))}
                                                                    value={form.supplier}
                                                                    onChange={(val) => handleChange("supplier", val)}
                                                                    placeholder="Select a supplier..."
                                                                    onCreateNew={() => navigate('/create-supplier', {
                                                                        state: {
                                                                            returnTo: location.pathname,
                                                                            preservedForm: form,
                                                                            preservedItems: items,
                                                                            preservedTaxes: taxes
                                                                        }
                                                                    })}
                                                                    createNewText="+ Create a new Supplier"
                                                                />
                                                            </ClickToCopy>
                                                        </div>
                                                    </CustomFormField>
                                                    <div style={{ marginTop: "16px", display: "flex", flexDirection: "column", gap: "10px" }}>
                                                        <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "14px", color: "#475569" }}>
                                                            <input type="checkbox" checked={form.apply_tax_withholding_amount} onChange={(e) => handleChange("apply_tax_withholding_amount", e.target.checked)} />
                                                            Apply Tax Withholding Amount
                                                        </label>
                                                        <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "14px", color: "#475569" }}>
                                                            <input type="checkbox" checked={form.is_subcontracted} onChange={(e) => handleChange("is_subcontracted", e.target.checked)} />
                                                            Is Subcontracted
                                                        </label>
                                                    </div>
                                                </div>
                                            </div>
                                            {renderCustomFieldsForSection("general_details")}
                                        </div>

                                        {/* 2. Accounting Dimensions */}
                                        <div className="so-card" data-section="accounting_and_links" data-section-key="accounting_and_links" data-section-label="Accounting & Links">
                                            <div id="slot-section-accounting_and_links" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                            <div className="so-card-header" style={{ cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center" }} onClick={() => setIsAccountingOpen(!isAccountingOpen)}>
                                                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                                    <div className="so-section-badge">2</div>
                                                    <span className="so-card-title">Accounting & Links</span>
                                                </div>
                                                {isAccountingOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                                            </div>
                                            {isAccountingOpen && (
                                                <div className="so-two-col" style={{ marginTop: "16px" }}>
                                                    <CustomFormField fieldname="cost_center" label="Cost Center" section="accounting_and_links" customization={purchaseReceiptCustom} showLabel={false}>
                                                        <div className="so-fg">
                                                            <label className="so-label">Cost Center <span className="so-star">*</span></label>
                                                            <SearchableSelect
                                                                value={form.cost_center}
                                                                onChange={(val) => handleChange("cost_center", val)}
                                                                options={costCenters.map(c => ({ value: c.cost_center_name || c.costCenterName || c.id, label: c.cost_center_name || c.costCenterName || c.id }))}
                                                                placeholder="Select Cost Center..."
                                                                onCreateNew={() => setShowCostCenterModal(true)}
                                                                createNewText="+ Create a new Cost Center"
                                                                isReadOnly={!isEditing}
                                                            />
                                                        </div>
                                                    </CustomFormField>
                                                    <CustomFormField fieldname="project" label="Project" section="accounting_and_links" customization={purchaseReceiptCustom} showLabel={false}>
                                                        <div className="so-fg">
                                                            <label className="so-label">Project</label>
                                                            <SearchableSelect
                                                                value={form.project}
                                                                onChange={(val) => handleChange("project", val)}
                                                                options={projects.map(p => ({ value: p.project_name || p.name || p.id, label: p.project_name || p.name }))}
                                                                placeholder="Select Project..."
                                                                onCreateNew={() => navigate("/create-project", {
                                                                    state: {
                                                                        returnTo: location.pathname,
                                                                        preservedForm: form,
                                                                        preservedItems: items,
                                                                        preservedTaxes: taxes
                                                                    }
                                                                })}
                                                                createNewText="+ Create a new Project"
                                                                isReadOnly={!isEditing}
                                                            />
                                                        </div>
                                                    </CustomFormField>
                                                </div>
                                            )}
                                            {renderCustomFieldsForSection("accounting_and_links")}
                                        </div>

                                        {/* 3. Currency and Price List */}
                                        <div className="so-card" data-section="currency_and_price_list" data-section-key="currency_and_price_list" data-section-label="Currency and Price List">
                                            <div id="slot-section-currency_and_price_list" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                            <div className="so-card-header" style={{ cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center" }} onClick={() => setIsCurrencyOpen(!isCurrencyOpen)}>
                                                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                                    <div className="so-section-badge">3</div>
                                                    <span className="so-card-title">Currency and Price List</span>
                                                </div>
                                                {isCurrencyOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                                            </div>
                                            {isCurrencyOpen && (
                                                <div className="so-two-col" style={{ marginTop: "16px" }}>
                                                    <CustomFormField fieldname="currency" label="Currency" section="currency_and_price_list" customization={purchaseReceiptCustom} showLabel={false}>
                                                        <div className="so-fg">
                                                            <label className="so-label">Currency</label>
                                                            <SearchableSelect
                                                                options={currencies.map(c => ({ value: c.name || c.currency_name || c.id, label: c.name || c.currency_name || c.id || JSON.stringify(c) }))}
                                                                value={form.currency}
                                                                onChange={(val) => handleChange("currency", val)}
                                                                placeholder="Select Currency..."
                                                            />
                                                        </div>
                                                    </CustomFormField>
                                                    {form.currency && companyCurrency && form.currency.trim().substring(0, 3) !== companyCurrency.trim().substring(0, 3) && (
                                                        <>
                                                            <CustomFormField fieldname="conversion_rate" label="Exchange Rate" section="currency_and_price_list" customization={purchaseReceiptCustom} showLabel={false}>
                                                                <div className="so-fg">
                                                                    <label className="so-label">Exchange Rate</label>
                                                                    <input
                                                                        type="number"
                                                                        className="so-input"
                                                                        name="exchange_rate"
                                                                        value={form.exchange_rate ?? ''}
                                                                        onChange={(e) => handleChange("exchange_rate", e.target.value)}
                                                                    />
                                                                    <div style={{ fontSize: '12px', color: '#6c757d', marginTop: '4px' }}>
                                                                        1 {form.currency || '[?]'} = {form.exchange_rate || 0} {companyCurrency || ''}
                                                                    </div>
                                                                </div>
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
                                                                    className="so-input"
                                                                    name="base_amount"
                                                                    value={form.base_amount ?? ''}
                                                                    onChange={(e) => handleChange("base_amount", e.target.value)}
                                                                />
                                                            </div>
                                                        </>
                                                    )}
                                                    <CustomFormField fieldname="buying_price_list" label="Price List" section="currency_and_price_list" customization={purchaseReceiptCustom} showLabel={false}>
                                                        <div className="so-fg">
                                                            <label className="so-label">Price List</label>
                                                            <SearchableSelect
                                                                value={form.price_list}
                                                                onChange={(val) => handleChange("price_list", val)}
                                                                options={priceLists.map(p => ({ value: p.name || p.price_list_name || p.id, label: p.name || p.price_list_name }))}
                                                                placeholder="Select Price List..."
                                                                onCreateNew={() => navigate("/price-lists/new", { state: { returnUrl: `/purchase-receipts/${id}` } })}
                                                                createNewText="+ Create a new Price List"
                                                            />
                                                        </div>
                                                    </CustomFormField>
                                                </div>
                                            )}
                                            {renderCustomFieldsForSection("currency_and_price_list")}
                                        </div>

                                        {/* 4. Items Table */}
                                        <div className="so-card" data-section="items" data-section-key="items" data-section-label="Items">
                                            <div id="slot-section-items" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                            <div className="so-card-header">
                                                <div className="so-section-badge">4</div>
                                                <span className="so-card-title">Items</span>
                                            </div>
                                            <div className="grid-layout-3-cols" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '24px', marginTop: '16px', marginBottom: '24px' }}>
                                                <div className="so-fg">
                                                    <label className="so-label">Scan Barcode</label>
                                                    <div style={{ position: 'relative' }}>
                                                        <input
                                                            type="text"
                                                            className="so-input"
                                                            value={form.scan_barcode || ""}
                                                            onChange={(e) => handleChange("scan_barcode", e.target.value)}
                                                            onKeyDown={handleBarcodeScan}
                                                            placeholder={isScanningBarcode ? "Scanning..." : "Scan barcode & press Enter..."}
                                                            disabled={isScanningBarcode}
                                                        />
                                                        <Barcode
                                                            onClick={handleBarcodeScan}
                                                            style={{ position: 'absolute', right: 12, top: 10, width: 16, height: 16, color: isScanningBarcode ? '#10b981' : '#94a3b8', cursor: 'pointer' }}
                                                            title="Scan barcode"
                                                        />
                                                    </div>
                                                </div>
                                                <div className="so-fg">
                                                    <label className="so-label">Accepted Warehouse</label>
                                                    <SearchableSelect
                                                        value={(() => {
                                                            const match = warehouses.find(w => w.id === (form.accepted_warehouse || form.set_target_warehouse) || w.warehouse_name === (form.accepted_warehouse || form.set_target_warehouse));
                                                            return match ? (match.warehouse_name || match.name || match.id) : (form.accepted_warehouse || form.set_target_warehouse || "");
                                                        })()}
                                                        onChange={(val) => {
                                                            handleChange("accepted_warehouse", val);
                                                            handleChange("set_target_warehouse", val);
                                                        }}
                                                        options={warehouses.map((wh) => ({ value: wh.warehouse_name || wh.name || wh.id, label: wh.warehouse_name || wh.name }))}
                                                        placeholder="Search Warehouse..."
                                                        isReadOnly={!isEditing}
                                                        onCreateNew={() => {
                                                            sessionStorage.setItem('warehouseModalIsOpen', 'true');
                                                            sessionStorage.setItem('warehouseCreationTarget', 'accepted_warehouse');
                                                            navigate("/warehouses", { state: { returnUrl: location.pathname } });
                                                        }}
                                                        createNewText="+ Create a new Warehouse"
                                                    />
                                                </div>
                                                <div className="so-fg">
                                                    <label className="so-label">Rejected Warehouse</label>
                                                    <SearchableSelect
                                                        value={(() => {
                                                            const match = warehouses.find(w => w.id === form.rejected_warehouse || w.warehouse_name === form.rejected_warehouse);
                                                            return match ? (match.warehouse_name || match.name || match.id) : (form.rejected_warehouse || "");
                                                        })()}
                                                        onChange={(val) => handleChange("rejected_warehouse", val)}
                                                        options={warehouses.map((wh) => ({ value: wh.warehouse_name || wh.name || wh.id, label: wh.warehouse_name || wh.name }))}
                                                        placeholder="Search Warehouse..."
                                                        isReadOnly={!isEditing}
                                                        onCreateNew={() => {
                                                            sessionStorage.setItem('warehouseModalIsOpen', 'true');
                                                            sessionStorage.setItem('warehouseCreationTarget', 'rejected_warehouse');
                                                            navigate("/warehouses", { state: { returnUrl: location.pathname } });
                                                        }}
                                                        createNewText="+ Create a new Warehouse"
                                                    />

                                                    <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "14px", color: "#475569", marginTop: "16px" }}>
                                                        <input type="checkbox" checked={form.is_subcontracted} onChange={(e) => handleChange("is_subcontracted", e.target.checked)} />
                                                        Is Subcontracted
                                                    </label>
                                                </div>
                                            </div>
                                            <ItemTable isReadOnly={form.status === "Submitted" || form.status === "Cancelled"} items={items} setItems={setItems} mode="purchase-receipt" />
                                            {renderCustomFieldsForSection("items")}
                                        </div>

                                        {/* 5. Taxes and Charges */}
                                        <div className="so-card" data-section="taxes_and_charges" data-section-key="taxes_and_charges" data-section-label="Taxes and Charges">
                                            <div id="slot-section-taxes_and_charges" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                            <div className="so-card-header">
                                                <div className="so-section-badge">5</div>
                                                <span className="so-card-title">Taxes and Charges</span>
                                            </div>
                                            <div className="so-two-col" style={{ marginBottom: "20px" }}>
                                                <div className="so-fg">
                                                    <label className="so-label">Tax Category</label>
                                                    <SearchableSelect
                                                        value={form.tax_category}
                                                        onChange={(val) => handleChange("tax_category", val)}
                                                        options={taxCategories.map(t => ({ value: t.title || t.name || t.tax_category_name || t.id, label: t.title || t.name || t.tax_category_name }))}
                                                        placeholder="Select Tax Category..."
                                                        onCreateNew={() => navigate("/create-tax-category", {
                                                            state: {
                                                                returnUrl: location.pathname,
                                                                preservedForm: form,
                                                                preservedItems: items,
                                                                preservedTaxes: taxes
                                                            }
                                                        })}
                                                        createNewText="+ Create a new Tax Category"
                                                        isReadOnly={!isEditing}
                                                    />
                                                </div>
                                                <div className="so-fg">
                                                    <label className="so-label">Shipping Rule</label>
                                                    <input type="text" className="so-input" value={form.shipping_rule} onChange={(e) => handleChange("shipping_rule", e.target.value)} />
                                                </div>
                                                <div className="so-fg">
                                                    <label className="so-label">Incoterm</label>
                                                    <input type="text" className="so-input" value={form.incoterm} onChange={(e) => handleChange("incoterm", e.target.value)} />
                                                </div>
                                            </div>
                                            <div className="so-fg" style={{ width: "50%", paddingRight: "10px", marginBottom: "20px" }}>
                                                <label className="so-label">Purchase Taxes and Charges Template <span style={{ color: 'red' }}>*</span></label>
                                                <SearchableSelect
                                                    value={form.purchase_taxes_and_charges_template}
                                                    onChange={(val) => {
                                                        handleChange("purchase_taxes_and_charges_template", val);
                                                        if (val) fetchAndApplyTaxTemplate(val, purchaseTaxesTemplates, setTaxes);
                                                    }}
                                                    options={purchaseTaxesTemplates.map(t => ({ value: t.title || t.name || t.id, label: t.title || t.name }))}
                                                    placeholder="Select Template..."
                                                    onCreateNew={() => navigate("/purchase-taxes-templates/new", {
                                                        state: {
                                                            returnUrl: location.pathname,
                                                            preservedForm: form,
                                                            preservedItems: items,
                                                            preservedTaxes: taxes
                                                        }
                                                    })}
                                                    createNewText="+ Create a new Template"
                                                    isReadOnly={!isEditing}
                                                />
                                            </div>
                                            <div>
                                                <PurchaseTaxTable
                                                    taxes={taxes}
                                                    setTaxes={setTaxes}
                                                    subtotal={form.total || 0}
                                                    totalQuantity={form.total_quantity || 0}
                                                    isReadOnly={!isEditing}
                                                />
                                            </div>
                                            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "16px" }}>
                                                <div className="so-fg" style={{ width: "50%", gap: "16px" }}>
                                                    <div className="so-fg">
                                                        <label className="so-label">Taxes and Charges Added ({currentCurrency})</label>
                                                        <input type="text" className="so-input" value={`${currentCurrency} ${(form.taxes_and_charges_added || 0).toFixed(2)}`} readOnly style={{ backgroundColor: "#f8fafc", textAlign: "right" }} />
                                                    </div>
                                                    <div className="so-fg">
                                                        <label className="so-label">Taxes and Charges Deducted ({currentCurrency})</label>
                                                        <input type="text" className="so-input" value={`${currentCurrency} ${(form.taxes_and_charges_deducted || 0).toFixed(2)}`} readOnly style={{ backgroundColor: "#f8fafc", textAlign: "right" }} />
                                                    </div>
                                                    <div className="so-fg">
                                                        <label className="so-label">Total Taxes and Charges ({currentCurrency})</label>
                                                        <input type="text" className="so-input" value={`${currentCurrency} ${(form.total_taxes_and_charges || 0).toFixed(2)}`} readOnly style={{ backgroundColor: "#f8fafc", textAlign: "right" }} />
                                                    </div>
                                                </div>
                                            </div>
                                            {renderCustomFieldsForSection("taxes_and_charges")}
                                        </div>

                                        {/* 6. Totals */}
                                        <div className="so-card" data-section="totals" data-section-key="totals" data-section-label="Totals">
                                            <div id="slot-section-totals" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                            <div className="so-card-header">
                                                <div className="so-section-badge">6</div>
                                                <span className="so-card-title">Totals</span>
                                            </div>
                                            <div style={{ display: "flex", justifyContent: "flex-end" }}>
                                                <div style={{ width: "50%", display: "flex", flexDirection: "column", gap: "16px" }}>
                                                    <div className="so-fg">
                                                        <label className="so-label">Grand Total ({currentCurrency})</label>
                                                        <input type="text" className="so-input" value={`${currentCurrency} ${form.grand_total.toFixed(2)}`} readOnly style={{ backgroundColor: "#f8fafc" }} />
                                                    </div>
                                                    <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "14px", color: "#475569" }}>
                                                        <input type="checkbox" checked={form.disable_rounded_total} onChange={(e) => handleChange("disable_rounded_total", e.target.checked)} />
                                                        Disable Rounded Total
                                                    </label>
                                                </div>
                                            </div>
                                            {renderCustomFieldsForSection("totals")}
                                        </div>

                                        {/* 7. Additional Discount */}
                                        <div className="so-card" data-section="additional_discount" data-section-key="additional_discount" data-section-label="Additional Discount">
                                            <div id="slot-section-additional_discount" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                            <div className="so-card-header" style={{ cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center" }} onClick={() => setIsAdditionalDiscountOpen(!isAdditionalDiscountOpen)}>
                                                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                                    <div className="so-section-badge">7</div>
                                                    <span className="so-card-title">Additional Discount</span>
                                                </div>
                                                {isAdditionalDiscountOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                                            </div>
                                            {isAdditionalDiscountOpen && (
                                                <div className="so-two-col" style={{ marginTop: "16px" }}>
                                                    <div className="so-fg">
                                                        <label className="so-label">Apply Additional Discount On</label>
                                                        <SearchableSelect
                                                            options={[{ value: 'Grand Total', label: 'Grand Total' }, { value: 'Net Total', label: 'Net Total' }]}
                                                            value={form.apply_additional_discount_on || 'Grand Total'}
                                                            onChange={(val) => handleChange("apply_additional_discount_on", val)}
                                                            placeholder="Apply on..."
                                                        />
                                                    </div>
                                                    <div className="so-fg" style={{ gap: '16px' }}>
                                                        <div className="so-fg">
                                                            <label className="so-label">Additional Discount Percentage</label>
                                                            <input type="number" className="so-input" value={form.additional_discount_percentage || ""} onChange={(e) => handleChange("additional_discount_percentage", e.target.value)} />
                                                        </div>
                                                        <div className="so-fg">
                                                            <label className="so-label">Additional Discount Amount ({currentCurrency})</label>
                                                            <input type="number" className="so-input" value={form.additional_discount_amount || ""} onChange={(e) => handleChange("additional_discount_amount", e.target.value)} />
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                            {renderCustomFieldsForSection("additional_discount")}
                                        </div>

                                        {/* Raw Materials Consumed */}
                                        <ConsumedItemsTable
                                            items={consumedItems}
                                            setItems={setConsumedItems}
                                            sectionNumber={8}
                                        />

                                        {getCustomSections().map(renderCustomSection)}
                                    </>
                                </div>

                                <div style={{ display: activeTab === "Address & Contact" ? "block" : "none" }}>
                                    <div className="so-card" data-section="address_and_contact" data-section-key="address_and_contact" data-section-label="Address & Contact">
                                        <div id="slot-section-address_and_contact" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                        <div className="so-card-header">
                                            <div className="so-section-badge">9</div>
                                            <span className="so-card-title">Address</span>
                                        </div>
                                        <div className="section-title-wrapper">
                                            <h3 className="section-title">Dynamic Mapped Office Locations</h3>
                                        </div>
                                        <GlobalAddressSection addresses={addresses} setAddresses={setAddresses} />
                                        {renderCustomFieldsForSection("address_and_contact")}
                                    </div>
                                </div>

                                <div style={{ display: activeTab === "Terms" ? "block" : "none" }}>
                                    <div className="so-card" data-section="terms" data-section-key="terms" data-section-label="Terms and Conditions">
                                        <div id="slot-section-terms" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                        <div className="so-card-header">
                                            <div className="so-section-badge">8</div>
                                            <span className="so-card-title">Terms</span>
                                        </div>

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

                                        <hr className="so-divider" />

                                        <TermsandCondition
                                            tcName={form.tc_name}
                                            onTcNameChange={(val) => handleChange('tc_name', val)}
                                            tcDetails={tcDetails}
                                            onTcDetailsChange={setTcDetails}
                                            termsList={termsList}
                                            isReadOnly={false}
                                        />
                                        {renderCustomFieldsForSection("terms")}
                                    </div>
                                </div>

                                <div style={{ display: activeTab === "More Info" ? "block" : "none" }}>
                                    <>
                                        <div className="so-card" data-section="more_info" data-section-key="more_info" data-section-label="More Info">
                                            <div id="slot-section-more_info" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                            <div className="so-card-header">
                                                <div className="so-section-badge">9</div>
                                                <span className="so-card-title">More Info</span>
                                            </div>

                                            {/* Status Section */}
                                            <div style={{ marginBottom: "24px" }}>
                                                <div style={{ display: "flex", alignItems: "center", cursor: "pointer", marginBottom: "16px" }} onClick={() => setIsOrderStatusOpen(!isOrderStatusOpen)}>
                                                    <h3 style={{ fontSize: "16px", fontWeight: "600", color: "#1e293b", margin: 0, flex: 1 }}>Status</h3>
                                                    {isOrderStatusOpen ? <ChevronUp size={20} color="#64748b" /> : <ChevronDown size={20} color="#64748b" />}
                                                </div>
                                                {isOrderStatusOpen && (
                                                    <div style={{ borderTop: "1px solid #e2e8f0", paddingTop: "16px" }}>
                                                        <div className="so-fg" style={{ maxWidth: "100%" }}>
                                                            <label className="so-label">Status <span style={{ color: "#ef4444" }}>*</span></label>
                                                            <input type="text" className="so-input" value={form.status} onChange={(e) => handleChange("status", e.target.value)} />
                                                        </div>
                                                    </div>
                                                )}
                                            </div>

                                            <hr className="so-divider" style={{ margin: "24px 0" }} />

                                            {/* VAT Details Section */}
                                            <div style={{ marginBottom: "24px" }}>
                                                <div style={{ display: "flex", alignItems: "center", cursor: "pointer", marginBottom: "16px" }} onClick={() => setIsVatDetailsOpen(!isVatDetailsOpen)}>
                                                    <h3 style={{ fontSize: "16px", fontWeight: "600", color: "#1e293b", margin: 0, flex: 1 }}> {getDoctypeAlias('VAT')} Details </h3>
                                                    {isVatDetailsOpen ? <ChevronUp size={20} color="#64748b" /> : <ChevronDown size={20} color="#64748b" />}
                                                </div>
                                                {isVatDetailsOpen && (
                                                    <div style={{ borderTop: "1px solid #e2e8f0", paddingTop: "16px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" }}>
                                                        <div>
                                                            <div className="so-fg" style={{ marginBottom: '16px' }}>
                                                                <label className="so-label">Permit Number</label>
                                                                <input type="text" className="so-input" value={form.permit_number} onChange={(e) => handleChange("permit_number", e.target.value)} disabled={form.status === "Submitted" || form.status === "Cancelled"} />
                                                            </div>
                                                            <div className="so-fg" style={{ marginBottom: '16px' }}>
                                                                <label className="so-label">Reverse Charge Applicable</label>
                                                                <select className="so-input" value={form.reverse_charge_applicable_vat1} onChange={(e) => handleChange("reverse_charge_applicable_vat1", e.target.value)} disabled={form.status === "Submitted" || form.status === "Cancelled"}>
                                                                    <option value="N">N</option>
                                                                    <option value="Y">Y</option>
                                                                </select>
                                                            </div>
                                                            <div className="so-fg" style={{ marginBottom: '16px' }}>
                                                                <label className="so-label">Recoverable Standard Rated Expenses (AED)</label>
                                                                <input type="text" className="so-input" value={form.recoverable_standard_rated_expenses} onChange={(e) => handleChange("recoverable_standard_rated_expenses", e.target.value)} disabled={form.status === "Submitted" || form.status === "Cancelled"} />
                                                            </div>
                                                            <div className="so-fg">
                                                                <label className="so-label">Reverse Charge Applicable</label>
                                                                <select className="so-input" value={form.reverse_charge_applicable_vat2} onChange={(e) => handleChange("reverse_charge_applicable_vat2", e.target.value)} disabled={form.status === "Submitted" || form.status === "Cancelled"}>
                                                                    <option value="N">N</option>
                                                                    <option value="Y">Y</option>
                                                                </select>
                                                            </div>
                                                        </div>
                                                        <div>
                                                            <div className="so-fg" style={{ marginBottom: '16px' }}>
                                                                <label className="so-label">Print Heading</label>
                                                                <input type="text" className="so-input" value={form.print_heading} onChange={(e) => handleChange("print_heading", e.target.value)} disabled={form.status === "Submitted" || form.status === "Cancelled"} />
                                                            </div>
                                                            <div className="so-fg">
                                                                <label className="so-label">Print Language</label>
                                                                <input type="text" className="so-input" value={form.print_language} onChange={(e) => handleChange("print_language", e.target.value)} disabled={form.status === "Submitted" || form.status === "Cancelled"} />
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>

                                            <hr className="so-divider" style={{ margin: "24px 0" }} />

                                            {/* Transporter Section */}
                                            <div style={{ marginBottom: "24px" }}>
                                                <div style={{ display: "flex", alignItems: "center", cursor: "pointer", marginBottom: "16px" }} onClick={() => setIsTransporterOpen(!isTransporterOpen)}>
                                                    <h3 style={{ fontSize: "16px", fontWeight: "600", color: "#1e293b", margin: 0, flex: 1 }}>Transporter</h3>
                                                    {isTransporterOpen ? <ChevronUp size={20} color="#64748b" /> : <ChevronDown size={20} color="#64748b" />}
                                                </div>
                                                {isTransporterOpen && (
                                                    <div className="so-two-col" style={{ borderTop: "1px solid #e2e8f0", paddingTop: "16px" }}>
                                                        <div className="so-fg" style={{ gap: "16px" }}>
                                                            <div className="so-fg">
                                                                <label className="so-label">Transporter Name</label>
                                                                <input type="text" className="so-input" value={form.transporter_name} onChange={(e) => handleChange("transporter_name", e.target.value)} />
                                                            </div>
                                                            <div className="so-fg">
                                                                <label className="so-label">Vehicle Date</label>
                                                                <input type="date" className="so-input" value={form.vehicle_date} onChange={(e) => handleChange("vehicle_date", e.target.value)} onClick={(e) => { try { e.target.showPicker(); } catch (err) { } }} />
                                                            </div>
                                                        </div>
                                                        <div className="so-fg" style={{ gap: "16px" }}>
                                                            <div className="so-fg">
                                                                <label className="so-label">Vehicle Number</label>
                                                                <input type="text" className="so-input" value={form.vehicle_number} onChange={(e) => handleChange("vehicle_number", e.target.value)} />
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>

                                            <hr className="so-divider" style={{ margin: "24px 0" }} />

                                            {/* Additional Info Section */}
                                            <div>
                                                <div style={{ display: "flex", alignItems: "center", cursor: "pointer", marginBottom: "16px" }} onClick={() => setIsAdditionalInfoOpen(!isAdditionalInfoOpen)}>
                                                    <h3 style={{ fontSize: "16px", fontWeight: "600", color: "#1e293b", margin: 0, flex: 1 }}>Additional Info</h3>
                                                    {isAdditionalInfoOpen ? <ChevronUp size={20} color="#64748b" /> : <ChevronDown size={20} color="#64748b" />}
                                                </div>
                                                {isAdditionalInfoOpen && (
                                                    <div className="so-two-col" style={{ borderTop: "1px solid #e2e8f0", paddingTop: "16px" }}>
                                                        <div className="so-fg">
                                                            <label className="so-label">Remarks</label>
                                                            <textarea className="so-input" style={{ minHeight: "80px", padding: "10px", resize: "vertical" }} value={form.remarks} onChange={(e) => handleChange("remarks", e.target.value)} placeholder="Add any remarks here..."></textarea>
                                                        </div>
                                                        <div className="so-fg">
                                                            <label className="so-label">Instructions</label>
                                                            <textarea className="so-input" style={{ minHeight: "80px", padding: "10px", resize: "vertical" }} value={form.instructions} onChange={(e) => handleChange("instructions", e.target.value)} placeholder="Add any instructions here..."></textarea>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                            {renderCustomFieldsForSection("more_info")}
                                        </div>
                                    </>
                                </div>
                            </fieldset>
                        </div>

                        <CustomizeFormModal
                            isOpen={showCustomizeModal}
                            onClose={() => setShowCustomizeModal(false)}
                            doctype="Purchase Receipt"
                            defaultSections={discoveredSections}
                            discoveredSections={discoveredSections}
                            onSave={() => {
                                if (typeof purchaseReceiptCustom?.refetchCustomFields === "function") {
                                    purchaseReceiptCustom.refetchCustomFields();
                                }
                            }}
                        />
                    </main>
                </div>

                {showSupplierModal && (
                    <div className="sub-modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setShowSupplierModal(false); }} style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.5)", zIndex: 9999, display: "flex", justifyContent: "center", alignItems: "center" }}>
                        <div data-no-close="true" onClick={e => e.stopPropagation()}>
                            <SupplierModal
                                isOpen={true}
                                onClose={() => setShowSupplierModal(false)}
                                onSuccess={(newSupplier) => {
                                    setSuppliers(prev => [...prev, newSupplier]);
                                    handleChange("supplier", newSupplier.supplier_name || newSupplier.name);
                                    setShowSupplierModal(false);
                                }}
                            />
                        </div>
                    </div>
                )}

                {showCostCenterModal && (
                    <CostCenterForm
                        isModal={true}
                        onClose={() => setShowCostCenterModal(false)}
                        onSuccess={(newCostCenter) => {
                            setShowCostCenterModal(false);
                            if (newCostCenter) {
                                const ccName = newCostCenter.cost_center_name || newCostCenter.id;
                                setCostCenters(prev => [...prev, newCostCenter]);
                                setForm(prev => ({ ...prev, cost_center: ccName }));
                            }
                        }}
                    />
                )}

            </div>
        </>
    );
};

export default DetailsPurchaseReceipt;



