import "../../styles/clp-theme.css";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import {
  CreditCard,
  Building2,
  CheckCircle2,
  XCircle,
  Printer,
  Edit3,
  Trash2,
  Plus,
  AlertCircle,
  ChevronDown,
  MoreVertical,
  Settings
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import CompanyCreateModal from "../company/CompanyCreateModal";
import AccountModal from "../accounts/AccountModal";
import CustomizeFormModal from "../CustomizeFormModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import DynamicCustomField from "../common/DynamicCustomField";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";

// Reusable SearchableSelect component for account mapping
function SearchableSelect({
  options = [],
  value,
  onChange,
  placeholder = "Select account...",
  entityName = "Account",
  loading = false,
  disabled = false,
  onCreateNew,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const dropdownRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) {
      setSearchTerm("");
    }
  }, [isOpen]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        dropdownRef.current && !dropdownRef.current.contains(event.target) &&
        inputRef.current && !inputRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, []);

  const displayValue = isOpen ? searchTerm : (value || "");

  const filteredOptions = (options || []).filter(opt => {
    if (!opt) return false;
    const str = opt.toString();
    return str.toLowerCase().includes((isOpen ? searchTerm : "").toLowerCase());
  });

  return (
    <div style={{ position: 'relative', width: '100%' }}>
      <input
        ref={inputRef}
        type="text"
        className="clp-input"
        value={displayValue}
        onFocus={() => !loading && !disabled && setIsOpen(true)}
        onClick={() => !loading && !disabled && setIsOpen(true)}
        onChange={(e) => {
          const val = e.target.value;
          setSearchTerm(val);
          if (!isOpen) setIsOpen(true);
          if (val === "") {
            onChange("");
          }
        }}
        placeholder={loading ? `Loading ${entityName}...` : placeholder}
        disabled={disabled || loading}
        autoComplete="off"
        style={{ paddingRight: '32px' }}
      />
      <ChevronDown
        size={14}
        style={{
          position: 'absolute',
          right: 10,
          top: '50%',
          transform: `translateY(-50%) ${isOpen ? 'rotate(180deg)' : ''}`,
          transition: 'transform 0.2s ease',
          pointerEvents: 'none',
          color: 'var(--clp-text-muted, #94a3b8)'
        }}
      />
      {isOpen && !loading && !disabled && (
        <div
          ref={dropdownRef}
          className="searchable-select-menu"
          style={{
            position: 'absolute',
            top: 'calc(100% + 4px)',
            left: 0,
            right: 0,
            zIndex: 1100,
            background: 'var(--clp-card-bg, #ffffff)',
            border: '1px solid var(--clp-border, #e2e8f0)',
            borderRadius: '8px',
            boxShadow: 'var(--clp-card-shadow, 0 4px 12px rgba(0,0,0,0.15))',
            maxHeight: '220px',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden'
          }}
        >
          <div className="searchable-select-options" style={{ flex: 1, overflowY: 'auto', maxHeight: '200px' }}>
            {filteredOptions.length > 0 ? (
              filteredOptions.map((opt) => (
                <div
                  key={opt}
                  className="searchable-select-item"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    onChange(opt);
                    setIsOpen(false);
                    setSearchTerm("");
                  }}
                  style={{
                    padding: "9px 12px",
                    cursor: "pointer",
                    fontSize: "12.5px",
                    color: "var(--clp-text-primary, #334155)",
                    borderBottom: "1px solid var(--clp-border-subtle, #f1f5f9)",
                    backgroundColor: "transparent",
                    transition: "background 0.15s ease"
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "var(--clp-card-hover, #f8fafc)"}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
                >
                  {opt}
                </div>
              ))
            ) : (
              <div className="searchable-select-empty" style={{ padding: "10px 12px", color: "var(--clp-text-muted, #94a3b8)", fontSize: "12.5px", fontStyle: "italic" }}>
                No matches found
              </div>
            )}
          </div>

          {onCreateNew && (
            <div
              className="searchable-select-action"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                setIsOpen(false);
                setSearchTerm("");
                onCreateNew();
              }}
              style={{
                borderTop: "1px solid var(--clp-border-subtle, #f1f5f9)",
                background: "var(--clp-bg-subtle, #f8fafc)",
                padding: "9px 12px",
                cursor: "pointer",
                fontSize: "12.5px",
                fontWeight: 600,
                color: "#0e8a66",
                display: "flex",
                alignItems: "center",
                gap: "6px",
                transition: "background 0.15s ease",
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "var(--clp-card-hover, #edf8f4)"}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "var(--clp-bg-subtle, #f8fafc)"}
            >
              <Plus size={14} />
              <span>+ Create {getDoctypeAlias('New')} {entityName}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const INITIAL_FORM = {
  mode_name: "",
  type: "",
  description: "",
  is_active: true,
  account_mappings: [{ company_id: "", company_name: "", account_name: "" }],
  custom_fields: {}
};

export default function ModeOfPaymentDetail({
  isModal = false,
  onClose,
  onSuccess,
  initialData = null,
  isEditing: propIsEditing = false
}) {
  const params = useParams();
  const id = isModal ? (initialData?.id || 'new') : (params.id || 'new');
  const navigate = useNavigate();
  const location = useLocation();

  const [mode, setMode] = useState(initialData || null);
  const [loading, setLoading] = useState(!initialData && id !== 'new');
  const [isEditing, setIsEditing] = useState(propIsEditing || id === 'new');
  const [editForm, setEditForm] = useState(
    initialData
      ? {
        mode_name: initialData.mode_name || "",
        type: initialData.type || "",
        description: initialData.description || "",
        is_active: initialData.is_active !== undefined ? initialData.is_active : true,
        account_mappings: initialData.account_mappings?.length
          ? initialData.account_mappings
          : [{ company_id: "", company_name: "", account_name: "" }],
        custom_fields: initialData.custom_fields || {}
      }
      : INITIAL_FORM
  );
  const [companies, setCompanies] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [showCompanyModal, setShowCompanyModal] = useState(false);
  const [showAccountModal, setShowAccountModal] = useState(false);
  const [targetRowIndex, setTargetRowIndex] = useState(null);
  const [canWrite, setCanWrite] = useState(false);
  const [canDelete, setCanDelete] = useState(false);
  const [permissionsLoaded, setPermissionsLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Customization
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [discoveredSections, setDiscoveredSections] = useState(null);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const moreMenuRef = useRef(null);

  const modeOfPaymentCustom = useDocTypeCustomization("Mode of Payment", {
    entityType: "Mode of Payment",
    entityId: id !== 'new' ? id : null,
    form: editForm,
    setForm: setEditForm,
    custom_fields: editForm.custom_fields,
    onCustomFieldsChange: (nextCustom) => {
      setEditForm(prev => ({
        ...prev,
        custom_fields: typeof nextCustom === 'function' ? nextCustom(prev.custom_fields || {}) : nextCustom
      }));
    }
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
      const formEl = document.querySelector(".clp-form-column") || document.querySelector(".clp-page") || document.querySelector("form");
      if (formEl) {
        const layout = discoverFormLayoutFromDOM(formEl, "Mode of Payment");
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
    setEditForm(prev => ({
      ...prev,
      custom_fields: {
        ...(prev.custom_fields || {}),
        [fieldname]: value
      }
    }));
  };

  const renderCustomFieldsForSection = (sectionKey) => {
    const fields = modeOfPaymentCustom?.getSectionCustomFields?.(sectionKey) || [];
    if (!fields.length) return null;
    return fields.map(cf => (
      <div key={cf.fieldname} className="clp-form-group" data-fieldname={cf.fieldname} data-fieldtype={cf.fieldtype || "Data"} data-original-label={cf.label || cf.fieldname}>
        <label className={`clp-label ${cf.required ? 'clp-label-required' : ''}`}>
          {cf.label || cf.fieldname} {cf.required && <span className="clp-required-star">*</span>}
        </label>
        {isEditing ? (
          <DynamicCustomField
            field={cf}
            value={editForm?.custom_fields?.[cf.fieldname]}
            onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
            disabled={Boolean(cf.read_only)}
          />
        ) : (
          <div className="mop-readonly-val">
            {String(mode?.custom_fields?.[cf.fieldname] ?? editForm?.custom_fields?.[cf.fieldname] ?? '—')}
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
      <div key={sec.key || sec._uid} className="clp-section-card" data-section={sec.key || sec._uid} data-custom-section="true">
        <div className="clp-section-header">
          <div className="clp-section-header-left">
            <div className="clp-section-title-wrap">
              <h3 className="clp-section-title">{sec.label || 'Custom Section'}</h3>
            </div>
          </div>
        </div>
        <div className="clp-section-body">
          <div className="clp-grid-2">
            {customFields.map((cf) => (
              <div key={cf.fieldname} className="clp-form-group" data-fieldname={cf.fieldname} data-fieldtype={cf.fieldtype || "Data"} data-original-label={cf.label || cf.fieldname}>
                <label className={`clp-label ${cf.required ? 'clp-label-required' : ''}`}>
                  {cf.label || cf.fieldname} {cf.required && <span className="clp-required-star">*</span>}
                </label>
                {isEditing ? (
                  <DynamicCustomField
                    field={cf}
                    value={editForm?.custom_fields?.[cf.fieldname]}
                    onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                    disabled={Boolean(cf.read_only)}
                  />
                ) : (
                  <div className="mop-readonly-val">
                    {String(mode?.custom_fields?.[cf.fieldname] ?? editForm?.custom_fields?.[cf.fieldname] ?? '—')}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const token = localStorage.getItem('access_token') || localStorage.getItem('token');

  const fetchMode = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/mode-of-payment/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setMode(data);
        setEditForm({
          mode_name: data.mode_name || "",
          type: data.type || "",
          description: data.description || "",
          is_active: data.is_active !== undefined ? data.is_active : true,
          account_mappings: data.account_mappings?.length
            ? data.account_mappings
            : [{ company_id: "", company_name: "", account_name: "" }],
          custom_fields: data.custom_fields || {}
        });
      }
    } catch (err) {
      console.error("Error fetching mode:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCompanies = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/companies`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setCompanies(data);
      }
    } catch (err) {
      console.error("Error fetching companies:", err);
    }
  };

  const fetchAccounts = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/accounts?is_group=true&limit=1000`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setAccounts(data);
      }
    } catch (err) {
      console.error("Error fetching accounts:", err);
    }
  };

  useEffect(() => {
    const checkPermissions = async () => {
      const t = localStorage.getItem('access_token');
      if (!t) {
        setPermissionsLoaded(true);
        return;
      }
      try {
        const decoded = JSON.parse(atob(t.split('.')[1]));
        const res = await fetch(`${API_BASE_URL}/role-permissions/${decoded.role}`, {
          headers: { Authorization: `Bearer ${t}` }
        });
        const data = await res.json();
        const perm = data.permissions?.find(p => p.doctype === "ModeOfPayment");
        setCanWrite(perm?.can_write || false);
        setCanDelete(perm?.can_delete || false);
        setPermissionsLoaded(true);
      } catch (err) {
        console.error("Permission check failed:", err);
        setPermissionsLoaded(true);
      }
    };

    checkPermissions();
    fetchCompanies();
    fetchAccounts();
  }, []);

  useEffect(() => {
    if (initialData) {
      setMode(initialData);
      setEditForm({
        mode_name: initialData.mode_name || "",
        type: initialData.type || "",
        description: initialData.description || "",
        is_active: initialData.is_active !== undefined ? initialData.is_active : true,
        account_mappings: initialData.account_mappings?.length
          ? initialData.account_mappings
          : [{ company_id: "", company_name: "", account_name: "" }]
      });
      setIsEditing(propIsEditing || id === 'new');
      setLoading(false);
    } else if (id !== 'new') {
      fetchMode();
    } else {
      setIsEditing(true);
      setMode({});
      setLoading(false);
    }
  }, [id, initialData]);

  const handleSave = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    if (!editForm.mode_name.trim()) {
      setError("Mode of payment name is required");
      setSaving(false);
      return;
    }

    const customErrors = modeOfPaymentCustom?.validateRequiredFields?.(editForm.custom_fields);
    if (customErrors && Object.keys(customErrors).length > 0) {
      setError(Object.values(customErrors)[0]);
      setSaving(false);
      return;
    }

    const filteredMappings = (editForm.account_mappings || [])
      .filter(mapping => mapping.company_id || mapping.account_name)
      .map(mapping => {
        const row = { ...mapping };
        if (row.company_id && !row.company_name) {
          const comp = companies.find(c => String(c.id) === String(row.company_id));
          if (comp) row.company_name = comp.company_name;
        }
        return row;
      });

    try {
      const isNew = id === 'new';
      const url = isNew ? `${API_BASE_URL}/mode-of-payment` : `${API_BASE_URL}/mode-of-payment/${id}`;
      const method = isNew ? "POST" : "PUT";

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          mode_name: editForm.mode_name.trim(),
          type: editForm.type || "",
          description: editForm.description || "",
          is_active: Boolean(editForm.is_active),
          account_mappings: filteredMappings,
          custom_fields: editForm.custom_fields || {}
        })
      });

      if (response.ok) {
        const updated = await response.json();
        setMode(updated);
        setSuccess(isNew ? "Mode of payment created successfully" : "Mode of payment updated successfully");

        if (isModal && onSuccess) {
          onSuccess(updated);
          return;
        }

        setTimeout(() => {
          setIsEditing(false);
          setSuccess("");
          if (location.state?.returnUrl) {
            navigate(location.state.returnUrl, {
              state: { ...location.state, newModeOfPayment: updated.mode_name },
              replace: true
            });
          } else {
            navigate("/mode-of-payment");
          }
        }, 1500);
      } else {
        const errorData = await response.json();
        setError(errorData.detail || "Failed to save mode of payment");
      }
    } catch (err) {
      console.error(err);
      setError("Error connecting to server");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    if (isModal && onClose) {
      onClose();
      return;
    }
    if (id === 'new') {
      if (location.state?.returnUrl) {
        navigate(location.state.returnUrl, { replace: true });
      } else {
        navigate('/mode-of-payment');
      }
      return;
    }
    setIsEditing(false);
    if (mode) {
      setEditForm({
        mode_name: mode.mode_name || "",
        type: mode.type || "",
        description: mode.description || "",
        is_active: mode.is_active !== undefined ? mode.is_active : true,
        account_mappings: mode.account_mappings?.length
          ? mode.account_mappings
          : [{ company_id: "", company_name: "", account_name: "" }],
        custom_fields: mode.custom_fields || {}
      });
    }
    setError("");
    setSuccess("");
  };

  const handleBack = () => {
    if (isModal && onClose) {
      onClose();
      return;
    }
    if (location.state?.returnUrl) {
      navigate(location.state.returnUrl, { replace: true });
    } else {
      navigate('/mode-of-payment');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this mode of payment?")) return;
    try {
      const res = await fetch(`${API_BASE_URL}/mode-of-payment/${id}`, {
        method: "DELETE",
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        navigate('/mode-of-payment');
      } else {
        const errData = await res.json();
        setError(errData.detail || "Failed to delete");
      }
    } catch (err) {
      console.error(err);
      setError("Error deleting mode of payment");
    }
  };

  const handleAccountChange = (index, field, value) => {
    const updatedMappings = [...editForm.account_mappings];
    updatedMappings[index] = { ...updatedMappings[index], [field]: value };

    if (field === 'company_id') {
      const selectedCompany = companies.find(c => String(c.id) === String(value));
      if (selectedCompany) {
        updatedMappings[index].company_name = selectedCompany.company_name;
      }
    }

    setEditForm(prev => ({ ...prev, account_mappings: updatedMappings }));
  };

  const addAccountRow = () => {
    setEditForm(prev => ({
      ...prev,
      account_mappings: [
        ...prev.account_mappings,
        { company_id: "", company_name: "", account_name: "" }
      ]
    }));
  };

  const removeAccountRow = (index) => {
    if (editForm.account_mappings.length <= 1) {
      setEditForm(prev => ({
        ...prev,
        account_mappings: [{ company_id: "", company_name: "", account_name: "" }]
      }));
      return;
    }
    const updatedMappings = editForm.account_mappings.filter((_, i) => i !== index);
    setEditForm(prev => ({ ...prev, account_mappings: updatedMappings }));
  };

  const handleCompanyCreated = async (newCompany) => {
    await new Promise(resolve => setTimeout(resolve, 200));
    await fetchCompanies();
    if (newCompany && targetRowIndex !== null) {
      const compName = newCompany.company_name || newCompany.name;
      const compId = newCompany.id;
      if (compId) handleAccountChange(targetRowIndex, 'company_id', compId);
      if (compName) handleAccountChange(targetRowIndex, 'company_name', compName);
    }
    setShowCompanyModal(false);
    setTargetRowIndex(null);
  };

  const handleAccountCreated = async (newAccount) => {
    await new Promise(resolve => setTimeout(resolve, 200));
    await fetchAccounts();
    const accName = newAccount?.account_name || newAccount?.name;
    if (accName && targetRowIndex !== null) {
      handleAccountChange(targetRowIndex, 'account_name', accName);
    }
    setShowAccountModal(false);
    setTargetRowIndex(null);
  };

  if (loading) {
    return (
      <div className="clp-page" style={{ justifyContent: 'center', alignItems: 'center' }}>
        <div style={{ color: 'var(--clp-text-muted)', fontSize: '14px', fontWeight: 500 }}>
          Loading Mode of Payment...
        </div>
      </div>
    );
  }

  const renderHeader = () => (
    <header className="clp-header">
      <div className="clp-header-left">
        <button
          type="button"
          className="uiverse-back-btn"
          onClick={handleBack}
          title="Go Back"
        >
          <div className="green-box">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 1024 1024"
              className="back-arrow-icon"
            >
              <path
                d="M224 480h640a32 32 0 1 1 0 64H224a32 32 0 0 1 0-64z"
                fill="#ffffff"
              />
              <path
                d="m237.248 512 265.408 265.344a32 32 0 0 1-45.312 45.312l-288-288a32 32 0 0 1 0-45.312l288-288a32 32 0 1 1 45.312 45.312L237.248 512z"
                fill="#ffffff"
              />
            </svg>
          </div>
          <span className="btn-label">Go Back</span>
        </button>

        <div className="clp-title-row">
          <h1 className="clp-title">
            {id === 'new'
              ? `New ${getDoctypeAlias('Mode of Payment')}`
              : (mode?.mode_name || `Edit ${getDoctypeAlias('Mode of Payment')}`)}
          </h1>
          {isEditing ? (
            <span className="clp-status-pill clp-status-draft">
              <span className="clp-status-dot" />
              {id === 'new' ? "Not Saved" : "Editing"}
            </span>
          ) : (
            <span className={`clp-status-pill ${mode?.is_active ? 'clp-status-submitted' : 'clp-status-cancelled'}`}>
              <span className="clp-status-dot" />
              {mode?.is_active ? 'Active' : 'Inactive'}
            </span>
          )}
        </div>
      </div>

      <div className="clp-header-actions">
        {!isEditing ? (
          <>
            <button
              type="button"
              className="clp-btn clp-btn-ghost"
              onClick={() => window.print()}
              title="Print"
            >
              <Printer size={15} />
              <span>Print</span>
            </button>
            {permissionsLoaded && canDelete && (
              <button
                type="button"
                className="clp-btn clp-btn-ghost"
                onClick={handleDelete}
                title="Delete Mode of Payment"
                style={{ color: '#ef4444' }}
              >
                <Trash2 size={15} />
                <span>Delete</span>
              </button>
            )}
            {permissionsLoaded && canWrite && (
              <button
                type="button"
                className="primary-btn-3d clp-save-btn-compact"
                onClick={() => setIsEditing(true)}
              >
                <span className="button-outer">
                  <span className="button-inner">
                    <span>
                      <Edit3 size={13} strokeWidth={2.5} />
                      <span>Edit</span>
                    </span>
                  </span>
                </span>
              </button>
            )}
          </>
        ) : (
          <>
            <button
              type="button"
              className="clp-btn clp-btn-ghost"
              onClick={handleCancel}
              disabled={saving}
            >
              Cancel
            </button>
            <button
              type="button"
              className="primary-btn-3d clp-save-btn-compact"
              onClick={handleSave}
              disabled={saving || !editForm.mode_name.trim()}
            >
              <span className="button-outer">
                <span className="button-inner">
                  <span>
                    {saving ? (
                      <>
                        <div className="mop-spinner" />
                        <span>Saving...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 size={13} strokeWidth={2.5} />
                        <span>{id !== 'new' ? "Update Mode of Payment" : "Save Mode of Payment"}</span>
                      </>
                    )}
                  </span>
                </span>
              </span>
            </button>
          </>
        )}
        <div ref={moreMenuRef} style={{ position: "relative" }}>
          <button
            type="button"
            className="clp-btn clp-btn-ghost"
            style={{ padding: "8px", display: "flex", alignItems: "center", justifyContent: "center" }}
            onClick={() => setIsMoreMenuOpen(prev => !prev)}
            title="More Options"
          >
            <MoreVertical size={16} />
          </button>
          {isMoreMenuOpen && (
            <div
              style={{
                position: "absolute",
                right: 0,
                top: "100%",
                marginTop: "4px",
                background: "var(--clp-card-bg, #fff)",
                border: "1px solid var(--clp-border, #e2e8f0)",
                borderRadius: "8px",
                boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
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
                  fontSize: "13px",
                  color: "var(--clp-text, #1e293b)",
                  cursor: "pointer",
                  textAlign: "left"
                }}
                onClick={() => {
                  setIsMoreMenuOpen(false);
                  handleOpenCustomize();
                }}
                onMouseEnter={e => e.currentTarget.style.background = "var(--clp-card-hover, #f3f4f6)"}
                onMouseLeave={e => e.currentTarget.style.background = "none"}
              >
                <Settings size={14} />
                <span>Customize Form</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );

  const renderFormBody = () => (
    <div className="clp-form-column">
      {error && (
        <div className="mop-alert-error">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="mop-alert-success">
          <CheckCircle2 size={16} />
          <span>{success}</span>
        </div>
      )}

      {/* Section 01: Basic Information */}
      {!modeOfPaymentCustom?.isSectionHidden("basic_information") && (
      <div className="clp-section-card" data-section="basic_information">
        <div className="clp-section-header">
          <div className="clp-section-header-left">
            <div className="clp-section-number-badge">01</div>
            <div className="clp-section-title-wrap">
              <h3 className="clp-section-title">
                {modeOfPaymentCustom?.getSectionLabel("basic_information", "Basic Information")}
              </h3>
              <p className="clp-section-desc">
                Configure basic payment method information and status
              </p>
            </div>
          </div>
        </div>
        <div className="clp-section-body">
          <div className="clp-grid-2">
            {/* Field 1: Mode of Payment */}
            {!modeOfPaymentCustom?.isFieldHidden("mode_name") && (
              <div className="clp-form-group" data-fieldname="mode_name" data-fieldtype="Data" data-original-label="Mode of Payment">
                <label className="clp-label">
                  {modeOfPaymentCustom?.getFieldLabel("mode_name", "Mode of Payment")} <span className="clp-required-star">*</span>
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    className="clp-input"
                    value={editForm.mode_name}
                    onChange={(e) => setEditForm(prev => ({ ...prev, mode_name: e.target.value }))}
                    placeholder="Enter mode name"
                    required
                  />
                ) : (
                  <div className="mop-readonly-val">{mode?.mode_name || '—'}</div>
                )}
              </div>
            )}

            {/* Field 2: Type */}
            {!modeOfPaymentCustom?.isFieldHidden("type") && (
              <div className="clp-form-group" data-fieldname="type" data-fieldtype="Select" data-original-label="Type">
                <label className="clp-label">
                  {modeOfPaymentCustom?.getFieldLabel("type", "Type")}
                </label>
                {isEditing ? (
                  <select
                    className="clp-input"
                    value={editForm.type}
                    onChange={(e) => setEditForm(prev => ({ ...prev, type: e.target.value }))}
                  >
                    <option value="">Select type</option>
                    <option value="Cash">Cash</option>
                    <option value="Bank">Bank</option>
                    <option value="General">General</option>
                    <option value="Phone">Phone</option>
                  </select>
                ) : (
                  <div className="mop-readonly-val">{mode?.type || '—'}</div>
                )}
              </div>
            )}

            {/* Field 3: Status */}
            {!modeOfPaymentCustom?.isFieldHidden("is_active") && (
              <div className="clp-form-group" data-fieldname="is_active" data-fieldtype="Select" data-original-label="Status">
                <label className="clp-label">
                  {modeOfPaymentCustom?.getFieldLabel("is_active", "Status")}
                </label>
                {isEditing ? (
                  <select
                    className="clp-input"
                    value={editForm.is_active ? "true" : "false"}
                    onChange={(e) => setEditForm(prev => ({ ...prev, is_active: e.target.value === "true" }))}
                  >
                    <option value="true">Active</option>
                    <option value="false">Inactive</option>
                  </select>
                ) : (
                  <div className="mop-readonly-val">
                    <span className={`clp-status-pill ${mode?.is_active ? 'clp-status-submitted' : 'clp-status-cancelled'}`}>
                      <span className="clp-status-dot" />
                      {mode?.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* Field 4: Description */}
            {!modeOfPaymentCustom?.isFieldHidden("description") && (
              <div className="clp-form-group" data-fieldname="description" data-fieldtype="Small Text" data-original-label="Description">
                <label className="clp-label">
                  {modeOfPaymentCustom?.getFieldLabel("description", "Description")}
                </label>
                {isEditing ? (
                  <textarea
                    className="clp-input"
                    style={{ height: '70px', padding: '8px 10px', resize: 'vertical' }}
                    value={editForm.description}
                    onChange={(e) => setEditForm(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Enter description"
                    rows="3"
                  />
                ) : (
                  <div className="mop-readonly-val" style={{ whiteSpace: 'pre-wrap' }}>
                    {mode?.description || 'No description'}
                  </div>
                )}
              </div>
            )}
          </div>
          <div className="clp-grid-2" style={{ marginTop: '12px' }}>
            {renderCustomFieldsForSection("basic_information")}
          </div>
        </div>
      </div>
      )}

      {/* Section 02: Account Mapping */}
      {!modeOfPaymentCustom?.isSectionHidden("account_mapping") && (
      <div className="clp-section-card" data-section="account_mapping">
        <div className="clp-section-header">
          <div className="clp-section-header-left">
            <div className="clp-section-number-badge">02</div>
            <div className="clp-section-title-wrap">
              <h3 className="clp-section-title">
                {modeOfPaymentCustom?.getSectionLabel("account_mapping", "Account Mapping")}
              </h3>
              <p className="clp-section-desc">
                Map this payment mode to default accounts per company
              </p>
            </div>
          </div>
        </div>
        <div className="clp-section-body">
          <div className="mop-table-container">
            <table className="mop-table">
              <thead>
                <tr>
                  <th style={{ width: '48px', textAlign: 'center' }}>#</th>
                  <th>Company</th>
                  <th>Default Account</th>
                  {isEditing && <th style={{ width: '56px', textAlign: 'center' }}>Action</th>}
                </tr>
              </thead>
              <tbody>
                {(isEditing ? editForm.account_mappings : (mode?.account_mappings?.length ? mode.account_mappings : [{ company_id: "", account_name: "" }])).map((mapping, index) => (
                  <tr key={index}>
                    <td style={{ textAlign: 'center', color: 'var(--clp-text-muted)' }}>
                      {index + 1}
                    </td>
                    <td>
                      {isEditing ? (
                        <SearchableSelect
                          options={companies.map(c => c.company_name).filter(Boolean)}
                          value={mapping.company_name || companies.find(c => String(c.id) === String(mapping.company_id))?.company_name || ""}
                          onChange={(compName) => {
                            const found = companies.find(c => c.company_name === compName);
                            handleAccountChange(index, 'company_id', found ? found.id : "");
                            handleAccountChange(index, 'company_name', compName || "");
                          }}
                          placeholder="Select Company"
                          entityName="Company"
                          onCreateNew={() => {
                            setTargetRowIndex(index);
                            setShowCompanyModal(true);
                          }}
                        />
                      ) : (
                        <span className="mop-readonly-val">
                          {mapping.company_name || companies.find(c => String(c.id) === String(mapping.company_id))?.company_name || mapping.company_id || '—'}
                        </span>
                      )}
                    </td>
                    <td>
                      {isEditing ? (
                        <SearchableSelect
                          options={accounts
                            .filter(a => !mapping.company_id || String(a.company) === String(mapping.company_id) || a.company === mapping.company_name)
                            .map(a => a.account_name)
                            .filter(Boolean)}
                          value={mapping.account_name}
                          onChange={(val) => handleAccountChange(index, 'account_name', val)}
                          placeholder="Select group account"
                          entityName="Account"
                          onCreateNew={() => {
                            setTargetRowIndex(index);
                            setShowAccountModal(true);
                          }}
                        />
                      ) : (
                        <span className="mop-readonly-val">
                          {mapping.account_name || '—'}
                        </span>
                      )}
                    </td>
                    {isEditing && (
                      <td style={{ textAlign: 'center' }}>
                        <button
                          type="button"
                          className="mop-row-delete-btn"
                          onClick={() => removeAccountRow(index)}
                          title="Remove row"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {isEditing && (
            <button
              type="button"
              className="clp-add-row-btn"
              onClick={addAccountRow}
            >
              + Add row
            </button>
          )}

          <div style={{ marginTop: '12px', fontSize: '11.5px', color: 'var(--clp-text-muted)' }}>
            Optional: Map this payment mode to default accounts per company.
          </div>
          <div className="clp-grid-2" style={{ marginTop: '12px' }}>
            {renderCustomFieldsForSection("account_mapping")}
          </div>
        </div>
      </div>
      )}

      {/* Custom Sections */}
      {modeOfPaymentCustom?.getCustomSections?.()?.map(renderCustomSection)}
    </div>
  );

  return (
    <>
      <style>{`
        select.clp-input option {
          background-color: var(--clp-card-bg, #ffffff);
          color: var(--clp-text-primary, #0f172a);
        }

        [data-theme="dark"] select.clp-input,
        html[data-theme="dark"] select.clp-input {
          background-color: #0D151F !important;
          color: #F1F5F9 !important;
          border-color: #2A3B4E !important;
        }

        [data-theme="dark"] select.clp-input option,
        html[data-theme="dark"] select.clp-input option {
          background-color: #111A24 !important;
          color: #F1F5F9 !important;
        }

        [data-theme="dark"] .searchable-select-menu,
        html[data-theme="dark"] .searchable-select-menu {
          background: #111A24 !important;
          border-color: #263445 !important;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.4) !important;
        }

        [data-theme="dark"] .searchable-select-item,
        html[data-theme="dark"] .searchable-select-item {
          color: #F1F5F9 !important;
          border-bottom-color: #1E293B !important;
        }

        [data-theme="dark"] .searchable-select-item:hover,
        html[data-theme="dark"] .searchable-select-item:hover {
          background-color: #151F2B !important;
        }

        [data-theme="dark"] .searchable-select-empty,
        html[data-theme="dark"] .searchable-select-empty {
          color: #64748B !important;
        }

        .searchable-select-action {
          border-top: 1px solid var(--clp-border-subtle, #f1f5f9);
          background: var(--clp-bg-subtle, #f8fafc);
          padding: 9px 12px;
          cursor: pointer;
          font-size: 12.5px;
          font-weight: 600;
          color: #0e8a66;
          display: flex;
          align-items: center;
          gap: 6px;
          transition: background 0.15s ease;
        }

        .searchable-select-action:hover {
          background-color: var(--clp-card-hover, #edf8f4);
        }

        [data-theme="dark"] .searchable-select-action,
        html[data-theme="dark"] .searchable-select-action {
          background-color: #111A24 !important;
          border-top-color: #1E293B !important;
          color: #10B981 !important;
        }

        [data-theme="dark"] .searchable-select-action:hover,
        html[data-theme="dark"] .searchable-select-action:hover {
          background-color: #151F2B !important;
        }

        .mop-modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(15, 23, 42, 0.5);
          backdrop-filter: blur(4px);
          z-index: 1050;
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }

        .mop-modal-overlay .clp-page {
          height: 100vh;
          width: 100%;
          display: flex;
          flex-direction: column;
          background: var(--clp-bg, #F8FAFC);
          font-family: var(--clp-font-family, 'Inter', sans-serif);
          overflow: hidden;
        }

        .mop-table-container {
          border: 1px solid var(--clp-border, #E2E8F0);
          border-radius: 8px;
          overflow: visible;
          background: var(--clp-card-bg, #FFFFFF);
        }

        .mop-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 12.5px;
        }

        .mop-table th {
          padding: 9px 14px;
          background: var(--clp-card-header-bg, #F8FAFC);
          border-bottom: 1px solid var(--clp-border, #E2E8F0);
          font-weight: 600;
          color: var(--clp-text-secondary, #475569);
          font-size: 11.5px;
          text-align: left;
        }

        .mop-table td {
          padding: 8px 12px;
          border-bottom: 1px solid var(--clp-border-subtle, #F1F5F9);
          vertical-align: middle;
        }

        .mop-table tr:last-child td {
          border-bottom: none;
        }

        .mop-row-delete-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 28px;
          height: 28px;
          border-radius: 6px;
          border: 1px solid transparent;
          background: transparent;
          color: var(--clp-text-muted, #94A3B8);
          cursor: pointer;
          transition: all 0.15s ease;
        }

        .mop-row-delete-btn:hover {
          color: #ef4444;
          background: #fef2f2;
          border-color: #fee2e2;
        }

        .clp-add-row-btn {
          margin-top: 10px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          height: 30px;
          padding: 0 14px;
          border-radius: 6px;
          border: 1px dashed var(--clp-border, #cbd5e1);
          background: #ffffff;
          color: #2563eb;
          font-size: 12.5px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.15s ease;
          font-family: inherit;
          box-sizing: border-box;
        }

        .clp-add-row-btn:hover {
          background: #f8fafc;
          border-color: #2563eb;
          color: #1d4ed8;
        }

        [data-theme="dark"] .clp-add-row-btn,
        html[data-theme="dark"] .clp-add-row-btn {
          border-color: #2A3B4E !important;
          background: #0D151F !important;
          color: #38bdf8 !important;
        }

        [data-theme="dark"] .clp-add-row-btn:hover,
        html[data-theme="dark"] .clp-add-row-btn:hover {
          border-color: #38bdf8 !important;
          background: #151F2B !important;
        }

        .mop-readonly-val {
          font-size: 13px;
          color: var(--clp-text-primary, #0f172a);
          font-weight: 500;
          padding: 4px 0;
        }

        .mop-alert-error {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 14px;
          border-radius: 8px;
          background: #fef2f2;
          border: 1px solid #fecaca;
          color: #b91c1c;
          font-size: 13px;
          margin-bottom: 16px;
        }

        .mop-alert-success {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 14px;
          border-radius: 8px;
          background: #f0fdf4;
          border: 1px solid #bbf7d0;
          color: #15803d;
          font-size: 13px;
          margin-bottom: 16px;
        }

        .mop-spinner {
          width: 14px;
          height: 14px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-radius: 50%;
          border-top-color: #fff;
          animation: mopSpin 0.8s linear infinite;
          display: inline-block;
        }

        @keyframes mopSpin {
          to { transform: rotate(360deg); }
        }
      `}</style>

      {isModal ? (
        <div className="mop-modal-overlay" onClick={(e) => { if (e.target === e.currentTarget && onClose) onClose(); }}>
          <div className="clp-page">
            {renderHeader()}
            <div className="clp-workspace">
              <div className="clp-container">
                <div className="clp-main-content-layout">
                  {renderFormBody()}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="clp-page">
          {renderHeader()}
          <div className="clp-workspace">
            <div className="clp-container">
              <div className="clp-main-content-layout">
                {renderFormBody()}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modals for Create New */}
      {showCompanyModal && (
        <CompanyCreateModal
          isOpen={showCompanyModal}
          onClose={() => {
            setShowCompanyModal(false);
            setTargetRowIndex(null);
          }}
          onSubmit={handleCompanyCreated}
          onSuccess={handleCompanyCreated}
          isEditing={false}
        />
      )}

      {showAccountModal && (
        <AccountModal
          isOpen={showAccountModal}
          onClose={() => {
            setShowAccountModal(false);
            setTargetRowIndex(null);
          }}
          onSuccess={handleAccountCreated}
          onSubmit={handleAccountCreated}
          initialData={
            targetRowIndex !== null && (editForm.account_mappings[targetRowIndex]?.company_name || editForm.account_mappings[targetRowIndex]?.company_id)
              ? { company: editForm.account_mappings[targetRowIndex].company_name || editForm.account_mappings[targetRowIndex].company_id }
              : undefined
          }
          isEditing={false}
        />
      )}
      {/* Customize Form Modal */}
      <CustomizeFormModal
        isOpen={showCustomizeModal}
        onClose={() => setShowCustomizeModal(false)}
        doctype="Mode of Payment"
        initialSections={discoveredSections}
        onSave={() => {
          setShowCustomizeModal(false);
          modeOfPaymentCustom?.refetch?.();
        }}
        onLayoutSaved={() => {
          modeOfPaymentCustom?.refresh?.();
        }}
      />
    </>
  );
}
