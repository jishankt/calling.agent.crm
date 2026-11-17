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
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600&display=swap');

        *, *::before, *::after { box-sizing: border-box; }

        .uom-overlay {
          position: fixed;
          inset: 0;
          background: rgba(15, 14, 30, 0.55);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          backdrop-filter: blur(5px);
        }

        .uom-modal {
          background: #f5f4fb;
          width: 100%;
          height: 100%;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          font-family: 'DM Sans', sans-serif;
          animation: uomSlide 0.22s cubic-bezier(0.16, 1, 0.3, 1);
        }

        @keyframes uomSlide {
          from { opacity: 0; transform: translateY(14px); }
          to { opacity: 1; transform: translateY(0); }
        }

        /* Header */
        .uom-header {
          height: 68px;
          padding: 0 32px;
          border-bottom: 1px solid #e4e2f0;
          background: #fff;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-shrink: 0;
        }

        .uom-header-left {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .uom-header-icon {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          background: linear-gradient(135deg, #0e8a66, #0a6b50);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .uom-header-icon svg {
          width: 18px;
          height: 18px;
          stroke: #fff;
          stroke-width: 2;
        }

        .uom-title {
          font-family: 'Sora', sans-serif;
          font-size: 18px;
          font-weight: 600;
          color: #1c1b2e;
          margin: 0;
        }

        .uom-subtitle {
          font-size: 12px;
          color: #9b98b8;
          margin-left: 8px;
          font-weight: 400;
        }

        .uom-close {
          width: 34px;
          height: 34px;
          border-radius: 8px;
          background: #f5f4fb;
          border: 1px solid #e4e2f0;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          font-size: 20px;
          color: #7a788e;
          transition: all 0.15s;
        }

        .uom-close:hover {
          background: #edeaf8;
          color: #1c1b2e;
          border-color: #c0bde0;
        }

        /* body */
        .uom-body {
          flex: 1;
          overflow-y: auto;
          padding: 28px 32px;
          scroll-behavior: smooth;
        }

        .uom-body::-webkit-scrollbar {
          width: 6px;
        }
        .uom-body::-webkit-scrollbar-track {
          background: transparent;
        }
        .uom-body::-webkit-scrollbar-thumb {
          background: #d0cde8;
          border-radius: 10px;
        }

        /* Two column layout */
        .uom-layout {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 24px;
          align-items: start;
        }

        /* Cards */
        .uom-card {
          background: #fff;
          border: 1px solid #e4e2f0;
          border-radius: 16px;
          overflow: hidden;
          margin-bottom: 24px;
        }

        .uom-card-header {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 18px 24px;
          border-bottom: 1px solid #f0eef8;
          background: #fefefe;
        }

        .uom-card-number {
          width: 28px;
          height: 28px;
          border-radius: 8px;
          background: #0e8a66;
          color: #fff;
          font-family: 'Sora', sans-serif;
          font-size: 12px;
          font-weight: 700;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .uom-card-title {
          font-family: 'Sora', sans-serif;
          font-size: 13px;
          font-weight: 600;
          color: #1c1b2e;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .uom-card-body {
          padding: 24px;
        }

        /* Form elements */
        .uom-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 20px;
        }

        .uom-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .uom-label {
          font-size: 11.5px;
          font-weight: 600;
          color: #6b6884;
          text-transform: uppercase;
          letter-spacing: 0.4px;
        }

        .uom-label-required::after {
          content: ' *';
          color: #e74c3c;
        }

        .uom-input,
        .uom-select,
        .uom-textarea {
          height: 44px;
          padding: 0 14px;
          border: 1.5px solid #e4e2f0;
          border-radius: 10px;
          font-size: 14px;
          font-family: 'DM Sans', sans-serif;
          color: #1c1b2e;
          background: #fff;
          outline: none;
          transition: all 0.15s;
          width: 100%;
        }

        .uom-textarea {
          height: auto;
          padding: 12px 14px;
          resize: vertical;
          min-height: 80px;
        }

        .uom-input:focus,
        .uom-select:focus,
        .uom-textarea:focus {
          border-color: #0e8a66;
          box-shadow: 0 0 0 3px rgba(14, 138, 102, 0.1);
        }

        .uom-select {
          appearance: none;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%239b98b8' stroke-width='2.5' stroke-linecap='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");
          background-repeat: no-repeat;
          background-position: right 14px center;
          padding-right: 38px;
          cursor: pointer;
        }

        /* Checkbox */
        .uom-checkbox {
          display: flex;
          align-items: center;
          gap: 12px;
          cursor: pointer;
          background: #faf9fd;
          padding: 12px 16px;
          border-radius: 10px;
          border: 1.5px solid #e4e2f0;
          transition: all 0.15s;
        }

        .uom-checkbox:hover {
          background: #f5f4fb;
          border-color: #c0bde0;
        }

        .uom-checkbox input {
          width: 18px;
          height: 18px;
          accent-color: #0e8a66;
          cursor: pointer;
        }

        .uom-checkbox span {
          font-size: 13px;
          font-weight: 500;
          color: #2d2a44;
        }

        /* Barcode Table */
        .barcode-section {
          margin-top: 16px;
        }

        .barcode-table-container {
          overflow-x: auto;
          margin-top: 12px;
        }

        .barcode-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 13px;
        }

        .barcode-table th {
          text-align: left;
          padding: 12px 8px;
          background: #faf9fd;
          color: #6b6884;
          font-weight: 600;
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          border-bottom: 1px solid #e4e2f0;
        }

        .barcode-table td {
          padding: 8px;
          border-bottom: 1px solid #f0eef8;
        }

        .barcode-input,
        .barcode-select {
          width: 100%;
          padding: 8px 10px;
          border: 1.5px solid #e4e2f0;
          border-radius: 8px;
          font-size: 13px;
          font-family: 'DM Sans', sans-serif;
          background: #fff;
          outline: none;
        }

        .barcode-input:focus,
        .barcode-select:focus {
          border-color: #0e8a66;
        }

        /* Conversion Table */
        .conversion-section {
          margin-top: 16px;
        }

        .conversion-table-container {
          overflow-x: auto;
          margin-top: 12px;
        }

        .conversion-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 13px;
        }

        .conversion-table th {
          text-align: left;
          padding: 12px 8px;
          background: #faf9fd;
          color: #6b6884;
          font-weight: 600;
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          border-bottom: 1px solid #e4e2f0;
        }

        .conversion-table td {
          padding: 8px;
          border-bottom: 1px solid #f0eef8;
        }

        .conversion-input,
        .conversion-select {
          width: 100%;
          padding: 8px 10px;
          border: 1.5px solid #e4e2f0;
          border-radius: 8px;
          font-size: 13px;
          font-family: 'DM Sans', sans-serif;
          background: #fff;
          outline: none;
        }

        .conversion-input:focus,
        .conversion-select:focus {
          border-color: #0e8a66;
        }

        .remove-row-btn {
          background: none;
          border: none;
          cursor: pointer;
          color: #e74c3c;
          padding: 6px;
          border-radius: 6px;
          transition: all 0.15s;
          display: inline-flex;
          align-items: center;
        }

        .remove-row-btn:hover {
          background: #fee2e2;
        }

        .add-row-btn {
          margin-top: 16px;
          padding: 10px 16px;
          background: #f5f4fb;
          border: 1.5px dashed #c0bde0;
          border-radius: 10px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 13px;
          font-weight: 500;
          color: #0e8a66;
          transition: all 0.15s;
        }

        .add-row-btn:hover {
          background: #edeaf8;
          border-color: #0e8a66;
        }

        /* Alert Messages */
        .uom-alert {
          padding: 12px 16px;
          border-radius: 10px;
          margin-bottom: 20px;
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 13px;
        }

        .uom-alert-error {
          background: #fee2e2;
          color: #991b1b;
          border: 1px solid #fecaca;
        }

        .uom-alert-success {
          background: #e0f2e9;
          color: #0a6b50;
          border: 1px solid #b4dfcf;
        }

        /* Footer */
        .uom-footer {
          padding: 18px 32px;
          border-top: 1px solid #e4e2f0;
          background: #fff;
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 12px;
          flex-shrink: 0;
        }

        .uom-btn {
          height: 44px;
          padding: 0 28px;
          border-radius: 10px;
          font-size: 13.5px;
          font-weight: 600;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          transition: all 0.15s;
          font-family: 'DM Sans', sans-serif;
          border: none;
        }

        .uom-btn-secondary {
          background: #fff;
          border: 1.5px solid #e4e2f0;
          color: #6b6884;
        }

        .uom-btn-secondary:hover {
          background: #f5f4fb;
          border-color: #c0bde0;
          color: #1c1b2e;
        }

        .uom-btn-primary {
          background: linear-gradient(135deg, #0e8a66, #0a6b50);
          color: #fff;
          font-family: 'Sora', sans-serif;
        }

        .uom-btn-primary:hover:not(:disabled) {
          opacity: 0.92;
          transform: translateY(-1px);
        }

        .uom-btn-primary:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .uom-spinner {
          width: 18px;
          height: 18px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.6s linear infinite;
        }

        hr {
          margin: 20px 0 16px 0;
          border: none;
          border-top: 1px solid #f0eef8;
        }

        /* Responsive */
        @media (max-width: 1024px) {
          .uom-layout {
            grid-template-columns: 1fr;
            gap: 20px;
          }
        }

        @media (max-width: 768px) {
          .uom-header {
            padding: 0 20px;
          }
          .uom-body {
            padding: 20px;
          }
          .uom-footer {
            padding: 16px 20px;
            flex-direction: column-reverse;
          }
          .uom-btn {
            width: 100%;
            justify-content: center;
          }
        }
      `}</style>

            <div className="uom-overlay" onClick={onClose}>
                <div className="uom-modal" onClick={e => e.stopPropagation()}>
                    {/* Header */}
                    <div className="uom-header">
                        <div className="uom-header-left">
                            <div className="uom-header-icon">
                                <Package size={18} />
                            </div>
                            <h2 className="uom-title">
                                {isEditing ? "Edit UOM" : "New UOM"}
                                <span className="uom-subtitle">— {isEditing ? "Modify unit of measurement" : "Create new unit of measurement"}</span>
                            </h2>
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                            <div style={{ position: "relative" }} ref={moreMenuRef}>
                                <button
                                    type="button"
                                    style={{
                                        padding: "6px 8px",
                                        borderRadius: "6px",
                                        border: "1px solid #d1d5db",
                                        background: "#fff",
                                        cursor: "pointer",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        color: "#374151"
                                    }}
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
                            <button className="uom-close" onClick={onClose}>×</button>
                        </div>
                    </div>

                    {/* body */}
                    <div className="uom-body">
                        <div className="uom-layout">
                            {/* Left Column - Basic Info */}
                            <div>
                                {/* Card 1: Basic Information */}
                                {uomCustom?.isSectionVisible("basic_info") && (
                                <div className="uom-card" data-section="basic_info">
                                    <div className="uom-card-header">
                                        <div className="uom-card-number">1</div>
                                        <div className="uom-card-title">{uomCustom?.getSectionLabel("basic_info", "Basic Information")}</div>
                                    </div>
                                    <div className="uom-card-body">
                                        <div className="uom-grid">
                                            {!uomCustom?.isFieldHidden("uom_name") && (
                                            <div className="uom-group" data-fieldname="uom_name" data-fieldtype="Data" data-original-label="UOM Name">
                                                <label className={`uom-label ${uomCustom?.isFieldRequired("uom_name") !== false ? 'uom-label-required' : ''}`}>
                                                    {uomCustom?.getFieldLabel("uom_name", "UOM Name")}
                                                </label>
                                                <input
                                                    type="text"
                                                    className="uom-input"
                                                    required={uomCustom?.isFieldRequired("uom_name") !== false}
                                                    value={formData.uom_name}
                                                    onChange={e => handleChange("uom_name", e.target.value)}
                                                    placeholder="e.g., Box, Carton, Kilogram"
                                                />
                                            </div>
                                            )}
                                            {!uomCustom?.isFieldHidden("uom_short_name") && (
                                            <div className="uom-group" data-fieldname="uom_short_name" data-fieldtype="Data" data-original-label="Short Name">
                                                <label className={`uom-label ${uomCustom?.isFieldRequired("uom_short_name") ? 'uom-label-required' : ''}`}>
                                                    {uomCustom?.getFieldLabel("uom_short_name", "Short Name")}
                                                </label>
                                                <input
                                                    type="text"
                                                    className="uom-input"
                                                    required={Boolean(uomCustom?.isFieldRequired("uom_short_name"))}
                                                    value={formData.uom_short_name}
                                                    onChange={e => handleChange("uom_short_name", e.target.value)}
                                                    placeholder="e.g., Bx, Ct, kg"
                                                />
                                            </div>
                                            )}
                                            {!uomCustom?.isFieldHidden("uom_code") && (
                                            <div className="uom-group" data-fieldname="uom_code" data-fieldtype="Data" data-original-label="UOM Code">
                                                <label className={`uom-label ${uomCustom?.isFieldRequired("uom_code") ? 'uom-label-required' : ''}`}>
                                                    {uomCustom?.getFieldLabel("uom_code", "UOM Code")}
                                                </label>
                                                <input
                                                    type="text"
                                                    className="uom-input"
                                                    required={Boolean(uomCustom?.isFieldRequired("uom_code"))}
                                                    value={formData.uom_code}
                                                    onChange={e => handleChange("uom_code", e.target.value)}
                                                    placeholder="e.g., BOX, KG, LTR"
                                                />
                                            </div>
                                            )}
                                            {!uomCustom?.isFieldHidden("uom_type") && (
                                            <div className="uom-group" data-fieldname="uom_type" data-fieldtype="Select" data-original-label="UOM Type">
                                                <label className={`uom-label ${uomCustom?.isFieldRequired("uom_type") ? 'uom-label-required' : ''}`}>
                                                    {uomCustom?.getFieldLabel("uom_type", "UOM Type")}
                                                </label>
                                                <select
                                                    className="uom-select"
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
                                            <div className="uom-group" data-fieldname="description" data-fieldtype="Text" data-original-label="Description">
                                                <label className={`uom-label ${uomCustom?.isFieldRequired("description") ? 'uom-label-required' : ''}`}>
                                                    {uomCustom?.getFieldLabel("description", "Description")}
                                                </label>
                                                <textarea
                                                    className="uom-textarea"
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

                                {/* Card 2: Decimal Control */}
                                {uomCustom?.isSectionVisible("decimal_control") && (
                                <>
                                <div className="uom-card" data-section="decimal_control">
                                    <div className="uom-card-header">
                                        <div className="uom-card-number">2</div>
                                        <div className="uom-card-title">{uomCustom?.getSectionLabel("decimal_control", "Decimal Control")}</div>
                                    </div>
                                    <div className="uom-card-body">
                                        <div className="uom-grid">
                                            {!uomCustom?.isFieldHidden("decimal_precision") && (
                                            <div className="uom-group" data-fieldname="decimal_precision" data-fieldtype="Select" data-original-label="Decimal Precision">
                                                <label className="uom-label">{uomCustom?.getFieldLabel("decimal_precision", "Decimal Precision")}</label>
                                                <select
                                                    className="uom-select"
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
                                            {!uomCustom?.isFieldHidden("allow_fraction") && (
                                            <div className="uom-group" data-fieldname="allow_fraction" data-fieldtype="Check" data-original-label="Allow Fractional Quantities">
                                                <label className="uom-checkbox">
                                                    <input
                                                        type="checkbox"
                                                        checked={formData.allow_fraction}
                                                        onChange={e => handleChange("allow_fraction", e.target.checked)}
                                                    />
                                                    <span>{uomCustom?.getFieldLabel("allow_fraction", "Allow fractional quantities")}</span>
                                                </label>
                                            </div>
                                            )}
                                            {renderCustomFieldsForSection("decimal_control")}
                                        </div>
                                    </div>
                                </div>

                                {/* Card 3: Packaging Level */}
                                {!uomCustom?.isFieldHidden("packaging_level") && (
                                <div className="uom-card" data-section="decimal_control">
                                    <div className="uom-card-header">
                                        <div className="uom-card-number">3</div>
                                        <div className="uom-card-title">Packaging Level</div>
                                    </div>
                                    <div className="uom-card-body">
                                        <div className="uom-grid">
                                            <div className="uom-group" data-fieldname="packaging_level" data-fieldtype="Select" data-original-label="Packaging Level">
                                                <label className="uom-label">{uomCustom?.getFieldLabel("packaging_level", "Packaging Level")}</label>
                                                <select
                                                    className="uom-select"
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
                                        </div>
                                    </div>
                                </div>
                                )}
                                </>
                                )}
                            </div>

                            {/* Right Column - Classification, Barcodes, Conversions */}
                            <div>
                                {/* Card 4: Classification */}
                                {uomCustom?.isSectionVisible("roles") && (
                                <div className="uom-card" data-section="roles">
                                    <div className="uom-card-header">
                                        <div className="uom-card-number">4</div>
                                        <div className="uom-card-title">{uomCustom?.getSectionLabel("roles", "Roles & Classifications")}</div>
                                    </div>
                                    <div className="uom-card-body">
                                        <div className="uom-grid">
                                            {!uomCustom?.isFieldHidden("is_inventory_uom") && (
                                            <div className="uom-group" data-fieldname="is_inventory_uom" data-fieldtype="Check" data-original-label="Inventory UOM">
                                                <label className="uom-checkbox">
                                                    <input
                                                        type="checkbox"
                                                        checked={formData.is_inventory_uom}
                                                        onChange={e => handleChange("is_inventory_uom", e.target.checked)}
                                                    />
                                                    <span>{uomCustom?.getFieldLabel("is_inventory_uom", "Inventory UOM")}</span>
                                                </label>
                                            </div>
                                            )}
                                            {!uomCustom?.isFieldHidden("is_packaging_uom") && (
                                            <div className="uom-group" data-fieldname="is_packaging_uom" data-fieldtype="Check" data-original-label="Packaging UOM">
                                                <label className="uom-checkbox">
                                                    <input
                                                        type="checkbox"
                                                        checked={formData.is_packaging_uom}
                                                        onChange={e => handleChange("is_packaging_uom", e.target.checked)}
                                                    />
                                                    <span>{uomCustom?.getFieldLabel("is_packaging_uom", "Packaging UOM")}</span>
                                                </label>
                                            </div>
                                            )}
                                            {!uomCustom?.isFieldHidden("is_weight_uom") && (
                                            <div className="uom-group" data-fieldname="is_weight_uom" data-fieldtype="Check" data-original-label="Weight UOM">
                                                <label className="uom-checkbox">
                                                    <input
                                                        type="checkbox"
                                                        checked={formData.is_weight_uom}
                                                        onChange={e => handleChange("is_weight_uom", e.target.checked)}
                                                    />
                                                    <span>{uomCustom?.getFieldLabel("is_weight_uom", "Weight UOM")}</span>
                                                </label>
                                            </div>
                                            )}
                                            {!uomCustom?.isFieldHidden("is_volume_uom") && (
                                            <div className="uom-group" data-fieldname="is_volume_uom" data-fieldtype="Check" data-original-label="Volume UOM">
                                                <label className="uom-checkbox">
                                                    <input
                                                        type="checkbox"
                                                        checked={formData.is_volume_uom}
                                                        onChange={e => handleChange("is_volume_uom", e.target.checked)}
                                                    />
                                                    <span>{uomCustom?.getFieldLabel("is_volume_uom", "Volume UOM")}</span>
                                                </label>
                                            </div>
                                            )}
                                            {!uomCustom?.isFieldHidden("is_sales_uom") && (
                                            <div className="uom-group" data-fieldname="is_sales_uom" data-fieldtype="Check" data-original-label="Sales UOM">
                                                <label className="uom-checkbox">
                                                    <input
                                                        type="checkbox"
                                                        checked={formData.is_sales_uom}
                                                        onChange={e => handleChange("is_sales_uom", e.target.checked)}
                                                    />
                                                    <span>{uomCustom?.getFieldLabel("is_sales_uom", "Sales UOM")}</span>
                                                </label>
                                            </div>
                                            )}
                                            {!uomCustom?.isFieldHidden("is_purchase_uom") && (
                                            <div className="uom-group" data-fieldname="is_purchase_uom" data-fieldtype="Check" data-original-label="Purchase UOM">
                                                <label className="uom-checkbox">
                                                    <input
                                                        type="checkbox"
                                                        checked={formData.is_purchase_uom}
                                                        onChange={e => handleChange("is_purchase_uom", e.target.checked)}
                                                    />
                                                    <span>{uomCustom?.getFieldLabel("is_purchase_uom", "Purchase UOM")}</span>
                                                </label>
                                            </div>
                                            )}
                                            {!uomCustom?.isFieldHidden("is_active") && (
                                            <div className="uom-group" data-fieldname="is_active" data-fieldtype="Check" data-original-label="Enabled (Active)">
                                                <label className="uom-checkbox">
                                                    <input
                                                        type="checkbox"
                                                        checked={formData.is_active}
                                                        onChange={e => handleChange("is_active", e.target.checked)}
                                                    />
                                                    <span>{uomCustom?.getFieldLabel("is_active", "Enabled (Active)")}</span>
                                                </label>
                                            </div>
                                            )}
                                            {renderCustomFieldsForSection("roles")}
                                        </div>
                                    </div>
                                </div>
                                )}

                                {/* Card 5: Barcodes */}
                                <div className="uom-card">
                                    <div className="uom-card-header">
                                        <div className="uom-card-number">5</div>
                                        <div className="uom-card-title">Barcodes</div>
                                    </div>
                                    <div className="uom-card-body">
                                        <div className="barcode-section">
                                            <div className="barcode-table-container">
                                                <table className="barcode-table">
                                                    <thead>
                                                        <tr>
                                                            <th style={{ width: '30px' }}>#</th>
                                                            <th>Barcode</th>
                                                            <th>Type</th>
                                                            <th style={{ width: '40px' }}>✕</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {formData.barcodes.map((barcode, index) => (
                                                            <tr key={index}>
                                                                <td style={{ textAlign: 'center', fontWeight: '500' }}>
                                                                    {index + 1}
                                                                </td>
                                                                <td>
                                                                    <input
                                                                        type="text"
                                                                        className="barcode-input"
                                                                        value={barcode.barcode}
                                                                        onChange={(e) => handleBarcodeChange(index, 'barcode', e.target.value)}
                                                                        placeholder="Enter barcode"
                                                                    />
                                                                </td>
                                                                <td>
                                                                    <select
                                                                        className="barcode-select"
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
                                                                <td>
                                                                    <button
                                                                        type="button"
                                                                        className="remove-row-btn"
                                                                        onClick={() => removeBarcodeRow(index)}
                                                                        title="Remove row"
                                                                    >
                                                                        <Trash2 size={16} />
                                                                    </button>
                                                                </td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>
                                            <button
                                                type="button"
                                                className="add-row-btn"
                                                onClick={addBarcodeRow}
                                            >
                                                <Plus size={16} />
                                                Add Barcode
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                {/* Card 6: Conversions */}
                                <div className="uom-card">
                                    <div className="uom-card-header">
                                        <div className="uom-card-number">6</div>
                                        <div className="uom-card-title">Conversions</div>
                                    </div>
                                    <div className="uom-card-body">
                                        <div className="conversion-section">
                                            <div className="conversion-table-container">
                                                <table className="conversion-table">
                                                    <thead>
                                                        <tr>
                                                            <th style={{ width: '30px' }}>#</th>
                                                            <th>Target UOM</th>
                                                            <th>Conversion Factor</th>
                                                            <th>Depends on Density</th>
                                                            <th style={{ width: '40px' }}>✕</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {formData.conversions.map((conv, index) => (
                                                            <tr key={index}>
                                                                <td style={{ textAlign: 'center', fontWeight: '500' }}>
                                                                    {index + 1}
                                                                </td>
                                                                <td>
                                                                    <select
                                                                        className="conversion-select"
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
                                                                        className="conversion-input"
                                                                        value={conv.conversion_factor}
                                                                        onChange={(e) => handleConversionChange(index, 'conversion_factor', parseFloat(e.target.value) || 1)}
                                                                        placeholder="1.0"
                                                                        step="0.01"
                                                                    />
                                                                </td>
                                                                <td style={{ textAlign: 'center' }}>
                                                                    <input
                                                                        type="checkbox"
                                                                        checked={conv.is_density_dependent}
                                                                        onChange={(e) => handleConversionChange(index, 'is_density_dependent', e.target.checked)}
                                                                        style={{ width: '16px', height: '16px', cursor: 'pointer', accentColor: '#0e8a66' }}
                                                                    />
                                                                </td>
                                                                <td>
                                                                    <button
                                                                        type="button"
                                                                        className="remove-row-btn"
                                                                        onClick={() => removeConversionRow(index)}
                                                                        title="Remove row"
                                                                    >
                                                                        <Trash2 size={16} />
                                                                    </button>
                                                                </td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>
                                            <button
                                                type="button"
                                                className="add-row-btn"
                                                onClick={addConversionRow}
                                            >
                                                <Plus size={16} />
                                                Add Conversion
                                            </button>
                                            <div style={{ marginTop: '12px', fontSize: '11px', color: '#9b98b8' }}>
                                                Define how this UOM converts to other UOMs.
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Custom Sections */}
                        {uomCustom?.getCustomSections?.()?.map(renderCustomSection)}

                        {/* Alerts */}
                        {error && (
                            <div className="uom-alert uom-alert-error" style={{ marginTop: '20px' }}>
                                <AlertCircle size={16} />
                                {error}
                            </div>
                        )}
                        {success && (
                            <div className="uom-alert uom-alert-success" style={{ marginTop: '20px' }}>
                                <CheckCircle size={16} />
                                {success}
                            </div>
                        )}
                    </div>

                    {/* Footer */}
                    <div className="uom-footer">
                        <button
                            type="button"
                            className="uom-btn uom-btn-secondary"
                            onClick={onClose}
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            className="uom-btn uom-btn-primary"
                            onClick={handleSubmit}
                            disabled={loading}
                        >
                            {loading ? (
                                <>
                                    <div className="uom-spinner"></div>
                                    Saving...
                                </>
                            ) : (
                                <>
                                    <Package size={16} />
                                    {isEditing ? "Update UOM" : "Create UOM"}
                                </>
                            )}
                        </button>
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




