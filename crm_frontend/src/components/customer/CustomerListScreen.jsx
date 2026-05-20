import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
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
  Eye
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import CustomerModal from "./CustomerModal";
import Sidebar from "../Sidebar"; // Add this import

export default function CustomerListScreen({ currentModule, onModuleChange }) { // Add props
  const navigate = useNavigate();
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState(null);
  const [error, setError] = useState("");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
  const [filterType, setFilterType] = useState("all"); // all, individual, company
  const [filterStatus, setFilterStatus] = useState("all"); // all, active, disabled
  const [filterWorkflow, setFilterWorkflow] = useState("all");

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/customers`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        setCustomers(data);
      } else {
        setError('Failed to fetch customers');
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
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/customers/${id}`, {
        method: "DELETE",
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        fetchCustomers();
        setShowDeleteConfirm(null);
      } else {
        const errorData = await response.json();
        setError(errorData.detail || 'Failed to delete');
      }
    } catch (err) {
      console.error(err);
      setError('Error deleting customer');
    }
  };

  const filteredCustomers = customers.filter(customer => {
    const matchesSearch =
      customer.customer_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.email_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.mobile_no?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.customer_code?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesType = filterType === "all" || customer.customer_type === filterType;

    const matchesStatus = filterStatus === "all" ||
      (filterStatus === "active" && !customer.disabled) ||
      (filterStatus === "disabled" && customer.disabled);

    const matchesWorkflow = filterWorkflow === "all" || customer.status === filterWorkflow;

    return matchesSearch && matchesType && matchesStatus && matchesWorkflow;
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
      c.disabled ? "Disabled" : "Active",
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
    return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=Inter:wght@300;400;500;600;700&display=swap');

        /* App Container Layout */
        .app-container {
          display: flex;
          height: calc(100vh - 72px);
          overflow: hidden;
        }

        /* Main Content */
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
          gap: 16px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.02);
          width: 100%;
          box-sizing: border-box;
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

        .filter-select {
          height: 46px;
          min-width: 140px;
          padding: 0 16px;
          border-radius: 14px;
          border: 1.5px solid #e2e8f0;
          background: #f8fafc;
          font-size: 13px;
          font-weight: 600;
          color: #1e293b;
          outline: none;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .filter-select:hover {
          border-color: #cbd5e1;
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

        .premium-table tr:hover { 
          background: #f8fafc; 
          cursor: pointer; 
        }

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
          border: 1px solid #e0e7ff;
        }

        .customer-info {
          display: flex;
          flex-direction: column;
        }

        .customer-name { 
          font-weight: 700; 
          color: #0f172a;
          font-size: 14px;
        }

        .customer-id {
          font-size: 11px;
          color: #94a3b8;
          margin-top: 2px;
          font-family: monospace;
        }

        .contact-info {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .contact-item {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 12px;
          color: #64748b;
        }

        .badge {
          display: inline-flex;
          align-items: center;
          padding: 4px 10px;
          border-radius: 8px;
          font-size: 11px;
          font-weight: 700;
        }

        .badge-active {
          background: #f0fdf4;
          color: #16a34a;
          border: 1px solid #bbf7d0;
        }

        .badge-disabled {
          background: #fef2f2;
          color: #dc2626;
          border: 1px solid #fecaca;
        }

        .badge-individual {
          background: #eef2ff;
          color: #4361ee;
        }

        .badge-company {
          background: #fef3c7;
          color: #d97706;
        }

        .action-cell {
          display: flex;
          gap: 8px;
          justify-content: flex-end;
        }

        .btn-icon {
          width: 34px;
          height: 34px;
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
          letter-spacing: 0.5px;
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

        @media (max-width: 1024px) {
          .customer-page-root {
            padding: 24px;
          }
          .filter-bar {
            flex-direction: column;
            align-items: stretch;
          }
          .search-area {
            width: 100%;
          }
          .filter-select {
            width: 100%;
          }
        }

        @media (max-width: 768px) {
          .premium-table th,
          .premium-table td {
            padding: 12px 16px;
          }
          .stat-cards {
            flex-direction: column;
          }
        }
      `}</style>

      <div className="app-container">
        <Sidebar currentModule={currentModule} onModuleChange={onModuleChange} />
        <div className="main-content">
          <div className="customer-page-root">
            <div className="header">
              <div className="header-left">
                <h1>Customers</h1>
                <p>Manage customer profiles and contact information</p>
              </div>
              <div className="actions">
                <button className="btn-premium btn-outline" onClick={fetchCustomers}>
                  <RefreshCw size={18} />
                  Refresh
                </button>
                <button className="btn-premium btn-primary" onClick={() => {
                  setIsEditing(false);
                  setEditData(null);
                  setShowCreateModal(true);
                }}>
                  <Plus size={18} />
                  Add New Customer
                </button>
              </div>
            </div>

            {/* Stats Cards */}
            <div className="stat-cards">
              <div className="stat-card">
                <div className="stat-info">
                  <h4>Total Customers</h4>
                  <div className="stat-number">{customers.length}</div>
                </div>
                <div className="stat-icon"><Building2 size={24} /></div>
              </div>
              <div className="stat-card">
                <div className="stat-info">
                  <h4>Active</h4>
                  <div className="stat-number" style={{ color: '#16a34a' }}>
                    {customers.filter(c => c.status === 'Active').length}
                  </div>
                </div>
                <div className="stat-icon" style={{ background: '#f0fdf4', color: '#16a34a' }}>
                  <User size={24} />
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-info">
                  <h4>Pending</h4>
                  <div className="stat-number" style={{ color: '#d97706' }}>
                    {customers.filter(c =>
                      c.status === 'Pending Verification' || c.status === 'Pending Approval'
                    ).length}
                  </div>
                </div>
                <div className="stat-icon" style={{ background: '#fffbeb', color: '#d97706' }}>
                  <SlidersHorizontal size={24} />
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-info">
                  <h4>Blacklisted</h4>
                  <div className="stat-number" style={{ color: '#dc2626' }}>
                    {customers.filter(c => c.status === 'Blacklisted').length}
                  </div>
                </div>
                <div className="stat-icon" style={{ background: '#fef2f2', color: '#dc2626' }}>
                  <Filter size={24} />
                </div>
              </div>
            </div>

            <div className="filter-bar">
              <div className="search-area">
                <Search className="search-icon" size={18} />
                <input
                  className="search-input"
                  placeholder="Search by name, email or phone..."
                  value={searchTerm}
                  onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                />
              </div>

              <select
                className="filter-select"
                value={filterType}
                onChange={(e) => { setFilterType(e.target.value); setCurrentPage(1); }}
              >
                <option value="all">All Types</option>
                <option value="Individual">Individual</option>
                <option value="Company">Company</option>
              </select>

              <select
                className="filter-select"
                value={filterStatus}
                onChange={(e) => { setFilterStatus(e.target.value); setCurrentPage(1); }}
              >
                <option value="all">All Workflow</option>
                <option value="Draft">Draft</option>
                <option value="Pending Verification">Pending Verification</option>
                <option value="Pending Approval">Pending Approval</option>
                <option value="Active">Active</option>
                <option value="On Hold">On Hold</option>
                <option value="Blacklisted">Blacklisted</option>
              </select>

              <button className="btn-premium btn-outline" onClick={handleExport} style={{ marginLeft: 'auto' }}>
                <FileSpreadsheet size={18} />
                Export
              </button>
            </div>

            {error && (
              <div className="error-banner">
                <span>⚠️ {error}</span>
                <button onClick={() => setError('')} style={{ background: 'none', border: 'none', fontSize: '18px', cursor: 'pointer' }}>×</button>
              </div>
            )}

            <div className="glass-table-container">
              {loading ? (
                <div style={{ padding: '80px', textAlign: 'center' }}>
                  <div className="spinner" style={{ margin: '0 auto 20px' }}></div>
                  <p style={{ color: '#64748b', fontWeight: 600 }}>Loading customers...</p>
                </div>
              ) : (
                <>
                  <table className="premium-table">
                    <thead>
                      <tr>
                        <th>Customer</th>
                        <th>Contact</th>
                        <th>Type</th>
                        <th>Status</th>
                        <th>Created</th>
                        <th style={{ textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentItems.map((customer) => (
                        <tr
                          key={customer.id}
                          onClick={() => navigate(`/customers/${customer.id}`)}
                          className="cursor-pointer"
                        >
                          <td>
                            <div className="customer-identity">
                              <div className="customer-icon-box">
                                {customer.customer_type === 'Company' ? <Building2 size={20} /> : <User size={20} />}
                              </div>
                              <div className="customer-info">
                                <div className="customer-name">{customer.customer_name}</div>
                                <div className="customer-id">ID: {customer.id?.substring(0, 8)}...</div>
                              </div>
                            </div>
                          </td>
                          <td>
                            <div className="contact-info">
                              {customer.email_id && (
                                <div className="contact-item">
                                  <Mail size={12} />
                                  <span>{customer.email_id}</span>
                                </div>
                              )}
                              {customer.mobile_no && (
                                <div className="contact-item">
                                  <Phone size={12} />
                                  <span>{customer.mobile_no}</span>
                                </div>
                              )}
                              {!customer.email_id && !customer.mobile_no && <span className="contact-item">—</span>}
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
                              background:
                                customer.disabled ? '#fef2f2' :
                                  customer.status === 'Active' ? '#f0fdf4' :
                                    customer.status === 'Pending Verification' ? '#fffbeb' :
                                      customer.status === 'Pending Approval' ? '#eff6ff' :
                                        customer.status === 'On Hold' ? '#fff7ed' :
                                          customer.status === 'Blacklisted' ? '#fef2f2' : '#f1f5f9',
                              color:
                                customer.disabled ? '#dc2626' :
                                  customer.status === 'Active' ? '#16a34a' :
                                    customer.status === 'Pending Verification' ? '#d97706' :
                                      customer.status === 'Pending Approval' ? '#2563eb' :
                                        customer.status === 'On Hold' ? '#ea580c' :
                                          customer.status === 'Blacklisted' ? '#991b1b' : '#475569',
                            }}>
                              {customer.disabled ? 'Disabled' : (customer.status || 'Draft')}
                            </span>
                          </td>
                          <td>{formatDate(customer.created_at)}</td>
                          <td>
                            <div className="action-cell">
                              <button
                                className="btn-icon"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  navigate(`/customers/${customer.id}`);
                                }}
                              >
                                <Eye size={16} />
                              </button>
                              <button
                                className="btn-icon"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setEditData(customer);
                                  setIsEditing(true);
                                  setShowCreateModal(true);
                                }}
                              >
                                <MoreHorizontal size={16} />
                              </button>
                              <button
                                className="btn-icon btn-icon-delete"
                                onClick={(e) => handleDelete(customer.id, e)}
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {currentItems.length === 0 && (
                        <tr>
                          <td colSpan="6" style={{ textAlign: 'center', padding: '60px', color: '#94a3b8' }}>
                            No customers found. Click "Add New Customer" to create one.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>

                  {filteredCustomers.length > itemsPerPage && (
                    <div className="pagination">
                      <span style={{ fontSize: '13px', color: '#64748b', fontWeight: 600 }}>
                        Showing {startIndex + 1} - {Math.min(startIndex + itemsPerPage, filteredCustomers.length)} of {filteredCustomers.length} records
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
          </div>
        </div>
      </div>

      {/* Create/Edit Modal */}
      {showCreateModal && (
        <CustomerModal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          isEditing={isEditing}
          editingCustomer={editData}
          onSuccess={() => {
            setShowCreateModal(false);
            fetchCustomers();
          }}
        />
      )}
    </>
  );
}