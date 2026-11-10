import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useMemo, useRef, useEffect } from "react";
import { toSnake } from "../../utils/metaEngine";
import { ChevronDown, ChevronUp, Settings, Barcode } from "lucide-react";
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
import { API_BASE_URL } from "../../config";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import { useNavigate, useLocation } from "react-router-dom";
import CustomizeFormModal from "../CustomizeFormModal";
import CustomFormField from "../common/CustomFormField";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";
import DynamicCustomField from "../common/DynamicCustomField";
import { getExchangeRate } from "../../services/exchangeRateService";
import GlobalAddressSection from "../common/GlobalAddressSection";


const CreatePurchase = () => {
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

  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [discoveredSections, setDiscoveredSections] = useState([]);

  const handleOpenCustomize = () => {
    const formEl = document.getElementById('purchase-order-form');
    if (formEl) {
      const discovered = discoverFormLayoutFromDOM(formEl);
      setDiscoveredSections(discovered);
    }
    setShowCustomizeModal(true);
  };

  const [form, setForm] = useState(() => {
    const navEntries = window.performance?.getEntriesByType?.("navigation");
    const isReload = navEntries && navEntries.length > 0 && navEntries[0].type === "reload";

    const returningFromItem = !!sessionStorage.getItem('itemTableCreatedItem');
    const returningFromTax = !!sessionStorage.getItem('newlyCreatedPurchaseTaxesTemplate');
    const returningFromCategory = !!sessionStorage.getItem('newlyCreatedTaxCategory');
    const returningFromPaymentTerm = !!sessionStorage.getItem('newlyCreatedPaymentTermsTemplate');
    const returningFromPriceList = !!sessionStorage.getItem('newlyCreatedPriceList');
    const returningFromWarehouse = !!sessionStorage.getItem('newlyCreatedWarehouse');
    const hasLocationState = location.state && (location.state.newProject || location.state.newSupplierValue || location.state.preservedForm);

    const isReturningFromSubpage = hasLocationState || returningFromItem || returningFromTax || returningFromCategory || returningFromPaymentTerm || returningFromPriceList || returningFromWarehouse;

    if (isReload && !isReturningFromSubpage) {
      sessionStorage.removeItem('poFormData');
      sessionStorage.removeItem('poItemsData');
      sessionStorage.removeItem('poTaxesData');
      sessionStorage.removeItem('poPaymentScheduleData');
    }

    const saved = (!isReload || isReturningFromSubpage) ? sessionStorage.getItem('poFormData') : null;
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
      net_total: 0,
      exchange_rate: 1, 
      base_currency: "", 
      base_amount: 0
    };
    if (location.state && location.state.sourceData && !saved) {
      return { ...defaultForm, ...location.state.sourceData };
    }
    return saved ? JSON.parse(saved) : defaultForm;
  });

    const purchaseOrderCustom = useDocTypeCustomization("PurchaseOrder", {
    custom_fields: form?.custom_fields
  });
  const {
    validateForm,
    getFieldProperty,
    isFieldHidden,
    isFieldRequired,
    isFieldReadOnly,
    getFieldOrder,
    isSectionHidden,
    getSectionProperty,
    getSectionCustomFields,
    getCustomSections,
    getCustomSectionsAfter,
    getSectionNumber,
    getSectionOrder,
    prepareCustomFieldsForSave,
    refreshCustomLayout
  } = purchaseOrderCustom;

  const sectionNumbers = useMemo(() => {
    const map = {};
    const allSecs = [
      ...getCustomSectionsAfter('__start__'),
      { key: 'general_details', hidden: isSectionHidden('general_details') },
      ...getCustomSectionsAfter('general_details'),
      { key: 'accounting_dimensions', hidden: isSectionHidden('accounting_dimensions') },
      ...getCustomSectionsAfter('accounting_dimensions'),
      { key: 'currency_pricelist', hidden: isSectionHidden('currency_pricelist') },
      ...getCustomSectionsAfter('currency_pricelist'),
      { key: 'items_section', hidden: isSectionHidden('items_section') },
      ...getCustomSectionsAfter('items_section'),
      { key: 'taxes_charges', hidden: isSectionHidden('taxes_charges') },
      ...getCustomSectionsAfter('taxes_charges'),
      { key: 'totals', hidden: isSectionHidden('totals') },
      ...getCustomSectionsAfter('totals'),
      { key: 'address', hidden: isSectionHidden('address') },
      ...getCustomSectionsAfter('address'),
      { key: 'terms', hidden: isSectionHidden('terms') },
      ...getCustomSectionsAfter('terms'),
      { key: 'more_info', hidden: isSectionHidden('more_info') },
      ...getCustomSectionsAfter('more_info')
    ];
    let counter = 1;
    allSecs.forEach(sec => {
      if (!sec) return;
      const k = sec.key;
      const isHidden = sec.hidden || isSectionHidden(k);
      if (!isHidden) {
        map[k] = String(counter).padStart(2, '0');
        counter++;
      }
    });
    return map;
  }, [getCustomSectionsAfter, isSectionHidden]);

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
               (targetNorm.includes('general') && (fSecNorm === '' || fSecNorm === 'default'));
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
          showLabel={false}
        >
          <div className="so-fg">
            <DynamicCustomField
              field={f}
              value={form.custom_fields?.[fn] !== undefined ? form.custom_fields[fn] : ""}
              onChange={(val) => setForm(prev => ({
                ...prev,
                custom_fields: { ...(prev.custom_fields || {}), [fn]: val }
              }))}
              disabled={Boolean(f.read_only || purchaseOrderCustom?.isFieldReadOnly?.(fn))}
            />
          </div>
        </CustomFormField>
      );
    });
  };

  const renderCustomSection = (sec, idx) => {
    if (!sec || sec.hidden || isSectionHidden(sec.key)) return null;
    const badgeNum = sectionNumbers[sec.key] || getSectionNumber(sec.key, sec.layoutOrder || (idx + 1));
    const secOrder = getSectionOrder(sec.key, sec.layoutOrder || (idx + 10));

    return (
      <div
        key={sec.key}
        className="so-card"
        data-section={sec.key}
        data-section-label={sec.label || 'Custom Section'}
        data-section-columns={sec.columns || 2}
        data-custom-section="true"
        style={{ order: secOrder }}
      >
        <div className="so-card-header">
          <div className="so-section-badge">{badgeNum}</div>
          <span className="so-card-title">
            {sec.label || 'Custom Section'}
            {sec.mandatory && <span className="so-star">*</span>}
          </span>
        </div>
        <div className="so-two-col">
          <div id={`slot-section-${sec.key}`} className="section-dynamic-slot" style={{ display: 'contents' }}></div>
          <div id={`slot-section-${toSnake(sec.key)}`} className="section-dynamic-slot" style={{ display: 'contents' }}></div>
          {sec.label && <div id={`slot-section-${toSnake(sec.label)}`} className="section-dynamic-slot" style={{ display: 'contents' }}></div>}
          {sec.fields && sec.fields.length > 0
            ? sec.fields.map(f => (
                <CustomFormField
                  key={f.fieldname}
                  fieldname={f.fieldname}
                  section={sec.key}
                  customization={purchaseOrderCustom}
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
            : renderCustomFieldsForSection(sec.key)}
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


  const [items, setItems] = useState(() => {
    let savedItems = null;
    const saved = sessionStorage.getItem('poItemsData');
    if (saved) {
      try { savedItems = JSON.parse(saved); } catch (e) { }
    }
    if (!savedItems) {
      if (location.state && location.state.sourceData && location.state.sourceData.items) {
        savedItems = location.state.sourceData.items.map(i => ({ ...i, id: i.id || Date.now() + Math.random() }));
      } else {
        savedItems = [{ id: Date.now(), item_code: "", qty: 0, uom: "Nos", rate: 0, amount: 0 }];
      }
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
    let savedTaxes = null;
    const saved = sessionStorage.getItem('poTaxesData');
    if (saved) {
      try { savedTaxes = JSON.parse(saved); } catch (e) { }
    }
    if (!savedTaxes) {
      if (location.state && location.state.sourceData && location.state.sourceData.taxes) {
        savedTaxes = location.state.sourceData.taxes.map(t => ({ ...t, id: t.id || Date.now() + Math.random() }));
      } else {
        savedTaxes = [{ id: Date.now(), type: "", account_head: "", tax_rate: 0, amount: 0, total: 0 }];
      }
    }
    return savedTaxes;
  });

  const [payment_schedule, setPaymentSchedule] = useState(() => {
    let savedPaymentSchedule = null;
    const saved = sessionStorage.getItem('poPaymentScheduleData');
    if (saved) {
      try { savedPaymentSchedule = JSON.parse(saved); } catch (e) { }
    }
    if (!savedPaymentSchedule) {
      if (location.state && location.state.sourceData && location.state.sourceData.payment_schedule) {
        savedPaymentSchedule = location.state.sourceData.payment_schedule.map(ps => ({ ...ps, id: ps.id || Date.now() + Math.random() }));
      } else {
        savedPaymentSchedule = [{ id: Date.now(), payment_term: "", due_date: "", invoice_portion: 0, payment_amount: 0 }];
      }
    }
    return savedPaymentSchedule;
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
      alert(`Could not fetch live exchange rate: ${error.message}.`);
    }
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

  const [addresses, setAddresses] = useState(() => {
    if (location.state && location.state.sourceData && location.state.sourceData.addresses) {
      return location.state.sourceData.addresses.map(a => ({ ...a, id: a.id || Date.now() + Math.random() }));
    }
    return [];
  });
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

  const [costCenters, setCostCenters] = useState([]);
  const [projects, setProjects] = useState([]);
  const [showCostCenterModal, setShowCostCenterModal] = useState(false);
  const [purchaseTaxesTemplates, setPurchaseTaxesTemplates] = useState([]);
  const [taxCategories, setTaxCategories] = useState([]);
  const [currencies, setCurrencies] = useState([]);
  const [priceLists, setPriceLists] = useState([]);
  const [warehouses, setWarehouses] = useState([]);


  React.useEffect(() => {
    sessionStorage.setItem('poFormData', JSON.stringify(form));
    sessionStorage.setItem('poItemsData', JSON.stringify(items));
    sessionStorage.setItem('poTaxesData', JSON.stringify(taxes));
    sessionStorage.setItem('poPaymentScheduleData', JSON.stringify(payment_schedule));
  }, [form, items, taxes, payment_schedule]);

  React.useEffect(() => {
    if (location.state) {
      if (location.state.newSupplierValue) {
        setForm(prev => ({ ...prev, supplier: location.state.newSupplierValue }));
        setSuppliers(prev => [...prev, { name: location.state.newSupplierValue, supplier_name: location.state.newSupplierValue }]);
      }
      if (location.state.newProject) {
        setForm(prev => ({ ...prev, project: location.state.newProject }));
        setProjects(prev => [...prev, { name: location.state.newProject, project_name: location.state.newProject }]);
      }
      window.history.replaceState({}, document.title);
    }
    const newPriceList = sessionStorage.getItem('newlyCreatedPriceList');
    if (newPriceList) {
      setForm(prev => ({ ...prev, price_list: newPriceList }));
      setPriceLists(prev => {
        const exists = prev.some(p => (p.name || p.price_list_name) === newPriceList);
        return exists ? prev : [...prev, { name: newPriceList, price_list_name: newPriceList }];
      });
      sessionStorage.removeItem('newlyCreatedPriceList');
    }
    const newWarehouse = sessionStorage.getItem('newlyCreatedWarehouse');
    if (newWarehouse) {
      setForm(prev => ({ ...prev, set_target_warehouse: newWarehouse }));
      sessionStorage.removeItem('newlyCreatedWarehouse');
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
    if (form.supplier && suppliers.length > 0) {
      const selectedSupplier = suppliers.find(s => (s.supplier_name === form.supplier || s.name === form.supplier || s.id === form.supplier));
      if (selectedSupplier && (selectedSupplier.supplier_code || selectedSupplier.name)) {
        const token = localStorage.getItem('access_token');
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
  }, [form.supplier, suppliers]);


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
  const handleSave = async () => {
        const statusBeingSaved = form?.status || "";
        if (statusBeingSaved === "Submitted") {
            const confirmSubmit = window.confirm("Would you like to submit?");
            if (!confirmSubmit) return;
        }

    const customPayload = prepareCustomFieldsForSave ? prepareCustomFieldsForSave() : (form.custom_fields || {});
    if (typeof validateForm === 'function') {
      const formValidation = validateForm(form, customPayload);
      if (!formValidation.valid) {
        alert(formValidation.error);
        return;
      }
    }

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
        date: form.date || null,
        required_by: form.required_by || null,
        from_date: form.from_date || null,
        to_date: form.to_date || null,
        items: items.map(i => ({ ...i, qty: Number(i.qty) || 0, rate: Number(i.rate) || 0, amount: Number(i.amount) || 0 })),
        taxes: taxes.map(t => ({ ...t, tax_rate: Number(t.tax_rate) || 0, amount: Number(t.amount) || 0, total: Number(t.total) || 0 })),
        payment_schedule: payment_schedule.map(ps => ({
          ...ps,
          payment_term: ps.payment_term ? String(ps.payment_term) : "",
          due_date: ps.due_date || null,
          invoice_portion: Number(ps.invoice_portion) || 0,
          payment_amount: Number(ps.payment_amount) || 0
        })),
        addresses: addresses,
        custom_fields: customPayload
      };

      const res = await fetch(`${API_BASE_URL}/purchase-orders/`, {
        method: "POST",
        headers,
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        const responseData = await res.json();
        const newPoId = responseData.purchase_order_id || responseData.id || responseData.name;
        alert("Purchase Order created successfully!");
        sessionStorage.removeItem('poFormData');
        sessionStorage.removeItem('poItemsData');
        sessionStorage.removeItem('poTaxesData');
        sessionStorage.removeItem('poPaymentScheduleData');
        if (newPoId) {
          navigate(`/purchase-orders/${newPoId}`);
        } else {
          navigate("/purchase-orders");
        }
      } else {
        const errData = await res.json();
        alert(`Failed to save: ${errData.detail || "Unknown error"}`);
      }
    } catch (err) {
      console.error("Error saving purchase order:", err);
      alert("Error saving purchase order");
    }
  };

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
              Create Purchase Order
              <span className="so-topbar-sub">— Fill all required fields</span>
            </span>
          </div>
          <div className="so-topbar-right">
            <button
              type="button"
              className="so-btn so-btn-secondary"
              onClick={handleOpenCustomize}
              title="Customize Form"
              style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
            >
              <Settings size={14} />
              <span>Customize</span>
            </button>
            <button className="so-btn-icon">...</button>
            <button className="so-btn so-btn-primary" onClick={handleSave}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}>
                <polyline points="20 6 9 17 4 12" />
              </svg>
              Save
            </button>
          </div>
        </div>

        <div className="so-body">
          <aside className="so-sidebar">
            <div className="so-avatar-block">
              <div className="so-avatar-box">
                <span className="so-avatar-initials">PO</span>
                <span className="so-avatar-name">{form.supplier || "New Purchase Order"}</span>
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
                doctype="purchase-orders"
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

          <main className="so-main" id="purchase-order-form">
            <div className="so-main-container">
              <div style={{ display: activeTab === "Details" ? "flex" : "none", flexDirection: "column", gap: "20px" }}>
                <>
                  {getCustomSectionsAfter('__start__').map(renderCustomSectionTracked)}

                  {/* 1. General Details */}
                  {!isSectionHidden('general_details') && (
                    <div
                      className="so-card"
                      data-section="general_details"
                      data-section-label="General Details"
                      data-section-columns="2"
                      style={{ order: getSectionOrder('general_details', 1) }}
                    >
                      <div className="so-card-header">
                        <div className="so-section-badge">{sectionNumbers['general_details'] || '01'}</div>
                        <span className="so-card-title">
                          {getSectionProperty('general_details', { label: `${getDoctypeAlias('General')} Details` }).label}
                          {getSectionProperty('general_details', {}).mandatory && <span className="so-star">*</span>}
                        </span>
                      </div>
                      <div className="so-two-col">
                        <div id="slot-section-general_details" className="section-dynamic-slot" style={{ display: 'contents' }}></div>

                        <CustomFormField fieldname="series" section="general_details" customization={purchaseOrderCustom} label="Series" required={true} defaultOrder={1} showLabel={false}>
                          {!isFieldHidden('series') && (
                            <div className="so-fg" style={{ order: getFieldOrder('series', 1) }}>
                              <label className="so-label">
                                {getFieldProperty('series', { label: 'Series' }).label}
                                {(isFieldRequired('series') || true) && <span className="so-star">*</span>}
                              </label>
                              <select className="so-select" value={form.series || ""} onChange={e => handleChange("series", e.target.value)} disabled={isFieldReadOnly('series')}>
                                {(Array.isArray(seriesOptions) ? seriesOptions : []).map((opt, i) => (
                                  <option key={i} value={opt}>{opt}</option>
                                ))}
                              </select>
                            </div>
                          )}
                        </CustomFormField>

                        <CustomFormField fieldname="date" section="general_details" customization={purchaseOrderCustom} label="Date" required={true} defaultOrder={2} showLabel={false}>
                          {!isFieldHidden('date') && (
                            <div className="so-fg" style={{ order: getFieldOrder('date', 2) }}>
                              <label className="so-label">
                                {getFieldProperty('date', { label: 'Date' }).label}
                                {(isFieldRequired('date') || true) && <span className="so-star">*</span>}
                              </label>
                              <input type="date" className="so-input" value={form.date} onChange={(e) => handleChange("date", e.target.value)} readOnly={isFieldReadOnly('date')} />
                            </div>
                          )}
                        </CustomFormField>

                        <CustomFormField fieldname="required_by" section="general_details" customization={purchaseOrderCustom} label="Required By" defaultOrder={3} showLabel={false}>
                          {!isFieldHidden('required_by') && (
                            <div className="so-fg" style={{ order: getFieldOrder('required_by', 3) }}>
                              <label className="so-label">
                                {getFieldProperty('required_by', { label: 'Required By' }).label}
                                {isFieldRequired('required_by') && <span className="so-star">*</span>}
                              </label>
                              <input type="date" className="so-input" value={form.required_by} onChange={(e) => handleChange("required_by", e.target.value)} readOnly={isFieldReadOnly('required_by')} />
                            </div>
                          )}
                        </CustomFormField>

                        <CustomFormField fieldname="supplier" section="general_details" customization={purchaseOrderCustom} label="Supplier" required={true} defaultOrder={4} showLabel={false}>
                          {!isFieldHidden('supplier') && (
                            <div className="so-fg" style={{ order: getFieldOrder('supplier', 4) }}>
                              <label className="so-label">
                                {getFieldProperty('supplier', { label: 'Supplier' }).label}
                                {(isFieldRequired('supplier') || true) && <span className="so-star">*</span>}
                              </label>
                              <SearchableSelect
                                value={form.supplier}
                                onChange={(val) => {
                                  if (val === "create_new") {
                                    setShowSupplierModal(true);
                                  } else {
                                    handleChange("supplier", val);
                                  }
                                }}
                                options={suppliers.map(s => ({ value: s.supplier_name || s.name || s.id, label: s.supplier_name || s.name }))}
                                placeholder="Select Supplier..."
                                onCreateNew={() => setShowSupplierModal(true)}
                                createNewText="+ Create a new Supplier"
                                isReadOnly={isFieldReadOnly('supplier')}
                              />
                            </div>
                          )}
                        </CustomFormField>

                        {renderCustomFieldsForSection("general_details")}
                      </div>
                    </div>
                  )}
                  {getCustomSectionsAfter('general_details').map(renderCustomSectionTracked)}

                  {/* 2. Accounting Dimensions */}
                  {!isSectionHidden('accounting_dimensions') && (
                    <div
                      className="so-card"
                      data-section="accounting_dimensions"
                      data-section-label="Accounting Dimensions"
                      data-section-columns="2"
                      style={{ order: getSectionOrder('accounting_dimensions', 2) }}
                    >
                      <div className="so-card-header" style={{ cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center" }} onClick={() => setIsAccountingOpen(!isAccountingOpen)}>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                          <div className="so-section-badge">{sectionNumbers['accounting_dimensions'] || '02'}</div>
                          <span className="so-card-title">
                            {getSectionProperty('accounting_dimensions', { label: 'Accounting Dimensions' }).label}
                            {getSectionProperty('accounting_dimensions', {}).mandatory && <span className="so-star">*</span>}
                          </span>
                        </div>
                        {isAccountingOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                      </div>
                      {isAccountingOpen && (
                        <div className="so-two-col" style={{ marginTop: "16px" }}>
                          <div id="slot-section-accounting_dimensions" className="section-dynamic-slot" style={{ display: 'contents' }}></div>

                          <CustomFormField fieldname="cost_center" section="accounting_dimensions" customization={purchaseOrderCustom} label="Cost Center" required={true} defaultOrder={1} showLabel={false}>
                            {!isFieldHidden('cost_center') && (
                              <div className="so-fg" style={{ order: getFieldOrder('cost_center', 1) }}>
                                <label className="so-label">
                                  {getFieldProperty('cost_center', { label: 'Cost Center' }).label}
                                  {(isFieldRequired('cost_center') || true) && <span className="so-star">*</span>}
                                </label>
                                <SearchableSelect
                                  value={form.cost_center}
                                  onChange={(val) => handleChange("cost_center", val)}
                                  options={costCenters.map(c => ({ value: c.cost_center_name || c.costCenterName || c.id, label: c.cost_center_name || c.costCenterName || c.id }))}
                                  placeholder="Select Cost Center..."
                                  onCreateNew={() => setShowCostCenterModal(true)}
                                  createNewText="+ Create a new Cost Center"
                                  isReadOnly={isFieldReadOnly('cost_center')}
                                />
                              </div>
                            )}
                          </CustomFormField>

                          <CustomFormField fieldname="project" section="accounting_dimensions" customization={purchaseOrderCustom} label="Project" defaultOrder={2} showLabel={false}>
                            {!isFieldHidden('project') && (
                              <div className="so-fg" style={{ order: getFieldOrder('project', 2) }}>
                                <label className="so-label">
                                  {getFieldProperty('project', { label: 'Project' }).label}
                                  {isFieldRequired('project') && <span className="so-star">*</span>}
                                </label>
                                <SearchableSelect
                                  value={form.project}
                                  onChange={(val) => handleChange("project", val)}
                                  options={projects.map(p => ({ value: p.project_name || p.id, label: p.project_name || p.name }))}
                                  placeholder="Select Project..."
                                  onCreateNew={() => navigate("/create-project", { state: { returnUrl: location.pathname } })}
                                  createNewText="+ Create a new Project"
                                  isReadOnly={isFieldReadOnly('project')}
                                />
                              </div>
                            )}
                          </CustomFormField>

                          {renderCustomFieldsForSection("accounting_dimensions")}
                        </div>
                      )}
                    </div>
                  )}
                  {getCustomSectionsAfter('accounting_dimensions').map(renderCustomSectionTracked)}

                  {/* 3. Currency and Price List */}
                  {!isSectionHidden('currency_pricelist') && (
                    <div
                      className="so-card"
                      data-section="currency_pricelist"
                      data-section-label="Currency and Price List"
                      data-section-columns="2"
                      style={{ order: getSectionOrder('currency_pricelist', 3) }}
                    >
                      <div className="so-card-header" style={{ cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center" }} onClick={() => setIsCurrencyOpen(!isCurrencyOpen)}>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                          <div className="so-section-badge">{sectionNumbers['currency_pricelist'] || '03'}</div>
                          <span className="so-card-title">
                            {getSectionProperty('currency_pricelist', { label: 'Currency and Price List' }).label}
                            {getSectionProperty('currency_pricelist', {}).mandatory && <span className="so-star">*</span>}
                          </span>
                        </div>
                        {isCurrencyOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                      </div>
                      {isCurrencyOpen && (
                        <div className="so-two-col" style={{ marginTop: "16px" }}>
                          <div id="slot-section-currency_pricelist" className="section-dynamic-slot" style={{ display: 'contents' }}></div>

                          <CustomFormField fieldname="currency" section="currency_pricelist" customization={purchaseOrderCustom} label="Currency" required={true} defaultOrder={1} showLabel={false}>
                            {!isFieldHidden('currency') && (
                              <div className="so-fg" style={{ order: getFieldOrder('currency', 1) }}>
                                <label className="so-label">
                                  {getFieldProperty('currency', { label: 'Currency' }).label}
                                  {(isFieldRequired('currency') || true) && <span className="so-star">*</span>}
                                </label>
                                <SearchableSelect
                                  value={form.currency}
                                  onChange={async (val) => {
                                    handleChange("currency", val);
                                    if (val && companyCurrency && val !== companyCurrency) {
                                      try {
                                        const rate = await getExchangeRate(val, companyCurrency);
                                        handleChange("exchange_rate", rate);
                                      } catch (err) {
                                        console.error("Failed to fetch exchange rate:", err);
                                      }
                                    } else {
                                      handleChange("exchange_rate", 1);
                                    }
                                  }}
                                  options={currencies.map(c => ({ value: c.name || c.id, label: `${c.name || c.id} (${c.symbol || ''})` }))}
                                  placeholder="Select Currency..."
                                  onCreateNew={() => navigate("/create-currency", { state: { returnUrl: location.pathname } })}
                                  createNewText="+ Create a new Currency"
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
                                    <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
                                      1 {form.currency || '[?]'} = {form.exchange_rate || 0} {companyCurrency || ''}
                                    </div>
                                  </div>
                                )}
                              </CustomFormField>

                              <CustomFormField fieldname="base_currency" section="currency_pricelist" customization={purchaseOrderCustom} label="Base Currency" defaultOrder={3} showLabel={false}>
                                {!isFieldHidden('base_currency') && (
                                  <div className="so-fg" style={{ order: getFieldOrder('base_currency', 3) }}>
                                    <label className="so-label">
                                      {getFieldProperty('base_currency', { label: 'Base Currency' }).label}
                                      {isFieldRequired('base_currency') && <span className="so-star">*</span>}
                                    </label>
                                    <input
                                      type="text"
                                      className="so-input"
                                      name="base_currency"
                                      value={form.base_currency}
                                      readOnly
                                    />
                                  </div>
                                )}
                              </CustomFormField>

                              <CustomFormField fieldname="base_amount" section="currency_pricelist" customization={purchaseOrderCustom} label="Base Amount" defaultOrder={4} showLabel={false}>
                                {!isFieldHidden('base_amount') && (
                                  <div className="so-fg" style={{ order: getFieldOrder('base_amount', 4) }}>
                                    <label className="so-label">
                                      {getFieldProperty('base_amount', { label: 'Base Amount' }).label}
                                      {isFieldRequired('base_amount') && <span className="so-star">*</span>}
                                    </label>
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
                                <label className="so-label">
                                  {getFieldProperty('price_list', { label: 'Price List' }).label}
                                  {isFieldRequired('price_list') && <span className="so-star">*</span>}
                                </label>
                                <SearchableSelect
                                  value={form.price_list}
                                  onChange={(val) => handleChange("price_list", val)}
                                  options={priceLists.map(p => ({ value: p.price_list_name || p.id, label: p.price_list_name || p.name }))}
                                  placeholder="Select Price List..."
                                  onCreateNew={() => navigate("/create-price-list", { state: { returnUrl: location.pathname } })}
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
                  {getCustomSectionsAfter('currency_pricelist').map(renderCustomSectionTracked)}

                  {/* 4. Items Table */}
                  {!isSectionHidden('items_section') && (
                    <div
                      className="so-card"
                      data-section="items_section"
                      data-section-label="Items"
                      data-section-columns="1"
                      style={{ order: getSectionOrder('items_section', 4) }}
                    >
                      <div className="so-card-header">
                        <div className="so-section-badge">{sectionNumbers['items_section'] || '04'}</div>
                        <span className="so-card-title">
                          {getSectionProperty('items_section', { label: 'Items' }).label}
                          {getSectionProperty('items_section', {}).mandatory && <span className="so-star">*</span>}
                        </span>
                      </div>
                      <div style={{ marginTop: "16px" }}>
                        <div id="slot-section-items_section" className="section-dynamic-slot" style={{ display: 'contents' }}></div>

                        <div className="so-two-col" style={{ marginBottom: 16 }}>
                          <CustomFormField fieldname="scan_barcode" section="items_section" customization={purchaseOrderCustom} label="Scan Barcode" defaultOrder={1} showLabel={false}>
                            {!isFieldHidden('scan_barcode') && (
                              <div className="so-fg" style={{ order: getFieldOrder('scan_barcode', 1) }}>
                                <label className="so-label">
                                  {getFieldProperty('scan_barcode', { label: 'Scan Barcode' }).label}
                                  {isFieldRequired('scan_barcode') && <span className="so-star">*</span>}
                                </label>
                                <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
                                  <input
                                    type="text"
                                    className="so-input"
                                    placeholder={isScanningBarcode ? "Scanning..." : "Scan barcode and press Enter..."}
                                    value={form.scan_barcode || ""}
                                    onChange={(e) => handleChange("scan_barcode", e.target.value)}
                                    onKeyDown={handleBarcodeScan}
                                    style={{ width: "100%", paddingRight: "36px" }}
                                    disabled={isFieldReadOnly('scan_barcode') || isScanningBarcode}
                                  />
                                  <Barcode
                                    size={18}
                                    onClick={handleBarcodeScan}
                                    style={{ position: "absolute", right: "10px", color: isScanningBarcode ? '#10b981' : '#64748b', cursor: "pointer" }}
                                    title="Scan barcode"
                                  />
                                </div>
                              </div>
                            )}
                          </CustomFormField>

                          <CustomFormField fieldname="set_target_warehouse" section="items_section" customization={purchaseOrderCustom} label="Set Target Warehouse" defaultOrder={2} showLabel={false}>
                            {!isFieldHidden('set_target_warehouse') && (
                              <div className="so-fg" style={{ order: getFieldOrder('set_target_warehouse', 2) }}>
                                <label className="so-label">
                                  {getFieldProperty('set_target_warehouse', { label: 'Set Target Warehouse' }).label}
                                  {isFieldRequired('set_target_warehouse') && <span className="so-star">*</span>}
                                </label>
                                <SearchableSelect
                                  value={form.set_target_warehouse}
                                  onChange={(val) => {
                                    handleChange("set_target_warehouse", val);
                                    if (val && items.length > 0) {
                                      setItems(items.map(it => ({ ...it, warehouse: val })));
                                    }
                                  }}
                                  options={warehouses.map(w => ({ value: w.warehouse_name || w.id, label: w.warehouse_name || w.name }))}
                                  placeholder="Select Warehouse..."
                                  onCreateNew={() => navigate("/create-warehouse", { state: { returnUrl: location.pathname } })}
                                  createNewText="+ Create a new Warehouse"
                                  isReadOnly={isFieldReadOnly('set_target_warehouse')}
                                />
                              </div>
                            )}
                          </CustomFormField>
                        </div>

                        <CustomFormField fieldname="items" section="items_section" customization={purchaseOrderCustom} label="Item Details" required={true} defaultOrder={3} showLabel={false}>
                          {!isFieldHidden('items') && (
                            <div style={{ order: getFieldOrder('items', 3), width: '100%' }}>
                              <ItemTable
                                items={items}
                                setItems={setItems}
                                isPurchaseOrder={true}
                                currency={form.currency}
                                hideHeader={true}
                                onCreateNewItem={() => {
                                  sessionStorage.setItem('poFormData', JSON.stringify(form));
                                  sessionStorage.setItem('poItemsData', JSON.stringify(items));
                                  sessionStorage.setItem('poTaxesData', JSON.stringify(taxes));
                                  sessionStorage.setItem('poPaymentScheduleData', JSON.stringify(payment_schedule));
                                  navigate("/create-item", { state: { returnUrl: location.pathname } });
                                }}
                              />
                            </div>
                          )}
                        </CustomFormField>

                        {renderCustomFieldsForSection("items_section")}
                      </div>
                    </div>
                  )}
                  {getCustomSectionsAfter('items_section').map(renderCustomSectionTracked)}

                  {/* 5. Taxes and Charges */}
                  {!isSectionHidden('taxes_charges') && (
                    <div
                      className="so-card"
                      data-section="taxes_charges"
                      data-section-label="Taxes and Charges"
                      data-section-columns="2"
                      style={{ order: getSectionOrder('taxes_charges', 5) }}
                    >
                      <div className="so-card-header">
                        <div className="so-section-badge">{sectionNumbers['taxes_charges'] || '05'}</div>
                        <span className="so-card-title">
                          {getSectionProperty('taxes_charges', { label: 'Taxes and Charges' }).label}
                          {getSectionProperty('taxes_charges', {}).mandatory && <span className="so-star">*</span>}
                        </span>
                      </div>
                      <div style={{ marginTop: "16px" }}>
                        <div id="slot-section-taxes_charges" className="section-dynamic-slot" style={{ display: 'contents' }}></div>

                        <div className="so-two-col" style={{ marginBottom: 16 }}>
                          <CustomFormField fieldname="tax_category" section="taxes_charges" customization={purchaseOrderCustom} label="Tax Category" defaultOrder={1} showLabel={false}>
                            {!isFieldHidden('tax_category') && (
                              <div className="so-fg" style={{ order: getFieldOrder('tax_category', 1) }}>
                                <label className="so-label">
                                  {getFieldProperty('tax_category', { label: 'Tax Category' }).label}
                                  {isFieldRequired('tax_category') && <span className="so-star">*</span>}
                                </label>
                                <SearchableSelect
                                  value={form.tax_category}
                                  onChange={(val) => handleChange("tax_category", val)}
                                  options={taxCategories.map(t => ({ value: t.title || t.name, label: t.title || t.name }))}
                                  placeholder="Select Tax Category..."
                                  onCreateNew={() => navigate("/create-tax-category", { state: { returnUrl: location.pathname } })}
                                  createNewText="+ Create a new Tax Category"
                                  isReadOnly={isFieldReadOnly('tax_category')}
                                />
                              </div>
                            )}
                          </CustomFormField>

                          <CustomFormField fieldname="shipping_rule" section="taxes_charges" customization={purchaseOrderCustom} label="Shipping Rule" defaultOrder={2} showLabel={false}>
                            {!isFieldHidden('shipping_rule') && (
                              <div className="so-fg" style={{ order: getFieldOrder('shipping_rule', 2) }}>
                                <label className="so-label">
                                  {getFieldProperty('shipping_rule', { label: 'Shipping Rule' }).label}
                                  {isFieldRequired('shipping_rule') && <span className="so-star">*</span>}
                                </label>
                                <input
                                  type="text"
                                  className="so-input"
                                  value={form.shipping_rule || ""}
                                  onChange={(e) => handleChange("shipping_rule", e.target.value)}
                                  readOnly={isFieldReadOnly('shipping_rule')}
                                />
                              </div>
                            )}
                          </CustomFormField>

                          <CustomFormField fieldname="purchase_taxes_and_charges_template" section="taxes_charges" customization={purchaseOrderCustom} label="Purchase Taxes and Charges Template" required={true} defaultOrder={3} showLabel={false}>
                            {!isFieldHidden('purchase_taxes_and_charges_template') && (
                              <div className="so-fg" style={{ order: getFieldOrder('purchase_taxes_and_charges_template', 3) }}>
                                <label className="so-label">
                                  {getFieldProperty('purchase_taxes_and_charges_template', { label: 'Purchase Taxes and Charges Template' }).label}
                                  {(isFieldRequired('purchase_taxes_and_charges_template') || true) && <span className="so-star">*</span>}
                                </label>
                                <SearchableSelect
                                  value={form.purchase_taxes_and_charges_template}
                                  onChange={(val) => {
                                    handleChange("purchase_taxes_and_charges_template", val);
                                    if (val === "") {
                                      setTaxes([]);
                                    } else {
                                      fetchAndApplyTaxTemplate(val, purchaseTaxesTemplates, setTaxes);
                                    }
                                  }}
                                  options={purchaseTaxesTemplates.map(t => ({ value: t.title || t.name, label: t.title || t.name }))}
                                  placeholder="Select Template..."
                                  onCreateNew={() => navigate("/create-purchase-taxes-template", { state: { returnUrl: location.pathname } })}
                                  createNewText="+ Create a new Template"
                                  isReadOnly={isFieldReadOnly('purchase_taxes_and_charges_template')}
                                />
                              </div>
                            )}
                          </CustomFormField>

                          <CustomFormField fieldname="incoterm" section="taxes_charges" customization={purchaseOrderCustom} label="Incoterm" defaultOrder={4} showLabel={false}>
                            {!isFieldHidden('incoterm') && (
                              <div className="so-fg" style={{ order: getFieldOrder('incoterm', 4) }}>
                                <label className="so-label">
                                  {getFieldProperty('incoterm', { label: 'Incoterm' }).label}
                                  {isFieldRequired('incoterm') && <span className="so-star">*</span>}
                                </label>
                                <input
                                  type="text"
                                  className="so-input"
                                  value={form.incoterm || ""}
                                  onChange={(e) => handleChange("incoterm", e.target.value)}
                                  readOnly={isFieldReadOnly('incoterm')}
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
                              />
                            </div>
                          )}
                        </CustomFormField>

                        {renderCustomFieldsForSection("taxes_charges")}
                      </div>
                    </div>
                  )}
                  {getCustomSectionsAfter('taxes_charges').map(renderCustomSectionTracked)}

                  {/* 6. Totals */}
                  {!isSectionHidden('totals') && (
                    <div
                      className="so-card"
                      data-section="totals"
                      data-section-label="Totals"
                      data-section-columns="2"
                      style={{ order: getSectionOrder('totals', 6) }}
                    >
                      <div className="so-card-header">
                        <div className="so-section-badge">{sectionNumbers['totals'] || '06'}</div>
                        <span className="so-card-title">
                          {getSectionProperty('totals', { label: 'Totals' }).label}
                          {getSectionProperty('totals', {}).mandatory && <span className="so-star">*</span>}
                        </span>
                      </div>
                      <div style={{ display: "flex", justifyContent: "flex-end" }}>
                        <div style={{ width: "50%", display: "flex", flexDirection: "column", gap: "16px" }}>
                          <div id="slot-section-totals" className="section-dynamic-slot" style={{ display: 'contents' }}></div>

                          <CustomFormField fieldname="grand_total" section="totals" customization={purchaseOrderCustom} label="Grand Total" required={true} defaultOrder={1} showLabel={false}>
                            {!isFieldHidden('grand_total') && (
                              <div className="so-fg" style={{ order: getFieldOrder('grand_total', 1) }}>
                                <label className="so-label">
                                  {getFieldProperty('grand_total', { label: `Grand Total (${form?.currency || companyCurrency || ''})` }).label}
                                  {(isFieldRequired('grand_total') || true) && <span className="so-star">*</span>}
                                </label>
                                <input type="text" className="so-input" value={`${(form?.currency || companyCurrency || '')} ${form.grand_total.toFixed(2)}`} readOnly style={{ backgroundColor: "#f8fafc" }} />
                              </div>
                            )}
                          </CustomFormField>

                          <CustomFormField fieldname="disable_rounded_total" section="totals" customization={purchaseOrderCustom} label="Disable Rounded Total" defaultOrder={2} showLabel={false}>
                            {!isFieldHidden('disable_rounded_total') && (
                              <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "14px", color: "#475569", order: getFieldOrder('disable_rounded_total', 2) }}>
                                <input type="checkbox" checked={form.disable_rounded_total} onChange={(e) => handleChange("disable_rounded_total", e.target.checked)} />
                                {getFieldProperty('disable_rounded_total', { label: 'Disable Rounded Total' }).label}
                                {isFieldRequired('disable_rounded_total') && <span className="so-star">*</span>}
                              </label>
                            )}
                          </CustomFormField>

                          <CustomFormField fieldname="advance_paid" section="totals" customization={purchaseOrderCustom} label="Advance Paid" defaultOrder={3} showLabel={false}>
                            {!isFieldHidden('advance_paid') && (
                              <div className="so-fg" style={{ order: getFieldOrder('advance_paid', 3) }}>
                                <label className="so-label">
                                  {getFieldProperty('advance_paid', { label: 'Advance Paid' }).label}
                                  {isFieldRequired('advance_paid') && <span className="so-star">*</span>}
                                </label>
                                <input type="text" className="so-input" value={`${(form?.currency || companyCurrency || '')} ${form.advance_paid.toFixed(2)}`} readOnly style={{ backgroundColor: "#f8fafc" }} />
                              </div>
                            )}
                          </CustomFormField>

                          {renderCustomFieldsForSection("totals")}
                        </div>
                      </div>
                    </div>
                  )}
                  {getCustomSectionsAfter('totals').map(renderCustomSectionTracked)}

                  {getCustomSections()
                    .filter(sec => !renderedCustomSectionsSet.current.has(sec.key))
                    .map(renderCustomSectionTracked)}
                </>
              </div>

              {/* ── ADDRESS & CONTACT TAB ── */}
              <div style={{ display: activeTab === "Address & Contact" ? "flex" : "none", flexDirection: "column", gap: "20px" }}>
                {!isSectionHidden('address') && (
                  <div
                    className="so-card"
                    data-section="address"
                    data-section-label="Address"
                    data-section-columns="1"
                    style={{ order: getSectionOrder('address', 7) }}
                  >
                    <div className="so-card-header">
                      <div className="so-section-badge">{sectionNumbers['address'] || '07'}</div>
                      <span className="so-card-title">
                        {getSectionProperty('address', { label: 'Address' }).label}
                        {getSectionProperty('address', {}).mandatory && <span className="so-star">*</span>}
                      </span>
                    </div>
                    <div id="slot-section-address" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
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
                {getCustomSectionsAfter('address').map(renderCustomSectionTracked)}
              </div>

              {/* ── TERMS TAB ── */}
              <div style={{ display: activeTab === "Terms" ? "flex" : "none", flexDirection: "column", gap: "20px" }}>
                {!isSectionHidden('terms') && (
                  <div
                    className="so-card"
                    data-section="terms"
                    data-section-label="Terms"
                    data-section-columns="1"
                    style={{ order: getSectionOrder('terms', 8) }}
                  >
                    <div className="so-card-header">
                      <div className="so-section-badge">{sectionNumbers['terms'] || '08'}</div>
                      <span className="so-card-title">
                        {getSectionProperty('terms', { label: 'Terms' }).label}
                        {getSectionProperty('terms', {}).mandatory && <span className="so-star">*</span>}
                      </span>
                    </div>
                    <div id="slot-section-terms" className="section-dynamic-slot" style={{ display: 'contents' }}></div>

                    <div style={{ marginBottom: 28 }}>
                      <p style={{ fontFamily: "'Sora', sans-serif", fontSize: 14, fontWeight: 700, color: "#1e293b", marginBottom: 16 }}>Payment Terms</p>

                      <CustomFormField fieldname="payment_terms" section="terms" customization={purchaseOrderCustom} label="Payment Terms Template" defaultOrder={1} showLabel={false}>
                        {!isFieldHidden('payment_terms') && (
                          <div className="so-fg" style={{ maxWidth: 380, marginBottom: 20, order: getFieldOrder('payment_terms', 1) }}>
                            <label className="so-label" style={{ textTransform: "none", fontSize: 12, color: "#64748b", fontWeight: 500, marginBottom: 6, display: "block" }}>
                              {getFieldProperty('payment_terms', { label: 'Payment Terms Template' }).label}
                              {isFieldRequired('payment_terms') && <span className="so-star">*</span>}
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
                {getCustomSectionsAfter('terms').map(renderCustomSectionTracked)}
              </div>

              {/* ── MORE INFO TAB ── */}
              <div style={{ display: activeTab === "More Info" ? "flex" : "none", flexDirection: "column", gap: "20px" }}>
                {!isSectionHidden('more_info') && (
                  <div
                    className="so-card"
                    data-section="more_info"
                    data-section-label="More Info"
                    data-section-columns="2"
                    style={{ order: getSectionOrder('more_info', 9) }}
                  >
                    <div className="so-card-header">
                      <div className="so-section-badge">{sectionNumbers['more_info'] || '09'}</div>
                      <span className="so-card-title">
                        {getSectionProperty('more_info', { label: 'More Info' }).label}
                        {getSectionProperty('more_info', {}).mandatory && <span className="so-star">*</span>}
                      </span>
                    </div>
                    <div id="slot-section-more_info" className="section-dynamic-slot" style={{ display: 'contents' }}></div>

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
                                <label className="so-label">
                                  {getFieldProperty('status', { label: 'Status' }).label}
                                  {(isFieldRequired('status') || true) && <span style={{ color: "#ef4444" }}>*</span>}
                                </label>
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
                                  <label className="so-label">
                                    {getFieldProperty('permit_number', { label: 'Permit Number' }).label}
                                    {isFieldRequired('permit_number') && <span className="so-star">*</span>}
                                  </label>
                                  <input type="text" className="so-input" value={form.permit_number} onChange={(e) => handleChange("permit_number", e.target.value)} readOnly={isFieldReadOnly('permit_number')} />
                                </div>
                              )}
                            </CustomFormField>

                            <CustomFormField fieldname="reverse_charge_applicable_vat1" section="more_info" customization={purchaseOrderCustom} label="Reverse Charge Applicable (VAT)" defaultOrder={3} showLabel={false}>
                              {!isFieldHidden('reverse_charge_applicable_vat1') && (
                                <div className="so-fg" style={{ marginBottom: '16px', order: getFieldOrder('reverse_charge_applicable_vat1', 3) }}>
                                  <label className="so-label">
                                    {getFieldProperty('reverse_charge_applicable_vat1', { label: 'Reverse Charge Applicable' }).label}
                                    {isFieldRequired('reverse_charge_applicable_vat1') && <span className="so-star">*</span>}
                                  </label>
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
                                  <label className="so-label">
                                    {getFieldProperty('recoverable_standard_rated_expenses', { label: 'Recoverable Standard Rated Expenses (AED)' }).label}
                                    {isFieldRequired('recoverable_standard_rated_expenses') && <span className="so-star">*</span>}
                                  </label>
                                  <input type="text" className="so-input" value={form.recoverable_standard_rated_expenses} onChange={(e) => handleChange("recoverable_standard_rated_expenses", e.target.value)} readOnly={isFieldReadOnly('recoverable_standard_rated_expenses')} />
                                </div>
                              )}
                            </CustomFormField>

                            <CustomFormField fieldname="reverse_charge_applicable_vat2" section="more_info" customization={purchaseOrderCustom} label="Reverse Charge Applicable" defaultOrder={5} showLabel={false}>
                              {!isFieldHidden('reverse_charge_applicable_vat2') && (
                                <div className="so-fg" style={{ order: getFieldOrder('reverse_charge_applicable_vat2', 5) }}>
                                  <label className="so-label">
                                    {getFieldProperty('reverse_charge_applicable_vat2', { label: 'Reverse Charge Applicable' }).label}
                                    {isFieldRequired('reverse_charge_applicable_vat2') && <span className="so-star">*</span>}
                                  </label>
                                  <select className="so-input" value={form.reverse_charge_applicable_vat2} onChange={(e) => handleChange("reverse_charge_applicable_vat2", e.target.value)} disabled={isFieldReadOnly('reverse_charge_applicable_vat2')}>
                                    <option value="N">N</option>
                                    <option value="Y">Y</option>
                                  </select>
                                </div>
                              )}
                            </CustomFormField>
                          </div>
                          <div></div>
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
                          <CustomFormField fieldname="is_internal_supplier" section="more_info" customization={purchaseOrderCustom} label="Is Internal Supplier" defaultOrder={6} showLabel={false}>
                            {!isFieldHidden('is_internal_supplier') && (
                              <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "14px", color: "#334155", cursor: "pointer", order: getFieldOrder('is_internal_supplier', 6) }}>
                                <input type="checkbox" checked={form.is_internal_supplier} onChange={(e) => handleChange("is_internal_supplier", e.target.checked)} style={{ width: "16px", height: "16px" }} disabled={isFieldReadOnly('is_internal_supplier')} />
                                {getFieldProperty('is_internal_supplier', { label: 'Is Internal Supplier' }).label}
                                {isFieldRequired('is_internal_supplier') && <span className="so-star">*</span>}
                              </label>
                            )}
                          </CustomFormField>
                        </div>
                      )}
                    </div>

                    {renderCustomFieldsForSection("more_info")}
                  </div>
                )}
                {getCustomSectionsAfter('more_info').map(renderCustomSectionTracked)}
              </div></div>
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
            onSave={() => purchaseOrderCustom?.refreshCustomLayout?.()}
          />
        )}
</div>
    </>
  );
};

export default CreatePurchase;




