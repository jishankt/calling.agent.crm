import { getDoctypeAlias, pluralize } from "../../utils/doctypeAliases";
import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
    Plus,
    Search,
    Trash2,
    RefreshCw,
    CheckCircle2,
    XCircle,
    Warehouse,
    Building2,
    Edit3,
    Eye,
    Trash,
    CheckSquare,
    LayoutList,
    LayoutGrid,
    Grid3x3,
    Phone,
    Mail,
    MapPin
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import WarehouseModal from "./WarehouseModal";

const css = `
  /* Modern Design System - Frappe Inspired */
:root {
    --primary: #099268;
    --primary-dark: #087f5b;
    --primary-light: #ebfbee;
    --secondary: #6c757d;
    --success: #34a853;
    --warning: #fbbc04;
    --danger: #ea4335;
    --info: #099268;
    
    --gray-50: #f8f9fa;
    --gray-100: #f1f3f5;
    --gray-200: #e9ecef;
    --gray-300: #dee2e6;
    --gray-400: #ced4da;
    --gray-500: #adb5bd;
    --gray-600: #6c757d;
    --gray-700: #495057;
    --gray-800: #343a40;
    --gray-900: #212529;
    
    --border-radius: 8px;
    --border-radius-sm: 4px;
    --spacing-xs: 4px;
    --spacing-sm: 8px;
    --spacing-md: 16px;
    --spacing-lg: 24px;
    --spacing-xl: 32px;
    
    --shadow-sm: 0 1px 2px rgba(0,0,0,0.05);
    --shadow-md: 0 4px 6px rgba(0,0,0,0.07);
    --shadow-lg: 0 10px 15px rgba(0,0,0,0.1);
    
    --font-sans: -apple-system, BlinkMacSystemFont, 'Inter', 'Segoe UI', sans-serif;
    --font-size-xs: 12px;
    --font-size-sm: 14px;
    --font-size-base: 15px;
    --font-size-md: 16px;
    --font-size-lg: 18px;
    --font-size-xl: 22px;
  }

  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }

  Body {
    font-family: var(--font-sans);
    font-size: var(--font-size-base);
    line-height: 1.5;
    color: var(--gray-800);
    background: var(--gray-50);
  }

  .app-container {
    display: flex;
    height: calc(100vh - 72px);
    overflow: hidden;
  }

  .main-content {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .top-bar {
    background: white;
    border-bottom: 1px solid var(--gray-200);
    padding: 16px var(--spacing-xl);
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
  }

  .page-title {
    font-size: var(--font-size-xl);
    font-weight: 600;
    color: var(--gray-900);
  }

  .top-bar-actions {
    display: flex;
    gap: var(--spacing-sm);
    align-items: center;
  }

  .btn {
    padding: 8px 18px;
    border-radius: var(--border-radius-sm);
    font-size: var(--font-size-sm);
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s;
    border: none;
    font-family: var(--font-sans);
    display: inline-flex;
    align-items: center;
    gap: 8px;
  }

  .btn-primary {
    background: var(--primary);
    color: white;
  }

  .btn-primary:hover {
    background: var(--primary-dark);
  }

  .btn-secondary {
    background: white;
    border: 1px solid var(--gray-300);
    color: var(--gray-700);
  }

  .btn-secondary:hover {
    background: var(--gray-50);
    border-color: var(--gray-400);
  }

  .filter-bar {
    background: white;
    border-bottom: 1px solid var(--gray-200);
    padding: 16px var(--spacing-xl);
    display: flex;
    flex-direction: column;
    gap: var(--spacing-md);
    flex-shrink: 0;
  }
  
  .filter-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: var(--spacing-md);
  }
  
  .filter-inputs {
    display: flex;
    gap: var(--spacing-md);
    flex-wrap: wrap;
    align-items: center;
  }
  
  .filter-input-field {
    padding: 10px 14px;
    border: 1px solid var(--gray-300);
    border-radius: 24px;
    font-size: var(--font-size-sm);
    width: 150px;
    background: white;
  }
  
  .filter-input-field:focus {
    outline: none;
    border-color: var(--primary);
  }
  
  .status-select {
    padding: 10px 14px;
    border: 1px solid var(--gray-300);
    border-radius: 24px;
    font-size: var(--font-size-sm);
    background: white;
    cursor: pointer;
  }
  
  .active-filter {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 8px 14px;
    background: var(--primary-light);
    border-radius: 24px;
    font-size: var(--font-size-sm);
    color: var(--primary);
    cursor: pointer;
  }
  
  .active-filter:hover {
    background: var(--primary);
    color: white;
  }
  
  /* Table Styles */
  .table-container {
    flex: 1;
    overflow: auto;
    padding: var(--spacing-lg) var(--spacing-xl);
  }
  
  .data-table {
    width: 100%;
    background: white;
    border-radius: var(--border-radius);
    border: 1px solid var(--gray-200);
    border-collapse: collapse;
  }
  
  .data-table th {
    text-align: left;
    padding: 16px 16px;
    font-size: var(--font-size-xs);
    font-weight: 600;
    color: var(--gray-600);
    text-transform: uppercase;
    letter-spacing: 0.5px;
    border-bottom: 1px solid var(--gray-200);
    background: var(--gray-50);
  }
  
  .data-table td {
    padding: 16px 16px;
    border-bottom: 1px solid var(--gray-200);
    font-size: var(--font-size-sm);
  }
  
  .data-table td:first-child {
    font-weight: 500;
  }
  
  .data-table tr:hover {
    background: var(--gray-50);
  }
  
  .checkbox-cell {
    width: 40px;
    text-align: center;
  }
  
  .checkbox-cell input {
    width: 16px;
    height: 16px;
    cursor: pointer;
  }
  
  .status-badge {
    display: inline-flex;
    align-items: center;
    padding: 6px 14px;
    border-radius: 24px;
    font-size: var(--font-size-xs);
    font-weight: 500;
  }
  
  .status-active {
    background: #e8f5e9;
    color: #2e7d32;
  }
  
  .status-inactive {
    background: #fce8e6;
    color: #c5221f;
  }
  
  .table-meta {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  
  .action-icons {
    display: flex;
    gap: var(--spacing-sm);
    align-items: center;
  }
  
  .icon-btn {
    background: none;
    border: none;
    cursor: pointer;
    padding: 8px;
    border-radius: var(--border-radius-sm);
    display: inline-flex;
    align-items: center;
    color: var(--gray-600);
  }
  
  .icon-btn svg {
    width: 20px;
    height: 20px;
  }
  
  .icon-btn:hover {
    background: var(--gray-100);
    color: var(--primary);
  }
  
  .refresh-btn {
    background: none;
    border: 1px solid var(--gray-300);
    cursor: pointer;
    padding: 8px 12px;
    border-radius: var(--border-radius-sm);
    display: inline-flex;
    align-items: center;
    gap: 6px;
    color: var(--gray-600);
    font-size: var(--font-size-sm);
  }
  
  .refresh-btn:hover {
    background: var(--gray-50);
    border-color: var(--primary);
    color: var(--primary);
  }
  
  .view-dropdown {
    padding: 8px 18px;
    border: 1px solid var(--gray-300);
    border-radius: var(--border-radius-sm);
    background: white;
    font-size: var(--font-size-sm);
    cursor: pointer;
  }
  
  .bulk-actions-bar {
    background: var(--primary-light);
    padding: 12px var(--spacing-xl);
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1px solid var(--gray-200);
  }
  
  .selected-count {
    font-size: var(--font-size-sm);
    font-weight: 500;
    color: var(--primary);
  }
  
  .bulk-action-buttons {
    display: flex;
    gap: var(--spacing-md);
  }
  
  /* Card View Styles */
  .card-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(360px, 1fr));
    gap: var(--spacing-lg);
    padding: var(--spacing-lg) var(--spacing-xl);
    overflow-y: auto;
  }
  
  .warehouse-card {
    background: white;
    border: 1px solid var(--gray-200);
    border-radius: var(--border-radius);
    padding: var(--spacing-lg);
    transition: all 0.2s;
    cursor: pointer;
  }
  
  .warehouse-card:hover {
    box-shadow: var(--shadow-md);
    transform: translateY(-2px);
  }
  
  .card-header {
    display: flex;
    align-items: center;
    gap: 14px;
    margin-bottom: var(--spacing-md);
  }
  
  .card-avatar {
    width: 52px;
    height: 52px;
    background: var(--primary-light);
    color: var(--primary);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 600;
    font-size: var(--font-size-lg);
  }
  
  .card-title h3 {
    font-size: var(--font-size-md);
    font-weight: 600;
    margin-bottom: 6px;
    color: var(--gray-900);
  }
  
  .card-title p {
    font-size: var(--font-size-sm);
    color: var(--gray-600);
  }
  
  .card-details {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: var(--spacing-md);
    margin-bottom: var(--spacing-md);
  }
  
  .detail-item {
    font-size: var(--font-size-sm);
  }
  
  .detail-label {
    color: var(--gray-500);
    margin-bottom: 6px;
    font-size: var(--font-size-xs);
    text-transform: uppercase;
    letter-spacing: 0.3px;
  }
  
  .detail-value {
    font-weight: 500;
    color: var(--gray-800);
    font-size: var(--font-size-sm);
  }
  
  .card-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-top: var(--spacing-md);
    border-top: 1px solid var(--gray-200);
  }
  
  .group-badge {
    display: inline-flex;
    align-items: center;
    padding: 4px 10px;
    background: var(--primary-light);
    color: var(--primary);
    border-radius: 12px;
    font-size: var(--font-size-xs);
    font-weight: 600;
  }
  
  /* Kanban View Styles */
  .kanban-board {
    display: flex;
    gap: var(--spacing-lg);
    padding: var(--spacing-lg) var(--spacing-xl);
    overflow-x: auto;
    flex: 1;
    align-items: flex-start;
  }
  
  .kanban-column {
    min-width: 320px;
    background: var(--gray-100);
    border-radius: var(--border-radius);
    display: flex;
    flex-direction: column;
    max-height: 100%;
  }
  
  .column-header {
    padding: var(--spacing-md);
    background: white;
    border-radius: var(--border-radius) var(--border-radius) 0 0;
    border-bottom: 1px solid var(--gray-200);
    font-weight: 600;
    font-size: var(--font-size-sm);
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  
  .column-count {
    background: var(--gray-200);
    padding: 4px 10px;
    border-radius: 20px;
    font-size: var(--font-size-xs);
    font-weight: 500;
  }
  
  .column-cards {
    flex: 1;
    padding: var(--spacing-md);
    display: flex;
    flex-direction: column;
    gap: var(--spacing-sm);
    overflow-y: auto;
    min-height: 200px;
  }
  
  .kanban-card {
    background: white;
    border-radius: var(--border-radius-sm);
    padding: var(--spacing-md);
    border: 1px solid var(--gray-200);
    transition: all 0.2s;
  }
  
  .kanban-card:hover {
    box-shadow: var(--shadow-sm);
    border-color: var(--gray-300);
  }
  
  .kanban-card-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
  }
  
  .kanban-card-content {
    flex: 1;
    cursor: pointer;
  }
  
  .kanban-card-title {
    font-weight: 600;
    font-size: var(--font-size-sm);
    margin-bottom: 6px;
  }
  
  .kanban-card-company {
    font-size: var(--font-size-xs);
    color: var(--gray-600);
    margin-bottom: 10px;
  }
  
  /* Loading and Error States */
  .loading-container {
    display: flex;
    justify-content: center;
    align-items: center;
    height: 100%;
  }
  
  .spinner {
    border: 3px solid var(--gray-200);
    border-top: 3px solid var(--primary);
    border-radius: 50%;
    width: 40px;
    height: 40px;
    animation: spin 1s linear infinite;
  }
  
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
  
  .error-container {
    display: flex;
    justify-content: center;
    align-items: center;
    height: 100%;
  }
  
  .error-message {
    background: #fce8e6;
    color: #c5221f;
    padding: var(--spacing-lg);
    border-radius: var(--border-radius);
    text-align: center;
    font-size: var(--font-size-sm);
  }
  
  .retry-btn {
    margin-top: var(--spacing-md);
    padding: 10px 20px;
    background: var(--primary);
    color: white;
    border: none;
    border-radius: var(--border-radius-sm);
    cursor: pointer;
    font-size: var(--font-size-sm);
  }
  
  .empty-state {
    padding: 60px;
    text-align: center;
    color: var(--gray-500);
  }
  
  @media (max-width: 768px) {
    .filter-bar {
      padding: var(--spacing-md);
    }
    
    .filter-inputs {
      flex-direction: column;
      align-items: stretch;
    }
    
    .filter-input-field {
      width: 100%;
    }
    
    .card-grid {
      grid-template-columns: 1fr;
      padding: var(--spacing-md);
    }
    
    .kanban-column {
      min-width: 280px;
    }
    
    .table-container {
      padding: var(--spacing-md);
    }
    
    .page-title {
      font-size: var(--font-size-lg);
    }
  }
`;

export default function WarehouseList({ currentModule, onModuleChange }) {
    const navigate = useNavigate();
    const location = useLocation();
    const [warehouses, setWarehouses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [viewMode, setViewMode] = useState('table');
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [companyFilter, setCompanyFilter] = useState('');
    const [typeFilter, setTypeFilter] = useState('');
    const [companies, setCompanies] = useState([]);
    const [warehouseTypes, setWarehouseTypes] = useState([]);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editData, setEditData] = useState(null);
    const [deleteLoading, setDeleteLoading] = useState(false);
    const [selectedWarehouses, setSelectedWarehouses] = useState([]);
    const [showBulkActions, setShowBulkActions] = useState(false);
    const [filters, setFilters] = useState({
        name: '',
        company: '',
        type: '',
    });
    const [isFilterActive, setIsFilterActive] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');

    const token = localStorage.getItem('access_token') || localStorage.getItem('token');

    useEffect(() => {
        const shouldOpenModal = sessionStorage.getItem('warehouseModalIsOpen') === 'true';
        const navigatingBack = sessionStorage.getItem('navigatingFromWarehouseModal') === 'true';
        
        if (shouldOpenModal) {
            setShowCreateModal(true);
            sessionStorage.removeItem('warehouseModalIsOpen');
        }
    }, [location.pathname]);

    useEffect(() => {
        fetchWarehouses();
        fetchFilters();
    }, [companyFilter, typeFilter, statusFilter]);

    const fetchFilters = async () => {
        try {
            const [companiesRes, typesRes] = await Promise.all([
                fetch(`${API_BASE_URL}/companies`, { headers: { 'Authorization': `Bearer ${token}` } }),
                fetch(`${API_BASE_URL}/warehouse-types`, { headers: { 'Authorization': `Bearer ${token}` } })
            ]);
            if (companiesRes.ok) {
                const data = await companiesRes.json();
                setCompanies(data);
            }
            if (typesRes.ok) {
                const data = await typesRes.json();
                setWarehouseTypes(data);
            }
        } catch (err) {
            console.error(err);
        }
    };

    const fetchWarehouses = async () => {
        setLoading(true);
        setError(null);
        try {
            let url = `${API_BASE_URL}/warehouses?limit=1000`;
            if (companyFilter) url += `&company=${companyFilter}`;
            if (typeFilter) url += `&warehouse_type=${typeFilter}`;
            
            const response = await fetch(url, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (response.ok) {
                const data = await response.json();
                let filtered = data;
                
                if (statusFilter === "active") {
                    filtered = data.filter(w => !w.disabled);
                } else if (statusFilter === "inactive") {
                    filtered = data.filter(w => w.disabled);
                }
                
                const sorted = filtered.sort((a, b) => a.warehouse_name.localeCompare(b.warehouse_name));
                setWarehouses(sorted);
            } else {
                setError('Failed to fetch warehouses');
            }
        } catch (err) {
            console.error(err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteWarehouse = async (warehouseId, event) => {
        if (event) event.stopPropagation();

        const warehouseToDelete = warehouses.find(w => w.id === warehouseId);
        if (!warehouseToDelete) return;

        if (window.confirm(`Are you sure you want to delete "${warehouseToDelete.warehouse_name}"?`)) {
            setDeleteLoading(true);
            try {
                const response = await fetch(`${API_BASE_URL}/warehouses/${warehouseId}`, {
                    method: 'DELETE',
                    headers: { 'Authorization': `Bearer ${token}` }
                });

                if (!response.ok) throw new Error("Failed to delete");

                setWarehouses(prev => prev.filter(w => w.id !== warehouseId));
                setSuccessMessage('Warehouse deleted successfully');
                setShowSuccess(true);
                setTimeout(() => setShowSuccess(false), 3000);
            } catch (err) {
                console.error('Delete error:', err);
                setError(err.message);
            } finally {
                setDeleteLoading(false);
            }
        }
    };

    const handleSelectAll = (e) => {
        if (e.target.checked) {
            setSelectedWarehouses(filteredWarehouses.map(w => w.id));
            setShowBulkActions(true);
        } else {
            setSelectedWarehouses([]);
            setShowBulkActions(false);
        }
    };

    const handleSelectWarehouse = (warehouseId, e) => {
        e.stopPropagation();
        setSelectedWarehouses(prev => {
            const newSelection = prev.includes(warehouseId)
                ? prev.filter(id => id !== warehouseId)
                : [...prev, warehouseId];
            setShowBulkActions(newSelection.length > 0);
            return newSelection;
        });
    };

    const handleBulkDelete = async () => {
        if (window.confirm(`Delete ${selectedWarehouses.length} warehouse(s)?`)) {
            setDeleteLoading(true);
            try {
                for (const warehouseId of selectedWarehouses) {
                    await fetch(`${API_BASE_URL}/warehouses/${warehouseId}`, {
                        method: 'DELETE',
                        headers: { 'Authorization': `Bearer ${token}` }
                    });
                }
                setWarehouses(prev => prev.filter(w => !selectedWarehouses.includes(w.id)));
                setSelectedWarehouses([]);
                setShowBulkActions(false);
                setSuccessMessage(`${selectedWarehouses.length} warehouse(s) deleted successfully`);
                setShowSuccess(true);
                setTimeout(() => setShowSuccess(false), 3000);
            } catch (err) {
                console.error('Error bulk deleting warehouses:', err);
                setError(err.message);
            } finally {
                setDeleteLoading(false);
            }
        }
    };

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
        setIsFilterActive(Object.values({ ...filters, [name]: value }).some(v => v !== ''));
    };

    const clearFilters = () => {
        setFilters({ name: '', company: '', type: '' });
        setStatusFilter('all');
        setSearchTerm('');
        setCompanyFilter('');
        setTypeFilter('');
        setIsFilterActive(false);
        fetchWarehouses();
    };

    const getCompanyName = (companyId) => {
        const company = companies.find(c => c.id === companyId);
        return company ? company.company_name : companyId;
    };

    const getWarehouseTypeName = (typeId) => {
        const type = warehouseTypes.find(t => t.id === typeId);
        return type ? type.warehouse_type_name : typeId;
    };

    const getStatusClass = (disabled) => {
        return !disabled ? 'status-active' : 'status-inactive';
    };

    const filteredWarehouses = warehouses.filter(warehouse => {
        const matchesSearch = searchTerm === '' ||
            warehouse.warehouse_name?.toLowerCase().includes(searchTerm.toLowerCase());
        
        const matchesStatus = statusFilter === 'all' || 
            (statusFilter === 'active' && !warehouse.disabled) ||
            (statusFilter === 'inactive' && warehouse.disabled);
        
        const matchesName = filters.name === '' || 
            warehouse.warehouse_name?.toLowerCase().includes(filters.name.toLowerCase());
        
        const matchesCompany = filters.company === '' || 
            getCompanyName(warehouse.company)?.toLowerCase().includes(filters.company.toLowerCase());
        
        const matchesType = filters.type === '' || 
            getWarehouseTypeName(warehouse.warehouse_type)?.toLowerCase().includes(filters.type.toLowerCase());

        return matchesSearch && matchesStatus && matchesName && matchesCompany && matchesType;
    });

    // Kanban columns
    const kanbanColumns = {
        'Active': warehouses.filter(w => !w.disabled),
        'Inactive': warehouses.filter(w => w.disabled),
    };

    const getInitials = (name) => {
        return name ? name.substring(0, 2).toUpperCase() : 'WH';
    };

    if (loading && warehouses.length === 0) {
        return (
            <>
                <style>{css}</style>
                <div className="app-container">
                                        <div className="main-content">
                        <div className="loading-container"><div className="spinner" /></div>
                    </div>
                </div>
            </>
        );
    }

    if (error && warehouses.length === 0) {
        return (
            <>
                <style>{css}</style>
                <div className="app-container">
                                        <div className="main-content">
                        <div className="error-container">
                            <div className="error-message">
                                Error: {error}
                                <div><button className="retry-btn" onClick={fetchWarehouses}>Retry</button></div>
                            </div>
                        </div>
                    </div>
                </div>
            </>
        );
    }

    return (
        <>
            <style>{css}</style>
            <div className="app-container">
                
                <div className="main-content">
                    {/* Top Bar */}
                    <div className="top-bar">
                        <h2 className="page-title">{pluralize(getDoctypeAlias('Warehouse'))}</h2>
                        <div className="top-bar-actions">
                            <select className="view-dropdown" value={viewMode} onChange={(e) => setViewMode(e.target.value)}>
                                <option value="table">List View</option>
                                <option value="card">Card View</option>
                                <option value="kanban">Kanban View</option>
                            </select>

                            <button className="refresh-btn" onClick={fetchWarehouses}>
                                <RefreshCw size={16} /> Refresh
                            </button>

                            <button className="btn btn-primary" onClick={() => {
                                setIsEditing(false);
                                setEditData(null);
                                setShowCreateModal(true);
                            }}>
                                <Plus size={16} /> Add Warehouse
                            </button>
                        </div>
                    </div>

                    {/* Bulk Actions Bar */}
                    {showBulkActions && viewMode === 'table' && (
                        <div className="bulk-actions-bar">
                            <span className="selected-count">{selectedWarehouses.length} warehouses selected</span>
                            <div className="bulk-action-buttons">
                                <button className="btn btn-secondary" onClick={handleBulkDelete} disabled={deleteLoading}>
                                    Delete Selected
                                </button>
                                <button className="btn btn-secondary" onClick={() => setSelectedWarehouses([])}>
                                    Cancel
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Filter Bar */}
                    <div className="filter-bar">
                        <div className="filter-row">
                            <div className="filter-inputs">
                                <input
                                    type="text"
                                    name="name"
                                    className="filter-input-field"
                                    placeholder="Warehouse Name"
                                    value={filters.name}
                                    onChange={handleFilterChange}
                                />
                                <input
                                    type="text"
                                    name="company"
                                    className="filter-input-field"
                                    placeholder="Company"
                                    value={filters.company}
                                    onChange={handleFilterChange}
                                />
                                <input
                                    type="text"
                                    name="type"
                                    className="filter-input-field"
                                    placeholder="Warehouse Type"
                                    value={filters.type}
                                    onChange={handleFilterChange}
                                />

                                <select className="status-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                                    <option value="all">All Status</option>
                                    <option value="active">Active</option>
                                    <option value="inactive">Inactive</option>
                                </select>
                            </div>
                        </div>

                        <div className="filter-row">
                            <div className="filter-inputs">
                                <div className="search-wrapper" style={{ position: 'relative' }}>
                                    <Search size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                                    <input
                                        type="text"
                                        className="filter-input-field"
                                        placeholder="Search warehouses..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        style={{ width: '200px', paddingLeft: '32px' }}
                                    />
                                </div>

                                {isFilterActive && (
                                    <span className="active-filter" onClick={clearFilters}>
                                        Clear Filters ✕
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Table View */}
                    {viewMode === 'table' && (
                        <div className="table-container">
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th className="checkbox-cell">
                                            <input
                                                type="checkbox"
                                                onChange={handleSelectAll}
                                                checked={filteredWarehouses.length > 0 && selectedWarehouses.length === filteredWarehouses.length}
                                            />
                                        </th>
                                        <th>Warehouse Name</th>
                                        <th>Company</th>
                                        <th>Type</th>
                                        <th>Status</th>
                                        <th>Group</th>
                                        <th style={{ textAlign: 'right' }}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredWarehouses.map((warehouse) => (
                                        <tr key={warehouse.id} onClick={() => navigate(`/warehouses/${warehouse.id}`)}>
                                            <td className="checkbox-cell" onClick={(e) => e.stopPropagation()}>
                                                <input
                                                    type="checkbox"
                                                    checked={selectedWarehouses.includes(warehouse.id)}
                                                    onChange={(e) => handleSelectWarehouse(warehouse.id, e)}
                                                />
                                            </td>
                                            <td>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                    <Warehouse size={16} color="#6b7280" />
                                                    <span>{warehouse.warehouse_name}</span>
                                                </div>
                                            </td>
                                            <td>{getCompanyName(warehouse.company)}</td>
                                            <td>{getWarehouseTypeName(warehouse.warehouse_type) || '—'}</td>
                                            <td>
                                                <span className={`status-badge ${getStatusClass(warehouse.disabled)}`}>
                                                    {!warehouse.disabled ? 'Active' : 'Inactive'}
                                                </span>
                                            </td>
                                            <td>
                                                {warehouse.is_group && <span className="group-badge">Group</span>}
                                                {!warehouse.is_group && '—'}
                                            </td>
                                            <td style={{ textAlign: 'right' }} onClick={(e) => e.stopPropagation()}>
                                                <div className="table-meta" style={{ justifyContent: 'flex-end' }}>
                                                    <button
                                                        className="icon-btn"
                                                        onClick={() => navigate(`/warehouses/${warehouse.id}`)}
                                                        style={{ padding: '6px' }}
                                                        title="View"
                                                    >
                                                        <Eye size={16} />
                                                    </button>
                                                    <button
                                                        className="icon-btn"
                                                        onClick={() => {
                                                            setEditData(warehouse);
                                                            setIsEditing(true);
                                                            setShowCreateModal(true);
                                                        }}
                                                        style={{ padding: '6px' }}
                                                        title="Edit"
                                                    >
                                                        <Edit3 size={16} />
                                                    </button>
                                                    <button
                                                        className="icon-btn"
                                                        onClick={(e) => handleDeleteWarehouse(warehouse.id, e)}
                                                        disabled={deleteLoading}
                                                        style={{ padding: '6px', color: '#dc3545' }}
                                                        title="Delete"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>

                            {filteredWarehouses.length === 0 && (
                                <div className="empty-state">
                                    No warehouses found. Click "Add Warehouse" to create one.
                                </div>
                            )}
                        </div>
                    )}

                    {/* Card View */}
                    {viewMode === 'card' && (
                        <div className="card-grid">
                            {filteredWarehouses.map((warehouse) => {
                                const company = getCompanyName(warehouse.company);
                                const type = getWarehouseTypeName(warehouse.warehouse_type);
                                return (
                                    <div key={warehouse.id} className="warehouse-card" onClick={() => navigate(`/warehouses/${warehouse.id}`)}>
                                        <div className="card-header">
                                            <div className="card-avatar">{getInitials(warehouse.warehouse_name)}</div>
                                            <div className="card-title">
                                                <h3>{warehouse.warehouse_name}</h3>
                                                <p>{company}</p>
                                            </div>
                                        </div>
                                        <div className="card-details">
                                            <div className="detail-item">
                                                <div className="detail-label">Type</div>
                                                <div className="detail-value">{type || '—'}</div>
                                            </div>
                                            <div className="detail-item">
                                                <div className="detail-label">Status</div>
                                                <div className="detail-value">
                                                    <span className={`status-badge ${getStatusClass(warehouse.disabled)}`}>
                                                        {!warehouse.disabled ? 'Active' : 'Inactive'}
                                                    </span>
                                                </div>
                                            </div>
                                            {warehouse.email_id && (
                                                <div className="detail-item">
                                                    <div className="detail-label">Email</div>
                                                    <div className="detail-value">
                                                        <Mail size={12} style={{ display: 'inline', marginRight: '4px' }} />
                                                        {warehouse.email_id}
                                                    </div>
                                                </div>
                                            )}
                                            {warehouse.phone_no && (
                                                <div className="detail-item">
                                                    <div className="detail-label">Phone</div>
                                                    <div className="detail-value">
                                                        <Phone size={12} style={{ display: 'inline', marginRight: '4px' }} />
                                                        {warehouse.phone_no}
                                                    </div>
                                                </div>
                                            )}
                                            {(warehouse.city || warehouse.state) && (
                                                <div className="detail-item">
                                                    <div className="detail-label">Location</div>
                                                    <div className="detail-value">
                                                        <MapPin size={12} style={{ display: 'inline', marginRight: '4px' }} />
                                                        {[warehouse.city, warehouse.state].filter(Boolean).join(', ')}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                        <div className="card-footer">
                                            {warehouse.is_group && <span className="group-badge">Group Warehouse</span>}
                                            <div style={{ display: 'flex', gap: '8px' }}>
                                                <button
                                                    className="icon-btn"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setEditData(warehouse);
                                                        setIsEditing(true);
                                                        setShowCreateModal(true);
                                                    }}
                                                    style={{ padding: '6px' }}
                                                >
                                                    <Edit3 size={14} />
                                                </button>
                                                <button
                                                    className="icon-btn"
                                                    onClick={(e) => handleDeleteWarehouse(warehouse.id, e)}
                                                    disabled={deleteLoading}
                                                    style={{ padding: '6px', color: '#dc3545' }}
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                            {filteredWarehouses.length === 0 && (
                                <div className="empty-state">No warehouses found</div>
                            )}
                        </div>
                    )}

                    {/* Kanban View */}
                    {viewMode === 'kanban' && (
                        <div className="kanban-board">
                            {Object.entries(kanbanColumns).map(([status, statusWarehouses]) => (
                                <div key={status} className="kanban-column">
                                    <div className="column-header">
                                        <span>
                                            {status === 'Active' ? '✅' : '⛔'} {status}
                                        </span>
                                        <span className="column-count">{statusWarehouses.length}</span>
                                    </div>
                                    <div className="column-cards">
                                        {statusWarehouses.map(warehouse => (
                                            <div key={warehouse.id} className="kanban-card">
                                                <div className="kanban-card-header">
                                                    <div className="kanban-card-content" onClick={() => navigate(`/warehouses/${warehouse.id}`)}>
                                                        <div className="kanban-card-title">{warehouse.warehouse_name}</div>
                                                        <div className="kanban-card-company">
                                                            <Building2 size={12} /> {getCompanyName(warehouse.company)}
                                                        </div>
                                                        <div className="kanban-card-value">
                                                            {getWarehouseTypeName(warehouse.warehouse_type) || 'No Type'}
                                                        </div>
                                                    </div>
                                                    <button
                                                        className="icon-btn"
                                                        onClick={(e) => handleDeleteWarehouse(warehouse.id, e)}
                                                        disabled={deleteLoading}
                                                        style={{ padding: '4px', color: '#dc3545' }}
                                                    >
                                                        <Trash2 size={14} />
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Create/Edit Modal */}
            {showCreateModal && (
                <WarehouseModal
                    isOpen={showCreateModal}
                    onClose={() => {
                        setShowCreateModal(false);
                        handleModalClose();
                    }}
                    onSubmit={() => {
                        setShowCreateModal(false);
                        if (location.state && location.state.returnUrl) {
                            navigate(location.state.returnUrl);
                        } else {
                            fetchWarehouses();
                        }
                    }}
                    initialData={editData}
                    isEditing={isEditing}
                />
            )}

            {/* Success Toast */}
            {showSuccess && (
                <div style={{
                    position: 'fixed', bottom: 24, right: 24,
                    background: '#f8f9fa',
                    color: '#495057',
                    padding: '10px 20px', borderRadius: '8px', fontSize: '13px', fontWeight: '500',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.08)', border: '1px solid #e9ecef',
                    animation: 'fadeIn 0.3s ease', zIndex: 1000,
                }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <CheckCircle2 size={16} color="#34a853" />
                        {successMessage}
                    </span>
                </div>
            )}
        </>
    );

    function handleModalClose() {
        sessionStorage.removeItem('warehouseModalIsOpen');
        sessionStorage.removeItem('warehouseModalFormData');
        sessionStorage.removeItem('navigatingFromWarehouseModal');
    }
}
