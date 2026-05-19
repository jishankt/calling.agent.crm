import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
    Plus,
    Search,
    Trash2,
    RefreshCw,
    MoreHorizontal,
    Folder,
    Users
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import CustomerGroupModal from "./CustomerGroupModal";
import Sidebar from "../Sidebar";

export default function CustomerGroupList({ currentModule, onModuleChange }) {
    const navigate = useNavigate();
    const [groups, setGroups] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedGroups, setSelectedGroups] = useState([]);
    const [selectAll, setSelectAll] = useState(false);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editData, setEditData] = useState(null);
    const [error, setError] = useState("");

    const token = localStorage.getItem('access_token') || localStorage.getItem('token');

    useEffect(() => {
        fetchGroups();
    }, []);

    const fetchGroups = async () => {
        setLoading(true);
        try {
            const response = await fetch(`${API_BASE_URL}/customer-groups`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (response.ok) {
                const data = await response.json();
                const sorted = data.sort((a, b) => {
                    if (a.group_name === "All Customer Groups") return 1;
                    if (b.group_name === "All Customer Groups") return -1;
                    return a.group_name.localeCompare(b.group_name);
                });
                setGroups(sorted);
                setSelectedGroups([]);
                setSelectAll(false);
            } else {
                setError('Failed to fetch customer groups');
            }
        } catch (err) {
            console.error(err);
            setError('Error connecting to server');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id, name, e) => {
        e.stopPropagation();
        if (!window.confirm(`Are you sure you want to delete "${name}"?`)) return;

        try {
            const response = await fetch(`${API_BASE_URL}/customer-groups/${id}`, {
                method: "DELETE",
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (response.ok) {
                fetchGroups();
            } else {
                const errorData = await response.json();
                setError(errorData.detail || 'Failed to delete');
            }
        } catch (err) {
            console.error(err);
            setError('Error deleting customer group');
        }
    };

    const handleBulkDelete = async () => {
        if (selectedGroups.length === 0) return;
        if (!window.confirm(`Delete ${selectedGroups.length} selected group(s)?`)) return;

        try {
            let hasError = false;
            for (const id of selectedGroups) {
                const response = await fetch(`${API_BASE_URL}/customer-groups/${id}`, {
                    method: "DELETE",
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (!response.ok) hasError = true;
            }
            if (hasError) {
                setError('Some groups could not be deleted');
            }
            fetchGroups();
            setSelectedGroups([]);
            setSelectAll(false);
        } catch (err) {
            console.error(err);
            setError('Error deleting groups');
        }
    };

    const filteredGroups = groups.filter(group =>
        group.group_name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // ✅ FIXED: Handle select all without useEffect
    const handleSelectAll = () => {
        if (selectAll) {
            setSelectedGroups([]);
        } else {
            setSelectedGroups(filteredGroups.map(g => g.id));
        }
        setSelectAll(!selectAll);
    };

    const toggleSelect = (id) => {
        setSelectedGroups(prev =>
            prev.includes(id) ? prev.filter(g => g !== id) : [...prev, id]
        );
        setSelectAll(false);
    };

    const getParentName = (parentId) => {
        if (!parentId) return "—";
        const parent = groups.find(g => g.id === parentId);
        return parent ? parent.group_name : "—";
    };

    const formatRelativeTime = (dateString) => {
        if (!dateString) return '—';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    };

    useEffect(() => {
        const wasModalOpen = sessionStorage.getItem('customerGroupModalIsOpen') === 'true';
        const wasNavigating = sessionStorage.getItem('navigatingFromCustomerGroupModal') === 'true';

        if (wasModalOpen && wasNavigating) {
            // Restore modal open state — CustomerGroupModal will restore form data itself
            setShowCreateModal(true);
        }
    }, []); // runs once on mount = runs when user navigates back to this page

    // ✅ BULLETPROOF NAVIGATION FUNCTION
    const handleRowClick = (id) => {
        console.log("Row clicked, navigating to:", id);

        // Use navigate with replace to avoid history issues
        navigate(`/customer-groups/${id}`, { replace: false });

        // Fallback: if navigation doesn't work, use window.location
        setTimeout(() => {
            if (window.location.pathname !== `/customer-groups/${id}`) {
                console.log("Fallback navigation triggered");
                window.location.href = `/customer-groups/${id}`;
            }
        }, 500);
    };

    return (
        <>
            <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

        .app-container {
          display: flex;
          height: calc(100vh - 72px);
          overflow: hidden;
          background: #f8fafc;
        }

        .main-content {
          flex: 1;
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }

        .page-container {
          padding: 24px 32px;
          height: 100%;
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }

        .top-bar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;
          flex-shrink: 0;
        }

        .page-title {
          font-size: 22px;
          font-weight: 600;
          color: #111827;
          margin: 0;
        }

        .top-bar-actions {
          display: flex;
          gap: 8px;
          align-items: center;
        }

        .btn {
          padding: 8px 16px;
          border-radius: 6px;
          font-size: 13px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s;
          border: none;
          font-family: 'Inter', sans-serif;
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }

        .btn-primary {
          background: #111827;
          color: white;
        }

        .btn-primary:hover {
          background: #1f2937;
        }

        .btn-danger {
          background: #ef4444;
          color: white;
        }

        .btn-danger:hover {
          background: #dc2626;
        }

        .btn-danger:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .btn-secondary {
          background: white;
          border: 1px solid #e5e7eb;
          color: #374151;
        }

        .btn-secondary:hover {
          background: #f9fafb;
          border-color: #d1d5db;
        }

        .icon-btn {
          width: 36px;
          height: 36px;
          border-radius: 6px;
          border: 1px solid #e5e7eb;
          background: white;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          color: #6b7280;
          transition: all 0.15s;
        }

        .icon-btn:hover {
          background: #f9fafb;
          border-color: #d1d5db;
          color: #374151;
        }

        .bulk-actions-bar {
          background: #fef3c7;
          padding: 10px 16px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid #e5e7eb;
          flex-shrink: 0;
          margin-bottom: 16px;
          border-radius: 8px;
        }

        .selected-count {
          font-size: 13px;
          font-weight: 500;
          color: #d97706;
        }

        .bulk-action-buttons {
          display: flex;
          gap: 8px;
        }

        .filter-bar {
          background: white;
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          padding: 12px 16px;
          margin-bottom: 16px;
          display: flex;
          align-items: center;
          gap: 12px;
          flex-shrink: 0;
          flex-wrap: wrap;
        }

        .filter-search {
          display: flex;
          align-items: center;
          gap: 8px;
          background: #f3f4f6;
          border-radius: 4px;
          padding: 0 12px;
          height: 36px;
        }

        .filter-search input {
          border: none;
          background: transparent;
          outline: none;
          font-size: 13px;
          color: #111827;
          width: 150px;
        }

        .filter-search input::placeholder {
          color: #9ca3af;
        }

        .filter-sort {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 6px 12px;
          border-radius: 4px;
          border: 1px solid #e5e7eb;
          background: white;
          font-size: 13px;
          color: #374151;
          cursor: pointer;
          height: 36px;
          margin-left: auto;
        }

        .filter-sort:hover {
          background: #f9fafb;
        }

        .table-container {
          flex: 1;
          overflow: auto;
          background: white;
          border: 1px solid #e5e7eb;
          border-radius: 8px;
        }

        .data-table {
          width: 100%;
          border-collapse: collapse;
        }

        .data-table th {
          padding: 12px 16px;
          text-align: left;
          font-size: 12px;
          font-weight: 600;
          color: #6b7280;
          background: #f9fafb;
          border-bottom: 1px solid #e5e7eb;
          position: sticky;
          top: 0;
          z-index: 10;
        }

        .data-table td {
          padding: 12px 16px;
          font-size: 14px;
          color: #111827;
          border-bottom: 1px solid #f3f4f6;
        }

        .data-table tr:hover {
          background: #f9fafb;
          cursor: pointer;
        }

        .data-table tr:last-child td {
          border-bottom: none;
        }

        .checkbox-col {
          width: 36px;
        }

        .checkbox-col input {
          width: 16px;
          height: 16px;
          accent-color: #111827;
          cursor: pointer;
        }

        .group-name-cell {
          font-weight: 500;
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .group-icon {
          width: 32px;
          height: 32px;
          border-radius: 6px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .group-icon-folder {
          background: #fef3c7;
          color: #d97706;
        }

        .group-icon-leaf {
          background: #eef2ff;
          color: #4361ee;
        }

        .parent-col {
          color: #6b7280;
        }

        .status-badge {
          display: inline-flex;
          align-items: center;
          padding: 4px 10px;
          border-radius: 12px;
          font-size: 12px;
          font-weight: 500;
        }

        .date-col {
          display: flex;
          align-items: center;
          gap: 12px;
          color: #6b7280;
          font-size: 13px;
          justify-content: flex-end;
        }

        .action-cell {
          display: flex;
          gap: 4px;
          justify-content: flex-end;
        }

        .action-btn {
          padding: 4px;
          border: none;
          background: transparent;
          cursor: pointer;
          color: #6b7280;
          border-radius: 4px;
          transition: all 0.15s;
        }

        .action-btn:hover {
          background: #f3f4f6;
          color: #111827;
        }

        .action-btn-delete:hover {
          background: #fef2f2;
          color: #ef4444;
        }

        .loading-container {
          display: flex;
          justify-content: center;
          align-items: center;
          height: 100%;
        }

        .spinner {
          border: 3px solid #f3f4f6;
          border-top: 3px solid #111827;
          border-radius: 50%;
          width: 40px;
          height: 40px;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        .error-banner {
          background: #fef2f2;
          color: #991b1b;
          padding: 10px 16px;
          border-radius: 6px;
          margin-bottom: 16px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .empty-state {
          padding: 60px;
          text-align: center;
          color: #6b7280;
        }

        @media (max-width: 768px) {
          .page-container {
            padding: 16px;
          }
          .filter-bar {
            flex-wrap: wrap;
          }
          .filter-sort {
            margin-left: 0;
          }
          .top-bar {
            flex-direction: column;
            align-items: stretch;
            gap: 12px;
          }
          .top-bar-actions {
            flex-wrap: wrap;
          }
        }
      `}</style>

            <div className="app-container">
                <Sidebar currentModule={currentModule} onModuleChange={onModuleChange} />
                <div className="main-content">
                    <div className="page-container">

                        {/* Top Bar */}
                        <div className="top-bar">
                            <h1 className="page-title">Customer Groups</h1>
                            <div className="top-bar-actions">
                                <button className="icon-btn" onClick={fetchGroups} title="Refresh">
                                    <RefreshCw size={16} />
                                </button>
                                <button className="icon-btn" title="More Actions">
                                    <MoreHorizontal size={16} />
                                </button>
                                <button className="btn btn-primary" onClick={() => {
                                    setIsEditing(false);
                                    setEditData(null);
                                    setShowCreateModal(true);
                                }}>
                                    <Plus size={16} />
                                    Add Customer Group
                                </button>
                            </div>
                        </div>

                        {/* Bulk Actions Bar */}
                        {selectedGroups.length > 0 && (
                            <div className="bulk-actions-bar">
                                <span className="selected-count">{selectedGroups.length} groups selected</span>
                                <div className="bulk-action-buttons">
                                    <button className="btn btn-danger" onClick={handleBulkDelete}>
                                        Delete Selected
                                    </button>
                                    <button className="btn btn-secondary" onClick={() => setSelectedGroups([])}>
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Filter Bar */}
                        <div className="filter-bar">
                            <div className="filter-search">
                                <Search size={14} color="#9ca3af" />
                                <input
                                    type="text"
                                    placeholder="Search groups..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                            <button className="filter-sort">
                                <span>Last Updated On</span>
                            </button>
                        </div>

                        {error && (
                            <div className="error-banner">
                                <span>⚠️ {error}</span>
                                <button onClick={() => setError('')}>×</button>
                            </div>
                        )}

                        {/* Table */}
                        <div className="table-container">
                            {loading ? (
                                <div className="loading-container">
                                    <div className="spinner"></div>
                                </div>
                            ) : (
                                <table className="data-table">
                                    <thead>
                                        <tr>
                                            <th className="checkbox-col">
                                                <input
                                                    type="checkbox"
                                                    checked={selectAll && filteredGroups.length > 0 && selectedGroups.length === filteredGroups.length}
                                                    onChange={handleSelectAll}
                                                />
                                            </th>
                                            <th>Group Name</th>
                                            <th>Parent Group</th>
                                            <th>Type</th>
                                            <th style={{ textAlign: 'right' }}>Last Updated</th>
                                            <th style={{ width: '80px', textAlign: 'right' }}>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredGroups.map((group) => (
                                            <tr
                                                key={group.id}
                                                onClick={() => handleRowClick(group.id)}
                                                style={{ cursor: 'pointer' }}
                                            >
                                                <td className="checkbox-col" onClick={(e) => e.stopPropagation()}>
                                                    <input
                                                        type="checkbox"
                                                        checked={selectedGroups.includes(group.id)}
                                                        onChange={() => toggleSelect(group.id)}
                                                    />
                                                </td>
                                                <td>
                                                    <div className="group-name-cell">
                                                        <div className={`group-icon ${group.is_group ? 'group-icon-folder' : 'group-icon-leaf'}`}>
                                                            {group.is_group ? <Folder size={16} /> : <Users size={16} />}
                                                        </div>
                                                        <span>{group.group_name}</span>
                                                    </div>
                                                </td>
                                                <td className="parent-col">{getParentName(group.parent_group_id)}</td>
                                                <td>
                                                    <span className={`status-badge ${group.is_group ? 'group-icon-folder' : 'group-icon-leaf'}`}>
                                                        {group.is_group ? 'Folder' : 'Leaf'}
                                                    </span>
                                                </td>
                                                <td style={{ textAlign: 'right', color: '#6b7280', fontSize: '13px' }}>
                                                    {formatRelativeTime(group.updated_at || group.created_at)}
                                                </td>
                                                <td style={{ textAlign: 'right' }}>
                                                    <div className="action-cell" onClick={(e) => e.stopPropagation()}>
                                                        <button
                                                            className="action-btn"
                                                            onClick={() => {
                                                                setEditData(group);
                                                                setIsEditing(true);
                                                                setShowCreateModal(true);
                                                            }}
                                                            title="Edit"
                                                        >
                                                            <MoreHorizontal size={16} />
                                                        </button>
                                                        <button
                                                            className="action-btn action-btn-delete"
                                                            onClick={(e) => handleDelete(group.id, group.group_name, e)}
                                                            title="Delete"
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                        {filteredGroups.length === 0 && (
                                            <tr>
                                                <td colSpan="6" style={{ padding: '60px', textAlign: 'center', color: '#6b7280' }}>
                                                    No customer groups found. Click "Add Customer Group" to create one.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            )}
                        </div>

                    </div>
                </div>
            </div>

            {/* Create/Edit Modal */}
            {showCreateModal && (
                <CustomerGroupModal
                    isOpen={showCreateModal}
                    onClose={() => setShowCreateModal(false)}
                    onSubmit={() => {
                        setShowCreateModal(false);
                        fetchGroups();
                    }}
                    initialData={editData}
                    isEditing={isEditing}
                />
            )}
        </>
    );
}