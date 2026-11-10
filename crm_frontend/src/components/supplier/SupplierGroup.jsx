import { API_BASE_URL } from "../../config";
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Save, X, HelpCircle, LayoutGrid, MoreVertical, Settings } from 'lucide-react';
import CustomizeFormModal from '../CustomizeFormModal';
import { useDocTypeCustomization } from '../../hooks/useDocTypeCustomization';
import DynamicCustomField from '../common/DynamicCustomField';
import { discoverFormLayoutFromDOM } from '../../utils/globalLayoutDiscovery';
import "./SupplierGroup.css";

export default function SupplierGroup() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Dropdown dependency states
  const [groupOptionsPool, setGroupOptionsPool] = useState([]);
  const [showGroupDropdown, setShowGroupDropdown] = useState(false);
  const [groupSearchQuery, setGroupSearchQuery] = useState('');
  const groupDropdownRef = useRef(null);

  // Customization & More menu states
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [discoveredSections, setDiscoveredSections] = useState(null);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const moreMenuRef = useRef(null);

  // Core Schema State Matrix matching backend Pydantic fields + custom_fields
  const [formData, setFormData] = useState({
    supplier_group_name: '',
    parent_supplier_group: '',
    default_payment_terms: '',
    is_group: false,
    custom_fields: {}
  });

  const supplierGroupCustom = useDocTypeCustomization("Supplier Group", {
    form: formData,
    setForm: setFormData,
    custom_fields: formData.custom_fields,
    onCustomFieldsChange: (nextCustom) => {
      setFormData(prev => ({
        ...prev,
        custom_fields: typeof nextCustom === 'function' ? nextCustom(prev.custom_fields || {}) : nextCustom
      }));
    }
  });

  // Close More Menu on click outside
  useEffect(() => {
    const handleMenuClickOutside = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setIsMoreMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleMenuClickOutside);
    return () => document.removeEventListener("mousedown", handleMenuClickOutside);
  }, []);

  // Hydrate structural option list on component mount
  useEffect(() => {
    const fetchParentGroups = async () => {
      try {
        const token = localStorage.getItem('access_token');
        const response = await fetch(`${API_BASE_URL}/supplier-groups?limit=200`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (response.ok) {
          const result = await response.json();
          // Filter to show only records flagged as structural group nodes 'is_group === true'
          const dataArray = result.data || result || [];
          setGroupOptionsPool(dataArray.filter(g => g.is_group === true));
        }
      } catch (err) {
        console.error("Failed to sync structural tree node options:", err);
      }
    };

    fetchParentGroups();

    const handleClickOutside = (e) => {
      if (groupDropdownRef.current && !groupDropdownRef.current.contains(e.target)) {
        setShowGroupDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleCustomFieldChange = (fieldname, value) => {
    setFormData(prev => ({
      ...prev,
      custom_fields: {
        ...(prev.custom_fields || {}),
        [fieldname]: value
      }
    }));
  };

  const handleOpenCustomize = () => {
    try {
      const formEl = document.getElementById("supplier-group-creation-form");
      if (formEl) {
        const layout = discoverFormLayoutFromDOM(formEl, "Supplier Group");
        if (layout?.sections?.length) {
          setDiscoveredSections(layout.sections);
        }
      }
    } catch (e) {
      console.warn("DOM layout discovery failed:", e);
    }
    setShowCustomizeModal(true);
  };

  const renderCustomFieldsForSection = (sectionKey) => {
    const fields = supplierGroupCustom?.getSectionCustomFields?.(sectionKey) || [];
    if (!fields.length) return null;
    return fields.map(cf => (
      <div key={cf.fieldname} className="group-input-field-element" data-fieldname={cf.fieldname} data-fieldtype={cf.fieldtype || "Data"} data-original-label={cf.label || cf.fieldname}>
        <DynamicCustomField
          field={cf}
          value={formData.custom_fields?.[cf.fieldname]}
          onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
          disabled={Boolean(cf.read_only)}
        />
      </div>
    ));
  };

  const handleSubmitPipeline = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!formData.supplier_group_name.trim()) {
      setErrorMessage("Validation Fault: Supplier Group Name field is strictly mandatory.");
      return;
    }

    setSubmitting(true);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/supplier-groups`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          supplier_group_name: formData.supplier_group_name.trim(),
          parent_supplier_group: formData.parent_supplier_group || null,
          default_payment_terms: formData.default_payment_terms.trim() || null,
          is_group: formData.is_group,
          custom_fields: formData.custom_fields || {}
        })
      });

      if (response.ok) {
        alert("Success: Supplier Group configuration row registered safely.");
        navigate(-1); // Pop back onto previous operational view context
      } else {
        const data = await response.json();
        setErrorMessage(data.detail || "Database onboarding constraint violation fault encountered.");
      }
    } catch (err) {
      setErrorMessage("Network interface timeout connection exception channel lost.");
    } finally {
      setSubmitting(false);
    }
  };

  const filteredGroupOptions = groupOptionsPool.filter(g =>
    g.supplier_group_name?.toLowerCase().includes(groupSearchQuery.toLowerCase())
  );

  return (
    <div className="group-workspace-viewport-wrapper text-layout-system" id="supplier-group-container">
      
      {/* ACTION TOP HEADER CONTROLS ROW */}
      <div className="group-action-header-row">
        <div>
          <div className="group-breadcrumb-trail">Modules / Procurement Dashboard / Setup Settings</div>
          <h1 className="group-main-title-text">New Supplier Group Node</h1>
        </div>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          {/* More Actions 3-Dots Menu */}
          <div style={{ position: 'relative' }} ref={moreMenuRef}>
            <button
              type="button"
              className="theme-btn-secondary"
              style={{ padding: '0 12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              onClick={() => setIsMoreMenuOpen(prev => !prev)}
              title="More options"
            >
              <MoreVertical size={16} />
            </button>
            {isMoreMenuOpen && (
              <div
                className="terr-dropdown-menu"
                style={{
                  position: "absolute",
                  top: "100%",
                  right: 0,
                  marginTop: "6px",
                  borderRadius: "8px",
                  boxShadow: "0 10px 25px rgba(0,0,0,0.18)",
                  zIndex: 1000,
                  minWidth: "160px",
                  overflow: "hidden",
                }}
              >
                <button
                  type="button"
                  className="terr-dropdown-item"
                  style={{
                    width: "100%",
                    padding: "10px 14px",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    background: "transparent",
                    border: "none",
                    fontSize: "13px",
                    fontWeight: 500,
                    cursor: "pointer",
                    textAlign: "left",
                  }}
                  onClick={() => {
                    setIsMoreMenuOpen(false);
                    handleOpenCustomize();
                  }}
                >
                  <Settings size={14} />
                  <span>Customize Form</span>
                </button>
              </div>
            )}
          </div>

          <button type="button" onClick={() => navigate(-1)} className="theme-btn-secondary" disabled={submitting}>
            <X size={16} style={{ marginRight: '6px' }} /> Cancel Setup
          </button>
          <button type="submit" form="supplier-group-creation-form" className="theme-btn-primary" disabled={submitting}>
            <Save size={16} style={{ marginRight: '6px' }} /> Compile &amp; Save Node
          </button>
        </div>
      </div>

      {errorMessage && <div className="group-alert-notification error">{errorMessage}</div>}

      {/* CORE CONFIGURATION CARD FORM BLOCK */}
      <form id="supplier-group-creation-form" onSubmit={handleSubmitPipeline} className="group-form-scrollable-container">
        
        <div className="group-workspace-data-card" data-section="details">
          <h3 className="group-card-group-title">
            {supplierGroupCustom?.getSectionLabel?.("details", "Classification & Parent Anchors Configuration") || "Classification & Parent Anchors Configuration"}
          </h3>
          
          {/* APPROVED GRID CONFIGURATION: STRICTLY 2 FIELDS PER LINE ROW */}
          <div className="group-grid-layout-2-cols-fixed">
            
            {/* ROW 1 FIELD PAIR */}
            {!supplierGroupCustom?.isFieldHidden?.("supplier_group_name") && (
              <div className="group-input-field-element" data-fieldname="supplier_group_name" data-fieldtype="Data" data-original-label="Supplier Group Name">
                <label>
                  {supplierGroupCustom?.getFieldLabel?.("supplier_group_name", "Supplier Group Name") || "Supplier Group Name"}
                  {(supplierGroupCustom?.isFieldRequired?.("supplier_group_name") || true) && " *"}
                </label>
                <input 
                  type="text" 
                  name="supplier_group_name" 
                  required={supplierGroupCustom?.isFieldRequired?.("supplier_group_name") !== false}
                  value={formData.supplier_group_name} 
                  onChange={handleInputChange} 
                  placeholder="e.g., Local Raw Materials, Service Providers"
                  disabled={supplierGroupCustom?.isFieldReadOnly?.("supplier_group_name")}
                />
              </div>
            )}

            {!supplierGroupCustom?.isFieldHidden?.("parent_supplier_group") && (
              <div 
                className="group-input-field-element search-field-control-container" 
                ref={groupDropdownRef}
                data-fieldname="parent_supplier_group" 
                data-fieldtype="Link" 
                data-original-label="Parent Supplier Group"
              >
                <label>
                  {supplierGroupCustom?.getFieldLabel?.("parent_supplier_group", "Parent Supplier Group (Optional)") || "Parent Supplier Group (Optional)"}
                  {supplierGroupCustom?.isFieldRequired?.("parent_supplier_group") && " *"}
                </label>
                <input 
                  type="text"
                  className="group-search-as-you-type-box"
                  placeholder="🔍 Type to search parent cluster..."
                  value={groupSearchQuery || formData.parent_supplier_group}
                  onFocus={() => setShowGroupDropdown(true)}
                  onChange={(e) => {
                    setGroupSearchQuery(e.target.value);
                    setShowGroupDropdown(true);
                    if (e.target.value === "") setFormData(prev => ({ ...prev, parent_supplier_group: "" }));
                  }}
                  disabled={supplierGroupCustom?.isFieldReadOnly?.("parent_supplier_group")}
                />
                {showGroupDropdown && !supplierGroupCustom?.isFieldReadOnly?.("parent_supplier_group") && (
                  <div className="group-dropdown-floating-matrix">
                    {filteredGroupOptions.length > 0 ? (
                      filteredGroupOptions.map(g => (
                        <div key={g.id} className="group-dropdown-option-row" onClick={() => {
                          setFormData(prev => ({ ...prev, parent_supplier_group: g.supplier_group_name }));
                          setGroupSearchQuery(g.supplier_group_name);
                          setShowGroupDropdown(false);
                        }}>
                          <div className="title-bold">{g.supplier_group_name}</div>
                        </div>
                      ))
                    ) : (
                      <div className="group-no-records-row">No active Parent Groups registered.</div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* ROW 2 FIELD PAIR */}
            {!supplierGroupCustom?.isFieldHidden?.("default_payment_terms") && (
              <div className="group-input-field-element" data-fieldname="default_payment_terms" data-fieldtype="Data" data-original-label="Default Payment Terms Template">
                <label>
                  {supplierGroupCustom?.getFieldLabel?.("default_payment_terms", "Default Payment Terms Template") || "Default Payment Terms Template"}
                  {supplierGroupCustom?.isFieldRequired?.("default_payment_terms") && " *"}
                </label>
                <input 
                  type="text" 
                  name="default_payment_terms" 
                  value={formData.default_payment_terms} 
                  onChange={handleInputChange} 
                  placeholder="e.g., NET-30, 50% Advance - Balance on Delivery"
                  disabled={supplierGroupCustom?.isFieldReadOnly?.("default_payment_terms")}
                />
              </div>
            )}

            {!supplierGroupCustom?.isFieldHidden?.("is_group") && (
              <div className="group-input-field-element checkbox-field-alignment-box" data-fieldname="is_group" data-fieldtype="Check" data-original-label="Is Group Node Checkbox">
                <div className="checkbox-toggle-flex-wrapper">
                  <input 
                    type="checkbox" 
                    name="is_group" 
                    id="is_group" 
                    checked={formData.is_group} 
                    onChange={handleInputChange} 
                    className="group-field-checkbox"
                    disabled={supplierGroupCustom?.isFieldReadOnly?.("is_group")}
                  />
                  <div className="checkbox-label-explanation-deck">
                    <label htmlFor="is_group" className="clickable-label">
                      {supplierGroupCustom?.getFieldLabel?.("is_group", "Is Group Node Checkbox") || "Is Group Node Checkbox"}
                    </label>
                    <span className="sub-helper-explanation-text">
                      Flag this row parameter if this group node will act as a structural parent cluster housing nested sub-groups inside it.
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Render any custom fields assigned to the details section */}
            {renderCustomFieldsForSection("details")}

          </div>
        </div>

        {/* Dynamic Custom Sections */}
        {supplierGroupCustom?.getCustomSections?.()?.map((sec) => (
          <div
            key={sec.key || sec.name}
            className="group-workspace-data-card"
            data-section={sec.key || sec.name}
            data-custom-section="true"
          >
            <h3 className="group-card-group-title">{sec.label || sec.title || sec.name}</h3>
            <div className="group-grid-layout-2-cols-fixed">
              {sec.fields?.map((cf) => (
                <div key={cf.fieldname} className="group-input-field-element" data-fieldname={cf.fieldname} data-fieldtype={cf.fieldtype || "Data"} data-original-label={cf.label || cf.fieldname}>
                  <DynamicCustomField
                    field={cf}
                    value={formData.custom_fields?.[cf.fieldname]}
                    onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                    disabled={Boolean(cf.read_only)}
                  />
                </div>
              ))}
            </div>
          </div>
        ))}

        {/* INFORMATIVE USER CONTEXT EXPLANATION GUIDE CARD */}
        <div className="group-workspace-data-card conceptual-educational-card">
          <div className="educational-header-deck">
            <LayoutGrid size={18} color="#099268" />
            <h4>How Hierarchical Group Structures Synchronize</h4>
          </div>
          <p className="educational-body-paragraph">
            The Supplier Group configuration allows building tree parameters Dynamically. Leaving the <strong>Parent Supplier Group</strong> clear places this node row entry directly onto your root system registry canvas level. Assigning a fallback <strong>Default Payment Terms Template</strong> here automatically trickles down properties onto newly onboarded suppliers who join this group, bypassing manual configuration steps later.
          </p>
        </div>

      </form>

      {/* Customize Form Modal */}
      {showCustomizeModal && (
        <CustomizeFormModal
          isOpen={showCustomizeModal}
          onClose={() => setShowCustomizeModal(false)}
          onSave={() => {
            setShowCustomizeModal(false);
            supplierGroupCustom?.refetch();
          }}
          docType="Supplier Group"
          initialSections={discoveredSections}
          defaultSections={discoveredSections}
        />
      )}
    </div>
  );
}
