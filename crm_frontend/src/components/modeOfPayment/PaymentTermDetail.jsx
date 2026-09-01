import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
    Calendar,
    ChevronLeft,
    Edit3,
    Trash2,
    CheckCircle2,
    XCircle,
    Printer,
    MoreVertical,
    Save,
    X,
    Percent,
    DollarSign,
    CreditCard,
    Clock,
    AlertCircle,
    Tag
} from "lucide-react";
import { API_BASE_URL } from "../../config";

export default function PaymentTermDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [term, setTerm] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [editForm, setEditForm] = useState({
        term_name: "",
        due_date_based_on: "Day(s) after invoice date",
        credit_days: 0,
        discount_type: "Percentage",
        discount_value: 0,  // CHANGED: use discount_value to match backend
        description: "",
        is_active: true
    });
    const [canWrite, setCanWrite] = useState(false);
    const [canDelete, setCanDelete] = useState(false);
    const [permissionsLoaded, setPermissionsLoaded] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const token = localStorage.getItem('access_token') || localStorage.getItem('token');

    const fetchTerm = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/payment-terms/${id}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                console.log("Fetched term data:", data); // Debug log
                setTerm(data);
                setEditForm({
                    term_name: data.term_name || "",
                    due_date_based_on: data.due_date_based_on || "Day(s) after invoice date",
                    credit_days: data.credit_days || 0,
                    discount_type: data.discount_type || "Percentage",
                    discount_value: data.discount_value || data.discount || 0,  // Handle both field names
                    description: data.description || "",
                    is_active: data.is_active !== undefined ? data.is_active : true
                });
            }
        } catch (error) {
            console.error("Error fetching term:", error);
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
                const perm = data.permissions?.find(p => p.doctype === "PaymentTerm");
                setCanWrite(perm?.can_write || false);
                setCanDelete(perm?.can_delete || false);
                setPermissionsLoaded(true);
            } catch (err) {
                console.error("Permission check failed:", err);
                setPermissionsLoaded(true);
            }
        };
        checkPermissions();
    }, []);

    useEffect(() => {
        fetchTerm();
    }, [id]);

    const handleSave = async () => {
        setSaving(true);
        setError("");
        setSuccess("");

        if (!editForm.term_name.trim()) {
            setError("Payment term name is required");
            setSaving(false);
            return;
        }

        if (editForm.discount_type === "Percentage" && editForm.discount_value > 100) {
            setError("Discount percentage cannot exceed 100%");
            setSaving(false);
            return;
        }

        const payload = {
            term_name: editForm.term_name,
            due_date_based_on: editForm.due_date_based_on,
            credit_days: parseInt(editForm.credit_days),
            discount_type: editForm.discount_type,
            discount_value: parseFloat(editForm.discount_value),  // Send discount_value
            description: editForm.description,
            is_active: editForm.is_active
        };

        console.log("Saving payload:", payload); // Debug log

        try {
            const response = await fetch(`${API_BASE_URL}/payment-terms/${id}`, {
                method: "PUT",
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });

            if (response.ok) {
                const updated = await response.json();
                console.log("Updated response:", updated); // Debug log
                setTerm(updated);
                setSuccess("Payment term updated successfully");
                setTimeout(() => {
                    setIsEditing(false);
                    setSuccess("");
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
        setEditForm({
            term_name: term.term_name || "",
            due_date_based_on: term.due_date_based_on || "Day(s) after invoice date",
            credit_days: term.credit_days || 0,
            discount_type: term.discount_type || "Percentage",
            discount_value: term.discount_value || term.discount || 0,
            description: term.description || "",
            is_active: term.is_active !== undefined ? term.is_active : true
        });
        setError("");
        setSuccess("");
    };

    const handleDelete = async () => {
        if (!window.confirm("Are you sure you want to delete this payment term?")) return;
        try {
            const res = await fetch(`${API_BASE_URL}/payment-terms/${id}`, {
                method: "DELETE",
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                navigate('/payment-terms');
            }
        } catch (error) {
            console.error(error);
        }
    };

    const dueDateOptions = [
        { value: "Day(s) after invoice date", label: "Day(s) after invoice date" },
        { value: "Day(s) after the end of the invoice month", label: "Day(s) after the end of the invoice month" },
        { value: "Month(s) after the end of the invoice month", label: "Month(s) after the end of the invoice month" }
    ];

    const getDueDateLabel = (type) => {
        switch (type) {
            case "Day(s) after invoice date": return "Days from invoice date";
            case "Day(s) after the end of the invoice month": return "Days after month end";
            case "Month(s) after the end of the invoice month": return "Months after month end";
            default: return type;
        }
    };

    if (loading) return (
        <div className="loading-screen">
            <div className="spinner"></div>
        </div>
    );

    if (!term) return null;

    return (
        <div className="term-detail-page">
            <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

        .term-detail-page {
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

        .term-avatar {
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

        .term-avatar svg {
          width: 42px;
          height: 42px;
          stroke-width: 1.5;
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
          overflow: hidden;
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

        .info-chip {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 8px 16px;
          background: #f1f5f9;
          border-radius: 8px;
          font-size: 14px;
          color: #1e293b;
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
                    <div className="term-avatar">
                        <Calendar size={42} />
                    </div>
                    <div style={{ textAlign: 'center' }}>
                        <div style={{ fontWeight: 700, fontSize: '18px', color: '#1e293b' }}>{term.term_name}</div>
                        <div style={{ fontSize: '12px', color: '#64748b' }}>ID: {id}</div>
                    </div>
                </div>
            </div>

            <div className="main-content">
                <div className="topbar">
                    <div className="topbar-left">
                        <button className="icon-btn" onClick={() => navigate('/payment-terms')}>
                            <ChevronLeft size={18} />
                        </button>
                        <span className="page-title">{term.term_name}</span>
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
                            <Calendar size={18} color="#0e8a66" />
                            Basic Information
                        </div>
                        <div className="card-body">
                            <div className="data-grid">
                                <div className="data-item">
                                    <div className="item-label">Payment Term Name</div>
                                    {isEditing ? (
                                        <div className="item-value-input">
                                            <input
                                                type="text"
                                                value={editForm.term_name}
                                                onChange={(e) => setEditForm({ ...editForm, term_name: e.target.value })}
                                            />
                                        </div>
                                    ) : (
                                        <div className="item-value">{term.term_name}</div>
                                    )}
                                </div>

                                <div className="data-item">
                                    <div className="item-label">Description</div>
                                    {isEditing ? (
                                        <div className="item-value-input">
                                            <textarea
                                                value={editForm.description}
                                                onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                                                rows="3"
                                            />
                                        </div>
                                    ) : (
                                        <div className="item-value">{term.description || 'No description'}</div>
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
                                            <span className={`status-badge ${term.is_active ? 'status-active' : 'status-inactive'}`}>
                                                {term.is_active ? <><CheckCircle2 size={14} /> Active</> : <><XCircle size={14} /> Inactive</>}
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Payment Rules */}
                    <div className="info-card">
                        <div className="card-header">
                            <Clock size={18} color="#0e8a66" />
                            Payment Rules
                        </div>
                        <div className="card-body">
                            <div className="data-grid">
                                <div className="data-item">
                                    <div className="item-label">Due Date Based On</div>
                                    {isEditing ? (
                                        <div className="item-value-input">
                                            <select
                                                value={editForm.due_date_based_on}
                                                onChange={(e) => setEditForm({ ...editForm, due_date_based_on: e.target.value })}
                                            >
                                                {dueDateOptions.map(option => (
                                                    <option key={option.value} value={option.value}>
                                                        {option.label}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    ) : (
                                        <div className="item-value">{getDueDateLabel(term.due_date_based_on)}</div>
                                    )}
                                </div>

                                <div className="data-item">
                                    <div className="item-label">Credit Days</div>
                                    {isEditing ? (
                                        <div className="item-value-input">
                                            <input
                                                type="number"
                                                value={editForm.credit_days}
                                                onChange={(e) => setEditForm({ ...editForm, credit_days: e.target.value })}
                                                min="0"
                                            />
                                        </div>
                                    ) : (
                                        <div className="item-value">{term.credit_days} days</div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Early Payment Discount */}
                    <div className="info-card">
                        <div className="card-header">
                            <DollarSign size={18} color="#0e8a66" />
                            Early Payment Discount
                        </div>
                        <div className="card-body">
                            <div className="data-grid">
                                <div className="data-item">
                                    <div className="item-label">Discount Type</div>
                                    {isEditing ? (
                                        <div className="item-value-input">
                                            <select
                                                value={editForm.discount_type}
                                                onChange={(e) => setEditForm({ ...editForm, discount_type: e.target.value })}
                                            >
                                                <option value="Percentage">Percentage (%)</option>
                                                <option value="Amount">Fixed Amount</option>
                                            </select>
                                        </div>
                                    ) : (
                                        <div className="item-value">
                                            {term.discount_type === "Percentage" ? "Percentage (%)" : "Fixed Amount"}
                                        </div>
                                    )}
                                </div>

                                <div className="data-item">
                                    <div className="item-label">
                                        Discount {editForm.discount_type === "Percentage" ? "(%)" : "Amount"}
                                    </div>
                                    {isEditing ? (
                                        <div className="item-value-input">
                                            <input
                                                type="number"
                                                value={editForm.discount_value}
                                                onChange={(e) => setEditForm({ ...editForm, discount_value: e.target.value })}
                                                min="0"
                                                step={editForm.discount_type === "Percentage" ? "0.5" : "1"}
                                            />
                                        </div>
                                    ) : (
                                        <div className="item-value">
                                            {term.discount_value || term.discount || 0} {term.discount_type === "Percentage" ? "%" : "currency units"}
                                        </div>
                                    )}
                                </div>
                            </div>

                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}



