import React, { useState, useEffect, useCallback, createContext, useContext } from "react";
import { useNavigate } from "react-router-dom";
import WarehouseModal from '../warehouse/WarehouseModal';
import { API_BASE_URL } from '../../config';
import { ChevronDown, AlignLeft, AlignCenter, AlignRight } from "lucide-react";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import DynamicCustomField from "../common/DynamicCustomField";
import ToggleSwitch from "../common/ToggleSwitch";
import "../../styles/clp-theme.css";

const ModalContext = createContext({ openSections: {}, toggleSection: () => { } });

// Standard CSS classes implemented as static styles outside component to avoid remounting
const styles = {
  overlay: { position: "fixed", inset: 0, backgroundColor: "rgba(15, 23, 42, 0.5)", zIndex: 1050, display: "flex", justifyContent: "center" },
  modal: { width: "100%", maxWidth: "900px", height: "100vh", backgroundColor: "#f3f4f6", display: "flex", flexDirection: "column", overflow: "hidden", fontFamily: "'Inter', 'DM Sans', sans-serif" },
  header: { padding: "12px 20px", backgroundColor: "#ffffff", borderBottom: "1px solid #e5e7eb", display: "flex", justifyContent: "space-between", alignItems: "center" },
  headerTitle: { fontSize: "16px", fontWeight: "600", color: "#1f2937", margin: 0 },
  headerActions: { display: "flex", gap: "8px", alignItems: "center" },
  btnGroup: { display: "flex", backgroundColor: "#ffffff", border: "1px solid #d1d5db", borderRadius: "6px", overflow: "hidden" },
  btnIcon: { backgroundColor: "#fee2e2", color: "#dc2626", border: "none", padding: "6px 12px", borderRight: "1px solid #d1d5db", cursor: "pointer", display: "flex", alignItems: "center" },
  btnSecondary: { backgroundColor: "transparent", color: "#374151", border: "none", borderRight: "1px solid #d1d5db", padding: "6px 12px", fontSize: "12px", cursor: "pointer", fontWeight: "500" },
  body: { flex: 1, overflowY: "auto", padding: "20px", backgroundColor: "#ffffff", margin: "0 auto", width: "100%", maxWidth: "860px", borderLeft: "1px solid #e5e7eb", borderRight: "1px solid #e5e7eb", boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)" },
  formGroup: { marginBottom: "16px" },
  label: { display: "block", fontSize: "12px", color: "#4b5563", marginBottom: "4px", fontWeight: "500" },
  labelStar: { color: "#ef4444" },
  input: { width: "100%", height: "32px", padding: "4px 10px", border: "1px solid #d1d5db", borderRadius: "6px", fontSize: "13px", color: "#1f2937", backgroundColor: "#ffffff", outline: "none", transition: "border-color 0.2s" },
  inputDisabled: { backgroundColor: "#f9fafb", color: "#9ca3af" },
  textarea: { width: "100%", minHeight: "80px", padding: "8px 10px", border: "1px solid #d1d5db", borderRadius: "6px", fontSize: "13px", outline: "none", resize: "vertical" },
  checkboxWrap: { display: "flex", alignItems: "center", gap: "8px", marginTop: "8px" },
  checkbox: { width: "14px", height: "14px", borderRadius: "4px", border: "1px solid #d1d5db" },
  checkboxLabel: { fontSize: "12px", color: "#4b5563" },
  grid2: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" },
  grid3: { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "16px" },
  sectionHeader: { display: "flex", alignItems: "center", cursor: "pointer", marginTop: "24px", marginBottom: "12px" },
  sectionTitle: { fontSize: "14px", fontWeight: "600", color: "#1f2937", margin: 0 },
  caret: { marginLeft: "8px", fontSize: "10px", color: "#6b7280", transform: "rotate(180deg)" },
  divider: { height: "1px", backgroundColor: "#e5e7eb", margin: "24px 0" },
  richTextToolbar: { border: "1px solid #d1d5db", borderBottom: "none", borderRadius: "6px 6px 0 0", padding: "6px", backgroundColor: "#f9fafb", display: "flex", gap: "12px", fontSize: "12px", color: "#4b5563" },
  imageBox: { width: "80px", height: "80px", backgroundColor: "#f3f4f6", border: "1px solid #e5e7eb", borderRadius: "6px", display: "flex", alignItems: "center", justifyContent: "center", color: "#9ca3af" },
  footer: { padding: "12px 20px", backgroundColor: "#f9fafb", borderTop: "1px solid #e5e7eb", display: "flex", justifyContent: "space-between", alignItems: "center" }
};

// Section defined outside component prevents unmounting/remounting on parent state updates
const Section = ({ title, id, children }) => {
  const { openSections, toggleSection, isSectionHidden } = useContext(ModalContext);
  if (isSectionHidden && isSectionHidden(id)) return null;
  const isOpen = openSections ? openSections[id] : true;
  return (
    <div>
      <div style={styles.sectionHeader} onClick={() => toggleSection && toggleSection(id)}>
        <h5 style={styles.sectionTitle}>{title}</h5>
        <span style={{ ...styles.caret, transform: isOpen ? "rotate(180deg)" : "rotate(90deg)" }}>✕</span>
      </div>
      {isOpen && <div>{children}</div>}
      <div style={styles.divider} />
    </div>
  );
};

const ItemTableModal = ({ isOpen, onClose, rowData, rowIndex, onSave, parentDocType = "Quotation" }) => {
  const navigate = useNavigate();
  const [availableItems, setAvailableItems] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [costCenters, setCostCenters] = useState([]);
  const [projects, setProjects] = useState([]);
  const [uoms, setUoms] = useState([]);
  const [isWarehouseModalOpen, setIsWarehouseModalOpen] = useState(false);
  const [isGeneratingSerials, setIsGeneratingSerials] = useState(false);

  // Dynamic customization layout & custom fields for this item table
  const itemDocTypeName = `${parentDocType} Item`;
  const {
    getFieldProperty,
    isSectionHidden,
    getSectionCustomFields,
    validateForm,
    savedLayout,
    customFields
  } = useDocTypeCustomization(itemDocTypeName);

  useEffect(() => {
    if (isOpen) {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      fetch(`${API_BASE_URL}/items/?limit=1000`, {
        method: "GET",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` }
      })
        .then(res => res.ok ? res.json() : [])
        .then(data => {
          if (Array.isArray(data)) setAvailableItems(data);
          else if (data && Array.isArray(data.data)) setAvailableItems(data.data);
          else setAvailableItems([]);
        })
        .catch(err => console.error("Error fetching items:", err));

      fetch(`${API_BASE_URL}/warehouses`, {
        method: "GET",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` }
      })
        .then(res => res.ok ? res.json() : [])
        .then(data => {
          if (Array.isArray(data)) setWarehouses(data);
          else if (data && Array.isArray(data.data)) setWarehouses(data.data);
          else setWarehouses([]);
        })
        .catch(err => console.error("Error fetching warehouses:", err));

      fetch(`${API_BASE_URL}/cost_centers`, {
        method: "GET",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` }
      })
        .then(res => res.ok ? res.json() : [])
        .then(data => {
          if (Array.isArray(data)) setCostCenters(data);
          else if (data && Array.isArray(data.data)) setCostCenters(data.data);
          else setCostCenters([]);
        })
        .catch(err => console.error("Error fetching cost centers:", err));

      fetch(`${API_BASE_URL}/projects`, {
        method: "GET",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` }
      })
        .then(res => res.ok ? res.json() : [])
        .then(data => {
          if (Array.isArray(data)) setProjects(data);
          else if (data && Array.isArray(data.data)) setProjects(data.data);
          else setProjects([]);
        })
        .catch(err => console.error("Error fetching projects:", err));

      fetch(`${API_BASE_URL}/uom?limit=500`, {
        method: "GET",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` }
      })
        .then(res => res.ok ? res.json() : [])
        .then(data => {
          if (Array.isArray(data)) setUoms(data);
          else if (data && Array.isArray(data.data)) setUoms(data.data);
          else setUoms([]);
        })
        .catch(err => console.error("Error fetching uoms:", err));
    }
  }, [isOpen]);

  // Comprehensive state covering all fields from the screenshot
  const [formData, setFormData] = useState({
    item_code: "", delivery_date: "", ensure_delivery_serial_no: false, item_name: "", additional_notes: "",
    description: "", hsn_sac: "",
    quantity: 0.000, uom: "", stock_uom: "", uom_conversion_factor: 0, qty_as_per_stock_uom: 0,
    price_list_rate: 0.00,
    distributed_discount_amount: 0.00, rate: 0.00, rate_of_stock_uom: 0.00, amount: 0.00,
    is_free_item: false, grant_commission: false, item_tax_template: "", minimum_price: "0.00", maximum_price: "0.00",
    billed_amt: 0.00, valuation_rate: 0.00, cross_profit: 0.00,
    supplier_delivers_to_customer: false, supplier: "",
    weight_per_unit: 0.000, weight_uom: "", total_weight: 0,
    warehouse: "", delivery_warehouse: "", against_blanket_order: false,
    qty_warehouse: 0, qty_company: 0,
    bom_no: "",
    projected_qty: 0, work_order_qty: 0, ordered_qty: 0, delivered_qty: 0, production_plan_qty: 0, picked_qty: 0,
    shopping_cart_notes: "", page_break: false,
    material_request: "", material_request_item: "",
    cost_center: "Main - KT", project: "",
    batch_no: "", serial_no: "", manufacturing_date: "", expiry_date: "", auto_generate_serials: false,
    has_serial_no: false, has_batch_no: false, has_expiry_date: false
  });

  // State to manage which accordion sections are open
  const [openSections, setOpenSections] = useState({
    description: true, image: true, qty_rate: true, price_list: true,
    discount_margin: true, drop_ship: true, weight: true, warehouse: true,
    available_qty: true, manufacturing: true, serial_batch: true, planning: true,
    shopping_cart: true, inter_transfer: true, accounting: true
  });

  useEffect(() => {
    if (isOpen && rowData) {
      const wh = rowData.warehouse || rowData.delivery_warehouse || "";
      setFormData(prev => ({
        ...prev,
        ...rowData,
        warehouse: wh,
        delivery_warehouse: wh,
        quantity: rowData.qty !== undefined ? rowData.qty : (rowData.quantity !== undefined ? rowData.quantity : prev.quantity),
        has_serial_no: rowData.has_serial_no !== undefined ? Boolean(rowData.has_serial_no) : prev.has_serial_no,
        has_batch_no: rowData.has_batch_no !== undefined ? Boolean(rowData.has_batch_no) : prev.has_batch_no,
        has_expiry_date: rowData.has_expiry_date !== undefined ? Boolean(rowData.has_expiry_date) : prev.has_expiry_date,
        minimum_price: rowData.minimum_price !== undefined && rowData.minimum_price !== "" && rowData.minimum_price !== null ? Number(rowData.minimum_price).toFixed(2) : "0.00",
        maximum_price: rowData.maximum_price !== undefined && rowData.maximum_price !== "" && rowData.maximum_price !== null ? Number(rowData.maximum_price).toFixed(2) : "0.00",
      }));
    }
  }, [isOpen, rowData]);

  // Automatically sync tracking flags if item matched from available items
  useEffect(() => {
    if (formData.item_code && availableItems.length > 0) {
      const match = availableItems.find(
        i => (i.item_code || i.name || i.id || '').toString() === (formData.item_code || '').toString()
      );
      if (match) {
        setFormData(prev => ({
          ...prev,
          has_serial_no: prev.has_serial_no || Boolean(match.has_serial_no),
          has_batch_no: prev.has_batch_no || Boolean(match.has_batch_no),
          has_expiry_date: prev.has_expiry_date || Boolean(match.has_expiry_date),
        }));
      }
    }
  }, [formData.item_code, availableItems]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const finalVal = type === "checkbox" ? checked : value;
    if (name === "delivery_warehouse" || name === "warehouse") {
      setFormData(prev => ({
        ...prev,
        warehouse: finalVal,
        delivery_warehouse: finalVal
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: finalVal
      }));
    }
  };

  const handleNumericFocus = (e) => {
    const { name, value } = e.target;
    if (value !== "" && Number(value) === 0) {
      setFormData(prev => ({ ...prev, [name]: "" }));
    }
  };

  const DECIMAL_FIELDS = new Set(["minimum_price", "maximum_price"]);

  const handleNumericBlur = (e) => {
    const { name, value } = e.target;
    if (value === "" || value === null || value === undefined) {
      setFormData(prev => ({ ...prev, [name]: DECIMAL_FIELDS.has(name) ? "0.00" : 0 }));
    } else if (DECIMAL_FIELDS.has(name) && !Number.isNaN(Number(value))) {
      setFormData(prev => ({ ...prev, [name]: Number(value).toFixed(2) }));
    }
  };

  const toggleSection = useCallback((section) => {
    setOpenSections(prev => ({ ...prev, [section]: !prev[section] }));
  }, []);

  const handleAutoGenerateSerials = async () => {
    if (!formData.item_code) {
      alert("Please select an Item Code first");
      return;
    }
    const qty = Math.floor(Math.abs(parseFloat(formData.quantity || formData.qty || 0)));
    if (qty <= 0) {
      alert("Please enter a valid Quantity greater than 0");
      return;
    }
    setIsGeneratingSerials(true);
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/purchase-receipts/generate-serials?item_code=${encodeURIComponent(formData.item_code)}&qty=${qty}`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        let message = "Failed to generate serials";
        if (typeof err.detail === "string") {
          message = err.detail;
        } else if (Array.isArray(err.detail)) {
          message = err.detail.map(d => `${d.loc ? d.loc.slice(1).join('.') + ': ' : ''}${d.msg}`).join("; ");
        } else if (err.detail && typeof err.detail === "object") {
          message = JSON.stringify(err.detail);
        } else if (err.message) {
          message = err.message;
        }
        throw new Error(message);
      }
      const data = await res.json();
      setFormData(prev => ({
        ...prev,
        serial_no: data.formatted || (data.serial_nos || []).join("\n")
      }));
    } catch (err) {
      alert("Error generating serials: " + err.message);
    } finally {
      setIsGeneratingSerials(false);
    }
  };

  if (!isOpen) return null;



  const selectedItemObj = availableItems.find(
    i => (i.item_code || i.name || i.id || '').toString() === (formData.item_code || '').toString()
  );
  const isSerialTracked = Boolean(formData.has_serial_no || selectedItemObj?.has_serial_no || (formData.serial_no && String(formData.serial_no).trim()));
  const isBatchTracked = Boolean(formData.has_batch_no || selectedItemObj?.has_batch_no || (formData.batch_no && String(formData.batch_no).trim()));
  const isExpiryTracked = Boolean(formData.has_expiry_date || selectedItemObj?.has_expiry_date || formData.expiry_date || isBatchTracked);
  const showTrackingSection = true;

  const enteredSerialsCount = (formData.serial_no || '').split('\n').map(s => s.trim()).filter(Boolean).length;
  const targetQty = Math.floor(Math.abs(parseFloat(formData.quantity || formData.qty || 0)));
  const serialCountMismatch = isSerialTracked && enteredSerialsCount > 0 && enteredSerialsCount !== targetQty;

  return (
    <ModalContext.Provider value={{ openSections, toggleSection, isSectionHidden, getFieldProperty }}>
      <div style={styles.overlay} onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
        <div style={styles.modal}>

          {/* Header Options matching the ERP layout */}
          <div style={styles.header}>
            <h4 style={styles.headerTitle}>Editing Row #{rowIndex !== undefined ? rowIndex + 1 : 1}</h4>
            <div style={styles.headerActions}>

              {/* Save/Close standard CRM action button */}
              <button onClick={onClose} style={{ marginLeft: "12px", padding: "6px 12px", borderRadius: "50%", backgroundColor: "#0284c7", color: "white", border: "none", cursor: "pointer", width: "32px", height: "32px", display: "flex", alignItems: "center", justifyContent: "center" }}>✕</button>
            </div>
          </div>

          <div style={styles.body}>

            {/* Top Primary Fields */}
            <div style={styles.grid2}>
              {!getFieldProperty("item_code").hidden && (
                <div style={styles.formGroup}>
                  <label style={styles.label}>
                    {getFieldProperty("item_code").label || "Item Code"} {getFieldProperty("item_code", { required: true }).required && <span style={styles.labelStar}>*</span>}
                  </label>
                  <select
                    name="item_code"
                    value={formData.item_code}
                    disabled={getFieldProperty("item_code").read_only}
                    onChange={e => {
                      const val = e.target.value;
                      if (val === "CREATE_NEW") {
                        navigate("/create-item");
                      } else {
                        handleChange(e);
                        const selectedItem = availableItems.find(i => (i.item_code || i.name || i.id).toString() === val);
                        if (selectedItem) {
                          const newFields = {
                            item_name: selectedItem.item_name || selectedItem.name || "",
                            uom: selectedItem.sales_uom_name || selectedItem.sales_uom_id || selectedItem.stock_uom_name || selectedItem.stock_uom_id || selectedItem.uom || "",
                            valuation_rate: selectedItem.valuation_rate || 0.00,
                            rate: selectedItem.standard_selling_rate || selectedItem.standard_rate || selectedItem.selling_price || selectedItem.rate || selectedItem.price_list_rate || 0.00,
                            price_list_rate: selectedItem.standard_selling_rate || selectedItem.standard_rate || selectedItem.selling_price || selectedItem.price_list_rate || 0.00,
                            stock_uom: selectedItem.stock_uom_name || selectedItem.stock_uom_id || selectedItem.stock_uom || "",
                            description: selectedItem.description || "",
                            has_serial_no: Boolean(selectedItem.has_serial_no),
                            has_batch_no: Boolean(selectedItem.has_batch_no),
                            has_expiry_date: Boolean(selectedItem.has_expiry_date)
                          };

                          setFormData(prev => ({
                            ...prev,
                            item_code: val,
                            ...newFields,
                            amount: (prev.quantity || 0) * (newFields.rate || 0)
                          }));
                        }
                      }
                    }}
                    style={{ ...styles.input, ...(getFieldProperty("item_code").read_only ? styles.inputDisabled : {}) }}
                  >
                    <option value="" disabled>Select Item</option>
                    {availableItems.map((opt, oIdx) => (
                      <option key={opt.id || oIdx} value={opt.item_code || opt.name || opt.id}>
                        {opt.item_code || opt.name}
                      </option>
                    ))}
                    <option value="CREATE_NEW" style={{ fontWeight: "bold", color: "#099268" }}>+ Create a new Item</option>
                  </select>
                </div>
              )}
              {!getFieldProperty("delivery_date").hidden && (
                <div style={styles.formGroup}>
                  <label style={styles.label}>
                    {getFieldProperty("delivery_date").label || "Delivery Date"} {getFieldProperty("delivery_date", { required: true }).required && <span style={styles.labelStar}>*</span>}
                  </label>
                  <input
                    type="date"
                    name="delivery_date"
                    value={formData.delivery_date}
                    onChange={handleChange}
                    onClick={(e) => e.target.showPicker && e.target.showPicker()}
                    style={{ ...styles.input, ...(getFieldProperty("delivery_date").read_only ? styles.inputDisabled : {}) }}
                    disabled={getFieldProperty("delivery_date").read_only}
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>
              )}
            </div>

            <div style={styles.grid2}>
              <div style={styles.formGroup}>
                {!getFieldProperty("ensure_delivery_serial_no").hidden && (
                  <div style={styles.checkboxWrap}>
                    <ToggleSwitch
                      id="item_modal_ensure_delivery_serial_no"
                      name="ensure_delivery_serial_no"
                      checked={formData.ensure_delivery_serial_no}
                      onChange={handleChange}
                      disabled={getFieldProperty("ensure_delivery_serial_no").read_only}
                      label={getFieldProperty("ensure_delivery_serial_no").label || "Ensure Delivery Based on Produced Serial No"}
                      labelStyle={styles.checkboxLabel}
                    />
                  </div>
                )}
                {!getFieldProperty("additional_notes").hidden && (
                  <div style={{ marginTop: "16px" }}>
                    <label style={styles.label}>{getFieldProperty("additional_notes").label || "Additional Notes"}</label>
                    <textarea
                      name="additional_notes"
                      value={formData.additional_notes}
                      onChange={handleChange}
                      style={{ ...styles.textarea, ...(getFieldProperty("additional_notes").read_only ? styles.inputDisabled : {}) }}
                      disabled={getFieldProperty("additional_notes").read_only}
                    />
                  </div>
                )}
              </div>
              {!getFieldProperty("item_name").hidden && (
                <div style={styles.formGroup}>
                  <label style={styles.label}>
                    {getFieldProperty("item_name").label || "Item Name"} {getFieldProperty("item_name", { required: true }).required && <span style={styles.labelStar}>*</span>}
                  </label>
                  <input
                    type="text"
                    name="item_name"
                    value={formData.item_name}
                    onChange={handleChange}
                    style={{ ...styles.input, ...(getFieldProperty("item_name").read_only ? styles.inputDisabled : {}) }}
                    disabled={getFieldProperty("item_name").read_only}
                  />
                </div>
              )}
            </div>

            {/* Render any user-defined custom fields added to item_details */}
            {getSectionCustomFields("item_details").length > 0 && (
              <div style={{ ...styles.grid2, marginTop: "12px" }}>
                {getSectionCustomFields("item_details").map(cf => (
                  <div key={cf.fieldname} style={styles.formGroup}>
                    <DynamicCustomField
                      field={cf}
                      value={formData[cf.fieldname]}
                      onChange={(val) => setFormData(prev => ({ ...prev, [cf.fieldname]: val }))}
                    />
                  </div>
                ))}
              </div>
            )}

            <div style={styles.divider} />

            {/* Description Section */}
            <Section title="Description" id="description">
              {!getFieldProperty("description").hidden && (
                <div>
                  <label style={styles.label}>{getFieldProperty("description").label || "Description"}</label>
                  <div style={styles.richTextToolbar}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>Normal <ChevronDown size={14} /></span> | <span><b>B</b> <i>I</i> <u>U</u> <s>S</s></span> | <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}><AlignLeft size={14} /><AlignCenter size={14} /><AlignRight size={14} /></span> | <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>Table <ChevronDown size={14} /></span>
                  </div>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    disabled={getFieldProperty("description").read_only}
                    style={{ ...styles.textarea, borderRadius: "0 0 6px 6px", minHeight: "120px", ...(getFieldProperty("description").read_only ? styles.inputDisabled : {}) }}
                  />
                </div>
              )}
              {!getFieldProperty("hsn_sac").hidden && (
                <div style={{ marginTop: "16px", maxWidth: "50%" }}>
                  <label style={styles.label}>{getFieldProperty("hsn_sac").label || "HSN/SAC"}</label>
                  <input
                    type="text"
                    name="hsn_sac"
                    value={formData.hsn_sac}
                    onChange={handleChange}
                    disabled={getFieldProperty("hsn_sac").read_only}
                    style={{ ...styles.input, ...(getFieldProperty("hsn_sac").read_only ? styles.inputDisabled : {}) }}
                  />
                </div>
              )}
              {getSectionCustomFields("description").length > 0 && (
                <div style={{ ...styles.grid2, marginTop: "12px" }}>
                  {getSectionCustomFields("description").map(cf => (
                    <div key={cf.fieldname} style={styles.formGroup}>
                      <DynamicCustomField
                        field={cf}
                        value={formData[cf.fieldname]}
                        onChange={(val) => setFormData(prev => ({ ...prev, [cf.fieldname]: val }))}
                      />
                    </div>
                  ))}
                </div>
              )}
            </Section>

            {/* Image Section */}
            <Section title="Image" id="image">
              <div style={styles.imageBox}>⚠️</div>
              {getSectionCustomFields("image").length > 0 && (
                <div style={{ ...styles.grid2, marginTop: "12px" }}>
                  {getSectionCustomFields("image").map(cf => (
                    <div key={cf.fieldname} style={styles.formGroup}>
                      <DynamicCustomField
                        field={cf}
                        value={formData[cf.fieldname]}
                        onChange={(val) => setFormData(prev => ({ ...prev, [cf.fieldname]: val }))}
                      />
                    </div>
                  ))}
                </div>
              )}
            </Section>

            {/* Quantity and Rate */}
            <Section title="Quantity and Rate" id="qty_rate">
              <div style={styles.grid2}>
                {!getFieldProperty("quantity").hidden && (
                  <div style={styles.formGroup}>
                    <label style={styles.label}>
                      {getFieldProperty("quantity").label || "Quantity"} {getFieldProperty("quantity", { required: true }).required && <span style={styles.labelStar}>*</span>}
                    </label>
                    <input
                      type="number"
                      name="quantity"
                      value={formData.quantity}
                      onChange={handleChange}
                      onFocus={handleNumericFocus}
                      onBlur={handleNumericBlur}
                      disabled={getFieldProperty("quantity").read_only}
                      style={{ ...styles.input, ...(getFieldProperty("quantity").read_only ? styles.inputDisabled : {}) }}
                    />
                  </div>
                )}
                {!getFieldProperty("uom").hidden && (
                  <div style={styles.formGroup}>
                    <label style={styles.label}>
                      {getFieldProperty("uom").label || "UOM"} {getFieldProperty("uom", { required: true }).required && <span style={styles.labelStar}>*</span>}
                    </label>
                    <select
                      name="uom"
                      value={formData.uom || ""}
                      onChange={handleChange}
                      disabled={getFieldProperty("uom").read_only}
                      style={{ ...styles.input, ...(getFieldProperty("uom").read_only ? styles.inputDisabled : {}) }}
                    >
                      <option value="">Select UOM</option>
                      {formData.uom && !uoms.some(u => (u.uom_name || u.name || u.id) === formData.uom) && (
                        <option value={formData.uom}>{formData.uom}</option>
                      )}
                      {uoms.map((u, idx) => (
                        <option key={u.id || idx} value={u.uom_name || u.name || u.id}>{u.uom_name || u.name || u.id}</option>
                      ))}
                    </select>
                  </div>
                )}
                {!getFieldProperty("stock_uom").hidden && (
                  <div style={styles.formGroup}>
                    <label style={styles.label}>{getFieldProperty("stock_uom").label || "Stock UOM"}</label>
                    <select
                      name="stock_uom"
                      value={formData.stock_uom || ""}
                      onChange={handleChange}
                      disabled={getFieldProperty("stock_uom").read_only}
                      style={{ ...styles.input, ...(getFieldProperty("stock_uom").read_only ? styles.inputDisabled : {}) }}
                    >
                      <option value="">Select Stock UOM</option>
                      {formData.stock_uom && !uoms.some(u => (u.uom_name || u.name || u.id) === formData.stock_uom) && (
                        <option value={formData.stock_uom}>{formData.stock_uom}</option>
                      )}
                      {uoms.map((u, idx) => (
                        <option key={u.id || idx} value={u.uom_name || u.name || u.id}>{u.uom_name || u.name || u.id}</option>
                      ))}
                    </select>
                  </div>
                )}
                {!getFieldProperty("uom_conversion_factor").hidden && (
                  <div style={styles.formGroup}>
                    <label style={styles.label}>
                      {getFieldProperty("uom_conversion_factor").label || "UOM Conversion Factor"} {getFieldProperty("uom_conversion_factor", { required: true }).required && <span style={styles.labelStar}>*</span>}
                    </label>
                    <input
                      type="number"
                      name="uom_conversion_factor"
                      value={formData.uom_conversion_factor}
                      onChange={handleChange}
                      onFocus={handleNumericFocus}
                      onBlur={handleNumericBlur}
                      disabled={getFieldProperty("uom_conversion_factor").read_only}
                      style={{ ...styles.input, ...(getFieldProperty("uom_conversion_factor").read_only ? styles.inputDisabled : {}) }}
                    />
                  </div>
                )}
                <div></div>
                {!getFieldProperty("qty_as_per_stock_uom").hidden && (
                  <div style={styles.formGroup}>
                    <label style={styles.label}>{getFieldProperty("qty_as_per_stock_uom").label || "Qty as per Stock UOM"}</label>
                    <input type="number" name="qty_as_per_stock_uom" value={formData.qty_as_per_stock_uom} onChange={handleChange} style={{ ...styles.input, ...styles.inputDisabled }} readOnly />
                  </div>
                )}
              </div>
              {getSectionCustomFields("qty_rate").length > 0 && (
                <div style={{ ...styles.grid2, marginTop: "12px" }}>
                  {getSectionCustomFields("qty_rate").map(cf => (
                    <div key={cf.fieldname} style={styles.formGroup}>
                      <DynamicCustomField
                        field={cf}
                        value={formData[cf.fieldname]}
                        onChange={(val) => setFormData(prev => ({ ...prev, [cf.fieldname]: val }))}
                      />
                    </div>
                  ))}
                </div>
              )}
            </Section>

            {/* Price List Rate */}
            <Section title="Price List Rate (AED)" id="price_list">
              {!getFieldProperty("price_list_rate").hidden && (
                <div style={{ maxWidth: "50%" }}>
                  <label style={styles.label}>{getFieldProperty("price_list_rate").label || "Price List Rate"}</label>
                  <input
                    type="number"
                    name="price_list_rate"
                    value={formData.price_list_rate}
                    onChange={handleChange}
                    onFocus={handleNumericFocus}
                    onBlur={handleNumericBlur}
                    disabled={getFieldProperty("price_list_rate").read_only}
                    style={{ ...styles.input, ...(getFieldProperty("price_list_rate").read_only ? styles.inputDisabled : {}) }}
                  />
                </div>
              )}
              {getSectionCustomFields("price_list").length > 0 && (
                <div style={{ ...styles.grid2, marginTop: "12px" }}>
                  {getSectionCustomFields("price_list").map(cf => (
                    <div key={cf.fieldname} style={styles.formGroup}>
                      <DynamicCustomField
                        field={cf}
                        value={formData[cf.fieldname]}
                        onChange={(val) => setFormData(prev => ({ ...prev, [cf.fieldname]: val }))}
                      />
                    </div>
                  ))}
                </div>
              )}
            </Section>

            {/* Discount and Margin */}
            <Section title="Discount and Margin" id="discount_margin">
              <div style={styles.grid2}>
                <div></div>
                {!getFieldProperty("distributed_discount_amount").hidden && (
                  <div style={styles.formGroup}>
                    <label style={styles.label}>{getFieldProperty("distributed_discount_amount").label || "Distributed Discount Amount"}</label>
                    <input
                      type="number"
                      name="distributed_discount_amount"
                      value={formData.distributed_discount_amount}
                      onChange={handleChange}
                      onFocus={handleNumericFocus}
                      onBlur={handleNumericBlur}
                      disabled={getFieldProperty("distributed_discount_amount").read_only}
                      style={{ ...styles.input, ...(getFieldProperty("distributed_discount_amount").read_only ? styles.inputDisabled : {}) }}
                    />
                  </div>
                )}
                {!getFieldProperty("rate").hidden && (
                  <div style={styles.formGroup}>
                    <label style={styles.label}>
                      {getFieldProperty("rate").label || "Rate"} {getFieldProperty("rate", { required: true }).required && <span style={styles.labelStar}>*</span>}
                    </label>
                    <input
                      type="number"
                      name="rate"
                      value={formData.rate}
                      onChange={handleChange}
                      onFocus={handleNumericFocus}
                      onBlur={handleNumericBlur}
                      disabled={getFieldProperty("rate").read_only}
                      style={{ ...styles.input, ...(getFieldProperty("rate").read_only ? styles.inputDisabled : {}) }}
                    />
                  </div>
                )}
                {!getFieldProperty("rate_of_stock_uom").hidden && (
                  <div style={styles.formGroup}>
                    <label style={styles.label}>{getFieldProperty("rate_of_stock_uom").label || "Rate of Stock UOM"}</label>
                    <input type="number" name="rate_of_stock_uom" value={formData.rate_of_stock_uom} onChange={handleChange} style={{ ...styles.input, ...styles.inputDisabled }} readOnly />
                  </div>
                )}
                {!getFieldProperty("amount").hidden && (
                  <div style={styles.formGroup}>
                    <label style={styles.label}>{getFieldProperty("amount").label || "Amount"}</label>
                    <input type="text" name="amount" value={Number(formData.amount || 0).toFixed(2)} style={{ ...styles.input, ...styles.inputDisabled, textAlign: "right" }} readOnly />
                  </div>
                )}
                <div style={styles.formGroup}>
                  {!getFieldProperty("is_free_item").hidden && (
                    <div style={styles.checkboxWrap}>
                      <ToggleSwitch
                        id="item_modal_is_free_item"
                        name="is_free_item"
                        checked={formData.is_free_item}
                        onChange={handleChange}
                        disabled={getFieldProperty("is_free_item").read_only}
                        label={getFieldProperty("is_free_item").label || "Is Free Item"}
                        labelStyle={styles.checkboxLabel}
                      />
                    </div>
                  )}
                  {!getFieldProperty("grant_commission").hidden && (
                    <div style={styles.checkboxWrap}>
                      <ToggleSwitch
                        id="item_modal_grant_commission"
                        name="grant_commission"
                        checked={formData.grant_commission}
                        onChange={handleChange}
                        disabled={getFieldProperty("grant_commission").read_only}
                        label={getFieldProperty("grant_commission").label || "Grant Commission"}
                        labelStyle={styles.checkboxLabel}
                      />
                    </div>
                  )}
                </div>
                {!getFieldProperty("item_tax_template").hidden && (
                  <div style={styles.formGroup}>
                    <label style={styles.label}>
                      {getFieldProperty("item_tax_template").label || "Item Tax Template"} {getFieldProperty("item_tax_template").required && <span style={styles.labelStar}>*</span>}
                    </label>
                    <input
                      type="text"
                      name="item_tax_template"
                      value={formData.item_tax_template}
                      onChange={handleChange}
                      disabled={getFieldProperty("item_tax_template").read_only}
                      style={{ ...styles.input, ...(getFieldProperty("item_tax_template").read_only ? styles.inputDisabled : {}) }}
                    />
                  </div>
                )}
                <div></div>
                {!getFieldProperty("minimum_price").hidden && (
                  <div style={styles.formGroup}>
                    <label style={styles.label}>
                      {getFieldProperty("minimum_price").label || "Minimum Price"} {getFieldProperty("minimum_price").required && <span style={styles.labelStar}>*</span>}
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      name="minimum_price"
                      value={formData.minimum_price}
                      onChange={handleChange}
                      onFocus={handleNumericFocus}
                      onBlur={handleNumericBlur}
                      disabled={getFieldProperty("minimum_price").read_only}
                      style={{ ...styles.input, textAlign: "right", ...(getFieldProperty("minimum_price").read_only ? styles.inputDisabled : {}) }}
                    />
                  </div>
                )}
                <div></div>
                {!getFieldProperty("maximum_price").hidden && (
                  <div style={styles.formGroup}>
                    <label style={styles.label}>
                      {getFieldProperty("maximum_price").label || "Maximum Price"} {getFieldProperty("maximum_price").required && <span style={styles.labelStar}>*</span>}
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      name="maximum_price"
                      value={formData.maximum_price}
                      onChange={handleChange}
                      onFocus={handleNumericFocus}
                      onBlur={handleNumericBlur}
                      disabled={getFieldProperty("maximum_price").read_only}
                      style={{ ...styles.input, textAlign: "right", ...(getFieldProperty("maximum_price").read_only ? styles.inputDisabled : {}) }}
                    />
                  </div>
                )}
                <div></div>

                {/* Readonly Finance Calcs */}
                <div></div>
                <div>
                  {/* Net Rate (AED) */}

                  <div style={styles.formGroup}>
                    <label style={styles.label}>Net Rate (AED)</label>
                    <input type="text" value={`AED ${((Number(formData.rate) || 0) - (Number(formData.distributed_discount_amount) || 0)).toFixed(2)}`} readOnly style={{ ...styles.input, ...styles.inputDisabled, textAlign: "right" }} />
                  </div>

                  {/* Net Amount (AED) */}
                  <div style={styles.formGroup}>
                    <label style={styles.label}>Net Amount (AED)</label>
                    <input type="text" value={`AED ${((Number(formData.amount) || 0) - (Number(formData.distributed_discount_amount) || 0)).toFixed(2)}`} readOnly style={{ ...styles.input, ...styles.inputDisabled, textAlign: "right" }} />
                  </div>

                  <div style={styles.formGroup}>
                    <label style={styles.label}>Billed Amt</label>
                    <input type="text" value={`AED ${Number(formData.billed_amt || 0).toFixed(2)}`} readOnly style={{ ...styles.input, ...styles.inputDisabled, textAlign: "right" }} />
                  </div>
                  <div style={styles.formGroup}>
                    <label style={styles.label}>Valuation Rate</label>
                    <input type="text" value={`AED ${Number(formData.valuation_rate || 0).toFixed(2)}`} readOnly style={{ ...styles.input, ...styles.inputDisabled, textAlign: "right" }} />
                  </div>
                  <div style={styles.formGroup}>
                    <label style={styles.label}>Cross Profit</label>
                    <input type="text" value={`AED ${Number(formData.cross_profit || 0).toFixed(2)}`} readOnly style={{ ...styles.input, ...styles.inputDisabled, textAlign: "right" }} />
                  </div>
                </div>
              </div>
            </Section>

            {/* Drop Ship */}
            <Section title="Drop Ship" id="drop_ship">
              {!getFieldProperty("supplier_delivers_to_customer").hidden && (
                <div style={styles.formGroup}>
                  <div style={styles.checkboxWrap}>
                    <ToggleSwitch
                      id="item_modal_supplier_delivers_to_customer"
                      name="supplier_delivers_to_customer"
                      checked={formData.supplier_delivers_to_customer}
                      onChange={handleChange}
                      disabled={getFieldProperty("supplier_delivers_to_customer").read_only}
                      label={getFieldProperty("supplier_delivers_to_customer").label || "Supplier delivers to Customer"}
                      labelStyle={styles.checkboxLabel}
                    />
                  </div>
                </div>
              )}
              {!getFieldProperty("supplier").hidden && (
                <div style={{ maxWidth: "50%", marginTop: "12px" }}>
                  <label style={styles.label}>
                    {getFieldProperty("supplier").label || "Supplier"} {getFieldProperty("supplier").required && <span style={styles.labelStar}>*</span>}
                  </label>
                  <input
                    type="text"
                    name="supplier"
                    value={formData.supplier}
                    onChange={handleChange}
                    disabled={getFieldProperty("supplier").read_only}
                    style={{ ...styles.input, ...(getFieldProperty("supplier").read_only ? styles.inputDisabled : {}) }}
                  />
                </div>
              )}
              {getSectionCustomFields("drop_ship").length > 0 && (
                <div style={{ ...styles.grid2, marginTop: "12px" }}>
                  {getSectionCustomFields("drop_ship").map(cf => (
                    <div key={cf.fieldname} style={styles.formGroup}>
                      <DynamicCustomField
                        field={cf}
                        value={formData[cf.fieldname]}
                        onChange={(val) => setFormData(prev => ({ ...prev, [cf.fieldname]: val }))}
                      />
                    </div>
                  ))}
                </div>
              )}
            </Section>

            {/* Item Weight Details */}
            <Section title="Item Weight Details" id="weight">
              <div style={styles.grid2}>
                {!getFieldProperty("weight_per_unit").hidden && (
                  <div style={styles.formGroup}>
                    <label style={styles.label}>
                      {getFieldProperty("weight_per_unit").label || "Weight Per Unit"} {getFieldProperty("weight_per_unit").required && <span style={styles.labelStar}>*</span>}
                    </label>
                    <input
                      type="number"
                      name="weight_per_unit"
                      value={formData.weight_per_unit}
                      onChange={handleChange}
                      onFocus={handleNumericFocus}
                      onBlur={handleNumericBlur}
                      disabled={getFieldProperty("weight_per_unit").read_only}
                      style={{ ...styles.input, ...(getFieldProperty("weight_per_unit").read_only ? styles.inputDisabled : {}) }}
                    />
                  </div>
                )}
                {!getFieldProperty("weight_uom").hidden && (
                  <div style={styles.formGroup}>
                    <label style={styles.label}>
                      {getFieldProperty("weight_uom").label || "Weight UOM"} {getFieldProperty("weight_uom").required && <span style={styles.labelStar}>*</span>}
                    </label>
                    <select
                      name="weight_uom"
                      value={formData.weight_uom || ""}
                      onChange={handleChange}
                      disabled={getFieldProperty("weight_uom").read_only}
                      style={{ ...styles.input, ...(getFieldProperty("weight_uom").read_only ? styles.inputDisabled : {}) }}
                    >
                      <option value="">Select UOM</option>
                      {formData.uom && !uoms.some(u => (u.uom_name || u.name || u.id) === formData.uom) && (
                        <option value={formData.uom}>{formData.uom}</option>
                      )}
                      {uoms.map((u, idx) => (
                        <option key={u.id || idx} value={u.uom_name || u.name || u.id}>{u.uom_name || u.name || u.id}</option>
                      ))}
                    </select>
                  </div>
                )}
                {!getFieldProperty("total_weight").hidden && (
                  <div style={styles.formGroup}>
                    <label style={styles.label}>{getFieldProperty("total_weight").label || "Total Weight"}</label>
                    <input type="number" name="total_weight" value={formData.total_weight} onChange={handleChange} style={{ ...styles.input, ...styles.inputDisabled }} readOnly />
                  </div>
                )}
              </div>
              {getSectionCustomFields("weight").length > 0 && (
                <div style={{ ...styles.grid2, marginTop: "12px" }}>
                  {getSectionCustomFields("weight").map(cf => (
                    <div key={cf.fieldname} style={styles.formGroup}>
                      <DynamicCustomField
                        field={cf}
                        value={formData[cf.fieldname]}
                        onChange={(val) => setFormData(prev => ({ ...prev, [cf.fieldname]: val }))}
                      />
                    </div>
                  ))}
                </div>
              )}
            </Section>

            {/* Warehouse and Reference */}
            <Section title="Warehouse and Reference" id="warehouse">
              <div style={styles.grid2}>
                {!getFieldProperty("delivery_warehouse").hidden && (
                  <div style={styles.formGroup}>
                    <label style={styles.label}>
                      {getFieldProperty("delivery_warehouse").label || "Warehouse / Delivery Warehouse"} {getFieldProperty("delivery_warehouse").required && <span style={styles.labelStar}>*</span>}
                    </label>
                    <div style={{ display: "flex", gap: "8px" }}>
                      <select
                        name="delivery_warehouse"
                        value={formData.warehouse || formData.delivery_warehouse || ""}
                        onChange={(e) => {
                          const val = e.target.value;
                          setFormData(prev => ({ ...prev, warehouse: val, delivery_warehouse: val }));
                        }}
                        disabled={getFieldProperty("delivery_warehouse").read_only}
                        style={{ ...styles.input, ...(getFieldProperty("delivery_warehouse").read_only ? styles.inputDisabled : {}) }}
                      >
                        <option value="">Select Warehouse</option>
                        {warehouses.map((w, idx) => (
                          <option key={w.id || idx} value={w.warehouse_name || w.name || w.id}>{w.warehouse_name || w.name}</option>
                        ))}
                      </select>
                      {!getFieldProperty("delivery_warehouse").read_only && (
                        <button
                          type="button"
                          onClick={() => setIsWarehouseModalOpen(true)}
                          style={{ backgroundColor: "#f3f4f6", border: "1px solid #d1d5db", borderRadius: "6px", padding: "0 12px", cursor: "pointer", fontSize: "16px", fontWeight: "bold", color: "#4b5563" }}
                          title="Create new Warehouse"
                        >
                          +
                        </button>
                      )}
                    </div>
                  </div>
                )}
                {!getFieldProperty("against_blanket_order").hidden && (
                  <div style={{ display: "flex", alignItems: "flex-end", paddingBottom: "6px" }}>
                    <div style={styles.checkboxWrap}>
                      <ToggleSwitch
                        id="item_modal_against_blanket_order"
                        name="against_blanket_order"
                        checked={formData.against_blanket_order}
                        onChange={handleChange}
                        disabled={getFieldProperty("against_blanket_order").read_only}
                        label={getFieldProperty("against_blanket_order").label || "Against Blanket Order"}
                        labelStyle={styles.checkboxLabel}
                      />
                    </div>
                  </div>
                )}
              </div>
              {getSectionCustomFields("warehouse").length > 0 && (
                <div style={{ ...styles.grid2, marginTop: "12px" }}>
                  {getSectionCustomFields("warehouse").map(cf => (
                    <div key={cf.fieldname} style={styles.formGroup}>
                      <DynamicCustomField
                        field={cf}
                        value={formData[cf.fieldname]}
                        onChange={(val) => setFormData(prev => ({ ...prev, [cf.fieldname]: val }))}
                      />
                    </div>
                  ))}
                </div>
              )}
            </Section>

            {/* Available Quantity */}
            <Section title="Available Quantity" id="available_qty">
              <div style={styles.grid2}>
                {!getFieldProperty("qty_warehouse").hidden && (
                  <div style={styles.formGroup}>
                    <label style={styles.label}>{getFieldProperty("qty_warehouse").label || "Qty (Warehouse)"}</label>
                    <input type="number" name="qty_warehouse" value={formData.qty_warehouse} onChange={handleChange} style={{ ...styles.input, ...styles.inputDisabled }} readOnly />
                  </div>
                )}
                {!getFieldProperty("qty_company").hidden && (
                  <div style={styles.formGroup}>
                    <label style={styles.label}>{getFieldProperty("qty_company").label || "Qty (Company)"}</label>
                    <input type="number" name="qty_company" value={formData.qty_company} onChange={handleChange} style={{ ...styles.input, ...styles.inputDisabled }} readOnly />
                  </div>
                )}
              </div>
            </Section>

            {/* Manufacturing Section */}
            <Section title="Manufacturing Section" id="manufacturing">
              {!getFieldProperty("bom_no").hidden && (
                <div style={{ maxWidth: "50%" }}>
                  <label style={styles.label}>
                    {getFieldProperty("bom_no").label || "BOM No"} {getFieldProperty("bom_no").required && <span style={styles.labelStar}>*</span>}
                  </label>
                  <input
                    type="text"
                    name="bom_no"
                    value={formData.bom_no}
                    onChange={handleChange}
                    disabled={getFieldProperty("bom_no").read_only}
                    style={{ ...styles.input, ...(getFieldProperty("bom_no").read_only ? styles.inputDisabled : {}) }}
                  />
                </div>
              )}
              {getSectionCustomFields("manufacturing").length > 0 && (
                <div style={{ ...styles.grid2, marginTop: "12px" }}>
                  {getSectionCustomFields("manufacturing").map(cf => (
                    <div key={cf.fieldname} style={styles.formGroup}>
                      <DynamicCustomField
                        field={cf}
                        value={formData[cf.fieldname]}
                        onChange={(val) => setFormData(prev => ({ ...prev, [cf.fieldname]: val }))}
                      />
                    </div>
                  ))}
                </div>
              )}
            </Section>

            {/* Serial and Batch Tracking */}
            <Section title="Serial and Batch Tracking" id="serial_batch">
              <div style={{ display: "flex", gap: "20px", marginBottom: "16px", padding: "10px 14px", backgroundColor: "#f8fafc", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
                <ToggleSwitch
                  id="item_modal_has_batch_no"
                  name="has_batch_no"
                  checked={isBatchTracked}
                  onChange={e => setFormData(prev => ({ ...prev, has_batch_no: e.target.checked }))}
                  label="Track by Batch No"
                  labelStyle={{ fontSize: "13px", fontWeight: "600", color: "#334155" }}
                />
                <ToggleSwitch
                  id="item_modal_has_serial_no"
                  name="has_serial_no"
                  checked={isSerialTracked}
                  onChange={e => setFormData(prev => ({ ...prev, has_serial_no: e.target.checked }))}
                  label="Track by Serial No"
                  labelStyle={{ fontSize: "13px", fontWeight: "600", color: "#334155" }}
                />
              </div>

              {isBatchTracked && (
                <>
                  <div style={styles.grid2}>
                    <div style={styles.formGroup}>
                      <label style={styles.label}>Batch No <span style={styles.labelStar}>*</span></label>
                      <input
                        type="text"
                        name="batch_no"
                        placeholder="e.g. BATCH-2026-001"
                        value={formData.batch_no || ""}
                        onChange={handleChange}
                        style={styles.input}
                      />
                    </div>
                    <div style={styles.formGroup}>
                      <label style={styles.label}>Manufacturing Date</label>
                      <input
                        type="date"
                        name="manufacturing_date"
                        value={formData.manufacturing_date || ""}
                        onChange={handleChange}
                        onClick={(e) => { try { e.target.showPicker && e.target.showPicker(); } catch (_) { } }}
                        onFocus={(e) => { try { e.target.showPicker && e.target.showPicker(); } catch (_) { } }}
                        style={{ ...styles.input, cursor: "pointer" }}
                      />
                    </div>
                  </div>
                  <div style={styles.grid2}>
                    <div style={styles.formGroup}>
                      <label style={styles.label}>Expiry Date {isExpiryTracked && <span style={styles.labelStar}>*</span>}</label>
                      <input
                        type="date"
                        name="expiry_date"
                        value={formData.expiry_date || ""}
                        onChange={handleChange}
                        onClick={(e) => { try { e.target.showPicker && e.target.showPicker(); } catch (_) { } }}
                        onFocus={(e) => { try { e.target.showPicker && e.target.showPicker(); } catch (_) { } }}
                        style={{ ...styles.input, cursor: "pointer" }}
                      />
                    </div>
                  </div>
                </>
              )}

              {isSerialTracked && (
                <div style={styles.formGroup}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "4px" }}>
                    <label style={styles.label}>
                      Serial Nos (one per line) <span style={styles.labelStar}>*</span>
                      <span style={{ marginLeft: "8px", color: serialCountMismatch ? "#ef4444" : "#64748b", fontWeight: "normal" }}>
                        ({enteredSerialsCount} / {targetQty} entered)
                      </span>
                    </label>
                    <button
                      type="button"
                      onClick={handleAutoGenerateSerials}
                      disabled={isGeneratingSerials}
                      style={{
                        backgroundColor: "#f0fdf4",
                        border: "1px solid #86efac",
                        color: "#166534",
                        borderRadius: "4px",
                        padding: "3px 8px",
                        fontSize: "12px",
                        cursor: isGeneratingSerials ? "not-allowed" : "pointer",
                        fontWeight: "500"
                      }}
                    >
                      {isGeneratingSerials ? "Generating..." : "+ Auto-Generate Serials"}
                    </button>
                  </div>
                  {serialCountMismatch && (
                    <div style={{ color: "#ef4444", fontSize: "11px", marginBottom: "4px" }}>
                      Serial count ({enteredSerialsCount}) must match quantity ({targetQty}).
                    </div>
                  )}
                  <textarea
                    name="serial_no"
                    placeholder="Enter serial numbers, one per line..."
                    value={formData.serial_no || ""}
                    onChange={handleChange}
                    style={{
                      ...styles.textarea,
                      minHeight: "100px",
                      fontFamily: "monospace",
                      fontSize: "12px",
                      borderColor: serialCountMismatch ? "#ef4444" : "#d1d5db"
                    }}
                  />
                </div>
              )}

              {!isBatchTracked && !isSerialTracked && (
                <div style={{ padding: "12px 14px", backgroundColor: "#f1f5f9", borderRadius: "6px", color: "#64748b", fontSize: "12.5px" }}>
                  This item is currently untracked. Check "Track by Batch No" or "Track by Serial No" above to record batch or serial tracking details for this item.
                </div>
              )}
            </Section>

            {/* Planning */}
            <Section title="Planning" id="planning">
              <div style={styles.grid2}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Projected Qty</label>
                  <input type="number" name="projected_qty" value={formData.projected_qty} readOnly style={{ ...styles.input, ...styles.inputDisabled }} />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Work Order Qty</label>
                  <input type="number" name="work_order_qty" value={formData.work_order_qty} readOnly style={{ ...styles.input, ...styles.inputDisabled }} />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Ordered Qty</label>
                  <input type="number" name="ordered_qty" value={formData.ordered_qty} readOnly style={{ ...styles.input, ...styles.inputDisabled }} />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Delivered Qty</label>
                  <input type="number" name="delivered_qty" value={formData.delivered_qty} readOnly style={{ ...styles.input, ...styles.inputDisabled }} />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Production Plan Qty</label>
                  <input type="number" name="production_plan_qty" value={formData.production_plan_qty} readOnly style={{ ...styles.input, ...styles.inputDisabled }} />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Picked Qty (in Stock UOM)</label>
                  <input type="number" name="picked_qty" value={formData.picked_qty} readOnly style={{ ...styles.input, ...styles.inputDisabled }} />
                </div>
              </div>
            </Section>

            {/* Shopping Cart */}
            <Section title="Shopping Cart" id="shopping_cart">
              {!getFieldProperty("shopping_cart_notes").hidden && (
                <div style={styles.formGroup}>
                  <label style={styles.label}>{getFieldProperty("shopping_cart_notes").label || "Additional Notes"}</label>
                  <textarea
                    name="shopping_cart_notes"
                    value={formData.shopping_cart_notes}
                    onChange={handleChange}
                    disabled={getFieldProperty("shopping_cart_notes").read_only}
                    style={{ ...styles.textarea, minHeight: "150px", ...(getFieldProperty("shopping_cart_notes").read_only ? styles.inputDisabled : {}) }}
                  />
                </div>
              )}
              {!getFieldProperty("page_break").hidden && (
                <div style={styles.checkboxWrap}>
                  <ToggleSwitch
                    id="item_modal_page_break"
                    name="page_break"
                    checked={formData.page_break}
                    onChange={handleChange}
                    disabled={getFieldProperty("page_break").read_only}
                    label={getFieldProperty("page_break").label || "Page Break"}
                    labelStyle={styles.checkboxLabel}
                  />
                </div>
              )}
              {getSectionCustomFields("shopping_cart").length > 0 && (
                <div style={{ ...styles.grid2, marginTop: "12px" }}>
                  {getSectionCustomFields("shopping_cart").map(cf => (
                    <div key={cf.fieldname} style={styles.formGroup}>
                      <DynamicCustomField
                        field={cf}
                        value={formData[cf.fieldname]}
                        onChange={(val) => setFormData(prev => ({ ...prev, [cf.fieldname]: val }))}
                      />
                    </div>
                  ))}
                </div>
              )}
            </Section>

            {/* Inter Transfer Reference */}
            <Section title="Inter Transfer Reference" id="inter_transfer">
              <div style={styles.grid2}>
                {!getFieldProperty("material_request").hidden && (
                  <div style={styles.formGroup}>
                    <label style={styles.label}>
                      {getFieldProperty("material_request").label || "Material Request"} {getFieldProperty("material_request").required && <span style={styles.labelStar}>*</span>}
                    </label>
                    <input
                      type="text"
                      name="material_request"
                      value={formData.material_request}
                      onChange={handleChange}
                      disabled={getFieldProperty("material_request").read_only}
                      style={{ ...styles.input, ...(getFieldProperty("material_request").read_only ? styles.inputDisabled : {}) }}
                    />
                  </div>
                )}
                {!getFieldProperty("material_request_item").hidden && (
                  <div style={styles.formGroup}>
                    <label style={styles.label}>
                      {getFieldProperty("material_request_item").label || "Material Request Item"} {getFieldProperty("material_request_item").required && <span style={styles.labelStar}>*</span>}
                    </label>
                    <input
                      type="text"
                      name="material_request_item"
                      value={formData.material_request_item}
                      onChange={handleChange}
                      disabled={getFieldProperty("material_request_item").read_only}
                      style={{ ...styles.input, ...(getFieldProperty("material_request_item").read_only ? styles.inputDisabled : {}) }}
                    />
                  </div>
                )}
              </div>
              {getSectionCustomFields("inter_transfer").length > 0 && (
                <div style={{ ...styles.grid2, marginTop: "12px" }}>
                  {getSectionCustomFields("inter_transfer").map(cf => (
                    <div key={cf.fieldname} style={styles.formGroup}>
                      <DynamicCustomField
                        field={cf}
                        value={formData[cf.fieldname]}
                        onChange={(val) => setFormData(prev => ({ ...prev, [cf.fieldname]: val }))}
                      />
                    </div>
                  ))}
                </div>
              )}
            </Section>

            {/* Accounting Dimensions */}
            <Section title="Accounting Dimensions" id="accounting">
              <div style={styles.grid2}>
                {!getFieldProperty("cost_center").hidden && (
                  <div style={styles.formGroup}>
                    <label style={styles.label}>
                      {getFieldProperty("cost_center").label || "Cost Center"} {getFieldProperty("cost_center").required && <span style={styles.labelStar}>*</span>}
                    </label>
                    <div style={{ display: "flex", gap: "8px" }}>
                      <select
                        name="cost_center"
                        value={formData.cost_center || ""}
                        onChange={handleChange}
                        disabled={getFieldProperty("cost_center").read_only}
                        style={{ ...styles.input, ...(getFieldProperty("cost_center").read_only ? styles.inputDisabled : {}) }}
                      >
                        <option value="">Select Cost Center</option>
                        {costCenters.map((c, idx) => (
                          <option key={c.id || idx} value={c.cost_center_name}>{c.cost_center_name}</option>
                        ))}
                      </select>
                      {!getFieldProperty("cost_center").read_only && (
                        <button
                          type="button"
                          onClick={() => window.open("/cost-centers/new", "_blank")}
                          style={{ backgroundColor: "#f3f4f6", border: "1px solid #d1d5db", borderRadius: "6px", padding: "0 12px", cursor: "pointer", fontSize: "16px", fontWeight: "bold", color: "#4b5563" }}
                          title="Create new Cost Center"
                        >
                          +
                        </button>
                      )}
                    </div>
                  </div>
                )}
                {!getFieldProperty("project").hidden && (
                  <div style={styles.formGroup}>
                    <label style={styles.label}>
                      {getFieldProperty("project").label || "Project"} {getFieldProperty("project").required && <span style={styles.labelStar}>*</span>}
                    </label>
                    <div style={{ display: "flex", gap: "8px" }}>
                      <select
                        name="project"
                        value={formData.project || ""}
                        onChange={handleChange}
                        disabled={getFieldProperty("project").read_only}
                        style={{ ...styles.input, ...(getFieldProperty("project").read_only ? styles.inputDisabled : {}) }}
                      >
                        <option value="">Select Project</option>
                        {projects.map((p, idx) => (
                          <option key={p.id || idx} value={p.projectName || p.project_name}>{p.projectName || p.project_name}</option>
                        ))}
                      </select>
                      {!getFieldProperty("project").read_only && (
                        <button
                          type="button"
                          onClick={() => window.open("/create-project", "_blank")}
                          style={{ backgroundColor: "#f3f4f6", border: "1px solid #d1d5db", borderRadius: "6px", padding: "0 12px", cursor: "pointer", fontSize: "16px", fontWeight: "bold", color: "#4b5563" }}
                          title="Create new Project"
                        >
                          +
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
              {getSectionCustomFields("accounting").length > 0 && (
                <div style={{ ...styles.grid2, marginTop: "12px" }}>
                  {getSectionCustomFields("accounting").map(cf => (
                    <div key={cf.fieldname} style={styles.formGroup}>
                      <DynamicCustomField
                        field={cf}
                        value={formData[cf.fieldname]}
                        onChange={(val) => setFormData(prev => ({ ...prev, [cf.fieldname]: val }))}
                      />
                    </div>
                  ))}
                </div>
              )}
            </Section>

          </div>

          {/* Footer */}
          <div style={styles.footer}>
            <div style={{ display: "flex", gap: "8px" }}>
              <button style={{ backgroundColor: "#f3f4f6", border: "1px solid #d1d5db", padding: "6px 12px", borderRadius: "6px", fontSize: "13px", color: "#374151", cursor: "pointer", fontWeight: "500" }}>Insert Below</button>
              <button
                onClick={() => {
                  if (validateForm) {
                    const check = validateForm(formData);
                    if (!check.valid) {
                      alert(check.error || "Please fill in all required fields.");
                      return;
                    }
                  }
                  if (onSave) onSave(formData, rowIndex);
                  onClose();
                }}
                style={{ backgroundColor: "#2563eb", border: "1px solid #2563eb", padding: "6px 16px", borderRadius: "6px", fontSize: "13px", color: "#ffffff", cursor: "pointer", fontWeight: "500", boxShadow: "0 1px 2px 0 rgba(0, 0, 0, 0.05)" }}
              >
                Update
              </button>
            </div>
          </div>
        </div>

        {isWarehouseModalOpen && (
          <WarehouseModal
            isOpen={isWarehouseModalOpen}
            onClose={() => setIsWarehouseModalOpen(false)}
            onSubmit={(newWarehouse) => {
              setIsWarehouseModalOpen(false);
              if (newWarehouse && newWarehouse.warehouse_name) {
                setWarehouses(prev => [...prev, newWarehouse]);
                setFormData(prev => ({
                  ...prev,
                  warehouse: newWarehouse.warehouse_name,
                  delivery_warehouse: newWarehouse.warehouse_name
                }));
              }
            }}
          />
        )}
      </div>
    </ModalContext.Provider>
  );
};

export default ItemTableModal;




