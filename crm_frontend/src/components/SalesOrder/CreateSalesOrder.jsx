import "../../styles/clp-theme.css";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef, useMemo } from "react";
import { ChevronLeft, ChevronRight, Barcode, Settings, MoreVertical } from "lucide-react";
import { scanBarcodeAndAddItem } from "../../utils/barcodeScanner";
import { useNavigate, useLocation, useSearchParams } from "react-router-dom";
import ItemTable from "../item/ItemTable";
import SalesTaxTable, { fetchAndApplyTaxTemplate } from "../salestaxtable/SalesTaxTable";
import CustomerModal from "../customer/CustomerModal";
import CustomizeFormModal from "../CustomizeFormModal";
import CustomFormField from "../common/CustomFormField";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";
import DynamicCustomField from "../common/DynamicCustomField";
import PaymentScheduleTable from "../payment/PaymentScheduleTable";
import { generateScheduleFromTemplate } from "../../utils/paymentTermsHelper";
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
import { API_BASE_URL } from "../../config";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import GlobalAddressSection from "../common/GlobalAddressSection";
import { getExchangeRate } from "../../services/exchangeRateService";
import { toSnake } from "../../utils/metaEngine";
import PermissionGuard from "../PermissionGuard";

export const SALES_ORDER_DEFAULT_SECTIONS = [
  {
    key: "general_details",
    label: "General Details",
    tab: "Details",
    tab_key: "details",
    columns: 2,
    fields: [
      { fieldname: "customer", label: "Customer", fieldtype: "Link", required: true },
      { fieldname: "current_date", label: "Current Date", fieldtype: "Date", required: true },
      { fieldname: "delivery_date", label: "Delivery Date", fieldtype: "Date", required: true },
    ],
  },
  {
    key: "accounting_links",
    label: "Accounting & Links",
    tab: "Details",
    tab_key: "details",
    columns: 2,
    fields: [
      { fieldname: "project", label: "Project", fieldtype: "Link" },
      { fieldname: "cost_center", label: "Cost Center", fieldtype: "Link" },
      { fieldname: "currency", label: "Currency", fieldtype: "Link", required: true },
      { fieldname: "price_list", label: "Price List", fieldtype: "Link" },
      { fieldname: "mode_of_payment", label: "Mode of Payment", fieldtype: "Link" },
      { fieldname: "scan_barcode", label: "Scan Barcode", fieldtype: "Data" },
    ],
  },
  { key: "items_section", label: "Items", tab: "Details", tab_key: "details", columns: 1, fields: [] },
  {
    key: "tax_settings",
    label: "Tax Settings",
    tab: "Details",
    tab_key: "details",
    columns: 2,
    fields: [
      { fieldname: "tax_category", label: "Tax Category", fieldtype: "Link" },
      { fieldname: "sales_taxes_template", label: "Sales Taxes Template", fieldtype: "Link" },
    ],
  },
  { key: "sales_taxes_charges", label: "Sales Taxes and Charges", tab: "Details", tab_key: "details", columns: 1, fields: [] },
  {
    key: "discounts_net_total",
    label: "Discounts & Net Total",
    tab: "Details",
    tab_key: "details",
    columns: 2,
    fields: [
      { fieldname: "additional_discount_on", label: "Apply Additional Discount On", fieldtype: "Select" },
      { fieldname: "additional_discount_percent", label: "Discount Percentage", fieldtype: "Percent" },
      { fieldname: "coupon_code", label: "Coupon Code", fieldtype: "Link" },
      { fieldname: "additional_discount_amount", label: "Discount Amount", fieldtype: "Currency" },
    ],
  },
  { key: "address", label: "Address & Contact", tab: "Address & Contact", tab_key: "Address & Contact", columns: 1, fields: [] },
  {
    key: "terms",
    label: "Terms & Conditions",
    tab: "Terms",
    tab_key: "Terms",
    columns: 1,
    fields: [
      { fieldname: "payment_terms", label: "Payment Terms Template", fieldtype: "Link" },
    ],
  },
  { key: "sales_team", label: "Sales Team", tab: "More Info", tab_key: "More Info", columns: 1, fields: [] },
];

const CreateSalesOrder = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const companyCurrency = useCompanyCurrency();
  const [activeSection, setActiveSection] = useState(() => sessionStorage.getItem('soActiveSection') || "details");
  React.useEffect(() => {
    sessionStorage.setItem('soActiveSection', activeSection);
  }, [activeSection]);
  const hasPrefilledAddresses = useRef(false);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const [discoveredSections, setDiscoveredSections] = useState([]);

  const handleOpenCustomize = () => {
    const formEl = document.getElementById('sales-order-form');
    if (formEl) {
      const discovered = discoverFormLayoutFromDOM(formEl);
      setDiscoveredSections(discovered);
    }
    setShowCustomizeModal(true);
  };

  const [formData, setFormData] = useState(() => {
    const hasPrefill = location.state?.soPrefillData || sessionStorage.getItem('soPrefillData');
    const saved = sessionStorage.getItem('soFormData');
    if (saved && !hasPrefill) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    // Read lead_id from URL query params or sessionStorage prefill
    const urlLeadId = new URLSearchParams(window.location.search).get('lead_id');
    let prefillLeadId = null;
    try {
      const spd = sessionStorage.getItem('salesOrderPrefillData');
      if (spd) { prefillLeadId = JSON.parse(spd).lead_id; }
    } catch (e) { }
    return {
      customer: "", delivery_date: "", order_type: "", current_date: new Date().toISOString().split("T")[0],
      series: "", cost_center: "", project: "", currency: localStorage.getItem('company_currency') || "INR", price_list: "", tax_category: "",
      sales_taxes_template: "", total_quantity: 0, subtotal: 0, total_taxes: 0, net_total: 0,
      grand_total: 0, advance_paid: 0, additional_discount_amount: 0, additional_discount_percent: 0,
      coupon_code: "", coupon_discount_amount: 0, coupon_discount_percentage: 0,
      tc_name: "", tc_details: "", source: "", campaign: "", inter_company_order_reference: "",
      company: "", amended_from: "", sales_partner: "", commission_rate: 0, total_commission: 0, mode_of_payment: "",
      letter_head: "", group_same_items: false,
      exchange_rate: 1, base_currency: "", base_amount: 0,
      lead_id: urlLeadId || prefillLeadId || null,
    };
  });

  const salesOrderCustom = useDocTypeCustomization("SalesOrder", {
    disableDomEngine: true,
    form: formData,
    custom_fields: formData.custom_fields
  });
  const {
    getFieldProperty = (fn, def = {}) => ({ ...def }),
    isFieldHidden = () => false,
    isFieldRequired = () => false,
    isFieldReadOnly = () => false,
    getFieldOrder = (fn, def = 0) => def,
    isSectionHidden = () => false,
    getSectionProperty = (sec, def = {}) => ({ ...def }),
    getSectionCustomFields = () => [],
    getCustomSections = () => [],
    getCustomSectionsAfter = () => [],
    getSectionNumber = (k, def) => def,
    getSectionOrder = (k, def) => def,
    getSectionGridProps = () => ({ numCols: 2, columnBuckets: [[], []], allItems: [] }),
    getDynamicStepConfig,
    doesSectionBelongToTab,
    registerStandardFields,
    validateForm,
    prepareCustomFieldsForSave,
    refreshCustomLayout
  } = salesOrderCustom || {};

  const sectionNumbers = useMemo(() => {
    const map = {};
    const allSecs = [
      ...getCustomSectionsAfter('__start__'),
      { key: 'general_details', hidden: isSectionHidden('general_details') },
      ...getCustomSectionsAfter('general_details'),
      { key: 'accounting_links', hidden: isSectionHidden('accounting_links') },
      ...getCustomSectionsAfter('accounting_links'),
      { key: 'items_section', hidden: isSectionHidden('items_section') },
      ...getCustomSectionsAfter('items_section'),
      { key: 'tax_settings', hidden: isSectionHidden('tax_settings') },
      ...getCustomSectionsAfter('tax_settings'),
      { key: 'sales_taxes_charges', hidden: isSectionHidden('sales_taxes_charges') },
      ...getCustomSectionsAfter('sales_taxes_charges'),
      { key: 'discounts_net_total', hidden: isSectionHidden('discounts_net_total') },
      ...getCustomSectionsAfter('discounts_net_total'),
      { key: 'address', hidden: isSectionHidden('address') },
      ...getCustomSectionsAfter('address'),
      { key: 'terms', hidden: isSectionHidden('terms') },
      ...getCustomSectionsAfter('terms'),
      { key: 'sales_team', hidden: isSectionHidden('sales_team') },
      ...getCustomSectionsAfter('sales_team')
    ];
    const defaultOrders = {
      general_details: 1,
      accounting_links: 2,
      items_section: 3,
      tax_settings: 4,
      sales_taxes_charges: 5,
      discounts_net_total: 6,
      address: 7,
      terms: 8,
      sales_team: 9
    };
    const sorted = allSecs
      .filter(s => !s.hidden)
      .sort((a, b) => getSectionOrder(a.key, defaultOrders[a.key] || 99) - getSectionOrder(b.key, defaultOrders[b.key] || 99));

    let counter = 1;
    sorted.forEach(s => {
      if (s.key && !map[s.key]) {
        map[s.key] = String(counter++).padStart(2, '0');
      }
    });
    return map;
  }, [salesOrderCustom?.savedLayout, isSectionHidden, getCustomSectionsAfter, getSectionOrder]);

  const renderCustomSection = (sec, idx) => {
    if (!sec || sec.hidden || isSectionHidden(sec.key)) return null;
    const badgeNum = sectionNumbers[sec.key] || getSectionNumber(sec.key, sec.layoutOrder || (idx + 1));
    const secOrder = getSectionOrder(sec.key, sec.layoutOrder || (idx + 10));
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
        data-section-label={sec.label || 'Custom Section'}
        data-section-columns={resolvedCols}
        data-custom-section="true"
        style={{ order: secOrder }}
      >
        <div className="clp-section-header">
          <div className="clp-section-header-left">
            <div className="clp-section-number-badge">{badgeNum}</div>
            <div className="clp-section-title-wrap">
              <h3 className="clp-section-title">
                {sec.label || 'Custom Section'}
                {sec.mandatory && <span className="clp-required-star">*</span>}
              </h3>
              <p className="clp-section-desc">Custom section configured for Sales Order</p>
            </div>
          </div>
        </div>
        <div className="clp-section-body">
          <div id={`slot-section-${sec.key}`} className="section-dynamic-slot" style={{ display: 'contents' }}></div>
          <div id={`slot-section-${toSnake(sec.key)}`} className="section-dynamic-slot" style={{ display: 'contents' }}></div>
          {sec.label && <div id={`slot-section-${toSnake(sec.label)}`} className="section-dynamic-slot" style={{ display: 'contents' }}></div>}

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

  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [selectedItemIndex, setSelectedItemIndex] = useState(null);
  const [isPrintSettingsOpen, setIsPrintSettingsOpen] = useState(true);

  const renderCustomFieldsForSection = (secKeyOrLabel) => {
    let fields = [];
    if (salesOrderCustom && typeof salesOrderCustom.getSectionCustomFields === 'function') {
      fields = salesOrderCustom.getSectionCustomFields(secKeyOrLabel);
    }
    if ((!fields || fields.length === 0) && salesOrderCustom?.customFields && salesOrderCustom.customFields.length > 0) {
      const targetNorm = String(secKeyOrLabel || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      fields = salesOrderCustom.customFields.filter(f => {
        const fSecNorm = String(f.section || '').toLowerCase().replace(/[^a-z0-9]/g, '');
        return fSecNorm === targetNorm || fSecNorm.includes(targetNorm) || targetNorm.includes(fSecNorm) ||
          (targetNorm.includes('general') && (fSecNorm === '' || fSecNorm === 'default'));
      });
    }
    if (!fields || fields.length === 0) return null;
    return fields.map(f => {
      const fn = f.fieldname;
      if (salesOrderCustom?.isFieldHidden?.(fn)) return null;
      return (
        <CustomFormField
          key={fn}
          fieldname={fn}
          section={secKeyOrLabel}
          customization={salesOrderCustom}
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
              disabled={Boolean(f.read_only || salesOrderCustom?.isFieldReadOnly?.(fn))}
            />
          </div>
        </CustomFormField>
      );
    });
  };

  const [items, setItems] = useState(() => {
    let savedItems = null;
    const hasPrefill = location.state?.soPrefillData || sessionStorage.getItem('soPrefillData');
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
        const newRow = {
          ...(savedItems[rowIndex] || { id: Date.now(), qty: 0, tax: 0, discount: 0, total: 0 }),
          item_code: createdItem.item_code || createdItem.name || createdItem.id,
          item_name: createdItem.item_name || createdItem.name || "",
          description: createdItem.description || createdItem.item_name || createdItem.name || "",
          uom: createdItem.sales_uom_name || createdItem.stock_uom_name || createdItem.stock_uom_id || createdItem.uom || "Nos",
          rate: createdItem.selling_price || createdItem.standard_rate || 0
        };
        newRow.amount = (parseFloat(newRow.qty) || 0) * (parseFloat(newRow.rate) || 0);
        if (rowIndex >= 0 && rowIndex < savedItems.length) {
          savedItems[rowIndex] = newRow;
        } else {
          savedItems.push(newRow);
        }
      } catch (e) { }
      sessionStorage.removeItem('itemTableCreatedItem');
      sessionStorage.removeItem('itemTableRowIndex');
    }

    return savedItems;
  });
  const [sales_taxes, setSalesTaxes] = useState(() => {
    const hasPrefill = location.state?.soPrefillData || sessionStorage.getItem('soPrefillData');
    const saved = sessionStorage.getItem('soSalesTaxesData');
    return (saved && !hasPrefill) ? JSON.parse(saved) : [{ id: Date.now(), type: "", account_head: "", tax_rate: 0, amount: 0, total: 0 }];
  });
  const [payment_schedule, setPaymentSchedule] = useState(() => {
    const hasPrefill = location.state?.soPrefillData || sessionStorage.getItem('soPrefillData');
    const saved = sessionStorage.getItem('soPaymentScheduleData');
    try {
      const parsed = (saved && !hasPrefill) ? JSON.parse(saved) : null;
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    } catch (_) { }
    return [{ id: Date.now(), payment_term: "", description: "", due_date: "", invoice_portion: 0, payment_amount: 0 }];
  });
  const [tcDetails, setTcDetails] = useState("");
  const [justSavedOrder, setJustSavedOrder] = useState(false);
  const projectRef = useRef(null);

  const [customers, setCustomers] = useState([]);
  const [seriesOptions, setSeriesOptions] = useState([]);
  const [currencies, setCurrencies] = useState([]);
  const [priceLists, setPriceLists] = useState([]);
  const [paymentModes, setPaymentModes] = useState([]);
  const [taxCategories, setTaxCategories] = useState([]);
  const [salesTaxesTemplates, setSalesTaxesTemplates] = useState([]);
  const [availableItems, setAvailableItems] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [costCenters, setCostCenters] = useState([]);

  const [projects, setProjects] = useState([]);
  const [paymentTermTemplates, setPaymentTermTemplates] = useState([]);
  const [paymentTermsList, setPaymentTermsList] = useState([]);
  const [termsList, setTermsList] = useState([]);
  const [letterHeads, setLetterHeads] = useState([]);
  const [coupons, setCoupons] = useState([]);

  const [isSaved, setIsSaved] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [orderId, setOrderId] = useState(null);
  const orderIdRef = useRef(null); // mirrors orderId for synchronous reads after async saves
  const justSaved = useRef(false);

  const [docStatus, setDocStatus] = useState("Draft");
  const isReadOnly = docStatus === "Submitted" || docStatus === "Cancelled";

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
  const [showCustomerModal, setShowCustomerModal] = useState(false);
  const [showCostCenterModal, setShowCostCenterModal] = useState(false);
  const [showModeOfPaymentModal, setShowModeOfPaymentModal] = useState(false);

  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState("");
  const [isTagInputOpen, setIsTagInputOpen] = useState(false);

  const [shareEmails, setShareEmails] = useState([]);
  const [shareInput, setShareInput] = useState("");
  const [isShareInputOpen, setIsShareInputOpen] = useState(false);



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





  // --- Sales Team State & Handlers ---
  const [salesTeam, setSalesTeam] = useState([
    { id: Date.now(), sales_person: "", contribution: 100, contribution_net_total: 0, commission_rate: 0, incentives: 0 }
  ]);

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
    if (formData.customer || prefillQuotationId) {
      const fetchLinkedAddresses = async () => {
        try {
          const token = localStorage.getItem("access_token") || localStorage.getItem("token");

          // Try to resolve the customer ID from the local customers list, as formData.customer might be just the name
          const selectedCustomerObj = customers.find(c => (c.customer_name || c.name || c.id) === formData.customer);
          const customerIdToFetch = selectedCustomerObj ? selectedCustomerObj.id : formData.customer;

          if (customerIdToFetch) {
            let mapped = [];
            try {
              const res = await fetch(`${API_BASE_URL}/customers/${customerIdToFetch}/addresses`, {
                headers: { Authorization: `Bearer ${token}` }
              });
              if (res.ok) {
                const custAddrs = await res.json();
                mapped = (custAddrs || []).map(a => ({
                  id: a.id,
                  address_id: a.id,
                  customer_id: a.customer_id,
                  is_customer_address: true,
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
              console.error("Error fetching customer addresses:", err);
            }

            let customerLinkedAddrs = [];
            try {
              const addrRes = await fetch(`${API_BASE_URL}/addresses?limit=500`, { headers: { Authorization: `Bearer ${token}` } });
              if (addrRes.ok) {
                const addrData = await addrRes.json();
                const allAddrs = Array.isArray(addrData) ? addrData : (addrData.data || []);

                // Find addresses linked to the selected Customer
                customerLinkedAddrs = allAddrs.filter(a => a.links && a.links.some(l =>
                  (l.link_doctype === 'Customer' || l.link_doctype === 'Lead') &&
                  (String(l.link_name) === String(customerIdToFetch) || String(l.link_name) === String(formData.customer))
                ));
              }
            } catch (err) {
              console.error("Error fetching global addresses:", err);
            }

            setAddresses(prev => {
              const merged = [...prev];

              // Merge mapped (CustomerAddresses)
              mapped.forEach(la => {
                if (!merged.find(pa => pa.id === la.id || pa.address_title === la.address_title)) {
                  merged.push(la);
                }
              });

              // Merge addresses linked to the Customer from Address table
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
  }, [formData.customer, prefillQuotationId, customers, prefillPartyId]);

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
    sessionStorage.setItem('soFormData', JSON.stringify(formData));
    sessionStorage.setItem('soItemsData', JSON.stringify(items));
    sessionStorage.setItem('soSalesTaxesData', JSON.stringify(sales_taxes));
    sessionStorage.setItem('soPaymentScheduleData', JSON.stringify(payment_schedule));
  }, [formData, items, sales_taxes, payment_schedule]);

  useEffect(() => {
    let updated = false;
    const nextState = location.state ? { ...location.state } : {};

    const newCustomer = nextState.newCustomer || sessionStorage.getItem('newlyCreatedCustomer');
    if (newCustomer) {
      setFormData(prev => ({ ...prev, customer: newCustomer }));
      delete nextState.newCustomer;
      delete nextState.newCustomerId;
      sessionStorage.removeItem('newlyCreatedCustomer');
      updated = true;
    }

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

    const newSalesTaxTpl = nextState.newSalesTaxesTemplate || sessionStorage.getItem('newlyCreatedSalesTaxesTemplate');
    if (newSalesTaxTpl) {
      setFormData(prev => ({ ...prev, sales_taxes_template: newSalesTaxTpl }));
      delete nextState.newSalesTaxesTemplate;
      sessionStorage.removeItem('newlyCreatedSalesTaxesTemplate');
      updated = true;

      // Re-fetch the template list and apply tax rows
      const token = localStorage.getItem('access_token');
      fetch(`${API_BASE_URL}/sales-taxes-templates`, { headers: { 'Authorization': `Bearer ${token}` } })
        .then(res => res.json())
        .then(freshList => {
          setSalesTaxesTemplates(freshList);
          fetchAndApplyTaxTemplate(newSalesTaxTpl, freshList, setSalesTaxes);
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
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      fetch(`${API_BASE_URL}/payment-terms-templates?t=${Date.now()}`, {
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` }
      })
        .then(res => (res.ok ? res.json() : []))
        .then(data => {
          const list = Array.isArray(data) ? data : (data?.data || []);
          setPaymentTermTemplates(list);
          const ptFull = list.find(t => t.template_name === newPaymentTermsTemplate || t.name === newPaymentTermsTemplate || (t.id && String(t.id) === String(newPaymentTermsTemplate)));
          if (ptFull && ptFull.rows && ptFull.rows.length > 0) {
            setPaymentSchedule(generateScheduleFromTemplate(ptFull, formData.grand_total || formData.net_total || 0, formData.current_date, paymentTermsList));
          }
        })
        .catch(() => { });
      delete nextState.newPaymentTermsTemplate;
      sessionStorage.removeItem('newlyCreatedPaymentTermsTemplate');
      updated = true;
    }

    const newCoupon = nextState.newCouponCode || sessionStorage.getItem('newlyCreatedCouponCode') || sessionStorage.getItem('newCouponCode');
    if (newCoupon) {
      setFormData(prev => ({ ...prev, coupon_code: newCoupon }));
      delete nextState.newCouponCode;
      sessionStorage.removeItem('newlyCreatedCouponCode');
      sessionStorage.removeItem('newCouponCode');
      updated = true;
    }

    if (updated) {
      navigate(location.pathname, { replace: true, state: nextState });
    }
  }, [location.state, location.pathname, navigate]);

  useEffect(() => {
    const clearData = () => {
      sessionStorage.removeItem('soFormData');
      sessionStorage.removeItem('soItemsData');
      sessionStorage.removeItem('soSalesTaxesData');
      sessionStorage.removeItem('soPaymentScheduleData');
      sessionStorage.removeItem('soActiveSection');
    };
    window.addEventListener('beforeunload', clearData);
    return () => window.removeEventListener('beforeunload', clearData);
  }, []);

  useEffect(() => {
    if (companyCurrency && (!formData.currency || formData.currency === 'USD')) {
      setFormData(prev => ({ ...prev, currency: companyCurrency }));
    }
  }, [companyCurrency]);

  // Pre-fill from Quotation "Create ➔ Sales Order"
  useEffect(() => {
    let prefill = null;
    if (location.state && location.state.soPrefillData) {
      prefill = location.state.soPrefillData;
      sessionStorage.removeItem('soPrefillData');
    } else {
      const prefillStr = sessionStorage.getItem('soPrefillData');
      if (prefillStr) {
        prefill = JSON.parse(prefillStr);
        sessionStorage.removeItem('soPrefillData');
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
                    setFormData(prev => prev.customer && prev.customer !== data.customer ? prev : ({ ...prev, customer: leadName }));
                  })
                  .catch(() => setFormData(prev => prev.customer && prev.customer !== data.customer ? prev : ({ ...prev, customer: data.customer })));
              } else {
                setFormData(prev => prev.customer && prev.customer !== data.customer ? prev : ({ ...prev, customer: data.customer }));
              }
            }
          })
          .catch(err => console.error("Error fetching quotation for prefill:", err));
      }

      setFormData(prev => ({
        ...prev,
        customer: prefill.customer || prev.customer,
        lead_id: prefill.lead_id || prev.lead_id || null,
        currency: prefill.currency || prev.currency,
        exchange_rate: prefill.exchange_rate || prev.exchange_rate,
        base_currency: prefill.base_currency || prev.base_currency,
        price_list: prefill.price_list || prev.price_list,
        tax_category: prefill.tax_category || prev.tax_category,
        sales_taxes_template: prefill.sales_taxes_template || prev.sales_taxes_template,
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

      if (Array.isArray(prefill.sales_taxes) && prefill.sales_taxes.length > 0) {
        setSalesTaxes(prefill.sales_taxes.map(tx => ({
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
      console.error("Error reading soPrefillData:", e);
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
            console.log("Ã°Å¸â€Â¥ Payment Terms List Data:", data);
            if (Array.isArray(data)) setPaymentTermsList(data);
            else if (data && Array.isArray(data.data)) setPaymentTermsList(data.data);
            else setPaymentTermsList([]);
          })
          .catch(err => console.error("Error fetching payment terms:", err));



        // Fetch Payment Terms Templates
        fetch(`${API_BASE_URL}/payment-terms-templates?t=${Date.now()}`, { method: "GET", headers })
          .then(res => res.ok ? res.json() : [])
          .then(data => {
            console.log("Ã°Å¸â€Â¥ Payment Term Templates Data:", data);
            if (Array.isArray(data)) setPaymentTermTemplates(data);
            else if (data && Array.isArray(data.data)) setPaymentTermTemplates(data.data);
            else setPaymentTermTemplates([]);
          })
          .catch(err => console.error("Error fetching templates:", err));

        // Fetch Payment Terms List
        fetch(`${API_BASE_URL}/payment-terms`, { method: "GET", headers })
          .then(res => res.ok ? res.json() : [])
          .then(data => {
            console.log("Ã°Å¸â€Â¥ Payment Terms Data:", data);
            if (Array.isArray(data)) setPaymentTermsList(data);
            else if (data && Array.isArray(data.data)) setPaymentTermsList(data.data);
            else setPaymentTermsList([]);
          })
          .catch(err => console.error("Error fetching payment terms:", err));

        // Fetch Terms List
        fetch(`${API_BASE_URL}/terms?t=${Date.now()}`, { method: "GET", headers })
          .then(res => res.ok ? res.json() : [])
          .then(data => {
            console.log("Ã°Å¸â€Â¥ Terms Data:", data);
            const list = Array.isArray(data) ? data : (data && Array.isArray(data.data) ? data.data : []);
            setTermsList(list);
            const newlyCreatedTerm = sessionStorage.getItem('newlyCreatedTerms');
            if (newlyCreatedTerm && list.length > 0) {
              const matched = list.find(t => String(t.title || t.name || t.id).trim() === newlyCreatedTerm.trim());
              if (matched) {
                const tcVal = matched.title || matched.name || matched.id;
                setFormData(prev => ({ ...prev, tc_name: tcVal }));
                setTcDetails(matched.terms_and_conditions || "");
                sessionStorage.removeItem('newlyCreatedTerms');
              }
            }
          })
          .catch(err => console.error("Error fetching terms:", err));

        // Fetch Cost Centers in React
        fetch(`${API_BASE_URL}/cost-centers`, { method: "GET", headers })
          .then(res => res.ok ? res.json() : [])
          .then(data => {
            console.log("Ã°Å¸â€Â¥ Cost Centers Data:", data);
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
            console.log("Ã°Å¸â€Â¥ Projects API Response:", data);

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
        // 1. Fetch Customers
        fetch(`${API_BASE_URL}/customers`, { method: "GET", headers })
          .then(res => res.ok ? res.json() : [])
          .then(data => setCustomers(data))
          .catch(err => console.error("Error fetching customers:", err));

        // 2. Fetch Naming Series
        fetch(`${API_BASE_URL}/naming-series-setup/Sales Order?t=${new Date().getTime()}`, { method: "GET", headers })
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
        fetch(`${API_BASE_URL}/sales-taxes-templates`, { method: "GET", headers })
          .then(res => res.ok ? res.json() : [])
          .then(data => setSalesTaxesTemplates(data))
          .catch(err => console.error("Error fetching tax templates:", err));

        // 8. Fetch Coupons
        fetch(`${API_BASE_URL}/coupons`, { method: "GET", headers })
          .then(res => res.ok ? res.json() : [])
          .then(data => {
            if (Array.isArray(data)) setCoupons(data.filter(c => c.is_active));
            else if (data && Array.isArray(data.data)) setCoupons(data.data.filter(c => c.is_active));

            const newCoupon = location.state?.newCouponCode || sessionStorage.getItem('newlyCreatedCouponCode') || sessionStorage.getItem('newCouponCode') || location.state?.newlyCreatedCoupon;
            if (newCoupon) {
              setFormData(prev => ({ ...prev, coupon_code: newCoupon }));
              handleCouponChange(newCoupon);
              window.history.replaceState({}, document.title);
            }
          })
          .catch(err => console.error("Error fetching coupons:", err));

      } catch (err) {
        console.error("Network error while fetching API data:", err);
      }
    };

    fetchAllData();
  }, []);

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

  const handleChange = (e) => {
    let { name, value, type } = e.target;
    if (type === 'number' || name === 'advance_paid') {
      if (typeof value === 'string') {
        value = value.replace(/^(-?)0+(?=\d)/, '$1');
      }
    }
    setFormData(prev => {
      const newData = { ...prev, [name]: value };

      if (name === "customer" && value) {
        const foundCustomer = customers.find(c => c.customer_name === value || c.name === value || c.id === value);
        if (foundCustomer) {
          if (foundCustomer.price_list) {
            newData.price_list = foundCustomer.price_list;
          }
          const custCurrency = foundCustomer.currency || foundCustomer.default_currency;
          if (custCurrency) {
            newData.currency = custCurrency;
          }
        }
      }

      return newData;
    });

    if (name === "payment_terms" && value && value !== "CREATE_NEW") {
      const foundTemplate = paymentTermTemplates.find(t =>
        t.template_name === value || t.name === value || (t.id && t.id.toString() === value)
      );
      if (foundTemplate && foundTemplate.rows && foundTemplate.rows.length > 0) {
        const netTotal = formData.grand_total || formData.net_total || 0;
        setPaymentSchedule(generateScheduleFromTemplate(foundTemplate, netTotal, formData.current_date, paymentTermsList));
      }
    }

    if (name === "currency" && value) {
      fetchExchangeRate(value);
    }

    if (name === "customer" && value) {
      const foundCustomer = customers.find(c => c.customer_name === value || c.name === value || c.id === value);
      if (foundCustomer && (foundCustomer.disabled || String(foundCustomer.status).toLowerCase() === 'disabled')) {
        alert(`Customer "${foundCustomer.customer_name || value}" is disabled and cannot be selected for a Sales Order.`);
        setFormData(prev => ({ ...prev, customer: "" }));
        return;
      }
      const custCurrency = foundCustomer?.currency || foundCustomer?.default_currency;
      if (custCurrency) {
        fetchExchangeRate(custCurrency);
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
      onSuccess: () => {
        setFormData(prev => ({ ...prev, scan_barcode: "" }));
      },
    });
    setIsScanningBarcode(false);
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
    setSalesTaxes(prev => {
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
  const handleRemoveTaxRow = (id) => { if (sales_taxes.length > 1) setSalesTaxes(sales_taxes.filter(t => t.id !== id)); };
  const handleTaxChange = (id, field, value) => {
    setSalesTaxes(prevTaxes => prevTaxes.map(tax => {
      if (tax.id !== id) return tax;
      return { ...tax, [field]: value };
    }));
  };

  const handleDiscountPercentChange = (percent) => {
    const cleanPercent = typeof percent === 'string' ? percent.replace(/^(-?)0+(?=\d)/, '$1') : percent;
    const percentVal = Number(cleanPercent) || 0;
    let base = formData.additional_discount_on === "Net Total" ? formData.net_total : formData.grand_total;
    if (isNaN(base)) base = 0;
    setFormData(prev => ({ ...prev, additional_discount_percent: cleanPercent === "" ? "" : percentVal, additional_discount_amount: (base * percentVal) / 100 }));
  };
  const handleDiscountAmountChange = (amount) => {
    const cleanAmount = typeof amount === 'string' ? amount.replace(/^(-?)0+(?=\d)/, '$1') : amount;
    const amountVal = Number(cleanAmount) || 0;
    setFormData(prev => ({ ...prev, additional_discount_amount: cleanAmount === "" ? "" : amountVal, additional_discount_percent: 0 }));
  };

  const handleCouponChange = async (val) => {
    setFormData(prev => ({ ...prev, coupon_code: val }));
    if (!val) {
      setFormData(prev => ({ ...prev, additional_discount_amount: 0, additional_discount_percent: "" }));
      return;
    }

    const token = localStorage.getItem("access_token") || localStorage.getItem("token");
    const tSubtotal = items.reduce((s, i) => s + Number(i.amount || 0), 0);
    const tTaxes = sales_taxes.reduce((s, t) => s + Number(t.amount || 0), 0);
    const netBeforeDiscount = tSubtotal + tTaxes;

    try {
      const res = await fetch(`${API_BASE_URL}/coupons/validate`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify({ coupon_code: val, order_amount: netBeforeDiscount })
      });
      if (res.ok) {
        const data = await res.json();
        const pct = data.discount_type === "Percentage" ? data.discount_value : "";
        setFormData(prev => ({ ...prev, additional_discount_amount: data.calculated_discount, additional_discount_percent: pct }));
      } else {
        const errorData = await res.json();
        alert(errorData.detail || "Invalid coupon");
        setFormData(prev => ({ ...prev, coupon_code: "", additional_discount_amount: 0, additional_discount_percent: "" }));
      }
    } catch (e) {
      console.error(e);
      alert("Error validating coupon");
      setFormData(prev => ({ ...prev, coupon_code: "", additional_discount_amount: 0, additional_discount_percent: "" }));
    }
  };

  useEffect(() => {
    const tQty = items.reduce((s, i) => s + Number(i.qty || 0), 0);
    const tSubtotal = items.reduce((s, i) => s + Number(i.amount || 0), 0);
    const tTaxes = sales_taxes.reduce((s, t) => s + Number(t.amount || 0), 0);

    const netTotal = tSubtotal;

    let manualDiscount = formData.additional_discount_amount || 0;
    if (formData.additional_discount_percent > 0) {
      let base = formData.additional_discount_on === "Net Total" ? netTotal : (netTotal + tTaxes);
      if (isNaN(base)) base = 0;
      manualDiscount = (base * formData.additional_discount_percent) / 100;
    }

    const totalDiscount = manualDiscount;
    const grandTotal = netTotal + tTaxes - totalDiscount;
    setFormData(prev => {
      const newBaseAmount = grandTotal * (Number(prev.exchange_rate) || 1);
      if (
        Number(prev.total_quantity) === tQty &&
        Number(prev.subtotal) === tSubtotal &&
        Number(prev.total_taxes) === tTaxes &&
        Number(prev.net_total) === netTotal &&
        Number(prev.grand_total) === grandTotal &&
        Number(prev.additional_discount_amount) === manualDiscount &&
        Number(prev.base_amount) === newBaseAmount
      ) {
        return prev;
      }
      return { ...prev, total_quantity: tQty, subtotal: tSubtotal, total_taxes: tTaxes, net_total: netTotal, grand_total: grandTotal, additional_discount_amount: manualDiscount, base_amount: newBaseAmount.toFixed(2) };
    });
  }, [items, sales_taxes, formData.additional_discount_percent, formData.additional_discount_amount, formData.additional_discount_on, formData.exchange_rate, formData.coupon_code]);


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
  }, [formData, items, sales_taxes, assignedTo]);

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

    if (typeof validateForm === 'function') {
      const formValidation = validateForm({ ...formData, items }, salesOrderCustom.customFieldValues);
      if (!formValidation.valid) {
        alert(formValidation.error);
        return;
      }
    }

    const requiredFields = [
      { field: 'customer', name: 'Customer' },
      { field: 'delivery_date', name: 'Delivery Date' },
      { field: 'sales_taxes_template', name: 'Sales Taxes Template' }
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
      alert(`Cannot save Sales Order. Customer "${selectedCust.customer_name || formData.customer}" is disabled.`);
      return;
    }
    if (selectedCust && selectedCust.is_frozen) {
      alert(`Customer "${selectedCust.customer_name || formData.customer}" is frozen (${selectedCust.freeze_reason || 'Account frozen'}). Cannot create sales order.`);
      return;
    }

    // Determine address logic Dynamically
    const primaryAddr = addresses.find(a => a.is_primary_address) || addresses[0];
    const shippingAddr = addresses.find(a => a.is_shipping_address) || primaryAddr;
    const finalCustomerAddress = primaryAddr ? (primaryAddr.address_title || primaryAddr.id) : formData.customer_address;
    const finalShippingAddress = shippingAddr ? (shippingAddr.address_title || shippingAddr.id) : formData.shipping_address_name;
    const finalDispatchAddress = finalCustomerAddress; // Default to primary

    const itemsPayload = items.map(item => ({
      ...item,
      tax: item.tax !== undefined ? item.tax : 0,
      discount: item.discount !== undefined ? item.discount : 0
    }));

    const salesTaxesPayload = sales_taxes.map(tax => ({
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
      additional_discount_percent: formData.additional_discount_percent === "" ? 0 : Number(formData.additional_discount_percent),
      additional_discount_amount: formData.additional_discount_amount === "" ? 0 : Number(formData.additional_discount_amount),
      quotation_id: prefillQuotationId,
      amended_from: formData.amended_from ? String(formData.amended_from) : null,
      customer_address: finalCustomerAddress,
      shipping_address_name: finalShippingAddress,
      dispatch_address_name: finalDispatchAddress,
      delivery_date: formData.delivery_date === "" ? null : formData.delivery_date,
      items: itemsPayload,
      sales_taxes: salesTaxesPayload,
      payment_schedule: paymentSchedulePayload,
      tc_details: tcDetails,
      sales_team: salesTeam.map(st => ({
        ...st,
        contribution: parseFloat(st.contribution) || 0,
        contribution_net_total: parseFloat(st.contribution_net_total) || 0,
        commission_rate: parseFloat(st.commission_rate) || 0,
        incentives: parseFloat(st.incentives) || 0
      })),
      assigned_to: assignedTo, // New
      tags: Array.isArray(tags) ? tags.join(", ") : tags, // New
      doc_status: docStatus
    };

    const token = localStorage.getItem("access_token") || localStorage.getItem("token");
    const headers = {
      "Content-Type": "application/json",
      ...(token && { "Authorization": `Bearer ${token}` })
    };

    try {
      let currentOrderId = orderId;

      if (!isSaved) {
        const response = await fetch(`${API_BASE_URL}/sales-orders/`, {
          method: "POST",
          headers: headers,
          body: JSON.stringify(payload)
        });

        if (response.ok) {
          const data = await response.json();
          currentOrderId = data.order_id;
          setOrderId(currentOrderId);
          orderIdRef.current = currentOrderId; // sync ref for immediate reads
          justSaved.current = true;
          setIsSaved(true);
          setIsDirty(false);
          setFormData(prev => ({
            ...prev,
            customer_address: finalCustomerAddress,
            shipping_address_name: finalShippingAddress,
            dispatch_address_name: finalDispatchAddress,
          }));
          sessionStorage.removeItem('soFormData');
        } else {
          const err = await response.json();
          return alert(`Error: ${JSON.stringify(err)}`);
        }
      } else if (isDirty) {
        const response = await fetch(`${API_BASE_URL}/sales-orders/${orderId}`, {
          method: "PUT",
          headers: headers,
          body: JSON.stringify(payload)
        });

        if (response.ok) {
          justSaved.current = true;
          setIsDirty(false);
          setFormData(prev => ({
            ...prev,
            customer_address: finalCustomerAddress,
            shipping_address_name: finalShippingAddress,
            dispatch_address_name: finalDispatchAddress,
          }));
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

          const uploadRes = await fetch(`${API_BASE_URL}/document-attachments/sales-orders/${currentOrderId}`, {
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

      // 3. Link addresses to this Sales Order via address_links table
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
                link_doctype: "Sales Order",
                link_name: String(currentOrderId),
                link_title: formData.series || `SO-${currentOrderId}`
              })
            });
            // Silently ignore 400 (duplicate link already exists)
          } catch (linkErr) {
            console.error("Error linking address to Sales Order:", linkErr);
          }
        }
      }

      // 4. Redirect back to returnUrl if created from a linked field (e.g. Project), or to detail page from Connections
      const returnUrl = location.state?.returnUrl || sessionStorage.getItem("salesOrderReturnUrl");
      if (returnUrl && currentOrderId) {
        sessionStorage.removeItem("salesOrderReturnUrl");
        const createdSeries = data?.series || data?.name || String(currentOrderId);
        sessionStorage.setItem("newlyCreatedSalesOrder", createdSeries);
        navigate(returnUrl, { replace: true, state: { newSalesOrder: createdSeries } });
      } else if (location.state?.returnTo && currentOrderId) {
        navigate(`/sales-orders/${currentOrderId}`, { replace: true });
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
      // If the order hasn't been saved yet, auto-save first to get an orderId
      let currentOrderId = orderIdRef.current || orderId;
      if (!isSaved || !currentOrderId) {
        await handleSubmit(null);
        // After handleSubmit, orderIdRef.current is set synchronously (React state is async)
        currentOrderId = orderIdRef.current;
      }

      if (!currentOrderId) {
        return alert("Please save the Sales Order first before submitting.");
      }

      const itemsPayload = items.map(item => ({
        ...item,
        tax: item.tax !== undefined ? item.tax : 0,
        discount: item.discount !== undefined ? item.discount : 0
      }));

      const salesTaxesPayload = sales_taxes.map(tax => ({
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

      const primaryAddr = addresses.find(a => a.is_primary_address) || addresses[0];
      const shippingAddr = addresses.find(a => a.is_shipping_address) || primaryAddr;
      const finalCustomerAddress = primaryAddr ? (primaryAddr.address_title || primaryAddr.id) : formData.customer_address;
      const finalShippingAddress = shippingAddr ? (shippingAddr.address_title || shippingAddr.id) : formData.shipping_address_name;
      const finalDispatchAddress = finalCustomerAddress || formData.dispatch_address_name;

      const payload = {
        ...formData,
        customer_address: finalCustomerAddress,
        shipping_address_name: finalShippingAddress,
        dispatch_address_name: finalDispatchAddress,
        additional_discount_percent: formData.additional_discount_percent === "" ? 0 : Number(formData.additional_discount_percent),
        additional_discount_amount: formData.additional_discount_amount === "" ? 0 : Number(formData.additional_discount_amount),
        quotation_id: prefillQuotationId,
        amended_from: formData.amended_from ? String(formData.amended_from) : null,
        delivery_date: formData.delivery_date === "" ? null : formData.delivery_date,
        items: itemsPayload,
        sales_taxes: salesTaxesPayload,
        payment_schedule: paymentSchedulePayload,
        tc_details: tcDetails,
        sales_team: salesTeam.map(st => ({
          ...st,
          contribution: parseFloat(st.contribution) || 0,
          contribution_net_total: parseFloat(st.contribution_net_total) || 0,
          commission_rate: parseFloat(st.commission_rate) || 0,
          incentives: parseFloat(st.incentives) || 0
        })),
        assigned_to: assignedTo,
        tags: Array.isArray(tags) ? tags.join(", ") : tags,
        doc_status: "Submitted"
      };

      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/sales-orders/${currentOrderId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        setDocStatus("Submitted");
        alert("Sales Order submitted successfully!");
        navigate(`/sales-orders/${currentOrderId}`, { replace: true });
      } else {
        const errorData = await res.json().catch(() => ({}));
        alert(errorData.detail || "Failed to submit document");
      }
    } catch (e) {
      alert("Error connecting to server");
    }
  };

  const handleCancelDocument = async () => {
    if (!window.confirm("Are you sure you want to cancel this sales order?")) return;
    try {
      const paymentSchedulePayload = payment_schedule.map(ps => ({
        ...ps,
        payment_term: String(ps.payment_term || ""),
        due_date: ps.due_date === "" ? null : ps.due_date,
        invoice_portion: String(ps.invoice_portion || "0"),
        payment_amount: Number(ps.payment_amount || 0)
      }));

      const primaryAddr = addresses.find(a => a.is_primary_address) || addresses[0];
      const shippingAddr = addresses.find(a => a.is_shipping_address) || primaryAddr;
      const finalCustomerAddress = primaryAddr ? (primaryAddr.address_title || primaryAddr.id) : formData.customer_address;
      const finalShippingAddress = shippingAddr ? (shippingAddr.address_title || shippingAddr.id) : formData.shipping_address_name;
      const finalDispatchAddress = finalCustomerAddress || formData.dispatch_address_name;

      const payload = {
        ...formData,
        customer_address: finalCustomerAddress,
        shipping_address_name: finalShippingAddress,
        dispatch_address_name: finalDispatchAddress,
        additional_discount_percent: formData.additional_discount_percent === "" ? 0 : Number(formData.additional_discount_percent),
        additional_discount_amount: formData.additional_discount_amount === "" ? 0 : Number(formData.additional_discount_amount),
        quotation_id: prefillQuotationId,
        delivery_date: formData.delivery_date === "" ? null : formData.delivery_date,
        items,
        sales_taxes,
        payment_schedule: paymentSchedulePayload,
        tc_details: tcDetails,
        sales_team: salesTeam.map(st => ({
          ...st,
          contribution: parseFloat(st.contribution) || 0,
          contribution_net_total: parseFloat(st.contribution_net_total) || 0,
          commission_rate: parseFloat(st.commission_rate) || 0,
          incentives: parseFloat(st.incentives) || 0
        })),
        assigned_to: assignedTo,
        tags: Array.isArray(tags) ? tags.join(", ") : tags,
        doc_status: "Cancelled"
      };

      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/sales-orders/${orderId}`, {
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
    if (!window.confirm("Are you sure you want to amend this sales order? It will revert to a draft.")) return;
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/sales-orders/${orderId}/amend`, {
        method: "POST",
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok) {
        alert("Sales order amended successfully.");
        window.location.reload();
      } else {
        const errorData = await res.json();
        alert(`Failed to amend: ${errorData.detail || "Unknown error"}`);
      }
    } catch (e) {
      alert("Network error. Make sure the backend server is running.");
    }
  };





  const getInitials = (name) => { if (!name) return "SO"; return name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2); };

  const BASE_STEP_CONFIG = [
    { id: "details", num: "01", title: "Details", label: "Details", badge: "01" },
    { id: "Address & Contact", num: "02", title: "Address", label: "Address", badge: "02" },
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
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    .so-shell { background: #f4f5fa; min-height: 100vh; display: flex; flex-direction: column; font-family: 'DM Sans', sans-serif; }
    
    
    .uiverse-back-btn { position: relative; height: 32px; width: 104px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 9px; display: inline-flex; align-items: center; justify-content: flex-end; padding-right: 12px; cursor: pointer; outline: none; overflow: hidden; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04); transition: border-color 0.3s ease, box-shadow 0.3s ease; flex-shrink: 0; }
    .uiverse-back-btn:hover { border-color: #2563eb; box-shadow: 0 3px 10px rgba(37, 99, 235, 0.25); }
    .uiverse-back-btn .green-box { position: absolute; left: 3px; top: 3px; height: 24px; width: 24px; background: #2563eb; border-radius: 6px; display: flex; align-items: center; justify-content: flex-start; padding-left: 5px; transition: width 0.4s cubic-bezier(0.4, 0, 0.2, 1), background 0.3s ease; z-index: 10; }
    .uiverse-back-btn:hover .green-box { width: calc(100% - 6px); background: #2563eb; }
    .uiverse-back-btn .back-arrow-icon { width: 13px; height: 13px; fill: #ffffff; flex-shrink: 0; }
    .uiverse-back-btn .btn-label { font-size: 11.5px; font-weight: 600; color: #0f172a; z-index: 11; transition: color 0.3s ease; user-select: none; pointer-events: none; padding-left: 24px; }
    .uiverse-back-btn:hover .btn-label { color: #ffffff; }



    .primary-btn-3d { all: unset; cursor: pointer; position: relative; border-radius: 100em; background-color: rgba(0, 0, 0, 0.75); box-shadow: -0.15em -0.15em 0.15em -0.075em rgba(5, 5, 5, 0.25), 0.0375em 0.0375em 0.0675em 0 rgba(5, 5, 5, 0.1); display: inline-block; flex-shrink: 0 !important; white-space: nowrap !important; }
    .primary-btn-3d::after { content: ""; position: absolute; z-index: 0; width: calc(100% + 0.3em); height: calc(100% + 0.3em); top: -0.15em; left: -0.15em; border-radius: inherit; background: linear-gradient(-135deg, rgba(5, 5, 5, 0.5), transparent 20%, transparent 100%); filter: blur(0.0125em); opacity: 0.25; mix-blend-mode: multiply; }
    .primary-btn-3d .button-outer { position: relative; z-index: 1; border-radius: inherit; transition: box-shadow 300ms ease; box-shadow: 0 0.05em 0.05em -0.01em rgba(5, 5, 5, 1), 0 0.01em 0.01em -0.01em rgba(5, 5, 5, 0.5), 0.15em 0.3em 0.1em -0.01em rgba(5, 5, 5, 0.25); }
    .primary-btn-3d:hover .button-outer { box-shadow: 0 0 0 0 rgba(5, 5, 5, 1), 0 0 0 0 rgba(5, 5, 5, 0.5), 0 0 0 0 rgba(5, 5, 5, 0.25); }
    .primary-btn-3d .button-inner { --inset: 0.035em; position: relative; z-index: 1; border-radius: inherit; padding: 0 16px !important; height: 34px !important; display: flex !important; align-items: center !important; justify-content: center !important; box-sizing: border-box !important; white-space: nowrap !important; background-image: linear-gradient(135deg, var(--clp-text-primary), #0f172a); border: 1px solid rgba(255, 255, 255, 0.15); transition: box-shadow 300ms ease, clip-path 250ms ease, background-image 250ms ease, transform 250ms ease; overflow: clip; clip-path: inset(0 0 0 0 round 100em); box-shadow: 0 0 0 0 inset rgba(5, 5, 5, 0.1), -0.05em -0.05em 0.05em 0 inset rgba(5, 5, 5, 0.25), 0 0 0 0 inset rgba(5, 5, 5, 0.1), 0 0 0.05em 0.2em inset rgba(255, 255, 255, 0.15), 0.025em 0.05em 0.1em 0 inset rgba(255, 255, 255, 0.2), 0.12em 0.12em 0.12em inset rgba(255, 255, 255, 0.1), -0.075em -0.25em 0.25em 0.1em inset rgba(5, 5, 5, 0.5); }
    .primary-btn-3d:hover .button-inner { clip-path: inset(clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) round 100em); }
    .primary-btn-3d .button-inner span { position: relative; z-index: 4; font-family: "Inter", sans-serif; letter-spacing: -0.02em; font-weight: 700; font-size: 13.5px; color: #ffffff; display: flex; align-items: center; gap: 6px; white-space: nowrap !important; word-break: keep-all !important; flex-shrink: 0 !important; transition: transform 250ms ease; text-shadow: rgba(0, 0, 0, 0.5) 0 1px 2px; user-select: none; }
    .primary-btn-3d:hover .button-inner span { transform: scale(0.975); }
    .primary-btn-3d:active .button-inner { transform: scale(0.975); }



    
    .so-btn { height: 30px; min-height: 30px; padding: 0 14px; border-radius: 7px; font-size: 12px; font-weight: 600; cursor: pointer; font-family: 'DM Sans', sans-serif; transition: all 0.18s; border: none; display: flex; align-items: center; gap: 7px; outline: none; }
    .so-btn-secondary { background: #ffffff; border: 1px solid #cbd5e1; color: #475569; }
    .so-btn-secondary:hover { background: #f8fafc; border-color: #94a3b8; }
    .so-btn-primary { background: #2563eb; color: #ffffff; border: 1px solid transparent; box-shadow: 0 2px 6px rgba(37, 99, 235, 0.25); }
    .so-btn-primary:hover:not(:disabled) { background: #1d4ed8; transform: translateY(-1px); box-shadow: 0 4px 12px rgba(37, 99, 235, 0.25); }
    .so-btn-primary:active:not(:disabled) { transform: translateY(0); }
    .so-btn-primary:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }
    .so-btn-icon { width: 36px; height: 36px; padding: 0; border-radius: 7px; background: #ffffff; border: 1px solid #e2e8f0; color: #64748b; font-size: 17px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.18s; }
    .so-btn-icon:hover { background: #f8fafc; color: var(--clp-text-primary); }
    
    /* HORIZONTAL TABS START */
    .so-body { flex: 1; display: flex; flex-direction: column; overflow: hidden; background: #f4f5fa; }
    /* HORIZONTAL TABS END */
    
    .so-main { flex: 1; width: 100%; min-width: 0; overflow-y: auto; padding: 0; background: transparent; }
    .so-main .clp-section-card { width: 100%; }
    .so-main::-webkit-scrollbar { width: 6px; }
    .so-main::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
    .so-card { background: #ffffff; border: 1px solid #e9ecf2; border-radius: 12px; padding: 24px; box-shadow: 0 2px 8px rgba(15,14,30,0.03); margin-bottom: 20px; }
    .so-card-header { display: flex; align-items: center; gap: 10px; margin-bottom: 22px; padding-bottom: 12px; border-bottom: 1px solid #f1f5f9; }
    .so-section-badge { width: 24px; height: 24px; border-radius: 6px; background: #eff6ff; color: #2563eb; font-size: 11px; font-weight: 700; display: flex; align-items: center; justify-content: center; border: 1px solid rgba(37, 99, 235, 0.25); flex-shrink: 0; font-family: 'DM Sans', sans-serif; }
    .so-card-title-wrap { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
    .so-card-title { font-family: 'DM Sans', sans-serif; font-size: 13.5px; font-weight: 700; color: #0f172a; margin: 0; display: flex; align-items: center; gap: 8px; word-break: break-word; }
    .so-card-desc { font-family: 'DM Sans', sans-serif; font-size: 11.5px; color: #475569; margin: 0; word-break: break-word; }
    .so-two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 16px 20px; }
    .so-span2 { grid-column: span 2; }
    .so-fg { display: flex; flex-direction: column; gap: 6px; }
    .so-label { font-size: 11px; font-weight: 700; color: #475569; text-transform: uppercase; letter-spacing: 0.5px; }
    .so-star { color: #ef4444; }
    .so-input, .so-select { height: 38px; padding: 0 11px; border: 1px solid #cbd5e1; border-radius: 7px; font-size: 13.5px; font-family: 'DM Sans', sans-serif; color: var(--clp-text-primary); background: #ffffff; outline: none; width: 100%; transition: border-color 0.15s, box-shadow 0.15s; }
    .so-input:focus, .so-select:focus { border-color: var(--clp-primary); box-shadow: 0 0 0 3px rgba(9,146,104,0.08); }
    .so-input.ro { background: #f8fafc; cursor: not-allowed; color: #64748b; }
    .so-input[type="date"] { position: relative; cursor: pointer; }
    .so-input[type="date"]::-webkit-calendar-picker-indicator { opacity: 0; position: absolute; top: 0; left: 0; width: 100%; height: 100%; cursor: pointer; }
    .so-table-wrap { border: 1px solid #e2e8f0; border-radius: 8px; overflow-x: auto; }
    .so-table { min-width: 820px; width: 100%; border-collapse: collapse; }
    .so-table th { background: #f8fafc; padding: 10px 13px; font-size: 11.5px; font-weight: 600; color: #475569; border-bottom: 1px solid #e2e8f0; white-space: nowrap; }
    .so-table td { padding: 7px 10px; border-bottom: 1px solid #f1f5f9; vertical-align: middle; }
    .so-table tr:last-child td { border-bottom: none; }
    .so-ti { width: 100%; min-width: 80px; height: 32px; padding: 0 9px; border: 1px solid transparent; border-radius: 6px; font-size: 13px; font-family: 'DM Sans', sans-serif; background: transparent; outline: none; color: var(--clp-text-primary); transition: border-color 0.15s; }
    .so-ti:hover, .so-ti:focus { border-color: #cbd5e1; background: #ffffff; }
    .so-ti.num { border: 1px solid #e2e8f0; text-align: right; background: #fafafa; }
    .so-ti.num:focus { border-color: var(--clp-primary); background: #fff; }
    .ro-cell { display: flex; align-items: center; background: #f8fafc; border-radius: 6px; padding: 0 9px; height: 32px; color: #475569; font-size: 13px; }
    .ro-cell.green { color: var(--clp-primary); font-weight: 600; }
    .del-btn { cursor: pointer; color: #cbd5e1; font-size: 15px; font-weight: 700; display: flex; align-items: center; justify-content: center; transition: color 0.15s; background: none; border: none; padding: 4px; border-radius: 4px; }
    .del-btn:hover { color: #ef4444; background: #fef2f2; }
    .so-table-actions { display: flex; justify-content: space-between; align-items: center; margin-top: 14px; flex-wrap: wrap; gap: 10px; }
    .so-btn-ghost { background: #ffffff; border: 1px solid #e2e8f0; color: #475569; padding: 5px 13px; border-radius: 6px; font-size: 12.5px; font-weight: 500; cursor: pointer; transition: all 0.15s; font-family: 'DM Sans', sans-serif; }
    .so-btn-ghost:hover { background: #f8fafc; border-color: #94a3b8; }
    .so-totals-row { display: flex; justify-content: flex-end; margin-top: 20px; }
    .so-totals-panel { width: 100%; max-width: 440px; display: flex; flex-direction: column; gap: 12px; }
    .so-sum-label { font-size: 12.5px; color: #64748b; font-weight: 500; margin-bottom: 4px; display: block; }
    .so-sum-input { height: 38px; padding: 0 11px; border: 1px solid #e2e8f0; border-radius: 7px; font-size: 13.5px; font-family: 'DM Sans', sans-serif; color: #64748b; background: #f8fafc; width: 100%; outline: none; }
    .so-sum-input.editable { background: #ffffff; border-color: #cbd5e1; color: var(--clp-text-primary); transition: border-color 0.15s, box-shadow 0.15s; }
    .so-sum-input.editable:focus { border-color: var(--clp-primary); box-shadow: 0 0 0 3px rgba(9,146,104,0.08); }
    .so-sum-input.bold { font-weight: 700; color: #0f172a; font-size: 14.5px; }
    
    .so-totals-grid-split { display: grid; grid-template-columns: repeat(2, 1fr); gap: 24px; width: 100%; margin-top: 20px; }
    .so-totals-split-pair { display: flex; align-items: center; gap: 8px; min-width: 0; }
    .so-totals-split-label { flex: 2; border: 1px solid #e2e8f0; border-radius: 7px; height: 38px; background: #f8fafc; display: flex; align-items: center; padding: 0 12px; font-size: 13px; color: #475569; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .so-totals-split-value { flex: 1; min-width: 140px; border: 1px solid #e2e8f0; border-radius: 7px; height: 38px; background: #f8fafc; display: flex; align-items: center; padding: 0 12px; position: relative; overflow: hidden; }
    .so-totals-split-value.editable { background: #ffffff; border-color: #cbd5e1; transition: border-color 0.15s, box-shadow 0.15s; }
    .so-totals-split-value.editable:focus-within { border-color: var(--clp-primary); box-shadow: 0 0 0 3px rgba(9,146,104,0.08); }
    .so-totals-currency { position: absolute; left: 12px; color: #94a3b8; font-size: 13.5px; pointer-events: none; display: flex; align-items: center; height: 100%; top: 0; }
    .so-totals-field-input { flex: 1; min-width: 0; width: 100%; border: none; background: transparent; font-size: 13.5px; font-family: 'DM Sans', sans-serif; color: #64748b; outline: none; text-align: right; height: 100%; padding: 0; }
    .so-totals-split-value.editable .so-totals-field-input { color: var(--clp-text-primary); }
    .so-totals-field-input.bold { font-weight: 700; color: #0f172a; font-size: 14.5px; }

    .so-divider { border: 0; border-top: 1px solid #e9ecf2; margin: 20px 0; }
    .so-itemfooter { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-top: 20px; }
    .so-disc-card { border: 1px solid #e9ecf2; border-radius: 9px; padding: 18px 20px; background: #fafbfc; }
    .so-disc-head { display: flex; align-items: center; gap: 7px; font-family: 'Inter', sans-serif; font-size: 13.5px; font-weight: 600; color: var(--clp-text-primary); margin-bottom: 16px; }
    .so-footer { height: 62px; padding: 0 32px; border-top: 1px solid #e2e8f0; background: #ffffff; display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; }
    .so-footer-hint { font-size: 12px; color: #94a3b8; font-weight: 500; }
    @media (max-width: 900px) { .so-two-col { grid-template-columns: 1fr; } .so-span2 { grid-column: span 1; } .so-itemfooter { grid-template-columns: 1fr; } }
    @media (max-width: 800px) { .so-totals-grid-split { grid-template-columns: 1fr; gap: 16px; } }
    @media (max-width: 480px) { .so-totals-split-value { min-width: 110px; } .so-totals-split-label { font-size: 12px; } }
    
    /* Header Responsiveness */
    @media (max-width: 767px) { 
      .uiverse-back-btn { width: 88px; height: 28px; flex-shrink: 0; }
      .uiverse-back-btn .btn-label { font-size: 11px; padding-left: 20px; }
      .uiverse-back-btn .green-box { height: 22px; width: 22px; left: 2px; top: 2px; }
      .primary-btn-3d { flex: 0 0 auto; }
      .primary-btn-3d .button-inner { height: 28px !important; padding: 0 12px !important; }
      .primary-btn-3d .button-inner span { font-size: 11.5px !important; gap: 5px !important; }
      .so-main { padding: 0; }
      .so-card { padding: 16px; border-radius: 8px; margin-bottom: 16px; }
    }
    @media (max-width: 429px) { 
      .primary-btn-3d { flex: 1 1 auto; }
      .so-main { padding: 0; }
      .so-card { padding: 14px; }
    }
    
    /* Ã¢â€â‚¬Ã¢â€â‚¬ DARK THEME OVERRIDES FOR SALES ORDER Ã¢â€â‚¬Ã¢â€â‚¬ */
    html[data-theme="dark"] .so-shell, [data-theme="dark"] .so-shell { background: #0B1118; color: #F1F5F9; }
    html[data-theme="dark"] .so-input[type="date"], [data-theme="dark"] .so-input[type="date"] { color-scheme: dark; accent-color: var(--clp-primary); }
    
    /* Address Dropdown */
    html[data-theme="dark"] .dropdown-options-floating-matrix-box, [data-theme="dark"] .dropdown-options-floating-matrix-box { background: #0D141D !important; border-color: #263445 !important; }
    html[data-theme="dark"] .dropdown-option-row-item, [data-theme="dark"] .dropdown-option-row-item { border-color: #263445 !important; }
    html[data-theme="dark"] .dropdown-option-row-item:hover, [data-theme="dark"] .dropdown-option-row-item:hover { background: #1E293B !important; }
    html[data-theme="dark"] .dropdown-option-row-item .title-bold, [data-theme="dark"] .dropdown-option-row-item .title-bold { color: #F1F5F9 !important; }
    html[data-theme="dark"] .dropdown-option-row-item .sub-details, [data-theme="dark"] .dropdown-option-row-item .sub-details { color: #94A3B8 !important; }
    html[data-theme="dark"] .no-records-matched-row, [data-theme="dark"] .no-records-matched-row { color: #94A3B8 !important; }
    html[data-theme="dark"] .dropdown-action-option-footer-row, [data-theme="dark"] .dropdown-action-option-footer-row { background: #0D141D !important; border-color: #263445 !important; color: #10B981 !important; }
    html[data-theme="dark"] .dropdown-action-option-footer-row:hover, [data-theme="dark"] .dropdown-action-option-footer-row:hover { background: #1E293B !important; }

    /* Sales Person Dropdown */
    html[data-theme="dark"] .so-autocomplete-dropdown, [data-theme="dark"] .so-autocomplete-dropdown { background: #0D141D !important; border-color: #263445 !important; }
    html[data-theme="dark"] .so-autocomplete-dropdown > div:first-child > div, [data-theme="dark"] .so-autocomplete-dropdown > div:first-child > div { color: #F1F5F9 !important; }
    html[data-theme="dark"] .so-autocomplete-dropdown > div:first-child > div:hover, [data-theme="dark"] .so-autocomplete-dropdown > div:first-child > div:hover { background: #1E293B !important; }
    html[data-theme="dark"] .so-autocomplete-dropdown > div:last-child, [data-theme="dark"] .so-autocomplete-dropdown > div:last-child { background: #0D141D !important; border-color: #263445 !important; color: #10B981 !important; }
    html[data-theme="dark"] .so-autocomplete-dropdown > div:last-child:hover, [data-theme="dark"] .so-autocomplete-dropdown > div:last-child:hover { background: #1E293B !important; }

    /* Totals Overrides */
    html[data-theme="dark"] .so-totals-split-label, [data-theme="dark"] .so-totals-split-label { background: #0D141D; border-color: #263445; color: #94A3B8; }
    html[data-theme="dark"] .so-totals-split-value, [data-theme="dark"] .so-totals-split-value { background: #0D141D; border-color: #263445; }
    html[data-theme="dark"] .so-totals-split-value.editable, [data-theme="dark"] .so-totals-split-value.editable { background: #0B1118; border-color: #334155; }
    html[data-theme="dark"] .so-totals-field-input, [data-theme="dark"] .so-totals-field-input { color: #94A3B8; }
    html[data-theme="dark"] .so-totals-split-value.editable .so-totals-field-input, [data-theme="dark"] .so-totals-split-value.editable .so-totals-field-input { color: #F1F5F9; }
    html[data-theme="dark"] .so-totals-field-input.bold, [data-theme="dark"] .so-totals-field-input.bold { color: #F8FAFC; }
    html[data-theme="dark"] .so-totals-split-value.editable:focus-within, [data-theme="dark"] .so-totals-split-value.editable:focus-within { border-color: var(--clp-primary); box-shadow: 0 0 0 3px rgba(9,146,104,0.15); }

    html[data-theme="dark"] .uiverse-back-btn, [data-theme="dark"] .uiverse-back-btn { background: #111A24; border-color: #263445; }
    html[data-theme="dark"] .uiverse-back-btn:hover, [data-theme="dark"] .uiverse-back-btn:hover { border-color: var(--clp-primary); box-shadow: 0 3px 10px rgba(9, 146, 104, 0.25); }
    html[data-theme="dark"] .uiverse-back-btn .btn-label, [data-theme="dark"] .uiverse-back-btn .btn-label { color: #CBD5E1; }
    html[data-theme="dark"] .uiverse-back-btn .green-box, [data-theme="dark"] .uiverse-back-btn .green-box { background: var(--clp-primary); }
    html[data-theme="dark"] .uiverse-back-btn:hover .green-box, [data-theme="dark"] .uiverse-back-btn:hover .green-box { background: var(--clp-primary); }
    
    html[data-theme="dark"] .so-body, [data-theme="dark"] .so-body { background: #0B1118; }
    /* Removed dark theme override for stepper bar */

    html[data-theme="dark"] .so-main, [data-theme="dark"] .so-main { background: #0B1118; }
    html[data-theme="dark"] .so-card, [data-theme="dark"] .so-card { background: #111A24; border-color: #263445; box-shadow: 0 1px 3px rgba(0,0,0,0.25); }
    html[data-theme="dark"] .so-card-header, [data-theme="dark"] .so-card-header { border-color: #1E293B; }
    html[data-theme="dark"] .so-section-badge, [data-theme="dark"] .so-section-badge { background: rgba(0, 168, 120, 0.14); color: #00A878; border-color: rgba(0, 168, 120, 0.25); }
    html[data-theme="dark"] .so-card-title, [data-theme="dark"] .so-card-title { color: #F1F5F9; }
    html[data-theme="dark"] .so-card-desc, [data-theme="dark"] .so-card-desc { color: #94A3B8; }
    html[data-theme="dark"] .so-label, [data-theme="dark"] .so-label { color: #94A3B8; }
    html[data-theme="dark"] .so-input, html[data-theme="dark"] .so-select, html[data-theme="dark"] .clp-select, html[data-theme="dark"] select,
    [data-theme="dark"] .so-input, [data-theme="dark"] .so-select, [data-theme="dark"] .clp-select, [data-theme="dark"] select {
      background: #182330 !important;
      border-color: #263445 !important;
      color: #F1F5F9 !important;
      color-scheme: dark;
    }
    html[data-theme="dark"] .so-input:focus, html[data-theme="dark"] .so-select:focus, html[data-theme="dark"] .clp-select:focus, html[data-theme="dark"] select:focus,
    [data-theme="dark"] .so-input:focus, [data-theme="dark"] .so-select:focus, [data-theme="dark"] .clp-select:focus, [data-theme="dark"] select:focus {
      border-color: #00A878 !important;
      box-shadow: 0 0 0 3px rgba(0, 168, 120, 0.25) !important;
    }
    html[data-theme="dark"] select option, [data-theme="dark"] select option,
    html[data-theme="dark"] .clp-select option, [data-theme="dark"] .clp-select option,
    html[data-theme="dark"] .so-select option, [data-theme="dark"] .so-select option,
    html[data-theme="dark"] .so-ti option, [data-theme="dark"] .so-ti option,
    html[data-theme="dark"] .pst-input option, [data-theme="dark"] .pst-input option {
      background: #111A24 !important;
      color: #F1F5F9 !important;
    }
    html[data-theme="dark"] .searchable-select-menu, [data-theme="dark"] .searchable-select-menu {
      background: #111A24 !important;
      border-color: #263445 !important;
      box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.5) !important;
    }
    html[data-theme="dark"] .searchable-select-item, [data-theme="dark"] .searchable-select-item {
      color: #F1F5F9 !important;
      border-bottom-color: #1E293B !important;
    }
    html[data-theme="dark"] .searchable-select-item:hover, [data-theme="dark"] .searchable-select-item:hover {
      background-color: #1E293B !important;
    }
    html[data-theme="dark"] .searchable-select-empty, [data-theme="dark"] .searchable-select-empty {
      color: #94A3B8 !important;
    }
    html[data-theme="dark"] .searchable-select-footer, [data-theme="dark"] .searchable-select-footer {
      background: #0D141D !important;
      border-top-color: #263445 !important;
    }
    html[data-theme="dark"] .searchable-select-action, [data-theme="dark"] .searchable-select-action {
      color: #00A878 !important;
      border-top-color: #1E293B !important;
    }
    html[data-theme="dark"] .searchable-select-action:hover, [data-theme="dark"] .searchable-select-action:hover {
      background-color: #1E293B !important;
    }
    html[data-theme="dark"] .item-table-dropdown, [data-theme="dark"] .item-table-dropdown {
      background: #111A24 !important;
      border-color: #263445 !important;
      box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.5) !important;
    }
    html[data-theme="dark"] .item-table-dropdown-item, [data-theme="dark"] .item-table-dropdown-item {
      color: #F1F5F9 !important;
      border-bottom-color: #1E293B !important;
    }
    html[data-theme="dark"] .item-table-dropdown-item:hover, [data-theme="dark"] .item-table-dropdown-item:hover {
      background-color: #1E293B !important;
    }
    html[data-theme="dark"] .item-table-dropdown-action, [data-theme="dark"] .item-table-dropdown-action {
      background: #0D141D !important;
      color: #00A878 !important;
      border-top-color: #263445 !important;
    }
    html[data-theme="dark"] .item-table-dropdown-action:hover, [data-theme="dark"] .item-table-dropdown-action:hover {
      background-color: #1E293B !important;
    }
    html[data-theme="dark"] .so-input.ro, [data-theme="dark"] .so-input.ro { background: #151F2B; color: #64748B; }

    html[data-theme="dark"] .so-table-wrap, [data-theme="dark"] .so-table-wrap { border-color: #263445; }
    html[data-theme="dark"] .so-table th, [data-theme="dark"] .so-table th { background: #151F2B; border-color: #263445; color: #94A3B8; }
    html[data-theme="dark"] .so-table td, [data-theme="dark"] .so-table td { border-color: #1E293B; }
    html[data-theme="dark"] .so-ti, [data-theme="dark"] .so-ti { color: #F1F5F9; }
    html[data-theme="dark"] .so-ti:hover, [data-theme="dark"] .so-ti:hover { background: #182330; }
    html[data-theme="dark"] .so-ti.num, [data-theme="dark"] .so-ti.num { background: #111A24; border-color: #263445; }
    html[data-theme="dark"] .so-ti.num:focus, [data-theme="dark"] .so-ti.num:focus { background: #182330; border-color: #00A878; }
    html[data-theme="dark"] .ro-cell, [data-theme="dark"] .ro-cell { background: #151F2B; color: #94A3B8; }
    html[data-theme="dark"] .so-btn-primary, [data-theme="dark"] .so-btn-primary { background: #00A878; box-shadow: 0 2px 6px rgba(0, 168, 120, 0.25); }
    html[data-theme="dark"] .so-btn-primary:hover:not(:disabled), [data-theme="dark"] .so-btn-primary:hover:not(:disabled) { background: #008f66; box-shadow: 0 4px 12px rgba(0, 168, 120, 0.25); }
    html[data-theme="dark"] .ro-cell.green, [data-theme="dark"] .ro-cell.green { color: #34D399; }
    html[data-theme="dark"] .so-btn-ghost, [data-theme="dark"] .so-btn-ghost { background: #182330; border-color: #263445; color: #CBD5E1; }
    html[data-theme="dark"] .so-btn-ghost:hover, [data-theme="dark"] .so-btn-ghost:hover { background: #223042; }
    html[data-theme="dark"] .so-sum-label, [data-theme="dark"] .so-sum-label { color: #94A3B8; }
    html[data-theme="dark"] .so-sum-input, [data-theme="dark"] .so-sum-input { background: #151F2B; border-color: #263445; color: #94A3B8; }
    html[data-theme="dark"] .so-sum-input.editable, [data-theme="dark"] .so-sum-input.editable { background: #182330; border-color: #263445; color: #F1F5F9; }
    html[data-theme="dark"] .so-sum-input.bold, [data-theme="dark"] .so-sum-input.bold { color: #F1F5F9; }
    html[data-theme="dark"] .so-divider, [data-theme="dark"] .so-divider { border-color: #1E293B; }
    html[data-theme="dark"] .so-disc-card, [data-theme="dark"] .so-disc-card { background: #111A24; border-color: #263445; }
    html[data-theme="dark"] .so-disc-head, [data-theme="dark"] .so-disc-head { color: #F1F5F9; }
    html[data-theme="dark"] .so-footer, [data-theme="dark"] .so-footer { background: #0D141D; border-color: #263445; }

    /* Dark Theme Missing Table Overrides */
    html[data-theme="dark"] .so-table th, [data-theme="dark"] .so-table th { background: #111A24 !important; color: #94A3B8 !important; border-color: #263445 !important; }
    html[data-theme="dark"] .so-table td, [data-theme="dark"] .so-table td { border-color: #1E293B !important; background: #0B1118 !important; }
    html[data-theme="dark"] .so-ti, [data-theme="dark"] .so-ti { color: #F1F5F9 !important; border-color: #263445 !important; background: #0B1118 !important; }
    html[data-theme="dark"] .so-ti.num, [data-theme="dark"] .so-ti.num { background: #111A24 !important; }
    html[data-theme="dark"] .so-ti:hover, [data-theme="dark"] .so-ti:focus { background: #111A24 !important; border-color: #00A878 !important; }
    html[data-theme="dark"] .so-sum-input, [data-theme="dark"] .so-sum-input { background: #111A24 !important; border-color: #263445 !important; color: #F1F5F9 !important; }
    html[data-theme="dark"] .so-table-wrap, [data-theme="dark"] .so-table-wrap { border-color: #263445 !important; }
    
    html[data-theme="dark"] .ql-toolbar, [data-theme="dark"] .ql-toolbar,
    html[data-theme="dark"] .ql-snow.ql-toolbar, [data-theme="dark"] .ql-snow.ql-toolbar { background: #111A24 !important; border-color: #263445 !important; color: #94A3B8 !important; }
    
    html[data-theme="dark"] .ql-container, [data-theme="dark"] .ql-container,
    html[data-theme="dark"] .ql-snow.ql-container, [data-theme="dark"] .ql-snow.ql-container { background: #0B1118 !important; border-color: #263445 !important; color: #F1F5F9 !important; }
    
    html[data-theme="dark"] .ql-editor, [data-theme="dark"] .ql-editor { color: #F1F5F9 !important; background: #0B1118 !important; }
    html[data-theme="dark"] .ql-picker-label, [data-theme="dark"] .ql-picker-label { color: #94A3B8 !important; }
    html[data-theme="dark"] .ql-snow .ql-stroke, [data-theme="dark"] .ql-snow .ql-stroke { stroke: #94A3B8 !important; }
    html[data-theme="dark"] .ql-snow .ql-fill, [data-theme="dark"] .ql-snow .ql-fill { fill: #94A3B8 !important; }
    html[data-theme="dark"] .ql-snow .ql-picker, [data-theme="dark"] .ql-snow .ql-picker { color: #94A3B8 !important; }
    html[data-theme="dark"] .ql-snow .ql-picker-options, [data-theme="dark"] .ql-snow .ql-picker-options { background: #111A24 !important; border-color: #263445 !important; }
    
    html[data-theme="dark"] .ro-cell, [data-theme="dark"] .ro-cell { background: #111A24 !important; color: #94A3B8 !important; }
    html[data-theme="dark"] .search-as-you-type-input-box, [data-theme="dark"] .search-as-you-type-input-box { background: #0B1118 !important; color: #F1F5F9 !important; border-color: #263445 !important; }
    html[data-theme="dark"] .so-input, [data-theme="dark"] .so-input,
    html[data-theme="dark"] .so-select, [data-theme="dark"] .so-select,
    html[data-theme="dark"] .clp-select, [data-theme="dark"] .clp-select { background: #0B1118 !important; border-color: #263445 !important; color: #F1F5F9 !important; }
    html[data-theme="dark"] .so-input input, [data-theme="dark"] .so-input input { background: transparent !important; color: #F1F5F9 !important; border: none !important; }
    html[data-theme="dark"] .workspace-empty-grid-notice, [data-theme="dark"] .workspace-empty-grid-notice { background: #0B1118 !important; border-color: #263445 !important; color: #94A3B8 !important; }

    /* Custom Terms and Conditions Overrides */
    html[data-theme="dark"] .custom-terms-wrapper .so-fg > div:nth-child(2), [data-theme="dark"] .custom-terms-wrapper .so-fg > div:nth-child(2) { background: #111A24 !important; border-color: #263445 !important; }
    html[data-theme="dark"] .custom-terms-wrapper div[contenteditable], [data-theme="dark"] .custom-terms-wrapper div[contenteditable] { background: #0B1118 !important; border-color: #263445 !important; color: #F1F5F9 !important; }
    html[data-theme="dark"] .custom-terms-wrapper select, [data-theme="dark"] .custom-terms-wrapper select { background: #0B1118 !important; color: #F1F5F9 !important; border-color: #263445 !important; }
    html[data-theme="dark"] .custom-terms-wrapper button, [data-theme="dark"] .custom-terms-wrapper button { color: #94A3B8 !important; }
  `;


  const renderNavButtons = () => {
    const currentIndex = STEP_CONFIG.findIndex(s => s.id === activeSection);
    const hasPrev = currentIndex > 0;
    const hasNext = currentIndex >= 0 && currentIndex < STEP_CONFIG.length - 1;
    const isLast = currentIndex === STEP_CONFIG.length - 1;

    return (
      <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', marginTop: '20px', paddingTop: '16px', borderTop: '1px solid #e9ecf2', order: 9999 }}>
        <div>
          {hasPrev && (
            <button type="button" className="so-btn so-btn-primary" onClick={() => setActiveSection(STEP_CONFIG[currentIndex - 1].id)}><ChevronLeft size={16} /> Previous</button>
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
              Save Sales Order
            </button>
          )}
        </div>
      </div>
    );
  };

  // Standard Sales Order field descriptors with full original render functions
  const standardGeneralFields = useMemo(() => [
    {
      fieldname: 'customer',
      label: 'Customer',
      required: true,
      order: 1,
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
            onCreateNew={() => {
              sessionStorage.setItem("customerReturnUrl", location.pathname);
              navigate("/create-customer", { state: { returnUrl: location.pathname } });
            }}
            createNewText="+ Create a new Customer"
          />
        </div>
      )
    },
    {
      fieldname: 'current_date',
      label: 'Current Date',
      order: 2,
      render: () => (
        <div key="current_date" className="clp-form-group">
          <label className="clp-label">
            {getFieldProperty('current_date', { label: 'Current Date' }).label}
            {isFieldRequired('current_date') && <span className="clp-required-star">*</span>}
          </label>
          <input className="clp-input" type="date" name="current_date" value={formData.current_date} onChange={handleChange} onClick={(e) => e.target.showPicker && e.target.showPicker()} disabled={isReadOnly || isFieldReadOnly('current_date')} required={isFieldRequired('current_date')} />
        </div>
      )
    },
    {
      fieldname: 'delivery_date',
      label: 'Delivery Date',
      required: true,
      order: 3,
      render: () => (
        <div key="delivery_date" className="clp-form-group">
          <label className="clp-label">
            {getFieldProperty('delivery_date', { label: 'Delivery Date' }).label}
            {(isFieldRequired('delivery_date') || true) && <span className="clp-required-star">*</span>}
          </label>
          <input className="clp-input" type="date" name="delivery_date" value={formData.delivery_date} onChange={handleChange} onClick={(e) => e.target.showPicker && e.target.showPicker()} min={new Date().toISOString().split('T')[0]} required={isFieldRequired('delivery_date') || true} disabled={isReadOnly || isFieldReadOnly('delivery_date')} />
        </div>
      )
    },
    {
      fieldname: 'order_type',
      label: 'Order Type',
      order: 4,
      render: () => (
        <div key="order_type" className="clp-form-group">
          <label className="clp-label">
            {getFieldProperty('order_type', { label: 'Order Type' }).label}
            {isFieldRequired('order_type') && <span className="clp-required-star">*</span>}
          </label>
          <select className="clp-select" name="order_type" value={formData.order_type} onChange={handleChange} disabled={isReadOnly || isFieldReadOnly('order_type')} required={isFieldRequired('order_type')}>
            <option value="">Select Type</option>
            <option value="Sales">Sales</option>
            <option value="Maintenance">Maintenance</option>
          </select>
        </div>
      )
    },
    {
      fieldname: 'series',
      label: 'Series',
      order: 5,
      render: () => (
        <div key="series" className="clp-form-group">
          <label className="clp-label">
            {getFieldProperty('series', { label: 'Series' }).label}
            {isFieldRequired('series') && <span className="clp-required-star">*</span>}
          </label>
          <select className="clp-select" value={formData.series || ""} onChange={e => setFormData(prev => ({ ...prev, series: e.target.value }))} disabled={isReadOnly || isFieldReadOnly('series')} required={isFieldRequired('series')}>
            {(Array.isArray(seriesOptions) ? seriesOptions : []).map((opt, i) => (
              <option key={i} value={opt}>{opt}</option>
            ))}
          </select>
        </div>
      )
    }
  ], [formData.customer, formData.current_date, formData.delivery_date, formData.order_type, formData.series, customers, seriesOptions, isReadOnly, handleChange, getFieldProperty, getFieldOrder, isFieldRequired, isFieldReadOnly, navigate, location.pathname]);

  const standardAccountingFields = useMemo(() => [
    {
      fieldname: 'project',
      label: 'Project',
      order: 1,
      render: () => (
        <div key="project" className="clp-form-group">
          <label className="clp-label">
            {getFieldProperty('project', { label: 'Project' }).label}
            {isFieldRequired('project') && <span className="clp-required-star">*</span>}
          </label>
          <div ref={projectRef}>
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
        </div>
      )
    },
    {
      fieldname: 'cost_center',
      label: 'Cost Center',
      order: 2,
      render: () => (
        <div key="cost_center" className="clp-form-group">
          <label className="clp-label">
            {getFieldProperty('cost_center', { label: 'Cost Center' }).label}
            {isFieldRequired('cost_center') && <span className="clp-required-star">*</span>}
          </label>
          <SearchableSelect
            value={formData.cost_center}
            onChange={(val) => handleChange({ target: { name: "cost_center", value: val } })}
            options={costCenters.map(c => ({ value: c.cost_center_name || c.costCenterName || c.id, label: c.cost_center_name || c.costCenterName || c.id }))}
            placeholder="Select Cost Center..."
            isReadOnly={isReadOnly || isFieldReadOnly('cost_center')}
            onCreateNew={() => setShowCostCenterModal(true)}
            createNewText="+ Create a new Cost Center"
          />
        </div>
      )
    },
    {
      fieldname: 'currency',
      label: 'Currency',
      order: 3,
      render: () => (
        <div key="currency" className="clp-form-group">
          <label className="clp-label">
            {getFieldProperty('currency', { label: 'Currency' }).label}
            {isFieldRequired('currency') && <span className="clp-required-star">*</span>}
          </label>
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
            isReadOnly={isReadOnly || isFieldReadOnly('currency')}
          />
        </div>
      )
    },
    {
      fieldname: 'price_list',
      label: 'Price List',
      order: 4,
      render: () => (
        <div key="price_list" className="clp-form-group">
          <label className="clp-label">
            {getFieldProperty('price_list', { label: 'Price List' }).label}
            {isFieldRequired('price_list') && <span className="clp-required-star">*</span>}
          </label>
          <SearchableSelect
            value={formData.price_list}
            onChange={(val) => handleChange({ target: { name: "price_list", value: val } })}
            options={priceLists.map(p => ({ value: p.name || p.price_list_name || p.id, label: p.name || p.price_list_name }))}
            placeholder="Select Price List..."
            isReadOnly={isReadOnly || isFieldReadOnly('price_list')}
            onCreateNew={() => navigate("/price-lists/new", { state: { returnUrl: "/sales-orders/new" } })}
            createNewText="+ Create a new Price List"
          />
        </div>
      )
    },
    {
      fieldname: 'mode_of_payment',
      label: 'Mode of Payment',
      order: 5,
      render: () => (
        <div key="mode_of_payment" className="clp-form-group">
          <label className="clp-label">
            {getFieldProperty('mode_of_payment', { label: 'Mode of Payment' }).label}
            {isFieldRequired('mode_of_payment') && <span className="clp-required-star">*</span>}
          </label>
          <SearchableSelect
            value={formData.mode_of_payment}
            onChange={(val) => handleChange({ target: { name: "mode_of_payment", value: val } })}
            options={paymentModes.map(m => ({ value: m.mode_name || m.name || m.mode_of_payment || m.id, label: m.mode_name || m.name || m.mode_of_payment }))}
            placeholder="Select Mode of Payment..."
            isReadOnly={isReadOnly || isFieldReadOnly('mode_of_payment')}
            onCreateNew={() => setShowModeOfPaymentModal(true)}
            createNewText="+ Create a new Mode of Payment"
          />
        </div>
      )
    },
    {
      fieldname: 'scan_barcode',
      label: 'Scan Barcode',
      order: 6,
      render: () => (
        <div key="scan_barcode" className="clp-form-group">
          <label className="clp-label">
            {getFieldProperty('scan_barcode', { label: 'Scan Barcode' }).label}
            {isFieldRequired('scan_barcode') && <span className="clp-required-star">*</span>}
          </label>
          <div style={{ position: 'relative' }}>
            <input
              type="text"
              className="clp-input"
              name="scan_barcode"
              value={formData.scan_barcode || ""}
              onChange={handleChange}
              onKeyDown={handleBarcodeScan}
              placeholder={isScanningBarcode ? "Scanning..." : "Scan barcode & press Enter..."}
              disabled={isReadOnly || isScanningBarcode || isFieldReadOnly('scan_barcode')}
            />
            <Barcode
              onClick={handleBarcodeScan}
              style={{ position: 'absolute', right: 12, top: 10, width: 16, height: 16, color: isScanningBarcode ? '#10b981' : '#94a3b8', cursor: 'pointer' }}
              title="Scan barcode"
            />
          </div>
        </div>
      )
    }
  ], [formData.project, formData.cost_center, formData.currency, formData.price_list, formData.mode_of_payment, formData.scan_barcode, projects, costCenters, currencies, priceLists, paymentModes, isScanningBarcode, isReadOnly, handleChange, handleBarcodeScan, getFieldProperty, getFieldOrder, isFieldRequired, isFieldReadOnly, navigate, location.pathname]);

  const standardTaxSettingsFields = useMemo(() => [
    {
      fieldname: 'tax_category',
      label: 'Tax Category',
      order: 1,
      render: () => (
        <div key="tax_category" className="clp-form-group">
          <label className="clp-label">
            {getFieldProperty('tax_category', { label: 'Tax Category' }).label}
            {isFieldRequired('tax_category') && <span className="clp-required-star">*</span>}
          </label>
          <SearchableSelect
            value={formData.tax_category}
            onChange={(val) => handleChange({ target: { name: "tax_category", value: val } })}
            options={taxCategories.map(t => ({ value: t.title || t.name || t.tax_category_name || t.id, label: t.title || t.name || t.tax_category_name }))}
            placeholder="Select Tax Category..."
            isReadOnly={isReadOnly || isFieldReadOnly('tax_category')}
            onCreateNew={() => navigate("/create-tax-category", { state: { returnUrl: "/sales-orders/new" } })}
            createNewText="+ Create a new Tax Category"
          />
        </div>
      )
    },
    {
      fieldname: 'sales_taxes_template',
      label: 'Sales Taxes Template',
      required: true,
      order: 2,
      render: () => (
        <div key="sales_taxes_template" className="clp-form-group">
          <label className="clp-label">
            {getFieldProperty('sales_taxes_template', { label: 'Sales Taxes Template' }).label}
            <span className="clp-required-star">*</span>
          </label>
          <SearchableSelect
            value={formData.sales_taxes_template}
            onChange={(val) => {
              handleChange({ target: { name: "sales_taxes_template", value: val } });
              if (val) fetchAndApplyTaxTemplate(val, salesTaxesTemplates, setSalesTaxes);
            }}
            options={salesTaxesTemplates.map(t => ({ value: t.title || t.name || t.id, label: t.title || t.name }))}
            placeholder="Select Sales Taxes Template..."
            isReadOnly={isReadOnly || isFieldReadOnly('sales_taxes_template')}
            onCreateNew={() => navigate("/sales-taxes-templates/new", { state: { returnUrl: "/sales-orders/new" } })}
            createNewText="+ Create a new Sales Taxes Template"
          />
        </div>
      )
    }
  ], [formData.tax_category, formData.sales_taxes_template, taxCategories, salesTaxesTemplates, isReadOnly, handleChange, fetchAndApplyTaxTemplate, getFieldProperty, getFieldOrder, isFieldRequired, isFieldReadOnly, navigate]);

  const standardDiscountFields = useMemo(() => [
    {
      fieldname: 'additional_discount_on',
      label: 'Apply Additional Discount On',
      order: 1,
      render: () => (
        <div key="additional_discount_on" className="clp-form-group">
          <label className="clp-label" style={{ textTransform: "none" }}>
            {getFieldProperty('additional_discount_on', { label: 'Apply Additional Discount On' }).label}
            {isFieldRequired('additional_discount_on') && <span className="clp-required-star">*</span>}
          </label>
          <select className="clp-select" value={formData.additional_discount_on} onChange={e => setFormData(prev => ({ ...prev, additional_discount_on: e.target.value }))} disabled={isReadOnly || isFieldReadOnly('additional_discount_on')}>
            <option value="Net Total">Net Total</option>
            <option value="Grand Total">Grand Total</option>
          </select>
        </div>
      )
    },
    {
      fieldname: 'additional_discount_percent',
      label: 'Discount Percentage',
      order: 2,
      render: () => (
        <div key="additional_discount_percent" className="clp-form-group">
          <label className="clp-label" style={{ textTransform: "none" }}>
            {getFieldProperty('additional_discount_percent', { label: 'Discount Percentage' }).label}
            {isFieldRequired('additional_discount_percent') && <span className="clp-required-star">*</span>}
          </label>
          <input type="number" step="any" className="clp-input" value={formData.additional_discount_percent} onFocus={(e) => e.target.select()} onChange={e => handleDiscountPercentChange(e.target.value)} disabled={!!formData.coupon_code || isReadOnly || isFieldReadOnly('additional_discount_percent')} />
        </div>
      )
    },
    {
      fieldname: 'coupon_code',
      label: 'Coupon Code',
      order: 3,
      render: () => (
        <div key="coupon_code" className="clp-form-group">
          <label className="clp-label" style={{ textTransform: "none" }}>
            {getFieldProperty('coupon_code', { label: 'Coupon Code' }).label}
            {isFieldRequired('coupon_code') && <span className="clp-required-star">*</span>}
          </label>
          <SearchableSelect
            value={formData.coupon_code}
            onChange={(val) => handleCouponChange(val)}
            options={coupons.map(c => ({ value: c.coupon_code, label: `${c.coupon_code} - ${c.coupon_name}` }))}
            placeholder="Select a coupon..."
            isReadOnly={isReadOnly || isFieldReadOnly('coupon_code')}
            onCreateNew={() => navigate("/coupons/new", { state: { returnUrl: location.pathname } })}
            createNewText="+ Create a new Coupon"
          />
        </div>
      )
    },
    {
      fieldname: 'additional_discount_amount',
      label: 'Discount Amount',
      order: 4,
      render: () => (
        <div key="additional_discount_amount" className="clp-form-group">
          <label className="clp-label" style={{ textTransform: "none" }}>
            {getFieldProperty('additional_discount_amount', { label: 'Discount Amount' }).label} ({(formData?.currency || companyCurrency || 'INR')})
            {isFieldRequired('additional_discount_amount') && <span className="clp-required-star">*</span>}
          </label>
          <input type="number" step="any" className="clp-input" style={{ textAlign: 'right' }} value={formData.additional_discount_amount} onFocus={(e) => e.target.select()} onChange={e => handleDiscountAmountChange(e.target.value)} disabled={!!formData.coupon_code || isReadOnly || isFieldReadOnly('additional_discount_amount')} />
        </div>
      )
    }
  ], [formData.additional_discount_on, formData.additional_discount_percent, formData.coupon_code, formData.additional_discount_amount, formData.currency, companyCurrency, coupons, isReadOnly, handleDiscountPercentChange, handleCouponChange, handleDiscountAmountChange, getFieldProperty, getFieldOrder, isFieldRequired, isFieldReadOnly, navigate, location.pathname]);

  const standardTermsFields = useMemo(() => [
    {
      fieldname: 'payment_terms',
      label: 'Payment Terms Template',
      order: 1,
      render: () => (
        <div key="payment_terms" className="clp-form-group" style={{ maxWidth: 380, marginBottom: 20 }}>
          <label className="clp-label" style={{ textTransform: "none", marginBottom: 6, display: "block" }}>
            {getFieldProperty('payment_terms', { label: 'Payment Terms Template' }).label}
            {isFieldRequired('payment_terms') && <span className="clp-required-star">*</span>}
          </label>
          <SearchableSelect
            value={formData.payment_terms}
            onChange={(val) => handleChange({ target: { name: "payment_terms", value: val } })}
            options={paymentTermTemplates.map(p => ({ value: p.template_name || p.name || p.id, label: p.template_name || p.name }))}
            placeholder="Select Template..."
            isReadOnly={isReadOnly || isFieldReadOnly('payment_terms')}
            onCreateNew={() => navigate("/create-payment-terms-template")}
            createNewText="+ Create a new Template"
          />
        </div>
      )
    }
  ], [formData.payment_terms, paymentTermTemplates, isReadOnly, handleChange, getFieldProperty, getFieldOrder, isFieldRequired, isFieldReadOnly, navigate]);

  useEffect(() => {
    if (formData.payment_terms && paymentTermTemplates.length > 0 && (!payment_schedule || payment_schedule.length === 0 || payment_schedule.every(r => !r.payment_term))) {
      const foundTemplate = paymentTermTemplates.find(t =>
        t.template_name === formData.payment_terms || t.name === formData.payment_terms || (t.id && t.id.toString() === String(formData.payment_terms))
      );
      if (foundTemplate && foundTemplate.rows && foundTemplate.rows.length > 0) {
        const netTotal = formData.grand_total || formData.net_total || 0;
        setPaymentSchedule(generateScheduleFromTemplate(foundTemplate, netTotal, formData.current_date, paymentTermsList));
      }
    }
  }, [formData.payment_terms, paymentTermTemplates, paymentTermsList]);

  const allStandardSalesOrderFields = useMemo(() => [
    ...standardGeneralFields,
    ...standardAccountingFields,
    ...standardTaxSettingsFields,
    ...standardDiscountFields,
    ...standardTermsFields
  ], [standardGeneralFields, standardAccountingFields, standardTaxSettingsFields, standardDiscountFields, standardTermsFields]);

  if (typeof registerStandardFields === 'function') {
    registerStandardFields(allStandardSalesOrderFields);
  }

  // Dynamic physical sequence for Details tab
  const orderedDetailsSections = useMemo(() => {
    const secs = [
      ...getCustomSectionsAfter('__start__').map(s => ({ key: s.key, isCustom: true, customData: s })),
      { key: 'general_details', hidden: isSectionHidden('general_details') },
      ...getCustomSectionsAfter('general_details').map(s => ({ key: s.key, isCustom: true, customData: s })),
      { key: 'accounting_links', hidden: isSectionHidden('accounting_links') },
      ...getCustomSectionsAfter('accounting_links').map(s => ({ key: s.key, isCustom: true, customData: s })),
      { key: 'items_section', hidden: isSectionHidden('items_section') },
      ...getCustomSectionsAfter('items_section').map(s => ({ key: s.key, isCustom: true, customData: s })),
      { key: 'tax_settings', hidden: isSectionHidden('tax_settings') },
      ...getCustomSectionsAfter('tax_settings').map(s => ({ key: s.key, isCustom: true, customData: s })),
      { key: 'sales_taxes_charges', hidden: isSectionHidden('sales_taxes_charges') },
      ...getCustomSectionsAfter('sales_taxes_charges').map(s => ({ key: s.key, isCustom: true, customData: s })),
      { key: 'discounts_net_total', hidden: isSectionHidden('discounts_net_total') },
      ...getCustomSectionsAfter('discounts_net_total').map(s => ({ key: s.key, isCustom: true, customData: s }))
    ];
    const defaultOrders = {
      general_details: 1,
      accounting_links: 2,
      items_section: 3,
      tax_settings: 4,
      sales_taxes_charges: 5,
      discounts_net_total: 6
    };
    return secs
      .filter(s => !s.hidden)
      .sort((a, b) => getSectionOrder(a.key, defaultOrders[a.key] || 99) - getSectionOrder(b.key, defaultOrders[b.key] || 99));
  }, [salesOrderCustom?.savedLayout, isSectionHidden, getCustomSectionsAfter, getSectionOrder]);

  const renderSectionGrid = (secKey, standardFields = []) => {
    const { numCols, columnBuckets } = getSectionGridProps(secKey, standardFields);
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
                    customization={salesOrderCustom}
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
                    customization={salesOrderCustom}
                    label={cf.label}
                    required={cf.reqd || cf.required}
                    readOnly={cf.read_only}
                    isCustom={true}
                    showLabel={false}
                  >
                    <div key={cf.fieldname} className="clp-form-group" data-fieldname={cf.fieldname} data-is-custom="true">
                      <DynamicCustomField
                        field={cf}
                        value={formData.custom_fields?.[cf.fieldname] !== undefined ? formData.custom_fields[cf.fieldname] : (formData.custom_fields?.[toSnake(cf.fieldname)] || "")}
                        onChange={(val) => setFormData(prev => ({
                          ...prev,
                          custom_fields: { ...(prev.custom_fields || {}), [cf.fieldname]: val, [toSnake(cf.fieldname)]: val }
                        }))}
                        disabled={Boolean(cf.read_only || isFieldReadOnly(cf.fieldname))}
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

  const renderedCustomSectionKeys = new Set();
  const renderCustomSectionTracked = (sec, idx) => {
    if (!sec) return null;
    if (sec.key) renderedCustomSectionKeys.add(sec.key);
    return renderCustomSection(sec, idx);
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
                sessionStorage.removeItem('soActiveSection');
                navigate('/sales-orders');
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
                  Create {getDoctypeAlias('Sales Order')}
                </h1>
                <span className="clp-status-pill" style={{ borderRadius: "6px" }}>
                  <span className="clp-status-dot" />
                  {docStatus || "Draft / Not Saved"}
                </span>
              </div>
            </div>
          </div>

          <div className="clp-header-actions">
            <div style={{ position: 'relative' }}>
              <button
                type="button"
                className="clp-btn clp-btn-ghost"
                onClick={() => setIsMoreMenuOpen(prev => !prev)}
                style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '32px', padding: 0 }}
                title="More Actions"
                aria-label="More Actions - Customize Form"
              >
                <MoreVertical size={14} />
              </button>
              {isMoreMenuOpen && (
                <div style={{
                  position: 'absolute',
                  top: 'calc(100% + 4px)',
                  right: 0,
                  background: 'var(--lp-dropdown-bg, #ffffff)',
                  border: '1px solid var(--lp-dropdown-border, #e2e8f0)',
                  borderRadius: '8px',
                  boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
                  zIndex: 1000,
                  minWidth: '170px',
                  padding: '6px'
                }}>
                  <div
                    onClick={() => { setIsMoreMenuOpen(false); handleOpenCustomize(); }}
                    style={{ padding: '8px 12px', fontSize: '13px', cursor: 'pointer', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--lp-dropdown-text, #1e293b)' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--lp-dropdown-hover, #f8fafc)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <Settings size={14} /> Customize Form
                  </div>
                </div>
              )}
            </div>
            {(!docStatus || docStatus === "Draft") && (
              <button
                type="button"
                className="clp-btn clp-btn-ghost"
                onClick={() => {
                  sessionStorage.removeItem('soActiveSection');
                  sessionStorage.removeItem('soFormData');
                  sessionStorage.removeItem('soItemsData');
                  sessionStorage.removeItem('soSalesTaxesData');
                  sessionStorage.removeItem('soPaymentScheduleData');
                  sessionStorage.removeItem('soPrefillData');
                  sessionStorage.removeItem('salesOrderPrefillData');
                  navigate('/sales-orders');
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
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}><polyline points="20 6 9 17 4 12" /></svg>
                      <span className="save-text-desktop">Save</span>
                      <span className="save-text-mobile">Save</span>
                    </span>
                  </div>
                </div>
              </button>
            )}

            {docStatus === "Draft" && isSaved && !isDirty && (
              <PermissionGuard doctype="Sales Order" action="submit">
                <button type="button" className="primary-btn-3d clp-save-btn-compact" onClick={handleSubmitDocument}>
                  <div className="button-outer">
                    <div className="button-inner">
                      <span>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>
                        Submit
                      </span>
                    </div>
                  </div>
                </button>
              </PermissionGuard>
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
                      style={{ padding: "10px 16px", cursor: "pointer", borderBottom: "1px solid #f1f5f9", fontSize: "14px", color: "#334155" }}
                      onMouseEnter={(e) => { e.currentTarget.style.background = "#f8fafc"; }}
                      onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
                      onMouseDown={() => navigate('/sales-invoices/new', { state: { sourceData: { ...formData, items, sales_taxes, payment_schedule, addresses, sales_team: salesTeam } } })}
                    >
                      Sales Invoice
                    </div>
                    <div
                      style={{ padding: "10px 16px", cursor: "pointer", borderBottom: "1px solid #f1f5f9", fontSize: "14px", color: "#334155" }}
                      onMouseEnter={(e) => { e.currentTarget.style.background = "#f8fafc"; }}
                      onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
                      onMouseDown={() => navigate('/delivery-notes/new', { state: { sourceData: { ...formData, items, sales_taxes, payment_schedule, addresses, sales_team: salesTeam } } })}
                    >
                      Delivery Note
                    </div>
                    <div
                      style={{ padding: "10px 16px", cursor: "pointer", fontSize: "14px", color: "#334155" }}
                      onMouseEnter={(e) => { e.currentTarget.style.background = "#f8fafc"; }}
                      onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
                      onMouseDown={() => navigate('/payment-entries/new', { state: { sourceData: { ...formData, items, sales_taxes, payment_schedule, addresses, sales_team: salesTeam } } })}
                    >
                      Payment Entry
                    </div>
                  </div>
                )}
              </div>
            )}

            {docStatus === "Submitted" && (
              <PermissionGuard doctype="Sales Order" action="cancel">
                <button type="button" className="so-btn so-btn-primary" style={{ background: "#ef4444" }} onClick={handleCancelDocument}>
                  Cancel
                </button>
              </PermissionGuard>
            )}

            {docStatus === "Cancelled" && (
              <PermissionGuard doctype="Sales Order" action="amend">
                <button type="button" className="so-btn so-btn-primary" onClick={handleAmendDocument}>
                  Amend
                </button>
              </PermissionGuard>
            )}
          </div>
        </header>

        {/* body */}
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




                {/* MAIN */}
                <main className="so-main">
                  <form onSubmit={handleSubmit} id="sales-order-form">
                    <fieldset disabled={isReadOnly} style={{ border: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '14px' }}>

                      {/* ══ DETAILS TAB — all sections dynamically ordered with cross-section field movement ══ */}
                      <div style={{ display: activeSection === "details" ? "flex" : "none", flexDirection: "column", gap: "14px" }}>
                        <>
                          {orderedDetailsSections.map((secMeta) => {
                            if (secMeta.isCustom) {
                              return renderCustomSectionTracked(secMeta.customData);
                            }

                            // 1. General Details
                            if (secMeta.key === 'general_details') {
                              return (
                                <div
                                  key="general_details"
                                  className="clp-section-card"
                                  data-section="general_details"
                                  data-section-label="General Details"
                                  data-section-columns="2"
                                  style={{ order: getSectionOrder('general_details', 1) }}
                                >
                                  <div className="clp-section-header">
                                    <div className="clp-section-header-left">
                                      <div className="clp-section-number-badge">{sectionNumbers['general_details'] || '01'}</div>
                                      <div className="clp-section-title-wrap">
                                        <h3 className="clp-section-title">
                                          {getSectionProperty('general_details', { label: `${getDoctypeAlias('General')} Details` }).label}
                                          {getSectionProperty('general_details', {}).mandatory && <span className="clp-required-star">*</span>}
                                        </h3>
                                        <p className="clp-section-desc">Basic sales order identity and classification</p>
                                      </div>
                                    </div>
                                  </div>
                                  <div className="clp-section-body">
                                    <div id="slot-section-general_details" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                    <div id="slot-section-general" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                    {renderSectionGrid('general_details', standardGeneralFields)}
                                  </div>
                                </div>
                              );
                            }

                            // 2. Accounting & Links
                            if (secMeta.key === 'accounting_links') {
                              return (
                                <div
                                  key="accounting_links"
                                  className="clp-section-card"
                                  data-section="accounting_links"
                                  data-section-label="Accounting & Links"
                                  data-section-columns="2"
                                  style={{ order: getSectionOrder('accounting_links', 2) }}
                                >
                                  <div className="clp-section-header">
                                    <div className="clp-section-header-left">
                                      <div className="clp-section-number-badge">{sectionNumbers['accounting_links'] || '02'}</div>
                                      <div className="clp-section-title-wrap">
                                        <h3 className="clp-section-title">
                                          {getSectionProperty('accounting_links', { label: 'Accounting & Links' }).label}
                                          {getSectionProperty('accounting_links', {}).mandatory && <span className="clp-required-star">*</span>}
                                        </h3>
                                        <p className="clp-section-desc">Project, Cost Center, and Currency tracking</p>
                                      </div>
                                    </div>
                                  </div>
                                  <div className="clp-section-body">
                                    <div id="slot-section-accounting_links" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                    <div id="slot-section-accounting" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                    {renderSectionGrid('accounting_links', standardAccountingFields)}
                                    {formData.currency && companyCurrency && formData.currency.trim().substring(0, 3) !== companyCurrency.trim().substring(0, 3) && (
                                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px 16px', marginTop: '16px', width: '100%' }}>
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

                                        <div className="clp-form-group">
                                          <label className="clp-label">Base Currency</label>
                                          <input
                                            type="text"
                                            className="so-input bg-gray-50"
                                            name="base_currency"
                                            value={formData.base_currency}
                                            readOnly
                                          />
                                        </div>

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
                                      </div>
                                    )}
                                  </div>
                                </div>
                              );
                            }

                            // 3. Items Table
                            if (secMeta.key === 'items_section') {
                              return (
                                <div
                                  key="items_section"
                                  data-section="items_section"
                                  data-section-label="Items Table"
                                  style={{ order: getSectionOrder('items_section', 3) }}
                                >
                                  <div id="slot-section-items_section" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                  <ItemTable items={items} setItems={setItems} currency={formData.currency || companyCurrency || "INR"} isReadOnly={isReadOnly} sectionNumber={sectionNumbers['items_section'] || 3} />
                                  {renderCustomFieldsForSection("items_section")}
                                </div>
                              );
                            }

                            // 4. Tax Settings
                            if (secMeta.key === 'tax_settings') {
                              return (
                                <div
                                  key="tax_settings"
                                  className="clp-section-card"
                                  data-section="tax_settings"
                                  data-section-label="Tax Settings"
                                  data-section-columns="2"
                                  style={{ order: getSectionOrder('tax_settings', 4) }}
                                >
                                  <div className="clp-section-header">
                                    <div className="clp-section-header-left">
                                      <div className="clp-section-number-badge">{sectionNumbers['tax_settings'] || '04'}</div>
                                      <div className="clp-section-title-wrap">
                                        <h3 className="clp-section-title">
                                          {getSectionProperty('tax_settings', { label: 'Tax Settings' }).label}
                                          {getSectionProperty('tax_settings', {}).mandatory && <span className="clp-required-star">*</span>}
                                        </h3>
                                        <p className="clp-section-desc">Tax categories and rules</p>
                                      </div>
                                    </div>
                                  </div>
                                  <div className="clp-section-body">
                                    <div id="slot-section-tax_settings" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                    {renderSectionGrid('tax_settings', standardTaxSettingsFields)}
                                  </div>
                                </div>
                              );
                            }

                            // 5. Sales Taxes and Charges
                            if (secMeta.key === 'sales_taxes_charges') {
                              return (
                                <div
                                  key="sales_taxes_charges"
                                  className="clp-section-card"
                                  data-section="sales_taxes_charges"
                                  data-section-label="Sales Taxes and Charges"
                                  style={{ order: getSectionOrder('sales_taxes_charges', 5) }}
                                >
                                  <div className="clp-section-header">
                                    <div className="clp-section-header-left">
                                      <div className="clp-section-number-badge">{sectionNumbers['sales_taxes_charges'] || '05'}</div>
                                      <div className="clp-section-title-wrap">
                                        <h3 className="clp-section-title">
                                          {getSectionProperty('sales_taxes_charges', { label: 'Sales Taxes and Charges' }).label}
                                          {getSectionProperty('sales_taxes_charges', {}).mandatory && <span className="clp-required-star">*</span>}
                                        </h3>
                                        <p className="clp-section-desc">Tax rates and additional charges</p>
                                      </div>
                                    </div>
                                  </div>
                                  <div className="clp-section-body">
                                    <div id="slot-section-sales_taxes_charges" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                    <SalesTaxTable
                                      taxes={sales_taxes}
                                      setTaxes={setSalesTaxes}
                                      accounts={accounts}
                                      navigate={navigate}
                                      onTableChange={handleTaxChange}
                                      onAddRow={handleAddTaxRow}
                                      onRemoveRow={handleRemoveTaxRow}
                                      totalTaxes={formData.total_taxes.toFixed(2)}
                                      isReadOnly={isReadOnly}
                                      subtotal={formData.subtotal || 0}
                                      totalQuantity={formData.total_quantity || 0}
                                      currency={formData.currency || companyCurrency || "INR"}
                                      companyCurrency={companyCurrency || formData.currency || "INR"}
                                    />
                                    <hr className="so-divider" />
                                    <div className="so-totals-grid-split">
                                      <div className="so-totals-split-pair">
                                        <div className="so-totals-split-label">Total Taxes and Charges</div>
                                        <div className="so-totals-split-value">
                                          <input className="so-totals-field-input" value={`${(formData?.currency || companyCurrency || 'INR')} ${formData.total_taxes.toFixed(2)}`} readOnly disabled={isReadOnly} />
                                        </div>
                                      </div>

                                      <div className="so-totals-split-pair">
                                        <div className="so-totals-split-label">Net Total</div>
                                        <div className="so-totals-split-value">
                                          <input className="so-totals-field-input" value={`${(formData?.currency || companyCurrency || 'INR')} ${formData.net_total.toFixed(2)}`} readOnly disabled={isReadOnly} />
                                        </div>
                                      </div>

                                      <div className="so-totals-split-pair">
                                        <div className="so-totals-split-label">Grand Total</div>
                                        <div className="so-totals-split-value">
                                          <input className="so-totals-field-input bold" value={`${(formData?.currency || companyCurrency || 'INR')} ${formData.grand_total.toFixed(2)}`} readOnly disabled={isReadOnly} />
                                        </div>
                                      </div>

                                      <div className="so-totals-split-pair">
                                        <div className="so-totals-split-label">Advance Paid</div>
                                        <div className={`so-totals-split-value ${isReadOnly ? '' : 'editable'}`}>
                                          <div className="so-totals-currency" style={{ position: "absolute", left: 12, right: "auto" }}>{(formData?.currency || companyCurrency || 'INR')}</div>
                                          <input type="number" name="advance_paid" className="so-totals-field-input" style={{ paddingLeft: 52, paddingRight: 12, textAlign: 'right' }} value={formData.advance_paid} onFocus={(e) => e.target.select()} onChange={handleChange} disabled={isReadOnly} />
                                        </div>
                                      </div>
                                    </div>
                                    {renderCustomFieldsForSection("sales_taxes_charges")}
                                  </div>
                                </div>
                              );
                            }

                            // 6. Discounts & Net Total
                            if (secMeta.key === 'discounts_net_total') {
                              return (
                                <div
                                  key="discounts_net_total"
                                  className="clp-section-card"
                                  data-section="discounts_net_total"
                                  data-section-label="Discounts & Net Total"
                                  data-section-columns="2"
                                  style={{ order: getSectionOrder('discounts_net_total', 6) }}
                                >
                                  <div className="clp-section-header">
                                    <div className="clp-section-header-left">
                                      <div className="clp-section-number-badge">{sectionNumbers['discounts_net_total'] || '06'}</div>
                                      <div className="clp-section-title-wrap">
                                        <h3 className="clp-section-title">
                                          {getSectionProperty('discounts_net_total', { label: 'Discounts & Net Total' }).label}
                                          {getSectionProperty('discounts_net_total', {}).mandatory && <span className="clp-required-star">*</span>}
                                        </h3>
                                        <p className="clp-section-desc">Apply overall discounts and see totals</p>
                                      </div>
                                    </div>
                                  </div>
                                  <div className="clp-section-body">
                                    <div className="so-disc-card">
                                      <div className="so-disc-head">
                                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--clp-primary)" strokeWidth="2">
                                          <circle cx="12" cy="12" r="10" /><line x1="8" y1="12" x2="16" y2="12" />
                                        </svg>
                                        Additional Discount
                                      </div>
                                      <div id="slot-section-discounts_net_total" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                      <div id="slot-section-totals" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                      {renderSectionGrid('discounts_net_total', standardDiscountFields)}
                                    </div>
                                  </div>
                                </div>
                              );
                            }

                            return null;
                          })}

                          {/* Any unanchored custom sections */}
                          {getCustomSections()
                            .filter((sec) =>
                              !renderedCustomSectionKeys.has(sec.key) &&
                              (doesSectionBelongToTab ? doesSectionBelongToTab(sec, "details", { defaultTabId: "details" }) : true)
                            )
                            .map(renderCustomSectionTracked)}

                          {renderNavButtons()}
                        </>
                      </div>

                      {/* ── ADDRESS & CONTACT TAB ── */}
                      <div style={{ display: activeSection === "Address & Contact" ? "flex" : "none", flexDirection: "column", gap: "14px" }}>
                        <>
                          {!isSectionHidden('address') && (
                            <div
                              className="clp-section-card"
                              data-section="address"
                              data-section-label="Address & Contact"
                              style={{ overflow: "visible", order: getSectionOrder('address', 7) }}
                            >
                              <div className="clp-section-header">
                                <div className="clp-section-header-left">
                                  <div className="clp-section-number-badge">{sectionNumbers['address'] || '07'}</div>
                                  <div className="clp-section-title-wrap">
                                    <h3 className="clp-section-title">
                                      {getSectionProperty('address', { label: 'Address' }).label}
                                      {getSectionProperty('address', {}).mandatory && <span className="clp-required-star">*</span>}
                                    </h3>
                                    <p className="clp-section-desc">Billing and shipping addresses</p>
                                  </div>
                                </div>
                              </div>
                              <div className="clp-section-body" style={{ overflow: "visible", minHeight: "260px" }}>
                                <div id="slot-section-address" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                <div className="section-title-wrapper">
                                  <h3 className="so-card-title" style={{ marginBottom: "16px" }}>Dynamic Mapped Office Locations</h3>
                                </div>
                                <GlobalAddressSection
                                  addresses={addresses}
                                  setAddresses={(updater) => {
                                    setAddresses(updater);
                                    setIsDirty(true);
                                  }}
                                />
                                {renderCustomFieldsForSection("address")}
                              </div>
                            </div>
                          )}

                          {getCustomSectionsAfter('address').map(renderCustomSectionTracked)}

                          {renderNavButtons()}
                        </>
                      </div>

                      {/* ── TERMS TAB ── */}
                      <div style={{ display: activeSection === "terms" ? "flex" : "none", flexDirection: "column", gap: "14px" }}>
                        <>
                          {!isSectionHidden('terms') && (
                            <div
                              className="clp-section-card"
                              data-section="terms"
                              data-section-label="Terms & Conditions"
                              style={{ order: getSectionOrder('terms', 8) }}
                            >
                              <div className="clp-section-header">
                                <div className="clp-section-header-left">
                                  <div className="clp-section-number-badge">{sectionNumbers['terms'] || '08'}</div>
                                  <div className="clp-section-title-wrap">
                                    <h3 className="clp-section-title">
                                      {getSectionProperty('terms', { label: 'Terms' }).label}
                                      {getSectionProperty('terms', {}).mandatory && <span className="clp-required-star">*</span>}
                                    </h3>
                                    <p className="clp-section-desc">Payment terms and agreement</p>
                                  </div>
                                </div>
                              </div>
                              <div className="clp-section-body">
                                <div id="slot-section-terms" className="section-dynamic-slot" style={{ display: 'contents' }}></div>

                                {/* Payment Terms */}
                                <div style={{ marginBottom: 28 }}>
                                  <p style={{ fontSize: 14, fontWeight: 700, color: "var(--clp-text-primary)", marginBottom: 16 }}>Payment Terms</p>

                                  <CustomFormField fieldname="payment_terms" section="terms" customization={salesOrderCustom} label="Payment Terms Template" defaultOrder={1} showLabel={false}>
                                    {!isFieldHidden('payment_terms') && (
                                      <div className="clp-form-group" style={{ maxWidth: 380, marginBottom: 20, order: getFieldOrder('payment_terms', 1) }}>
                                        <label className="clp-label" style={{ textTransform: "none", marginBottom: 6, display: "block" }}>
                                          {getFieldProperty('payment_terms', { label: 'Payment Terms Template' }).label}
                                          {isFieldRequired('payment_terms') && <span className="clp-required-star">*</span>}
                                        </label>
                                        <SearchableSelect
                                          value={formData.payment_terms}
                                          onChange={(val) => handleChange({ target: { name: "payment_terms", value: val } })}
                                          options={paymentTermTemplates.map(p => ({ value: p.template_name || p.name || p.id, label: p.template_name || p.name }))}
                                          placeholder="Select Template..."
                                          isReadOnly={isReadOnly || isFieldReadOnly('payment_terms')}
                                          onCreateNew={() => navigate("/create-payment-terms-template")}
                                          createNewText="+ Create a new Template"
                                        />
                                      </div>
                                    )}
                                  </CustomFormField>

                                  <PaymentScheduleTable
                                    payment_schedule={payment_schedule}
                                    setPaymentSchedule={setPaymentSchedule}
                                    paymentTermsList={paymentTermsList}
                                    baseDate={formData.current_date}
                                    isReadOnly={isReadOnly}
                                  />
                                </div>

                                <hr className="so-divider" />

                                {/* Terms & Conditions */}
                                <div className="custom-terms-wrapper">
                                  <TermsandCondition
                                    tcName={formData.tc_name}
                                    onTcNameChange={(val) => handleChange({ target: { name: 'tc_name', value: val } })}
                                    tcDetails={tcDetails}
                                    onTcDetailsChange={setTcDetails}
                                    termsList={termsList}
                                    isReadOnly={false}
                                  />
                                </div>

                                {renderCustomFieldsForSection("terms")}
                              </div>
                            </div>
                          )}

                          {getCustomSectionsAfter('terms').map(renderCustomSectionTracked)}

                          {renderNavButtons()}
                        </>
                      </div>

                      {/* ── MORE INFO TAB ── */}
                      <div style={{ display: activeSection === "More Info" ? "flex" : "none", flexDirection: "column", gap: "14px" }}>
                        <>
                          {!isSectionHidden('sales_team') && (
                            <div
                              className="clp-section-card"
                              data-section="sales_team"
                              data-section-label="Sales Team"
                              style={{ order: getSectionOrder('sales_team', 9) }}
                            >
                              <div className="clp-section-header">
                                <div className="clp-section-header-left">
                                  <div className="clp-section-number-badge">{sectionNumbers['sales_team'] || '09'}</div>
                                  <div className="clp-section-title-wrap">
                                    <h3 className="clp-section-title">
                                      {getSectionProperty('sales_team', { label: 'Sales Team' }).label}
                                      {getSectionProperty('sales_team', {}).mandatory && <span className="clp-required-star">*</span>}
                                    </h3>
                                    <p className="clp-section-desc">Sales representatives and commission</p>
                                  </div>
                                </div>
                              </div>
                              <div className="clp-section-body">
                                <div id="slot-section-sales_team" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                <SalesPersonTable
                                  salesTeam={salesTeam}
                                  setSalesTeam={setSalesTeam}
                                  isReadOnly={isReadOnly}
                                  prefix="so"
                                  netTotal={formData.net_total || 0}
                                />
                                {renderCustomFieldsForSection("sales_team")}
                              </div>
                            </div>
                          )}

                          {getCustomSectionsAfter('sales_team').map(renderCustomSectionTracked)}

                          {renderNavButtons()}
                        </>
                      </div>

                      {STEP_CONFIG
                        .filter((step) => !BASE_STEP_CONFIG.some((b) => b.id === step.id))
                        .map((customTab) => (
                          <div key={customTab.id} style={{ display: activeSection === customTab.id ? "flex" : "none", flexDirection: "column", gap: "14px" }}>
                            {getCustomSections()
                              .filter((sec) => doesSectionBelongToTab ? doesSectionBelongToTab(sec, customTab.id, { defaultTabId: "details" }) : false)
                              .map(renderCustomSectionTracked)}
                            {renderNavButtons()}
                          </div>
                        ))}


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
                </main>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Ã¢â€â‚¬Ã¢â€â‚¬ Owner / Assigned To Advanced Search Modal Ã¢â€â‚¬Ã¢â€â‚¬ */}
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

      <CustomerModal
        isOpen={showCustomerModal}
        onClose={() => setShowCustomerModal(false)}
        isEditing={false}
        onSuccess={(newCustomer) => {
          setShowCustomerModal(false);
          if (newCustomer) {
            const customerIdOrName = newCustomer.customer_name || newCustomer.name || newCustomer.id;
            setCustomers(prev => [...prev, newCustomer]);
            setFormData(prev => ({ ...prev, customer: customerIdOrName }));
          }
        }}
      />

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

      {showCustomizeModal && (
        <CustomizeFormModal
          isOpen={showCustomizeModal}
          onClose={() => setShowCustomizeModal(false)}
          doctype="Sales Order"
          defaultSections={discoveredSections}
          onSave={() => {
            if (salesOrderCustom && typeof salesOrderCustom.fetchMetadata === 'function') {
              salesOrderCustom.fetchMetadata();
            }
          }}
        />
      )}

    </>
  );
};

export default CreateSalesOrder;


