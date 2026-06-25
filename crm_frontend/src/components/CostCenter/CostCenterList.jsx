import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
    Plus, 
    Trash2, 
    MoreHorizontal, 
    RefreshCw, 
    Settings, 
    X 
} from 'lucide-react';
import { API_BASE_URL } from '../../config';
import Sidebar from "../Sidebar"; 

// Embedded CSS
const listCss = `
    .cc-page-wrapper {
        flex: 1;
        overflow-y: auto;
        padding: 24px 32px;
        background: #f8fafc;
        font-family: 'Inter', -apple-system, sans-serif;
    }

    /* Headers */
    .cc-header-top {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 20px;
    }
    .cc-title { font-size: 22px; font-weight: 700; color: #0f172a; margin: 0; }
    
    .cc-actions-top {
        display: flex;
        align-items: center;
        gap: 12px;
    }
    .cc-btn-primary {
        background: #059669; color: white; padding: 8px 20px; border: none;
        border-radius: 6px; font-size: 14px; font-weight: 600; cursor: pointer;
        display: flex; align-items: center; gap: 8px; transition: all 0.2s;
    }
    .cc-btn-primary:hover { background: #047857; transform: translateY(-1px); }
    .cc-btn-outline {
        background: white; color: #475569; padding: 8px 12px; border: 1px solid #e2e8f0;
        border-radius: 6px; font-size: 13px; font-weight: 500; cursor: pointer;
        display: flex; align-items: center; gap: 6px; transition: all 0.2s;
    }
    .cc-btn-outline:hover { background: #f8fafc; border-color: #94a3b8; }

    /* Filter Section */
    .cc-filter-container {
        background: white; border-radius: 12px; border: 1px solid #e2e8f0;
        padding: 16px; box-shadow: 0 1px 2px rgba(0,0,0,0.02); margin-bottom: 24px;
        display: flex; flex-wrap: wrap; gap: 12px; align-items: center;
    }
    .cc-filter-input {
        border: 1px solid #e2e8f0; border-radius: 8px; padding: 8px 14px;
        font-size: 13px; color: #1e293b; outline: none; background: white; transition: all 0.2s;
        min-width: 140px; height: 40px;
    }
    .cc-filter-input:focus { border-color: #059669; box-shadow: 0 0 0 3px rgba(5, 150, 105, 0.1); }
    .cc-filter-select { min-width: 140px; height: 40px; }

    /* Dropdown Menu */
    .cc-dropdown-wrapper { position: relative; }
    .cc-dropdown-menu {
        position: absolute; right: 0; top: calc(100% + 8px);
        background: white; border: 1px solid #e2e8f0; border-radius: 10px;
        box-shadow: 0 10px 25px rgba(0,0,0,0.08); min-width: 200px; z-index: 100;
        padding: 6px; display: flex; flex-direction: column; animation: fadeIn 0.2s ease;
    }
    .cc-dropdown-item {
        padding: 10px 14px; font-size: 13px; font-weight: 500; color: #334155;
        cursor: pointer; border-radius: 6px; display: flex; align-items: center; gap: 10px;
        transition: all 0.15s;
    }
    .cc-dropdown-item:hover { background: #f1f5f9; }
    .cc-dropdown-item.danger { color: #dc2626; }
    .cc-dropdown-item.danger:hover { background: #fef2f2; }

    @keyframes fadeIn { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: translateY(0); } }

    /* Table */
    .cc-table-wrapper {
        background: white; border-radius: 12px; border: 1px solid #e2e8f0;
        overflow: hidden; box-shadow: 0 1px 2px rgba(0,0,0,0.02);
    }
    .cc-table { width: 100%; border-collapse: collapse; font-size: 13px; }
    .cc-table th {
        text-align: left; padding: 14px 16px; background: #f8fafc;
        color: #64748b; font-weight: 600; text-transform: uppercase; font-size: 11px; letter-spacing: 0.5px;
        border-bottom: 1px solid #e2e8f0;
    }
    .cc-table td { padding: 14px 16px; border-bottom: 1px solid #f1f5f9; color: #1e293b; }
    .cc-table tr:hover td { background: #fafbfc; }
    .cc-table tr:last-child td { border-bottom: none; }

    /* Status Badges */
    .cc-badge { padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 500; display: inline-block; }
    .cc-badge-active { background: #dcfce7; color: #166534; }
    .cc-badge-group { background: #dbeafe; color: #1e40af; }
    .cc-badge-disabled { background: #fee2e2; color: #991b1b; }

    /* Action Icons */
    .cc-action-btn {
        background: none; border: none; cursor: pointer; color: #94a3b8;
        padding: 4px; border-radius: 4px; transition: all 0.15s;
    }
    .cc-action-btn:hover { color: #059669; background: #f0fdf4; }
    .cc-action-btn.danger:hover { color: #dc2626; background: #fef2f2; }

    /* Checkbox */
    .cc-checkbox { width: 16px; height: 16px; accent-color: #059669; cursor: pointer; }
`;

export default function CostCenterList() {
    const navigate = useNavigate();
    const token = localStorage.getItem('access_token') || localStorage.getItem('token');
    const moreOptionsRef = useRef(null);

    const [costCenters, setCostCenters] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showMoreMenu, setShowMoreMenu] = useState(false);

    // Bulk Selection State
    const [selectedIds, setSelectedIds] = useState([]);

    // Filter States
    const [filters, setFilters] = useState({
        id: '',
        name: '',
        company: '',
        status: 'All Status'
    });

    // 🔹 ADDED: Company lookup states
    const [companies, setCompanies] = useState([]);
    const [companiesData, setCompaniesData] = useState([]);

    const fetchCompanies = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/companies?limit=500`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                const dataArray = Array.isArray(data) ? data : data.data || [];
                setCompaniesData(dataArray);
                setCompanies(dataArray.map(c => c.company_name));
            }
        } catch (e) { console.error("Failed to fetch companies:", e); }
    };

    const fetchCostCenters = async () => {
        setLoading(true);
        try {
            const res = await fetch(`${API_BASE_URL}/cost-centers?limit=500`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setCostCenters(Array.isArray(data) ? data : []);
                setSelectedIds([]); // Clear selection on refresh
            }
        } catch (err) {
            console.error("Failed to fetch cost centers:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCompanies(); // 🔹 Fetch companies first
        fetchCostCenters();

        const handleClickOutside = (e) => {
            if (moreOptionsRef.current && !moreOptionsRef.current.contains(e.target)) {
                setShowMoreMenu(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Filter Logic
    const filteredCostCenters = costCenters.filter(cc => {
        const idMatch = filters.id ? cc.id?.toString().toLowerCase().includes(filters.id.toLowerCase()) : true;
        const nameMatch = filters.name ? cc.cost_center_name?.toLowerCase().includes(filters.name.toLowerCase()) : true;
        const companyMatch = filters.company ? companiesData.find(c => c.id === cc.company_id)?.company_name?.toLowerCase().includes(filters.company.toLowerCase()) : true;
        let statusMatch = true;
        if (filters.status === 'Active') statusMatch = !cc.disabled;
        else if (filters.status === 'Disabled') statusMatch = cc.disabled;
        else if (filters.status === 'Group') statusMatch = cc.is_group;
        else if (filters.status === 'Leaf') statusMatch = !cc.is_group;
        return idMatch && nameMatch && companyMatch && statusMatch;
    });

    const handleDelete = async (id, name) => {
        if (!window.confirm(`Are you sure you want to delete "${name}"?`)) return;
        try {
            const res = await fetch(`${API_BASE_URL}/cost-centers/${id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                fetchCostCenters();
            } else {
                alert('Failed to delete cost center.');
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleBulkDelete = async () => {
        if (selectedIds.length === 0) return;
        if (!window.confirm(`Are you sure you want to delete ${selectedIds.length} selected cost center(s)?`)) return;
        
        try {
            // Run deletions sequentially
            for (const id of selectedIds) {
                await fetch(`${API_BASE_URL}/cost-centers/${id}`, {
                    method: 'DELETE',
                    headers: { Authorization: `Bearer ${token}` }
                });
            }
            fetchCostCenters();
        } catch (err) {
            console.error("Bulk delete error:", err);
            alert("Failed to delete some items.");
        }
    };

    const toggleSelection = (id) => {
        setSelectedIds(prev => 
            prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
        );
    };

    const toggleAllSelection = () => {
        if (selectedIds.length === filteredCostCenters.length) {
            setSelectedIds([]);
        } else {
            setSelectedIds(filteredCostCenters.map(cc => cc.id));
        }
    };

    const handleFilterChange = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value }));
    };

    // Helper to get status badge color
    const getStatusBadge = (cc) => {
        if (cc.disabled) return 'cc-badge-disabled';
        if (cc.is_group) return 'cc-badge-group';
        return 'cc-badge-active';
    };

    const getStatusLabel = (cc) => {
        if (cc.disabled) return 'Disabled';
        if (cc.is_group) return 'Group';
        return 'Active';
    };

    return (
        <>
            <style>{listCss}</style>
            <div style={{ display: 'flex', height: '100vh', background: '#f8fafc' }}>
                
                <Sidebar currentModule="accounting" />

                <div className="cc-page-wrapper">
                    
                    <div className="cc-header-top">
                        <h1 className="cc-title">Cost Centers</h1>
                        <div className="cc-actions-top">
                            <div className="cc-dropdown-wrapper" ref={moreOptionsRef}>
                                <button className="cc-btn-outline" onClick={() => setShowMoreMenu(!showMoreMenu)}>
                                    <MoreHorizontal size={16} />
                                </button>
                                {showMoreMenu && (
                                    <div className="cc-dropdown-menu">
                                        <div className="cc-dropdown-item">
                                            <Settings size={16} /> Customize
                                        </div>
                                        {selectedIds.length > 0 && (
                                            <div className="cc-dropdown-item danger" onClick={() => { handleBulkDelete(); setShowMoreMenu(false); }}>
                                                <Trash2 size={16} /> Delete Selected ({selectedIds.length})
                                            </div>
                                        )}
                                        <div className="cc-dropdown-item" onClick={() => { setSelectedIds([]); setShowMoreMenu(false); }}>
                                            <X size={16} /> Clear Selection
                                        </div>
                                    </div>
                                )}
                            </div>

                            <button className="cc-btn-outline" onClick={fetchCostCenters}>
                                <RefreshCw size={16} /> 
                            </button>

                            <button className="cc-btn-primary" onClick={() => navigate('/cost-centers/new')}>
                                <Plus size={16} /> Add Cost Center
                            </button>
                        </div>
                    </div>

                    <div className="cc-filter-container">
                        <input 
                            type="text" 
                            className="cc-filter-input" 
                            placeholder="ID" 
                            value={filters.id}
                            onChange={(e) => handleFilterChange('id', e.target.value)}
                        />
                        <input 
                            type="text" 
                            className="cc-filter-input" 
                            placeholder="Cost Center Name" 
                            value={filters.name}
                            onChange={(e) => handleFilterChange('name', e.target.value)}
                        />
                        <input 
                            type="text" 
                            className="cc-filter-input" 
                            placeholder="Company" 
                            value={filters.company}
                            onChange={(e) => handleFilterChange('company', e.target.value)}
                        />
                        <select 
                            className="cc-filter-input cc-filter-select" 
                            value={filters.status}
                            onChange={(e) => handleFilterChange('status', e.target.value)}
                        >
                            <option value="All Status">All Status</option>
                            <option value="Active">Active</option>
                            <option value="Disabled">Disabled</option>
                            <option value="Group">Group</option>
                            <option value="Leaf">Leaf</option>
                        </select>
                        
                        <input 
                            type="text" 
                            className="cc-filter-input" 
                            placeholder="Search cost centers..." 
                            style={{ flex: 1, minWidth: '200px' }}
                        />
                    </div>

                    <div className="cc-table-wrapper">
                        <table className="cc-table">
                            <thead>
                                <tr>
                                    <th style={{ width: '40px' }}>
                                        <input 
                                            type="checkbox" 
                                            className="cc-checkbox"
                                            checked={selectedIds.length === filteredCostCenters.length && filteredCostCenters.length > 0}
                                            onChange={toggleAllSelection}
                                        />
                                    </th>
                                    <th>Cost Center Name</th>
                                    <th>Status</th>
                                    <th>ID</th>
                                    <th>Company</th>
                                    <th style={{ textAlign: 'right', paddingRight: '24px' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr><td colSpan="6" style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>Loading cost centers...</td></tr>
                                ) : filteredCostCenters.length === 0 ? (
                                    <tr><td colSpan="6" style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>No cost centers found matching your filters.</td></tr>
                                ) : (
                                    filteredCostCenters.map(cc => (
                                        <tr 
                                            key={cc.id} 
                                            style={{ cursor: 'pointer' }}
                                            onClick={() => navigate(`/cost-centers/${cc.id}`)}
                                        >
                                            {/* Stop propagation so clicking the checkbox doesn't trigger row click */}
                                            <td onClick={(e) => e.stopPropagation()}>
                                                <input 
                                                    type="checkbox" 
                                                    className="cc-checkbox"
                                                    checked={selectedIds.includes(cc.id)}
                                                    onChange={() => toggleSelection(cc.id)}
                                                />
                                            </td>
                                            <td style={{ fontWeight: 500 }}>{cc.cost_center_name}</td>
                                            <td>
                                                <span className={`cc-badge ${getStatusBadge(cc)}`}>
                                                    {getStatusLabel(cc)}
                                                </span>
                                            </td>
                                            <td style={{ color: '#64748b', fontFamily: 'monospace' }}>
                                                {cc.cost_center_number || cc.id}
                                            </td>
                                            
                                            {/* 🔹 UPDATED COMPANY CELL: Lookup name from companiesData by ID */}
                                            <td>
                                                {companiesData.find(c => c.id === cc.company_id)?.company_name || '—'}
                                            </td>

                                            <td style={{ textAlign: 'right', paddingRight: '24px', display: 'flex', justifyContent: 'flex-end', gap: '4px' }}>
                                                {/* 🔹 REMOVED PENCIL ICON. Only Delete button remains */}
                                                <button 
                                                    className="cc-action-btn danger" 
                                                    onClick={(e) => {
                                                        e.stopPropagation(); // Prevent row navigation
                                                        handleDelete(cc.id, cc.cost_center_name);
                                                    }} 
                                                    title="Delete"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </>
    );
}