import { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import {
  User, ChevronLeft, ChevronRight, Printer, MoreVertical,
  Phone, Mail, MapPin, Building2, CreditCard, Award, Briefcase,
  Hash, FileText, Users, Home, Smartphone, Globe, Calendar, Clock,
  CheckCircle2, ShieldCheck, Edit3, X, Check, Trash2, Plus,
  Activity, ChevronRight as ChevronRightIcon, Eye, Download
} from "lucide-react";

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
  .document-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  background: #f0fdf8;
  border: 1px solid #099268;
  border-radius: 6px;
  color: #099268;
  text-decoration: none;
  font-size: 12px;
  font-weight: 600;
  transition: all 0.2s;
}

.document-link:hover {
  background: #099268;
  color: white;
  border-color: #099268;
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

// After your existing imports, replace the existing WORKFLOW and statusColors with:

const WORKFLOW = ["Draft", "Pending Verification", "Pending Approval", "Active", "On Hold"];

const statusColors = {
  "Draft": { bg: "#f1f5f9", color: "#475569" },
  "Pending Verification": { bg: "#fffbeb", color: "#d97706" },
  "Pending Approval": { bg: "#eff6ff", color: "#2563eb" },
  "Active": { bg: "#f0fdf4", color: "#16a34a" },
  "On Hold": { bg: "#fef2f2", color: "#dc2626" },
  "Blacklisted": { bg: "#fef2f2", color: "#991b1b" },
};

// ADD THIS — role to allowed actions map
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
    {/* Identity Card */}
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
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '4px 12px',
              borderRadius: 20,
              fontSize: 12,
              fontWeight: 700,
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

    {/* Contact Information Card */}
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
              <input className="field-input" value={editData.mobile_no} onChange={e => handleChange('mobile_no', e.target.value)} placeholder="+91 XXXXXXXXXX" />
            ) : (
              <span className="info-value"><Phone size={14} color="#64748b" /> {customer?.mobile_no || '—'}</span>
            )}
          </div>
          <div className="info-field">
            <span className="info-label">Email ID</span>
            {isEditing ? (
              <input className="field-input" value={editData.email_id} onChange={e => handleChange('email_id', e.target.value)} placeholder="customer@example.com" />
            ) : (
              <span className="info-value"><Mail size={14} color="#64748b" /> {customer?.email_id || '—'}</span>
            )}
          </div>
          <div className="info-field">
            <span className="info-label">Phone Number</span>
            {isEditing ? (
              <input className="field-input" value={editData.phone_no || ''} onChange={e => handleChange('phone_no', e.target.value)} placeholder="Landline number" />
            ) : (
              <span className="info-value"><Phone size={14} color="#64748b" /> {customer?.phone_no || '—'}</span>
            )}
          </div>
          <div className="info-field">
            <span className="info-label">Website</span>
            {isEditing ? (
              <input className="field-input" value={editData.website || ''} onChange={e => handleChange('website', e.target.value)} placeholder="https://example.com" />
            ) : (
              <span className="info-value"><Globe size={14} color="#64748b" /> {customer?.website || '—'}</span>
            )}
          </div>
        </div>
      </div>
    </div>

    {/* Financial Settings Card */}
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
                <option value="INR">INR - Indian Rupee</option>
                <option value="USD">USD - US Dollar</option>
                <option value="EUR">EUR - Euro</option>
                <option value="AED">AED - UAE Dirham</option>
                <option value="GBP">GBP - British Pound</option>
              </select>
            ) : (
              <span className="info-value">{customer?.currency || 'INR'}</span>
            )}
          </div>
          <div className="info-field">
            <span className="info-label">Credit Limit</span>
            {isEditing ? (
              <input className="field-input" type="number" value={editData.credit_limit} onChange={e => handleChange('credit_limit', e.target.value)} placeholder="0.00" />
            ) : (
              <span className="info-value">
                {customer?.credit_limit ? `${customer?.currency || 'INR'} ${parseFloat(customer.credit_limit).toLocaleString()}` : '—'}
              </span>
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
                <option value="">Select</option>
                <option value="GST">GST</option>
                <option value="VAT">VAT</option>
                <option value="Income Tax">Income Tax</option>
                <option value="None">None</option>
              </select>
            ) : (
              <span className="info-value">{customer?.tax_category || '—'}</span>
            )}
          </div>
          <div className="info-field">
            <span className="info-label">Price List</span>
            {isEditing ? (
              <select className="field-select" value={editData.price_list} onChange={e => handleChange('price_list', e.target.value)}>
                <option value="">Select</option>
                <option value="Standard">Standard</option>
                <option value="Wholesale">Wholesale</option>
                <option value="Retail">Retail</option>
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
                <option value="">Select</option>
                <option value="Net 15">Net 15</option>
                <option value="Net 30">Net 30</option>
                <option value="Net 60">Net 60</option>
                <option value="COD">COD</option>
                <option value="Advance">Advance</option>
                <option value="Upon Delivery">Upon Delivery</option>
              </select>
            ) : (
              <span className="info-value">{customer?.payment_terms || '—'}</span>
            )}
          </div>
          <div className="info-field">
            <span className="info-label">Payment Terms Template</span>
            {isEditing ? (
              <input className="field-input" value={editData.payment_terms_template || ''} onChange={e => handleChange('payment_terms_template', e.target.value)} placeholder="e.g., Net 30" />
            ) : (
              <span className="info-value">{customer?.payment_terms_template || '—'}</span>
            )}
          </div>
        </div>
      </div>
    </div>



    {/* Notes Card */}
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

const BankAccountsTab = ({
  customer,
  editingBankIndex,
  editingBank,
  handleEditBank,
  handleUpdateBank,
  handleCancelEditBank,
  showAddBankAccount,
  setShowAddBankAccount,
  newBankAccount,
  setNewBankAccount,
  onAddBankAccount,  // Changed from handleAddBankAccount
  onDeleteBankAccount  // Changed from handleDeleteBankAccount
}) => (
  <div className="info-card">
    <div className="card-header" style={{ justifyContent: 'space-between' }}>
      <div className="card-header-left">
        <CreditCard size={20} color="#099268" />
        <h3>Bank Accounts</h3>
      </div>
      <button
        onClick={() => setShowAddBankAccount(true)}
        style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', background: '#099268', color: 'white', border: 'none', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
      >
        <Plus size={14} /> Add Bank Account
      </button>
    </div>
    <div className="card-body">
      {customer?.bank_accounts?.length === 0 && (
        <div style={{ color: '#94a3b8', textAlign: 'center', padding: '32px 0' }}>
          No bank accounts added yet.
        </div>
      )}

      {customer?.bank_accounts?.map((bank, idx) => (
        <div key={idx} className="address-card">
          {editingBankIndex === idx ? (
            // Edit Mode
            <>
              <div style={{ fontSize: 14, fontWeight: 700, color: '#099268', marginBottom: 16 }}>Edit Bank Account</div>
              <div className="info-grid">
                <div className="info-field">
                  <span className="info-label">Bank Name *</span>
                  <input
                    className="field-input"
                    value={editingBank.bank_name || ''}
                    onChange={e => setEditingBank({ ...editingBank, bank_name: e.target.value })}
                    placeholder="Bank Name"
                  />
                </div>
                <div className="info-field">
                  <span className="info-label">Branch Name</span>
                  <input
                    className="field-input"
                    value={editingBank.branch_name || ''}
                    onChange={e => setEditingBank({ ...editingBank, branch_name: e.target.value })}
                    placeholder="Branch Name"
                  />
                </div>
                <div className="info-field">
                  <span className="info-label">Account Name *</span>
                  <input
                    className="field-input"
                    value={editingBank.account_name || ''}
                    onChange={e => setEditingBank({ ...editingBank, account_name: e.target.value })}
                    placeholder="Account Name"
                  />
                </div>
                <div className="info-field">
                  <span className="info-label">Account Number *</span>
                  <input
                    className="field-input"
                    value={editingBank.account_number || ''}
                    onChange={e => setEditingBank({ ...editingBank, account_number: e.target.value })}
                    placeholder="Account Number"
                  />
                </div>
                <div className="info-field">
                  <span className="info-label">IBAN</span>
                  <input
                    className="field-input"
                    value={editingBank.iban || ''}
                    onChange={e => setEditingBank({ ...editingBank, iban: e.target.value })}
                    placeholder="IBAN"
                  />
                </div>
                <div className="info-field">
                  <span className="info-label">SWIFT Code</span>
                  <input
                    className="field-input"
                    value={editingBank.swift_code || ''}
                    onChange={e => setEditingBank({ ...editingBank, swift_code: e.target.value })}
                    placeholder="SWIFT Code"
                  />
                </div>
                <div className="info-field">
                  <span className="info-label">Currency</span>
                  <select
                    className="field-select"
                    value={editingBank.currency || 'INR'}
                    onChange={e => setEditingBank({ ...editingBank, currency: e.target.value })}
                  >
                    <option value="INR">INR - Indian Rupee</option>
                    <option value="USD">USD - US Dollar</option>
                    <option value="EUR">EUR - Euro</option>
                    <option value="AED">AED - UAE Dirham</option>
                    <option value="GBP">GBP - British Pound</option>
                  </select>
                </div>
                <div className="info-field">
                  <span className="info-label">Primary Account</span>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', marginTop: 8 }}>
                    <input
                      type="checkbox"
                      checked={editingBank.is_primary_account || false}
                      onChange={e => setEditingBank({ ...editingBank, is_primary_account: e.target.checked })}
                    />
                    <span>Set as primary account</span>
                  </label>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 12, marginTop: 16, justifyContent: 'flex-end' }}>
                <button onClick={handleCancelEditBank} style={{ padding: '8px 16px', background: '#f1f5f9', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600 }}>Cancel</button>
                <button onClick={handleUpdateBank} style={{ padding: '8px 20px', background: '#099268', color: 'white', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600 }}>Update Account</button>
              </div>
            </>
          ) : (
            // View Mode
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                <span style={{
                  background: bank.is_primary_account ? '#f0fdf8' : '#f1f5f9',
                  color: bank.is_primary_account ? '#099268' : '#475569',
                  padding: '4px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600
                }}>
                  {bank.is_primary_account ? 'Primary Account' : 'Bank Account'}
                </span>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button onClick={() => handleEditBank(idx, bank)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' }} title="Edit Bank Account">
                    <Edit3 size={14} />
                  </button>
                  <button onClick={() => onDeleteBankAccount(idx)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' }} title="Delete Bank Account">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              <div className="info-grid">
                {[
                  ['Bank Name', bank.bank_name],
                  ['Branch', bank.branch_name],
                  ['Account Name', bank.account_name],
                  ['Account Number', bank.account_number],
                  ['IBAN', bank.iban],
                  ['SWIFT Code', bank.swift_code],
                  ['Currency', bank.currency]
                ].map(([label, value]) => value && (
                  <div key={label} className="info-field">
                    <span className="info-label">{label}</span>
                    <span className="info-value">{value || '—'}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      ))}

      {/* Add Bank Account Form */}
      {showAddBankAccount && (
        <div className="add-form">
          <div style={{ fontSize: 14, fontWeight: 700, color: '#099268', marginBottom: 16 }}>New Bank Account</div>
          <div className="info-grid">
            <div className="info-field">
              <span className="info-label">Bank Name *</span>
              <input
                type="text"
                className="field-input"
                placeholder="Bank Name"
                value={newBankAccount.bank_name}
                onChange={e => setNewBankAccount({ ...newBankAccount, bank_name: e.target.value })}
              />
            </div>
            <div className="info-field">
              <span className="info-label">Branch Name</span>
              <input
                type="text"
                className="field-input"
                placeholder="Branch Name"
                value={newBankAccount.branch_name}
                onChange={e => setNewBankAccount({ ...newBankAccount, branch_name: e.target.value })}
              />
            </div>
            <div className="info-field">
              <span className="info-label">Account Name *</span>
              <input
                type="text"
                className="field-input"
                placeholder="Account Name"
                value={newBankAccount.account_name}
                onChange={e => setNewBankAccount({ ...newBankAccount, account_name: e.target.value })}
              />
            </div>
            <div className="info-field">
              <span className="info-label">Account Number *</span>
              <input
                type="text"
                className="field-input"
                placeholder="Account Number"
                value={newBankAccount.account_number}
                onChange={e => setNewBankAccount({ ...newBankAccount, account_number: e.target.value })}
              />
            </div>
            <div className="info-field">
              <span className="info-label">IBAN</span>
              <input
                type="text"
                className="field-input"
                placeholder="IBAN"
                value={newBankAccount.iban}
                onChange={e => setNewBankAccount({ ...newBankAccount, iban: e.target.value })}
              />
            </div>
            <div className="info-field">
              <span className="info-label">SWIFT Code</span>
              <input
                type="text"
                className="field-input"
                placeholder="SWIFT Code"
                value={newBankAccount.swift_code}
                onChange={e => setNewBankAccount({ ...newBankAccount, swift_code: e.target.value })}
              />
            </div>
            <div className="info-field">
              <span className="info-label">Currency</span>
              <select
                className="field-select"
                value={newBankAccount.currency}
                onChange={e => setNewBankAccount({ ...newBankAccount, currency: e.target.value })}
              >
                <option value="INR">INR - Indian Rupee</option>
                <option value="USD">USD - US Dollar</option>
                <option value="EUR">EUR - Euro</option>
                <option value="AED">AED - UAE Dirham</option>
                <option value="GBP">GBP - British Pound</option>
              </select>
            </div>
            <div className="info-field">
              <span className="info-label">Primary Account</span>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', marginTop: 8 }}>
                <input
                  type="checkbox"
                  checked={newBankAccount.is_primary_account || false}
                  onChange={e => setNewBankAccount({ ...newBankAccount, is_primary_account: e.target.checked })}
                />
                <span>Set as primary account</span>
              </label>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 12, marginTop: 16, justifyContent: 'flex-end' }}>
            <button onClick={() => setShowAddBankAccount(false)} style={{ padding: '8px 16px', background: '#f1f5f9', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600 }}>Cancel</button>
            <button onClick={onAddBankAccount} style={{ padding: '8px 20px', background: '#099268', color: 'white', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600 }}>Add Account</button>
          </div>
        </div>
      )}
    </div>
  </div>
);

// Addresses Tab Component
const AddressesTab = ({
  customer,
  showAddAddress,
  setShowAddAddress,
  newAddress,
  setNewAddress,
  handleSaveAddress,
  handleDeleteAddress,
  editingAddressIndex,
  editingAddress,
  handleEditAddress,
  handleUpdateAddress,
  handleCancelEditAddress
}) => (
  <div className="info-card">
    <div className="card-header" style={{ justifyContent: 'space-between' }}>
      <div className="card-header-left">
        <MapPin size={20} color="#099268" />
        <h3>Addresses</h3>
      </div>
      <button onClick={() => setShowAddAddress(true)} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', background: '#099268', color: 'white', border: 'none', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
        <Plus size={14} /> Add Address
      </button>
    </div>
    <div className="card-body">
      {customer?.addresses?.length === 0 && (
        <div style={{ color: '#94a3b8', textAlign: 'center', padding: '32px 0' }}>No addresses added yet.</div>
      )}

      {customer?.addresses?.map((addr, idx) => (
        <div key={idx} className="address-card">
          {editingAddressIndex === idx ? (
            // Edit Mode
            <>
              <div style={{ fontSize: 14, fontWeight: 700, color: '#099268', marginBottom: 16 }}>Edit Address</div>
              <div className="info-grid">
                <div className="info-field">
                  <span className="info-label">Type</span>
                  <select
                    className="field-select"
                    value={editingAddress.address_type || 'Billing'}
                    onChange={e => setEditingAddress({ ...editingAddress, address_type: e.target.value })}
                  >
                    <option>Billing</option><option>Shipping</option><option>Office</option><option>Home</option>
                  </select>
                </div>
                <div className="info-field">
                  <span className="info-label">Building Name</span>
                  <input className="field-input" value={editingAddress.building_name || ''} onChange={e => setEditingAddress({ ...editingAddress, building_name: e.target.value })} />
                </div>
                <div className="info-field">
                  <span className="info-label">Street</span>
                  <input className="field-input" value={editingAddress.street || ''} onChange={e => setEditingAddress({ ...editingAddress, street: e.target.value })} />
                </div>
                <div className="info-field">
                  <span className="info-label">City</span>
                  <input className="field-input" value={editingAddress.city || ''} onChange={e => setEditingAddress({ ...editingAddress, city: e.target.value })} />
                </div>
                <div className="info-field">
                  <span className="info-label">State</span>
                  <input className="field-input" value={editingAddress.state || ''} onChange={e => setEditingAddress({ ...editingAddress, state: e.target.value })} />
                </div>
                <div className="info-field">
                  <span className="info-label">Country</span>
                  <input className="field-input" value={editingAddress.country || 'India'} onChange={e => setEditingAddress({ ...editingAddress, country: e.target.value })} />
                </div>
                <div className="info-field">
                  <span className="info-label">Postal Code</span>
                  <input className="field-input" value={editingAddress.postal_code || ''} onChange={e => setEditingAddress({ ...editingAddress, postal_code: e.target.value })} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: 12, marginTop: 16, justifyContent: 'flex-end' }}>
                <button onClick={handleCancelEditAddress} style={{ padding: '8px 16px', background: '#f1f5f9', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600 }}>Cancel</button>
                <button onClick={handleUpdateAddress} style={{ padding: '8px 20px', background: '#099268', color: 'white', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600 }}>Update Address</button>
              </div>
            </>
          ) : (
            // View Mode
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                <span style={{ background: '#f0fdf8', color: '#099268', padding: '4px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600 }}>
                  {addr.address_type || addr.type || 'Address'}
                </span>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button onClick={() => handleEditAddress(idx, addr)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' }} title="Edit Address">
                    <Edit3 size={14} />
                  </button>
                  <button onClick={() => handleDeleteAddress(idx)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' }} title="Delete Address">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              <div className="info-grid">
                {[
                  ['Building', addr.building_name || addr.buildingName],
                  ['Street', addr.street],
                  ['Area', addr.area],
                  ['City', addr.city],
                  ['State', addr.state],
                  ['Country', addr.country],
                  ['Postal Code', addr.postal_code || addr.postalCode]
                ].map(([label, value]) => value && (
                  <div key={label} className="info-field">
                    <span className="info-label">{label}</span>
                    <span className="info-value">{value || '—'}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      ))}

      {/* Add Address Form - same as before */}
      {showAddAddress && (
        <div className="add-form">
          <div style={{ fontSize: 14, fontWeight: 700, color: '#099268', marginBottom: 16 }}>New Address</div>
          <div className="info-grid">
            <div className="info-field">
              <span className="info-label">Type</span>
              <select className="field-select" value={newAddress.address_type} onChange={e => setNewAddress({ ...newAddress, address_type: e.target.value })}>
                <option>Billing</option><option>Shipping</option><option>Office</option><option>Home</option>
              </select>
            </div>
            {[['building_name', 'Building Name'], ['street', 'Street'], ['city', 'City'], ['state', 'State'], ['postal_code', 'Postal Code']].map(([field, label]) => (
              <div key={field} className="info-field">
                <span className="info-label">{label}</span>
                <input className="field-input" value={newAddress[field]} onChange={e => setNewAddress({ ...newAddress, [field]: e.target.value })} placeholder={label} />
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 12, marginTop: 16, justifyContent: 'flex-end' }}>
            <button onClick={() => setShowAddAddress(false)} style={{ padding: '8px 16px', background: '#f1f5f9', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600 }}>Cancel</button>
            <button onClick={handleSaveAddress} style={{ padding: '8px 20px', background: '#099268', color: 'white', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600 }}>Save Address</button>
          </div>
        </div>
      )}
    </div>
  </div>
);

// Contacts Tab Component
// Contacts Tab Component - WITH EDIT BUTTON
const ContactsTab = ({
  customer,
  showAddContact,
  setShowAddContact,
  newContact,
  setNewContact,
  handleSaveContact,
  handleDeleteContact,
  editingContactIndex,
  editingContact,
  handleEditContact,
  handleUpdateContact,
  handleCancelEditContact
}) => (
  <div className="info-card">
    <div className="card-header" style={{ justifyContent: 'space-between' }}>
      <div className="card-header-left">
        <Users size={20} color="#099268" />
        <h3>Contact Persons</h3>
      </div>
      <button onClick={() => setShowAddContact(true)} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', background: '#099268', color: 'white', border: 'none', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
        <Plus size={14} /> Add Contact
      </button>
    </div>
    <div className="card-body">
      {customer?.contacts?.length === 0 && (
        <div style={{ color: '#94a3b8', textAlign: 'center', padding: '32px 0' }}>No contacts added yet.</div>
      )}

      {customer?.contacts?.map((contact, idx) => (
        <div key={idx} className="contact-card">
          {editingContactIndex === idx ? (
            // Edit Mode
            <>
              <div style={{ fontSize: 14, fontWeight: 700, color: '#099268', marginBottom: 16 }}>Edit Contact Person</div>
              <div className="info-grid">
                <div className="info-field">
                  <span className="info-label">Salutation</span>
                  <input className="field-input" value={editingContact.salutation || ''} onChange={e => setEditingContact({ ...editingContact, salutation: e.target.value })} />
                </div>
                <div className="info-field">
                  <span className="info-label">First Name *</span>
                  <input className="field-input" value={editingContact.first_name || ''} onChange={e => setEditingContact({ ...editingContact, first_name: e.target.value })} />
                </div>
                <div className="info-field">
                  <span className="info-label">Last Name</span>
                  <input className="field-input" value={editingContact.last_name || ''} onChange={e => setEditingContact({ ...editingContact, last_name: e.target.value })} />
                </div>
                <div className="info-field">
                  <span className="info-label">Designation</span>
                  <input className="field-input" value={editingContact.designation || ''} onChange={e => setEditingContact({ ...editingContact, designation: e.target.value })} />
                </div>
                <div className="info-field">
                  <span className="info-label">Department</span>
                  <input className="field-input" value={editingContact.department || ''} onChange={e => setEditingContact({ ...editingContact, department: e.target.value })} />
                </div>
                <div className="info-field">
                  <span className="info-label">Email</span>
                  <input className="field-input" type="email" value={editingContact.email_id || ''} onChange={e => setEditingContact({ ...editingContact, email_id: e.target.value })} />
                </div>
                <div className="info-field">
                  <span className="info-label">Mobile</span>
                  <input className="field-input" value={editingContact.mobile_no || ''} onChange={e => setEditingContact({ ...editingContact, mobile_no: e.target.value })} />
                </div>
                <div className="info-field">
                  <span className="info-label">Phone</span>
                  <input className="field-input" value={editingContact.phone_no || ''} onChange={e => setEditingContact({ ...editingContact, phone_no: e.target.value })} />
                </div>
                <div className="info-field">
                  <span className="info-label">Primary Contact</span>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={editingContact.is_primary_contact || false}
                      onChange={e => setEditingContact({ ...editingContact, is_primary_contact: e.target.checked })}
                    />
                    <span>Set as primary contact</span>
                  </label>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 12, marginTop: 16, justifyContent: 'flex-end' }}>
                <button onClick={handleCancelEditContact} style={{ padding: '8px 16px', background: '#f1f5f9', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600 }}>Cancel</button>
                <button onClick={handleUpdateContact} style={{ padding: '8px 20px', background: '#099268', color: 'white', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600 }}>Update Contact</button>
              </div>
            </>
          ) : (
            // View Mode
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                <span style={{
                  background: contact.is_primary_contact ? '#f0fdf8' : '#f1f5f9',
                  color: contact.is_primary_contact ? '#099268' : '#475569',
                  padding: '4px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600
                }}>
                  {contact.is_primary_contact ? 'Primary Contact' : 'Contact'}
                </span>
                <div style={{ display: 'flex', gap: 8 }}>
                  {/* ADD EDIT BUTTON HERE - This was missing! */}
                  <button
                    onClick={() => handleEditContact(idx, contact)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' }}
                    title="Edit Contact"
                  >
                    <Edit3 size={14} />
                  </button>
                  <button
                    onClick={() => handleDeleteContact(idx)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' }}
                    title="Delete Contact"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              <div className="info-grid">
                {[
                  ['Salutation', contact.salutation],
                  ['First Name', contact.first_name || contact.firstName],
                  ['Last Name', contact.last_name || contact.lastName],
                  ['Designation', contact.designation],
                  ['Department', contact.department],
                  ['Email', contact.email_id || contact.email],
                  ['Mobile', contact.mobile_no || contact.mobile],
                  ['Phone', contact.phone_no || contact.phone]
                ].map(([label, value]) => value && (
                  <div key={label} className="info-field">
                    <span className="info-label">{label}</span>
                    <span className="info-value">{value || '—'}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      ))}

      {showAddContact && (
        <div className="add-form">
          <div style={{ fontSize: 14, fontWeight: 700, color: '#099268', marginBottom: 16 }}>New Contact Person</div>
          <div className="info-grid">
            <div className="info-field">
              <span className="info-label">Salutation</span>
              <input className="field-input" value={newContact.salutation || ''} onChange={e => setNewContact({ ...newContact, salutation: e.target.value })} />
            </div>
            <div className="info-field">
              <span className="info-label">First Name *</span>
              <input className="field-input" value={newContact.first_name || ''} onChange={e => setNewContact({ ...newContact, first_name: e.target.value })} />
            </div>
            <div className="info-field">
              <span className="info-label">Last Name</span>
              <input className="field-input" value={newContact.last_name || ''} onChange={e => setNewContact({ ...newContact, last_name: e.target.value })} />
            </div>
            <div className="info-field">
              <span className="info-label">Designation</span>
              <input className="field-input" value={newContact.designation || ''} onChange={e => setNewContact({ ...newContact, designation: e.target.value })} />
            </div>
            <div className="info-field">
              <span className="info-label">Department</span>
              <input className="field-input" value={newContact.department || ''} onChange={e => setNewContact({ ...newContact, department: e.target.value })} />
            </div>
            <div className="info-field">
              <span className="info-label">Email</span>
              <input className="field-input" type="email" value={newContact.email_id || ''} onChange={e => setNewContact({ ...newContact, email_id: e.target.value })} />
            </div>
            <div className="info-field">
              <span className="info-label">Mobile</span>
              <input className="field-input" value={newContact.mobile_no || ''} onChange={e => setNewContact({ ...newContact, mobile_no: e.target.value })} />
            </div>
            <div className="info-field">
              <span className="info-label">Phone</span>
              <input className="field-input" value={newContact.phone_no || ''} onChange={e => setNewContact({ ...newContact, phone_no: e.target.value })} />
            </div>
            <div className="info-field">
              <span className="info-label">Primary Contact</span>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                <input type="checkbox" checked={newContact.is_primary_contact || false} onChange={e => setNewContact({ ...newContact, is_primary_contact: e.target.checked })} />
                <span>Set as primary contact</span>
              </label>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 12, marginTop: 16, justifyContent: 'flex-end' }}>
            <button onClick={() => setShowAddContact(false)} style={{ padding: '8px 16px', background: '#f1f5f9', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600 }}>Cancel</button>
            <button onClick={handleSaveContact} style={{ padding: '8px 20px', background: '#099268', color: 'white', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600 }}>Save Contact</button>
          </div>
        </div>
      )}
    </div>
  </div>
);

// Activity Tab Component
const ActivityTab = ({ activities, activitiesLoading }) => {
  // Clean up the description for display
  const cleanDescription = (description) => {
    if (description.includes('updated_by:')) {
      return 'updated customer record';
    }
    return description;
  };

  // Format only the date (DD/MM/YYYY)
  const formatDateOnly = (dateString) => {
    if (!dateString) return '—';

    try {
      let date;

      // Handle SQLite format "2024-01-15 10:30:00"
      if (typeof dateString === 'string' && dateString.includes(' ') && !dateString.includes('T')) {
        date = new Date(dateString.replace(' ', 'T') + 'Z');
      } else {
        date = new Date(dateString);
      }

      if (isNaN(date.getTime())) return '—';

      // Format to IST date only
      const istDate = new Date(date.toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));

      const day = istDate.getDate().toString().padStart(2, '0');
      const month = (istDate.getMonth() + 1).toString().padStart(2, '0');
      const year = istDate.getFullYear();

      return `${day}/${month}/${year}`;
    } catch (error) {
      console.error("Date formatting error:", error);
      return '—';
    }
  };

  return (
    <div className="info-card">
      <div className="card-header">
        <div className="card-header-left">
          <Activity size={20} color="#099268" />
          <h3>Activity Log</h3>
        </div>
      </div>
      <div className="card-body">
        {activitiesLoading && <div style={{ textAlign: 'center', padding: 32 }}><div className="spinner" style={{ width: 32, height: 32 }} /></div>}
        {!activitiesLoading && activities.length === 0 && (
          <div style={{ color: '#94a3b8', textAlign: 'center', padding: 32 }}>No activity recorded yet.</div>
        )}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {activities.map((a, idx) => (
            <div key={idx} style={{
              display: 'flex',
              gap: 12,
              padding: '12px 0',
              borderBottom: idx < activities.length - 1 ? '1px solid #f1f5f9' : 'none',
              alignItems: 'flex-start'
            }}>
              <div style={{
                width: 32,
                height: 32,
                borderRadius: '50%',
                background: '#f0fdf8',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                marginTop: 2
              }}>
                <Clock size={14} color="#099268" />
              </div>
              <div style={{ flex: 1 }}>
                <div>
                  <span style={{ fontWeight: 600, fontSize: 13, color: '#1e293b' }}>{a.user_email}</span>
                  <span style={{ fontSize: 13, color: '#64748b', marginLeft: 6 }}>
                    {cleanDescription(a.description)}
                  </span>
                </div>
                <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 4 }}>
                  {formatDateOnly(a.created_at)}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Documents Tab Component with working View and Download
const DocumentsTab = ({ customer }) => {
  const handleView = (doc) => {
    try {
      if (doc.attachment) {
        // Open the base64 data directly in a new tab
        const newWindow = window.open();
        if (newWindow) {
          // For images
          if (doc.attachment.startsWith('data:image')) {
            newWindow.document.write(`
              <html>
                <head><title>${doc.document_type || 'Document'}</title></head>
                <body style="margin:0; padding:0; display:flex; justify-content:center; align-items:center; background:#f5f5f5;">
                  <img src="${doc.attachment}" style="max-width:100%; max-height:100vh; object-fit:contain;" />
                </body>
              </html>
            `);
          }
          // For PDFs
          else if (doc.attachment.startsWith('data:application/pdf')) {
            newWindow.document.write(`
              <html>
                <head><title>${doc.document_type || 'Document'}</title></head>
                <body style="margin:0; padding:0; height:100vh;">
                  <embed src="${doc.attachment}" width="100%" height="100%" type="application/pdf" />
                </body>
              </html>
            `);
          }
          // For other file types
          else {
            newWindow.location.href = doc.attachment;
          }
        } else {
          alert("Please allow pop-ups to view documents");
        }
      } else {
        alert("No attachment found for this document");
      }
    } catch (error) {
      console.error("View error:", error);
      alert("Failed to view document");
    }
  };

  const handleDownload = (doc) => {
    try {
      if (doc.attachment) {
        // Create a download link from the base64 data
        const link = document.createElement('a');
        link.href = doc.attachment;

        // Determine file extension from mime type
        let extension = 'png';
        if (doc.attachment.startsWith('data:application/pdf')) {
          extension = 'pdf';
        } else if (doc.attachment.startsWith('data:image/jpeg')) {
          extension = 'jpg';
        } else if (doc.attachment.startsWith('data:image/png')) {
          extension = 'png';
        }

        link.download = `${doc.document_type || 'document'}_${doc.document_number || Date.now()}.${extension}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else {
        alert("No attachment found for this document");
      }
    } catch (error) {
      console.error("Download error:", error);
      alert("Failed to download document");
    }
  };

  return (
    <div className="info-card">
      <div className="card-header">
        <div className="card-header-left">
          <FileText size={20} color="#099268" />
          <h3>Documents & KYC</h3>
        </div>
      </div>
      <div className="card-body">
        {customer?.documents?.length === 0 && (
          <div style={{ color: '#94a3b8', textAlign: 'center', padding: '48px 0' }}>
            No documents uploaded yet.
          </div>
        )}
        <div className="child-table-container">
          <table className="child-table">
            <thead>
              <tr>
                <th>Document Type</th>
                <th>Document Number</th>
                <th>Issue Date</th>
                <th>Expiry Date</th>
                <th>Status</th>
                <th style={{ width: '120px' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {customer?.documents?.map((doc, idx) => (
                <tr key={idx}>
                  <td>{doc.document_type}</td>
                  <td>{doc.document_number || '—'}</td>
                  <td>{doc.issue_date || '—'}</td>
                  <td>
                    {doc.expiry_date && new Date(doc.expiry_date) < new Date() ? (
                      <span style={{ color: '#e11d48', fontWeight: 600 }}>{doc.expiry_date} (Expired)</span>
                    ) : doc.expiry_date || '—'}
                  </td>
                  <td>
                    <span style={{
                      display: 'inline-block', padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700,
                      background: doc.verification_status === 'Verified' ? '#ecfdf5' :
                        doc.verification_status === 'Rejected' ? '#fef2f2' : '#fff7ed',
                      color: doc.verification_status === 'Verified' ? '#065f46' :
                        doc.verification_status === 'Rejected' ? '#991b1b' : '#92400e'
                    }}>
                      {doc.verification_status || 'Pending'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        onClick={() => handleView(doc)}
                        style={{
                          padding: '4px 10px',
                          background: '#f0fdf8',
                          border: '1px solid #099268',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          fontSize: '11px',
                          fontWeight: 600,
                          color: '#099268',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          transition: 'all 0.2s'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = '#099268';
                          e.currentTarget.style.color = 'white';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = '#f0fdf8';
                          e.currentTarget.style.color = '#099268';
                        }}
                        title="View Document"
                      >
                        <Eye size={12} /> View
                      </button>
                      <button
                        onClick={() => handleDownload(doc)}
                        style={{
                          padding: '4px 10px',
                          background: '#f1f5f9',
                          border: '1px solid #e2e8f0',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          fontSize: '11px',
                          fontWeight: 600,
                          color: '#475569',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          transition: 'all 0.2s'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = '#e2e8f0';
                          e.currentTarget.style.borderColor = '#099268';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = '#f1f5f9';
                          e.currentTarget.style.borderColor = '#e2e8f0';
                        }}
                        title="Download Document"
                      >
                        <Download size={12} /> Download
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};


// ADD THIS — paste just above: export default function CustomerDetailScreen()
function WorkflowBar({ customer, currentUserRole, onStatusChange }) {


  const [loading, setLoading] = useState(false);
  const [wfError, setWfError] = useState("");

  const actions = ROLE_ACTIONS[currentUserRole] || [];
  const badgeStyle = statusColors[customer?.status] || statusColors["Draft"];

  // Only show actions valid for current state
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
    setWfError("");
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(
        `${API_BASE_URL}/customers/${customer.id}/workflow`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ action }),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Action failed");
      onStatusChange(data.current_status);
    } catch (err) {
      setWfError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (validActions.length === 0) return null;

  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 12,
      padding: "14px 20px",
      background: "#fff",
      border: "1px solid #e2e8f0",
      borderRadius: 12,
      marginBottom: 24,
    }}>
      <span style={{
        fontSize: 12, fontWeight: 700,
        padding: "5px 12px", borderRadius: 20,
        background: badgeStyle.bg, color: badgeStyle.color
      }}>
        {customer?.status}
      </span>
      <span style={{ fontSize: 13, color: "#64748b" }}>→ Next action:</span>
      <div style={{ flex: 1 }} />
      {wfError && (
        <span style={{ fontSize: 12, color: "#e11d48" }}>{wfError}</span>
      )}
      {validActions.map(({ action, label }) => (
        <button
          key={action}
          disabled={loading}
          onClick={() => triggerAction(action)}
          style={{
            padding: "10px 20px", borderRadius: 10, border: "none",
            background: "#099268", color: "#fff",
            fontSize: 13, fontWeight: 600, cursor: "pointer",
            opacity: loading ? 0.6 : 1,
            display: "flex", alignItems: "center", gap: 6,
          }}
        >
          {loading ? "..." : label}
        </button>
      ))}
    </div>
  );
}

export default function CustomerDetailScreen() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({});
  const [isDirty, setIsDirty] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  // Edit states for child records
  const [editingAddressIndex, setEditingAddressIndex] = useState(null);
  const [editingAddress, setEditingAddress] = useState(null);

  const [editingContactIndex, setEditingContactIndex] = useState(null);
  const [editingContact, setEditingContact] = useState(null);

  const [editingBankIndex, setEditingBankIndex] = useState(null);
  const [editingBank, setEditingBank] = useState(null);

  const [editingDocumentIndex, setEditingDocumentIndex] = useState(null);
  const [editingDocument, setEditingDocument] = useState(null);
  function getRoleFromToken() {
    try {
      const token = localStorage.getItem("access_token");
      if (!token) return "Sales User";
      const payload = JSON.parse(atob(token.split(".")[1]));
      return payload.role || "Sales User";
    } catch {
      return "Sales User";
    }
  }

  const currentUserRole = getRoleFromToken();

  // Bank Account tab states
  const [showAddBankAccount, setShowAddBankAccount] = useState(false);
  const [newBankAccount, setNewBankAccount] = useState({
    bank_name: "",
    branch_name: "",
    account_name: "",
    account_number: "",
    iban: "",
    swift_code: "",
    currency: "INR",
    is_primary_account: false
  });


  // Address tab states
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [newAddress, setNewAddress] = useState({
    address_type: "Billing", building_name: "", street: "",
    city: "", state: "", country: "India", postal_code: "",
    is_primary_address: false
  });

  // Contact tab states
  const [showAddContact, setShowAddContact] = useState(false);
  const [newContact, setNewContact] = useState({
    first_name: "", last_name: "", designation: "",
    email_id: "", mobile_no: "", is_primary_contact: false
  });

  // Activity log states
  const [activities, setActivities] = useState([]);
  const [activitiesLoading, setActivitiesLoading] = useState(false);

  useEffect(() => {
    fetchCustomerDetails();
  }, [id]);

  useEffect(() => {
    if (activeTab === "activity") fetchActivities();
  }, [activeTab]);

  const fetchCustomerDetails = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("access_token");
      const response = await fetch(`${API_BASE_URL}/customers/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error("Customer not found");
      const data = await response.json();
      setCustomer(data);
      setEditData({
        customer_name: data.customer_name,
        mobile_no: data.mobile_no || "",
        email_id: data.email_id || "",
        website: data.website || "",
        phone_no: data.phone_no || "",
        customer_group: data.customer_group || "All Customer Groups",
        customer_type: data.customer_type || "Individual",
        territory: data.territory || "All Territories",
        tax_registration_no: data.tax_registration_no || "",
        tax_category: data.tax_category || "",
        price_list: data.price_list || "",
        payment_terms: data.payment_terms || "",
        payment_terms_template: data.payment_terms_template || "",  // Add this
        credit_limit: data.credit_limit || "",
        currency: data.currency || "INR",
        loyalty_program: data.loyalty_program || "",
        loyalty_tier: data.loyalty_tier || "",
        account_manager: data.account_manager || "",
        notes: data.notes || "",
        disabled: data.disabled || false,
        is_frozen: data.is_frozen || false,
        is_internal_customer: data.is_internal_customer || false,
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchActivities = async () => {
    setActivitiesLoading(true);
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(`${API_BASE_URL}/activities/Customer/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) setActivities(await res.json());
    } catch (err) {
      console.error("Failed to fetch activities", err);
    } finally {
      setActivitiesLoading(false);
    }
  };

  const handleChange = (field, value) => {
    setEditData(prev => ({ ...prev, [field]: value }));
    setIsDirty(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const token = localStorage.getItem("access_token");
      const updateData = {
        customer_name: editData.customer_name,
        mobile_no: editData.mobile_no,
        email_id: editData.email_id,
        phone_no: editData.phone_no,  // ← Make sure this is included
        website: editData.website,     // ← Also include website
        customer_group: editData.customer_group,
        customer_type: editData.customer_type,
        territory: editData.territory,
        tax_registration_no: editData.tax_registration_no,
        tax_category: editData.tax_category,
        price_list: editData.price_list,
        payment_terms: editData.payment_terms,
        payment_terms_template: editData.payment_terms_template,  // Add this
        credit_limit: editData.credit_limit ? parseFloat(editData.credit_limit) : null,
        currency: editData.currency,
        loyalty_program: editData.loyalty_program,
        loyalty_tier: editData.loyalty_tier,
        account_manager: editData.account_manager,
        notes: editData.notes,
        disabled: editData.disabled,
        is_frozen: editData.is_frozen,
        is_internal_customer: editData.is_internal_customer
      };

      const response = await fetch(`${API_BASE_URL}/customers/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updateData),
      });

      if (response.ok) {
        await fetchCustomerDetails();
        setIsEditing(false);
        setIsDirty(false);
      } else {
        const errorData = await response.json();
        setError(errorData.detail || "Failed to update");
      }
    } catch (err) {
      setError("Network error occurred");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditData({
      customer_name: customer?.customer_name,
      mobile_no: customer?.mobile_no || "",
      email_id: customer?.email_id || "",
      customer_group: customer?.customer_group || "All Customer Groups",
      customer_type: customer?.customer_type || "Individual",
      territory: customer?.territory || "All Territories",
      tax_registration_no: customer?.tax_registration_no || "",
      tax_category: customer?.tax_category || "",
      price_list: customer?.price_list || "",
      payment_terms: customer?.payment_terms || "",
      credit_limit: customer?.credit_limit || "",
      currency: customer?.currency || "INR",
      loyalty_program: customer?.loyalty_program || "",
      loyalty_tier: customer?.loyalty_tier || "",
      account_manager: customer?.account_manager || "",
      notes: customer?.notes || "",
      disabled: customer?.disabled,
      is_frozen: customer?.is_frozen,
      is_internal_customer: customer?.is_internal_customer
    });
    setIsDirty(false);
    setError("");
  };

  const handleWorkflowAdvance = (newStatus) => {
    setCustomer(prev => ({ ...prev, status: newStatus }));
    fetchCustomerDetails(); // refresh from server
  };


  // Bank Account Handlers
  const handleAddBankAccount = async () => {
    if (!newBankAccount.bank_name || !newBankAccount.account_number) {
      setError("Bank name and account number are required");
      return;
    }
    const token = localStorage.getItem("access_token");
    const updated = [...(customer?.bank_accounts || []), newBankAccount];
    const res = await fetch(`${API_BASE_URL}/customers/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ bank_accounts: updated })
    });
    if (res.ok) {
      await fetchCustomerDetails();
      setShowAddBankAccount(false);
      setNewBankAccount({
        bank_name: "",
        branch_name: "",
        account_name: "",
        account_number: "",
        iban: "",
        swift_code: "",
        currency: "INR",
        is_primary_account: false
      });
    }
  };

  const handleDeleteBankAccount = async (idx) => {
    if (!window.confirm("Remove this bank account?")) return;
    const token = localStorage.getItem("access_token");
    const updated = customer?.bank_accounts?.filter((_, i) => i !== idx) || [];
    const res = await fetch(`${API_BASE_URL}/customers/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ bank_accounts: updated })
    });
    if (res.ok) fetchCustomerDetails();
  };

  // Address Edit Handlers
  const handleEditAddress = (index, address) => {
    setEditingAddressIndex(index);
    setEditingAddress({ ...address });
  };

  const handleUpdateAddress = async () => {
    if (!editingAddress.building_name && !editingAddress.street) {
      setError("Enter at least a building name or street");
      return;
    }
    const token = localStorage.getItem("access_token");
    const updatedAddresses = [...(customer?.addresses || [])];
    updatedAddresses[editingAddressIndex] = editingAddress;

    const res = await fetch(`${API_BASE_URL}/customers/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ addresses: updatedAddresses })
    });
    if (res.ok) {
      await fetchCustomerDetails();
      setEditingAddressIndex(null);
      setEditingAddress(null);
      setError("");
    }
  };

  const handleCancelEditAddress = () => {
    setEditingAddressIndex(null);
    setEditingAddress(null);
  };

  // Contact Edit Handlers
  const handleEditContact = (index, contact) => {
    setEditingContactIndex(index);
    setEditingContact({ ...contact });
  };

  const handleUpdateContact = async () => {
    if (!editingContact.first_name) {
      setError("First name is required");
      return;
    }
    const token = localStorage.getItem("access_token");
    const updatedContacts = [...(customer?.contacts || [])];
    updatedContacts[editingContactIndex] = editingContact;

    const res = await fetch(`${API_BASE_URL}/customers/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ contacts: updatedContacts })
    });
    if (res.ok) {
      await fetchCustomerDetails();
      setEditingContactIndex(null);
      setEditingContact(null);
      setError("");
    }
  };

  const handleCancelEditContact = () => {
    setEditingContactIndex(null);
    setEditingContact(null);
  };

  // Bank Account Edit Handlers
  const handleEditBank = (index, bank) => {
    setEditingBankIndex(index);
    setEditingBank({ ...bank });
  };

  const handleUpdateBank = async () => {
    if (!editingBank.bank_name || !editingBank.account_number) {
      setError("Bank name and account number are required");
      return;
    }
    const token = localStorage.getItem("access_token");
    const updatedBanks = [...(customer?.bank_accounts || [])];
    updatedBanks[editingBankIndex] = editingBank;

    const res = await fetch(`${API_BASE_URL}/customers/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ bank_accounts: updatedBanks })
    });
    if (res.ok) {
      await fetchCustomerDetails();
      setEditingBankIndex(null);
      setEditingBank(null);
      setError("");
    }
  };

  const handleCancelEditBank = () => {
    setEditingBankIndex(null);
    setEditingBank(null);
  };

  // Document Edit Handlers
  const handleEditDocument = (index, doc) => {
    setEditingDocumentIndex(index);
    setEditingDocument({ ...doc });
  };

  const handleUpdateDocument = async () => {
    if (!editingDocument.document_type) {
      setError("Document type is required");
      return;
    }
    const token = localStorage.getItem("access_token");
    const updatedDocuments = [...(customer?.documents || [])];
    updatedDocuments[editingDocumentIndex] = editingDocument;

    const res = await fetch(`${API_BASE_URL}/customers/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ documents: updatedDocuments })
    });
    if (res.ok) {
      await fetchCustomerDetails();
      setEditingDocumentIndex(null);
      setEditingDocument(null);
      setError("");
    }
  };

  const handleCancelEditDocument = () => {
    setEditingDocumentIndex(null);
    setEditingDocument(null);
  };



  const handleSaveAddress = async () => {
    if (!newAddress.building_name && !newAddress.street) {
      setError("Enter at least a building name or street");
      return;
    }
    const token = localStorage.getItem("access_token");
    const updated = [...(customer?.addresses || []), newAddress];
    const res = await fetch(`${API_BASE_URL}/customers/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ addresses: updated })
    });
    if (res.ok) {
      await fetchCustomerDetails();
      setShowAddAddress(false);
      setNewAddress({
        address_type: "Billing", building_name: "", street: "",
        city: "", state: "", country: "India", postal_code: "", is_primary_address: false
      });
    }
  };

  const handleDeleteAddress = async (idx) => {
    if (!window.confirm("Remove this address?")) return;
    const token = localStorage.getItem("access_token");
    const updated = customer?.addresses?.filter((_, i) => i !== idx) || [];
    const res = await fetch(`${API_BASE_URL}/customers/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ addresses: updated })
    });
    if (res.ok) fetchCustomerDetails();
  };

  const handleSaveContact = async () => {
    if (!newContact.first_name) {
      setError("First name is required");
      return;
    }
    const token = localStorage.getItem("access_token");
    const updated = [...(customer?.contacts || []), newContact];
    const res = await fetch(`${API_BASE_URL}/customers/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ contacts: updated })
    });
    if (res.ok) {
      await fetchCustomerDetails();
      setShowAddContact(false);
      setNewContact({
        first_name: "", last_name: "", designation: "",
        email_id: "", mobile_no: "", is_primary_contact: false
      });
    }
  };

  const handleDeleteContact = async (idx) => {
    if (!window.confirm("Remove this contact?")) return;
    const token = localStorage.getItem("access_token");
    const updated = customer?.contacts?.filter((_, i) => i !== idx) || [];
    const res = await fetch(`${API_BASE_URL}/customers/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ contacts: updated })
    });
    if (res.ok) fetchCustomerDetails();
  };

  if (loading) return (
    <div className="customer-page">
      <style>{css}</style>
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <div className="spinner"></div>
      </div>
    </div>
  );

  if (error) return (
    <div className="customer-page">
      <style>{css}</style>
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <div style={{ background: 'white', borderRadius: '16px', padding: '40px', maxWidth: '500px', margin: '0 auto' }}>
          <ShieldCheck size={48} color="#ef4444" style={{ marginBottom: '16px' }} />
          <h2 style={{ color: '#0f172a', marginBottom: '8px' }}>Error Loading Customer</h2>
          <p style={{ color: '#64748b', marginBottom: '24px' }}>{error}</p>
          <button onClick={() => navigate('/customers')} style={{ padding: '10px 24px', background: '#099268', color: 'white', border: 'none', borderRadius: '10px', cursor: 'pointer' }}>Back to List</button>
        </div>
      </div>
    </div>
  );

  {/* Restriction Warning Banner */ }


  const fullName = customer?.full_name || customer?.customer_name || "";
  const initials = fullName.substring(0, 2).toUpperCase();
  const statusColorsObj = statusColors[customer?.status || "Draft"] || statusColors["Draft"];
  const currentIdx = WORKFLOW.indexOf(customer?.status || "Draft");

  // Overview Tab Component


  // Add this component before the return statement


  return (
    <div className="customer-page">
      <style>{css}</style>

      {/* Topbar */}
      <div className="topbar">
        <div className="topbar-left">
          <button className="menu-icon" onClick={() => navigate('/customers')}>
            <ChevronLeft size={20} />
          </button>
          <span className="customer-title">{fullName}</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span className="workflow-badge" style={{ background: statusColorsObj.bg, color: statusColorsObj.color }}>
              {customer?.status || "Draft"}
            </span>


          </div>
          {isDirty && <span style={{ fontSize: '12px', color: '#d97706', background: '#fffbeb', padding: '4px 12px', borderRadius: '20px', fontWeight: 600 }}>Unsaved Changes</span>}
        </div>
        <div className="topbar-right">
          <button className="tb-btn-icon" onClick={() => navigate('/customers')}><ChevronLeft size={18} /></button>
          <button className="tb-btn-icon" onClick={() => window.print()}><Printer size={18} /></button>
          <button className="tb-btn-icon"><MoreVertical size={18} /></button>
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

      {/* Body */}
      <div className="body-wrap">
        {/* Left Panel - Navigation */}
        <div className="left-panel">
          <div className="avatar-box">
            <div className="avatar-circle">{initials || <User size={36} />}</div>
            <h2 style={{ margin: 0, fontSize: '16px', fontWeight: 700 }}>{fullName}</h2>
            <span className="customer-code">Code: {customer?.customer_code || `#${id?.substring(0, 8)}`}</span>
          </div>

          <div className="meta-items">
            {[
              { id: "overview", icon: <User size={16} />, label: "Overview" },
              { id: "addresses", icon: <MapPin size={16} />, label: "Addresses" },
              { id: "contacts", icon: <Users size={16} />, label: "Contacts" },
              { id: "documents", icon: <FileText size={16} />, label: "Documents" },
              { id: "bank_accounts", icon: <CreditCard size={16} />, label: "Bank Accounts" },
              { id: "activity", icon: <Activity size={16} />, label: "Activity" },

            ].map(tab => (
              <div key={tab.id} className={`meta-row ${activeTab === tab.id ? "meta-row-active" : ""}`} onClick={() => setActiveTab(tab.id)}>
                <div className="meta-row-left">{tab.icon}<span>{tab.label}</span></div>
                <ChevronRightIcon size={14} />
              </div>
            ))}
          </div>

          <div style={{ padding: '20px', borderTop: '1px solid var(--border-color)' }}>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '8px' }}>Created</div>
            <div style={{ fontSize: '12px', fontWeight: 500 }}>{customer?.created_at ? new Date(customer.created_at).toLocaleDateString() : '—'}</div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '12px', marginBottom: '8px' }}>Last Updated</div>
            <div style={{ fontSize: '12px', fontWeight: 500 }}>{customer?.updated_at ? new Date(customer.updated_at).toLocaleDateString() : '—'}</div>
          </div>
        </div>

        {/* Right Content Area - Tab Content */}
        <div className="right-area">

          {(customer?.is_frozen || customer?.disabled ||
            customer?.status === "On Hold" ||
            customer?.status === "Blacklisted") && (
              <div style={{
                background: customer?.status === "Blacklisted" ? '#fef2f2' : '#fffbeb',
                border: customer?.status === "Blacklisted" ? '1px solid #fecaca' : '1px solid #fde68a',
                borderRadius: 12,
                padding: '16px 20px',
                marginBottom: 24,
                display: 'flex',
                alignItems: 'flex-start',
                gap: 12,
              }}>
                <ShieldCheck size={22} color={customer?.status === "Blacklisted" ? "#dc2626" : "#d97706"} />
                <div>
                  <div style={{
                    fontWeight: 700,
                    color: customer?.status === "Blacklisted" ? "#dc2626" : "#92400e",
                    fontSize: 15
                  }}>
                    {customer?.disabled ? "⚠️ Account Disabled" :
                      customer?.is_frozen ? "❄️ Account Frozen" :
                        customer?.status === "Blacklisted" ? "⛔ Account Blacklisted" :
                          "⏸️ Account On Hold"}
                  </div>
                  {customer?.freeze_reason && (
                    <div style={{ color: "#b45309", fontSize: 13, marginTop: 4 }}>
                      Reason: {customer.freeze_reason}
                    </div>
                  )}
                  <div style={{ fontSize: 12, marginTop: 6, color: "#b45309" }}>
                    {customer?.disabled ? "This customer cannot perform any transactions." :
                      customer?.is_frozen ? "This customer is frozen and cannot perform transactions." :
                        "Transactions are temporarily blocked for this customer."}
                  </div>
                </div>
              </div>
            )}

          {customer && (
            <WorkflowBar
              customer={customer}
              currentUserRole={currentUserRole}
              onStatusChange={handleWorkflowAdvance}
            />
          )}

          {activeTab === "overview" && (
            <OverviewTab
              customer={customer}
              isEditing={isEditing}
              editData={editData}
              handleChange={handleChange}
            />
          )}
          {activeTab === "addresses" && (
            <AddressesTab
              customer={customer}
              showAddAddress={showAddAddress}
              setShowAddAddress={setShowAddAddress}
              newAddress={newAddress}
              setNewAddress={setNewAddress}
              handleSaveAddress={handleSaveAddress}
              handleDeleteAddress={handleDeleteAddress}
              editingAddressIndex={editingAddressIndex}
              editingAddress={editingAddress}
              handleEditAddress={handleEditAddress}
              handleUpdateAddress={handleUpdateAddress}
              handleCancelEditAddress={handleCancelEditAddress}
            />
          )}
          {activeTab === "contacts" && (
            <ContactsTab
              customer={customer}
              showAddContact={showAddContact}
              setShowAddContact={setShowAddContact}
              newContact={newContact}
              setNewContact={setNewContact}
              handleSaveContact={handleSaveContact}
              handleDeleteContact={handleDeleteContact}
              editingContactIndex={editingContactIndex}
              editingContact={editingContact}
              handleEditContact={handleEditContact}
              handleUpdateContact={handleUpdateContact}
              handleCancelEditContact={handleCancelEditContact}
            />
          )}
          {activeTab === "documents" && <DocumentsTab customer={customer} />}
          {activeTab === "bank_accounts" && (
            <BankAccountsTab
              customer={customer}
              editingBankIndex={editingBankIndex}
              editingBank={editingBank}
              handleEditBank={handleEditBank}
              handleUpdateBank={handleUpdateBank}
              handleCancelEditBank={handleCancelEditBank}
              showAddBankAccount={showAddBankAccount}
              setShowAddBankAccount={setShowAddBankAccount}
              newBankAccount={newBankAccount}
              setNewBankAccount={setNewBankAccount}
              onAddBankAccount={handleAddBankAccount}  // Note: onAddBankAccount, not handleAddBankAccount
              onDeleteBankAccount={handleDeleteBankAccount}  // Note: onDeleteBankAccount
            />
          )}
          {activeTab === "activity" && (
            <ActivityTab
              activities={activities}
              activitiesLoading={activitiesLoading}
            />
          )}
        </div>
      </div>
    </div>
  );
}