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
            <div style={{ padding: '8px', borderBottom: '1px solid #e2e8f0' }}>
              <div style={{ position: 'relative' }}>
                <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                <input
                  type="text"
                  placeholder="Search UOM..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 8px 8px 32px',
                    border: '1px solid #e2e8f0',
                    borderRadius: '6px',
                    fontSize: '13px',
                    outline: 'none'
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
                      padding: '10px 16px',
                      cursor: 'pointer',
                      borderBottom: '1px solid #f1f5f9',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: '500', color: '#0f172a' }}>{opt.uom_name}</div>
                      {opt.uom_short_name && (
                        <div style={{ fontSize: '12px', color: '#94a3b8' }}>{opt.uom_short_name}</div>
                      )}
                    </div>
                    <span style={{ fontSize: '12px', color: '#94a3b8' }}>{opt.uom_type || '—'}</span>
                  </div>
                ))
              ) : (
                <div style={{ padding: '20px', textAlign: 'center', color: '#94a3b8' }}>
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
    <div style={{ padding: '32px 40px', background: '#f8fafc', minHeight: '100vh' }}>
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        .customer-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
          overflow: visible;
          position: relative;
        }
        .customer-label {
          font-size: 12px;
          font-weight: 700;
          color: #475569;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        .customer-label-required::after {
          content: ' *';
          color: #ef4444;
        }
        .customer-input {
          height: 46px;
          padding: 0 18px;
          border: 1.5px solid #e2e8f0;
          border-radius: 12px;
          font-size: 15px;
          font-family: 'DM Sans', sans-serif;
          color: #1e293b;
          background: #fff;
          outline: none;
          transition: all 0.2s;
          width: 100%;
          box-sizing: border-box;
        }
        .customer-input:focus {
          border-color: #0e8a66;
          box-shadow: 0 0 0 3px rgba(14, 138, 102, 0.1);
        }
        .dropdown-list {
          position: fixed !important;
          z-index: 99999 !important;
          background: #ffffff;
          border: 1.5px solid #e2e8f0;
          border-radius: 12px;
          box-shadow: 0 10px 25px rgba(0,0,0,0.1);
          max-height: 280px;
          overflow-y: auto;
          min-width: 200px;
        }
        .dropdown-item {
          padding: 12px 18px;
          cursor: pointer;
          font-size: 14px;
          border-bottom: 1px solid #f1f5f9;
          transition: all 0.15s;
        }
        .dropdown-item:hover {
          background: #f8fafc;
          color: #0e8a66;
        }
      `}</style>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <button
            onClick={() => navigate('/uom')}
            style={{
              padding: '8px 12px',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              background: 'white',
              cursor: 'pointer'
            }}
          >
            <ChevronLeft size={18} />
          </button>
          <div>
            <h1 style={{ fontSize: '24px', fontWeight: '700', color: '#0f172a', margin: '0 0 4px 0' }}>
              {uom.uom_name}
            </h1>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '14px', color: '#64748b' }}>
                {uom.uom_short_name && `(${uom.uom_short_name})`}
                {uom.uom_code && ` — ${uom.uom_code}`}
              </span>
              <span style={{
                padding: '4px 12px',
                borderRadius: '20px',
                fontSize: '12px',
                fontWeight: '500',
                background: uom.is_active ? '#f0fdf4' : '#fef2f2',
                color: uom.is_active ? '#16a34a' : '#dc2626',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px'
              }}>
                {uom.is_active ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
                {uom.is_active ? 'Active' : 'Inactive'}
              </span>
              <span style={{
                padding: '4px 12px',
                borderRadius: '20px',
                fontSize: '12px',
                fontWeight: '500',
                background: '#f1f5f9',
                color: '#475569'
              }}>
                Level {uom.packaging_level}
              </span>
              {isDirty && (
                <span style={{
                  padding: '4px 12px',
                  borderRadius: '20px',
                  fontSize: '12px',
                  fontWeight: '500',
                  background: '#fffbeb',
                  color: '#d97706'
                }}>
                  Unsaved Changes
                </span>
              )}
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          {!isEditing ? (
            <>
              <button
                onClick={handleDelete}
                style={{
                  padding: '10px 20px',
                  background: '#ef4444',
                  color: 'white',
                  border: 'none',
                  borderRadius: '10px',
                  fontWeight: '600',
                  fontSize: '14px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <Trash2 size={18} /> Delete
              </button>
              <button
                onClick={() => setIsEditing(true)}
                style={{
                  padding: '10px 20px',
                  background: '#0e8a66',
                  color: 'white',
                  border: 'none',
                  borderRadius: '10px',
                  fontWeight: '600',
                  fontSize: '14px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <Edit3 size={18} /> Edit
              </button>
            </>
          ) : (
            <>
              <button
                onClick={handleCancel}
                style={{
                  padding: '10px 20px',
                  background: 'white',
                  border: '1px solid #e2e8f0',
                  borderRadius: '10px',
                  fontWeight: '600',
                  fontSize: '14px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  color: '#64748b'
                }}
              >
                <X size={18} /> Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                style={{
                  padding: '10px 20px',
                  background: '#0e8a66',
                  color: 'white',
                  border: 'none',
                  borderRadius: '10px',
                  fontWeight: '600',
                  fontSize: '14px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  opacity: saving ? 0.7 : 1
                }}
              >
                <Save size={18} /> {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </>
          )}
          <div style={{ position: "relative" }} ref={moreMenuRef}>
            <button
              type="button"
              style={{
                padding: "10px",
                border: "1px solid #e2e8f0",
                borderRadius: "10px",
                background: "white",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#64748b"
              }}
              onClick={() => setIsMoreMenuOpen(prev => !prev)}
              title="More Options"
            >
              <MoreVertical size={18} />
            </button>
            {isMoreMenuOpen && (
              <div
                style={{
                  position: "absolute",
                  right: 0,
                  top: "100%",
                  marginTop: "4px",
                  background: "#fff",
                  border: "1px solid #e5e7eb",
                  borderRadius: "8px",
                  boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)",
                  zIndex: 50,
                  minWidth: "160px",
                  overflow: "hidden"
                }}
              >
                <button
                  type="button"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    width: "100%",
                    padding: "10px 14px",
                    border: "none",
                    background: "none",
                    cursor: "pointer",
                    fontSize: "13px",
                    color: "#374151",
                    textAlign: "left"
                  }}
                  onClick={() => {
                    setIsMoreMenuOpen(false);
                    handleOpenCustomize();
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = "#f3f4f6"}
                  onMouseLeave={e => e.currentTarget.style.background = "none"}
                >
                  <Settings size={14} />
                  <span>Customize Form</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ borderBottom: '1px solid #e2e8f0', marginBottom: '24px' }}>
        <div style={{ display: 'flex', gap: '24px' }}>
          <button
            onClick={() => setActiveTab("details")}
            style={{
              padding: '12px 0',
              border: 'none',
              background: 'transparent',
              borderBottom: activeTab === "details" ? '2px solid #0e8a66' : '2px solid transparent',
              fontWeight: activeTab === "details" ? '600' : '400',
              color: activeTab === "details" ? '#0e8a66' : '#64748b',
              cursor: 'pointer',
              fontSize: '14px'
            }}
          > {getDoctypeAlias('UOM')} Details </button>
          <button
            onClick={() => setActiveTab("items")}
            style={{
              padding: '12px 0',
              border: 'none',
              background: 'transparent',
              borderBottom: activeTab === "items" ? '2px solid #0e8a66' : '2px solid transparent',
              fontWeight: activeTab === "items" ? '600' : '400',
              color: activeTab === "items" ? '#0e8a66' : '#64748b',
              cursor: 'pointer',
              fontSize: '14px'
            }}
          >
            Item Mappings
          </button>
        </div>
      </div>

      {/* Content based on active tab */}
      {activeTab === "details" ? (
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px', alignItems: 'start' }}>
          {/* Main Content */}
          <div>
            {/* Basic Information */}
            {uomCustom?.isSectionVisible("basic_info") && (
            <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '24px', marginBottom: '24px' }} data-section="basic_info">
              <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#0f172a', margin: '0 0 16px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Tag size={18} /> {uomCustom?.getSectionLabel("basic_info", "Basic Information")}
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '20px' }}>
                {!uomCustom?.isFieldHidden("uom_name") && (
                <div data-fieldname="uom_name" data-fieldtype="Data" data-original-label="UOM Name">
                  <div style={{ fontSize: '11px', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>
                    {uomCustom?.getFieldLabel("uom_name", "UOM Name")}
                    {uomCustom?.isFieldRequired("uom_name") !== false && <span style={{ color: '#ef4444' }}> *</span>}
                  </div>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editData.uom_name}
                      onChange={e => handleEditChange('uom_name', e.target.value)}
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        border: '1.5px solid #e2e8f0',
                        borderRadius: '8px',
                        fontSize: '14px',
                        outline: 'none'
                      }}
                    />
                  ) : (
                    <div style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b' }}>{uom.uom_name}</div>
                  )}
                </div>
                )}
                {!uomCustom?.isFieldHidden("uom_short_name") && (
                <div data-fieldname="uom_short_name" data-fieldtype="Data" data-original-label="Short Name">
                  <div style={{ fontSize: '11px', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>
                    {uomCustom?.getFieldLabel("uom_short_name", "Short Name")}
                    {uomCustom?.isFieldRequired("uom_short_name") && <span style={{ color: '#ef4444' }}> *</span>}
                  </div>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editData.uom_short_name}
                      onChange={e => handleEditChange('uom_short_name', e.target.value)}
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        border: '1.5px solid #e2e8f0',
                        borderRadius: '8px',
                        fontSize: '14px',
                        outline: 'none'
                      }}
                    />
                  ) : (
                    <div style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b' }}>{uom.uom_short_name || '—'}</div>
                  )}
                </div>
                )}
                {!uomCustom?.isFieldHidden("uom_code") && (
                <div data-fieldname="uom_code" data-fieldtype="Data" data-original-label="UOM Code">
                  <div style={{ fontSize: '11px', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>
                    {uomCustom?.getFieldLabel("uom_code", "UOM Code")}
                    {uomCustom?.isFieldRequired("uom_code") && <span style={{ color: '#ef4444' }}> *</span>}
                  </div>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editData.uom_code}
                      onChange={e => handleEditChange('uom_code', e.target.value)}
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        border: '1.5px solid #e2e8f0',
                        borderRadius: '8px',
                        fontSize: '14px',
                        outline: 'none'
                      }}
                    />
                  ) : (
                    <div style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b' }}>{uom.uom_code || '—'}</div>
                  )}
                </div>
                )}
                {!uomCustom?.isFieldHidden("uom_type") && (
                <div data-fieldname="uom_type" data-fieldtype="Select" data-original-label="UOM Type">
                  <div style={{ fontSize: '11px', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>
                    {uomCustom?.getFieldLabel("uom_type", "UOM Type")}
                    {uomCustom?.isFieldRequired("uom_type") && <span style={{ color: '#ef4444' }}> *</span>}
                  </div>
                  {isEditing ? (
                    <select
                      value={editData.uom_type}
                      onChange={e => handleEditChange('uom_type', e.target.value)}
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        border: '1.5px solid #e2e8f0',
                        borderRadius: '8px',
                        fontSize: '14px',
                        outline: 'none'
                      }}
                    >
                      <option value="">Select Type</option>
                      <option value="Packaging">Packaging</option>
                      <option value="Weight">Weight</option>
                      <option value="Volume">Volume</option>
                      <option value="Length">Length</option>
                      <option value="Time">Time</option>
                      <option value="Count">Count</option>
                    </select>
                  ) : (
                    <div style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b' }}>
                      {uom.uom_type ? (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                          {getUOMTypeIcon(uom.uom_type)}
                          {uom.uom_type}
                        </span>
                      ) : '—'}
                    </div>
                  )}
                </div>
                )}
                {!uomCustom?.isFieldHidden("description") && (
                <div style={{ gridColumn: 'span 2' }} data-fieldname="description" data-fieldtype="Text" data-original-label="Description">
                  <div style={{ fontSize: '11px', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>
                    {uomCustom?.getFieldLabel("description", "Description")}
                    {uomCustom?.isFieldRequired("description") && <span style={{ color: '#ef4444' }}> *</span>}
                  </div>
                  {isEditing ? (
                    <textarea
                      value={editData.description}
                      onChange={e => handleEditChange('description', e.target.value)}
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        border: '1.5px solid #e2e8f0',
                        borderRadius: '8px',
                        fontSize: '14px',
                        outline: 'none',
                        minHeight: '60px',
                        resize: 'vertical'
                      }}
                    />
                  ) : (
                    <div style={{ fontSize: '14px', color: '#64748b' }}>{uom.description || 'No description'}</div>
                  )}
                </div>
                )}
                {renderCustomFieldsForSection("basic_info")}
              </div>
            </div>
            )}

            {/* Classifications */}
            {uomCustom?.isSectionVisible("roles") && (
            <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '24px', marginBottom: '24px' }} data-section="roles">
              <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#0f172a', margin: '0 0 16px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Package size={18} /> {uomCustom?.getSectionLabel("roles", "Roles & Classifications")}
              </h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {isEditing ? (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
                    {!uomCustom?.isFieldHidden("is_inventory_uom") && (
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: '#475569' }} data-fieldname="is_inventory_uom" data-fieldtype="Check" data-original-label="Inventory UOM">
                      <input
                        type="checkbox"
                        checked={editData.is_inventory_uom}
                        onChange={e => handleEditChange('is_inventory_uom', e.target.checked)}
                      /> {uomCustom?.getFieldLabel("is_inventory_uom", "Inventory UOM")}
                    </label>
                    )}
                    {!uomCustom?.isFieldHidden("is_packaging_uom") && (
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: '#475569' }} data-fieldname="is_packaging_uom" data-fieldtype="Check" data-original-label="Packaging UOM">
                      <input
                        type="checkbox"
                        checked={editData.is_packaging_uom}
                        onChange={e => handleEditChange('is_packaging_uom', e.target.checked)}
                      /> {uomCustom?.getFieldLabel("is_packaging_uom", "Packaging UOM")}
                    </label>
                    )}
                    {!uomCustom?.isFieldHidden("is_weight_uom") && (
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: '#475569' }} data-fieldname="is_weight_uom" data-fieldtype="Check" data-original-label="Weight UOM">
                      <input
                        type="checkbox"
                        checked={editData.is_weight_uom}
                        onChange={e => handleEditChange('is_weight_uom', e.target.checked)}
                      /> {uomCustom?.getFieldLabel("is_weight_uom", "Weight UOM")}
                    </label>
                    )}
                    {!uomCustom?.isFieldHidden("is_volume_uom") && (
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: '#475569' }} data-fieldname="is_volume_uom" data-fieldtype="Check" data-original-label="Volume UOM">
                      <input
                        type="checkbox"
                        checked={editData.is_volume_uom}
                        onChange={e => handleEditChange('is_volume_uom', e.target.checked)}
                      /> {uomCustom?.getFieldLabel("is_volume_uom", "Volume UOM")}
                    </label>
                    )}
                    {!uomCustom?.isFieldHidden("is_sales_uom") && (
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: '#475569' }} data-fieldname="is_sales_uom" data-fieldtype="Check" data-original-label="Sales UOM">
                      <input
                        type="checkbox"
                        checked={editData.is_sales_uom}
                        onChange={e => handleEditChange('is_sales_uom', e.target.checked)}
                      /> {uomCustom?.getFieldLabel("is_sales_uom", "Sales UOM")}
                    </label>
                    )}
                    {!uomCustom?.isFieldHidden("is_purchase_uom") && (
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: '#475569' }} data-fieldname="is_purchase_uom" data-fieldtype="Check" data-original-label="Purchase UOM">
                      <input
                        type="checkbox"
                        checked={editData.is_purchase_uom}
                        onChange={e => handleEditChange('is_purchase_uom', e.target.checked)}
                      /> {uomCustom?.getFieldLabel("is_purchase_uom", "Purchase UOM")}
                    </label>
                    )}
                  </div>
                ) : (
                  <>
                    {!uomCustom?.isFieldHidden("is_inventory_uom") && uom.is_inventory_uom && <span className="classification-tag"><CheckCircle2 size={14} color="#16a34a" /> {uomCustom?.getFieldLabel("is_inventory_uom", "Inventory UOM")}</span>}
                    {!uomCustom?.isFieldHidden("is_packaging_uom") && uom.is_packaging_uom && <span className="classification-tag"><CheckCircle2 size={14} color="#d97706" /> {uomCustom?.getFieldLabel("is_packaging_uom", "Packaging UOM")}</span>}
                    {!uomCustom?.isFieldHidden("is_weight_uom") && uom.is_weight_uom && <span className="classification-tag"><CheckCircle2 size={14} color="#9333ea" /> {uomCustom?.getFieldLabel("is_weight_uom", "Weight UOM")}</span>}
                    {!uomCustom?.isFieldHidden("is_volume_uom") && uom.is_volume_uom && <span className="classification-tag"><CheckCircle2 size={14} color="#2563eb" /> {uomCustom?.getFieldLabel("is_volume_uom", "Volume UOM")}</span>}
                    {!uomCustom?.isFieldHidden("is_sales_uom") && uom.is_sales_uom && <span className="classification-tag"><CheckCircle2 size={14} color="#16a34a" /> {uomCustom?.getFieldLabel("is_sales_uom", "Sales UOM")}</span>}
                    {!uomCustom?.isFieldHidden("is_purchase_uom") && uom.is_purchase_uom && <span className="classification-tag"><CheckCircle2 size={14} color="#d97706" /> {uomCustom?.getFieldLabel("is_purchase_uom", "Purchase UOM")}</span>}
                    {!uom.is_inventory_uom && !uom.is_packaging_uom && !uom.is_weight_uom && 
                     !uom.is_volume_uom && !uom.is_sales_uom && !uom.is_purchase_uom && (
                      <span className="classification-tag" style={{ color: '#94a3b8' }}>No classifications set</span>
                    )}
                  </>
                )}
                {renderCustomFieldsForSection("roles")}
              </div>
            </div>
            )}

            {/* Conversion Rules */}
            <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '24px', marginBottom: '24px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#0f172a', margin: '0 0 16px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Link size={18} /> Conversion Rules
              </h3>
              {uom.conversions && uom.conversions.length > 0 ? (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                        <th style={{ padding: '10px 16px', textAlign: 'left', fontSize: '11px', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>From</th>
                        <th style={{ padding: '10px 16px', textAlign: 'center', fontSize: '11px', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>✕</th>
                        <th style={{ padding: '10px 16px', textAlign: 'left', fontSize: '11px', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>To</th>
                        <th style={{ padding: '10px 16px', textAlign: 'center', fontSize: '11px', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Factor</th>
                        <th style={{ padding: '10px 16px', textAlign: 'center', fontSize: '11px', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {uom.conversions.map((conv, index) => (
                        <tr key={index} style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ padding: '10px 16px', fontWeight: '500', color: '#1e293b' }}>{uom.uom_name}</td>
                          <td style={{ padding: '10px 16px', textAlign: 'center' }}><ArrowRight size={14} color="#94a3b8" /></td>
                          <td style={{ padding: '10px 16px', color: '#64748b' }}>{conv.to_uom_name || conv.to_uom_id}</td>
                          <td style={{ padding: '10px 16px', textAlign: 'center', fontWeight: '600', color: '#1e293b' }}>{conv.conversion_factor}</td>
                          <td style={{ padding: '10px 16px', textAlign: 'center' }}>
                            <span style={{
                              padding: '2px 8px',
                              borderRadius: '12px',
                              fontSize: '11px',
                              fontWeight: '500',
                              background: conv.is_active ? '#f0fdf4' : '#fef2f2',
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
                <div style={{ padding: '24px', textAlign: 'center', color: '#94a3b8', border: '1px dashed #e2e8f0', borderRadius: '8px' }}>
                  No conversion rules defined
                </div>
              )}
            </div>

            {/* Barcodes */}
            {uom.barcodes && uom.barcodes.length > 0 && (
              <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '24px', marginBottom: '24px' }}>
                <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#0f172a', margin: '0 0 16px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Barcode size={18} /> Barcodes
                </h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {uom.barcodes.map((barcode, index) => (
                    <div key={index} style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '6px 12px',
                      background: '#f1f5f9',
                      borderRadius: '6px',
                      border: '1px solid #e2e8f0'
                    }}>
                      <Barcode size={14} color="#64748b" />
                      <span style={{ fontSize: '13px', fontWeight: '500' }}>{barcode.barcode}</span>
                      <span style={{
                        padding: '2px 8px',
                        borderRadius: '12px',
                        fontSize: '10px',
                        fontWeight: '500',
                        background: barcode.is_active ? '#f0fdf4' : '#fef2f2',
                        color: barcode.is_active ? '#16a34a' : '#dc2626'
                      }}>
                        {barcode.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Custom Sections */}
            {uomCustom?.getCustomSections?.()?.map(renderCustomSection)}
          </div>

          {/* Right Sidebar */}
          <div>
            {/* Packaging Hierarchy */}
            {hierarchy && (
              <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '24px', marginBottom: '24px' }}>
                <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#0f172a', margin: '0 0 16px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Layers size={18} /> Packaging Hierarchy
                </h3>
                <div style={{ padding: '4px' }}>
                  {hierarchy.hierarchy.map((item, index) => (
                    <div key={index} style={{
                      display: 'flex',
                      alignItems: 'center',
                      padding: '8px 12px',
                      marginLeft: `${item.packaging_level * 20}px`,
                      borderLeft: index > 0 ? '2px solid #e2e8f0' : 'none',
                      marginBottom: '4px'
                    }}>
                      <Box size={16} style={{ marginRight: '8px', color: '#64748b' }} />
                      <span style={{ fontSize: '14px', fontWeight: '500', color: '#1e293b' }}>{item.uom_name}</span>
                      <span style={{ fontSize: '12px', color: '#94a3b8', marginLeft: '8px' }}>
                        — {item.cumulative_factor_from_base}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {/* Conversion Calculator */}
            <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '24px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#0f172a', margin: '0 0 16px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Scale size={18} /> Conversion Calculator
              </h3>
              <div style={{ display: 'grid', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#475569', marginBottom: '4px' }}>Quantity</label>
                  <input
                    type="number"
                    value={conversionInput.from_qty}
                    onChange={e => setConversionInput({ ...conversionInput, from_qty: parseFloat(e.target.value) || 1 })}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px',
                      fontSize: '14px',
                      outline: 'none'
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#475569', marginBottom: '4px' }}>From UOM</label>
                  <input
                    type="text"
                    value={uom.uom_name}
                    disabled
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px',
                      fontSize: '14px',
                      outline: 'none',
                      background: '#f1f5f9'
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#475569', marginBottom: '4px' }}>To UOM</label>
                  <SearchableSelect
                    options={allUOMs}
                    value={conversionInput.to_uom_id}
                    onChange={(val) => setConversionInput({ ...conversionInput, to_uom_id: val })}
                    placeholder="Search and select UOM..."
                  />
                </div>

                {/* Error Message - separate from the button */}
                {conversionError && (
                  <div style={{
                    padding: '8px 12px',
                    background: '#fef2f2',
                    color: '#991b1b',
                    borderRadius: '6px',
                    border: '1px solid #fecaca',
                    fontSize: '13px'
                  }}>
                    {conversionError}
                  </div>
                )}

                {/* Create Conversion Button - separate from error message */}
                {conversionError && conversionError.includes("No conversion path found") && (
                  <div>
                    <button
                      onClick={() => {
                        navigate(`/uom/conversions?from=${conversionInput.from_uom_id}&to=${conversionInput.to_uom_id}`);
                      }}
                      style={{
                        padding: '8px 16px',
                        background: '#f59e0b',
                        color: 'white',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontSize: '13px',
                        fontWeight: '500',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px'
                      }}
                    >
                      <Plus size={14} /> Create Conversion Rule
                    </button>
                  </div>
                )}

                <button
                  onClick={handleConvert}
                  disabled={converting || !conversionInput.to_uom_id}
                  style={{
                    padding: '10px',
                    background: '#0e8a66',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    fontWeight: '600',
                    fontSize: '14px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    opacity: converting || !conversionInput.to_uom_id ? 0.6 : 1
                  }}
                >
                  {converting ? (
                    <>
                      <RefreshCw size={16} style={{ animation: 'spin 1s linear infinite' }} />
                      Converting...
                    </>
                  ) : (
                    'Convert'
                  )}
                </button>
              </div>

              {conversionResult && (
                <div style={{
                  marginTop: '16px',
                  padding: '16px',
                  background: '#f0fdf4',
                  borderRadius: '8px',
                  border: '1px solid #bbf7d0'
                }}>
                  <div style={{ fontSize: '14px', color: '#166534', fontWeight: '500', marginBottom: '4px' }}>
                    Conversion Result
                  </div>
                  <div style={{ fontSize: '20px', fontWeight: '700', color: '#1e293b' }}>
                    {conversionResult.qty} {conversionResult.from_uom_name} = {conversionResult.converted_qty} {conversionResult.to_uom_name}
                  </div>
                  <div style={{ fontSize: '13px', color: '#64748b', marginTop: '4px' }}>
                    Factor: {conversionResult.conversion_factor}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Item Mappings Tab */
        <ItemUOMConversion />
      )}

      {showCustomizeModal && (
        <CustomizeFormModal
          isOpen={showCustomizeModal}
          onClose={() => setShowCustomizeModal(false)}
          onSave={() => {
            setShowCustomizeModal(false);
            uomCustom?.refetch();
          }}
          docType="UOM"
          initialSections={discoveredSections}
          defaultSections={discoveredSections}
        />
      )}
    </div>
  );
}




