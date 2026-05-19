import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Search,
  Trash2,
  RefreshCw,
  MoreHorizontal,
  CheckCircle2,
  XCircle,
  CreditCard,
  Edit,
  Eye
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import ModeOfPaymentModal from "./ModeOfPaymentModal";
import Sidebar from "../Sidebar";

export default function ModeOfPaymentList({ currentModule, onModuleChange }) {
  const navigate = useNavigate();
  const [modes, setModes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState(null);
  const [error, setError] = useState("");
  const [filterActive, setFilterActive] = useState("all");

  const token = localStorage.getItem('access_token') || localStorage.getItem('token');

  // Fetch when filter changes
  useEffect(() => {
    fetchModes();
  }, [filterActive]);

  const fetchModes = async () => {
    setLoading(true);
    try {
      let url = `${API_BASE_URL}/mode-of-payment`;
      
      // Fix: Properly handle active/inactive filters
      if (filterActive === "active") {
        url = `${API_BASE_URL}/mode-of-payment?is_active=true`;
      } else if (filterActive === "inactive") {
        url = `${API_BASE_URL}/mode-of-payment?is_active=false`;
      }
      
      const response = await fetch(url, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        const sorted = data.sort((a, b) => a.mode_name.localeCompare(b.mode_name));
        setModes(sorted);
      } else {
        setError('Failed to fetch modes of payment');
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
    if (!window.confirm(`Are you sure you want to delete "${name}"? This may affect customers using this payment mode.`)) return;

    try {
      const response = await fetch(`${API_BASE_URL}/mode-of-payment/${id}`, {
        method: "DELETE",
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        fetchModes();
      } else {
        const errorData = await response.json();
        setError(errorData.detail || 'Failed to delete');
      }
    } catch (err) {
      console.error(err);
      setError('Error deleting mode of payment');
    }
  };

  const handleRowClick = (id) => {
    navigate(`/mode-of-payment/${id}`);
  };

  const getTypeColor = (type) => {
    switch(type?.toLowerCase()) {
      case 'cash': return '#10b981';
      case 'bank': return '#3b82f6';
      case 'card': return '#8b5cf6';
      case 'upi': return '#f59e0b';
      case 'wallet': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const filteredModes = modes.filter(mode => 
    mode.mode_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (mode.type && mode.type.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <>
      <style>{`
        /* Your existing styles remain exactly the same */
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

        .mode-name {
          font-weight: 500;
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .type-badge {
          display: inline-flex;
          align-items: center;
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 600;
          background: #f3f4f6;
          color: #374151;
        }

        .status-badge {
          display: inline-flex;
          align-items: center;
          padding: 4px 10px;
          border-radius: 12px;
          font-size: 12px;
          font-weight: 500;
        }

        .status-active {
          background: #f0fdf4;
          color: #16a34a;
        }

        .status-inactive {
          background: #fef2f2;
          color: #dc2626;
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

        .action-btn-edit:hover {
          background: #e8f0fe;
          color: #1967d2;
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

        .description-text {
          max-width: 300px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          color: #6b7280;
          font-size: 13px;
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
          .top-bar-actions {
            flex-wrap: wrap;
          }
          .description-text {
            max-width: 150px;
          }
        }
      `}</style>

      <div className="app-container">
        <Sidebar currentModule={currentModule} onModuleChange={onModuleChange} />
        <div className="main-content">
          <div className="page-container">
            
            <div className="top-bar">
              <h1 className="page-title">Mode of Payment</h1>
              <div className="top-bar-actions">
                <button className="icon-btn" onClick={fetchModes} title="Refresh">
                  <RefreshCw size={16} />
                </button>
                <button className="btn btn-primary" onClick={() => {
                  setIsEditing(false);
                  setEditData(null);
                  setShowCreateModal(true);
                }}>
                  <Plus size={16} />
                  Add Mode of Payment
                </button>
              </div>
            </div>

            <div className="filter-bar">
              <div className="filter-search">
                <Search size={14} color="#9ca3af" />
                <input
                  type="text"
                  placeholder="Search by name or type..."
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

            {error && (
              <div className="error-banner">
                <span>⚠️ {error}</span>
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
                      <th>Mode Name</th>
                      <th>Type</th>
                      <th>Description</th>
                      <th>Status</th>
                      <th>Created At</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredModes.map((mode) => (
                      <tr
                        key={mode.id}
                        onClick={() => handleRowClick(mode.id)}
                        style={{ cursor: 'pointer' }}
                      >
                        <td>
                          <div className="mode-name">
                            <CreditCard size={16} color={getTypeColor(mode.type)} />
                            <span>{mode.mode_name}</span>
                          </div>
                        </td>
                        <td>
                          {mode.type && (
                            <span className="type-badge">
                              {mode.type}
                            </span>
                          )}
                        </td>
                        <td>
                          <div className="description-text" title={mode.description || ''}>
                            {mode.description || '—'}
                          </div>
                        </td>
                        <td>
                          <span className={`status-badge ${mode.is_active ? 'status-active' : 'status-inactive'}`}>
                            {mode.is_active ? (
                              <>
                                <CheckCircle2 size={12} style={{ marginRight: '4px' }} />
                                Active
                              </>
                            ) : (
                              <>
                                <XCircle size={12} style={{ marginRight: '4px' }} />
                                Inactive
                              </>
                            )}
                          </span>
                        </td>
                        <td style={{ fontSize: '12px', color: '#6b7280' }}>
                          {new Date(mode.created_at).toLocaleDateString()}
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <div className="action-cell" onClick={(e) => e.stopPropagation()}>
                            <button
                              className="action-btn action-btn-edit"
                              onClick={() => {
                                setEditData(mode);
                                setIsEditing(true);
                                setShowCreateModal(true);
                              }}
                              title="Edit"
                            >
                              <Edit size={16} />
                            </button>
                            <button
                              className="action-btn action-btn-delete"
                              onClick={(e) => handleDelete(mode.id, mode.mode_name, e)}
                              title="Delete"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {filteredModes.length === 0 && (
                      <tr>
                        <td colSpan="6" style={{ padding: '60px', textAlign: 'center', color: '#6b7280' }}>
                          No modes of payment found. Click "Add Mode of Payment" to create one.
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
        <ModeOfPaymentModal
          isOpen={showCreateModal}
          onClose={() => {
            setShowCreateModal(false);
            fetchModes();
          }}
          initialData={editData}
          isEditing={isEditing}
        />
      )}
    </>
  );
}