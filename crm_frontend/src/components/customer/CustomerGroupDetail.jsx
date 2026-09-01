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
    Folder,
    Users,
    CreditCard,
    CheckCircle2,
    XCircle
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import CustomerGroupModal from "./CustomerGroupModal";

export default function CustomerGroupDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [group, setGroup] = useState(null);
    const [loading, setLoading] = useState(true);
    const [parentName, setParentName] = useState("—");
    const [childGroups, setChildGroups] = useState([]);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [canWrite, setCanWrite] = useState(false);
    const [canDelete, setCanDelete] = useState(false);
    const [permissionsLoaded, setPermissionsLoaded] = useState(false);

    const token = localStorage.getItem('access_token') || localStorage.getItem('token');

    const fetchGroup = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/customer-groups/${id}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setGroup(data);

                // Fetch parent name
                if (data.parent_group_id) {
                    const parentRes = await fetch(`${API_BASE_URL}/customer-groups/${data.parent_group_id}`, {
                        headers: { 'Authorization': `Bearer ${token}` }
                    });
                    if (parentRes.ok) {
                        const parentData = await parentRes.json();
                        setParentName(parentData.group_name);
                    }
                }

                // Fetch children
                const allRes = await fetch(`${API_BASE_URL}/customer-groups`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (allRes.ok) {
                    const allData = await allRes.json();
                    setChildGroups(allData.filter(g => g.parent_group_id === data.id));
                }
            }
        } catch (error) {
            console.error("Error fetching customer group:", error);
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
                const perm = data.permissions?.find(p => p.doctype === "CustomerGroup");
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
        fetchGroup();
    }, [id]);

    const handleUpdate = () => {
        fetchGroup();
        setIsEditModalOpen(false);
    };

    const handleDelete = async () => {
        if (!window.confirm("Are you sure you want to delete this customer group?")) return;
        try {
            const res = await fetch(`${API_BASE_URL}/customer-groups/${id}`, {
                method: "DELETE",
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                navigate('/customer-groups');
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

    if (!group) return null;

    return (
        <div className="customer-group-detail-page">
            <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

        .customer-group-detail-page {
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

.group-avatar {
  width: 100px;
  height: 100px;
  border-radius: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  box-shadow: 0 10px 25px rgba(14, 138, 102, 0.2);
}

        .group-avatar svg {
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

        .status-folder {
          background: #fef3c7;
          color: #d97706;
        }

        .status-leaf {
          background: #d1fae5;
          color: #065f46;
        }

        .child-link {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px 14px;
          background: #f8fafc;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.15s;
        }

        .child-link:hover {
          background: #f1f5f9;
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
    <div style={{
      width: 100,
      height: 100,
      borderRadius: 24,
      background: group.is_group ? '#f59e0b' : '#0e8a66',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: 'white'
    }}>
      {group.is_group ? <Folder size={48} /> : <Users size={48} />}
    </div>
    <div style={{ textAlign: 'center', marginTop: 16 }}>
      <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>{group.group_name}</h3>
      <p style={{ margin: 0, fontSize: 12, color: '#64748b' }}>ID: {id}</p>
    </div>
  </div>
</div>

            <div className="main-content">
                <div className="topbar">
                    <div className="topbar-left">
                        <button className="icon-btn" onClick={() => navigate('/customer-groups')}>
                            <ChevronLeft size={18} />
                        </button>
                        <span className="page-title">{group.group_name}</span>
                        <span className="abbr-badge">{group.is_group ? 'Group' : 'Leaf'}</span>
                    </div>
                    <div className="topbar-right">
                        <button className="icon-btn"><Printer size={18} /></button>
                        <button className="icon-btn"><MoreVertical size={18} /></button>

                        {permissionsLoaded && canDelete && (
                            <button className="delete-btn" onClick={handleDelete}>
                                <Trash2 size={18} /> Delete
                            </button>
                        )}

                        {permissionsLoaded && canWrite && (
                            <button className="edit-btn" onClick={() => setIsEditModalOpen(true)}>
                                <Edit3 size={18} /> Edit
                            </button>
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
                                    <div className="item-label">Group Name</div>
                                    <div className="item-value">{group.group_name}</div>
                                </div>
                                <div className="data-item">
                                    <div className="item-label">Parent Group</div>
                                    <div className="item-value">{parentName || 'None (Root Level)'}</div>
                                </div>
                                <div className="data-item">
                                    <div className="item-label">Type</div>
                                    <div className="item-value">
                                        <span className={`status-badge ${group.is_group ? 'status-folder' : 'status-leaf'}`}>
                                            {group.is_group ? 'Folder' : 'Leaf Node'}
                                        </span>
                                    </div>
                                </div>
                                <div className="data-item">
                                    <div className="item-label">Created</div>
                                    <div className="item-value">{new Date(group.created_at).toLocaleDateString()}</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Default Settings */}
                    <div className="info-card">
                        <div className="card-header">
                            <ShieldCheck size={18} color="#0e8a66" />
                            Default Settings
                        </div>
                        <div className="card-body">
                            <div className="data-grid">
                                <div className="data-item">
                                    <div className="item-label">Default Price List</div>
                                    <div className="item-value">{group.default_price_list || 'Not set'}</div>
                                </div>
                                <div className="data-item">
                                    <div className="item-label">Default Payment Terms</div>
                                    <div className="item-value">{group.default_payment_terms || 'Not set'}</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Hierarchy */}
                    <div className="info-card">
                        <div className="card-header">
                            <Folder size={18} color="#0e8a66" />
                            Hierarchy
                        </div>
                        <div className="card-body">
                            <div style={{ marginBottom: '12px', fontSize: '13px', color: '#64748b' }}>
                                Child groups under this group.
                            </div>
                            {childGroups.length === 0 ? (
                                <div style={{
                                    padding: '40px',
                                    textAlign: 'center',
                                    color: '#94a3b8',
                                    border: '1px dashed #e2e8f0',
                                    borderRadius: '12px'
                                }}>
                                    <Folder size={32} style={{ margin: '0 auto 8px', display: 'block', opacity: 0.5 }} />
                                    No child groups
                                </div>
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                    {childGroups.map(child => (
                                        <div
                                            key={child.id}
                                            className="child-link"
                                            onClick={() => navigate(`/customer-groups/${child.id}`)}
                                        >
                                            {child.is_group ? (
                                                <Folder size={16} color="#f59e0b" />
                                            ) : (
                                                <Users size={16} color="#0e8a66" />
                                            )}
                                            <span style={{ fontWeight: '500', color: '#1e293b' }}>{child.group_name}</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Credit Limits */}
                    <div className="info-card">
                        <div className="card-header">
                            <CreditCard size={18} color="#0e8a66" />
                            Credit Limits
                        </div>
                        <div className="card-body">
                            <div style={{ marginBottom: '12px', fontSize: '13px', color: '#64748b' }}>
                                Company-wise credit limits for customers in this group.
                            </div>
                            {group.credit_limits?.length === 0 ? (
                                <div style={{
                                    padding: '40px',
                                    textAlign: 'center',
                                    color: '#94a3b8',
                                    border: '1px dashed #e2e8f0',
                                    borderRadius: '12px'
                                }}>
                                    <CreditCard size={32} style={{ margin: '0 auto 8px', display: 'block', opacity: 0.5 }} />
                                    No credit limits configured
                                </div>
                            ) : (
                                <div style={{
                                    border: '1px solid #e2e8f0',
                                    borderRadius: '12px',
                                    overflow: 'hidden'
                                }}>
                                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                                        <thead>
                                            <tr style={{ background: '#f8fafc' }}>
                                                <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '11px', fontWeight: '700', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '1px solid #e2e8f0' }}>
                                                    #
                                                </th>
                                                <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '11px', fontWeight: '700', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '1px solid #e2e8f0' }}>
                                                    Company
                                                </th>
                                                <th style={{ padding: '12px 16px', textAlign: 'right', fontSize: '11px', fontWeight: '700', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '1px solid #e2e8f0' }}>
                                                    Credit Limit
                                                </th>
                                                <th style={{ padding: '12px 16px', textAlign: 'center', fontSize: '11px', fontWeight: '700', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '1px solid #e2e8f0' }}>
                                                    Bypass Check
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {group.credit_limits.map((limit, index) => (
                                                <tr key={limit.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                                    <td style={{ padding: '12px 16px', color: '#94a3b8' }}>{index + 1}</td>
                                                    <td style={{ padding: '12px 16px', color: '#1e293b', fontWeight: '500' }}>
                                                        {limit.company_id || <span style={{ color: '#94a3b8' }}>—</span>}
                                                    </td>
                                                    <td style={{ padding: '12px 16px', textAlign: 'right', color: '#1e293b', fontWeight: '500' }}>
                                                        {parseFloat(limit.credit_limit).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}
                                                    </td>
                                                    <td style={{ padding: '12px 16px', textAlign: 'center' }}>
                                                        {limit.bypass_credit_limit_check ? (
                                                            <CheckCircle2 size={16} color="#0e8a66" />
                                                        ) : (
                                                            <XCircle size={16} color="#94a3b8" />
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Edit Modal */}
            {isEditModalOpen && permissionsLoaded && canWrite && (
                <CustomerGroupModal
                    isOpen={isEditModalOpen}
                    onClose={() => setIsEditModalOpen(false)}
                    onSubmit={handleUpdate}
                    initialData={group}
                    isEditing={true}
                />
            )}
        </div>
    );
}


