import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
    Building2,
    ChevronLeft,
    Edit3,
    Trash2,
    Globe,
    MapPin,
    Briefcase,
    Calendar,
    ShieldCheck,
    FileText,
    Printer,
    MoreVertical,
    Tag,
    CheckCircle2,
    XCircle,
    Save,
    X
} from "lucide-react";
import { API_BASE_URL } from "../../config";

export default function TaxCategoryDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [taxCategory, setTaxCategory] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [canWrite, setCanWrite] = useState(false);
    const [canDelete, setCanDelete] = useState(false);
    const [permissionsLoaded, setPermissionsLoaded] = useState(false);

    // Edit states
    const [isEditing, setIsEditing] = useState(false);
    const [editData, setEditData] = useState({});
    const [saving, setSaving] = useState(false);

    const token = localStorage.getItem('access_token') || localStorage.getItem('token');

    const fetchTaxCategory = async () => {
        if (id === 'new') {
            navigate('/create-tax-category', { replace: true });
            return;
        }
        try {
            const res = await fetch(`${API_BASE_URL}/tax-categories/${id}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setTaxCategory(data);
                setEditData(data);
            }
        } catch (error) {
            console.error("Error fetching tax category:", error);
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
                const perm = data.permissions?.find(p => p.doctype === "TaxCategory");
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
        fetchTaxCategory();
    }, [id]);

    const handleSave = async () => {
        setSaving(true);
        try {
            const payload = {
                title: editData.title,
                description: editData.description,
                is_active: editData.is_active
            };

            const res = await fetch(`${API_BASE_URL}/tax-categories/${id}`, {
                method: "PUT",
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                const updated = await res.json();
                setTaxCategory(updated);
                setEditData(updated);
                setIsEditing(false);
            } else {
                const err = await res.json();
                alert(err.detail || "Error saving tax category");
            }
        } catch (error) {
            console.error(error);
            alert("Error saving tax category");
        } finally {
            setSaving(false);
        }
    };

    const handleCancel = () => {
        setIsEditing(false);
        setEditData(taxCategory);
    };

    const handleDelete = async () => {
        if (!window.confirm("Are you sure you want to delete this tax category?")) return;
        try {
            const res = await fetch(`${API_BASE_URL}/tax-categories/${id}`, {
                method: "DELETE",
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                navigate('/tax-categories');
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

    if (!taxCategory) return null;

    return (
        <div className="tax-category-detail-page">
            <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

        .tax-category-detail-page {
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

        .tax-category-avatar {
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

        .tax-category-avatar svg {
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

        .abbr-badge {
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
                    <div className="tax-category-avatar">
                        <Tag size={42} />
                    </div>
                    <div style={{ textAlign: 'center' }}>
                        <div style={{ fontWeight: 700, fontSize: '18px', color: '#1e293b' }}>{taxCategory.title}</div>
                        <div style={{ fontSize: '12px', color: '#64748b' }}>ID: {id}</div>
                    </div>
                </div>
            </div>

            <div className="main-content">
                <div className="topbar">
                    <div className="topbar-left">
                        <button className="icon-btn" onClick={() => navigate('/tax-categories')}>
                            <ChevronLeft size={18} />
                        </button>
                        <span className="page-title">{taxCategory.title}</span>
                        <span className="abbr-badge">{taxCategory.is_active ? 'Active' : 'Inactive'}</span>
                    </div>
                    <div className="topbar-right">
                        <button className="icon-btn"><Printer size={18} /></button>
                        <button className="icon-btn"><MoreVertical size={18} /></button>

                        {permissionsLoaded && canDelete && (
                            <button className="delete-btn" onClick={handleDelete}>
                                <Trash2 size={18} /> Delete
                            </button>
                        )}

                        {!isEditing ? (
                            <button className="edit-btn" onClick={() => setIsEditing(true)}>
                                <Edit3 size={18} /> Edit
                            </button>
                        ) : (
                            <>
                                <button className="edit-btn" onClick={handleCancel} style={{ background: '#64748b' }}>
                                    <X size={18} /> Cancel
                                </button>
                                <button className="edit-btn" onClick={handleSave} disabled={saving}>
                                    {saving ? 'Saving...' : <><Save size={18} /> Save</>}
                                </button>
                            </>
                        )}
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
                                    <div className="item-label">Title</div>
                                    {isEditing ? (
                                        <input
                                            type="text"
                                            value={editData.title || ''}
                                            onChange={e => setEditData({ ...editData, title: e.target.value })}
                                            style={{
                                                width: '100%',
                                                padding: '8px 12px',
                                                border: '1.5px solid #0e8a66',
                                                borderRadius: '8px',
                                                fontSize: '14px',
                                                fontFamily: 'Inter, sans-serif'
                                            }}
                                        />
                                    ) : (
                                        <div className="item-value">{taxCategory.title}</div>
                                    )}
                                </div>
                                <div className="data-item">
                                    <div className="item-label">Description</div>
                                    {isEditing ? (
                                        <textarea
                                            value={editData.description || ''}
                                            onChange={e => setEditData({ ...editData, description: e.target.value })}
                                            style={{
                                                width: '100%',
                                                padding: '8px 12px',
                                                border: '1.5px solid #0e8a66',
                                                borderRadius: '8px',
                                                fontSize: '14px',
                                                fontFamily: 'Inter, sans-serif',
                                                minHeight: '80px',
                                                resize: 'vertical'
                                            }}
                                        />
                                    ) : (
                                        <div className="item-value">{taxCategory.description || 'No description'}</div>
                                    )}
                                </div>
                                <div className="data-item">
                                    <div className="item-label">Status</div>
                                    {isEditing ? (
                                        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                                            <input
                                                type="checkbox"
                                                checked={editData.is_active !== false}
                                                onChange={e => setEditData({ ...editData, is_active: e.target.checked })}
                                                style={{ width: '18px', height: '18px', accentColor: '#0e8a66' }}
                                            />
                                            <span>Active</span>
                                        </label>
                                    ) : (
                                        <span className={`status-badge ${taxCategory.is_active ? 'status-active' : 'status-inactive'}`}>
                                            {taxCategory.is_active ? (
                                                <><CheckCircle2 size={14} /> Active</>
                                            ) : (
                                                <><XCircle size={14} /> Inactive</>
                                            )}
                                        </span>
                                    )}
                                </div>
                                <div className="data-item">
                                    <div className="item-label">Created</div>
                                    <div className="item-value">{new Date(taxCategory.created_at).toLocaleDateString()}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}



