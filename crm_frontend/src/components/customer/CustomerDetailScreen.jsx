import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import {
  User, ChevronLeft, ChevronRight, Printer, MoreVertical,
  Phone, Mail, MapPin, Building2, CreditCard, Award, Briefcase,
  Hash, FileText, Users, Home, Smartphone, Globe, Calendar, Clock,
  CheckCircle2, ShieldCheck, Edit3, X, Check, Trash2, Plus,
  Activity, ChevronRight as ChevronRightIcon, Eye, Download,
  TrendingUp, DollarSign, Package, MessageCircle, AlertCircle
} from "lucide-react";

import CustomerModal from "./CustomerModal";

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Outfit:wght@500;600;700;800&display=swap');

  :root {
    --primary-color: #099268;
    --primary-hover: #087f5b;
    --bg-main: #f8fafc;
    --card-bg: #ffffff;
    --border-color: #e2e8f0;
    --text-main: #1e293b;
    --text-muted: #64748b;
    --shadow-sm: 0 1px 3px rgba(0,0,0,0.1);
    --radius-md: 12px;
    --radius-lg: 16px;
  }

  .customer-page {
    display: flex;
    flex-direction: column;
    height: 100vh;
    overflow: hidden;
    font-family: 'Inter', sans-serif;
    background: var(--bg-main);
  }

  .topbar {
    height: 72px;
    background: white;
    border-bottom: 1px solid var(--border-color);
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 32px;
    flex-shrink: 0;
    z-index: 100;
  }

  .topbar-left {
    display: flex;
    align-items: center;
    gap: 16px;
    flex-wrap: wrap;
  }

  .menu-icon {
    background: #f1f5f9;
    border: none;
    cursor: pointer;
    width: 40px;
    height: 40px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 10px;
    transition: all 0.2s;
    color: var(--text-muted);
  }

  .menu-icon:hover {
    background: #e2e8f0;
    color: var(--text-main);
  }

  .customer-title {
    font-size: 20px;
    font-weight: 700;
    color: var(--text-main);
    letter-spacing: -0.02em;
    font-family: 'Outfit', sans-serif;
  }

  .workflow-badge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 6px 14px;
    border-radius: 20px;
    font-size: 12px;
    font-weight: 700;
  }

  .topbar-right {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .tb-btn {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 18px;
    border: 1px solid var(--border-color);
    border-radius: 10px;
    background: white;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    color: var(--text-main);
    transition: all 0.2s;
  }

  .tb-btn:hover {
    border-color: var(--primary-color);
    color: var(--primary-color);
  }

  .tb-btn-icon {
    width: 40px;
    height: 40px;
    border: 1px solid var(--border-color);
    border-radius: 10px;
    background: white;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    color: var(--text-muted);
    transition: all 0.2s;
  }

  .tb-btn-icon:hover {
    border-color: var(--primary-color);
    color: var(--primary-color);
  }

  .save-btn {
    padding: 10px 28px;
    background: var(--primary-color);
    color: white;
    border: none;
    border-radius: 10px;
    font-size: 14px;
    font-weight: 700;
    cursor: pointer;
    transition: all 0.2s;
    box-shadow: 0 4px 12px rgba(9, 146, 104, 0.2);
  }

  .save-btn:hover {
    background: var(--primary-hover);
    transform: translateY(-1px);
  }

  .save-btn:disabled {
    background: #94a3b8;
    cursor: not-allowed;
    transform: none;
  }

  .body-wrap {
    display: flex;
    flex: 1;
    overflow: hidden;
  }

  .left-panel {
    width: 280px;
    background: white;
    border-right: 1px solid var(--border-color);
    display: flex;
    flex-direction: column;
    overflow-y: auto;
  }

  .avatar-box {
    padding: 32px 20px 24px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    border-bottom: 1px solid var(--border-color);
  }

  .avatar-circle {
    width: 88px;
    height: 88px;
    background: linear-gradient(135deg, #099268, #0a6b50);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 32px;
    font-weight: 700;
    color: white;
    box-shadow: 0 10px 25px rgba(9, 146, 104, 0.2);
  }

  .customer-code {
    font-size: 11px;
    color: var(--text-muted);
    background: #f1f5f9;
    padding: 4px 12px;
    border-radius: 8px;
    font-weight: 600;
  }

  .meta-items {
    padding: 16px 0;
    flex: 1;
  }

  .meta-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px 20px;
    cursor: pointer;
    transition: all 0.2s;
    color: var(--text-main);
    font-size: 14px;
    font-weight: 500;
  }

  .meta-row:hover {
    background: #f8fafc;
    color: var(--primary-color);
  }

  .meta-row-active {
    background: #f0fdf8;
    color: var(--primary-color);
    border-right: 3px solid var(--primary-color);
  }

  .meta-row-left {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .right-area {
    flex: 1;
    overflow-y: auto;
    padding: 24px 32px;
  }

  .info-card {
    background: white;
    border-radius: var(--radius-lg);
    border: 1px solid var(--border-color);
    margin-bottom: 24px;
    overflow: hidden;
  }

  .card-header {
    padding: 18px 24px;
    border-bottom: 2px solid #f1f5f9;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .card-header-left {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .card-header h3 {
    font-family: 'Outfit', sans-serif;
    font-size: 16px;
    font-weight: 700;
    color: var(--text-main);
    margin: 0;
  }

  .card-body {
    padding: 24px;
  }

  .info-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 24px;
  }

  .info-field {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .info-label {
    font-size: 11px;
    font-weight: 700;
    color: var(--text-muted);
    text-transform: uppercase;
    letter-spacing: 0.8px;
  }

  .info-value {
    font-size: 14px;
    font-weight: 600;
    color: var(--text-main);
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }

  .field-input, .field-select {
    height: 42px;
    padding: 0 14px;
    border: 1.5px solid var(--border-color);
    border-radius: 10px;
    font-size: 14px;
    font-family: 'Inter', sans-serif;
    outline: none;
    width: 100%;
    transition: all 0.2s;
  }

  .field-input:focus, .field-select:focus {
    border-color: var(--primary-color);
    box-shadow: 0 0 0 3px rgba(9, 146, 104, 0.1);
  }

  .field-textarea {
    width: 100%;
    padding: 12px 14px;
    border: 1.5px solid var(--border-color);
    border-radius: 10px;
    font-size: 14px;
    font-family: 'Inter', sans-serif;
    resize: vertical;
    min-height: 100px;
    outline: none;
  }

  .field-textarea:focus {
    border-color: var(--primary-color);
    box-shadow: 0 0 0 3px rgba(9, 146, 104, 0.1);
  }

  .status-badge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 4px 10px;
    background: #f0fdf4;
    color: #16a34a;
    border-radius: 20px;
    font-size: 12px;
    font-weight: 600;
  }

  .address-card, .contact-card {
    border: 1px solid var(--border-color);
    border-radius: 12px;
    padding: 20px;
    margin-bottom: 16px;
  }

  .add-form {
    border: 1.5px dashed var(--primary-color);
    border-radius: 12px;
    padding: 20px;
    margin-top: 16px;
    background: #f0fdf8;
  }

  .spinner {
    width: 48px;
    height: 48px;
    border: 4px solid #f1f5f9;
    border-top-color: var(--primary-color);
    border-radius: 50%;
    animation: spin 1s linear infinite;
    margin: 0 auto;
  }

  .child-table-container {
    overflow-x: auto;
    border: 1.5px solid var(--border-color);
    border-radius: 12px;
  }

  .child-table {
    width: 100%;
    border-collapse: collapse;
  }

  .child-table th {
    padding: 12px 16px;
    background: #f8fafc;
    text-align: left;
    font-size: 11px;
    font-weight: 700;
    color: var(--text-muted);
    text-transform: uppercase;
    letter-spacing: 0.5px;
    border-bottom: 1px solid var(--border-color);
  }

  .child-table td {
    padding: 12px 16px;
    font-size: 13px;
    color: var(--text-main);
    border-bottom: 1px solid #f1f5f9;
  }

  .child-table tr:last-child td {
    border-bottom: none;
  }

  .add-btn {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 8px 16px;
    background: #099268;
    color: white;
    border: none;
    border-radius: 8px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s;
  }

  .add-btn:hover {
    background: #087f5b;
    transform: translateY(-1px);
  }

  .empty-state {
    text-align: center;
    padding: 48px 0;
    color: #94a3b8;
    font-style: italic;
  }

  .card-header-mini {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
    padding-bottom: 12px;
    border-bottom: 1px solid #e2e8f0;
  }

  .badge {
    background: #f0fdf8;
    color: #099268;
    padding: 4px 12px;
    border-radius: 20px;
    font-size: 12px;
    font-weight: 600;
  }

  .action-buttons {
    display: flex;
    gap: 8px;
  }

  .action-buttons button {
    background: none;
    border: none;
    cursor: pointer;
    color: #94a3b8;
    padding: 4px;
    border-radius: 6px;
    transition: all 0.2s;
  }

  .action-buttons button:hover {
    background: #f1f5f9;
    color: #099268;
  }

  .status-badge-small {
    display: inline-block;
    padding: 2px 8px;
    border-radius: 12px;
    font-size: 11px;
    font-weight: 600;
  }

  .status-badge-small.verified {
    background: #dcfce7;
    color: #16a34a;
  }

  .status-badge-small.pending {
    background: #fef3c7;
    color: #d97706;
  }

  .status-badge-small.rejected {
    background: #fee2e2;
    color: #dc2626;
  }

  @keyframes spin {
    to { transform: rotate(360deg); }
  }

  @media (max-width: 1200px) {
    .info-grid { grid-template-columns: repeat(2, 1fr); }
  }

  @media (max-width: 768px) {
    .info-grid { grid-template-columns: 1fr; }
    .left-panel { display: none; }
    .right-area { padding: 16px; }
    .topbar { padding: 0 16px; }
  }
`;

const WORKFLOW = ["Draft", "Pending Verification", "Pending Approval", "Active", "On Hold"];

const statusColors = {
  "Draft": { bg: "#f1f5f9", color: "#475569" },
  "Pending Verification": { bg: "#fffbeb", color: "#d97706" },
  "Pending Approval": { bg: "#eff6ff", color: "#2563eb" },
  "Active": { bg: "#f0fdf4", color: "#16a34a" },
  "On Hold": { bg: "#fef2f2", color: "#dc2626" },
  "Blacklisted": { bg: "#fef2f2", color: "#991b1b" },
};

const ROLE_ACTIONS = {
  "Sales User": [{ action: "submit", label: "Submit for Verification" }],
  "Sales Manager": [{ action: "submit", label: "Submit for Verification" }],
  "Compliance": [{ action: "verify", label: "Mark as Verified" }],
  "Management": [{ action: "approve", label: "Approve Customer" }],
  "Admin": [
    { action: "submit", label: "Submit for Verification" },
    { action: "verify", label: "Mark as Verified" },
    { action: "approve", label: "Approve" },
    { action: "hold", label: "Put On Hold" },
    { action: "activate", label: "Reactivate" },
  ],
  "super_admin": [
    { action: "submit", label: "Submit for Verification" },
    { action: "verify", label: "Mark as Verified" },
    { action: "approve", label: "Approve" },
    { action: "hold", label: "Put On Hold" },
    { action: "activate", label: "Reactivate" },
  ],
};

const OverviewTab = ({ customer, isEditing, editData, handleChange }) => (
  <>
    <div className="info-card">
      <div className="card-header">
        <div className="card-header-left">
          <ShieldCheck size={20} color="#099268" />
          <h3>Customer Identity</h3>
        </div>
      </div>
      <div className="card-body">
        <div className="info-grid">
          <div className="info-field">
            <span className="info-label">Customer Name</span>
            {isEditing ? (
              <input className="field-input" value={editData.customer_name} onChange={e => handleChange('customer_name', e.target.value)} />
            ) : (
              <span className="info-value">{customer?.customer_name}</span>
            )}
          </div>
          <div className="info-field">
            <span className="info-label">Customer Type</span>
            {isEditing ? (
              <select className="field-select" value={editData.customer_type} onChange={e => handleChange('customer_type', e.target.value)}>
                <option value="Individual">Individual</option>
                <option value="Company">Company</option>
                <option value="Government">Government</option>
                <option value="Non-Profit">Non-Profit</option>
              </select>
            ) : (
              <span className="info-value">{customer?.customer_type || 'Individual'}</span>
            )}
          </div>
          <div className="info-field">
            <span className="info-label">Customer Group</span>
            {isEditing ? (
              <input className="field-input" value={editData.customer_group} onChange={e => handleChange('customer_group', e.target.value)} />
            ) : (
              <span className="info-value">{customer?.customer_group || 'All Customer Groups'}</span>
            )}
          </div>
          <div className="info-field">
            <span className="info-label">Territory</span>
            {isEditing ? (
              <input className="field-input" value={editData.territory} onChange={e => handleChange('territory', e.target.value)} />
            ) : (
              <span className="info-value">{customer?.territory || 'All Territories'}</span>
            )}
          </div>
          <div className="info-field">
            <span className="info-label">Workflow Status</span>
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 12px',
              borderRadius: 20, fontSize: 12, fontWeight: 700,
              background: statusColors[customer?.status]?.bg || '#f1f5f9',
              color: statusColors[customer?.status]?.color || '#475569',
            }}>
              <CheckCircle2 size={14} />
              {customer?.disabled ? 'Disabled' : (customer?.status || 'Draft')}
            </span>
          </div>
        </div>
      </div>
    </div>

    <div className="info-card">
      <div className="card-header">
        <div className="card-header-left">
          <Smartphone size={20} color="#099268" />
          <h3>Contact Information</h3>
        </div>
      </div>
      <div className="card-body">
        <div className="info-grid">
          <div className="info-field">
            <span className="info-label">Mobile Number</span>
            {isEditing ? (
              <input className="field-input" value={editData.mobile_no} onChange={e => handleChange('mobile_no', e.target.value)} />
            ) : (
              <span className="info-value"><Phone size={14} color="#64748b" /> {customer?.mobile_no || '—'}</span>
            )}
          </div>
          <div className="info-field">
            <span className="info-label">Email ID</span>
            {isEditing ? (
              <input className="field-input" value={editData.email_id} onChange={e => handleChange('email_id', e.target.value)} />
            ) : (
              <span className="info-value"><Mail size={14} color="#64748b" /> {customer?.email_id || '—'}</span>
            )}
          </div>
          <div className="info-field">
            <span className="info-label">Phone Number</span>
            {isEditing ? (
              <input className="field-input" value={editData.phone_no || ''} onChange={e => handleChange('phone_no', e.target.value)} />
            ) : (
              <span className="info-value"><Phone size={14} color="#64748b" /> {customer?.phone_no || '—'}</span>
            )}
          </div>
          <div className="info-field">
            <span className="info-label">Website</span>
            {isEditing ? (
              <input className="field-input" value={editData.website || ''} onChange={e => handleChange('website', e.target.value)} />
            ) : (
              <span className="info-value"><Globe size={14} color="#64748b" /> {customer?.website || '—'}</span>
            )}
          </div>
        </div>
      </div>
    </div>

    <div className="info-card">
      <div className="card-header">
        <div className="card-header-left">
          <CreditCard size={20} color="#099268" />
          <h3>Financial Settings</h3>
        </div>
      </div>
      <div className="card-body">
        <div className="info-grid">
          <div className="info-field">
            <span className="info-label">Currency</span>
            {isEditing ? (
              <select className="field-select" value={editData.currency} onChange={e => handleChange('currency', e.target.value)}>
                <option value="INR">INR</option><option value="USD">USD</option><option value="EUR">EUR</option>
                <option value="AED">AED</option><option value="GBP">GBP</option>
              </select>
            ) : (
              <span className="info-value">{customer?.currency || 'INR'}</span>
            )}
          </div>
          <div className="info-field">
            <span className="info-label">Credit Limit</span>
            {isEditing ? (
              <input className="field-input" type="number" value={editData.credit_limit} onChange={e => handleChange('credit_limit', e.target.value)} />
            ) : (
              <span className="info-value">{customer?.credit_limit ? `${customer?.currency || 'INR'} ${parseFloat(customer.credit_limit).toLocaleString()}` : '—'}</span>
            )}
          </div>
          <div className="info-field">
            <span className="info-label">Tax ID / TRN</span>
            {isEditing ? (
              <input className="field-input" value={editData.tax_registration_no} onChange={e => handleChange('tax_registration_no', e.target.value)} />
            ) : (
              <span className="info-value">{customer?.tax_registration_no || '—'}</span>
            )}
          </div>
          <div className="info-field">
            <span className="info-label">Tax Category</span>
            {isEditing ? (
              <select className="field-select" value={editData.tax_category} onChange={e => handleChange('tax_category', e.target.value)}>
                <option value="">Select</option><option value="GST">GST</option><option value="VAT">VAT</option>
                <option value="Income Tax">Income Tax</option><option value="None">None</option>
              </select>
            ) : (
              <span className="info-value">{customer?.tax_category || '—'}</span>
            )}
          </div>
          <div className="info-field">
            <span className="info-label">Price List</span>
            {isEditing ? (
              <select className="field-select" value={editData.price_list} onChange={e => handleChange('price_list', e.target.value)}>
                <option value="">Select</option><option value="Standard">Standard</option>
                <option value="Wholesale">Wholesale</option><option value="Retail">Retail</option>
                <option value="Premium">Premium</option>
              </select>
            ) : (
              <span className="info-value">{customer?.price_list || 'Standard'}</span>
            )}
          </div>
          <div className="info-field">
            <span className="info-label">Payment Terms</span>
            {isEditing ? (
              <select className="field-select" value={editData.payment_terms} onChange={e => handleChange('payment_terms', e.target.value)}>
                <option value="">Select</option><option value="Net 15">Net 15</option><option value="Net 30">Net 30</option>
                <option value="Net 60">Net 60</option><option value="COD">COD</option><option value="Advance">Advance</option>
              </select>
            ) : (
              <span className="info-value">{customer?.payment_terms || '—'}</span>
            )}
          </div>
        </div>
      </div>
    </div>

    {customer?.notes && (
      <div className="info-card">
        <div className="card-header">
          <div className="card-header-left">
            <FileText size={20} color="#099268" />
            <h3>Additional Notes</h3>
          </div>
        </div>
        <div className="card-body">
          {isEditing ? (
            <textarea className="field-textarea" value={editData.notes} onChange={e => handleChange('notes', e.target.value)} rows={4} />
          ) : (
            <div style={{ color: '#64748b', lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>{customer?.notes}</div>
          )}
        </div>
      </div>
    )}
  </>
);

const DashboardTab = ({ customer }) => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!customer?.id) return;
      setLoading(true);
      try {
        const token = localStorage.getItem("access_token");
        const response = await fetch(`${API_BASE_URL}/customers/${customer.id}/dashboard`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!response.ok) throw new Error("Failed to load dashboard");
        const data = await response.json();
        setDashboardData(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, [customer?.id]);

  if (loading) return <div className="spinner" style={{ margin: '40px auto' }} />;
  if (error) return <div className="error-banner"><AlertCircle size={18} /> {error}</div>;
  if (!dashboardData) return null;

  return (
    <div className="dashboard-grid">
      <div className="dashboard-widget"><div className="widget-header"><div className="widget-icon" style={{ background: '#e0f2fe' }}><TrendingUp size={20} color="#0284c7" /></div><h3 className="widget-title">Total Sales</h3></div><div className="widget-value">{dashboardData.total_sales?.formatted || '₹ 0'}</div></div>
      <div className="dashboard-widget"><div className="widget-header"><div className="widget-icon" style={{ background: '#fef3c7' }}><DollarSign size={20} color="#d97706" /></div><h3 className="widget-title">Outstanding</h3></div><div className="widget-value">{dashboardData.outstanding_amount?.formatted || '₹ 0'}</div></div>
      <div className="dashboard-widget"><div className="widget-header"><div className="widget-icon" style={{ background: '#dcfce7' }}><FileText size={20} color="#16a34a" /></div><h3 className="widget-title">Last Invoice</h3></div>{dashboardData.last_invoice?.has_invoice ? <><div className="widget-value" style={{ fontSize: 18 }}>{dashboardData.last_invoice?.number}</div><div className="widget-footer"><Calendar size={12} /><span>{dashboardData.last_invoice?.date ? new Date(dashboardData.last_invoice.date).toLocaleDateString() : '—'}</span></div></> : <div className="widget-value" style={{ fontSize: 16, color: '#94a3b8' }}>No invoices yet</div>}</div>
      <div className="dashboard-widget"><div className="widget-header"><div className="widget-icon" style={{ background: '#fce7f3' }}><Package size={20} color="#db2777" /></div><h3 className="widget-title">Open Orders</h3></div><div className="widget-value" style={{ fontSize: 24 }}>{dashboardData.open_orders?.count || 0}</div></div>
      <div className="dashboard-widget"><div className="widget-header"><div className="widget-icon" style={{ background: '#e0e7ff' }}><MessageCircle size={20} color="#4f46e5" /></div><h3 className="widget-title">Last Communication</h3></div>{dashboardData.last_communication?.has_communication ? <><div className="widget-value" style={{ fontSize: 14 }}>{dashboardData.last_communication?.type}</div><div className="widget-footer"><Calendar size={12} /><span>{dashboardData.last_communication?.date ? new Date(dashboardData.last_communication.date).toLocaleDateString() : '—'}</span></div></> : <div className="widget-value" style={{ fontSize: 16, color: '#94a3b8' }}>No communication</div>}</div>
      <div className="dashboard-widget"><div className="widget-header"><div className="widget-icon" style={{ background: dashboardData.payment_delay?.risk_level === 'High' ? '#fee2e2' : '#fef3c7' }}><Clock size={20} color={dashboardData.payment_delay?.risk_level === 'High' ? '#dc2626' : '#d97706'} /></div><h3 className="widget-title">Payment Risk</h3></div><div className="widget-value" style={{ fontSize: 18 }}>{dashboardData.payment_delay?.has_delay ? `${dashboardData.payment_delay.average_days} days` : 'On Time'}</div><div className={`risk-badge ${dashboardData.payment_delay?.risk_level?.toLowerCase() || 'low'}`}>{dashboardData.payment_delay?.risk_level || 'Low'} Risk</div></div>
    </div>
  );
};

// ==================== SIMPLIFIED TABS ====================

const BankAccountsTab = ({ customer, onAdd, onEdit, onDelete }) => (
  <div className="info-card">
    <div className="card-header" style={{ justifyContent: 'space-between' }}>
      <div className="card-header-left"><CreditCard size={20} color="#099268" /><h3>Bank Accounts</h3></div>
      <button onClick={() => onAdd('bank')} className="add-btn"><Plus size={14} /> Add Bank Account</button>
    </div>
    <div className="card-body">
      {customer?.bank_accounts?.length === 0 && <div className="empty-state">No bank accounts added yet.</div>}
      {customer?.bank_accounts?.map((bank, idx) => (
        <div key={idx} className="address-card">
          <div className="card-header-mini"><span className="badge">{bank.is_primary_account ? 'Primary Account' : 'Bank Account'}</span>
            <div className="action-buttons"><button onClick={() => onEdit('bank', bank, idx)}><Edit3 size={14} /></button><button onClick={() => onDelete(idx)}><Trash2 size={14} /></button></div>
          </div>
          <div className="info-grid">
            {bank.bank_name && <div><span className="info-label">Bank</span><div>{bank.bank_name}</div></div>}
            {bank.account_name && <div><span className="info-label">Account Name</span><div>{bank.account_name}</div></div>}
            {bank.account_number && <div><span className="info-label">Account Number</span><div>{bank.account_number}</div></div>}
            {bank.currency && <div><span className="info-label">Currency</span><div>{bank.currency}</div></div>}
          </div>
        </div>
      ))}
    </div>
  </div>
);

const AddressesTab = ({ customer, onAdd, onEdit, onDelete }) => (
  <div className="info-card">
    <div className="card-header" style={{ justifyContent: 'space-between' }}>
      <div className="card-header-left"><MapPin size={20} color="#099268" /><h3>Addresses</h3></div>
      <button onClick={() => onAdd('address')} className="add-btn"><Plus size={14} /> Add Address</button>
    </div>
    <div className="card-body">
      {customer?.addresses?.length === 0 && <div className="empty-state">No addresses added yet.</div>}
      {customer?.addresses?.map((addr, idx) => (
        <div key={idx} className="address-card">
          <div className="card-header-mini"><span className="badge">{addr.address_type}{addr.is_primary_address && ' (Primary)'}</span>
            <div className="action-buttons"><button onClick={() => onEdit('address', addr, idx)}><Edit3 size={14} /></button><button onClick={() => onDelete(idx)}><Trash2 size={14} /></button></div>
          </div>
          <div className="info-grid">
            {addr.building_name && <div><span className="info-label">Building</span><div>{addr.building_name}</div></div>}
            {addr.street && <div><span className="info-label">Street</span><div>{addr.street}</div></div>}
            {addr.city && <div><span className="info-label">City</span><div>{addr.city}</div></div>}
            {addr.country && <div><span className="info-label">Country</span><div>{addr.country}</div></div>}
          </div>
        </div>
      ))}
    </div>
  </div>
);

const ContactsTab = ({ customer, onAdd, onEdit, onDelete }) => (
  <div className="info-card">
    <div className="card-header" style={{ justifyContent: 'space-between' }}>
      <div className="card-header-left"><Users size={20} color="#099268" /><h3>Contact Persons</h3></div>
      <button onClick={() => onAdd('contact')} className="add-btn"><Plus size={14} /> Add Contact</button>
    </div>
    <div className="card-body">
      {customer?.contacts?.length === 0 && <div className="empty-state">No contacts added yet.</div>}
      {customer?.contacts?.map((contact, idx) => (
        <div key={idx} className="contact-card">
          <div className="card-header-mini"><span className="badge">{contact.is_primary_contact ? 'Primary Contact' : 'Contact'}</span>
            <div className="action-buttons"><button onClick={() => onEdit('contact', contact, idx)}><Edit3 size={14} /></button><button onClick={() => onDelete(idx)}><Trash2 size={14} /></button></div>
          </div>
          <div className="info-grid">
            <div><span className="info-label">Name</span><div>{contact.first_name} {contact.last_name || ''}</div></div>
            {contact.email_id && <div><span className="info-label">Email</span><div>{contact.email_id}</div></div>}
            {contact.mobile_no && <div><span className="info-label">Mobile</span><div>{contact.mobile_no}</div></div>}
          </div>
        </div>
      ))}
    </div>
  </div>
);

const DocumentsTab = ({ customer, onAdd, onEdit, onDelete }) => {
  const handleView = (doc) => {
    if (doc.attachment) {
      const newWindow = window.open();
      if (doc.attachment.startsWith('data:image')) {
        newWindow.document.write(`<html><body style="margin:0"><img src="${doc.attachment}" style="max-width:100%"></body></html>`);
      } else if (doc.attachment.startsWith('data:application/pdf')) {
        newWindow.document.write(`<html><body style="margin:0;height:100vh"><embed src="${doc.attachment}" width="100%" height="100%"></body></html>`);
      } else { newWindow.location.href = doc.attachment; }
    } else { alert("No attachment found"); }
  };
  const handleDownload = (doc) => {
    if (doc.attachment) {
      const link = document.createElement('a');
      link.href = doc.attachment;
      let ext = 'png';
      if (doc.attachment.includes('pdf')) ext = 'pdf';
      else if (doc.attachment.includes('jpeg')) ext = 'jpg';
      link.download = `${doc.document_type || 'document'}.${ext}`;
      link.click();
    } else { alert("No attachment found"); }
  };
  return (
    <div className="info-card">
      <div className="card-header" style={{ justifyContent: 'space-between' }}>
        <div className="card-header-left"><FileText size={20} color="#099268" /><h3>Documents & KYC</h3></div>
        <button onClick={() => onAdd('document')} className="add-btn"><Plus size={14} /> Upload Document</button>
      </div>
      <div className="card-body">
        {customer?.documents?.length === 0 && <div className="empty-state">No documents uploaded yet.</div>}
        <div className="child-table-container">
          <table className="child-table"><thead><tr><th>Type</th><th>Number</th><th>Expiry</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>{customer?.documents?.map((doc, idx) => (
              <tr key={idx}><td>{doc.document_type}</td><td>{doc.document_number || '—'}</td><td>{doc.expiry_date || '—'}</td>
                <td><span className={`status-badge-small ${doc.verification_status?.toLowerCase()}`}>{doc.verification_status || 'Pending'}</span></td>
                <td><div className="action-buttons"><button onClick={() => handleView(doc)}><Eye size={14} /></button><button onClick={() => handleDownload(doc)}><Download size={14} /></button><button onClick={() => onEdit('document', doc, idx)}><Edit3 size={14} /></button><button onClick={() => onDelete(idx)}><Trash2 size={14} /></button></div></td></tr>
            ))}</tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const ActivityTab = ({ activities, activitiesLoading }) => {
  const formatDate = (d) => d ? new Date(d).toLocaleDateString() : '—';
  return (
    <div className="info-card">
      <div className="card-header"><div className="card-header-left"><Activity size={20} color="#099268" /><h3>Activity Log</h3></div></div>
      <div className="card-body">
        {activitiesLoading && <div className="spinner" style={{ width: 32, height: 32 }} />}
        {!activitiesLoading && activities.length === 0 && <div className="empty-state">No activity recorded yet.</div>}
        {activities.map((a, idx) => (
          <div key={idx} style={{ display: 'flex', gap: 12, padding: '12px 0', borderBottom: '1px solid #f1f5f9' }}>
            <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#f0fdf8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Clock size={14} color="#099268" /></div>
            <div><div><strong>{a.user_email}</strong> <span style={{ color: '#64748b' }}>{a.description}</span></div><div style={{ fontSize: 11, color: '#94a3b8' }}>{formatDate(a.created_at)}</div></div>
          </div>
        ))}
      </div>
    </div>
  );
};

function WorkflowBar({ customer, currentUserRole, onStatusChange }) {
  const [loading, setLoading] = useState(false);
  const actions = ROLE_ACTIONS[currentUserRole] || [];
  const validActions = actions.filter(({ action }) => {
    const s = customer?.status;
    if (action === "submit") return s === "Draft";
    if (action === "verify") return s === "Pending Verification";
    if (action === "approve") return s === "Pending Approval";
    if (action === "hold") return s === "Active";
    if (action === "activate") return s === "On Hold";
    return false;
  });
  const triggerAction = async (action) => {
    setLoading(true);
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(`${API_BASE_URL}/customers/${customer.id}/workflow`, {
        method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (res.ok) onStatusChange(data.current_status);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };
  if (validActions.length === 0) return null;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 20px', background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, marginBottom: 24 }}>
      <span style={{ fontSize: 12, fontWeight: 700, padding: '5px 12px', borderRadius: 20, background: statusColors[customer?.status]?.bg, color: statusColors[customer?.status]?.color }}>{customer?.status}</span>
      <span style={{ fontSize: 13, color: '#64748b' }}>→ Next action:</span>
      <div style={{ flex: 1 }} />
      {validActions.map(({ action, label }) => (
        <button key={action} disabled={loading} onClick={() => triggerAction(action)} style={{ padding: '10px 20px', borderRadius: 10, background: '#099268', color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer', opacity: loading ? 0.6 : 1 }}>{loading ? "..." : label}</button>
      ))}
    </div>
  );
}

// ==================== MAIN COMPONENT ====================

export default function CustomerDetailScreen() {
  const { id } = useParams();
  const navigate = useNavigate();

  // Unified modal state
  const [showCustomerModal, setShowCustomerModal] = useState(false);
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({});
  const [isDirty, setIsDirty] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  const [activities, setActivities] = useState([]);
  const [activitiesLoading, setActivitiesLoading] = useState(false);

  function getRoleFromToken() {
    try {
      const token = localStorage.getItem("access_token");
      if (!token) return "Sales User";
      const payload = JSON.parse(atob(token.split(".")[1]));
      return payload.role || "Sales User";
    } catch { return "Sales User"; }
  }
  const currentUserRole = getRoleFromToken();

  useEffect(() => { fetchCustomerDetails(); }, [id]);
  useEffect(() => { if (activeTab === "activity") fetchActivities(); }, [activeTab]);

  const fetchCustomerDetails = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("access_token");
      const response = await fetch(`${API_BASE_URL}/customers/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      if (!response.ok) throw new Error("Customer not found");
      const data = await response.json();
      setCustomer(data);
      setEditData({
        customer_name: data.customer_name, mobile_no: data.mobile_no || "", email_id: data.email_id || "",
        website: data.website || "", phone_no: data.phone_no || "", customer_group: data.customer_group || "All Customer Groups",
        customer_type: data.customer_type || "Individual", territory: data.territory || "All Territories",
        tax_registration_no: data.tax_registration_no || "", tax_category: data.tax_category || "",
        price_list: data.price_list || "", payment_terms: data.payment_terms || "",
        payment_terms_template: data.payment_terms_template || "", credit_limit: data.credit_limit || "",
        currency: data.currency || "INR", loyalty_program: data.loyalty_program || "",
        loyalty_tier: data.loyalty_tier || "", account_manager: data.account_manager || "",
        notes: data.notes || "", disabled: data.disabled || false,
        is_frozen: data.is_frozen || false, is_internal_customer: data.is_internal_customer || false,
      });
    } catch (err) { setError(err.message); } finally { setLoading(false); }
  };

  const fetchActivities = async () => {
    setActivitiesLoading(true);
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(`${API_BASE_URL}/activities/Customer/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) setActivities(await res.json());
    } catch (err) { console.error(err); } finally { setActivitiesLoading(false); }
  };

  const handleChange = (field, value) => { setEditData(prev => ({ ...prev, [field]: value })); setIsDirty(true); };

  const handleSave = async () => {
    setSaving(true);
    try {
      const token = localStorage.getItem("access_token");
      const updateData = {
        customer_name: editData.customer_name, mobile_no: editData.mobile_no, email_id: editData.email_id,
        phone_no: editData.phone_no, website: editData.website, customer_group: editData.customer_group,
        customer_type: editData.customer_type, territory: editData.territory,
        tax_registration_no: editData.tax_registration_no, tax_category: editData.tax_category,
        price_list: editData.price_list, payment_terms: editData.payment_terms,
        payment_terms_template: editData.payment_terms_template,
        credit_limit: editData.credit_limit ? parseFloat(editData.credit_limit) : null,
        currency: editData.currency, loyalty_program: editData.loyalty_program,
        loyalty_tier: editData.loyalty_tier, account_manager: editData.account_manager,
        notes: editData.notes, disabled: editData.disabled,
        is_frozen: editData.is_frozen, is_internal_customer: editData.is_internal_customer
      };
      const response = await fetch(`${API_BASE_URL}/customers/${id}`, {
        method: "PUT", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(updateData),
      });
      if (response.ok) { await fetchCustomerDetails(); setIsEditing(false); setIsDirty(false); }
      else { const errorData = await response.json(); setError(errorData.detail || "Failed to update"); }
    } catch (err) { setError("Network error occurred"); } finally { setSaving(false); }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditData({
      customer_name: customer?.customer_name, mobile_no: customer?.mobile_no || "", email_id: customer?.email_id || "",
      customer_group: customer?.customer_group || "All Customer Groups", customer_type: customer?.customer_type || "Individual",
      territory: customer?.territory || "All Territories", tax_registration_no: customer?.tax_registration_no || "",
      tax_category: customer?.tax_category || "", price_list: customer?.price_list || "",
      payment_terms: customer?.payment_terms || "", credit_limit: customer?.credit_limit || "",
      currency: customer?.currency || "INR", loyalty_program: customer?.loyalty_program || "",
      loyalty_tier: customer?.loyalty_tier || "", account_manager: customer?.account_manager || "",
      notes: customer?.notes || "", disabled: customer?.disabled, is_frozen: customer?.is_frozen,
      is_internal_customer: customer?.is_internal_customer
    });
    setIsDirty(false); setError("");
  };

  const handleWorkflowAdvance = (newStatus) => { setCustomer(prev => ({ ...prev, status: newStatus })); fetchCustomerDetails(); };

  // ========== UNIFIED MODAL HANDLERS ==========
  const openModalForAdd = (type) => {
    sessionStorage.setItem('customerDetailReturnPath', window.location.pathname);
    sessionStorage.setItem('modalAction', `add_${type}`);
    sessionStorage.setItem('customerId', id);
    setShowCustomerModal(true);
  };

  const openModalForEdit = (type, item, index) => {
    sessionStorage.setItem('customerDetailReturnPath', window.location.pathname);
    sessionStorage.setItem('modalAction', `edit_${type}`);
    sessionStorage.setItem('customerId', id);
    sessionStorage.setItem('editingIndex', index.toString());
    sessionStorage.setItem('editingData', JSON.stringify(item));
    setShowCustomerModal(true);
  };

  const handleModalClose = async (updated = false) => {
    setShowCustomerModal(false);
    if (updated) await fetchCustomerDetails();
    sessionStorage.removeItem('customerDetailReturnPath');
    sessionStorage.removeItem('modalAction');
    sessionStorage.removeItem('customerId');
    sessionStorage.removeItem('editingIndex');
    sessionStorage.removeItem('editingData');
  };

  // Delete handlers
  const handleDeleteAddress = async (idx) => {
    if (!window.confirm("Remove this address?")) return;
    const token = localStorage.getItem("access_token");
    const updated = customer?.addresses?.filter((_, i) => i !== idx) || [];
    await fetch(`${API_BASE_URL}/customers/${id}`, { method: "PUT", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ addresses: updated }) });
    fetchCustomerDetails();
  };

  const handleDeleteContact = async (idx) => {
    if (!window.confirm("Remove this contact?")) return;
    const token = localStorage.getItem("access_token");
    const updated = customer?.contacts?.filter((_, i) => i !== idx) || [];
    await fetch(`${API_BASE_URL}/customers/${id}`, { method: "PUT", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ contacts: updated }) });
    fetchCustomerDetails();
  };

  const handleDeleteDocument = async (idx) => {
    if (!window.confirm("Remove this document?")) return;
    const token = localStorage.getItem("access_token");
    const updated = customer?.documents?.filter((_, i) => i !== idx) || [];
    await fetch(`${API_BASE_URL}/customers/${id}`, { method: "PUT", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ documents: updated }) });
    fetchCustomerDetails();
  };

  const handleDeleteBankAccount = async (idx) => {
    if (!window.confirm("Remove this bank account?")) return;
    const token = localStorage.getItem("access_token");
    const updated = customer?.bank_accounts?.filter((_, i) => i !== idx) || [];
    await fetch(`${API_BASE_URL}/customers/${id}`, { method: "PUT", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ bank_accounts: updated }) });
    fetchCustomerDetails();
  };

  if (loading) return <div className="customer-page"><style>{css}</style><div className="spinner" style={{ margin: 'auto' }} /></div>;
  if (error) return <div className="customer-page"><style>{css}</style><div style={{ padding: 40, textAlign: 'center' }}><ShieldCheck size={48} color="#ef4444" /><h2>Error</h2><p>{error}</p><button onClick={() => navigate('/customers')}>Back</button></div></div>;

  const fullName = customer?.full_name || customer?.customer_name || "";
  const initials = fullName.substring(0, 2).toUpperCase();
  const statusColorsObj = statusColors[customer?.status || "Draft"] || statusColors["Draft"];

  return (
    <div className="customer-page">
      <style>{css}</style>
      <style>{`
        .dashboard-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 20px; }
        .dashboard-widget { background: white; border-radius: 16px; padding: 20px; border: 1px solid #e2e8f0; }
        .widget-header { display: flex; align-items: center; gap: 12px; margin-bottom: 16px; }
        .widget-icon { width: 40px; height: 40px; border-radius: 12px; display: flex; align-items: center; justify-content: center; }
        .widget-title { font-size: 13px; font-weight: 600; color: #64748b; text-transform: uppercase; margin: 0; }
        .widget-value { font-size: 28px; font-weight: 700; color: #1e293b; }
        .widget-footer { display: flex; align-items: center; gap: 6px; margin-top: 12px; padding-top: 12px; border-top: 1px solid #f1f5f9; font-size: 12px; color: #94a3b8; }
        .risk-badge { display: inline-block; padding: 4px 12px; border-radius: 20px; font-size: 11px; font-weight: 700; margin-top: 8px; }
        .risk-badge.low { background: #dcfce7; color: #16a34a; }
        .risk-badge.medium { background: #fef3c7; color: #d97706; }
        .risk-badge.high { background: #fee2e2; color: #dc2626; }
      `}</style>

      <div className="topbar">
        <div className="topbar-left">
          <button className="menu-icon" onClick={() => navigate('/customers')}><ChevronLeft size={20} /></button>
          <span className="customer-title">{fullName}</span>
          <span className="workflow-badge" style={{ background: statusColorsObj.bg, color: statusColorsObj.color }}>{customer?.status || "Draft"}</span>
          {isDirty && <span style={{ fontSize: 12, color: '#d97706', background: '#fffbeb', padding: '4px 12px', borderRadius: 20 }}>Unsaved Changes</span>}
        </div>
        <div className="topbar-right">
          <button className="tb-btn-icon" onClick={() => window.print()}><Printer size={18} /></button>
{!isEditing ? (
  <button 
    className="save-btn" 
    onClick={() => {
      // Instead of setIsEditing(true), open the modal with pre-filled data
      sessionStorage.setItem('modalAction', 'edit_full_customer');
      sessionStorage.setItem('customerId', id);
      sessionStorage.setItem('editingData', JSON.stringify(customer));
      setShowCustomerModal(true);
    }} 
    style={{ background: '#f1f5f9', color: '#1e293b', boxShadow: 'none' }}
  >
    <Edit3 size={16} /> Edit
  </button>
) : (
  <>
    <button className="tb-btn" onClick={handleCancel}><X size={16} /> Cancel</button>
    <button className="save-btn" onClick={handleSave} disabled={saving}>
      {saving ? "Saving..." : <><Check size={16} /> Save Changes</>}
    </button>
  </>
)}
        </div>
      </div>

      <div className="body-wrap">
        <div className="left-panel">
          <div className="avatar-box"><div className="avatar-circle">{initials || <User size={36} />}</div><h2 style={{ margin: 0, fontSize: 16 }}>{fullName}</h2><span className="customer-code">Code: {customer?.customer_code || `#${id?.substring(0, 8)}`}</span></div>
          <div className="meta-items">
            {[
              { id: "overview", icon: <User size={16} />, label: "Overview" },
              { id: "dashboard", icon: <TrendingUp size={16} />, label: "Dashboard" },
              { id: "addresses", icon: <MapPin size={16} />, label: "Addresses" },
              { id: "contacts", icon: <Users size={16} />, label: "Contacts" },
              { id: "documents", icon: <FileText size={16} />, label: "Documents" },
              { id: "bank_accounts", icon: <CreditCard size={16} />, label: "Bank Accounts" },
              { id: "activity", icon: <Activity size={16} />, label: "Activity" },
            ].map(tab => (
              <div key={tab.id} className={`meta-row ${activeTab === tab.id ? "meta-row-active" : ""}`} onClick={() => setActiveTab(tab.id)}>
                <div className="meta-row-left">{tab.icon}<span>{tab.label}</span></div><ChevronRightIcon size={14} />
              </div>
            ))}
          </div>
          <div style={{ padding: 20, borderTop: '1px solid var(--border-color)' }}>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Created</div>
            <div style={{ fontSize: 12 }}>{customer?.created_at ? new Date(customer.created_at).toLocaleDateString() : '—'}</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 12 }}>Last Updated</div>
            <div style={{ fontSize: 12 }}>{customer?.updated_at ? new Date(customer.updated_at).toLocaleDateString() : '—'}</div>
          </div>
        </div>

        <div className="right-area">
          {(customer?.is_frozen || customer?.disabled || customer?.status === "On Hold" || customer?.status === "Blacklisted") && (
            <div style={{ background: customer?.status === "Blacklisted" ? '#fef2f2' : '#fffbeb', border: customer?.status === "Blacklisted" ? '1px solid #fecaca' : '1px solid #fde68a', borderRadius: 12, padding: '16px 20px', marginBottom: 24 }}>
              <ShieldCheck size={22} color={customer?.status === "Blacklisted" ? "#dc2626" : "#d97706"} />
              <div style={{ fontWeight: 700, color: customer?.status === "Blacklisted" ? "#dc2626" : "#92400e" }}>
                {customer?.disabled ? "⚠️ Account Disabled" : customer?.is_frozen ? "❄️ Account Frozen" : customer?.status === "Blacklisted" ? "⛔ Account Blacklisted" : "⏸️ Account On Hold"}
              </div>
              {customer?.freeze_reason && <div style={{ color: "#b45309", fontSize: 13 }}>Reason: {customer.freeze_reason}</div>}
            </div>
          )}

          {customer && <WorkflowBar customer={customer} currentUserRole={currentUserRole} onStatusChange={handleWorkflowAdvance} />}

          {activeTab === "overview" && <OverviewTab customer={customer} isEditing={isEditing} editData={editData} handleChange={handleChange} />}
          {activeTab === "dashboard" && <DashboardTab customer={customer} />}
          {activeTab === "addresses" && <AddressesTab customer={customer} onAdd={openModalForAdd} onEdit={openModalForEdit} onDelete={handleDeleteAddress} />}
          {activeTab === "contacts" && <ContactsTab customer={customer} onAdd={openModalForAdd} onEdit={openModalForEdit} onDelete={handleDeleteContact} />}
          {activeTab === "documents" && <DocumentsTab customer={customer} onAdd={openModalForAdd} onEdit={openModalForEdit} onDelete={handleDeleteDocument} />}
          {activeTab === "bank_accounts" && <BankAccountsTab customer={customer} onAdd={openModalForAdd} onEdit={openModalForEdit} onDelete={handleDeleteBankAccount} />}
          {activeTab === "activity" && <ActivityTab activities={activities} activitiesLoading={activitiesLoading} />}
        </div>
      </div>

      {showCustomerModal && (
        <CustomerModal isOpen={showCustomerModal} onClose={() => handleModalClose(false)} onSuccess={() => handleModalClose(true)} editingCustomer={customer} />
      )}
    </div>
  );
}