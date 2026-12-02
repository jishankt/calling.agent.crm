import { getDoctypeAlias, pluralize } from "../../utils/doctypeAliases";
import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom"; // ← ADD useLocation
import {
  Plus,
  Search,
  Trash2,
  RefreshCw,
  MoreHorizontal,
  CheckCircle2,
  XCircle,
  Globe,
  Tag
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import PriceListModal from "./PriceListModal";
import useGlobalPageSize, { paginateItems } from "../../hooks/useGlobalPageSize";
import PaginationBar from "../../components/common/PaginationBar";

export default function PriceListList({ currentModule, onModuleChange }) {
  const [__pgPage, __setPgPage] = useState(1);
  const [__pgSize, __setPgSize] = useGlobalPageSize();

  const navigate = useNavigate();
  const location = useLocation(); // ← ADD THIS
  const [priceLists, setPriceLists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState(null);
  const [error, setError] = useState("");

  const token = localStorage.getItem('access_token') || localStorage.getItem('token');

  // ← ADD THIS useEffect
  useEffect(() => {
    // Check if we should reopen the modal
    const shouldOpenModal = sessionStorage.getItem('priceListModalIsOpen') === 'true';
    const navigatingBack = sessionStorage.getItem('navigatingFromPriceListModal') === 'true';
    
    if (shouldOpenModal) {
      setShowCreateModal(true);
      sessionStorage.removeItem('priceListModalIsOpen');
    }
  }, [location.pathname]); // ← This runs when URL changes (back from detail page)

  useEffect(() => {
    fetchPriceLists();
  }, []);

  const fetchPriceLists = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/price-lists`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        const sorted = data.sort((a, b) => a.price_list_name.localeCompare(b.price_list_name));
        setPriceLists(sorted);
      } else {
        setError('Failed to fetch price lists');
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
      const response = await fetch(`${API_BASE_URL}/price-lists/${id}`, {
        method: "DELETE",
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        fetchPriceLists();
      } else {
        const errorData = await response.json();
        setError(errorData.detail || 'Failed to delete');
      }
    } catch (err) {
      console.error(err);
      setError('Error deleting price list');
    }
  };

  const filteredPriceLists = priceLists.filter(pl => 
    pl.price_list_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleRowClick = (id) => {
    navigate(`/price-lists/${id}`);
  };

  // ← ADD THIS to clear session when modal is closed manually
  const handleModalClose = () => {
    setShowCreateModal(false);
    sessionStorage.removeItem('priceListModalIsOpen');
    sessionStorage.removeItem('priceListModalFormData');
    sessionStorage.removeItem('priceListModalSelectedCountries');
    sessionStorage.removeItem('navigatingFromPriceListModal');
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

        .price-list-name {
          font-weight: 500;
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .currency-tag {
          display: inline-flex;
          align-items: center;
          padding: 2px 10px;
          background: #eef2ff;
          color: #4361ee;
          border-radius: 12px;
          font-size: 12px;
          font-weight: 600;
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

        .feature-tag {
          display: inline-flex;
          align-items: center;
          padding: 2px 8px;
          border-radius: 4px;
          font-size: 11px;
          font-weight: 600;
        }

        .feature-buying {
          background: #fef3c7;
          color: #d97706;
        }

        .feature-selling {
          background: #e8f0fe;
          color: #1967d2;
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
                <div className="main-content">
          <div className="page-container">
            
            {/* Top Bar */}
            <div className="top-bar">
              <h1 className="page-title">{pluralize(getDoctypeAlias('Price List'))}</h1>
              <div className="top-bar-actions">
                <button className="icon-btn" onClick={fetchPriceLists} title="Refresh">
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
                  Add Price List
                </button>
              </div>
            </div>

            {/* Filter Bar */}
            <div className="filter-bar">
              <div className="filter-search">
                <Search size={14} color="#9ca3af" />
                <input
                  type="text"
                  placeholder="Search price lists..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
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
                <>
<table className="data-table">
                  <thead>
                    <tr>
                      <th>Price List Name</th>
                      <th>Currency</th>
                      <th>Features</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginateItems(filteredPriceLists, __pgPage, __pgSize).map((pl) => (
                      <tr
                        key={pl.id}
                        onClick={() => handleRowClick(pl.id)}
                        style={{ cursor: 'pointer' }}
                      >
                        <td>
                          <div className="price-list-name">
                            <Tag size={16} color="#6b7280" />
                            <span>{pl.price_list_name}</span>
                            {pl.is_default && (
                              <span style={{
                                fontSize: '10px',
                                background: '#0e8a66',
                                color: 'white',
                                padding: '2px 8px',
                                borderRadius: '10px',
                                fontWeight: '600'
                              }}>
                                Default
                              </span>
                            )}
                          </div>
                        </td>
                        <td>
                          <span className="currency-tag">{pl.currency}</span>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                            {pl.buying && (
                              <span className="feature-tag feature-buying">Buying</span>
                            )}
                            {pl.selling && (
                              <span className="feature-tag feature-selling">Selling</span>
                            )}
                            {pl.price_not_uom_dependent && (
                              <span style={{
                                fontSize: '11px',
                                background: '#f3f4f6',
                                color: '#6b7280',
                                padding: '2px 8px',
                                borderRadius: '4px'
                              }}>
                                Non-UOM
                              </span>
                            )}
                          </div>
                        </td>
                        <td>
                          <span className={`status-badge ${pl.enabled ? 'status-active' : 'status-inactive'}`}>
                            {pl.enabled ? (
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
                        <td style={{ textAlign: 'right' }}>
                          <div className="action-cell" onClick={(e) => e.stopPropagation()}>
                            <button
                              className="action-btn"
                              onClick={() => {
                                setEditData(pl);
                                setIsEditing(true);
                                setShowCreateModal(true);
                              }}
                              title="Edit"
                            >
                              <MoreHorizontal size={16} />
                            </button>
                            <button
                              className="action-btn action-btn-delete"
                              onClick={(e) => handleDelete(pl.id, pl.price_list_name, e)}
                              title="Delete"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {filteredPriceLists.length === 0 && (
                      <tr>
                        <td colSpan="5" style={{ padding: '60px', textAlign: 'center', color: '#6b7280' }}>
                          No price lists found. Click "Add Price List" to create one.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
      <PaginationBar
        totalItems={(filteredPriceLists || []).length}
        currentPage={__pgPage}
        pageSize={__pgSize}
        onPageChange={__setPgPage}
        onPageSizeChange={__setPgSize}
      />
</>
              )}
            </div>

          </div>
        </div>
      </div>

      {/* Create/Edit Modal */}
      {showCreateModal && (
        <PriceListModal
          isOpen={showCreateModal}
          onClose={handleModalClose} // ← USE THE NEW HANDLER
          onSubmit={(responseData) => {
            setShowCreateModal(false);
            const createdName = responseData?.price_list_name || responseData?.name || "";
            if (location.state && location.state.returnUrl && createdName) {
              sessionStorage.setItem('newlyCreatedPriceList', createdName);
              navigate(location.state.returnUrl);
            } else {
              fetchPriceLists();
            }
          }}
          initialData={editData}
          isEditing={isEditing}
        />
      )}
    </>
  );
}
