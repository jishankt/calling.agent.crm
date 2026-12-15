import "../../styles/clp-theme.css";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useNavigate, useLocation } from 'react-router-dom';
import {
    X,
    Tag,
    Globe,
    CheckCircle2,
    Trash2,
    Eye,
    Edit3,
    AlertCircle,
    ChevronDown,
    MoreVertical,
    Settings
} from "lucide-react";
import { API_BASE_URL } from "../../config";

import CurrencyCreateForm from "../currency/CurrencyCreateForm";
import CountryCreateForm from "../country/CountryCreateForm";
import ItemModal from "../item/ItemModal";
import ToggleSwitch from "../common/ToggleSwitch";
import CustomizeFormModal from "../CustomizeFormModal";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import DynamicCustomField from "../common/DynamicCustomField";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";

const INITIAL_FORM = {
    price_list_name: "",
    currency: "",
    buying: false,
    selling: false,
    price_not_uom_dependent: false,
    applicable_for_countries: [],
    parent_price_list_id: null,
    parent_price_list_name: "",
    custom_fields: {}
};

// Reusable SearchableSelect matching Quotation / clp-theme style
function SearchableSelect({
    options = [],
    value,
    onChange,
    placeholder = "Select...",
    entityName = "",
    onCreateNew,
    loading = false,
    label = "",
    required = false,
    disabled = false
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
            {label && (
                <label className="clp-label">
                    {label} {required && <span className="clp-required-star">*</span>}
                </label>
            )}
            <div style={{ position: 'relative', width: '100%', zIndex: isOpen ? 100 : 1 }}>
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
                            maxHeight: '240px',
                            display: 'flex',
                            flexDirection: 'column',
                            overflow: 'hidden'
                        }}
                    >
                        <div className="searchable-select-options" style={{ flex: 1, overflowY: 'auto', maxHeight: '190px' }}>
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
                            <div className="searchable-select-footer" style={{ borderTop: '1px solid var(--clp-border, #e2e8f0)', background: 'var(--clp-card-bg, #ffffff)' }}>
                                <div
                                    className="searchable-select-action"
                                    onMouseDown={(e) => e.preventDefault()}
                                    onClick={() => {
                                        setIsOpen(false);
                                        onCreateNew();
                                    }}
                                    style={{
                                        padding: "10px 12px",
                                        cursor: "pointer",
                                        fontWeight: 600,
                                        color: "var(--clp-primary, #099268)",
                                        fontSize: "12.5px",
                                        backgroundColor: "transparent",
                                        transition: "background 0.15s ease"
                                    }}
                                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "var(--clp-card-hover, #f8fafc)"}
                                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
                                >
                                    + Create a new {entityName}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

// Child Table Item Searchable Select with Portal positioning
function ItemSearchableSelect({
    value = "",
    onChange,
    onSelect,
    itemsData = [],
    placeholder = "Search/Type Item...",
    onCreateNew,
    disabled = false
}) {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [dropdownPos, setDropdownPos] = useState({ top: 0, left: 0, width: 280 });
    const inputRef = useRef(null);
    const dropdownRef = useRef(null);

    const updatePosition = () => {
        if (inputRef.current) {
            const rect = inputRef.current.getBoundingClientRect();
            const spaceBelow = window.innerHeight - rect.bottom;
            const openUpward = spaceBelow < 220 && rect.top > 220;
            setDropdownPos({
                top: openUpward ? "auto" : rect.bottom + 2 + "px",
                bottom: openUpward ? (window.innerHeight - rect.top + 4) + "px" : "auto",
                left: Math.max(8, rect.left),
                width: Math.max(rect.width, 260)
            });
        }
    };

    useEffect(() => {
        if (!isOpen) return;

        updatePosition();

        const handleScrollOrResize = () => {
            updatePosition();
        };

        window.addEventListener("scroll", handleScrollOrResize, true);
        window.addEventListener("resize", handleScrollOrResize);

        const handleClickOutside = (e) => {
            if (
                dropdownRef.current && !dropdownRef.current.contains(e.target) &&
                inputRef.current && !inputRef.current.contains(e.target)
            ) {
                setIsOpen(false);
            }
        };

        const handleKeyDown = (e) => {
            if (e.key === "Escape") {
                setIsOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleKeyDown);

        return () => {
            window.removeEventListener("scroll", handleScrollOrResize, true);
            window.removeEventListener("resize", handleScrollOrResize);
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [isOpen]);

    const displayValue = isOpen ? searchTerm : (value || "");

    const filtered = (itemsData || []).filter(opt => {
        if (!opt) return false;
        const query = (isOpen ? searchTerm : (value || "")).toLowerCase().trim();
        if (!query) return true;
        const code = (opt.item_code || opt.name || "").toLowerCase();
        const name = (opt.item_name || "").toLowerCase();
        return code.includes(query) || name.includes(query);
    });

    return (
        <div style={{ position: "relative", width: "100%" }}>
            <input
                ref={inputRef}
                type="text"
                className="clp-input"
                style={{ width: "100%" }}
                value={displayValue}
                placeholder={placeholder}
                disabled={disabled}
                autoComplete="off"
                onFocus={() => {
                    setSearchTerm(value || "");
                    updatePosition();
                    setIsOpen(true);
                }}
                onClick={() => {
                    setSearchTerm(value || "");
                    updatePosition();
                    setIsOpen(true);
                }}
                onChange={(e) => {
                    const val = e.target.value;
                    setSearchTerm(val);
                    onChange(val);
                    if (!isOpen) {
                        updatePosition();
                        setIsOpen(true);
                    }
                }}
            />

            {isOpen && createPortal(
                <div
                    ref={dropdownRef}
                    className="item-searchable-select-menu"
                    style={{
                        position: "fixed",
                        top: dropdownPos.top,
                        bottom: dropdownPos.bottom || "auto",
                        left: dropdownPos.left + "px",
                        width: dropdownPos.width + "px",
                        background: "var(--clp-card-bg, #ffffff)",
                        border: "1px solid var(--clp-border, #cbd5e1)",
                        borderRadius: "8px",
                        boxShadow: "var(--clp-card-elevated-shadow, 0 10px 25px -5px rgba(15,23,42,0.18))",
                        zIndex: 999999,
                        maxHeight: "240px",
                        overflow: "hidden",
                        display: "flex",
                        flexDirection: "column",
                        overflow: "hidden",
                        boxSizing: "border-box"
                    }}
                >
                    <div className="searchable-select-options" style={{ flex: 1, overflowY: "auto", maxHeight: "190px" }}>
                        {filtered.length > 0 ? (
                            filtered.map((opt, idx) => {
                                const code = opt.item_code || opt.name || opt.id || "";
                                const name = opt.item_name;
                                const rate = opt.selling_price || opt.standard_rate || 0;
                                return (
                                    <div
                                        key={opt.id || code || idx}
                                        className="item-searchable-select-item"
                                        style={{
                                            padding: "8px 12px",
                                            cursor: "pointer",
                                            fontSize: "12.5px",
                                            borderBottom: "1px solid var(--clp-border-subtle, #f1f5f9)",
                                            backgroundColor: "transparent",
                                            transition: "background 0.15s ease",
                                            display: "flex",
                                            justifyContent: "space-between",
                                            alignItems: "center"
                                        }}
                                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "var(--clp-card-hover, #f8fafc)"}
                                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
                                        onMouseDown={(e) => {
                                            e.preventDefault();
                                            onSelect(opt);
                                            setIsOpen(false);
                                            setSearchTerm("");
                                        }}
                                    >
                                        <div style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", marginRight: "8px" }}>
                                            <div style={{ fontWeight: 600, color: "var(--clp-text-primary, #0f172a)", fontSize: "12.5px" }}>
                                                {code}
                                            </div>
                                            {name && name !== code && (
                                                <div style={{ fontSize: "11px", color: "var(--clp-text-muted, #64748b)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                                    {name}
                                                </div>
                                            )}
                                        </div>
                                        {rate > 0 && (
                                            <div style={{
                                                fontSize: "11.5px",
                                                fontWeight: 600,
                                                color: "var(--clp-primary, #059669)",
                                                background: "var(--clp-primary-tint, #ecfdf5)",
                                                padding: "2px 6px",
                                                borderRadius: "4px",
                                                whiteSpace: "nowrap",
                                                flexShrink: 0
                                            }}>
                                                ${parseFloat(rate).toFixed(2)}
                                            </div>
                                        )}
                                    </div>
                                );
                            })
                        ) : (
                            <div className="searchable-select-empty" style={{ padding: "12px", color: "var(--clp-text-muted, #94a3b8)", fontSize: "12px", fontStyle: "italic", textAlign: "center" }}>
                                No items found
                            </div>
                        )}
                    </div>

                    {onCreateNew && (
                        <div
                            className="item-searchable-select-action"
                            style={{
                                padding: "9px 12px",
                                cursor: "pointer",
                                fontSize: "12.5px",
                                color: "var(--clp-primary, #099268)",
                                fontWeight: 600,
                                textAlign: "left",
                                borderTop: "1px solid var(--clp-border, #e2e8f0)",
                                background: "var(--clp-card-bg, #ffffff)",
                                transition: "background 0.15s ease"
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "var(--clp-card-hover, #f8fafc)"}
                            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "var(--clp-card-bg, #ffffff)"}
                            onMouseDown={(e) => {
                                e.preventDefault();
                                setIsOpen(false);
                                onCreateNew();
                            }}
                        >
                            + Create a new Item
                        </div>
                    )}
                </div>,
                document.body
            )}
        </div>
    );
}

export default function PriceListModal({ isOpen, onClose, onSubmit, initialData, isEditing }) {
    const navigate = useNavigate();
    const location = useLocation();
    const [formData, setFormData] = useState(INITIAL_FORM);
    const [loading, setLoading] = useState(false);
    const [currencies, setCurrencies] = useState([]);
    const [currenciesData, setCurrenciesData] = useState([]);
    const [countries, setCountries] = useState([]);
    const [countriesData, setCountriesData] = useState([]);
    const [selectedCountries, setSelectedCountries] = useState([]);
    const [editingCountryIndex, setEditingCountryIndex] = useState(null);
    const [showCreateCurrencyModal, setShowCreateCurrencyModal] = useState(false);
    const [showCreateCountryModal, setShowCreateCountryModal] = useState(false);
    const [parentPriceLists, setParentPriceLists] = useState([]);
    const [parentPriceListsData, setParentPriceListsData] = useState([]);
    const [items, setItems] = useState([]);
    const [itemsData, setItemsData] = useState([]);
    const [showCreateItemModal, setShowCreateItemModal] = useState(() => {
        return sessionStorage.getItem('navigatingFromItemModal') === 'true' && (sessionStorage.getItem('itemModalReturnPath')?.includes('price-list') || sessionStorage.getItem('itemReturnUrl')?.includes('price-list'));
    });
    const [pendingItemRowIndex, setPendingItemRowIndex] = useState(() => {
        const savedIdx = sessionStorage.getItem('itemModalPendingIndex');
        return savedIdx !== null && savedIdx !== undefined ? parseInt(savedIdx, 10) : null;
    });
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [showCustomizeModal, setShowCustomizeModal] = useState(false);
    const [discoveredSections, setDiscoveredSections] = useState(null);
    const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
    const moreMenuRef = useRef(null);

    const priceListCustom = useDocTypeCustomization("Price List", {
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
                const layout = discoverFormLayoutFromDOM(formEl, "Price List");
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
        const fields = priceListCustom?.getSectionCustomFields?.(sectionKey) || [];
        if (!fields.length) return null;
        return fields.map(cf => (
            <div key={cf.fieldname} className="clp-form-group" data-fieldname={cf.fieldname} data-fieldtype={cf.fieldtype || "Data"} data-original-label={cf.label || cf.fieldname}>
                <label className={`clp-label ${cf.required ? 'clp-label-required' : ''}`}>
                    {cf.label || cf.fieldname} {cf.required && <span className="clp-required-star">*</span>}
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

    useEffect(() => {
        if (sessionStorage.getItem('navigatingFromItemModal') === 'true' && (sessionStorage.getItem('itemModalReturnPath')?.includes('price-list') || sessionStorage.getItem('itemReturnUrl')?.includes('price-list'))) {
            setShowCreateItemModal(true);
        }
    }, [location]);

    useEffect(() => {
        if (isOpen) {
            setError("");
            setSuccess("");
            fetchCurrencies();
            fetchCountries();
            fetchParentPriceLists();
            fetchItems();

            const restored = restoreModalState();

            if (!restored) {
                if (initialData) {
                    setFormData({
                        ...INITIAL_FORM,
                        ...initialData,
                        applicable_for_countries: initialData.applicable_for_countries || [],
                        parent_price_list_name: "",
                        custom_fields: initialData.custom_fields || {}
                    });
                    setSelectedCountries(initialData.applicable_for_countries || []);

                    if (initialData.items && initialData.items.length > 0) {
                        setItems(initialData.items);
                    } else {
                        setItems([{ item: "", price: "", proposed_percentage: "", actual_price: "", suggested_price: "", margin: "", price_history: "" }]);
                    }

                    if (initialData.parent_price_list_id) {
                        const tok = localStorage.getItem('access_token') || localStorage.getItem('token');
                        fetch(`${API_BASE_URL}/price-lists/${initialData.parent_price_list_id}`, {
                            headers: { 'Authorization': `Bearer ${tok}` }
                        })
                            .then(res => res.ok ? res.json() : null)
                            .then(parentData => {
                                if (parentData?.price_list_name) {
                                    setFormData(prev => ({
                                        ...prev,
                                        parent_price_list_name: parentData.price_list_name
                                    }));
                                }
                            })
                            .catch(e => console.error("Error fetching parent name:", e));
                    }
                } else {
                    setFormData(INITIAL_FORM);
                    setSelectedCountries([]);
                    setItems([{ item: "", price: "", proposed_percentage: "", actual_price: "", suggested_price: "", margin: "", price_history: "" }]);
                }
                fetchCurrencies();
                fetchCountries();
                fetchParentPriceLists();
                fetchItems();
            }
        }
    }, [isOpen, initialData]);

    const saveModalState = () => {
        sessionStorage.setItem('priceListModalFormData', JSON.stringify(formData));
        sessionStorage.setItem('priceListModalSelectedCountries', JSON.stringify(selectedCountries));
        sessionStorage.setItem('priceListModalItems', JSON.stringify(items));
        sessionStorage.setItem('priceListModalIsOpen', 'true');
        sessionStorage.setItem('navigatingFromPriceListModal', 'true');
    };

    const restoreModalState = () => {
        const savedFormData = sessionStorage.getItem('priceListModalFormData');
        const savedCountries = sessionStorage.getItem('priceListModalSelectedCountries');
        const navigatingBack = sessionStorage.getItem('navigatingFromPriceListModal') === 'true';

        if (navigatingBack && savedFormData) {
            try {
                const parsedData = JSON.parse(savedFormData);
                setFormData(parsedData);
                if (savedCountries) {
                    setSelectedCountries(JSON.parse(savedCountries));
                }
                const savedItems = sessionStorage.getItem('priceListModalItems');
                let parsedItems = savedItems ? JSON.parse(savedItems) : null;
                const createdItemRaw = sessionStorage.getItem('itemTableCreatedItem');
                const pendingIdxRaw = sessionStorage.getItem('priceListPendingItemIndex');
                if (createdItemRaw && pendingIdxRaw !== null && Array.isArray(parsedItems)) {
                    try {
                        const created = JSON.parse(createdItemRaw);
                        const idx = parseInt(pendingIdxRaw, 10);
                        const itemCode = created.item_code || created.name || created.item_name || "";
                        const rate = created.selling_price || created.standard_rate || 0;
                        if (itemCode && idx >= 0 && idx < parsedItems.length) {
                            parsedItems[idx] = {
                                ...parsedItems[idx],
                                item: itemCode,
                                price: rate || parsedItems[idx].price,
                                actual_price: rate || parsedItems[idx].actual_price
                            };
                        }
                    } catch (e) { console.error("Error applying created item:", e); }
                }
                if (parsedItems) {
                    setItems(parsedItems);
                }
                sessionStorage.removeItem('itemTableCreatedItem');
                sessionStorage.removeItem('priceListPendingItemIndex');
                sessionStorage.removeItem('navigatingFromPriceListModal');
                sessionStorage.removeItem('priceListModalFormData');
                sessionStorage.removeItem('priceListModalSelectedCountries');
                sessionStorage.removeItem('priceListModalItems');
                sessionStorage.removeItem('priceListModalIsOpen');
                return true;
            } catch (err) {
                console.error("Error restoring form data:", err);
            }
        }
        return false;
    };

    const handleAddItem = () => {
        setItems(prev => [...prev, { item: "", price: "", proposed_percentage: "", actual_price: "", suggested_price: "", margin: "", price_history: "" }]);
    };

    const handleRemoveItem = (index) => {
        if (items.length <= 1) {
            setItems([{ item: "", price: "", proposed_percentage: "", actual_price: "", suggested_price: "", margin: "", price_history: "" }]);
            return;
        }
        setItems(prev => prev.filter((_, i) => i !== index));
    };

    const handleItemSelect = (index, opt) => {
        const itemCode = opt.item_code || opt.name || opt.id || "";
        const rate = opt.selling_price || opt.standard_rate || 0;
        setItems(prev => {
            const next = [...prev];
            const row = { ...next[index] };
            row.item = itemCode;
            if (rate) {
                row.price = rate;
                const basePrice = parseFloat(rate);
                const proposedPct = parseFloat(row.proposed_percentage);
                if (!isNaN(basePrice) && !isNaN(proposedPct)) {
                    row.actual_price = (basePrice + (basePrice * (proposedPct / 100))).toFixed(2);
                }
                const suggested = parseFloat(row.suggested_price);
                if (!isNaN(basePrice) && !isNaN(suggested) && suggested !== 0) {
                    row.margin = (((suggested - basePrice) / suggested) * 100).toFixed(2) + "% Margin";
                }
            }
            next[index] = row;
            return next;
        });
    };

    const handleItemChange = (index, field, value) => {
        setItems(prev => {
            const newItems = [...prev];
            let item = { ...newItems[index] };
            item[field] = value;

            const basePrice = parseFloat(item.price);
            const proposedPct = parseFloat(item.proposed_percentage);

            if (field === 'price' || field === 'proposed_percentage') {
                if (!isNaN(basePrice) && !isNaN(proposedPct)) {
                    item.actual_price = (basePrice + (basePrice * (proposedPct / 100))).toFixed(2);
                }
            } else if (field === 'actual_price') {
                const act = parseFloat(value);
                if (!isNaN(basePrice) && basePrice > 0 && !isNaN(act)) {
                    item.proposed_percentage = (((act - basePrice) / basePrice) * 100).toFixed(2);
                }
            }

            const suggested = parseFloat(item.suggested_price);
            if (!isNaN(basePrice) && !isNaN(suggested) && suggested !== 0) {
                const margin = ((suggested - basePrice) / suggested) * 100;
                item.margin = margin.toFixed(2) + "% Margin";
            }

            newItems[index] = item;
            return newItems;
        });
    };

    const fetchCurrencies = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/currencies`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setCurrenciesData(data);
                setCurrencies(data.map(c => c.currency_name));
            }
        } catch (e) { console.error(e); }
    };

    const fetchItems = async () => {
        const tok = localStorage.getItem('access_token') || localStorage.getItem('token');
        try {
            let res = await fetch(`${API_BASE_URL}/items?t=${Date.now()}`, {
                headers: { 'Authorization': `Bearer ${tok}` }
            });
            if (!res.ok) {
                res = await fetch(`${API_BASE_URL}/items/?t=${Date.now()}`, {
                    headers: { 'Authorization': `Bearer ${tok}` }
                });
            }
            if (res.ok) {
                const data = await res.json();
                const list = Array.isArray(data) ? data : (data && Array.isArray(data.data) ? data.data : []);
                setItemsData(list);
                return list;
            }
        } catch (e) { console.error(e); }
        return [];
    };

    const fetchParentPriceLists = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/price-lists`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setParentPriceListsData(data);
                setParentPriceLists(data.map(pl => pl.price_list_name));
            }
        } catch (e) { console.error(e); }
    };

    const fetchCountries = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/countries`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setCountriesData(data);
                setCountries(data.map(c => c.country_name));
            }
        } catch (e) { console.error(e); }
    };

    const handleChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleAddRow = () => {
        setSelectedCountries(prev => [...prev, ""]);
        setEditingCountryIndex(selectedCountries.length);
    };

    const handleRemoveRow = (index) => {
        setSelectedCountries(prev => prev.filter((_, i) => i !== index));
        if (editingCountryIndex === index) {
            setEditingCountryIndex(null);
        }
    };

    const handleCountrySelect = (countryId, index) => {
        const updated = [...selectedCountries];
        updated[index] = countryId;
        setSelectedCountries(updated);
        setEditingCountryIndex(null);
    };

    const getCountryName = (id) => {
        if (!id) return "";
        const country = countriesData.find(c => c.id === id);
        return country ? country.country_name : id;
    };

    const refreshCurrencies = async () => {
        const tok = localStorage.getItem('access_token') || localStorage.getItem('token');
        try {
            const res = await fetch(`${API_BASE_URL}/currencies`, {
                headers: { 'Authorization': `Bearer ${tok}` }
            });
            if (res.ok) {
                const data = await res.json();
                setCurrenciesData(data);
                setCurrencies(data.map(c => c.currency_name));
            }
        } catch (err) { console.error(err); }
    };

    const refreshCountries = async () => {
        const tok = localStorage.getItem('access_token') || localStorage.getItem('token');
        try {
            const res = await fetch(`${API_BASE_URL}/countries`, {
                headers: { 'Authorization': `Bearer ${tok}` }
            });
            if (res.ok) {
                const data = await res.json();
                setCountriesData(data);
                setCountries(data.map(c => c.country_name));
            }
        } catch (err) { console.error(err); }
    };

    const handleSubmit = async (e) => {
        if (e && e.preventDefault) e.preventDefault();
        setLoading(true);
        setError("");
        setSuccess("");

        if (!formData.price_list_name.trim()) {
            setError("Price List Name is required");
            setLoading(false);
            return;
        }

        const customValErr = priceListCustom?.validateRequiredFields?.(formData);
        if (customValErr) {
            const errText = Array.isArray(customValErr)
                ? customValErr.filter(Boolean).join(", ")
                : (typeof customValErr === "object" ? (customValErr.error || customValErr.message || JSON.stringify(customValErr)) : String(customValErr));
            if (errText) {
                setError(errText);
                setLoading(false);
                return;
            }
        }

        const filteredCountries = selectedCountries.filter(id => id !== "");
        const countryNames = filteredCountries.map(id => {
            const country = countriesData.find(c => c.id === id);
            return country ? country.country_name : id;
        });

        let resolvedParentId = null;
        if (formData.parent_price_list_name && formData.parent_price_list_name.trim()) {
            const found = parentPriceListsData.find(pl => pl.price_list_name === formData.parent_price_list_name);
            resolvedParentId = found ? found.id : null;
            if (!found) {
                try {
                    const freshRes = await fetch(`${API_BASE_URL}/price-lists`, {
                        headers: { 'Authorization': `Bearer ${token}` }
                    });
                    if (freshRes.ok) {
                        const freshData = await freshRes.json();
                        const freshFound = freshData.find(pl => pl.price_list_name === formData.parent_price_list_name);
                        resolvedParentId = freshFound ? freshFound.id : null;
                    }
                } catch (e) { console.error("Error resolving parent:", e); }
            }
        }

        const validItems = items.filter(i => i.item && i.item.trim() !== "").map(i => ({
            item: i.item,
            price: parseFloat(i.price) || 0,
            proposed_percentage: parseFloat(i.proposed_percentage) || 0,
            actual_price: parseFloat(i.actual_price) || 0,
            suggested_price: parseFloat(i.suggested_price) || 0,
            margin: i.margin || "",
            price_history: i.price_history || ""
        }));

        const payload = {
            price_list_name: formData.price_list_name.trim(),
            currency: formData.currency,
            buying: Boolean(formData.buying),
            selling: Boolean(formData.selling),
            price_not_uom_dependent: Boolean(formData.price_not_uom_dependent),
            applicable_for_countries: countryNames,
            enabled: true,
            is_default: false,
            is_group: false,
            description: formData.description || "",
            parent_price_list_id: resolvedParentId,
            items: validItems,
            custom_fields: formData.custom_fields || {}
        };

        try {
            const url = isEditing
                ? `${API_BASE_URL}/price-lists/${initialData.id}`
                : `${API_BASE_URL}/price-lists`;
            const method = isEditing ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(payload),
            });

            if (response.ok) {
                sessionStorage.removeItem('priceListModalFormData');
                sessionStorage.removeItem('priceListModalSelectedCountries');
                sessionStorage.removeItem('navigatingFromPriceListModal');
                sessionStorage.removeItem('priceListModalIsOpen');

                const responseData = await response.json();
                responseData.price_list_name = formData.price_list_name;

                setSuccess(isEditing ? "Price List updated successfully" : "Price List created successfully");

                setTimeout(() => {
                    if (onSubmit) onSubmit(responseData);
                    if (!isEditing) setFormData(INITIAL_FORM);
                    onClose();
                }, 1200);
            } else {
                let errorMessage = "Error saving price list";
                try {
                    const err = await response.json();
                    if (typeof err.detail === "string") {
                        errorMessage = err.detail;
                    } else if (Array.isArray(err.detail)) {
                        errorMessage = err.detail.map(d => d.msg || `${d.loc ? d.loc.slice(1).join('.') + ': ' : ''}${d.msg || JSON.stringify(d)}`).join("; ");
                    } else if (err.detail && typeof err.detail === "object") {
                        errorMessage = err.detail.message || JSON.stringify(err.detail);
                    } else if (err.message) {
                        errorMessage = err.message;
                    }
                } catch (_) {
                    errorMessage = `Server error (${response.status}): ${response.statusText || "Unable to save price list"}`;
                }
                setError(errorMessage);
            }
        } catch (error) {
            console.error(error);
            setError("Error connecting to server");
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <>
            <style>{`
                [data-theme="dark"] .searchable-select-menu,
                html[data-theme="dark"] .searchable-select-menu,
                [data-theme="dark"] .item-searchable-select-menu,
                html[data-theme="dark"] .item-searchable-select-menu {
                    background: #111A24 !important;
                    border-color: #263445 !important;
                    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.4) !important;
                }

                [data-theme="dark"] .searchable-select-item,
                html[data-theme="dark"] .searchable-select-item,
                [data-theme="dark"] .item-searchable-select-item,
                html[data-theme="dark"] .item-searchable-select-item {
                    color: #F1F5F9 !important;
                    border-bottom-color: #1E293B !important;
                }

                [data-theme="dark"] .searchable-select-item:hover,
                html[data-theme="dark"] .searchable-select-item:hover,
                [data-theme="dark"] .item-searchable-select-item:hover,
                html[data-theme="dark"] .item-searchable-select-item:hover {
                    background-color: #151F2B !important;
                }

                [data-theme="dark"] .searchable-select-empty,
                html[data-theme="dark"] .searchable-select-empty {
                    color: #64748B !important;
                }

                [data-theme="dark"] .searchable-select-footer,
                html[data-theme="dark"] .searchable-select-footer {
                    border-top-color: #263445 !important;
                    background: #111A24 !important;
                }

                [data-theme="dark"] .searchable-select-action,
                html[data-theme="dark"] .searchable-select-action,
                [data-theme="dark"] .item-searchable-select-action,
                html[data-theme="dark"] .item-searchable-select-action {
                    color: #00A878 !important;
                    background: #111A24 !important;
                    border-top-color: #263445 !important;
                }

                [data-theme="dark"] .searchable-select-action:hover,
                html[data-theme="dark"] .searchable-select-action:hover,
                [data-theme="dark"] .item-searchable-select-action:hover,
                html[data-theme="dark"] .item-searchable-select-action:hover {
                    background-color: #151F2B !important;
                }

                .pl-modal-overlay {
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

                .pl-modal-overlay .clp-page {
                    height: 100vh;
                    width: 100%;
                    display: flex;
                    flex-direction: column;
                    background: var(--clp-bg, #F8FAFC);
                    font-family: var(--clp-font-family, 'Inter', sans-serif);
                    overflow: hidden;
                }

                .pl-checkbox-group {
                    display: flex;
                    align-items: center;
                    gap: 18px;
                    flex-wrap: wrap;
                    padding-top: 4px;
                    min-height: 32px;
                }

                .pl-checkbox-label {
                    display: inline-flex;
                    align-items: center;
                    gap: 7px;
                    cursor: pointer;
                    font-size: 12px;
                    font-weight: 500;
                    color: var(--clp-text-primary, #0F172A);
                    user-select: none;
                    line-height: 1.2;
                    transition: color 0.15s ease;
                }

                .pl-checkbox-label:hover {
                    color: var(--clp-primary, #2563EB);
                }

                .pl-checkbox-label input[type="checkbox"],
                .pl-checkbox {
                    width: 14px;
                    height: 14px;
                    accent-color: var(--clp-primary, #2563EB);
                    cursor: pointer;
                    margin: 0;
                    flex-shrink: 0;
                }

                .pl-table-container {
                    border: 1px solid var(--clp-border, #E2E8F0);
                    border-radius: 8px;
                    overflow: visible;
                    background: var(--clp-card-bg, #FFFFFF);
                }

                .pl-table {
                    width: 100%;
                    border-collapse: collapse;
                    font-size: 12.5px;
                }

                .pl-table th {
                    padding: 9px 12px;
                    background: var(--clp-card-header-bg, #F8FAFC);
                    border-bottom: 1px solid var(--clp-border, #E2E8F0);
                    font-weight: 600;
                    color: var(--clp-text-secondary, #475569);
                    font-size: 11.5px;
                    text-align: left;
                    white-space: nowrap;
                }

                .pl-table td {
                    padding: 8px 10px;
                    border-bottom: 1px solid var(--clp-border-subtle, #F1F5F9);
                    vertical-align: middle;
                }

                .pl-table tr:last-child td {
                    border-bottom: none;
                }

                .pl-row-action-btn {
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

                .pl-row-action-btn:hover {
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

                .pl-alert-error {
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

                .pl-alert-success {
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

                .pl-submodal-overlay {
                    position: fixed;
                    inset: 0;
                    background: rgba(15, 23, 42, 0.5);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    z-index: 1200;
                    backdrop-filter: blur(4px);
                }
            `}</style>

            <div className="pl-modal-overlay" onClick={(e) => { if (e.target === e.currentTarget && onClose) onClose(); }}>
                <div className="clp-page">
                    {/* Header */}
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
                                    {isEditing ? `Edit ${getDoctypeAlias('Price List')}` : `New ${getDoctypeAlias('Price List')}`}
                                </h1>
                                <span className="clp-status-pill clp-status-draft">
                                    <span className="clp-status-dot" />
                                    {isEditing ? "Editing" : "Not Saved"}
                                </span>
                            </div>
                        </div>

                        <div className="clp-header-actions">
                            <button
                                type="button"
                                className="clp-btn clp-btn-ghost"
                                onClick={onClose}
                                disabled={loading}
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                className="primary-btn-3d clp-save-btn-compact"
                                onClick={handleSubmit}
                                disabled={loading || !formData.price_list_name}
                            >
                                <span className="button-outer">
                                    <span className="button-inner">
                                        <span>
                                            {loading ? (
                                                <>
                                                    <div className="pl-spinner" style={{
                                                        width: '14px',
                                                        height: '14px',
                                                        border: '2px solid rgba(255,255,255,0.3)',
                                                        borderRadius: '50%',
                                                        borderTopColor: '#fff',
                                                        animation: 'spin 0.8s linear infinite',
                                                        display: 'inline-block'
                                                    }} />
                                                    <span>Saving...</span>
                                                </>
                                            ) : (
                                                <>
                                                    <CheckCircle2 size={13} strokeWidth={2.5} />
                                                    <span>{isEditing ? "Update Price List" : "Save Price List"}</span>
                                                </>
                                            )}
                                        </span>
                                    </span>
                                </span>
                            </button>

                            <div style={{ position: "relative" }} ref={moreMenuRef} data-has-customize-form="true">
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
                                                cursor: "pointer",
                                                fontSize: "13px",
                                                color: "var(--clp-text-primary, #374151)",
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

                    {/* Workspace */}
                    <div className="clp-workspace">
                        <div className="clp-container">
                            <div className="clp-main-content-layout">
                                <div className="clp-form-column">
                                    {error && (
                                        <div className="pl-alert-error">
                                            <AlertCircle size={16} />
                                            <span>{error}</span>
                                        </div>
                                    )}
                                    {success && (
                                        <div className="pl-alert-success">
                                            <CheckCircle2 size={16} />
                                            <span>{success}</span>
                                        </div>
                                    )}

                                    {/* Section 01: Price List Details */}
                                    {priceListCustom?.isSectionVisible("details") !== false && (
                                        <div className="clp-section-card" data-section="details">
                                            <div className="clp-section-header">
                                                <div className="clp-section-header-left">
                                                    <div className="clp-section-number-badge">01</div>
                                                    <div className="clp-section-title-wrap">
                                                        <h3 className="clp-section-title">{priceListCustom?.getSectionLabel("details", `${getDoctypeAlias('Price List')} Details`)}</h3>
                                                        <p className="clp-section-desc">
                                                            Basic price list information and currency configurations
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="clp-section-body">
                                                <div className="clp-grid-2">
                                                    {/* Price List Name */}
                                                    {!priceListCustom?.isFieldHidden("price_list_name") && (
                                                        <div className="clp-form-group">
                                                            <label className="clp-label">
                                                                {priceListCustom?.getFieldLabel("price_list_name", "Price List Name")} {priceListCustom?.isFieldRequired("price_list_name") !== false && <span className="clp-required-star">*</span>}
                                                            </label>
                                                            <input
                                                                type="text"
                                                                className="clp-input"
                                                                required={priceListCustom?.isFieldRequired("price_list_name") !== false}
                                                                value={formData.price_list_name || ''}
                                                                onChange={e => handleChange("price_list_name", e.target.value)}
                                                                placeholder="e.g., Standard Pricing"
                                                            />
                                                        </div>
                                                    )}

                                                    {/* Parent Price List */}
                                                    {!priceListCustom?.isFieldHidden("parent_price_list_id") && (
                                                        <div className="clp-form-group">
                                                            <SearchableSelect
                                                                options={parentPriceLists}
                                                                value={formData.parent_price_list_name}
                                                                onChange={(val) => handleChange("parent_price_list_name", val)}
                                                                placeholder="Select parent price list..."
                                                                entityName="Price List"
                                                                label={priceListCustom?.getFieldLabel("parent_price_list_id", "Parent Price List")}
                                                                required={priceListCustom?.isFieldRequired("parent_price_list_id") || false}
                                                            />
                                                        </div>
                                                    )}

                                                    {/* Currency */}
                                                    {!priceListCustom?.isFieldHidden("currency") && (
                                                        <div className="clp-form-group">
                                                            <SearchableSelect
                                                                options={currencies}
                                                                value={formData.currency}
                                                                onChange={(val) => handleChange("currency", val)}
                                                                placeholder="Select currency..."
                                                                entityName="Currency"
                                                                label={priceListCustom?.getFieldLabel("currency", "Currency")}
                                                                required={priceListCustom?.isFieldRequired("currency") !== false}
                                                            />
                                                        </div>
                                                    )}

                                                    {/* Toggle Switches */}
                                                    {(!priceListCustom?.isFieldHidden("buying") || !priceListCustom?.isFieldHidden("selling") || !priceListCustom?.isFieldHidden("price_not_uom_dependent")) && (
                                                        <div className="clp-form-group">
                                                            <label className="clp-label">Pricing Rules</label>
                                                            <div className="clp-checkbox-group pl-checkbox-group">
                                                                {!priceListCustom?.isFieldHidden("buying") && (
                                                                    <ToggleSwitch
                                                                        id="pl-toggle-buying"
                                                                        checked={Boolean(formData.buying)}
                                                                        onChange={(e) => handleChange("buying", e.target.checked)}
                                                                        label={priceListCustom?.getFieldLabel("buying", "Buying")}
                                                                    />
                                                                )}
                                                                {!priceListCustom?.isFieldHidden("selling") && (
                                                                    <ToggleSwitch
                                                                        id="pl-toggle-selling"
                                                                        checked={Boolean(formData.selling)}
                                                                        onChange={(e) => handleChange("selling", e.target.checked)}
                                                                        label={priceListCustom?.getFieldLabel("selling", "Selling")}
                                                                    />
                                                                )}
                                                                {!priceListCustom?.isFieldHidden("price_not_uom_dependent") && (
                                                                    <ToggleSwitch
                                                                        id="pl-toggle-uom-dep"
                                                                        checked={Boolean(formData.price_not_uom_dependent)}
                                                                        onChange={(e) => handleChange("price_not_uom_dependent", e.target.checked)}
                                                                        label={priceListCustom?.getFieldLabel("price_not_uom_dependent", "Price Not UOM Dependent")}
                                                                    />
                                                                )}
                                                            </div>
                                                        </div>
                                                    )}

                                                    {renderCustomFieldsForSection("details")}
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Section 02: Applicable Countries */}
                                    {priceListCustom?.isSectionVisible("applicable_countries") !== false && (
                                        <div className="clp-section-card" data-section="applicable_countries">
                                            <div className="clp-section-header">
                                                <div className="clp-section-header-left">
                                                    <div className="clp-section-number-badge">02</div>
                                                    <div className="clp-section-title-wrap">
                                                        <h3 className="clp-section-title">{priceListCustom?.getSectionLabel("applicable_countries", "Applicable Countries")}</h3>
                                                        <p className="clp-section-desc">
                                                            Select countries where this price list will be applicable
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="clp-section-body">
                                                <div className="pl-table-container">
                                                    <table className="pl-table">
                                                        <thead>
                                                            <tr>
                                                                <th style={{ width: '48px', textAlign: 'center' }}>#</th>
                                                                <th>Country</th>
                                                                <th style={{ width: '80px', textAlign: 'right' }}>Actions</th>
                                                            </tr>
                                                        </thead>
                                                        <tbody>
                                                            {selectedCountries.length > 0 ? (
                                                                selectedCountries.map((countryId, index) => (
                                                                    <tr key={index}>
                                                                        <td style={{ textAlign: 'center', color: 'var(--clp-text-muted)' }}>
                                                                            {index + 1}
                                                                        </td>
                                                                        <td>
                                                                            {editingCountryIndex === index ? (
                                                                                <SearchableSelect
                                                                                    options={countriesData.map(c => c.country_name)}
                                                                                    value={getCountryName(countryId)}
                                                                                    onChange={(val) => {
                                                                                        const found = countriesData.find(c => c.country_name === val);
                                                                                        if (found) {
                                                                                            handleCountrySelect(found.id, index);
                                                                                        }
                                                                                    }}
                                                                                    placeholder="Search country..."
                                                                                    entityName="Country"
                                                                                />
                                                                            ) : (
                                                                                <span style={{ fontWeight: 500, color: 'var(--clp-text-primary)' }}>
                                                                                    {getCountryName(countryId) || '—'}
                                                                                </span>
                                                                            )}
                                                                        </td>
                                                                        <td style={{ textAlign: 'right' }}>
                                                                            <div style={{ display: 'inline-flex', gap: '4px', justifyContent: 'flex-end' }}>
                                                                                {countryId && (
                                                                                    <button
                                                                                        type="button"
                                                                                        className="pl-row-action-btn"
                                                                                        onClick={() => {
                                                                                            saveModalState();
                                                                                            navigate(`/countries/${countryId}`);
                                                                                        }}
                                                                                        title="View Country Details"
                                                                                    >
                                                                                        <Eye size={14} />
                                                                                    </button>
                                                                                )}
                                                                                <button
                                                                                    type="button"
                                                                                    className="pl-row-action-btn"
                                                                                    onClick={() => setEditingCountryIndex(editingCountryIndex === index ? null : index)}
                                                                                    title="Change Country"
                                                                                >
                                                                                    <Edit3 size={14} />
                                                                                </button>
                                                                                <button
                                                                                    type="button"
                                                                                    className="pl-row-action-btn"
                                                                                    onClick={() => handleRemoveRow(index)}
                                                                                    title="Remove Row"
                                                                                >
                                                                                    <Trash2 size={14} />
                                                                                </button>
                                                                            </div>
                                                                        </td>
                                                                    </tr>
                                                                ))
                                                            ) : (
                                                                <tr>
                                                                    <td colSpan="3" style={{ textAlign: 'center', padding: '24px', color: 'var(--clp-text-muted)' }}>
                                                                        <Globe size={24} style={{ margin: '0 auto 6px', display: 'block', opacity: 0.5 }} />
                                                                        No countries selected
                                                                    </td>
                                                                </tr>
                                                            )}
                                                        </tbody>
                                                    </table>
                                                </div>

                                                <button
                                                    type="button"
                                                    className="clp-add-row-btn"
                                                    onClick={handleAddRow}
                                                >
                                                    + Add row
                                                </button>

                                                <div className="clp-grid-2" style={{ marginTop: '16px' }}>
                                                    {renderCustomFieldsForSection("applicable_countries")}
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Section 03: Price List Items */}
                                    {priceListCustom?.isSectionVisible("items") !== false && (
                                        <div className="clp-section-card" data-section="items">
                                            <div className="clp-section-header">
                                                <div className="clp-section-header-left">
                                                    <div className="clp-section-number-badge">03</div>
                                                    <div className="clp-section-title-wrap">
                                                        <h3 className="clp-section-title">{priceListCustom?.getSectionLabel("items", "Price List Items")}</h3>
                                                        <p className="clp-section-desc">
                                                            Item pricing, proposed percentages, and margin calculations
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="clp-section-body">
                                                <div className="pl-table-container" style={{ overflowX: 'auto' }}>
                                                    <table className="pl-table">
                                                        <thead>
                                                            <tr>
                                                                <th style={{ minWidth: '220px' }}>Item</th>
                                                                <th style={{ minWidth: '95px', textAlign: 'right' }}>Price</th>
                                                                <th style={{ minWidth: '95px', textAlign: 'right' }}>Proposed %</th>
                                                                <th style={{ minWidth: '105px', textAlign: 'right' }}>Actual Price</th>
                                                                <th style={{ minWidth: '115px', textAlign: 'right' }}>Suggested Price</th>
                                                                <th style={{ minWidth: '110px', textAlign: 'right' }}>Margin %</th>
                                                                <th style={{ minWidth: '160px' }}>Price History</th>
                                                                <th style={{ width: '56px', textAlign: 'center' }}>Action</th>
                                                            </tr>
                                                        </thead>
                                                        <tbody>
                                                            {items.length > 0 ? (
                                                                items.map((item, index) => (
                                                                    <tr key={index}>
                                                                        <td style={{ minWidth: '220px' }}>
                                                                            <ItemSearchableSelect
                                                                                value={item.item || ""}
                                                                                onChange={(val) => handleItemChange(index, 'item', val)}
                                                                                onSelect={(opt) => handleItemSelect(index, opt)}
                                                                                itemsData={itemsData}
                                                                                placeholder="Search/Type Item..."
                                                                                onCreateNew={() => {
                                                                                    const returnPath = window.location.pathname.includes('price-list')
                                                                                        ? (window.location.pathname + window.location.search)
                                                                                        : '/price-lists';
                                                                                    saveModalState();
                                                                                    sessionStorage.removeItem('itemReturnUrl');
                                                                                    sessionStorage.removeItem('returnUrl');
                                                                                    sessionStorage.setItem('priceListPendingItemIndex', String(index));
                                                                                    sessionStorage.setItem('itemTableReturnUrl', returnPath);
                                                                                    navigate('/items/new', { state: { returnUrl: returnPath } });
                                                                                }}
                                                                            />
                                                                        </td>
                                                                        <td>
                                                                            <input
                                                                                type="number"
                                                                                className="clp-input"
                                                                                style={{ textAlign: 'right' }}
                                                                                value={item.price}
                                                                                onFocus={(e) => e.target.select()}
                                                                                onChange={(e) => handleItemChange(index, 'price', e.target.value)}
                                                                                onBlur={(e) => { const v = parseFloat(e.target.value); handleItemChange(index, 'price', isNaN(v) ? '0.00' : v.toFixed(2)); }}
                                                                                placeholder="0.00"
                                                                            />
                                                                        </td>
                                                                        <td>
                                                                            <input
                                                                                type="number"
                                                                                className="clp-input"
                                                                                style={{ textAlign: 'right' }}
                                                                                value={item.proposed_percentage}
                                                                                onChange={(e) => handleItemChange(index, 'proposed_percentage', e.target.value)}
                                                                                placeholder="0"
                                                                            />
                                                                        </td>
                                                                        <td>
                                                                            <input
                                                                                type="number"
                                                                                className="clp-input"
                                                                                style={{ textAlign: 'right' }}
                                                                                value={item.actual_price}
                                                                                onFocus={(e) => e.target.select()}
                                                                                onChange={(e) => handleItemChange(index, 'actual_price', e.target.value)}
                                                                                onBlur={(e) => { const v = parseFloat(e.target.value); handleItemChange(index, 'actual_price', isNaN(v) ? '0.00' : v.toFixed(2)); }}
                                                                                placeholder="0.00"
                                                                            />
                                                                        </td>
                                                                        <td>
                                                                            <input
                                                                                type="number"
                                                                                className="clp-input"
                                                                                style={{ textAlign: 'right' }}
                                                                                value={item.suggested_price}
                                                                                onFocus={(e) => e.target.select()}
                                                                                onChange={(e) => handleItemChange(index, 'suggested_price', e.target.value)}
                                                                                onBlur={(e) => { const v = parseFloat(e.target.value); handleItemChange(index, 'suggested_price', isNaN(v) ? '0.00' : v.toFixed(2)); }}
                                                                                placeholder="0.00"
                                                                            />
                                                                        </td>
                                                                        <td>
                                                                            <input
                                                                                type="text"
                                                                                className="clp-input"
                                                                                value={item.margin || ""}
                                                                                readOnly
                                                                                placeholder="Margin %"
                                                                                style={{ textAlign: 'right', background: 'var(--clp-card-subtle, #f8fafc)', color: 'var(--clp-text-secondary)' }}
                                                                            />
                                                                        </td>
                                                                        <td>
                                                                            <input
                                                                                type="text"
                                                                                className="clp-input"
                                                                                value={item.price_history || ""}
                                                                                readOnly
                                                                                placeholder="System history..."
                                                                                style={{ background: 'var(--clp-card-subtle, #f8fafc)', color: 'var(--clp-text-secondary)' }}
                                                                            />
                                                                        </td>
                                                                        <td style={{ textAlign: 'center' }}>
                                                                            <button
                                                                                type="button"
                                                                                className="pl-row-action-btn"
                                                                                onClick={() => handleRemoveItem(index)}
                                                                                title="Remove Item"
                                                                            >
                                                                                <Trash2 size={14} />
                                                                            </button>
                                                                        </td>
                                                                    </tr>
                                                                ))
                                                            ) : (
                                                                <tr>
                                                                    <td colSpan="8" style={{ textAlign: 'center', padding: '24px', color: 'var(--clp-text-muted)' }}>
                                                                        No items added
                                                                    </td>
                                                                </tr>
                                                            )}
                                                        </tbody>
                                                    </table>
                                                </div>

                                                <button
                                                    type="button"
                                                    className="clp-add-row-btn"
                                                    onClick={handleAddItem}
                                                >
                                                    + Add row
                                                </button>

                                                <div className="clp-grid-2" style={{ marginTop: '16px' }}>
                                                    {renderCustomFieldsForSection("items")}
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Custom Sections */}
                                    {priceListCustom?.getCustomSections?.()?.map(renderCustomSection)}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Customize Form Modal */}
            <CustomizeFormModal
                isOpen={showCustomizeModal}
                onClose={() => setShowCustomizeModal(false)}
                onSave={() => {
                    setShowCustomizeModal(false);
                    priceListCustom?.refetch();
                }}
                docType="Price List"
                initialSections={discoveredSections}
                defaultSections={discoveredSections}
            />

            {/* Currency Create Modal */}
            {showCreateCurrencyModal && (
                <div className="pl-submodal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setShowCreateCurrencyModal(false); }}>
                    <div onClick={e => e.stopPropagation()}>
                        <CurrencyCreateForm
                            isOpen={showCreateCurrencyModal}
                            onClose={() => setShowCreateCurrencyModal(false)}
                            onSuccess={async (newCurrencyName) => {
                                await refreshCurrencies();
                                if (newCurrencyName) {
                                    handleChange("currency", newCurrencyName);
                                }
                                setShowCreateCurrencyModal(false);
                            }}
                        />
                    </div>
                </div>
            )}

            {/* Country Create Modal */}
            {showCreateCountryModal && (
                <div className="pl-submodal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setShowCreateCountryModal(false); }}>
                    <div onClick={e => e.stopPropagation()}>
                        <CountryCreateForm
                            isOpen={showCreateCountryModal}
                            onClose={() => setShowCreateCountryModal(false)}
                            onSuccess={async (newCountryName) => {
                                await refreshCountries();
                                if (newCountryName) {
                                    const found = countriesData.find(c => c.country_name === newCountryName);
                                    if (found && editingCountryIndex !== null) {
                                        handleCountrySelect(found.id, editingCountryIndex);
                                    }
                                }
                                setShowCreateCountryModal(false);
                            }}
                        />
                    </div>
                </div>
            )}

            {/* Item Create Modal */}
            {showCreateItemModal && (
                <div style={{ position: "fixed", top: "64px", left: 0, right: 0, bottom: 0, zIndex: 950 }}>
                    <ItemModal
                        isOpen={showCreateItemModal}
                        onClose={() => {
                            setShowCreateItemModal(false);
                            sessionStorage.removeItem('navigatingFromItemModal');
                            sessionStorage.removeItem('itemModalOpen');
                            sessionStorage.removeItem('itemModalFormData');
                            sessionStorage.removeItem('itemModalActiveTab');
                            sessionStorage.removeItem('itemModalReturnPath');
                            sessionStorage.removeItem('itemReturnUrl');
                            sessionStorage.removeItem('itemModalPendingIndex');
                            setPendingItemRowIndex(null);
                        }}
                        onSubmit={async (newItem) => {
                            sessionStorage.removeItem('navigatingFromItemModal');
                            sessionStorage.removeItem('itemModalOpen');
                            sessionStorage.removeItem('itemModalFormData');
                            sessionStorage.removeItem('itemModalActiveTab');
                            sessionStorage.removeItem('itemModalReturnPath');
                            sessionStorage.removeItem('itemReturnUrl');
                            sessionStorage.removeItem('itemModalPendingIndex');
                            const freshItems = await fetchItems();
                            const created = newItem?.data || newItem?.item || newItem;
                            if (created && pendingItemRowIndex !== null) {
                                const itemVal = created.item_code || created.name || created.item_name || "";
                                const matched = freshItems.find(it => it.item_code === itemVal || it.name === itemVal) || created;
                                const rate = matched.selling_price || matched.standard_rate || 0;
                                handleItemSelect(pendingItemRowIndex, { item_code: itemVal, selling_price: rate });
                            }
                            setShowCreateItemModal(false);
                            setPendingItemRowIndex(null);
                        }}
                    />
                </div>
            )}
        </>
    );
}