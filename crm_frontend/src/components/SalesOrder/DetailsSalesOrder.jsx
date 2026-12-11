import "../../styles/clp-theme.css";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef, useMemo } from "react";
import { useNavigate, useLocation, useParams } from "react-router-dom";
import { ChevronDown, ChevronRight, Plus, Sparkles, Phone, Mail, Edit3, Trash2, FileText, DollarSign, Calendar, User, TrendingUp, Copy, Check, Barcode, Settings, MoreVertical, Printer, Receipt, Truck, CreditCard } from "lucide-react";
import ConnectionsSection from "../common/ConnectionsSection";
import { scanBarcodeAndAddItem } from "../../utils/barcodeScanner";
import ItemTable from "../item/ItemTable";
import SalesTaxTable, { fetchAndApplyTaxTemplate } from "../salestaxtable/SalesTaxTable";
import AddToDoModal from '../lead/AddToDoModal';
import ShareModal from "../lead/ShareModal";
import RecordSidebar from "../common/RecordSidebar";
import PaymentScheduleTable from "../payment/PaymentScheduleTable";
import { generateScheduleFromTemplate } from "../../utils/paymentTermsHelper";
import TermsandCondition from "../Terms/TermsandCondition";
import SalesPersonTable from "../salesperson/SalesPersonTable";
import SearchableSelect from "../common/SearchableSelect";
import ClickToCopy from "../common/ClickToCopy";
import CostCenterForm from "../CostCenter/CostCenterForm";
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

const DetailsSalesOrder = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const companyCurrency = useCompanyCurrency();

  // ----- Basic State -----
  const [activeSection, setActiveSection] = useState("details");

  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [selectedItemIndex, setSelectedItemIndex] = useState(null);
  const [isPrintSettingsOpen, setIsPrintSettingsOpen] = useState(true);

  const [formData, setFormData] = useState(() => {
    const saved = sessionStorage.getItem('soFormData');
    let initial = null;
    if (saved) {
      try { initial = JSON.parse(saved); } catch (e) { console.error(e); }
    }
    if (!initial) {
      initial = {
        customer: "", delivery_date: "", order_type: "", current_date: new Date().toISOString().split("T")[0],
        series: "", cost_center: "", project: "", currency: "", price_list: "", tax_category: "",
        sales_taxes_template: "", total_quantity: 0, subtotal: 0, total_taxes: 0, net_total: 0,
        grand_total: 0, advance_paid: 0, additional_discount_amount: 0, additional_discount_percent: 0,
        additional_discount_on: "Grand Total", coupon_code: "", payment_terms: "", delivery_terms: "",
        tc_name: "", tc_details: "", source: "", campaign: "", inter_company_order_reference: "",
        company: "", amended_from: "", sales_partner: "", commission_rate: 0, total_commission: 0, mode_of_payment: "",
        letter_head: "", group_same_items: false,
        exchange_rate: 1, base_currency: "", base_amount: 0,
        custom_fields: {},
      };
    }

    if (location.state) {
      if (location.state.newProject) initial.project = location.state.newProject;
      if (location.state.newCostCenter) initial.cost_center = location.state.newCostCenter;
      if (location.state.newModeOfPayment) initial.mode_of_payment = location.state.newModeOfPayment;
      if (location.state.newTaxCategory) initial.tax_category = location.state.newTaxCategory;
      if (location.state.newSalesTaxesTemplate) initial.sales_taxes_template = location.state.newSalesTaxesTemplate;
      if (location.state.newCouponCode || location.state.newlyCreatedCoupon || sessionStorage.getItem('newlyCreatedCouponCode') || sessionStorage.getItem('newCouponCode')) {
        initial.coupon_code = location.state.newCouponCode || location.state.newlyCreatedCoupon || sessionStorage.getItem('newlyCreatedCouponCode') || sessionStorage.getItem('newCouponCode');
      }
    }

    const taxCat = sessionStorage.getItem('newlyCreatedTaxCategory');
    if (taxCat) {
      initial.tax_category = taxCat;
      sessionStorage.removeItem('newlyCreatedTaxCategory');
    }

    if (!initial.custom_fields) initial.custom_fields = {};

    return initial;
  });

  // DocType Customization Hook
  const salesOrderCustom = useDocTypeCustomization("Sales Order", {
    form: formData,
    setForm: setFormData,
    custom_fields: formData?.custom_fields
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
    validateForm: validateSOForm,
    refetchCustomFields
  } = salesOrderCustom || {};

  const sectionNumbers = useMemo(() => {
    const map = {};
    const allSecs = [
      ...getCustomSectionsAfter('__start__'),
      { key: 'general_details', hidden: isSectionHidden('general_details') },
      ...getCustomSectionsAfter('general_details'),
      { key: 'items_section', hidden: isSectionHidden('items_section') },
      ...getCustomSectionsAfter('items_section'),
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
      items_section: 2,
      sales_taxes_charges: 3,
      discounts_net_total: 4,
      address: 5,
      terms: 6,
      sales_team: 7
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

  const orderedDetailsSections = useMemo(() => {
    const secs = [
      ...getCustomSectionsAfter('__start__').map(s => ({ key: s.key, isCustom: true, customData: s })),
      { key: 'general_details', hidden: isSectionHidden('general_details') },
      ...getCustomSectionsAfter('general_details').map(s => ({ key: s.key, isCustom: true, customData: s })),
      { key: 'items_section', hidden: isSectionHidden('items_section') },
      ...getCustomSectionsAfter('items_section').map(s => ({ key: s.key, isCustom: true, customData: s })),
      { key: 'sales_taxes_charges', hidden: isSectionHidden('sales_taxes_charges') },
      ...getCustomSectionsAfter('sales_taxes_charges').map(s => ({ key: s.key, isCustom: true, customData: s })),
      { key: 'discounts_net_total', hidden: isSectionHidden('discounts_net_total') },
      ...getCustomSectionsAfter('discounts_net_total').map(s => ({ key: s.key, isCustom: true, customData: s }))
    ];
    const defaultOrders = {
      general_details: 1,
      items_section: 2,
      sales_taxes_charges: 3,
      discounts_net_total: 4
    };
    return secs
      .filter(s => !s.hidden)
      .sort((a, b) => getSectionOrder(a.key, defaultOrders[a.key] || 99) - getSectionOrder(b.key, defaultOrders[b.key] || 99));
  }, [salesOrderCustom?.savedLayout, isSectionHidden, getCustomSectionsAfter, getSectionOrder]);

  const renderedCustomSectionKeys = new Set();
  const renderCustomSectionTracked = (sec, idx) => {
    if (!sec) return null;
    if (sec.key) renderedCustomSectionKeys.add(sec.key);
    return renderCustomSection(sec, idx);
  };

  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [discoveredSections, setDiscoveredSections] = useState([]);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const moreMenuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setIsMoreMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleOpenCustomize = () => {
    const formEl = document.getElementById('sales-order-form') || document.querySelector('.so-main');
    if (formEl) {
      const discovered = discoverFormLayoutFromDOM(formEl);
      setDiscoveredSections(discovered);
    }
    setShowCustomizeModal(true);
  };

  const renderCustomFieldsForSection = (sectionKey, excludedFieldnames = []) => {
    if (!salesOrderCustom || typeof salesOrderCustom.getSectionCustomFields !== 'function') return null;
    const cfs = salesOrderCustom.getSectionCustomFields(sectionKey, excludedFieldnames);
    if (!Array.isArray(cfs) || cfs.length === 0) return null;

    return cfs.map((cf) => (
      <CustomFormField
        key={cf.fieldname}
        fieldname={cf.fieldname}
        label={cf.label}
        section={sectionKey}
        customization={salesOrderCustom}
        isCustom={true}
        required={Boolean(cf.required)}
        readOnly={Boolean(cf.read_only)}
        hidden={Boolean(cf.hidden)}
        showLabel={true}
      >
        <DynamicCustomField
          field={cf}
          value={formData?.custom_fields?.[cf.fieldname] ?? formData?.[cf.fieldname] ?? cf.default_value ?? ""}
          onChange={(val) => {
            const fieldVal = (val && val.target !== undefined) ? val.target.value : val;
            setFormData(prev => ({
              ...prev,
              [cf.fieldname]: fieldVal,
              custom_fields: {
                ...(prev.custom_fields || {}),
                [cf.fieldname]: fieldVal
              }
            }));
            setIsDirty(true);
          }}
          isReadOnly={isReadOnly || Boolean(cf.read_only)}
          formData={formData}
        />
      </CustomFormField>
    ));
  };

  const renderCustomSection = (sec) => {
    if (!sec || isSectionHidden(sec.key)) return null;
    const secKey = sec.key;
    const secLabel = getSectionProperty(secKey, { label: sec.label || 'Custom Section' }).label;
    const resolvedCols = Math.min(Math.max(sec.columns || getSectionProperty(secKey, { columns: 2 })?.columns || 2, 1), 4);

    let fields = [];
    if (salesOrderCustom && typeof salesOrderCustom.getSectionCustomFields === 'function') {
      fields = salesOrderCustom.getSectionCustomFields(secKey);
    }
    if ((!fields || fields.length === 0) && sec.fields && sec.fields.length > 0) {
      fields = sec.fields;
    }
    const visibleFields = (fields || []).filter(cf => !isFieldHidden(cf.fieldname));

    const columnBuckets = Array.from({ length: resolvedCols }, () => []);
    visibleFields.forEach((cf, fIdx) => {
      let cIdx = -1;
      if (cf.custom_column && cf.custom_column.startsWith('col_')) {
        cIdx = parseInt(cf.custom_column.replace('col_', ''), 10);
      }
      if (isNaN(cIdx) || cIdx < 0 || cIdx >= resolvedCols) {
        cIdx = fIdx % resolvedCols;
      }
      columnBuckets[cIdx].push(cf);
    });

    return (
      <div
        key={secKey}
        className="clp-section-card"
        data-section={secKey}
        data-section-key={secKey}
        data-section-label={secLabel}
        data-section-columns={resolvedCols}
        style={{ order: getSectionOrder(secKey, 99) }}
      >
        <div className="clp-section-header">
          <div className="clp-section-header-left">
            <div className="clp-section-title-wrap">
              <h3 className="clp-section-title">{secLabel}</h3>
            </div>
          </div>
        </div>
        <div className="clp-section-body">
          <div id={`slot-section-${secKey}`} className="section-dynamic-slot" style={{ display: 'contents' }}></div>
          <div id={`slot-section-${toSnake(secKey)}`} className="section-dynamic-slot" style={{ display: 'contents' }}></div>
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
                  {colItems.map((cf) => (
                    <CustomFormField
                      key={cf.fieldname}
                      fieldname={cf.fieldname}
                      label={cf.label}
                      section={secKey}
                      customization={salesOrderCustom}
                      isCustom={true}
                      required={Boolean(cf.required)}
                      readOnly={Boolean(cf.read_only)}
                      hidden={Boolean(cf.hidden)}
                      showLabel={true}
                    >
                      <DynamicCustomField
                        field={cf}
                        value={formData?.custom_fields?.[cf.fieldname] ?? formData?.[cf.fieldname] ?? cf.default_value ?? ""}
                        onChange={(val) => {
                          const fieldVal = (val && val.target !== undefined) ? val.target.value : val;
                          setFormData(prev => ({
                            ...prev,
                            [cf.fieldname]: fieldVal,
                            custom_fields: {
                              ...(prev.custom_fields || {}),
                              [cf.fieldname]: fieldVal
                            }
                          }));
                          setIsDirty(true);
                        }}
                        isReadOnly={isReadOnly || Boolean(cf.read_only)}
                        formData={formData}
                      />
                    </CustomFormField>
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

  const [items, setItems] = useState([{ id: Date.now(), item_code: "", item_name: "", qty: 0, rate: 0, amount: 0, tax: 0, discount: 0, total: 0 }]);
  const [sales_taxes, setSalesTaxes] = useState([{ id: Date.now(), type: "", account_head: "", tax_rate: 0, amount: 0, total: 0 }]);
  const [payment_schedule, setPaymentSchedule] = useState([]);
  const [tcDetails, setTcDetails] = useState("");


  // State variables for fetched data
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
  const justSaved = useRef(false);
  const pendingCreatedRef = useRef({});

  useEffect(() => {
    if (isDirty && id && isSaved) {
      try {
        sessionStorage.setItem(`soDetailFormData_${id}`, JSON.stringify(formData));
        sessionStorage.setItem(`soDetailSalesTaxes_${id}`, JSON.stringify(sales_taxes));
      } catch (e) { }
    }
  }, [formData, sales_taxes, isDirty, id, isSaved]);

  const [docStatus, setDocStatus] = useState("Draft");
  const [isOrderIdCopied, setIsOrderIdCopied] = useState(false);
  const isSubmitted = String(docStatus).toLowerCase() === "submitted" || String(docStatus) === "1";
  const isCancelled = String(docStatus).toLowerCase() === "cancelled" || String(docStatus) === "2";
  const isDraft = !isSubmitted && !isCancelled;
  const isReadOnly = isSubmitted || isCancelled;



  // Sidebar Feature States
  const [assignedTo, setAssignedTo] = useState("");       // assigned user email
  const [assignedToName, setAssignedToName] = useState(""); // display name
  const [ownerOptions, setOwnerOptions] = useState([]);    // [{email, name}] list from /api/users
  const [showAddToDoModal, setShowAddToDoModal] = useState(false);
  const [showCostCenterModal, setShowCostCenterModal] = useState(false);
  const [isSeriesDropdownOpen, setIsSeriesDropdownOpen] = useState(false);
  const [seriesSearchTerm, setSeriesSearchTerm] = useState("");
  const [ownerAdvSearchTerm, setOwnerAdvSearchTerm] = useState("");
  const [pendingAttachments, setPendingAttachments] = useState([]);

  // Tags state
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState("");
  const [isTagInputOpen, setIsTagInputOpen] = useState(false);

  // Share state
  const [shareEmails, setShareEmails] = useState([]);
  const [shareInput, setShareInput] = useState("");
  const [isShareInputOpen, setIsShareInputOpen] = useState(false);

  // Connections State
  const [isSidebarConnectionsOpen, setIsSidebarConnectionsOpen] = useState(false);
  const [salesInvoiceCount, setSalesInvoiceCount] = useState(0);
  const [deliveryNoteCount, setDeliveryNoteCount] = useState(0);
  const [paymentEntryCount, setPaymentEntryCount] = useState(0);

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

  const [isCreateDropdownOpen, setIsCreateDropdownOpen] = useState(false);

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


  // --- Address & Contact States ---
  const [customerAddresses, setCustomerAddresses] = useState([]);

  // ---------- Addresses ----------
  const [addresses, setAddresses] = useState([]);
  const [addressSearchQuery, setAddressSearchQuery] = useState('');
  const [showAddressDropdown, setShowAddressDropdown] = useState(false);
  const [addressOptions, setAddressOptions] = useState([]);
  const [addressLoading, setAddressLoading] = useState(false);
  const [showAddressModal, setShowAddressModal] = useState(false);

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

  // Auto-fetch addresses when customer is selected or order is loaded
  useEffect(() => {
    let ignore = false;
    if (formData.customer || id || formData.customer_address || formData.shipping_address_name || formData.dispatch_address_name) {
      const fetchLinkedAddresses = async () => {
        try {
          const token = localStorage.getItem("access_token") || localStorage.getItem("token");

          const customerStr = String(formData.customer || "").toLowerCase();
          const selectedCustomerObj = customers.find(c => String(c.customer_name || c.name || c.id).toLowerCase() === customerStr);
          const customerIdToFetch = formData.customer_id || (selectedCustomerObj ? selectedCustomerObj.id : formData.customer);

          let mapped = [];
          if (customerIdToFetch && !isNaN(Number(customerIdToFetch))) {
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
          }

          if (ignore) return;

          let customerLinkedAddrs = [];
          let soMapped = [];
          let allAddrs = [];
          try {
            const addrRes = await fetch(`${API_BASE_URL}/addresses?limit=500`, { headers: { Authorization: `Bearer ${token}` } });
            if (addrRes.ok) {
              const addrData = await addrRes.json();
              allAddrs = Array.isArray(addrData) ? addrData : (addrData.data || []);

              // Find addresses linked to this specific Sales Order
              if (id || formData.id || orderId) {
                soMapped = allAddrs.filter(a => a.links && a.links.some(l =>
                  l.link_doctype === 'Sales Order' && (
                    (id && String(l.link_name) === String(id)) ||
                    (formData.id && String(l.link_name) === String(formData.id)) ||
                    (orderId && String(l.link_name) === String(orderId)) ||
                    (formData.series && String(l.link_title) === String(formData.series))
                  )
                ));
              }

              // Find addresses linked to the selected Customer
              if (customerIdToFetch || formData.customer) {
                customerLinkedAddrs = allAddrs.filter(a => a.links && a.links.some(l =>
                  (l.link_doctype === 'Customer' || l.link_doctype === 'Lead') &&
                  (String(l.link_name) === String(customerIdToFetch) || String(l.link_name) === String(formData.customer))
                ));
              }
            }

            // Also directly query addresses linked to this Sales Order in case there are >500 total addresses
            const linkKeys = [id, formData.id, orderId].filter(Boolean).map(String);
            const uniqueLinkKeys = [...new Set(linkKeys)];
            for (const linkKey of uniqueLinkKeys) {
              const directRes = await fetch(
                `${API_BASE_URL}/addresses?link_doctype=Sales%20Order&link_name=${encodeURIComponent(linkKey)}&limit=500`,
                { headers: { Authorization: `Bearer ${token}` } }
              );
              if (directRes.ok) {
                const directData = await directRes.json();
                const directList = Array.isArray(directData) ? directData : (directData.data || []);
                directList.forEach(da => {
                  if (!soMapped.some(s => String(s.id) === String(da.id))) {
                    soMapped.push(da);
                  }
                  if (!allAddrs.some(a => String(a.id) === String(da.id))) {
                    allAddrs.push(da);
                  }
                });
              }
            }
          } catch (err) {
            console.error("Error fetching global addresses:", err);
          }

          if (ignore) return;

          setAddresses(prev => {
            const combined = [...mapped];

            // Merge addresses linked to the Sales Order
            soMapped.forEach(soAddr => {
              if (!combined.find(c => String(c.id) === String(soAddr.id) || String(c.address_title).toLowerCase() === String(soAddr.address_title).toLowerCase())) {
                combined.push({
                  id: soAddr.id,
                  address_id: soAddr.id,
                  address_title: soAddr.address_title || '',
                  address_type: soAddr.address_type || 'Office',
                  city: soAddr.city || '',
                  state: soAddr.state || '',
                  country: soAddr.country || 'India',
                  address_line1: soAddr.address_line1 || soAddr.street || soAddr.building_name || '',
                  address_line2: soAddr.address_line2 || soAddr.area || '',
                  is_primary_address: soAddr.is_primary_address || false,
                  is_shipping_address: soAddr.is_shipping_address || false,
                  is_billing_address: soAddr.is_billing_address || false,
                  postal_code: soAddr.postal_code || '',
                });
              }
            });

            // Merge addresses linked to the Customer
            customerLinkedAddrs.forEach(cAddr => {
              if (!combined.find(c => String(c.id) === String(cAddr.id) || String(c.address_title).toLowerCase() === String(cAddr.address_title).toLowerCase())) {
                combined.push({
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

            // Fallback: If an address was explicitly saved in any of the address fields but not formally linked
            const addressFieldsToCheck = [
              { field: formData.customer_address, type: 'Billing', is_primary: true, is_shipping: false, is_dispatch: false },
              { field: formData.shipping_address_name, type: 'Shipping', is_primary: false, is_shipping: true, is_dispatch: false },
              { field: formData.dispatch_address_name, type: 'Dispatch', is_primary: false, is_shipping: false, is_dispatch: true }
            ];

            addressFieldsToCheck.forEach(({ field, type, is_primary, is_shipping, is_dispatch }) => {
              if (field) {
                const searchStr = String(field).toLowerCase();
                const fallbackAddr = allAddrs.find(a =>
                  String(a.address_title).toLowerCase() === searchStr ||
                  String(a.id) === searchStr
                );
                if (fallbackAddr && !combined.find(c => String(c.id) === String(fallbackAddr.id) || String(c.address_title).toLowerCase() === searchStr)) {
                  combined.push({
                    id: fallbackAddr.id,
                    address_id: fallbackAddr.id,
                    address_title: fallbackAddr.address_title || '',
                    address_type: fallbackAddr.address_type || type,
                    city: fallbackAddr.city || '',
                    state: fallbackAddr.state || '',
                    country: fallbackAddr.country || 'India',
                    address_line1: fallbackAddr.address_line1 || fallbackAddr.street || fallbackAddr.building_name || '',
                    address_line2: fallbackAddr.address_line2 || fallbackAddr.area || '',
                    is_primary_address: is_primary || fallbackAddr.is_primary_address || false,
                    is_shipping_address: is_shipping || fallbackAddr.is_shipping_address || false,
                    is_billing_address: fallbackAddr.is_billing_address || false,
                    postal_code: fallbackAddr.postal_code || '',
                  });
                }
              }
            });

            return combined;
          });
        } catch (err) {
          if (!ignore) console.error("Error fetching linked addresses:", err);
        }
      };
      fetchLinkedAddresses();
    }
    return () => { ignore = true; };
  }, [formData.customer, formData.customer_id, formData.id, formData.series, formData.customer_address, formData.shipping_address_name, formData.dispatch_address_name, customers, id, orderId]);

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

  // Fetch all required data on component mount

  // SessionStorage Persistence & Return State Handling
  useEffect(() => {
    sessionStorage.setItem('soFormData', JSON.stringify(formData));
  }, [formData]);

  useEffect(() => {
    if (location.state) {
      let updated = false;
      const nextState = { ...location.state };

      const newProj = nextState.newProject || sessionStorage.getItem('newlyCreatedProject');
      if (newProj) {
        pendingCreatedRef.current.project = newProj;
        setFormData(prev => ({ ...prev, project: newProj }));
        delete nextState.newProject;
        sessionStorage.removeItem('newlyCreatedProject');
        updated = true;
        const token = localStorage.getItem('token') || localStorage.getItem('access_token');
        fetch(`${API_BASE_URL}/projects`, { headers: token ? { 'Authorization': `Bearer ${token}` } : {} })
          .then(res => res.json())
          .then(data => {
            if (Array.isArray(data)) setProjects(data);
            else if (data && Array.isArray(data.data)) setProjects(data.data);
          })
          .catch(e => console.error("Error fetching projects:", e));
      }

      const newCc = nextState.newCostCenter || nextState.newCostCenterValue || sessionStorage.getItem('newlyCreatedCostCenter') || sessionStorage.getItem('lastCreatedCostCenter');
      if (newCc) {
        pendingCreatedRef.current.cost_center = newCc;
        setFormData(prev => ({ ...prev, cost_center: newCc }));
        setCostCenters(prev => prev.some(c => (c.cost_center_name || c.costCenterName || c.id) === newCc) ? prev : [...prev, { id: newCc, cost_center_name: newCc }]);
        delete nextState.newCostCenter;
        delete nextState.newCostCenterValue;
        setTimeout(() => {
          sessionStorage.removeItem('newlyCreatedCostCenter');
          sessionStorage.removeItem('lastCreatedCostCenter');
        }, 500);
        updated = true;
      }

      if (nextState.newModeOfPayment) {
        setFormData(prev => ({ ...prev, mode_of_payment: nextState.newModeOfPayment }));
        delete nextState.newModeOfPayment;
        updated = true;
      }
      if (nextState.newTaxCategory) {
        setFormData(prev => ({ ...prev, tax_category: nextState.newTaxCategory }));
        delete nextState.newTaxCategory;
        updated = true;
      }
      if (nextState.newSalesTaxesTemplate) {
        setFormData(prev => ({ ...prev, sales_taxes_template: nextState.newSalesTaxesTemplate }));
        delete nextState.newSalesTaxesTemplate;
        updated = true;
      }

      const newCoupon = nextState.newCouponCode || nextState.newlyCreatedCoupon || sessionStorage.getItem('newlyCreatedCouponCode') || sessionStorage.getItem('newCouponCode');
      if (newCoupon) {
        pendingCreatedRef.current.coupon_code = newCoupon;
        setFormData(prev => ({ ...prev, coupon_code: newCoupon }));
        setCoupons(prev => prev.some(c => c.coupon_code === newCoupon) ? prev : [...prev, { coupon_code: newCoupon, coupon_name: newCoupon, is_active: true }]);
        delete nextState.newCouponCode;
        delete nextState.newlyCreatedCoupon;
        setTimeout(() => {
          sessionStorage.removeItem('newlyCreatedCouponCode');
          sessionStorage.removeItem('newCouponCode');
        }, 500);
        updated = true;
      }

      if (updated) {
        navigate(location.pathname, { replace: true, state: nextState });
      }
    }
  }, [location.state, navigate]);

  useEffect(() => {
    const clearData = () => sessionStorage.removeItem('soFormData');
    window.addEventListener('beforeunload', clearData);
    return () => window.removeEventListener('beforeunload', clearData);
  }, []);

  useEffect(() => {
    const fetchAllData = async () => {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const headers = {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      };

      try {

        // Removed territories fetch as it's not used in this component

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
        fetch(`${API_BASE_URL}/payment-terms-templates?t=${Date.now()}`, { method: "GET", headers })
          .then(res => res.ok ? res.json() : [])
          .then(data => {
            console.log("🔥 Payment Term Templates Data:", data);
            const list = Array.isArray(data) ? data : (data && Array.isArray(data.data) ? data.data : []);
            setPaymentTermTemplates(list);
            const newTemplate = sessionStorage.getItem('newlyCreatedPaymentTermsTemplate');
            if (newTemplate) {
              sessionStorage.removeItem('newlyCreatedPaymentTermsTemplate');
              setFormData(prev => ({ ...prev, payment_terms: newTemplate }));
              const ptFull = list.find(t => t.template_name === newTemplate || t.name === newTemplate || (t.id && String(t.id) === String(newTemplate)));
              if (ptFull && ptFull.rows && ptFull.rows.length > 0) {
                setPaymentSchedule(generateScheduleFromTemplate(ptFull, formData.grand_total || formData.net_total || 0, formData.current_date, paymentTermsList));
              }
            }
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
        fetch(`${API_BASE_URL}/cost-centers?t=${Date.now()}`, { method: "GET", headers })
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
              const seriesArray = data.series_list.split('\n')
                .map(s => s.trim())
                .filter(s => s && !s.toLowerCase().includes('projec'));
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
            if (Array.isArray(data)) setCoupons(data.filter(c => c.is_active || c.coupon_code === formData.coupon_code));
            else if (data && Array.isArray(data.data)) setCoupons(data.data.filter(c => c.is_active || c.coupon_code === formData.coupon_code));
          })
          .catch(err => console.error("Error fetching coupons:", err));

      } catch (err) {
        console.error("Network error while fetching API data:", err);
      }
    };

    fetchAllData();
  }, []);

  useEffect(() => {
    const fetchOrderDetails = async () => {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      try {
        const response = await fetch(`${API_BASE_URL}/sales-orders/${id}`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            ...(token && { "Authorization": `Bearer ${token}` })
          }
        });
        if (response.ok) {
          const data = await response.json();
          let savedDraft = {};
          try {
            const rawDraft = sessionStorage.getItem(`soDetailFormData_${id}`);
            if (rawDraft) savedDraft = JSON.parse(rawDraft);
          } catch (e) { }
          setFormData({
            ...data,
            customer: data.customer || "",
            delivery_date: data.delivery_date || "",
            order_type: data.order_type || "",
            current_date: data.current_date || new Date().toISOString().split("T")[0],
            series: data.series || "",
            cost_center: location.state?.newCostCenter || location.state?.newCostCenterValue || sessionStorage.getItem('newlyCreatedCostCenter') || sessionStorage.getItem('lastCreatedCostCenter') || data.cost_center || "",
            project: data.project || "",
            currency: data.currency || "",
            price_list: data.price_list || "",
            tax_category: data.tax_category || "",
            sales_taxes_template: data.sales_taxes_template || "",
            mode_of_payment: data.mode_of_payment || "",
            payment_terms: data.payment_terms || "",
            delivery_terms: data.delivery_terms || "",
            tc_name: data.tc_name || "",
            tc_details: data.tc_details || "",
            source: data.source || "",
            campaign: data.campaign || "",
            inter_company_order_reference: data.inter_company_order_reference || "",
            company: data.company || "",
            amended_from: data.amended_from || "",
            sales_partner: data.sales_partner || "",
            commission_rate: data.commission_rate || 0,
            total_commission: data.total_commission || 0,
            total_quantity: data.total_quantity || 0,
            subtotal: data.subtotal || 0,
            total_taxes: data.total_taxes || 0,
            net_total: data.net_total || 0,
            grand_total: data.grand_total || 0,
            advance_paid: data.advance_paid || 0,
            additional_discount_amount: data.additional_discount_amount || 0,
            additional_discount_percent: data.additional_discount_percent || 0,
            additional_discount_on: data.additional_discount_on || "Grand Total",
            ...savedDraft,
            ...pendingCreatedRef.current,
            coupon_code: location.state?.newCouponCode || location.state?.newlyCreatedCoupon || sessionStorage.getItem('newlyCreatedCouponCode') || sessionStorage.getItem('newCouponCode') || data.coupon_code || "",
            letter_head: data.letter_head || "",
            group_same_items: data.group_same_items || false,
            custom_fields: data.custom_fields || {}
          });

          if (data.items && data.items.length > 0) {
            setItems(data.items.map(item => ({ ...item, id: item.id || Date.now() + Math.random() })));
          }
          const rawTaxesDraft = sessionStorage.getItem(`soDetailSalesTaxes_${id}`);
          if (rawTaxesDraft) {
            try {
              const parsedTaxes = JSON.parse(rawTaxesDraft);
              if (Array.isArray(parsedTaxes) && parsedTaxes.length > 0) {
                setSalesTaxes(parsedTaxes);
              }
            } catch (e) { }
          } else if (data.sales_taxes && data.sales_taxes.length > 0) {
            setSalesTaxes(data.sales_taxes.map(tax => ({ ...tax, id: tax.id || Date.now() + Math.random() })));
          }
          if (data.payment_schedule && data.payment_schedule.length > 0) {
            setPaymentSchedule(data.payment_schedule.map(p => ({ ...p, id: p.id || Date.now() + Math.random() })));
          }
          const hasPendingSalesPerson = Boolean(
            sessionStorage.getItem("newlyCreatedSalesPerson") ||
            sessionStorage.getItem("savedSalesTeam") ||
            location.state?.newSalesPerson
          );
          if (!hasPendingSalesPerson && data.sales_team && data.sales_team.length > 0) {
            setSalesTeam(data.sales_team.map(st => ({ ...st, id: st.id || Date.now() + Math.random() })));
          }
          if (data.tc_details) setTcDetails(data.tc_details);
          if (data.assigned_to) setAssignedTo(data.assigned_to);
          if (data.tags) setTags(Array.isArray(data.tags) ? data.tags : [data.tags]);
          const rawStatus = data.doc_status ?? data.docstatus ?? data.status;
          if (rawStatus !== undefined && rawStatus !== null) {
            const s = String(rawStatus).trim().toLowerCase();
            let statusStr = "Draft";
            if (s === "1" || s === "submitted") statusStr = "Submitted";
            else if (s === "2" || s === "cancelled") statusStr = "Cancelled";
            else statusStr = "Draft";
            setDocStatus(statusStr);
          } else {
            setDocStatus("Draft");
          }

          setOrderId(data.id || data.name);
          justSaved.current = true;
          setIsSaved(true);
          setIsDirty(Object.keys(savedDraft).length > 0 || Object.keys(pendingCreatedRef.current).length > 0);

          // Fetch Connections
          try {
            fetch(`${API_BASE_URL}/sales-invoices/count-by-sales-order/${data.series || id}`, { headers: { "Content-Type": "application/json", ...(token && { "Authorization": `Bearer ${token}` }) } })
              .then(res => res.json())
              .then(data => {
                setSalesInvoiceCount(data.count || 0);
              }).catch(() => setSalesInvoiceCount(0));

            fetch(`${API_BASE_URL}/delivery-notes/count-by-sales-order/${data.series || id}`, { headers: { "Content-Type": "application/json", ...(token && { "Authorization": `Bearer ${token}` }) } })
              .then(res => res.json())
              .then(data => {
                setDeliveryNoteCount(data.count || 0);
              }).catch(() => setDeliveryNoteCount(0));

            fetch(`${API_BASE_URL}/payment-entries/`, { headers: { "Content-Type": "application/json", ...(token && { "Authorization": `Bearer ${token}` }) } })
              .then(res => res.json())
              .then(peData => {
                const list = Array.isArray(peData) ? peData : (peData.payment_entries || peData.data || peData.items || []);
                const soSeries = String(data.series || "");
                const soId = String(data.id || id);
                const count = list.filter(pe => {
                  if (!["Submitted", 1, "1"].includes(pe.docstatus)) return false;
                  const cf = pe.custom_fields || {};
                  const candidates = [pe.sales_order_id, cf.sales_order_id, cf.sales_order_pk, cf.sales_order_series].filter(Boolean).map(String);
                  if (candidates.includes(soId) || (soSeries && candidates.includes(soSeries))) return true;
                  if (Array.isArray(pe.references)) {
                    return pe.references.some(r => String(r.reference_name || "") === soId || (soSeries && String(r.reference_name || "") === soSeries));
                  }
                  return false;
                }).length;
                setPaymentEntryCount(count);
              }).catch(() => setPaymentEntryCount(0));
          } catch (e) {
            console.error("Error fetching connections counts:", e);
          }
        }
      } catch (err) {
        console.error("Error loading order details:", err);
      }
    };

    if (id) {
      fetchOrderDetails();
    }
  }, [id]);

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

    }
  };

  useEffect(() => {
    if (formData.currency && companyCurrency && !formData.base_currency) {
      fetchExchangeRate(formData.currency);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData.currency, companyCurrency, formData.base_currency]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => {
      const newData = { ...prev, [name]: value };

      if (name === "currency" && value) {
        fetchExchangeRate(value);
      }

      if (name === "customer" && value) {
        const foundCustomer = customers.find(c => c.customer_name === value || c.name === value || c.id === value);
        if (foundCustomer && foundCustomer.price_list) {
          newData.price_list = foundCustomer.price_list;
        }
      }

      if (name === "payment_terms" && value && value !== "CREATE_NEW") {
        const foundTemplate = paymentTermTemplates.find(t =>
          t.template_name === value || t.name === value || (t.id && t.id.toString() === value)
        );

        if (foundTemplate && foundTemplate.rows) {
          const netTotal = newData.grand_total || newData.net_total || 0;
          const newSchedule = foundTemplate.rows.map(row => {
            const portion = parseFloat(row.invoice_portion) || 0;
            const termName = row.payment_term?.term_name || row.payment_term?.name || row.payment_term_id || row.payment_term?.id || "";

            // Auto calculate due date based on term credit days or name
            let days = null;
            if (row.payment_term && row.payment_term.credit_days !== undefined && row.payment_term.credit_days !== null && Number(row.payment_term.credit_days) > 0) {
              days = Number(row.payment_term.credit_days);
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
              const base = newData.current_date ? new Date(newData.current_date) : new Date();
              if (!isNaN(base.getTime())) {
                const target = new Date(base.getTime());
                target.setDate(target.getDate() + days);
                calculatedDueDate = target.toISOString().split('T')[0];
              }
            }

            const matchedTerm = Array.isArray(paymentTermsList)
              ? paymentTermsList.find(pt => pt.term_name === termName || pt.name === termName || (row.payment_term_id && String(pt.id) === String(row.payment_term_id)))
              : null;

            return {
              id: Date.now() + Math.random(),
              payment_term: termName,
              description: row.description || row.payment_term?.description || matchedTerm?.description || foundTemplate.description || "",
              due_date: calculatedDueDate,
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
    const percentVal = Number(percent) || 0;
    let base = formData.additional_discount_on === "Net Total" ? formData.net_total : formData.grand_total;
    if (isNaN(base)) base = 0;
    setFormData(prev => ({ ...prev, additional_discount_percent: percentVal, additional_discount_amount: (base * percentVal) / 100 }));
  };
  const handleDiscountAmountChange = (amount) => setFormData(prev => ({ ...prev, additional_discount_amount: Number(amount) || 0, additional_discount_percent: 0 }));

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
    } catch (err) {
      console.error("Error validating coupon:", err);
    }
  };

  useEffect(() => {
    const tQty = items.reduce((s, i) => s + Number(i.qty || 0), 0);
    const tSubtotal = items.reduce((s, i) => s + Number(i.amount || 0), 0);
    const tTaxes = sales_taxes.reduce((s, t) => s + Number(t.amount || 0), 0);

    const netTotal = tSubtotal;

    let discount = formData.additional_discount_amount || 0;
    if (formData.additional_discount_percent > 0) {
      let base = formData.additional_discount_on === "Net Total" ? netTotal : (netTotal + tTaxes);
      if (isNaN(base)) base = 0;
      discount = (base * formData.additional_discount_percent) / 100;
    }

    const grandTotal = netTotal + tTaxes - discount;

    setFormData(prev => {
      const newBaseAmount = grandTotal * (Number(prev.exchange_rate) || 1);
      if (
        Number(prev.total_quantity) === tQty &&
        Number(prev.subtotal) === tSubtotal &&
        Number(prev.total_taxes) === tTaxes &&
        Number(prev.net_total) === netTotal &&
        Number(prev.grand_total) === grandTotal &&
        Number(prev.additional_discount_amount) === discount &&
        Number(prev.base_amount) === newBaseAmount
      ) {
        return prev;
      }
      return {
        ...prev,
        total_quantity: tQty,
        subtotal: tSubtotal,
        total_taxes: tTaxes,
        net_total: netTotal,
        grand_total: grandTotal,
        additional_discount_amount: discount,
        base_amount: newBaseAmount.toFixed(2)
      };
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

    if (!formData.sales_taxes_template) {
      alert("Please select a Sales Taxes Template before saving.");
      return;
    }

    // Validate customer active status
    const selectedCust = customers.find(c => (c.customer_name || c.name || c.id) === formData.customer || c.id === formData.customer);
    if (selectedCust && (selectedCust.disabled || String(selectedCust.status).toLowerCase() === 'disabled')) {
      alert(`Cannot save Sales Order. Customer "${selectedCust.customer_name || formData.customer}" is disabled.`);
      return;
    }
    if (selectedCust && selectedCust.is_frozen) {
      alert(`Customer "${selectedCust.customer_name || formData.customer}" is frozen (${selectedCust.freeze_reason || 'Account frozen'}). Cannot save sales order.`);
      return;
    }

    if (validateSOForm && !validateSOForm()) {
      return;
    }

    // Determine address logic Dynamically from the addresses state
    const primaryAddr = addresses.find(a => a.is_primary_address) || addresses[0];
    const shippingAddr = addresses.find(a => a.is_shipping_address) || primaryAddr;
    const finalCustomerAddress = primaryAddr ? (primaryAddr.address_title || primaryAddr.id) : formData.customer_address;
    const finalShippingAddress = shippingAddr ? (shippingAddr.address_title || shippingAddr.id) : formData.shipping_address_name;
    const finalDispatchAddress = finalCustomerAddress || formData.dispatch_address_name;

    const itemsPayload = items.map(item => ({
      ...item,
      tax: item.tax !== undefined ? item.tax : 0,
      discount: item.discount !== undefined ? item.discount : 0
    }));

    const salesTaxesPayload = sales_taxes.map(tax => ({
      ...tax,
      type: tax.type || tax.tax_type || "",
      tax_rate: tax.tax_rate === "" || tax.tax_rate == null ? 0 : Number(tax.tax_rate) || 0,
      tax_amount: tax.tax_amount === "" || tax.tax_amount == null ? 0 : Number(tax.tax_amount) || 0,
      amount: tax.amount === "" || tax.amount == null ? 0 : Number(tax.amount) || 0,
      total: tax.total === "" || tax.total == null ? 0 : Number(tax.total) || 0
    }));

    const paymentSchedulePayload = payment_schedule.map(ps => ({
      ...ps,
      payment_term: ps.payment_term ? String(ps.payment_term) : "",
      due_date: ps.due_date === "" ? null : ps.due_date,
      invoice_portion: String(ps.invoice_portion || "0"),
      payment_amount: Number(ps.payment_amount || 0)
    }));

    const payload = {
      ...formData,
      additional_discount_percent: formData.additional_discount_percent === "" ? 0 : Number(formData.additional_discount_percent),
      additional_discount_amount: formData.additional_discount_amount === "" ? 0 : Number(formData.additional_discount_amount),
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
      tags: Array.isArray(tags) ? tags.join(",") : tags, // New
      doc_status: docStatus,
      custom_fields: formData.custom_fields || {}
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
          justSaved.current = true;
          setIsSaved(true);
          setIsDirty(Object.keys(savedDraft).length > 0 || Object.keys(pendingCreatedRef.current).length > 0);
          sessionStorage.removeItem('soFormData');
          navigate(`/sales-orders/details/${currentOrderId}`, { replace: true });
        } else {
          const err = await response.json();
          return alert(`Error: ${JSON.stringify(err.detail) || "Failed to save order"}`);
        }
      } else if (isDirty) {
        const response = await fetch(`${API_BASE_URL}/sales-orders/${orderId}`, {
          method: "PUT",
          headers: headers,
          body: JSON.stringify(payload)
        });

        if (response.ok) {
          justSaved.current = true;
          sessionStorage.removeItem(`soDetailFormData_${id}`);
          sessionStorage.removeItem(`soDetailSalesTaxes_${id}`);
          pendingCreatedRef.current = {};
          setIsDirty(false);
        } else {
          const err = await response.json();
          return alert(`Error: ${JSON.stringify(err.detail) || "Failed to update order"}`);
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

      // alert("Sales Order Saved Successfully!");

    } catch {
      alert("Network error. Make sure the backend server is running.");
    }
  };

  const handleSubmitDocument = async () => {
    if (isDirty) return alert("Please save changes before submitting.");
    try {
      const itemsPayload = items.map(item => ({
        ...item,
        tax: item.tax !== undefined ? item.tax : 0,
        discount: item.discount !== undefined ? item.discount : 0
      }));

      const salesTaxesPayload = sales_taxes.map(tax => ({
        ...tax,
        type: tax.type || tax.tax_type || "",
        tax_rate: tax.tax_rate === "" || tax.tax_rate == null ? 0 : Number(tax.tax_rate) || 0,
        tax_amount: tax.tax_amount === "" || tax.tax_amount == null ? 0 : Number(tax.tax_amount) || 0,
        amount: tax.amount === "" || tax.amount == null ? 0 : Number(tax.amount) || 0,
        total: tax.total === "" || tax.total == null ? 0 : Number(tax.total) || 0
      }));

      const paymentSchedulePayload = payment_schedule.map(ps => ({
        ...ps,
        payment_term: ps.payment_term ? String(ps.payment_term) : "",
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
        tags: Array.isArray(tags) ? tags.join(",") : tags,
        doc_status: "Submitted"
      };

      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/sales-orders/${orderId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        setDocStatus("Submitted");
        alert("Sales Order submitted successfully!");
        window.location.reload();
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
      const itemsPayload = items.map(item => ({
        item_code: item.item_code,
        item_name: item.item_name || "",
        qty: parseFloat(item.qty) || 0,
        rate: parseFloat(item.rate) || 0,
        amount: parseFloat(item.amount) || 0,
        tax: item.tax !== undefined ? item.tax : 0,
        discount: item.discount !== undefined ? item.discount : 0,
        total: parseFloat(item.total || item.amount) || 0
      }));
      const salesTaxesPayload = sales_taxes.map(tax => ({
        ...tax,
        type: tax.type || tax.tax_type || "",
        tax_rate: tax.tax_rate === "" || tax.tax_rate == null ? 0 : Number(tax.tax_rate) || 0,
        tax_amount: tax.tax_amount === "" || tax.tax_amount == null ? 0 : Number(tax.tax_amount) || 0,
        amount: tax.amount === "" || tax.amount == null ? 0 : Number(tax.amount) || 0,
        total: tax.total === "" || tax.total == null ? 0 : Number(tax.total) || 0
      }));
      const paymentSchedulePayload = payment_schedule.map(ps => ({
        ...ps,
        payment_term: ps.payment_term ? String(ps.payment_term) : "",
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
        tags: Array.isArray(tags) ? tags.join(",") : tags,
        doc_status: "Cancelled"
      };

      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/sales-orders/${orderId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify(payload)
      });
      if (res.ok) setDocStatus("Cancelled");
      else {
        const err = await res.json().catch(() => ({}));
        alert(`Failed to cancel document: ${err.detail || res.status}`);
      }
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

  const BASE_NAV_LINKS = [
    { id: "details", label: "Details", badge: "01" },
    { id: "Address & Contact", label: "Address", badge: "02" },
    { id: "terms", label: "Terms", badge: "03" },
    { id: "More Info", label: "More Info", badge: "04" }
  ];

  const navLinks = useMemo(() => {
    const resolved = getDynamicStepConfig
      ? getDynamicStepConfig(BASE_NAV_LINKS, { includeReview: false })
      : BASE_NAV_LINKS;
    return resolved.map((t) => ({ key: t.id, label: t.label, badge: t.badge }));
  }, [getDynamicStepConfig]);

  useEffect(() => {
    if (navLinks.length > 0 && !navLinks.some((s) => s.key === activeSection)) {
      setActiveSection(navLinks[0].key);
    }
  }, [navLinks, activeSection]);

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
    
    .so-btn { height: 30px; min-height: 30px; padding: 0 14px; border-radius: 7px; font-size: 12px; font-weight: 600; cursor: pointer; font-family: 'DM Sans', sans-serif; transition: all 0.18s; border: none; display: flex; align-items: center; gap: 7px; outline: none; }
    .so-btn-secondary { background: #ffffff; border: 1px solid #cbd5e1; color: #475569; }
    .so-btn-secondary:hover { background: #f8fafc; border-color: #94a3b8; }
    .so-btn-create { background: #eff6ff; border: 1px solid #bfdbfe; color: #1d4ed8; }
    .so-btn-create:hover { background: #dbeafe; border-color: #93c5fd; }
    .so-btn-primary { background: #2563eb; color: #ffffff; border: 1px solid transparent; box-shadow: 0 2px 6px rgba(37, 99, 235, 0.25); }
    .so-btn-primary:hover:not(:disabled) { background: #1d4ed8; transform: translateY(-1px); box-shadow: 0 4px 12px rgba(37, 99, 235, 0.25); }
    .so-btn-primary:active:not(:disabled) { transform: translateY(0); }
    .so-btn-primary:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }
    .so-btn-icon { width: 36px; height: 36px; padding: 0; border-radius: 7px; background: #ffffff; border: 1px solid #e2e8f0; color: #64748b; font-size: 17px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.18s; }
    .so-btn-icon:hover { background: #f8fafc; color: #1e293b; }
    
    /* HORIZONTAL TABS START */
    .so-body { flex: 1; display: flex; flex-direction: column; overflow: hidden; background: #f4f5fa; }
    /* HORIZONTAL TABS END */
    
    .so-main { flex: 1; padding: 0; background: transparent; }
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
    .so-input, .so-select { height: 32px; padding: 0 10px; border: 1px solid var(--clp-input-border); border-radius: 6px; font-size: 12px; font-family: inherit; color: var(--clp-text-primary); background: var(--clp-input-bg); outline: none; width: 100%; transition: all 0.15s ease; box-sizing: border-box; }
    .clp-page--detail .so-select, .clp-page--detail .searchable-input { height: 32px !important; font-size: 12px !important; border-radius: 6px !important; background: var(--clp-input-bg) !important; border: 1px solid var(--clp-input-border) !important; color: var(--clp-text-primary) !important; }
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
    
    .so-totals-grid-split { display: grid; grid-template-columns: repeat(2, 1fr); gap: 24px; width: 100%; margin-top: 20px; }
    .so-totals-split-pair { display: flex; align-items: center; gap: 8px; min-width: 0; }
    .so-totals-split-label { flex: 2; border: 1px solid #e2e8f0; border-radius: 7px; height: 38px; background: #f8fafc; display: flex; align-items: center; padding: 0 12px; font-size: 13px; color: #475569; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .so-totals-split-value { flex: 1; min-width: 140px; border: 1px solid #e2e8f0; border-radius: 7px; height: 38px; background: #f8fafc; display: flex; align-items: center; padding: 0 12px; position: relative; overflow: hidden; }
    .so-totals-split-value.editable { background: #ffffff; border-color: #cbd5e1; transition: border-color 0.15s, box-shadow 0.15s; }
    .so-totals-split-value.editable:focus-within { border-color: #099268; box-shadow: 0 0 0 3px rgba(9,146,104,0.08); }
    .so-totals-currency { position: absolute; left: 12px; color: #94a3b8; font-size: 13.5px; pointer-events: none; display: flex; align-items: center; height: 100%; top: 0; }
    .so-totals-field-input { flex: 1; min-width: 0; width: 100%; border: none; background: transparent; font-size: 13.5px; font-family: 'DM Sans', sans-serif; color: #64748b; outline: none; text-align: right; height: 100%; padding: 0; }
    .so-totals-split-value.editable .so-totals-field-input { color: #1e293b; }
    .so-totals-field-input.bold { font-weight: 700; color: #0f172a; font-size: 14.5px; }

    .so-divider { border: 0; border-top: 1px solid #e9ecf2; margin: 20px 0; }
    .so-itemfooter { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-top: 20px; }
    .so-disc-card { border: 1px solid #e9ecf2; border-radius: 9px; padding: 18px 20px; background: #fafbfc; }
    .so-disc-head { display: flex; align-items: center; gap: 7px; font-family: 'Sora', sans-serif; font-size: 13.5px; font-weight: 600; color: #1e293b; margin-bottom: 16px; }
    .so-footer { height: 62px; padding: 0 32px; border-top: 1px solid #e2e8f0; background: #ffffff; display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; }
    .so-footer-hint { font-size: 12px; color: #94a3b8; font-weight: 500; }
    @media (max-width: 900px) { .so-two-col { grid-template-columns: 1fr; } .so-span2 { grid-column: span 1; } .so-itemfooter { grid-template-columns: 1fr; } }
    @media (max-width: 800px) { .so-totals-grid-split { grid-template-columns: 1fr; gap: 16px; } }
    @media (max-width: 480px) { .so-totals-split-value { min-width: 110px; } .so-totals-split-label { font-size: 12px; } }
    
    @media (max-width: 767px) { 
      .so-card { padding: 16px; border-radius: 8px; margin-bottom: 16px; }
    }
    @media (max-width: 429px) { 
      .so-card { padding: 14px; }
    }
    
    /* ── DARK THEME OVERRIDES FOR SALES ORDER ── */
    html[data-theme="dark"] .so-shell, [data-theme="dark"] .so-shell { background: #0B1118; color: #F1F5F9; }
    html[data-theme="dark"] .so-input[type="date"], [data-theme="dark"] .so-input[type="date"] { color-scheme: dark; accent-color: #099268; }
    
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
    html[data-theme="dark"] .so-totals-split-value.editable:focus-within, [data-theme="dark"] .so-totals-split-value.editable:focus-within { border-color: #099268; box-shadow: 0 0 0 3px rgba(9,146,104,0.15); }

    /* Removed .so-main dark theme override since it's transparent */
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
  
  /* PAGE LAYOUT */
  .so-page-body { flex: 1; overflow-y: auto; display: flex; flex-direction: column; min-height: 0; }
  .so-page-body::-webkit-scrollbar { width: 6px; }
  .so-page-body::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
  
  .so-layout { display: flex; gap: 28px; padding: 28px 32px 40px; max-width: 1500px; margin: 0 auto; width: 100%; align-items: flex-start; box-sizing: border-box; }
  .so-main-column { flex: 1 1 0; min-width: 0; }
  .so-summary-column { flex: 0 0 300px; min-width: 280px; position: sticky; top: 0; height: calc(100vh - 170px); max-height: calc(100vh - 170px); display: flex; flex-direction: column; gap: 16px; }
  
  .so-summary-card { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; box-shadow: 0 1px 4px rgba(15,23,42,0.05); overflow: hidden; }
  .so-summary-card-header { display: flex; align-items: center; gap: 8px; margin-bottom: 14px; padding-bottom: 10px; border-bottom: 1px solid #f1f5f9; }
  .so-summary-icon { width: 28px; height: 28px; border-radius: 7px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
  .so-summary-title { font-size: 12.5px; font-weight: 700; color: var(--clp-text-primary); margin: 0; text-transform: uppercase; letter-spacing: 0.04em; }
  .so-summary-item { margin-bottom: 10px; }
  .so-summary-item:last-child { margin-bottom: 0; }
  .so-summary-label { font-size: 10.5px; color: var(--clp-text-muted); text-transform: uppercase; font-weight: 600; margin-bottom: 3px; letter-spacing: 0.04em; }
  .so-summary-val { font-size: 13px; font-weight: 500; color: var(--clp-text-primary); word-break: break-word; line-height: 1.4; }
  .so-summary-val.bold { font-weight: 700; font-size: 14px; color: var(--clp-text-primary); }
  
  .so-summary-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }

  .so-status-badge { display: inline-flex; align-items: center; gap: 6px; padding: 5px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; letter-spacing: 0.02em; }
  .so-status-badge.draft { background: #fef9c3; color: #854d0e; border: 1px solid #fde68a; }
  .so-status-badge.submitted { background: #dcfce7; color: #166534; border: 1px solid #86efac; }
  .so-status-badge.cancelled { background: #fee2e2; color: #991b1b; border: 1px solid #fca5a5; }
  .so-status-badge.default { background: #f1f5f9; color: #475569; border: 1px solid #e2e8f0; }
  .so-status-dot-sm { width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0; }
  .so-status-dot-sm.draft { background: #f59e0b; }
  .so-status-dot-sm.submitted { background: #22c55e; }
  .so-status-dot-sm.cancelled { background: #ef4444; }
  .so-status-dot-sm.default { background: #94a3b8; }

  .so-fin-row { display: flex; justify-content: space-between; align-items: center; padding: 6px 0; border-bottom: 1px solid #f1f5f9; }
  .so-fin-row:last-child { border-bottom: none; padding-bottom: 0; }
  .so-fin-label { font-size: 11.5px; color: #64748b; font-weight: 500; }
  .so-fin-val { font-size: 13px; font-weight: 600; color: #0f172a; }
  .so-fin-grand { display: flex; justify-content: space-between; align-items: center; margin-top: 12px; padding: 10px 14px; background: linear-gradient(135deg, #eff6ff, #dbeafe); border-radius: 8px; border: 1px solid #bfdbfe; }
  .so-fin-grand-label { font-size: 12px; font-weight: 700; color: #1e40af; text-transform: uppercase; letter-spacing: 0.04em; }
  .so-fin-grand-val { font-size: 16px; font-weight: 800; color: #1d4ed8; }

  /* Tabs Bar */
  .so-tabs-bar { width: 100%; background: #ffffff; padding: 12px 32px; border-bottom: 1px solid #e2e8f0; display: flex; align-items: center; gap: 8px; box-sizing: border-box; overflow-x: auto; flex-shrink: 0; scrollbar-width: none; }
  .so-tabs-bar::-webkit-scrollbar { display: none; }
  .so-tab-item { display: inline-flex; align-items: center; gap: 7px; padding: 7px 14px; border-radius: 8px; background: transparent; border: 1px solid transparent; cursor: pointer; transition: all 0.18s ease; white-space: nowrap; }
  .so-tab-item:hover { background: #f8fafc; border-color: #e2e8f0; }
  .so-tab-item.active { background: #eff6ff; border-color: #bfdbfe; }
  .so-tab-num { width: 22px; height: 22px; border-radius: 6px; background: #eff6ff; color: #3b82f6; border: 1px solid rgba(59,130,246,0.25); font-size: 11px; font-weight: 700; display: flex; align-items: center; justify-content: center; transition: all 0.18s; flex-shrink: 0; }
  .so-tab-item.active .so-tab-num { background: #2563eb; color: #ffffff; border-color: #2563eb; }
  .so-tab-label { font-size: 13px; font-weight: 600; color: #475569; }
  .so-tab-item.active .so-tab-label { color: #1d4ed8; font-weight: 700; }

  @media (max-width: 1024px) {
    .so-layout { flex-direction: column; padding: 20px; gap: 20px; align-items: stretch; }
    .so-main-column { width: 100%; flex: 1 1 auto; }
    .so-summary-column { flex: 1 1 auto; width: 100%; min-width: 0; position: static; height: auto; max-height: none; }
    .so-tabs-bar { padding: 10px 20px; }
  }
  @media (max-width: 767px) {
    .so-layout { padding: 14px; }
    .so-tabs-bar { padding: 8px 14px; }
    .so-fin-grand-val { font-size: 14px; }
  }
  
  /* Summary dark mode */
  html[data-theme="dark"] .so-page-body, [data-theme="dark"] .so-page-body { background: #0B1118; }
  html[data-theme="dark"] .so-tabs-bar, [data-theme="dark"] .so-tabs-bar { background: #111A24; border-color: #263445; }
  html[data-theme="dark"] .so-tab-item:hover, [data-theme="dark"] .so-tab-item:hover { background: #182330; border-color: #263445; }
  html[data-theme="dark"] .so-tab-item.active, [data-theme="dark"] .so-tab-item.active { background: rgba(0,168,120,0.12); border-color: #00A878; }
  html[data-theme="dark"] .so-tab-num, [data-theme="dark"] .so-tab-num { background: rgba(0,168,120,0.12); color: #34D399; border-color: rgba(0,168,120,0.3); }
  html[data-theme="dark"] .so-tab-item.active .so-tab-num, [data-theme="dark"] .so-tab-item.active .so-tab-num { background: #00A878; color: #fff; border-color: #00A878; }
  html[data-theme="dark"] .so-tab-label, [data-theme="dark"] .so-tab-label { color: #94A3B8; }
  html[data-theme="dark"] .so-tab-item.active .so-tab-label, [data-theme="dark"] .so-tab-item.active .so-tab-label { color: #34D399; }
  
  html[data-theme="dark"] .so-summary-card, [data-theme="dark"] .so-summary-card { background: #111A24; border-color: #263445; box-shadow: 0 1px 3px rgba(0,0,0,0.25); }
  html[data-theme="dark"] .so-summary-card-header, [data-theme="dark"] .so-summary-card-header { border-color: #1E293B; }
  html[data-theme="dark"] .so-summary-title, [data-theme="dark"] .so-summary-title { color: #CBD5E1; }
  html[data-theme="dark"] .so-summary-label, [data-theme="dark"] .so-summary-label { color: #64748B; }
  html[data-theme="dark"] .so-summary-val, [data-theme="dark"] .so-summary-val { color: #F1F5F9; }
  html[data-theme="dark"] .so-summary-val.bold, [data-theme="dark"] .so-summary-val.bold { color: #F8FAFC; }
  html[data-theme="dark"] .so-fin-row, [data-theme="dark"] .so-fin-row { border-color: #1E293B; }
  html[data-theme="dark"] .so-fin-label, [data-theme="dark"] .so-fin-label { color: #64748B; }
  html[data-theme="dark"] .so-fin-val, [data-theme="dark"] .so-fin-val { color: #F1F5F9; }
  html[data-theme="dark"] .so-fin-grand, [data-theme="dark"] .so-fin-grand { background: rgba(0,168,120,0.1); border-color: rgba(0,168,120,0.3); }
  html[data-theme="dark"] .so-fin-grand-label, [data-theme="dark"] .so-fin-grand-label { color: #34D399; }
  html[data-theme="dark"] .so-fin-grand-val, [data-theme="dark"] .so-fin-grand-val { color: #34D399; }
  html[data-theme="dark"] .so-status-badge.draft, [data-theme="dark"] .so-status-badge.draft { background: rgba(245,158,11,0.12); color: #FCD34D; border-color: rgba(245,158,11,0.3); }
  html[data-theme="dark"] .so-status-badge.submitted, [data-theme="dark"] .so-status-badge.submitted { background: rgba(34,197,94,0.12); color: #34D399; border-color: rgba(34,197,94,0.3); }
  html[data-theme="dark"] .so-status-badge.cancelled, [data-theme="dark"] .so-status-badge.cancelled { background: rgba(239,68,68,0.12); color: #F87171; border-color: rgba(239,68,68,0.3); }
  html[data-theme="dark"] .so-status-badge.default, [data-theme="dark"] .so-status-badge.default { background: #182330; color: #94A3B8; border-color: #263445; }
  html[data-theme="dark"] .so-layout, [data-theme="dark"] .so-layout { background: #0B1118; }

  /* ===== ACCORDION LIVE SUMMARY ===== */
  .ls-panel { background: var(--clp-card-bg); border: 1px solid var(--clp-border); border-radius: 14px; overflow-y: auto; max-height: calc(100vh - 170px); box-shadow: 0 4px 20px rgba(15, 23, 42, 0.04); scrollbar-width: none; -ms-overflow-style: none; }
  .ls-panel::-webkit-scrollbar { display: none; }
  .ls-panel-head { display: flex; align-items: center; justify-content: space-between; padding: 12px 14px; border-bottom: 1px solid var(--clp-border-subtle); }
  .ls-panel-title-wrap { display: flex; align-items: center; gap: 7px; }
  .ls-panel-icon { width: 24px; height: 24px; display: flex; align-items: center; justify-content: center; border-radius: 6px; flex-shrink: 0; }
  .ls-panel-heading { font-size: 11px; font-weight: 800; color: var(--clp-text-primary); text-transform: uppercase; letter-spacing: 0.06em; }
  .ls-panel-id { font-size: 11px; font-weight: 600; color: var(--clp-text-muted); letter-spacing: 0.02em; }

  .ls-section { border-bottom: 1px solid var(--clp-border-subtle); }
  .ls-section:last-child { border-bottom: none; }
  .ls-row { display: flex; align-items: center; justify-content: space-between; padding: 9px 12px; cursor: pointer; transition: background 0.15s ease; gap: 8px; user-select: none; }
  .ls-row:hover { background: var(--clp-card-hover); }
  .ls-row-left { display: flex; align-items: center; gap: 8px; min-width: 0; }
  .ls-row-icon { width: 22px; height: 22px; border-radius: 5px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
  .ls-row-label { font-size: 12px; font-weight: 700; color: var(--clp-text-primary); white-space: nowrap; }
  .ls-row-right { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }
  .ls-row-preview { font-size: 11.5px; font-weight: 600; color: var(--clp-text-secondary); white-space: nowrap; max-width: 100px; overflow: hidden; text-overflow: ellipsis; }
  .ls-chevron { width: 14px; height: 14px; color: var(--clp-text-muted); flex-shrink: 0; transition: transform 0.22s cubic-bezier(0.4,0,0.2,1); }
  .ls-chevron.open { transform: rotate(90deg); }

  .ls-body { overflow: hidden; max-height: 0; transition: max-height 0.28s cubic-bezier(0.4,0,0.2,1); }
  .ls-body.open { max-height: 600px; }
  .ls-body-inner { padding: 8px 12px 10px; border-top: 1px solid var(--clp-border-subtle); display: flex; flex-direction: column; gap: 7px; }
  .ls-kv { display: flex; justify-content: space-between; align-items: baseline; padding: 5px 0; border-bottom: 1px solid var(--clp-border-subtle); gap: 8px; }
  .ls-kv:last-child { border-bottom: none; }
  .ls-k { font-size: 11.5px; color: var(--clp-text-muted); font-weight: 500; white-space: nowrap; }
  .ls-v { font-size: 11.5px; font-weight: 600; color: var(--clp-text-primary); text-align: right; word-break: break-word; max-width: 150px; }
  .ls-grand-box { margin-top: 8px; padding: 8px 12px; background: var(--clp-card-hover); border-radius: 7px; border: 1px solid var(--clp-border-subtle); display: flex; justify-content: space-between; align-items: center; }
  .ls-grand-label { font-size: 10.5px; font-weight: 700; color: var(--clp-primary, #2563eb); text-transform: uppercase; letter-spacing: 0.05em; }
  .ls-grand-val { font-size: 14px; font-weight: 800; color: var(--clp-primary, #2563eb); }

  /* Record Actions in sidebar */
  .ls-record-wrap { background: var(--clp-card-bg); border: 1px solid var(--clp-border); border-radius: 12px; overflow: hidden; box-shadow: 0 1px 4px rgba(15,23,42,0.06); }
  .ls-record-head { display: flex; align-items: center; gap: 8px; padding: 13px 16px 11px; border-bottom: 1px solid var(--clp-border-subtle); }
  .ls-record-heading { font-size: 11px; font-weight: 800; color: var(--clp-text-primary); text-transform: uppercase; letter-spacing: 0.06em; }
  .ls-record-body { padding: 8px 0 4px; }
  
  /* Overrides for RecordSidebar inline styles */
  .ls-record-body > div { background: transparent !important; border: none !important; padding: 0 16px !important; }
  .ls-record-body > div > div { border-bottom-color: var(--clp-border-subtle) !important; }

  /* ===== METRIC STRIP ===== */
  .clp-metric-strip {
    padding: 10px 24px;
    background: var(--clp-card-bg);
    border-bottom: 1px solid var(--clp-border-subtle);
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 14px;
    box-sizing: border-box;
    width: 100%;
    flex-shrink: 0;
  }
  @media (min-width: 1600px) { .clp-metric-strip { padding: 10px 28px; gap: 16px; } }
  @media (max-width: 1599px) and (min-width: 1440px) { .clp-metric-strip { padding: 10px 20px; gap: 12px; } }
  @media (max-width: 1439px) and (min-width: 1280px) { .clp-metric-strip { padding: 8px 18px; gap: 10px; } }
  @media (max-width: 1279px) and (min-width: 1024px) {
    .clp-metric-strip { padding: 8px 16px; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
  }
  @media (max-width: 1023px) and (min-width: 768px) {
    .clp-metric-strip { padding: 8px 14px; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
  }
  @media (max-width: 767px) {
    .clp-metric-strip {
      padding: 8px 12px;
      display: flex !important;
      flex-direction: row !important;
      flex-wrap: nowrap !important;
      overflow-x: auto !important;
      scrollbar-width: none !important;
      gap: 8px !important;
    }
    .clp-metric-strip::-webkit-scrollbar { display: none !important; }
  }
  @media (max-width: 429px) {
    .clp-metric-strip {
      padding: 6px 8px !important;
      gap: 7px !important;
    }
  }

  .clp-metric-card {
    background: var(--clp-card-bg);
    border: 1px solid var(--clp-border);
    border-radius: 12px;
    padding: 10px 14px;
    display: flex;
    align-items: center;
    gap: 12px;
    box-shadow: 0 1px 3px rgba(0,0,0,0.04);
    min-width: 0;
    box-sizing: border-box;
    transition: all 0.15s ease;
  }
  .clp-metric-icon {
    width: 34px;
    height: 34px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .clp-metric-label {
    font-size: 10px;
    font-weight: 700;
    color: var(--clp-text-muted);
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }
  .clp-metric-value {
    font-size: 13px;
    font-weight: 700;
    color: var(--clp-text-primary);
  }

  @media (max-width: 1439px) {
    .clp-metric-card {
      padding: 8px 12px;
      gap: 10px;
    }
  }
  @media (max-width: 767px) {
    .clp-metric-card {
      flex: 0 0 auto !important;
      min-width: 140px !important;
      max-width: 185px !important;
      padding: 7px 10px !important;
      gap: 8px !important;
      border-radius: 9px !important;
    }
    .clp-metric-icon {
      width: 28px !important;
      height: 28px !important;
      border-radius: 6px !important;
    }
    .clp-metric-icon svg {
      width: 14px !important;
      height: 14px !important;
    }
    .clp-metric-label {
      font-size: 9px !important;
      letter-spacing: 0.3px !important;
    }
    .clp-metric-value {
      font-size: 12px !important;
    }
  }
  @media (max-width: 429px) {
    .clp-metric-card {
      min-width: 122px !important;
      max-width: 165px !important;
      padding: 5px 8px !important;
      gap: 6px !important;
      border-radius: 8px !important;
    }
  }
`;





  const [openSection, setOpenSection] = useState('financials');
  const toggleSection = (key) => setOpenSection(prev => prev === key ? null : key);

  const [openMainAccordion, setOpenMainAccordion] = useState({
    'General Details': true,
    'Items': true,
    'Taxes & Totals': true,
    'Discounts & Net Total': true,
    'Address': true,
    'Terms': true,
    'More Info': true
  });
  const toggleMainAccordion = (key) => setOpenMainAccordion(prev => ({ ...prev, [key]: !prev[key] }));

  const selectedCustomerObj = customers.find(c => String(c.customer_name || c.name || c.id).toLowerCase() === String(formData.customer || '').toLowerCase());
  const partyPhone = selectedCustomerObj?.mobile_no || selectedCustomerObj?.phone || selectedCustomerObj?.phone_no || selectedCustomerObj?.primary_contact_number || '';
  const partyEmail = selectedCustomerObj?.email_id || selectedCustomerObj?.email || '';


  return (
    <>
      <style>{css}</style>
      <div className="clp-page clp-page--detail">

        {/* TOP BAR (clp-header style) */}
        <header className="clp-header">
          <div className="clp-header-left">
            <button className="uiverse-back-btn" onClick={() => { sessionStorage.removeItem(`soDetailFormData_${id}`); sessionStorage.removeItem(`soDetailSalesTaxes_${id}`); navigate('/sales-orders'); }}>
              <div className="green-box">
                <svg viewBox="0 0 24 24" className="back-arrow-icon" xmlns="http://www.w3.org/2000/svg">
                  <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" />
                </svg>
              </div>
              <span className="btn-label">Go Back</span>
            </button>
            <div className="clp-title-row">
              <h1 className="clp-title">
                {getDoctypeAlias('Sales Order')} <span className="clp-lead-subtitle" style={{ fontSize: '12px', fontWeight: 400, color: 'var(--clp-text-muted)' }}>· {formData.series || `SO-${id}`}</span>
              </h1>
              <div className="clp-status-pill" style={{ borderRadius: "6px" }}>
                <div className="clp-status-dot" />
                {docStatus || "Draft"}
              </div>
            </div>
          </div>

          <div className="clp-header-actions">

            {isDraft && (!isSaved || isDirty) && (
              <PermissionGuard doctype="Sales Order" action="write">
                <button type="button" className="primary-btn-3d clp-save-btn-compact" onClick={handleSubmit}>
                  <div className="button-outer"><div className="button-inner"><span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}><polyline points="20 6 9 17 4 12" /></svg> Save</span></div></div>
                </button>
              </PermissionGuard>
            )}

            {isDraft && isSaved && !isDirty && (
              <PermissionGuard doctype="Sales Order" action="submit">
                <button type="button" className="clp-btn-action clp-btn-submit" onClick={handleSubmitDocument}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>
                  <span>Submit</span>
                </button>
              </PermissionGuard>
            )}

            {isSubmitted && (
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
                      onMouseDown={() => navigate(`/sales-invoices/new?sales_order_id=${formData.series || id}`, { state: { sourceData: { ...formData, items, sales_taxes, payment_schedule, addresses, sales_team: salesTeam } } })}
                    >
                      Sales Invoice
                    </div>
                    <div
                      style={{ padding: "10px 16px", cursor: "pointer", borderBottom: "1px solid var(--clp-border-subtle)", fontSize: "13px", color: "var(--clp-text-primary)" }}
                      onMouseEnter={(e) => { e.currentTarget.style.background = "var(--clp-card-subtle)"; }}
                      onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
                      onMouseDown={() => navigate(`/delivery-notes/new?sales_order_id=${formData.series || id}`, { state: { sourceData: { ...formData, items, sales_taxes, payment_schedule, addresses, sales_team: salesTeam } } })}
                    >
                      Delivery Note
                    </div>
                    <div
                      style={{ padding: "10px 16px", cursor: "pointer", fontSize: "13px", color: "var(--clp-text-primary)" }}
                      onMouseEnter={(e) => { e.currentTarget.style.background = "var(--clp-card-subtle)"; }}
                      onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
                      onMouseDown={() => navigate(`/payment-entries/new?sales_order_id=${formData.series || id}`, { state: { sourceData: { ...formData, items, sales_taxes, payment_schedule, addresses, sales_team: salesTeam } } })}
                    >
                      Payment Entry
                    </div>
                  </div>
                )}
              </div>
            )}

            {isSubmitted && (
              <PermissionGuard doctype="Sales Order" action="cancel">
                <button type="button" className="clp-btn-action clp-btn-cancel" onClick={handleCancelDocument}>
                  <span>Cancel</span>
                </button>
              </PermissionGuard>
            )}

            {isCancelled && (
              <PermissionGuard doctype="Sales Order" action="amend">
                <button type="button" className="clp-btn-action clp-btn-amend" onClick={handleAmendDocument}>
                  <span>Amend</span>
                </button>
              </PermissionGuard>
            )}

            {/* 3-Dots Action Menu */}
            <div style={{ position: 'relative' }} ref={moreMenuRef}>
              <button
                type="button"
                className="clp-btn-action"
                onClick={() => setIsMoreMenuOpen(!isMoreMenuOpen)}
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
                    onClick={() => { setIsMoreMenuOpen(false); navigate(`/print/Sales%20Order/${id}`); }}
                    style={{ padding: '8px 12px', fontSize: '13px', cursor: 'pointer', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--lp-dropdown-text, #1e293b)' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--lp-dropdown-hover, #f8fafc)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <Printer size={14} /> Print
                  </div>
                </div>
              )}
            </div>

          </div>
        </header>

        {/* 2. METRIC CARDS STRIP (5 Cards) */}
        <div className="clp-metric-strip">
          {/* Card 1: Sales Order ID */}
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
                <span>SALES ORDER ID</span>
                {isOrderIdCopied && (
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
                <span title={formData.series || `SO-${id}`} style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {formData.series || `SO-${id}`}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (formData.series || id) {
                      navigator.clipboard.writeText(formData.series || `SO-${id}`);
                      setIsOrderIdCopied(true);
                      setTimeout(() => setIsOrderIdCopied(false), 2000);
                    }
                  }}
                  title="Copy Sales Order ID"
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: isOrderIdCopied ? '#10b981' : 'var(--clp-text-muted)',
                    padding: '2px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: '4px',
                    flexShrink: 0,
                    transition: 'all 0.15s'
                  }}
                  onMouseEnter={e => !isOrderIdCopied && (e.currentTarget.style.color = 'var(--clp-primary, #2563eb)')}
                  onMouseLeave={e => !isOrderIdCopied && (e.currentTarget.style.color = 'var(--clp-text-muted)')}
                >
                  {isOrderIdCopied ? <Check size={13} color="#10b981" /> : <Copy size={13} />}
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
                {(formData.currency || companyCurrency || 'INR')} {(parseFloat(formData.grand_total) || 0).toFixed(2)}
              </div>
            </div>
          </div>

          {/* Card 3: Delivery Date */}
          <div className="clp-metric-card">
            <div className="clp-metric-icon" style={{
              width: '34px', height: '34px', borderRadius: '8px',
              background: 'rgba(37, 99, 235, 0.12)', color: 'var(--clp-primary, #2563eb)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
            }}>
              <Calendar size={17} />
            </div>
            <div style={{ minWidth: 0, overflow: 'hidden', flex: 1 }}>
              <div className="clp-metric-label">DELIVERY DATE</div>
              <div className="clp-metric-value" style={{ marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {formData.delivery_date || 'Not Set'}
              </div>
            </div>
          </div>

          {/* Card 4: Customer */}
          <div className="clp-metric-card">
            <div className="clp-metric-icon" style={{
              width: '34px', height: '34px', borderRadius: '8px',
              background: 'rgba(100, 116, 139, 0.12)', color: 'var(--clp-text-secondary, #64748b)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
            }}>
              <User size={17} />
            </div>
            <div style={{ minWidth: 0, overflow: 'hidden', flex: 1 }}>
              <div className="clp-metric-label">CUSTOMER</div>
              <div className="clp-metric-value" style={{ marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {formData.customer || '—'}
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
                {docStatus || 'Draft'} · {formData.order_type || 'Sales'}
              </div>
            </div>
          </div>
        </div>

        {/* PAGE BODY: workspace > container > layout > [form-column, summary-column] */}
        <div className="clp-workspace">
          <div className="clp-container">
            <div className="clp-main-content-layout">
              {/* LEFT: FORM COLUMN */}
              <div className="clp-form-column">
                {/* HORIZONTAL TABS */}
                <div className="clp-stepper-bar">
                  {navLinks.map((step, idx) => {
                    const isActive = activeSection === step.key;
                    return (
                      <div
                        key={step.key}
                        className={`clp-step-item ${isActive ? "active" : ""}`}
                        onClick={() => {
                          setActiveSection(step.key);
                          if (step.key === 'details') setOpenMainAccordion(prev => ({ ...prev, 'General Details': true }));
                          else if (step.key === 'Address & Contact') setOpenMainAccordion(prev => ({ ...prev, 'Address': true }));
                          else if (step.key === 'terms') setOpenMainAccordion(prev => ({ ...prev, 'Terms': true }));
                          else if (step.key === 'More Info') setOpenMainAccordion(prev => ({ ...prev, 'More Info': true }));
                        }}
                      >
                        <div className="clp-step-badge">
                          {step.badge || `0${idx + 1}`}
                        </div>
                        <div className="clp-step-info">
                          <span className="clp-step-title">{step.label}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <main className="so-main">
                  <form onSubmit={handleSubmit} id="sales-order-form">
                    <fieldset disabled={isReadOnly} style={{ border: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '16px' }}>
                      {/* DETAILS TAB */}
                      <div style={{ display: activeSection === "details" ? "flex" : "none", flexDirection: "column", gap: "16px" }}>
                        <>
                          {orderedDetailsSections.map((secMeta) => {
                            if (secMeta.isCustom) {
                              return renderCustomSectionTracked(secMeta.customData);
                            }

                            // 1. General Details
                            if (secMeta.key === 'general_details') {
                              return (
                                <div
                                  className={`clp-section-card ${!openMainAccordion['General Details'] ? 'is-collapsed' : ''}`}
                                  data-section="general_details"
                                  data-section-key="general_details"
                                  data-section-label="General Details"
                                  data-section-columns="2"
                                  style={{ order: getSectionOrder('general_details', 1), display: isSectionHidden('general_details') ? 'none' : undefined }}
                                >
                                  <div id="slot-section-general_details" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                  <div
                                    className="clp-section-header"
                                    style={{ cursor: 'pointer' }}
                                    onClick={() => toggleMainAccordion('General Details')}
                                  >
                                    <div className="clp-section-header-left">
                                      <div className="clp-section-number-badge">01</div>
                                      <div className="clp-section-title-wrap">
                                        <h3 className="clp-section-title">{getSectionProperty('general_details', { label: `${getDoctypeAlias('General')} Details` }).label}</h3>
                                        <p className="clp-section-desc">Basic sales order identity and classification</p>
                                      </div>
                                    </div>
                                    <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center' }}>
                                      {openMainAccordion['General Details'] ? <ChevronDown size={18} color="var(--clp-text-secondary)" /> : <ChevronRight size={18} color="var(--clp-text-secondary)" />}
                                    </div>
                                  </div>
                                  {openMainAccordion['General Details'] && (
                                    <div className="clp-section-body">
                                      <div className="clp-grid-2">
                                        <CustomFormField fieldname="customer" label="Customer" section="general_details" customization={salesOrderCustom} showLabel={false} required={true}>
                                          <div className="clp-form-group">
                                            <label className="clp-label">Customer <span className="clp-required-star">*</span></label>
                                            <ClickToCopy text={formData.customer} disabled={isReadOnly}>
                                              <SearchableSelect
                                                value={formData.customer}
                                                onChange={(val) => handleChange({ target: { name: "customer", value: val } })}
                                                options={customers.map(c => ({ value: c.customer_name || c.name || c.id, label: c.customer_name || c.name }))}
                                                placeholder="Select a customer..."
                                                isReadOnly={isReadOnly}
                                                onCreateNew={() => navigate("/create-customer")}
                                                createNewText="+ Create a new Customer"
                                              />
                                            </ClickToCopy>
                                          </div>
                                        </CustomFormField>

                                        <CustomFormField fieldname="current_date" label="Current Date" section="general_details" customization={salesOrderCustom} showLabel={false}>
                                          <div className="clp-form-group">
                                            <label className="clp-label">Current Date</label>
                                            <input className="clp-input" type="date" name="current_date" value={formData.current_date} onChange={handleChange} disabled={isReadOnly} />
                                          </div>
                                        </CustomFormField>

                                        <CustomFormField fieldname="delivery_date" label="Delivery Date" section="general_details" customization={salesOrderCustom} showLabel={false} required={true}>
                                          <div className="clp-form-group">
                                            <label className="clp-label">Delivery Date <span className="clp-required-star">*</span></label>
                                            <input className="clp-input" type="date" name="delivery_date" value={formData.delivery_date} onChange={handleChange} required disabled={isReadOnly} />
                                          </div>
                                        </CustomFormField>

                                        <CustomFormField fieldname="order_type" label="Order Type" section="general_details" customization={salesOrderCustom} showLabel={false}>
                                          <div className="clp-form-group">
                                            <label className="clp-label">Order Type</label>
                                            <SearchableSelect
                                              value={formData.order_type}
                                              onChange={(val) => handleChange({ target: { name: "order_type", value: val } })}
                                              options={[
                                                { value: "Sales", label: "Sales" },
                                                { value: "Maintenance", label: "Maintenance" }
                                              ]}
                                              placeholder="Select Type"
                                              isReadOnly={isReadOnly}
                                            />
                                          </div>
                                        </CustomFormField>

                                        <CustomFormField fieldname="series" label="Series" section="general_details" customization={salesOrderCustom} showLabel={false}>
                                          <div className="clp-form-group">
                                            <label className="clp-label">Series</label>
                                            <ClickToCopy text={formData.series} disabled={true}>
                                              <input
                                                type="text"
                                                className="clp-input"
                                                value={formData.series || ""}
                                                readOnly
                                                disabled
                                                style={{ backgroundColor: "var(--clp-bg-subtle, #f1f5f9)", cursor: "pointer" }}
                                                title="Click to copy Series"
                                              />
                                            </ClickToCopy>
                                          </div>
                                        </CustomFormField>

                                        <CustomFormField fieldname="project" label="Project" section="general_details" customization={salesOrderCustom} showLabel={false}>
                                          <div className="clp-form-group">
                                            <label className="clp-label">Project</label>
                                            <SearchableSelect
                                              value={formData.project}
                                              onChange={(val) => handleChange({ target: { name: "project", value: val } })}
                                              options={projects.map(p => ({ value: p.project_name || p.name || p.id, label: p.project_name || p.name }))}
                                              placeholder="Select Project..."
                                              isReadOnly={isReadOnly}
                                              onCreateNew={() => navigate("/create-project", { state: { returnTo: location.pathname } })}
                                              createNewText="+ Create a new Project"
                                            />
                                          </div>
                                        </CustomFormField>

                                        <CustomFormField fieldname="cost_center" label="Cost Center" section="general_details" customization={salesOrderCustom} showLabel={false}>
                                          <div className="clp-form-group">
                                            <label className="clp-label">Cost Center</label>
                                            <SearchableSelect
                                              value={formData.cost_center}
                                              onChange={(val) => handleChange({ target: { name: "cost_center", value: val } })}
                                              options={costCenters.map(c => ({ value: c.cost_center_name || c.costCenterName || c.id, label: c.cost_center_name || c.costCenterName || c.id }))}
                                              placeholder="Select Cost Center..."
                                              isReadOnly={isReadOnly}
                                              onCreateNew={() => navigate("/cost-centers/new", { state: { returnUrl: location.pathname } })}
                                              createNewText="+ Create a new Cost Center"
                                            />
                                          </div>
                                        </CustomFormField>

                                        {renderCustomFieldsForSection('general_details')}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              );
                            }

                            // 2. Items
                            if (secMeta.key === 'items_section') {
                              return (
                                <div
                                  className={`clp-section-card ${!openMainAccordion['Items'] ? 'is-collapsed' : ''}`}
                                  data-section="items_section"
                                  data-section-key="items_section"
                                  data-section-label="Items"
                                  data-section-columns="1"
                                  style={{ order: getSectionOrder('items_section', 2), display: isSectionHidden('items_section') ? 'none' : undefined }}
                                >
                                  <div id="slot-section-items_section" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                  <div
                                    className="clp-section-header"
                                    style={{ cursor: 'pointer' }}
                                    onClick={() => toggleMainAccordion('Items')}
                                  >
                                    <div className="clp-section-header-left">
                                      <div className="clp-section-number-badge">02</div>
                                      <div className="clp-section-title-wrap">
                                        <h3 className="clp-section-title">{getSectionProperty('items_section', { label: 'Items' }).label}</h3>
                                        <p className="clp-section-desc">Line items included in this sales order</p>
                                      </div>
                                    </div>
                                    <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center' }}>
                                      {openMainAccordion['Items'] ? <ChevronDown size={18} color="var(--clp-text-secondary)" /> : <ChevronRight size={18} color="var(--clp-text-secondary)" />}
                                    </div>
                                  </div>
                                  {openMainAccordion['Items'] && (
                                    <div className="clp-section-body">
                                      <CustomFormField fieldname="scan_barcode" label="Scan Barcode" section="items_section" customization={salesOrderCustom} showLabel={false}>
                                        <div className="clp-form-group" style={{ marginBottom: "16px", maxWidth: "400px" }}>
                                          <label className="clp-label">Scan Barcode</label>
                                          <div style={{ position: 'relative' }}>
                                            <input
                                              type="text"
                                              className="clp-input"
                                              name="scan_barcode"
                                              value={formData.scan_barcode || ""}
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

                                      <CustomFormField fieldname="items" label="Items Table" section="items_section" customization={salesOrderCustom} showLabel={false} required={true}>
                                        <ItemTable
                                          items={items}
                                          setItems={setItems}
                                          availableItems={availableItems}
                                          taxCategories={taxCategories}
                                          isReadOnly={isReadOnly}
                                          currency={formData.currency || companyCurrency}
                                          companyCurrency={formData.currency || companyCurrency}
                                        />
                                      </CustomFormField>

                                      {renderCustomFieldsForSection('items_section')}
                                    </div>
                                  )}
                                </div>
                              );
                            }

                            // 3. Taxes & Totals
                            if (secMeta.key === 'sales_taxes_charges') {
                              return (
                                <div
                                  className={`clp-section-card ${!openMainAccordion['Taxes & Totals'] ? 'is-collapsed' : ''}`}
                                  data-section="sales_taxes_charges"
                                  data-section-key="sales_taxes_charges"
                                  data-section-label="Taxes and Charges"
                                  data-section-columns="2"
                                  style={{ order: getSectionOrder('sales_taxes_charges', 3), display: isSectionHidden('sales_taxes_charges') ? 'none' : undefined }}
                                >
                                  <div id="slot-section-sales_taxes_charges" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                  <div
                                    className="clp-section-header"
                                    style={{ cursor: 'pointer' }}
                                    onClick={() => toggleMainAccordion('Taxes & Totals')}
                                  >
                                    <div className="clp-section-header-left">
                                      <div className="clp-section-number-badge">03</div>
                                      <div className="clp-section-title-wrap">
                                        <h3 className="clp-section-title">{getSectionProperty('sales_taxes_charges', { label: 'Taxes & Totals' }).label}</h3>
                                        <p className="clp-section-desc">Tax charges, discount structure and payment totals</p>
                                      </div>
                                    </div>
                                    <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center' }}>
                                      {openMainAccordion['Taxes & Totals'] ? <ChevronDown size={18} color="var(--clp-text-secondary)" /> : <ChevronRight size={18} color="var(--clp-text-secondary)" />}
                                    </div>
                                  </div>
                                  {openMainAccordion['Taxes & Totals'] && (
                                    <div className="clp-section-body">
                                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '16px', marginBottom: 20 }}>
                                        <div key="tax_category" className="clp-form-group">
                                          <label className="clp-label">
                                            {getFieldProperty('tax_category', { label: 'Tax Category' }).label}
                                            {isFieldRequired('tax_category') && <span className="clp-required-star">*</span>}
                                          </label>
                                          <SearchableSelect
                                            value={formData.tax_category || ''}
                                            onChange={(val) => handleChange({ target: { name: "tax_category", value: val } })}
                                            options={taxCategories.map(t => ({ value: t.title || t.name || t.tax_category_name || t.id, label: t.title || t.name || t.tax_category_name }))}
                                            placeholder="Select Tax Category..."
                                            isReadOnly={isReadOnly || isFieldReadOnly('tax_category')}
                                            onCreateNew={() => navigate("/tax-categories/create", { state: { fromSalesOrderDetail: true, salesOrderId: id } })}
                                            createNewText="+ Create a new Tax Category"
                                          />
                                        </div>
                                        <div key="sales_taxes_template" className="clp-form-group">
                                          <label className="clp-label">
                                            {getFieldProperty('sales_taxes_template', { label: 'Sales Taxes Template' }).label}
                                            {isFieldRequired('sales_taxes_template') && <span className="clp-required-star">*</span>}
                                          </label>
                                          <SearchableSelect
                                            value={formData.sales_taxes_template || ''}
                                            onChange={(val) => {
                                              handleChange({ target: { name: "sales_taxes_template", value: val } });
                                              if (typeof fetchAndApplyTaxTemplate === 'function') {
                                                fetchAndApplyTaxTemplate(val);
                                              }
                                            }}
                                            options={salesTaxesTemplates.map(t => ({ value: t.title || t.name || t.id, label: t.title || t.name }))}
                                            placeholder="Select Sales Taxes Template..."
                                            isReadOnly={isReadOnly || isFieldReadOnly('sales_taxes_template')}
                                            onCreateNew={() => navigate("/sales-taxes-templates/create", { state: { fromSalesOrderDetail: true, salesOrderId: id } })}
                                            createNewText="+ Create a new Sales Taxes Template"
                                          />
                                        </div>
                                      </div>
                                      <div style={{ marginBottom: 20 }}>
                                        <CustomFormField fieldname="sales_taxes" label="Sales Taxes and Charges Table" section="sales_taxes_charges" customization={salesOrderCustom} showLabel={false}>
                                          <SalesTaxTable
                                            taxes={sales_taxes}
                                            setTaxes={setSalesTaxes}
                                            accounts={accounts}
                                            isReadOnly={isReadOnly}
                                            onAddRow={handleAddTaxRow}
                                            onRemoveRow={handleRemoveTaxRow}
                                            onTableChange={handleTaxChange}
                                            subtotal={formData.subtotal || 0}
                                            totalQuantity={formData.total_quantity || 0}
                                            companyCurrency={companyCurrency || formData.currency || 'INR'}
                                          />
                                        </CustomFormField>
                                      </div>

                                      <div className="so-totals-grid-split">
                                        <CustomFormField fieldname="total_taxes" label="Total Taxes and Charges" section="sales_taxes_charges" customization={salesOrderCustom} showLabel={false}>
                                          <div className="so-totals-split-pair">
                                            <div className="so-totals-split-label">Total Taxes and Charges</div>
                                            <div className="so-totals-split-value">
                                              <input className="so-totals-field-input" value={`${(formData?.currency || companyCurrency || 'INR')} ${(parseFloat(formData.total_taxes) || 0).toFixed(2)}`} readOnly disabled={isReadOnly} />
                                            </div>
                                          </div>
                                        </CustomFormField>

                                        <CustomFormField fieldname="net_total" label="Net Total" section="sales_taxes_charges" customization={salesOrderCustom} showLabel={false}>
                                          <div className="so-totals-split-pair">
                                            <div className="so-totals-split-label">Net Total</div>
                                            <div className="so-totals-split-value">
                                              <input className="so-totals-field-input" value={`${(formData?.currency || companyCurrency || 'INR')} ${(parseFloat(formData.net_total) || 0).toFixed(2)}`} readOnly disabled={isReadOnly} />
                                            </div>
                                          </div>
                                        </CustomFormField>

                                        <CustomFormField fieldname="grand_total" label="Grand Total" section="sales_taxes_charges" customization={salesOrderCustom} showLabel={false}>
                                          <div className="so-totals-split-pair">
                                            <div className="so-totals-split-label">Grand Total</div>
                                            <div className="so-totals-split-value">
                                              <input className="so-totals-field-input bold" value={`${(formData?.currency || companyCurrency || 'INR')} ${(parseFloat(formData.grand_total) || 0).toFixed(2)}`} readOnly disabled={isReadOnly} />
                                            </div>
                                          </div>
                                        </CustomFormField>

                                        <CustomFormField fieldname="advance_paid" label="Advance Paid" section="sales_taxes_charges" customization={salesOrderCustom} showLabel={false}>
                                          <div className="so-totals-split-pair">
                                            <div className="so-totals-split-label">Advance Paid</div>
                                            <div className={`so-totals-split-value ${isReadOnly ? '' : 'editable'}`}>
                                              {isReadOnly ? (
                                                <input className="so-totals-field-input" value={`${(formData?.currency || companyCurrency || 'INR')} ${(parseFloat(formData.advance_paid) || 0).toFixed(2)}`} readOnly disabled />
                                              ) : (
                                                <>
                                                  <div className="so-totals-currency" style={{ position: "absolute", left: 12, right: "auto" }}>{(formData?.currency || companyCurrency || 'INR')}</div>
                                                  <input
                                                    type="number"
                                                    name="advance_paid"
                                                    className="so-totals-field-input"
                                                    style={{ paddingLeft: 52, paddingRight: 12, textAlign: 'right' }}
                                                    value={formData.advance_paid === 0 || formData.advance_paid === "0" ? "" : formData.advance_paid}
                                                    placeholder="0.00"
                                                    onFocus={(e) => e.target.select()}
                                                    onChange={handleChange}
                                                  />
                                                </>
                                              )}
                                            </div>
                                          </div>
                                        </CustomFormField>
                                      </div>

                                      {renderCustomFieldsForSection('sales_taxes_charges')}
                                    </div>
                                  )}
                                </div>
                              );
                            }

                            // 4. Discounts & Net Total
                            if (secMeta.key === 'discounts_net_total') {
                              return (
                                <div
                                  className={`clp-section-card ${!openMainAccordion['Discounts & Net Total'] ? 'is-collapsed' : ''}`}
                                  data-section="discounts_net_total"
                                  data-section-key="discounts_net_total"
                                  data-section-label="Discounts and Net Total"
                                  data-section-columns="2"
                                  style={{ marginTop: '16px', order: getSectionOrder('discounts_net_total', 4), display: isSectionHidden('discounts_net_total') ? 'none' : undefined }}
                                >
                                  <div id="slot-section-discounts_net_total" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                                  <div className="clp-section-header" onClick={() => toggleMainAccordion('Discounts & Net Total')} style={{ cursor: 'pointer' }}>
                                    <div className="clp-section-header-left">
                                      <div className="clp-section-number-badge">04</div>
                                      <div className="clp-section-title-wrap">
                                        <h3 className="clp-section-title">{getSectionProperty('discounts_net_total', { label: 'Discounts & Net Total' }).label}</h3>
                                        <p className="clp-section-desc">Apply overall discounts and see totals</p>
                                      </div>
                                    </div>
                                    <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center' }}>
                                      {openMainAccordion['Discounts & Net Total'] ? <ChevronDown size={18} color="var(--clp-text-secondary)" /> : <ChevronRight size={18} color="var(--clp-text-secondary)" />}
                                    </div>
                                  </div>
                                  {openMainAccordion['Discounts & Net Total'] && (
                                    <div className="clp-section-body">
                                      <div className="so-disc-card">
                                        <div className="so-disc-head">
                                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--clp-primary)" strokeWidth="2">
                                            <circle cx="12" cy="12" r="10" /><line x1="8" y1="12" x2="16" y2="12" />
                                          </svg>
                                          Additional Discount
                                        </div>
                                        <div className="clp-grid-2">
                                          <CustomFormField fieldname="additional_discount_on" label="Apply Additional Discount On" section="discounts_net_total" customization={salesOrderCustom} showLabel={false}>
                                            <div className="clp-form-group">
                                              <label className="clp-label" style={{ textTransform: "none" }}>Apply Additional Discount On</label>
                                              <select className="clp-select" value={formData.additional_discount_on} onChange={e => setFormData(prev => ({ ...prev, additional_discount_on: e.target.value }))} disabled={isReadOnly}>
                                                <option value="Net Total">Net Total</option>
                                                <option value="Grand Total">Grand Total</option>
                                              </select>
                                            </div>
                                          </CustomFormField>

                                          <CustomFormField fieldname="additional_discount_percent" label="Discount Percentage" section="discounts_net_total" customization={salesOrderCustom} showLabel={false}>
                                            <div className="clp-form-group">
                                              <label className="clp-label" style={{ textTransform: "none" }}>Discount Percentage</label>
                                              <input type="number" step="any" className="clp-input" value={formData.additional_discount_percent} onFocus={(e) => e.target.select()} onChange={e => handleDiscountPercentChange(e.target.value)} disabled={isReadOnly || !!formData.coupon_code} />
                                            </div>
                                          </CustomFormField>

                                          <CustomFormField fieldname="coupon_code" label="Coupon Code" section="discounts_net_total" customization={salesOrderCustom} showLabel={false}>
                                            <div className="clp-form-group">
                                              <label className="clp-label" style={{ textTransform: "none" }}>Coupon Code</label>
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

                                          <CustomFormField fieldname="additional_discount_amount" label="Discount Amount" section="discounts_net_total" customization={salesOrderCustom} showLabel={false}>
                                            <div className="clp-form-group">
                                              <label className="clp-label" style={{ textTransform: "none" }}>Discount Amount ({(formData?.currency || companyCurrency || 'INR')})</label>
                                              <input type="number" step="any" className="clp-input" style={{ textAlign: 'right' }} value={formData.additional_discount_amount} onFocus={(e) => e.target.select()} onChange={e => handleDiscountAmountChange(e.target.value)} disabled={isReadOnly || !!formData.coupon_code} />
                                            </div>
                                          </CustomFormField>

                                          {renderCustomFieldsForSection('discounts_net_total')}
                                        </div>
                                      </div>
                                    </div>
                                  )}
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
                        </>
                      </div>

                      {/* ADDRESS TAB */}
                      <div style={{ display: activeSection === "Address & Contact" ? "flex" : "none", flexDirection: "column", gap: "16px" }}>
                        <div
                          className={`clp-section-card ${!openMainAccordion['Address'] ? 'is-collapsed' : ''}`}
                          data-section="address"
                          data-section-key="address"
                          data-section-label="Address and Contact"
                          data-section-columns="1"
                          style={{ overflow: 'visible', order: getSectionOrder('address', 5), display: isSectionHidden('address') ? 'none' : undefined }}
                        >
                          <div id="slot-section-address" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                          <div
                            className="clp-section-header"
                            style={{ cursor: 'pointer' }}
                            onClick={() => toggleMainAccordion('Address')}
                          >
                            <div className="clp-section-header-left">
                              <div className="clp-section-number-badge">05</div>
                              <div className="clp-section-title-wrap">
                                <h3 className="clp-section-title">{getSectionProperty('address', { label: 'Address & Contact' }).label}</h3>
                                <p className="clp-section-desc">Office locations and address mappings</p>
                              </div>
                            </div>
                            <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center' }}>
                              {openMainAccordion['Address'] ? <ChevronDown size={18} color="var(--clp-text-secondary)" /> : <ChevronRight size={18} color="var(--clp-text-secondary)" />}
                            </div>
                          </div>
                          {openMainAccordion['Address'] && (
                            <div className="clp-section-body" style={{ overflow: 'visible', minHeight: '260px' }}>
                              <div className="section-title-wrapper" style={{ marginBottom: 20 }}>
                                <h3 className="clp-section-title" style={{ marginBottom: "16px" }}>Dynamic Mapped Office Locations</h3>
                              </div>
                              <CustomFormField fieldname="customer_address" label="Customer Address" section="address" customization={salesOrderCustom} showLabel={false}>
                                <GlobalAddressSection
                                  addresses={addresses}
                                  setAddresses={(updater) => {
                                    setAddresses(updater);
                                    setIsDirty(true);
                                  }}
                                />
                              </CustomFormField>
                              {renderCustomFieldsForSection('address')}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* TERMS TAB */}
                      <div style={{ display: activeSection === "terms" ? "flex" : "none", flexDirection: "column", gap: "16px" }}>
                        <div
                          className={`clp-section-card ${!openMainAccordion['Terms'] ? 'is-collapsed' : ''}`}
                          data-section="terms"
                          data-section-key="terms"
                          data-section-label="Terms and Conditions"
                          data-section-columns="1"
                          style={{ order: getSectionOrder('terms', 6), display: isSectionHidden('terms') ? 'none' : undefined }}
                        >
                          <div id="slot-section-terms" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                          <div
                            className="clp-section-header"
                            style={{ cursor: 'pointer' }}
                            onClick={() => toggleMainAccordion('Terms')}
                          >
                            <div className="clp-section-header-left">
                              <div className="clp-section-number-badge">06</div>
                              <div className="clp-section-title-wrap">
                                <h3 className="clp-section-title">{getSectionProperty('terms', { label: 'Terms' }).label}</h3>
                                <p className="clp-section-desc">Payment terms template, schedule and conditions</p>
                              </div>
                            </div>
                            <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center' }}>
                              {openMainAccordion['Terms'] ? <ChevronDown size={18} color="var(--clp-text-secondary)" /> : <ChevronRight size={18} color="var(--clp-text-secondary)" />}
                            </div>
                          </div>
                          {openMainAccordion['Terms'] && (
                            <div className="clp-section-body">
                              <div style={{ marginBottom: 28 }}>
                                <p style={{ fontFamily: "'Sora', sans-serif", fontSize: 14, fontWeight: 700, color: "#1e293b", marginBottom: 16 }}>Payment Terms</p>
                                <CustomFormField fieldname="payment_terms" label="Payment Terms Template" section="terms" customization={salesOrderCustom} showLabel={false}>
                                  <div className="clp-form-group" style={{ maxWidth: 380, marginBottom: 20 }}>
                                    <label className="clp-label">
                                      Payment Terms Template
                                    </label>
                                    <SearchableSelect
                                      value={formData.payment_terms}
                                      onChange={(val) => {
                                        handleChange({ target: { name: "payment_terms", value: val } });
                                      }}
                                      options={paymentTermTemplates.map((item) => ({
                                        value: item.template_name || item.name || item.id,
                                        label: item.template_name || item.name
                                      }))}
                                      placeholder="Select Template..."
                                      isReadOnly={isReadOnly}
                                      onCreateNew={() => navigate("/create-payment-terms-template")}
                                      createNewText="+ Create a new Template"
                                    />
                                  </div>
                                </CustomFormField>

                                <CustomFormField fieldname="payment_schedule" label="Payment Schedule Table" section="terms" customization={salesOrderCustom} showLabel={false}>
                                  <PaymentScheduleTable
                                    payment_schedule={payment_schedule}
                                    setPaymentSchedule={setPaymentSchedule}
                                    paymentTermsList={paymentTermsList}
                                    baseDate={formData.current_date}
                                    isReadOnly={isReadOnly}
                                  />
                                </CustomFormField>
                              </div>
                              <hr className="so-divider" />
                              <div className="custom-terms-wrapper">
                                <CustomFormField fieldname="tc_name" label="Terms & Conditions" section="terms" customization={salesOrderCustom} showLabel={false}>
                                  <TermsandCondition
                                    tcName={formData.tc_name}
                                    onTcNameChange={(val) => handleChange({ target: { name: 'tc_name', value: val } })}
                                    tcDetails={tcDetails}
                                    onTcDetailsChange={setTcDetails}
                                    termsList={termsList}
                                    isReadOnly={isReadOnly}
                                  />
                                </CustomFormField>
                              </div>

                              {renderCustomFieldsForSection('terms')}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* MORE INFO TAB */}
                      <div style={{ display: activeSection === "More Info" ? "flex" : "none", flexDirection: "column", gap: "16px" }}>
                        <div
                          className={`clp-section-card ${!openMainAccordion['More Info'] ? 'is-collapsed' : ''}`}
                          data-section="sales_team"
                          data-section-key="sales_team"
                          data-section-label="Sales Team"
                          data-section-columns="1"
                          style={{ order: getSectionOrder('sales_team', 7), display: isSectionHidden('sales_team') ? 'none' : undefined }}
                        >
                          <div id="slot-section-sales_team" className="section-dynamic-slot" style={{ display: 'contents' }}></div>
                          <div
                            className="clp-section-header"
                            style={{ cursor: 'pointer' }}
                            onClick={() => toggleMainAccordion('More Info')}
                          >
                            <div className="clp-section-header-left">
                              <div className="clp-section-number-badge">07</div>
                              <div className="clp-section-title-wrap">
                                <h3 className="clp-section-title">{getSectionProperty('sales_team', { label: 'More Info' }).label}</h3>
                                <p className="clp-section-desc">Sales team assignments and details</p>
                              </div>
                            </div>
                            <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center' }}>
                              {openMainAccordion['More Info'] ? <ChevronDown size={18} color="var(--clp-text-secondary)" /> : <ChevronRight size={18} color="var(--clp-text-secondary)" />}
                            </div>
                          </div>
                          {openMainAccordion['More Info'] && (
                            <div className="clp-section-body">
                              <div>
                                <h3 className="clp-section-title" style={{ marginBottom: "16px" }}>Sales Team</h3>
                                <CustomFormField fieldname="sales_team" label="Sales Team Table" section="sales_team" customization={salesOrderCustom} showLabel={false}>
                                  <SalesPersonTable
                                    salesTeam={salesTeam}
                                    setSalesTeam={setSalesTeam}
                                    isReadOnly={isReadOnly}
                                    prefix="so"
                                    netTotal={formData.net_total || 0}
                                  />
                                </CustomFormField>
                              </div>
                              {renderCustomFieldsForSection('sales_team')}
                            </div>
                          )}
                        </div>
                      </div>

                      {navLinks
                        .filter((tab) => !BASE_NAV_LINKS.some((b) => b.id === tab.key))
                        .map((customTab) => (
                          <div key={customTab.key} style={{ display: activeSection === customTab.key ? "flex" : "none", flexDirection: "column", gap: "16px" }}>
                            {getCustomSections()
                              .filter((sec) => doesSectionBelongToTab ? doesSectionBelongToTab(sec, customTab.key, { defaultTabId: "details" }) : false)
                              .map(renderCustomSectionTracked)}
                          </div>
                        ))}

                      {/* Hidden file input for Attachments */}
                      <input
                        type="file"
                        id="so-attachment-upload"
                        style={{ display: 'none' }}
                        multiple
                        onChange={handlePendingFileUpload}
                        disabled={isReadOnly}
                      />

                    </fieldset>
                  </form>

                  <ConnectionsSection
                    connections={[
                      {
                        key: "sales_invoice",
                        label: "Sales Invoice",
                        count: salesInvoiceCount,
                        unitSingular: "invoice",
                        unitPlural: "invoices",
                        color: "#2563eb",
                        bgColor: "#eff6ff",
                        icon: <Receipt size={18} />,
                        onClick: () => navigate(`/sales-invoices?sales_order_id=${encodeURIComponent(formData.series || id)}&sales_order_pk=${encodeURIComponent(id)}`),
                        onCreate: isSubmitted ? () => navigate(`/sales-invoices/new?sales_order_id=${formData.series || id}`, {
                          state: {
                            sourceData: { ...formData, items, sales_taxes, payment_schedule, addresses, sales_team: salesTeam, isFromSalesOrder: true },
                            returnTo: `/sales-orders/${id}`
                          }
                        }) : undefined,
                        createTitle: "Create Sales Invoice",
                        viewTitle: "View linked Sales Invoices"
                      },
                      {
                        key: "delivery_note",
                        label: "Delivery Note",
                        count: deliveryNoteCount,
                        unitSingular: "delivery",
                        unitPlural: "deliveries",
                        color: "#059669",
                        bgColor: "#ecfdf5",
                        icon: <Truck size={18} />,
                        onClick: () => navigate(`/delivery-notes?sales_order_id=${encodeURIComponent(formData.series || id)}&sales_order_pk=${encodeURIComponent(id)}`),
                        onCreate: isSubmitted ? () => navigate(`/delivery-notes/new?sales_order_id=${formData.series || id}`, {
                          state: {
                            sourceData: { ...formData, items, sales_taxes, payment_schedule, addresses, sales_team: salesTeam, isFromSalesOrder: true },
                            returnTo: `/sales-orders/${id}`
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
                        color: "#7c3aed",
                        bgColor: "#f5f3ff",
                        icon: <CreditCard size={18} />,
                        onClick: () => navigate(`/payment-entries?sales_order_id=${encodeURIComponent(formData.series || id)}&sales_order_pk=${encodeURIComponent(id)}`),
                        onCreate: isSubmitted ? () => navigate(`/payment-entries/new?sales_order_id=${encodeURIComponent(formData.series || id)}`, {
                          state: {
                            sourceData: { ...formData, items, sales_taxes, payment_schedule, addresses, sales_team: salesTeam, isFromSalesOrder: true, sales_order_id: formData.series || id, sales_order_pk: id },
                            returnTo: `/sales-orders/${id}`
                          }
                        }) : undefined,
                        createTitle: "Create Payment Entry",
                        viewTitle: "View linked Payment Entries"
                      }
                    ]}
                  />
                </main>
              </div>
              {/* RIGHT: LIVE SUMMARY ACCORDION */}
              <aside className="so-summary-column">
                <div className="clp-live-summary-sidebar">
                  {/* Header */}
                  <div className="clp-summary-header">
                    <div className="clp-summary-header-left">
                      <Sparkles size={16} className="clp-summary-sparkle-icon" style={{ color: 'var(--clp-primary)' }} />
                      <span>Live Summary</span>
                    </div>
                    <span className="clp-summary-doctype-badge" style={{ borderRadius: "6px" }}>Sales Order</span>
                  </div>

                  {/* 4 Action Buttons: Call, Email, Edit, Delete */}
                  <div className="clp-summary-actions-grid">
                    <a
                      href={partyPhone ? `tel:${partyPhone}` : undefined}
                      className="clp-summary-action-btn"
                      title={partyPhone ? `Call: ${partyPhone}` : "No phone number configured"}
                      style={{ pointerEvents: partyPhone ? "auto" : "none", opacity: partyPhone ? 1 : 0.45 }}
                      onClick={(e) => !partyPhone && e.preventDefault()}
                    >
                      <span className="clp-summary-action-icon call">
                        <Phone size={15} />
                      </span>
                      <span className="clp-summary-action-label">Call</span>
                    </a>
                    <button
                      type="button"
                      className="clp-summary-action-btn"
                      title={partyEmail ? `Email: ${partyEmail}` : "No email address configured"}
                      style={{ opacity: partyEmail ? 1 : 0.45 }}
                      onClick={() => {
                        if (partyEmail) {
                          window.location.href = `mailto:${partyEmail}`;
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
                    <PermissionGuard doctype="Sales Order" action="write">
                      <button
                        type="button"
                        className="clp-summary-action-btn"
                        title="Edit Sales Order Details"
                        onClick={() => setActiveSection("details")}
                      >
                        <span className="clp-summary-action-icon edit">
                          <Edit3 size={15} />
                        </span>
                        <span className="clp-summary-action-label">Edit</span>
                      </button>
                    </PermissionGuard>
                    <PermissionGuard doctype="Sales Order" action="delete">
                      <button
                        type="button"
                        className="clp-summary-action-btn"
                        title={docStatus === "Draft" ? "Delete Sales Order" : "Only draft sales orders can be deleted"}
                        style={{ pointerEvents: docStatus === "Draft" ? "auto" : "none", opacity: docStatus === "Draft" ? 1 : 0.45 }}
                        onClick={() => { }}
                      >
                        <span className="clp-summary-action-icon delete">
                          <Trash2 size={15} />
                        </span>
                        <span className="clp-summary-action-label">Delete</span>
                      </button>
                    </PermissionGuard>
                  </div>

                  {/* Identity Header */}
                  <div className="clp-summary-identity-header" style={{ padding: '12px 14px 10px', display: 'flex', alignItems: 'center', gap: '11px', borderBottom: '1px solid var(--clp-border-subtle)', background: 'var(--clp-card-bg)' }}>
                    <div style={{ position: 'relative', flexShrink: 0 }}>
                      <div className="clp-summary-avatar" style={{ width: '38px', height: '38px', borderRadius: '50%', background: 'rgba(0, 168, 120, 0.15)', color: '#00A878', fontWeight: 700, fontSize: '13.5px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        {((formData.customer || formData.series || `SO-${id}`).trim().replace(/^[^a-zA-Z0-9]+/, '')[0] || 'S').toUpperCase()}
                      </div>
                    </div>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <h3 className="clp-summary-identity-name" style={{ margin: 0, fontSize: '13.5px', fontWeight: 700, color: 'var(--clp-text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {formData.customer || formData.series || `SO-${id}`}
                      </h3>
                      <span className="clp-summary-identity-sub" style={{ fontSize: '11px', color: 'var(--clp-text-secondary)', display: 'block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {formData.series || `SO-${id}`} • Customer ({formData.order_type || 'Sales'})
                      </span>
                    </div>
                  </div>

                  {/* Accordion Sections List */}
                  <div className="clp-summary-accordion-list">

                    {/* 1. Financial & Totals */}
                    <div className={`clp-summary-section-box ${openSection === 'financials' ? "is-active-step" : ""}`}>
                      <div className="clp-summary-section-header" onClick={() => toggleSection('financials')}>
                        <div className="clp-summary-section-title-wrap">
                          {openSection === 'financials' ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 13, height: 13, color: 'var(--clp-primary)' }}><line x1="12" y1="1" x2="12" y2="23" /><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>
                          <span>Financial &amp; Totals</span>
                        </div>
                        <span className="clp-summary-count-badge has-filled" style={{ width: 'auto', padding: '0 6px', borderRadius: '4px', fontSize: '10.5px' }}>
                          {formData.currency || companyCurrency || 'INR'}
                        </span>
                      </div>
                      {openSection === 'financials' && (
                        <div className="clp-summary-section-body">
                          <div className="clp-summary-field-row">
                            <span className="clp-summary-field-label">Net Total</span>
                            <span className="clp-summary-field-val">{(formData.currency || companyCurrency || 'INR')} {(parseFloat(formData.net_total) || 0).toFixed(2)}</span>
                          </div>
                          <div className="clp-summary-field-row">
                            <span className="clp-summary-field-label">Total Taxes</span>
                            <span className="clp-summary-field-val">{(formData.currency || companyCurrency || 'INR')} {(parseFloat(formData.total_taxes) || 0).toFixed(2)}</span>
                          </div>
                          <div className="clp-summary-field-row">
                            <span className="clp-summary-field-label">Advance Paid</span>
                            <span className="clp-summary-field-val">{(formData.currency || companyCurrency || 'INR')} {(parseFloat(formData.advance_paid) || 0).toFixed(2)}</span>
                          </div>
                          <div className="clp-summary-field-row" style={{ borderTop: '1px solid var(--clp-border-subtle)', paddingTop: '6px', marginTop: '2px' }}>
                            <span className="clp-summary-field-label" style={{ fontWeight: 700, color: 'var(--clp-text-primary)' }}>Grand Total</span>
                            <span className="clp-summary-field-val" style={{ color: 'var(--clp-primary)', fontWeight: 800, fontSize: '13px' }}>{(formData.currency || companyCurrency || 'INR')} {(parseFloat(formData.grand_total) || 0).toFixed(2)}</span>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* 2. Customer & Order Details */}
                    <div className={`clp-summary-section-box ${openSection === 'customer' ? "is-active-step" : ""}`}>
                      <div className="clp-summary-section-header" onClick={() => toggleSection('customer')}>
                        <div className="clp-summary-section-title-wrap">
                          {openSection === 'customer' ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 13, height: 13, color: 'var(--clp-primary)' }}><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>
                          <span>Customer &amp; Order</span>
                        </div>
                        <span className="clp-summary-count-badge has-filled" style={{ width: 'auto', padding: '0 6px', borderRadius: '4px', fontSize: '10px' }}>
                          {String(docStatus || 'Draft')}
                        </span>
                      </div>
                      {openSection === 'customer' && (
                        <div className="clp-summary-section-body">
                          <div className="clp-summary-field-row">
                            <span className="clp-summary-field-label">Customer</span>
                            <span className="clp-summary-field-val">{formData.customer || '—'}</span>
                          </div>
                          <div className="clp-summary-field-row">
                            <span className="clp-summary-field-label">Status</span>
                            <span className="clp-summary-field-val">{String(docStatus || 'Draft')}</span>
                          </div>
                          <div className="clp-summary-field-row">
                            <span className="clp-summary-field-label">Order Type</span>
                            <span className="clp-summary-field-val">{formData.order_type || '—'}</span>
                          </div>
                          <div className="clp-summary-field-row">
                            <span className="clp-summary-field-label">Delivery Date</span>
                            <span className="clp-summary-field-val">{formData.delivery_date || '—'}</span>
                          </div>
                          <div className="clp-summary-field-row">
                            <span className="clp-summary-field-label">Current Date</span>
                            <span className="clp-summary-field-val">{formData.current_date || '—'}</span>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* 3. Items & Pricing */}
                    <div className={`clp-summary-section-box ${openSection === 'items' ? "is-active-step" : ""}`}>
                      {(() => {
                        const itemCount = items.filter(i => i.item_code || i.item_name).length;
                        return (
                          <>
                            <div className="clp-summary-section-header" onClick={() => toggleSection('items')}>
                              <div className="clp-summary-section-title-wrap">
                                {openSection === 'items' ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 13, height: 13, color: 'var(--clp-primary)' }}><rect x="2" y="3" width="20" height="14" rx="2" /><line x1="8" y1="21" x2="16" y2="21" /><line x1="12" y1="17" x2="12" y2="21" /></svg>
                                <span>Items &amp; Pricing</span>
                              </div>
                              <span className="clp-summary-count-badge has-filled" style={{ width: 'auto', padding: '0 6px', borderRadius: '4px', fontSize: '10px' }}>
                                {itemCount} item{itemCount !== 1 ? 's' : ''}
                              </span>
                            </div>
                            {openSection === 'items' && (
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
                                  <span className="clp-summary-field-label">Subtotal</span>
                                  <span className="clp-summary-field-val">{(formData.currency || companyCurrency || 'INR')} {(formData.subtotal || 0).toFixed(2)}</span>
                                </div>
                                {formData.additional_discount_percent > 0 && (
                                  <div className="clp-summary-field-row">
                                    <span className="clp-summary-field-label">Discount</span>
                                    <span className="clp-summary-field-val">{formData.additional_discount_percent}%</span>
                                  </div>
                                )}
                              </div>
                            )}
                          </>
                        );
                      })()}
                    </div>

                    {/* 4. Addresses & Terms */}
                    <div className={`clp-summary-section-box ${openSection === 'addresses' ? "is-active-step" : ""}`}>
                      {(() => {
                        const addrCount = addresses ? addresses.length : 0;
                        return (
                          <>
                            <div className="clp-summary-section-header" onClick={() => toggleSection('addresses')}>
                              <div className="clp-summary-section-title-wrap">
                                {openSection === 'addresses' ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 13, height: 13, color: 'var(--clp-primary)' }}><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>
                                <span>Addresses &amp; Terms</span>
                              </div>
                              <span className="clp-summary-count-badge has-filled" style={{ width: 'auto', padding: '0 6px', borderRadius: '4px', fontSize: '10px' }}>
                                {addrCount} addr
                              </span>
                            </div>
                            {openSection === 'addresses' && (
                              <div className="clp-summary-section-body">
                                <div className="clp-summary-field-row">
                                  <span className="clp-summary-field-label">Address Count</span>
                                  <span className="clp-summary-field-val">{addrCount}</span>
                                </div>
                                <div className="clp-summary-field-row">
                                  <span className="clp-summary-field-label">Payment Terms</span>
                                  <span className="clp-summary-field-val">{formData.payment_terms || '—'}</span>
                                </div>
                                <div className="clp-summary-field-row">
                                  <span className="clp-summary-field-label">TC Template</span>
                                  <span className="clp-summary-field-val">{formData.tc_name || '—'}</span>
                                </div>
                                {payment_schedule && payment_schedule.length > 0 && (
                                  <div className="clp-summary-field-row">
                                    <span className="clp-summary-field-label">Schedule Items</span>
                                    <span className="clp-summary-field-val">{payment_schedule.length}</span>
                                  </div>
                                )}
                              </div>
                            )}
                          </>
                        );
                      })()}
                    </div>

                    {/* 5. More Information */}
                    <div className={`clp-summary-section-box ${openSection === 'more' ? "is-active-step" : ""}`}>
                      <div className="clp-summary-section-header" onClick={() => toggleSection('more')}>
                        <div className="clp-summary-section-title-wrap">
                          {openSection === 'more' ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 13, height: 13, color: 'var(--clp-primary)' }}><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
                          <span>More Information</span>
                        </div>
                        <span className="clp-summary-count-badge has-filled" style={{ width: 'auto', padding: '0 6px', borderRadius: '4px', fontSize: '10px' }}>
                          {formData.currency || companyCurrency || 'INR'}
                        </span>
                      </div>
                      {openSection === 'more' && (
                        <div className="clp-summary-section-body">
                          <div className="clp-summary-field-row">
                            <span className="clp-summary-field-label">Currency</span>
                            <span className="clp-summary-field-val">{formData.currency || companyCurrency || 'INR'}</span>
                          </div>
                          <div className="clp-summary-field-row">
                            <span className="clp-summary-field-label">Project</span>
                            <span className="clp-summary-field-val">{formData.project || '—'}</span>
                          </div>
                          <div className="clp-summary-field-row">
                            <span className="clp-summary-field-label">Cost Center</span>
                            <span className="clp-summary-field-val">{formData.cost_center || '—'}</span>
                          </div>
                          <div className="clp-summary-field-row">
                            <span className="clp-summary-field-label">Exchange Rate</span>
                            <span className="clp-summary-field-val">{formData.exchange_rate || '1'}</span>
                          </div>
                          {formData.amended_from && (
                            <div className="clp-summary-field-row">
                              <span className="clp-summary-field-label">Amended From</span>
                              <span className="clp-summary-field-val">{formData.amended_from}</span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Record Sidebar utilities (Assigned To, Tags, Share, Attachments) */}
                    <div style={{ marginTop: '6px' }}>
                      <RecordSidebar
                        doctype="sales-orders"
                        docId={id}
                        assignedTo={assignedTo || ""}
                        onAssignedTo={(email) => setAssignedTo(email)}
                        ownerOptions={ownerOptions}
                        tags={Array.isArray(tags) ? tags.join(", ") : ""}
                        onTagsChange={(newTags) => {
                          setTags(newTags.split(",").map(t => t.trim()).filter(Boolean));
                        }}
                      />
                    </div>
                  </div>
                </div>
              </aside>
            </div>
          </div>
        </div>
      </div>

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

      {showCustomizeModal && (
        <CustomizeFormModal
          isOpen={showCustomizeModal}
          onClose={() => setShowCustomizeModal(false)}
          doctype="Sales Order"
          defaultSections={discoveredSections}
          discoveredSections={discoveredSections}
          onSave={() => {
            if (salesOrderCustom && typeof salesOrderCustom.refresh === 'function') {
              salesOrderCustom.refresh();
            } else if (salesOrderCustom && typeof salesOrderCustom.fetchMetadata === 'function') {
              salesOrderCustom.fetchMetadata();
            }
          }}
        />
      )}
    </>
  );

};

export default DetailsSalesOrder;