import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { ChevronDown, ChevronUp, Settings, Plus, Barcode, MoreVertical } from "lucide-react";
import { scanBarcodeAndAddItem } from "../../utils/barcodeScanner";
import SearchableSelect from "../common/SearchableSelect";
import ItemTable from "../item/ItemTable";
import PurchaseTaxTable, { fetchAndApplyTaxTemplate } from "./PurchaseTaxTable";
import RecordSidebar from "../common/RecordSidebar";
import PaymentScheduleTable from "../payment/PaymentScheduleTable";
import TermsandCondition from "../Terms/TermsandCondition";
import SupplierModal from "../supplier/SupplierModal";
import CostCenterForm from '../CostCenter/CostCenterForm';
import { useCompanyCurrency } from "../../hooks/useCompanyCurrency";
import { FaDownload, FaEnvelope } from "react-icons/fa";
import ClickToCopy from '../common/ClickToCopy';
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


const DetailPurchaseOrder = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const companyCurrency = useCompanyCurrency();
  const [activeTab, setActiveTab] = useState("Details");
  const [isAccountingOpen, setIsAccountingOpen] = useState(true);
  const [isCurrencyOpen, setIsCurrencyOpen] = useState(false);

  const [isVatDetailsOpen, setIsVatDetailsOpen] = useState(false);
  const [isAutoRepeatOpen, setIsAutoRepeatOpen] = useState(false);
  const [isAdditionalInfoOpen, setIsAdditionalInfoOpen] = useState(false);
  const [isOrderStatusOpen, setIsOrderStatusOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(true);

  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [discoveredSections, setDiscoveredSections] = useState([]);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);

  const [form, setForm] = useState(() => {
    const saved = sessionStorage.getItem('poDetailFormData');
    const defaultForm = {
      series: "",
      date: new Date().toISOString().split("T")[0],
      supplier: "",
      required_by: "",
      apply_tax_withholding_amount: false,
      is_subcontracted: false,
      cost_center: "",
      project: "",
      scan_barcode: "",
      set_target_warehouse: "",
      total_quantity: 0,
      total: 0,
      tax_category: "",
      shipping_rule: "",
      incoterm: "",
      purchase_taxes_and_charges_template: "",
      total_taxes_and_charges: 0,
      grand_total: 0,
      net_total: 0,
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
      exchange_rate: 1, 
      base_currency: "", 
      base_amount: 0,
      custom_fields: {}
    };
    return saved ? JSON.parse(saved) : defaultForm;
  });

  const purchaseOrderCustom = useDocTypeCustomization("Purchase Order", {
    form,
    setForm,
    custom_fields: form?.custom_fields
  });
  const {
    getFieldProperty = (fn, def = {}) => ({ ...def }),
    isFieldHidden = () => false,
    isFieldRequired = () => false,
    isFieldReadOnly = () => false,
    getFieldOrder = (fn, def = 0) => def,
    isSectionHidden = () => false,
    getSectionProperty = (sec, def = {}) => ({ ...def }),
    getSectionOrder = (sec, def = 0) => def,
    validateForm: validatePOForm,
    refetchCustomFields
  } = purchaseOrderCustom || {};

  const handleOpenCustomize = () => {
    const formEl = document.getElementById('purchase-order-form');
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
    if (purchaseOrderCustom && typeof purchaseOrderCustom.getSectionCustomFields === 'function') {
      fields = purchaseOrderCustom.getSectionCustomFields(secKeyOrLabel);
    }
    if ((!fields || fields.length === 0) && purchaseOrderCustom?.customFields && purchaseOrderCustom.customFields.length > 0) {
      const targetNorm = String(secKeyOrLabel || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      fields = purchaseOrderCustom.customFields.filter(f => {
        const fSecNorm = String(f.section || '').toLowerCase().replace(/[^a-z0-9]/g, '');
        return fSecNorm === targetNorm || fSecNorm.includes(targetNorm) || targetNorm.includes(fSecNorm) ||
               (targetNorm.includes('detail') && (fSecNorm === '' || fSecNorm === 'default'));
      });
    }
    if (!fields || fields.length === 0) return null;
    return fields.map(f => {
      const fn = f.fieldname;
      if (purchaseOrderCustom?.isFieldHidden?.(fn)) return null;
      return (
        <CustomFormField
          key={fn}
          fieldname={fn}
          section={secKeyOrLabel}
          customization={purchaseOrderCustom}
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
    if (!purchaseOrderCustom?.sections || purchaseOrderCustom.sections.length === 0) return [];
    const STANDARD_KEYS = new Set([
      'general_details', 'accounting_dimensions', 'currency_pricelist',
      'items_section', 'taxes_charges', 'totals',
      'address', 'terms', 'more_info'
    ]);
    return purchaseOrderCustom.sections.filter(s => {
      const k = toSnake(s.key || s.id || s.label || '');
      return !STANDARD_KEYS.has(k);
    });
  };

  const renderCustomSection = (sec) => {
    if (!sec || sec.hidden || purchaseOrderCustom?.isSectionHidden?.(sec.key)) return null;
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
    const saved = sessionStorage.getItem('poDetailItemsData');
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
  const [taxes, setTaxes] = useState(() => {
    const saved = sessionStorage.getItem('poDetailTaxesData');
    return saved ? JSON.parse(saved) : [{ id: Date.now(), type: "", account_head: "", tax_rate: 0, amount: 0, total: 0 }];
  });

  const fetchExchangeRate = async (selectedCurrency) => {
    if (!companyCurrency) {
      alert("Company Currency is not set. Please set it in System Settings.");
      return;
    }
    let baseCompanyCurrency = companyCurrency.trim().substring(0, 3);
    
    let targetCode = selectedCurrency ? selectedCurrency.trim().substring(0, 3) : "";

    if (!targetCode || targetCode === baseCompanyCurrency) {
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
              payment_term: row.payment_term?.term_name || row.payment_term?.name || row.payment_term_id || row.payment_term?.id || "",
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
      defaultWarehouse: form.set_target_warehouse || "",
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

  const [isSidebarConnectionsOpen, setIsSidebarConnectionsOpen] = useState(false);
  const [purchaseInvoiceCount, setPurchaseInvoiceCount] = useState(0);
  const [purchaseReceiptCount, setPurchaseReceiptCount] = useState(0);

  const [addresses, setAddresses] = useState([]);
  const [addressSearchQuery, setAddressSearchQuery] = useState("");
  const [showAddressDropdown, setShowAddressDropdown] = useState(false);
  const [addressOptions, setAddressOptions] = useState([]);
  const [addressLoading, setAddressLoading] = useState(false);

  const [seriesOptions, setSeriesOptions] = useState([]);
  const [isSeriesDropdownOpen, setIsSeriesDropdownOpen] = useState(false);
  const [seriesSearchTerm, setSeriesSearchTerm] = useState("");
  const [isCreateDropdownOpen, setIsCreateDropdownOpen] = useState(false);

  const [suppliers, setSuppliers] = useState([]);
  const [showSupplierModal, setShowSupplierModal] = useState(false);

  const [paymentTermTemplates, setPaymentTermTemplates] = useState([]);
  const [paymentTermsList, setPaymentTermsList] = useState([]);
  const [termsList, setTermsList] = useState([]);
  const [tcDetails, setTcDetails] = useState("");
  const [payment_schedule, setPaymentSchedule] = useState(() => {
    const saved = sessionStorage.getItem('poDetailPaymentScheduleData');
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
    sessionStorage.setItem('poDetailFormData', JSON.stringify(form));
    sessionStorage.setItem('poDetailItemsData', JSON.stringify(items));
    sessionStorage.setItem('poDetailTaxesData', JSON.stringify(taxes));
    sessionStorage.setItem('poDetailPaymentScheduleData', JSON.stringify(payment_schedule));
  }, [form, items, taxes, payment_schedule]);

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
        setForm(prev => ({ ...prev, set_target_warehouse: newWarehouse }));
        sessionStorage.removeItem('newlyCreatedWarehouse');
      }
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  React.useEffect(() => {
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

    setForm(prev => ({
        ...prev,
        total_quantity: tQty,
        total: tSubtotal,
        net_total: tSubtotal,
        total_taxes_and_charges: tTaxes,
        grand_total: grandTotal,
        base_amount: Number((grandTotal * (Number(prev.exchange_rate) || 1)).toFixed(2))
      }));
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
          .then(data => setPaymentTermTemplates(Array.isArray(data) ? data : (data.data || [])));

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

        fetch(`${API_BASE_URL}/naming-series-setup/Purchase Order?t=${new Date().getTime()}`, { method: "GET", headers })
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
        const res = await fetch(`${API_BASE_URL}/purchase-orders/${id}`, {
          headers: { "Authorization": `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setForm({
            series: data.series || "",
            date: data.date || "",
            supplier: data.supplier || "",
            required_by: data.required_by || "",
            apply_tax_withholding_amount: data.apply_tax_withholding_amount || false,
            is_subcontracted: data.is_subcontracted || false,
            cost_center: data.cost_center || "",
            project: data.project || "",
            currency: data.currency || "",
            price_list: data.price_list || "",
            scan_barcode: data.scan_barcode || "",
            set_target_warehouse: data.set_target_warehouse || "",
            total_quantity: data.total_quantity || 0,
            total: data.total || 0,
            net_total: data.net_total || 0,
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
            setItems(data.items.map(item => ({ ...item, id: item.id || Date.now() + Math.random() })));
          }
          if (data.taxes && data.taxes.length > 0) {
            setTaxes(data.taxes.map(tax => ({ ...tax, id: tax.id || Date.now() + Math.random() })));
          }

          try {
            fetch(`${API_BASE_URL}/purchase-invoices/count-by-purchase-order/${data.series || id}`, { headers: { "Content-Type": "application/json", ...(token && { "Authorization": `Bearer ${token}` }) } })
              .then(res => res.json())
              .then(c => setPurchaseInvoiceCount(c.count || 0)).catch(() => setPurchaseInvoiceCount(0));

            fetch(`${API_BASE_URL}/purchase-receipts/count-by-purchase-order/${data.series || id}`, { headers: { "Content-Type": "application/json", ...(token && { "Authorization": `Bearer ${token}` }) } })
              .then(res => res.json())
              .then(c => setPurchaseReceiptCount(c.count || 0)).catch(() => setPurchaseReceiptCount(0));
          } catch (e) {
            console.error("Error fetching connections counts:", e);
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
        } else {
          console.error("Failed to fetch purchase order details");
        }
      } catch (err) {
        console.error("Error fetching purchase order details:", err);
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

  const handleAmendDocument = async () => {
    if (!window.confirm("Are you sure you want to amend this purchase order? It will revert to a draft.")) return;
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/purchase-orders/${id}/amend`, {
        method: "POST",
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok) {
        alert("Purchase order amended successfully.");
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

    if (typeof validatePOForm === 'function' && !validatePOForm()) return;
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
    if (!items || items.length === 0 || items.some(item => !item.item_code || !item.qty || Number(item.qty) <= 0)) {
      alert("Please ensure at least one item is added and every item has an Item Code and a valid Quantity.");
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
          amount: Number(i.amount) || 0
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
        addresses: addresses
      };

      const res = await fetch(`${API_BASE_URL}/purchase-orders/${id}`, {
        method: "PUT",
        headers,
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        sessionStorage.removeItem('poDetailFormData');
        sessionStorage.removeItem('poDetailItemsData');
        sessionStorage.removeItem('poDetailTaxesData');
        sessionStorage.removeItem('poDetailPaymentScheduleData');
        setIsEditing(false);
        const responseData = await res.json();

        let msg = "Purchase Order saved successfully!";
        if (newStatus === "Submitted") msg = "Purchase Order submitted successfully!";
        if (newStatus === "Cancelled") msg = "Purchase Order cancelled successfully!";
        if (newStatus === "Draft") msg = "Purchase Order amended successfully!";
        alert(msg);

        if (responseData.series && responseData.series !== id) {
          navigate(`/purchase-orders/${responseData.series}`);
        } else {
          setForm(prev => ({ ...prev, status: newStatus || prev.status, series: responseData.series || prev.series }));
        }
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
      console.error("Error updating purchase order:", err);
      alert("Error updating purchase order");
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
              Purchase Order {id ? `#${id}` : "Details"}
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
                style={{ width: '36px', height: '36px', borderRadius: '7px', background: '#ffffff', border: '1px solid #e2e8f0', color: '#64748b', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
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
                <PermissionGuard doctype="Purchase Order" action="write">
                  <button className="so-btn so-btn-secondary" onClick={() => handleSave()}>
                    Save
                  </button>
                </PermissionGuard>
                <PermissionGuard doctype="Purchase Order" action="submit">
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
                        onMouseDown={() => navigate(`/purchase-receipts/new?purchase_order_id=${form.series || id}`, { state: { sourceData: { ...form, items, taxes, payment_schedule, addresses } } })}
                      >
                        Purchase Receipt
                      </div>
                      <div
                        style={{ padding: "10px 16px", cursor: "pointer", borderRadius: "8px", fontSize: "14px", color: "#334155" }}
                        onMouseEnter={(e) => { e.currentTarget.style.background = "#f8fafc"; }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
                        onMouseDown={() => navigate(`/purchase-invoices/new?purchase_order_id=${form.series || id}`, { state: { sourceData: { ...form, items, taxes, payment_schedule, addresses } } })}
                      >
                        Purchase Invoice
                      </div>
                    </div>
                  )}
                </div>
                <PermissionGuard doctype="Purchase Order" action="cancel">
                  <button className="so-btn so-btn-secondary" onClick={() => handleSave("Cancelled")} style={{ color: "#ef4444", borderColor: "#fca5a5" }}>
                    Cancel Order
                  </button>
                </PermissionGuard>
              </div>
            )}
            {form.status === "Cancelled" && (
              <div style={{ display: "flex", gap: "10px" }}>
                <PermissionGuard doctype="Purchase Order" action="amend">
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
                <span className="so-avatar-name">{form.supplier || getDoctypeAlias('Purchase Order')}</span>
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
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 12px", borderRadius: "6px", cursor: "pointer", transition: "0.2s" }} className="so-sub-nav-link">
                      <span onClick={() => { navigate(`/purchase-invoices?purchase_order_id=${form.series || id}`); }} style={{ fontSize: "13px", color: "#475569", flex: 1, fontWeight: 500 }}>Purchase Invoice</span>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <span style={{ fontSize: "11px", fontWeight: 600, color: "#4361ee", background: "#e0e7ff", padding: "2px 6px", borderRadius: "10px" }}>{purchaseInvoiceCount}</span>
                        <button type="button" onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/purchase-invoices/new?purchase_order_id=${form.series || id}`, { state: { sourceData: { ...form, items, taxes, payment_schedule, addresses } } });
                        }} style={{ background: "none", border: "none", color: "#64748b", cursor: "pointer", display: "flex", alignItems: "center" }}><Plus size={14} /></button>
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 12px", borderRadius: "6px", cursor: "pointer", transition: "0.2s" }} className="so-sub-nav-link">
                      <span onClick={() => { navigate(`/purchase-receipts?purchase_order_id=${form.series || id}`); }} style={{ fontSize: "13px", color: "#475569", flex: 1, fontWeight: 500 }}>Purchase Receipt</span>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <span style={{ fontSize: "11px", fontWeight: 600, color: "#4361ee", background: "#e0e7ff", padding: "2px 6px", borderRadius: "10px" }}>{purchaseReceiptCount}</span>
                        <button type="button" onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/purchase-receipts/new?purchase_order_id=${form.series || id}`, { state: { sourceData: { ...form, items, taxes, payment_schedule, addresses } } });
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
                doctype="purchase-orders"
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

          <main className="so-main" id="purchase-order-form">
            <div className="so-main-container">
              <fieldset disabled={form.status === "Submitted" || form.status === "Cancelled"} style={{ border: 'none', padding: 0, margin: 0 }}>
                {/* ── DETAILS TAB ── */}
                <div style={{ display: activeTab === "Details" ? "block" : "none" }}>
                  {/* 1. General Details */}
                  {!isSectionHidden('general_details') && (
                    <div
                      className="so-card"
                      data-section="general_details"
                      data-section-key="general_details"
                      data-section-label="General Details"
                      data-section-columns="2"
                    >
                      <div id="slot-section-general_details" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                      <div className="so-card-header">
                        <div className="so-section-badge">1</div>
                        <span className="so-card-title">{getFieldProperty('general_details', { label: `${getDoctypeAlias('General')} Details` }).label || `${getDoctypeAlias('General')} Details`}</span>
                      </div>
                      <div className="so-two-col">
                        <div className="so-fg" style={{ gap: '16px' }}>
                          <CustomFormField fieldname="series" section="general_details" customization={purchaseOrderCustom} label="Series" required={true} defaultOrder={1} showLabel={false}>
                            {!isFieldHidden('series') && (
                              <div className="so-fg" style={{ order: getFieldOrder('series', 1) }}>
                                <label className="so-label">{getFieldProperty('series', { label: 'Series' }).label} <span className="so-star">*</span></label>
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
                                      disabled={form.status === "Submitted" || form.status === "Cancelled" || isFieldReadOnly('series')}
                                    >
                                      {(Array.isArray(seriesOptions) ? seriesOptions : []).map((opt, i) => (
                                        <option key={i} value={opt}>{opt}</option>
                                      ))}
                                    </select>
                                  )}
                                </ClickToCopy>
                              </div>
                            )}
                          </CustomFormField>

                          <CustomFormField fieldname="date" section="general_details" customization={purchaseOrderCustom} label="Date" required={true} defaultOrder={2} showLabel={false}>
                            {!isFieldHidden('date') && (
                              <div className="so-fg" style={{ order: getFieldOrder('date', 2) }}>
                                <label className="so-label">{getFieldProperty('date', { label: 'Date' }).label} <span className="so-star">*</span></label>
                                <ClickToCopy text={form.date} disabled={form.status === "Submitted" || form.status === "Cancelled"}>
                                  <input type="date" className="so-input" value={form.date} onChange={(e) => handleChange("date", e.target.value)} readOnly={isFieldReadOnly('date')} />
                                </ClickToCopy>
                              </div>
                            )}
                          </CustomFormField>

                          <CustomFormField fieldname="required_by" section="general_details" customization={purchaseOrderCustom} label="Required By" defaultOrder={3} showLabel={false}>
                            {!isFieldHidden('required_by') && (
                              <div className="so-fg" style={{ order: getFieldOrder('required_by', 3) }}>
                                <label className="so-label">{getFieldProperty('required_by', { label: 'Required By' }).label}{isFieldRequired('required_by') && <span className="so-star">*</span>}</label>
                                <input type="date" className="so-input" value={form.required_by} onChange={(e) => handleChange("required_by", e.target.value)} readOnly={isFieldReadOnly('required_by')} />
                              </div>
                            )}
                          </CustomFormField>
                        </div>

                        <div className="so-fg" style={{ gap: '16px' }}>
                          <CustomFormField fieldname="supplier" section="general_details" customization={purchaseOrderCustom} label="Supplier" required={true} defaultOrder={4} showLabel={false}>
                            {!isFieldHidden('supplier') && (
                              <div className="so-fg" style={{ order: getFieldOrder('supplier', 4) }}>
                                <label className="so-label">{getFieldProperty('supplier', { label: 'Supplier' }).label} <span className="so-star">*</span></label>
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
                                    isReadOnly={isFieldReadOnly('supplier')}
                                  />
                                </ClickToCopy>
                              </div>
                            )}
                          </CustomFormField>

                          <div style={{ marginTop: "16px", display: "flex", flexDirection: "column", gap: "10px" }}>
                            <CustomFormField fieldname="apply_tax_withholding_amount" section="general_details" customization={purchaseOrderCustom} label="Apply Tax Withholding Amount" defaultOrder={5} showLabel={false}>
                              {!isFieldHidden('apply_tax_withholding_amount') && (
                                <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "14px", color: "#475569", order: getFieldOrder('apply_tax_withholding_amount', 5) }}>
                                  <input type="checkbox" checked={form.apply_tax_withholding_amount} onChange={(e) => handleChange("apply_tax_withholding_amount", e.target.checked)} disabled={isFieldReadOnly('apply_tax_withholding_amount')} />
                                  {getFieldProperty('apply_tax_withholding_amount', { label: 'Apply Tax Withholding Amount' }).label}
                                </label>
                              )}
                            </CustomFormField>

                            <CustomFormField fieldname="is_subcontracted" section="general_details" customization={purchaseOrderCustom} label="Is Subcontracted" defaultOrder={6} showLabel={false}>
                              {!isFieldHidden('is_subcontracted') && (
                                <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "14px", color: "#475569", order: getFieldOrder('is_subcontracted', 6) }}>
                                  <input type="checkbox" checked={form.is_subcontracted} onChange={(e) => handleChange("is_subcontracted", e.target.checked)} disabled={isFieldReadOnly('is_subcontracted')} />
                                  {getFieldProperty('is_subcontracted', { label: 'Is Subcontracted' }).label}
                                </label>
                              )}
                            </CustomFormField>
                          </div>
                        </div>
                      </div>
                      {renderCustomFieldsForSection("general_details")}
                    </div>
                  )}

                  {/* 2. Accounting Dimensions */}
                  {!isSectionHidden('accounting_dimensions') && (
                    <div
                      className="so-card"
                      data-section="accounting_dimensions"
                      data-section-key="accounting_dimensions"
                      data-section-label="Accounting Dimensions"
                      data-section-columns="2"
                    >
                      <div id="slot-section-accounting_dimensions" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                      <div className="so-card-header" style={{ cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center" }} onClick={() => setIsAccountingOpen(!isAccountingOpen)}>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                          <div className="so-section-badge">2</div>
                          <span className="so-card-title">{getFieldProperty('accounting_dimensions', { label: 'Accounting Dimensions' }).label || 'Accounting Dimensions'}</span>
                        </div>
                        {isAccountingOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                      </div>
                      {isAccountingOpen && (
                        <div className="so-two-col" style={{ marginTop: "16px" }}>
                          <CustomFormField fieldname="cost_center" section="accounting_dimensions" customization={purchaseOrderCustom} label="Cost Center" required={true} defaultOrder={1} showLabel={false}>
                            {!isFieldHidden('cost_center') && (
                              <div className="so-fg" style={{ order: getFieldOrder('cost_center', 1) }}>
                                <label className="so-label">{getFieldProperty('cost_center', { label: 'Cost Center' }).label} <span className="so-star">*</span></label>
                                <SearchableSelect
                                  value={form.cost_center}
                                  onChange={(val) => handleChange("cost_center", val)}
                                  options={costCenters.map(c => ({ value: c.cost_center_name || c.costCenterName || c.id, label: c.cost_center_name || c.costCenterName || c.id }))}
                                  placeholder="Select Cost Center..."
                                  onCreateNew={() => setShowCostCenterModal(true)}
                                  createNewText="+ Create a new Cost Center"
                                  isReadOnly={!isEditing || isFieldReadOnly('cost_center')}
                                />
                              </div>
                            )}
                          </CustomFormField>

                          <CustomFormField fieldname="project" section="accounting_dimensions" customization={purchaseOrderCustom} label="Project" defaultOrder={2} showLabel={false}>
                            {!isFieldHidden('project') && (
                              <div className="so-fg" style={{ order: getFieldOrder('project', 2) }}>
                                <label className="so-label">{getFieldProperty('project', { label: 'Project' }).label}{isFieldRequired('project') && <span className="so-star">*</span>}</label>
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
                                  isReadOnly={!isEditing || isFieldReadOnly('project')}
                                />
                              </div>
                            )}
                          </CustomFormField>

                          {renderCustomFieldsForSection("accounting_dimensions")}
                        </div>
                      )}
                    </div>
                  )}

                  {/* 3. Currency and Price List */}
                  {!isSectionHidden('currency_pricelist') && (
                    <div
                      className="so-card"
                      data-section="currency_pricelist"
                      data-section-key="currency_pricelist"
                      data-section-label="Currency and Price List"
                      data-section-columns="2"
                    >
                      <div id="slot-section-currency_pricelist" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                      <div className="so-card-header" style={{ cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center" }} onClick={() => setIsCurrencyOpen(!isCurrencyOpen)}>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                          <div className="so-section-badge">3</div>
                          <span className="so-card-title">{getFieldProperty('currency_pricelist', { label: 'Currency and Price List' }).label || 'Currency and Price List'}</span>
                        </div>
                        {isCurrencyOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                      </div>
                      {isCurrencyOpen && (
                        <div className="so-two-col" style={{ marginTop: "16px" }}>
                          <CustomFormField fieldname="currency" section="currency_pricelist" customization={purchaseOrderCustom} label="Currency" required={true} defaultOrder={1} showLabel={false}>
                            {!isFieldHidden('currency') && (
                              <div className="so-fg" style={{ order: getFieldOrder('currency', 1) }}>
                                <label className="so-label">{getFieldProperty('currency', { label: 'Currency' }).label} <span className="so-star">*</span></label>
                                <SearchableSelect
                                  value={form.currency}
                                  onChange={(val) => {
                                    if (val === "CREATE_NEW") {
                                      navigate("/create-currency");
                                    } else {
                                      handleChange("currency", val);
                                    }
                                  }}
                                  options={currencies.map((item) => ({
                                    value: item.name || item.currency_name || item.id,
                                    label: item.name || item.currency_name
                                  }))}
                                  placeholder="Select Currency..."
                                  isReadOnly={isFieldReadOnly('currency')}
                                />
                              </div>
                            )}
                          </CustomFormField>
                          
                          {form.currency && companyCurrency && form.currency.trim().substring(0, 3) !== companyCurrency.trim().substring(0, 3) && (
                            <>
                              <CustomFormField fieldname="exchange_rate" section="currency_pricelist" customization={purchaseOrderCustom} label="Exchange Rate" defaultOrder={2} showLabel={false}>
                                {!isFieldHidden('exchange_rate') && (
                                  <div className="so-fg" style={{ order: getFieldOrder('exchange_rate', 2) }}>
                                    <label className="so-label">{getFieldProperty('exchange_rate', { label: 'Exchange Rate' }).label}</label>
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
                              
                              <CustomFormField fieldname="base_currency" section="currency_pricelist" customization={purchaseOrderCustom} label="Base Currency" defaultOrder={3} showLabel={false}>
                                {!isFieldHidden('base_currency') && (
                                  <div className="so-fg" style={{ order: getFieldOrder('base_currency', 3) }}>
                                    <label className="so-label">{getFieldProperty('base_currency', { label: 'Base Currency' }).label}</label>
                                    <input
                                      type="text"
                                      className="so-input bg-gray-50"
                                      name="base_currency"
                                      value={form.base_currency || ''}
                                      readOnly
                                    />
                                  </div>
                                )}
                              </CustomFormField>
                              
                              <CustomFormField fieldname="base_amount" section="currency_pricelist" customization={purchaseOrderCustom} label="Base Amount" defaultOrder={4} showLabel={false}>
                                {!isFieldHidden('base_amount') && (
                                  <div className="so-fg" style={{ order: getFieldOrder('base_amount', 4) }}>
                                    <label className="so-label">{getFieldProperty('base_amount', { label: 'Base Amount' }).label}</label>
                                    <input
                                      type="number"
                                      className="so-input"
                                      name="base_amount"
                                      value={form.base_amount ?? ''}
                                      onChange={(e) => handleChange("base_amount", e.target.value)}
                                      readOnly
                                    />
                                  </div>
                                )}
                              </CustomFormField>
                            </>
                          )}

                          <CustomFormField fieldname="price_list" section="currency_pricelist" customization={purchaseOrderCustom} label="Price List" defaultOrder={5} showLabel={false}>
                            {!isFieldHidden('price_list') && (
                              <div className="so-fg" style={{ order: getFieldOrder('price_list', 5) }}>
                                <label className="so-label">{getFieldProperty('price_list', { label: 'Price List' }).label}</label>
                                <SearchableSelect
                                  value={form.price_list}
                                  onChange={(val) => handleChange("price_list", val)}
                                  options={priceLists.map(p => ({ value: p.name || p.price_list_name || p.id, label: p.name || p.price_list_name }))}
                                  placeholder="Select Price List..."
                                  onCreateNew={() => navigate("/price-lists/new", { state: { returnUrl: `/purchase-orders/${id}` } })}
                                  createNewText="+ Create a new Price List"
                                  isReadOnly={isFieldReadOnly('price_list')}
                                />
                              </div>
                            )}
                          </CustomFormField>

                          {renderCustomFieldsForSection("currency_pricelist")}
                        </div>
                      )}
                    </div>
                  )}

                  {/* 4. Items Table */}
                  {!isSectionHidden('items_section') && (
                    <div
                      className="so-card"
                      data-section="items_section"
                      data-section-key="items_section"
                      data-section-label="Items"
                      data-section-columns="1"
                    >
                      <div id="slot-section-items_section" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                      <div className="so-card-header">
                        <div className="so-section-badge">4</div>
                        <span className="so-card-title">{getFieldProperty('items_section', { label: 'Items' }).label || 'Items'}</span>
                      </div>
                      <div className="so-two-col" style={{ marginTop: "16px", marginBottom: "24px" }}>
                        <CustomFormField fieldname="scan_barcode" section="items_section" customization={purchaseOrderCustom} label="Scan Barcode" defaultOrder={1} showLabel={false}>
                          {!isFieldHidden('scan_barcode') && (
                            <div className="so-fg" style={{ order: getFieldOrder('scan_barcode', 1) }}>
                              <label className="so-label">{getFieldProperty('scan_barcode', { label: 'Scan Barcode' }).label}</label>
                              <div style={{ position: 'relative' }}>
                                <input
                                  type="text"
                                  className="so-input"
                                  value={form.scan_barcode || ""}
                                  onChange={(e) => handleChange("scan_barcode", e.target.value)}
                                  onKeyDown={handleBarcodeScan}
                                  placeholder={isScanningBarcode ? "Scanning..." : "Scan barcode & press Enter..."}
                                  disabled={!isEditing || isScanningBarcode || isFieldReadOnly('scan_barcode')}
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

                        <CustomFormField fieldname="set_target_warehouse" section="items_section" customization={purchaseOrderCustom} label="Set Target Warehouse" defaultOrder={2} showLabel={false}>
                          {!isFieldHidden('set_target_warehouse') && (
                            <div className="so-fg" style={{ order: getFieldOrder('set_target_warehouse', 2) }}>
                              <label className="so-label">{getFieldProperty('set_target_warehouse', { label: 'Set Target Warehouse' }).label}</label>
                              <SearchableSelect
                                value={form.set_target_warehouse || ""}
                                onChange={(val) => handleChange("set_target_warehouse", val)}
                                options={warehouses.map((wh) => ({ value: wh.warehouse_name || wh.name || wh.id, label: wh.warehouse_name || wh.name }))}
                                placeholder="Search Warehouse..."
                                isReadOnly={!isEditing || isFieldReadOnly('set_target_warehouse')}
                                onCreateNew={() => {
                                  sessionStorage.setItem('warehouseModalIsOpen', 'true');
                                  navigate("/warehouses", { state: { returnUrl: location.pathname } });
                                }}
                                createNewText="+ Create a new Warehouse"
                              />
                            </div>
                          )}
                        </CustomFormField>
                      </div>

                      <CustomFormField fieldname="items" section="items_section" customization={purchaseOrderCustom} label="Item Details" required={true} defaultOrder={3} showLabel={false}>
                        {!isFieldHidden('items') && (
                          <div style={{ order: getFieldOrder('items', 3), width: '100%' }}>
                            <ItemTable isReadOnly={form.status === "Submitted" || form.status === "Cancelled" || isFieldReadOnly('items')} items={items} setItems={setItems} currency={form.currency || ""} />
                          </div>
                        )}
                      </CustomFormField>

                      {renderCustomFieldsForSection("items_section")}
                    </div>
                  )}

                  {/* 5. Taxes and Charges */}
                  {!isSectionHidden('taxes_charges') && (
                    <div
                      className="so-card"
                      data-section="taxes_charges"
                      data-section-key="taxes_charges"
                      data-section-label="Taxes and Charges"
                      data-section-columns="2"
                    >
                      <div id="slot-section-taxes_charges" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                      <div className="so-card-header">
                        <div className="so-section-badge">5</div>
                        <span className="so-card-title">{getFieldProperty('taxes_charges', { label: 'Taxes and Charges' }).label || 'Taxes and Charges'}</span>
                      </div>
                      <div className="so-two-col" style={{ marginBottom: "20px" }}>
                        <CustomFormField fieldname="tax_category" section="taxes_charges" customization={purchaseOrderCustom} label="Tax Category" defaultOrder={1} showLabel={false}>
                          {!isFieldHidden('tax_category') && (
                            <div className="so-fg" style={{ order: getFieldOrder('tax_category', 1) }}>
                              <label className="so-label">{getFieldProperty('tax_category', { label: 'Tax Category' }).label}</label>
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
                                isReadOnly={!isEditing || isFieldReadOnly('tax_category')}
                              />
                            </div>
                          )}
                        </CustomFormField>

                        <CustomFormField fieldname="shipping_rule" section="taxes_charges" customization={purchaseOrderCustom} label="Shipping Rule" defaultOrder={2} showLabel={false}>
                          {!isFieldHidden('shipping_rule') && (
                            <div className="so-fg" style={{ order: getFieldOrder('shipping_rule', 2) }}>
                              <label className="so-label">{getFieldProperty('shipping_rule', { label: 'Shipping Rule' }).label}</label>
                              <input type="text" className="so-input" value={form.shipping_rule} onChange={(e) => handleChange("shipping_rule", e.target.value)} readOnly={isFieldReadOnly('shipping_rule')} />
                            </div>
                          )}
                        </CustomFormField>

                        <CustomFormField fieldname="incoterm" section="taxes_charges" customization={purchaseOrderCustom} label="Incoterm" defaultOrder={3} showLabel={false}>
                          {!isFieldHidden('incoterm') && (
                            <div className="so-fg" style={{ order: getFieldOrder('incoterm', 3) }}>
                              <label className="so-label">{getFieldProperty('incoterm', { label: 'Incoterm' }).label}</label>
                              <input type="text" className="so-input" value={form.incoterm} onChange={(e) => handleChange("incoterm", e.target.value)} readOnly={isFieldReadOnly('incoterm')} />
                            </div>
                          )}
                        </CustomFormField>
                      </div>

                      <div className="so-fg" style={{ width: "50%", paddingRight: "10px", marginBottom: "20px" }}>
                        <CustomFormField fieldname="purchase_taxes_and_charges_template" section="taxes_charges" customization={purchaseOrderCustom} label="Purchase Taxes and Charges Template" required={true} defaultOrder={4} showLabel={false}>
                          {!isFieldHidden('purchase_taxes_and_charges_template') && (
                            <div style={{ order: getFieldOrder('purchase_taxes_and_charges_template', 4) }}>
                              <label className="so-label">{getFieldProperty('purchase_taxes_and_charges_template', { label: 'Purchase Taxes and Charges Template' }).label} <span style={{ color: 'red' }}>*</span></label>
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
                                isReadOnly={!isEditing || isFieldReadOnly('purchase_taxes_and_charges_template')}
                              />
                            </div>
                          )}
                        </CustomFormField>
                      </div>

                      <CustomFormField fieldname="taxes" section="taxes_charges" customization={purchaseOrderCustom} label="Purchase Taxes and Charges Table" defaultOrder={5} showLabel={false}>
                        {!isFieldHidden('taxes') && (
                          <div style={{ order: getFieldOrder('taxes', 5), width: '100%' }}>
                            <PurchaseTaxTable
                              taxes={taxes}
                              setTaxes={setTaxes}
                              subtotal={form.total || 0}
                              totalQuantity={form.total_quantity || 0}
                              isReadOnly={!isEditing || isFieldReadOnly('taxes')}
                            />
                          </div>
                        )}
                      </CustomFormField>

                      <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "16px" }}>
                        <div className="so-fg" style={{ width: "50%" }}>
                          <label className="so-label">Total Taxes and Charges ({(form?.currency || companyCurrency || '')})</label>
                          <input type="text" className="so-input" value={`${(form?.currency || companyCurrency || '')} ${(form.total_taxes_and_charges || 0).toFixed(2)}`} readOnly style={{ backgroundColor: "#f8fafc" }} />
                        </div>
                      </div>

                      {renderCustomFieldsForSection("taxes_charges")}
                    </div>
                  )}

                  {/* 6. Totals */}
                  {!isSectionHidden('totals') && (
                    <div
                      className="so-card"
                      data-section="totals"
                      data-section-key="totals"
                      data-section-label="Totals"
                      data-section-columns="2"
                    >
                      <div id="slot-section-totals" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                      <div className="so-card-header">
                        <div className="so-section-badge">6</div>
                        <span className="so-card-title">{getFieldProperty('totals', { label: 'Totals' }).label || 'Totals'}</span>
                      </div>
                      <div style={{ display: "flex", justifyContent: "flex-end" }}>
                        <div style={{ width: "50%", display: "flex", flexDirection: "column", gap: "16px" }}>
                          <CustomFormField fieldname="grand_total" section="totals" customization={purchaseOrderCustom} label="Grand Total" required={true} defaultOrder={1} showLabel={false}>
                            {!isFieldHidden('grand_total') && (
                              <div className="so-fg" style={{ order: getFieldOrder('grand_total', 1) }}>
                                <label className="so-label">{getFieldProperty('grand_total', { label: `Grand Total (${form?.currency || companyCurrency || ''})` }).label} <span className="so-star">*</span></label>
                                <input type="text" className="so-input" value={`${(form?.currency || companyCurrency || '')} ${(form.grand_total || 0).toFixed(2)}`} readOnly style={{ backgroundColor: "#f8fafc" }} />
                              </div>
                            )}
                          </CustomFormField>

                          <CustomFormField fieldname="disable_rounded_total" section="totals" customization={purchaseOrderCustom} label="Disable Rounded Total" defaultOrder={2} showLabel={false}>
                            {!isFieldHidden('disable_rounded_total') && (
                              <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "14px", color: "#475569", order: getFieldOrder('disable_rounded_total', 2) }}>
                                <input type="checkbox" checked={form.disable_rounded_total} onChange={(e) => handleChange("disable_rounded_total", e.target.checked)} disabled={isFieldReadOnly('disable_rounded_total')} />
                                {getFieldProperty('disable_rounded_total', { label: 'Disable Rounded Total' }).label}
                              </label>
                            )}
                          </CustomFormField>

                          <CustomFormField fieldname="advance_paid" section="totals" customization={purchaseOrderCustom} label="Advance Paid" defaultOrder={3} showLabel={false}>
                            {!isFieldHidden('advance_paid') && (
                              <div className="so-fg" style={{ order: getFieldOrder('advance_paid', 3) }}>
                                <label className="so-label">{getFieldProperty('advance_paid', { label: 'Advance Paid' }).label}</label>
                                <input type="text" className="so-input" value={`${(form?.currency || companyCurrency || '')} ${(form.advance_paid || 0).toFixed(2)}`} readOnly style={{ backgroundColor: "#f8fafc" }} />
                              </div>
                            )}
                          </CustomFormField>

                          {renderCustomFieldsForSection("totals")}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Render any Custom Sections */}
                  {getCustomSections().map(renderCustomSection)}
                </div>

                {/* ── ADDRESS & CONTACT TAB ── */}
                <div style={{ display: activeTab === "Address & Contact" ? "block" : "none" }}>
                  {!isSectionHidden('address') && (
                    <div
                      className="so-card"
                      data-section="address"
                      data-section-key="address"
                      data-section-label="Address"
                      data-section-columns="1"
                    >
                      <div id="slot-section-address" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                      <div className="so-card-header">
                        <div className="so-section-badge">7</div>
                        <span className="so-card-title">{getFieldProperty('address', { label: 'Address' }).label || 'Address'}</span>
                      </div>
                      <div className="section-title-wrapper">
                        <h3 className="section-title">Dynamic Mapped Office Locations</h3>
                      </div>
                      <CustomFormField fieldname="addresses" section="address" customization={purchaseOrderCustom} label="Select Address (Billing/Shipping)" defaultOrder={1} showLabel={false}>
                        {!isFieldHidden('addresses') && (
                          <div style={{ order: getFieldOrder('addresses', 1), width: '100%' }}>
                            <GlobalAddressSection addresses={addresses} setAddresses={setAddresses} />
                          </div>
                        )}
                      </CustomFormField>
                      {renderCustomFieldsForSection("address")}
                    </div>
                  )}
                </div>

                {/* ── TERMS TAB ── */}
                <div style={{ display: activeTab === "Terms" ? "block" : "none" }}>
                  {!isSectionHidden('terms') && (
                    <div
                      className="so-card"
                      data-section="terms"
                      data-section-key="terms"
                      data-section-label="Terms"
                      data-section-columns="1"
                    >
                      <div id="slot-section-terms" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                      <div className="so-card-header">
                        <div className="so-section-badge">8</div>
                        <span className="so-card-title">{getFieldProperty('terms', { label: 'Terms' }).label || 'Terms'}</span>
                      </div>

                      <div style={{ marginBottom: 28 }}>
                        <p style={{ fontFamily: "'Sora', sans-serif", fontSize: 14, fontWeight: 700, color: "#1e293b", marginBottom: 16 }}>Payment Terms</p>

                        <CustomFormField fieldname="payment_terms" section="terms" customization={purchaseOrderCustom} label="Payment Terms Template" defaultOrder={1} showLabel={false}>
                          {!isFieldHidden('payment_terms') && (
                            <div className="so-fg" style={{ maxWidth: 380, marginBottom: 20, order: getFieldOrder('payment_terms', 1) }}>
                              <label className="so-label" style={{ textTransform: "none", fontSize: 12, color: "#64748b", fontWeight: 500, marginBottom: 6, display: "block" }}>
                                {getFieldProperty('payment_terms', { label: 'Payment Terms Template' }).label}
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
                          )}
                        </CustomFormField>

                        <CustomFormField fieldname="payment_schedule" section="terms" customization={purchaseOrderCustom} label="Payment Schedule Table" defaultOrder={2} showLabel={false}>
                          {!isFieldHidden('payment_schedule') && (
                            <div style={{ order: getFieldOrder('payment_schedule', 2), width: '100%' }}>
                              <PaymentScheduleTable
                                payment_schedule={payment_schedule}
                                setPaymentSchedule={setPaymentSchedule}
                                paymentTermsList={paymentTermsList}
                                isReadOnly={false}
                              />
                            </div>
                          )}
                        </CustomFormField>
                      </div>

                      <hr className="so-divider" />

                      <CustomFormField fieldname="tc_name" section="terms" customization={purchaseOrderCustom} label="Terms and Conditions Template" defaultOrder={3} showLabel={false}>
                        {!isFieldHidden('tc_name') && (
                          <div style={{ order: getFieldOrder('tc_name', 3), width: '100%' }}>
                            <TermsandCondition
                              tcName={form.tc_name}
                              onTcNameChange={(val) => handleChange('tc_name', val)}
                              tcDetails={tcDetails}
                              onTcDetailsChange={setTcDetails}
                              termsList={termsList}
                              isReadOnly={false}
                            />
                          </div>
                        )}
                      </CustomFormField>

                      {renderCustomFieldsForSection("terms")}
                    </div>
                  )}
                </div>

                {/* ── MORE INFO TAB ── */}
                <div style={{ display: activeTab === "More Info" ? "block" : "none" }}>
                  {!isSectionHidden('more_info') && (
                    <div
                      className="so-card"
                      data-section="more_info"
                      data-section-key="more_info"
                      data-section-label="More Info"
                      data-section-columns="2"
                    >
                      <div id="slot-section-more_info" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                      <div className="so-card-header">
                        <div className="so-section-badge">9</div>
                        <span className="so-card-title">{getFieldProperty('more_info', { label: 'More Info' }).label || 'More Info'}</span>
                      </div>

                      {/* Order Status Section */}
                      <div style={{ marginBottom: "24px" }}>
                        <div style={{ display: "flex", alignItems: "center", cursor: "pointer", marginBottom: "16px" }} onClick={() => setIsOrderStatusOpen(!isOrderStatusOpen)}>
                          <h3 style={{ fontSize: "16px", fontWeight: "600", color: "#1e293b", margin: 0, flex: 1 }}>Order Status</h3>
                          {isOrderStatusOpen ? <ChevronUp size={20} color="#64748b" /> : <ChevronDown size={20} color="#64748b" />}
                        </div>
                        {isOrderStatusOpen && (
                          <div style={{ borderTop: "1px solid #e2e8f0", paddingTop: "16px" }}>
                            <CustomFormField fieldname="status" section="more_info" customization={purchaseOrderCustom} label="Status" required={true} defaultOrder={1} showLabel={false}>
                              {!isFieldHidden('status') && (
                                <div className="so-fg" style={{ maxWidth: "100%", order: getFieldOrder('status', 1) }}>
                                  <label className="so-label">{getFieldProperty('status', { label: 'Status' }).label} <span style={{ color: "#ef4444" }}>*</span></label>
                                  <input type="text" className="so-input" value={form.status} onChange={(e) => handleChange("status", e.target.value)} readOnly={isFieldReadOnly('status')} />
                                </div>
                              )}
                            </CustomFormField>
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
                              <CustomFormField fieldname="permit_number" section="more_info" customization={purchaseOrderCustom} label="Permit Number" defaultOrder={2} showLabel={false}>
                                {!isFieldHidden('permit_number') && (
                                  <div className="so-fg" style={{ marginBottom: '16px', order: getFieldOrder('permit_number', 2) }}>
                                    <label className="so-label">{getFieldProperty('permit_number', { label: 'Permit Number' }).label}</label>
                                    <input type="text" className="so-input" value={form.permit_number} onChange={(e) => handleChange("permit_number", e.target.value)} readOnly={isFieldReadOnly('permit_number')} />
                                  </div>
                                )}
                              </CustomFormField>

                              <CustomFormField fieldname="reverse_charge_applicable_vat1" section="more_info" customization={purchaseOrderCustom} label="Reverse Charge Applicable" defaultOrder={3} showLabel={false}>
                                {!isFieldHidden('reverse_charge_applicable_vat1') && (
                                  <div className="so-fg" style={{ marginBottom: '16px', order: getFieldOrder('reverse_charge_applicable_vat1', 3) }}>
                                    <label className="so-label">{getFieldProperty('reverse_charge_applicable_vat1', { label: 'Reverse Charge Applicable' }).label}</label>
                                    <select className="so-input" value={form.reverse_charge_applicable_vat1} onChange={(e) => handleChange("reverse_charge_applicable_vat1", e.target.value)} disabled={isFieldReadOnly('reverse_charge_applicable_vat1')}>
                                      <option value="N">N</option>
                                      <option value="Y">Y</option>
                                    </select>
                                  </div>
                                )}
                              </CustomFormField>

                              <CustomFormField fieldname="recoverable_standard_rated_expenses" section="more_info" customization={purchaseOrderCustom} label="Recoverable Standard Rated Expenses" defaultOrder={4} showLabel={false}>
                                {!isFieldHidden('recoverable_standard_rated_expenses') && (
                                  <div className="so-fg" style={{ marginBottom: '16px', order: getFieldOrder('recoverable_standard_rated_expenses', 4) }}>
                                    <label className="so-label">{getFieldProperty('recoverable_standard_rated_expenses', { label: 'Recoverable Standard Rated Expenses (AED)' }).label}</label>
                                    <input type="text" className="so-input" value={form.recoverable_standard_rated_expenses} onChange={(e) => handleChange("recoverable_standard_rated_expenses", e.target.value)} readOnly={isFieldReadOnly('recoverable_standard_rated_expenses')} />
                                  </div>
                                )}
                              </CustomFormField>

                              <CustomFormField fieldname="reverse_charge_applicable_vat2" section="more_info" customization={purchaseOrderCustom} label="Reverse Charge Applicable" defaultOrder={5} showLabel={false}>
                                {!isFieldHidden('reverse_charge_applicable_vat2') && (
                                  <div className="so-fg" style={{ order: getFieldOrder('reverse_charge_applicable_vat2', 5) }}>
                                    <label className="so-label">{getFieldProperty('reverse_charge_applicable_vat2', { label: 'Reverse Charge Applicable' }).label}</label>
                                    <select className="so-input" value={form.reverse_charge_applicable_vat2} onChange={(e) => handleChange("reverse_charge_applicable_vat2", e.target.value)} disabled={isFieldReadOnly('reverse_charge_applicable_vat2')}>
                                      <option value="N">N</option>
                                      <option value="Y">Y</option>
                                    </select>
                                  </div>
                                )}
                              </CustomFormField>
                            </div>
                            <div>
                              <CustomFormField fieldname="print_heading" section="more_info" customization={purchaseOrderCustom} label="Print Heading" defaultOrder={6} showLabel={false}>
                                {!isFieldHidden('print_heading') && (
                                  <div className="so-fg" style={{ marginBottom: '16px', order: getFieldOrder('print_heading', 6) }}>
                                    <label className="so-label">{getFieldProperty('print_heading', { label: 'Print Heading' }).label}</label>
                                    <input type="text" className="so-input" value={form.print_heading} onChange={(e) => handleChange("print_heading", e.target.value)} readOnly={isFieldReadOnly('print_heading')} />
                                  </div>
                                )}
                              </CustomFormField>

                              <CustomFormField fieldname="print_language" section="more_info" customization={purchaseOrderCustom} label="Print Language" defaultOrder={7} showLabel={false}>
                                {!isFieldHidden('print_language') && (
                                  <div className="so-fg" style={{ marginBottom: '16px', order: getFieldOrder('print_language', 7) }}>
                                    <label className="so-label">{getFieldProperty('print_language', { label: 'Print Language' }).label}</label>
                                    <input type="text" className="so-input" value={form.print_language} onChange={(e) => handleChange("print_language", e.target.value)} readOnly={isFieldReadOnly('print_language')} />
                                  </div>
                                )}
                              </CustomFormField>
                            </div>
                          </div>
                        )}
                      </div>

                      <hr className="so-divider" style={{ margin: "24px 0" }} />

                      {/* Auto Repeat Section */}
                      <div style={{ marginBottom: "24px" }}>
                        <div style={{ display: "flex", alignItems: "center", cursor: "pointer", marginBottom: "16px" }} onClick={() => setIsAutoRepeatOpen(!isAutoRepeatOpen)}>
                          <h3 style={{ fontSize: "16px", fontWeight: "600", color: "#1e293b", margin: 0, flex: 1 }}>Auto Repeat</h3>
                          {isAutoRepeatOpen ? <ChevronUp size={20} color="#64748b" /> : <ChevronDown size={20} color="#64748b" />}
                        </div>
                        {isAutoRepeatOpen && (
                          <div style={{ borderTop: "1px solid #f1f5f9", paddingTop: "16px" }}>
                            <CustomFormField fieldname="from_date" section="more_info" customization={purchaseOrderCustom} label="From Date" defaultOrder={8} showLabel={false}>
                              {!isFieldHidden('from_date') && (
                                <div style={{ display: "flex", flexDirection: "column", gap: "6px", marginBottom: "16px", maxWidth: "500px", order: getFieldOrder('from_date', 8) }}>
                                  <label style={{ fontSize: "13px", fontWeight: "500", color: "#64748b", textTransform: "none", letterSpacing: "0" }}>{getFieldProperty('from_date', { label: 'From Date' }).label}</label>
                                  <input type="date" value={form.from_date} onChange={(e) => handleChange("from_date", e.target.value)} disabled={form.status === "Submitted" || form.status === "Cancelled" || isFieldReadOnly('from_date')} onClick={(e) => { if (form.status !== "Submitted" && form.status !== "Cancelled") { try { e.target.showPicker(); } catch (err) { } } }} style={{ width: "100%", height: "38px", padding: "0 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "14px", color: "#1e293b", outline: "none", cursor: form.status === "Submitted" || form.status === "Cancelled" ? "not-allowed" : "pointer", backgroundColor: form.status === "Submitted" || form.status === "Cancelled" ? "#f8fafc" : "white" }} />
                                </div>
                              )}
                            </CustomFormField>

                            <CustomFormField fieldname="to_date" section="more_info" customization={purchaseOrderCustom} label="To Date" defaultOrder={9} showLabel={false}>
                              {!isFieldHidden('to_date') && (
                                <div style={{ display: "flex", flexDirection: "column", gap: "6px", marginBottom: "16px", maxWidth: "500px", order: getFieldOrder('to_date', 9) }}>
                                  <label style={{ fontSize: "13px", fontWeight: "500", color: "#64748b", textTransform: "none", letterSpacing: "0" }}>{getFieldProperty('to_date', { label: 'To Date' }).label}</label>
                                  <input type="date" value={form.to_date} onChange={(e) => handleChange("to_date", e.target.value)} disabled={form.status === "Submitted" || form.status === "Cancelled" || isFieldReadOnly('to_date')} onClick={(e) => { if (form.status !== "Submitted" && form.status !== "Cancelled") { try { e.target.showPicker(); } catch (err) { } } }} style={{ width: "100%", height: "38px", padding: "0 12px", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "14px", color: "#1e293b", outline: "none", cursor: form.status === "Submitted" || form.status === "Cancelled" ? "not-allowed" : "pointer", backgroundColor: form.status === "Submitted" || form.status === "Cancelled" ? "#f8fafc" : "white" }} />
                                </div>
                              )}
                            </CustomFormField>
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
                          <div style={{ borderTop: "1px solid #e2e8f0", paddingTop: "16px" }}>
                            <CustomFormField fieldname="is_internal_supplier" section="more_info" customization={purchaseOrderCustom} label="Is Internal Supplier" defaultOrder={10} showLabel={false}>
                              {!isFieldHidden('is_internal_supplier') && (
                                <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "14px", color: "#334155", cursor: "pointer", order: getFieldOrder('is_internal_supplier', 10) }}>
                                  <input type="checkbox" checked={form.is_internal_supplier} onChange={(e) => handleChange("is_internal_supplier", e.target.checked)} style={{ width: "16px", height: "16px" }} disabled={isFieldReadOnly('is_internal_supplier')} />
                                  {getFieldProperty('is_internal_supplier', { label: 'Is Internal Supplier' }).label}
                                </label>
                              )}
                            </CustomFormField>
                          </div>
                        )}
                      </div>

                      {renderCustomFieldsForSection("more_info")}
                    </div>
                  )}
                </div>
              </fieldset>
            </div>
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

        {showCustomizeModal && (
          <CustomizeFormModal
            isOpen={showCustomizeModal}
            onClose={() => setShowCustomizeModal(false)}
            doctype="Purchase Order"
            defaultSections={discoveredSections}
            discoveredSections={discoveredSections}
            onSave={() => purchaseOrderCustom?.refetchCustomFields?.() || purchaseOrderCustom?.refreshCustomLayout?.()}
          />
        )}

      </div>
    </>
  );
};

export default DetailPurchaseOrder;




