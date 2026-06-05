import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
    Plus, Search, Trash2, RefreshCw, CheckCircle2, XCircle,
    Package, Building2, Edit3, Eye, Trash, CheckSquare, LayoutList, LayoutGrid
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import ItemModal from "./ItemModal";
import Sidebar from "../Sidebar";

const css = `
  :root {
    --primary: #099268; --primary-dark: #087f5b; --primary-light: #ebfbee;
    --gray-50: #f8f9fa; --gray-100: #f1f3f5; --gray-200: #e9ecef;
    --gray-300: #dee2e6; --gray-400: #ced4da; --gray-500: #adb5bd;
    --gray-600: #6c757d; --gray-700: #495057; --gray-800: #343a40;
    --border-radius: 8px; --spacing-sm: 8px; --spacing-md: 16px; --spacing-lg: 24px; --spacing-xl: 32px;
    --shadow-sm: 0 1px 2px rgba(0,0,0,0.05); --shadow-md: 0 4px 6px rgba(0,0,0,0.07);
  }
  .app-container { display: flex; height: calc(100vh - 72px); overflow: hidden; background: var(--gray-50); font-family: 'Inter', sans-serif; }
  .main-content { flex: 1; display: flex; flex-direction: column; overflow: hidden; }
  .page-container { padding: 24px 32px; height: 100%; display: flex; flex-direction: column; overflow: hidden; }
  .top-bar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; flex-shrink: 0; }
  .page-title { font-size: 22px; font-weight: 600; color: #111827; display: flex; align-items: center; gap: 12px; }
  .top-bar-actions { display: flex; gap: 8px; align-items: center; }
  .view-toggle { display: flex; gap: 4px; background: var(--gray-100); border-radius: 8px; padding: 4px; }
  .view-btn { padding: 6px 12px; border: none; background: transparent; border-radius: 6px; cursor: pointer; display: flex; align-items: center; gap: 6px; font-size: 13px; color: var(--gray-600); }
  .view-btn.active { background: white; color: var(--primary); box-shadow: var(--shadow-sm); }
  .btn { padding: 8px 16px; border-radius: 6px; font-size: 13px; font-weight: 500; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; border: none; }
  .btn-primary { background: var(--primary); color: white; }
  .btn-primary:hover { background: var(--primary-dark); }
  .btn-danger { background: #ef4444; color: white; }
  .btn-outline { background: white; border: 1px solid var(--gray-300); color: var(--gray-700); }
  .icon-btn { width: 36px; height: 36px; border-radius: 6px; border: 1px solid var(--gray-300); background: white; display: flex; align-items: center; justify-content: center; cursor: pointer; color: var(--gray-600); }
  .icon-btn:hover { background: var(--gray-50); border-color: var(--primary); color: var(--primary); }
  .filter-bar { background: white; border: 1px solid var(--gray-200); border-radius: 8px; padding: 12px 16px; margin-bottom: 16px; display: flex; align-items: center; gap: 12px; flex-wrap: wrap; flex-shrink: 0; }
  .filter-search { display: flex; align-items: center; gap: 8px; background: var(--gray-50); border-radius: 20px; padding: 0 12px; height: 36px; flex: 1; min-width: 200px; border: 1px solid var(--gray-200); }
  .filter-search input { border: none; background: transparent; outline: none; font-size: 13px; width: 100%; }
  .filter-select { height: 36px; padding: 0 12px; border: 1px solid var(--gray-200); border-radius: 20px; background: white; font-size: 13px; cursor: pointer; }
  .selection-bar { background: var(--primary-light); border: 1px solid #bbf7d0; border-radius: 8px; padding: 12px 16px; margin-bottom: 16px; display: flex; justify-content: space-between; align-items: center; }
  .table-container { flex: 1; overflow: auto; background: white; border: 1px solid var(--gray-200); border-radius: 8px; }
  .data-table { width: 100%; border-collapse: collapse; }
  .data-table th { padding: 12px 16px; text-align: left; font-size: 12px; font-weight: 600; color: var(--gray-600); background: var(--gray-50); border-bottom: 1px solid var(--gray-200); position: sticky; top: 0; }
  .data-table td { padding: 12px 16px; font-size: 13px; border-bottom: 1px solid var(--gray-100); }
  .data-table tr:hover { background: var(--gray-50); cursor: pointer; }
  .checkbox-cell { width: 40px; text-align: center; }
  .checkbox-cell input { width: 16px; height: 16px; accent-color: var(--primary); }
  .status-badge { display: inline-flex; align-items: center; padding: 4px 10px; border-radius: 20px; font-size: 12px; font-weight: 500; }
  .status-active { background: #f0fdf4; color: #16a34a; }
  .status-inactive { background: #fef2f2; color: #dc2626; }
  .action-cell { display: flex; gap: 4px; justify-content: flex-end; }
  .action-btn { padding: 6px; border: none; background: transparent; cursor: pointer; color: var(--gray-600); border-radius: 4px; }
  .action-btn:hover { background: var(--gray-100); color: var(--primary); }
  .action-btn-delete:hover { background: #fef2f2; color: #ef4444; }
  .card-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 20px; flex: 1; overflow-y: auto; padding: 4px; }
  .item-card { background: white; border: 1px solid var(--gray-200); border-radius: 12px; padding: 16px; cursor: pointer; transition: all 0.2s; }
  .item-card:hover { box-shadow: var(--shadow-md); transform: translateY(-2px); border-color: var(--primary); }
  .card-header { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; }
  .card-icon { width: 48px; height: 48px; background: var(--primary-light); color: var(--primary); border-radius: 12px; display: flex; align-items: center; justify-content: center; }
  .card-title h3 { font-size: 15px; font-weight: 600; margin-bottom: 4px; }
  .card-title p { font-size: 11px; color: var(--gray-500); }
  .card-details { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 12px; }
  .card-detail { font-size: 11px; }
  .card-detail-label { color: var(--gray-500); margin-bottom: 2px; text-transform: uppercase; font-size: 10px; }
  .card-detail-value { font-weight: 500; }
  .card-footer { display: flex; justify-content: flex-end; gap: 8px; padding-top: 12px; border-top: 1px solid var(--gray-200); }
  .loading-container { display: flex; justify-content: center; align-items: center; height: 100%; }
  .spinner { border: 3px solid var(--gray-200); border-top: 3px solid var(--primary); border-radius: 50%; width: 40px; height: 40px; animation: spin 1s linear infinite; }
  @keyframes shimmer {
    0% { background-position: -200% 0; }
    100% { background-position: 200% 0; }
}
  @keyframes spin { to { transform: rotate(360deg); } }
  .empty-state { padding: 60px; text-align: center; color: var(--gray-500); }
  @media (max-width: 768px) { .page-container { padding: 16px; } .card-grid { grid-template-columns: 1fr; } }
`;

export default function ItemList({ currentModule, onModuleChange }) {
    const navigate = useNavigate();
    const location = useLocation();
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [viewMode, setViewMode] = useState('table');
    const [showCreateModal, setShowCreateModal] = useState(false);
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

    const token = localStorage.getItem('access_token') || localStorage.getItem('token');

    useEffect(() => {
        fetchItems();
        fetchItemGroups();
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
            let url = `${API_BASE_URL}/items/?limit=${pageSize}&skip=${skip}`;
            const response = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
            if (response.ok) {
                const data = await response.json();
                // Handle both array response and paginated response
                const itemsArray = Array.isArray(data) ? data : data.items || [];
                setItems(itemsArray.sort((a, b) => a.item_name.localeCompare(b.item_name)));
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
            await fetch(`${API_BASE_URL}/items/${itemCode}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
            fetchItems();
        } catch (err) { console.error(err); }
    };

    const filteredItems = items.filter(item => {
        const matchesSearch = item.item_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.item_code?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesGroup = !groupFilter || item.item_group_id === groupFilter;
        const matchesType = typeFilter === 'all' ||
            (typeFilter === 'stock' && item.is_stock_item) ||
            (typeFilter === 'service' && !item.is_stock_item);
        return matchesSearch && matchesGroup && matchesType;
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
        for (const code of selectedItems) {
            await fetch(`${API_BASE_URL}/items/${code}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
        }
        fetchItems();
        setSelectedItems([]);
        setShowBulkActions(false);
    };

    const getGroupName = (groupId) => {
        const group = itemGroups.find(g => g.id === groupId);
        return group?.name || groupId;
    };

    return (
        <>
            <style>{css}</style>
            <div className="app-container">
                <Sidebar currentModule={currentModule} onModuleChange={onModuleChange} />
                <div className="main-content">
                    <div className="page-container">
                        <div className="top-bar">
                            <h1 className="page-title"><Package size={24} color="#099268" /> Items</h1>
                            <div className="top-bar-actions">
                                <div className="view-toggle">
                                    <button className={`view-btn ${viewMode === 'table' ? 'active' : ''}`} onClick={() => setViewMode('table')}><LayoutList size={14} /> List</button>
                                    <button className={`view-btn ${viewMode === 'card' ? 'active' : ''}`} onClick={() => setViewMode('card')}><LayoutGrid size={14} /> Card</button>
                                </div>
                                <button className="icon-btn" onClick={() => fetchItems(currentPage, pageSize)}><RefreshCw size={16} /></button>
                                <button className="btn btn-primary" onClick={() => { setIsEditing(false); setEditData(null); setShowCreateModal(true); }}>
                                    <Plus size={16} /> Add Item
                                </button>
                            </div>
                        </div>

                        <div className="filter-bar">
                            <div className="filter-search"><Search size={14} /><input placeholder="Search items..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} /></div>
                            <select className="filter-select" value={groupFilter} onChange={(e) => setGroupFilter(e.target.value)}>
                                <option value="">All Groups</option>
                                {itemGroups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
                            </select>
                            <select className="filter-select" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
                                <option value="all">All Types</option>
                                <option value="stock">Stock Items</option>
                                <option value="service">Service Items</option>
                            </select>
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
                                                    <td><div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Package size={14} color="#6b7280" />{item.item_code}</div></td>
                                                    <td>{item.item_name}</td>
                                                    <td>{getGroupName(item.item_group_id)}</td>
                                                    <td>{item.stock_uom_name || item.stock_uom_id}</td>
                                                    <td><span className={`status-badge ${!item.disabled ? 'status-active' : 'status-inactive'}`}>{!item.disabled ? 'Active' : 'Disabled'}</span></td>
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
                                            <div className="card-detail"><div className="card-detail-label">Status</div><div className="card-detail-value"><span className={`status-badge ${!item.disabled ? 'status-active' : 'status-inactive'}`}>{!item.disabled ? 'Active' : 'Disabled'}</span></div></div>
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
            {showCreateModal && <ItemModal isOpen={showCreateModal} onClose={() => setShowCreateModal(false)} onSubmit={() => { setShowCreateModal(false); fetchItems(); }} initialData={editData} isEditing={isEditing} />}
        </>
    );
}