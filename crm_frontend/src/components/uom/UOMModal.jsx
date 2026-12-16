import "../../styles/clp-theme.css";
import { useState, useEffect, useRef } from "react";
import {
    X,
    Package,
    Plus,
    Trash2,
    Scale,
    CheckCircle,
    AlertCircle,
    Tag,
    Barcode,
    Layers,
    Building2,
    Globe,
    Ruler,
    Clock,
    FlaskConical,
    MoreVertical,
    Settings
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import SearchableSelect from "../common/SearchableSelect";
import ToggleSwitch from "../common/ToggleSwitch";
import CustomizeFormModal from "../CustomizeFormModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import DynamicCustomField from "../common/DynamicCustomField";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";

const INITIAL_FORM = {
    uom_name: "",
    uom_short_name: "",
    uom_code: "",
    description: "",
    uom_type: "",
    is_active: true,
    is_inventory_uom: false,
    is_packaging_uom: false,
    is_weight_uom: false,
    is_volume_uom: false,
    is_sales_uom: false,
    is_purchase_uom: false,
    allow_fraction: true,
    decimal_precision: 2,
    packaging_level: 0,
    barcodes: [],
    conversions: [],
    custom_fields: {}
};

const INITIAL_BARCODE_ROW = {
    barcode: "",
    barcode_type: "",
    is_active: true
};

const INITIAL_CONVERSION_ROW = {
    to_uom_id: "",
    conversion_factor: 1,
    is_active: true,
    is_density_dependent: false
};

export default function UOMModal({ isOpen, onClose, onSuccess, initialData, isEditing }) {
    const [formData, setFormData] = useState(INITIAL_FORM);
    const [loading, setLoading] = useState(false);
    const [allUOMs, setAllUOMs] = useState([]);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [barcodeInput, setBarcodeInput] = useState("");

    const [showCustomizeModal, setShowCustomizeModal] = useState(false);
    const [discoveredSections, setDiscoveredSections] = useState(null);
    const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
    const moreMenuRef = useRef(null);

    const uomCustom = useDocTypeCustomization("UOM", {
        form: formData,
        setForm: setFormData,
        custom_fields: formData.custom_fields,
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
            const formEl = document.querySelector(".uom-modal") || document.querySelector(".uom-body") || document.querySelector("form");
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
        setFormData(prev => ({
            ...prev,
            custom_fields: {
                ...(prev.custom_fields || {}),
                [fieldname]: value
            }
        }));
    };

    const renderCustomFieldsForSection = (sectionKey) => {
        const fields = uomCustom?.getSectionCustomFields?.(sectionKey) || [];
        if (!fields.length) return null;
        return fields.map(cf => (
            <div key={cf.fieldname} className="uom-group" data-fieldname={cf.fieldname} data-fieldtype={cf.fieldtype || "Data"} data-original-label={cf.label || cf.fieldname}>
                <label className={`uom-label ${cf.required ? 'uom-label-required' : ''}`}>
                    {cf.label || cf.fieldname}
                </label>
                <DynamicCustomField
                    field={cf}
                    value={formData?.custom_fields?.[cf.fieldname]}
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
            <div key={sec.key || sec._uid} className="uom-card" style={{ marginTop: '20px' }} data-section={sec.key || sec._uid} data-custom-section="true">
                <div className="uom-card-header">
                    <div className="uom-card-title">{sec.label || 'Custom Section'}</div>
                </div>
                <div className="uom-card-body">
                    <div className="uom-grid">
                        {customFields.map((cf) => (
                            <div key={cf.fieldname} className="uom-group" data-fieldname={cf.fieldname} data-fieldtype={cf.fieldtype || "Data"} data-original-label={cf.label || cf.fieldname}>
                                <label className={`uom-label ${cf.required ? 'uom-label-required' : ''}`}>
                                    {cf.label || cf.fieldname}
                                </label>
                                <DynamicCustomField
                                    field={cf}
                                    value={formData?.custom_fields?.[cf.fieldname]}
                                    onChange={(val) => handleCustomFieldChange(cf.fieldname, val)}
                                    disabled={Boolean(cf.read_only)}
                                />
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    };

    const token = localStorage.getItem('access_token') || localStorage.getItem('token');

    // Fetch all UOMs for conversion dropdown
    useEffect(() => {
        if (isOpen) {
            fetchUOMs();
        }
    }, [isOpen]);

    const fetchUOMs = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/uom/?is_active=true`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setAllUOMs(data);
                console.log("Fetched UOMs:", data); // Debug log
            }
        } catch (err) {
            console.error("Error fetching UOMs:", err);
        }
    };

    useEffect(() => {
        if (isOpen) {
            if (initialData && isEditing) {
                setFormData({
                    uom_name: initialData.uom_name || "",
                    uom_short_name: initialData.uom_short_name || "",
                    uom_code: initialData.uom_code || "",
                    description: initialData.description || "",
                    uom_type: initialData.uom_type || "",
                    is_active: initialData.is_active !== undefined ? initialData.is_active : true,
                    is_inventory_uom: initialData.is_inventory_uom || false,
                    is_packaging_uom: initialData.is_packaging_uom || false,
                    is_weight_uom: initialData.is_weight_uom || false,
                    is_volume_uom: initialData.is_volume_uom || false,
                    is_sales_uom: initialData.is_sales_uom || false,
                    is_purchase_uom: initialData.is_purchase_uom || false,
                    allow_fraction: initialData.allow_fraction !== undefined ? initialData.allow_fraction : true,
                    decimal_precision: initialData.decimal_precision || 2,
                    packaging_level: initialData.packaging_level || 0,
                    barcodes: initialData.barcodes || [],
                    conversions: initialData.conversions || [],
                    custom_fields: initialData.custom_fields || {}
                });
            } else {
                setFormData({
                    ...INITIAL_FORM,
                    barcodes: [],
                    conversions: [],
                    custom_fields: {}
                });
            }
            setError("");
            setSuccess("");
        }
    }, [isOpen, initialData, isEditing]);

    const handleChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    // -- Barcode handlers --------------------------------------------
    const handleBarcodeChange = (index, field, value) => {
        const updatedBarcodes = [...formData.barcodes];
        updatedBarcodes[index][field] = value;
        setFormData(prev => ({ ...prev, barcodes: updatedBarcodes }));
    };

    const addBarcodeRow = () => {
        setFormData(prev => ({
            ...prev,
            barcodes: [...prev.barcodes, { ...INITIAL_BARCODE_ROW }]
        }));
    };

    const removeBarcodeRow = (index) => {
        const updatedBarcodes = formData.barcodes.filter((_, i) => i !== index);
        setFormData(prev => ({ ...prev, barcodes: updatedBarcodes }));
    };

    // -- Conversion handlers ------------------------------------------
    const handleConversionChange = (index, field, value) => {
        const updatedConversions = [...formData.conversions];
        updatedConversions[index][field] = value;
        setFormData(prev => ({ ...prev, conversions: updatedConversions }));
    };

    const addConversionRow = () => {
        setFormData(prev => ({
            ...prev,
            conversions: [...prev.conversions, { ...INITIAL_CONVERSION_ROW }]
        }));
    };

    const removeConversionRow = (index) => {
        const updatedConversions = formData.conversions.filter((_, i) => i !== index);
        setFormData(prev => ({ ...prev, conversions: updatedConversions }));
    };

    // -- Submit ------------------------------------------------------
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        setSuccess("");

        if (!formData.uom_name.trim()) {
            setError("UOM Name is required");
            setLoading(false);
            return;
        }

        const customValErrors = uomCustom?.validateRequiredFields ? uomCustom.validateRequiredFields(formData) : [];
        if (Array.isArray(customValErrors) && customValErrors.length > 0) {
            setError(customValErrors[0]);
            setLoading(false);
            return;
        } else if (typeof customValErrors === 'string' && customValErrors) {
            setError(customValErrors);
            setLoading(false);
            return;
        }

        if (allUOMs.length > 0 && formData.conversions.length > 0) {
            const hasNonEmptyConversion = formData.conversions.some(c => c.to_uom_id);
            if (hasNonEmptyConversion) {
                for (const conv of formData.conversions) {
                    if (conv.to_uom_id && conv.conversion_factor <= 0) {
                        setError("Conversion factors must be greater than zero");
                        setLoading(false);
                        return;
                    }
                }
            }
        }

        const filteredBarcodes = formData.barcodes.filter(b => b.barcode.trim());
        const filteredConversions = formData.conversions.filter(c => c.to_uom_id);

        try {
            const url = isEditing
                ? `${API_BASE_URL}/uom/${initialData.id}`
                : `${API_BASE_URL}/uom/`;

            const method = isEditing ? "PUT" : "POST";

            const payload = {
                uom_name: formData.uom_name,
                uom_short_name: formData.uom_short_name,
                uom_code: formData.uom_code,
                description: formData.description,
                uom_type: formData.uom_type,
                is_active: formData.is_active,
                is_inventory_uom: formData.is_inventory_uom,
                is_packaging_uom: formData.is_packaging_uom,
                is_weight_uom: formData.is_weight_uom,
                is_volume_uom: formData.is_volume_uom,
                is_sales_uom: formData.is_sales_uom,
                is_purchase_uom: formData.is_purchase_uom,
                allow_fraction: formData.allow_fraction,
                decimal_precision: formData.decimal_precision,
                packaging_level: formData.packaging_level,
                barcodes: filteredBarcodes,
                conversions: filteredConversions,
                custom_fields: formData.custom_fields || {}
            };

            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });

            if (response.ok) {
                // ? FIX: declare responseData BEFORE using it in setTimeout
                const responseData = await response.json();
                setSuccess(isEditing ? "UOM updated successfully!" : "UOM created successfully!");

                setTimeout(() => {
                    if (onSuccess) {
                        onSuccess(responseData);
                    }
                    onClose();
                }, 500);
            } else {
                const errorData = await response.json();
                setError(errorData.detail || "Failed to save UOM");
            }
        } catch (err) {
            console.error(err);
            setError("Error connecting to server");
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    const uomTypes = [
        { value: "Packaging", label: "Packaging" },
        { value: "Weight", label: "Weight" },
        { value: "Volume", label: "Volume" },
        { value: "Length", label: "Length" },
        { value: "Time", label: "Time" },
        { value: "Count", label: "Count" }
    ];

    const barcodeTypes = [
        { value: "EAN13", label: "EAN-13" },
        { value: "EAN8", label: "EAN-8" },
        { value: "UPC", label: "UPC" },
        { value: "QR", label: "QR Code" },
        { value: "CODE128", label: "Code 128" },
        { value: "CODE39", label: "Code 39" }
    ];

    const packagingLevels = [
        { value: 0, label: "0 - Base Unit (Piece)" },
        { value: 1, label: "1 - Box" },
        { value: 2, label: "2 - Carton" },
        { value: 3, label: "3 - Pallet" },
        { value: 4, label: "4 - Container" }
    ];

    const precisionOptions = [
        { value: 0, label: "0 (Whole numbers only)" },
        { value: 1, label: "1 decimal" },
        { value: 2, label: "2 decimals" },
        { value: 3, label: "3 decimals" },
        { value: 4, label: "4 decimals" }
    ];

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

    return (
        <>
            <style>{`
                .wh-modal-overlay {
                    position: fixed;
                    inset: 0;
                    z-index: 9999;
                    display: flex;
                    flex-direction: column;
                    overflow: hidden;
                    background: var(--clp-bg, #0b0e17);
                }
                .wh-modal-overlay .clp-page {
                    height: 100vh;
                    width: 100%;
                    display: flex;
                    flex-direction: column;
                    background: var(--clp-bg, #0b0e17);
                    font-family: var(--clp-font-family, 'Inter', sans-serif);
                    overflow: hidden;
                }
                .wh-modal-overlay .clp-container {
                    width: 100% !important;
                    max-width: 100% !important;
                }
                .wh-modal-overlay .clp-main-content-layout {
                    display: flex !important;
                    flex-direction: column !important;
                    width: 100% !important;
                    grid-template-columns: none !important;
                }
                .wh-modal-overlay .clp-form-column {
                    width: 100% !important;
                    max-width: 100% !important;
                    display: flex;
                    flex-direction: column;
                    gap: 12px;
                }
                .wh-modal-overlay .clp-section-card {
                    width: 100% !important;
                }
                .wh-modal-overlay .clp-label {
                    display: flex !important;
                    align-items: center !important;
                    justify-content: flex-start !important;
                    gap: 3px !important;
                }
                .wh-modal-overlay .clp-switch-track {
                    transform: scale(0.84);
                    transform-origin: left center;
                }
                .uom-check-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
                    gap: 10px 16px;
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
                .wh-alert-error {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    padding: 10px 14px;
                    border-radius: 8px;
                    background: #fef2f2;
                    border: 1px solid #fecaca;
                    color: #b91c1c;
                    font-size: 12.5px;
                    font-weight: 500;
                }
                .wh-alert-success {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    padding: 10px 14px;
                    border-radius: 8px;
                    background: #f0fdf4;
                    border: 1px solid #bbf7d0;
                    color: #15803d;
                    font-size: 12.5px;
                    font-weight: 500;
                }
                .wh-spinner {
                    width: 13px;
                    height: 13px;
                    border: 2px solid rgba(255, 255, 255, 0.35);
                    border-top-color: #ffffff;
                    border-radius: 50%;
                    animation: uomSpin 0.6s linear infinite;
                }
                @keyframes uomSpin { to { transform: rotate(360deg); } }
                .uom-table-wrap {
                    border: 1px solid var(--clp-border, #e2e8f0);
                    border-radius: 8px;
                    overflow-x: auto;
                }
                .uom-sub-table {
                    width: 100%;
                    border-collapse: collapse;
                    font-size: 12px;
                }
                .uom-sub-table th {
                    background: var(--clp-card-header-bg, #f8fafc);
                    padding: 8px 12px;
                    text-align: left;
                    font-size: 11px;
                    font-weight: 600;
                    color: var(--clp-text-secondary, #475569);
                    border-bottom: 1px solid var(--clp-border, #e2e8f0);
                }
                .uom-sub-table td {
                    padding: 6px 10px;
                    border-bottom: 1px solid var(--clp-border-subtle, #f1f5f9);
                    vertical-align: middle;
                }
                .uom-sub-table tr:last-child td { border-bottom: none; }
                .terr-dropdown-menu {
                    background: var(--clp-card-bg, #ffffff);
                    border: 1px solid var(--clp-border, #e2e8f0);
                }
                .terr-dropdown-item {
                    color: var(--clp-text-primary, #1e293b);
                }
                .terr-dropdown-item:hover {
                    background: var(--clp-card-subtle, #f8fafc);
                    color: var(--clp-primary, #2563eb);
                }
            `}</style>

            <div className="wh-modal-overlay" onClick={onClose}>
                <div className="clp-page" onClick={e => e.stopPropagation()}>
                    {/* Header matching NewTerritoryPage */}
                    <header className="clp-header">
                        <div className="clp-header-left">
                            <button
                                type="button"
                                className="uiverse-back-btn"
                                onClick={onClose}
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
                                    {isEditing ? "Edit UOM" : "New UOM"}
                                </h1>
                                <span className="clp-status-pill">
                                    <span className="clp-status-dot" />
                                    {isEditing ? "Editing" : "Not Saved"}
                                </span>
                            </div>
                        </div>

                        <div className="clp-header-actions">
                            <div style={{ position: "relative" }} ref={moreMenuRef}>
                                <button
                                    type="button"
                                    className="clp-btn clp-btn-ghost"
                                    style={{
                                        padding: "6px 8px",
                                        display: "inline-flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        borderRadius: "6px",
                                    }}
                                    onClick={() => setIsMoreMenuOpen(prev => !prev)}
                                    title="More Options"
                                >
                                    <MoreVertical size={16} />
                                </button>
                                {isMoreMenuOpen && (
                                    <div
                                        className="terr-dropdown-menu"
                                        style={{
                                            position: "absolute",
                                            right: 0,
                                            top: "100%",
                                            marginTop: "4px",
                                            borderRadius: "8px",
                                            boxShadow: "0 10px 25px rgba(0,0,0,0.2)",
                                            zIndex: 1000,
                                            minWidth: "160px",
                                            overflow: "hidden"
                                        }}
                                    >
                                        <button
                                            type="button"
                                            className="terr-dropdown-item"
                                            style={{
                                                display: "flex",
                                                alignItems: "center",
                                                gap: "8px",
                                                width: "100%",
                                                padding: "10px 14px",
                                                border: "none",
                                                background: "transparent",
                                                cursor: "pointer",
                                                fontSize: "13px",
                                                fontWeight: 500,
                                                textAlign: "left"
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
                            <button
                                type="button"
                                className="clp-btn clp-btn-ghost"
                                onClick={onClose}
                            >
                                Discard
                            </button>
                            <button
                                type="button"
                                className="primary-btn-3d clp-save-btn-compact"
                                onClick={handleSubmit}
                                disabled={loading}
                            >
                                <span className="button-outer">
                                    <span className="button-inner">
                                        <span>
                                            {loading ? (
                                                <>
                                                    <div className="wh-spinner" />
                                                    <span>Saving...</span>
                                                </>
                                            ) : (
                                                <>
                                                    <CheckCircle size={13} strokeWidth={2.5} />
                                                    <span>{isEditing ? "Update UOM" : "Save UOM"}</span>
                                                </>
                                            )}
                                        </span>
                                    </span>
                                </span>
                            </button>
                        </div>
                    </header>

                    {/* Main scrollable workspace */}
                    <div className="clp-workspace">
                        <div className="clp-container">
                            <div className="clp-main-content-layout">
                                <div className="clp-form-column" id="uom-form">
                                    {error && (
                                        <div className="wh-alert-error">
                                            <AlertCircle size={16} />
                                            <span>{error}</span>
                                        </div>
                                    )}
                                    {success && (
                                        <div className="wh-alert-success">
                                            <CheckCircle size={16} />
                                            <span>{success}</span>
                                        </div>
                                    )}

                                    {/* Card 1: Basic Information */}
                                    {uomCustom?.isSectionVisible("basic_info") && (
                                        <div className="clp-section-card" data-section="basic_info">
                                            <div className="clp-section-header">
                                                <div className="clp-section-header-left">
                                                    <div className="clp-section-number-badge">01</div>
                                                    <div className="clp-section-title-wrap">
                                                        <h3 className="clp-section-title">{uomCustom?.getSectionLabel("basic_info", "Basic Information")}</h3>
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
                                                                required={uomCustom?.isFieldRequired("uom_name") !== false}
                                                                value={formData.uom_name}
                                                                onChange={e => handleChange("uom_name", e.target.value)}
                                                                placeholder="e.g., Box, Carton, Kilogram"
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
                                                                required={Boolean(uomCustom?.isFieldRequired("uom_short_name"))}
                                                                value={formData.uom_short_name}
                                                                onChange={e => handleChange("uom_short_name", e.target.value)}
                                                                placeholder="e.g., Bx, Ct, kg"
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
                                                                required={Boolean(uomCustom?.isFieldRequired("uom_code"))}
                                                                value={formData.uom_code}
                                                                onChange={e => handleChange("uom_code", e.target.value)}
                                                                placeholder="e.g., BOX, KG, LTR"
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
                                                                required={Boolean(uomCustom?.isFieldRequired("uom_type"))}
                                                                value={formData.uom_type}
                                                                onChange={e => handleChange('uom_type', e.target.value)}
                                                            >
                                                                <option value="">Select type...</option>
                                                                {uomTypes.map(type => (
                                                                    <option key={type.value} value={type.value}>
                                                                        {type.label}
                                                                    </option>
                                                                ))}
                                                            </select>
                                                        </div>
                                                    )}
                                                    {!uomCustom?.isFieldHidden("description") && (
                                                        <div className="clp-form-group" style={{ gridColumn: "1 / -1" }} data-fieldname="description" data-fieldtype="Text" data-original-label="Description">
                                                            <label className="clp-label">
                                                                <span>{uomCustom?.getFieldLabel("description", "Description")}</span>
                                                                {uomCustom?.isFieldRequired("description") && <span className="clp-required-star">*</span>}
                                                            </label>
                                                            <textarea
                                                                className="clp-textarea"
                                                                rows="3"
                                                                required={Boolean(uomCustom?.isFieldRequired("description"))}
                                                                value={formData.description}
                                                                onChange={e => handleChange("description", e.target.value)}
                                                                placeholder="Brief description of this UOM..."
                                                            />
                                                        </div>
                                                    )}
                                                    {renderCustomFieldsForSection("basic_info")}
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Card 2: Decimal Control & Packaging Level */}
                                    {uomCustom?.isSectionVisible("decimal_control") && (
                                        <div className="clp-section-card" data-section="decimal_control">
                                            <div className="clp-section-header">
                                                <div className="clp-section-header-left">
                                                    <div className="clp-section-number-badge">02</div>
                                                    <div className="clp-section-title-wrap">
                                                        <h3 className="clp-section-title">{uomCustom?.getSectionLabel("decimal_control", "Decimal Control & Packaging")}</h3>
                                                        <p className="clp-section-desc">Precision rules, fractional quantities, and packaging hierarchy</p>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="clp-section-body">
                                                <div className="clp-grid-2">
                                                    {!uomCustom?.isFieldHidden("decimal_precision") && (
                                                        <div className="clp-form-group" data-fieldname="decimal_precision" data-fieldtype="Select" data-original-label="Decimal Precision">
                                                            <label className="clp-label">{uomCustom?.getFieldLabel("decimal_precision", "Decimal Precision")}</label>
                                                            <select
                                                                className="clp-select"
                                                                value={formData.decimal_precision}
                                                                onChange={e => handleChange("decimal_precision", parseInt(e.target.value))}
                                                            >
                                                                {precisionOptions.map(opt => (
                                                                    <option key={opt.value} value={opt.value}>
                                                                        {opt.label}
                                                                    </option>
                                                                ))}
                                                            </select>
                                                        </div>
                                                    )}
                                                    {!uomCustom?.isFieldHidden("packaging_level") && (
                                                        <div className="clp-form-group" data-fieldname="packaging_level" data-fieldtype="Select" data-original-label="Packaging Level">
                                                            <label className="clp-label">{uomCustom?.getFieldLabel("packaging_level", "Packaging Level")}</label>
                                                            <select
                                                                className="clp-select"
                                                                value={formData.packaging_level}
                                                                onChange={e => handleChange("packaging_level", parseInt(e.target.value))}
                                                            >
                                                                {packagingLevels.map(level => (
                                                                    <option key={level.value} value={level.value}>
                                                                        {level.label}
                                                                    </option>
                                                                ))}
                                                            </select>
                                                        </div>
                                                    )}
                                                    {!uomCustom?.isFieldHidden("allow_fraction") && (
                                                        <div className="clp-form-group" data-fieldname="allow_fraction" data-fieldtype="Check" data-original-label="Allow Fractional Quantities">
                                                            <div className="uom-check-item">
                                                                <ToggleSwitch
                                                                    id="uom_allow_fraction"
                                                                    name="allow_fraction"
                                                                    checked={formData.allow_fraction}
                                                                    onChange={e => handleChange("allow_fraction", e.target.checked)}
                                                                    label={uomCustom?.getFieldLabel("allow_fraction", "Allow fractional quantities")}
                                                                    labelClassName=""
                                                                    labelStyle={{ fontSize: "12px", fontWeight: 500, color: "var(--clp-text-primary, #1e293b)" }}
                                                                    style={{ width: "100%" }}
                                                                />
                                                            </div>
                                                        </div>
                                                    )}
                                                    {renderCustomFieldsForSection("decimal_control")}
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Card 3: Roles & Classifications */}
                                    {uomCustom?.isSectionVisible("roles") && (
                                        <div className="clp-section-card" data-section="roles">
                                            <div className="clp-section-header">
                                                <div className="clp-section-header-left">
                                                    <div className="clp-section-number-badge">03</div>
                                                    <div className="clp-section-title-wrap">
                                                        <h3 className="clp-section-title">{uomCustom?.getSectionLabel("roles", "Roles & Classifications")}</h3>
                                                        <p className="clp-section-desc">Usage flags across inventory, packaging, sales, and purchasing</p>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="clp-section-body">
                                                <div className="uom-check-grid">
                                                    {!uomCustom?.isFieldHidden("is_inventory_uom") && (
                                                        <div className="uom-check-item" data-fieldname="is_inventory_uom" data-fieldtype="Check" data-original-label="Inventory UOM">
                                                            <ToggleSwitch
                                                                id="uom_is_inventory_uom"
                                                                name="is_inventory_uom"
                                                                checked={formData.is_inventory_uom}
                                                                onChange={e => handleChange("is_inventory_uom", e.target.checked)}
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
                                                                id="uom_is_packaging_uom"
                                                                name="is_packaging_uom"
                                                                checked={formData.is_packaging_uom}
                                                                onChange={e => handleChange("is_packaging_uom", e.target.checked)}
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
                                                                id="uom_is_weight_uom"
                                                                name="is_weight_uom"
                                                                checked={formData.is_weight_uom}
                                                                onChange={e => handleChange("is_weight_uom", e.target.checked)}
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
                                                                id="uom_is_volume_uom"
                                                                name="is_volume_uom"
                                                                checked={formData.is_volume_uom}
                                                                onChange={e => handleChange("is_volume_uom", e.target.checked)}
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
                                                                id="uom_is_sales_uom"
                                                                name="is_sales_uom"
                                                                checked={formData.is_sales_uom}
                                                                onChange={e => handleChange("is_sales_uom", e.target.checked)}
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
                                                                id="uom_is_purchase_uom"
                                                                name="is_purchase_uom"
                                                                checked={formData.is_purchase_uom}
                                                                onChange={e => handleChange("is_purchase_uom", e.target.checked)}
                                                                label={uomCustom?.getFieldLabel("is_purchase_uom", "Purchase UOM")}
                                                                labelClassName=""
                                                                labelStyle={{ fontSize: "12px", fontWeight: 500, color: "var(--clp-text-primary, #1e293b)" }}
                                                                style={{ width: "100%" }}
                                                            />
                                                        </div>
                                                    )}
                                                    {!uomCustom?.isFieldHidden("is_active") && (
                                                        <div className="uom-check-item" data-fieldname="is_active" data-fieldtype="Check" data-original-label="Enabled (Active)">
                                                            <ToggleSwitch
                                                                id="uom_is_active"
                                                                name="is_active"
                                                                checked={formData.is_active}
                                                                onChange={e => handleChange("is_active", e.target.checked)}
                                                                label={uomCustom?.getFieldLabel("is_active", "Enabled (Active)")}
                                                                labelClassName=""
                                                                labelStyle={{ fontSize: "12px", fontWeight: 500, color: "var(--clp-text-primary, #1e293b)" }}
                                                                style={{ width: "100%" }}
                                                            />
                                                        </div>
                                                    )}
                                                    {renderCustomFieldsForSection("roles")}
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Card 4: Barcodes */}
                                    <div className="clp-section-card">
                                        <div className="clp-section-header">
                                            <div className="clp-section-header-left">
                                                <div className="clp-section-number-badge">04</div>
                                                <div className="clp-section-title-wrap">
                                                    <h3 className="clp-section-title">Barcodes</h3>
                                                    <p className="clp-section-desc">Associated barcode identifiers for this unit</p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="clp-section-body">
                                            <div className="uom-table-wrap">
                                                <table className="uom-sub-table">
                                                    <thead>
                                                        <tr>
                                                            <th style={{ width: '40px' }}>#</th>
                                                            <th>Barcode</th>
                                                            <th>Type</th>
                                                            <th style={{ width: '48px', textAlign: 'center' }}>Action</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {formData.barcodes.length === 0 ? (
                                                            <tr>
                                                                <td colSpan={4} style={{ textAlign: 'center', padding: '16px', color: 'var(--clp-text-muted, #94a3b8)' }}>
                                                                    No barcodes added yet
                                                                </td>
                                                            </tr>
                                                        ) : (
                                                            formData.barcodes.map((barcode, index) => (
                                                                <tr key={index}>
                                                                    <td style={{ fontWeight: '600' }}>{index + 1}</td>
                                                                    <td>
                                                                        <input
                                                                            type="text"
                                                                            className="clp-input"
                                                                            value={barcode.barcode}
                                                                            onChange={(e) => handleBarcodeChange(index, 'barcode', e.target.value)}
                                                                            placeholder="Enter barcode"
                                                                        />
                                                                    </td>
                                                                    <td>
                                                                        <select
                                                                            className="clp-select"
                                                                            value={barcode.barcode_type}
                                                                            onChange={(e) => handleBarcodeChange(index, 'barcode_type', e.target.value)}
                                                                        >
                                                                            <option value="">Select type...</option>
                                                                            {barcodeTypes.map(type => (
                                                                                <option key={type.value} value={type.value}>
                                                                                    {type.label}
                                                                                </option>
                                                                            ))}
                                                                        </select>
                                                                    </td>
                                                                    <td style={{ textAlign: 'center' }}>
                                                                        <button
                                                                            type="button"
                                                                            className="clp-btn clp-btn-ghost"
                                                                            style={{ padding: '4px 8px', color: '#ef4444' }}
                                                                            onClick={() => removeBarcodeRow(index)}
                                                                            title="Remove row"
                                                                        >
                                                                            <Trash2 size={14} />
                                                                        </button>
                                                                    </td>
                                                                </tr>
                                                            ))
                                                        )}
                                                    </tbody>
                                                </table>
                                            </div>
                                            <button
                                                type="button"
                                                className="clp-btn clp-btn-ghost"
                                                style={{ marginTop: '10px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                                                onClick={addBarcodeRow}
                                            >
                                                <Plus size={14} /> Add Barcode
                                            </button>
                                        </div>
                                    </div>

                                    {/* Card 5: Conversions */}
                                    <div className="clp-section-card">
                                        <div className="clp-section-header">
                                            <div className="clp-section-header-left">
                                                <div className="clp-section-number-badge">05</div>
                                                <div className="clp-section-title-wrap">
                                                    <h3 className="clp-section-title">Conversions</h3>
                                                    <p className="clp-section-desc">Define how this UOM converts to other UOMs</p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="clp-section-body">
                                            <div className="uom-table-wrap">
                                                <table className="uom-sub-table">
                                                    <thead>
                                                        <tr>
                                                            <th style={{ width: '40px' }}>#</th>
                                                            <th>Target UOM</th>
                                                            <th>Conversion Factor</th>
                                                            <th style={{ textAlign: 'center' }}>Depends on Density</th>
                                                            <th style={{ width: '48px', textAlign: 'center' }}>Action</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {formData.conversions.length === 0 ? (
                                                            <tr>
                                                                <td colSpan={5} style={{ textAlign: 'center', padding: '16px', color: 'var(--clp-text-muted, #94a3b8)' }}>
                                                                    No conversion rules added yet
                                                                </td>
                                                            </tr>
                                                        ) : (
                                                            formData.conversions.map((conv, index) => (
                                                                <tr key={index}>
                                                                    <td style={{ fontWeight: '600' }}>{index + 1}</td>
                                                                    <td>
                                                                        <select
                                                                            className="clp-select"
                                                                            value={conv.to_uom_id}
                                                                            onChange={(e) => handleConversionChange(index, 'to_uom_id', e.target.value)}
                                                                        >
                                                                            <option value="">Select UOM...</option>
                                                                            {allUOMs.map(uom => (
                                                                                <option key={uom.id} value={uom.id}>
                                                                                    {uom.uom_name}
                                                                                </option>
                                                                            ))}
                                                                        </select>
                                                                    </td>
                                                                    <td>
                                                                        <input
                                                                            type="number"
                                                                            className="clp-input"
                                                                            value={conv.conversion_factor}
                                                                            onChange={(e) => handleConversionChange(index, 'conversion_factor', parseFloat(e.target.value) || 1)}
                                                                            placeholder="1.0"
                                                                            step="0.01"
                                                                        />
                                                                    </td>
                                                                    <td style={{ textAlign: 'center' }}>
                                                                        <ToggleSwitch
                                                                            id={`uom_conv_density_${index}`}
                                                                            name="is_density_dependent"
                                                                            checked={conv.is_density_dependent}
                                                                            onChange={(e) => handleConversionChange(index, 'is_density_dependent', e.target.checked)}
                                                                        />
                                                                    </td>
                                                                    <td style={{ textAlign: 'center' }}>
                                                                        <button
                                                                            type="button"
                                                                            className="clp-btn clp-btn-ghost"
                                                                            style={{ padding: '4px 8px', color: '#ef4444' }}
                                                                            onClick={() => removeConversionRow(index)}
                                                                            title="Remove row"
                                                                        >
                                                                            <Trash2 size={14} />
                                                                        </button>
                                                                    </td>
                                                                </tr>
                                                            ))
                                                        )}
                                                    </tbody>
                                                </table>
                                            </div>
                                            <button
                                                type="button"
                                                className="clp-btn clp-btn-ghost"
                                                style={{ marginTop: '10px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                                                onClick={addConversionRow}
                                            >
                                                <Plus size={14} /> Add Conversion
                                            </button>
                                        </div>
                                    </div>

                                    {/* Custom Sections */}
                                    {uomCustom?.getCustomSections?.()?.map(renderCustomSection)}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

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
        </>
    );
}




