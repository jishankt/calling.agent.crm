
import { useState, useEffect, useRef } from "react";
import { useNavigate } from 'react-router-dom';
import {
    X,
    Package,
    Building2,
    DollarSign,
    ShoppingCart,
    Truck,
    Calculator,
    CheckCircle2,
    Upload,
    Box,
    Scale,
    Tag,
    Layers,
    Plus,
    Trash2,
    Bold,
    Italic,
    Underline,
    Strikethrough,
    AlignLeft,
    AlignCenter,
    AlignRight,
    Link as LinkIcon,
    Image as ImageIcon,
    Code,
    Palette,
    Quote,
    Barcode,
    ChevronDown,
    ChevronUp,

} from "lucide-react";
import { API_BASE_URL } from "../../config";

// Import all the modals
import ItemGroupCreate from "../item/ItemGroupCreate";
import UOMModal from "../uom/UOMModal";
import WarehouseModal from "../warehouse/WarehouseModal";
import AccountModal from "../accounts/AccountModal";
import CompanyCreateModal from "../company/CompanyCreateModal";
import PriceListModal from "../pricelist/PriceListModal";


const INITIAL_FORM = {
    item_code: "",
    item_name: "",
    description: "",
    image: "",
    brand: "",
    item_group_id: "",
    tax_code: "",
    is_zero_rated: false,
    is_exempt: false,
    stock_uom_id: "",
    sales_uom_id: "",
    is_stock_item: true,
    is_sales_item: true,
    is_purchase_item: true,
    is_fixed_asset: false,
    disabled: false,
    allow_alternative_item: false,
    has_variants: false,
    enable_deferred_expense: false,
    enable_deferred_revenue: false,
    item_defaults: [],
    opening_stock: 0,
    valuation_rate: 0,
    standard_rate: 0,
    has_batch_no: false,
    has_serial_no: false,
    purchase_uom_id: null,
    is_customer_provided_item: false,
    has_expiry_date: false,
    shelf_life_in_days: null,
    valuation_method: "FIFO",
    max_discount: 0,
    min_order_qty: 0,
    safety_stock: 0,
    lead_time_days: 0,
    weight_per_unit: null,
    weight_uom_id: null,
    default_warehouse: "",
    reorder_level: 0,
    standard_buying_rate: 0,
    supplier: "",
    income_account: "",
    expense_account: "",
    tax_category: "",
    customer_item_code: "",
    end_of_life: "",
    default_material_request_type: "Purchase",
    warranty_period: null,
    allow_negative_stock: false,
    uoms: [],
    barcodes: []
};

// SearchableSelect component
function SearchableSelect({
    options = [],
    value,
    onChange,
    placeholder,
    entityName,
    onCreateNew,
    onAdvancedSearch,
    onNavigateToDetail,
    canNavigate = false,
    loading = false,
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
            setDropdownStyle({
                top: rect.bottom + window.scrollY + 4,
                left: rect.left + window.scrollX,
                width: rect.width,
                position: "fixed",
                zIndex: 99999,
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

    useEffect(() => {
        if (!isOpen) return;
        const handleScroll = () => {
            if (inputRef.current) {
                const rect = inputRef.current.getBoundingClientRect();
                setDropdownStyle({
                    top: rect.bottom + window.scrollY + 4,
                    left: rect.left + window.scrollX,
                    width: rect.width,
                    position: "fixed",
                    zIndex: 99999,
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

    const displayValue = value || searchTerm;

    const filteredOptions = (options || []).filter(opt => {
        if (!opt) return false;
        return opt.toString().toLowerCase().includes((searchTerm || "").toLowerCase());
    });

    return (
        <div className="item-field">
            {label && (
                <label className={`item-label ${required ? "item-label-required" : ""}`}>
                    {label}
                </label>
            )}
            <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                <div style={{ flex: 1, position: "relative" }}>
                    <input
                        ref={inputRef}
                        type="text"
                        className="item-input"
                        value={displayValue}
                        onClick={() => !loading && setIsOpen(true)}
                        onChange={(e) => {
                            setSearchTerm(e.target.value);
                            onChange(e.target.value);
                            setIsOpen(true);
                        }}
                        placeholder={loading ? `Loading ${entityName}...` : placeholder}
                        disabled={loading}
                    />

                    {isOpen && !loading && (
                        <div
                            ref={dropdownRef}
                            className="dropdown-list"
                            style={dropdownStyle}
                        >
                            <input
                                type="text"
                                className="item-input"
                                style={{
                                    margin: "8px",
                                    width: "calc(100% - 16px)",
                                    height: "36px",
                                    fontSize: "13px",
                                }}
                                placeholder="Search..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                onClick={(e) => e.stopPropagation()}
                                autoFocus
                            />
                            {filteredOptions.length > 0 ? (
                                filteredOptions.slice(0, 20).map((opt) => (
                                    <div
                                        key={opt}
                                        className="dropdown-item"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            e.preventDefault();
                                            onChange(opt);
                                            setSearchTerm("");
                                            setIsOpen(false);
                                        }}
                                        style={{ padding: '10px 16px', cursor: 'pointer' }}
                                    >
                                        {opt}
                                    </div>
                                ))
                            ) : (
                                <div
                                    className="dropdown-item"
                                    style={{ color: "#868e96", fontStyle: "italic" }}
                                >
                                    No results found
                                </div>
                            )}
                            <div style={{ borderTop: "1px solid #e2e8f0", margin: "4px 0" }} />
                            <div
                                className="dropdown-item"
                                style={{ color: "#099268", fontWeight: 600 }}
                                onMouseDown={(e) => {
                                    e.preventDefault();
                                    onCreateNew?.();
                                    setIsOpen(false);
                                }}
                            >
                                + Create New {entityName}
                            </div>
                            <div
                                className="dropdown-item"
                                style={{ color: "#099268", fontWeight: 600 }}
                                onMouseDown={(e) => {
                                    e.preventDefault();
                                    onAdvancedSearch?.();
                                    setIsOpen(false);
                                }}
                            >
                                🔍 Advanced Search
                            </div>
                        </div>
                    )}
                </div>

                {canNavigate && onNavigateToDetail && value && (
                    <button
                        type="button"
                        onClick={onNavigateToDetail}
                        style={{
                            height: "42px",
                            width: "42px",
                            padding: "0",
                            border: "1.5px solid #e2e8f0",
                            borderRadius: "10px",
                            background: "#fff",
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flexShrink: 0,
                        }}
                        onMouseEnter={(e) => { e.currentTarget.style.background = "#f8fafc"; e.currentTarget.style.borderColor = "#099268"; }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = "#fff"; e.currentTarget.style.borderColor = "#e2e8f0"; }}
                        title={`View ${value} details`}
                    >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                            <circle cx="12" cy="12" r="10" />
                            <line x1="12" y1="16" x2="12" y2="12" />
                            <line x1="12" y1="8" x2="12.01" y2="8" />
                        </svg>
                    </button>
                )}
            </div>
        </div>
    );
}


function RichTextEditor({ value, onChange, placeholder }) {
    const editorRef = useRef(null);
    const [showColorPicker, setShowColorPicker] = useState(false);
    const isInitialized = useRef(false);

    // Only set content on first mount, never again
    useEffect(() => {
        if (editorRef.current && !isInitialized.current) {
            editorRef.current.innerHTML = value || '';
            isInitialized.current = true;
        }
    }, []);

    const execCommand = (command, valueParam = null) => {
        if (!editorRef.current) return;
        editorRef.current.focus();
        document.execCommand(command, false, valueParam);
        onChange(editorRef.current.innerHTML);
    };

    const insertLink = () => {
        const url = prompt("Enter URL:");
        if (url) execCommand('createLink', url);
    };

    const insertImage = () => {
        const url = prompt("Enter image URL:");
        if (url) execCommand('insertImage', url);
    };

    const insertColor = (color) => {
        execCommand('foreColor', color);
        setShowColorPicker(false);
    };

    return (
        <div className="rich-editor-container">
            <div className="rich-editor-toolbar">
                <button type="button" onMouseDown={(e) => { e.preventDefault(); execCommand('bold'); }}><Bold size={14} /></button>
                <button type="button" onMouseDown={(e) => { e.preventDefault(); execCommand('italic'); }}><Italic size={14} /></button>
                <button type="button" onMouseDown={(e) => { e.preventDefault(); execCommand('underline'); }}><Underline size={14} /></button>
                <button type="button" onMouseDown={(e) => { e.preventDefault(); execCommand('strikeThrough'); }}><Strikethrough size={14} /></button>
                <div className="toolbar-divider" />
                <button type="button" onMouseDown={(e) => { e.preventDefault(); execCommand('justifyLeft'); }}><AlignLeft size={14} /></button>
                <button type="button" onMouseDown={(e) => { e.preventDefault(); execCommand('justifyCenter'); }}><AlignCenter size={14} /></button>
                <button type="button" onMouseDown={(e) => { e.preventDefault(); execCommand('justifyRight'); }}><AlignRight size={14} /></button>
                <div className="toolbar-divider" />
                <button type="button" onMouseDown={(e) => { e.preventDefault(); execCommand('formatBlock', '<blockquote>'); }}><Quote size={14} /></button>
                <button type="button" onMouseDown={(e) => { e.preventDefault(); execCommand('formatBlock', '<pre>'); }}><Code size={14} /></button>
                <div className="toolbar-divider" />
                <button type="button" onMouseDown={(e) => { e.preventDefault(); insertLink(); }}><LinkIcon size={14} /></button>
                <button type="button" onMouseDown={(e) => { e.preventDefault(); insertImage(); }}><ImageIcon size={14} /></button>
                <div className="toolbar-divider" />
                <div className="color-picker-wrapper">
                    <button type="button" onMouseDown={(e) => { e.preventDefault(); setShowColorPicker(!showColorPicker); }}><Palette size={14} /></button>
                    {showColorPicker && (
                        <div className="color-picker-dropdown">
                            <div className="color-grid">
                                {['#000000', '#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF', '#00FFFF', '#FFA500', '#800080', '#008000', '#FFC0CB', '#808080'].map(color => (
                                    <div key={color} className="color-option" style={{ backgroundColor: color }}
                                        onMouseDown={(e) => { e.preventDefault(); insertColor(color); }} />
                                ))}
                            </div>
                        </div>
                    )}
                </div>
                <button type="button" onMouseDown={(e) => { e.preventDefault(); execCommand('removeFormat'); }}>Clear</button>
            </div>
            <div
                ref={editorRef}
                className="rich-editor-content"
                contentEditable
                suppressContentEditableWarning
                onInput={(e) => onChange(e.currentTarget.innerHTML)}
                data-placeholder={placeholder}
            />
        </div>
    );
}

// Advanced Search Modal
function AdvancedSearchModal({ title, options, onSelect, onClose }) {
    const [pattern, setPattern] = useState("");

    const filtered = (options || []).filter(opt => {
        if (!pattern.trim()) return true;
        const p = pattern.toLowerCase();
        const clean = p.replace(/%/g, "");
        const isStart = p.startsWith("%");
        const isEnd = p.endsWith("%");
        const s = opt.toString().toLowerCase();
        if (isStart && isEnd) return s.includes(clean);
        if (isStart) return s.endsWith(clean);
        if (isEnd) return s.startsWith(clean);
        return s.includes(clean);
    });

    return (
        <div className="sub-modal-overlay" onClick={onClose}>
            <div onClick={e => e.stopPropagation()} style={{
                background: "white", borderRadius: 20, width: 600,
                maxWidth: "90vw", maxHeight: "80vh", overflow: "hidden",
                display: "flex", flexDirection: "column",
                boxShadow: "0 25px 50px rgba(0,0,0,0.25)"
            }}>
                <div style={{
                    display: "flex", justifyContent: "space-between", alignItems: "center",
                    padding: "20px 24px", borderBottom: "1px solid #e2e8f0"
                }}>
                    <h4 style={{ margin: 0, fontFamily: "Sora, sans-serif", fontSize: 18, fontWeight: 600 }}>
                        Advanced Search — {title}
                    </h4>
                    <button onClick={onClose} style={{
                        background: "none", border: "none",
                        fontSize: 24, cursor: "pointer", color: "#64748b",
                        padding: "4px 8px", borderRadius: "8px", transition: "all 0.15s"
                    }}
                        onMouseEnter={e => e.currentTarget.style.background = "#f1f5f9"}
                        onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                    >
                        ×
                    </button>
                </div>
                <div style={{ padding: 24, flex: 1, overflow: "hidden", display: "flex", flexDirection: "column" }}>
                    <div style={{ marginBottom: 16 }}>
                        <label style={{
                            fontSize: 12, fontWeight: 600, color: "#475569",
                            textTransform: "uppercase", letterSpacing: "0.5px", display: "block", marginBottom: 8
                        }}>
                            Search Pattern (use % for wildcard)
                        </label>
                        <input
                            autoFocus
                            type="text"
                            className="item-input"
                            value={pattern}
                            onChange={e => setPattern(e.target.value)}
                            placeholder="Examples: Tech%, %Corp, %Solutions%"
                        />
                        <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 6 }}>
                            Tip: % = wildcard. Tech% = starts with, %Corp = ends with, %Sol% = contains
                        </div>
                    </div>
                    <div style={{
                        flex: 1, overflowY: "auto", border: "1px solid #e2e8f0",
                        borderRadius: 12, marginBottom: 16, padding: "4px"
                    }}>
                        {filtered.length > 0 ? filtered.map(opt => (
                            <div key={opt} onClick={() => { onSelect(opt); onClose(); }}
                                style={{
                                    padding: "12px 16px", cursor: "pointer", borderBottom: "1px solid #f1f5f9",
                                    fontSize: 14, transition: "background 0.15s"
                                }}
                                onMouseEnter={e => e.currentTarget.style.background = "#f8fafc"}
                                onMouseLeave={e => e.currentTarget.style.background = "white"}
                            >
                                {opt}
                            </div>
                        )) : (
                            <div style={{ padding: 40, textAlign: "center", color: "#9ca3af" }}>
                                No results found
                            </div>
                        )}
                    </div>
                    <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
                        <button
                            onClick={onClose}
                            style={{
                                padding: "10px 24px",
                                borderRadius: "10px",
                                fontSize: "14px",
                                fontWeight: 600,
                                background: "white",
                                border: "1.5px solid #e2e8f0",
                                color: "#475569",
                                cursor: "pointer",
                                transition: "all 0.2s",
                                fontFamily: "'DM Sans', sans-serif"
                            }}
                            onMouseEnter={e => { e.currentTarget.style.background = "#f8fafc"; e.currentTarget.style.borderColor = "#94a3b8"; }}
                            onMouseLeave={e => { e.currentTarget.style.background = "white"; e.currentTarget.style.borderColor = "#e2e8f0"; }}
                        >
                            Cancel
                        </button>
                        <button
                            onClick={onClose}
                            style={{
                                padding: "10px 24px",
                                borderRadius: "10px",
                                fontSize: "14px",
                                fontWeight: 600,
                                background: "#099268",
                                color: "white",
                                border: "none",
                                cursor: "pointer",
                                transition: "all 0.2s",
                                fontFamily: "'DM Sans', sans-serif"
                            }}
                            onMouseEnter={e => { e.currentTarget.style.background = "#087f5b"; }}
                            onMouseLeave={e => { e.currentTarget.style.background = "#099268"; }}
                        >
                            Close
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function ItemModal({ isOpen, onClose, onSubmit, initialData, isEditing }) {
    const navigate = useNavigate();
    const [formData, setFormData] = useState(INITIAL_FORM);
    const [loading, setLoading] = useState(false);

    // Reference data
    const [itemGroups, setItemGroups] = useState([]);
    const [itemGroupsData, setItemGroupsData] = useState([]);
    const [uoms, setUoms] = useState([]);
    const [uomsData, setUomsData] = useState([]);
    const [warehouses, setWarehouses] = useState([]);
    const [warehousesData, setWarehousesData] = useState([]);
    const [accounts, setAccounts] = useState([]);
    const [accountsData, setAccountsData] = useState([]);
    const [suppliers, setSuppliers] = useState([]);
    const [suppliersData, setSuppliersData] = useState([]);

    const [imagePreview, setImagePreview] = useState(null);
    const fileInputRef = useRef(null);

    // Advanced search state
    const [activeAdvSearch, setActiveAdvSearch] = useState(null);
    const [advSearchOptions, setAdvSearchOptions] = useState([]);

    // Modal states for create new
    const [showCreateItemGroupModal, setShowCreateItemGroupModal] = useState(false);
    const [showCreateUomModal, setShowCreateUomModal] = useState(false);
    const [showCreateWarehouseModal, setShowCreateWarehouseModal] = useState(false);
    const [showCreateAccountModal, setShowCreateAccountModal] = useState(false);
    const [showCreateSupplierModal, setShowCreateSupplierModal] = useState(false);

    // Track which UOM field triggered the modal
    const [pendingUomField, setPendingUomField] = useState(null);

    const [companies, setCompanies] = useState([]);
    const [companiesData, setCompaniesData] = useState([]);
    const [priceLists, setPriceLists] = useState([]);
    const [priceListsData, setPriceListsData] = useState([]);

    const [pendingCompanyField, setPendingCompanyField] = useState(null);
    const [pendingWarehouseField, setPendingWarehouseField] = useState(null);
    const [pendingPriceListField, setPendingPriceListField] = useState(null);

    const [showCreateCompanyModal, setShowCreateCompanyModal] = useState(false);
    const [showCreatePriceListModal, setShowCreatePriceListModal] = useState(false);

    const [editingCompanyIndex, setEditingCompanyIndex] = useState(null);
    const [editingWarehouseIndex, setEditingWarehouseIndex] = useState(null);
    const [editingPriceListIndex, setEditingPriceListIndex] = useState(null);

    const token = localStorage.getItem('access_token') || localStorage.getItem('token');

    useEffect(() => {
        if (isOpen) {
            const restored = restoreModalState();
            if (!restored) {
                if (initialData && isEditing) {
                    setFormData({ ...INITIAL_FORM, ...initialData });
                    setImagePreview(initialData.image);
                    if (initialData.uom_conversions) {
                        setFormData(prev => ({ ...prev, uoms: initialData.uom_conversions }));
                    }
                    if (initialData.barcodes) {
                        setFormData(prev => ({ ...prev, barcodes: initialData.barcodes }));
                    }
                } else {
                    setFormData(INITIAL_FORM);
                    setImagePreview(null);
                }
            }
            fetchReferenceData();
        }
    }, [isOpen, initialData, isEditing]);

    const saveModalState = () => {
        sessionStorage.setItem('itemModalFormData', JSON.stringify(formData));
        sessionStorage.setItem('itemModalIsOpen', 'true');
        sessionStorage.setItem('navigatingFromItemModal', 'true');
    };

    const restoreModalState = () => {
        const savedFormData = sessionStorage.getItem('itemModalFormData');
        const navigatingBack = sessionStorage.getItem('navigatingFromItemModal') === 'true';

        if (navigatingBack && savedFormData) {
            try {
                const parsedData = JSON.parse(savedFormData);
                setFormData(parsedData);
                sessionStorage.removeItem('navigatingFromItemModal');
                sessionStorage.removeItem('itemModalFormData');
                sessionStorage.removeItem('itemModalIsOpen');
                return true;
            } catch (err) {
                console.error("Error restoring form data:", err);
            }
        }
        return false;
    };

    const fetchReferenceData = async () => {
        // Item Groups
        try {
            const res = await fetch(`${API_BASE_URL}/items/groups/?limit=500`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setItemGroupsData(data);
                setItemGroups(data.map(g => g.name));
            } else {
                setItemGroups(["Raw Materials", "Finished Goods", "Subcontracted Items", "Services", "Trading Goods"]);
            }
        } catch (e) {
            console.error("Groups fetch error:", e);
            setItemGroups(["Raw Materials", "Finished Goods", "Subcontracted Items", "Services", "Trading Goods"]);
        }

        // UOMs
        try {
            const res = await fetch(`${API_BASE_URL}/uom?limit=500`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setUomsData(data);
                setUoms(data.map(u => u.uom_name));
            } else {
                setUoms(["Nos", "Kg", "Gram", "Liter", "Meter", "Box", "Pallet"]);
            }
        } catch (e) {
            console.error("UOMs fetch error:", e);
            setUoms(["Nos", "Kg", "Gram", "Liter", "Meter", "Box", "Pallet"]);
        }

        // Warehouses
        try {
            const res = await fetch(`${API_BASE_URL}/warehouses?limit=500`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setWarehousesData(data);
                setWarehouses(data.map(w => w.warehouse_name));
            }
        } catch (e) { console.error("Warehouses fetch error:", e); }

        // Accounts
        try {
            const res = await fetch(`${API_BASE_URL}/accounts?limit=500&is_group=false`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setAccountsData(data);
                setAccounts(data.map(a => a.account_name));
            }
        } catch (e) { console.error("Accounts fetch error:", e); }

        // Suppliers
        try {
            const res = await fetch(`${API_BASE_URL}/suppliers?limit=500`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setSuppliersData(data);
                setSuppliers(data.map(s => s.supplier_name));
            }
        } catch (e) { console.error("Suppliers fetch error:", e); }

        try {
            const res = await fetch(`${API_BASE_URL}/companies?limit=500`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setCompaniesData(data);
                setCompanies(data.map(c => c.company_name));
            }
        } catch (e) { console.error("Companies fetch error:", e); }

        // Price Lists
        try {
            const res = await fetch(`${API_BASE_URL}/price-lists?limit=500`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setPriceListsData(data);
                setPriceLists(data.map(pl => pl.price_list_name));
            }
        } catch (e) { console.error("Price lists fetch error:", e); }
    };

    const refreshItemGroups = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/items/groups/?limit=500`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setItemGroupsData(data);
                setItemGroups(data.map(g => g.name));
            }
        } catch (e) { console.error("Error refreshing item groups:", e); }
    };



    const refreshUOMs = async () => {
        console.log("Refreshing UOMs...");
        try {
            const res = await fetch(`${API_BASE_URL}/uom?limit=500`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                console.log("UOMs refreshed, count:", data.length);
                setUomsData(prev => {
                    console.log("Updating uomsData from", prev?.length, "to", data.length);
                    return data;
                });
                const names = data.map(u => u.uom_name);
                setUoms(names);
                return data;
            } else {
                console.error("Failed to refresh UOMs, status:", res.status);
            }
        } catch (e) {
            console.error("Error refreshing UOMs:", e);
        }
        return [];
    };

    const refreshWarehouses = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/warehouses?limit=500`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setWarehousesData(data);
                setWarehouses(data.map(w => w.warehouse_name));
            }
        } catch (e) { console.error("Error refreshing warehouses:", e); }
    };

    const refreshAccounts = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/accounts?limit=500&is_group=false`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setAccountsData(data);
                setAccounts(data.map(a => a.account_name));
            }
        } catch (e) { console.error("Error refreshing accounts:", e); }
    };

    const refreshSuppliers = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/suppliers?limit=500`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setSuppliersData(data);
                setSuppliers(data.map(s => s.supplier_name));
            }
        } catch (e) { console.error("Error refreshing suppliers:", e); }
    };

    const refreshCompanies = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/companies?limit=500`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setCompaniesData(data);
                setCompanies(data.map(c => c.company_name));
            }
        } catch (e) { console.error("Error refreshing companies:", e); }
    };

    const refreshPriceLists = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/price-lists?limit=500`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setPriceListsData(data);
                setPriceLists(data.map(pl => pl.price_list_name));
            }
        } catch (e) { console.error("Error refreshing price lists:", e); }
    };

    const getCompanyId = (name) => {
        if (!name) return "";
        const found = companiesData.find(c => c.company_name === name);
        return found?.id || name;
    };

    const getCompanyName = (id) => {
        if (!id) return "";
        const found = companiesData.find(c => c.id === id);
        return found?.company_name || id;
    };

    const getPriceListId = (name) => {
        if (!name) return "";
        const found = priceListsData.find(pl => pl.price_list_name === name);
        return found?.id || name;
    };

    const getPriceListName = (id) => {
        if (!id) return "";
        const found = priceListsData.find(pl => pl.id === id);
        return found?.price_list_name || id;
    };

    const handleItemDefaultChange = (index, field, value) => {
        const updated = [...(formData.item_defaults || [])];
        updated[index] = { ...updated[index], [field]: value };
        setFormData(prev => ({ ...prev, item_defaults: updated }));
    };

    const addItemDefaultRow = () => {
        setFormData(prev => ({
            ...prev,
            item_defaults: [...(prev.item_defaults || []), { company_id: "", default_warehouse: "", default_price_list: "" }]
        }));
    };

    const removeItemDefaultRow = (index) => {
        const updated = [...(formData.item_defaults || [])];
        updated.splice(index, 1);
        setFormData(prev => ({ ...prev, item_defaults: updated }));
    };

    const handleChange = (field, value) => {
        // For numeric fields, handle empty string properly
        const numericFields = ['opening_stock', 'valuation_rate', 'standard_rate', 'max_discount',
            'min_order_qty', 'safety_stock', 'lead_time_days', 'weight_per_unit',
            'reorder_level', 'standard_buying_rate', 'warranty_period'];

        if (numericFields.includes(field)) {
            // Allow empty string for backspace, convert to 0 only on blur
            if (value === "" || value === null || value === undefined) {
                setFormData(prev => ({ ...prev, [field]: "" }));
            } else {
                const numValue = parseFloat(value);
                setFormData(prev => ({ ...prev, [field]: isNaN(numValue) ? 0 : numValue }));
            }
        } else {
            setFormData(prev => ({ ...prev, [field]: value }));
        }
    };

    const handleNumberBlur = (field) => {
        // When input loses focus, convert empty string to 0
        if (formData[field] === "" || formData[field] === null || formData[field] === undefined) {
            setFormData(prev => ({ ...prev, [field]: 0 }));
        }
    };

    const handleUomChange = (index, field, value) => {
        const updated = [...(formData.uoms || [])];
        updated[index] = { ...updated[index], [field]: value };
        setFormData(prev => ({ ...prev, uoms: updated }));
    };

    const addUomRow = () => {
        setFormData(prev => ({
            ...prev,
            uoms: [...(prev.uoms || []), { uom_id: "", conversion_factor: 1 }]
        }));
    };

    const removeUomRow = (index) => {
        const updated = [...(formData.uoms || [])];
        updated.splice(index, 1);
        setFormData(prev => ({ ...prev, uoms: updated }));
    };

    const handleBarcodeChange = (index, field, value) => {
        const updated = [...(formData.barcodes || [])];
        updated[index] = { ...updated[index], [field]: value };
        setFormData(prev => ({ ...prev, barcodes: updated }));
    };

    const addBarcodeRow = () => {
        setFormData(prev => ({
            ...prev,
            barcodes: [...(prev.barcodes || []), { barcode: "", barcode_type: "", uom_id: "" }]
        }));
    };

    const removeBarcodeRow = (index) => {
        const updated = [...(formData.barcodes || [])];
        updated.splice(index, 1);
        setFormData(prev => ({ ...prev, barcodes: updated }));
    };

    const handleAdvancedSearch = (field, optionsList) => {
        setActiveAdvSearch(field);
        setAdvSearchOptions(optionsList);
    };

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            // Validate file size (max 5MB)
            if (file.size > 5 * 1024 * 1024) {
                alert('Image size should be less than 5MB');
                if (fileInputRef.current) fileInputRef.current.value = '';
                return;
            }

            // Validate file type
            const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
            if (!allowedTypes.includes(file.type)) {
                alert('Please upload a valid image file (JPG, PNG, GIF, WEBP)');
                if (fileInputRef.current) fileInputRef.current.value = '';
                return;
            }

            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result);
                handleChange("image", reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const getGroupId = (name) => {
        if (!name) return "";
        const found = itemGroupsData.find(g => g.name === name);
        return found?.id || name;
    };

    const getGroupName = (id) => {
        if (!id) return "";
        const found = itemGroupsData.find(g => g.id === id);
        return found?.name || id;
    };

    const getUomId = (name) => {
        if (!name) return null;  // Return null instead of empty string
        const found = uomsData.find(u => u.uom_name === name);
        return found?.id || null;
    };

    const getUomName = (id) => {
        if (!id) return "";
        const found = uomsData.find(u => u.id === id);
        return found?.uom_name || id;
    };

    const getWarehouseId = (name) => {
        const found = warehousesData.find(w => w.warehouse_name === name);
        return found?.id || name;
    };

    const getWarehouseName = (id) => {
        const found = warehousesData.find(w => w.id === id);
        return found?.warehouse_name || id;
    };

    const getAccountId = (name) => {
        const found = accountsData.find(a => a.account_name === name);
        return found?.id || name;
    };

    const getAccountName = (id) => {
        const found = accountsData.find(a => a.id === id);
        return found?.account_name || id;
    };

    const getSupplierId = (name) => {
        const found = suppliersData.find(s => s.supplier_name === name);
        return found?.id || name;
    };

    const getSupplierName = (id) => {
        const found = suppliersData.find(s => s.id === id);
        return found?.supplier_name || id;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // DEBUG: Log form data before any processing
        console.log("=== DEBUG: Raw form data ===");
        console.log("opening_stock raw:", formData.opening_stock, "type:", typeof formData.opening_stock);
        console.log("valuation_rate raw:", formData.valuation_rate, "type:", typeof formData.valuation_rate);

        // Convert empty numeric fields to 0 before submit
        const numericFields = ['opening_stock', 'valuation_rate', 'standard_rate', 'max_discount',
            'min_order_qty', 'safety_stock', 'lead_time_days', 'weight_per_unit',
            'reorder_level', 'standard_buying_rate', 'warranty_period'];

        numericFields.forEach(field => {
            if (formData[field] === "" || formData[field] === null || formData[field] === undefined) {
                formData[field] = 0;
            }
        });

        // DEBUG: Log after conversion
        console.log("=== DEBUG: After conversion ===");
        console.log("opening_stock after:", formData.opening_stock);
        console.log("valuation_rate after:", formData.valuation_rate);

        setLoading(true);

        // Helper function to convert empty strings to null
        const emptyToNull = (value) => {
            if (value === "" || value === null || value === undefined) return null;
            return value;
        };

        const payload = {
            // Basic Information
            item_code: formData.item_code,
            item_name: formData.item_name,
            description: emptyToNull(formData.description),
            image: emptyToNull(formData.image),
            brand: emptyToNull(formData.brand),
            item_group_id: formData.item_group_id,
            tax_code: emptyToNull(formData.tax_code),
            is_zero_rated: formData.is_zero_rated,
            is_exempt: formData.is_exempt,
            stock_uom_id: formData.stock_uom_id,

            // Classification
            is_stock_item: formData.is_stock_item,
            is_sales_item: formData.is_sales_item,
            is_purchase_item: formData.is_purchase_item,
            is_fixed_asset: formData.is_fixed_asset,
            disabled: formData.disabled,
            allow_alternative_item: formData.allow_alternative_item,
            has_variants: formData.has_variants,

            // Stock Information
            opening_stock: parseFloat(formData.opening_stock) || 0,
            valuation_rate: parseFloat(formData.valuation_rate) || 0,
            standard_rate: parseFloat(formData.standard_rate) || 0,

            // Batch/Serial
            has_batch_no: formData.has_batch_no,
            has_serial_no: formData.has_serial_no,
            has_expiry_date: formData.has_expiry_date,
            shelf_life_in_days: formData.shelf_life_in_days ? parseInt(formData.shelf_life_in_days) : null,
            valuation_method: formData.valuation_method,

            // Purchase Information
            purchase_uom_id: emptyToNull(formData.purchase_uom_id),
            min_order_qty: parseFloat(formData.min_order_qty) || 0,
            safety_stock: parseFloat(formData.safety_stock) || 0,
            lead_time_days: parseInt(formData.lead_time_days) || 0,
            standard_buying_rate: parseFloat(formData.standard_buying_rate) || 0,
            supplier: emptyToNull(formData.supplier),
            default_material_request_type: formData.default_material_request_type,
            is_customer_provided_item: formData.is_customer_provided_item,

            // Sales Information
            max_discount: parseFloat(formData.max_discount) || 0,
            customer_item_code: emptyToNull(formData.customer_item_code),

            // Inventory Settings
            weight_per_unit: formData.weight_per_unit ? parseFloat(formData.weight_per_unit) : null,
            weight_uom_id: emptyToNull(formData.weight_uom_id),
            default_warehouse: emptyToNull(formData.default_warehouse),
            reorder_level: parseFloat(formData.reorder_level) || 0,
            end_of_life: emptyToNull(formData.end_of_life),
            warranty_period: formData.warranty_period ? parseInt(formData.warranty_period) : null,
            allow_negative_stock: formData.allow_negative_stock,

            // Accounting Settings
            income_account: emptyToNull(formData.income_account),
            expense_account: emptyToNull(formData.expense_account),
            tax_category: emptyToNull(formData.tax_category),

            // Deferred Accounting
            // enable_deferred_expense: formData.enable_deferred_expense,
            // enable_deferred_revenue: formData.enable_deferred_revenue,
            // item_defaults: (formData.item_defaults || []).map(item => ({
            //     company_id: item.company_id,
            //     default_warehouse: item.default_warehouse,
            //     default_price_list: item.default_price_list
            // })),

            // Child Tables
            uom_conversions: (formData.uoms || []).map(u => ({
                uom_id: u.uom_id,
                conversion_factor: parseFloat(u.conversion_factor) || 1
            })),
            barcodes: (formData.barcodes || []).map(b => ({
                barcode: b.barcode,
                barcode_type: b.barcode_type,
                uom_id: b.uom_id
            }))
        };

        // Remove any undefined or null values (but keep false/0)
        Object.keys(payload).forEach(key => {
            if (payload[key] === undefined || payload[key] === null) {
                delete payload[key];
            }
        });

        // DEBUG: Log final payload
        console.log("=== DEBUG: Final payload ===");
        console.log("opening_stock in payload:", payload.opening_stock);
        console.log("valuation_rate in payload:", payload.valuation_rate);
        console.log("Full payload:", JSON.stringify(payload, null, 2));

        try {
            const url = isEditing ? `${API_BASE_URL}/items/${initialData.item_code}` : `${API_BASE_URL}/items/`;
            const method = isEditing ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(payload),
            });

            if (response.ok) {
                const responseData = await response.json();
                console.log("=== DEBUG: Response from server ===");
                console.log("Response opening_stock:", responseData.opening_stock);
                console.log("Response valuation_rate:", responseData.valuation_rate);

                sessionStorage.removeItem('itemModalFormData');
                sessionStorage.removeItem('navigatingFromItemModal');
                sessionStorage.removeItem('itemModalIsOpen');
                onSubmit(responseData);
                if (!isEditing) setFormData(INITIAL_FORM);
                onClose();
            } else {
                const err = await response.json();
                console.error("Server error:", err);
                if (err.detail) {
                    if (Array.isArray(err.detail)) {
                        const errors = err.detail.map(e => `${e.loc.join('.')}: ${e.msg}`).join('\n');
                        alert(`Validation Error:\n${errors}`);
                    } else {
                        alert(err.detail);
                    }
                } else {
                    alert("Error saving item");
                }
            }
        } catch (error) {
            console.error(error);
            alert("Error saving item");
        } finally {
            setLoading(false);
        }
    };
    if (!isOpen) return null;

    return (
        <>
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600;700&display=swap');

                .item-overlay {
                    position: fixed; inset: 0; background: #f5f4fb; display: flex;
                    align-items: stretch; justify-content: center; z-index: 1000; padding: 0;
                }
                .item-modal {
                    background: #f5f4fb; width: 100%; height: 100%; display: flex;
                    flex-direction: column; font-family: 'DM Sans', sans-serif; overflow: hidden;
                }
                .item-header {
                    padding: 16px 32px; border-bottom: 1px solid #e4e2f0; background: #fff;
                    display: flex; align-items: center; justify-content: space-between; flex-shrink: 0;
                }
                .item-header-left { display: flex; align-items: center; gap: 12px; }
                .item-header-icon {
                    width: 34px; height: 34px; border-radius: 10px;
                    background: linear-gradient(135deg, #099268, #087f5b);
                    display: flex; align-items: center; justify-content: center;
                }
                .item-header-icon svg { width: 18px; height: 18px; stroke: #fff; stroke-width: 2; }
                .item-title { font-family: 'Sora', sans-serif; font-size: 18px; font-weight: 600; color: #1c1b2e; margin: 0; }
                .item-subtitle { font-size: 12px; color: #9b98b8; margin-left: 8px; font-weight: 400; }
                .item-close {
                    width: 32px; height: 32px; border-radius: 8px; background: #f5f4fb;
                    border: 1px solid #e4e2f0; display: flex; align-items: center;
                    justify-content: center; cursor: pointer; font-size: 20px; color: #7a788e;
                }
                .item-close:hover { background: #edeaf8; color: #1c1b2e; border-color: #c0bde0; }
                
                .item-body { flex: 1; overflow-y: auto; padding: 24px 32px; scroll-behavior: smooth; }
                .item-body::-webkit-scrollbar { width: 6px; }
                .item-body::-webkit-scrollbar-thumb { background: #d0cde8; border-radius: 10px; }
                
                .item-section {
                    background: #fff; border: 1px solid #e4e2f0; border-radius: 12px;
                    overflow: hidden; margin-bottom: 24px;
                }
                .item-section-header {
                    display: flex; align-items: center; gap: 10px; padding: 14px 20px;
                    border-bottom: 1px solid #f0eef8; background: #fefefe;
                }
                .item-section-icon { width: 28px; height: 28px; border-radius: 8px; background: #099268;
                    color: #fff; display: flex; align-items: center; justify-content: center; }
                .item-section-icon svg { width: 14px; height: 14px; }
                .item-section-title { font-family: 'Sora', sans-serif; font-size: 13px; font-weight: 600; color: #1c1b2e; }
                .item-section-body { padding: 20px; }
                
                .item-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
                .item-field { display: flex; flex-direction: column; gap: 6px; position: relative; }
                .item-label { font-size: 11px; font-weight: 700; color: #475569; text-transform: uppercase; letter-spacing: 0.5px; }
                .item-label-required::after { content: ' *'; color: #ef4444; }
                .item-input, .item-select, .item-textarea {
                    height: 42px; padding: 0 14px; border: 1.5px solid #e2e8f0; border-radius: 10px;
                    font-size: 14px; font-family: 'DM Sans', sans-serif; color: #1e293b;
                    background: #fff; outline: none; transition: all 0.2s; width: 100%;
                    box-sizing: border-box;
                }
                .item-textarea { height: auto; min-height: 80px; padding: 10px 14px; resize: vertical; }
                .item-input:focus, .item-select:focus, .item-textarea:focus {
                    border-color: #099268; box-shadow: 0 0 0 3px rgba(9, 146, 104, 0.1);
                }
                .item-checkbox {
                    display: flex; align-items: center; gap: 10px; cursor: pointer; padding: 6px 0;
                }
                .item-checkbox input { width: 16px; height: 16px; accent-color: #099268; cursor: pointer; }
                .item-checkbox span { font-size: 13px; font-weight: 500; color: #2d2a44; }
                
                .image-upload {
                    border: 2px dashed #e2e8f0; border-radius: 10px; padding: 16px;
                    text-align: center; cursor: pointer; transition: all 0.2s;
                }
                .image-upload:hover { border-color: #099268; background: #f8fafc; }
                .image-preview { width: 100%; height: 150px; object-fit: contain; border-radius: 8px; margin-top: 12px; }
                
                .rich-editor-container {
                    border: 1.5px solid #e2e8f0;
                    border-radius: 10px;
                    overflow: hidden;
                }
                .rich-editor-toolbar {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 4px;
                    padding: 8px;
                    background: #f8fafc;
                    border-bottom: 1px solid #e2e8f0;
                }
                .rich-editor-toolbar button {
                    padding: 6px;
                    border: 1px solid #e2e8f0;
                    background: white;
                    border-radius: 6px;
                    cursor: pointer;
                    display: inline-flex;
                    align-items: center;
                    gap: 4px;
                    font-size: 12px;
                    transition: all 0.15s;
                }
                .rich-editor-toolbar button:hover {
                    background: #f1f5f9;
                    border-color: #099268;
                    color: #099268;
                }
                .toolbar-divider {
                    width: 1px;
                    height: 24px;
                    background: #e2e8f0;
                    margin: 0 4px;
                }
                .color-picker-wrapper {
                    position: relative;
                }
                .color-picker-dropdown {
                    position: absolute;
                    top: 100%;
                    left: 0;
                    margin-top: 4px;
                    background: white;
                    border: 1px solid #e2e8f0;
                    border-radius: 8px;
                    padding: 8px;
                    z-index: 100;
                    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
                }
                .color-grid {
                    display: grid;
                    grid-template-columns: repeat(6, 24px);
                    gap: 6px;
                }
                .color-option {
                    width: 24px;
                    height: 24px;
                    border-radius: 4px;
                    cursor: pointer;
                    border: 1px solid #e2e8f0;
                }
                .color-option:hover {
                    transform: scale(1.1);
                    box-shadow: 0 0 0 2px #099268;
                }

.rich-editor-content:empty::before {
    content: attr(data-placeholder);
    color: #94a3b8;
    pointer-events: none;
}
.rich-editor-content:has(br):only-child:before {
    content: attr(data-placeholder);
    color: #94a3b8;
}
                .rich-editor-content img {
                    max-width: 100%;
                    height: auto;
                }
                
                .uom-table-container {
                    border: 1px solid #e2e8f0;
                    border-radius: 10px;
                    overflow: hidden;
                    margin-top: 8px;
                }
                .uom-table {
                    width: 100%;
                    border-collapse: collapse;
                }
                .uom-table th {
                    background: #f8fafc;
                    padding: 10px 12px;
                    text-align: left;
                    font-size: 11px;
                    font-weight: 600;
                    color: #475569;
                    text-transform: uppercase;
                    border-bottom: 1px solid #e2e8f0;
                }
                .uom-table td {
                    padding: 8px 12px;
                    border-bottom: 1px solid #f1f5f9;
                }
                .add-row-btn {
                    margin-top: 12px;
                    padding: 8px 16px;
                    background: white;
                    border: 1.5px dashed #099268;
                    border-radius: 8px;
                    color: #099268;
                    font-size: 13px;
                    font-weight: 500;
                    cursor: pointer;
                    display: inline-flex;
                    align-items: center;
                    gap: 6px;
                    transition: all 0.2s;
                }
                .add-row-btn:hover {
                    background: #ecfdf5;
                    border-color: #087f5b;
                    color: #087f5b;
                }
                .delete-row-btn {
                    padding: 4px;
                    background: none;
                    border: none;
                    cursor: pointer;
                    color: #ef4444;
                    border-radius: 4px;
                }
                .delete-row-btn:hover {
                    background: #fef2f2;
                }
                .helper-text {
                    font-size: 11px;
                    color: #94a3b8;
                    margin-top: 6px;
                    margin-bottom: 12px;
                }
                
                .dropdown-list {
                    position: fixed !important; z-index: 99999 !important; background: #ffffff;
                    border: 1.5px solid #e2e8f0; border-radius: 12px; box-shadow: 0 10px 25px rgba(0,0,0,0.1);
                    max-height: 280px; overflow-y: auto; min-width: 200px;
                }
                .dropdown-item { padding: 10px 16px; cursor: pointer; font-size: 13px; border-bottom: 1px solid #f1f5f9; }
                .dropdown-item:hover { background: #f8fafc; color: #099268; }
                
                .sub-modal-overlay {
                    position: fixed; inset: 0; background: rgba(15, 14, 30, 0.5);
                    display: flex; align-items: center; justify-content: center;
                    z-index: 1100; backdrop-filter: blur(4px);
                }
                    .rich-editor-content {
    min-height: 150px;
    padding: 12px;
    outline: none;
    font-size: 14px;
    line-height: 1.6;
}



/* Also handle when it has only line breaks */
.rich-editor-content:has(br):only-child:before {
    content: "Write a detailed description of the item...";
    color: #94a3b8;
    pointer-events: none;
}
                
                .item-footer {
                    padding: 16px 32px; border-top: 1px solid #e4e2f0; background: #fff;
                    display: flex; align-items: center; justify-content: flex-end; gap: 12px; flex-shrink: 0;
                }
                .item-btn {
                    height: 42px; padding: 0 28px; border-radius: 10px; font-size: 14px;
                    font-weight: 600; cursor: pointer; display: inline-flex; align-items: center;
                    gap: 8px; transition: all 0.2s; border: none;
                }
                .item-btn-secondary { background: #fff; border: 1.5px solid #e2e8f0; color: #475569; }
                .item-btn-secondary:hover { background: #f8fafc; border-color: #94a3b8; }
                .item-btn-primary { background: #099268; color: #fff; box-shadow: 0 4px 12px rgba(9, 146, 104, 0.25); }
                .item-btn-primary:hover:not(:disabled) { background: #087f5b; transform: translateY(-1px); }
                .item-btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }
                .item-spinner { width: 18px; height: 18px; border: 2px solid rgba(255,255,255,0.3); border-top-color: white; border-radius: 50%; animation: spin 0.6s linear infinite; }
                @keyframes spin { to { transform: rotate(360deg); } }
                
                @media (max-width: 768px) {
                    .item-grid { grid-template-columns: 1fr; }
                    .item-header, .item-body, .item-footer { padding-left: 16px; padding-right: 16px; }
                }
            `}</style>

            <div className="item-overlay">
                <div className="item-modal">
                    <div className="item-header">
                        <div className="item-header-left">
                            <div className="item-header-icon"><Package size={18} /></div>
                            <h2 className="item-title">
                                {isEditing ? "Edit Item" : "New Item"}
                                <span className="item-subtitle">· {isEditing ? "Modify item details" : "Create product master"}</span>
                            </h2>
                        </div>
                        <button className="item-close" onClick={onClose}>×</button>
                    </div>

                    <div className="item-body">
                        {/* Section 1: Basic Information */}
                        <div className="item-section">
                            <div className="item-section-header">
                                <div className="item-section-icon"><Package size={14} /></div>
                                <div className="item-section-title">Basic Information</div>
                            </div>
                            <div className="item-section-body">
                                <div className="item-grid">
                                    <div className="item-field">
                                        <label className="item-label item-label-required">Item Code</label>
                                        <input type="text" className="item-input" value={formData.item_code || ''}
                                            onChange={e => handleChange("item_code", e.target.value)}
                                            placeholder="e.g., ITEM-001, APPLE-1KG" disabled={isEditing} />
                                    </div>
                                    <div className="item-field">
                                        <label className="item-label">Item Name</label>
                                        <input type="text" className="item-input" value={formData.item_name || ''}
                                            onChange={e => handleChange("item_name", e.target.value)}
                                            placeholder="Product name" />
                                    </div>
                                    <div className="item-field">
                                        <SearchableSelect
                                            options={itemGroups}
                                            value={getGroupName(formData.item_group_id)}
                                            onChange={(val) => handleChange("item_group_id", getGroupId(val))}
                                            placeholder="Select item group..."
                                            entityName="Item Group"
                                            onCreateNew={() => {
                                                saveModalState();
                                                setShowCreateItemGroupModal(true);
                                            }}
                                            onAdvancedSearch={() => handleAdvancedSearch('item_group', itemGroups)}
                                            canNavigate={true}
                                            onNavigateToDetail={() => {
                                                if (formData.item_group_id) {
                                                    saveModalState();
                                                    navigate(`/item-groups/${formData.item_group_id}`);
                                                }
                                            }}
                                            label="Item Group"
                                            required={true}
                                        />
                                    </div>
                                    <div className="item-field">
                                        <label className="item-label">Tax Code</label>
                                        <input type="text" className="item-input" value={formData.tax_code || ''}
                                            onChange={e => handleChange("tax_code", e.target.value)}
                                            placeholder="e.g., GST-18%, VAT-5%" />
                                    </div>
                                    <div className="item-field">
                                        <div className="item-checkbox">
                                            <input type="checkbox" checked={formData.is_zero_rated} onChange={e => handleChange("is_zero_rated", e.target.checked)} />
                                            <span>Is Zero Rated</span>
                                        </div>
                                    </div>
                                    <div className="item-field">
                                        <div className="item-checkbox">
                                            <input type="checkbox" checked={formData.is_exempt} onChange={e => handleChange("is_exempt", e.target.checked)} />
                                            <span>Is Exempt</span>
                                        </div>
                                    </div>
                                    <div className="item-field">
                                        <SearchableSelect
                                            options={uoms}
                                            value={getUomName(formData.stock_uom_id)}
                                            onChange={(val) => handleChange("stock_uom_id", getUomId(val))}
                                            placeholder="Select unit of measure..."
                                            entityName="UOM"
                                            onCreateNew={() => {
                                                saveModalState();
                                                setPendingUomField('stock_uom');
                                                setShowCreateUomModal(true);
                                            }}
                                            onAdvancedSearch={() => {
                                                setPendingUomField('stock_uom');
                                                handleAdvancedSearch('uom', uoms);
                                            }}
                                            canNavigate={true}
                                            onNavigateToDetail={() => {
                                                if (formData.stock_uom_id) {
                                                    saveModalState();
                                                    navigate(`/uom/${formData.stock_uom_id}`);
                                                }
                                            }}
                                            label="Default Unit of Measure"
                                            required={true}
                                        />
                                    </div>
                                    <div className="item-field">
                                        <div className="item-checkbox">
                                            <input type="checkbox" checked={formData.disabled} onChange={e => handleChange("disabled", e.target.checked)} />
                                            <span>Disabled</span>
                                        </div>
                                    </div>
                                    <div className="item-field">
                                        <div className="item-checkbox">
                                            <input type="checkbox" checked={formData.allow_alternative_item} onChange={e => handleChange("allow_alternative_item", e.target.checked)} />
                                            <span>Allow Alternative Item</span>
                                        </div>
                                    </div>
                                    <div className="item-field">
                                        <div className="item-checkbox">
                                            <input type="checkbox" checked={formData.is_stock_item} onChange={e => handleChange("is_stock_item", e.target.checked)} />
                                            <span>Maintain Stock</span>
                                        </div>
                                    </div>
                                    <div className="item-field">
                                        <div className="item-checkbox">
                                            <input type="checkbox" checked={formData.has_variants} onChange={e => handleChange("has_variants", e.target.checked)} />
                                            <span>Has Variants</span>
                                        </div>
                                    </div>
                                    <div className="item-field">
                                        <div className="item-checkbox">
                                            <input type="checkbox" checked={formData.is_fixed_asset} onChange={e => handleChange("is_fixed_asset", e.target.checked)} />
                                            <span>Is Fixed Asset</span>
                                        </div>
                                    </div>
                                    <div className="item-field">
                                        <label className="item-label">Opening Stock</label>
                                        <input
                                            type="number"
                                            className="item-input"
                                            value={formData.opening_stock === 0 ? "" : formData.opening_stock}
                                            onChange={(e) => {
                                                console.log("Opening stock onChange:", e.target.value);
                                                handleChange("opening_stock", e.target.value);
                                            }}
                                            onBlur={() => handleNumberBlur("opening_stock")}
                                            placeholder="0"
                                            step="any"
                                        />
                                    </div>

                                    <div className="item-field">
                                        <label className="item-label">Valuation Rate</label>
                                        <input
                                            type="number"
                                            className="item-input"
                                            value={formData.valuation_rate === 0 ? "" : formData.valuation_rate}
                                            onChange={(e) => {
                                                console.log("Valuation rate onChange:", e.target.value);
                                                handleChange("valuation_rate", e.target.value);
                                            }}
                                            onBlur={() => handleNumberBlur("valuation_rate")}
                                            placeholder="0"
                                            step="any"
                                        />
                                    </div>
                                    <div className="item-field">
                                        <label className="item-label">Standard Selling Rate</label>
                                        <input
                                            type="number"
                                            className="item-input"
                                            value={formData.standard_rate === 0 ? "" : formData.standard_rate}
                                            onChange={e => handleChange("standard_rate", e.target.value)}
                                            onBlur={() => handleNumberBlur("standard_rate")}
                                            placeholder="0"
                                        />
                                    </div>
                                    <div className="item-field">
                                        <label className="item-label">Brand</label>
                                        <input type="text" className="item-input" value={formData.brand || ''}
                                            onChange={e => handleChange("brand", e.target.value)} placeholder="Brand name" />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Section 2: Description */}
                        <div className="item-section">
                            <div className="item-section-header">
                                <div className="item-section-icon"><Tag size={14} /></div>
                                <div className="item-section-title">Description</div>
                            </div>
                            <div className="item-section-body">
                                <div className="item-field">
                                    <label className="item-label">Description</label>
                                    <RichTextEditor
                                        value={formData.description}
                                        onChange={(val) => handleChange("description", val)}
                                        placeholder="Write a detailed description of the item..."
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Section 3: UOMs (Child Table) */}
                        <div className="item-section">
                            <div className="item-section-header">
                                <div className="item-section-icon"><Scale size={14} /></div>
                                <div className="item-section-title">Unit of Measure Conversions</div>
                            </div>
                            <div className="item-section-body">
                                <div className="helper-text">Will also apply for variants</div>
                                <div className="uom-table-container">
                                    <table className="uom-table">
                                        <thead>
                                            <tr>
                                                <th style={{ width: '45%' }}>UOM</th>
                                                <th style={{ width: '45%' }}>Conversion Factor</th>
                                                <th style={{ width: '10%' }}></th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {(formData.uoms || []).map((uom, index) => (
                                                <tr key={index}>
                                                    <td>
                                                        <SearchableSelect
                                                            options={uoms}
                                                            value={getUomName(uom.uom_id)}
                                                            onChange={(val) => handleUomChange(index, "uom_id", getUomId(val))}
                                                            placeholder="Select UOM..."
                                                            entityName="UOM"
                                                            onCreateNew={() => {
                                                                saveModalState();
                                                                setPendingUomField(`uom_conversion_${index}`);
                                                                setShowCreateUomModal(true);
                                                            }}
                                                            onAdvancedSearch={() => handleAdvancedSearch('uom', uoms)}
                                                            canNavigate={true}
                                                            onNavigateToDetail={() => {
                                                                if (uom.uom_id) {
                                                                    saveModalState();
                                                                    navigate(`/uom/${uom.uom_id}`);
                                                                }
                                                            }}
                                                            label=""
                                                        />
                                                    </td>
                                                    <td>
                                                        <input
                                                            type="number"

                                                            step="1"
                                                            className="item-input"


                                                            value={formData.uoms?.[index]?.conversion_factor ?? ""}

                                                            onChange={(e) => {
                                                                console.log("Conversion factor onChange:", e.target.value);
                                                                // Allow raw text values (even empty or incomplete decimal strings) to live in state while editing
                                                                const val = e.target.value;
                                                                handleUomChange(index, "conversion_factor", val === "" ? "" : parseFloat(val));
                                                            }}
                                                            onBlur={(e) => {

                                                                const parsed = parseFloat(e.target.value);
                                                                if (e.target.value === "" || isNaN(parsed) || parsed <= 0) {
                                                                    handleUomChange(index, "conversion_factor", 1);
                                                                }
                                                            }}
                                                            placeholder="1"
                                                        />
                                                    </td>
                                                    <td>
                                                        <button type="button" className="delete-row-btn" onClick={() => removeUomRow(index)}>
                                                            <Trash2 size={14} />
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                                <button type="button" className="add-row-btn" onClick={addUomRow}>
                                    <Plus size={14} /> Add Row
                                </button>
                            </div>
                        </div>

                        {/* Section 4: Barcodes */}
                        <div className="item-section">
                            <div className="item-section-header">
                                <div className="item-section-icon"><Barcode size={14} /></div>
                                <div className="item-section-title">Barcodes</div>
                            </div>
                            <div className="item-section-body">
                                <div className="uom-table-container">
                                    <table className="uom-table">
                                        <thead>
                                            <tr>
                                                <th style={{ width: '35%' }}>Barcode <span className="item-label-required" ></span></th>
                                                <th style={{ width: '35%' }}>Barcode Type</th>
                                                <th style={{ width: '25%' }}>UOM</th>
                                                <th style={{ width: '5%' }}></th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {(formData.barcodes || []).map((barcode, index) => (
                                                <tr key={index}>
                                                    <td>
                                                        <input
                                                            type="text"
                                                            className="item-input"
                                                            value={barcode.barcode || ''}
                                                            onChange={(e) => handleBarcodeChange(index, "barcode", e.target.value)}
                                                            placeholder="Enter barcode"
                                                            required
                                                        />
                                                    </td>
                                                    <td>
                                                        <select
                                                            className="item-select"
                                                            value={barcode.barcode_type || ''}
                                                            onChange={(e) => handleBarcodeChange(index, "barcode_type", e.target.value)}
                                                        >
                                                            <option value="">Select Type</option>
                                                            <option value="EAN">EAN</option>
                                                            <option value="UPC-A">UPC-A</option>
                                                            <option value="CODE-39">CODE-39</option>
                                                            <option value="EAN-12">EAN-12</option>
                                                            <option value="EAN-8">EAN-8</option>
                                                            <option value="GS1">GS1</option>
                                                            <option value="GTIN">GTIN</option>
                                                            <option value="ISBN">ISBN</option>
                                                            <option value="ISBN-10">ISBN-10</option>
                                                            <option value="ISBN-13">ISBN-13</option>
                                                            <option value="ISSN">ISSN</option>
                                                            <option value="JAN">JAN</option>
                                                            <option value="PZN">PZN</option>
                                                            <option value="UPC">UPC</option>
                                                        </select>
                                                    </td>
                                                    <td>
                                                        <SearchableSelect
                                                            options={uoms}
                                                            value={getUomName(barcode.uom_id)}
                                                            onChange={(val) => handleBarcodeChange(index, "uom_id", getUomId(val))}
                                                            placeholder="Select UOM..."
                                                            entityName="UOM"
                                                            label=""
                                                            onCreateNew={() => {
                                                                saveModalState();
                                                                setPendingUomField(`barcode_uom_${index}`);
                                                                setShowCreateUomModal(true);
                                                            }}
                                                            onAdvancedSearch={() => {
                                                                setPendingUomField(`barcode_uom_${index}`);
                                                                handleAdvancedSearch('uom', uoms);
                                                            }}
                                                            canNavigate={true}
                                                            onNavigateToDetail={() => {
                                                                if (barcode.uom_id) {
                                                                    saveModalState();
                                                                    navigate(`/uom/${barcode.uom_id}`);
                                                                }
                                                            }}
                                                        />
                                                    </td>
                                                    <td>
                                                        <button type="button" className="delete-row-btn" onClick={() => removeBarcodeRow(index)}>
                                                            <Trash2 size={14} />
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                                <button type="button" className="add-row-btn" onClick={addBarcodeRow}>
                                    <Plus size={14} /> Add Barcode
                                </button>
                            </div>
                        </div>

                        {/* Section 5: Image */}
                        {/* Section 5: Image */}
                        <div className="item-section">
                            <div className="item-section-header">
                                <div className="item-section-icon"><ImageIcon size={14} /></div>
                                <div className="item-section-title">Image</div>
                            </div>
                            <div className="item-section-body">
                                <div className="item-field">
                                    {/* Image Preview with delete option */}
                                    {imagePreview ? (
                                        <div style={{ position: 'relative', display: 'inline-block' }}>
                                            <img src={imagePreview} alt="Preview" className="image-preview" style={{ maxWidth: '200px', maxHeight: '200px', objectFit: 'contain' }} />
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setImagePreview(null);
                                                    handleChange("image", "");
                                                    if (fileInputRef.current) fileInputRef.current.value = '';
                                                }}
                                                style={{
                                                    position: 'absolute',
                                                    top: '-10px',
                                                    right: '-10px',
                                                    width: '30px',
                                                    height: '30px',
                                                    borderRadius: '50%',
                                                    background: '#ef4444',
                                                    color: 'white',
                                                    border: 'none',
                                                    cursor: 'pointer',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    fontSize: '16px',
                                                    fontWeight: 'bold'
                                                }}
                                                onMouseEnter={(e) => e.currentTarget.style.background = '#dc2626'}
                                                onMouseLeave={(e) => e.currentTarget.style.background = '#ef4444'}
                                                title="Remove image"
                                            >
                                                ×
                                            </button>
                                        </div>
                                    ) : (
                                        <div
                                            className="image-upload"
                                            onClick={() => fileInputRef.current?.click()}
                                            style={{
                                                border: '2px dashed #e2e8f0',
                                                borderRadius: '10px',
                                                padding: '32px',
                                                textAlign: 'center',
                                                cursor: 'pointer',
                                                transition: 'all 0.2s'
                                            }}
                                        >
                                            <Upload size={32} color="#9ca3af" style={{ margin: '0 auto' }} />
                                            <div style={{ fontSize: '13px', color: '#9ca3af', marginTop: '12px' }}>
                                                Click to upload image
                                            </div>
                                            <div style={{ fontSize: '11px', color: '#cbd5e1', marginTop: '4px' }}>
                                                Supported formats: JPG, PNG, GIF (Max 5MB)
                                            </div>
                                        </div>
                                    )}

                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept="image/*"
                                        style={{ display: 'none' }}
                                        onChange={handleImageUpload}
                                    />

                                    {/* Replace button when image exists */}
                                    {imagePreview && (
                                        <div style={{ marginTop: '12px', display: 'flex', gap: '8px' }}>
                                            <button
                                                type="button"
                                                onClick={() => fileInputRef.current?.click()}
                                                style={{
                                                    padding: '8px 16px',
                                                    borderRadius: '8px',
                                                    fontSize: '13px',
                                                    fontWeight: 500,
                                                    background: '#f1f5f9',
                                                    border: '1px solid #e2e8f0',
                                                    color: '#475569',
                                                    cursor: 'pointer'
                                                }}
                                                onMouseEnter={(e) => { e.currentTarget.style.background = '#e2e8f0'; }}
                                                onMouseLeave={(e) => { e.currentTarget.style.background = '#f1f5f9'; }}
                                            >
                                                Change Image
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Section 6: Inventory Settings */}
                        <div className="item-section">
                            <div className="item-section-header">
                                <div className="item-section-icon"><Box size={14} /></div>
                                <div className="item-section-title">Inventory Settings</div>
                            </div>
                            <div className="item-section-body">
                                <div className="item-grid">
                                    <div className="item-field">
                                        <label className="item-checkbox">
                                            <input type="checkbox" checked={formData.has_batch_no} onChange={e => handleChange("has_batch_no", e.target.checked)} />
                                            <span>Has Batch Number</span>
                                        </label>
                                    </div>
                                    <div className="item-field">
                                        <label className="item-checkbox">
                                            <input type="checkbox" checked={formData.has_serial_no} onChange={e => handleChange("has_serial_no", e.target.checked)} />
                                            <span>Has Serial Number</span>
                                        </label>
                                    </div>
                                    <div className="item-field">
                                        <label className="item-checkbox">
                                            <input type="checkbox" checked={formData.has_expiry_date} onChange={e => handleChange("has_expiry_date", e.target.checked)} />
                                            <span>Has Expiry Date</span>
                                        </label>
                                    </div>
                                    <div className="item-field">
                                        <label className="item-label">Shelf Life (Days)</label>
                                        <input type="number" className="item-input" value={formData.shelf_life_in_days || ''}
                                            onChange={e => handleChange("shelf_life_in_days", e.target.value ? parseInt(e.target.value) : null)} />
                                    </div>
                                    <div className="item-field">
                                        <label className="item-label">End of Life</label>
                                        <input
                                            type="date"
                                            className="item-input"
                                            value={formData.end_of_life}
                                            onChange={e => handleChange("end_of_life", e.target.value)}
                                        />
                                    </div>
                                    <div className="item-field">
                                        <label className="item-label">Default Material Request Type</label>
                                        <select
                                            className="item-select"
                                            value={formData.default_material_request_type || 'Purchase'}
                                            onChange={e => handleChange("default_material_request_type", e.target.value)}
                                        >
                                            <option value="Purchase">Purchase</option>
                                            <option value="Material Transfer">Material Transfer</option>
                                            <option value="Material Issue">Material Issue</option>
                                            <option value="Manufacture">Manufacture</option>
                                            <option value="Customer Provided">Customer Provided</option>
                                        </select>
                                    </div>
                                    <div className="item-field">
                                        <label className="item-label">Valuation Method</label>
                                        <select className="item-select" value={formData.valuation_method} onChange={e => handleChange("valuation_method", e.target.value)}>
                                            <option value="FIFO">FIFO (First In, First Out)</option>
                                            <option value="Moving Average">Moving Average</option>
                                            <option value="LIFO">LIFO (Last In, First Out)</option>
                                        </select>
                                    </div>
                                    <div className="item-field">
                                        <label className="item-label">Warranty Period (Days)</label>
                                        <input
                                            type="number"
                                            className="item-input"
                                            value={formData.warranty_period || ''}
                                            onChange={e => handleChange("warranty_period", e.target.value ? parseInt(e.target.value) : null)}
                                            placeholder="Enter warranty period in days"
                                        />
                                    </div>
                                    <div className="item-field">
                                        <label className="item-label">Weight per Unit</label>
                                        <input
                                            type="number"
                                            className="item-input"
                                            value={formData.weight_per_unit === null || formData.weight_per_unit === 0 ? "" : formData.weight_per_unit}
                                            onChange={e => handleChange("weight_per_unit", e.target.value)}
                                            onBlur={() => handleNumberBlur("weight_per_unit")}
                                            placeholder="0"
                                        />
                                    </div>
                                    <div className="item-field">
                                        <SearchableSelect
                                            options={uoms}
                                            value={getUomName(formData.weight_uom_id)}
                                            onChange={(val) => handleChange("weight_uom_id", getUomId(val))}
                                            placeholder="Select weight UOM..."
                                            entityName="UOM"
                                            onCreateNew={() => {
                                                saveModalState();
                                                setPendingUomField('weight_uom');
                                                setShowCreateUomModal(true);
                                            }}
                                            onAdvancedSearch={() => {
                                                setPendingUomField('weight_uom');
                                                handleAdvancedSearch('uom', uoms);
                                            }}
                                            canNavigate={true}
                                            onNavigateToDetail={() => {
                                                if (formData.weight_uom_id) {
                                                    saveModalState();
                                                    navigate(`/uom/${formData.weight_uom_id}`);
                                                }
                                            }}
                                            label="Weight UOM"
                                        />
                                    </div>
                                    <div className="item-field">
                                        <label className="item-checkbox">
                                            <input type="checkbox" checked={formData.allow_negative_stock} onChange={e => handleChange("allow_negative_stock", e.target.checked)} />
                                            <span>Allow Negative Stock</span>
                                        </label>
                                    </div>

                                    <div className="item-field">
                                        <SearchableSelect
                                            options={warehouses}
                                            value={getWarehouseName(formData.default_warehouse)}
                                            onChange={(val) => handleChange("default_warehouse", getWarehouseId(val))}
                                            placeholder="Select default warehouse..."
                                            entityName="Warehouse"
                                            onCreateNew={() => {
                                                saveModalState();
                                                setPendingWarehouseField('default_warehouse');  // Simple string identifier
                                                setShowCreateWarehouseModal(true);
                                            }}
                                            onAdvancedSearch={() => handleAdvancedSearch('warehouse', warehouses)}
                                            canNavigate={true}
                                            onNavigateToDetail={() => {
                                                if (formData.default_warehouse) {
                                                    saveModalState();
                                                    navigate(`/warehouses/${formData.default_warehouse}`);
                                                }
                                            }}
                                            label="Default Warehouse"
                                        />
                                    </div>
                                    <div className="item-field">
                                        <label className="item-label">Reorder Level</label>
                                        <input
                                            type="number"
                                            className="item-input"
                                            value={formData.reorder_level === 0 ? "" : formData.reorder_level}
                                            onChange={e => handleChange("reorder_level", e.target.value)}
                                            onBlur={() => handleNumberBlur("reorder_level")}
                                            placeholder="0"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>



                        {/* Section: Purchase Information */}
                        <div className="item-section">
                            <div className="item-section-header">
                                <div className="item-section-icon"><Truck size={14} /></div>
                                <div className="item-section-title">Purchase Information</div>
                            </div>
                            <div className="item-section-body">
                                <div className="item-grid">
                                    {/* Default Purchase Unit of Measure - Add this */}
                                    <div className="item-field">
                                        <SearchableSelect
                                            options={uoms}
                                            value={getUomName(formData.purchase_uom_id) || ""}
                                            onChange={(val) => handleChange("purchase_uom_id", getUomId(val))}
                                            placeholder="Select purchase UOM..."
                                            entityName="UOM"
                                            onCreateNew={() => {
                                                saveModalState();
                                                setPendingUomField('purchase_uom');
                                                setShowCreateUomModal(true);
                                            }}
                                            onAdvancedSearch={() => {
                                                setPendingUomField('purchase_uom');
                                                handleAdvancedSearch('uom', uoms);
                                            }}
                                            canNavigate={true}
                                            onNavigateToDetail={() => {
                                                if (formData.purchase_uom_id) {
                                                    saveModalState();
                                                    navigate(`/uom/${formData.purchase_uom_id}`);
                                                }
                                            }}
                                            label="Default Purchase Unit of Measure"
                                        />
                                    </div>

                                    {/* Minimum Order Qty */}
                                    <div className="item-field">
                                        <label className="item-label">Minimum Order Qty</label>
                                        <input
                                            type="number"
                                            step="0.001"
                                            className="item-input"
                                            value={formData.min_order_qty === 0 ? "" : formData.min_order_qty}
                                            onChange={e => handleChange("min_order_qty", e.target.value)}
                                            onBlur={() => handleNumberBlur("min_order_qty")}
                                            placeholder="0.000"
                                        />
                                        <div className="helper-text" style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px' }}>
                                            Minimum quantity should be as per Stock UOM
                                        </div>
                                    </div>

                                    {/* Safety Stock */}
                                    <div className="item-field">
                                        <label className="item-label">Safety Stock</label>
                                        <input
                                            type="number"
                                            step="0.001"
                                            className="item-input"
                                            value={formData.safety_stock === 0 ? "" : formData.safety_stock}
                                            onChange={e => handleChange("safety_stock", e.target.value)}
                                            onBlur={() => handleNumberBlur("safety_stock")}
                                            placeholder="0"
                                        />
                                    </div>

                                    {/* Standard Buying Rate */}
                                    <div className="item-field">
                                        <label className="item-label">Standard Buying Rate</label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            className="item-input"
                                            value={formData.standard_buying_rate === 0 ? "" : formData.standard_buying_rate}
                                            onChange={e => handleChange("standard_buying_rate", e.target.value)}
                                            onBlur={() => handleNumberBlur("standard_buying_rate")}
                                            placeholder="0.00"
                                        />
                                    </div>



                                    {/* Lead Time in Days */}
                                    <div className="item-field">
                                        <label className="item-label">Lead Time (Days)</label>
                                        <input
                                            type="number"
                                            className="item-input"
                                            value={formData.lead_time_days === 0 ? "" : formData.lead_time_days}
                                            onChange={e => handleChange("lead_time_days", e.target.value)}
                                            onBlur={() => handleNumberBlur("lead_time_days")}
                                            placeholder="0"
                                        />
                                        <div className="helper-text" style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px' }}>
                                            Average time taken by the supplier to deliver
                                        </div>
                                    </div>

                                    {/* Allow Purchase Checkbox */}
                                    <div className="item-field">
                                        <label className="item-checkbox">
                                            <input
                                                type="checkbox"
                                                checked={formData.is_purchase_item !== false}
                                                onChange={e => handleChange("is_purchase_item", e.target.checked)}
                                            />
                                            <span>Allow Purchase</span>
                                        </label>
                                        <div className="helper-text" style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px' }}>
                                            Determines whether this item can be selected in purchasing transactions
                                        </div>
                                    </div>

                                    {/* Is Customer Provided Item */}
                                    <div className="item-field">
                                        <label className="item-checkbox">
                                            <input
                                                type="checkbox"
                                                checked={formData.is_customer_provided_item || false}
                                                onChange={e => handleChange("is_customer_provided_item", e.target.checked)}
                                            />
                                            <span>Is Customer Provided Item</span>
                                        </label>
                                        <div className="helper-text" style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px' }}>
                                            Identifies if the item is supplied directly by a customer
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Section: Accounting Settings */}
                        <div className="item-section">
                            <div className="item-section-header">
                                <div className="item-section-icon"><DollarSign size={14} /></div>
                                <div className="item-section-title">Accounting Settings</div>
                            </div>
                            <div className="item-section-body">
                                {/* Deferred Accounting Sub-section */}
                                <div style={{ marginBottom: '24px' }}>
                                    <div style={{
                                        fontSize: '13px',
                                        fontWeight: 600,
                                        color: '#1c1b2e',
                                        marginBottom: '16px',
                                        paddingBottom: '8px',
                                        borderBottom: '1px solid #e2e8f0'
                                    }}>
                                        Deferred Accounting
                                    </div>
                                    <div className="item-grid">
                                        <div className="item-field">
                                            <label className="item-checkbox">
                                                <input
                                                    type="checkbox"
                                                    checked={formData.enable_deferred_expense || false}
                                                    onChange={e => handleChange("enable_deferred_expense", e.target.checked)}
                                                />
                                                <span>Enable Deferred Expense</span>
                                            </label>
                                        </div>
                                        <div className="item-field">
                                            <label className="item-checkbox">
                                                <input
                                                    type="checkbox"
                                                    checked={formData.enable_deferred_revenue || false}
                                                    onChange={e => handleChange("enable_deferred_revenue", e.target.checked)}
                                                />
                                                <span>Enable Deferred Revenue</span>
                                            </label>
                                        </div>
                                    </div>
                                </div>

                                {/* Item Defaults Sub-section */}
                                <div>
                                    <div style={{
                                        fontSize: '13px',
                                        fontWeight: 600,
                                        color: '#1c1b2e',
                                        marginBottom: '16px',
                                        paddingBottom: '8px',
                                        borderBottom: '1px solid #e2e8f0'
                                    }}>
                                        Item Defaults
                                    </div>
                                    <div style={{ overflow: 'visible' }}>
                                        <div className="uom-table-container" style={{ overflow: 'visible' }}>
                                            <div style={{ overflowX: 'auto', overflowY: 'visible' }}>
                                                <table className="uom-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                                                    <thead>
                                                        <tr>
                                                            <th style={{ width: '35%' }}>Company <span style={{ color: '#ef4444' }}>*</span></th>
                                                            <th style={{ width: '30%' }}>Default Warehouse</th>
                                                            <th style={{ width: '30%' }}>Default Price List</th>
                                                            <th style={{ width: '5%' }}></th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {(formData.item_defaults || []).map((defaultItem, index) => (
                                                            <tr key={index}>
                                                                <td>
                                                                    <div style={{ position: 'relative', width: '100%' }}>
                                                                        <SearchableSelect
                                                                            options={companies}
                                                                            value={getCompanyName(defaultItem.company_id)}
                                                                            onChange={(val) => handleItemDefaultChange(index, "company_id", getCompanyId(val))}
                                                                            placeholder="Select company..."
                                                                            entityName="Company"
                                                                            onCreateNew={() => {
                                                                                saveModalState();
                                                                                setEditingCompanyIndex(index);
                                                                                setShowCreateCompanyModal(true);
                                                                            }}
                                                                            onAdvancedSearch={() => {
                                                                                setEditingCompanyIndex(index);
                                                                                handleAdvancedSearch('company', companies);
                                                                            }}
                                                                            canNavigate={true}
                                                                            onNavigateToDetail={() => {
                                                                                if (defaultItem.company_id) {
                                                                                    saveModalState();
                                                                                    navigate(`/companies/${defaultItem.company_id}`);
                                                                                }
                                                                            }}
                                                                            label=""
                                                                            required={true}
                                                                        />
                                                                    </div>
                                                                </td>
                                                                <td>
                                                                    <div style={{ position: 'relative', width: '100%' }}>
                                                                        <SearchableSelect
                                                                            options={warehouses}
                                                                            value={getWarehouseName(defaultItem.default_warehouse)}
                                                                            onChange={(val) => handleItemDefaultChange(index, "default_warehouse", getWarehouseId(val))}
                                                                            placeholder="Select default warehouse..."
                                                                            entityName="Warehouse"
                                                                            onCreateNew={() => {
                                                                                saveModalState();
                                                                                setPendingWarehouseField(`item_default_${index}`);  // Keep this with index
                                                                                setShowCreateWarehouseModal(true);
                                                                            }}
                                                                            onAdvancedSearch={() => {
                                                                                setPendingWarehouseField(`item_default_${index}`);
                                                                                handleAdvancedSearch('warehouse', warehouses);
                                                                            }}
                                                                            canNavigate={true}
                                                                            onNavigateToDetail={() => {
                                                                                if (defaultItem.default_warehouse) {
                                                                                    saveModalState();
                                                                                    navigate(`/warehouses/${defaultItem.default_warehouse}`);
                                                                                }
                                                                            }}
                                                                            label=""
                                                                        />
                                                                    </div>
                                                                </td>
                                                                <td>
                                                                    <div style={{ position: 'relative', width: '100%' }}>
                                                                        <SearchableSelect
                                                                            options={priceLists}
                                                                            value={defaultItem.default_price_list}
                                                                            onChange={(val) => handleItemDefaultChange(index, "default_price_list", val)}
                                                                            placeholder="Select price list..."
                                                                            entityName="Price List"
                                                                            onCreateNew={() => {
                                                                                saveModalState();
                                                                                setEditingPriceListIndex(index);
                                                                                setShowCreatePriceListModal(true);
                                                                            }}
                                                                            onAdvancedSearch={() => {
                                                                                setEditingPriceListIndex(index);
                                                                                handleAdvancedSearch('price_list', priceLists);
                                                                            }}
                                                                            canNavigate={true}
                                                                            onNavigateToDetail={() => {
                                                                                if (defaultItem.default_price_list) {
                                                                                    const found = priceListsData.find(pl => pl.price_list_name === defaultItem.default_price_list);
                                                                                    if (found?.id) {
                                                                                        saveModalState();
                                                                                        navigate(`/price-lists/${found.id}`);
                                                                                    }
                                                                                }
                                                                            }}
                                                                            label=""
                                                                        />
                                                                    </div>
                                                                </td>
                                                                <td>
                                                                    <button type="button" className="delete-row-btn" onClick={() => removeItemDefaultRow(index)}>
                                                                        <Trash2 size={14} />
                                                                    </button>
                                                                </td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>
                                        </div>
                                        <button type="button" className="add-row-btn" onClick={addItemDefaultRow}>
                                            <Plus size={14} /> Add Row
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="item-footer">
                        <button className="item-btn item-btn-secondary" onClick={onClose}>Cancel</button>
                        <button className="item-btn item-btn-primary" onClick={handleSubmit} disabled={loading || !formData.item_code || !formData.item_group_id || !formData.stock_uom_id}>
                            {loading ? <><div className="item-spinner"></div> Saving...</> : <><CheckCircle2 size={16} /> {isEditing ? "Update Item" : "Create Item"}</>}
                        </button>
                    </div>
                </div>
            </div>

            {/* Create Item Group Modal */}
            {showCreateItemGroupModal && (
                <ItemGroupCreate
                    isOpen={showCreateItemGroupModal}
                    onClose={() => setShowCreateItemGroupModal(false)}
                    onSuccess={async (newGroup) => {
                        await refreshItemGroups();
                        if (newGroup?.name) {
                            handleChange("item_group_id", newGroup.id);
                        }
                        setShowCreateItemGroupModal(false);
                    }}
                />
            )}



            {showCreateUomModal && (
                <UOMModal
                    isOpen={showCreateUomModal}
                    onClose={() => {
                        setShowCreateUomModal(false);
                        setPendingUomField(null);
                    }}
                    onSuccess={async (newUom) => {
                        console.log("UOM created:", newUom);

                        // Fetch fresh data and wait
                        const freshData = await refreshUOMs();

                        if (!freshData || freshData.length === 0) {
                            console.error("Failed to fetch fresh UOM data");
                            setShowCreateUomModal(false);
                            return;
                        }

                        // Find the newly created UOM
                        const targetName = typeof newUom === "string" ? newUom : newUom?.uom_name;
                        const foundUom = freshData.find(u => u.uom_name === targetName);

                        if (!foundUom && targetName) {
                            // Try to find by name match
                            const matchedUom = freshData.find(u =>
                                u.uom_name.toLowerCase() === targetName.toLowerCase()
                            );
                            if (matchedUom) {
                                foundUom = matchedUom;
                            }
                        }

                        const newUomId = foundUom ? foundUom.id : (newUom?.id || null);

                        console.log("Setting UOM ID:", newUomId, "for field:", pendingUomField);

                        // Update the appropriate field
                        if (pendingUomField === 'stock_uom') {
                            handleChange("stock_uom_id", newUomId);
                        } else if (pendingUomField === 'weight_uom') {
                            handleChange("weight_uom_id", newUomId);
                        } else if (pendingUomField === 'purchase_uom') {
                            handleChange("purchase_uom_id", newUomId);
                        } else if (pendingUomField && pendingUomField.startsWith('uom_conversion_')) {
                            const index = parseInt(pendingUomField.split('_')[2]);
                            if (!isNaN(index)) {
                                handleUomChange(index, "uom_id", newUomId);
                            }
                        } else if (pendingUomField && pendingUomField.startsWith('barcode_uom_')) {
                            const index = parseInt(pendingUomField.split('_')[2]);
                            if (!isNaN(index)) {
                                handleBarcodeChange(index, "uom_id", newUomId);
                            }
                        }

                        setPendingUomField(null);
                        setShowCreateUomModal(false);
                    }}
                />
            )}

            {/* Create Warehouse Modal */}
            {showCreateWarehouseModal && (
                <WarehouseModal
                    isOpen={showCreateWarehouseModal}
                    onClose={() => {
                        setShowCreateWarehouseModal(false);
                        setPendingWarehouseField(null);
                    }}
                    onSuccess={async (newWarehouse) => {
                        await refreshWarehouses();
                        if (newWarehouse?.warehouse_name && pendingWarehouseField) {
                            const newWarehouseId = getWarehouseId(newWarehouse.warehouse_name);

                            // Handle default warehouse (single field)
                            if (pendingWarehouseField === 'default_warehouse') {
                                handleChange("default_warehouse", newWarehouseId);
                            }
                            // Handle warehouse in item defaults table (with index)
                            else if (pendingWarehouseField && pendingWarehouseField.startsWith('item_default_')) {
                                const index = parseInt(pendingWarehouseField.split('_')[2]);
                                if (!isNaN(index)) {
                                    handleItemDefaultChange(index, "default_warehouse", newWarehouseId);
                                }
                            }
                            setPendingWarehouseField(null);
                        }
                        setShowCreateWarehouseModal(false);
                    }}
                />
            )}

            {/* Create Account Modal */}
            {showCreateAccountModal && (
                <AccountModal
                    isOpen={showCreateAccountModal}
                    onClose={() => setShowCreateAccountModal(false)}
                    onSuccess={async (newAccount) => {
                        await refreshAccounts();
                        setShowCreateAccountModal(false);
                    }}
                />
            )}

            {/* Create Supplier Modal */}
            {showCreateSupplierModal && (
                <SupplierModal
                    isOpen={showCreateSupplierModal}
                    onClose={() => setShowCreateSupplierModal(false)}
                    onSuccess={async (newSupplier) => {
                        await refreshSuppliers();
                        if (newSupplier?.supplier_name) {
                            handleChange("supplier", newSupplier.id);
                        }
                        setShowCreateSupplierModal(false);
                    }}
                />
            )}


            {/* Advanced Search Modal */}
            {activeAdvSearch && (
                <AdvancedSearchModal
                    title={activeAdvSearch.replace(/_/g, " ")}
                    options={advSearchOptions}
                    onSelect={(val) => {
                        if (activeAdvSearch === 'item_group') {
                            handleChange("item_group_id", getGroupId(val));
                        } else if (activeAdvSearch === 'warehouse') {
                            // Handle default warehouse (single field)
                            if (pendingWarehouseField === 'default_warehouse') {
                                handleChange("default_warehouse", getWarehouseId(val));
                            }
                            // Handle warehouse in item defaults table (with index)
                            else if (pendingWarehouseField && pendingWarehouseField.startsWith('item_default_')) {
                                const index = parseInt(pendingWarehouseField.split('_')[2]);
                                if (!isNaN(index)) {
                                    handleItemDefaultChange(index, "default_warehouse", getWarehouseId(val));
                                }
                            }
                            setPendingWarehouseField(null);
                        } else if (activeAdvSearch === 'supplier') {
                            handleChange("supplier", getSupplierId(val));
                        } else if (activeAdvSearch === 'company') {
                            if (pendingCompanyField && pendingCompanyField.startsWith('item_default_')) {
                                const index = parseInt(pendingCompanyField.split('_')[2]);
                                if (!isNaN(index)) {
                                    handleItemDefaultChange(index, "company_id", getCompanyId(val));
                                }
                            }
                            setPendingCompanyField(null);
                        } else if (activeAdvSearch === 'price_list') {
                            if (pendingPriceListField && pendingPriceListField.startsWith('item_default_')) {
                                const index = parseInt(pendingPriceListField.split('_')[2]);
                                if (!isNaN(index)) {
                                    handleItemDefaultChange(index, "default_price_list", val);
                                }
                            }
                            setPendingPriceListField(null);
                        } else if (activeAdvSearch === 'uom') {
                            if (pendingUomField && pendingUomField.startsWith('uom_conversion_')) {
                                const index = parseInt(pendingUomField.split('_')[2]);
                                if (!isNaN(index)) {
                                    handleUomChange(index, "uom_id", getUomId(val));
                                }
                            } else if (pendingUomField && pendingUomField.startsWith('barcode_uom_')) {
                                const index = parseInt(pendingUomField.split('_')[2]);
                                if (!isNaN(index)) {
                                    handleBarcodeChange(index, "uom_id", getUomId(val));
                                }
                            } else if (pendingUomField === 'stock_uom') {
                                handleChange("stock_uom_id", getUomId(val));
                            } else if (pendingUomField === 'weight_uom') {
                                handleChange("weight_uom_id", getUomId(val));
                            } else if (pendingUomField === 'purchase_uom') {
                                handleChange("purchase_uom_id", getUomId(val));
                            }
                            setPendingUomField(null);
                        }
                        setActiveAdvSearch(null);
                    }}
                    onClose={() => setActiveAdvSearch(null)}
                />
            )}
            {/* Create Company Modal */}
            {showCreateCompanyModal && (
                <CompanyCreateModal
                    isOpen={showCreateCompanyModal}
                    onClose={() => setShowCreateCompanyModal(false)}
                    onSuccess={async (newCompany) => {
                        await refreshCompanies();
                        if (newCompany?.company_name && editingCompanyIndex !== null) {
                            const found = companiesData.find(c => c.company_name === newCompany.company_name);
                            if (found) {
                                handleItemDefaultChange(editingCompanyIndex, "company_id", found.id);
                                setEditingCompanyIndex(null);
                            }
                        }
                        setShowCreateCompanyModal(false);
                    }}
                    isEditing={false}
                />
            )}

            {/* Create Price List Modal */}
            {showCreatePriceListModal && (
                <PriceListModal
                    isOpen={showCreatePriceListModal}
                    onClose={() => setShowCreatePriceListModal(false)}
                    onSubmit={async (newPriceList) => {
                        await refreshPriceLists();
                        if (newPriceList?.price_list_name && editingPriceListIndex !== null) {
                            handleItemDefaultChange(editingPriceListIndex, "default_price_list", newPriceList.price_list_name);
                            setEditingPriceListIndex(null);
                        }
                        setShowCreatePriceListModal(false);
                    }}
                    initialData={null}
                    isEditing={false}
                />
            )}
        </>
    );
}