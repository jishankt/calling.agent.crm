import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import "../../styles/clp-theme.css";

const CreateBank = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const [loading, setLoading] = useState(false);
    const isSavingRef = useRef(false);
    const [isDataImportOpen, setIsDataImportOpen] = useState(true);

    useEffect(() => {
        const ret = location.state?.returnUrl || location.state?.returnTo;
        if (ret && ret !== location.pathname) {
            sessionStorage.setItem('bankReturnUrl', ret);
        }
    }, [location.state, location.pathname]);

    const [formData, setFormData] = useState({
        bank_name: "",
        website: "",
        swift_number: "",
        transaction_mapping: [
            { id: Date.now(), selected: false, field_in_bank_transaction: "unallocated_amount", column_in_bank_file: "" }
        ]
    });

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value
        }));
    };

    const handleMappingChange = (index, field, value) => {
        const newMapping = [...formData.transaction_mapping];
        newMapping[index][field] = value;
        setFormData({ ...formData, transaction_mapping: newMapping });
    };

    const addRow = () => {
        setFormData(prev => ({
            ...prev,
            transaction_mapping: [
                ...prev.transaction_mapping,
                { id: Date.now(), selected: false, field_in_bank_transaction: "", column_in_bank_file: "" }
            ]
        }));
    };

    const deleteRow = (index) => {
        setFormData(prev => ({
            ...prev,
            transaction_mapping: prev.transaction_mapping.filter((_, idx) => idx !== index)
        }));
    };

    const deleteSelectedRows = () => {
        setFormData(prev => ({
            ...prev,
            transaction_mapping: prev.transaction_mapping.filter(row => !row.selected)
        }));
    };

    const handleToggleAllRows = (e) => {
        const checked = e.target.checked;
        setFormData(prev => ({
            ...prev,
            transaction_mapping: prev.transaction_mapping.map(row => ({
                ...row,
                selected: checked
            }))
        }));
    };

    const handleSave = async () => {
        if (isSavingRef.current || loading) return;
        if (!formData.bank_name || !formData.bank_name.trim()) {
            alert("Please fill in the required field: Bank Name.");
            return;
        }

        isSavingRef.current = true;
        setLoading(true);
        const token = localStorage.getItem("access_token") || localStorage.getItem("token");
        const headers = {
            "Content-Type": "application/json",
            ...(token && { "Authorization": `Bearer ${token}` })
        };

        const payload = { ...formData };

        try {
            const res = await fetch(`${API_BASE_URL}/banks/`, {
                method: "POST",
                headers: headers,
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                const responseData = await res.json().catch(() => ({}));
                alert("Bank Created Successfully!");
                const returnTarget = location.state?.returnUrl || location.state?.returnTo || sessionStorage.getItem('bankReturnUrl');
                sessionStorage.removeItem('bankReturnUrl');
                if (returnTarget && returnTarget !== location.pathname) {
                    navigate(returnTarget, { state: { returnTo: location.state?.returnTo || returnTarget, newBank: responseData.bank_name || formData.bank_name.trim() } });
                } else {
                    navigate('/banks');
                }
            } else {
                const err = await res.json();
                alert(`Failed to save: ${err.detail || JSON.stringify(err)}`);
            }
        } catch (error) {
            console.error("Error saving bank:", error);
            alert("Network error while saving Bank.");
        } finally {
            isSavingRef.current = false;
            setLoading(false);
        }
    };

    // Scoped CSS matching CreateBankAccount & CreateShippingRule
    const bankStyles = `
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=DM+Sans:wght@400;500;600;700&display=swap');

    .bank-create-shell {
        font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif !important;
        font-size: 13.5px !important;
    }

    /* Header matching CreateBankAccount (height 48px, padding 0 24px) */
    .bank-create-shell .clp-header,
    .bank-create-shell .cba-top-header {
        height: 48px !important;
        min-height: 48px !important;
        max-height: 48px !important;
        padding: 0 24px !important;
        display: flex !important;
        flex-direction: row !important;
        align-items: center !important;
        justify-content: space-between !important;
        flex-wrap: nowrap !important;
        gap: 12px !important;
        position: sticky !important;
        top: 0 !important;
        z-index: 100 !important;
        box-sizing: border-box !important;
        width: 100% !important;
    }

    .bank-create-shell .clp-header-left,
    .bank-create-shell .cba-header-left {
        display: flex !important;
        flex-direction: row !important;
        align-items: center !important;
        justify-content: flex-start !important;
        gap: 12px !important;
        min-width: 0 !important;
        width: auto !important;
        max-width: none !important;
        flex: 1 1 auto !important;
        overflow: hidden !important;
        flex-wrap: nowrap !important;
    }

    .bank-create-shell .clp-title-row,
    .bank-create-shell .cba-title-row {
        display: flex !important;
        flex-direction: row !important;
        align-items: center !important;
        gap: 10px !important;
        min-width: 0 !important;
        width: auto !important;
        flex: 1 1 auto !important;
        overflow: hidden !important;
        flex-wrap: nowrap !important;
    }

    .bank-create-shell .clp-header-actions,
    .bank-create-shell .cba-header-actions {
        display: flex !important;
        flex-direction: row !important;
        align-items: center !important;
        justify-content: flex-end !important;
        gap: 8px !important;
        width: auto !important;
        max-width: none !important;
        flex: 0 0 auto !important;
        flex-shrink: 0 !important;
        flex-wrap: nowrap !important;
        margin-left: auto !important;
    }

    .bank-create-shell .save-text-desktop {
        display: inline !important;
    }
    .bank-create-shell .save-text-mobile {
        display: none !important;
    }

    @media (max-width: 768px) {
        .bank-create-shell .clp-header,
        .bank-create-shell .cba-top-header {
            height: 48px !important;
            min-height: 48px !important;
            max-height: 48px !important;
            padding: 0 12px !important;
            display: flex !important;
            flex-direction: row !important;
            flex-wrap: nowrap !important;
            align-items: center !important;
            justify-content: space-between !important;
            gap: 8px !important;
            width: 100% !important;
        }
        .bank-create-shell .clp-header-left,
        .bank-create-shell .cba-header-left {
            display: flex !important;
            flex-direction: row !important;
            align-items: center !important;
            justify-content: flex-start !important;
            flex-wrap: nowrap !important;
            width: auto !important;
            max-width: none !important;
            flex: 1 1 auto !important;
            min-width: 0 !important;
            gap: 8px !important;
            overflow: hidden !important;
        }
        .bank-create-shell .clp-title-row,
        .bank-create-shell .cba-title-row {
            display: flex !important;
            flex-direction: row !important;
            align-items: center !important;
            flex-wrap: nowrap !important;
            gap: 6px !important;
            min-width: 0 !important;
            width: auto !important;
            flex: 1 1 auto !important;
            overflow: hidden !important;
        }
        .bank-create-shell .clp-title,
        .bank-create-shell .cba-header-title {
            font-size: 13.5px !important;
            white-space: nowrap !important;
            overflow: hidden !important;
            text-overflow: ellipsis !important;
            min-width: 0 !important;
            flex-shrink: 1 !important;
        }
        .bank-create-shell .clp-status-pill,
        .bank-create-shell .cba-status-pill {
            flex-shrink: 0 !important;
            white-space: nowrap !important;
            font-size: 9px !important;
            padding: 2px 6px !important;
            display: inline-flex !important;
            align-items: center !important;
        }
        .bank-create-shell .clp-header-actions,
        .bank-create-shell .cba-header-actions {
            display: flex !important;
            flex-direction: row !important;
            flex-wrap: nowrap !important;
            align-items: center !important;
            justify-content: flex-end !important;
            width: auto !important;
            max-width: none !important;
            flex: 0 0 auto !important;
            flex-shrink: 0 !important;
            gap: 6px !important;
            margin-left: auto !important;
        }
        .bank-create-shell .primary-btn-3d,
        .bank-create-shell .clp-save-btn-compact,
        .bank-create-shell .cba-save-btn {
            width: auto !important;
            flex: 0 0 auto !important;
            flex-shrink: 0 !important;
        }
        .bank-create-shell .save-text-desktop {
            display: none !important;
        }
        .bank-create-shell .save-text-mobile {
            display: inline !important;
        }
        .bank-create-shell .clp-save-btn-compact .button-inner {
            height: 25px !important;
            min-height: 25px !important;
            padding: 0 9px !important;
        }
        .bank-create-shell .clp-save-btn-compact .button-inner span {
            font-size: 10.5px !important;
            gap: 4px !important;
        }
    }

    @media (max-width: 480px) {
        .bank-create-shell .clp-header,
        .bank-create-shell .cba-top-header {
            height: 44px !important;
            min-height: 44px !important;
            max-height: 44px !important;
            padding: 0 8px !important;
            display: flex !important;
            flex-direction: row !important;
            flex-wrap: nowrap !important;
            align-items: center !important;
            justify-content: space-between !important;
            gap: 6px !important;
            width: 100% !important;
        }
        .bank-create-shell .clp-header-left,
        .bank-create-shell .cba-header-left {
            display: flex !important;
            flex-direction: row !important;
            align-items: center !important;
            justify-content: flex-start !important;
            flex-wrap: nowrap !important;
            width: auto !important;
            max-width: none !important;
            flex: 1 1 auto !important;
            min-width: 0 !important;
            gap: 6px !important;
            overflow: hidden !important;
        }
        .bank-create-shell .uiverse-back-btn,
        .bank-create-shell .cba-back-btn {
            width: 78px !important;
            min-width: 78px !important;
            max-width: 78px !important;
            height: 26px !important;
            min-height: 26px !important;
            padding-right: 6px !important;
            flex-shrink: 0 !important;
            display: inline-flex !important;
        }
        .bank-create-shell .uiverse-back-btn .btn-label,
        .bank-create-shell .cba-back-btn .btn-label {
            font-size: 10px !important;
            line-height: 1 !important;
        }
        .bank-create-shell .uiverse-back-btn .green-box,
        .bank-create-shell .cba-back-btn .green-box {
            height: 20px !important;
            width: 20px !important;
            left: 2.5px !important;
            top: 2.5px !important;
            border-radius: 4px !important;
            padding-left: 4px !important;
        }
        .bank-create-shell .uiverse-back-btn .back-arrow-icon,
        .bank-create-shell .cba-back-btn .back-arrow-icon {
            width: 10px !important;
            height: 10px !important;
        }
        .bank-create-shell .clp-title-row,
        .bank-create-shell .cba-title-row {
            display: flex !important;
            flex-direction: row !important;
            align-items: center !important;
            flex-wrap: nowrap !important;
            gap: 5px !important;
            min-width: 0 !important;
            width: auto !important;
            flex: 1 1 auto !important;
            overflow: hidden !important;
        }
        .bank-create-shell .clp-title,
        .bank-create-shell .cba-header-title {
            font-size: 12px !important;
            font-weight: 700 !important;
            white-space: nowrap !important;
            overflow: hidden !important;
            text-overflow: ellipsis !important;
            min-width: 0 !important;
            flex-shrink: 1 !important;
        }
        .bank-create-shell .clp-status-pill,
        .bank-create-shell .cba-status-pill {
            font-size: 8.5px !important;
            padding: 1.5px 5.5px !important;
            flex-shrink: 0 !important;
            white-space: nowrap !important;
            display: inline-flex !important;
            align-items: center !important;
            gap: 4px !important;
        }
        .bank-create-shell .clp-status-dot {
            width: 4.5px !important;
            height: 4.5px !important;
            flex-shrink: 0 !important;
        }
        .bank-create-shell .clp-header-actions,
        .bank-create-shell .cba-header-actions {
            display: flex !important;
            flex-direction: row !important;
            flex-wrap: nowrap !important;
            align-items: center !important;
            justify-content: flex-end !important;
            width: auto !important;
            max-width: none !important;
            flex: 0 0 auto !important;
            flex-shrink: 0 !important;
            gap: 4px !important;
            margin-left: auto !important;
        }
        .bank-create-shell .primary-btn-3d,
        .bank-create-shell .clp-save-btn-compact,
        .bank-create-shell .cba-save-btn {
            width: auto !important;
            flex: 0 0 auto !important;
            flex-shrink: 0 !important;
            border-radius: 5px !important;
        }
        .bank-create-shell .clp-save-btn-compact .button-inner {
            height: 25px !important;
            min-height: 25px !important;
            padding: 0 8px !important;
            border-radius: 5px !important;
        }
        .bank-create-shell .clp-save-btn-compact .button-inner span {
            font-size: 10.5px !important;
            font-weight: 600 !important;
            gap: 3.5px !important;
        }
        .bank-create-shell .clp-save-btn-compact .button-inner span svg {
            width: 10px !important;
            height: 10px !important;
            flex-shrink: 0 !important;
        }
        .bank-create-shell .save-text-desktop {
            display: none !important;
        }
        .bank-create-shell .save-text-mobile {
            display: inline !important;
        }
    }

    /* Back Button: exact CreateBankAccount size (28px height, 94px width, 11px font) */
    .bank-create-shell .uiverse-back-btn {
        height: 28px !important;
        min-height: 28px !important;
        width: 94px !important;
        min-width: 94px !important;
        border-radius: 7px !important;
        padding-right: 10px !important;
        box-sizing: border-box !important;
    }
    .bank-create-shell .uiverse-back-btn .green-box {
        left: 2.5px !important;
        top: 2.5px !important;
        height: 21px !important;
        width: 21px !important;
        border-radius: 5px !important;
        padding-left: 4.5px !important;
    }
    .bank-create-shell .uiverse-back-btn:hover .green-box {
        width: calc(100% - 5px) !important;
    }
    .bank-create-shell .uiverse-back-btn .back-arrow-icon {
        width: 11px !important;
        height: 11px !important;
    }
    .bank-create-shell .uiverse-back-btn .btn-label {
        font-size: 11px !important;
        font-weight: 600 !important;
        font-family: 'DM Sans', sans-serif !important;
        line-height: 1 !important;
    }

    /* Page Title: exact CreateBankAccount size (14.5px 700 DM Sans) */
    .bank-create-shell .clp-title {
        font-size: 14.5px !important;
        font-weight: 700 !important;
        font-family: 'DM Sans', sans-serif !important;
        letter-spacing: -0.01em !important;
    }

    /* Status Pill: exact CreateBankAccount size (9.5px 700 uppercase, 2px 7px padding) */
    .bank-create-shell .clp-status-pill {
        padding: 2px 7px !important;
        font-size: 9.5px !important;
        font-weight: 700 !important;
        letter-spacing: 0.03em !important;
        text-transform: uppercase !important;
    }
    .bank-create-shell .clp-status-dot {
        width: 5px !important;
        height: 5px !important;
    }

    /* 3D Save Button: exact CreateBankAccount size (27px height, 0 11px padding, 11px 600 font) */
    .bank-create-shell .primary-btn-3d {
        border-radius: 6px !important;
    }
    .bank-create-shell .primary-btn-3d .button-inner,
    .bank-create-shell .clp-save-btn-compact .button-inner {
        height: 27px !important;
        min-height: 27px !important;
        padding: 0 11px !important;
        border-radius: 6px !important;
    }
    .bank-create-shell .primary-btn-3d .button-inner span,
    .bank-create-shell .clp-save-btn-compact .button-inner span {
        font-size: 11px !important;
        font-weight: 600 !important;
        gap: 5px !important;
        font-family: 'Inter', sans-serif !important;
        letter-spacing: -0.01em !important;
    }
    .bank-create-shell .primary-btn-3d .button-inner span svg,
    .bank-create-shell .clp-save-btn-compact .button-inner span svg {
        width: 12px !important;
        height: 12px !important;
    }

    /* Light Mode 3D Save Button Gradient (matching CreateBankAccount) */
    html[data-theme="light"] .bank-create-shell .clp-save-btn-compact .button-inner,
    [data-theme="light"] .bank-create-shell .clp-save-btn-compact .button-inner,
    :root:not([data-theme="dark"]) .bank-create-shell .clp-save-btn-compact .button-inner {
        background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%) !important;
        border: 1px solid rgba(255, 255, 255, 0.45) !important;
    }

    /* Section Card Header (matching CreateBankAccount: 13px title, 20px badge, 11px desc) */
    .bank-create-shell .clp-section-header {
        padding: 8px 18px !important;
    }
    .bank-create-shell .clp-section-number-badge {
        width: 20px !important;
        height: 20px !important;
        font-size: 10px !important;
        font-weight: 700 !important;
        border-radius: 5px !important;
        font-family: 'Inter', sans-serif !important;
    }
    .bank-create-shell .clp-section-title {
        font-size: 13px !important;
        font-weight: 700 !important;
        font-family: 'DM Sans', sans-serif !important;
    }
    .bank-create-shell .clp-section-desc {
        font-size: 11px !important;
        font-family: 'Inter', sans-serif !important;
    }

    /* Field Labels (matching CreateBankAccount: 11.5px 600) */
    .bank-create-shell .clp-label {
        font-size: 11.5px !important;
        font-weight: 600 !important;
        font-family: 'Inter', sans-serif !important;
        letter-spacing: 0.01em !important;
    }
    .bank-create-shell .clp-required-star {
        font-size: 11.5px !important;
        margin-left: 2px !important;
        color: #ef4444 !important;
    }

    /* Input Boxes & Dropdowns: exact CreateBankAccount size (32px height, 12px font, 7px radius, 0 10px padding) */
    .bank-create-shell .clp-input,
    .bank-create-shell .clp-select {
        height: 32px !important;
        padding: 0 10px !important;
        border-radius: 7px !important;
        font-size: 12px !important;
        font-family: 'Inter', sans-serif !important;
    }
    .bank-create-shell .clp-input:focus,
    .bank-create-shell .clp-select:focus {
        border-color: #3b82f6 !important;
        box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15) !important;
    }

    /* Custom Bank Mapping Table */
    .bank-create-shell .bank-mapping-table-wrap {
        border: 1px solid var(--clp-border, #e2e8f0);
        border-radius: 8px;
        overflow-x: auto;
        margin-top: 8px;
        background: var(--clp-card-bg, #ffffff);
    }
    .bank-create-shell .bank-mapping-table {
        width: 100%;
        min-width: 500px;
        border-collapse: collapse;
        font-size: 12px;
        text-align: left;
    }
    .bank-create-shell .bank-mapping-table th {
        background: var(--clp-card-subtle, #f8fafc);
        color: var(--clp-text-secondary, #64748b);
        font-size: 11px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        padding: 9px 12px;
        border-bottom: 1px solid var(--clp-border, #e2e8f0);
    }
    .bank-create-shell .bank-mapping-table td {
        padding: 6px 10px;
        border-bottom: 1px solid var(--clp-border-subtle, #f1f5f9);
        vertical-align: middle;
        color: var(--clp-text-primary, #0f172a);
    }
    .bank-create-shell .bank-mapping-table tr:last-child td {
        border-bottom: none;
    }
    .bank-create-shell .bank-mapping-input {
        width: 100%;
        height: 28px;
        padding: 0 8px;
        border: 1px solid var(--clp-input-border, #cbd5e1);
        border-radius: 6px;
        font-size: 12px;
        font-family: 'Inter', sans-serif;
        background: var(--clp-input-bg, #ffffff);
        color: var(--clp-text-primary, #0f172a);
        outline: none;
        box-sizing: border-box;
        transition: border-color 0.15s, box-shadow 0.15s;
    }
    .bank-create-shell .bank-mapping-input:focus {
        border-color: #3b82f6 !important;
        box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.15) !important;
    }

    html[data-theme="dark"] .bank-create-shell .bank-mapping-table-wrap {
        border-color: var(--clp-border, #263445) !important;
        background: var(--clp-card-bg, #111A24) !important;
    }
    html[data-theme="dark"] .bank-create-shell .bank-mapping-table th {
        background: var(--clp-card-subtle, #151F2B) !important;
        color: var(--clp-text-secondary, #94A3B8) !important;
        border-bottom-color: var(--clp-border, #263445) !important;
    }
    html[data-theme="dark"] .bank-create-shell .bank-mapping-table td {
        border-bottom-color: var(--clp-border-subtle, #1E293B) !important;
        color: var(--clp-text-primary, #F1F5F9) !important;
    }
    html[data-theme="dark"] .bank-create-shell .bank-mapping-input {
        background: var(--clp-input-bg, #0D151F) !important;
        border-color: var(--clp-input-border, #2A3B4E) !important;
        color: var(--clp-text-primary, #F1F5F9) !important;
    }

    /* Checkbox & Helper Text sizes */
    .bank-create-shell input[type="checkbox"] {
        width: 15px !important;
        height: 15px !important;
        accent-color: #2563eb !important;
        border-radius: 4px !important;
        cursor: pointer;
    }
    html[data-theme="dark"] .bank-create-shell input[type="checkbox"],
    [data-theme="dark"] .bank-create-shell input[type="checkbox"] {
        accent-color: #00A878 !important;
    }
    `;

    return (
        <>
            <style>{bankStyles}</style>
            <div className="clp-page bank-account-create-shell bank-create-shell">
                {/* TOP HEADER */}
                <header className="clp-header cba-top-header" style={{ flexWrap: 'nowrap' }}>
                    <div className="clp-header-left cba-header-left">
                        <button
                            type="button"
                            className="uiverse-back-btn cba-back-btn"
                            onClick={() => {
                                const returnTarget = location.state?.returnUrl || location.state?.returnTo || sessionStorage.getItem('bankReturnUrl');
                                sessionStorage.removeItem('bankReturnUrl');
                                if (returnTarget && returnTarget !== location.pathname) {
                                    navigate(returnTarget);
                                } else {
                                    navigate('/banks');
                                }
                            }}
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

                        <div className="clp-title-row cba-title-row">
                            <h1 className="clp-title cba-header-title">
                                New {getDoctypeAlias('Bank')}
                            </h1>
                            <span className="clp-status-pill cba-status-pill">
                                <span className="clp-status-dot" />
                                Not Saved
                            </span>
                        </div>
                    </div>

                    <div className="clp-header-actions cba-header-actions" style={{ width: 'auto', flexShrink: 0 }}>
                        <button
                            type="button"
                            className="primary-btn-3d clp-save-btn-compact cba-save-btn"
                            onClick={handleSave}
                            disabled={loading}
                        >
                            <div className="button-outer">
                                <div className="button-inner">
                                    <span>
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 11, height: 11, flexShrink: 0 }}>
                                            <polyline points="20 6 9 17 4 12" />
                                        </svg>
                                        <span className="save-text-desktop">{loading ? "Saving..." : "Save"}</span>
                                        <span className="save-text-mobile">{loading ? "Saving..." : "Save"}</span>
                                    </span>
                                </div>
                            </div>
                        </button>
                    </div>
                </header>

                {/* WORKSPACE */}
                <div className="clp-workspace">
                    <div className="clp-container">
                        <div className="clp-main-content-layout">
                            <div className="clp-form-column">
                                <form onSubmit={(e) => { e.preventDefault(); handleSave(); }} style={{ margin: 0, padding: 0, width: '100%', display: 'flex', flexDirection: 'column', gap: '14px' }}>

                                    {/* 01: BASIC DETAILS */}
                                    <div className="clp-section-card" data-section-key="details" data-section-label="Details">
                                        <div className="clp-section-header">
                                            <div className="clp-section-header-left">
                                                <div className="clp-section-number-badge">01</div>
                                                <div className="clp-section-title-wrap">
                                                    <h3 className="clp-section-title">{getDoctypeAlias('Bank')} Details</h3>
                                                    <p className="clp-section-desc">Primary bank identification, website, and SWIFT number</p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="clp-section-body">
                                            <div className="clp-grid-2">
                                                {/* Bank Name */}
                                                <div className="clp-form-group">
                                                    <label className="clp-label">
                                                        Bank Name <span className="clp-required-star">*</span>
                                                    </label>
                                                    <input
                                                        type="text"
                                                        className="clp-input"
                                                        name="bank_name"
                                                        value={formData.bank_name}
                                                        onChange={handleChange}
                                                        placeholder="Enter Bank Name"
                                                        required
                                                    />
                                                </div>

                                                {/* Website */}
                                                <div className="clp-form-group">
                                                    <label className="clp-label">Website</label>
                                                    <input
                                                        type="text"
                                                        className="clp-input"
                                                        name="website"
                                                        value={formData.website}
                                                        onChange={handleChange}
                                                        placeholder="e.g. https://www.bank.com"
                                                    />
                                                </div>

                                                {/* SWIFT Number */}
                                                <div className="clp-form-group">
                                                    <label className="clp-label">SWIFT Number</label>
                                                    <input
                                                        type="text"
                                                        className="clp-input"
                                                        name="swift_number"
                                                        value={formData.swift_number}
                                                        onChange={handleChange}
                                                        placeholder="Enter SWIFT Number"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* 02: DATA IMPORT CONFIGURATION */}
                                    <div className="clp-section-card" data-section-key="data_import" data-section-label="Data Import Configuration">
                                        <div
                                            className="clp-section-header"
                                            onClick={() => setIsDataImportOpen(!isDataImportOpen)}
                                            style={{ cursor: 'pointer', userSelect: 'none' }}
                                        >
                                            <div className="clp-section-header-left">
                                                <div className="clp-section-number-badge">02</div>
                                                <div className="clp-section-title-wrap">
                                                    <h3 className="clp-section-title">Data Import Configuration</h3>
                                                    <p className="clp-section-desc">Bank transaction field mapping for automated imports</p>
                                                </div>
                                            </div>
                                            <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center' }}>
                                                <svg
                                                    viewBox="0 0 24 24"
                                                    width="16"
                                                    height="16"
                                                    stroke="currentColor"
                                                    fill="none"
                                                    strokeWidth="2"
                                                    style={{
                                                        transform: isDataImportOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                                                        transition: 'transform 0.2s',
                                                        color: 'var(--clp-text-secondary, #64748b)'
                                                    }}
                                                >
                                                    <polyline points="6 9 12 15 18 9" />
                                                </svg>
                                            </div>
                                        </div>

                                        {isDataImportOpen && (
                                            <div className="clp-section-body">
                                                <div className="clp-label" style={{ marginBottom: "6px" }}>
                                                    Bank Transaction Mapping
                                                </div>
                                                <div className="bank-mapping-table-wrap">
                                                    <table className="bank-mapping-table">
                                                        <thead>
                                                            <tr>
                                                                <th style={{ width: "36px", textAlign: "center" }}>
                                                                    <input
                                                                        type="checkbox"
                                                                        checked={formData.transaction_mapping.length > 0 && formData.transaction_mapping.every(r => r.selected)}
                                                                        onChange={handleToggleAllRows}
                                                                    />
                                                                </th>
                                                                <th style={{ width: "45px", textAlign: "center" }}>No.</th>
                                                                <th>Field in Bank Transaction <span className="clp-required-star">*</span></th>
                                                                <th>Column in Bank File <span className="clp-required-star">*</span></th>
                                                                <th style={{ width: "50px", textAlign: "center" }}>Actions</th>
                                                            </tr>
                                                        </thead>
                                                        <tbody>
                                                            {formData.transaction_mapping.map((row, idx) => (
                                                                <tr key={row.id}>
                                                                    <td style={{ textAlign: "center" }}>
                                                                        <input
                                                                            type="checkbox"
                                                                            checked={Boolean(row.selected)}
                                                                            onChange={(e) => handleMappingChange(idx, 'selected', e.target.checked)}
                                                                        />
                                                                    </td>
                                                                    <td style={{ textAlign: "center", color: "var(--clp-text-secondary, #64748b)", fontWeight: 600 }}>
                                                                        {idx + 1}
                                                                    </td>
                                                                    <td>
                                                                        <input
                                                                            type="text"
                                                                            className="bank-mapping-input"
                                                                            value={row.field_in_bank_transaction}
                                                                            onChange={(e) => handleMappingChange(idx, 'field_in_bank_transaction', e.target.value)}
                                                                            placeholder="unallocated_amount"
                                                                        />
                                                                    </td>
                                                                    <td>
                                                                        <input
                                                                            type="text"
                                                                            className="bank-mapping-input"
                                                                            value={row.column_in_bank_file}
                                                                            onChange={(e) => handleMappingChange(idx, 'column_in_bank_file', e.target.value)}
                                                                            placeholder="Column in Bank File"
                                                                        />
                                                                    </td>
                                                                    <td style={{ textAlign: "center" }}>
                                                                        <button
                                                                            type="button"
                                                                            className="trash-btn"
                                                                            title="Delete row"
                                                                            onClick={() => deleteRow(idx)}
                                                                            style={{
                                                                                background: 'none',
                                                                                border: 'none',
                                                                                color: 'var(--clp-text-secondary, #94a3b8)',
                                                                                cursor: 'pointer',
                                                                                padding: '4px',
                                                                                display: 'inline-flex',
                                                                                alignItems: 'center',
                                                                                justifyContent: 'center',
                                                                                borderRadius: '4px'
                                                                            }}
                                                                        >
                                                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: 14, height: 14 }}>
                                                                                <polyline points="3 6 5 6 21 6" />
                                                                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                                                                            </svg>
                                                                        </button>
                                                                    </td>
                                                                </tr>
                                                            ))}
                                                        </tbody>
                                                    </table>
                                                </div>

                                                <div style={{ display: 'flex', gap: '8px', marginTop: '12px', alignItems: 'center' }}>
                                                    <button
                                                        type="button"
                                                        className="clp-btn clp-btn-ghost"
                                                        onClick={addRow}
                                                        style={{
                                                            height: '28px',
                                                            padding: '0 12px',
                                                            fontSize: '11.5px',
                                                            fontWeight: 600,
                                                            display: 'inline-flex',
                                                            alignItems: 'center',
                                                            gap: '5px'
                                                        }}
                                                    >
                                                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                                            <line x1="12" y1="5" x2="12" y2="19" />
                                                            <line x1="5" y1="12" x2="19" y2="12" />
                                                        </svg>
                                                        Add Row
                                                    </button>
                                                    {formData.transaction_mapping.some(r => r.selected) && (
                                                        <button
                                                            type="button"
                                                            className="clp-btn"
                                                            onClick={deleteSelectedRows}
                                                            style={{
                                                                height: '28px',
                                                                padding: '0 12px',
                                                                fontSize: '11.5px',
                                                                fontWeight: 600,
                                                                color: '#ef4444',
                                                                borderColor: 'rgba(239, 68, 68, 0.3)',
                                                                background: 'rgba(239, 68, 68, 0.08)'
                                                            }}
                                                        >
                                                            Delete Selected
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default CreateBank;