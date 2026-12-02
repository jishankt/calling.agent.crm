import "../../styles/clp-theme.css";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ChevronLeft,
  Edit3,
  Trash2,
  Package,
  Scale,
  FlaskConical,
  Ruler,
  Clock,
  Tag,
  CheckCircle2,
  XCircle,
  Barcode,
  Link,
  Layers,
  Box,
  ArrowRight,
  Search,
  RefreshCw,
  Plus,
  Save,
  X,
  MoreVertical,
  Settings
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import ToggleSwitch from "../common/ToggleSwitch";
import ItemUOMConversion from "./ItemUOMConversion";
import CustomizeFormModal from "../CustomizeFormModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import DynamicCustomField from "../common/DynamicCustomField";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";

// SearchableSelect component (same as before)
function SearchableSelect({
  options = [],
  value,
  onChange,
  placeholder,
  label = "",
  required = false
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [dropdownStyle, setDropdownStyle] = useState({});
  const dropdownRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      const rect = inputRef.current.getBoundingClientRect();
      // Calculate position relative to viewport
      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;
      
      // If there's more space below, show dropdown below, otherwise show above
      const showBelow = spaceBelow > 200 || spaceBelow > spaceAbove;
      
      setDropdownStyle({
        top: showBelow ? rect.bottom + window.scrollY + 4 : rect.top + window.scrollY - 280,
        left: rect.left + window.scrollX,
        width: rect.width,
        position: "fixed",
        zIndex: 99999,
        maxHeight: '280px',
        overflowY: 'auto'
      });
    }
  }, [isOpen]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target) &&
        inputRef.current &&
        !inputRef.current.contains(event.target)
      ) {
        setIsOpen(false);
        setSearchTerm("");
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Recalculate position on scroll and resize
  useEffect(() => {
    if (!isOpen) return;
    
    const handleScroll = () => {
      if (inputRef.current) {
        const rect = inputRef.current.getBoundingClientRect();
        const spaceBelow = window.innerHeight - rect.bottom;
        const spaceAbove = rect.top;
        const showBelow = spaceBelow > 200 || spaceBelow > spaceAbove;
        
        setDropdownStyle({
          top: showBelow ? rect.bottom + window.scrollY + 4 : rect.top + window.scrollY - 280,
          left: rect.left + window.scrollX,
          width: rect.width,
          position: "fixed",
          zIndex: 99999,
          maxHeight: '280px',
          overflowY: 'auto'
        });
      }
    };
    
    window.addEventListener("scroll", handleScroll, true);
    window.addEventListener("resize", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll, true);
      window.removeEventListener("resize", handleScroll);
    };
  }, [isOpen]);

  const displayValue = value
    ? options.find(opt => opt.id === value)?.uom_name || value
    : searchTerm;

  const filteredOptions = options.filter(opt => {
    const search = searchTerm.toLowerCase();
    return (
      opt.uom_name.toLowerCase().includes(search) ||
      opt.uom_short_name?.toLowerCase().includes(search) ||
      opt.uom_code?.toLowerCase().includes(search)
    );
  });

  return (
    <div className="customer-group">
      {label && (
        <label className={`customer-label ${required ? 'customer-label-required' : ''}`}>
          {label}
        </label>
      )}
      <div style={{ position: 'relative' }}>
        <input
          ref={inputRef}
          type="text"
          className="customer-input"
          value={displayValue}
          onClick={() => setIsOpen(true)}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setIsOpen(true);
          }}
          placeholder={placeholder}
          autoComplete="off"
        />
        {isOpen && (
          <div
            ref={dropdownRef}
            className="dropdown-list"
            style={dropdownStyle}
          >
            <div style={{ padding: '8px', borderBottom: '1px solid var(--clp-border, #e2e8f0)' }}>
              <div style={{ position: 'relative' }}>
                <Search size={13} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--clp-text-muted, #94a3b8)' }} />
                <input
                  type="text"
                  className="clp-input"
                  placeholder="Search UOM..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{
                    width: '100%',
                    height: '30px',
                    paddingLeft: '30px',
                    fontSize: '12px'
                  }}
                  autoFocus
                />
              </div>
            </div>
            <div style={{ maxHeight: '250px', overflowY: 'auto' }}>
              {filteredOptions.length > 0 ? (
                filteredOptions.map(opt => (
                  <div
                    key={opt.id}
                    className="dropdown-item"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      onChange(opt.id);
                      setIsOpen(false);
                      setSearchTerm("");
                    }}
                    style={{
                      padding: '8px 12px',
                      cursor: 'pointer',
                      borderBottom: '1px solid var(--clp-border-subtle, #f1f5f9)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      fontSize: '12px'
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: '500', fontSize: '12px', color: 'var(--clp-text-primary, #0f172a)' }}>{opt.uom_name}</div>
                      {opt.uom_short_name && (
                        <div style={{ fontSize: '11px', color: 'var(--clp-text-muted, #94a3b8)' }}>{opt.uom_short_name}</div>
                      )}
                    </div>
                    <span style={{ fontSize: '11px', color: 'var(--clp-text-muted, #94a3b8)' }}>{opt.uom_type || '—'}</span>
                  </div>
                ))
              ) : (
                <div style={{ padding: '14px', textAlign: 'center', fontSize: '12px', color: 'var(--clp-text-muted, #94a3b8)' }}>
                  No UOMs found
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function UOMDetail() {
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState("details");
  const navigate = useNavigate();
  const [uom, setUom] = useState(null);
  const [hierarchy, setHierarchy] = useState(null);
  const [allUOMs, setAllUOMs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({});
  const [isDirty, setIsDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [converting, setConverting] = useState(false);
  const [conversionInput, setConversionInput] = useState({
    from_qty: 1,
    from_uom_id: id,
    to_uom_id: "",
    item_id: ""
  });
  const [conversionResult, setConversionResult] = useState(null);
  const [conversionError, setConversionError] = useState("");

  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [discoveredSections, setDiscoveredSections] = useState(null);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const moreMenuRef = useRef(null);

  const uomCustom = useDocTypeCustomization("UOM", {
    form: editData,
    setForm: setEditData,
    custom_fields: editData.custom_fields,
  });

  useEffect(() => {
    const handleMenuClickOutside = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setIsMoreMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleMenuClickOutside);
    return () => document.removeEventListener("mousedown", handleMenuClickOutside);
  }, []);

  const handleOpenCustomize = () => {
    try {
      const formEl = document.querySelector(".scroll-area") || document.body;
      if (formEl) {
        const layout = discoverFormLayoutFromDOM(formEl, "UOM");
        const sections = Array.isArray(layout) ? layout : (layout?.sections || []);
        if (sections.length) {
          setDiscoveredSections(sections);
        }
      }
    } catch (e) {
      console.warn("DOM layout discovery failed:", e);
    }
    setShowCustomizeModal(true);
  };

  const handleCustomFieldChange = (fieldname, value) => {
    setEditData(prev => ({
      ...prev,
      custom_fields: {
        ...(prev.custom_fields || {}),
        [fieldname]: value
      }
    }));
    setIsDirty(true);
  };

  const renderCustomFieldsForSection = (sectionKey) => {
    const fields = uomCustom?.getSectionCustomFields?.(sectionKey) || [];
    if (!fields.length) return null;
    return fields.map(cf => (
      <div key={cf.fieldname} data-fieldname={cf.fieldname} data-fieldtype={cf.fieldtype || "Data"} data-original-label={cf.label || cf.fieldname}>
        <div style={{ fontSize: '11px', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>
          {cf.label || cf.fieldname}
        {cf.required && <span style={{ color: '#ef4444' }}> *</span>}
        </div>
        <DynamicCustomField
          field={cf}
          value={editData?.custom_fields?.[cf.fieldname]}
          onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
          disabled={Boolean(cf.read_only)}
        />
      </div>
    ));
  };

  const renderCustomSection = (sec) => {
    if (!sec || sec.hidden) return null;
    const customFields = (sec.fields || []).filter(f => f.is_custom || f.isCustom);
    if (customFields.length === 0) return null;

    return (
      <div key={sec.key || sec._uid} style={{ background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '24px', marginBottom: '24px' }} data-section={sec.key || sec._uid} data-custom-section="true">
        <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#0f172a', margin: '0 0 16px 0' }}>
          {sec.label || 'Custom Section'}
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '20px' }}>
          {customFields.map((cf) => (
            <div key={cf.fieldname} data-fieldname={cf.fieldname} data-fieldtype={cf.fieldtype || "Data"} data-original-label={cf.label || cf.fieldname}>
              <div style={{ fontSize: '11px', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>
                {cf.label || cf.fieldname}
                {cf.required && <span style={{ color: '#ef4444' }}> *</span>}
              </div>
              {isEditing ? (
                <DynamicCustomField
                  field={cf}
                  value={editData?.custom_fields?.[cf.fieldname]}
                  onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                  disabled={Boolean(cf.read_only)}
                />
              ) : (
                <div style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b' }}>
                  {editData?.custom_fields?.[cf.fieldname] !== undefined && editData?.custom_fields?.[cf.fieldname] !== null && editData?.custom_fields?.[cf.fieldname] !== ''
                    ? String(editData.custom_fields[cf.fieldname])
                    : '—'}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  const token = localStorage.getItem('access_token') || localStorage.getItem('token');

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/uom/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setUom(data);
        setEditData({
          uom_name: data.uom_name,
          uom_short_name: data.uom_short_name || "",
          uom_code: data.uom_code || "",
          description: data.description || "",
          uom_type: data.uom_type || "",
          is_inventory_uom: data.is_inventory_uom || false,
          is_packaging_uom: data.is_packaging_uom || false,
          is_weight_uom: data.is_weight_uom || false,
          is_volume_uom: data.is_volume_uom || false,
          is_sales_uom: data.is_sales_uom || false,
          is_purchase_uom: data.is_purchase_uom || false,
          allow_fraction: data.allow_fraction !== undefined ? data.allow_fraction : true,
          decimal_precision: data.decimal_precision || 2,
          packaging_level: data.packaging_level || 0,
          custom_fields: data.custom_fields || {}
        });
      }

      const hierRes = await fetch(`${API_BASE_URL}/uom/${id}/hierarchy`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (hierRes.ok) {
        const hierData = await hierRes.json();
        setHierarchy(hierData);
      }

      const uomRes = await fetch(`${API_BASE_URL}/uom/?is_active=true`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (uomRes.ok) {
        const uomData = await uomRes.json();
        setAllUOMs(uomData);
      }
    } catch (err) {
      console.error("Error fetching data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  const handleEditChange = (field, value) => {
    setEditData(prev => ({ ...prev, [field]: value }));
    setIsDirty(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const customValErrors = uomCustom?.validateRequiredFields ? uomCustom.validateRequiredFields(editData) : [];
      if (Array.isArray(customValErrors) && customValErrors.length > 0) {
        alert(customValErrors[0]);
        setSaving(false);
        return;
      } else if (typeof customValErrors === 'string' && customValErrors) {
        alert(customValErrors);
        setSaving(false);
        return;
      }

      const payload = {
        uom_name: editData.uom_name,
        uom_short_name: editData.uom_short_name,
        uom_code: editData.uom_code,
        description: editData.description,
        uom_type: editData.uom_type,
        is_inventory_uom: editData.is_inventory_uom,
        is_packaging_uom: editData.is_packaging_uom,
        is_weight_uom: editData.is_weight_uom,
        is_volume_uom: editData.is_volume_uom,
        is_sales_uom: editData.is_sales_uom,
        is_purchase_uom: editData.is_purchase_uom,
        allow_fraction: editData.allow_fraction,
        decimal_precision: editData.decimal_precision,
        packaging_level: editData.packaging_level,
        custom_fields: editData.custom_fields || {}
      };

      const res = await fetch(`${API_BASE_URL}/uom/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setIsEditing(false);
        setIsDirty(false);
        fetchData();
      } else {
        const err = await res.json();
        alert(err.detail || "Failed to update UOM");
      }
    } catch (err) {
      console.error(err);
      alert("Error connecting to server");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setIsDirty(false);
    setEditData({
      uom_name: uom.uom_name,
      uom_short_name: uom.uom_short_name || "",
      uom_code: uom.uom_code || "",
      description: uom.description || "",
      uom_type: uom.uom_type || "",
      is_inventory_uom: uom.is_inventory_uom || false,
      is_packaging_uom: uom.is_packaging_uom || false,
      is_weight_uom: uom.is_weight_uom || false,
      is_volume_uom: uom.is_volume_uom || false,
      is_sales_uom: uom.is_sales_uom || false,
      is_purchase_uom: uom.is_purchase_uom || false,
      allow_fraction: uom.allow_fraction !== undefined ? uom.allow_fraction : true,
      decimal_precision: uom.decimal_precision || 2,
      packaging_level: uom.packaging_level || 0,
      custom_fields: uom.custom_fields || {}
    });
  };

  const handleDelete = async () => {
    if (!window.confirm(`Are you sure you want to delete UOM "${uom.uom_name}"?`)) return;
    try {
      const res = await fetch(`${API_BASE_URL}/uom/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        navigate('/uom');
      } else {
        const err = await res.json();
        alert(err.detail || "Cannot delete this UOM");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleConvert = async () => {
    if (!conversionInput.to_uom_id) {
      setConversionError("Please select a target UOM");
      return;
    }

    setConverting(true);
    setConversionError("");
    setConversionResult(null);

    try {
      const payload = {
        qty: conversionInput.from_qty,
        from_uom_id: conversionInput.from_uom_id,
        to_uom_id: conversionInput.to_uom_id,
        item_id: conversionInput.item_id || undefined
      };

      const res = await fetch(`${API_BASE_URL}/uom/convert`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        const data = await res.json();
        setConversionResult(data);
      } else {
        const err = await res.json();
        if (err.detail) {
          if (Array.isArray(err.detail)) {
            const errorMessages = err.detail.map(e => {
              if (typeof e === 'string') return e;
              if (e.msg) return e.msg;
              return JSON.stringify(e);
            }).join(', ');
            setConversionError(errorMessages || "Validation error");
          } else if (typeof err.detail === 'string') {
            setConversionError(err.detail);
          } else {
            setConversionError("Conversion failed. Please check your input.");
          }
        } else {
          setConversionError("Conversion failed. Please check your input.");
        }
      }
    } catch (err) {
      console.error("Conversion error:", err);
      setConversionError("Error connecting to server");
    } finally {
      setConverting(false);
    }
  };

  const getUOMName = (id) => {
    const uom = allUOMs.find(u => u.id === id);
    return uom ? uom.uom_name : id;
  };

  const getUOMTypeIcon = (type) => {
    switch (type?.toLowerCase()) {
      case 'packaging': return <Package size={16} />;
      case 'weight': return <Scale size={16} />;
      case 'volume': return <FlaskConical size={16} />;
      case 'length': return <Ruler size={16} />;
      case 'time': return <Clock size={16} />;
      default: return <Tag size={16} />;
    }
  };

  if (loading) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', color: '#94a3b8' }}>
        <RefreshCw size={32} style={{ animation: 'spin 1s linear infinite', margin: '0 auto 16px' }} />
        <div>Loading UOM details...</div>
      </div>
    );
  }

  if (!uom) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', color: '#94a3b8' }}>
        UOM not found
      </div>
    );
  }

  return (
    <div className="clp-page clp-page--detail">
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        .uom-tabs-bar {
          background: var(--clp-header-bg, #ffffff);
          border-bottom: 1px solid var(--clp-border, #e2e8f0);
          padding: 0 24px;
          display: flex;
          gap: 20px;
          flex-shrink: 0;
        }
        .uom-tab-btn {
          padding: 10px 2px;
          border: none;
          background: transparent;
          border-bottom: 2px solid transparent;
          font-size: 12.5px;
          font-weight: 500;
          color: var(--clp-text-secondary, #64748b);
          cursor: pointer;
          transition: all 0.15s;
        }
        .uom-tab-btn.is-active {
          border-bottom-color: var(--clp-primary, #2563eb);
          color: var(--clp-primary, #2563eb);
          font-weight: 600;
        }
        .uom-detail-grid {
          display: grid;
          grid-template-columns: minmax(0, 2fr) minmax(280px, 1fr);
          gap: 16px;
          align-items: start;
        }
        .uom-detail-col {
          display: flex;
          flex-direction: column;
          gap: 14px;
          min-width: 0;
        }
        .uom-read-val {
          font-size: 12.5px;
          font-weight: 600;
          color: var(--clp-text-primary, #1e293b);
          min-height: 22px;
          display: flex;
          align-items: center;
        }
        .uom-read-muted {
          font-size: 12.5px;
          color: var(--clp-text-secondary, #64748b);
        }
        .classification-tag {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 4px 10px;
          border-radius: 999px;
          font-size: 11.5px;
          font-weight: 600;
          background: var(--clp-card-subtle, #f8fafc);
          border: 1px solid var(--clp-border, #e2e8f0);
          color: var(--clp-text-primary, #1e293b);
        }
        .uom-check-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(195px, 1fr));
          gap: 10px 14px;
          width: 100%;
        }
        .uom-check-item {
          display: flex;
          align-items: center;
          min-height: 36px;
          width: 100%;
          padding: 0 12px;
          border: 1px solid var(--clp-border, #e2e8f0);
          border-radius: 6px;
          background: var(--clp-input-bg, #ffffff);
          box-sizing: border-box;
        }
        .clp-page--detail .clp-switch-track {
          transform: scale(0.84);
          transform-origin: left center;
        }
        .uom-sub-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 12px;
        }
        .uom-sub-table th {
          padding: 8px 12px;
          text-align: left;
          font-size: 11px;
          font-weight: 700;
          color: var(--clp-text-secondary, #64748b);
          text-transform: uppercase;
          letter-spacing: 0.04em;
          border-bottom: 1px solid var(--clp-border, #e2e8f0);
          background: var(--clp-card-header-bg, #f8fafc);
        }
        .uom-sub-table td {
          padding: 9px 12px;
          border-bottom: 1px solid var(--clp-border-subtle, #f1f5f9);
          color: var(--clp-text-primary, #1e293b);
        }
        .uom-sub-table tr:last-child td { border-bottom: none; }
        .customer-input {
          height: 30px;
          padding: 0 10px;
          border: 1px solid var(--clp-input-border, #cbd5e1);
          border-radius: 6px;
          font-size: 12px;
          font-family: inherit;
          color: var(--clp-text-primary, #1e293b);
          background: var(--clp-input-bg, #ffffff);
          outline: none;
          width: 100%;
          box-sizing: border-box;
        }
        .customer-input:focus {
          border-color: var(--clp-primary, #2563eb);
          box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.12);
        }
        .dropdown-list {
          position: fixed !important;
          z-index: 99999 !important;
          background: var(--clp-card-bg, #ffffff);
          border: 1px solid var(--clp-border, #e2e8f0);
          border-radius: 8px;
          box-shadow: 0 10px 25px rgba(0, 0, 0, 0.15);
          max-height: 260px;
          overflow-y: auto;
          min-width: 200px;
        }
        .dropdown-item {
          padding: 8px 12px;
          cursor: pointer;
          font-size: 12px;
          color: var(--clp-text-primary, #1e293b);
          border-bottom: 1px solid var(--clp-border-subtle, #f1f5f9);
        }
        .dropdown-item:hover {
          background: var(--clp-card-subtle, #f8fafc);
          color: var(--clp-primary, #2563eb);
        }
        @media (max-width: 960px) {
          .uom-detail-grid { grid-template-columns: 1fr; }
        }
      `}</style>

      {/* Top Header matching TerritoryDetailPage */}
      <header className="clp-header">
        <div className="clp-header-left">
          <button
            type="button"
            className="uiverse-back-btn"
            onClick={() => navigate('/uom')}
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

          <div className="clp-title-row">
            <h1 className="clp-title">{uom.uom_name}</h1>
            {(uom.uom_short_name || uom.uom_code) && (
              <span style={{ fontSize: '12px', color: 'var(--clp-text-muted, #94a3b8)', fontWeight: 500 }}>
                {uom.uom_short_name && `(${uom.uom_short_name})`}
                {uom.uom_code && ` · ${uom.uom_code}`}
              </span>
            )}
            <span className="clp-status-pill">
              <span
                className="clp-status-dot"
                style={{
                  background: uom.is_active ? "#10B981" : "#EF4444",
                  boxShadow: uom.is_active ? "0 0 8px #10B981" : "0 0 8px #EF4444",
                }}
              />
              {uom.is_active ? 'Active' : 'Inactive'}
            </span>
            <span className="clp-status-pill">
              Level {uom.packaging_level}
            </span>
            {isDirty && (
              <span className="clp-status-pill" style={{ color: '#d97706' }}>
                Unsaved Changes
              </span>
            )}
          </div>
        </div>

        <div className="clp-header-actions">
          <button
            type="button"
            className="clp-btn-action clp-btn-cancel"
            onClick={handleDelete}
          >
            <Trash2 size={13} />
            <span>Delete</span>
          </button>
          <button
            type="button"
            className="primary-btn-3d clp-save-btn-compact"
            onClick={handleSave}
            disabled={saving}
          >
            <span className="button-outer">
              <span className="button-inner">
                <span>
                  <Save size={13} strokeWidth={2.5} />
                  <span>{saving ? 'Saving...' : `Save ${getDoctypeAlias('UOM')}`}</span>
                </span>
              </span>
            </span>
          </button>
        </div>
      </header>

      {/* Tabs */}
      <div className="uom-tabs-bar">
        <button
          type="button"
          className={`uom-tab-btn ${activeTab === "details" ? "is-active" : ""}`}
          onClick={() => setActiveTab("details")}
        >
          {getDoctypeAlias('UOM')} Details
        </button>
        <button
          type="button"
          className={`uom-tab-btn ${activeTab === "items" ? "is-active" : ""}`}
          onClick={() => setActiveTab("items")}
        >
          Item Mappings
        </button>
      </div>

      {/* Main Workspace */}
      <div className="clp-workspace">
        <div className="clp-container" style={{ maxWidth: '100%' }}>
          {activeTab === "details" ? (
            <div className="uom-detail-grid">
              {/* Left Column */}
              <div className="uom-detail-col">
                {/* 01 Basic Information */}
                {uomCustom?.isSectionVisible("basic_info") && (
                  <div className="clp-section-card" data-section="basic_info">
                    <div className="clp-section-header">
                      <div className="clp-section-header-left">
                        <div className="clp-section-number-badge">01</div>
                        <div className="clp-section-title-wrap">
                          <h2 className="clp-section-title">{uomCustom?.getSectionLabel("basic_info", "Basic Information")}</h2>
                          <p className="clp-section-desc">Core unit identifiers, type classification, and description</p>
                        </div>
                      </div>
                    </div>
                    <div className="clp-section-body">
                      <div className="clp-grid-2">
                        {!uomCustom?.isFieldHidden("uom_name") && (
                          <div className="clp-form-group" data-fieldname="uom_name" data-fieldtype="Data" data-original-label="UOM Name">
                            <label className="clp-label">
                              <span>{uomCustom?.getFieldLabel("uom_name", "UOM Name")}</span>
                              {uomCustom?.isFieldRequired("uom_name") !== false && <span className="clp-required-star">*</span>}
                            </label>
                            <input
                              type="text"
                              className="clp-input"
                              value={editData.uom_name}
                              onChange={e => handleEditChange('uom_name', e.target.value)}
                            />
                          </div>
                        )}
                        {!uomCustom?.isFieldHidden("uom_short_name") && (
                          <div className="clp-form-group" data-fieldname="uom_short_name" data-fieldtype="Data" data-original-label="Short Name">
                            <label className="clp-label">
                              <span>{uomCustom?.getFieldLabel("uom_short_name", "Short Name")}</span>
                              {uomCustom?.isFieldRequired("uom_short_name") && <span className="clp-required-star">*</span>}
                            </label>
                            <input
                              type="text"
                              className="clp-input"
                              value={editData.uom_short_name}
                              onChange={e => handleEditChange('uom_short_name', e.target.value)}
                              placeholder="Short Name"
                            />
                          </div>
                        )}
                        {!uomCustom?.isFieldHidden("uom_code") && (
                          <div className="clp-form-group" data-fieldname="uom_code" data-fieldtype="Data" data-original-label="UOM Code">
                            <label className="clp-label">
                              <span>{uomCustom?.getFieldLabel("uom_code", "UOM Code")}</span>
                              {uomCustom?.isFieldRequired("uom_code") && <span className="clp-required-star">*</span>}
                            </label>
                            <input
                              type="text"
                              className="clp-input"
                              value={editData.uom_code}
                              onChange={e => handleEditChange('uom_code', e.target.value)}
                              placeholder="UOM Code"
                            />
                          </div>
                        )}
                        {!uomCustom?.isFieldHidden("uom_type") && (
                          <div className="clp-form-group" data-fieldname="uom_type" data-fieldtype="Select" data-original-label="UOM Type">
                            <label className="clp-label">
                              <span>{uomCustom?.getFieldLabel("uom_type", "UOM Type")}</span>
                              {uomCustom?.isFieldRequired("uom_type") && <span className="clp-required-star">*</span>}
                            </label>
                            <select
                              className="clp-select"
                              value={editData.uom_type}
                              onChange={e => handleEditChange('uom_type', e.target.value)}
                            >
                              <option value="">Select Type</option>
                              <option value="Packaging">Packaging</option>
                              <option value="Weight">Weight</option>
                              <option value="Volume">Volume</option>
                              <option value="Length">Length</option>
                              <option value="Time">Time</option>
                              <option value="Count">Count</option>
                            </select>
                          </div>
                        )}
                        {!uomCustom?.isFieldHidden("description") && (
                          <div className="clp-form-group" style={{ gridColumn: '1 / -1' }} data-fieldname="description" data-fieldtype="Text" data-original-label="Description">
                            <label className="clp-label">
                              <span>{uomCustom?.getFieldLabel("description", "Description")}</span>
                              {uomCustom?.isFieldRequired("description") && <span className="clp-required-star">*</span>}
                            </label>
                            <textarea
                              className="clp-textarea"
                              value={editData.description}
                              onChange={e => handleEditChange('description', e.target.value)}
                              placeholder="No description"
                            />
                          </div>
                        )}
                        {renderCustomFieldsForSection("basic_info")}
                      </div>
                    </div>
                  </div>
                )}

                {/* 02 Roles & Classifications */}
                {uomCustom?.isSectionVisible("roles") && (
                  <div className="clp-section-card" data-section="roles">
                    <div className="clp-section-header">
                      <div className="clp-section-header-left">
                        <div className="clp-section-number-badge">02</div>
                        <div className="clp-section-title-wrap">
                          <h2 className="clp-section-title">{uomCustom?.getSectionLabel("roles", "Roles & Classifications")}</h2>
                          <p className="clp-section-desc">Usage flags across inventory, packaging, sales, and purchasing</p>
                        </div>
                      </div>
                    </div>
                    <div className="clp-section-body">
                      <div className="uom-check-grid">
                        {!uomCustom?.isFieldHidden("is_inventory_uom") && (
                          <div className="uom-check-item" data-fieldname="is_inventory_uom" data-fieldtype="Check" data-original-label="Inventory UOM">
                            <ToggleSwitch
                              id="detail_is_inventory_uom"
                              name="is_inventory_uom"
                              checked={editData.is_inventory_uom}
                              onChange={e => handleEditChange('is_inventory_uom', e.target.checked)}
                              label={uomCustom?.getFieldLabel("is_inventory_uom", "Inventory UOM")}
                              labelClassName=""
                              labelStyle={{ fontSize: "12px", fontWeight: 500, color: "var(--clp-text-primary, #1e293b)" }}
                              style={{ width: "100%" }}
                            />
                          </div>
                        )}
                        {!uomCustom?.isFieldHidden("is_packaging_uom") && (
                          <div className="uom-check-item" data-fieldname="is_packaging_uom" data-fieldtype="Check" data-original-label="Packaging UOM">
                            <ToggleSwitch
                              id="detail_is_packaging_uom"
                              name="is_packaging_uom"
                              checked={editData.is_packaging_uom}
                              onChange={e => handleEditChange('is_packaging_uom', e.target.checked)}
                              label={uomCustom?.getFieldLabel("is_packaging_uom", "Packaging UOM")}
                              labelClassName=""
                              labelStyle={{ fontSize: "12px", fontWeight: 500, color: "var(--clp-text-primary, #1e293b)" }}
                              style={{ width: "100%" }}
                            />
                          </div>
                        )}
                        {!uomCustom?.isFieldHidden("is_weight_uom") && (
                          <div className="uom-check-item" data-fieldname="is_weight_uom" data-fieldtype="Check" data-original-label="Weight UOM">
                            <ToggleSwitch
                              id="detail_is_weight_uom"
                              name="is_weight_uom"
                              checked={editData.is_weight_uom}
                              onChange={e => handleEditChange('is_weight_uom', e.target.checked)}
                              label={uomCustom?.getFieldLabel("is_weight_uom", "Weight UOM")}
                              labelClassName=""
                              labelStyle={{ fontSize: "12px", fontWeight: 500, color: "var(--clp-text-primary, #1e293b)" }}
                              style={{ width: "100%" }}
                            />
                          </div>
                        )}
                        {!uomCustom?.isFieldHidden("is_volume_uom") && (
                          <div className="uom-check-item" data-fieldname="is_volume_uom" data-fieldtype="Check" data-original-label="Volume UOM">
                            <ToggleSwitch
                              id="detail_is_volume_uom"
                              name="is_volume_uom"
                              checked={editData.is_volume_uom}
                              onChange={e => handleEditChange('is_volume_uom', e.target.checked)}
                              label={uomCustom?.getFieldLabel("is_volume_uom", "Volume UOM")}
                              labelClassName=""
                              labelStyle={{ fontSize: "12px", fontWeight: 500, color: "var(--clp-text-primary, #1e293b)" }}
                              style={{ width: "100%" }}
                            />
                          </div>
                        )}
                        {!uomCustom?.isFieldHidden("is_sales_uom") && (
                          <div className="uom-check-item" data-fieldname="is_sales_uom" data-fieldtype="Check" data-original-label="Sales UOM">
                            <ToggleSwitch
                              id="detail_is_sales_uom"
                              name="is_sales_uom"
                              checked={editData.is_sales_uom}
                              onChange={e => handleEditChange('is_sales_uom', e.target.checked)}
                              label={uomCustom?.getFieldLabel("is_sales_uom", "Sales UOM")}
                              labelClassName=""
                              labelStyle={{ fontSize: "12px", fontWeight: 500, color: "var(--clp-text-primary, #1e293b)" }}
                              style={{ width: "100%" }}
                            />
                          </div>
                        )}
                        {!uomCustom?.isFieldHidden("is_purchase_uom") && (
                          <div className="uom-check-item" data-fieldname="is_purchase_uom" data-fieldtype="Check" data-original-label="Purchase UOM">
                            <ToggleSwitch
                              id="detail_is_purchase_uom"
                              name="is_purchase_uom"
                              checked={editData.is_purchase_uom}
                              onChange={e => handleEditChange('is_purchase_uom', e.target.checked)}
                              label={uomCustom?.getFieldLabel("is_purchase_uom", "Purchase UOM")}
                              labelClassName=""
                              labelStyle={{ fontSize: "12px", fontWeight: 500, color: "var(--clp-text-primary, #1e293b)" }}
                              style={{ width: "100%" }}
                            />
                          </div>
                        )}
                      </div>
                      {renderCustomFieldsForSection("roles")}
                    </div>
                  </div>
                )}

                {/* 03 Conversion Rules */}
                <div className="clp-section-card">
                  <div className="clp-section-header">
                    <div className="clp-section-header-left">
                      <div className="clp-section-number-badge">03</div>
                      <div className="clp-section-title-wrap">
                        <h2 className="clp-section-title">Conversion Rules</h2>
                        <p className="clp-section-desc">Configured unit conversion factors</p>
                      </div>
                    </div>
                  </div>
                  <div className="clp-section-body">
                    {uom.conversions && uom.conversions.length > 0 ? (
                      <div style={{ overflowX: 'auto', border: '1px solid var(--clp-border, #e2e8f0)', borderRadius: '8px' }}>
                        <table className="uom-sub-table">
                          <thead>
                            <tr>
                              <th>From</th>
                              <th style={{ textAlign: 'center', width: '40px' }}>✕</th>
                              <th>To</th>
                              <th style={{ textAlign: 'center' }}>Factor</th>
                              <th style={{ textAlign: 'center' }}>Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            {uom.conversions.map((conv, index) => (
                              <tr key={index}>
                                <td style={{ fontWeight: '600' }}>{uom.uom_name}</td>
                                <td style={{ textAlign: 'center' }}><ArrowRight size={13} color="#94a3b8" /></td>
                                <td>{conv.to_uom_name || conv.to_uom_id}</td>
                                <td style={{ textAlign: 'center', fontWeight: '600' }}>{conv.conversion_factor}</td>
                                <td style={{ textAlign: 'center' }}>
                                  <span style={{
                                    padding: '2px 8px',
                                    borderRadius: '999px',
                                    fontSize: '11px',
                                    fontWeight: '600',
                                    background: conv.is_active ? 'rgba(22, 163, 74, 0.14)' : 'rgba(239, 68, 68, 0.14)',
                                    color: conv.is_active ? '#16a34a' : '#dc2626'
                                  }}>
                                    {conv.is_active ? 'Active' : 'Inactive'}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div style={{ padding: '20px', textAlign: 'center', color: 'var(--clp-text-muted, #94a3b8)', border: '1px dashed var(--clp-border, #e2e8f0)', borderRadius: '8px', fontSize: '12.5px' }}>
                        No conversion rules defined
                      </div>
                    )}
                  </div>
                </div>

                {/* Barcodes */}
                {uom.barcodes && uom.barcodes.length > 0 && (
                  <div className="clp-section-card">
                    <div className="clp-section-header">
                      <div className="clp-section-header-left">
                        <div className="clp-section-number-badge">04</div>
                        <div className="clp-section-title-wrap">
                          <h2 className="clp-section-title">Barcodes</h2>
                          <p className="clp-section-desc">Assigned barcode values for this unit</p>
                        </div>
                      </div>
                    </div>
                    <div className="clp-section-body">
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                        {uom.barcodes.map((barcode, index) => (
                          <div key={index} className="classification-tag">
                            <Barcode size={13} />
                            <span>{barcode.barcode}</span>
                            <span style={{
                              padding: '1px 6px',
                              borderRadius: '999px',
                              fontSize: '10px',
                              fontWeight: '600',
                              background: barcode.is_active ? 'rgba(22, 163, 74, 0.14)' : 'rgba(239, 68, 68, 0.14)',
                              color: barcode.is_active ? '#16a34a' : '#dc2626'
                            }}>
                              {barcode.is_active ? 'Active' : 'Inactive'}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Custom Sections */}
                {uomCustom?.getCustomSections?.()?.map(renderCustomSection)}
              </div>

              {/* Right Column */}
              <div className="uom-detail-col">
                {hierarchy && (
                  <div className="clp-section-card">
                    <div className="clp-section-header">
                      <div className="clp-section-header-left">
                        <div className="clp-section-number-badge"><Layers size={13} /></div>
                        <div className="clp-section-title-wrap">
                          <h2 className="clp-section-title">Packaging Hierarchy</h2>
                        </div>
                      </div>
                    </div>
                    <div className="clp-section-body">
                      {hierarchy.hierarchy.map((item, index) => (
                        <div key={index} style={{
                          display: 'flex',
                          alignItems: 'center',
                          padding: '6px 10px',
                          marginLeft: `${item.packaging_level * 16}px`,
                          borderLeft: index > 0 ? '2px solid var(--clp-border, #e2e8f0)' : 'none',
                          marginBottom: '4px'
                        }}>
                          <Box size={14} style={{ marginRight: '8px', color: 'var(--clp-text-secondary, #64748b)' }} />
                          <span style={{ fontSize: '12.5px', fontWeight: '600', color: 'var(--clp-text-primary, #1e293b)' }}>{item.uom_name}</span>
                          <span style={{ fontSize: '11.5px', color: 'var(--clp-text-muted, #94a3b8)', marginLeft: '6px' }}>
                            — {item.cumulative_factor_from_base}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="clp-section-card">
                  <div className="clp-section-header">
                    <div className="clp-section-header-left">
                      <div className="clp-section-number-badge"><Scale size={13} /></div>
                      <div className="clp-section-title-wrap">
                        <h2 className="clp-section-title">Conversion Calculator</h2>
                        <p className="clp-section-desc">Quickly convert quantities across UOMs</p>
                      </div>
                    </div>
                  </div>
                  <div className="clp-section-body">
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      <div className="clp-form-group">
                        <label className="clp-label">Quantity</label>
                        <input
                          type="number"
                          className="clp-input"
                          value={conversionInput.from_qty}
                          onChange={e => setConversionInput({ ...conversionInput, from_qty: parseFloat(e.target.value) || 1 })}
                        />
                      </div>
                      <div className="clp-form-group">
                        <label className="clp-label">From UOM</label>
                        <input
                          type="text"
                          className="clp-input"
                          value={uom.uom_name}
                          disabled
                        />
                      </div>
                      <div className="clp-form-group">
                        <label className="clp-label">To UOM</label>
                        <SearchableSelect
                          options={allUOMs}
                          value={conversionInput.to_uom_id}
                          onChange={(val) => setConversionInput({ ...conversionInput, to_uom_id: val })}
                          placeholder="Search and select UOM..."
                        />
                      </div>

                      {conversionError && (
                        <div style={{
                          padding: '8px 12px',
                          background: '#fef2f2',
                          color: '#991b1b',
                          borderRadius: '6px',
                          border: '1px solid #fecaca',
                          fontSize: '12px'
                        }}>
                          {conversionError}
                        </div>
                      )}

                      {conversionError && conversionError.includes("No conversion path found") && (
                        <div>
                          <button
                            type="button"
                            className="clp-btn clp-btn-ghost"
                            onClick={() => navigate(`/uom/conversions?from=${conversionInput.from_uom_id}&to=${conversionInput.to_uom_id}`)}
                          >
                            <Plus size={13} /> Create Conversion Rule
                          </button>
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={handleConvert}
                        disabled={converting || !conversionInput.to_uom_id}
                        className="primary-btn-3d clp-save-btn-compact"
                        style={{ width: '100%' }}
                      >
                        <span className="button-outer" style={{ width: '100%' }}>
                          <span className="button-inner" style={{ width: '100%' }}>
                            <span>
                              {converting ? (
                                <>
                                  <RefreshCw size={13} style={{ animation: 'spin 1s linear infinite' }} />
                                  <span>Converting...</span>
                                </>
                              ) : (
                                <span>Convert</span>
                              )}
                            </span>
                          </span>
                        </span>
                      </button>
                    </div>

                    {conversionResult && (
                      <div style={{
                        marginTop: '14px',
                        padding: '12px',
                        background: 'rgba(22, 163, 74, 0.08)',
                        borderRadius: '8px',
                        border: '1px solid rgba(22, 163, 74, 0.25)'
                      }}>
                        <div style={{ fontSize: '11.5px', color: '#16a34a', fontWeight: '600', marginBottom: '2px' }}>
                          Conversion Result
                        </div>
                        <div style={{ fontSize: '16px', fontWeight: '700', color: 'var(--clp-text-primary, #1e293b)' }}>
                          {conversionResult.qty} {conversionResult.from_uom_name} = {conversionResult.converted_qty} {conversionResult.to_uom_name}
                        </div>
                        <div style={{ fontSize: '11.5px', color: 'var(--clp-text-secondary, #64748b)', marginTop: '2px' }}>
                          Factor: {conversionResult.conversion_factor}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <ItemUOMConversion defaultUomId={uom?.id} />
          )}
        </div>
      </div>
    </div>
  );
}




