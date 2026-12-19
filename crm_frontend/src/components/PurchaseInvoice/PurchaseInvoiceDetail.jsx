import "../../styles/clp-theme.css";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation, useParams } from "react-router-dom";
import { ChevronDown, ChevronUp, ChevronRight, Plus, Barcode, Settings, MoreVertical, CreditCard, FileText, Copy, Check, DollarSign, Calendar, User, TrendingUp, Sparkles, Phone, Mail, Edit3, Trash2 } from "lucide-react";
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
import ClickToCopy from "../common/ClickToCopy";
import CustomizeFormModal from "../CustomizeFormModal";
import CustomFormField from "../common/CustomFormField";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";
import DynamicCustomField from "../common/DynamicCustomField";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import { toSnake } from "../../utils/metaEngine";
import { getShippingRuleLookup as getShippingRules } from "../../services/shippingRuleService";
import { getIncotermLookup as getIncoterms } from "../../services/incotermService";
import PermissionGuard from "../PermissionGuard";

const PurchaseInvoiceDetail = () => {
  const companyCurrency = useCompanyCurrency();
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams();

  const draftStorageKey = `piDetailDraft_${id}`;
  const returningStorageKey = `piDetailReturning_${id}`;
  const [initialSavedDraft] = useState(() => {
    const isReturning = sessionStorage.getItem(returningStorageKey) === 'true';
    if (!isReturning) return null;
    try {
      const raw = sessionStorage.getItem(draftStorageKey);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  });

  const navLinks = ["Details", "Payments", "Address & Contact", "Terms", "More Info"];
  const [isInvoiceIdCopied, setIsInvoiceIdCopied] = useState(false);
  const [openSummarySection, setOpenSummarySection] = useState("financials");
  const toggleSummarySection = (key) => setOpenSummarySection(prev => (prev === key ? null : key));

  const [activeTab, setActiveTab] = useState(() => (
    initialSavedDraft?.activeTab && navLinks.includes(initialSavedDraft.activeTab)
      ? initialSavedDraft.activeTab
      : "Details"
  ));

  // Collapsible sections for More Info tab
  const [isStatusOpen, setIsStatusOpen] = useState(false);
  const [isAccountingOpen, setIsAccountingOpen] = useState(true);
  const [isVatDetailsOpen, setIsVatDetailsOpen] = useState(false);
  const [isGstDetailsOpen, setIsGstDetailsOpen] = useState(false);
  const [isAdditionalInfoOpen, setIsAdditionalInfoOpen] = useState(false);

  // Connections State
  const [isSidebarConnectionsOpen, setIsSidebarConnectionsOpen] = useState(true);
  const [paymentEntryCount, setPaymentEntryCount] = useState(0);
  const [debitNoteCount, setDebitNoteCount] = useState(0);
  const [linkedPaymentEntries, setLinkedPaymentEntries] = useState([]);
  const [linkedDebitNotes, setLinkedDebitNotes] = useState([]);
  const allKnownPaymentIdsRef = useRef([]);
  const allKnownInvoiceIdsRef = useRef([]);
  const piMetaRef = useRef({ series: "", supplier: "" });

  // Collapsible states
  const [isSupplierInvoiceOpen, setIsSupplierInvoiceOpen] = useState(true);
  const [isCurrencyOpen, setIsCurrencyOpen] = useState(true);
  const [isItemsOpen, setIsItemsOpen] = useState(true);
  const [isTaxesOpen, setIsTaxesOpen] = useState(true);
  const [isTotalsOpen, setIsTotalsOpen] = useState(true);
  const [isAdditionalDiscountOpen, setIsAdditionalDiscountOpen] = useState(true);
  const [isAdvancePaymentsOpen, setIsAdvancePaymentsOpen] = useState(true);
  const [isWriteOffOpen, setIsWriteOffOpen] = useState(true);
  const [isAmendedDraft, setIsAmendedDraft] = useState(false);
  const [isDirty, setIsDirty] = useState(() => Boolean(initialSavedDraft) || sessionStorage.getItem(returningStorageKey) === 'true');
  const hasLoadedInvoiceRef = useRef(false);
  const [liveSummaryOpen, setLiveSummaryOpen] = useState({
    overview: true,
    totals: false,
    logistics: false
  });
  const toggleLiveSummarySection = (key) => {
    setLiveSummaryOpen(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const [form, setForm] = useState({
    series: "",
    date: new Date().toISOString().split("T")[0],
    supplier: "",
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
    print_heading: "",
    recoverable_standard_rated_expenses: "0.00",
    reverse_charge_applicable: "N",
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
    is_internal_supplier: false,
    remarks: "",
    supplier_group: "",
    custom_fields: {},
    ...(initialSavedDraft?.form || {})
  });

  const purchaseInvoiceCustom = useDocTypeCustomization("Purchase Invoice", {
    form, setForm, custom_fields: form?.custom_fields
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
    validateForm: validateInvoiceForm
  } = purchaseInvoiceCustom || {};

  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [discoveredSections, setDiscoveredSections] = useState([]);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);

  const handleOpenCustomize = () => {
    const formEl = document.getElementById('purchase-invoice-form');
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
    if (purchaseInvoiceCustom && typeof purchaseInvoiceCustom.getSectionCustomFields === 'function') {
      fields = purchaseInvoiceCustom.getSectionCustomFields(secKeyOrLabel);
    }
    if ((!fields || fields.length === 0) && purchaseInvoiceCustom?.customFields && purchaseInvoiceCustom.customFields.length > 0) {
      const targetNorm = String(secKeyOrLabel || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      fields = purchaseInvoiceCustom.customFields.filter(f => {
        const fSecNorm = String(f.section || '').toLowerCase().replace(/[^a-z0-9]/g, '');
        return fSecNorm === targetNorm || fSecNorm.includes(targetNorm) || targetNorm.includes(fSecNorm) ||
          (targetNorm.includes('detail') && (fSecNorm === '' || fSecNorm === 'default'));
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
    if (!purchaseInvoiceCustom?.sections || purchaseInvoiceCustom.sections.length === 0) return [];
    return purchaseInvoiceCustom.sections.filter(s => Boolean(s && s.is_custom));
  };

  const renderCustomSection = (sec, idx = 0) => {
    if (!sec || sec.hidden || purchaseInvoiceCustom?.isSectionHidden?.(sec.key)) return null;
    const badgeNum = String(idx + 9).padStart(2, '0');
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
            <span className="clp-section-number-badge">{badgeNum}</span>
            <div className="clp-section-title-wrap">
              <span className="clp-section-title">{sec.label || 'Custom Section'}</span>
              {sec.mandatory && <span style={{ color: '#ef4444', marginLeft: 4 }}>*</span>}
            </div>
          </div>
        </div>
        <div className="clp-section-body">
          <div className="grid-2">
            {renderCustomFieldsForSection(sec.key)}
          </div>
        </div>
      </div>
    );
  };

  const [items, setItems] = useState(() => (
    Array.isArray(initialSavedDraft?.items)
      ? initialSavedDraft.items
      : [{ id: Date.now(), item_code: "", qty: 0, uom: "Nos", rate: 0, amount: 0 }]
  ));
  const [advances, setAdvances] = useState(() => (
    Array.isArray(initialSavedDraft?.advances) ? initialSavedDraft.advances : []
  ));

  // Address mapped states
  const [addresses, setAddresses] = useState(() => (
    Array.isArray(initialSavedDraft?.addresses) ? initialSavedDraft.addresses : []
  ));
  const [addressSearchQuery, setAddressSearchQuery] = useState("");
  const [addressOptions, setAddressOptions] = useState([]);
  const [addressLoading, setAddressLoading] = useState(false);
  const [showAddressDropdown, setShowAddressDropdown] = useState(false);
  const [taxes, setTaxes] = useState(() => (
    Array.isArray(initialSavedDraft?.taxes)
      ? initialSavedDraft.taxes
      : [{ id: Date.now(), type: "", account_head: "", tax_rate: 0, amount: 0, total: 0 }]
  ));

  // Terms mapped states
  const [paymentTermsList, setPaymentTermsList] = useState([]);
  const [paymentTermTemplates, setPaymentTermTemplates] = useState([]);
  const [termsList, setTermsList] = useState([]);
  const [payment_schedule, setPaymentSchedule] = useState(() => (
    Array.isArray(initialSavedDraft?.payment_schedule) ? initialSavedDraft.payment_schedule : []
  ));
  const [tcDetails, setTcDetails] = useState(() => (
    initialSavedDraft?.tcDetails !== undefined ? initialSavedDraft.tcDetails : ""
  ));

  const [assignedTo, setAssignedTo] = useState("");
  const [isCreateDropdownOpen, setIsCreateDropdownOpen] = useState(false);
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

  const hasRestoredDetailDraftRef = useRef(Boolean(initialSavedDraft) || sessionStorage.getItem(returningStorageKey) === 'true');

  const savePiDetailDraft = () => {
    try {
      sessionStorage.setItem(returningStorageKey, 'true');
      sessionStorage.setItem(draftStorageKey, JSON.stringify({
        form,
        items,
        taxes,
        advances,
        payment_schedule,
        addresses,
        tcDetails,
        activeTab
      }));
    } catch (e) { /* ignore */ }
  };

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
    let restored = Boolean(initialSavedDraft);
    let nextFormPatch = {};

    if (location.state) {
      if (location.state.preservedForm) {
        nextFormPatch = { ...nextFormPatch, ...location.state.preservedForm };
        restored = true;
      }
      if (location.state.preservedItems) { setItems(location.state.preservedItems); restored = true; }
      if (location.state.preservedTaxes) { setTaxes(location.state.preservedTaxes); restored = true; }

      if (location.state.newSupplierValue) {
        nextFormPatch.supplier = location.state.newSupplierValue;
        setSuppliers(prev => {
          const exists = prev.some(s => (s.name || s.supplier_name) === location.state.newSupplierValue);
          return exists ? prev : [...prev, { name: location.state.newSupplierValue, supplier_name: location.state.newSupplierValue }];
        });
        restored = true;
      }
      if (location.state.newProject) {
        nextFormPatch.project = location.state.newProject;
        setProjects(prev => {
          const exists = prev.some(p => (p.name || p.project_name) === location.state.newProject);
          return exists ? prev : [...prev, { name: location.state.newProject, project_name: location.state.newProject }];
        });
        restored = true;
      }
      if (location.state.newCostCenterValue || location.state.newCostCenter) {
        const newCC = location.state.newCostCenterValue || location.state.newCostCenter;
        nextFormPatch.cost_center = newCC;
        setCostCenters(prev => {
          const exists = prev.some(c => (c.name || c.cost_center_name) === newCC);
          return exists ? prev : [...prev, { name: newCC, cost_center_name: newCC }];
        });
        restored = true;
      }
      setTimeout(() => window.history.replaceState({}, document.title), 400);
    }

    const newCostCenterSS = sessionStorage.getItem('newlyCreatedCostCenter');
    if (newCostCenterSS) {
      nextFormPatch.cost_center = newCostCenterSS;
      setCostCenters(prev => {
        const exists = prev.some(c => (c.name || c.cost_center_name) === newCostCenterSS);
        return exists ? prev : [...prev, { name: newCostCenterSS, cost_center_name: newCostCenterSS }];
      });
      setTimeout(() => sessionStorage.removeItem('newlyCreatedCostCenter'), 400);
      restored = true;
    }

    const newPriceList = location.state?.newPriceList || sessionStorage.getItem('newlyCreatedPriceList');
    if (newPriceList) {
      nextFormPatch.price_list = newPriceList;
      setPriceLists(prev => {
        const exists = prev.some(p => (p.name || p.price_list_name) === newPriceList);
        return exists ? prev : [...prev, { name: newPriceList, price_list_name: newPriceList }];
      });
      setTimeout(() => sessionStorage.removeItem('newlyCreatedPriceList'), 400);
      restored = true;
    }

    const newTaxCategory = sessionStorage.getItem('newlyCreatedTaxCategory');
    if (newTaxCategory) {
      nextFormPatch.tax_category = newTaxCategory;
      setTaxCategories(prev => {
        const exists = prev.some(t => (t.name || t.tax_category_name || t.title) === newTaxCategory);
        return exists ? prev : [...prev, { name: newTaxCategory, tax_category_name: newTaxCategory, title: newTaxCategory }];
      });
      setTimeout(() => sessionStorage.removeItem('newlyCreatedTaxCategory'), 400);
      restored = true;
    }

    const newPurchaseTaxTemplate = sessionStorage.getItem('newlyCreatedPurchaseTaxesTemplate');
    if (newPurchaseTaxTemplate) {
      nextFormPatch.purchase_taxes_and_charges_template = newPurchaseTaxTemplate;
      const newPurchaseTaxTemplateId = sessionStorage.getItem('newlyCreatedPurchaseTaxesTemplateId');
      const newItem = { name: newPurchaseTaxTemplate, title: newPurchaseTaxTemplate };
      if (newPurchaseTaxTemplateId) newItem.id = newPurchaseTaxTemplateId;
      setPurchaseTaxesTemplates(prev => {
        const exists = prev.some(t => (t.name || t.title) === newPurchaseTaxTemplate);
        return exists ? prev : [...prev, newItem];
      });
      setTimeout(() => {
        sessionStorage.removeItem('newlyCreatedPurchaseTaxesTemplate');
        sessionStorage.removeItem('newlyCreatedPurchaseTaxesTemplateId');
      }, 400);
      fetchAndApplyTaxTemplate(newPurchaseTaxTemplate, [...purchaseTaxesTemplates, newItem], setTaxes);
      restored = true;
    }

    const newShippingRule = location.state?.newlyCreatedShippingRule || sessionStorage.getItem('newlyCreatedShippingRule');
    if (newShippingRule) {
      nextFormPatch.shipping_rule = newShippingRule;
      setShippingRules(prev => {
        const exists = prev.some(r => (r.shipping_rule_label || r.label || r.title || r.name) === newShippingRule);
        return exists ? prev : [...prev, { shipping_rule_label: newShippingRule, label: newShippingRule, name: newShippingRule }];
      });
      setTimeout(() => sessionStorage.removeItem('newlyCreatedShippingRule'), 400);
      restored = true;
    }

    const newIncoterm = location.state?.newlyCreatedIncoterm || sessionStorage.getItem('newlyCreatedIncoterm');
    if (newIncoterm) {
      nextFormPatch.incoterm = newIncoterm;
      setIncoterms(prev => {
        const exists = prev.some(inc => (inc.code || inc.title || inc.name) === newIncoterm);
        return exists ? prev : [...prev, { code: newIncoterm, title: newIncoterm, name: newIncoterm }];
      });
      setTimeout(() => sessionStorage.removeItem('newlyCreatedIncoterm'), 400);
      restored = true;
    }

    if (
      sessionStorage.getItem('itemTableCreatedItem') ||
      sessionStorage.getItem('newlyCreatedPaymentTermsTemplate') ||
      sessionStorage.getItem('newlyCreatedPaymentTerm') ||
      sessionStorage.getItem('newlyCreatedTerms')
    ) {
      restored = true;
    }

    if (restored) {
      hasRestoredDetailDraftRef.current = true;
      setIsDirty(true);
      if (Object.keys(nextFormPatch).length > 0) {
        setForm(prev => ({ ...prev, ...nextFormPatch }));
      }
      setTimeout(() => {
        sessionStorage.removeItem(returningStorageKey);
      }, 500);
    }
  }, [location.state]);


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
            const templates = Array.isArray(data) ? data : (data.data || []);
            setPurchaseTaxesTemplates(prev => mergeData(templates, prev, t => t.name || t.title || t.id));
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
            setShippingRules(prev => mergeData(list, prev, r => r.shipping_rule_label || r.label || r.title || r.name || r.id));
          })
          .catch(err => console.error("Error fetching shipping rules:", err));

        getIncoterms({ limit: 200 })
          .then(data => {
            const list = Array.isArray(data) ? data : (data?.data || data?.items || []);
            setIncoterms(prev => mergeData(list, prev, inc => inc.code || inc.title || inc.name || inc.id));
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
            setTimeout(() => {
              sessionStorage.removeItem('newlyCreatedPaymentTerm');
              sessionStorage.removeItem('newlyCreatedPaymentTermRowIndex');
            }, 400);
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
            setTimeout(() => sessionStorage.removeItem('newlyCreatedPaymentTermsTemplate'), 400);
          }
          setPaymentTermTemplates(prev => mergeData(finalTemplatesList, prev, p => p.name || p.template_name || p.id));
        });

        fetch(`${API_BASE_URL}/terms?t=${new Date().getTime()}`, { method: "GET", headers })
          .then(res => res.ok ? res.json() : [])
          .then(data => {
            const list = Array.isArray(data) ? data : (data.data || []);
            const newTerms = sessionStorage.getItem('newlyCreatedTerms');
            if (newTerms) {
              const matched = list.find(t => (t.title || t.name || String(t.id)) === newTerms);
              const finalList = matched ? list : [...list, { name: newTerms, title: newTerms }];
              setTermsList(prev => mergeData(finalList, prev, t => t.name || t.title || t.id));
              setForm(prev => ({ ...prev, tc_name: newTerms }));
              if (matched?.terms || matched?.description) {
                setTcDetails(matched.terms || matched.description);
              }
              setTimeout(() => sessionStorage.removeItem('newlyCreatedTerms'), 400);
            } else {
              setTermsList(prev => mergeData(list, prev, t => t.name || t.title || t.id));
            }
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

  useEffect(() => {
    if (!id || id === "new") return;
    const fetchInvoice = async () => {
      try {
        console.log("Fetching Purchase Invoice with ID:", id);
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        const res = await fetch(`${API_BASE_URL}/purchase-invoices/${id}`, {
          headers: { "Authorization": `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          const shouldPreserveDraft = hasRestoredDetailDraftRef.current || sessionStorage.getItem(returningStorageKey) === 'true' || Boolean(location.state?.preservedForm);
          // Don't overwrite the form if we're returning from a subpage with preserved data
          if (!shouldPreserveDraft) {
            const fmtMoney = (v) => (v !== null && v !== undefined && v !== "" && !isNaN(Number(v))) ? Number(v).toFixed(2) : "0.00";
            const fmtOptMoney = (v) => (v !== null && v !== undefined && v !== "" && !isNaN(Number(v))) ? Number(v).toFixed(2) : "";
            setForm(prev => ({
              ...prev,
              ...data,
              taxes_and_charges_added: fmtMoney(data.taxes_and_charges_added),
              taxes_and_charges_deducted: fmtMoney(data.taxes_and_charges_deducted),
              total_taxes_and_charges: fmtMoney(data.total_taxes_and_charges),
              grand_total: fmtMoney(data.grand_total),
              total_advance: fmtMoney(data.total_advance),
              base_amount: fmtMoney(data.base_amount),
              additional_discount_amount: fmtMoney(data.additional_discount_amount),
              write_off_amount: fmtMoney(data.write_off_amount),
              recoverable_standard_rated_expenses: fmtMoney(data.recoverable_standard_rated_expenses),
              availed_itc_integrated_tax: fmtOptMoney(data.availed_itc_integrated_tax),
              availed_itc_central_tax: fmtOptMoney(data.availed_itc_central_tax),
              availed_itc_state_tax: fmtOptMoney(data.availed_itc_state_tax),
              availed_itc_cess: fmtOptMoney(data.availed_itc_cess)
            }));
          }
          if (!shouldPreserveDraft && data.items && !location.state?.preservedItems) setItems(data.items);
          if (!shouldPreserveDraft && data.taxes && !location.state?.preservedTaxes) setTaxes(data.taxes);
          if (!shouldPreserveDraft && data.payment_schedule) setPaymentSchedule(data.payment_schedule);
          if (!shouldPreserveDraft && Array.isArray(data.advances)) setAdvances(data.advances);
          if (!shouldPreserveDraft && data.addresses) setAddresses(data.addresses);
          if (!shouldPreserveDraft && data.tc_details !== undefined && data.tc_details !== null) setTcDetails(data.tc_details);

          piMetaRef.current = {
            series: data.series || "",
            supplier: data.supplier || ""
          };
          fetchConnections(data);
          setTimeout(() => { hasLoadedInvoiceRef.current = true; }, 300);
        }
      } catch (err) {
        console.error("Error fetching purchase invoice:", err);
      }
    };
    fetchInvoice();
  }, [id]);

  useEffect(() => {
    if (hasLoadedInvoiceRef.current) {
      setIsDirty(true);
    }
  }, [items, taxes, advances, payment_schedule, addresses, tcDetails]);

  const fetchConnections = async (piOverride = null) => {
    if (!id || id === "new") return;
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const headers = { ...(token && { "Authorization": `Bearer ${token}` }) };
      const piIdStr = String(id);
      const piSeries = piOverride?.series ?? form.series ?? piMetaRef.current.series ?? "";

      const [peRes, invRes] = await Promise.all([
        fetch(`${API_BASE_URL}/payment-entries/?limit=1000`, { headers }).catch(() => null),
        fetch(`${API_BASE_URL}/purchase-invoices/`, { headers }).catch(() => null)
      ]);

      if (peRes && peRes.ok) {
        const peData = await peRes.json();
        const allPayments = Array.isArray(peData) ? peData : (peData.data || peData.items || []);
        allKnownPaymentIdsRef.current = allPayments.map(pe => String(pe.id));

        try { sessionStorage.removeItem("pi_pending_payment_link"); } catch (e) { }

        const piKeys = Array.from(new Set([
          piIdStr,
          piOverride?.id ? String(piOverride.id) : "",
          form.id ? String(form.id) : "",
          piSeries ? String(piSeries) : ""
        ].filter(Boolean)));
        const piKeySet = new Set(piKeys);

        let storedPeIds = [];
        piKeys.forEach(k => {
          try {
            const parsed = JSON.parse(localStorage.getItem(`pi_linked_payments_${k}`) || "[]");
            if (Array.isArray(parsed)) {
              parsed.forEach(peId => storedPeIds.push(String(peId)));
            }
          } catch (e) { }
        });

        const storedPeSet = new Set(storedPeIds);
        const peMap = new Map();
        const newlyObservedIds = [];
        allPayments.forEach(pe => {
          if (pe.status !== "Submitted" && pe.docstatus !== 1 && pe.doc_status !== "Submitted") return;
          const matchesStored = storedPeSet.has(String(pe.id));
          const matchesPI = Boolean(pe.purchase_invoice_id && piKeySet.has(String(pe.purchase_invoice_id)));
          const matchesRef = Boolean(
            Array.isArray(pe.references) &&
            pe.references.some(r =>
              r &&
              String(r.reference_doctype || "").toLowerCase() === "purchase invoice" &&
              piKeySet.has(String(r.reference_name || ""))
            )
          );
          if (matchesStored || matchesPI || matchesRef) {
            peMap.set(String(pe.id), pe);
            if ((matchesPI || matchesRef) && !matchesStored) {
              newlyObservedIds.push(String(pe.id));
            }
          }
        });
        if (newlyObservedIds.length > 0) {
          const merged = Array.from(new Set([...storedPeIds, ...newlyObservedIds]));
          piKeys.forEach(k => {
            try {
              localStorage.setItem(`pi_linked_payments_${k}`, JSON.stringify(merged));
            } catch (e) { }
          });
        }
        const matchedPayments = Array.from(peMap.values()).sort((a, b) => Number(b.id) - Number(a.id));
        setLinkedPaymentEntries(matchedPayments);
        setPaymentEntryCount(matchedPayments.length);
      }

      if (invRes && invRes.ok) {
        const invData = await invRes.json();
        const allInvoices = Array.isArray(invData) ? invData : (invData.data || invData.items || []);
        allKnownInvoiceIdsRef.current = allInvoices.map(inv => String(inv.id));

        try { sessionStorage.removeItem("pi_pending_debit_note_link"); } catch (e) { }

        const piKeys = Array.from(new Set([
          piIdStr,
          piOverride?.id ? String(piOverride.id) : "",
          form.id ? String(form.id) : "",
          piSeries ? String(piSeries) : ""
        ].filter(Boolean)));
        let storedDnIds = [];
        piKeys.forEach(k => {
          try {
            const parsed = JSON.parse(localStorage.getItem(`pi_linked_debit_notes_${k}`) || "[]");
            if (Array.isArray(parsed)) {
              parsed.forEach(dnId => storedDnIds.push(String(dnId)));
            }
          } catch (e) { }
        });

        const isDebitNoteRecord = (inv) => Boolean(inv.is_return || (inv.grand_total !== undefined && Number(inv.grand_total) < 0));

        const storedDnSet = new Set(storedDnIds);
        const dnMap = new Map();
        allInvoices.forEach(inv => {
          if (String(inv.id) === piIdStr || !isDebitNoteRecord(inv)) return;
          if (inv.status !== "Submitted" && inv.doc_status !== "Submitted") return;
          const matchesStored = storedDnSet.has(String(inv.id));
          const matchesReturnAgainst = Boolean(inv.return_against && (String(inv.return_against) === piIdStr || (piSeries && String(inv.return_against) === piSeries)));
          if (matchesStored || matchesReturnAgainst) {
            dnMap.set(String(inv.id), inv);
          }
        });
        const matchedDebitNotes = Array.from(dnMap.values()).sort((a, b) => Number(b.id) - Number(a.id));
        setLinkedDebitNotes(matchedDebitNotes);
        setDebitNoteCount(matchedDebitNotes.length);
      }
    } catch (err) {
      console.error("Error fetching purchase invoice connections:", err);
    }
  };

  useEffect(() => {
    if (activeTab === "More Info") {
      fetchConnections();
    }
  }, [activeTab]);

  useEffect(() => {
    const handleRefreshOnReturn = () => {
      if (document.visibilityState === undefined || document.visibilityState === "visible") {
        fetchConnections();
      }
    };
    window.addEventListener("focus", handleRefreshOnReturn);
    window.addEventListener("pageshow", handleRefreshOnReturn);
    document.addEventListener("visibilitychange", handleRefreshOnReturn);
    return () => {
      window.removeEventListener("focus", handleRefreshOnReturn);
      window.removeEventListener("pageshow", handleRefreshOnReturn);
      document.removeEventListener("visibilitychange", handleRefreshOnReturn);
    };
  }, [id]);

  const handleCreatePaymentEntry = () => {
    navigate('/payment-entries/new', {
      state: { sourceData: { ...form, id, items, taxes, payment_schedule, advances, isFromPurchaseInvoice: true } }
    });
  };

  const handleCreateDebitNote = () => {
    navigate('/purchase-invoices/new', {
      state: { sourceData: { ...form, items, taxes, payment_schedule, addresses, isFromPurchaseInvoice: true, is_return: true, original_invoice_id: id, return_against: form.series || String(id || '') } }
    });
  };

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
    if (hasLoadedInvoiceRef.current) setIsDirty(true);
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

  const handleAmendDocument = async () => {
    if (!window.confirm("Are you sure you want to amend this purchase invoice? It will revert to a draft.")) return;
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/purchase-invoices/${id}/amend`, {
        method: "POST",
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok) {
        setForm(prev => ({ ...prev, status: "Draft", amended_from: String(id) }));
        setIsAmendedDraft(true);
      } else {
        const errorData = await res.json();
        alert(`Failed to amend: ${errorData.detail || "Unknown error"}`);
      }
    } catch (e) {
      alert("Error amending document.");
    }
  };

  const handleSave = async (newStatus) => {
    const statusBeingSaved = (typeof newStatus === "string" && newStatus) ? newStatus : (form?.status || "");
    if (statusBeingSaved === "Submitted") {
      const confirmSubmit = window.confirm("Would you like to submit?");
      if (!confirmSubmit) return;
    }

    if (typeof validateInvoiceForm === 'function' && !validateInvoiceForm()) return;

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

    const formatDate = (dateStr) => {
      if (!dateStr || dateStr === "") return null;
      if (dateStr.includes('-')) {
        const parts = dateStr.split('-');
        if (parts[0].length === 4) return dateStr;
        if (parts.length === 3) return `${parts[2]}-${parts[1]}-${parts[0]}  .ls-record-sidebar-wrap > div {
    border: none !important;
    box-shadow: none !important;
    background: transparent !important;
    padding: 0 8px !important;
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

  /* ── Connections Body, Grid & Cards ── */
  .connections-body {
    padding: 16px 20px;
  }
  .connections-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 12px;
  }
  .connection-card {
    background: var(--clp-card-subtle, var(--lp-bg-card-secondary, #f8fafc));
    border: 1px solid var(--clp-border, var(--lp-border, #e2e8f0));
    border-radius: 10px;
    padding: 12px 14px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    transition: all 0.15s ease;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.03);
  }
  .connection-card:hover {
    border-color: var(--clp-input-hover, #94a3b8);
  }
  .connection-card-left {
    display: flex;
    align-items: center;
    gap: 10px;
    cursor: pointer;
    flex: 1;
    min-width: 0;
  }
  .connection-icon-box {
    width: 34px;
    height: 34px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .connection-title {
    font-size: 13px;
    font-weight: 600;
    color: var(--clp-text-primary, var(--lp-text-primary, #0f172a));
  }
  .connection-subtitle {
    font-size: 11px;
    color: var(--clp-text-muted, var(--lp-text-muted, #64748b));
    margin-top: 2px;
  }
  .connection-actions {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .connection-count-badge {
    font-size: 11px;
    font-weight: 700;
    color: #ffffff;
    padding: 2px 8px;
    border-radius: 10px;
    min-width: 20px;
    text-align: center;
  }
  .connection-add-btn {
    background: var(--clp-card-bg, var(--lp-btn-secondary-bg, #ffffff));
    border: 1px solid var(--clp-border, var(--lp-btn-secondary-border, #e2e8f0));
    border-radius: 6px;
    width: 28px;
    height: 28px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    color: var(--clp-text-secondary, var(--lp-text-secondary, #475569));
    transition: all 0.15s;
    padding: 0;
    font-size: 16px;
    line-height: 1;
  }
  .connection-add-btn:hover {
    border-color: var(--clp-primary, #2563eb);
    color: var(--clp-primary, #2563eb);
  }
  .clp-section-desc {
    font-size: 11.5px;
    font-weight: 400;
    color: var(--clp-text-muted);
    line-height: 1.35;
  }
`;
      }
      return dateStr;
    };

    const payload = {
      ...form,
      status: newStatus || form.status,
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
      })),
      custom_fields: { ...(form.custom_fields || {}) }
    };

    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/purchase-invoices/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        const responseData = await res.json();
        sessionStorage.removeItem(draftStorageKey);
        sessionStorage.removeItem(returningStorageKey);
        hasRestoredDetailDraftRef.current = false;
        let msg = "Purchase Invoice saved successfully!";
        if (newStatus === "Submitted") msg = "Purchase Invoice submitted successfully!";
        if (newStatus === "Cancelled") msg = "Purchase Invoice cancelled successfully!";
        if (newStatus === "Draft") msg = "Purchase Invoice amended successfully!";
        alert(msg);

        if (responseData.series && responseData.series !== id) {
          navigate(`/purchase-invoices/${responseData.series}`);
        } else {
          setForm(prev => ({ ...prev, status: newStatus || prev.status, series: responseData.series || prev.series }));
        }
        if (!newStatus || newStatus === "Draft") {
          setIsAmendedDraft(false);
          setIsDirty(false);
        }
      } else {
        const err = await res.json();
        alert(`Failed to save: ${err.detail || err.message || "Unknown error"}`);
      }
    } catch (e) {
      console.error(e);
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

  .pl-form-shell.clp-page--detail .clp-btn-submit,
  .pl-form-shell.clp-page--detail .clp-btn-submit:hover {
    background: #2563eb !important;
    color: #ffffff !important;
    border: 1px solid #2563eb !important;
    border-radius: 8px !important;
    box-shadow: none !important;
    transform: none !important;
    transition: none !important;
  }

  .pl-form-shell.clp-page--detail .clp-btn-amend,
  .pl-form-shell.clp-page--detail .clp-btn-amend:hover {
    background: #f59e0b !important;
    color: #ffffff !important;
    border: 1px solid #f59e0b !important;
    border-radius: 8px !important;
    box-shadow: none !important;
    transform: none !important;
    transition: none !important;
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
    gap: 12px;
    min-width: 0;
    flex: 1 1 auto;
  }
  .clp-title, .pl-title {
    font-size: 14.5px;
    font-weight: 700;
    color: #0f172a;
    letter-spacing: -0.01em;
    margin: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    font-family: 'DM Sans', sans-serif;
  }
  html[data-theme="dark"] .clp-title,
  [data-theme="dark"] .clp-title,
  html[data-theme="dark"] .pl-title,
  [data-theme="dark"] .pl-title {
    color: #ffffff;
  }

  .clp-status-pill, .pl-status-pill {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 2px 9px;
    border-radius: 6px;
    font-size: 10.5px;
    font-weight: 600;
    background: var(--clp-btn-ghost-bg, #f1f5f9);
    color: var(--clp-text-secondary, #475569);
    border: 1px solid var(--clp-border, #e2e8f0);
    letter-spacing: 0.02em;
    white-space: nowrap;
    flex-shrink: 0;
  }
  .clp-status-dot, .pl-status-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #F59E0B;
    flex-shrink: 0;
  }
  .clp-status-pill.status-submitted, .pl-status-pill.status-submitted {
    background: rgba(16, 185, 129, 0.1);
    color: #059669;
    border-color: rgba(16, 185, 129, 0.2);
  }
  .clp-status-pill.status-submitted .clp-status-dot,
  .pl-status-pill.status-submitted .pl-status-dot {
    background: #10b981;
  }
  .clp-status-pill.status-cancelled, .pl-status-pill.status-cancelled {
    background: rgba(239, 68, 68, 0.1);
    color: #dc2626;
    border-color: rgba(239, 68, 68, 0.2);
  }
  .clp-status-pill.status-cancelled .clp-status-dot,
  .pl-status-pill.status-cancelled .pl-status-dot {
    background: #ef4444;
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

  /* Red Cancel Button */
  .cancel-btn {
    background-color: #e3242b;
    color: #ffffff;
    border: none;
    border-radius: 6px;
    padding: 0 12px;
    height: 27px;
    font-weight: 600;
    font-size: 11px;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 5px;
    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    box-shadow: 0 1px 2px rgba(227, 36, 43, 0.2);
    user-select: none;
    outline: none;
    white-space: nowrap;
  }
  .cancel-btn:hover:not(:disabled) {
    background-color: #cf1d24;
    box-shadow: 0 2px 6px rgba(227, 36, 43, 0.35);
    transform: translateY(-0.5px);
  }
  .cancel-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  /* 3D Primary Button (Blue in Light Theme, Black in Dark Theme) */
  .primary-btn-3d {
    all: unset;
    cursor: pointer;
    position: relative;
    border-radius: 6px;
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
    display: flex;
    align-items: center;
    gap: 5px;
    white-space: nowrap !important;
  }
  .primary-btn-3d:hover .button-inner span {
    transform: scale(0.975);
  }
  .primary-btn-3d:active .button-inner {
    transform: scale(0.975);
  }

  html[data-theme="light"] .primary-btn-3d,
  [data-theme="light"] .primary-btn-3d,
  :root:not([data-theme="dark"]) .primary-btn-3d {
    background-color: rgba(37, 99, 235, 0.25) !important;
    box-shadow: -0.08em -0.08em 0.08em -0.04em rgba(37, 99, 235, 0.2), 0.025em 0.025em 0.05em 0 rgba(15, 23, 42, 0.12) !important;
  }
  html[data-theme="light"] .primary-btn-3d .button-outer,
  [data-theme="light"] .primary-btn-3d .button-outer,
  :root:not([data-theme="dark"]) .primary-btn-3d .button-outer {
    box-shadow: 0 0.03em 0.03em -0.01em rgba(30, 58, 138, 0.35), 0 0.01em 0.01em -0.01em rgba(30, 58, 138, 0.25), 0.08em 0.15em 0.08em -0.01em rgba(37, 99, 235, 0.15) !important;
  }
  html[data-theme="light"] .primary-btn-3d:hover .button-outer,
  [data-theme="light"] .primary-btn-3d:hover .button-outer,
  :root:not([data-theme="dark"]) .primary-btn-3d:hover .button-outer {
    box-shadow: 0 0 0 0 rgba(30, 58, 138, 0.6), 0 0 0 0 rgba(30, 58, 138, 0.4), 0 0 0 0 rgba(37, 99, 235, 0.25) !important;
  }
  html[data-theme="light"] .primary-btn-3d .button-inner,
  [data-theme="light"] .primary-btn-3d .button-inner,
  :root:not([data-theme="dark"]) .primary-btn-3d .button-inner {
    height: 27px !important;
    min-height: 27px !important;
    padding: 0 11px !important;
    background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%) !important;
    border: 1px solid rgba(255, 255, 255, 0.45) !important;
    box-shadow: 0 1px 4px rgba(37, 99, 235, 0.22), inset 0 1px 1px rgba(255, 255, 255, 0.5), inset 0 -1px 1px rgba(15, 23, 42, 0.18) !important;
  }
  html[data-theme="light"] .primary-btn-3d .button-inner span,
  [data-theme="light"] .primary-btn-3d .button-inner span,
  :root:not([data-theme="dark"]) .primary-btn-3d .button-inner span {
    font-size: 11px !important;
    gap: 5px !important;
    color: #ffffff !important;
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.25) !important;
    font-weight: 600 !important;
  }

  html[data-theme="dark"] .primary-btn-3d,
  [data-theme="dark"] .primary-btn-3d {
    background-color: rgba(255, 255, 255, 0.04) !important;
    box-shadow: -0.1em -0.1em 0.1em -0.05em rgba(255, 255, 255, 0.05), 0.03em 0.03em 0.06em 0 rgba(0, 0, 0, 0.6) !important;
  }
  html[data-theme="dark"] .primary-btn-3d .button-outer,
  [data-theme="dark"] .primary-btn-3d .button-outer {
    box-shadow: 0 0.03em 0.06em -0.01em rgba(0, 0, 0, 0.8), 0 0.01em 0.02em -0.01em rgba(0, 0, 0, 0.7), 0.1em 0.2em 0.1em -0.02em rgba(0, 0, 0, 0.5) !important;
  }
  html[data-theme="dark"] .primary-btn-3d:hover .button-outer,
  [data-theme="dark"] .primary-btn-3d:hover .button-outer {
    box-shadow: 0 0 0 0 rgba(0, 0, 0, 1), 0 0 0 0 rgba(0, 0, 0, 0.9), 0 0 0 0 rgba(0, 0, 0, 0.7) !important;
  }
  html[data-theme="dark"] .primary-btn-3d .button-inner,
  [data-theme="dark"] .primary-btn-3d .button-inner {
    height: 27px !important;
    min-height: 27px !important;
    padding: 0 11px !important;
    background-image: linear-gradient(135deg, #182330 0%, #0d1520 50%, #080d14 100%) !important;
    border: 1px solid rgba(255, 255, 255, 0.12) !important;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.6), inset 0 1px 1px rgba(255, 255, 255, 0.15), inset 0 -1px 2px rgba(0, 0, 0, 0.8) !important;
  }
  html[data-theme="dark"] .primary-btn-3d:hover .button-outer,
  [data-theme="dark"] .primary-btn-3d:hover .button-outer {
    box-shadow: 0 0 0 0 rgba(0, 0, 0, 1), 0 0 0 0 rgba(0, 0, 0, 0.9), 0 0 0 0 rgba(0, 0, 0, 0.7) !important;
  }
  html[data-theme="dark"] .primary-btn-3d .button-inner,
  [data-theme="dark"] .primary-btn-3d .button-inner {
    height: 27px !important;
    min-height: 27px !important;
    padding: 0 11px !important;
    background-image: linear-gradient(135deg, #182330 0%, #0d1520 50%, #080d14 100%) !important;
    border: 1px solid rgba(255, 255, 255, 0.12) !important;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.6), inset 0 1px 1px rgba(255, 255, 255, 0.15), inset 0 -1px 2px rgba(0, 0, 0, 0.8) !important;
  }
  html[data-theme="dark"] .primary-btn-3d .button-inner span,
  [data-theme="dark"] .primary-btn-3d .button-inner span {
    font-size: 11px !important;
    gap: 5px !important;
    color: #ffffff !important;
    text-shadow: rgba(0, 0, 0, 0.5) 0 1px 2px !important;
    font-weight: 600 !important;
  }

  /* Horizontal Tabs / Stepper Bar */
  .clp-stepper-bar {
    display: flex;
    align-items: center;
    gap: 8px;
    overflow-x: auto !important;
    overflow-y: hidden !important;
    padding: 2px 2px 8px 2px;
    scrollbar-width: none !important;
    -ms-overflow-style: none;
    -webkit-overflow-scrolling: touch !important;
    width: 100%;
    box-sizing: border-box;
    flex-shrink: 0;
  }
  .clp-stepper-bar::-webkit-scrollbar { display: none !important; }

  .clp-step-item {
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    gap: 8px !important;
    padding: 0 14px !important;
    height: 36px !important;
    min-height: 36px !important;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    user-select: none;
    white-space: nowrap !important;
    flex: 1 0 auto !important;
    min-width: max-content !important;
    box-sizing: border-box;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.03);
  }
  .clp-step-item:not(.active):hover {
    background: #f8fafc;
    border-color: #cbd5e1;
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
    font-size: 13px !important;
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
    overflow: visible;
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

  .clp-section-card {
    background: var(--pl-card-bg);
    border: 1px solid var(--pl-card-border);
    border-radius: 10px;
    box-shadow: var(--pl-card-shadow);
    transition: border-color 0.2s ease, box-shadow 0.2s ease;
    overflow: visible;
    width: 100%;
    box-sizing: border-box;
  }
  .clp-section-card:hover {
    border-color: var(--clp-input-hover);
  }

  .clp-section-header {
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
     HEADINGS & SECTION STYLES (MATCHING BOM / CREATE PO EXACTLY)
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
    border: 0;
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
     INPUT FIELDS & SELECTS (MATCHING CREATE PURCHASE ORDER)
     ================================================================ */
  .pl-input, .pl-select, .so-input, .so-select, .clp-input, .clp-select {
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
  .pl-input:focus, .pl-input.dropdown-open, .pl-select:focus, .so-input:focus, .so-select:focus, .clp-input:focus, .clp-select:focus {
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
  .pl-input:disabled, .pl-input[readonly], .so-input:disabled, .so-input[readonly], .clp-input:disabled, .clp-input[readonly] {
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
    width: 15px !important;
    height: 15px !important;
    cursor: pointer;
    accent-color: #2563eb !important;
    border-radius: 4px;
    margin: 0;
  }
  html[data-theme="dark"] .pl-checkbox,
  [data-theme="dark"] .pl-checkbox,
  html[data-theme="dark"] .pl-form-shell input[type="checkbox"],
  [data-theme="dark"] .pl-form-shell input[type="checkbox"],
  html[data-theme="dark"] .so-table input[type="checkbox"],
  [data-theme="dark"] .so-table input[type="checkbox"] {
    accent-color: #00A878 !important;
  }

  /* Table styles matching Create Purchase Order */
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

  /* Table Input Fields matching Create Purchase Order */
  .pl-table-input, input.so-ti, .pst-input {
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
  .pl-table-input:focus, input.so-ti:focus, .pst-input:focus {
    border-color: #3b82f6 !important;
    box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.2) !important;
  }
  html[data-theme="dark"] .pl-table-input:focus,
  [data-theme="dark"] .pl-table-input:focus,
  html[data-theme="dark"] input.so-ti:focus,
  [data-theme="dark"] input.so-ti:focus,
  html[data-theme="dark"] .pst-input:focus,
  [data-theme="dark"] .pst-input:focus {
    border-color: #00A878 !important;
    box-shadow: 0 0 0 2px rgba(0, 168, 120, 0.25) !important;
  }

  /* Rate Input Box Wrapper (div.so-ti) in Item Table */
  div.so-ti {
    display: flex !important;
    align-items: center !important;
    justify-content: space-between !important;
    height: 28px !important;
    padding: 0 8px !important;
    background: var(--pl-table-input-bg) !important;
    border: 1px solid var(--pl-table-input-border) !important;
    border-radius: 6px !important;
    box-sizing: border-box !important;
    gap: 6px !important;
    overflow: hidden !important;
    transition: border-color 0.15s, box-shadow 0.15s !important;
  }
  div.so-ti:focus-within {
    border-color: #3b82f6 !important;
    box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.2) !important;
  }
  html[data-theme="dark"] div.so-ti:focus-within,
  [data-theme="dark"] div.so-ti:focus-within {
    border-color: #00A878 !important;
    box-shadow: 0 0 0 2px rgba(0, 168, 120, 0.25) !important;
  }
  div.so-ti > span {
    white-space: nowrap !important;
    flex-shrink: 0 !important;
    font-size: 11px !important;
    color: var(--pl-text-muted, #94a3b8) !important;
    line-height: 1 !important;
    display: inline-flex !important;
    align-items: center !important;
    user-select: none !important;
  }
  div.so-ti > input,
  div.so-ti input[type="number"],
  div.so-ti input {
    height: 100% !important;
    min-height: 24px !important;
    line-height: 24px !important;
    padding: 0 !important;
    margin: 0 !important;
    border: none !important;
    outline: none !important;
    background: transparent !important;
    text-align: right !important;
    font-size: 11.5px !important;
    color: var(--pl-table-input-text, #0f172a) !important;
    min-width: 0 !important;
    width: 100% !important;
    flex: 1 1 auto !important;
    box-shadow: none !important;
    -moz-appearance: textfield !important;
  }
  div.so-ti input::-webkit-outer-spin-button,
  div.so-ti input::-webkit-inner-spin-button {
    -webkit-appearance: none !important;
    margin: 0 !important;
  }
  html[data-theme="dark"] div.so-ti > input,
  [data-theme="dark"] div.so-ti > input {
    color: var(--pl-table-input-text, #ffffff) !important;
  }

  /* Table Select Dropdowns (Type, Account Head, Payment Term) matching Create Purchase Order */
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
    justify-content: space-between !important;
    height: 28px !important;
    padding: 0 8px !important;
    font-size: 11.5px !important;
    color: var(--pl-td-color) !important;
    background: var(--pl-table-input-bg) !important;
    border-radius: 6px !important;
    border: 1px solid transparent !important;
    box-sizing: border-box !important;
    gap: 6px !important;
  }
  .ro-cell > span {
    white-space: nowrap !important;
    line-height: 1 !important;
  }
  .ro-cell > span:first-child {
    flex-shrink: 0 !important;
    font-size: 11px !important;
  }
  .ro-cell > span:last-child {
    text-align: right !important;
    flex: 1 1 auto !important;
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

  /* Secondary Buttons */
  .pl-btn-secondary, .so-btn-ghost {
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    gap: 5px !important;
    height: 28px !important;
    min-height: 28px !important;
    padding: 0 12px !important;
    border-radius: 6px !important;
    border: 1px solid var(--pl-btn-secondary-border);
    background: var(--pl-btn-secondary-bg);
    color: var(--pl-btn-secondary-text);
    font-size: 11.5px !important;
    font-weight: 600 !important;
    cursor: pointer !important;
    transition: all 0.15s ease !important;
    outline: none !important;
    white-space: nowrap !important;
    font-family: inherit !important;
  }
  .pl-btn-secondary:hover, .so-btn-ghost:hover {
    background: var(--pl-btn-secondary-hover-bg);
    border-color: #94a3b8;
  }

  .pl-btn-submit {
    color: #059669 !important;
    border: 1px solid rgba(16, 185, 129, 0.3) !important;
    background: rgba(16, 185, 129, 0.08) !important;
  }
  .pl-btn-submit:hover {
    background: rgba(16, 185, 129, 0.16) !important;
    border-color: rgba(16, 185, 129, 0.5) !important;
    color: #047857 !important;
  }

  .pl-btn-cancel {
    color: #dc2626 !important;
    border: 1px solid rgba(239, 68, 68, 0.3) !important;
    background: rgba(239, 68, 68, 0.08) !important;
  }
  .pl-btn-cancel:hover {
    background: rgba(239, 68, 68, 0.16) !important;
    border-color: rgba(239, 68, 68, 0.5) !important;
    color: #b91c1c !important;
  }

  .pl-btn-amend {
    color: #2563eb !important;
    border: 1px solid rgba(37, 99, 235, 0.3) !important;
    background: rgba(37, 99, 235, 0.08) !important;
  }
  .pl-btn-amend:hover {
    background: rgba(37, 99, 235, 0.16) !important;
    border-color: rgba(37, 99, 235, 0.5) !important;
    color: #1d4ed8 !important;
  }

  .pl-btn-create {
    background: #2563eb !important;
    color: #ffffff !important;
    border: 1px solid #1d4ed8 !important;
    font-weight: 600;
    transition: all 0.2s ease;
  }
  .pl-btn-create:hover {
    background: #1d4ed8 !important;
    border-color: #1e40af !important;
  }
  html[data-theme="dark"] .pl-btn-create,
  [data-theme="dark"] .pl-btn-create,
  .dark .pl-btn-create {
    background: #00A878 !important;
    border-color: #008f66 !important;
    color: #ffffff !important;
  }
  html[data-theme="dark"] .pl-btn-create:hover,
  [data-theme="dark"] .pl-btn-create:hover,
  .dark .pl-btn-create:hover {
    background: #009368 !important;
    border-color: #007a57 !important;
    color: #ffffff !important;
  }

  /* Dropdown styles matching Create Purchase Order */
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

  /* ================================================================
     CONNECTIONS CARD (MATCHING PICKLIST / DESIGN SPEC)
     ================================================================ */
  .mr-conn-card {
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
    overflow: hidden;
  }
  .mr-conn-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    padding: 18px 20px 14px;
    border-bottom: 1px solid #f1f5f9;
  }
  .mr-conn-header-icon {
    width: 32px;
    height: 32px;
    border-radius: 8px;
    background: #eff6ff;
    border: 1px solid #bfdbfe;
    color: #2563eb;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    margin-top: 1px;
  }
  .mr-conn-title {
    font-size: 13.5px;
    font-weight: 700;
    color: #0f172a;
    font-family: 'DM Sans', sans-serif;
    line-height: 1.3;
  }
  .mr-conn-subtitle {
    font-size: 11.5px;
    color: #64748b;
    font-family: 'DM Sans', sans-serif;
    margin-top: 2px;
  }
  .mr-conn-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 20px;
    height: 52px;
    border-bottom: 1px solid #f1f5f9;
    transition: background 0.15s;
  }
  .mr-conn-row:last-child {
    border-bottom: none;
  }
  .mr-conn-row:hover {
    background: #f8fafc;
  }
  .mr-conn-label {
    font-size: 13.5px;
    font-weight: 600;
    color: #0f172a;
    font-family: 'DM Sans', sans-serif;
    cursor: pointer;
    flex: 1;
    user-select: none;
    transition: color 0.15s;
  }
  .mr-conn-label:hover {
    color: #2563eb;
  }
  .mr-conn-badge {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    background: #e2e8f0;
    color: #64748b;
    font-size: 12px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: 'DM Sans', sans-serif;
    cursor: pointer;
    transition: background 0.2s, color 0.2s;
    flex-shrink: 0;
  }
  .mr-conn-badge.has-count {
    background: #2563eb;
    color: #ffffff;
  }
  .mr-conn-plus {
    width: 28px;
    height: 28px;
    border-radius: 6px;
    border: 1px solid #cbd5e1;
    background: #ffffff;
    color: #475569;
    font-size: 18px;
    font-weight: 400;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.15s;
    line-height: 1;
    flex-shrink: 0;
    padding: 0;
  }
  .mr-conn-plus:hover {
    background: rgba(37, 99, 235, 0.1);
    color: #2563eb;
    border-color: #2563eb;
  }

  /* Connections Dark Mode Overrides */
  html[data-theme="dark"] .mr-conn-card,
  [data-theme="dark"] .mr-conn-card {
    background: #111726 !important;
    border-color: #1e293b !important;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2) !important;
  }
  html[data-theme="dark"] .mr-conn-header,
  [data-theme="dark"] .mr-conn-header {
    border-color: #1e293b !important;
  }
  html[data-theme="dark"] .mr-conn-header-icon,
  [data-theme="dark"] .mr-conn-header-icon {
    background: rgba(0, 168, 120, 0.15) !important;
    border-color: rgba(0, 168, 120, 0.35) !important;
    color: #34D399 !important;
  }
  html[data-theme="dark"] .mr-conn-header-icon svg,
  [data-theme="dark"] .mr-conn-header-icon svg {
    stroke: #34D399 !important;
    color: #34D399 !important;
  }
  html[data-theme="dark"] .mr-conn-title,
  [data-theme="dark"] .mr-conn-title {
    color: #ffffff !important;
  }
  html[data-theme="dark"] .mr-conn-subtitle,
  [data-theme="dark"] .mr-conn-subtitle {
    color: #94a3b8 !important;
  }
  html[data-theme="dark"] .mr-conn-row,
  [data-theme="dark"] .mr-conn-row {
    border-color: #172033 !important;
  }
  html[data-theme="dark"] .mr-conn-row:hover,
  [data-theme="dark"] .mr-conn-row:hover {
    background: #151e33 !important;
  }
  html[data-theme="dark"] .mr-conn-label,
  [data-theme="dark"] .mr-conn-label {
    color: #f1f5f9 !important;
  }
  html[data-theme="dark"] .mr-conn-label:hover,
  [data-theme="dark"] .mr-conn-label:hover {
    color: #34D399 !important;
  }
  html[data-theme="dark"] .mr-conn-badge,
  [data-theme="dark"] .mr-conn-badge {
    background: #1e293b !important;
    color: #94a3b8 !important;
  }
  html[data-theme="dark"] .mr-conn-badge.has-count,
  [data-theme="dark"] .mr-conn-badge.has-count {
    background: #00A878 !important;
    color: #ffffff !important;
  }
  html[data-theme="dark"] .mr-conn-plus,
  [data-theme="dark"] .mr-conn-plus {
    background: #111726 !important;
    border-color: #263445 !important;
    color: #94a3b8 !important;
  }
  html[data-theme="dark"] .mr-conn-plus:hover,
  [data-theme="dark"] .mr-conn-plus:hover {
    background: rgba(0, 168, 120, 0.2) !important;
    color: #34D399 !important;
    border-color: #00A878 !important;
  }

  /* Form Body & 2-Column Workspace (Exact from BOM Detail) */
  .pl-layout {
    display: flex;
    gap: 24px;
    width: 100%;
    align-items: flex-start;
    box-sizing: border-box;
  }
  .pl-main-column {
    flex: 1 1 0;
    min-width: 0;
    width: 100%;
  }
  .pl-summary-column {
    flex: 0 0 310px;
    min-width: 290px;
    position: sticky;
    top: 16px;
    align-self: flex-start;
    display: flex;
    flex-direction: column;
    gap: 16px;
    z-index: 20;
  }

  /* ===== ACCORDION LIVE SUMMARY & RECORD ACTIONS (EXACT FROM BOM DETAIL) ===== */
  .ls-panel {
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    overflow-y: auto;
    max-height: calc(100vh - 40px);
    box-shadow: 0 1px 4px rgba(15, 23, 42, 0.06);
    scrollbar-width: none;
    -ms-overflow-style: none;
  }
  .ls-panel::-webkit-scrollbar { display: none; }
  .ls-panel-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 13px 16px 11px;
    border-bottom: 1px solid #f1f5f9;
  }
  .ls-panel-title-wrap {
    display: flex;
    align-items: center;
    gap: 7px;
  }
  .ls-panel-icon {
    width: 24px;
    height: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 6px;
    flex-shrink: 0;
    background: #eff6ff !important;
    color: #2563eb !important;
  }
  .ls-panel-icon svg {
    stroke: #2563eb !important;
    color: #2563eb !important;
  }
  .ls-panel-heading {
    font-size: 11px;
    font-weight: 800;
    color: #0f172a;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    font-family: 'DM Sans', sans-serif;
  }
  .ls-panel-id {
    font-size: 11px;
    font-weight: 600;
    color: #94a3b8;
    letter-spacing: 0.02em;
    font-family: monospace;
  }

  .ls-section {
    border-bottom: 1px solid #f1f5f9;
  }
  .ls-section:last-child {
    border-bottom: none;
  }
  .ls-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 16px;
    cursor: pointer;
    transition: background 0.15s ease;
    gap: 8px;
    user-select: none;
  }
  .ls-row:hover {
    background: #f8fafc;
  }
  .ls-row-left {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
  }
  .ls-row-icon {
    width: 22px;
    height: 22px;
    border-radius: 5px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    background: #eff6ff !important;
    color: #2563eb !important;
  }
  .ls-row-icon svg {
    stroke: #2563eb !important;
    color: #2563eb !important;
  }
  .ls-row-label {
    font-size: 12.5px;
    font-weight: 600;
    color: #334155;
    font-family: 'DM Sans', sans-serif;
    white-space: nowrap;
  }
  .ls-row-right {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-shrink: 0;
  }
  .ls-row-preview {
    font-size: 11.5px;
    font-weight: 600;
    color: #64748b;
    white-space: nowrap;
    max-width: 100px;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .ls-chevron {
    width: 14px;
    height: 14px;
    color: #94a3b8;
    flex-shrink: 0;
    transition: transform 0.22s cubic-bezier(0.4, 0, 0.2, 1);
  }
  .ls-chevron.open {
    transform: rotate(90deg);
  }

  .ls-body {
    overflow: hidden;
    max-height: 0;
    transition: max-height 0.28s cubic-bezier(0.4, 0, 0.2, 1);
  }
  .ls-body.open {
    max-height: 600px;
  }
  .ls-body-inner {
    padding: 4px 16px 12px;
    border-top: 1px solid #f1f5f9;
  }
  .ls-kv {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    padding: 5px 0;
    border-bottom: 1px solid #f8fafc;
    gap: 8px;
  }
  .ls-kv:last-child {
    border-bottom: none;
  }
  .ls-k {
    font-size: 11px;
    color: #94a3b8;
    font-weight: 500;
    white-space: nowrap;
  }
  .ls-v {
    font-size: 12px;
    font-weight: 600;
    color: #1e293b;
    text-align: right;
    word-break: break-word;
    max-width: 160px;
  }

  /* Record Actions in sidebar - Single Unified Layer */
  .ls-record-wrap {
    background: transparent;
    border: none;
    box-shadow: none;
    border-radius: 0;
    margin-top: 0;
    border-top: 1px solid #f1f5f9;
  }
  .ls-record-head {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 13px 16px 8px;
    border-bottom: none;
  }
  .ls-record-heading {
    font-size: 11px;
    font-weight: 800;
    color: #0f172a;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    font-family: 'DM Sans', sans-serif;
  }
  .ls-record-body {
    padding: 0;
  }
  .ls-record-body .record-sidebar-root {
    border: none !important;
    border-radius: 0 !important;
    box-shadow: none !important;
    background: transparent !important;
    padding: 0 16px 8px 16px !important;
  }
  .ls-record-body .record-sidebar-row {
    padding: 9px 0 !important;
    border-bottom: 1px solid #f1f5f9 !important;
  }
  .ls-record-body .record-sidebar-row:last-child {
    border-bottom: none !important;
  }

  /* Dark mode overrides for Live Summary */
  html[data-theme="dark"] .ls-panel, [data-theme="dark"] .ls-panel { background: #111A24; border-color: #263445; box-shadow: 0 1px 3px rgba(0,0,0,0.3); }
  html[data-theme="dark"] .ls-panel-head, [data-theme="dark"] .ls-panel-head { border-color: #1E293B; }
  html[data-theme="dark"] .ls-panel-heading, [data-theme="dark"] .ls-panel-heading { color: #F1F5F9; }
  html[data-theme="dark"] .ls-panel-id, [data-theme="dark"] .ls-panel-id { color: #475569; }
  html[data-theme="dark"] .ls-section, [data-theme="dark"] .ls-section { border-color: #1E293B; }
  html[data-theme="dark"] .ls-row:hover, [data-theme="dark"] .ls-row:hover { background: #182330; }
  html[data-theme="dark"] .ls-row-label, [data-theme="dark"] .ls-row-label { color: #CBD5E1; }
  html[data-theme="dark"] .ls-row-preview, [data-theme="dark"] .ls-row-preview { color: #64748B; }
  html[data-theme="dark"] .ls-chevron, [data-theme="dark"] .ls-chevron { color: #475569; }
  html[data-theme="dark"] .ls-body-inner, [data-theme="dark"] .ls-body-inner { border-color: #1E293B; }
  html[data-theme="dark"] .ls-kv, [data-theme="dark"] .ls-kv { border-color: #182330; }
  html[data-theme="dark"] .ls-k, [data-theme="dark"] .ls-k { color: #475569; }
  html[data-theme="dark"] .ls-v, [data-theme="dark"] .ls-v { color: #F1F5F9; }
  html[data-theme="dark"] .ls-record-wrap, [data-theme="dark"] .ls-record-wrap { border-color: #1E293B; }
  html[data-theme="dark"] .ls-record-heading, [data-theme="dark"] .ls-record-heading { color: #F1F5F9; }
  html[data-theme="dark"] .ls-record-body .record-sidebar-root, [data-theme="dark"] .ls-record-body .record-sidebar-root { background: transparent !important; border: none !important; }
  html[data-theme="dark"] .ls-record-body .record-sidebar-row, [data-theme="dark"] .ls-record-body .record-sidebar-row { border-color: #1E293B !important; }
  html[data-theme="dark"] .ls-panel-icon, html[data-theme="dark"] .ls-row-icon,
  [data-theme="dark"] .ls-panel-icon, [data-theme="dark"] .ls-row-icon {
    background: rgba(0, 168, 120, 0.18) !important;
    color: #00A878 !important;
  }
  html[data-theme="dark"] .ls-panel-icon svg, html[data-theme="dark"] .ls-row-icon svg,
  [data-theme="dark"] .ls-panel-icon svg, [data-theme="dark"] .ls-row-icon svg {
    stroke: #00A878 !important;
    color: #00A878 !important;
  }

  /* Responsive Rules matching BOM */
  @media (max-width: 1080px) {
    .pl-layout {
      flex-direction: column;
      gap: 20px;
    }
    .pl-summary-column {
      flex: 1 1 auto;
      width: 100%;
      min-width: 0;
      position: static;
    }
    .ls-panel {
      max-height: none !important;
    }
  }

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
    .pl-layout {
      flex-direction: column !important;
      gap: 16px !important;
    }
    .pl-main-column {
      width: 100% !important;
      min-width: 0 !important;
    }
    .pl-summary-column {
      width: 100% !important;
      min-width: 0 !important;
      flex: 1 1 auto !important;
      position: static !important;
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
    .pl-section-divider {
      margin: 14px 0 10px 0 !important;
    }
    .ls-panel {
      max-height: none !important;
      border-radius: 10px !important;
    }
    .ls-panel-head {
      padding: 10px 12px !important;
      font-size: 12px !important;
    }
    .ls-row {
      padding: 8px 10px !important;
    }
    .ls-row-label {
      font-size: 11px !important;
    }
    .ls-row-preview {
      font-size: 10.5px !important;
    }
    .ls-kv {
      font-size: 11px !important;
    }
    .ls-k {
      font-size: 10.5px !important;
    }
    .ls-v {
      font-size: 11px !important;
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
    .clp-header, .pl-header {
      height: 44px !important;
      min-height: 44px !important;
      max-height: 44px !important;
      padding: 0 8px !important;
      gap: 6px !important;
    }
    .clp-header-left, .pl-header-left,
    .clp-title-row, .pl-title-row {
      gap: 6px !important;
    }
    .uiverse-back-btn {
      width: 78px !important;
      min-width: 78px !important;
      max-width: 78px !important;
      height: 26px !important;
      padding-right: 6px !important;
    }
    .uiverse-back-btn .btn-label {
      font-size: 9.5px !important;
      padding-left: 15px !important;
    }
    .uiverse-back-btn .green-box,
    .uiverse-back-btn .back-arrow-box {
      width: 18px !important;
      height: 18px !important;
      left: 2px !important;
      top: 2px !important;
      padding-left: 3.5px !important;
    }
    .clp-title, .pl-title {
      font-size: 11.5px !important;
    }
    .clp-status-pill, .pl-status-pill {
      font-size: 8.5px !important;
      padding: 1.5px 5px !important;
    }
    .clp-save-btn-compact .button-inner {
      height: 26px !important;
      min-height: 26px !important;
      padding: 0 8px !important;
    }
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

  /* ================================================================
     SECTION, GRID & FIELD ALIASES (MATCHING CREATE PAGE EXACTLY)
     ================================================================ */
  .pl-form-shell .grid-2 {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 14px 18px;
    width: 100%;
  }
  @media (max-width: 768px) {
    .pl-form-shell .grid-2 {
      grid-template-columns: 1fr;
    }
  }
  .pl-form-shell .so-fg {
    display: flex;
    flex-direction: column;
    gap: 5px;
    min-width: 0;
  }
  .pl-form-shell .so-label {
    font-size: 11.5px;
    font-weight: 600;
    color: var(--pl-field-label, #475569);
    display: flex;
    align-items: center;
    gap: 3px;
    margin: 0;
  }
  .pl-form-shell .so-star {
    color: #ef4444;
    font-weight: 700;
  }
  .pl-form-shell .so-input {
    width: 100%;
    height: 34px;
    padding: 6px 10px;
    font-size: 12.5px;
    color: var(--pl-input-text, #0f172a);
    background: var(--pl-input-bg, #ffffff);
    border: 1px solid var(--pl-input-border, #cbd5e1);
    border-radius: 7px;
    outline: none;
    transition: border-color 0.15s ease, box-shadow 0.15s ease;
    box-sizing: border-box;
  }
  .pl-form-shell .so-input:focus {
    border-color: #3b82f6;
    box-shadow: 0 0 0 2.5px rgba(59, 130, 246, 0.12);
  }
  .pl-form-shell textarea.so-input {
    height: auto;
    min-height: 70px;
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
  .ls-record-sidebar-wrap > div {
    border: none !important;
    box-shadow: none !important;
    background: transparent !important;
    padding: 0 8px !important;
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

  /* ── Connections Body, Grid & Cards ── */
  .connections-body {
    padding: 16px 20px;
  }
  .connections-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 12px;
  }
  .connection-card {
    background: var(--clp-card-subtle, var(--lp-bg-card-secondary, #f8fafc));
    border: 1px solid var(--clp-border, var(--lp-border, #e2e8f0));
    border-radius: 10px;
    padding: 12px 14px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    transition: all 0.15s ease;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.03);
  }
  .connection-card:hover {
    border-color: var(--clp-input-hover, #94a3b8);
  }
  .connection-card-left {
    display: flex;
    align-items: center;
    gap: 10px;
    cursor: pointer;
    flex: 1;
    min-width: 0;
  }
  .connection-icon-box {
    width: 34px;
    height: 34px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .connection-title {
    font-size: 13px;
    font-weight: 600;
    color: var(--clp-text-primary, var(--lp-text-primary, #0f172a));
  }
  .connection-subtitle {
    font-size: 11px;
    color: var(--clp-text-muted, var(--lp-text-muted, #64748b));
    margin-top: 2px;
  }
  .connection-actions {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .connection-count-badge {
    font-size: 11px;
    font-weight: 700;
    color: #ffffff;
    padding: 2px 8px;
    border-radius: 10px;
    min-width: 20px;
    text-align: center;
  }
  .connection-add-btn {
    background: var(--clp-card-bg, var(--lp-btn-secondary-bg, #ffffff));
    border: 1px solid var(--clp-border, var(--lp-btn-secondary-border, #e2e8f0));
    border-radius: 6px;
    width: 28px;
    height: 28px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    color: var(--clp-text-secondary, var(--lp-text-secondary, #475569));
    transition: all 0.15s;
    padding: 0;
    font-size: 16px;
    line-height: 1;
  }
  .connection-add-btn:hover {
    border-color: var(--clp-primary, #2563eb);
    color: var(--clp-primary, #2563eb);
  }
  .clp-section-desc {
    font-size: 11.5px;
    font-weight: 400;
    color: var(--clp-text-muted);
    line-height: 1.35;
  }
`;

  return (
    <>
      <style>{css}</style>
      <div className="pl-form-shell clp-page clp-page--detail" style={{ height: "auto", maxHeight: "none", overflow: "visible" }}>
        <div className="clp-header pl-header">
          <div className="clp-header-left pl-header-left">
            <div className="clp-title-row pl-title-row">
              <button
                type="button"
                className="uiverse-back-btn"
                onClick={() => {
                  sessionStorage.removeItem(draftStorageKey);
                  sessionStorage.removeItem(returningStorageKey);
                  navigate("/purchase-invoices");
                }}
                title="Back to Purchase Invoices"
              >
                <div className="green-box">
                  <svg className="back-arrow-icon" viewBox="0 0 1024 1024">
                    <path d="M872 474H286.9l255.1-255c16.6-16.6 16.6-43.7 0-60.3-16.6-16.6-43.7-16.6-60.3 0L123.3 481.1c-8.3 8.3-12.5 19.2-12.5 30.1s4.2 21.8 12.5 30.1l358.4 358.4c16.6 16.6 43.7 16.6 60.3 0 16.6-16.6 16.6-43.7 0-60.3L286.9 550H872c23.2 0 42-18.8 42-42s-18.8-34-42-34z" />
                  </svg>
                </div>
                <span className="btn-label"> Go Back</span>
              </button>

              <h1 className="clp-title">
                {getDoctypeAlias('Purchase Invoice')} <span className="clp-lead-subtitle" style={{ fontSize: '12px', fontWeight: 400, color: 'var(--clp-text-muted)' }}>· {form.series || `PI-${id}`}</span>
              </h1>

              <div className="clp-status-pill" style={{ borderRadius: "6px" }}>
                <div
                  className="clp-status-dot"
                  style={{
                    background: form.status === "Submitted" ? "#10b981" : form.status === "Cancelled" ? "#ef4444" : "#f59e0b"
                  }}
                />
                {form.status || "Draft"}
              </div>
            </div>
          </div>

          <div className="clp-header-actions pl-header-actions">
            {form.status !== "Submitted" && form.status !== "Cancelled" && (
              <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                {(isAmendedDraft || isDirty) ? (
                  <PermissionGuard doctype="Purchase Invoice" action="write">
                    <button
                      type="button"
                      className="primary-btn-3d clp-save-btn-compact"
                      style={{ borderRadius: "8px" }}
                      onClick={() => handleSave()}
                      title="Save Purchase Invoice"
                    >
                      <div className="button-outer" style={{ borderRadius: "8px" }}>
                        <div className="button-inner" style={{ borderRadius: "7px" }}>
                          <span>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}>
                              <polyline points="20 6 9 17 4 12" />
                            </svg> Save
                          </span>
                        </div>
                      </div>
                    </button>
                  </PermissionGuard>
                ) : (
                  <PermissionGuard doctype="Purchase Invoice" action="submit">
                    <button
                      type="button"
                      className="clp-btn-action clp-btn-submit"
                      onClick={() => handleSave("Submitted")}
                      title="Submit Purchase Invoice"
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}>
                        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                        <polyline points="22 4 12 14.01 9 11.01" />
                      </svg>
                      <span>Submit</span>
                    </button>
                  </PermissionGuard>
                )}
              </div>
            )}

            {form.status === "Submitted" && (
              <div style={{ display: "flex", gap: "8px", alignItems: "center", position: "relative" }}>
                <div style={{ position: "relative" }}>
                  <button
                    type="button"
                    className="clp-btn-action"
                    style={{
                      background: 'var(--clp-card-bg)', border: '1px solid var(--clp-border)', borderRadius: '8px',
                      color: 'var(--clp-text-primary)'
                    }}
                    onClick={() => setIsCreateDropdownOpen(!isCreateDropdownOpen)}
                    onBlur={() => setTimeout(() => setIsCreateDropdownOpen(false), 200)}
                  >
                    <Plus size={13} />
                    <span>Create</span>
                    <ChevronDown size={13} style={{ transform: isCreateDropdownOpen ? 'rotate(180deg)' : 'none', transition: '0.2s' }} />
                  </button>
                  {isCreateDropdownOpen && (
                    <div
                      className="status-dropdown-menu"
                      style={{
                        position: "absolute",
                        top: "calc(100% + 4px)",
                        right: 0,
                        minWidth: "160px",
                        zIndex: 999
                      }}
                    >
                      <div
                        className="status-dropdown-option"
                        onMouseDown={handleCreatePaymentEntry}
                      >
                        Payment Entry
                      </div>
                      <div
                        className="status-dropdown-option"
                        onMouseDown={handleCreateDebitNote}
                      >
                        Debit Note
                      </div>
                    </div>
                  )}
                </div>
                <PermissionGuard doctype="Purchase Invoice" action="cancel">
                  <button
                    type="button"
                    className="clp-btn-action clp-btn-cancel"
                    onClick={() => {
                      if (window.confirm("Are you sure you want to cancel this purchase invoice?")) {
                        handleSave("Cancelled");
                      }
                    }}
                  >
                    <span>Cancel</span>
                  </button>
                </PermissionGuard>
              </div>
            )}

            {form.status === "Cancelled" && (
              <PermissionGuard doctype="Purchase Invoice" action="amend">
                <button
                  type="button"
                  className="clp-btn-action clp-btn-amend"
                  onClick={handleAmendDocument}
                >
                  <span>Amend</span>
                </button>
              </PermissionGuard>
            )}

            {/* 3-Dots Action Menu */}
            <div style={{ position: "relative" }}>
              <button
                type="button"
                className="clp-btn-action"
                onClick={() => setIsMoreMenuOpen(!isMoreMenuOpen)}
                title="More Options"
                style={{ padding: 0, width: "32px", justifyContent: "center" }}
              >
                <MoreVertical size={14} />
              </button>
              {isMoreMenuOpen && (
                <div
                  className="status-dropdown-menu"
                  style={{
                    position: "absolute",
                    top: "calc(100% + 4px)",
                    right: 0,
                    minWidth: "160px",
                    zIndex: 999
                  }}
                >
                  <div
                    className="status-dropdown-option"
                    onClick={() => { setIsMoreMenuOpen(false); navigate(`/print/Purchase%20Invoice/${id}`); }}
                  >
                    Print
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="clp-metric-strip">
          {/* Card 1: Purchase Invoice ID */}
          <div className="clp-metric-card">
            <div className="clp-metric-icon" style={{
              width: '34px', height: '34px', borderRadius: '8px',
              background: 'rgba(37, 99, 235, 0.12)', color: 'var(--clp-primary, #2563eb)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
            }}>
              <FileText size={17} />
            </div>
            <div style={{ minWidth: 0, overflow: 'visible', flex: 1 }}>
              <div className="clp-metric-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span>PURCHASE INVOICE ID</span>
                {isInvoiceIdCopied && (
                  <span style={{
                    background: '#10b981',
                    color: '#ffffff',
                    padding: '1px 6px',
                    borderRadius: '4px',
                    fontSize: '10px',
                    fontWeight: 700,
                    letterSpacing: '0.3px',
                    textTransform: 'none'
                  }}>
                    Copied!
                  </span>
                )}
              </div>
              <div className="clp-metric-value" style={{ marginTop: '2px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span title={form.series || `PI-${id}`} style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {form.series || `PI-${id}`}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    const val = form.series || `PI-${id}`;
                    navigator.clipboard.writeText(val);
                    setIsInvoiceIdCopied(true);
                    setTimeout(() => setIsInvoiceIdCopied(false), 2000);
                  }}
                  title="Copy Purchase Invoice ID"
                  style={{
                    background: 'none', border: 'none', cursor: 'pointer',
                    color: isInvoiceIdCopied ? '#10b981' : 'var(--clp-text-muted)',
                    padding: '2px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                    borderRadius: '4px', flexShrink: 0, transition: 'all 0.15s'
                  }}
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
              background: 'rgba(37, 99, 235, 0.12)', color: 'var(--clp-primary, #2563eb)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
            }}>
              <DollarSign size={17} />
            </div>
            <div style={{ minWidth: 0, overflow: 'hidden', flex: 1 }}>
              <div className="clp-metric-label">GRAND TOTAL</div>
              <div className="clp-metric-value" style={{ marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {(form.currency || companyCurrency || 'AED')} {(parseFloat(form.grand_total) || 0).toFixed(2)}
              </div>
            </div>
          </div>

          {/* Card 3: Due Date */}
          <div className="clp-metric-card">
            <div className="clp-metric-icon" style={{
              width: '34px', height: '34px', borderRadius: '8px',
              background: 'rgba(37, 99, 235, 0.12)', color: 'var(--clp-primary, #2563eb)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
            }}>
              <Calendar size={17} />
            </div>
            <div style={{ minWidth: 0, overflow: 'hidden', flex: 1 }}>
              <div className="clp-metric-label">DUE DATE</div>
              <div className="clp-metric-value" style={{ marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {form.due_date || form.date || 'Not Set'}
              </div>
            </div>
          </div>

          {/* Card 4: Supplier */}
          <div className="clp-metric-card">
            <div className="clp-metric-icon" style={{
              width: '34px', height: '34px', borderRadius: '8px',
              background: 'rgba(100, 116, 139, 0.12)', color: 'var(--clp-text-secondary, #64748b)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
            }}>
              <User size={17} />
            </div>
            <div style={{ minWidth: 0, overflow: 'hidden', flex: 1 }}>
              <div className="clp-metric-label">SUPPLIER</div>
              <div className="clp-metric-value" style={{ marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {form.supplier || '—'}
              </div>
            </div>
          </div>

          {/* Card 5: Status & Type */}
          <div className="clp-metric-card">
            <div className="clp-metric-icon" style={{
              width: '34px', height: '34px', borderRadius: '8px',
              background: 'rgba(100, 116, 139, 0.12)', color: 'var(--clp-text-secondary, #64748b)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
            }}>
              <TrendingUp size={17} />
            </div>
            <div style={{ minWidth: 0, overflow: 'hidden', flex: 1 }}>
              <div className="clp-metric-label">STATUS &amp; TYPE</div>
              <div className="clp-metric-value" style={{ marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {form.status || 'Draft'} · {form.is_return ? 'Debit Note' : 'Purchase'}
              </div>
            </div>
          </div>
        </div>

        <div className="clp-workspace" style={{ overflow: 'visible', height: 'auto' }}>
          <div className="clp-container" style={{ overflow: 'visible' }}>
            <div className="clp-main-content-layout" style={{ overflow: 'visible' }}>
              <div className="clp-form-column" style={{ minWidth: 0 }}>
                <div className="clp-stepper-bar" role="tablist">
                  {navLinks.map((link, idx) => (
                    <div
                      key={link}
                      role="tab"
                      aria-selected={activeTab === link}
                      className={`clp-step-item ${activeTab === link ? "active" : ""}`}
                      onClick={() => setActiveTab(link)}
                    >
                      <div className="clp-step-badge">{String(idx + 1).padStart(2, '0')}</div>
                      <span className="clp-step-title">{link}</span>
                    </div>
                  ))}
                </div>

                <div id="purchase-invoice-form">
                  <fieldset disabled={form.status === "Submitted" || form.status === "Cancelled"} style={{ border: 'none', padding: 0, margin: 0, minWidth: 0, width: '100%' }}>
                    <div style={{ display: activeTab === "Details" ? "flex" : "none", flexDirection: "column", gap: "16px" }}>
                      {/* 1. Details */}
                      {!isSectionHidden('primary_details') && (
                        <div className="clp-section-card" data-section="primary_details" data-section-key="primary_details" data-section-label="Details" style={{ order: getSectionOrder('primary_details', 1) }}>
                          <div id="slot-section-primary_details" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                          <div className="clp-section-header">
                            <div className="clp-section-header-left">
                              <span className="clp-section-number-badge">01</span>
                              <div className="clp-section-title-wrap">
                                <span className="clp-section-title">{getSectionProperty('primary_details', { label: 'Details' }).label}</span>
                              </div>
                            </div>
                          </div>
                          <div className="clp-section-body">
                            <div className="grid-2">
                              <div>
                                <CustomFormField fieldname="series" label="Series" section="primary_details" customization={purchaseInvoiceCustom} required={true} defaultOrder={1} showLabel={false}>
                                  {!isFieldHidden('series') && (
                                    <div className="so-fg" style={{ order: getFieldOrder('series', 1) }}>
                                      <label className="so-label">{getFieldProperty('series', { label: 'Series' }).label} <span className="so-star">*</span></label>
                                      <ClickToCopy text={form.series} disabled={form.status === "Submitted" || form.status === "Cancelled" || isFieldReadOnly('series')}>
                                        {id && form.series && !seriesOptions.includes(form.series) ? (
                                          <input
                                            className="so-input"
                                            type="text"
                                            value={form.series}
                                            readOnly
                                            style={{ background: "#f1f5f9", cursor: "not-allowed", color: "#475569" }}
                                          />
                                        ) : (
                                          <select className="so-select" value={form.series || ""} onChange={e => handleChange("series", e.target.value)} disabled={isFieldReadOnly('series')}>
                                            {seriesOptions.map((opt, i) => (
                                              <option key={i} value={opt}>{opt}</option>
                                            ))}
                                          </select>
                                        )}
                                      </ClickToCopy>
                                    </div>
                                  )}
                                </CustomFormField>
                                <CustomFormField fieldname="supplier" label="Supplier" section="primary_details" customization={purchaseInvoiceCustom} required={true} defaultOrder={2} showLabel={false}>
                                  {!isFieldHidden('supplier') && (
                                    <div className="so-fg" style={{ order: getFieldOrder('supplier', 2) }}>
                                      <label className="so-label">{getFieldProperty('supplier', { label: 'Supplier' }).label} <span className="so-star">*</span></label>
                                      <ClickToCopy text={form.supplier} disabled={form.status === "Submitted" || form.status === "Cancelled" || isFieldReadOnly('supplier')}>
                                        <SearchableSelect
                                          options={suppliers.map(s => ({ value: s.supplier_name || s.name || s.id, label: s.supplier_name || s.name }))}
                                          value={form.supplier}
                                          onChange={(val) => handleChange("supplier", val)}
                                          placeholder="Select a supplier..."
                                          onCreateNew={() => { savePiDetailDraft(); navigate('/create-supplier', { state: { returnTo: location.pathname, preservedForm: form, preservedItems: items } }); }}
                                          disabled={form.status === "Submitted" || form.status === "Cancelled" || isFieldReadOnly('supplier')}
                                        />
                                      </ClickToCopy>
                                    </div>
                                  )}
                                </CustomFormField>
                                <CustomFormField fieldname="due_date" label="Due Date" section="primary_details" customization={purchaseInvoiceCustom} defaultOrder={3} showLabel={false}>
                                  {!isFieldHidden('due_date') && (
                                    <div className="so-fg" style={{ marginTop: '16px', order: getFieldOrder('due_date', 3) }}>
                                      <label className="so-label">{getFieldProperty('due_date', { label: 'Due Date' }).label}{isFieldRequired('due_date') && <span className="so-star">*</span>}</label>
                                      <input type="date" className="so-input" value={form.due_date} onChange={e => handleChange("due_date", e.target.value)} disabled={form.status === "Submitted" || form.status === "Cancelled" || isFieldReadOnly('due_date')} />
                                    </div>
                                  )}
                                </CustomFormField>
                              </div>
                              <div>
                                <CustomFormField fieldname="date" label="Date" section="primary_details" customization={purchaseInvoiceCustom} required={true} defaultOrder={4} showLabel={false}>
                                  {!isFieldHidden('date') && !isFieldHidden('posting_date') && (
                                    <div className="so-fg" style={{ order: getFieldOrder('date', 4) }}>
                                      <label className="so-label">{getFieldProperty('date', { label: 'Date' }).label} <span className="so-star">*</span></label>
                                      <style>{`.hide-date-icon::-webkit-calendar-picker-indicator { display: none; }`}</style>
                                      <ClickToCopy text={form.date} disabled={form.status === "Submitted" || form.status === "Cancelled" || isFieldReadOnly('date')}>
                                        <input
                                          type="date"
                                          className="so-input hide-date-icon"
                                          value={form.date}
                                          onChange={(e) => handleChange("date", e.target.value)}
                                          readOnly={!form.edit_posting_date_and_time || form.status === "Submitted" || form.status === "Cancelled" || isFieldReadOnly('date')}
                                          style={(!form.edit_posting_date_and_time || form.status === "Submitted" || form.status === "Cancelled" || isFieldReadOnly('date')) ? { background: "#f1f5f9", cursor: "not-allowed", color: "#475569" } : { cursor: "pointer" }}
                                          onClick={(e) => { if (form.edit_posting_date_and_time && form.status !== "Submitted" && form.status !== "Cancelled" && !isFieldReadOnly('date') && e.target.showPicker) e.target.showPicker(); }}
                                        />
                                      </ClickToCopy>
                                    </div>
                                  )}
                                </CustomFormField>
                                <CustomFormField fieldname="posting_time" label="Posting Time" section="primary_details" customization={purchaseInvoiceCustom} defaultOrder={5} showLabel={false}>
                                  {!isFieldHidden('posting_time') && (
                                    <div className="so-fg" style={{ order: getFieldOrder('posting_time', 5) }}>
                                      <label className="so-label">{getFieldProperty('posting_time', { label: 'Posting Time' }).label}{isFieldRequired('posting_time') && <span className="so-star">*</span>}</label>
                                      <style>{`.hide-time-icon::-webkit-calendar-picker-indicator { display: none; }`}</style>
                                      <input
                                        type="time"
                                        step="1"
                                        className="so-input hide-time-icon"
                                        value={form.posting_time}
                                        onChange={(e) => handleChange("posting_time", e.target.value)}
                                        readOnly={!form.edit_posting_date_and_time || form.status === "Submitted" || form.status === "Cancelled" || isFieldReadOnly('posting_time')}
                                        style={(!form.edit_posting_date_and_time || form.status === "Submitted" || form.status === "Cancelled" || isFieldReadOnly('posting_time')) ? { background: "#f1f5f9", cursor: "not-allowed", color: "#475569" } : { cursor: "pointer" }}
                                        onClick={(e) => { if (form.edit_posting_date_and_time && form.status !== "Submitted" && form.status !== "Cancelled" && !isFieldReadOnly('posting_time') && e.target.showPicker) e.target.showPicker(); }}
                                      />
                                    </div>
                                  )}
                                </CustomFormField>
                                <CustomFormField fieldname="edit_posting_date_and_time" label="Edit Posting Date and Time" section="primary_details" customization={purchaseInvoiceCustom} defaultOrder={6} showLabel={false}>
                                  {!isFieldHidden('edit_posting_date_and_time') && (
                                    <div className="checkbox-group" style={{ marginTop: '24px', height: '34px', marginBottom: 0, order: getFieldOrder('edit_posting_date_and_time', 6) }}>
                                      <input type="checkbox" id="edit_posting" checked={form.edit_posting_date_and_time} onChange={e => handleChange("edit_posting_date_and_time", e.target.checked)} disabled={form.status === "Submitted" || form.status === "Cancelled" || isFieldReadOnly('edit_posting_date_and_time')} />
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
                                    <input type="checkbox" id="is_paid" checked={form.is_paid} onChange={e => handleChange("is_paid", e.target.checked)} disabled={form.status === "Submitted" || form.status === "Cancelled" || isFieldReadOnly('is_paid')} />
                                    <label htmlFor="is_paid">{getFieldProperty('is_paid', { label: 'Is Paid' }).label}</label>
                                  </div>
                                )}
                              </CustomFormField>
                              <CustomFormField fieldname="is_return" label="Is Return (Debit Note)" section="primary_details" customization={purchaseInvoiceCustom} defaultOrder={8} showLabel={false}>
                                {!isFieldHidden('is_return') && (
                                  <div className="checkbox-group" style={{ order: getFieldOrder('is_return', 8) }}>
                                    <input type="checkbox" id="is_return" checked={form.is_return} onChange={e => handleChange("is_return", e.target.checked)} disabled={form.status === "Submitted" || form.status === "Cancelled" || isFieldReadOnly('is_return')} />
                                    <label htmlFor="is_return">{getFieldProperty('is_return', { label: 'Is Return (Debit Note)' }).label}</label>
                                  </div>
                                )}
                              </CustomFormField>
                              <CustomFormField fieldname="apply_tax_withholding_amount" label="Apply Tax Withholding Amount" section="primary_details" customization={purchaseInvoiceCustom} defaultOrder={9} showLabel={false}>
                                {!isFieldHidden('apply_tax_withholding_amount') && (
                                  <div className="checkbox-group" style={{ order: getFieldOrder('apply_tax_withholding_amount', 9) }}>
                                    <input type="checkbox" id="apply_tax" checked={form.apply_tax_withholding_amount} onChange={e => handleChange("apply_tax_withholding_amount", e.target.checked)} disabled={form.status === "Submitted" || form.status === "Cancelled" || isFieldReadOnly('apply_tax_withholding_amount')} />
                                    <label htmlFor="apply_tax">{getFieldProperty('apply_tax_withholding_amount', { label: 'Apply Tax Withholding Amount' }).label}</label>
                                  </div>
                                )}
                              </CustomFormField>
                            </div>
                            {renderCustomFieldsForSection('primary_details')}
                          </div>
                        </div>
                      )}

                      {/* 2. Supplier Invoice */}
                      {!isSectionHidden('supplier_invoice') && (
                        <div className="clp-section-card" data-section="supplier_invoice" data-section-key="supplier_invoice" data-section-label="Supplier Invoice" style={{ order: getSectionOrder('supplier_invoice', 2) }}>
                          <div id="slot-section-supplier_invoice" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                          <div className="clp-section-header" onClick={() => setIsSupplierInvoiceOpen(!isSupplierInvoiceOpen)} style={{ cursor: 'pointer' }}>
                            <div className="clp-section-header-left">
                              <span className="clp-section-number-badge">02</span>
                              <div className="clp-section-title-wrap">
                                <span className="clp-section-title">{getSectionProperty('supplier_invoice', { label: 'Supplier Invoice' }).label}</span>
                              </div>
                            </div>
                            {isSupplierInvoiceOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                          </div>
                          {isSupplierInvoiceOpen && (
                            <div className="clp-section-body">
                              <div className="grid-2">
                                <CustomFormField fieldname="supplier_invoice_no" label="Supplier Invoice No" section="supplier_invoice" customization={purchaseInvoiceCustom} defaultOrder={1} showLabel={false}>
                                  {!isFieldHidden('supplier_invoice_no') && !isFieldHidden('bill_no') && (
                                    <div className="so-fg" style={{ order: getFieldOrder('supplier_invoice_no', 1) }}>
                                      <label className="so-label">{getFieldProperty('supplier_invoice_no', { label: 'Supplier Invoice No' }).label}{isFieldRequired('supplier_invoice_no') && <span className="so-star">*</span>}</label>
                                      <input type="text" className="so-input" value={form.supplier_invoice_no} onChange={e => handleChange("supplier_invoice_no", e.target.value)} disabled={form.status === "Submitted" || form.status === "Cancelled" || isFieldReadOnly('supplier_invoice_no')} />
                                    </div>
                                  )}
                                </CustomFormField>
                                <CustomFormField fieldname="supplier_invoice_date" label="Supplier Invoice Date" section="supplier_invoice" customization={purchaseInvoiceCustom} defaultOrder={2} showLabel={false}>
                                  {!isFieldHidden('supplier_invoice_date') && !isFieldHidden('bill_date') && (
                                    <div className="so-fg" style={{ order: getFieldOrder('supplier_invoice_date', 2) }}>
                                      <label className="so-label">{getFieldProperty('supplier_invoice_date', { label: 'Supplier Invoice Date' }).label}{isFieldRequired('supplier_invoice_date') && <span className="so-star">*</span>}</label>
                                      <input type="date" className="so-input" value={form.supplier_invoice_date} onChange={e => handleChange("supplier_invoice_date", e.target.value)} disabled={form.status === "Submitted" || form.status === "Cancelled" || isFieldReadOnly('supplier_invoice_date')} />
                                    </div>
                                  )}
                                </CustomFormField>
                              </div>
                              {renderCustomFieldsForSection('supplier_invoice')}
                            </div>
                          )}
                        </div>
                      )}

                      {/* 3. Accounting Dimensions */}
                      {!isSectionHidden('accounting_dimensions') && (
                        <div className="clp-section-card" data-section="accounting_dimensions" data-section-key="accounting_dimensions" data-section-label="Accounting Dimensions" style={{ order: getSectionOrder('accounting_dimensions', 3) }}>
                          <div id="slot-section-accounting_dimensions" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                          <div className="clp-section-header" onClick={() => setIsAccountingOpen(!isAccountingOpen)} style={{ cursor: 'pointer' }}>
                            <div className="clp-section-header-left">
                              <span className="clp-section-number-badge">03</span>
                              <div className="clp-section-title-wrap">
                                <span className="clp-section-title">{getSectionProperty('accounting_dimensions', { label: 'Accounting Dimensions' }).label}</span>
                              </div>
                            </div>
                            {isAccountingOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                          </div>
                          {isAccountingOpen && (
                            <div className="clp-section-body">
                              <div className="grid-2">
                                <CustomFormField fieldname="cost_center" label="Cost Center" section="accounting_dimensions" customization={purchaseInvoiceCustom} required={true} defaultOrder={1} showLabel={false}>
                                  {!isFieldHidden('cost_center') && (
                                    <div className="so-fg" style={{ order: getFieldOrder('cost_center', 1) }}>
                                      <label className="so-label">{getFieldProperty('cost_center', { label: 'Cost Center' }).label} <span className="so-star">*</span></label>
                                      <SearchableSelect
                                        options={costCenters.map(cc => ({ value: cc.name || cc.cost_center_name || cc.id, label: cc.name || cc.cost_center_name || cc.id || JSON.stringify(cc) }))}
                                        value={form.cost_center}
                                        onChange={(val) => handleChange("cost_center", val)}
                                        placeholder="Select Cost Center..."
                                        isReadOnly={form.status === "Submitted" || form.status === "Cancelled" || isFieldReadOnly('cost_center')}
                                        onCreateNew={() => { savePiDetailDraft(); navigate('/cost-centers/new', { state: { returnTo: location.pathname, preservedForm: form, preservedItems: items, preservedTaxes: taxes } }); }}
                                        createNewText="+ Create a new Cost Center"
                                        disabled={form.status === "Submitted" || form.status === "Cancelled" || isFieldReadOnly('cost_center')}
                                      />
                                    </div>
                                  )}
                                </CustomFormField>
                                <CustomFormField fieldname="project" label="Project" section="accounting_dimensions" customization={purchaseInvoiceCustom} defaultOrder={2} showLabel={false}>
                                  {!isFieldHidden('project') && (
                                    <div className="so-fg" style={{ order: getFieldOrder('project', 2) }}>
                                      <label className="so-label">{getFieldProperty('project', { label: 'Project' }).label}{isFieldRequired('project') && <span className="so-star">*</span>}</label>
                                      <SearchableSelect
                                        options={projects.map(p => ({ value: p.name || p.project_name || p.id, label: p.name || p.project_name || p.id || JSON.stringify(p) }))}
                                        value={form.project}
                                        onChange={(val) => handleChange("project", val)}
                                        placeholder="Select Project..."
                                        isReadOnly={form.status === "Submitted" || form.status === "Cancelled" || isFieldReadOnly('project')}
                                        onCreateNew={() => { savePiDetailDraft(); navigate('/create-project', { state: { returnTo: location.pathname, preservedForm: form, preservedItems: items, preservedTaxes: taxes } }); }}
                                        createNewText="+ Create a new Project"
                                        disabled={form.status === "Submitted" || form.status === "Cancelled" || isFieldReadOnly('project')}
                                      />
                                    </div>
                                  )}
                                </CustomFormField>
                              </div>
                              {renderCustomFieldsForSection('accounting_dimensions')}
                            </div>
                          )}
                        </div>
                      )}

                      {/* 4. Currency and Price List */}
                      {!isSectionHidden('currency_and_price_list') && (
                        <div className="clp-section-card" data-section="currency_and_price_list" data-section-key="currency_and_price_list" data-section-label="Currency and Price List" style={{ order: getSectionOrder('currency_and_price_list', 4) }}>
                          <div id="slot-section-currency_and_price_list" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                          <div className="clp-section-header" onClick={() => setIsCurrencyOpen(!isCurrencyOpen)} style={{ cursor: 'pointer' }}>
                            <div className="clp-section-header-left">
                              <span className="clp-section-number-badge">04</span>
                              <div className="clp-section-title-wrap">
                                <span className="clp-section-title">{getSectionProperty('currency_and_price_list', { label: 'Currency and Price List' }).label}</span>
                              </div>
                            </div>
                            {isCurrencyOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                          </div>
                          {isCurrencyOpen && (
                            <div className="clp-section-body">
                              <div className="grid-2">
                                <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                                  <CustomFormField fieldname="currency" label="Currency" section="currency_and_price_list" customization={purchaseInvoiceCustom} defaultOrder={1} showLabel={false}>
                                    {!isFieldHidden('currency') && (
                                      <div className="so-fg" style={{ order: getFieldOrder('currency', 1) }}>
                                        <label className="so-label">{getFieldProperty('currency', { label: 'Currency' }).label}{isFieldRequired('currency') && <span className="so-star">*</span>}</label>
                                        <SearchableSelect
                                          options={currencies.map(c => ({ value: c.name || c.currency_name || c.id, label: c.name || c.currency_name || c.id || JSON.stringify(c) }))}
                                          value={form.currency}
                                          onChange={(val) => handleChange("currency", val)}
                                          placeholder="Select Currency..."
                                          isReadOnly={form.status === "Submitted" || form.status === "Cancelled" || isFieldReadOnly('currency')}
                                          disabled={form.status === "Submitted" || form.status === "Cancelled" || isFieldReadOnly('currency')}
                                        />
                                      </div>
                                    )}
                                  </CustomFormField>
                                  {form.currency && companyCurrency && form.currency.trim().substring(0, 3) !== companyCurrency.trim().substring(0, 3) && (
                                    <>
                                      <CustomFormField fieldname="exchange_rate" label="Exchange Rate" section="currency_and_price_list" customization={purchaseInvoiceCustom} defaultOrder={2} showLabel={false}>
                                        {!isFieldHidden('exchange_rate') && (
                                          <div className="so-fg" style={{ order: getFieldOrder('exchange_rate', 2) }}>
                                            <label className="so-label">{getFieldProperty('exchange_rate', { label: 'Exchange Rate' }).label}{isFieldRequired('exchange_rate') && <span className="so-star">*</span>}</label>
                                            <input
                                              type="number"
                                              className="so-input"
                                              name="exchange_rate"
                                              value={form.exchange_rate ?? ''}
                                              onChange={(e) => handleChange("exchange_rate", e.target.value)}
                                              readOnly={form.status === "Submitted" || form.status === "Cancelled" || isFieldReadOnly('exchange_rate')}
                                            />
                                            <div style={{ fontSize: '12px', color: '#6c757d', marginTop: '4px' }}>
                                              1 {form.currency || '[?]'} = {form.exchange_rate || 0} {companyCurrency || ''}
                                            </div>
                                          </div>
                                        )}
                                      </CustomFormField>
                                      <CustomFormField fieldname="base_currency" label="Base Currency" section="currency_and_price_list" customization={purchaseInvoiceCustom} defaultOrder={3} showLabel={false}>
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
                                      <CustomFormField fieldname="base_amount" label="Base Amount" section="currency_and_price_list" customization={purchaseInvoiceCustom} defaultOrder={4} showLabel={false}>
                                        {!isFieldHidden('base_amount') && (
                                          <div className="so-fg" style={{ order: getFieldOrder('base_amount', 4) }}>
                                            <label className="so-label">{getFieldProperty('base_amount', { label: 'Base Amount' }).label}</label>
                                            <input
                                              type="text"
                                              className="so-input"
                                              style={{ textAlign: "right" }}
                                              placeholder="0.00"
                                              name="base_amount"
                                              value={form.base_amount ?? ''}
                                              onFocus={() => { if (form.status !== "Submitted" && form.status !== "Cancelled" && (form.base_amount === 0 || form.base_amount === "0" || form.base_amount === "0.00")) handleChange("base_amount", ""); }}
                                              onBlur={() => { if (form.status !== "Submitted" && form.status !== "Cancelled") handleChange("base_amount", Number(form.base_amount || 0).toFixed(2)); }}
                                              onChange={(e) => handleChange("base_amount", e.target.value)}
                                              readOnly={form.status === "Submitted" || form.status === "Cancelled" || isFieldReadOnly('base_amount')}
                                            />
                                          </div>
                                        )}
                                      </CustomFormField>
                                    </>
                                  )}
                                  <CustomFormField fieldname="use_transaction_date_exchange_rate" label="Use Transaction Date Exchange Rate" section="currency_and_price_list" customization={purchaseInvoiceCustom} defaultOrder={5} showLabel={false}>
                                    {!isFieldHidden('use_transaction_date_exchange_rate') && (
                                      <div className="checkbox-group" style={{ order: getFieldOrder('use_transaction_date_exchange_rate', 5) }}>
                                        <input type="checkbox" id="use_trans_date" checked={form.use_transaction_date_exchange_rate} onChange={e => handleChange("use_transaction_date_exchange_rate", e.target.checked)} disabled={form.status === "Submitted" || form.status === "Cancelled" || isFieldReadOnly('use_transaction_date_exchange_rate')} />
                                        <label htmlFor="use_trans_date">{getFieldProperty('use_transaction_date_exchange_rate', { label: 'Use Transaction Date Exchange Rate' }).label}</label>
                                      </div>
                                    )}
                                  </CustomFormField>
                                </div>
                                <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                                  <CustomFormField fieldname="price_list" label="Price List" section="currency_and_price_list" customization={purchaseInvoiceCustom} defaultOrder={6} showLabel={false}>
                                    {!isFieldHidden('price_list') && (
                                      <div className="so-fg" style={{ order: getFieldOrder('price_list', 6) }}>
                                        <label className="so-label">{getFieldProperty('price_list', { label: 'Price List' }).label}{isFieldRequired('price_list') && <span className="so-star">*</span>}</label>
                                        <SearchableSelect
                                          options={priceLists.map(pl => ({ value: pl.name || pl.price_list_name || pl.id, label: pl.name || pl.price_list_name || pl.id || JSON.stringify(pl) }))}
                                          value={form.price_list}
                                          onChange={(val) => handleChange("price_list", val)}
                                          placeholder="Select Price List..."
                                          isReadOnly={form.status === "Submitted" || form.status === "Cancelled" || isFieldReadOnly('price_list')}
                                          onCreateNew={() => { savePiDetailDraft(); navigate('/price-lists/new', { state: { returnTo: location.pathname, returnUrl: location.pathname, preservedForm: form, preservedItems: items, preservedTaxes: taxes } }); }}
                                          createNewText="+ Create a new Price List"
                                          disabled={form.status === "Submitted" || form.status === "Cancelled" || isFieldReadOnly('price_list')}
                                        />
                                      </div>
                                    )}
                                  </CustomFormField>
                                  <CustomFormField fieldname="ignore_pricing_rule" label="Ignore Pricing Rule" section="currency_and_price_list" customization={purchaseInvoiceCustom} defaultOrder={7} showLabel={false}>
                                    {!isFieldHidden('ignore_pricing_rule') && (
                                      <div className="checkbox-group" style={{ order: getFieldOrder('ignore_pricing_rule', 7) }}>
                                        <input type="checkbox" id="ignore_pricing" checked={form.ignore_pricing_rule} onChange={e => handleChange("ignore_pricing_rule", e.target.checked)} disabled={form.status === "Submitted" || form.status === "Cancelled" || isFieldReadOnly('ignore_pricing_rule')} />
                                        <label htmlFor="ignore_pricing">{getFieldProperty('ignore_pricing_rule', { label: 'Ignore Pricing Rule' }).label}</label>
                                      </div>
                                    )}
                                  </CustomFormField>
                                </div>
                              </div>
                              {renderCustomFieldsForSection('currency_and_price_list')}
                            </div>
                          )}
                        </div>
                      )}

                      {/* 5. Items */}
                      {!isSectionHidden('items') && (
                        <div className="clp-section-card" data-section="items" data-section-key="items" data-section-label="Items" style={{ order: getSectionOrder('items', 5) }}>
                          <div id="slot-section-items" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                          <div className="clp-section-header" onClick={() => setIsItemsOpen(!isItemsOpen)} style={{ cursor: 'pointer' }}>
                            <div className="clp-section-header-left">
                              <span className="clp-section-number-badge">05</span>
                              <div className="clp-section-title-wrap">
                                <span className="clp-section-title">{getSectionProperty('items', { label: 'Items' }).label}</span>
                              </div>
                            </div>
                            {isItemsOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                          </div>
                          {isItemsOpen && (
                            <div className="clp-section-body">
                              <div className="grid-2" style={{ marginBottom: "16px" }}>
                                <CustomFormField fieldname="scan_barcode" label="Scan Barcode" section="items" customization={purchaseInvoiceCustom} defaultOrder={1} showLabel={false}>
                                  {!isFieldHidden('scan_barcode') && (
                                    <div className="so-fg" style={{ order: getFieldOrder('scan_barcode', 1) }}>
                                      <label className="so-label">{getFieldProperty('scan_barcode', { label: 'Scan Barcode' }).label}</label>
                                      <div style={{ position: 'relative' }}>
                                        <input
                                          type="text"
                                          className="so-input"
                                          value={form.scan_barcode || ""}
                                          onChange={e => handleChange("scan_barcode", e.target.value)}
                                          onKeyDown={handleBarcodeScan}
                                          placeholder={isScanningBarcode ? "Scanning..." : "Scan barcode & press Enter..."}
                                          disabled={form.status === "Submitted" || form.status === "Cancelled" || isScanningBarcode || isFieldReadOnly('scan_barcode')}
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
                                        <input type="checkbox" id="update_stock" checked={form.update_stock} onChange={e => handleChange("update_stock", e.target.checked)} disabled={form.status === "Submitted" || form.status === "Cancelled" || isFieldReadOnly('update_stock')} />
                                        <label htmlFor="update_stock">{getFieldProperty('update_stock', { label: 'Update Stock' }).label}</label>
                                      </div>
                                    )}
                                  </CustomFormField>
                                  <CustomFormField fieldname="is_subcontracted" label="Is Subcontracted" section="items" customization={purchaseInvoiceCustom} defaultOrder={3} showLabel={false}>
                                    {!isFieldHidden('is_subcontracted') && (
                                      <div className="checkbox-group" style={{ order: getFieldOrder('is_subcontracted', 3) }}>
                                        <input type="checkbox" id="is_sub" checked={form.is_subcontracted} onChange={e => handleChange("is_subcontracted", e.target.checked)} disabled={form.status === "Submitted" || form.status === "Cancelled" || isFieldReadOnly('is_subcontracted')} />
                                        <label htmlFor="is_sub">{getFieldProperty('is_subcontracted', { label: 'Is Subcontracted' }).label}</label>
                                      </div>
                                    )}
                                  </CustomFormField>
                                </div>
                              </div>
                              <div className="so-fg">
                                <label className="so-label" style={{ textTransform: "none" }}>Items</label>
                                <ItemTable
                                  isReadOnly={form.status === "Submitted" || form.status === "Cancelled"}
                                  items={items}
                                  setItems={setItems}
                                  currency={form.currency || ""}
                                  onCreateNewItem={(index) => {
                                    savePiDetailDraft();
                                    sessionStorage.setItem('itemTableReturnUrl', window.location.pathname);
                                    sessionStorage.setItem('itemTableRowIndex', index);
                                    navigate('/create-item');
                                  }}
                                />
                              </div>
                              {renderCustomFieldsForSection('items')}
                            </div>
                          )}
                        </div>
                      )}

                      {/* 6. Taxes and Charges */}
                      {!isSectionHidden('taxes_and_charges') && (
                        <div className="clp-section-card" data-section="taxes_and_charges" data-section-key="taxes_and_charges" data-section-label="Taxes and Charges" style={{ order: getSectionOrder('taxes_and_charges', 6) }}>
                          <div id="slot-section-taxes_and_charges" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                          <div className="clp-section-header" onClick={() => setIsTaxesOpen(!isTaxesOpen)} style={{ cursor: 'pointer' }}>
                            <div className="clp-section-header-left">
                              <span className="clp-section-number-badge">06</span>
                              <div className="clp-section-title-wrap">
                                <span className="clp-section-title">{getSectionProperty('taxes_and_charges', { label: 'Taxes and Charges' }).label}</span>
                              </div>
                            </div>
                            {isTaxesOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                          </div>
                          {isTaxesOpen && (
                            <div className="clp-section-body">
                              <div className="grid-2" style={{ marginBottom: "16px" }}>
                                <CustomFormField fieldname="tax_category" label="Tax Category" section="taxes_and_charges" customization={purchaseInvoiceCustom} defaultOrder={1} showLabel={false}>
                                  {!isFieldHidden('tax_category') && (
                                    <div className="so-fg" style={{ order: getFieldOrder('tax_category', 1) }}>
                                      <label className="so-label">{getFieldProperty('tax_category', { label: 'Tax Category' }).label}{isFieldRequired('tax_category') && <span className="so-star">*</span>}</label>
                                      <SearchableSelect
                                        options={taxCategories.map(tc => ({ value: tc.title || tc.name || tc.tax_category_name || tc.id, label: tc.title || tc.name || tc.tax_category_name || tc.id || JSON.stringify(tc) }))}
                                        value={form.tax_category}
                                        onChange={(val) => handleChange("tax_category", val)}
                                        placeholder="Select Tax Category..."
                                        isReadOnly={form.status === "Submitted" || form.status === "Cancelled" || isFieldReadOnly('tax_category')}
                                        onCreateNew={() => { savePiDetailDraft(); navigate('/create-tax-category', { state: { returnTo: location.pathname, preservedForm: form, preservedItems: items, preservedTaxes: taxes } }); }}
                                        createNewText="+ Create a new Tax Category"
                                        disabled={form.status === "Submitted" || form.status === "Cancelled" || isFieldReadOnly('tax_category')}
                                      />
                                    </div>
                                  )}
                                </CustomFormField>
                                <CustomFormField fieldname="shipping_rule" label="Shipping Rule" section="taxes_and_charges" customization={purchaseInvoiceCustom} defaultOrder={2} showLabel={false}>
                                  {!isFieldHidden('shipping_rule') && (
                                    <div className="so-fg" style={{ order: getFieldOrder('shipping_rule', 2) }}>
                                      <label className="so-label">{getFieldProperty('shipping_rule', { label: 'Shipping Rule' }).label}{isFieldRequired('shipping_rule') && <span className="so-star">*</span>}</label>
                                      <SearchableSelect
                                        options={shippingRules.map(r => ({
                                          value: r.shipping_rule_label || r.label || r.title || r.name || r.id,
                                          label: r.shipping_rule_label || r.label || r.title || r.name
                                        }))}
                                        value={form.shipping_rule}
                                        onChange={(val) => handleChange("shipping_rule", val)}
                                        placeholder="Select Shipping Rule..."
                                        isReadOnly={form.status === "Submitted" || form.status === "Cancelled" || isFieldReadOnly('shipping_rule')}
                                        disabled={form.status === "Submitted" || form.status === "Cancelled" || isFieldReadOnly('shipping_rule')}
                                        onCreateNew={() => {
                                          savePiDetailDraft();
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
                                      />
                                    </div>
                                  )}
                                </CustomFormField>
                                <CustomFormField fieldname="incoterm" label="Incoterm" section="taxes_and_charges" customization={purchaseInvoiceCustom} defaultOrder={3} showLabel={false}>
                                  {!isFieldHidden('incoterm') && (
                                    <div className="so-fg" style={{ order: getFieldOrder('incoterm', 3) }}>
                                      <label className="so-label">{getFieldProperty('incoterm', { label: 'Incoterm' }).label}{isFieldRequired('incoterm') && <span className="so-star">*</span>}</label>
                                      <SearchableSelect
                                        options={incoterms.map(inc => ({
                                          value: inc.code || inc.title || inc.name || inc.id,
                                          label: inc.code && inc.title ? `${inc.code} - ${inc.title}` : (inc.code || inc.title || inc.name)
                                        }))}
                                        value={form.incoterm}
                                        onChange={(val) => handleChange("incoterm", val)}
                                        placeholder="Select Incoterm..."
                                        isReadOnly={form.status === "Submitted" || form.status === "Cancelled" || isFieldReadOnly('incoterm')}
                                        disabled={form.status === "Submitted" || form.status === "Cancelled" || isFieldReadOnly('incoterm')}
                                        onCreateNew={() => {
                                          savePiDetailDraft();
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
                                      />
                                    </div>
                                  )}
                                </CustomFormField>
                                <CustomFormField fieldname="purchase_taxes_and_charges_template" label="Purchase Taxes and Charges Template" section="taxes_and_charges" customization={purchaseInvoiceCustom} defaultOrder={4} showLabel={false}>
                                  {!isFieldHidden('purchase_taxes_and_charges_template') && (
                                    <div className="so-fg" style={{ order: getFieldOrder('purchase_taxes_and_charges_template', 4) }}>
                                      <label className="so-label">{getFieldProperty('purchase_taxes_and_charges_template', { label: 'Purchase Taxes and Charges Template' }).label}{isFieldRequired('purchase_taxes_and_charges_template') && <span className="so-star">*</span>}</label>
                                      <SearchableSelect
                                        options={purchaseTaxesTemplates.map(t => ({ value: t.name || t.title || t.id, label: t.name || t.title || t.id || JSON.stringify(t) }))}
                                        value={form.purchase_taxes_and_charges_template}
                                        onChange={(val) => {
                                          handleChange("purchase_taxes_and_charges_template", val);
                                          fetchAndApplyTaxTemplate(val, purchaseTaxesTemplates, setTaxes);
                                        }}
                                        placeholder="Select Template..."
                                        isReadOnly={form.status === "Submitted" || form.status === "Cancelled" || isFieldReadOnly('purchase_taxes_and_charges_template')}
                                        onCreateNew={() => { savePiDetailDraft(); navigate('/purchase-taxes-templates/new', { state: { returnTo: location.pathname, returnUrl: location.pathname, preservedForm: form, preservedItems: items, preservedTaxes: taxes } }); }}
                                        createNewText="+ Create a new Template"
                                        disabled={form.status === "Submitted" || form.status === "Cancelled" || isFieldReadOnly('purchase_taxes_and_charges_template')}
                                      />
                                    </div>
                                  )}
                                </CustomFormField>
                              </div>

                              <div className="so-fg" style={{ marginTop: "16px" }}>
                                <label className="so-label" style={{ textTransform: "none" }}>Purchase Taxes and Charges</label>
                                <PurchaseTaxTable
                                  taxes={taxes}
                                  setTaxes={setTaxes}
                                  subtotal={form.total || 0}
                                  totalQuantity={form.total_quantity || 0}
                                />
                              </div>

                              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '16px', marginTop: '20px', width: '100%' }}>
                                <CustomFormField fieldname="taxes_and_charges_added" label="Taxes and Charges Added" section="taxes_and_charges" customization={purchaseInvoiceCustom} defaultOrder={5} showLabel={false}>
                                  {!isFieldHidden('taxes_and_charges_added') && (
                                    <div className="so-fg" style={{ order: getFieldOrder('taxes_and_charges_added', 5) }}>
                                      <label className="so-label">{getFieldProperty('taxes_and_charges_added', { label: 'Taxes and Charges Added' }).label} ({form?.currency || companyCurrency || ''})</label>
                                      <input type="text" className="so-input" style={{ background: "#f8fafc", borderColor: "transparent", textAlign: "right" }} readOnly value={form.taxes_and_charges_added} />
                                    </div>
                                  )}
                                </CustomFormField>
                                <CustomFormField fieldname="taxes_and_charges_deducted" label="Taxes and Charges Deducted" section="taxes_and_charges" customization={purchaseInvoiceCustom} defaultOrder={6} showLabel={false}>
                                  {!isFieldHidden('taxes_and_charges_deducted') && (
                                    <div className="so-fg" style={{ order: getFieldOrder('taxes_and_charges_deducted', 6) }}>
                                      <label className="so-label">{getFieldProperty('taxes_and_charges_deducted', { label: 'Taxes and Charges Deducted' }).label} ({form?.currency || companyCurrency || ''})</label>
                                      <input type="text" className="so-input" style={{ background: "#f8fafc", borderColor: "transparent", textAlign: "right" }} readOnly value={form.taxes_and_charges_deducted} />
                                    </div>
                                  )}
                                </CustomFormField>
                                <CustomFormField fieldname="total_taxes_and_charges" label="Total Taxes and Charges" section="taxes_and_charges" customization={purchaseInvoiceCustom} defaultOrder={7} showLabel={false}>
                                  {!isFieldHidden('total_taxes_and_charges') && (
                                    <div className="so-fg" style={{ order: getFieldOrder('total_taxes_and_charges', 7) }}>
                                      <label className="so-label">{getFieldProperty('total_taxes_and_charges', { label: 'Total Taxes and Charges' }).label} ({form?.currency || companyCurrency || ''})</label>
                                      <input type="text" className="so-input" style={{ background: "#f8fafc", borderColor: "transparent", textAlign: "right" }} readOnly value={form.total_taxes_and_charges} />
                                    </div>
                                  )}
                                </CustomFormField>
                              </div>
                              {renderCustomFieldsForSection('taxes_and_charges')}
                            </div>
                          )}
                        </div>
                      )}

                      {/* 7. Totals */}
                      {!isSectionHidden('totals') && (
                        <div className="clp-section-card" data-section="totals" data-section-key="totals" data-section-label="Totals" style={{ order: getSectionOrder('totals', 7) }}>
                          <div id="slot-section-totals" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                          <div className="clp-section-header" onClick={() => setIsTotalsOpen(!isTotalsOpen)} style={{ cursor: 'pointer' }}>
                            <div className="clp-section-header-left">
                              <span className="clp-section-number-badge">07</span>
                              <div className="clp-section-title-wrap">
                                <span className="clp-section-title">{getSectionProperty('totals', { label: 'Totals' }).label}</span>
                              </div>
                            </div>
                            {isTotalsOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                          </div>
                          {isTotalsOpen && (
                            <div className="clp-section-body">
                              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '16px', alignItems: 'end', width: '100%' }}>
                                <CustomFormField fieldname="grand_total" label="Grand Total" section="totals" customization={purchaseInvoiceCustom} defaultOrder={1} showLabel={false}>
                                  {!isFieldHidden('grand_total') && (
                                    <div className="so-fg" style={{ order: getFieldOrder('grand_total', 1) }}>
                                      <label className="so-label">{getFieldProperty('grand_total', { label: 'Grand Total' }).label} ({form?.currency || companyCurrency || ''})</label>
                                      <input type="text" className="so-input" style={{ background: "#f8fafc", borderColor: "transparent", textAlign: "right" }} readOnly value={form.grand_total} />
                                    </div>
                                  )}
                                </CustomFormField>
                                <CustomFormField fieldname="use_company_default_round_off_cost_center" label="Use Company Default Round Off Cost Center" section="totals" customization={purchaseInvoiceCustom} defaultOrder={2} showLabel={false}>
                                  {!isFieldHidden('use_company_default_round_off_cost_center') && (
                                    <div className="checkbox-group" style={{ order: getFieldOrder('use_company_default_round_off_cost_center', 2), height: '34px', marginBottom: 0 }}>
                                      <input type="checkbox" id="round_off" checked={form.use_company_default_round_off_cost_center} onChange={e => handleChange("use_company_default_round_off_cost_center", e.target.checked)} disabled={form.status === "Submitted" || form.status === "Cancelled" || isFieldReadOnly('use_company_default_round_off_cost_center')} />
                                      <label htmlFor="round_off">{getFieldProperty('use_company_default_round_off_cost_center', { label: 'Use Company Default Round Off Cost Center' }).label}</label>
                                    </div>
                                  )}
                                </CustomFormField>
                                <CustomFormField fieldname="total_advance" label="Total Advance" section="totals" customization={purchaseInvoiceCustom} defaultOrder={3} showLabel={false}>
                                  {!isFieldHidden('total_advance') && (
                                    <div className="so-fg" style={{ order: getFieldOrder('total_advance', 3) }}>
                                      <label className="so-label">{getFieldProperty('total_advance', { label: 'Total Advance' }).label} ({form?.currency || companyCurrency || ''})</label>
                                      <input type="text" className="so-input" style={{ background: "#f8fafc", borderColor: "transparent", textAlign: "right" }} readOnly value={form.total_advance} />
                                    </div>
                                  )}
                                </CustomFormField>
                              </div>
                              {renderCustomFieldsForSection('totals')}
                            </div>
                          )}
                        </div>
                      )}

                      {/* 8. Additional Discount */}
                      {!isSectionHidden('additional_discount') && (
                        <div className="clp-section-card" data-section="additional_discount" data-section-key="additional_discount" data-section-label="Additional Discount" style={{ order: getSectionOrder('additional_discount', 8) }}>
                          <div id="slot-section-additional_discount" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                          <div className="clp-section-header" onClick={() => setIsAdditionalDiscountOpen(!isAdditionalDiscountOpen)} style={{ cursor: 'pointer' }}>
                            <div className="clp-section-header-left">
                              <span className="clp-section-number-badge">08</span>
                              <div className="clp-section-title-wrap">
                                <span className="clp-section-title">{getSectionProperty('additional_discount', { label: 'Additional Discount' }).label}</span>
                              </div>
                            </div>
                            {isAdditionalDiscountOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                          </div>
                          {isAdditionalDiscountOpen && (
                            <div className="clp-section-body">
                              <div className="grid-2">
                                <CustomFormField fieldname="apply_additional_discount_on" label="Apply Additional Discount On" section="additional_discount" customization={purchaseInvoiceCustom} defaultOrder={1} showLabel={false}>
                                  {!isFieldHidden('apply_additional_discount_on') && (
                                    <div className="so-fg" style={{ order: getFieldOrder('apply_additional_discount_on', 1) }}>
                                      <label className="so-label">{getFieldProperty('apply_additional_discount_on', { label: 'Apply Additional Discount On' }).label}</label>
                                      <select className="so-select" value={form.apply_additional_discount_on} onChange={e => handleChange("apply_additional_discount_on", e.target.value)} disabled={form.status === "Submitted" || form.status === "Cancelled" || isFieldReadOnly('apply_additional_discount_on')}>
                                        <option>Grand Total</option>
                                        <option>Net Total</option>
                                      </select>
                                    </div>
                                  )}
                                </CustomFormField>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                  <CustomFormField fieldname="additional_discount_percentage" label="Additional Discount Percentage" section="additional_discount" customization={purchaseInvoiceCustom} defaultOrder={2} showLabel={false}>
                                    {!isFieldHidden('additional_discount_percentage') && (
                                      <div className="so-fg" style={{ order: getFieldOrder('additional_discount_percentage', 2) }}>
                                        <label className="so-label">{getFieldProperty('additional_discount_percentage', { label: 'Additional Discount Percentage' }).label}</label>
                                        <input type="text" className="so-input" style={{ textAlign: "right" }} value={form.additional_discount_percentage} onChange={e => handleChange("additional_discount_percentage", e.target.value)} disabled={form.status === "Submitted" || form.status === "Cancelled" || isFieldReadOnly('additional_discount_percentage')} />
                                      </div>
                                    )}
                                  </CustomFormField>
                                  <CustomFormField fieldname="additional_discount_amount" label="Additional Discount Amount" section="additional_discount" customization={purchaseInvoiceCustom} defaultOrder={3} showLabel={false}>
                                    {!isFieldHidden('additional_discount_amount') && (
                                      <div className="so-fg" style={{ order: getFieldOrder('additional_discount_amount', 3) }}>
                                        <label className="so-label">{getFieldProperty('additional_discount_amount', { label: 'Additional Discount Amount' }).label} ({form?.currency || companyCurrency || ''})</label>
                                        <input type="text" className="so-input" style={{ textAlign: "right" }} placeholder="0.00" value={form.additional_discount_amount} onFocus={() => { if (form.status !== "Submitted" && form.status !== "Cancelled" && (form.additional_discount_amount === 0 || form.additional_discount_amount === "0" || form.additional_discount_amount === "0.00")) handleChange("additional_discount_amount", ""); }} onBlur={() => { if (form.status !== "Submitted" && form.status !== "Cancelled") handleChange("additional_discount_amount", Number(form.additional_discount_amount || 0).toFixed(2)); }} onChange={e => handleChange("additional_discount_amount", e.target.value)} disabled={form.status === "Submitted" || form.status === "Cancelled" || isFieldReadOnly('additional_discount_amount')} />
                                      </div>
                                    )}
                                  </CustomFormField>
                                </div>
                              </div>
                              {renderCustomFieldsForSection('additional_discount')}
                            </div>
                          )}
                        </div>
                      )}

                      {getCustomSections().map(renderCustomSection)}
                    </div>

                    {/* Tab 2: Payments */}
                    <div style={{ display: activeTab === "Payments" ? "flex" : "none", flexDirection: "column", gap: "16px" }}>
                      {!isSectionHidden('advance_payments') && (
                        <div className="clp-section-card" data-section="advance_payments" data-section-key="advance_payments" data-section-label="Advance Payments" style={{ order: getSectionOrder('advance_payments', 9) }}>
                          <div id="slot-section-advance_payments" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                          <div className="clp-section-header" onClick={() => setIsAdvancePaymentsOpen(!isAdvancePaymentsOpen)} style={{ cursor: 'pointer' }}>
                            <div className="clp-section-header-left">
                              <span className="clp-section-number-badge">01</span>
                              <div className="clp-section-title-wrap">
                                <span className="clp-section-title">{getSectionProperty('advance_payments', { label: 'Advance Payments' }).label}</span>
                              </div>
                            </div>
                            {isAdvancePaymentsOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                          </div>
                          {isAdvancePaymentsOpen && (
                            <div className="clp-section-body" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                              <CustomFormField fieldname="set_advances_and_allocate_fifo" label="Set Advances and Allocate (FIFO)" section="advance_payments" customization={purchaseInvoiceCustom} defaultOrder={1} showLabel={false}>
                                {!isFieldHidden('set_advances_and_allocate_fifo') && (
                                  <div className="checkbox-group" style={{ order: getFieldOrder('set_advances_and_allocate_fifo', 1) }}>
                                    <input
                                      type="checkbox"
                                      id="fifo"
                                      checked={form.set_advances_and_allocate_fifo}
                                      onChange={e => handleChange("set_advances_and_allocate_fifo", e.target.checked)}
                                      disabled={form.status === "Submitted" || form.status === "Cancelled" || isFieldReadOnly('set_advances_and_allocate_fifo')}
                                    />
                                    <label htmlFor="fifo">{getFieldProperty('set_advances_and_allocate_fifo', { label: 'Set Advances and Allocate (FIFO)' }).label}</label>
                                  </div>
                                )}
                              </CustomFormField>
                              <div>
                                <button type="button" style={{
                                  border: '1px solid #cbd5e1', background: '#fff', color: '#475569',
                                  fontSize: '12.5px', padding: '6px 14px', borderRadius: '4px', cursor: 'pointer', fontWeight: 500
                                }} disabled={form.status === "Submitted" || form.status === "Cancelled"}>
                                  Get Advances Paid
                                </button>
                              </div>
                              <AdvanceTable
                                advances={advances}
                                setAdvances={setAdvances}
                                readOnly={form.status === "Submitted" || form.status === "Cancelled"}
                              />
                              {renderCustomFieldsForSection('advance_payments')}
                            </div>
                          )}
                        </div>
                      )}

                      {!isSectionHidden('write_off') && (
                        <div className="clp-section-card" data-section="write_off" data-section-key="write_off" data-section-label="Write Off" style={{ order: getSectionOrder('write_off', 10) }}>
                          <div id="slot-section-write_off" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                          <div className="clp-section-header" onClick={() => setIsWriteOffOpen(!isWriteOffOpen)} style={{ cursor: 'pointer' }}>
                            <div className="clp-section-header-left">
                              <span className="clp-section-number-badge">02</span>
                              <div className="clp-section-title-wrap">
                                <span className="clp-section-title">{getSectionProperty('write_off', { label: 'Write Off' }).label}</span>
                              </div>
                            </div>
                            {isWriteOffOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                          </div>
                          {isWriteOffOpen && (
                            <div className="clp-section-body">
                              <CustomFormField fieldname="write_off_amount" label="Write Off Amount" section="write_off" customization={purchaseInvoiceCustom} defaultOrder={1} showLabel={false}>
                                {!isFieldHidden('write_off_amount') && (
                                  <div className="so-fg" style={{ width: '50%', order: getFieldOrder('write_off_amount', 1) }}>
                                    <label className="so-label">{getFieldProperty('write_off_amount', { label: 'Write Off Amount' }).label} (AED)</label>
                                    <input
                                      type="text"
                                      className="so-input"
                                      style={{ textAlign: "right" }}
                                      placeholder="0.00"
                                      value={form.write_off_amount}
                                      onFocus={() => { if (form.status !== "Submitted" && form.status !== "Cancelled" && (form.write_off_amount === 0 || form.write_off_amount === "0" || form.write_off_amount === "0.00")) handleChange("write_off_amount", ""); }}
                                      onBlur={() => { if (form.status !== "Submitted" && form.status !== "Cancelled") handleChange("write_off_amount", Number(form.write_off_amount || 0).toFixed(2)); }}
                                      onChange={e => handleChange("write_off_amount", e.target.value)}
                                      readOnly={form.status === "Submitted" || form.status === "Cancelled" || isFieldReadOnly('write_off_amount')}
                                    />
                                  </div>
                                )}
                              </CustomFormField>
                              {renderCustomFieldsForSection('write_off')}
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Tab 3: Address & Contact */}
                    <div style={{ display: activeTab === "Address & Contact" ? "block" : "none" }}>
                      {!isSectionHidden('address_and_contact') && (
                        <div className="clp-section-card" data-section="address_and_contact" data-section-key="address_and_contact" data-section-label="Address & Contact" style={{ order: getSectionOrder('address_and_contact', 11) }}>
                          <div id="slot-section-address_and_contact" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                          <div className="clp-section-header">
                            <div className="clp-section-header-left">
                              <span className="clp-section-number-badge">01</span>
                              <div className="clp-section-title-wrap">
                                <span className="clp-section-title">{getSectionProperty('address_and_contact', { label: 'Address & Contact' }).label}</span>
                              </div>
                            </div>
                          </div>
                          <div className="clp-section-body">
                            <div className="section-title-wrapper">
                              <h3 className="section-title" style={{ fontSize: '13px', marginBottom: '16px', color: '#475569' }}>Dynamic Mapped Office Locations</h3>
                            </div>
                            <GlobalAddressSection addresses={addresses} setAddresses={setAddresses} />
                            {renderCustomFieldsForSection('address_and_contact')}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Tab 4: Terms */}
                    <div style={{ display: activeTab === "Terms" ? "block" : "none" }}>
                      {!isSectionHidden('terms') && (
                        <div className="clp-section-card" data-section="terms" data-section-key="terms" data-section-label="Terms and Conditions" style={{ order: getSectionOrder('terms', 12) }}>
                          <div id="slot-section-terms" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                          <div className="clp-section-header">
                            <div className="clp-section-header-left">
                              <span className="clp-section-number-badge">01</span>
                              <div className="clp-section-title-wrap">
                                <span className="clp-section-title">{getSectionProperty('terms', { label: 'Terms and Conditions' }).label}</span>
                              </div>
                            </div>
                          </div>
                          <div className="clp-section-body">

                            <div style={{ marginBottom: 28 }}>
                              <p style={{ fontFamily: "'Sora', sans-serif", fontSize: 14, fontWeight: 700, color: "#1e293b", marginBottom: 16 }}>Payment Terms</p>

                              <CustomFormField fieldname="payment_terms" label="Payment Terms Template" section="terms" customization={purchaseInvoiceCustom} defaultOrder={1} showLabel={false}>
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
                                      isReadOnly={form.status === "Submitted" || form.status === "Cancelled" || isFieldReadOnly('payment_terms')}
                                      onCreateNew={() => {
                                        savePiDetailDraft();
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
                                )}
                              </CustomFormField>

                              <PaymentScheduleTable
                                payment_schedule={payment_schedule}
                                setPaymentSchedule={setPaymentSchedule}
                                paymentTermsList={paymentTermsList}
                                isReadOnly={form.status === "Submitted" || form.status === "Cancelled"}
                              />
                            </div>

                            <hr className="so-divider" style={{ border: 'none', borderTop: '1px solid #eef2f6', margin: '0 0 28px 0' }} />

                            <CustomFormField fieldname="tc_name" label="Terms and Conditions" section="terms" customization={purchaseInvoiceCustom} defaultOrder={2} showLabel={false}>
                              {!isFieldHidden('tc_name') && (
                                <div style={{ order: getFieldOrder('tc_name', 2) }}>
                                  <TermsandCondition
                                    tcName={form.tc_name}
                                    onTcNameChange={(val) => handleChange('tc_name', val)}
                                    tcDetails={tcDetails}
                                    onTcDetailsChange={setTcDetails}
                                    termsList={termsList}
                                    isReadOnly={form.status === "Submitted" || form.status === "Cancelled" || isFieldReadOnly('tc_name')}
                                    onCreateNew={() => {
                                      savePiDetailDraft();
                                      navigate("/terms/new", {
                                        state: {
                                          returnUrl: location.pathname,
                                          preservedForm: form,
                                          preservedItems: items,
                                          preservedTaxes: taxes
                                        }
                                      });
                                    }}
                                  />
                                </div>
                              )}
                            </CustomFormField>
                            {renderCustomFieldsForSection('terms')}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Tab 5: More Info */}
                    <div style={{ display: activeTab === "More Info" ? "block" : "none" }}>
                      {!isSectionHidden('more_info') && (
                        <div className="clp-section-card" data-section="more_info" data-section-key="more_info" data-section-label="More Information" style={{ order: getSectionOrder('more_info', 13) }}>
                          <div id="slot-section-more_info" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                          <div className="clp-section-header">
                            <div className="clp-section-header-left">
                              <span className="clp-section-number-badge">01</span>
                              <div className="clp-section-title-wrap">
                                <span className="clp-section-title">{getSectionProperty('more_info', { label: 'More Information' }).label}</span>
                              </div>
                            </div>
                          </div>
                          <div className="clp-section-body">
                            <div style={{ marginBottom: '24px' }}>
                              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", cursor: "pointer", marginBottom: "12px" }} onClick={() => setIsStatusOpen(!isStatusOpen)}>
                                <h3 className="clp-section-title" style={{ margin: 0 }}>Status</h3>
                                {isStatusOpen ? <ChevronUp size={16} color="#64748b" /> : <ChevronDown size={16} color="#64748b" />}
                              </div>
                              {isStatusOpen && (
                                <div style={{ borderTop: "1px solid #e2e8f0", paddingTop: "16px" }}>
                                  <div className="grid-2">
                                    <CustomFormField fieldname="status" label="Status" section="more_info" customization={purchaseInvoiceCustom} defaultOrder={1} showLabel={false}>
                                      {!isFieldHidden('status') && (
                                        <div className="so-fg" style={{ order: getFieldOrder('status', 1) }}>
                                          <label className="so-label">{getFieldProperty('status', { label: 'Status' }).label}</label>
                                          <select className="so-input" value={form.status} onChange={(e) => handleChange("status", e.target.value)} disabled={form.status === "Submitted" || form.status === "Cancelled" || isFieldReadOnly('status')}>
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
                                      )}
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
                                  <div className="grid-2">
                                    <CustomFormField fieldname="credit_to" label="Credit To" section="more_info" customization={purchaseInvoiceCustom} required={true} defaultOrder={2} showLabel={false}>
                                      {!isFieldHidden('credit_to') && (
                                        <div className="so-fg" style={{ order: getFieldOrder('credit_to', 2) }}>
                                          <label className="so-label">{getFieldProperty('credit_to', { label: 'Credit To' }).label} <span style={{ color: 'red' }}>*</span></label>
                                          <SearchableSelect
                                            value={form.credit_to}
                                            onChange={(val) => handleChange("credit_to", val)}
                                            options={accountsList}
                                            placeholder="Select Account"
                                            isReadOnly={form.status === "Submitted" || form.status === "Cancelled" || isFieldReadOnly('credit_to')}
                                            onCreateNew={() => setShowAccountModal(true)}
                                            createNewText="+ Create a new Account"
                                            disabled={form.status === "Submitted" || form.status === "Cancelled" || isFieldReadOnly('credit_to')}
                                          />
                                        </div>
                                      )}
                                    </CustomFormField>
                                    <CustomFormField fieldname="is_opening_entry" label="Is Opening Entry" section="more_info" customization={purchaseInvoiceCustom} defaultOrder={3} showLabel={false}>
                                      {!isFieldHidden('is_opening_entry') && (
                                        <div className="so-fg" style={{ order: getFieldOrder('is_opening_entry', 3) }}>
                                          <label className="so-label">{getFieldProperty('is_opening_entry', { label: 'Is Opening Entry' }).label}</label>
                                          <select className="so-input" value={form.is_opening_entry} onChange={(e) => handleChange("is_opening_entry", e.target.value)} disabled={form.status === "Submitted" || form.status === "Cancelled" || isFieldReadOnly('is_opening_entry')}>
                                            <option value="No">No</option>
                                            <option value="Yes">Yes</option>
                                          </select>
                                        </div>
                                      )}
                                    </CustomFormField>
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
                                  <div className="grid-2">
                                    <div>
                                      <div className="so-fg" style={{ marginBottom: '16px' }}>
                                        <label className="so-label">Permit Number</label>
                                        <input type="text" className="so-input" value={form.permit_number} onChange={(e) => handleChange("permit_number", e.target.value)} readOnly={form.status === "Submitted" || form.status === "Cancelled"} />
                                      </div>
                                      <div className="so-fg" style={{ marginBottom: '16px' }}>
                                        <label className="so-label">Recoverable Standard Rated Expenses (AED)</label>
                                        <input type="text" className="so-input" style={{ textAlign: "right" }} placeholder="0.00" value={form.recoverable_standard_rated_expenses} onFocus={() => { if (form.status !== "Submitted" && form.status !== "Cancelled" && (form.recoverable_standard_rated_expenses === 0 || form.recoverable_standard_rated_expenses === "0" || form.recoverable_standard_rated_expenses === "0.00")) handleChange("recoverable_standard_rated_expenses", ""); }} onBlur={() => { if (form.status !== "Submitted" && form.status !== "Cancelled") handleChange("recoverable_standard_rated_expenses", Number(form.recoverable_standard_rated_expenses || 0).toFixed(2)); }} onChange={(e) => handleChange("recoverable_standard_rated_expenses", e.target.value)} readOnly={form.status === "Submitted" || form.status === "Cancelled"} />
                                      </div>
                                      <div className="so-fg">
                                        <label className="so-label">Reverse Charge Applicable</label>
                                        <select className="so-input" value={form.reverse_charge_applicable} onChange={(e) => handleChange("reverse_charge_applicable", e.target.value)} disabled={form.status === "Submitted" || form.status === "Cancelled"}>
                                          <option value="N">N</option>
                                          <option value="Y">Y</option>
                                        </select>
                                      </div>
                                    </div>
                                    <div>
                                      <div className="so-fg">
                                        <label className="so-label">Print Heading</label>
                                        <input type="text" className="so-input" value={form.print_heading} onChange={(e) => handleChange("print_heading", e.target.value)} readOnly={form.status === "Submitted" || form.status === "Cancelled"} />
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
                                  <div className="grid-2">
                                    <div>
                                      <div className="so-fg" style={{ marginBottom: "16px" }}>
                                        <label className="so-label">GST Category</label>
                                        <select className="so-input" value={form.gst_category} onChange={(e) => handleChange("gst_category", e.target.value)} disabled={form.status === "Submitted" || form.status === "Cancelled"}>
                                          <option value="">Select...</option>
                                          <option value="Registered Regular">Registered Regular</option>
                                          <option value="Registered Composition">Registered Composition</option>
                                          <option value="Unregistered">Unregistered</option>
                                          <option value="SEZ">SEZ</option>
                                          <option value="Overseas">Overseas</option>
                                          <option value="UIN Holders">UIN Holders</option>
                                        </select>
                                      </div>
                                      <div className="so-fg" style={{ marginBottom: "16px" }}>
                                        <label className="so-label">Invoice Copy</label>
                                        <select className="so-input" value={form.invoice_copy} onChange={(e) => handleChange("invoice_copy", e.target.value)} disabled={form.status === "Submitted" || form.status === "Cancelled"}>
                                          <option value="Original for Recipient">Original for Recipient</option>
                                          <option value="Duplicate for Transporter">Duplicate for Transporter</option>
                                          <option value="Duplicate for Supplier">Duplicate for Supplier</option>
                                          <option value="Triplicate for Supplier">Triplicate for Supplier</option>
                                        </select>
                                      </div>
                                      <div className="so-fg" style={{ marginBottom: "16px" }}>
                                        <label className="so-label">Reverse Charge Applicable</label>
                                        <select className="so-input" value={form.reverse_charge_applicable} onChange={(e) => handleChange("reverse_charge_applicable", e.target.value)} disabled={form.status === "Submitted" || form.status === "Cancelled"}>
                                          <option value="N">N</option>
                                          <option value="Y">Y</option>
                                        </select>
                                      </div>
                                      <div className="so-fg" style={{ marginBottom: "16px" }}>
                                        <label className="so-label">Invoice Type</label>
                                        <select className="so-input" value={form.invoice_type} onChange={(e) => handleChange("invoice_type", e.target.value)} disabled={form.status === "Submitted" || form.status === "Cancelled"}>
                                          <option value="Regular">Regular</option>
                                          <option value="SEZ">SEZ</option>
                                          <option value="Export">Export</option>
                                          <option value="Deemed Export">Deemed Export</option>
                                        </select>
                                      </div>
                                      <div className="so-fg">
                                        <label className="so-label">E-commerce GSTIN</label>
                                        <input type="text" className="so-input" value={form.ecommerce_gstin} onChange={(e) => handleChange("ecommerce_gstin", e.target.value)} readOnly={form.status === "Submitted" || form.status === "Cancelled"} />
                                      </div>
                                    </div>
                                    <div>
                                      <div className="so-fg" style={{ marginBottom: "16px" }}>
                                        <label className="so-label">Eligibility For ITC</label>
                                        <select className="so-input" value={form.eligibility_for_itc} onChange={(e) => handleChange("eligibility_for_itc", e.target.value)} disabled={form.status === "Submitted" || form.status === "Cancelled"}>
                                          <option value="Input Service Distributor">Input Service Distributor</option>
                                          <option value="Import Of Service">Import Of Service</option>
                                          <option value="Import Of Capital Goods">Import Of Capital Goods</option>
                                          <option value="ITC on Reverse Charge">ITC on Reverse Charge</option>
                                          <option value="Ineligible As Per Section 17(5)">Ineligible As Per Section 17(5)</option>
                                          <option value="Ineligible Others">Ineligible Others</option>
                                          <option value="All Other ITC">All Other ITC</option>
                                        </select>
                                      </div>
                                      <div className="so-fg" style={{ marginBottom: "16px" }}>
                                        <label className="so-label">Availed ITC Integrated Tax</label>
                                        <input type="text" className="so-input" style={{ textAlign: "right" }} placeholder="0.00" value={form.availed_itc_integrated_tax} onFocus={() => { if (form.status !== "Submitted" && form.status !== "Cancelled" && (form.availed_itc_integrated_tax === 0 || form.availed_itc_integrated_tax === "0" || form.availed_itc_integrated_tax === "0.00")) handleChange("availed_itc_integrated_tax", ""); }} onBlur={() => { if (form.status !== "Submitted" && form.status !== "Cancelled") handleChange("availed_itc_integrated_tax", Number(form.availed_itc_integrated_tax || 0).toFixed(2)); }} onChange={(e) => handleChange("availed_itc_integrated_tax", e.target.value)} readOnly={form.status === "Submitted" || form.status === "Cancelled"} />
                                      </div>
                                      <div className="so-fg" style={{ marginBottom: "16px" }}>
                                        <label className="so-label">Availed ITC Central Tax</label>
                                        <input type="text" className="so-input" style={{ textAlign: "right" }} placeholder="0.00" value={form.availed_itc_central_tax} onFocus={() => { if (form.status !== "Submitted" && form.status !== "Cancelled" && (form.availed_itc_central_tax === 0 || form.availed_itc_central_tax === "0" || form.availed_itc_central_tax === "0.00")) handleChange("availed_itc_central_tax", ""); }} onBlur={() => { if (form.status !== "Submitted" && form.status !== "Cancelled") handleChange("availed_itc_central_tax", Number(form.availed_itc_central_tax || 0).toFixed(2)); }} onChange={(e) => handleChange("availed_itc_central_tax", e.target.value)} readOnly={form.status === "Submitted" || form.status === "Cancelled"} />
                                      </div>
                                      <div className="so-fg" style={{ marginBottom: "16px" }}>
                                        <label className="so-label">Availed ITC State/UT Tax</label>
                                        <input type="text" className="so-input" style={{ textAlign: "right" }} placeholder="0.00" value={form.availed_itc_state_tax} onFocus={() => { if (form.status !== "Submitted" && form.status !== "Cancelled" && (form.availed_itc_state_tax === 0 || form.availed_itc_state_tax === "0" || form.availed_itc_state_tax === "0.00")) handleChange("availed_itc_state_tax", ""); }} onBlur={() => { if (form.status !== "Submitted" && form.status !== "Cancelled") handleChange("availed_itc_state_tax", Number(form.availed_itc_state_tax || 0).toFixed(2)); }} onChange={(e) => handleChange("availed_itc_state_tax", e.target.value)} readOnly={form.status === "Submitted" || form.status === "Cancelled"} />
                                      </div>
                                      <div className="so-fg">
                                        <label className="so-label">Availed ITC Cess</label>
                                        <input type="text" className="so-input" style={{ textAlign: "right" }} placeholder="0.00" value={form.availed_itc_cess} onFocus={() => { if (form.status !== "Submitted" && form.status !== "Cancelled" && (form.availed_itc_cess === 0 || form.availed_itc_cess === "0" || form.availed_itc_cess === "0.00")) handleChange("availed_itc_cess", ""); }} onBlur={() => { if (form.status !== "Submitted" && form.status !== "Cancelled") handleChange("availed_itc_cess", Number(form.availed_itc_cess || 0).toFixed(2)); }} onChange={(e) => handleChange("availed_itc_cess", e.target.value)} readOnly={form.status === "Submitted" || form.status === "Cancelled"} />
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
                                  <div className="grid-2" style={{ marginBottom: "16px" }}>
                                    <CustomFormField fieldname="instructions" label="Instructions" section="more_info" customization={purchaseInvoiceCustom} defaultOrder={4} showLabel={false}>
                                      {!isFieldHidden('instructions') && (
                                        <div className="so-fg" style={{ order: getFieldOrder('instructions', 4) }}>
                                          <label className="so-label">{getFieldProperty('instructions', { label: 'Instructions' }).label}</label>
                                          <textarea className="so-input" rows="4" style={{ resize: "vertical" }} value={form.instructions} onChange={(e) => handleChange("instructions", e.target.value)} disabled={form.status === "Submitted" || form.status === "Cancelled" || isFieldReadOnly('instructions')} />
                                        </div>
                                      )}
                                    </CustomFormField>
                                    <CustomFormField fieldname="remarks" label="Remarks" section="more_info" customization={purchaseInvoiceCustom} defaultOrder={5} showLabel={false}>
                                      {!isFieldHidden('remarks') && (
                                        <div className="so-fg" style={{ order: getFieldOrder('remarks', 5) }}>
                                          <label className="so-label">{getFieldProperty('remarks', { label: 'Remarks' }).label}</label>
                                          <textarea className="so-input" rows="4" style={{ resize: "vertical" }} value={form.remarks} onChange={(e) => handleChange("remarks", e.target.value)} disabled={form.status === "Submitted" || form.status === "Cancelled" || isFieldReadOnly('remarks')} />
                                        </div>
                                      )}
                                    </CustomFormField>
                                  </div>
                                  <CustomFormField fieldname="is_internal_supplier" label="Is Internal Supplier" section="more_info" customization={purchaseInvoiceCustom} defaultOrder={6} showLabel={false}>
                                    {!isFieldHidden('is_internal_supplier') && (
                                      <div className="checkbox-group" style={{ marginTop: "8px", order: getFieldOrder('is_internal_supplier', 6) }}>
                                        <input type="checkbox" id="is_internal_supplier" checked={form.is_internal_supplier} onChange={(e) => handleChange("is_internal_supplier", e.target.checked)} disabled={form.status === "Submitted" || form.status === "Cancelled" || isFieldReadOnly('is_internal_supplier')} />
                                        <label htmlFor="is_internal_supplier">{getFieldProperty('is_internal_supplier', { label: 'Is Internal Supplier' }).label}</label>
                                      </div>
                                    )}
                                  </CustomFormField>
                                </div>
                              )}
                            </div>
                            {renderCustomFieldsForSection('more_info')}
                          </div>
                        </div>
                      )}
                    </div>
                  </fieldset>

                  {activeTab === "More Info" && (
                    /* Connections Card (Outside disabled fieldset, inside More Info Tab Only) */
                    <div
                      className={`clp-section-card${!isSidebarConnectionsOpen ? " is-collapsed" : ""}`}
                      style={{ marginTop: "20px" }}
                    >
                      <div
                        className="clp-section-header"
                        onClick={() => setIsSidebarConnectionsOpen(!isSidebarConnectionsOpen)}
                      >
                        <div className="clp-section-header-left">
                          <div className="clp-section-number-badge">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="12" height="12">
                              <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                              <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                            </svg>
                          </div>
                          <div>
                            <div className="clp-section-title">Connections</div>
                            <div className="clp-section-desc">
                              Linked Payment Entry ({paymentEntryCount}), Debit Note ({debitNoteCount}) records
                            </div>
                          </div>
                        </div>
                        {isSidebarConnectionsOpen ? <ChevronUp size={16} color="#64748b" /> : <ChevronDown size={16} color="#64748b" />}
                      </div>

                      {isSidebarConnectionsOpen && (
                        <div className="connections-body">
                          <div className="connections-grid">
                            {/* Card 1: Payment Entry */}
                            <div className="connection-card">
                              <div
                                className="connection-card-left"
                                onClick={() => navigate(`/payment-entries?purchase_invoice_id=${encodeURIComponent(form.series || id || '')}`, {
                                  state: {
                                    purchaseInvoiceId: id,
                                    purchaseInvoiceSeries: form.series || '',
                                    linkedPaymentEntryIds: linkedPaymentEntries.map(pe => pe.id)
                                  }
                                })}
                                title="View linked Payment Entries"
                              >
                                <div
                                  className="connection-icon-box"
                                  style={{ color: "#2563eb", background: "rgba(37, 99, 235, 0.12)" }}
                                >
                                  <CreditCard size={17} />
                                </div>
                                <div style={{ minWidth: 0 }}>
                                  <div className="connection-title">Payment Entry</div>
                                  <div className="connection-subtitle">
                                    {paymentEntryCount} {paymentEntryCount === 1 ? "record" : "records"}
                                  </div>
                                </div>
                              </div>
                              <div className="connection-actions">
                                <span
                                  className="connection-count-badge"
                                  style={{ background: paymentEntryCount > 0 ? "#2563eb" : "#94a3b8" }}
                                >
                                  {paymentEntryCount}
                                </span>
                                <button
                                  type="button"
                                  className="connection-add-btn"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleCreatePaymentEntry();
                                  }}
                                  title="Create Payment Entry"
                                >
                                  <Plus size={14} />
                                </button>
                              </div>
                            </div>

                            {/* Card 2: Debit Note */}
                            <div className="connection-card">
                              <div
                                className="connection-card-left"
                                onClick={() => navigate(`/purchase-invoices?debit_note_against=${encodeURIComponent(form.series || id || '')}&is_return=1`, {
                                  state: {
                                    debitNoteAgainstId: id,
                                    debitNoteAgainstSeries: form.series || '',
                                    linkedDebitNoteIds: linkedDebitNotes.map(dn => dn.id)
                                  }
                                })}
                                title="View linked Debit Notes"
                              >
                                <div
                                  className="connection-icon-box"
                                  style={{ color: "#10b981", background: "rgba(16, 185, 129, 0.12)" }}
                                >
                                  <FileText size={17} />
                                </div>
                                <div style={{ minWidth: 0 }}>
                                  <div className="connection-title">Debit Note</div>
                                  <div className="connection-subtitle">
                                    {debitNoteCount} {debitNoteCount === 1 ? "record" : "records"}
                                  </div>
                                </div>
                              </div>
                              <div className="connection-actions">
                                <span
                                  className="connection-count-badge"
                                  style={{ background: debitNoteCount > 0 ? "#10b981" : "#94a3b8" }}
                                >
                                  {debitNoteCount}
                                </span>
                                <button
                                  type="button"
                                  className="connection-add-btn"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleCreateDebitNote();
                                  }}
                                  title="Create Debit Note"
                                >
                                  <Plus size={14} />
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* RIGHT COLUMN: LIVE SUMMARY SIDEBAR (Matching Sales Order Detail) */}
              <div className="clp-live-summary-sidebar">
                {/* Header */}
                <div className="clp-summary-header">
                  <div className="clp-summary-header-left">
                    <Sparkles size={16} className="clp-summary-sparkle-icon" style={{ color: 'var(--clp-primary)' }} />
                    <span>Live Summary</span>
                  </div>
                  <span className="clp-summary-doctype-badge" style={{ borderRadius: "6px" }}>Purchase Invoice</span>
                </div>

                {/* 4 Action Buttons: Call, Email, Edit, Delete */}
                {(() => {
                  const selectedSup = suppliers.find(s => (s.name || s.supplier_name) === form.supplier);
                  const supPhone = selectedSup?.mobile_no || selectedSup?.phone || "";
                  const supEmail = selectedSup?.email_id || selectedSup?.email || "";
                  return (
                    <div className="clp-summary-actions-grid">
                      <a
                        href={supPhone ? `tel:${supPhone}` : undefined}
                        className="clp-summary-action-btn"
                        title={supPhone ? `Call: ${supPhone}` : "No phone number configured"}
                        style={{ pointerEvents: supPhone ? "auto" : "none", opacity: supPhone ? 1 : 0.45 }}
                        onClick={(e) => !supPhone && e.preventDefault()}
                      >
                        <span className="clp-summary-action-icon call">
                          <Phone size={15} />
                        </span>
                        <span className="clp-summary-action-label">Call</span>
                      </a>
                      <button
                        type="button"
                        className="clp-summary-action-btn"
                        title={supEmail ? `Email: ${supEmail}` : "No email address configured"}
                        style={{ opacity: supEmail ? 1 : 0.45 }}
                        onClick={() => {
                          if (supEmail) {
                            window.location.href = `mailto:${supEmail}`;
                          } else {
                            alert("No email address configured for this record.");
                          }
                        }}
                      >
                        <span className="clp-summary-action-icon email">
                          <Mail size={15} />
                        </span>
                        <span className="clp-summary-action-label">Email</span>
                      </button>
                      <PermissionGuard doctype="Purchase Invoice" action="write">
                        <button
                          type="button"
                          className="clp-summary-action-btn"
                          title="Edit Purchase Invoice Details"
                          onClick={() => setActiveTab("Details")}
                        >
                          <span className="clp-summary-action-icon edit">
                            <Edit3 size={15} />
                          </span>
                          <span className="clp-summary-action-label">Edit</span>
                        </button>
                      </PermissionGuard>
                      <PermissionGuard doctype="Purchase Invoice" action="delete">
                        <button
                          type="button"
                          className="clp-summary-action-btn"
                          title={form.status === "Draft" ? "Delete Purchase Invoice" : "Only draft invoices can be deleted"}
                          style={{ pointerEvents: form.status === "Draft" ? "auto" : "none", opacity: form.status === "Draft" ? 1 : 0.45 }}
                          onClick={() => { }}
                        >
                          <span className="clp-summary-action-icon delete">
                            <Trash2 size={15} />
                          </span>
                          <span className="clp-summary-action-label">Delete</span>
                        </button>
                      </PermissionGuard>
                    </div>
                  );
                })()}

                {/* Identity Header */}
                <div className="clp-summary-identity-header" style={{ padding: '12px 14px 10px', display: 'flex', alignItems: 'center', gap: '11px', borderBottom: '1px solid var(--clp-border-subtle)', background: 'var(--clp-card-bg)' }}>
                  <div style={{ position: 'relative', flexShrink: 0 }}>
                    <div className="clp-summary-avatar" style={{ width: '38px', height: '38px', borderRadius: '50%', background: 'rgba(0, 168, 120, 0.15)', color: '#00A878', fontWeight: 700, fontSize: '13.5px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {((form.supplier || form.series || `PI-${id}`).trim().replace(/^[^a-zA-Z0-9]+/, '')[0] || 'P').toUpperCase()}
                    </div>
                  </div>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <h3 className="clp-summary-identity-name" style={{ margin: 0, fontSize: '13.5px', fontWeight: 700, color: 'var(--clp-text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {form.supplier || form.series || `PI-${id}`}
                    </h3>
                    <span className="clp-summary-identity-sub" style={{ fontSize: '11px', color: 'var(--clp-text-secondary)', display: 'block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {form.series || `PI-${id}`} • Supplier ({form.is_return ? 'Debit Note' : 'Purchase'})
                    </span>
                  </div>
                </div>

                {/* Accordion Sections List */}
                <div className="clp-summary-accordion-list">
                  {/* 1. Financial & Totals */}
                  <div className={`clp-summary-section-box ${openSummarySection === 'financials' ? "is-active-step" : ""}`}>
                    <div className="clp-summary-section-header" onClick={() => toggleSummarySection('financials')}>
                      <div className="clp-summary-section-title-wrap">
                        {openSummarySection === 'financials' ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 13, height: 13, color: 'var(--clp-primary)' }}><line x1="12" y1="1" x2="12" y2="23" /><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>
                        <span>Financial &amp; Totals</span>
                      </div>
                      <span className="clp-summary-count-badge has-filled" style={{ width: 'auto', padding: '0 6px', borderRadius: '4px', fontSize: '10.5px' }}>
                        {form.currency || companyCurrency || 'AED'}
                      </span>
                    </div>
                    {openSummarySection === 'financials' && (
                      <div className="clp-summary-section-body">
                        <div className="clp-summary-field-row">
                          <span className="clp-summary-field-label">Net Total</span>
                          <span className="clp-summary-field-val">{(form.currency || companyCurrency || 'AED')} {(parseFloat(form.total || form.net_total) || 0).toFixed(2)}</span>
                        </div>
                        <div className="clp-summary-field-row">
                          <span className="clp-summary-field-label">Total Taxes</span>
                          <span className="clp-summary-field-val">{(form.currency || companyCurrency || 'AED')} {(parseFloat(form.total_taxes_and_charges) || 0).toFixed(2)}</span>
                        </div>
                        <div className="clp-summary-field-row">
                          <span className="clp-summary-field-label">Total Advance</span>
                          <span className="clp-summary-field-val">{(form.currency || companyCurrency || 'AED')} {(parseFloat(form.total_advance) || 0).toFixed(2)}</span>
                        </div>
                        <div className="clp-summary-field-row" style={{ borderTop: '1px solid var(--clp-border-subtle)', paddingTop: '6px', marginTop: '2px' }}>
                          <span className="clp-summary-field-label" style={{ fontWeight: 700, color: 'var(--clp-text-primary)' }}>Grand Total</span>
                          <span className="clp-summary-field-val" style={{ color: 'var(--clp-primary)', fontWeight: 800, fontSize: '13px' }}>{(form.currency || companyCurrency || 'AED')} {(parseFloat(form.grand_total) || 0).toFixed(2)}</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* 2. Supplier & Invoice */}
                  <div className={`clp-summary-section-box ${openSummarySection === 'supplier' ? "is-active-step" : ""}`}>
                    <div className="clp-summary-section-header" onClick={() => toggleSummarySection('supplier')}>
                      <div className="clp-summary-section-title-wrap">
                        {openSummarySection === 'supplier' ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 13, height: 13, color: 'var(--clp-primary)' }}><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>
                        <span>Supplier &amp; Invoice</span>
                      </div>
                      <span className="clp-summary-count-badge has-filled" style={{ width: 'auto', padding: '0 6px', borderRadius: '4px', fontSize: '10px' }}>
                        {String(form.status || 'Draft')}
                      </span>
                    </div>
                    {openSummarySection === 'supplier' && (
                      <div className="clp-summary-section-body">
                        <div className="clp-summary-field-row">
                          <span className="clp-summary-field-label">Supplier</span>
                          <span className="clp-summary-field-val">{form.supplier || '—'}</span>
                        </div>
                        <div className="clp-summary-field-row">
                          <span className="clp-summary-field-label">Status</span>
                          <span className="clp-summary-field-val">{String(form.status || 'Draft')}</span>
                        </div>
                        <div className="clp-summary-field-row">
                          <span className="clp-summary-field-label">Due Date</span>
                          <span className="clp-summary-field-val">{form.due_date || '—'}</span>
                        </div>
                        <div className="clp-summary-field-row">
                          <span className="clp-summary-field-label">Posting Date</span>
                          <span className="clp-summary-field-val">{form.date || '—'}</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* 3. Items & Pricing */}
                  <div className={`clp-summary-section-box ${openSummarySection === 'items' ? "is-active-step" : ""}`}>
                    {(() => {
                      const itemCount = items.filter(i => i.item_code || i.item_name).length;
                      return (
                        <>
                          <div className="clp-summary-section-header" onClick={() => toggleSummarySection('items')}>
                            <div className="clp-summary-section-title-wrap">
                              {openSummarySection === 'items' ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 13, height: 13, color: 'var(--clp-primary)' }}><rect x="2" y="3" width="20" height="14" rx="2" /><line x1="8" y1="21" x2="16" y2="21" /><line x1="12" y1="17" x2="12" y2="21" /></svg>
                              <span>Items &amp; Pricing</span>
                            </div>
                            <span className="clp-summary-count-badge has-filled" style={{ width: 'auto', padding: '0 6px', borderRadius: '4px', fontSize: '10px' }}>
                              {itemCount} item{itemCount !== 1 ? 's' : ''}
                            </span>
                          </div>
                          {openSummarySection === 'items' && (
                            <div className="clp-summary-section-body">
                              <div className="clp-summary-field-row">
                                <span className="clp-summary-field-label">Item Count</span>
                                <span className="clp-summary-field-val">{itemCount}</span>
                              </div>
                              <div className="clp-summary-field-row">
                                <span className="clp-summary-field-label">Total Qty</span>
                                <span className="clp-summary-field-val">{items.reduce((s, i) => s + (parseFloat(i.qty) || 0), 0)}</span>
                              </div>
                              <div className="clp-summary-field-row">
                                <span className="clp-summary-field-label">Price List</span>
                                <span className="clp-summary-field-val">{form.price_list || '—'}</span>
                              </div>
                            </div>
                          )}
                        </>
                      );
                    })()}
                  </div>

                  {/* 4. Addresses & Terms */}
                  <div className={`clp-summary-section-box ${openSummarySection === 'addresses' ? "is-active-step" : ""}`}>
                    {(() => {
                      const addrCount = addresses ? addresses.length : 0;
                      return (
                        <>
                          <div className="clp-summary-section-header" onClick={() => toggleSummarySection('addresses')}>
                            <div className="clp-summary-section-title-wrap">
                              {openSummarySection === 'addresses' ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 13, height: 13, color: 'var(--clp-primary)' }}><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>
                              <span>Addresses &amp; Terms</span>
                            </div>
                            <span className="clp-summary-count-badge has-filled" style={{ width: 'auto', padding: '0 6px', borderRadius: '4px', fontSize: '10px' }}>
                              {addrCount} addr
                            </span>
                          </div>
                          {openSummarySection === 'addresses' && (
                            <div className="clp-summary-section-body">
                              <div className="clp-summary-field-row">
                                <span className="clp-summary-field-label">Address Count</span>
                                <span className="clp-summary-field-val">{addrCount}</span>
                              </div>
                              <div className="clp-summary-field-row">
                                <span className="clp-summary-field-label">Payment Terms</span>
                                <span className="clp-summary-field-val">{form.payment_terms || '—'}</span>
                              </div>
                              <div className="clp-summary-field-row">
                                <span className="clp-summary-field-label">TC Template</span>
                                <span className="clp-summary-field-val">{form.tc_name || '—'}</span>
                              </div>
                            </div>
                          )}
                        </>
                      );
                    })()}
                  </div>

                  {/* 5. More Information */}
                  <div className={`clp-summary-section-box ${openSummarySection === 'more' ? "is-active-step" : ""}`}>
                    <div className="clp-summary-section-header" onClick={() => toggleSummarySection('more')}>
                      <div className="clp-summary-section-title-wrap">
                        {openSummarySection === 'more' ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 13, height: 13, color: 'var(--clp-primary)' }}><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
                        <span>More Information</span>
                      </div>
                      <span className="clp-summary-count-badge has-filled" style={{ width: 'auto', padding: '0 6px', borderRadius: '4px', fontSize: '10px' }}>
                        {form.currency || companyCurrency || 'AED'}
                      </span>
                    </div>
                    {openSummarySection === 'more' && (
                      <div className="clp-summary-section-body">
                        <div className="clp-summary-field-row">
                          <span className="clp-summary-field-label">Currency</span>
                          <span className="clp-summary-field-val">{form.currency || companyCurrency || 'AED'}</span>
                        </div>
                        <div className="clp-summary-field-row">
                          <span className="clp-summary-field-label">Project</span>
                          <span className="clp-summary-field-val">{form.project || '—'}</span>
                        </div>
                        <div className="clp-summary-field-row">
                          <span className="clp-summary-field-label">Cost Center</span>
                          <span className="clp-summary-field-val">{form.cost_center || '—'}</span>
                        </div>
                        <div className="clp-summary-field-row">
                          <span className="clp-summary-field-label">Exchange Rate</span>
                          <span className="clp-summary-field-val">{form.exchange_rate || '1'}</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Record Sidebar utilities (Assigned To, Tags, Share, Attachments) */}
                  <div style={{ marginTop: '6px' }}>
                    <RecordSidebar
                      doctype="purchase-invoices"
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
                </div>
              </div>
            </div>
          </div>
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

export default PurchaseInvoiceDetail;



