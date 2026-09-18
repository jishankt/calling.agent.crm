import { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import {
  CreditCard,
  ChevronLeft,
  Edit3,
  Trash2,
  Calendar,
  Activity,
  CheckCircle2,
  XCircle,
  Printer,
  MoreVertical,
  Save,
  X,
  Plus,
  Building2,
  AlertCircle
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import SearchableSelect from "../common/SearchableSelect";

export default function ModeOfPaymentDetail({ isModal = false, onClose, onSuccess }) {
  const params = useParams();
  const id = isModal ? 'new' : params.id;
  const navigate = useNavigate();
  const location = useLocation();
  const [mode, setMode] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    mode_name: "",
    type: "",
    description: "",
    is_active: true,
    account_mappings: []  // CHANGED: from 'accounts' to 'account_mappings'
  });
  const [companies, setCompanies] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [canWrite, setCanWrite] = useState(false);
  const [canDelete, setCanDelete] = useState(false);
  const [permissionsLoaded, setPermissionsLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const token = localStorage.getItem('access_token') || localStorage.getItem('token');

  const fetchMode = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/mode-of-payment/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setMode(data);
        setEditForm({
          mode_name: data.mode_name || "",
          type: data.type || "",
          description: data.description || "",
          is_active: data.is_active !== undefined ? data.is_active : true,
          account_mappings: data.account_mappings || [{ company_id: "", company_name: "", account_name: "" }]  // CHANGED
        });
      }
    } catch (error) {
      console.error("Error fetching mode:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCompanies = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/companies`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setCompanies(data);
      }
    } catch (error) {
      console.error("Error fetching companies:", error);
    }
  };

  const fetchAccounts = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/accounts?is_group=true&limit=1000`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setAccounts(data);
      }
    } catch (error) {
      console.error("Error fetching accounts:", error);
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
        const perm = data.permissions?.find(p => p.doctype === "ModeOfPayment");
        setCanWrite(perm?.can_write || false);
        setCanDelete(perm?.can_delete || false);
        setPermissionsLoaded(true);
      } catch (err) {
        console.error("Permission check failed:", err);
        setPermissionsLoaded(true);
      }
    };
    checkPermissions();
    fetchCompanies();
    fetchAccounts();
  }, []);

  useEffect(() => {
    if (id !== 'new') {
      fetchMode();
    } else {
      setIsEditing(true);
      setMode({});
      setLoading(false);
    }
  }, [id]);

  const handleSave = async () => {
    setSaving(true);
    setError("");
    setSuccess("");

    if (!editForm.mode_name.trim()) {
      setError("Mode of payment name is required");
      setSaving(false);
      return;
    }

    // Filter out empty rows
    const filteredMappings = editForm.account_mappings
      .filter(mapping => mapping.company_id || mapping.account_name)
      .map(mapping => {
        if (mapping.company_id && !mapping.company_name) {
          const company = companies.find(c => c.id === mapping.company_id);
          if (company) {
            mapping.company_name = company.company_name;
          }
        }
        return mapping;
      });

    try {
      const isNew = id === 'new';
      const url = isNew ? `${API_BASE_URL}/mode-of-payment` : `${API_BASE_URL}/mode-of-payment/${id}`;
      const method = isNew ? "POST" : "PUT";
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          mode_name: editForm.mode_name,
          type: editForm.type,
          description: editForm.description,
          is_active: editForm.is_active,
          account_mappings: filteredMappings
        })
      });

      if (response.ok) {
        const updated = await response.json();
        setMode(updated);
        setSuccess(isNew ? "Mode of payment created successfully" : "Mode of payment updated successfully");
        if (isModal && onSuccess) {
          onSuccess(updated);
          return;
        }
        setTimeout(() => {
          setIsEditing(false);
          setSuccess("");
          if (location.state?.returnUrl) {
            navigate(location.state.returnUrl, { state: { ...location.state, newModeOfPayment: updated.mode_name }, replace: true });
          } else {
            navigate("/mode-of-payment");
          }
        }, 1500);
      } else {
        const errorData = await response.json();
        setError(errorData.detail || "Failed to update");
      }
    } catch (err) {
      console.error(err);
      setError("Error connecting to server");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    if (mode) {
      setEditForm({
        mode_name: mode.mode_name || "",
        type: mode.type || "",
        description: mode.description || "",
        is_active: mode.is_active !== undefined ? mode.is_active : true,
        account_mappings: mode.account_mappings || [{ company_id: "", company_name: "", account_name: "" }]
      });
    }
    setError("");
    setSuccess("");
  };

  const handleBack = () => {
    if (isModal && onClose) {
      onClose();
      return;
    }
    if (location.state?.returnUrl) {
      navigate(location.state.returnUrl, { replace: true });
    } else {
      navigate('/mode-of-payment');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this mode of payment?")) return;
    try {
      const res = await fetch(`${API_BASE_URL}/mode-of-payment/${id}`, {
        method: "DELETE",
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        navigate('/mode-of-payment');
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleAccountChange = (index, field, value) => {
    const updatedMappings = [...editForm.account_mappings];  // CHANGED
    updatedMappings[index][field] = value;

    if (field === 'company_id') {
      const selectedCompany = companies.find(c => c.id === value);
      if (selectedCompany) {
        updatedMappings[index].company_name = selectedCompany.company_name;
      }
    }

    setEditForm(prev => ({ ...prev, account_mappings: updatedMappings }));  // CHANGED
  };

  const addAccountRow = () => {
    setEditForm(prev => ({
      ...prev,
      account_mappings: [...prev.account_mappings, { company_id: "", company_name: "", account_name: "" }]  // CHANGED
    }));
  };

  const removeAccountRow = (index) => {
    const updatedMappings = editForm.account_mappings.filter((_, i) => i !== index);  // CHANGED
    setEditForm(prev => ({ ...prev, account_mappings: updatedMappings }));  // CHANGED
  };

  const getTypeColor = (type) => {
    switch (type?.toLowerCase()) {
      case 'cash': return '#10b981';
      case 'bank': return '#3b82f6';
      case 'card': return '#8b5cf6';
      case 'upi': return '#f59e0b';
      case 'wallet': return '#ef4444';
      case 'general': return '#6b7280';
      case 'phone': return '#f97316';
      default: return '#6b7280';
    }
  };

  if (loading) return (
    <div className="loading-screen">
      <div className="spinner"></div>
    </div>
  );

  if (!mode) return null;

  return (
    <div className="mode-detail-page" style={isModal ? { position: 'fixed', top: '64px', left: 0, right: 0, bottom: 0, zIndex: 1000 } : {}}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

        .mode-detail-page {
          display: flex;
          height: 100vh;
          background: #f8f9fc;
          font-family: 'Inter', sans-serif;
          overflow: hidden;
        }

        .mop-sidebar {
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

        .mode-avatar {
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

        .mode-avatar svg {
          width: 42px;
          height: 42px;
          stroke-width: 1.5;
        }

        .mop-main-content {
          flex: 1;
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }

        .mop-topbar {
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

        .type-badge-header {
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

        .save-btn {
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
        }

        .cancel-btn {
          padding: 0 24px;
          background: #f1f5f9;
          color: #64748b;
          border: none;
          border-radius: 10px;
          font-weight: 700;
          font-size: 14px;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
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
          overflow: visible;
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
          border-top-left-radius: 16px;
          border-top-right-radius: 16px;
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

        .item-value-input {
          max-width: 300px;
        }

        .item-value-input input,
        .item-value-input select,
        .item-value-input textarea {
          width: 100%;
          padding: 8px 12px;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          font-size: 14px;
          font-family: 'Inter', sans-serif;
        }

        .item-value-input textarea {
          resize: vertical;
          min-height: 80px;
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

        .accounts-table-container {
          overflow: visible;
          margin-top: 16px;
        }

        .accounts-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 13px;
        }

        .accounts-table th {
          text-align: left;
          padding: 12px 8px;
          background: #f8fafc;
          color: #64748b;
          font-weight: 600;
          font-size: 11px;
          text-transform: uppercase;
          border-bottom: 1px solid #e2e8f0;
        }

        .accounts-table td {
          padding: 8px;
          border-bottom: 1px solid #f1f5f9;
        }

        .account-select,
        .account-input {
          width: 100%;
          padding: 8px 10px;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          font-size: 13px;
          font-family: 'Inter', sans-serif;
          background: white;
        }

        .remove-row-btn {
          background: none;
          border: none;
          cursor: pointer;
          color: #ef4444;
          padding: 6px;
          border-radius: 6px;
          transition: all 0.15s;
        }

        .remove-row-btn:hover {
          background: #fef2f2;
        }

        .add-row-btn {
          margin-top: 16px;
          padding: 8px 16px;
          background: #f8fafc;
          border: 1px dashed #cbd5e1;
          border-radius: 8px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 13px;
          font-weight: 500;
          color: #0e8a66;
        }

        .add-row-btn:hover {
          background: #f1f5f9;
        }

        .alert-message {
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
          background: #f0fdf4;
          color: #166534;
          border: 1px solid #bbf7d0;
        }

        .loading-screen {
          padding: 40px;
          text-align: center;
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
          .mop-topbar {
            padding: 0 16px;
            flex-direction: column;
            height: auto;
            gap: 12px;
            padding: 16px;
          }
          .scroll-area {
            padding: 16px;
          }
          .mop-sidebar {
            display: none;
          }
        }
      `}</style>

      <div className="mop-sidebar">
        <div className="sidebar-header">
          <div className="mode-avatar">
            <CreditCard size={42} />
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontWeight: 700, fontSize: '18px', color: '#1e293b' }}>{mode.mode_name}</div>
            <div style={{ fontSize: '12px', color: '#64748b' }}>ID: {id}</div>
          </div>
        </div>
      </div>

      <div className="mop-main-content">
        <div className="mop-topbar">
          <div className="topbar-left">
            <button className="icon-btn" onClick={() => navigate('/mode-of-payment')}>
              <ChevronLeft size={18} />
            </button>
            <span className="page-title">{mode.mode_name}</span>
            {mode.type && <span className="type-badge-header">{mode.type}</span>}
          </div>
          <div className="topbar-right">
            <button className="icon-btn"><Printer size={18} /></button>
            <button className="icon-btn"><MoreVertical size={18} /></button>

            {!isEditing && permissionsLoaded && canDelete && (
              <button className="delete-btn" onClick={handleDelete}>
                <Trash2 size={18} /> Delete
              </button>
            )}

            {!isEditing && permissionsLoaded && canWrite && (
              <button className="edit-btn" onClick={() => setIsEditing(true)}>
                <Edit3 size={18} /> Edit
              </button>
            )}

            {isEditing && (
              <>
                <button className="cancel-btn" onClick={handleCancel} disabled={saving}>
                  <X size={18} /> Cancel
                </button>
                <button className="save-btn" onClick={handleSave} disabled={saving}>
                  <Save size={18} /> {saving ? "Saving..." : "Save Changes"}
                </button>
              </>
            )}
          </div>
        </div>

        <div className="scroll-area">
          {error && (
            <div className="alert-message alert-error">
              <AlertCircle size={16} />
              {error}
            </div>
          )}
          {success && (
            <div className="alert-message alert-success">
              <CheckCircle2 size={16} />
              {success}
            </div>
          )}

          {/* Basic Information */}
          <div className="info-card">
            <div className="card-header">
              <CreditCard size={18} color="#0e8a66" />
              Basic Information
            </div>
            <div className="card-body">
              <div className="data-grid">
                <div className="data-item">
                  <div className="item-label">Mode of Payment</div>
                  {isEditing ? (
                    <div className="item-value-input">
                      <input
                        type="text"
                        value={editForm.mode_name}
                        onChange={(e) => setEditForm({ ...editForm, mode_name: e.target.value })}
                        placeholder="Enter mode name"
                      />
                    </div>
                  ) : (
                    <div className="item-value">{mode.mode_name}</div>
                  )}
                </div>

                <div className="data-item">
                  <div className="item-label">Type</div>
                  {isEditing ? (
                    <div className="item-value-input">
                      <select
                        value={editForm.type}
                        onChange={(e) => setEditForm({ ...editForm, type: e.target.value })}
                      >
                        <option value="">Select type</option>
                        <option value="Cash">Cash</option>
                        <option value="Bank">Bank</option>
                        <option value="General">General</option>
                        <option value="Phone">Phone</option>
                      </select>
                    </div>
                  ) : (
                    <div className="item-value">{mode.type || '—'}</div>
                  )}
                </div>

                <div className="data-item">
                  <div className="item-label">Status</div>
                  {isEditing ? (
                    <div className="item-value-input">
                      <select
                        value={editForm.is_active}
                        onChange={(e) => setEditForm({ ...editForm, is_active: e.target.value === 'true' })}
                      >
                        <option value="true">Active</option>
                        <option value="false">Inactive</option>
                      </select>
                    </div>
                  ) : (
                    <div className="item-value">
                      <span className={`status-badge ${mode.is_active ? 'status-active' : 'status-inactive'}`}>
                        {mode.is_active ? <><CheckCircle2 size={14} /> Active</> : <><XCircle size={14} /> Inactive</>}
                      </span>
                    </div>
                  )}
                </div>

                <div className="data-item">
                  <div className="item-label">Description</div>
                  {isEditing ? (
                    <div className="item-value-input">
                      <textarea
                        value={editForm.description}
                        onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                        placeholder="Enter description"
                        rows="3"
                      />
                    </div>
                  ) : (
                    <div className="item-value">{mode.description || 'No description'}</div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Account Mapping */}
          <div className="info-card">
            <div className="card-header">
              <Building2 size={18} color="#0e8a66" />
              Account Mapping
            </div>
            <div className="card-body">
              <div className="accounts-table-container">
                <table className="accounts-table">
                  <thead>
                    <tr>
                      <th style={{ width: '40px' }}>#</th>
                      <th>Company</th>
                      <th>Default Account</th>
                      {isEditing && <th style={{ width: '50px' }}>✕</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {(isEditing ? editForm.account_mappings : (mode.account_mappings?.length ? mode.account_mappings : [{ company_id: "", account_name: "" }])).map((mapping, index) => (
                      <tr key={index}>
                        <td style={{ textAlign: 'center', color: '#94a3b8' }}>{index + 1}</td>
                        <td>
                          {isEditing ? (
                            <select
                              className="account-select"
                              value={mapping.company_id}
                              onChange={(e) => handleAccountChange(index, 'company_id', e.target.value)}
                            >
                              <option value="">Select Company</option>
                              {companies.map(company => (
                                <option key={company.id} value={company.id}>
                                  {company.company_name}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <span className="item-value">
                              {mapping.company_name || mapping.company_id || '—'}
                            </span>
                          )}
                        </td>
                        <td>
                          {isEditing ? (
                            <div style={{ minWidth: '200px' }}>
                              <SearchableSelect
                                options={accounts.filter(a => !mapping.company_id || a.company === mapping.company_id).map(a => a.account_name)}
                                value={mapping.account_name}
                                onChange={(val) => handleAccountChange(index, 'account_name', val)}
                                placeholder="Select group account"
                                canNavigate={false}
                              />
                            </div>
                          ) : (
                            <span className="item-value">{mapping.account_name || '—'}</span>
                          )}
                        </td>
                        {isEditing && (
                          <td>
                            <button
                              type="button"
                              className="remove-row-btn"
                              onClick={() => removeAccountRow(index)}
                            >
                              <Trash2 size={14} />
                            </button>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {isEditing && (
                <button type="button" className="add-row-btn" onClick={addAccountRow}>
                  <Plus size={14} />
                  Add Account Row
                </button>
              )}

              <div style={{ marginTop: '12px', fontSize: '11px', color: '#94a3b8' }}>
                Optional: Map this payment mode to default accounts per company.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}




