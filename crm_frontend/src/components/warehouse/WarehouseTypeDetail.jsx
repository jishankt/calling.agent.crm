import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
    Warehouse,
    ChevronLeft,
    Edit3,
    Trash2,
    Building2,
    FileText,
    Printer,
    MoreVertical,
    Calendar,
    CheckCircle2
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import WarehouseTypeModal from "./WarehouseTypeModal";

export default function WarehouseTypeDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [warehouseType, setWarehouseType] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [canWrite, setCanWrite] = useState(false);
    const [canDelete, setCanDelete] = useState(false);
    const [permissionsLoaded, setPermissionsLoaded] = useState(false);

    const token = localStorage.getItem('access_token') || localStorage.getItem('token');

    const fetchWarehouseType = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/warehouse-types/${id}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setWarehouseType(data);
            } else if (res.status === 404) {
                navigate('/warehouse-types');
            }
        } catch (error) {
            console.error("Error fetching warehouse type:", error);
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
                const perm = data.permissions?.find(p => p.doctype === "WarehouseType");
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
        fetchWarehouseType();
    }, [id]);

    const handleUpdate = () => {
        fetchWarehouseType();
        setIsEditModalOpen(false);
    };

    const handleDelete = async () => {
        if (!window.confirm("Are you sure you want to delete this warehouse type? This may affect warehouses using this type.")) return;
        try {
            const res = await fetch(`${API_BASE_URL}/warehouse-types/${id}`, {
                method: "DELETE",
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                navigate('/warehouse-types');
            } else {
                const error = await res.json();
                alert(error.detail || "Failed to delete warehouse type");
            }
        } catch (error) {
            console.error(error);
            alert("Error deleting warehouse type");
        }
    };

    if (loading) return (
        <div className="loading-screen">
            <div className="spinner"></div>
        </div>
    );
    
    if (!warehouseType) return null;

    return (
        <div className="warehouse-type-detail-page">
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

                .warehouse-type-detail-page {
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

                .warehouse-type-avatar {
                    width: 100px;
                    height: 100px;
                    background: linear-gradient(135deg, #475569, #334155);
                    border-radius: 24px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: white;
                    box-shadow: 0 10px 25px rgba(71, 85, 105, 0.2);
                }

                .warehouse-type-avatar svg {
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
                    border-color: #475569;
                    color: #475569;
                }

                .edit-btn {
                    padding: 0 24px;
                    background: #475569;
                    color: white;
                    border: none;
                    border-radius: 10px;
                    font-weight: 700;
                    font-size: 14px;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    box-shadow: 0 4px 12px rgba(71, 85, 105, 0.2);
                }

                .edit-btn:hover {
                    background: #334155;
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
                    font-weight: 500;
                    color: #1e293b;
                    line-height: 1.5;
                }

                .description-content {
                    background: #f8fafc;
                    padding: 16px;
                    border-radius: 12px;
                    border: 1px solid #e2e8f0;
                    margin-top: 8px;
                    white-space: pre-wrap;
                    word-break: break-word;
                }

                .loading-screen {
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    height: 100vh;
                    background: #f8fafc;
                }

                .spinner {
                    width: 40px;
                    height: 40px;
                    border: 3px solid #f1f5f9;
                    border-top-color: #475569;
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
                    <div className="warehouse-type-avatar">
                        <Warehouse size={42} />
                    </div>
                    <div style={{ textAlign: 'center' }}>
                        <div style={{ fontWeight: 700, fontSize: '18px', color: '#1e293b' }}>{warehouseType.warehouse_type_name}</div>
                        <div style={{ fontSize: '12px', color: '#64748b' }}>ID: {id}</div>
                    </div>
                </div>
            </div>

            <div className="main-content">
                <div className="topbar">
                    <div className="topbar-left">
                        <button className="icon-btn" onClick={() => navigate('/warehouse-types')}>
                            <ChevronLeft size={18} />
                        </button>
                        <span className="page-title">{warehouseType.warehouse_type_name}</span>
                        <span className="type-badge">Warehouse Type</span>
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
                            <Building2 size={18} color="#475569" />
                            Basic Information
                        </div>
                        <div className="card-body">
                            <div className="data-grid">
                                <div className="data-item">
                                    <div className="item-label">Warehouse Type Name</div>
                                    <div className="item-value">{warehouseType.warehouse_type_name}</div>
                                </div>
                                <div className="data-item">
                                    <div className="item-label">Created</div>
                                    <div className="item-value">
                                        {warehouseType.created_at 
                                            ? new Date(warehouseType.created_at).toLocaleDateString() 
                                            : '—'}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Description */}
                    <div className="info-card">
                        <div className="card-header">
                            <FileText size={18} color="#475569" />
                            Description
                        </div>
                        <div className="card-body">
                            {warehouseType.description ? (
                                <div className="description-content">
                                    {warehouseType.description}
                                </div>
                            ) : (
                                <div style={{ 
                                    padding: '40px', 
                                    textAlign: 'center', 
                                    color: '#94a3b8',
                                    border: '1px dashed #e2e8f0',
                                    borderRadius: '12px'
                                }}>
                                    <FileText size={32} style={{ margin: '0 auto 8px', display: 'block', opacity: 0.5 }} />
                                    No description provided
                                </div>
                            )}
                        </div>
                    </div>


                </div>
            </div>

            {/* Edit Modal */}
            {isEditModalOpen && permissionsLoaded && canWrite && (
                <WarehouseTypeModal
                    isOpen={isEditModalOpen}
                    onClose={() => setIsEditModalOpen(false)}
                    onSubmit={handleUpdate}
                    initialData={warehouseType}
                    isEditing={true}
                />
            )}
        </div>
    );
}


