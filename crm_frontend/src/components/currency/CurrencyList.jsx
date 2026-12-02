import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Coins,
  Search,
  Plus,
  MoreVertical,
  Trash2,
  Eye,
  ArrowUpDown,
  Filter,
  CheckCircle2,
  XCircle,
  TrendingUp,
  Globe
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import CurrencyCreateForm from "./CurrencyCreateForm";
import useGlobalPageSize, { paginateItems } from "../../hooks/useGlobalPageSize";
import PaginationBar from "../../components/common/PaginationBar";

export default function CurrencyList() {
  const [__pgPage, __setPgPage] = useState(1);
  const [__pgSize, __setPgSize] = useGlobalPageSize();

  const [showCreateModal, setShowCreateModal] = useState(false);
  const navigate = useNavigate();
  const [currencies, setCurrencies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [canCreate, setCanCreate] = useState(false);
  const [canDelete, setCanDelete] = useState(false);
  const [permissionsLoaded, setPermissionsLoaded] = useState(false);

  useEffect(() => {
    fetchCurrencies();
  }, []);

  const fetchCurrencies = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/currencies`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        setCurrencies(await response.json());
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const checkPermissions = async () => {
      const token = localStorage.getItem('access_token');
      if (!token) return;
      try {
        const decoded = JSON.parse(atob(token.split('.')[1]));
        const res = await fetch(`${API_BASE_URL}/role-permissions/${decoded.role}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        const perm = data.permissions?.find(p => p.doctype === "Currency");
        setCanCreate(perm?.can_create || false);
        setCanDelete(perm?.can_delete || false);
        setPermissionsLoaded(true);
      } catch (err) {
        console.error("Permission check failed:", err);
        setPermissionsLoaded(true);
      }
    };
    checkPermissions();
  }, []);

  const handleDelete = async (e, id, name) => {
    e.stopPropagation();
    if (!canDelete) return; // ← ADD THIS
    if (!window.confirm(`Are you sure you want to delete ${name}?`)) return;

    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/currencies/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        fetchCurrencies();
      } else {
        const error = await response.json();
        alert(error.detail || "Failed to delete currency");
      }
    } catch (error) {
      console.error(error);
      alert("An error occurred while deleting.");
    }
  };

  const filteredCurrencies = currencies.filter(c =>
    c.currency_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.symbol?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="currency-list-container">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=Inter:wght@300;400;500;600;700&display=swap');

        .currency-list-container {
          padding: 40px;
          background: #f8fafc;
          min-height: 100vh;
          font-family: 'Inter', sans-serif;
        }

        .premium-header {
          margin-bottom: 40px;
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          gap: 24px;
        }

        .header-main h1 {
          font-family: 'Outfit', sans-serif;
          font-size: 36px;
          font-weight: 800;
          color: #0f172a;
          margin: 0;
          letter-spacing: -1px;
          background: linear-gradient(135deg, #0f172a 0%, #4361ee 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .header-main p {
          color: #64748b;
          font-size: 16px;
          margin-top: 8px;
          font-weight: 500;
        }

        .header-stats {
          display: flex;
          gap: 16px;
        }

        .stat-card {
          background: white;
          padding: 8px 16px;
          border-radius: 12px;
          border: 1px solid #e2e8f0;
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 14px;
          font-weight: 600;
          color: #475569;
          box-shadow: 0 2px 4px rgba(0,0,0,0.02);
        }

        .stat-card .value {
          color: #4361ee;
          background: #f0f3ff;
          padding: 2px 8px;
          border-radius: 6px;
        }

        .controls-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
          gap: 16px;
        }

        .search-box {
          position: relative;
          flex: 1;
          max-width: 480px;
        }

        .search-box input {
          width: 100%;
          height: 52px;
          padding: 0 20px 0 52px;
          border-radius: 16px;
          border: 1px solid #e2e8f0;
          background: white;
          font-size: 15px;
          font-weight: 500;
          color: #1e293b;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.02);
        }

        .search-box input:focus {
          border-color: #4361ee;
          box-shadow: 0 10px 15px -3px rgba(67, 97, 238, 0.1);
          transform: translateY(-1px);
        }

        .search-icon-fixed {
          position: absolute;
          left: 18px;
          top: 50%;
          transform: translateY(-50%);
          color: #94a3b8;
          transition: color 0.3s;
        }

        .search-box input:focus + .search-icon-fixed {
          color: #4361ee;
        }

        .add-currency-btn {
          height: 52px;
          padding: 0 28px;
          background: #4361ee;
          color: white;
          border: none;
          border-radius: 16px;
          font-weight: 700;
          font-size: 15px;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 10px;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          box-shadow: 0 10px 15px -3px rgba(67, 97, 238, 0.3);
        }

        .add-currency-btn:hover {
          background: #3651d1;
          transform: translateY(-2px);
          box-shadow: 0 20px 25px -5px rgba(67, 97, 238, 0.4);
        }

        .glass-table-wrapper {
          background: rgba(255, 255, 255, 0.8);
          backdrop-filter: blur(12px);
          border-radius: 24px;
          border: 1px solid rgba(255, 255, 255, 0.5);
          box-shadow: 0 20px 40px -10px rgba(0, 0, 0, 0.05);
          overflow: hidden;
        }

        .premium-table {
          width: 100%;
          border-collapse: separate;
          border-spacing: 0;
        }

        .premium-table th {
          background: rgba(248, 250, 252, 0.5);
          padding: 20px 24px;
          text-align: left;
          font-size: 12px;
          font-weight: 700;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          border-bottom: 1px solid #f1f5f9;
        }

        .premium-table td {
          padding: 20px 24px;
          font-size: 14px;
          color: #334155;
          border-bottom: 1px solid #f1f5f9;
          transition: all 0.2s;
        }

        .premium-table tr:last-child td {
          border-bottom: none;
        }

        .premium-table tr:hover td {
          background: rgba(241, 245, 249, 0.4);
        }

        .currency-main-cell {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .currency-symbol-box {
          width: 44px;
          height: 44px;
          background: linear-gradient(135deg, #f0f4ff 0%, #e0e7ff 100%);
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #4361ee;
          font-weight: 800;
          font-size: 18px;
          box-shadow: inset 0 2px 4px rgba(0,0,0,0.05);
        }

        .currency-meta {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .currency-title {
          font-family: 'Outfit', sans-serif;
          font-weight: 700;
          color: #0f172a;
          font-size: 15px;
        }

        .status-pill {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 4px 12px;
          border-radius: 8px;
          font-size: 12px;
          font-weight: 700;
        }

        .status-pill.enabled {
          background: #f0fdf4;
          color: #16a34a;
        }

        .status-pill.disabled {
          background: #f8fafc;
          color: #94a3b8;
        }

        .format-code {
          font-family: 'JetBrains Mono', 'Courier New', monospace;
          background: #f1f5f9;
          padding: 2px 6px;
          border-radius: 4px;
          font-size: 12px;
          color: #475569;
        }

        .action-cell {
          display: flex;
          justify-content: flex-end;
          gap: 8px;
        }

        .table-action-btn {
          width: 38px;
          height: 38px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1px solid #e2e8f0;
          background: white;
          color: #64748b;
          cursor: pointer;
          transition: all 0.2s;
        }

        .table-action-btn:hover {
          border-color: #4361ee;
          color: #4361ee;
          background: #f0f3ff;
          transform: translateY(-1px);
        }

        .table-action-btn.delete:hover {
          border-color: #ef4444;
          color: #ef4444;
          background: #fef2f2;
        }

        .loading-screen {
          padding: 100px 0;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 20px;
        }

        .premium-spinner {
          width: 48px;
          height: 48px;
          border: 4px solid #f1f5f9;
          border-top: 4px solid #4361ee;
          border-radius: 50%;
          animation: spin 1s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }

        @keyframes spin { to { transform: rotate(360deg); } }

        .empty-illustration {
          padding: 80px 40px;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 20px;
        }
      `}</style>

      <div className="premium-header">
        <div className="header-main">
          <h1>Currencies</h1>
          <p>Manage international monetary standards and exchange localization</p>
        </div>
        <div className="header-stats">
          <div className="stat-card">
            <Coins size={16} />
            Total Standards <span className="value">{currencies.length}</span>
          </div>
          <div className="stat-card">
            <CheckCircle2 size={16} color="#16a34a" />
            Active <span className="value">{currencies.filter(c => c.enabled).length}</span>
          </div>
        </div>
      </div>

      <div className="controls-row">
        <div className="search-box">
          <input
            type="text"
            placeholder="Search by currency name or symbol..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <div className="search-icon-fixed">
            <Search size={20} />
          </div>
        </div>
        {permissionsLoaded && canCreate && (
          <button
            className="add-currency-btn"
            onClick={() => setShowCreateModal(true)}  // Open modal instead of navigate
          >
            <Plus size={22} strokeWidth={2.5} />
            <span>Add Currency</span>
          </button>
        )}
      </div>

      <div className="glass-table-wrapper">
        {loading ? (
          <div className="loading-screen">
            <div className="premium-spinner"></div>
            <p style={{ color: '#64748b', fontWeight: 500 }}>Syncing financial standards...</p>
          </div>
        ) : filteredCurrencies.length > 0 ? (
          <>
<table className="premium-table">
            <thead>
              <tr>
                <th><div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>Currency <ArrowUpDown size={14} /></div></th>
                <th>Status</th>
                <th>Fraction</th>
                <th>Units</th>
                <th>Number Format</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginateItems(filteredCurrencies, __pgPage, __pgSize).map(curr => (
                <tr key={curr.id} onClick={() => navigate(`/currencies/${curr.id}`)} style={{ cursor: 'pointer' }}>
                  <td>
                    <div className="currency-main-cell">
                      <div className="currency-symbol-box">
                        {curr.symbol || <Coins size={20} />}
                      </div>
                      <div className="currency-meta">
                        <div className="currency-title">{curr.currency_name}</div>
                        <div style={{ fontSize: '12px', color: '#94a3b8' }}>ID: {curr.id}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className={`status-pill ${curr.enabled ? 'enabled' : 'disabled'}`}>
                      {curr.enabled ? <CheckCircle2 size={12} /> : <XCircle size={12} />}
                      {curr.enabled ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    <span style={{ fontWeight: 600, color: '#475569' }}>{curr.fraction || '-'}</span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#64748b' }}>
                      <TrendingUp size={14} />
                      {curr.fraction_units || '0'}
                    </div>
                  </td>
                  <td>
                    <code className="format-code">{curr.number_format || '#,###.##'}</code>
                  </td>
                  <td>
                    <div className="action-cell">
                      <button
                        className="table-action-btn"
                        onClick={(e) => { e.stopPropagation(); navigate(`/currencies/${curr.id}`); }}
                        title="View Details"
                      >
                        <Eye size={18} />
                      </button>
                      {permissionsLoaded && canDelete && (
                        <button
                          className="table-action-btn delete"
                          onClick={(e) => handleDelete(e, curr.id, curr.currency_name)}
                          title="Delete Currency"
                        >
                          <Trash2 size={18} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
      <PaginationBar
        totalItems={(filteredCurrencies || []).length}
        currentPage={__pgPage}
        pageSize={__pgSize}
        onPageChange={__setPgPage}
        onPageSizeChange={__setPgSize}
      />
</>
        ) : (
          <div className="empty-illustration">
            <Coins size={64} strokeWidth={1} color="#cbd5e1" />
            <h3 style={{ color: '#1e293b', margin: 0 }}>No currencies found</h3>
            <p style={{ color: '#64748b', maxWidth: '300px', margin: '0 auto' }}>
              We couldn't find any currency profiles matching your current search criteria.
            </p>
          </div>
        )}
      </div>
      <CurrencyCreateForm
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSuccess={() => {
          fetchCurrencies(); // Refresh the list
        }}
      />
    </div>

  );
}
