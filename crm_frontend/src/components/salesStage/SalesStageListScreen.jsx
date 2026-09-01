import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
    Plus,
    Search,
    Trash2,
    ChevronRight,
    RefreshCw,
    SlidersHorizontal,
    FileSpreadsheet
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import SalesStageModal from "./SalesStageModal";
import { TrendingUp } from "lucide-react";

export default function SalesStageListScreen() {
    const navigate = useNavigate();
    const [stages, setStages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editData, setEditData] = useState(null);
    const [error, setError] = useState("");
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);

    useEffect(() => {
        fetchSalesStages();
    }, []);

    const fetchSalesStages = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('access_token');
            const response = await fetch(`${API_BASE_URL}/sales-stages`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (response.ok) {
                const data = await response.json();
                setStages(data);
            } else {
                setError('Failed to fetch sales stages');
            }
        } catch (err) {
            console.error(err);
            setError('Error connecting to server');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id, e) => {
        e.stopPropagation();
        if (!window.confirm("Are you sure you want to delete this sales stage?")) return;

        try {
            const token = localStorage.getItem('access_token');
            const response = await fetch(`${API_BASE_URL}/sales-stages/${id}`, {
                method: "DELETE",
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (response.ok) {
                fetchSalesStages();
                setShowDeleteConfirm(null);
            } else {
                const errorData = await response.json();
                setError(errorData.detail || 'Failed to delete');
            }
        } catch (err) {
            console.error(err);
            setError('Error deleting sales stage');
        }
    };

    const filteredStages = stages.filter(stage =>
        stage.name?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const totalPages = Math.ceil(filteredStages.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const currentItems = filteredStages.slice(startIndex, startIndex + itemsPerPage);

    // Format date to show only Month and Year
    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    };

    return (
        <div className="sales-stage-page-root">
            <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=Inter:wght@300;400;500;600;700&display=swap');

        .sales-stage-page-root {
          padding: 32px 40px;
          background: #f8fafc;
          min-height: calc(100vh - 72px);
          font-family: 'Inter', sans-serif;
        }

        .header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 32px;
        }

        .header-left h1 {
          font-family: 'Outfit', sans-serif;
          font-size: 32px;
          font-weight: 800;
          color: #0f172a;
          margin: 0;
          letter-spacing: -1px;
        }

        .header-left p {
          color: #64748b;
          font-size: 16px;
          margin-top: 4px;
          font-weight: 500;
        }

        .actions {
          display: flex;
          gap: 12px;
        }

        .btn-premium {
          height: 48px;
          padding: 0 24px;
          border-radius: 14px;
          font-size: 14px;
          font-weight: 700;
          display: flex;
          align-items: center;
          gap: 10px;
          cursor: pointer;
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
          border: none;
        }

        .btn-primary {
          background: #4361ee;
          color: white;
          box-shadow: 0 10px 15px -3px rgba(67, 97, 238, 0.3);
        }

        .btn-primary:hover {
          background: #3651d1;
          transform: translateY(-2px);
          box-shadow: 0 20px 25px -5px rgba(67, 97, 238, 0.4);
        }

        .btn-outline {
          background: white;
          color: #64748b;
          border: 1.5px solid #e2e8f0;
        }

        .btn-outline:hover {
          background: #f8fafc;
          border-color: #cbd5e1;
          color: #1e293b;
        }

        .filter-bar {
          background: white;
          padding: 12px 24px;
          border-radius: 20px;
          border: 1px solid #e2e8f0;
          margin-bottom: 32px;
          display: flex;
          align-items: center;
          justify-content: flex-start;
          gap: 24px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.02);
          width: 100%;
          box-sizing: border-box;
        }

        .search-area {
          position: relative;
          width: 380px;
          flex-shrink: 0;
          display: block;
        }

        .search-icon {
          position: absolute;
          left: 16px;
          top: 50%;
          transform: translateY(-50%);
          color: #94a3b8;
          z-index: 5;
          pointer-events: none;
        }

        .search-input {
          display: block;
          width: 100%;
          height: 46px;
          padding: 0 16px 0 46px;
          background: #f8fafc;
          border: 1.5px solid #e2e8f0;
          border-radius: 14px;
          font-size: 14px;
          font-weight: 600;
          color: #0f172a;
          outline: none;
          transition: all 0.2s ease;
          box-sizing: border-box;
        }

        .search-input:focus {
          background: white;
          border-color: #4361ee;
          box-shadow: 0 0 0 4px rgba(67, 97, 238, 0.08);
        }

        .glass-table-container {
          background: white;
          border-radius: 24px;
          border: 1px solid #e2e8f0;
          overflow: hidden;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.02);
        }

        .premium-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
        }

        .premium-table th {
          padding: 18px 24px;
          background: #f8fafc;
          font-family: 'Outfit', sans-serif;
          font-size: 12px;
          font-weight: 700;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          border-bottom: 1px solid #e2e8f0;
        }

        .premium-table td {
          padding: 18px 24px;
          font-size: 14px;
          color: #1e293b;
          border-bottom: 1px solid #f1f5f9;
          font-weight: 500;
        }

        .premium-table tr:hover { background: #f8fafc; cursor: pointer; }

        .stage-identity {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .stage-icon-box {
          width: 40px;
          height: 40px;
          background: #eef2ff;
          color: #4361ee;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1px solid #e0e7ff;
        }

        .stage-name { font-weight: 700; color: #0f172a; }

        .action-cell {
          display: flex;
          gap: 8px;
          justify-content: flex-end;
        }

        .btn-icon {
          width: 32px;
          height: 32px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #94a3b8;
          transition: 0.2s;
          border: none;
          background: transparent;
          cursor: pointer;
        }

        .btn-icon:hover { background: #f1f5f9; color: #1e293b; }
        .btn-icon-delete:hover { background: #fff1f2; color: #e11d48; }

        .pagination {
          padding: 16px 24px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: white;
          border-top: 1px solid #e2e8f0;
        }

        .page-btn {
          padding: 6px 14px;
          border-radius: 8px;
          font-size: 13px;
          font-weight: 600;
          background: white;
          border: 1.5px solid #e2e8f0;
          cursor: pointer;
          transition: 0.2s;
        }

        .page-btn:hover:not(:disabled) { background: #f8fafc; border-color: #cbd5e1; }
        .page-btn:disabled { opacity: 0.5; cursor: not-allowed; }

        .spinner {
          width: 40px;
          height: 40px;
          border: 4px solid #f1f5f9;
          border-top-color: #4361ee;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }
        
        @keyframes spin { to { transform: rotate(360deg); } }

        .error-banner {
          background: #fef2f2;
          color: #991b1b;
          padding: 12px 16px;
          border-radius: 12px;
          margin-bottom: 20px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
      `}</style>

            <div className="header">
                <div className="header-left">
                    <h1>Sales Stages</h1>
                    <p>Manage sales pipeline stages and progression</p>
                </div>
                <div className="actions">
                    <button className="btn-premium btn-outline" onClick={fetchSalesStages}>
                        <RefreshCw size={18} />
                        Refresh
                    </button>
                    <button className="btn-premium btn-primary" onClick={() => {
                        setIsEditing(false);
                        setEditData(null);
                        setShowCreateModal(true);
                    }}>
                        <Plus size={18} />
                        Add New Stage
                    </button>
                </div>
            </div>

            <div className="filter-bar">
                <div className="search-area">
                    <Search className="search-icon" size={18} />
                    <input
                        className="search-input"
                        placeholder="Search sales stages..."
                        value={searchTerm}
                        onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                    />
                </div>
                <div style={{ marginLeft: 'auto', display: 'flex', gap: '8px' }}>
                    <button className="btn-icon"><SlidersHorizontal size={18} /></button>
                    <button className="btn-icon"><FileSpreadsheet size={18} /></button>
                </div>
            </div>

            {error && (
                <div className="error-banner">
                    <span>⚠️ {error}</span>
                    <button onClick={() => setError('')} style={{ background: 'none', border: 'none', fontSize: '18px', cursor: 'pointer' }}>—</button>
                </div>
            )}

            <div className="glass-table-container">
                {loading ? (
                    <div style={{ padding: '80px', textAlign: 'center' }}>
                        <div className="spinner" style={{ margin: '0 auto 20px' }}></div>
                        <p style={{ color: '#64748b', fontWeight: 600 }}>Loading sales stages...</p>
                    </div>
                ) : (
                    <>
                        <table className="premium-table">
                            <thead>
                                <tr>
                                    <th>Stage Name</th>
                                    <th>Created At</th>
                                    <th style={{ textAlign: 'right' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {currentItems.map((stage) => (
                                    <tr
                                        key={stage.id}
                                        onClick={() => navigate(`/sales-stages/${stage.id}`)}
                                        style={{ cursor: 'pointer' }}
                                    >
                                        <td>
                                            <div className="stage-identity">
                                                <div className="stage-icon-box">
                                                    <TrendingUp size={18} />
                                                </div>
                                                <div className="stage-name">{stage.name}</div>
                                            </div>
                                        </td>
                                        <td>{formatDate(stage.created_at)}</td>
                                        <td>
                                            <div className="action-cell">
                                                <button className="btn-icon" onClick={(e) => {
                                                    e.stopPropagation();
                                                    setEditData(stage);
                                                    setIsEditing(true);
                                                    setShowCreateModal(true);
                                                }}>
                                                    <ChevronRight size={18} />
                                                </button>
                                                <button className="btn-icon btn-icon-delete" onClick={(e) => handleDelete(stage.id, e)}>
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {currentItems.length === 0 && (
                                    <tr>
                                        <td colSpan="3" style={{ textAlign: 'center', padding: '60px', color: '#94a3b8' }}>
                                            No sales stages found. Click "Add New Stage" to create one.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>

                        {filteredStages.length > itemsPerPage && (
                            <div className="pagination">
                                <span style={{ fontSize: '13px', color: '#64748b', fontWeight: 600 }}>
                                    Showing {startIndex + 1} - {Math.min(startIndex + itemsPerPage, filteredStages.length)} of {filteredStages.length} records
                                </span>
                                <div style={{ display: 'flex', gap: '8px' }}>
                                    <button className="page-btn" disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)}>
                                        Prev
                                    </button>
                                    <button className="page-btn" disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)}>
                                        Next
                                    </button>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>

            {/* Create/Edit Modal */}
            {showCreateModal && (
                <SalesStageModal
                    isOpen={showCreateModal}
                    onClose={() => setShowCreateModal(false)}
                    isEditing={isEditing}
                    editingStage={editData}
                    onSuccess={() => {
                        setShowCreateModal(false);
                        fetchSalesStages();
                    }}
                />
            )}
        </div>
    );
}



