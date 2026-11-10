import { getDoctypeAlias, pluralize } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation, useSearchParams } from "react-router-dom";
import {
    Plus, Search, Trash2, RefreshCw, CheckCircle2, XCircle,
    Package, Building2, Edit3, Eye, Trash, CheckSquare, LayoutList, LayoutGrid,
    MoreHorizontal, Settings, X, MessageCircle, Heart
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import ItemModal from "./ItemModal";
import CustomizeFormModal from "../CustomizeFormModal";

const css = `
  :root {
    --primary: #099268; --primary-dark: #087f5b; --primary-light: #ebfbee;
    --gray-50: #f8f9fa; --gray-100: #f1f3f5; --gray-200: #e9ecef;
    --gray-300: #dee2e6; --gray-400: #ced4da; --gray-500: #adb5bd;
    --gray-600: #6c757d; --gray-700: #495057; --gray-800: #343a40;
    --border-radius: 8px; --spacing-sm: 8px; --spacing-md: 16px; --spacing-lg: 24px; --spacing-xl: 32px;
    --shadow-sm: 0 1px 2px rgba(0,0,0,0.05); --shadow-md: 0 4px 6px rgba(0,0,0,0.07);
  }
  .app-container { display: flex; height: calc(100vh - 72px); overflow: hidden; background: #ffffff; font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; }
  .main-content { flex: 1; display: flex; flex-direction: column; overflow: hidden; }
  .page-container { padding: 20px 28px; height: 100%; display: flex; flex-direction: column; overflow: hidden; background: #ffffff; }

  /* ── Top bar (matches Quotations header row) ── */
  .top-bar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; flex-shrink: 0; }
  .page-title { font-size: 24px; font-weight: 700; color: #1f2937; display: flex; align-items: center; gap: 10px; letter-spacing: -0.01em; }
  .top-bar-actions { display: flex; gap: 10px; align-items: center; }

  .view-select {
    height: 36px; padding: 0 12px; border: 1px solid var(--gray-200); border-radius: 6px;
    background: #fff; font-size: 13px; color: #374151; cursor: pointer; min-width: 110px;
  }

  .icon-btn { width: 34px; height: 34px; border-radius: 6px; border: none; background: transparent; display: flex; align-items: center; justify-content: center; cursor: pointer; color: var(--gray-600); transition: background 0.15s; }
  .icon-btn:hover { background: var(--gray-100); color: #1f2937; }

  .btn { padding: 8px 16px; border-radius: 6px; font-size: 14px; font-weight: 600; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; border: none; transition: all 0.15s; }
  .btn-primary { background: var(--primary); color: white; }
  .btn-primary:hover { background: var(--primary-dark); }
  .btn-danger { background: transparent; color: #dc2626; }
  .btn-outline { background: white; border: 1px solid var(--gray-300); color: var(--gray-700); }

  /* ── Overflow "..." dropdown menu (Customize / Delete / Clear) ── */
  .more-menu-wrapper { position: relative; }
  .more-menu {
    position: absolute; top: calc(100% + 6px); right: 0; background: #fff;
    border: 1px solid var(--gray-200); border-radius: 10px; box-shadow: 0 10px 30px rgba(15,14,30,0.12);
    min-width: 200px; z-index: 200; padding: 6px; animation: dropdownFade 0.15s ease;
  }
  @keyframes dropdownFade { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: translateY(0); } }
  .more-menu-item {
    display: flex; align-items: center; gap: 10px; padding: 9px 12px; border-radius: 6px;
    font-size: 13px; font-weight: 500; color: #374151; cursor: pointer; transition: background 0.15s;
  }
  .more-menu-item:hover { background: var(--gray-50); }
  .more-menu-item.danger { color: #dc2626; }
  .more-menu-item.danger:hover { background: #fef2f2; }
  .more-menu-item.disabled { color: var(--gray-400); cursor: not-allowed; }
  .more-menu-item.disabled:hover { background: transparent; }
  .more-menu-divider { height: 1px; background: var(--gray-100); margin: 4px 0; }

  /* ── Filter bar row 1: structured field-style inputs ── */
  .filter-row {
    display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin-bottom: 10px; flex-shrink: 0;
  }
  .filter-input, .filter-dropdown-select {
    height: 36px; padding: 0 12px; border: 1px solid var(--gray-200); border-radius: 6px;
    background: #fff; font-size: 13px; color: #374151; outline: none; transition: border-color 0.15s;
    min-width: 140px;
  }
  .filter-input::placeholder { color: var(--gray-500); }
  .filter-input:focus, .filter-dropdown-select:focus { border-color: var(--primary); }

  /* ── Filter bar row 2: search + sort chips, has-variants checkbox ── */
  .filter-row-secondary {
    display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin-bottom: 16px; flex-shrink: 0;
  }
  .filter-search {
    display: flex; align-items: center; gap: 8px; background: #fff; border-radius: 6px;
    padding: 0 12px; height: 36px; flex: 1; min-width: 220px; border: 1px solid var(--gray-200);
  }
  .filter-search input { border: none; background: transparent; outline: none; font-size: 13px; width: 100%; color: #374151; }
  .filter-chip {
    height: 36px; padding: 0 14px; border: 1px solid var(--gray-200); border-radius: 6px;
    background: #fff; font-size: 13px; color: #374151; cursor: pointer; display: inline-flex;
    align-items: center; gap: 6px; transition: all 0.15s;
  }
  .filter-chip:hover { border-color: var(--primary); color: var(--primary); }

  .has-variants-checkbox-wrapper {
    height: 36px; padding: 0 14px; border: 1px solid var(--gray-200); border-radius: 6px;
    background: #fff; display: inline-flex; align-items: center; gap: 8px; cursor: pointer;
    transition: all 0.15s; user-select: none;
  }
  .has-variants-checkbox-wrapper:hover { border-color: var(--primary); }
  .has-variants-checkbox-wrapper.checked { background: var(--primary-light); border-color: var(--primary); }
  .has-variants-checkbox-wrapper input[type="checkbox"] {
    width: 15px; height: 15px; accent-color: var(--primary); cursor: pointer; margin: 0;
  }
  .has-variants-checkbox-wrapper span { font-size: 13px; font-weight: 500; color: #374151; }
  .has-variants-checkbox-wrapper.checked span { color: var(--primary-dark); }

  /* ── Selection bar ── */
  .selection-bar { background: #fff; border: 1px solid var(--gray-200); border-radius: 8px; padding: 10px 16px; margin-bottom: 16px; display: flex; justify-content: space-between; align-items: center; }
  .selected-count { font-size: 13px; color: #374151; font-weight: 500; }

  /* ── Table (Quotations-style) ── */
  .table-container { flex: 1; overflow: auto; background: #fff; border: 1px solid var(--gray-200); border-radius: 8px; }
  .data-table { width: 100%; border-collapse: collapse; }
  .data-table th {
    padding: 12px 16px; text-align: left; font-size: 14px; font-weight: 600; color: var(--gray-500);
    background: #fff; border-bottom: 1px solid var(--gray-200); position: sticky; top: 0;
    text-transform: none; letter-spacing: normal;
  }
  .data-table td { padding: 14px 16px; font-size: 13px; font-weight: 400; border-bottom: 1px solid var(--gray-100); color: #1f2937; }
  .data-table tr:hover td { background: var(--gray-50); }
  .data-table tr { cursor: pointer; }
  .checkbox-cell { width: 40px; text-align: center; }
  .checkbox-cell input { width: 16px; height: 16px; accent-color: var(--primary); cursor: pointer; }

  .status-badge {
    display: inline-flex; align-items: center; justify-content: center; padding: 3px 12px; border-radius: 20px;
    font-size: 12px; font-weight: 600; width: 80px;
  }
  .status-active { background: #dbeafe; color: #1d4ed8; }
  .status-inactive { background: #fef3c7; color: #b45309; }
  .status-template { background: #ffedd5; color: #c2410c; }
  .variant-badge { background: #ede9fe; color: #6d28d9; }

  .action-cell { display: flex; gap: 10px; justify-content: flex-end; align-items: center; }
  .action-btn { padding: 6px; border: none; background: transparent; cursor: pointer; color: var(--gray-500); border-radius: 4px; display: flex; }
  .action-btn:hover { background: var(--gray-100); color: var(--primary); }
  .action-btn-delete:hover { background: #fef2f2; color: #ef4444; }
  .meta-icon { color: var(--gray-400); }

  /* ── Card grid ── */
  .card-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 20px; flex: 1; overflow-y: auto; padding: 4px; }
  .item-card { background: white; border: 1px solid var(--gray-200); border-radius: 12px; padding: 16px; cursor: pointer; transition: all 0.2s; }
  .item-card:hover { box-shadow: var(--shadow-md); transform: translateY(-2px); border-color: var(--primary); }
  .card-header { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; }
  .card-icon { width: 48px; height: 48px; background: var(--primary-light); color: var(--primary); border-radius: 12px; display: flex; align-items: center; justify-content: center; }
  .card-title h3 { font-size: 16px; font-weight: 600; margin-bottom: 4px; }
  .card-title p { font-size: 11px; color: var(--gray-500); }
  .card-details { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 12px; }
  .card-detail { font-size: 11px; }
  .card-detail-label { color: var(--gray-500); margin-bottom: 2px; text-transform: uppercase; font-size: 10px; }
  .card-detail-value { font-weight: 500; }
  .card-footer { display: flex; justify-content: flex-end; gap: 8px; padding-top: 12px; border-top: 1px solid var(--gray-200); }

  .loading-container { display: flex; justify-content: center; align-items: center; height: 100%; }
  .spinner { border: 3px solid var(--gray-200); border-top: 3px solid var(--primary); border-radius: 50%; width: 40px; height: 40px; animation: spin 1s linear infinite; }
  @keyframes shimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }
  @keyframes spin { to { transform: rotate(360deg); } }
  .empty-state { padding: 60px; text-align: center; color: var(--gray-500); }

  @media (max-width: 768px) {
    .page-container { padding: 16px; }
    .card-grid { grid-template-columns: 1fr; }
    .filter-row, .filter-row-secondary { flex-direction: column; align-items: stretch; }
  }
`;

export default function ItemList({ currentModule, onModuleChange }) {
    const navigate = useNavigate();
    const location = useLocation();
    const [searchParams] = useSearchParams();
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [viewMode, setViewMode] = useState('table');
    const [showCreateModal, setShowCreateModal] = useState(() => {
        return sessionStorage.getItem('navigatingFromItemModal') === 'true' || sessionStorage.getItem('itemModalOpen') === 'true';
    });
    const [showCustomizeModal, setShowCustomizeModal] = useState(false);

    useEffect(() => {
        if (sessionStorage.getItem('navigatingFromItemModal') === 'true' || sessionStorage.getItem('itemModalOpen') === 'true') {
            setShowCreateModal(true);
        }
    }, [location]);
    const [isEditing, setIsEditing] = useState(false);
    const [editData, setEditData] = useState(null);
    const [selectedItems, setSelectedItems] = useState([]);
    const [showBulkActions, setShowBulkActions] = useState(false);
    const [itemGroups, setItemGroups] = useState([]);
    const [groupFilter, setGroupFilter] = useState("");
    const [typeFilter, setTypeFilter] = useState("all");
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(50);
    const [totalItems, setTotalItems] = useState(0);

    // New: Has Variants filter — when checked, only items WITHOUT variants/attributes are shown
    const [hasVariantsFilter, setHasVariantsFilter] = useState(false);

    // Overflow "..." menu (Customize / Delete Selected / Clear Selection)
    const [showMoreMenu, setShowMoreMenu] = useState(false);
    const moreMenuRef = useRef(null);

    const token = localStorage.getItem('access_token') || localStorage.getItem('token');

    useEffect(() => {
        fetchItems();
        fetchItemGroups();
    }, []);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
                setShowMoreMenu(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const fetchItemGroups = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/items/groups/?limit=500`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) setItemGroups(await res.json());
        } catch (err) { console.error(err); }
    };

    const LoadingSkeleton = () => (
        <div style={{ padding: '20px' }}>
            {[...Array(8)].map((_, i) => (
                <div key={i} style={{
                    height: '40px',
                    background: 'linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%)',
                    backgroundSize: '200% 100%',
                    animation: 'shimmer 1.5s infinite',
                    marginBottom: '8px',
                    borderRadius: '4px'
                }} />
            ))}
        </div>
    );

    const fetchItems = async (page = 1, pageSize = 50) => {
        setLoading(true);
        try {
            const skip = (page - 1) * pageSize;
            let url = `${API_BASE_URL}/items/?limit=${pageSize}&skip=${skip}&paginate=true`;
            const response = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
            if (response.ok) {
                const data = await response.json();
                // Handle both array response and paginated response
                const itemsArray = Array.isArray(data) ? data : data.items || [];
                setItems(itemsArray.sort((a, b) => {
                    if (a.created_at && b.created_at) {
                        return new Date(b.created_at) - new Date(a.created_at);
                    }
                    return a.item_name?.localeCompare(b.item_name) || 0;
                }));
                // If paginated, store total count
                if (!Array.isArray(data) && data.total) {
                    setTotalItems(data.total);
                }
            }
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    const handleDelete = async (itemCode, e) => {
        e.stopPropagation();
        if (!window.confirm(`Delete "${itemCode}"?`)) return;
        try {
            const response = await fetch(`${API_BASE_URL}/items/${itemCode}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
            if (!response.ok) {
                const errData = await response.json();
                alert(errData.detail || `Failed to delete item "${itemCode}".`);
                return;
            }
            fetchItems();
        } catch (err) {
            console.error(err);
            alert(`An error occurred while deleting the item "${itemCode}".`);
        }
    };

    // Helper: does this item have variants/attributes attached to it?
    // Covers both "is a variant template" (has_variants) and items carrying
    // variant_attributes / item_attributes rows.
    const itemHasVariantsOrAttributes = (item) => {
        if (item.has_variants) return true;
        if (item.variant_of) return true;
        if (Array.isArray(item.variant_attributes) && item.variant_attributes.length > 0) return true;
        if (Array.isArray(item.item_attributes) && item.item_attributes.length > 0) return true;
        return false;
    };

    const filteredItems = items.filter(item => {
        const matchesSearch = !searchTerm ||
            item.item_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.item_code?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.barcode?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesGroup = !groupFilter || item.item_group_id === groupFilter;
        const matchesType = typeFilter === 'all' ||
            (typeFilter === 'stock' && item.is_stock_item) ||
            (typeFilter === 'service' && !item.is_stock_item);
        // When the "Has Variants" checkbox is checked, ONLY show templates (has_variants === true)
        const matchesVariantFilter = !hasVariantsFilter || item.has_variants;
        const variantOfParam = searchParams.get('variant_of');
        const matchesVariantOfParam = !variantOfParam || item.variant_of === variantOfParam;
        return matchesSearch && matchesGroup && matchesType && matchesVariantFilter && matchesVariantOfParam;
    });

    const handleSelectAll = (e) => {
        if (e.target.checked) { setSelectedItems(filteredItems.map(i => i.item_code)); setShowBulkActions(true); }
        else { setSelectedItems([]); setShowBulkActions(false); }
    };

    const handleSelectItem = (itemCode, e) => {
        e.stopPropagation();
        setSelectedItems(prev => {
            const newSelection = prev.includes(itemCode) ? prev.filter(id => id !== itemCode) : [...prev, itemCode];
            setShowBulkActions(newSelection.length > 0);
            return newSelection;
        });
    };

    const handleBulkDelete = async () => {
        if (!window.confirm(`Delete ${selectedItems.length} item(s)?`)) return;
        const failedItems = [];
        for (const code of selectedItems) {
            try {
                const response = await fetch(`${API_BASE_URL}/items/${code}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
                if (!response.ok) {
                    const errData = await response.json();
                    failedItems.push({ code, reason: errData.detail || "Failed to delete" });
                }
            } catch (err) {
                failedItems.push({ code, reason: "Network error" });
            }
        }
        fetchItems();
        setSelectedItems([]);
        setShowBulkActions(false);

        if (failedItems.length > 0) {
            const reasons = failedItems.map(item => `• ${item.code}: ${item.reason}`).join("\n");
            alert(`Some items could not be deleted:\n${reasons}`);
        }
    };

    const getGroupName = (groupId) => {
        const group = itemGroups.find(g => g.id === groupId);
        return group?.name || groupId;
    };

    return (
        <>
            <style>{css}</style>
            <div className="app-container">
                <div className="main-content">
                    <div className="page-container">
                        <div className="top-bar">
                            <h1 className="page-title">{pluralize(getDoctypeAlias('Item'))}</h1>
                            <div className="top-bar-actions">
                                <select
                                    className="view-select"
                                    value={viewMode}
                                    onChange={(e) => setViewMode(e.target.value)}
                                >
                                    <option value="table">List View</option>
                                    <option value="card">Card View</option>
                                </select>
                                <button className="icon-btn" onClick={() => fetchItems(currentPage, pageSize)} title="Refresh">
                                    <RefreshCw size={16} />
                                </button>

                                <div className="more-menu-wrapper" ref={moreMenuRef}>
                                    <button className="icon-btn" onClick={() => setShowMoreMenu(prev => !prev)} title="More options">
                                        <MoreHorizontal size={18} />
                                    </button>
                                    {showMoreMenu && (
                                        <div className="more-menu">
                                            <div className="more-menu-item" onClick={() => { setShowCustomizeModal(true); setShowMoreMenu(false); }}>
                                                <Settings size={14} /> Customize
                                            </div>
                                            <div className="more-menu-divider" />
                                            <div
                                                className={`more-menu-item danger ${selectedItems.length === 0 ? 'disabled' : ''}`}
                                                onClick={() => { if (selectedItems.length > 0) { setShowMoreMenu(false); handleBulkDelete(); } }}
                                            >
                                                <Trash2 size={14} /> Delete Selected {selectedItems.length > 0 ? `(${selectedItems.length})` : ''}
                                            </div>
                                            <div
                                                className={`more-menu-item ${selectedItems.length === 0 ? 'disabled' : ''}`}
                                                onClick={() => { if (selectedItems.length > 0) { setSelectedItems([]); setShowBulkActions(false); setShowMoreMenu(false); } }}
                                            >
                                                <X size={14} /> Clear Selection
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <button className="btn btn-primary" onClick={() => { setIsEditing(false); setEditData(null); setShowCreateModal(true); }}>
                                    <Plus size={16} /> Add Item
                                </button>
                            </div>
                        </div>

                        {/* Row 1: structured filter fields (mirrors ID / Customer Name / Company / Series / Status) */}
                        <div className="filter-row">
                            <input className="filter-input" placeholder="Item Code" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                            <select className="filter-dropdown-select" value={groupFilter} onChange={(e) => setGroupFilter(e.target.value)}>
                                <option value="">Item Group</option>
                                {itemGroups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
                            </select>
                            <select className="filter-dropdown-select" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
                                <option value="all">All Status</option>
                                <option value="stock">Stock Items</option>
                                <option value="service">Service Items</option>
                            </select>
                        </div>

                        {/* Row 2: search + sort chips + Has Variants checkbox */}
                        <div className="filter-row-secondary">
                            <div className="filter-search">
                                <Search size={14} />
                                <input placeholder="Search items..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                            </div>
                            <button className="filter-chip">Date ↓</button>
                            <button className="filter-chip">Item Name</button>

                            <label className={`has-variants-checkbox-wrapper ${hasVariantsFilter ? 'checked' : ''}`}>
                                <input
                                    type="checkbox"
                                    checked={hasVariantsFilter}
                                    onChange={(e) => setHasVariantsFilter(e.target.checked)}
                                />
                                <span>Has Variants</span>
                            </label>
                        </div>

                        {showBulkActions && viewMode === 'table' && (
                            <div className="selection-bar">
                                <span className="selected-count">{selectedItems.length} items selected</span>
                                <div><button className="btn btn-outline" onClick={() => { setSelectedItems([]); setShowBulkActions(false); }}>Cancel</button>
                                    <button className="btn btn-danger" onClick={handleBulkDelete}><Trash size={14} /> Delete</button></div>
                            </div>
                        )}

                        {viewMode === 'table' && (
                            <>
                                <div className="table-container">
                                    <table className="data-table">
                                        <thead><tr><th className="checkbox-cell"><input type="checkbox" onChange={handleSelectAll} checked={selectedItems.length === filteredItems.length && filteredItems.length > 0} /></th>
                                            <th>Item Code</th><th>Item Name</th><th>Item Group</th><th>Stock UOM</th><th>Status</th><th style={{ textAlign: 'right' }}>Actions</th></tr></thead>
                                        <tbody>
                                            {filteredItems.map(item => (
                                                <tr key={item.item_code} onClick={() => navigate(`/items/${item.item_code}`)}>
                                                    <td className="checkbox-cell"><input type="checkbox" checked={selectedItems.includes(item.item_code)} onChange={(e) => handleSelectItem(item.item_code, e)} /></td>
                                                    <td><div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Package size={14} className="meta-icon" />{item.item_code}</div></td>
                                                    <td>{item.item_name}</td>
                                                    <td>{getGroupName(item.item_group_id)}</td>
                                                    <td>{item.stock_uom_name || item.stock_uom_id}</td>
                                                    <td>
                                                        {item.has_variants ? (
                                                            <span className="status-badge status-template">Template</span>
                                                        ) : (
                                                            <span className={`status-badge ${!item.disabled ? 'status-active' : 'status-inactive'}`}>{!item.disabled ? 'Active' : 'Disabled'}</span>
                                                        )}
                                                    </td>
                                                    <td style={{ textAlign: 'right' }} onClick={(e) => e.stopPropagation()}>
                                                        <div className="action-cell">
                                                            <button className="action-btn" onClick={() => navigate(`/items/${item.item_code}`)}><Eye size={14} /></button>
                                                            <button className="action-btn" onClick={() => { setEditData(item); setIsEditing(true); setShowCreateModal(true); }}><Edit3 size={14} /></button>
                                                            <button className="action-btn action-btn-delete" onClick={(e) => handleDelete(item.item_code, e)}><Trash2 size={14} /></button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                    {filteredItems.length === 0 && <div className="empty-state">No items found</div>}
                                </div>
                                {totalItems > pageSize && (
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 0' }}>
                                        <span>Showing {Math.min((currentPage - 1) * pageSize + 1, totalItems)} - {Math.min(currentPage * pageSize, totalItems)} of {totalItems}</span>
                                        <div style={{ display: 'flex', gap: '4px' }}>
                                            <button
                                                className="btn btn-outline"
                                                disabled={currentPage === 1}
                                                onClick={() => { setCurrentPage(prev => prev - 1); fetchItems(currentPage - 1, pageSize); }}
                                            >Previous</button>
                                            <button
                                                className="btn btn-outline"
                                                disabled={currentPage * pageSize >= totalItems}
                                                onClick={() => { setCurrentPage(prev => prev + 1); fetchItems(currentPage + 1, pageSize); }}
                                            >Next</button>
                                        </div>
                                    </div>
                                )}
                            </>
                        )}

                        {viewMode === 'card' && (
                            <div className="card-grid">
                                {filteredItems.map(item => (
                                    <div key={item.item_code} className="item-card" onClick={() => navigate(`/items/${item.item_code}`)}>
                                        <div className="card-header"><div className="card-icon"><Package size={24} /></div>
                                            <div className="card-title"><h3>{item.item_name}</h3><p>{item.item_code}</p></div></div>
                                        <div className="card-details">
                                            <div className="card-detail"><div className="card-detail-label">Group</div><div className="card-detail-value">{getGroupName(item.item_group_id)}</div></div>
                                            <div className="card-detail"><div className="card-detail-label">UOM</div><div className="card-detail-value">{item.stock_uom_name || item.stock_uom_id}</div></div>
                                            <div className="card-detail"><div className="card-detail-label">Type</div><div className="card-detail-value">{item.is_stock_item ? 'Stock Item' : 'Service'}</div></div>
                                            <div className="card-detail"><div className="card-detail-label">Status</div><div className="card-detail-value">
                                                {item.has_variants ? (
                                                    <span className="status-badge status-template">Template</span>
                                                ) : (
                                                    <span className={`status-badge ${!item.disabled ? 'status-active' : 'status-inactive'}`}>{!item.disabled ? 'Active' : 'Disabled'}</span>
                                                )}
                                            </div></div>
                                        </div>
                                        <div className="card-footer">
                                            <button className="action-btn" onClick={(e) => { e.stopPropagation(); setEditData(item); setIsEditing(true); setShowCreateModal(true); }}><Edit3 size={14} /></button>
                                            <button className="action-btn action-btn-delete" onClick={(e) => { e.stopPropagation(); handleDelete(item.item_code, e); }}><Trash2 size={14} /></button>
                                        </div>
                                    </div>
                                ))}
                                {filteredItems.length === 0 && <div className="empty-state">No items found</div>}
                            </div>
                        )}
                    </div>
                </div>
            </div>
            {showCreateModal && (
                <ItemModal
                    isOpen={showCreateModal}
                    onClose={() => {
                        setShowCreateModal(false);
                        sessionStorage.removeItem('navigatingFromItemModal');
                        sessionStorage.removeItem('itemModalOpen');
                        sessionStorage.removeItem('itemModalFormData');
                        sessionStorage.removeItem('itemModalActiveTab');
                        sessionStorage.removeItem('itemModalReturnPath');
                        sessionStorage.removeItem('itemReturnUrl');
                    }}
                    onSubmit={() => {
                        setShowCreateModal(false);
                        sessionStorage.removeItem('navigatingFromItemModal');
                        sessionStorage.removeItem('itemModalOpen');
                        sessionStorage.removeItem('itemModalFormData');
                        sessionStorage.removeItem('itemModalActiveTab');
                        sessionStorage.removeItem('itemModalReturnPath');
                        sessionStorage.removeItem('itemReturnUrl');
                        fetchItems();
                    }}
                    initialData={editData}
                    isEditing={isEditing}
                />
            )}

            {/* Customize Form Modal */}
            <CustomizeFormModal
                isOpen={showCustomizeModal}
                onClose={() => setShowCustomizeModal(false)}
                doctype="ItemMaster"
            />
        </>
    );
}
