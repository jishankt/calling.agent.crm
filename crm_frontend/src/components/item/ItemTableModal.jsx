import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import WarehouseModal from '../warehouse/WarehouseModal';
import { API_BASE_URL } from '../../config';
import { ChevronDown, AlignLeft, AlignCenter, AlignRight } from "lucide-react";

const ItemTableModal = ({ isOpen, onClose, rowData, rowIndex, onSave }) => {
  const navigate = useNavigate();
  const [availableItems, setAvailableItems] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [costCenters, setCostCenters] = useState([]);
  const [projects, setProjects] = useState([]);
  const [uoms, setUoms] = useState([]);
  const [isWarehouseModalOpen, setIsWarehouseModalOpen] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      fetch(`${API_BASE_URL}/items`, {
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
    is_free_item: false, grant_commission: false, item_tax_template: "", minimum_price: 0.00, maximum_price: 0.00,
    billed_amt: 0.00, valuation_rate: 0.00, cross_profit: 0.00,
    supplier_delivers_to_customer: false, supplier: "",
    weight_per_unit: 0.000, weight_uom: "", total_weight: 0,
    delivery_warehouse: "", against_blanket_order: false,
    qty_warehouse: 0, qty_company: 0,
    bom_no: "",
    projected_qty: 0, work_order_qty: 0, ordered_qty: 0, delivered_qty: 0, production_plan_qty: 0, picked_qty: 0,
    shopping_cart_notes: "", page_break: false,
    material_request: "", material_request_item: "",
    cost_center: "Main - KT", project: ""
  });

  // State to manage which accordion sections are open
  const [openSections, setOpenSections] = useState({
    description: true, image: true, qty_rate: true, price_list: true,
    discount_margin: true, drop_ship: true, weight: true, warehouse: true,
    available_qty: true, manufacturing: true, planning: true,
    shopping_cart: true, inter_transfer: true, accounting: true
  });

  useEffect(() => {
    if (isOpen && rowData) {
      setFormData(prev => ({
        ...prev,
        ...rowData,
        quantity: rowData.qty !== undefined ? rowData.qty : (rowData.quantity !== undefined ? rowData.quantity : prev.quantity)
      }));
    }
  }, [isOpen, rowData]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const toggleSection = (section) => {
    setOpenSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  if (!isOpen) return null;

  // Standard CSS classes implemented as inline styles for immediate copy-paste usability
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

  const Section = ({ title, id, children }) => (
    <div>
      <div style={styles.sectionHeader} onClick={() => toggleSection(id)}>
        <h5 style={styles.sectionTitle}>{title}</h5>
        <span style={{ ...styles.caret, transform: openSections[id] ? "rotate(180deg)" : "rotate(90deg)" }}>✕</span>
      </div>
      {openSections[id] && <div>{children}</div>}
      <div style={styles.divider} />
    </div>
  );

  return (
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
            <div style={styles.formGroup}>
              <label style={styles.label}>Item Code <span style={styles.labelStar}>*</span></label>
              <select
                name="item_code"
                value={formData.item_code}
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
                        description: selectedItem.description || ""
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
                style={styles.input}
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
            <div style={styles.formGroup}>
              <label style={styles.label}>Delivery Date <span style={styles.labelStar}>*</span></label>
              <input type="date" name="delivery_date" value={formData.delivery_date} onChange={handleChange} onClick={(e) => e.target.showPicker && e.target.showPicker()} style={styles.input} min={new Date().toISOString().split('T')[0]} />
            </div>
          </div>

          <div style={styles.grid2}>
            <div style={styles.formGroup}>
              <div style={styles.checkboxWrap}>
                <input type="checkbox" name="ensure_delivery_serial_no" checked={formData.ensure_delivery_serial_no} onChange={handleChange} style={styles.checkbox} />
                <label style={styles.checkboxLabel}>Ensure Delivery Based on Produced Serial No</label>
              </div>
              <div style={{ marginTop: "16px" }}>
                <label style={styles.label}>Additional Notes</label>
                <textarea name="additional_notes" value={formData.additional_notes} onChange={handleChange} style={styles.textarea} />
              </div>
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>Item Name <span style={styles.labelStar}>*</span></label>
              <input type="text" name="item_name" value={formData.item_name} onChange={handleChange} style={styles.input} />
            </div>
          </div>
          <div style={styles.divider} />

          {/* Description Section */}
          <Section title="Description" id="description">
            <label style={styles.label}>Description</label>
            <div>
              <div style={styles.richTextToolbar}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>Normal <ChevronDown size={14} /></span> | <span><b>B</b> <i>I</i> <u>U</u> <s>S</s></span> | <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}><AlignLeft size={14} /><AlignCenter size={14} /><AlignRight size={14} /></span> | <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>Table <ChevronDown size={14} /></span>
              </div>
              <textarea name="description" value={formData.description} onChange={handleChange} style={{ ...styles.textarea, borderRadius: "0 0 6px 6px", minHeight: "120px" }} />
            </div>
            <div style={{ marginTop: "16px", maxWidth: "50%" }}>
              <label style={styles.label}>HSN/SAC</label>
              <input type="text" name="hsn_sac" value={formData.hsn_sac} onChange={handleChange} style={styles.input} />
            </div>
          </Section>

          {/* Image Section */}
          <Section title="Image" id="image">
            <div style={styles.imageBox}>⚠️</div>
          </Section>

          {/* Quantity and Rate */}
          <Section title="Quantity and Rate" id="qty_rate">
            <div style={styles.grid2}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Quantity <span style={styles.labelStar}>*</span></label>
                <input type="number" name="quantity" value={formData.quantity} onChange={handleChange} style={styles.input} />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>UOM <span style={styles.labelStar}>*</span></label>
                <select name="uom" value={formData.uom || ""} onChange={handleChange} style={styles.input}>
                  <option value="">Select UOM</option>
                  {uoms.map((u, idx) => (
                    <option key={u.id || idx} value={u.uom_name || u.name || u.id}>{u.uom_name || u.name || u.id}</option>
                  ))}
                </select>
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Stock UOM</label>
                <select name="stock_uom" value={formData.stock_uom || ""} onChange={handleChange} style={styles.input}>
                  <option value="">Select Stock UOM</option>
                  {uoms.map((u, idx) => (
                    <option key={u.id || idx} value={u.uom_name || u.name || u.id}>{u.uom_name || u.name || u.id}</option>
                  ))}
                </select>
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>UOM Conversion Factor <span style={styles.labelStar}>*</span></label>
                <input type="number" name="uom_conversion_factor" value={formData.uom_conversion_factor} onChange={handleChange} style={styles.input} />
              </div>
              <div></div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Qty as per Stock UOM</label>
                <input type="number" name="qty_as_per_stock_uom" value={formData.qty_as_per_stock_uom} onChange={handleChange} style={{ ...styles.input, ...styles.inputDisabled }} readOnly />
              </div>
            </div>
          </Section>

          {/* Price List Rate */}
          <Section title="Price List Rate (AED)" id="price_list">
            <div style={{ maxWidth: "50%" }}>
              <input type="number" name="price_list_rate" value={formData.price_list_rate} onChange={handleChange} style={styles.input} />
            </div>
          </Section>

          {/* Discount and Margin */}
          <Section title="Discount and Margin" id="discount_margin">
            <div style={styles.grid2}>
              <div></div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Distributed Discount Amount</label>
                <input type="number" name="distributed_discount_amount" value={formData.distributed_discount_amount} onChange={handleChange} style={styles.input} />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Rate (AED)</label>
                <input type="number" name="rate" value={formData.rate} onChange={handleChange} style={styles.input} />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Rate of Stock UOM (AED)</label>
                <input type="number" name="rate_of_stock_uom" value={formData.rate_of_stock_uom} onChange={handleChange} style={{ ...styles.input, ...styles.inputDisabled }} readOnly />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Amount (AED)</label>
                <input type="number" name="amount" value={formData.amount} onChange={handleChange} style={{ ...styles.input, ...styles.inputDisabled }} readOnly />
              </div>
              <div style={styles.formGroup}>
                <div style={styles.checkboxWrap}><input type="checkbox" name="is_free_item" checked={formData.is_free_item} onChange={handleChange} style={styles.checkbox} /> <label style={styles.checkboxLabel}>Is Free Item</label></div>
                <div style={styles.checkboxWrap}><input type="checkbox" name="grant_commission" checked={formData.grant_commission} onChange={handleChange} style={styles.checkbox} /> <label style={styles.checkboxLabel}>Grant Commission</label></div>
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Item Tax Template</label>
                <input type="text" name="item_tax_template" value={formData.item_tax_template} onChange={handleChange} style={styles.input} />
              </div>
              <div></div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Minimum Price</label>
                <input type="number" name="minimum_price" value={formData.minimum_price} onChange={handleChange} style={styles.input} />
              </div>
              <div></div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Maximum Price</label>
                <input type="number" name="maximum_price" value={formData.maximum_price} onChange={handleChange} style={styles.input} />
              </div>
              <div></div>

              {/* Readonly Finance Calcs */}
              <div></div>
              <div>
                {/* Net Rate (AED) */}

                <div style={styles.formGroup}>
                  <label style={styles.label}>Net Rate (AED)</label>
                  <input type="text" value={`AED ${formData.rate - formData.distributed_discount_amount}`} readOnly style={{ ...styles.input, ...styles.inputDisabled }} />
                </div>

                {/* Net Amount (AED) */}
                <div style={styles.formGroup}>
                  <label style={styles.label}>Net Amount (AED)</label>
                  <input type="text" value={`AED ${formData.amount - formData.distributed_discount_amount}`} readOnly style={{ ...styles.input, ...styles.inputDisabled }} />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label}>Billed Amt</label>
                  <input type="text" value={`AED ${formData.billed_amt}`} readOnly style={{ ...styles.input, ...styles.inputDisabled }} />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Valuation Rate</label>
                  <input type="text" value={`AED ${formData.valuation_rate}`} readOnly style={{ ...styles.input, ...styles.inputDisabled }} />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Cross Profit</label>
                  <input type="text" value={`AED ${formData.cross_profit}`} readOnly style={{ ...styles.input, ...styles.inputDisabled }} />
                </div>
              </div>
            </div>
          </Section>

          {/* Drop Ship */}
          <Section title="Drop Ship" id="drop_ship">
            <div style={styles.formGroup}>
              <div style={styles.checkboxWrap}>
                <input type="checkbox" name="supplier_delivers_to_customer" checked={formData.supplier_delivers_to_customer} onChange={handleChange} style={styles.checkbox} />
                <label style={styles.checkboxLabel}>Supplier delivers to Customer</label>
              </div>
            </div>
            <div style={{ maxWidth: "50%", marginTop: "12px" }}>
              <label style={styles.label}>Supplier</label>
              <input type="text" name="supplier" value={formData.supplier} onChange={handleChange} style={styles.input} />
            </div>
          </Section>

          {/* Item Weight Details */}
          <Section title="Item Weight Details" id="weight">
            <div style={styles.grid2}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Weight Per Unit</label>
                <input type="number" name="weight_per_unit" value={formData.weight_per_unit} onChange={handleChange} style={styles.input} />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Weight UOM</label>
                <select name="weight_uom" value={formData.weight_uom || ""} onChange={handleChange} style={styles.input}>
                  <option value="">Select UOM</option>
                  {uoms.map((u, idx) => (
                    <option key={u.id || idx} value={u.uom_name || u.name || u.id}>{u.uom_name || u.name || u.id}</option>
                  ))}
                </select>
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Total Weight</label>
                <input type="number" name="total_weight" value={formData.total_weight} onChange={handleChange} style={{ ...styles.input, ...styles.inputDisabled }} readOnly />
              </div>
            </div>
          </Section>

          {/* Warehouse and Reference */}
          <Section title="Warehouse and Reference" id="warehouse">
            <div style={styles.grid2}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Delivery Warehouse</label>
                <div style={{ display: "flex", gap: "8px" }}>
                  <select name="delivery_warehouse" value={formData.delivery_warehouse || ""} onChange={handleChange} style={styles.input}>
                    <option value="">Select Warehouse</option>
                    {warehouses.map((w, idx) => (
                      <option key={w.id || idx} value={w.warehouse_name}>{w.warehouse_name}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => setIsWarehouseModalOpen(true)}
                    style={{ backgroundColor: "#f3f4f6", border: "1px solid #d1d5db", borderRadius: "6px", padding: "0 12px", cursor: "pointer", fontSize: "16px", fontWeight: "bold", color: "#4b5563" }}
                    title="Create new Warehouse"
                  >
                    +
                  </button>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "flex-end", paddingBottom: "6px" }}>
                <div style={styles.checkboxWrap}>
                  <input type="checkbox" name="against_blanket_order" checked={formData.against_blanket_order} onChange={handleChange} style={styles.checkbox} />
                  <label style={styles.checkboxLabel}>Against Blanket Order</label>
                </div>
              </div>
            </div>
          </Section>

          {/* Available Quantity */}
          <Section title="Available Quantity" id="available_qty">
            <div style={styles.grid2}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Qty (Warehouse)</label>
                <input type="number" name="qty_warehouse" value={formData.qty_warehouse} onChange={handleChange} style={{ ...styles.input, ...styles.inputDisabled }} readOnly />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Qty (Company)</label>
                <input type="number" name="qty_company" value={formData.qty_company} onChange={handleChange} style={{ ...styles.input, ...styles.inputDisabled }} readOnly />
              </div>
            </div>
          </Section>

          {/* Manufacturing Section */}
          <Section title="Manufacturing Section" id="manufacturing">
            <div style={{ maxWidth: "50%" }}>
              <label style={styles.label}>BOM No</label>
              <input type="text" name="bom_no" value={formData.bom_no} onChange={handleChange} style={styles.input} />
            </div>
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
            <div style={styles.formGroup}>
              <label style={styles.label}>Additional Notes</label>
              <textarea name="shopping_cart_notes" value={formData.shopping_cart_notes} onChange={handleChange} style={{ ...styles.textarea, minHeight: "150px" }} />
            </div>
            <div style={styles.checkboxWrap}>
              <input type="checkbox" name="page_break" checked={formData.page_break} onChange={handleChange} style={styles.checkbox} />
              <label style={styles.checkboxLabel}>Page Break</label>
            </div>
          </Section>

          {/* Inter Transfer Reference */}
          <Section title="Inter Transfer Reference" id="inter_transfer">
            <div style={styles.grid2}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Material Request</label>
                <input type="text" name="material_request" value={formData.material_request} onChange={handleChange} style={styles.input} />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Material Request Item</label>
                <input type="text" name="material_request_item" value={formData.material_request_item} onChange={handleChange} style={styles.input} />
              </div>
            </div>
          </Section>

          {/* Accounting Dimensions */}
          <Section title="Accounting Dimensions" id="accounting">
            <div style={styles.grid2}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Cost Center</label>
                <div style={{ display: "flex", gap: "8px" }}>
                  <select name="cost_center" value={formData.cost_center || ""} onChange={handleChange} style={styles.input}>
                    <option value="">Select Cost Center</option>
                    {costCenters.map((c, idx) => (
                      <option key={c.id || idx} value={c.cost_center_name}>{c.cost_center_name}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => window.open("/cost-centers/new", "_blank")}
                    style={{ backgroundColor: "#f3f4f6", border: "1px solid #d1d5db", borderRadius: "6px", padding: "0 12px", cursor: "pointer", fontSize: "16px", fontWeight: "bold", color: "#4b5563" }}
                    title="Create new Cost Center"
                  >
                    +
                  </button>
                </div>
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Project</label>
                <div style={{ display: "flex", gap: "8px" }}>
                  <select name="project" value={formData.project || ""} onChange={handleChange} style={styles.input}>
                    <option value="">Select Project</option>
                    {projects.map((p, idx) => (
                      <option key={p.id || idx} value={p.projectName || p.project_name}>{p.projectName || p.project_name}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => window.open("/create-project", "_blank")}
                    style={{ backgroundColor: "#f3f4f6", border: "1px solid #d1d5db", borderRadius: "6px", padding: "0 12px", cursor: "pointer", fontSize: "16px", fontWeight: "bold", color: "#4b5563" }}
                    title="Create new Project"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
          </Section>

        </div>

        {/* Footer */}
        <div style={styles.footer}>
          <div style={{ display: "flex", gap: "8px" }}>
            <button style={{ backgroundColor: "#f3f4f6", border: "1px solid #d1d5db", padding: "6px 12px", borderRadius: "6px", fontSize: "13px", color: "#374151", cursor: "pointer", fontWeight: "500" }}>Insert Below</button>
            <button
              onClick={() => {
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
              setFormData(prev => ({ ...prev, delivery_warehouse: newWarehouse.warehouse_name }));
            }
          }}
        />
      )}
    </div>
  );
};

export default ItemTableModal;





