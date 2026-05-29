import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ChevronLeft,
  Edit3,
  Trash2,
  Building2,
  Hash,
  DollarSign,
  Tag,
  Layers,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  AlertCircle,
  RefreshCw,
  Printer,
  MoreVertical,
  Globe,
  Briefcase,
  Calendar,
  FileText,
  Users,
  CreditCard
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import Sidebar from "../Sidebar";
import AccountModal from "./AccountModal";

export default function AccountDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [account, setAccount] = useState(null);
  const [loading, setLoading] = useState(true);
  const [parentName, setParentName] = useState("—");
  const [companyName, setCompanyName] = useState("—");
  const [currencyName, setCurrencyName] = useState("—");
  const [currencyId, setCurrencyId] = useState(null);
  const [companyId, setCompanyId] = useState(null);
  const [parentAccountId, setParentAccountId] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [canWrite, setCanWrite] = useState(true);
  const [canDelete, setCanDelete] = useState(true);
  const [permissionsLoaded, setPermissionsLoaded] = useState(true);
  const [editData, setEditData] = useState(null);

  const token = localStorage.getItem('access_token') || localStorage.getItem('token');

  const fetchAccount = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/accounts/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setAccount(data);
        setCurrencyId(data.account_currency);
        setCompanyId(data.company);
        setParentAccountId(data.parent_account);

        // Fetch parent name
        if (data.parent_account) {
          const parentRes = await fetch(`${API_BASE_URL}/accounts/${data.parent_account}`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (parentRes.ok) {
            const parentData = await parentRes.json();
            setParentName(parentData.account_name);
          }
        }

        // Fetch company name
        if (data.company) {
          const companyRes = await fetch(`${API_BASE_URL}/companies/${data.company}`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (companyRes.ok) {
            const companyData = await companyRes.json();
            setCompanyName(companyData.company_name);
          }
        }

        // Fetch currency name
        if (data.account_currency) {
          const currenciesRes = await fetch(`${API_BASE_URL}/currencies`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (currenciesRes.ok) {
            const currenciesData = await currenciesRes.json();
            const found = currenciesData.find(
              c => String(c.id) === String(data.account_currency) ||
                c.currency_name === data.account_currency
            );
            if (found) setCurrencyName(found.currency_name);
          }
        }
      }
    } catch (error) {
      console.error("Error fetching account:", error);
    } finally {
      setLoading(false);
    }
  };

  // Prepare data for edit modal with proper display names
  const prepareEditData = async () => {
    setLoading(true);
    try {
      const [companiesRes, currenciesRes] = await Promise.all([
        fetch(`${API_BASE_URL}/companies`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${API_BASE_URL}/currencies`, { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      const companies = companiesRes.ok ? await companiesRes.json() : [];
      const currencies = currenciesRes.ok ? await currenciesRes.json() : [];

      // Find currency name — try by id match OR if already a name string
      const currencyVal = (() => {
        if (!account.account_currency) return "";
        const v = String(account.account_currency);
        // Try matching by id
        const byId = currencies.find(c => String(c.id) === v);
        if (byId) return byId.currency_name;
        // Try matching by name directly (already a name string)
        const byName = currencies.find(c => c.currency_name === v);
        if (byName) return byName.currency_name;
        return "";
      })();

      setEditData({
        ...account,
        company: account.company,  // ← pass UUID directly, NOT name
        account_currency: currencyVal,
        parent_account: account.parent_account || "",
      });
      setIsEditModalOpen(true);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchAccount();
    }
  }, [id]);

  const handleUpdate = () => {
    console.log("handleUpdate called — refetching account");  // ← add this
    fetchAccount();
    setIsEditModalOpen(false);
  };

  const handleDelete = async () => {
    if (!window.confirm(`Are you sure you want to delete "${account?.account_name}"?`)) return;
    try {
      const res = await fetch(`${API_BASE_URL}/accounts/${id}`, {
        method: "DELETE",
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        navigate('/accounts');
      } else {
        const err = await res.json();
        alert(err.detail || "Cannot delete this account");
      }
    } catch (error) {
      console.error(error);
    }
  };

  if (loading) return (
    <div className="loading-screen">
      <div className="spinner"></div>
    </div>
  );

  if (!account) return null;

  return (
    <div className="account-detail-page">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

        .account-detail-page {
          display: flex;
          height: 100vh;
          background: #f8f9fc;
          font-family: 'Inter', sans-serif;
          overflow: hidden;
        }

        .sidebar {
          width: 280px;
          background: white;
          border-right: 1px solid #e2e8f0;
          display: flex;
          flex-direction: column;
          z-index: 10;
        }

        .sidebar-header {
          padding: 40px 24px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 16px;
          border-bottom: 1px solid #f1f5f9;
        }

        .account-avatar {
          width: 100px;
          height: 100px;
          background: linear-gradient(135deg, #0e8a66, #0a6b50);
          border-radius: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          box-shadow: 0 10px 25px rgba(14, 138, 102, 0.2);
        }

        .account-avatar svg {
          width: 42px;
          height: 42px;
          stroke-width: 1.5;
        }

        .sidebar-info {
          text-align: center;
          width: 100%;
        }

        .account-name {
          font-weight: 700;
          font-size: 18px;
          color: #1e293b;
          margin-bottom: 4px;
        }

        .account-meta {
          font-size: 12px;
          color: #64748b;
        }

        .sidebar-stats {
          padding: 20px 24px;
          border-bottom: 1px solid #f1f5f9;
        }

        .stat-row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 12px;
          font-size: 13px;
        }

        .stat-label {
          color: #64748b;
        }

        .stat-value {
          font-weight: 600;
          color: #1e293b;
        }

        .main-content {
          flex: 1;
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }

        .topbar {
          height: 72px;
          background: white;
          border-bottom: 1px solid #e2e8f0;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 32px;
          flex-shrink: 0;
        }

        .topbar-left {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .page-title {
          font-size: 18px;
          font-weight: 700;
          color: #1e293b;
        }

        .type-badge {
          background: #f1f5f9;
          color: #64748b;
          padding: 4px 10px;
          border-radius: 8px;
          font-size: 12px;
          font-weight: 700;
        }

        .topbar-right {
          display: flex;
          gap: 8px;
        }

        .icon-btn {
          width: 40px;
          height: 40px;
          border-radius: 10px;
          border: 1px solid #e2e8f0;
          background: white;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          color: #64748b;
          transition: all 0.2s;
        }

        .icon-btn:hover {
          border-color: #0e8a66;
          color: #0e8a66;
        }

        .edit-btn {
          padding: 0 24px;
          background: #0e8a66;
          color: white;
          border: none;
          border-radius: 10px;
          font-weight: 700;
          font-size: 14px;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
          box-shadow: 0 4px 12px rgba(14, 138, 102, 0.2);
        }

        .edit-btn:hover {
          background: #0a6b50;
        }

        .delete-btn {
          padding: 0 24px;
          background: #ef4444;
          color: white;
          border: none;
          border-radius: 10px;
          font-weight: 700;
          font-size: 14px;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .delete-btn:hover {
          background: #dc2626;
        }

        .scroll-area {
          flex: 1;
          overflow-y: auto;
          padding: 32px 40px;
          background: #f8fafc;
        }

        .info-card {
          background: white;
          border-radius: 16px;
          border: 1px solid #e2e8f0;
          margin-bottom: 24px;
          overflow: hidden;
          box-shadow: 0 1px 3px rgba(0,0,0,0.05);
        }

        .card-header {
          padding: 20px 24px;
          background: #fcfcfd;
          border-bottom: 1px solid #f1f5f9;
          font-size: 15px;
          font-weight: 700;
          color: #1e293b;
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .card-body {
          padding: 24px;
        }

        .data-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 24px;
        }

        .data-item {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .data-item-full {
          grid-column: span 2;
        }

        .item-label {
          font-size: 11px;
          font-weight: 700;
          color: #94a3b8;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .item-value {
          font-size: 14px;
          font-weight: 600;
          color: #1e293b;
        }

        .status-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 4px 12px;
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
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 4px 12px;
          background: #f1f5f9;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 600;
          color: #64748b;
        }

        .loading-screen {
          display: flex;
          align-items: center;
          justify-content: center;
          height: 100vh;
        }

        .spinner {
          width: 40px;
          height: 40px;
          border: 3px solid #f1f5f9;
          border-top-color: #0e8a66;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin: 0 auto;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        @media (max-width: 768px) {
          .data-grid {
            grid-template-columns: 1fr;
          }
          .data-item-full {
            grid-column: span 1;
          }
          .topbar {
            padding: 0 16px;
            flex-direction: column;
            height: auto;
            gap: 12px;
            padding: 16px;
          }
          .scroll-area {
            padding: 16px;
          }
          .sidebar {
            display: none;
          }
        }
      `}</style>

      <div className="sidebar">
        <div className="sidebar-header">
          <div className="account-avatar">
            <Building2 size={42} />
          </div>
          <div className="sidebar-info">
            <div className="account-name">{account.account_name}</div>
            <div className="account-meta">ID: {id?.slice(0, 8)}...</div>
          </div>
        </div>

        <div className="sidebar-stats">
          <div className="stat-row">
            <span className="stat-label">Status</span>
            <span className={`stat-value ${!account.disabled ? 'status-active' : 'status-inactive'}`}>
              {!account.disabled ? 'Active' : 'Disabled'}
            </span>
          </div>
          <div className="stat-row">
            <span className="stat-label">Type</span>
            <span className="stat-value">{account.account_type || '—'}</span>
          </div>

          <div className="stat-row">
            <span className="stat-label">Group Account</span>
            <span className="stat-value">{account.is_group ? 'Yes' : 'No'}</span>
          </div>
        </div>
      </div>

      <div className="main-content">
        <div className="topbar">
          <div className="topbar-left">
            <button className="icon-btn" onClick={() => navigate('/accounts')}>
              <ChevronLeft size={18} />
            </button>
            <span className="page-title">{account.account_name}</span>
            {account.account_number && (
              <span className="type-badge">
                <Hash size={12} style={{ display: "inline", marginRight: 4 }} /> {account.account_number}
              </span>
            )}
            {account.is_group && (
              <span className="type-badge">
                <Layers size={12} style={{ display: "inline", marginRight: 4 }} /> Group
              </span>
            )}
          </div>
          <div className="topbar-right">
            <button className="icon-btn"><Printer size={18} /></button>
            <button className="icon-btn"><MoreVertical size={18} /></button>
            <button className="delete-btn" onClick={handleDelete}>
              <Trash2 size={18} /> Delete
            </button>
            <button className="edit-btn" onClick={prepareEditData}>
              <Edit3 size={18} /> Edit
            </button>
          </div>
        </div>

        <div className="scroll-area">
          {/* Basic Information */}
          <div className="info-card">
            <div className="card-header">
              <Building2 size={18} color="#0e8a66" />
              Basic Information
            </div>
            <div className="card-body">
              <div className="data-grid">
                <div className="data-item">
                  <div className="item-label">Account Name</div>
                  <div className="item-value">{account.account_name}</div>
                </div>
                <div className="data-item">
                  <div className="item-label">Account Number</div>
                  <div className="item-value">{account.account_number || "—"}</div>
                </div>
                <div className="data-item">
                  <div className="item-label">Company</div>
                  <div className="item-value">{companyName}</div>
                </div>
                <div className="data-item">
                  <div className="item-label">Parent Account</div>
                  <div className="item-value">{parentName !== "—" ? parentName : "Root Account"}</div>
                </div>
                <div className="data-item">
                  <div className="item-label">Currency</div>
                  <div className="item-value">{currencyName !== "—" ? currencyName : "INR"}</div>
                </div>
                <div className="data-item">
                  <div className="item-label">Status</div>
                  <div className="item-value">
                    <span className={`status-badge ${!account.disabled ? 'status-active' : 'status-inactive'}`}>
                      {!account.disabled ? (
                        <><CheckCircle2 size={14} /> Active</>
                      ) : (
                        <><XCircle size={14} /> Disabled</>
                      )}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Classification */}
          <div className="info-card">
            <div className="card-header">
              <Tag size={18} color="#0e8a66" />
              Classification
            </div>
            <div className="card-body">
              <div className="data-grid">

                <div className="data-item">
                  <div className="item-label">Account Type</div>
                  <div className="item-value">{account.account_type || "—"}</div>
                </div>

                <div className="data-item">
                  <div className="item-label">Is Group Account</div>
                  <div className="item-value">
                    {account.is_group ? (
                      <span className="group-badge"><Layers size={14} /> Yes</span>
                    ) : "No"}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Accounting Controls */}
          <div className="info-card">
            <div className="card-header">
              <ShieldCheck size={18} color="#0e8a66" />
              Accounting Controls
            </div>
            <div className="card-body">
              <div className="data-grid">
                <div className="data-item">
                  <div className="item-label">Tax Rate</div>
                  <div className="item-value">{account.tax_rate ? `${account.tax_rate}%` : "—"}</div>
                </div>
                <div className="data-item">
                  <div className="item-label">Balance Must Be</div>
                  <div className="item-value">{account.balance_must_be || "No Restriction"}</div>
                </div>
                <div className="data-item">
                  <div className="item-label">Freeze Account</div>
                  <div className="item-value">{account.freeze_account === "Yes" ? "Yes" : "No"}</div>
                </div>
                <div className="data-item">
                  <div className="item-label">Include in Gross</div>
                  <div className="item-value">{account.include_in_gross ? "Yes" : "No"}</div>
                </div>
              </div>
            </div>
          </div>


        </div>
      </div>

      {/* Edit Modal - Opens with prefilled data */}
      {isEditModalOpen && editData && (
        <AccountModal
          isOpen={isEditModalOpen}
          onClose={() => {
            setIsEditModalOpen(false);
            setEditData(null);
          }}
          onSuccess={handleUpdate}
          initialData={editData}
          isEditing={true}
        />
      )}
    </div>
  );
}