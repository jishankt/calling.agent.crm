import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  Eye,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Building2,
  Layers
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import AccountModal from "./AccountModal";

export default function AccountList() {
  const navigate = useNavigate();
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCompany, setFilterCompany] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [companies, setCompanies] = useState([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [currencies, setCurrencies] = useState([]);

  const token = localStorage.getItem('access_token') || localStorage.getItem('token');

  const fetchAccounts = async () => {
    setLoading(true);
    setError("");
    try {
      let url = `${API_BASE_URL}/accounts?limit=1000`;
      if (filterCompany) url += `&company=${filterCompany}`;
      if (filterStatus === "active") url += `&disabled=false`;
      if (filterStatus === "disabled") url += `&disabled=true`;
      if (searchTerm) url += `&search=${encodeURIComponent(searchTerm)}`;

      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setAccounts(data);
      } else {
        const err = await res.json();
        setError(err.detail || "Failed to fetch accounts");
      }
    } catch (err) {
      console.error("Error fetching accounts:", err);
      setError("Error connecting to server");
    } finally {
      setLoading(false);
    }
  };

  const fetchCompanies = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/companies`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setCompanies(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchCurrencies = async () => {
  try {
    const res = await fetch(`${API_BASE_URL}/currencies`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (res.ok) {
      const data = await res.json();
      setCurrencies(data); // already have this state, just never filled it
    }
  } catch (err) {
    console.error(err);
  }
};

const getCurrencyName = (account) => {
  if (!account.account_currency) return "—";

  const val = String(account.account_currency);

  // Check if it looks like an ID (UUID or numeric)
  const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val);
  const isNumericId = /^\d+$/.test(val);

  if (!isUUID && !isNumericId) {
    // already a plain name like "INR" or "USD"
    return val;
  }

  // It's an ID — look it up
  if (currencies.length > 0) {
    const found = currencies.find(
      c => String(c.id) === val || String(c.currency_id) === val
    );
    if (found) return found.currency_name;
  }

  return "—";
};

  useEffect(() => {
    fetchAccounts();
    fetchCompanies();
    fetchCurrencies();
  }, [filterCompany, filterStatus]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchTerm !== undefined) {
        fetchAccounts();
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete "${name}"?`)) return;
    try {
      const res = await fetch(`${API_BASE_URL}/accounts/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setSuccess("Account deleted successfully");
        setTimeout(() => setSuccess(""), 2000);
        fetchAccounts();
      } else {
        const err = await res.json();
        setError(err.detail || "Cannot delete this account");
        setTimeout(() => setError(""), 3000);
      }
    } catch (err) {
      console.error(err);
      setError("Error deleting account");
    }
  };

  const handleModalSuccess = () => {
    fetchAccounts();
    setIsModalOpen(false);
    setEditingAccount(null);
    setIsEditing(false);
  };

  const handleEdit = (account) => {
    setEditingAccount(account);
    setIsEditing(true);
    setIsModalOpen(true);
  };

  // Helper function to get company name from ID
  const getCompanyName = (account) => {
    // First try to get from company_rel (if populated by API)
    if (account.company_rel && account.company_rel.company_name) {
      return account.company_rel.company_name;
    }
    
    // If company is an ID, look it up in companies list
    if (account.company && companies.length > 0) {
      const foundCompany = companies.find(c => c.id === account.company);
      if (foundCompany) {
        return foundCompany.company_name;
      }
    }
    
    // If company is already a name (fallback)
    if (account.company && typeof account.company === 'string' && !account.company.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i)) {
      return account.company;
    }
    
    return "—";
  };

  const statusOptions = [
    { value: "", label: "All Status" },
    { value: "active", label: "Active" },
    { value: "disabled", label: "Disabled" }
  ];

  return (
    <div style={{ display: "flex", height: "100vh", background: "#f8fafc" }}>
      
      <div style={{ flex: 1, overflowY: "auto", padding: "32px 40px" }}>
        <style>{`
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
          .account-list-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 24px;
            flex-wrap: wrap;
            gap: 16px;
          }
          .account-title h1 {
            font-size: 28px;
            font-weight: 700;
            color: #0f172a;
            margin: 0 0 4px 0;
          }
          .account-title p {
            font-size: 14px;
            color: #64748b;
            margin: 0;
          }
          .create-btn {
            padding: 10px 24px;
            background: #0e8a66;
            color: white;
            border: none;
            border-radius: 10px;
            font-weight: 600;
            font-size: 14px;
            cursor: pointer;
            display: flex;
            align-items: center;
            gap: 8px;
            transition: all 0.2s;
          }
          .create-btn:hover {
            background: #0a6b50;
            transform: translateY(-1px);
          }
          .filters-bar {
            display: flex;
            gap: 16px;
            margin-bottom: 24px;
            flex-wrap: wrap;
            align-items: flex-end;
            background: white;
            padding: 20px;
            border-radius: 16px;
            border: 1px solid #e2e8f0;
          }
          .filter-group {
            flex: 1;
            min-width: 200px;
          }
          .filter-label {
            font-size: 11px;
            font-weight: 700;
            color: #94a3b8;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            margin-bottom: 6px;
          }
          .filter-input, .filter-select {
            width: 100%;
            padding: 10px 14px;
            border: 1.5px solid #e2e8f0;
            border-radius: 10px;
            font-size: 14px;
            font-family: 'Inter', sans-serif;
            outline: none;
            transition: all 0.2s;
            background: white;
          }
          .filter-input:focus, .filter-select:focus {
            border-color: #0e8a66;
            box-shadow: 0 0 0 3px rgba(14, 138, 102, 0.1);
          }
          .clear-filter-btn {
            padding: 10px 20px;
            background: #f1f5f9;
            border: 1px solid #e2e8f0;
            border-radius: 10px;
            cursor: pointer;
            font-weight: 600;
            font-size: 13px;
            color: #475569;
            display: flex;
            align-items: center;
            gap: 6px;
            transition: all 0.2s;
            height: 42px;
          }
          .clear-filter-btn:hover {
            background: #e2e8f0;
          }
          .accounts-table-container {
            background: white;
            border-radius: 16px;
            border: 1px solid #e2e8f0;
            overflow: hidden;
          }
          .accounts-table {
            width: 100%;
            border-collapse: collapse;
          }
          .accounts-table th {
            text-align: left;
            padding: 16px 20px;
            background: #f8fafc;
            font-size: 12px;
            font-weight: 700;
            color: #475569;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            border-bottom: 1px solid #e2e8f0;
          }
          .accounts-table td {
            padding: 14px 20px;
            font-size: 14px;
            color: #1e293b;
            border-bottom: 1px solid #f1f5f9;
          }
          .accounts-table tr {
            cursor: pointer;
          }
          .accounts-table tr:hover {
            background: #f8fafc;
          }
          .status-badge {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            padding: 4px 10px;
            border-radius: 20px;
            font-size: 12px;
            font-weight: 600;
          }
          .status-active {
            background: #f0fdf4;
            color: #16a34a;
          }
          .status-inactive {
            background: #fef2f2;
            color: #dc2626;
          }
          .group-badge {
            background: #f1f5f9;
            color: #64748b;
            padding: 4px 10px;
            border-radius: 20px;
            font-size: 12px;
            font-weight: 600;
            display: inline-flex;
            align-items: center;
            gap: 6px;
          }
          .action-buttons {
            display: flex;
            gap: 8px;
          }
          .action-btn {
            padding: 6px;
            border: none;
            background: transparent;
            cursor: pointer;
            color: #94a3b8;
            border-radius: 6px;
            transition: all 0.15s;
          }
          .action-btn:hover {
            background: #f1f5f9;
            color: #0e8a66;
          }
          .delete-btn:hover {
            background: #fef2f2;
            color: #dc2626;
          }
          .loading-state, .empty-state {
            text-align: center;
            padding: 60px;
            color: #94a3b8;
          }
          .alert {
            padding: 12px 16px;
            border-radius: 10px;
            margin-bottom: 20px;
            display: flex;
            align-items: center;
            gap: 10px;
            font-size: 13px;
          }
          .alert-error {
            background: #fef2f2;
            color: #991b1b;
            border: 1px solid #fecaca;
          }
          .alert-success {
            background: #e0f2e9;
            color: #0a6b50;
            border: 1px solid #b4dfcf;
          }
        `}</style>

        <div className="account-list-header">
          <div className="account-title">
            <h1>Chart of Accounts</h1>
            <p>Manage your account master data</p>
          </div>
          <div className="account-actions">
            <button className="create-btn" onClick={() => {
              setEditingAccount(null);
              setIsEditing(false);
              setIsModalOpen(true);
            }}>
              <Plus size={18} /> New Account
            </button>
          </div>
        </div>

        {error && (
          <div className="alert alert-error">
            <AlertCircle size={16} /> {error}
            <button onClick={() => setError("")} style={{ marginLeft: "auto", background: "none", border: "none", cursor: "pointer", fontSize: 18 }}>×</button>
          </div>
        )}
        {success && (
          <div className="alert alert-success">
            <CheckCircle2 size={16} /> {success}
          </div>
        )}

        {/* Filters - Only Search, Company, and Status */}
        <div className="filters-bar">
          <div className="filter-group">
            <div className="filter-label">
              <Search size={12} style={{ display: "inline", marginRight: 4 }} /> Search
            </div>
            <input
              type="text"
              className="filter-input"
              placeholder="Search by name or number..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="filter-group">
            <div className="filter-label">
              <Building2 size={12} style={{ display: "inline", marginRight: 4 }} /> Company
            </div>
            <select
              className="filter-select"
              value={filterCompany}
              onChange={(e) => setFilterCompany(e.target.value)}
            >
              <option value="">All Companies</option>
              {companies.map(c => (
                <option key={c.id} value={c.id}>{c.company_name}</option>
              ))}
            </select>
          </div>
          <div className="filter-group">
            <div className="filter-label">Status</div>
            <select
              className="filter-select"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              {statusOptions.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
          <button className="clear-filter-btn" onClick={() => {
            setSearchTerm("");
            setFilterCompany("");
            setFilterStatus("");
          }}>
            <RefreshCw size={14} /> Clear
          </button>
        </div>

        {/* Accounts Table */}
        <div className="accounts-table-container">
          {loading ? (
            <div className="loading-state">
              <RefreshCw size={40} style={{ animation: "spin 1s linear infinite", color: "#0e8a66" }} />
              <div style={{ marginTop: 12 }}>Loading accounts...</div>
            </div>
          ) : accounts.length === 0 ? (
            <div className="empty-state">
              <Building2 size={48} style={{ marginBottom: 12, opacity: 0.5 }} />
              <div>No accounts found</div>
              <button 
                className="create-btn" 
                onClick={() => setIsModalOpen(true)}
                style={{ marginTop: 16 }}
              >
                Create your first account
              </button>
            </div>
          ) : (
            <table className="accounts-table">
              <thead>
                <tr>
                  <th>Account Name</th>
                  <th>Account Number</th>
                  <th>Company</th>
                  <th>Type</th>
                  <th>Currency</th>
                  <th>Status</th>
                  <th style={{ width: "100px" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {accounts.map((account) => (
                  <tr 
                    key={account.id}
                    onClick={(e) => {
                      // Don't navigate if clicking on action buttons
                      if (!e.target.closest('.action-btn')) {
                        navigate(`/accounts/${account.id}`);
                      }
                    }}
                    style={{ cursor: "pointer" }}
                  >
                    <td style={{ fontWeight: 600 }}>
                      {account.is_group && <Layers size={14} style={{ display: "inline", marginRight: 6, color: "#0e8a66" }} />}
                      {account.account_name}
                    </td>
                    <td>{account.account_number || "—"}</td>
                    <td>{getCompanyName(account)}</td>
                    <td>
                      {account.account_type ? (
                        <span className="group-badge">{account.account_type}</span>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td>{getCurrencyName(account)}</td>
                    <td>
                      <span className={`status-badge ${!account.disabled ? "status-active" : "status-inactive"}`}>
                        {!account.disabled ? "Active" : "Disabled"}
                      </span>
                    </td>
                    <td>
                      <div className="action-buttons" onClick={(e) => e.stopPropagation()}>
                        <button
                          className="action-btn"
                          onClick={() => navigate(`/accounts/${account.id}`)}
                          title="View Details"
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          className="action-btn"
                          onClick={() => handleEdit(account)}
                          title="Edit"
                        >
                          <Edit3 size={16} />
                        </button>
                        <button
                          className="action-btn delete-btn"
                          onClick={() => handleDelete(account.id, account.account_name)}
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
          )}
        </div>
      </div>

      {/* Account Modal */}
      <AccountModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingAccount(null);
          setIsEditing(false);
        }}
        onSuccess={handleModalSuccess}
        initialData={editingAccount}
        isEditing={isEditing}
      />
    </div>
  );
}

