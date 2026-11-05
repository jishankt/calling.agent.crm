import React, { useState, useEffect, useRef } from "react";
import { Trash2, ChevronDown, X, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

/**
 * Dedicated Shipping Rule Child Row Editor DocType / Modal Component
 * Supports editing rows from both child tables:
 * 1. Shipping Rule Conditions (From Value, To Value, Shipping Amount)
 * 2. Valid for Countries (Country)
 */
const ShippingRuleRowEditorModal = ({
    isOpen,
    onClose,
    rowIndex,
    rowData,
    tableType, // "conditions" | "countries"
    totalRows = 0,
    countriesList = [],
    onSave, // (index, updatedRowData, tableType) => void
    onAction, // (actionType, index) => void  ['delete', 'insertBelow', 'insertAbove', 'duplicate', 'moveUp', 'moveDown']
    onNavigate, // (newIndex) => void
}) => {
    if (!isOpen || rowData === null || rowData === undefined) return null;

    const navigate = useNavigate();
    const [localData, setLocalData] = useState({ ...rowData });
    const [showMoveDropdown, setShowMoveDropdown] = useState(false);
    const [countryDropdownOpen, setCountryDropdownOpen] = useState(false);
    const [countrySearch, setCountrySearch] = useState("");
    const countryContainerRef = useRef(null);

    // Sync state whenever rowData or rowIndex changes
    useEffect(() => {
        if (rowData) {
            setLocalData({ ...rowData });
            setCountrySearch("");
            setCountryDropdownOpen(false);
        }
    }, [rowData, rowIndex]);

    // Keyboard shortcuts: ESC to close, Ctrl+Up for prev row, Ctrl+Down for next row
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (!isOpen) return;

            if (e.key === "Escape") {
                e.preventDefault();
                onClose();
            } else if (e.ctrlKey && e.key === "ArrowUp") {
                e.preventDefault();
                if (rowIndex > 0 && onNavigate) {
                    onNavigate(rowIndex - 1);
                }
            } else if (e.ctrlKey && e.key === "ArrowDown") {
                e.preventDefault();
                if (rowIndex < totalRows - 1 && onNavigate) {
                    onNavigate(rowIndex + 1);
                }
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isOpen, rowIndex, totalRows, onClose, onNavigate]);

    // Close move dropdown and country dropdown on outside click
    useEffect(() => {
        const handleOutsideClick = (e) => {
            if (countryContainerRef.current && !countryContainerRef.current.contains(e.target)) {
                setCountryDropdownOpen(false);
            }
        };
        document.addEventListener("mousedown", handleOutsideClick);
        return () => document.removeEventListener("mousedown", handleOutsideClick);
    }, []);

    // Change handler for condition fields
    const handleFieldChange = (field, value) => {
        const updated = { ...localData, [field]: value };
        setLocalData(updated);
        if (onSave) {
            onSave(rowIndex, updated, tableType);
        }
    };

    // Change handler for Country
    const handleSelectCountry = (countryObj) => {
        const updated = {
            ...localData,
            country_id: countryObj ? countryObj.id : null,
            country_name: countryObj ? countryObj.country_name : "",
        };
        setLocalData(updated);
        setCountryDropdownOpen(false);
        setCountrySearch("");
        if (onSave) {
            onSave(rowIndex, updated, tableType);
        }
    };

    const handleClearCountry = (e) => {
        e.stopPropagation();
        const updated = {
            ...localData,
            country_id: null,
            country_name: "",
        };
        setLocalData(updated);
        setCountrySearch("");
        if (onSave) {
            onSave(rowIndex, updated, tableType);
        }
    };

    // Filtered countries
    const filteredCountries = countriesList.filter((c) => {
        if (!countrySearch.trim()) return true;
        const q = countrySearch.toLowerCase();
        return (
            (c.country_name || "").toLowerCase().includes(q) ||
            (c.code || "").toLowerCase().includes(q)
        );
    });

    const isConditions = tableType === "conditions";

    return (
        <div className="sr-editor-overlay" onClick={onClose}>
            <div
                className="sr-editor-card"
                onClick={(e) => e.stopPropagation()}
            >
                {/* ── TOP HEADER ── */}
                <div className="sr-editor-header">
                    <h2 className="sr-editor-title">
                        Editing Row #{rowIndex + 1}
                    </h2>

                    <div className="sr-editor-actions">
                        {/* Red Delete Button */}
                        <button
                            type="button"
                            className="sr-btn-delete"
                            title="Delete Row"
                            onClick={() => {
                                if (onAction) onAction("delete", rowIndex);
                            }}
                        >
                            <Trash2 size={16} />
                        </button>

                        {/* Insert Below */}
                        <button
                            type="button"
                            className="sr-btn-action"
                            onClick={() => {
                                if (onAction) onAction("insertBelow", rowIndex);
                            }}
                        >
                            Insert Below
                        </button>

                        {/* Insert Above */}
                        <button
                            type="button"
                            className="sr-btn-action"
                            onClick={() => {
                                if (onAction) onAction("insertAbove", rowIndex);
                            }}
                        >
                            Insert Above
                        </button>

                        {/* Duplicate */}
                        <button
                            type="button"
                            className="sr-btn-action"
                            onClick={() => {
                                if (onAction) onAction("duplicate", rowIndex);
                            }}
                        >
                            <svg
                                viewBox="0 0 24 24"
                                width="14"
                                height="14"
                                stroke="currentColor"
                                strokeWidth="2"
                                fill="none"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                            </svg>
                            Duplicate
                        </button>

                        {/* Move Dropdown */}
                        <div style={{ position: "relative" }}>
                            <button
                                type="button"
                                className="sr-btn-action"
                                onClick={() => setShowMoveDropdown((prev) => !prev)}
                            >
                                Move <ChevronDown size={14} style={{ marginLeft: 2 }} />
                            </button>

                            {showMoveDropdown && (
                                <div className="sr-editor-dropdown-menu">
                                    <button
                                        type="button"
                                        className="sr-editor-dropdown-item"
                                        disabled={rowIndex === 0}
                                        onClick={() => {
                                            setShowMoveDropdown(false);
                                            if (onAction) onAction("moveUp", rowIndex);
                                        }}
                                    >
                                        Move Up
                                    </button>
                                    <button
                                        type="button"
                                        className="sr-editor-dropdown-item"
                                        disabled={rowIndex === totalRows - 1}
                                        onClick={() => {
                                            setShowMoveDropdown(false);
                                            if (onAction) onAction("moveDown", rowIndex);
                                        }}
                                    >
                                        Move Down
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Close button */}
                        <button
                            type="button"
                            className="sr-btn-close"
                            onClick={onClose}
                            title="Close (ESC)"
                        >
                            <ChevronDown size={19} />
                        </button>
                    </div>
                </div>

                {/* ── BODY: FORM FIELDS ── */}
                <div className="sr-editor-body">
                    {isConditions ? (
                        <>
                            {/* From Value */}
                            <div className="sr-editor-field">
                                <label className="sr-editor-label">
                                    From Value <span className="req">*</span>
                                </label>
                                <input
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    className="sr-editor-input"
                                    placeholder="0.00"
                                    value={localData.from_value ?? ""}
                                    onChange={(e) => handleFieldChange("from_value", e.target.value)}
                                    required
                                />
                            </div>

                            {/* To Value */}
                            <div className="sr-editor-field">
                                <label className="sr-editor-label">
                                    To Value
                                </label>
                                <input
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    className="sr-editor-input"
                                    placeholder=""
                                    value={localData.to_value ?? ""}
                                    onChange={(e) => handleFieldChange("to_value", e.target.value)}
                                />
                            </div>

                            {/* Shipping Amount */}
                            <div className="sr-editor-field">
                                <label className="sr-editor-label">
                                    Shipping Amount <span className="req">*</span>
                                </label>
                                <input
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    className={`sr-editor-input ${!localData.shipping_amount && localData.shipping_amount !== 0 ? "has-req-border" : ""}`}
                                    placeholder="0.00"
                                    value={localData.shipping_amount ?? ""}
                                    onChange={(e) => handleFieldChange("shipping_amount", e.target.value)}
                                    required
                                />
                            </div>
                        </>
                    ) : (
                        /* Country Field */
                        <div className="sr-editor-field" ref={countryContainerRef}>
                            <label className="sr-editor-label">
                                Country <span className="req">*</span>
                            </label>
                            <div
                                className={`sr-country-trigger ${countryDropdownOpen ? "open" : ""}`}
                                onClick={() => setCountryDropdownOpen(true)}
                            >
                                <input
                                    type="text"
                                    className="sr-country-input"
                                    placeholder="Select Country..."
                                    value={
                                        countryDropdownOpen
                                            ? countrySearch
                                            : localData.country_name || ""
                                    }
                                    onChange={(e) => {
                                        setCountrySearch(e.target.value);
                                        if (!countryDropdownOpen) setCountryDropdownOpen(true);
                                    }}
                                    onFocus={() => {
                                        setCountryDropdownOpen(true);
                                    }}
                                />

                                <div className="sr-country-icons">
                                    {Boolean(localData.country_name) && (
                                        <button
                                            type="button"
                                            className="sr-country-icon-btn"
                                            title="Clear Country"
                                            onClick={handleClearCountry}
                                        >
                                            <X size={14} />
                                        </button>
                                    )}
                                    <button
                                        type="button"
                                        className="sr-country-icon-btn"
                                        title="Dropdown"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setCountryDropdownOpen((prev) => !prev);
                                        }}
                                    >
                                        <ArrowRight size={14} />
                                    </button>
                                </div>
                            </div>

                            {countryDropdownOpen && (
                                <div className="sr-country-dropdown-list">
                                    <div className="sr-country-search-box" onClick={(e) => e.stopPropagation()}>
                                        <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
                                            <svg
                                                width="13"
                                                height="13"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="2"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                style={{
                                                    position: "absolute",
                                                    left: "9px",
                                                    color: "#94a3b8",
                                                    pointerEvents: "none",
                                                }}
                                            >
                                                <circle cx="11" cy="11" r="8" />
                                                <line x1="21" y1="21" x2="16.65" y2="16.65" />
                                            </svg>
                                            <input
                                                type="text"
                                                className="sr-country-search-input"
                                                placeholder="Search Country..."
                                                value={countrySearch}
                                                onChange={(e) => setCountrySearch(e.target.value)}
                                                autoFocus
                                            />
                                            {countrySearch && (
                                                <span
                                                    onClick={() => setCountrySearch("")}
                                                    style={{
                                                        position: "absolute",
                                                        right: "8px",
                                                        cursor: "pointer",
                                                        color: "#94a3b8",
                                                        fontSize: "14px",
                                                        lineHeight: 1,
                                                        padding: "2px",
                                                    }}
                                                    title="Clear"
                                                >
                                                    ×
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    {filteredCountries.length === 0 ? (
                                        <div className="sr-country-dropdown-empty">
                                            No countries found
                                        </div>
                                    ) : (
                                        filteredCountries.map((c) => (
                                            <div
                                                key={c.id}
                                                className={`sr-country-dropdown-option ${String(c.id) === String(localData.country_id) || c.country_name === localData.country_name ? "selected" : ""}`}
                                                onClick={() => handleSelectCountry(c)}
                                            >
                                                <div style={{ fontWeight: 500 }}>{c.country_name}</div>
                                                {c.code && (
                                                    <div style={{ fontSize: "11px", color: "var(--pl-text-muted, #64748b)" }}>
                                                        Code: {c.code}
                                                    </div>
                                                )}
                                            </div>
                                        ))
                                    )}

                                    <div
                                        className="sr-country-dropdown-create"
                                        onClick={() => {
                                            navigate("/countries/new", {
                                                state: { returnUrl: window.location.pathname },
                                            });
                                        }}
                                    >
                                        + Create a new Country
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* ── FOOTER: SHORTCUTS & INSERT BELOW ── */}
                <div className="sr-editor-footer">
                    <div className="sr-editor-shortcuts">
                        <svg
                            width="18"
                            height="18"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            style={{ opacity: 0.8 }}
                        >
                            <rect x="2" y="4" width="20" height="16" rx="2" />
                            <path d="M6 8h.01M10 8h.01M14 8h.01M18 8h.01M6 12h.01M10 12h.01M14 12h.01M18 12h.01M7 16h10" />
                        </svg>
                        <span style={{ fontWeight: 600, color: "var(--pl-text, #334155)" }}>
                            Shortcuts:
                        </span>
                        <kbd className="sr-kbd">Ctrl + Up</kbd>
                        <span>.</span>
                        <kbd className="sr-kbd">Ctrl + Down</kbd>
                        <span>.</span>
                        <kbd className="sr-kbd">ESC</kbd>
                    </div>

                    <button
                        type="button"
                        className="sr-btn-action"
                        onClick={() => {
                            if (onAction) onAction("insertBelow", rowIndex);
                        }}
                    >
                        Insert Below
                    </button>
                </div>
            </div>

            {/* Embedded CSS scoped specifically to the Row Editor modal */}
            <style>{`
                .sr-editor-overlay {
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: rgba(15, 23, 42, 0.4);
                    z-index: 9999;
                    display: flex;
                    align-items: flex-start;
                    justify-content: center;
                    padding: 50px 16px 60px;
                    overflow-y: auto;
                    backdrop-filter: blur(2px);
                }

                .sr-editor-card {
                    background: #ffffff;
                    width: 100%;
                    max-width: 900px;
                    border: 1px solid #e2e8f0;
                    border-radius: 8px;
                    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.12), 0 2px 6px rgba(0, 0, 0, 0.04);
                    display: flex;
                    flex-direction: column;
                    margin-bottom: 30px;
                    overflow: visible;
                    animation: srCardFadeIn 0.15s ease-out;
                }

                @keyframes srCardFadeIn {
                    from { opacity: 0; transform: translateY(-8px); }
                    to { opacity: 1; transform: translateY(0); }
                }

                .sr-editor-header {
                    padding: 14px 20px;
                    border-bottom: 1px solid #e2e8f0;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    background: #ffffff;
                    border-radius: 6px 6px 0 0;
                    flex-wrap: wrap;
                    gap: 12px;
                }

                .sr-editor-title {
                    font-size: 16px;
                    font-weight: 700;
                    color: #0f172a;
                    margin: 0;
                    font-family: 'Inter', -apple-system, sans-serif;
                }

                .sr-editor-actions {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    flex-wrap: wrap;
                }

                .sr-btn-delete {
                    width: 32px;
                    height: 32px;
                    background: #dc2626;
                    color: #ffffff;
                    border: none;
                    border-radius: 6px;
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    cursor: pointer;
                    transition: background 0.15s;
                }
                .sr-btn-delete:hover {
                    background: #b91c1c;
                }

                .sr-btn-action {
                    padding: 6px 14px;
                    font-size: 13px;
                    font-weight: 500;
                    color: #334155;
                    background: #f8fafc;
                    border: 1px solid #cbd5e1;
                    border-radius: 6px;
                    cursor: pointer;
                    display: inline-flex;
                    align-items: center;
                    gap: 5px;
                    transition: all 0.15s ease;
                    white-space: nowrap;
                    font-family: inherit;
                }
                .sr-btn-action:hover:not(:disabled) {
                    background: #f1f5f9;
                    border-color: #94a3b8;
                    color: #0f172a;
                }
                .sr-btn-action:disabled {
                    opacity: 0.5;
                    cursor: not-allowed;
                }

                .sr-btn-close {
                    width: 32px;
                    height: 32px;
                    background: #f8fafc;
                    border: 1px solid #cbd5e1;
                    border-radius: 6px;
                    color: #64748b;
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    cursor: pointer;
                    transition: all 0.15s;
                }
                .sr-btn-close:hover {
                    background: #f1f5f9;
                    color: #0f172a;
                }

                .sr-editor-dropdown-menu {
                    position: absolute;
                    top: 100%;
                    right: 0;
                    margin-top: 4px;
                    background: #ffffff;
                    border: 1px solid #e2e8f0;
                    border-radius: 6px;
                    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
                    width: 130px;
                    padding: 4px;
                    z-index: 100;
                    display: flex;
                    flex-direction: column;
                }

                .sr-editor-dropdown-item {
                    padding: 8px 12px;
                    border: none;
                    background: transparent;
                    text-align: left;
                    font-size: 13px;
                    font-weight: 500;
                    color: #334155;
                    border-radius: 4px;
                    cursor: pointer;
                    transition: background 0.15s;
                    width: 100%;
                }
                .sr-editor-dropdown-item:hover:not(:disabled) {
                    background: #f1f5f9;
                    color: #0f172a;
                }
                .sr-editor-dropdown-item:disabled {
                    opacity: 0.45;
                    cursor: not-allowed;
                }

                .sr-editor-body {
                    padding: 24px 28px;
                    display: flex;
                    flex-direction: column;
                    gap: 16px;
                    background: #ffffff;
                }

                .sr-editor-field {
                    display: flex;
                    flex-direction: column;
                    gap: 6px;
                    position: relative;
                }

                .sr-editor-label {
                    font-size: 12.5px;
                    font-weight: 500;
                    color: #475569;
                }
                .sr-editor-label .req {
                    color: #ef4444;
                    margin-left: 2px;
                }

                .sr-editor-input {
                    height: 38px;
                    border: 1px solid #cbd5e1;
                    border-radius: 7px;
                    padding: 0 12px;
                    font-size: 13px;
                    color: #0f172a;
                    width: 100%;
                    box-sizing: border-box;
                    outline: none;
                    background: #ffffff;
                    transition: border-color 0.15s, box-shadow 0.15s;
                    font-family: inherit;
                }
                .sr-editor-input:focus {
                    border-color: #94a3b8;
                    background-color: #ffffff;
                    box-shadow: 0 0 0 2px rgba(148, 163, 184, 0.18);
                }
                .sr-editor-input.has-req-border {
                    border-color: #cbd5e1;
                }

                /* Country dropdown trigger in modal */
                .sr-country-trigger {
                    height: 38px;
                    border: 1px solid #cbd5e1;
                    border-radius: 7px;
                    padding: 0 10px;
                    display: flex;
                    align-items: center;
                    background: #ffffff;
                    transition: all 0.15s;
                    position: relative;
                }
                .sr-country-trigger.open,
                .sr-country-trigger:focus-within {
                    border-color: #94a3b8;
                    background-color: #ffffff;
                    box-shadow: 0 0 0 2px rgba(148, 163, 184, 0.18);
                }

                .sr-country-input {
                    flex: 1;
                    height: 100%;
                    border: none;
                    outline: none;
                    font-size: 13px;
                    color: #0f172a;
                    background: transparent;
                    font-family: inherit;
                }

                .sr-country-icons {
                    display: flex;
                    align-items: center;
                    gap: 4px;
                }

                .sr-country-icon-btn {
                    background: transparent;
                    border: none;
                    color: #64748b;
                    cursor: pointer;
                    padding: 4px;
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    border-radius: 4px;
                    transition: color 0.15s;
                }
                .sr-country-icon-btn:hover {
                    color: #0f172a;
                }

                .sr-country-dropdown-list {
                    position: absolute;
                    top: 100%;
                    left: 0;
                    right: 0;
                    margin-top: 4px;
                    background: #ffffff;
                    border: 1px solid #e2e8f0;
                    border-radius: 7px;
                    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
                    max-height: 240px;
                    overflow-y: auto;
                    z-index: 1000;
                }

                .sr-country-search-box {
                    padding: 8px;
                    border-bottom: 1px solid #e2e8f0;
                    background: #ffffff;
                    position: sticky;
                    top: 0;
                    z-index: 10;
                }
                .sr-country-search-input {
                    width: 100%;
                    height: 30px;
                    padding: 0 10px 0 28px;
                    border: 1px solid #cbd5e1;
                    border-radius: 6px;
                    font-size: 12px;
                    background: #ffffff;
                    color: #0f172a;
                    outline: none;
                    box-sizing: border-box;
                    transition: border-color 0.2s, box-shadow 0.2s;
                    font-family: inherit;
                }
                .sr-country-search-input:focus {
                    border-color: #94a3b8;
                    box-shadow: 0 0 0 2px rgba(148, 163, 184, 0.2);
                }
                html[data-theme="dark"] .sr-country-search-box,
                [data-theme="dark"] .sr-country-search-box {
                    background: #111A24;
                    border-color: #263445;
                }
                html[data-theme="dark"] .sr-country-search-input,
                [data-theme="dark"] .sr-country-search-input {
                    background: #182330;
                    border-color: #263445;
                    color: #F1F5F9;
                }

                .sr-country-dropdown-option {
                    padding: 8px 12px;
                    font-size: 12.5px;
                    cursor: pointer;
                    color: #0f172a;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    transition: background 0.15s;
                }
                .sr-country-dropdown-option:hover {
                    background: #f1f5f9;
                }
                .sr-country-dropdown-option.selected {
                    background: #eff6ff;
                    color: #2563eb;
                }

                .sr-country-dropdown-empty {
                    padding: 12px;
                    text-align: center;
                    font-size: 12.5px;
                    color: #94a3b8;
                }

                .sr-country-dropdown-create {
                    padding: 10px 12px;
                    font-size: 12.5px;
                    font-weight: 600;
                    color: #2563eb;
                    border-top: 1px solid #f1f5f9;
                    background: #fafafa;
                    cursor: pointer;
                    transition: background 0.15s;
                }
                .sr-country-dropdown-create:hover {
                    background: #f0fdf4;
                }

                .sr-editor-footer {
                    padding: 14px 24px;
                    border-top: 1px solid #f1f5f9;
                    background: #fafafa;
                    border-radius: 0 0 6px 6px;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    flex-wrap: wrap;
                    gap: 12px;
                }

                .sr-editor-shortcuts {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    font-size: 12.5px;
                    color: #64748b;
                }

                .sr-kbd {
                    background: #f1f5f9;
                    border: 1px solid #cbd5e1;
                    border-radius: 4px;
                    padding: 2px 7px;
                    font-size: 11px;
                    font-weight: 600;
                    color: #475569;
                    font-family: inherit;
                }

                /* Dark Theme Support */
                html[data-theme="dark"] .sr-editor-card,
                [data-theme="dark"] .sr-editor-card {
                    background: #111A24;
                    border-color: #263445;
                    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.4);
                }
                html[data-theme="dark"] .sr-editor-header,
                [data-theme="dark"] .sr-editor-header {
                    background: #0D141D;
                    border-color: #263445;
                }
                html[data-theme="dark"] .sr-editor-title,
                [data-theme="dark"] .sr-editor-title {
                    color: #F1F5F9;
                }
                html[data-theme="dark"] .sr-btn-action,
                [data-theme="dark"] .sr-btn-action,
                html[data-theme="dark"] .sr-btn-close,
                [data-theme="dark"] .sr-btn-close {
                    background: #182330;
                    border-color: #263445;
                    color: #CBD5E1;
                }
                html[data-theme="dark"] .sr-btn-action:hover:not(:disabled),
                [data-theme="dark"] .sr-btn-action:hover:not(:disabled),
                html[data-theme="dark"] .sr-btn-close:hover,
                [data-theme="dark"] .sr-btn-close:hover {
                    background: #223042;
                    color: #F1F5F9;
                }
                html[data-theme="dark"] .sr-editor-dropdown-menu,
                [data-theme="dark"] .sr-editor-dropdown-menu,
                html[data-theme="dark"] .sr-country-dropdown-list,
                [data-theme="dark"] .sr-country-dropdown-list {
                    background: #111A24;
                    border-color: #263445;
                }
                html[data-theme="dark"] .sr-editor-dropdown-item,
                [data-theme="dark"] .sr-editor-dropdown-item,
                html[data-theme="dark"] .sr-country-dropdown-option,
                [data-theme="dark"] .sr-country-dropdown-option {
                    color: #CBD5E1;
                }
                html[data-theme="dark"] .sr-editor-dropdown-item:hover:not(:disabled),
                [data-theme="dark"] .sr-editor-dropdown-item:hover:not(:disabled),
                html[data-theme="dark"] .sr-country-dropdown-option:hover,
                [data-theme="dark"] .sr-country-dropdown-option:hover {
                    background: #1E293B;
                    color: #F1F5F9;
                }
                html[data-theme="dark"] .sr-editor-body,
                [data-theme="dark"] .sr-editor-body {
                    background: #111A24;
                }
                html[data-theme="dark"] .sr-editor-label,
                [data-theme="dark"] .sr-editor-label {
                    color: #94A3B8;
                }
                html[data-theme="dark"] .sr-editor-input,
                [data-theme="dark"] .sr-editor-input,
                html[data-theme="dark"] .sr-country-trigger,
                [data-theme="dark"] .sr-country-trigger {
                    background: #182330;
                    border-color: #263445;
                    color: #F1F5F9;
                }
                html[data-theme="dark"] .sr-editor-input:focus,
                [data-theme="dark"] .sr-editor-input:focus {
                    background: #182330;
                    border-color: #475569;
                    box-shadow: 0 0 0 2px rgba(71, 85, 105, 0.2);
                }
                html[data-theme="dark"] .sr-country-input,
                [data-theme="dark"] .sr-country-input {
                    color: #F1F5F9;
                }
                html[data-theme="dark"] .sr-editor-footer,
                [data-theme="dark"] .sr-editor-footer {
                    background: #0D141D;
                    border-color: #263445;
                }
                html[data-theme="dark"] .sr-kbd,
                [data-theme="dark"] .sr-kbd {
                    background: #182330;
                    border-color: #263445;
                    color: #94A3B8;
                }
                html[data-theme="dark"] .sr-country-dropdown-create,
                [data-theme="dark"] .sr-country-dropdown-create {
                    background: #151F2B;
                    border-color: #263445;
                    color: #38bdf8;
                }

                /* ================================================================
                   RESPONSIVE DESIGN (SHIPPING RULE ROW EDITOR MODAL)
                   ================================================================ */
                @media (max-width: 640px) {
                    .sr-editor-overlay {
                        padding: 16px 8px 30px !important;
                        align-items: flex-start !important;
                    }
                    .sr-editor-card {
                        width: 100% !important;
                        border-radius: 8px !important;
                        margin-bottom: 20px !important;
                    }
                    .sr-editor-header {
                        padding: 10px 12px !important;
                        gap: 8px !important;
                    }
                    .sr-editor-title {
                        font-size: 14px !important;
                    }
                    .sr-editor-actions {
                        gap: 4px !important;
                    }
                    .sr-btn-action {
                        padding: 5px 9px !important;
                        font-size: 11.5px !important;
                    }
                    .sr-btn-delete,
                    .sr-btn-close {
                        width: 28px !important;
                        height: 28px !important;
                    }
                    .sr-editor-body {
                        padding: 14px 12px !important;
                        gap: 12px !important;
                    }
                    .sr-editor-label {
                        font-size: 11.5px !important;
                    }
                    .sr-editor-input,
                    .sr-country-trigger {
                        height: 34px !important;
                        font-size: 12px !important;
                    }
                    .sr-editor-footer {
                        padding: 10px 12px !important;
                        gap: 8px !important;
                    }
                    .sr-editor-shortcuts {
                        display: none !important;
                    }
                    .sr-editor-footer .sr-btn-action {
                        flex: 1 1 auto !important;
                        justify-content: center !important;
                    }
                }
            `}</style>
        </div>
    );
};

export default ShippingRuleRowEditorModal;
