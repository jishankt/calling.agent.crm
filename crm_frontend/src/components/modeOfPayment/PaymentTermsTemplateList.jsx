import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
    Plus,
    Search,
    Trash2,
    RefreshCw,
    Edit,
    CheckCircle2,
    XCircle,
    Calendar,
    Percent,
    Layers,
    Trash
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import PaymentTermsTemplateModal from "./PaymentTermsTemplateModal";
import Sidebar from "../Sidebar";

export default function PaymentTermsTemplateList({ currentModule, onModuleChange }) {
    const navigate = useNavigate();
    const [templates, setTemplates] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editData, setEditData] = useState(null);
    const [error, setError] = useState("");
    const [filterActive, setFilterActive] = useState("all");
    const [selectedTemplates, setSelectedTemplates] = useState(new Set());
    const [isBulkDeleting, setIsBulkDeleting] = useState(false);

    const token = localStorage.getItem('access_token') || localStorage.getItem('token');

    useEffect(() => {
        fetchTemplates();
    }, [filterActive]);

    const fetchTemplates = async () => {
        setLoading(true);
        try {
            let url = `${API_BASE_URL}/payment-terms-templates`;
            if (filterActive === "active") {
                url = `${API_BASE_URL}/payment-terms-templates?is_active=true`;
            } else if (filterActive === "inactive") {
                url = `${API_BASE_URL}/payment-terms-templates?is_active=false`;
            }

            const response = await fetch(url, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (response.ok) {
                const data = await response.json();
                const sorted = data.sort((a, b) => a.template_name.localeCompare(b.template_name));
                setTemplates(sorted);
                setSelectedTemplates(new Set());
            } else {
                setError('Failed to fetch payment templates');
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
            const response = await fetch(`${API_BASE_URL}/payment-terms-templates/${id}`, {
                method: "DELETE",
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (response.ok) {
                fetchTemplates();
            } else {
                const errorData = await response.json();
                setError(errorData.detail || 'Failed to delete');
            }
        } catch (err) {
            console.error(err);
            setError('Error deleting payment template');
        }
    };

    const handleBulkDelete = async () => {
        if (selectedTemplates.size === 0) {
            setError("Please select at least one template to delete");
            return;
        }

        if (!window.confirm(`Are you sure you want to delete ${selectedTemplates.size} template(s)? This action cannot be undone.`)) return;

        setIsBulkDeleting(true);
        setError("");

        try {
            const deletePromises = Array.from(selectedTemplates).map(id =>
                fetch(`${API_BASE_URL}/payment-terms-templates/${id}`, {
                    method: "DELETE",
                    headers: { 'Authorization': `Bearer ${token}` }
                })
            );

            const results = await Promise.all(deletePromises);
            const failed = results.filter(res => !res.ok);

            if (failed.length === 0) {
                fetchTemplates();
                setSelectedTemplates(new Set());
            } else {
                setError(`Failed to delete ${failed.length} item(s). Please try again.`);
            }
        } catch (err) {
            console.error(err);
            setError('Error deleting templates');
        } finally {
            setIsBulkDeleting(false);
        }
    };

    const handleSelectAll = (e) => {
        if (e.target.checked) {
            const allIds = new Set(filteredTemplates.map(template => template.id));
            setSelectedTemplates(allIds);
        } else {
            setSelectedTemplates(new Set());
        }
    };

    const handleSelectTemplate = (id, e) => {
        e.stopPropagation();
        const newSelected = new Set(selectedTemplates);
        if (newSelected.has(id)) {
            newSelected.delete(id);
        } else {
            newSelected.add(id);
        }
        setSelectedTemplates(newSelected);
    };

    const handleRowClick = (id) => {
        navigate(`/payment-terms-templates/${id}`);
    };

    const filteredTemplates = templates.filter(template =>
        template.template_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (template.description && template.description.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    // Calculate total rows and portions for display
    const getTemplateSummary = (template) => {
        const totalRows = template.rows?.length || 0;
        const portions = template.rows?.map(r => r.invoice_portion).join(', ') || '';
        return { totalRows, portions };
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

                .btn-danger:hover:not(:disabled) {
                    background: #dc2626;
                }

                .btn-danger:disabled {
                    opacity: 0.5;
                    cursor: not-allowed;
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
                    flex: 1;
                    max-width: 300px;
                }

                .filter-search input {
                    border: none;
                    background: transparent;
                    outline: none;
                    font-size: 13px;
                    color: #111827;
                    width: 100%;
                }

                .filter-search input::placeholder {
                    color: #9ca3af;
                }

                .filter-tabs {
                    display: flex;
                    gap: 8px;
                    margin-left: auto;
                }

                .filter-tab {
                    padding: 6px 12px;
                    border-radius: 6px;
                    font-size: 13px;
                    font-weight: 500;
                    cursor: pointer;
                    transition: all 0.2s;
                    background: white;
                    border: 1px solid #e5e7eb;
                    color: #6b7280;
                }

                .filter-tab.active {
                    background: #111827;
                    color: white;
                    border-color: #111827;
                }

                .selection-bar {
                    background: white;
                    border: 1px solid #e5e7eb;
                    border-radius: 8px;
                    padding: 12px 16px;
                    margin-bottom: 16px;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    flex-shrink: 0;
                }

                .selection-info {
                    font-size: 14px;
                    color: #374151;
                }

                .selection-actions {
                    display: flex;
                    gap: 8px;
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

                .checkbox-column {
                    width: 40px;
                    text-align: center;
                }

                .checkbox-column input {
                    width: 16px;
                    height: 16px;
                    cursor: pointer;
                }

                .template-name {
                    font-weight: 600;
                    color: #111827;
                }

                .badge {
                    display: inline-flex;
                    align-items: center;
                    padding: 4px 10px;
                    border-radius: 12px;
                    font-size: 12px;
                    font-weight: 500;
                }

                .badge-active {
                    background: #f0fdf4;
                    color: #16a34a;
                }

                .badge-inactive {
                    background: #fef2f2;
                    color: #dc2626;
                }

                .info-chip {
                    display: inline-flex;
                    align-items: center;
                    gap: 4px;
                    padding: 2px 8px;
                    background: #f3f4f6;
                    border-radius: 4px;
                    font-size: 12px;
                    color: #374151;
                }

                .portion-chips {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 4px;
                }

                .action-cell {
                    display: flex;
                    gap: 4px;
                    justify-content: flex-end;
                }

                .action-btn {
                    padding: 6px;
                    border: none;
                    background: transparent;
                    cursor: pointer;
                    color: #6b7280;
                    border-radius: 4px;
                    transition: all 0.15s;
                    display: inline-flex;
                    align-items: center;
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

                @media (max-width: 768px) {
                    .page-container {
                        padding: 16px;
                    }
                    .filter-bar {
                        flex-wrap: wrap;
                    }
                    .top-bar {
                        flex-direction: column;
                        align-items: stretch;
                        gap: 12px;
                    }
                }
            `}</style>

            <div className="app-container">
                <Sidebar currentModule={currentModule} onModuleChange={onModuleChange} />
                <div className="main-content">
                    <div className="page-container">
                        <div className="top-bar">
                            <h1 className="page-title">Payment Terms Templates</h1>
                            <div className="top-bar-actions">
                                <button className="icon-btn" onClick={fetchTemplates} title="Refresh">
                                    <RefreshCw size={16} />
                                </button>
                                <button className="btn btn-primary" onClick={() => {
                                    setIsEditing(false);
                                    setEditData(null);
                                    setShowCreateModal(true);
                                }}>
                                    <Plus size={16} />
                                    Add Template
                                </button>
                            </div>
                        </div>

                        <div className="filter-bar">
                            <div className="filter-search">
                                <Search size={14} color="#9ca3af" />
                                <input
                                    type="text"
                                    placeholder="Search templates..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                            <div className="filter-tabs">
                                <button
                                    className={`filter-tab ${filterActive === 'all' ? 'active' : ''}`}
                                    onClick={() => setFilterActive('all')}
                                >
                                    All
                                </button>
                                <button
                                    className={`filter-tab ${filterActive === 'active' ? 'active' : ''}`}
                                    onClick={() => setFilterActive('active')}
                                >
                                    Active
                                </button>
                                <button
                                    className={`filter-tab ${filterActive === 'inactive' ? 'active' : ''}`}
                                    onClick={() => setFilterActive('inactive')}
                                >
                                    Inactive
                                </button>
                            </div>
                        </div>

                        {selectedTemplates.size > 0 && (
                            <div className="selection-bar">
                                <div className="selection-info">
                                    {selectedTemplates.size} template(s) selected
                                </div>
                                <div className="selection-actions">
                                    <button
                                        className="btn btn-danger"
                                        onClick={handleBulkDelete}
                                        disabled={isBulkDeleting}
                                    >
                                        <Trash size={16} />
                                        {isBulkDeleting ? "Deleting..." : `Delete Selected (${selectedTemplates.size})`}
                                    </button>
                                </div>
                            </div>
                        )}

                        {error && (
                            <div className="error-banner">
                                <span>{error}</span>
                                <button onClick={() => setError('')}>×</button>
                            </div>
                        )}

                        <div className="table-container">
                            {loading ? (
                                <div className="loading-container">
                                    <div className="spinner"></div>
                                </div>
                            ) : (
                                <table className="data-table">
                                    <thead>
                                        <tr>
                                            <th className="checkbox-column">
                                                <input
                                                    type="checkbox"
                                                    checked={filteredTemplates.length > 0 && selectedTemplates.size === filteredTemplates.length}
                                                    onChange={handleSelectAll}
                                                />
                                            </th>
                                            <th>Template Name</th>
                                            <th>Payment Terms</th>
                                            
                                            <th>Allocation</th>
                                            <th>Status</th>
                                            <th style={{ textAlign: 'right' }}>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredTemplates.map((template) => {
                                            const { totalRows, portions } = getTemplateSummary(template);
                                            return (
                                                <tr key={template.id}>
                                                    <td className="checkbox-column" onClick={(e) => e.stopPropagation()}>
                                                        <input
                                                            type="checkbox"
                                                            checked={selectedTemplates.has(template.id)}
                                                            onChange={(e) => handleSelectTemplate(template.id, e)}
                                                        />
                                                     </td>
                                                    <td onClick={() => handleRowClick(template.id)}>
                                                        <div className="template-name">{template.template_name}</div>
                                                        {template.description && (
                                                            <div style={{ fontSize: '11px', color: '#6b7280', marginTop: '2px' }}>
                                                                {template.description}
                                                            </div>
                                                        )}
                                                     </td>
                                                    <td onClick={() => handleRowClick(template.id)}>
                                                        <div className="portion-chips">
                                                            {template.rows?.map((row, idx) => (
                                                                <span key={idx} className="info-chip">
                                                                    {row.payment_term?.term_name || `Term ${row.payment_term_id}`}
                                                                </span>
                                                            ))}
                                                        </div>
                                                     </td>

                                                    <td onClick={() => handleRowClick(template.id)}>
                                                        {template.allocate_payment_based_on_terms ? (
                                                            <span className="info-chip" style={{ background: '#e0f2e9', color: '#0a6b50' }}>
                                                                Enabled
                                                            </span>
                                                        ) : (
                                                            <span className="info-chip">Disabled</span>
                                                        )}
                                                     </td>
                                                    <td onClick={() => handleRowClick(template.id)}>
                                                        <span className={`badge ${template.is_active ? 'badge-active' : 'badge-inactive'}`}>
                                                            {template.is_active ? 'Active' : 'Inactive'}
                                                        </span>
                                                     </td>
                                                    <td style={{ textAlign: 'right' }}>
                                                        <div className="action-cell" onClick={(e) => e.stopPropagation()}>
                                                            <button
                                                                className="action-btn"
                                                                onClick={() => {
                                                                    setEditData(template);
                                                                    setIsEditing(true);
                                                                    setShowCreateModal(true);
                                                                }}
                                                                title="Edit"
                                                            >
                                                                <Edit size={16} />
                                                            </button>
                                                            <button
                                                                className="action-btn action-btn-delete"
                                                                onClick={(e) => handleDelete(template.id, template.template_name, e)}
                                                                title="Delete"
                                                            >
                                                                <Trash2 size={16} />
                                                            </button>
                                                        </div>
                                                     </td>
                                                </tr>
                                            );
                                        })}
                                        {filteredTemplates.length === 0 && (
                                            <tr>
                                                <td colSpan="7" style={{ padding: '60px', textAlign: 'center', color: '#6b7280' }}>
                                                    No payment templates found. Click "Add Template" to create one.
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

            {showCreateModal && (
                <PaymentTermsTemplateModal
                    isOpen={showCreateModal}
                    onClose={() => {
                        setShowCreateModal(false);
                        fetchTemplates();
                    }}
                    initialData={editData}
                    isEditing={isEditing}
                />
            )}
        </>
    );
}