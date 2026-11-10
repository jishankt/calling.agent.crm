import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Layers, CreditCard, Calendar, ShieldCheck, Loader2, AlertCircle, MoreVertical, Settings, Edit2, Save, X, Check } from 'lucide-react';
import { API_BASE_URL } from "../../config";
import CustomizeFormModal from '../CustomizeFormModal';
import { useDocTypeCustomization } from '../../hooks/useDocTypeCustomization';
import DynamicCustomField from '../common/DynamicCustomField';
import { discoverFormLayoutFromDOM } from '../../utils/globalLayoutDiscovery';
import "./SupplierGroupDetailsPage.css";

function SupplierGroupDetailsPage({ groupId: propGroupId, onBack: propOnBack }) {
    const { id: routeGroupId } = useParams();
    const navigate = useNavigate();

    const groupId = propGroupId || routeGroupId;
    const onBack = propOnBack || (() => navigate('/supplier-group-list'));

    const [group, setGroup] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(null);
    const [isEditing, setIsEditing] = useState(false);

    // Dropdown dependency states for editing
    const [groupOptionsPool, setGroupOptionsPool] = useState([]);
    const [showGroupDropdown, setShowGroupDropdown] = useState(false);
    const [groupSearchQuery, setGroupSearchQuery] = useState('');
    const groupDropdownRef = useRef(null);

    // Customization & More menu states
    const [showCustomizeModal, setShowCustomizeModal] = useState(false);
    const [discoveredSections, setDiscoveredSections] = useState(null);
    const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
    const moreMenuRef = useRef(null);

    // Editable form state
    const [editForm, setEditForm] = useState({
        supplier_group_name: '',
        parent_supplier_group: '',
        default_payment_terms: '',
        is_group: false,
        custom_fields: {}
    });

    const supplierGroupCustom = useDocTypeCustomization("Supplier Group", {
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

    // Close More Menu on click outside
    useEffect(() => {
        const handleMenuClickOutside = (e) => {
            if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
                setIsMoreMenuOpen(false);
            }
            if (groupDropdownRef.current && !groupDropdownRef.current.contains(e.target)) {
                setShowGroupDropdown(false);
            }
        };
        document.addEventListener("mousedown", handleMenuClickOutside);
        return () => document.removeEventListener("mousedown", handleMenuClickOutside);
    }, []);

    const fetchDetails = async () => {
        setLoading(true);
        setError(null);
        try {
            const token = localStorage.getItem('access_token') || localStorage.getItem('token');
            const response = await fetch(`${API_BASE_URL}/supplier-groups/${groupId}`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) {
                if (response.status === 404) throw new Error("The requested supplier group details record could not be found.");
                if (response.status === 403) throw new Error("Access Denied: Insufficient authorization scope.");
                throw new Error("Failed to extract details database properties.");
            }

            const data = await response.json();
            setGroup(data);
            setEditForm({
                supplier_group_name: data.supplier_group_name || '',
                parent_supplier_group: data.parent_supplier_group || '',
                default_payment_terms: data.default_payment_terms || '',
                is_group: Boolean(data.is_group),
                custom_fields: data.custom_fields || {}
            });
            setGroupSearchQuery(data.parent_supplier_group || '');
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (groupId) {
            fetchDetails();
        } else {
            setError("No Supplier Group ID was specified in the route parameters or component properties.");
            setLoading(false);
        }
    }, [groupId]);

    // Fetch parent group candidates for dropdown
    useEffect(() => {
        const fetchParentGroups = async () => {
            try {
                const token = localStorage.getItem('access_token') || localStorage.getItem('token');
                const response = await fetch(`${API_BASE_URL}/supplier-groups?limit=200`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (response.ok) {
                    const result = await response.json();
                    const dataArray = result.data || result || [];
                    setGroupOptionsPool(dataArray.filter(g => g.is_group === true && String(g.id) !== String(groupId)));
                }
            } catch (err) {
                console.error("Failed to sync structural tree node options:", err);
            }
        };

        fetchParentGroups();
    }, [groupId]);

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setEditForm(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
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

    const handleOpenCustomize = () => {
        try {
            const formEl = document.getElementById("supplier-group-detail-panel");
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

    const handleSaveUpdate = async () => {
        if (!editForm.supplier_group_name.trim()) {
            alert("Supplier Group Name is required.");
            return;
        }

        setSaving(true);
        try {
            const token = localStorage.getItem('access_token') || localStorage.getItem('token');
            const response = await fetch(`${API_BASE_URL}/supplier-groups/${groupId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    supplier_group_name: editForm.supplier_group_name.trim(),
                    parent_supplier_group: editForm.parent_supplier_group || null,
                    default_payment_terms: editForm.default_payment_terms.trim() || null,
                    is_group: editForm.is_group,
                    custom_fields: editForm.custom_fields || {}
                })
            });

            if (response.ok) {
                const updated = await response.json();
                setGroup(updated);
                setIsEditing(false);
                alert("Supplier Group updated successfully!");
            } else {
                const errData = await response.json();
                alert(errData.detail || "Failed to update supplier group.");
            }
        } catch (err) {
            alert("Network error: Could not save updates.");
        } finally {
            setSaving(false);
        }
    };

    const handleCancelEdit = () => {
        if (group) {
            setEditForm({
                supplier_group_name: group.supplier_group_name || '',
                parent_supplier_group: group.parent_supplier_group || '',
                default_payment_terms: group.default_payment_terms || '',
                is_group: Boolean(group.is_group),
                custom_fields: group.custom_fields || {}
            });
            setGroupSearchQuery(group.parent_supplier_group || '');
        }
        setIsEditing(false);
    };

    const renderCustomFieldsForSection = (sectionKey) => {
        const fields = supplierGroupCustom?.getSectionCustomFields?.(sectionKey) || [];
        if (!fields.length) return null;

        if (isEditing) {
            return fields.map(cf => (
                <div key={cf.fieldname} className="supplier-details-field-group" data-fieldname={cf.fieldname} data-fieldtype={cf.fieldtype || "Data"} data-original-label={cf.label || cf.fieldname}>
                    <DynamicCustomField
                        field={cf}
                        value={editForm.custom_fields?.[cf.fieldname]}
                        onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                        disabled={Boolean(cf.read_only)}
                    />
                </div>
            ));
        }

        return fields.map(cf => {
            const val = group?.custom_fields?.[cf.fieldname];
            const displayVal = typeof val === 'boolean' ? (val ? 'Yes' : 'No') : (val !== undefined && val !== null && val !== '' ? String(val) : '—');
            return (
                <div key={cf.fieldname} className="supplier-details-field-group" data-fieldname={cf.fieldname} data-fieldtype={cf.fieldtype || "Data"} data-original-label={cf.label || cf.fieldname}>
                    <label className="supplier-details-label">{supplierGroupCustom?.getFieldLabel?.(cf.fieldname, cf.label || cf.fieldname) || cf.label || cf.fieldname}</label>
                    <div className="supplier-details-value">{displayVal}</div>
                </div>
            );
        });
    };

    // Format utility for standard audit date markers
    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric', 
            month: 'long', 
            day: 'numeric', 
            hour: '2-digit', 
            minute: '2-digit'
        });
    };

    const filteredGroupOptions = groupOptionsPool.filter(g =>
        g.supplier_group_name?.toLowerCase().includes(groupSearchQuery.toLowerCase())
    );

    // Loading State
    if (loading) {
        return (
            <div className="supplier-details-viewport">
                <div className="supplier-details-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '400px' }}>
                    <div style={{ textAlign: 'center', color: '#64748b' }}>
                        <Loader2 className="h-8 w-8 animate-spin text-blue-600 mx-auto mb-3" style={{ animation: 'spin 1s linear infinite' }} />
                        <p style={{ fontSize: '14px', fontWeight: '500' }}>Extracting group schema payload...</p>
                    </div>
                </div>
            </div>
        );
    }

    // Error State
    if (error) {
        return (
            <div className="supplier-details-viewport">
                <div className="supplier-details-container">
                    <button onClick={onBack} className="supplier-details-back-btn">
                        <ArrowLeft size={16} /> Back to Directory List
                    </button>
                    <div className="supplier-details-card" style={{ padding: '24px' }}>
                        <div style={{ padding: '16px', backgroundColor: '#fef2f2', border: '1px solid #fee2e2', borderRadius: '8px', display: 'flex', alignItems: 'start', gap: '12px', color: '#991b1b' }}>
                            <AlertCircle size={20} style={{ flexShrink: 0, marginTop: '2px' }} />
                            <div>
                                <h3 style={{ fontWeight: '600', fontSize: '14px', margin: 0 }}>Record Resolution Failure</h3>
                                <p style={{ fontSize: '13px', color: '#b91c1c', margin: '4px 0 0 0' }}>{error}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="supplier-details-viewport" id="supplier-group-detail-panel">
            <div className="supplier-details-container">
                
                {/* Header Actions Row */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                    <button onClick={onBack} className="supplier-details-back-btn" style={{ marginBottom: 0 }}>
                        <ArrowLeft size={16} /> Back to Supplier Groups
                    </button>

                    <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                        {/* More Actions 3-Dots Button with Customize Form */}
                        <div style={{ position: 'relative' }} ref={moreMenuRef}>
                            <button
                                type="button"
                                style={{
                                    height: '38px',
                                    padding: '0 12px',
                                    borderRadius: '8px',
                                    border: '1px solid #e2e8f0',
                                    background: '#ffffff',
                                    color: '#475569',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                }}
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

                        {isEditing ? (
                            <>
                                <button
                                    type="button"
                                    onClick={handleCancelEdit}
                                    style={{
                                        height: '38px',
                                        padding: '0 16px',
                                        borderRadius: '8px',
                                        border: '1px solid #e2e8f0',
                                        background: '#ffffff',
                                        color: '#475569',
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '6px',
                                        fontSize: '13.5px',
                                        fontWeight: '500'
                                    }}
                                    disabled={saving}
                                >
                                    <X size={15} /> Cancel
                                </button>
                                <button
                                    type="button"
                                    onClick={handleSaveUpdate}
                                    style={{
                                        height: '38px',
                                        padding: '0 18px',
                                        borderRadius: '8px',
                                        border: 'none',
                                        background: '#099268',
                                        color: '#ffffff',
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '6px',
                                        fontSize: '13.5px',
                                        fontWeight: '600',
                                        boxShadow: '0 2px 8px rgba(9, 146, 104, 0.25)'
                                    }}
                                    disabled={saving}
                                >
                                    <Save size={15} /> {saving ? "Saving..." : "Save Changes"}
                                </button>
                            </>
                        ) : (
                            <button
                                type="button"
                                onClick={() => setIsEditing(true)}
                                style={{
                                    height: '38px',
                                    padding: '0 16px',
                                    borderRadius: '8px',
                                    border: '1px solid #cbd5e1',
                                    background: '#ffffff',
                                    color: '#0f172a',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                    fontSize: '13.5px',
                                    fontWeight: '500'
                                }}
                            >
                                <Edit2 size={15} /> Edit Group
                            </button>
                        )}
                    </div>
                </div>

                {/* Primary Panel Wrapper */}
                <div className="supplier-details-card" data-section="details">
                    
                    {/* Masthead Profile Frame */}
                    <div className="supplier-details-header">
                        <div>
                            <span className="supplier-details-id">RECORD ID: #{group?.id}</span>
                            {isEditing ? (
                                <div style={{ marginTop: '8px' }} data-fieldname="supplier_group_name" data-fieldtype="Data" data-original-label="Supplier Group Name">
                                    <label style={{ fontSize: '11px', textTransform: 'uppercase', color: '#64748b', fontWeight: '700', display: 'block', marginBottom: '4px' }}>
                                        {supplierGroupCustom?.getFieldLabel?.("supplier_group_name", "Supplier Group Name") || "Supplier Group Name"} *
                                    </label>
                                    <input
                                        type="text"
                                        name="supplier_group_name"
                                        value={editForm.supplier_group_name}
                                        onChange={handleInputChange}
                                        style={{
                                            height: '40px',
                                            padding: '0 14px',
                                            borderRadius: '8px',
                                            border: '1.5px solid #099268',
                                            fontSize: '16px',
                                            fontWeight: '600',
                                            width: '100%',
                                            maxWidth: '400px',
                                            boxSizing: 'border-box'
                                        }}
                                        disabled={supplierGroupCustom?.isFieldReadOnly?.("supplier_group_name")}
                                    />
                                </div>
                            ) : (
                                !supplierGroupCustom?.isFieldHidden?.("supplier_group_name") && (
                                    <h1 className="supplier-details-title" data-fieldname="supplier_group_name" data-fieldtype="Data" data-original-label="Supplier Group Name">
                                        {group?.supplier_group_name}
                                    </h1>
                                )
                            )}
                        </div>
                        <div>
                            {isEditing ? (
                                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', background: '#f8fafc', padding: '8px 14px', borderRadius: '8px', border: '1px solid #e2e8f0' }} data-fieldname="is_group" data-fieldtype="Check" data-original-label="Is Group Node Checkbox">
                                    <input
                                        type="checkbox"
                                        name="is_group"
                                        checked={editForm.is_group}
                                        onChange={handleInputChange}
                                        disabled={supplierGroupCustom?.isFieldReadOnly?.("is_group")}
                                    />
                                    <span style={{ fontSize: '13px', fontWeight: '600', color: '#1e293b' }}>
                                        {supplierGroupCustom?.getFieldLabel?.("is_group", "Tree Anchor (Group Node)") || "Tree Anchor (Group Node)"}
                                    </span>
                                </label>
                            ) : (
                                !supplierGroupCustom?.isFieldHidden?.("is_group") && (
                                    <span data-fieldname="is_group" data-fieldtype="Check" data-original-label="Is Group Node Checkbox">
                                        {group?.is_group ? (
                                            <span className="supplier-details-badge group">
                                                <Layers size={14} /> Tree Anchor Node
                                            </span>
                                        ) : (
                                            <span className="supplier-details-badge leaf">
                                                Standard Leaf Node
                                            </span>
                                        )}
                                    </span>
                                )
                            )}
                        </div>
                    </div>

                    {/* Data Panel Grid Splits */}
                    <div className="supplier-details-grid">
                        
                        {/* Section Left: Hierarchical Parameters */}
                        <div className="supplier-details-section">
                            <h3 className="supplier-details-section-title">
                                {supplierGroupCustom?.getSectionLabel?.("details", "Structural Hierarchy") || "Structural Hierarchy"}
                            </h3>
                            
                            {!supplierGroupCustom?.isFieldHidden?.("parent_supplier_group") && (
                                <div className="supplier-details-field-group" data-fieldname="parent_supplier_group" data-fieldtype="Link" data-original-label="Parent Supplier Group" ref={groupDropdownRef} style={{ position: 'relative' }}>
                                    <label className="supplier-details-label">
                                        {supplierGroupCustom?.getFieldLabel?.("parent_supplier_group", "Parent Group Designation") || "Parent Group Designation"}
                                        {supplierGroupCustom?.isFieldRequired?.("parent_supplier_group") && " *"}
                                    </label>
                                    {isEditing ? (
                                        <>
                                            <input
                                                type="text"
                                                className="group-search-as-you-type-box"
                                                placeholder="🔍 Search parent cluster..."
                                                value={groupSearchQuery || editForm.parent_supplier_group}
                                                onFocus={() => setShowGroupDropdown(true)}
                                                onChange={(e) => {
                                                    setGroupSearchQuery(e.target.value);
                                                    setShowGroupDropdown(true);
                                                    if (e.target.value === "") setEditForm(prev => ({ ...prev, parent_supplier_group: "" }));
                                                }}
                                                style={{ height: '42px', width: '100%', boxSizing: 'border-box' }}
                                                disabled={supplierGroupCustom?.isFieldReadOnly?.("parent_supplier_group")}
                                            />
                                            {showGroupDropdown && !supplierGroupCustom?.isFieldReadOnly?.("parent_supplier_group") && (
                                                <div className="group-dropdown-floating-matrix" style={{ top: '100%', zIndex: 100 }}>
                                                    {filteredGroupOptions.length > 0 ? (
                                                        filteredGroupOptions.map(g => (
                                                            <div key={g.id} className="group-dropdown-option-row" onClick={() => {
                                                                setEditForm(prev => ({ ...prev, parent_supplier_group: g.supplier_group_name }));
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
                                        </>
                                    ) : (
                                        group?.parent_supplier_group ? (
                                            <div className="supplier-details-value">
                                                {group.parent_supplier_group}
                                            </div>
                                        ) : (
                                            <div className="supplier-details-value italic">
                                                None (Root Level Component)
                                            </div>
                                        )
                                    )}
                                </div>
                            )}

                            {!supplierGroupCustom?.isFieldHidden?.("is_group") && (
                                <div className="supplier-details-field-group">
                                    <label className="supplier-details-label">Node Permissions Model</label>
                                    <div className="supplier-details-value">
                                        <ShieldCheck size={16} color="#16a34a" style={{ flexShrink: 0 }} />
                                        <span>
                                            {(isEditing ? editForm.is_group : group?.is_group)
                                                ? "Allows structural creation of nested subgroups. Ledger assignments restricted." 
                                                : "Standard operational node. Can be dynamically linked directly to explicit vendor accounts."}
                                        </span>
                                    </div>
                                </div>
                            )}

                            {/* Section Left Custom Fields */}
                            {renderCustomFieldsForSection("details")}
                        </div>

                        {/* Section Right: Financial Integrations */}
                        <div className="supplier-details-section">
                            <h3 className="supplier-details-section-title">
                                Financial Default Rules
                            </h3>

                            {!supplierGroupCustom?.isFieldHidden?.("default_payment_terms") && (
                                <div className="supplier-details-field-group" data-fieldname="default_payment_terms" data-fieldtype="Data" data-original-label="Default Payment Terms Template">
                                    <label className="supplier-details-label">
                                        {supplierGroupCustom?.getFieldLabel?.("default_payment_terms", "Default Payment Terms Template") || "Default Payment Terms Template"}
                                        {supplierGroupCustom?.isFieldRequired?.("default_payment_terms") && " *"}
                                    </label>
                                    {isEditing ? (
                                        <input
                                            type="text"
                                            name="default_payment_terms"
                                            value={editForm.default_payment_terms}
                                            onChange={handleInputChange}
                                            placeholder="e.g., NET-30, 50% Advance"
                                            style={{ height: '42px', width: '100%', boxSizing: 'border-box' }}
                                            disabled={supplierGroupCustom?.isFieldReadOnly?.("default_payment_terms")}
                                        />
                                    ) : (
                                        <div className="supplier-details-info-box">
                                            <CreditCard size={20} color="#0284c7" style={{ marginTop: '2px', flexShrink: 0 }} />
                                            <div className="supplier-details-info-content">
                                                <span className="supplier-details-info-title">
                                                    {group?.default_payment_terms || "Unconfigured Fallback"}
                                                </span>
                                                <p className="supplier-details-info-desc">
                                                    {group?.default_payment_terms 
                                                        ? "This structural pattern will be automatically populated on new purchase invoices for associated vendors."
                                                        : "No default terms linked. Invoices will depend on specific supplier-level configs or global company system terms."}
                                                </p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Footer System Audit Logs Strip */}
                    <div className="supplier-details-footer">
                        <div className="supplier-details-footer-item">
                            <Calendar size={14} />
                            <span>Indexed System Registration: <strong>{formatDate(group?.created_at)}</strong></span>
                        </div>
                        <div className="supplier-details-footer-item">
                            <span>Last Schema Update Context: <strong>{formatDate(group?.updated_at)}</strong></span>
                        </div>
                    </div>

                </div>

                {/* Dynamic Custom Sections */}
                {supplierGroupCustom?.getCustomSections?.()?.map((sec) => (
                    <div
                        key={sec.key || sec.name}
                        className="supplier-details-card"
                        style={{ marginTop: '20px' }}
                        data-section={sec.key || sec.name}
                        data-custom-section="true"
                    >
                        <h3 className="supplier-details-section-title" style={{ padding: '20px 24px 0', margin: 0 }}>
                            {sec.label || sec.title || sec.name}
                        </h3>
                        <div className="supplier-details-grid" style={{ padding: '16px 24px 24px' }}>
                            {sec.fields?.map((cf) => {
                                if (isEditing) {
                                    return (
                                        <div key={cf.fieldname} className="supplier-details-field-group" data-fieldname={cf.fieldname} data-fieldtype={cf.fieldtype || "Data"} data-original-label={cf.label || cf.fieldname}>
                                            <DynamicCustomField
                                                field={cf}
                                                value={editForm.custom_fields?.[cf.fieldname]}
                                                onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                                                disabled={Boolean(cf.read_only)}
                                            />
                                        </div>
                                    );
                                }
                                const val = group?.custom_fields?.[cf.fieldname];
                                const displayVal = typeof val === 'boolean' ? (val ? 'Yes' : 'No') : (val !== undefined && val !== null && val !== '' ? String(val) : '—');
                                return (
                                    <div key={cf.fieldname} className="supplier-details-field-group" data-fieldname={cf.fieldname} data-fieldtype={cf.fieldtype || "Data"} data-original-label={cf.label || cf.fieldname}>
                                        <label className="supplier-details-label">{supplierGroupCustom?.getFieldLabel?.(cf.fieldname, cf.label || cf.fieldname) || cf.label || cf.fieldname}</label>
                                        <div className="supplier-details-value">{displayVal}</div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                ))}

            </div>

            {/* Customize Form Modal */}
            {showCustomizeModal && (
                <CustomizeFormModal
                    isOpen={showCustomizeModal}
                    onClose={() => setShowCustomizeModal(false)}
                    onSave={() => {
                        setShowCustomizeModal(false);
                        supplierGroupCustom?.refetch();
                        fetchDetails();
                    }}
                    docType="Supplier Group"
                    initialSections={discoveredSections}
                    defaultSections={discoveredSections}
                />
            )}
        </div>
    );
}

export default SupplierGroupDetailsPage;
