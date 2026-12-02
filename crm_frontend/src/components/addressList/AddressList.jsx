import { getDoctypeAlias, pluralize } from "../../utils/doctypeAliases";
import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Plus,
  Search,
  Trash2,
  RefreshCw,
  MoreHorizontal,
  CheckCircle2,
  XCircle,
  MapPin,
  Home,
  Building2,
  Edit,
  Eye
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import AddressModal from "./AddressModal";
import useGlobalPageSize, { paginateItems } from "../../hooks/useGlobalPageSize";
import PaginationBar from "../../components/common/PaginationBar";

export default function AddressList({ currentModule, onModuleChange }) {
  const [__pgPage, __setPgPage] = useState(1);
  const [__pgSize, __setPgSize] = useGlobalPageSize();

  const navigate = useNavigate();
  const location = useLocation();
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState(null);
  const [error, setError] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [filterDisabled, setFilterDisabled] = useState("active");

  const token = localStorage.getItem('access_token') || localStorage.getItem('token');

  // Restore modal state when coming back from detail page
  useEffect(() => {
    const shouldOpenModal = sessionStorage.getItem('addressModalIsOpen') === 'true';
    const navigatingBack = sessionStorage.getItem('navigatingFromAddressModal') === 'true';

    if (shouldOpenModal && navigatingBack) {
      setShowCreateModal(true);
      sessionStorage.removeItem('addressModalIsOpen');
    }
  }, [location.pathname]);

  useEffect(() => {
    fetchAddresses();
  }, [filterType, filterDisabled]);

  const fetchAddresses = async () => {
    setLoading(true);
    try {
      let url = `${API_BASE_URL}/addresses?`;
      const params = new URLSearchParams();

      if (filterType !== "all") params.append("address_type", filterType);
      if (filterDisabled === "active") params.append("disabled", "false");
      if (filterDisabled === "inactive") params.append("disabled", "true");

      url += params.toString();

      const response = await fetch(url, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        setAddresses(data);
      } else {
        setError('Failed to fetch addresses');
      }
    } catch (err) {
      console.error(err);
      setError('Error connecting to server');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, title, e) => {
    e.stopPropagation();
    if (!window.confirm(`Are you sure you want to delete "${title || 'this address'}"?`)) return;

    try {
      const response = await fetch(`${API_BASE_URL}/addresses/${id}`, {
        method: "DELETE",
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        fetchAddresses();
      } else {
        const errorData = await response.json();
        setError(errorData.detail || 'Failed to delete');
      }
    } catch (err) {
      console.error(err);
      setError('Error deleting address');
    }
  };

  const handleRowClick = (id) => {
    navigate(`/address/${id}`);  // singular, matches the route
  };

  const getAddressTypeIcon = (type) => {
    switch (type?.toLowerCase()) {
      case 'billing': return <Building2 size={14} />;
      case 'shipping': return <Truck size={14} />;
      case 'office': return <Building2 size={14} />;
      case 'home':
      case 'personal': return <Home size={14} />;
      default: return <MapPin size={14} />;
    }
  };

  const filteredAddresses = addresses.filter(address =>
  (address.address_title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    address.city?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    address.address_line1?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    address.postal_code?.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const addressTypes = [
    { value: "all", label: "All Types" },
    { value: "Billing", label: "Billing" },
    { value: "Shipping", label: "Shipping" },
    { value: "Office", label: "Office" },
    { value: "Personal", label: "Personal" },
    { value: "Warehouse", label: "Warehouse" }
  ];

  // Modal close handler with session cleanup
  const handleModalClose = () => {
    setShowCreateModal(false);
    sessionStorage.removeItem('addressModalIsOpen');
    sessionStorage.removeItem('addressModalFormData');
    sessionStorage.removeItem('navigatingFromAddressModal');
  };

  // Truck icon is missing, let's add it at the top of imports
  const Truck = ({ size, className }) => <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="1" y="3" width="15" height="13" /><polygon points="16 8 20 8 23 11 23 16 16 16 16 8" /><circle cx="5.5" cy="18.5" r="2.5" /><circle cx="18.5" cy="18.5" r="2.5" /></svg>;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

        .app-container {
          display: flex;
          height: 100vh;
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
          max-width: 320px;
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

        .filter-group {
          display: flex;
          gap: 8px;
          align-items: center;
        }

        .filter-select {
          padding: 8px 14px;
          border: 1px solid #e5e7eb;
          border-radius: 6px;
          font-size: 13px;
          background: white;
          cursor: pointer;
          outline: none;
        }

        .status-filter {
          display: flex;
          gap: 6px;
          background: #f3f4f6;
          border-radius: 6px;
          padding: 3px;
        }

        .status-option {
          padding: 6px 14px;
          border-radius: 6px;
          font-size: 12px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.15s;
        }

        .status-option.active {
          background: #111827;
          color: white;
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

        .type-badge-sm {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 4px 10px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 600;
          background: #f1f5f9;
          color: #475569;
        }

        .flag-badge {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 3px 8px;
          border-radius: 12px;
          font-size: 10px;
          font-weight: 600;
          background: #fef3c7;
          color: #d97706;
        }

        .flag-primary {
          background: #dbeafe;
          color: #2563eb;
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
            <div className="top-bar">
              <h1 className="page-title">{pluralize(getDoctypeAlias('Address Book'))}</h1>
              <div className="top-bar-actions">
                <button className="icon-btn" onClick={fetchAddresses} title="Refresh">
                  <RefreshCw size={16} />
                </button>
                <button className="btn btn-primary" onClick={() => {
                  setIsEditing(false);
                  setEditData(null);
                  setShowCreateModal(true);
                }}>
                  <Plus size={16} />
                  New Address
                </button>
              </div>
            </div>

            <div className="filter-bar">
              <div className="filter-search">
                <Search size={14} color="#9ca3af" />
                <input
                  type="text"
                  placeholder="Search by title, city, postal code..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              <div className="filter-group">
                <select
                  className="filter-select"
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                >
                  {addressTypes.map(type => (
                    <option key={type.value} value={type.value}>{type.label}</option>
                  ))}
                </select>
              </div>

              <div className="status-filter">
                <div
                  className={`status-option ${filterDisabled === 'active' ? 'active' : ''}`}
                  onClick={() => setFilterDisabled('active')}
                >Active</div>
                <div
                  className={`status-option ${filterDisabled === 'inactive' ? 'active' : ''}`}
                  onClick={() => setFilterDisabled('inactive')}
                >Inactive</div>
                <div
                  className={`status-option ${filterDisabled === 'all' ? 'active' : ''}`}
                  onClick={() => setFilterDisabled('all')}
                >All</div>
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
                <>
<table className="data-table">
                  <thead>
                    <tr>
                      <th>Address Title</th>
                      <th>Type</th>
                      <th>Address</th>
                      <th>City / Postal</th>
                      <th>Flags</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginateItems(filteredAddresses, __pgPage, __pgSize).map((address) => (
                      <tr key={address.id} onClick={() => handleRowClick(address.id)}>
                        <td className="font-semibold">{address.address_title || '—'}</td>
                        <td>
                          <span className="type-badge-sm">
                            {getAddressTypeIcon(address.address_type)}
                            {address.address_type || 'General'}
                          </span>
                        </td>
                        <td className="max-w-xs truncate">
                          {address.address_line1}{address.address_line2 ? `, ${address.address_line2}` : ''}
                        </td>
                        <td>{address.city}{address.postal_code ? `, ${address.postal_code}` : ''}</td>
                        <td>
                          <div className="flex gap-1 flex-wrap">
                            {address.is_primary_address && (
                              <span className="flag-badge flag-primary">Primary</span>
                            )}
                            {address.is_shipping_address && (
                              <span className="flag-badge">Shipping</span>
                            )}
                          </div>
                        </td>
                        <td>
                          {!address.disabled ? (
                            <span className="flex items-center gap-1 text-emerald-600 text-xs font-medium">
                              <CheckCircle2 size={12} /> Active
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 text-red-500 text-xs font-medium">
                              <XCircle size={12} /> Inactive
                            </span>
                          )}
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <div className="action-cell" onClick={(e) => e.stopPropagation()}>
                            <button
                              className="action-btn"
                              onClick={() => {
                                setEditData(address);
                                setIsEditing(true);
                                setShowCreateModal(true);
                              }}
                              title="Edit"
                            >
                              <Edit size={14} />
                            </button>
                            <button
                              className="action-btn action-btn-delete"
                              onClick={(e) => handleDelete(address.id, address.address_title, e)}
                              title="Delete"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {filteredAddresses.length === 0 && (
                      <tr>
                        <td colSpan="7" style={{ padding: '60px', textAlign: 'center', color: '#6b7280' }}>
                          No addresses found. Click "New Address" to create one.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
      <PaginationBar
        totalItems={(filteredAddresses || []).length}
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

      {showCreateModal && (
        <AddressModal
          isOpen={showCreateModal}
          onClose={handleModalClose}
          onSubmit={() => {
            setShowCreateModal(false);
            fetchAddresses();
          }}
          initialData={editData}
          isEditing={isEditing}
        />
      )}
    </>
  );
}
