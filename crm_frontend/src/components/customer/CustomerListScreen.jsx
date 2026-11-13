import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Plus,
  Search,
  Trash2,
  ChevronRight,
  RefreshCw,
  SlidersHorizontal,
  FileSpreadsheet,
  Building2,
  Phone,
  Mail,
  User,
  MoreHorizontal,
  Filter,
  Eye,
  LayoutGrid,
  List,
  Layout,
  Grid3x3
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import CustomerModal from "./CustomerModal";
import { usePermissions } from "../../hooks/usePermissions";

export default function CustomerListScreen({ currentModule, onModuleChange }) {
  const navigate = useNavigate();
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const oppIdParam = queryParams.get('opportunity_id');

  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState(null);
  const [error, setError] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [viewMode, setViewMode] = useState("list"); // list, card, kanban

  const { hasPermission, loaded: permissionsLoaded } = usePermissions();
  const canCreateCustomer = permissionsLoaded && hasPermission("Customer", "create");
  const canEditCustomer = permissionsLoaded && hasPermission("Customer", "write");
  const canDeleteCustomer = permissionsLoaded && hasPermission("Customer", "delete");

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    setLoading(true);
    setError("");
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/customers`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        let data = await response.json();
        
        if (oppIdParam) {
           const oppRes = await fetch(`${API_BASE_URL}/opportunities/${oppIdParam}`, {
             headers: { 'Authorization': `Bearer ${token}` }
           });
           if (oppRes.ok) {
             const oppData = await oppRes.json();
             if (oppData.opportunity_from === 'Customer' && oppData.lead_name) {
               data = data.filter(c => c.customer_name === oppData.lead_name || c.id === oppData.lead_name);
             } else {
               data = [];
             }
           }
        }
        
        setCustomers([...data].sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0)));
      } else {
        const errData = await response.json().catch(() => ({}));
        setError(
          response.status === 403
            ? (errData.detail || 'You do not have permission to view customers.')
            : (errData.detail || 'Failed to fetch customers')
        );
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
    if (!window.confirm("Are you sure you want to delete this customer?")) return;

    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/customers/${id}`, {
        method: "DELETE",
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        fetchCustomers();
      } else {
        const errorData = await response.json();
        const errMsg = errorData.detail || 'Failed to delete';
        setError(errMsg);
        alert(errMsg);
      }
    } catch (err) {
      console.error(err);
      setError('Error deleting customer');
    }
  };

  useEffect(() => {
    const shouldReopen = sessionStorage.getItem('navigatingFromCustomerModal') === 'true';
    const fromQuotation = sessionStorage.getItem('openCreateCustomerModal') === 'true';
    if (shouldReopen || fromQuotation) {
      if (fromQuotation) {
        sessionStorage.removeItem('openCreateCustomerModal');
      }
      sessionStorage.removeItem('navigatingFromCustomerModal');
      navigate('/customers/new');
    }
  }, [navigate]);

  const filteredCustomers = customers.filter(customer => {
    const matchesSearch =
      customer.customer_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.email_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.mobile_no?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.customer_code?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesType = filterType === "all" || customer.customer_type === filterType;
    const matchesStatus = filterStatus === "all" || customer.status === filterStatus;

    return matchesSearch && matchesType && matchesStatus;
  });

  const totalPages = Math.ceil(filteredCustomers.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentItems = filteredCustomers.slice(startIndex, startIndex + itemsPerPage);

  const handleExport = () => {
    const headers = ["Customer Name", "Customer Code", "Type", "Email", "Mobile", "Status", "Created Date", "Territory", "Customer Group"];
    const rows = filteredCustomers.map(c => [
      c.customer_name,
      c.customer_code || "",
      c.customer_type || "Individual",
      c.email_id || "",
      c.mobile_no || "",
      c.disabled ? "Disabled" : (c.status || "Draft"),
      c.created_at ? new Date(c.created_at).toLocaleDateString() : "",
      c.territory || "",
      c.customer_group || ""
    ]);

    const csv = [headers, ...rows].map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `customers_export_${new Date().toISOString().split("T")[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const formatDate = (dateString) => {
    if (!dateString) return '—';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const getStatusColor = (status, disabled) => {
    if (disabled) return { bg: '#fef2f2', color: '#dc2626', label: 'Disabled' };
    switch (status) {
      case 'Active': return { bg: '#f0fdf4', color: '#16a34a', label: 'Active' };
      case 'Draft': return { bg: '#f1f5f9', color: '#475569', label: 'Draft' };
      case 'Pending Verification': return { bg: '#fffbeb', color: '#d97706', label: 'Pending Verification' };
      case 'Pending Approval': return { bg: '#eff6ff', color: '#2563eb', label: 'Pending Approval' };
      case 'On Hold': return { bg: '#fff7ed', color: '#ea580c', label: 'On Hold' };
      case 'Blacklisted': return { bg: '#fef2f2', color: '#991b1b', label: 'Blacklisted' };
      default: return { bg: '#f1f5f9', color: '#475569', label: status || 'Draft' };
    }
  };

  // List View Component
  const ListView = () => (
    <div className="glass-table-container">
      <table className="premium-table">
        <thead>
          <tr>
            <th>Customer</th>
            <th>Type</th>
            <th>Status</th>
            <th>Created</th>
            <th style={{ textAlign: 'right' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {currentItems.map((customer) => {
            const statusInfo = getStatusColor(customer.status, customer.disabled);
            return (
              <tr key={customer.id} onClick={() => navigate(`/customers/${customer.id}`)}>
                <td>
                  <div className="customer-identity">
                    <div className="customer-icon-box">
                      {customer.customer_type === 'Company' ? <Building2 size={20} /> : <User size={20} />}
                    </div>
                    <div className="customer-info">
                      <div className="customer-name">{customer.customer_name}</div>
                      <div className="customer-id">Code: {customer.customer_code || '—'}</div>
                    </div>
                  </div>
                </td>
                <td>
                  <span className={`badge ${customer.customer_type === 'Company' ? 'badge-company' : 'badge-individual'}`}>
                    {customer.customer_type || 'Individual'}
                  </span>
                </td>
                <td>
                  <span style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    padding: '4px 10px',
                    borderRadius: 8,
                    fontSize: 11,
                    fontWeight: 700,
                    background: statusInfo.bg,
                    color: statusInfo.color,
                  }}>
                    {statusInfo.label}
                  </span>
                </td>
                <td>{formatDate(customer.created_at)}</td>
                <td>
                  <div className="action-cell">
                    <button className="btn-icon" onClick={(e) => { e.stopPropagation(); navigate(`/customers/${customer.id}`); }} title="View">
                      <Eye size={16} />
                    </button>
                    {canEditCustomer && (
                      <button className="btn-icon" onClick={(e) => { e.stopPropagation(); setEditData(customer); setIsEditing(true); setShowCreateModal(true); }} title="Edit">
                        <MoreHorizontal size={16} />
                      </button>
                    )}
                    {canDeleteCustomer && (
                      <button className="btn-icon btn-icon-delete" onClick={(e) => handleDelete(customer.id, e)} title="Delete">
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
          {currentItems.length === 0 && (
            <tr>
              <td colSpan="5" style={{ textAlign: 'center', padding: '60px', color: '#94a3b8' }}>
                No customers found. Click "Add New Customer" to create one.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );

  // Card View Component
  const CardView = () => (
    <div className="card-grid">
      {currentItems.map((customer) => {
        const statusInfo = getStatusColor(customer.status, customer.disabled);
        return (
          <div key={customer.id} className="customer-card" onClick={() => navigate(`/customers/${customer.id}`)}>
            <div className="card-header">
              <div className="card-avatar">
                {customer.customer_type === 'Company' ? <Building2 size={24} /> : <User size={24} />}
              </div>
              <div className="card-actions">
                {canEditCustomer && (
                  <button className="card-action-btn" onClick={(e) => { e.stopPropagation(); setEditData(customer); setIsEditing(true); setShowCreateModal(true); }}>
                    <MoreHorizontal size={16} />
                  </button>
                )}
                {canDeleteCustomer && (
                  <button className="card-action-btn delete" onClick={(e) => handleDelete(customer.id, e)}>
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            </div>
            <div className="card-body">
              <h3 className="card-name">{customer.customer_name}</h3>
              <div className="card-code">Code: {customer.customer_code || '—'}</div>
              <div className="card-badges">
                <span className={`badge-type ${customer.customer_type === 'Company' ? 'company' : 'individual'}`}>
                  {customer.customer_type || 'Individual'}
                </span>
                <span className="badge-status" style={{ background: statusInfo.bg, color: statusInfo.color }}>
                  {statusInfo.label}
                </span>
              </div>
              <div className="card-info">
                {customer.email_id && (
                  <div className="card-info-item">
                    <Mail size={14} />
                    <span>{customer.email_id}</span>
                  </div>
                )}
                {customer.mobile_no && (
                  <div className="card-info-item">
                    <Phone size={14} />
                    <span>{customer.mobile_no}</span>
                  </div>
                )}
              </div>
              <div className="card-footer">
                <span>Created: {formatDate(customer.created_at)}</span>
              </div>
            </div>
          </div>
        );
      })}
      {currentItems.length === 0 && (
        <div className="empty-state-card">
          <Building2 size={48} style={{ opacity: 0.3, marginBottom: 16 }} />
          <p>No customers found</p>
          {canCreateCustomer && (
            <button className="btn-premium btn-primary" onClick={() => navigate('/customers/new')}>
              <Plus size={18} /> Add New Customer
            </button>
          )}
        </div>
      )}
    </div>
  );

  // Kanban View Component (grouped by status)
  const KanbanView = () => {
    const statusGroups = {
      'Draft': { title: 'Draft', color: '#475569', bg: '#f1f5f9' },
      'Pending Verification': { title: 'Pending Verification', color: '#d97706', bg: '#fffbeb' },
      'Pending Approval': { title: 'Pending Approval', color: '#2563eb', bg: '#eff6ff' },
      'Active': { title: 'Active', color: '#16a34a', bg: '#f0fdf4' },
      'On Hold': { title: 'On Hold', color: '#ea580c', bg: '#fff7ed' },
      'Blacklisted': { title: 'Blacklisted', color: '#991b1b', bg: '#fef2f2' }
    };

    const groupedCustomers = {};
    Object.keys(statusGroups).forEach(status => { groupedCustomers[status] = []; });
    filteredCustomers.forEach(customer => {
      const status = customer.disabled ? 'Disabled' : (customer.status || 'Draft');
      if (groupedCustomers[status]) groupedCustomers[status].push(customer);
      else groupedCustomers['Draft'].push(customer);
    });

    return (
      <div className="kanban-board">
        {Object.entries(statusGroups).map(([status, config]) => (
          <div key={status} className="kanban-column">
            <div className="kanban-header" style={{ background: config.bg }}>
              <h3>{config.title}</h3>
              <span className="kanban-count">{groupedCustomers[status]?.length || 0}</span>
            </div>
            <div className="kanban-cards">
              {groupedCustomers[status]?.map((customer) => (
                <div key={customer.id} className="kanban-card" onClick={() => navigate(`/customers/${customer.id}`)}>
                  <div className="kanban-card-header">
                    <div className="kanban-card-icon">
                      {customer.customer_type === 'Company' ? <Building2 size={16} /> : <User size={16} />}
                    </div>
                    <div className="kanban-card-title">{customer.customer_name}</div>
                    <button className="kanban-card-menu" onClick={(e) => { e.stopPropagation(); setEditData(customer); setIsEditing(true); setShowCreateModal(true); }}>
                      <MoreHorizontal size={14} />
                    </button>
                  </div>
                  <div className="kanban-card-code">{customer.customer_code || '—'}</div>
                  <div className="kanban-card-type">
                    <span className={`type-badge ${customer.customer_type === 'Company' ? 'company' : 'individual'}`}>
                      {customer.customer_type || 'Individual'}
                    </span>
                  </div>
                  <div className="kanban-card-footer">
                    <span>Created: {formatDate(customer.created_at)}</span>
                  </div>
                </div>
              ))}
              {(!groupedCustomers[status] || groupedCustomers[status].length === 0) && (
                <div className="kanban-empty">No items</div>
              )}
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=Inter:wght@300;400;500;600;700&display=swap');

        .app-container {
          display: flex;
          height: calc(100vh - 72px);
          overflow: hidden;
        }

        .main-content {
          flex: 1;
          display: flex;
          flex-direction: column;
          overflow: auto;
        }

        .customer-page-root {
          padding: 32px 40px;
          background: #f8fafc;
          min-height: 100%;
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

        .view-toggle {
          display: flex;
          gap: 8px;
          background: white;
          padding: 4px;
          border-radius: 12px;
          border: 1px solid #e2e8f0;
        }

        .view-btn {
          padding: 8px 16px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
          background: transparent;
          border: none;
          color: #64748b;
        }

        .view-btn.active {
          background: #4361ee;
          color: white;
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
          background: #099268;
          color: white;
          box-shadow: 0 10px 15px -3px rgba(9, 146, 104, 0.3);
        }

        .btn-primary:hover {
          background: #087f5b;
          transform: translateY(-2px);
        }

        .btn-outline {
          background: white;
          color: #64748b;
          border: 1.5px solid #e2e8f0;
        }

        .btn-outline:hover {
          background: #f8fafc;
          border-color: #cbd5e1;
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
          gap: 16px;
          flex-wrap: wrap;
        }

        .search-area {
          position: relative;
          width: 320px;
          flex-shrink: 0;
        }

        .search-icon {
          position: absolute;
          left: 16px;
          top: 50%;
          transform: translateY(-50%);
          color: #94a3b8;
        }

        .search-input {
          width: 100%;
          height: 46px;
          padding: 0 16px 0 46px;
          background: #f8fafc;
          border: 1.5px solid #e2e8f0;
          border-radius: 14px;
          font-size: 14px;
          font-weight: 600;
          outline: none;
        }

        .search-input:focus {
          background: white;
          border-color: #099268;
          box-shadow: 0 0 0 4px rgba(9, 146, 104, 0.08);
        }

        .filter-select {
          height: 46px;
          min-width: 140px;
          padding: 0 16px;
          border-radius: 14px;
          border: 1.5px solid #e2e8f0;
          background: #f8fafc;
          font-size: 13px;
          font-weight: 600;
          outline: none;
          cursor: pointer;
        }

        .glass-table-container {
          background: white;
          border-radius: 24px;
          border: 1px solid #e2e8f0;
          overflow: hidden;
        }

        .premium-table {
          width: 100%;
          border-collapse: collapse;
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
          border-bottom: 1px solid #f1f5f9;
        }

        .premium-table tr:hover { background: #f8fafc; cursor: pointer; }

        .customer-identity {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .customer-icon-box {
          width: 44px;
          height: 44px;
          background: #eef2ff;
          color: #4361ee;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .customer-name { font-weight: 700; color: #0f172a; font-size: 14px; }
        .customer-id { font-size: 11px; color: #94a3b8; margin-top: 2px; }

        .badge {
          display: inline-flex;
          padding: 4px 10px;
          border-radius: 8px;
          font-size: 11px;
          font-weight: 700;
        }

        .badge-individual { background: #eef2ff; color: #4361ee; }
        .badge-company { background: #fef3c7; color: #d97706; }

        .action-cell { display: flex; gap: 8px; justify-content: flex-end; }
        .btn-icon {
          width: 34px;
          height: 34px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #94a3b8;
          background: transparent;
          cursor: pointer;
          border: none;
        }
        .btn-icon:hover { background: #f1f5f9; color: #1e293b; }
        .btn-icon-delete:hover { background: #fff1f2; color: #e11d48; }

        .pagination {
          padding: 16px 24px;
          display: flex;
          justify-content: space-between;
          align-items: center;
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
        }

        /* Card View Styles */
        .card-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
          gap: 20px;
        }

        .customer-card {
          background: white;
          border-radius: 20px;
          border: 1px solid #e2e8f0;
          overflow: hidden;
          cursor: pointer;
          transition: all 0.2s;
        }

        .customer-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 24px -8px rgba(0,0,0,0.1);
        }

        .card-header {
          padding: 16px 20px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid #f1f5f9;
        }

        .card-avatar {
          width: 48px;
          height: 48px;
          background: #eef2ff;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #4361ee;
        }

        .card-actions {
          display: flex;
          gap: 4px;
        }

        .card-action-btn {
          width: 32px;
          height: 32px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: transparent;
          border: none;
          cursor: pointer;
          color: #94a3b8;
        }

        .card-action-btn:hover { background: #f1f5f9; color: #1e293b; }
        .card-action-btn.delete:hover { background: #fff1f2; color: #e11d48; }

        .card-body { padding: 16px 20px; }
        .card-name { font-size: 16px; font-weight: 700; margin: 0 0 4px 0; color: #0f172a; }
        .card-code { font-size: 11px; color: #94a3b8; margin-bottom: 12px; }
        .card-badges { display: flex; gap: 8px; margin-bottom: 16px; }

        .badge-type {
          padding: 4px 10px;
          border-radius: 8px;
          font-size: 11px;
          font-weight: 700;
        }
        .badge-type.individual { background: #eef2ff; color: #4361ee; }
        .badge-type.company { background: #fef3c7; color: #d97706; }

        .badge-status { padding: 4px 10px; border-radius: 8px; font-size: 11px; font-weight: 700; }

        .card-info { margin-bottom: 16px; }
        .card-info-item { display: flex; align-items: center; gap: 8px; font-size: 12px; color: #64748b; margin-bottom: 8px; }
        .card-footer { padding-top: 12px; border-top: 1px solid #f1f5f9; font-size: 11px; color: #94a3b8; }

        /* Kanban View Styles */
        .kanban-board {
          display: flex;
          gap: 20px;
          overflow-x: auto;
          padding-bottom: 8px;
        }

        .kanban-column {
          min-width: 300px;
          background: #f8fafc;
          border-radius: 16px;
          border: 1px solid #e2e8f0;
          overflow: hidden;
        }

        .kanban-header {
          padding: 14px 16px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid #e2e8f0;
        }

        .kanban-header h3 {
          font-size: 14px;
          font-weight: 700;
          margin: 0;
        }

        .kanban-count {
          background: white;
          padding: 2px 8px;
          border-radius: 12px;
          font-size: 12px;
          font-weight: 600;
        }

        .kanban-cards {
          padding: 12px;
          display: flex;
          flex-direction: column;
          gap: 12px;
          min-height: 400px;
        }

        .kanban-card {
          background: white;
          border-radius: 12px;
          padding: 12px;
          border: 1px solid #e2e8f0;
          cursor: pointer;
          transition: all 0.2s;
        }

        .kanban-card:hover {
          transform: translateX(2px);
          box-shadow: 0 4px 12px rgba(0,0,0,0.05);
        }

        .kanban-card-header {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 8px;
        }

        .kanban-card-icon {
          width: 28px;
          height: 28px;
          background: #eef2ff;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #4361ee;
        }

        .kanban-card-title {
          flex: 1;
          font-size: 14px;
          font-weight: 700;
          color: #0f172a;
        }

        .kanban-card-menu {
          width: 24px;
          height: 24px;
          border-radius: 6px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: transparent;
          border: none;
          cursor: pointer;
          color: #94a3b8;
        }

        .kanban-card-code {
          font-size: 10px;
          color: #94a3b8;
          margin-bottom: 8px;
        }

        .kanban-card-type { margin-bottom: 8px; }
        .type-badge {
          padding: 2px 8px;
          border-radius: 6px;
          font-size: 10px;
          font-weight: 600;
        }
        .type-badge.individual { background: #eef2ff; color: #4361ee; }
        .type-badge.company { background: #fef3c7; color: #d97706; }

        .kanban-card-footer {
          font-size: 10px;
          color: #94a3b8;
          padding-top: 8px;
          border-top: 1px solid #f1f5f9;
        }

        .kanban-empty {
          text-align: center;
          padding: 32px;
          color: #94a3b8;
          font-size: 12px;
        }

        .empty-state-card {
          text-align: center;
          padding: 60px;
          background: white;
          border-radius: 20px;
          border: 1px solid #e2e8f0;
        }

        .stat-cards {
          display: flex;
          gap: 20px;
          margin-bottom: 24px;
        }

        .stat-card {
          background: white;
          border-radius: 16px;
          padding: 16px 20px;
          flex: 1;
          border: 1px solid #e2e8f0;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .stat-info h4 {
          font-size: 12px;
          font-weight: 600;
          color: #64748b;
          margin: 0;
          text-transform: uppercase;
        }

        .stat-number {
          font-size: 28px;
          font-weight: 800;
          color: #0f172a;
          margin-top: 4px;
        }

        .stat-icon {
          width: 48px;
          height: 48px;
          background: #eef2ff;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #4361ee;
        }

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
        }

        @media (max-width: 1024px) {
          .customer-page-root { padding: 24px; }
          .filter-bar { flex-direction: column; align-items: stretch; }
          .search-area { width: 100%; }
          .filter-select { width: 100%; }
          .stat-cards { flex-wrap: wrap; }
        }

        @media (max-width: 768px) {
          .premium-table th, .premium-table td { padding: 12px 16px; }
          .card-grid { grid-template-columns: 1fr; }
          .kanban-board { flex-direction: column; }
          .kanban-column { min-width: 100%; }
        }
      `}</style>

      <div className="app-container">
                <div className="main-content">
          <div className="customer-page-root">
            <div className="header">
              <div className="header-left">
                <h1>Customers</h1>
                <p>Manage customer profiles and contact information</p>
              </div>
              <div className="actions">
                <div className="view-toggle">
                  <button className={`view-btn ${viewMode === 'list' ? 'active' : ''}`} onClick={() => setViewMode('list')}>
                    <List size={16} /> List
                  </button>
                  <button className={`view-btn ${viewMode === 'card' ? 'active' : ''}`} onClick={() => setViewMode('card')}>
                    <Layout size={16} /> Card
                  </button>
                  <button className={`view-btn ${viewMode === 'kanban' ? 'active' : ''}`} onClick={() => setViewMode('kanban')}>
                    <Grid3x3 size={16} /> Kanban
                  </button>
                </div>
                <button className="btn-premium btn-outline" onClick={fetchCustomers}>
                  <RefreshCw size={18} /> Refresh
                </button>
                {canCreateCustomer && (
                  <button className="btn-premium btn-primary" onClick={() => navigate('/customers/new')}>
                    <Plus size={18} /> Add New Customer
                  </button>
                )}
              </div>
            </div>

            {error && (
              <div style={{
                margin: "0 0 16px 0",
                padding: "12px 16px",
                background: "#fef2f2",
                color: "#b91c1c",
                border: "1px solid #fecaca",
                borderRadius: "10px",
                fontSize: "14px",
                fontWeight: 500
              }}>
                {error}
              </div>
            )}

            <div className="stat-cards">
              <div className="stat-card">
                <div className="stat-info"><h4>Total Customers</h4><div className="stat-number">{customers.length}</div></div>
                <div className="stat-icon"><Building2 size={24} /></div>
              </div>
              <div className="stat-card">
                <div className="stat-info"><h4>Active</h4><div className="stat-number" style={{ color: '#16a34a' }}>{customers.filter(c => c.status === 'Active').length}</div></div>
                <div className="stat-icon" style={{ background: '#f0fdf4', color: '#16a34a' }}><User size={24} /></div>
              </div>
              <div className="stat-card">
                <div className="stat-info"><h4>Pending</h4><div className="stat-number" style={{ color: '#d97706' }}>{customers.filter(c => c.status === 'Pending Verification' || c.status === 'Pending Approval').length}</div></div>
                <div className="stat-icon" style={{ background: '#fffbeb', color: '#d97706' }}><SlidersHorizontal size={24} /></div>
              </div>
              <div className="stat-card">
                <div className="stat-info"><h4>Blacklisted</h4><div className="stat-number" style={{ color: '#dc2626' }}>{customers.filter(c => c.status === 'Blacklisted').length}</div></div>
                <div className="stat-icon" style={{ background: '#fef2f2', color: '#dc2626' }}><Filter size={24} /></div>
              </div>
            </div>

            <div className="filter-bar">
              <div className="search-area">
                <Search className="search-icon" size={18} />
                <input className="search-input" placeholder="Search by name, email or phone..." value={searchTerm} onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }} />
              </div>
              <select className="filter-select" value={filterType} onChange={(e) => { setFilterType(e.target.value); setCurrentPage(1); }}>
                <option value="all">All Types</option>
                <option value="Individual">Individual</option>
                <option value="Company">Company</option>
              </select>
              <select className="filter-select" value={filterStatus} onChange={(e) => { setFilterStatus(e.target.value); setCurrentPage(1); }}>
                <option value="all">All Workflow</option>
                <option value="Draft">Draft</option>
                <option value="Pending Verification">Pending Verification</option>
                <option value="Pending Approval">Pending Approval</option>
                <option value="Active">Active</option>
                <option value="On Hold">On Hold</option>
                <option value="Blacklisted">Blacklisted</option>
              </select>
              <button className="btn-premium btn-outline" onClick={handleExport} style={{ marginLeft: 'auto' }}>
                <FileSpreadsheet size={18} /> Export
              </button>
            </div>

            {error && (
              <div className="error-banner"><span>⚠️ {error}</span><button onClick={() => setError('')}>—</button></div>
            )}

            {loading ? (
              <div style={{ padding: '80px', textAlign: 'center' }}>
                <div className="spinner" style={{ margin: '0 auto 20px' }}></div>
                <p style={{ color: '#64748b', fontWeight: 600 }}>Loading customers...</p>
              </div>
            ) : (
              <>
                {viewMode === 'list' && <ListView />}
                {viewMode === 'card' && <CardView />}
                {viewMode === 'kanban' && <KanbanView />}

                {filteredCustomers.length > itemsPerPage && viewMode !== 'kanban' && (
                  <div className="pagination">
                    <span style={{ fontSize: '13px', color: '#64748b', fontWeight: 600 }}>
                      Showing {startIndex + 1} - {Math.min(startIndex + itemsPerPage, filteredCustomers.length)} of {filteredCustomers.length} records
                    </span>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button className="page-btn" disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)}>Prev</button>
                      <button className="page-btn" disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)}>Next</button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {showCreateModal && (
        <CustomerModal isOpen={showCreateModal} isPage={true} onClose={() => { setShowCreateModal(false); sessionStorage.removeItem('customerModalIsOpen'); sessionStorage.removeItem('customerModalFormData'); sessionStorage.removeItem('navigatingFromCustomerModal'); }} isEditing={isEditing} editingCustomer={editData} onSuccess={(resData) => { 
          setShowCreateModal(false); 
          sessionStorage.removeItem('customerModalIsOpen'); 
          sessionStorage.removeItem('customerModalFormData'); 
          sessionStorage.removeItem('navigatingFromCustomerModal'); 
          fetchCustomers(); 
          const fromQuotation = sessionStorage.getItem('fromQuotation') === 'true';
          if (fromQuotation) {
            if (resData && resData.id) {
              sessionStorage.setItem('newlyCreatedCustomer', resData.id);
            } else if (resData && resData.customer_id) {
              sessionStorage.setItem('newlyCreatedCustomer', resData.customer_id);
            } else {
              // Just in case it's in a data object
              const maybeId = resData?.data?.id || resData?.data?.customer_id;
              if (maybeId) {
                sessionStorage.setItem('newlyCreatedCustomer', maybeId);
              }
            }
            const returnPath = sessionStorage.getItem('quotationReturnPath') || '/quotations/new';
            sessionStorage.removeItem('fromQuotation');
            sessionStorage.removeItem('quotationReturnPath');
            
            // Redirect using a slight timeout to ensure state settles before router navigates
            setTimeout(() => {
              navigate(returnPath, { replace: true });
            }, 100);
          }
        }} />
      )}
    </>
  );
}



