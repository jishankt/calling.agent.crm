import React, { useState, useEffect, useRef } from "react";
import {
    Trash2,
    ChevronDown,
    ChevronUp,
    Copy,
    Keyboard,
    Link as LinkIcon,
    Image as ImageIcon,
    List,
    ListOrdered,
    AlignLeft,
    AlignCenter,
    AlignRight,
    Plus,
} from "lucide-react";
import ItemModal from "../item/ItemModal";
import WarehouseModal from "../warehouse/WarehouseModal";
import { API_BASE_URL } from "../../config";

export default function BOMCustomizeRowModal({
    isOpen,
    onClose,
    rowData,
    rowIndex = 0,
    totalRows = 1,
    onSave,
    onAction,
    onNavigate,
    itemsList = [],
    uomsList = [],
    warehouses = [],
    companies = [],
    currency = (typeof window !== "undefined" && localStorage.getItem("company_currency")) || "INR",
    isReadOnly = false,
    rowType = "raw_material", // "raw_material" | "operation" | "scrap_item"
    onItemCreated,
    onWarehouseCreated,
}) {
    if (!isOpen || !rowData) return null;

    const isOperation =
        rowType === "operation" ||
        (rowData && rowData.operation !== undefined && rowData.item_code === undefined);
    const isScrapItem = rowType === "scrap_item";

    const [form, setForm] = useState({ ...rowData });
    const [descriptionOpen, setDescriptionOpen] = useState(false);
    const [showMoveDropdown, setShowMoveDropdown] = useState(false);
    const [showItemModal, setShowItemModal] = useState(false);
    const [showWarehouseModal, setShowWarehouseModal] = useState(false);

    // Internal lists with live fetching support
    const [internalItems, setInternalItems] = useState(itemsList || []);
    const [internalWarehouses, setInternalWarehouses] = useState(warehouses || []);
    const [internalCompanies, setInternalCompanies] = useState(companies || []);

    // Scrap item dropdown state
    const [itemDropdownOpen, setItemDropdownOpen] = useState(false);
    const [itemSearch, setItemSearch] = useState("");
    const itemDropdownRef = useRef(null);

    // Raw material item dropdown state
    const [rawItemDropdownOpen, setRawItemDropdownOpen] = useState(false);
    const [rawItemSearch, setRawItemSearch] = useState("");
    const rawItemDropdownRef = useRef(null);

    // Raw material warehouse dropdown state
    const [warehouseDropdownOpen, setWarehouseDropdownOpen] = useState(false);
    const [warehouseSearch, setWarehouseSearch] = useState("");
    const warehouseDropdownRef = useRef(null);

    const fileInputRef = useRef(null);

    // Sync or fetch items
    useEffect(() => {
        if (itemsList && itemsList.length > 0) {
            setInternalItems(itemsList);
        } else {
            const token = localStorage.getItem("token");
            fetch(`${API_BASE_URL}/items?limit=500`, {
                headers: token ? { Authorization: `Bearer ${token}` } : {},
            })
                .then((res) => (res.ok ? res.json() : []))
                .then((data) => {
                    if (Array.isArray(data)) setInternalItems(data);
                    else if (data?.items) setInternalItems(data.items);
                })
                .catch(() => {});
        }
    }, [itemsList]);

    // Sync or fetch warehouses
    useEffect(() => {
        if (warehouses && warehouses.length > 0) {
            setInternalWarehouses(warehouses);
        } else {
            const token = localStorage.getItem("token");
            fetch(`${API_BASE_URL}/warehouses?limit=500`, {
                headers: token ? { Authorization: `Bearer ${token}` } : {},
            })
                .then((res) => (res.ok ? res.json() : []))
                .then((data) => {
                    if (Array.isArray(data)) setInternalWarehouses(data);
                })
                .catch(() => {});
        }
    }, [warehouses]);

    // Sync or fetch companies
    useEffect(() => {
        if (companies && companies.length > 0) {
            setInternalCompanies(companies);
        } else {
            const token = localStorage.getItem("token");
            fetch(`${API_BASE_URL}/companies`, {
                headers: token ? { Authorization: `Bearer ${token}` } : {},
            })
                .then((res) => (res.ok ? res.json() : []))
                .then((data) => {
                    const list = Array.isArray(data) ? data : data.companies || [];
                    setInternalCompanies(list);
                })
                .catch(() => {});
        }
    }, [companies]);

    const getCompanyName = (companyIdOrName) => {
        if (!companyIdOrName) return "";
        const found = (internalCompanies || []).find(
            (c) =>
                String(c.id) === String(companyIdOrName) ||
                String(c.name) === String(companyIdOrName) ||
                String(c.company_name) === String(companyIdOrName)
        );
        if (found) return found.company_name || found.name || "";
        if (String(companyIdOrName).includes("-") && companyIdOrName.length > 25) {
            return "";
        }
        return companyIdOrName;
    };

    useEffect(() => {
        if (!rowData) return;
        if (isScrapItem) {
            setForm({
                ...rowData,
                item_code: rowData.item_code || "",
                item_name: rowData.item_name || "",
                quantity: rowData.quantity !== undefined ? rowData.quantity : 1,
                uom: rowData.uom || rowData.stock_uom || "Nos",
                stock_uom: rowData.stock_uom || rowData.uom || "Nos",
                rate: rowData.rate !== undefined ? rowData.rate : 0,
                amount: rowData.amount !== undefined ? rowData.amount : 0,
            });
        } else if (isOperation) {
            setForm({
                ...rowData,
                operation: rowData.operation || "",
                workstation_type: rowData.workstation_type || "",
                workstation: rowData.workstation || "",
                operation_time: rowData.operation_time !== undefined ? rowData.operation_time : 0.0,
                fixed_time: Boolean(rowData.fixed_time),
                hour_rate: rowData.hour_rate !== undefined ? rowData.hour_rate : 0.0,
                operating_cost: rowData.operating_cost !== undefined ? rowData.operating_cost : 0.0,
                batch_size: rowData.batch_size !== undefined ? rowData.batch_size : 1.0,
                set_cost_based_on_bom_qty: Boolean(rowData.set_cost_based_on_bom_qty),
                description: rowData.description || "",
                image: rowData.image || "",
            });
        } else {
            const matchedItem = (internalItems.length ? internalItems : itemsList).find(
                (i) => (i.item_code || i.name || i.id) === rowData.item_code
            );
            const resolvedStockUom =
                rowData.stock_uom ||
                matchedItem?.stock_uom_name ||
                matchedItem?.stock_uom_id ||
                matchedItem?.stock_uom ||
                "";

            setForm({
                ...rowData,
                quantity: rowData.quantity !== undefined ? rowData.quantity : 1,
                uom: rowData.uom || resolvedStockUom || "",
                stock_uom: resolvedStockUom,
                conversion_factor: rowData.conversion_factor ?? rowData.uom_conversion_factor ?? 1,
                rate: rowData.rate !== undefined ? rowData.rate : 0,
                amount: rowData.amount !== undefined ? rowData.amount : 0,
                do_not_explode: Boolean(rowData.do_not_explode),
                bom_no: rowData.bom_no || "",
                source_warehouse: rowData.source_warehouse || rowData.warehouse || "",
                allow_alternative_item: Boolean(rowData.allow_alternative_item),
                is_stock_item: rowData.is_stock_item !== undefined ? Boolean(rowData.is_stock_item) : true,
                has_variants: Boolean(rowData.has_variants),
                include_item_in_manufacturing: rowData.include_item_in_manufacturing !== undefined ? Boolean(rowData.include_item_in_manufacturing) : true,
                sourced_by_supplier: Boolean(rowData.sourced_by_supplier),
                description: rowData.description || "",
            });
        }
    }, [rowData, isOperation, isScrapItem]);

    // Click outside handler for dropdowns
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (itemDropdownRef.current && !itemDropdownRef.current.contains(e.target)) {
                setItemDropdownOpen(false);
            }
            if (rawItemDropdownRef.current && !rawItemDropdownRef.current.contains(e.target)) {
                setRawItemDropdownOpen(false);
            }
            if (warehouseDropdownRef.current && !warehouseDropdownRef.current.contains(e.target)) {
                setWarehouseDropdownOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Keyboard shortcuts (Ctrl+Up, Ctrl+Down, ESC)
    useEffect(() => {
        if (!isOpen) return;
        const handleKeyDown = (e) => {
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
    }, [isOpen, rowIndex, totalRows, onNavigate, onClose]);

    const updateField = (field, value) => {
        setForm((prev) => {
            const next = { ...prev, [field]: value };
            if (isScrapItem) {
                if (field === "quantity" || field === "rate") {
                    const qty = parseFloat(field === "quantity" ? value : prev.quantity) || 0;
                    const rate = parseFloat(field === "rate" ? value : prev.rate) || 0;
                    next.amount = Math.round(qty * rate * 10000) / 10000;
                }
            } else if (!isOperation) {
                if (field === "quantity" || field === "rate") {
                    const qty = parseFloat(field === "quantity" ? value : prev.quantity) || 0;
                    const rate = parseFloat(field === "rate" ? value : prev.rate) || 0;
                    next.amount = Math.round(qty * rate * 10000) / 10000;
                }
            } else {
                if (field === "operation_time" || field === "hour_rate" || field === "batch_size") {
                    const time = field === "operation_time" ? parseFloat(value) || 0 : parseFloat(prev.operation_time) || 0;
                    const rate = field === "hour_rate" ? parseFloat(value) || 0 : parseFloat(prev.hour_rate) || 0;
                    const batch = field === "batch_size" ? parseFloat(value) || 1 : parseFloat(prev.batch_size) || 1;
                    if (rate > 0) {
                        const validBatch = batch > 0 ? batch : 1;
                        next.operating_cost = Math.round(((time / 60.0) * rate / validBatch) * 10000) / 10000;
                    }
                }
            }
            if (onSave) {
                onSave(next, rowIndex);
            }
            return next;
        });
    };

    const handleItemSelectForScrap = (itemCode) => {
        const itemObj = (internalItems.length ? internalItems : itemsList).find(
            (i) => (i.item_code || i.name || i.id) === itemCode
        );
        const stockUom = itemObj?.stock_uom_name || itemObj?.stock_uom_id || itemObj?.stock_uom || "Nos";
        const valRate = parseFloat(itemObj?.valuation_rate || itemObj?.standard_rate || 0.0);
        const currentRate = parseFloat(form.rate) || 0;
        const newRate = valRate > 0 && currentRate === 0 ? valRate : currentRate;
        const qty = parseFloat(form.quantity || 1.0);
        const next = {
            ...form,
            item_code: itemCode,
            item_name: itemObj?.item_name || itemObj?.name || itemCode,
            uom: stockUom,
            stock_uom: stockUom,
            rate: newRate,
            amount: Math.round(qty * newRate * 10000) / 10000,
        };
        setForm(next);
        setItemDropdownOpen(false);
        if (onSave) onSave(next, rowIndex);
    };

    const handleSelectRawItem = (itemCode) => {
        const itemObj = (internalItems.length ? internalItems : itemsList).find(
            (i) => (i.item_code || i.name || i.id) === itemCode
        );
        if (itemObj) {
            const stockUom = itemObj.stock_uom_name || itemObj.stock_uom_id || itemObj.stock_uom || "";
            const rate = parseFloat(itemObj.valuation_rate || itemObj.standard_rate || 0.0);
            const qty = parseFloat(form.quantity !== undefined && form.quantity !== null && form.quantity !== "" ? form.quantity : 1.0);
            const currentRate = parseFloat(form.rate) || 0;
            const newRate = rate > 0 && currentRate === 0 ? rate : (currentRate > 0 ? currentRate : rate);
            const next = {
                ...form,
                item_code: itemCode,
                item_name: itemObj.item_name || itemObj.name || itemCode,
                description: itemObj.description || form.description || "",
                uom: stockUom || form.uom || "",
                stock_uom: stockUom,
                conversion_factor: 1,
                rate: newRate,
                amount: Math.round(qty * newRate * 10000) / 10000,
                source_warehouse: form.source_warehouse || itemObj.default_warehouse || "",
                is_stock_item: itemObj.is_stock_item !== undefined ? Boolean(itemObj.is_stock_item) : true,
                has_variants: Boolean(itemObj.has_variants),
                image: itemObj.image || itemObj.item_image || form.image || "",
            };
            setForm(next);
            setRawItemDropdownOpen(false);
            if (onSave) onSave(next, rowIndex);
        } else {
            updateField("item_code", itemCode);
            setRawItemDropdownOpen(false);
        }
    };

    const handleNewItemCreated = (newItem) => {
        setShowItemModal(false);
        if (newItem) {
            setInternalItems((prev) => [newItem, ...prev]);
            if (onItemCreated) {
                onItemCreated(newItem);
            }
            const code = newItem?.item_code || newItem?.name || "";
            if (code) {
                if (isScrapItem) {
                    handleItemSelectForScrap(code);
                } else {
                    handleSelectRawItem(code);
                }
            }
        }
    };

    const handleSelectWarehouse = (whName) => {
        updateField("source_warehouse", whName);
        setWarehouseDropdownOpen(false);
    };

    const handleNewWarehouseCreated = (newWh) => {
        setShowWarehouseModal(false);
        if (newWh) {
            setInternalWarehouses((prev) => [newWh, ...prev]);
            if (onWarehouseCreated) {
                onWarehouseCreated(newWh);
            }
            const whName = newWh?.warehouse_name || newWh?.name || "";
            if (whName) {
                updateField("source_warehouse", whName);
            }
        }
    };

    const handleItemChange = (itemCode) => {
        handleSelectRawItem(itemCode);
    };

    const handleItemNameChange = (nameVal) => {
        const itemObj = (internalItems.length ? internalItems : itemsList).find(
            (i) => (i.item_name || i.name || i.item_code) === nameVal
        );
        if (itemObj) {
            handleSelectRawItem(itemObj.item_code || itemObj.name || itemObj.id);
        } else {
            updateField("item_name", nameVal);
        }
    };

    return (
        <div className="cr-modal-overlay" onClick={onClose}>
            <div className="cr-modal-content fade-in" onClick={(e) => e.stopPropagation()}>
                {/* Modal Header */}
                <div className="cr-header">
                    <div className="cr-header-left">
                        <h2 className="cr-title">Editing Row #{rowIndex + 1}</h2>
                    </div>
                    <div className="cr-header-right">
                        {!isReadOnly && (
                            <div className="cr-action-buttons">
                                <button
                                    type="button"
                                    className="cr-btn-icon cr-btn-danger"
                                    onClick={() => onAction && onAction("delete", rowIndex)}
                                    title="Delete Row"
                                >
                                    <Trash2 size={14} />
                                </button>
                                <button
                                    type="button"
                                    className="cr-btn"
                                    onClick={() => onAction && onAction("insertBelow", rowIndex)}
                                >
                                    Insert Below
                                </button>
                                <button
                                    type="button"
                                    className="cr-btn"
                                    onClick={() => onAction && onAction("insertAbove", rowIndex)}
                                >
                                    Insert Above
                                </button>
                                <button
                                    type="button"
                                    className="cr-btn"
                                    onClick={() => onAction && onAction("duplicate", rowIndex)}
                                >
                                    <Copy size={12} style={{ marginRight: 4 }} />
                                    Duplicate
                                </button>
                                <div style={{ position: "relative" }}>
                                    <button
                                        type="button"
                                        className="cr-btn"
                                        onClick={() => setShowMoveDropdown(!showMoveDropdown)}
                                    >
                                        Move <ChevronDown size={13} style={{ marginLeft: 3 }} />
                                    </button>
                                    {showMoveDropdown && (
                                        <div className="cr-more-dropdown fade-in">
                                            <button
                                                type="button"
                                                className="cr-more-item"
                                                disabled={rowIndex === 0}
                                                onClick={() => {
                                                    setShowMoveDropdown(false);
                                                    if (onAction) onAction("moveUp", rowIndex);
                                                    else if (onNavigate && rowIndex > 0) onNavigate(rowIndex - 1);
                                                }}
                                            >
                                                Move Up
                                            </button>
                                            <button
                                                type="button"
                                                className="cr-more-item"
                                                disabled={rowIndex >= totalRows - 1}
                                                onClick={() => {
                                                    setShowMoveDropdown(false);
                                                    if (onAction) onAction("moveDown", rowIndex);
                                                    else if (onNavigate && rowIndex < totalRows - 1) onNavigate(rowIndex + 1);
                                                }}
                                            >
                                                Move Down
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                        <button
                            type="button"
                            className="cr-btn-close"
                            onClick={onClose}
                            title="Close"
                        >
                            <ChevronDown size={18} />
                        </button>
                    </div>
                </div>

                {/* Modal Body */}
                <div className="cr-body">
                    {isOperation ? (
                        <>
                            {/* Top section — two-column layout */}
                            <div className="cr-grid" style={{ marginBottom: "20px" }}>
                                {/* Left Column: Operation * */}
                                <div className="cr-fg">
                                    <label className="cr-label">
                                        Operation <span className="cr-star">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        className="cr-input"
                                        value={form.operation || ""}
                                        onChange={(e) => updateField("operation", e.target.value)}
                                        disabled={isReadOnly}
                                        placeholder=""
                                    />
                                </div>

                                {/* Right Column: Workstation Type, Workstation, Operation Time *, Fixed Time */}
                                <div className="cr-col">
                                    <div className="cr-fg">
                                        <label className="cr-label">Workstation Type</label>
                                        <input
                                            type="text"
                                            className="cr-input"
                                            value={form.workstation_type || ""}
                                            onChange={(e) => updateField("workstation_type", e.target.value)}
                                            disabled={isReadOnly}
                                            placeholder=""
                                        />
                                    </div>

                                    <div className="cr-fg">
                                        <label className="cr-label">Workstation</label>
                                        <input
                                            type="text"
                                            className="cr-input"
                                            value={form.workstation || ""}
                                            onChange={(e) => updateField("workstation", e.target.value)}
                                            disabled={isReadOnly}
                                            placeholder=""
                                        />
                                    </div>

                                    <div className="cr-fg">
                                        <label className="cr-label">
                                            Operation Time <span className="cr-star">*</span>
                                        </label>
                                        <input
                                            type="number"
                                            step="any"
                                            className="cr-input"
                                            value={form.operation_time !== undefined ? form.operation_time : ""}
                                            onChange={(e) => updateField("operation_time", e.target.value)}
                                            disabled={isReadOnly}
                                            placeholder="0.000"
                                        />
                                        <span style={{ fontSize: "12px", color: "#64748b", marginTop: "2px" }}>
                                            In minutes
                                        </span>
                                    </div>

                                    <div>
                                        <label className="cr-checkbox-label">
                                            <input
                                                type="checkbox"
                                                className="cr-checkbox"
                                                checked={Boolean(form.fixed_time)}
                                                onChange={(e) => updateField("fixed_time", e.target.checked)}
                                                disabled={isReadOnly}
                                            />
                                            <span>Fixed Time</span>
                                        </label>
                                        <div style={{ fontSize: "12px", color: "#64748b", marginLeft: "24px", marginTop: "2px" }}>
                                            Operation time does not depend on quantity to produce
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Section: Costing */}
                            <div className="cr-section-divider" />
                            <div className="cr-section-title">Costing</div>
                            <div className="cr-grid-3">
                                {/* Col 1: Hour Rate */}
                                <div className="cr-fg">
                                    <label className="cr-label">Hour Rate</label>
                                    <input
                                        type="number"
                                        step="any"
                                        className="cr-input"
                                        value={form.hour_rate !== undefined ? form.hour_rate : ""}
                                        onChange={(e) => updateField("hour_rate", e.target.value)}
                                        disabled={isReadOnly}
                                        placeholder=""
                                    />
                                </div>

                                {/* Col 2: Operating Cost & Operating Cost (Company Currency) */}
                                <div className="cr-col">
                                    <div className="cr-fg">
                                        <label className="cr-label">Operating Cost</label>
                                        <input
                                            type="text"
                                            className="cr-input"
                                            value={`${currency} ${(parseFloat(form.operating_cost) || 0).toFixed(2)}`}
                                            onChange={(e) => {
                                                const val = parseFloat(e.target.value.replace(/[^0-9.]/g, "")) || 0;
                                                updateField("operating_cost", val);
                                            }}
                                            disabled={isReadOnly}
                                        />
                                    </div>

                                    <div className="cr-fg">
                                        <label className="cr-label">Operating Cost(Company Currency)</label>
                                        <input
                                            type="text"
                                            className="cr-input"
                                            value={`${currency} ${(parseFloat(form.operating_cost) || 0).toFixed(2)}`}
                                            readOnly
                                            disabled
                                            style={{ background: "#f8fafc", color: "#64748b" }}
                                        />
                                    </div>
                                </div>

                                {/* Col 3: Batch Size & Checkbox */}
                                <div className="cr-col">
                                    <div className="cr-fg">
                                        <label className="cr-label">Batch Size</label>
                                        <input
                                            type="number"
                                            step="any"
                                            className="cr-input"
                                            value={form.batch_size !== undefined ? form.batch_size : 1}
                                            onChange={(e) => updateField("batch_size", e.target.value)}
                                            disabled={isReadOnly}
                                            placeholder="1"
                                        />
                                    </div>

                                    <div>
                                        <label className="cr-checkbox-label">
                                            <input
                                                type="checkbox"
                                                className="cr-checkbox"
                                                checked={Boolean(form.set_cost_based_on_bom_qty)}
                                                onChange={(e) => updateField("set_cost_based_on_bom_qty", e.target.checked)}
                                                disabled={isReadOnly}
                                            />
                                            <span>Set Operating Cost Based On BOM Quantity</span>
                                        </label>
                                    </div>
                                </div>
                            </div>

                            {/* Section: More Information */}
                            <div className="cr-section-divider" />
                            <div className="cr-section-title">More Information</div>
                            <div className="cr-grid-with-image">
                                {/* Left: Description with Rich-Text Editor Toolbar & Textarea */}
                                <div className="cr-fg" style={{ width: "100%" }}>
                                    <label className="cr-label">Description</label>
                                    <div className="cr-rte-wrapper">
                                        <div className="cr-rte-toolbar">
                                            <select className="cr-rte-select" defaultValue="Normal" disabled={isReadOnly}>
                                                <option value="Normal">Normal</option>
                                                <option value="Heading 1">Heading 1</option>
                                                <option value="Heading 2">Heading 2</option>
                                                <option value="Heading 3">Heading 3</option>
                                            </select>
                                            <select className="cr-rte-select" defaultValue="---" disabled={isReadOnly}>
                                                <option value="---">---</option>
                                                <option value="Small">Small</option>
                                                <option value="Medium">Medium</option>
                                                <option value="Large">Large</option>
                                            </select>
                                            <div className="cr-rte-sep" />
                                            <button type="button" className="cr-rte-btn" style={{ fontWeight: 700 }}>B</button>
                                            <button type="button" className="cr-rte-btn" style={{ fontStyle: "italic" }}>I</button>
                                            <button type="button" className="cr-rte-btn" style={{ textDecoration: "underline" }}>U</button>
                                            <button type="button" className="cr-rte-btn" style={{ textDecoration: "line-through" }}>S</button>
                                            <button type="button" className="cr-rte-btn">T<sub style={{ fontSize: "9px" }}>x</sub></button>
                                            <div className="cr-rte-sep" />
                                            <button type="button" className="cr-rte-btn" style={{ borderBottom: "2px solid #ef4444" }}>A</button>
                                            <button type="button" className="cr-rte-btn" style={{ background: "rgba(250, 204, 21, 0.3)" }}>A</button>
                                            <button type="button" className="cr-rte-btn">”</button>
                                            <button type="button" className="cr-rte-btn">&lt;/&gt;</button>
                                            <button type="button" className="cr-rte-btn">¶</button>
                                            <div className="cr-rte-sep" />
                                            <button type="button" className="cr-rte-btn"><LinkIcon size={12} /></button>
                                            <button type="button" className="cr-rte-btn"><ImageIcon size={12} /></button>
                                            <button type="button" className="cr-rte-btn"><List size={12} /></button>
                                            <button type="button" className="cr-rte-btn"><ListOrdered size={12} /></button>
                                            <button type="button" className="cr-rte-btn"><AlignLeft size={12} /></button>
                                            <button type="button" className="cr-rte-btn"><AlignCenter size={12} /></button>
                                            <button type="button" className="cr-rte-btn"><AlignRight size={12} /></button>
                                            <select className="cr-rte-select" defaultValue="Table" style={{ marginLeft: "auto" }} disabled={isReadOnly}>
                                                <option value="Table">Table</option>
                                                <option value="Insert Row">Insert Row</option>
                                                <option value="Insert Column">Insert Column</option>
                                            </select>
                                        </div>
                                        <textarea
                                            className="cr-rte-editor"
                                            rows={7}
                                            value={form.description || ""}
                                            onChange={(e) => updateField("description", e.target.value)}
                                            disabled={isReadOnly}
                                        />
                                    </div>
                                </div>

                                {/* Right: Image Attach */}
                                <div className="cr-fg" style={{ minWidth: "140px" }}>
                                    <label className="cr-label">Image</label>
                                    <div>
                                        <input
                                            type="file"
                                            ref={fileInputRef}
                                            style={{ display: "none" }}
                                            accept="image/*"
                                            onChange={(e) => {
                                                const file = e.target.files?.[0];
                                                if (file) {
                                                    const reader = new FileReader();
                                                    reader.onload = (ev) => {
                                                        updateField("image", ev.target?.result);
                                                    };
                                                    reader.readAsDataURL(file);
                                                }
                                            }}
                                        />
                                        <button
                                            type="button"
                                            className="cr-btn"
                                            style={{
                                                padding: "6px 18px",
                                                background: "#f8fafc",
                                                border: "1px solid #cbd5e1",
                                                borderRadius: "6px",
                                                fontSize: "13px",
                                                fontWeight: 500,
                                                color: "#334155",
                                            }}
                                            onClick={() => fileInputRef.current?.click()}
                                            disabled={isReadOnly}
                                        >
                                            Attach
                                        </button>
                                        {form.image && (
                                            <div style={{ marginTop: "12px", position: "relative", display: "inline-block" }}>
                                                <img
                                                    src={form.image}
                                                    alt="Operation"
                                                    style={{
                                                        maxWidth: "140px",
                                                        maxHeight: "100px",
                                                        borderRadius: "6px",
                                                        border: "1px solid #cbd5e1",
                                                        objectFit: "contain",
                                                        background: "#ffffff",
                                                    }}
                                                />
                                                {!isReadOnly && (
                                                    <button
                                                        type="button"
                                                        onClick={() => updateField("image", "")}
                                                        style={{
                                                            position: "absolute",
                                                            top: "-6px",
                                                            right: "-6px",
                                                            background: "#ef4444",
                                                            color: "#ffffff",
                                                            border: "none",
                                                            borderRadius: "50%",
                                                            width: "18px",
                                                            height: "18px",
                                                            display: "flex",
                                                            alignItems: "center",
                                                            justifyContent: "center",
                                                            cursor: "pointer",
                                                            fontSize: "10px",
                                                        }}
                                                        title="Remove Image"
                                                    >
                                                        ✕
                                                    </button>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </>
                    ) : isScrapItem ? (
                        <>
                            {/* Top section — two-column layout: Item Code * and Item Name */}
                            <div className="cr-grid" style={{ marginBottom: "20px" }}>
                                {/* Left Column: Item Code * */}
                                <div className="cr-fg" style={{ position: "relative" }} ref={itemDropdownRef}>
                                    <label className="cr-label">
                                        Item Code <span className="cr-star">*</span>
                                    </label>
                                    <div style={{ position: "relative", width: "100%" }}>
                                        <input
                                            type="text"
                                            className="cr-input"
                                            value={form.item_code || ""}
                                            onChange={(e) => {
                                                const val = e.target.value;
                                                updateField("item_code", val);
                                                setItemSearch(val);
                                                setItemDropdownOpen(true);
                                            }}
                                            onFocus={() => {
                                                setItemSearch(form.item_code || "");
                                                setItemDropdownOpen(true);
                                            }}
                                            placeholder=""
                                            disabled={isReadOnly}
                                            style={{ paddingRight: "30px" }}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => !isReadOnly && setItemDropdownOpen(!itemDropdownOpen)}
                                            style={{
                                                position: "absolute",
                                                right: "8px",
                                                top: "50%",
                                                transform: "translateY(-50%)",
                                                background: "transparent",
                                                border: "none",
                                                cursor: "pointer",
                                                color: "#64748b",
                                                padding: 0,
                                                display: "flex",
                                                alignItems: "center",
                                            }}
                                        >
                                            <ChevronDown size={14} />
                                        </button>

                                        {/* Dropdown Menu */}
                                        {itemDropdownOpen && !isReadOnly && (
                                            <div className="cr-dropdown-menu fade-in">
                                                <div className="cr-dropdown-list">
                                                    {itemsList
                                                        .filter((it) => {
                                                            const q = (itemSearch || form.item_code || "").toLowerCase();
                                                            if (!q) return true;
                                                            const code = (it.item_code || it.name || it.id || "").toLowerCase();
                                                            const name = (it.item_name || "").toLowerCase();
                                                            return code.includes(q) || name.includes(q);
                                                        })
                                                        .slice(0, 30)
                                                        .map((it) => {
                                                            const code = it.item_code || it.name || it.id || "";
                                                            const name = it.item_name || "";
                                                            const isSelected = (form.item_code || "") === code;
                                                            return (
                                                                <div
                                                                    key={code}
                                                                    className={`cr-dropdown-item ${isSelected ? "selected" : ""}`}
                                                                    onClick={() => handleItemSelectForScrap(code)}
                                                                >
                                                                    <div className="cr-dropdown-item-code">{code}</div>
                                                                    {name && name !== code && (
                                                                        <div className="cr-dropdown-item-name">{name}</div>
                                                                    )}
                                                                </div>
                                                            );
                                                        })}
                                                    {itemsList.filter((it) => {
                                                        const q = (itemSearch || form.item_code || "").toLowerCase();
                                                        if (!q) return true;
                                                        const code = (it.item_code || it.name || it.id || "").toLowerCase();
                                                        const name = (it.item_name || "").toLowerCase();
                                                        return code.includes(q) || name.includes(q);
                                                    }).length === 0 && (
                                                        <div className="cr-dropdown-empty">No items found</div>
                                                    )}
                                                </div>
                                                <div className="cr-dropdown-footer">
                                                    <button
                                                        type="button"
                                                        className="cr-create-new-btn"
                                                        onClick={() => {
                                                            setItemDropdownOpen(false);
                                                            setShowItemModal(true);
                                                        }}
                                                    >
                                                        <Plus size={13} style={{ marginRight: 6 }} />
                                                        Create New Item
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Right Column: Item Name (read-only) */}
                                <div className="cr-fg">
                                    <label className="cr-label">Item Name</label>
                                    <input
                                        type="text"
                                        className="cr-input"
                                        value={form.item_name || ""}
                                        disabled
                                        readOnly
                                        placeholder=""
                                    />
                                </div>
                            </div>

                            {/* Section: Quantity and Rate */}
                            <div className="cr-section-divider" />
                            <div className="cr-section-title">Quantity and Rate</div>

                            <div className="cr-grid" style={{ rowGap: "16px" }}>
                                {/* Row 1: Qty * & Stock UOM */}
                                <div className="cr-fg">
                                    <label className="cr-label">
                                        Qty <span className="cr-star">*</span>
                                    </label>
                                    <input
                                        type="number"
                                        step="any"
                                        className="cr-input"
                                        value={form.quantity !== undefined && form.quantity !== null && form.quantity !== "" ? form.quantity : ""}
                                        onChange={(e) => updateField("quantity", e.target.value)}
                                        disabled={isReadOnly}
                                        placeholder=""
                                    />
                                </div>
                                <div className="cr-fg">
                                    <label className="cr-label">Stock UOM</label>
                                    <input
                                        type="text"
                                        className="cr-input"
                                        value={form.stock_uom || form.uom || "Nos"}
                                        disabled
                                        readOnly
                                        placeholder=""
                                    />
                                </div>

                                {/* Row 2: Rate & Basic Rate */}
                                <div className="cr-fg">
                                    <label className="cr-label">Rate</label>
                                    <input
                                        type="number"
                                        step="any"
                                        className="cr-input"
                                        value={form.rate !== undefined && form.rate !== null && form.rate !== "" ? form.rate : ""}
                                        onChange={(e) => updateField("rate", e.target.value)}
                                        disabled={isReadOnly}
                                        placeholder=""
                                    />
                                </div>
                                <div className="cr-fg">
                                    <label className="cr-label">Basic Rate (Company Currency)</label>
                                    <input
                                        type="text"
                                        className="cr-input"
                                        value={`${currency} ${(parseFloat(form.rate) || 0).toFixed(2)}`}
                                        disabled
                                        readOnly
                                        placeholder=""
                                    />
                                </div>

                                {/* Row 3: Amount & Basic Amount */}
                                <div className="cr-fg">
                                    <label className="cr-label">Amount</label>
                                    <input
                                        type="text"
                                        className="cr-input"
                                        value={`${currency} ${(parseFloat(form.amount) || 0).toFixed(2)}`}
                                        disabled
                                        readOnly
                                        placeholder=""
                                    />
                                </div>
                                <div className="cr-fg">
                                    <label className="cr-label">Basic Amount (Company Currency)</label>
                                    <input
                                        type="text"
                                        className="cr-input"
                                        value={`${currency} ${(parseFloat(form.amount) || 0).toFixed(2)}`}
                                        disabled
                                        readOnly
                                        placeholder=""
                                    />
                                </div>
                            </div>
                        </>
                    ) : (
                        <>
                            {/* Top Two-Column Grid */}
                            <div className="cr-grid">
                        {/* Left Column */}
                        <div className="cr-col">
                            <div className="cr-fg">
                                <label className="cr-label">
                                    Item Code <span className="cr-star">*</span>
                                </label>
                                <div ref={rawItemDropdownRef} style={{ position: "relative" }}>
                                    <input
                                        type="text"
                                        className="cr-input"
                                        value={form.item_code || ""}
                                        onChange={(e) => {
                                            const val = e.target.value;
                                            updateField("item_code", val);
                                            setRawItemSearch(val);
                                            setRawItemDropdownOpen(true);
                                        }}
                                        onFocus={() => {
                                            setRawItemSearch(form.item_code || "");
                                            setRawItemDropdownOpen(true);
                                        }}
                                        placeholder=""
                                        disabled={isReadOnly}
                                        style={{ paddingRight: "30px" }}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => !isReadOnly && setRawItemDropdownOpen(!rawItemDropdownOpen)}
                                        style={{
                                            position: "absolute",
                                            right: "8px",
                                            top: "50%",
                                            transform: "translateY(-50%)",
                                            background: "transparent",
                                            border: "none",
                                            cursor: "pointer",
                                            color: "#64748b",
                                            padding: 0,
                                            display: "flex",
                                            alignItems: "center",
                                        }}
                                    >
                                        <ChevronDown size={14} />
                                    </button>

                                    {rawItemDropdownOpen && !isReadOnly && (
                                        <div className="cr-dropdown-menu fade-in">
                                            <div className="cr-dropdown-list">
                                                {(internalItems || [])
                                                    .filter((it) => {
                                                        const q = (rawItemSearch || form.item_code || "").toLowerCase();
                                                        if (!q) return true;
                                                        const code = (it.item_code || it.name || it.id || "").toLowerCase();
                                                        const name = (it.item_name || "").toLowerCase();
                                                        return code.includes(q) || name.includes(q);
                                                    })
                                                    .slice(0, 30)
                                                    .map((it) => {
                                                        const code = it.item_code || it.name || it.id || "";
                                                        const name = it.item_name || "";
                                                        const isSelected = (form.item_code || "") === code;
                                                        return (
                                                            <div
                                                                key={code}
                                                                className={`cr-dropdown-item ${isSelected ? "selected" : ""}`}
                                                                onClick={() => handleSelectRawItem(code)}
                                                            >
                                                                <div className="cr-dropdown-item-code">{code}</div>
                                                                {name && name !== code && (
                                                                    <div className="cr-dropdown-item-name">{name}</div>
                                                                )}
                                                            </div>
                                                        );
                                                    })}
                                                {(internalItems || []).filter((it) => {
                                                    const q = (rawItemSearch || form.item_code || "").toLowerCase();
                                                    if (!q) return true;
                                                    const code = (it.item_code || it.name || it.id || "").toLowerCase();
                                                    const name = (it.item_name || "").toLowerCase();
                                                    return code.includes(q) || name.includes(q);
                                                }).length === 0 && (
                                                    <div className="cr-dropdown-empty">No items found</div>
                                                )}
                                            </div>
                                            <div className="cr-dropdown-footer">
                                                <button
                                                    type="button"
                                                    className="cr-create-new-btn"
                                                    onClick={() => {
                                                        setRawItemDropdownOpen(false);
                                                        setShowItemModal(true);
                                                    }}
                                                >
                                                    <Plus size={13} style={{ marginRight: 6 }} />
                                                    Create New Item
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="cr-fg">
                                <label className="cr-label">Item Name</label>
                                <input
                                    type="text"
                                    className="cr-input"
                                    placeholder=""
                                    value={form.item_name || ""}
                                    disabled
                                    readOnly
                                />
                            </div>
                        </div>

                        {/* Right Column */}
                        <div className="cr-col">
                            <div>
                                <label className="cr-checkbox-label">
                                    <input
                                        type="checkbox"
                                        className="cr-checkbox"
                                        checked={Boolean(form.do_not_explode)}
                                        onChange={(e) => updateField("do_not_explode", e.target.checked)}
                                        disabled={isReadOnly}
                                    />
                                    <span>Do Not Explode</span>
                                </label>
                            </div>

                            <div className="cr-fg">
                                <label className="cr-label">BOM No</label>
                                <input
                                    type="text"
                                    className="cr-input"
                                    placeholder=""
                                    value={form.bom_no || ""}
                                    onChange={(e) => updateField("bom_no", e.target.value)}
                                    disabled={isReadOnly}
                                />
                            </div>

                            <div className="cr-fg">
                                <label className="cr-label">Source Warehouse</label>
                                <div ref={warehouseDropdownRef} style={{ position: "relative" }}>
                                    <input
                                        type="text"
                                        className="cr-input"
                                        value={form.source_warehouse || ""}
                                        onChange={(e) => {
                                            const val = e.target.value;
                                            updateField("source_warehouse", val);
                                            setWarehouseSearch(val);
                                            setWarehouseDropdownOpen(true);
                                        }}
                                        onFocus={() => {
                                            setWarehouseSearch(form.source_warehouse || "");
                                            setWarehouseDropdownOpen(true);
                                        }}
                                        placeholder=""
                                        disabled={isReadOnly}
                                        style={{ paddingRight: "30px" }}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => !isReadOnly && setWarehouseDropdownOpen(!warehouseDropdownOpen)}
                                        style={{
                                            position: "absolute",
                                            right: "8px",
                                            top: "50%",
                                            transform: "translateY(-50%)",
                                            background: "transparent",
                                            border: "none",
                                            cursor: "pointer",
                                            color: "#64748b",
                                            padding: 0,
                                            display: "flex",
                                            alignItems: "center",
                                        }}
                                    >
                                        <ChevronDown size={14} />
                                    </button>

                                    {warehouseDropdownOpen && !isReadOnly && (
                                        <div className="cr-dropdown-menu fade-in">
                                            <div className="cr-dropdown-list">
                                                {(internalWarehouses || [])
                                                    .filter((w) => {
                                                        const q = (warehouseSearch || form.source_warehouse || "").toLowerCase();
                                                        if (!q) return true;
                                                        const name = (w.warehouse_name || w.name || w.id || "").toLowerCase();
                                                        const comp = (getCompanyName(w.company) || "").toLowerCase();
                                                        return name.includes(q) || comp.includes(q);
                                                    })
                                                    .slice(0, 30)
                                                    .map((w) => {
                                                        const name = w.warehouse_name || w.name || w.id || "";
                                                        const isSelected = (form.source_warehouse || "") === name;
                                                        const compName = getCompanyName(w.company);
                                                        return (
                                                            <div
                                                                key={name}
                                                                className={`cr-dropdown-item ${isSelected ? "selected" : ""}`}
                                                                onClick={() => handleSelectWarehouse(name)}
                                                            >
                                                                <div className="cr-dropdown-item-code">{name}</div>
                                                                {compName && (
                                                                    <div className="cr-dropdown-item-name">{compName}</div>
                                                                )}
                                                            </div>
                                                        );
                                                    })}
                                                {(internalWarehouses || []).filter((w) => {
                                                    const q = (warehouseSearch || form.source_warehouse || "").toLowerCase();
                                                    if (!q) return true;
                                                    const name = (w.warehouse_name || w.name || w.id || "").toLowerCase();
                                                    return name.includes(q);
                                                }).length === 0 && (
                                                    <div className="cr-dropdown-empty">No warehouses found</div>
                                                )}
                                            </div>
                                            <div className="cr-dropdown-footer">
                                                <button
                                                    type="button"
                                                    className="cr-create-new-btn"
                                                    onClick={() => {
                                                        setWarehouseDropdownOpen(false);
                                                        setShowWarehouseModal(true);
                                                    }}
                                                >
                                                    <Plus size={13} style={{ marginRight: 6 }} />
                                                    Create New Warehouse
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "2px" }}>
                                <label className="cr-checkbox-label">
                                    <input
                                        type="checkbox"
                                        className="cr-checkbox"
                                        checked={Boolean(form.allow_alternative_item)}
                                        onChange={(e) => updateField("allow_alternative_item", e.target.checked)}
                                        disabled={isReadOnly}
                                    />
                                    <span>Allow Alternative Item</span>
                                </label>

                                <label className="cr-checkbox-label">
                                    <input
                                        type="checkbox"
                                        className="cr-checkbox"
                                        checked={Boolean(form.is_stock_item)}
                                        onChange={(e) => updateField("is_stock_item", e.target.checked)}
                                        disabled={isReadOnly}
                                    />
                                    <span>Is Stock Item</span>
                                </label>
                            </div>
                        </div>
                    </div>

                    {/* Section: Description (Collapsible) */}
                    <div className="cr-section-divider" />
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "8px",
                            cursor: "pointer",
                            userSelect: "none",
                            marginBottom: descriptionOpen ? "14px" : "4px",
                        }}
                        onClick={() => setDescriptionOpen(!descriptionOpen)}
                    >
                        <span className="cr-section-title" style={{ margin: 0 }}>
                            Description
                        </span>
                        {descriptionOpen ? <ChevronUp size={16} color="#64748b" /> : <ChevronDown size={16} color="#64748b" />}
                    </div>

                    {descriptionOpen && (
                        <div className="cr-fg" style={{ width: "100%", marginBottom: "10px" }}>
                            <label className="cr-label">Item Description</label>
                            <div className="cr-rte-wrapper">
                                <div className="cr-rte-toolbar">
                                    <select className="cr-rte-select" defaultValue="Normal" disabled={isReadOnly}>
                                        <option value="Normal">Normal</option>
                                        <option value="Heading 1">Heading 1</option>
                                        <option value="Heading 2">Heading 2</option>
                                        <option value="Heading 3">Heading 3</option>
                                    </select>
                                    <select className="cr-rte-select" defaultValue="---" disabled={isReadOnly}>
                                        <option value="---">---</option>
                                        <option value="Small">Small</option>
                                        <option value="Medium">Medium</option>
                                        <option value="Large">Large</option>
                                    </select>
                                    <div className="cr-rte-sep" />
                                    <button type="button" className="cr-rte-btn" style={{ fontWeight: 700 }}>B</button>
                                    <button type="button" className="cr-rte-btn" style={{ fontStyle: "italic" }}>I</button>
                                    <button type="button" className="cr-rte-btn" style={{ textDecoration: "underline" }}>U</button>
                                    <button type="button" className="cr-rte-btn" style={{ textDecoration: "line-through" }}>S</button>
                                    <button type="button" className="cr-rte-btn">T<sub style={{ fontSize: "9px" }}>x</sub></button>
                                    <div className="cr-rte-sep" />
                                    <button type="button" className="cr-rte-btn" style={{ borderBottom: "2px solid #ef4444" }}>A</button>
                                    <button type="button" className="cr-rte-btn" style={{ background: "rgba(250, 204, 21, 0.3)" }}>A</button>
                                    <button type="button" className="cr-rte-btn">”</button>
                                    <button type="button" className="cr-rte-btn">&lt;/&gt;</button>
                                    <button type="button" className="cr-rte-btn">¶</button>
                                    <div className="cr-rte-sep" />
                                    <button type="button" className="cr-rte-btn"><LinkIcon size={12} /></button>
                                    <button type="button" className="cr-rte-btn"><ImageIcon size={12} /></button>
                                    <button type="button" className="cr-rte-btn"><List size={12} /></button>
                                    <button type="button" className="cr-rte-btn"><ListOrdered size={12} /></button>
                                    <button type="button" className="cr-rte-btn"><AlignLeft size={12} /></button>
                                    <button type="button" className="cr-rte-btn"><AlignCenter size={12} /></button>
                                    <button type="button" className="cr-rte-btn"><AlignRight size={12} /></button>
                                    <select className="cr-rte-select" defaultValue="Table" style={{ marginLeft: "auto" }} disabled={isReadOnly}>
                                        <option value="Table">Table</option>
                                        <option value="Insert Row">Insert Row</option>
                                        <option value="Insert Column">Insert Column</option>
                                    </select>
                                </div>
                                <textarea
                                    className="cr-rte-editor"
                                    rows={7}
                                    value={form.description || ""}
                                    onChange={(e) => updateField("description", e.target.value)}
                                    disabled={isReadOnly}
                                />
                            </div>
                        </div>
                    )}

                    {/* Section: Quantity and Rate */}
                    <div className="cr-section-divider" />
                    <div className="cr-section-title">Quantity and Rate</div>
                    <div className="cr-grid">
                        <div className="cr-col">
                            <div className="cr-fg">
                                <label className="cr-label">
                                    Qty <span className="cr-star">*</span>
                                </label>
                                <input
                                    type="number"
                                    step="any"
                                    className="cr-input"
                                    value={form.quantity ?? ""}
                                    onChange={(e) => updateField("quantity", e.target.value)}
                                    disabled={isReadOnly}
                                />
                            </div>

                            <div className="cr-fg">
                                <label className="cr-label">
                                    UOM <span className="cr-star">*</span>
                                </label>
                                <input
                                    type="text"
                                    list="bom-modal-uoms-list"
                                    className="cr-input"
                                    value={form.uom || ""}
                                    onChange={(e) => updateField("uom", e.target.value)}
                                    disabled={isReadOnly}
                                />
                                <datalist id="bom-modal-uoms-list">
                                    {uomsList.map((u, i) => (
                                        <option key={i} value={u.uom_name || u.name || u.uom_code} />
                                    ))}
                                </datalist>
                            </div>
                        </div>

                        <div className="cr-col">
                            <div className="cr-fg">
                                <label className="cr-label">Stock UOM</label>
                                <input
                                    type="text"
                                    className="cr-input"
                                    value={form.stock_uom || ""}
                                    disabled
                                    readOnly
                                    placeholder=""
                                />
                            </div>

                            <div className="cr-fg">
                                <label className="cr-label">Conversion Factor</label>
                                <input
                                    type="number"
                                    step="any"
                                    className="cr-input"
                                    value={form.conversion_factor ?? 1}
                                    onChange={(e) => updateField("conversion_factor", e.target.value)}
                                    disabled={isReadOnly}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Section: Rate & Amount */}
                    <div className="cr-section-divider" />
                    <div className="cr-section-title">Rate &amp; Amount</div>
                    <div className="cr-grid">
                        <div className="cr-fg">
                            <label className="cr-label">
                                Rate ({currency}) <span className="cr-star">*</span>
                            </label>
                            <input
                                type="number"
                                step="any"
                                className="cr-input"
                                value={form.rate ?? 0}
                                onChange={(e) => updateField("rate", e.target.value)}
                                disabled={isReadOnly}
                            />
                        </div>
                    </div>

                    {/* Section: Checkboxes */}
                    <div className="cr-section-divider" />
                    <div className="cr-grid" style={{ rowGap: "12px" }}>
                        <div className="cr-col" style={{ gap: "10px" }}>
                            <label className="cr-checkbox-label">
                                <input
                                    type="checkbox"
                                    className="cr-checkbox"
                                    checked={Boolean(form.has_variants)}
                                    onChange={(e) => updateField("has_variants", e.target.checked)}
                                    disabled={isReadOnly}
                                />
                                <span>Has Variants</span>
                            </label>

                            <label className="cr-checkbox-label">
                                <input
                                    type="checkbox"
                                    className="cr-checkbox"
                                    checked={Boolean(form.include_item_in_manufacturing)}
                                    onChange={(e) => updateField("include_item_in_manufacturing", e.target.checked)}
                                    disabled={isReadOnly}
                                />
                                <span>Include Item In Manufacturing</span>
                            </label>
                        </div>

                        <div>
                            <label className="cr-checkbox-label">
                                <input
                                    type="checkbox"
                                    className="cr-checkbox"
                                    checked={Boolean(form.sourced_by_supplier)}
                                    onChange={(e) => updateField("sourced_by_supplier", e.target.checked)}
                                    disabled={isReadOnly}
                                />
                                <span>Sourced by Supplier</span>
                            </label>
                        </div>
                    </div>
                    </>
                    )}
                </div>

                {/* Modal Footer */}
                <div className="cr-footer">
                    <div className="cr-shortcuts">
                        <Keyboard size={15} style={{ marginRight: 2 }} />
                        <span>Shortcuts:</span>
                        <kbd>Ctrl + Up</kbd>
                        <span>•</span>
                        <kbd>Ctrl + Down</kbd>
                        <span>•</span>
                        <kbd>ESC</kbd>
                    </div>

                    <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                        <button
                            type="button"
                            className="cr-btn cr-btn-insert-below"
                            onClick={() => onAction && onAction("insertBelow", rowIndex)}
                        >
                            Insert Below
                        </button>
                    </div>
                </div>
            </div>

            {/* Embedded CSS matching CRM Design & Screenshots */}
            <style>{`
        .cr-modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(15, 23, 42, 0.45);
          z-index: 1000;
          display: flex;
          align-items: flex-start;
          justify-content: center;
          padding: 24px 16px 60px 16px;
          overflow-y: auto;
          backdrop-filter: blur(2px);
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }
        .cr-modal-content {
          background: #ffffff;
          width: 100%;
          max-width: 900px;
          border-radius: 8px;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.12), 0 1px 3px rgba(0, 0, 0, 0.05);
          display: flex;
          flex-direction: column;
          margin-bottom: 30px;
          border: 1px solid #e2e8f0;
        }
        .cr-header {
          padding: 14px 24px;
          border-bottom: 1px solid #eef2f6;
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: #ffffff;
          border-radius: 8px 8px 0 0;
          position: sticky;
          top: 0;
          z-index: 10;
        }
        .cr-header-left {
          display: flex;
          align-items: center;
          gap: 12px;
          min-width: 0;
        }
        .cr-header-right {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .cr-title {
          font-size: 16px;
          font-weight: 600;
          color: #1e293b;
          margin: 0;
          font-family: 'Inter', sans-serif;
        }
        .cr-actions {
          display: flex;
          align-items: center;
          gap: 8px;
          flex: 1;
          justify-content: flex-end;
        }
        .cr-action-buttons {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 6px;
          justify-content: flex-end;
        }
        .cr-btn {
          padding: 5px 12px;
          font-size: 12.5px;
          font-weight: 500;
          color: #334155;
          background: #f8fafc;
          border: 1px solid #cbd5e1;
          border-radius: 5px;
          cursor: pointer;
          transition: all 0.15s ease;
          display: inline-flex;
          align-items: center;
        }
        .cr-btn:hover:not(:disabled) {
          background: #f1f5f9;
          border-color: #94a3b8;
          color: #0f172a;
        }
        .cr-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
        .cr-btn-icon {
          width: 30px;
          height: 30px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 5px;
          border: none;
          cursor: pointer;
          transition: 0.15s;
        }
        .cr-btn-danger {
          background: #dc2626;
          color: #ffffff;
        }
        .cr-btn-danger:hover {
          background: #b91c1c;
        }
        .cr-btn-close {
          width: 30px;
          height: 30px;
          background: transparent;
          border: none;
          color: #64748b;
          cursor: pointer;
          margin-left: 6px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 4px;
        }
        .cr-btn-close:hover {
          color: #0f172a;
          background: #f1f5f9;
        }
        .cr-btn-insert-below {
          padding: 7px 16px;
          font-size: 13px;
          font-weight: 500;
          color: #334155;
          background: #f8fafc;
          border: 1px solid #cbd5e1;
          border-radius: 6px;
        }
        .cr-body {
          padding: 24px 32px 32px 32px;
        }
        .cr-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px 32px;
        }
        .cr-grid-3 {
          display: grid;
          grid-template-columns: 1fr 1fr 1fr;
          gap: 16px 24px;
          margin-bottom: 20px;
        }
        .cr-grid-with-image {
          display: grid;
          grid-template-columns: 1fr auto;
          gap: 24px 32px;
          align-items: start;
          margin-bottom: 10px;
        }
        .cr-col {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .cr-fg {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .cr-label {
          font-size: 12.5px;
          color: #475569;
          font-weight: 500;
        }
        .cr-star {
          color: #ef4444;
          font-weight: bold;
        }
        .cr-input {
          height: 36px;
          border: 1px solid #cbd5e1;
          border-radius: 6px;
          padding: 0 12px;
          font-size: 13px;
          outline: none;
          transition: border-color 0.15s, box-shadow 0.15s;
          width: 100%;
          box-sizing: border-box;
          background: #ffffff;
          color: #1e293b;
        }
        .cr-input:focus {
          border-color: #2563eb;
          box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.1);
        }
        .cr-input:disabled {
          background: #f8fafc;
          color: #94a3b8;
          cursor: not-allowed;
        }
        .cr-section-divider {
          height: 1px;
          background: #eef2f6;
          margin: 22px 0 16px 0;
        }
        .cr-section-title {
          font-size: 14.5px;
          font-weight: 600;
          color: #0f172a;
          margin-bottom: 14px;
          font-family: 'DM Sans', sans-serif;
        }
        .cr-checkbox-label {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 13px;
          color: #334155;
          cursor: pointer;
          user-select: none;
        }
        .cr-checkbox {
          width: 15px;
          height: 15px;
          accent-color: #2563eb;
          cursor: pointer;
          border-radius: 3px;
          margin: 0;
        }
        .cr-footer {
          padding: 12px 24px;
          border-top: 1px solid #eef2f6;
          background: #fafbfc;
          border-radius: 0 0 8px 8px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .cr-shortcuts {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 12px;
          color: #64748b;
        }
        .cr-shortcuts kbd {
          background: #ffffff;
          border: 1px solid #cbd5e1;
          border-radius: 4px;
          padding: 2px 6px;
          font-size: 11px;
          font-weight: 500;
          color: #475569;
          box-shadow: 0 1px 1px rgba(0,0,0,0.05);
        }

        /* Rich Text Editor Mock */
        .cr-rte-wrapper {
          border: 1px solid #cbd5e1;
          border-radius: 6px;
          overflow: hidden;
          background: #ffffff;
        }
        .cr-rte-toolbar {
          display: flex;
          align-items: center;
          gap: 4px;
          padding: 6px 8px;
          background: #f8fafc;
          border-bottom: 1px solid #e2e8f0;
          flex-wrap: wrap;
        }
        .cr-rte-select {
          height: 24px;
          padding: 0 6px;
          font-size: 11.5px;
          border: 1px solid #cbd5e1;
          border-radius: 4px;
          background: #ffffff;
          color: #334155;
        }
        .cr-rte-sep {
          width: 1px;
          height: 18px;
          background: #cbd5e1;
          margin: 0 3px;
        }
        .cr-rte-btn {
          width: 24px;
          height: 24px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border: 1px solid transparent;
          border-radius: 4px;
          background: transparent;
          color: #475569;
          font-size: 11.5px;
          cursor: pointer;
        }
        .cr-rte-btn:hover {
          background: #e2e8f0;
        }
        .cr-rte-editor {
          width: 100%;
          min-height: 140px;
          padding: 10px 12px;
          font-size: 13px;
          color: #1e293b;
          border: none;
          outline: none;
          background: #f8fafc;
          box-sizing: border-box;
          font-family: inherit;
          resize: vertical;
        }

        /* Image Box */
        .cr-image-box {
          width: 120px;
          height: 120px;
          border-radius: 10px;
          background: #f1f5f9;
          border: 1px solid #e2e8f0;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          margin-top: 24px;
        }

        .cr-more-dropdown {
          position: absolute;
          top: 100%;
          right: 0;
          margin-top: 4px;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 6px;
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
          width: 130px;
          padding: 4px;
          z-index: 50;
          display: flex;
          flex-direction: column;
        }
        .cr-more-item {
          padding: 7px 12px;
          border: none;
          background: transparent;
          text-align: left;
          font-size: 12px;
          font-weight: 500;
          color: #475569;
          border-radius: 4px;
          cursor: pointer;
          transition: background 0.15s;
        }
        .cr-more-item:hover:not(:disabled) {
          background: #f1f5f9;
          color: #0f172a;
        }
        .cr-more-item:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .fade-in {
          animation: fadeIn 0.15s ease-out;
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(6px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @media (max-width: 1024px) {
          .cr-modal-overlay {
            padding: 16px 12px 40px 12px;
          }
          .cr-modal-content {
            max-width: 95%;
          }
          .cr-header {
            padding: 12px 18px;
          }
          .cr-title {
            font-size: 14.5px;
          }
          .cr-btn {
            padding: 4px 10px;
            font-size: 11.5px;
            height: 28px;
          }
          .cr-btn-icon {
            width: 28px;
            height: 28px;
          }
          .cr-body {
            padding: 18px 22px 24px 22px;
          }
          .cr-grid {
            gap: 14px 20px;
          }
          .cr-grid-3 {
            grid-template-columns: 1fr 1fr;
            gap: 14px 18px;
          }
          .cr-input {
            height: 33px;
            font-size: 12px;
          }
          .cr-label {
            font-size: 12px;
          }
          .cr-section-title {
            font-size: 13.5px;
            margin-bottom: 12px;
          }
          .cr-section-divider {
            margin: 18px 0 12px 0;
          }
          .cr-footer {
            padding: 10px 18px;
          }
        }

        @media (max-width: 768px) {
          .cr-modal-overlay {
            padding: 8px 6px 24px 6px !important;
          }
          .cr-modal-content {
            width: 100% !important;
            max-width: 100% !important;
            margin-bottom: 14px !important;
            border-radius: 8px !important;
          }
          .cr-header {
            display: flex !important;
            flex-wrap: wrap !important;
            align-items: center !important;
            justify-content: space-between !important;
            padding: 10px 12px !important;
            gap: 8px !important;
          }
          .cr-header-left {
            flex: 1 1 auto !important;
            min-width: 0 !important;
          }
          .cr-header-right {
            display: contents !important;
          }
          .cr-title {
            font-size: 13.5px !important;
            font-weight: 600 !important;
            white-space: nowrap !important;
            overflow: hidden !important;
            text-overflow: ellipsis !important;
          }
          .cr-btn-close {
            order: 1 !important;
            margin-left: auto !important;
            width: 28px !important;
            height: 28px !important;
            flex-shrink: 0 !important;
          }
          .cr-action-buttons {
            order: 2 !important;
            width: 100% !important;
            display: flex !important;
            flex-wrap: nowrap !important;
            align-items: center !important;
            overflow-x: auto !important;
            -webkit-overflow-scrolling: touch;
            gap: 6px !important;
            padding-bottom: 3px !important;
            scrollbar-width: thin !important;
          }
          .cr-btn {
            font-size: 11px !important;
            padding: 3px 8px !important;
            height: 26px !important;
            white-space: nowrap !important;
            border-radius: 4px !important;
            flex-shrink: 0 !important;
          }
          .cr-btn-icon {
            width: 26px !important;
            height: 26px !important;
            flex-shrink: 0 !important;
          }
          .cr-body {
            padding: 14px 12px 20px 12px !important;
          }
          .cr-grid {
            grid-template-columns: 1fr !important;
            gap: 11px !important;
            margin-bottom: 12px !important;
          }
          .cr-grid-3 {
            grid-template-columns: 1fr !important;
            gap: 11px !important;
            margin-bottom: 12px !important;
          }
          .cr-grid-with-image {
            grid-template-columns: 1fr !important;
            gap: 12px !important;
          }
          .cr-col {
            gap: 11px !important;
          }
          .cr-fg {
            gap: 4px !important;
          }
          .cr-label {
            font-size: 11px !important;
          }
          .cr-input {
            height: 30px !important;
            padding: 0 9px !important;
            font-size: 11.5px !important;
            border-radius: 5px !important;
          }
          .cr-section-title {
            font-size: 12px !important;
            margin-bottom: 8px !important;
            font-weight: 600 !important;
          }
          .cr-section-divider {
            margin: 14px 0 10px 0 !important;
          }
          .cr-checkbox-label {
            font-size: 11.5px !important;
            gap: 6px !important;
          }
          .cr-checkbox {
            width: 14px !important;
            height: 14px !important;
          }
          .cr-rte-toolbar {
            padding: 4px 6px !important;
            gap: 3px !important;
          }
          .cr-rte-select {
            height: 22px !important;
            font-size: 10.5px !important;
            padding: 0 4px !important;
          }
          .cr-rte-btn {
            width: 22px !important;
            height: 22px !important;
            font-size: 10.5px !important;
          }
          .cr-rte-editor {
            min-height: 100px !important;
            font-size: 12px !important;
            padding: 8px !important;
          }
          .cr-image-box {
            width: 85px !important;
            height: 85px !important;
            margin-top: 8px !important;
          }
          .cr-dropdown-menu {
            max-height: 220px !important;
            width: 100% !important;
          }
          .cr-dropdown-item {
            padding: 6px 10px !important;
          }
          .cr-dropdown-item-code {
            font-size: 11.5px !important;
          }
          .cr-dropdown-item-name {
            font-size: 10.5px !important;
          }
          .cr-create-new-btn {
            font-size: 11px !important;
            padding: 5px 8px !important;
          }
          .cr-footer {
            padding: 10px 12px !important;
            flex-direction: column !important;
            align-items: stretch !important;
            gap: 8px !important;
          }
          .cr-shortcuts {
            font-size: 10.5px !important;
            gap: 4px !important;
            justify-content: center !important;
          }
          .cr-shortcuts kbd {
            font-size: 9.5px !important;
            padding: 1px 4px !important;
          }
          .cr-btn-insert-below {
            width: 100% !important;
            justify-content: center !important;
            height: 32px !important;
            font-size: 11.5px !important;
          }
        }

        @media (max-width: 480px) {
          .cr-modal-overlay {
            padding: 4px 4px 16px 4px !important;
          }
          .cr-modal-content {
            border-radius: 6px !important;
          }
          .cr-header {
            padding: 8px 10px !important;
            gap: 6px !important;
          }
          .cr-title {
            font-size: 12px !important;
          }
          .cr-btn {
            font-size: 10px !important;
            padding: 2.5px 6px !important;
            height: 24px !important;
          }
          .cr-btn-icon {
            width: 24px !important;
            height: 24px !important;
          }
          .cr-btn-close {
            width: 24px !important;
            height: 24px !important;
          }
          .cr-body {
            padding: 10px 8px 16px 8px !important;
          }
          .cr-grid {
            gap: 8px !important;
          }
          .cr-grid-3 {
            gap: 8px !important;
          }
          .cr-col {
            gap: 8px !important;
          }
          .cr-fg {
            gap: 3px !important;
          }
          .cr-label {
            font-size: 10px !important;
          }
          .cr-input {
            height: 28px !important;
            padding: 0 7px !important;
            font-size: 10.5px !important;
            border-radius: 4px !important;
          }
          .cr-section-title {
            font-size: 11px !important;
            margin-bottom: 6px !important;
          }
          .cr-section-divider {
            margin: 10px 0 6px 0 !important;
          }
          .cr-checkbox-label {
            font-size: 10.5px !important;
            gap: 5px !important;
          }
          .cr-checkbox {
            width: 13px !important;
            height: 13px !important;
          }
          .cr-shortcuts {
            display: none !important;
          }
          .cr-btn-insert-below {
            height: 30px !important;
            font-size: 11px !important;
          }
          .cr-footer {
            padding: 8px 10px !important;
          }
        }

        /* ── DARK THEME SUPPORT ── */
        html[data-theme="dark"] .cr-modal-overlay, [data-theme="dark"] .cr-modal-overlay {
          background: rgba(0, 0, 0, 0.7);
        }
        html[data-theme="dark"] .cr-modal-content, [data-theme="dark"] .cr-modal-content {
          background: #111A24;
          border-color: #263445;
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5);
        }
        html[data-theme="dark"] .cr-header, [data-theme="dark"] .cr-header {
          background: #0D141D;
          border-color: #263445;
        }
        html[data-theme="dark"] .cr-title, [data-theme="dark"] .cr-title {
          color: #F1F5F9;
        }
        html[data-theme="dark"] .cr-btn, [data-theme="dark"] .cr-btn {
          background: #182330;
          color: #CBD5E1;
          border-color: #263445;
        }
        html[data-theme="dark"] .cr-btn:hover:not(:disabled), [data-theme="dark"] .cr-btn:hover:not(:disabled) {
          background: #223042;
          color: #F1F5F9;
          border-color: #3b82f6;
        }
        html[data-theme="dark"] .cr-btn-close, [data-theme="dark"] .cr-btn-close {
          color: #94A3B8;
        }
        html[data-theme="dark"] .cr-btn-close:hover, [data-theme="dark"] .cr-btn-close:hover {
          color: #F1F5F9;
          background: #182330;
        }
        html[data-theme="dark"] .cr-body, [data-theme="dark"] .cr-body {
          background: #111A24;
        }
        html[data-theme="dark"] .cr-label, [data-theme="dark"] .cr-label {
          color: #94A3B8;
        }
        html[data-theme="dark"] .cr-input, [data-theme="dark"] .cr-input {
          background: #182330;
          border-color: #263445;
          color: #F1F5F9;
        }
        html[data-theme="dark"] .cr-input:focus, [data-theme="dark"] .cr-input:focus {
          border-color: #2563eb;
        }
        html[data-theme="dark"] .cr-input:disabled, [data-theme="dark"] .cr-input:disabled {
          background: #151F2B;
          color: #64748b;
        }
        html[data-theme="dark"] .cr-section-divider, [data-theme="dark"] .cr-section-divider {
          background: #1E293B;
        }
        html[data-theme="dark"] .cr-section-title, [data-theme="dark"] .cr-section-title {
          color: #F1F5F9;
        }
        html[data-theme="dark"] .cr-checkbox-label, [data-theme="dark"] .cr-checkbox-label {
          color: #CBD5E1;
        }
        html[data-theme="dark"] .cr-footer, [data-theme="dark"] .cr-footer {
          background: #0D141D;
          border-color: #263445;
        }
        html[data-theme="dark"] .cr-shortcuts, [data-theme="dark"] .cr-shortcuts {
          color: #64748b;
        }
        html[data-theme="dark"] .cr-shortcuts kbd, [data-theme="dark"] .cr-shortcuts kbd {
          background: #182330;
          border-color: #263445;
          color: #94A3B8;
        }
        html[data-theme="dark"] .cr-rte-wrapper, [data-theme="dark"] .cr-rte-wrapper {
          border-color: #263445;
          background: #182330;
        }
        html[data-theme="dark"] .cr-rte-toolbar, [data-theme="dark"] .cr-rte-toolbar {
          background: #151F2B;
          border-color: #263445;
        }
        html[data-theme="dark"] .cr-rte-select, [data-theme="dark"] .cr-rte-select {
          background: #182330;
          border-color: #263445;
          color: #CBD5E1;
        }
        html[data-theme="dark"] .cr-rte-btn, [data-theme="dark"] .cr-rte-btn {
          color: #94A3B8;
        }
        html[data-theme="dark"] .cr-rte-btn:hover, [data-theme="dark"] .cr-rte-btn:hover {
          background: #223042;
        }
        html[data-theme="dark"] .cr-rte-editor, [data-theme="dark"] .cr-rte-editor {
          background: #0F1722;
          color: #F1F5F9;
        }
        html[data-theme="dark"] .cr-image-box, [data-theme="dark"] .cr-image-box {
          background: #182330;
          border-color: #263445;
        }

        /* Scrap Item Dropdown Styles */
        .cr-dropdown-menu {
          position: absolute;
          top: 100%;
          left: 0;
          right: 0;
          margin-top: 4px;
          background: #ffffff;
          border: 1px solid #cbd5e1;
          border-radius: 6px;
          box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
          z-index: 1050;
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }
        .cr-dropdown-list {
          max-height: 220px;
          overflow-y: auto;
        }
        .cr-dropdown-item {
          padding: 8px 12px;
          cursor: pointer;
          border-bottom: 1px solid #f1f5f9;
          transition: background 0.12s;
        }
        .cr-dropdown-item:hover {
          background: #f8fafc;
        }
        .cr-dropdown-item.selected {
          background: #eff6ff;
        }
        .cr-dropdown-item-code {
          font-size: 13px;
          font-weight: 600;
          color: #0f172a;
        }
        .cr-dropdown-item-name {
          font-size: 11.5px;
          color: #64748b;
          margin-top: 2px;
        }
        .cr-dropdown-empty {
          padding: 16px;
          text-align: center;
          font-size: 12.5px;
          color: #94a3b8;
        }
        .cr-dropdown-footer {
          border-top: 1px solid #e2e8f0;
          padding: 6px 8px;
          background: #f8fafc;
        }
        .cr-create-new-btn {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 6px 12px;
          font-size: 12.5px;
          font-weight: 600;
          color: #2563eb;
          background: #ffffff;
          border: 1px dashed #93c5fd;
          border-radius: 5px;
          cursor: pointer;
          transition: all 0.15s;
        }
        .cr-create-new-btn:hover {
          background: #eff6ff;
          border-color: #2563eb;
        }

        html[data-theme="dark"] .cr-dropdown-menu, [data-theme="dark"] .cr-dropdown-menu {
          background: #111A24;
          border-color: #263445;
          box-shadow: 0 10px 25px rgba(0, 0, 0, 0.4);
        }
        html[data-theme="dark"] .cr-dropdown-item, [data-theme="dark"] .cr-dropdown-item {
          border-bottom-color: #1a2737;
        }
        html[data-theme="dark"] .cr-dropdown-item:hover, [data-theme="dark"] .cr-dropdown-item:hover {
          background: #162232;
        }
        html[data-theme="dark"] .cr-dropdown-item.selected, [data-theme="dark"] .cr-dropdown-item.selected {
          background: #1e3a5f;
        }
        html[data-theme="dark"] .cr-dropdown-item-code, [data-theme="dark"] .cr-dropdown-item-code {
          color: #F1F5F9;
        }
        html[data-theme="dark"] .cr-dropdown-item-name, [data-theme="dark"] .cr-dropdown-item-name {
          color: #94A3B8;
        }
        html[data-theme="dark"] .cr-dropdown-footer, [data-theme="dark"] .cr-dropdown-footer {
          background: #0D151F;
          border-top-color: #263445;
        }
        html[data-theme="dark"] .cr-create-new-btn, [data-theme="dark"] .cr-create-new-btn {
          background: #111A24;
          border-color: #2563eb;
          color: #60a5fa;
        }
      `}</style>

            {/* Item Creation Modal */}
            {showItemModal && (
                <ItemModal
                    isOpen={showItemModal}
                    onClose={() => setShowItemModal(false)}
                    onSubmit={handleNewItemCreated}
                />
            )}

            {/* Warehouse Creation Modal */}
            {showWarehouseModal && (
                <WarehouseModal
                    isOpen={showWarehouseModal}
                    onClose={() => setShowWarehouseModal(false)}
                    onSubmit={handleNewWarehouseCreated}
                />
            )}
        </div>
    );
}
