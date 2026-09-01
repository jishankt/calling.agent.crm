import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
    Warehouse,
    ChevronLeft,
    Edit3,
    Trash2,
    Building2,
    Mail,
    Phone,
    MapPin,
    Calendar,
    CheckCircle2,
    XCircle,
    Clock,
    User,
    RefreshCw
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import WarehouseModal from "./WarehouseModal";

export default function WarehouseDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [warehouse, setWarehouse] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [companyName, setCompanyName] = useState("");
    const [warehouseTypeName, setWarehouseTypeName] = useState("");
    const [parentWarehouseName, setParentWarehouseName] = useState("");
    const [inTransitWarehouseName, setInTransitWarehouseName] = useState("");
    const [accountName, setAccountName] = useState("");
    const [customerName, setCustomerName] = useState("");

    const token = localStorage.getItem('access_token') || localStorage.getItem('token');

    const fetchWarehouse = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/warehouses/${id}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setWarehouse(data);
                
                // Fetch related names
                if (data.company) {
                    const companyRes = await fetch(`${API_BASE_URL}/companies/${data.company}`, {
                        headers: { 'Authorization': `Bearer ${token}` }
                    });
                    if (companyRes.ok) {
                        const companyData = await companyRes.json();
                        setCompanyName(companyData.company_name);
                    }
                }
                
                if (data.warehouse_type) {
                    const typeRes = await fetch(`${API_BASE_URL}/warehouse-types/${data.warehouse_type}`, {
                        headers: { 'Authorization': `Bearer ${token}` }
                    });
                    if (typeRes.ok) {
                        const typeData = await typeRes.json();
                        setWarehouseTypeName(typeData.warehouse_type_name);
                    }
                }
                
                if (data.parent_warehouse) {
                    const parentRes = await fetch(`${API_BASE_URL}/warehouses/${data.parent_warehouse}`, {
                        headers: { 'Authorization': `Bearer ${token}` }
                    });
                    if (parentRes.ok) {
                        const parentData = await parentRes.json();
                        setParentWarehouseName(parentData.warehouse_name);
                    }
                }
                
                if (data.default_in_transit_warehouse) {
                    const transitRes = await fetch(`${API_BASE_URL}/warehouses/${data.default_in_transit_warehouse}`, {
                        headers: { 'Authorization': `Bearer ${token}` }
                    });
                    if (transitRes.ok) {
                        const transitData = await transitRes.json();
                        setInTransitWarehouseName(transitData.warehouse_name);
                    }
                }
                
                if (data.account) {
                    const accountRes = await fetch(`${API_BASE_URL}/accounts/${data.account}`, {
                        headers: { 'Authorization': `Bearer ${token}` }
                    });
                    if (accountRes.ok) {
                        const accountData = await accountRes.json();
                        setAccountName(accountData.account_name);
                    }
                }
                
                if (data.customer) {
                    const customerRes = await fetch(`${API_BASE_URL}/customers/${data.customer}`, {
                        headers: { 'Authorization': `Bearer ${token}` }
                    });
                    if (customerRes.ok) {
                        const customerData = await customerRes.json();
                        setCustomerName(customerData.customer_name);
                    }
                }
            } else if (res.status === 404) {
                navigate('/warehouses');
            }
        } catch (error) {
            console.error("Error fetching warehouse:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchWarehouse();
    }, [id]);

    const handleUpdate = () => {
        fetchWarehouse();
        setIsEditModalOpen(false);
    };

    const handleDelete = async () => {
        if (!window.confirm("Are you sure you want to delete this warehouse? This action cannot be undone.")) return;
        try {
            const res = await fetch(`${API_BASE_URL}/warehouses/${id}`, {
                method: "DELETE",
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                navigate('/warehouses');
            } else {
                const error = await res.json();
                alert(error.detail || "Failed to delete warehouse");
            }
        } catch (error) {
            console.error(error);
            alert("Error deleting warehouse");
        }
    };

    const formatMonthYear = (dateString) => {
        if (!dateString) return '—';
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
        } catch {
            return '—';
        }
    };

    const getRelativeTime = (dateString) => {
        if (!dateString) return null;
        try {
            const date = new Date(dateString);
            const now = new Date();
            const diffInMonths = (now.getFullYear() - date.getFullYear()) * 12 + (now.getMonth() - date.getMonth());
            const diffInYears = now.getFullYear() - date.getFullYear();
            
            if (diffInYears > 0) {
                return `${diffInYears} year${diffInYears > 1 ? 's' : ''} ago`;
            } else if (diffInMonths > 0) {
                return `${diffInMonths} month${diffInMonths > 1 ? 's' : ''} ago`;
            } else if (diffInMonths === 0) {
                return "This month";
            } else {
                return "Recently";
            }
        } catch {
            return null;
        }
    };

    if (loading) return (
        <div className="loading-screen">
            <div className="spinner"></div>
        </div>
    );
    
    if (!warehouse) return null;

    const createdMonthYear = formatMonthYear(warehouse.created_at);
    const createdRelative = getRelativeTime(warehouse.created_at);
    const updatedMonthYear = formatMonthYear(warehouse.updated_at);
    const updatedRelative = getRelativeTime(warehouse.updated_at);

    return (
        <div className="warehouse-detail-page">
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

                .warehouse-detail-page {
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

                .warehouse-avatar {
                    width: 100px;
                    height: 100px;
                    background: linear-gradient(135deg, #099268, #087f5b);
                    border-radius: 24px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: white;
                    box-shadow: 0 10px 25px rgba(9, 146, 104, 0.2);
                }

                .warehouse-avatar svg {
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

                .topbar-right {
                    display: flex;
                    gap: 12px;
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
                    border-color: #099268;
                    color: #099268;
                }

                .action-buttons {
                    display: flex;
                    gap: 12px;
                }

                .edit-btn {
                    padding: 10px 28px;
                    height: 44px;
                    background: #099268;
                    color: white;
                    border: none;
                    border-radius: 10px;
                    font-weight: 600;
                    font-size: 14px;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    box-shadow: 0 2px 8px rgba(9, 146, 104, 0.2);
                    transition: all 0.2s;
                }

                .edit-btn:hover {
                    background: #087f5b;
                    transform: translateY(-1px);
                    box-shadow: 0 4px 12px rgba(9, 146, 104, 0.3);
                }

                .delete-btn {
                    padding: 10px 28px;
                    height: 44px;
                    background: #ef4444;
                    color: white;
                    border: none;
                    border-radius: 10px;
                    font-weight: 600;
                    font-size: 14px;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    transition: all 0.2s;
                }

                .delete-btn:hover {
                    background: #dc2626;
                    transform: translateY(-1px);
                    box-shadow: 0 4px 12px rgba(239, 68, 68, 0.3);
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

                .address-block {
                    background: #f8fafc;
                    padding: 16px;
                    border-radius: 12px;
                    border: 1px solid #e2e8f0;
                }

                /* Timeline / Activity Styles */
                .timeline {
                    position: relative;
                    padding-left: 30px;
                }

                .timeline::before {
                    content: '';
                    position: absolute;
                    left: 8px;
                    top: 8px;
                    bottom: 8px;
                    width: 2px;
                    background: linear-gradient(to bottom, #099268, #cbd5e1);
                    border-radius: 2px;
                }

                .timeline-item {
                    position: relative;
                    margin-bottom: 24px;
                    padding-left: 24px;
                }

                .timeline-item:last-child {
                    margin-bottom: 0;
                }

                .timeline-icon {
                    position: absolute;
                    left: -22px;
                    top: 0;
                    width: 32px;
                    height: 32px;
                    background: white;
                    border: 2px solid #e2e8f0;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    z-index: 1;
                }

                .timeline-icon.created {
                    border-color: #099268;
                    background: #ecfdf5;
                }

                .timeline-icon.updated {
                    border-color: #3b82f6;
                    background: #eff6ff;
                }

                .timeline-content {
                    background: #f8fafc;
                    border-radius: 12px;
                    padding: 16px;
                    border: 1px solid #e2e8f0;
                }

                .timeline-title {
                    font-weight: 700;
                    font-size: 14px;
                    color: #1e293b;
                    margin-bottom: 8px;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    flex-wrap: wrap;
                }

                .timeline-date {
                    font-size: 13px;
                    font-weight: 500;
                    color: #1e293b;
                    margin-bottom: 4px;
                }

                .timeline-relative {
                    display: inline-block;
                    font-size: 11px;
                    font-weight: 600;
                    padding: 2px 8px;
                    border-radius: 12px;
                    background: #e2e8f0;
                    color: #475569;
                }

                .timeline-detail {
                    font-size: 13px;
                    color: #64748b;
                    margin-top: 8px;
                    padding-top: 8px;
                    border-top: 1px solid #e2e8f0;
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
                    border-top-color: #099268;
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
                    .action-buttons {
                        width: 100%;
                    }
                    .edit-btn, .delete-btn {
                        flex: 1;
                        justify-content: center;
                    }
                }
            `}</style>

            <div className="sidebar">
                <div className="sidebar-header">
                    <div className="warehouse-avatar">
                        <Warehouse size={42} />
                    </div>
                    <div style={{ textAlign: 'center' }}>
                        <div style={{ fontWeight: 700, fontSize: '18px', color: '#1e293b' }}>{warehouse.warehouse_name}</div>
                        <div style={{ fontSize: '12px', color: '#64748b' }}>ID: {id}</div>
                    </div>
                </div>
            </div>

            <div className="main-content">
                <div className="topbar">
                    <div className="topbar-left">
                        <button className="icon-btn" onClick={() => navigate('/warehouses')}>
                            <ChevronLeft size={18} />
                        </button>
                        <span className="page-title">{warehouse.warehouse_name}</span>
                        <span className={`status-badge ${!warehouse.disabled ? 'status-active' : 'status-inactive'}`}>
                            {!warehouse.disabled ? (
                                <><CheckCircle2 size={14} /> Active</>
                            ) : (
                                <><XCircle size={14} /> Disabled</>
                            )}
                        </span>
                    </div>
                    <div className="action-buttons">
                        <button className="delete-btn" onClick={handleDelete}>
                            <Trash2 size={18} /> Delete
                        </button>
                        <button className="edit-btn" onClick={() => setIsEditModalOpen(true)}>
                            <Edit3 size={18} /> Edit
                        </button>
                    </div>
                </div>

                <div className="scroll-area">
                    {/* Basic Information */}
                    <div className="info-card">
                        <div className="card-header">
                            <Building2 size={18} color="#099268" />
                            Basic Information
                        </div>
                        <div className="card-body">
                            <div className="data-grid">
                                <div className="data-item">
                                    <div className="item-label">Warehouse Name</div>
                                    <div className="item-value">{warehouse.warehouse_name}</div>
                                </div>
                                <div className="data-item">
                                    <div className="item-label">Company</div>
                                    <div className="item-value">{companyName || warehouse.company}</div>
                                </div>
                                <div className="data-item">
                                    <div className="item-label">Warehouse Type</div>
                                    <div className="item-value">{warehouseTypeName || warehouse.warehouse_type || '—'}</div>
                                </div>
                                <div className="data-item">
                                    <div className="item-label">Parent Warehouse</div>
                                    <div className="item-value">{parentWarehouseName || warehouse.parent_warehouse || '—'}</div>
                                </div>
                                <div className="data-item">
                                    <div className="item-label">Is Group Warehouse</div>
                                    <div className="item-value">{warehouse.is_group ? 'Yes' : 'No'}</div>
                                </div>
                                <div className="data-item">
                                    <div className="item-label">Is Rejected Warehouse</div>
                                    <div className="item-value">{warehouse.is_rejected_warehouse ? 'Yes' : 'No'}</div>
                                </div>
                                <div className="data-item">
                                    <div className="item-label">Default In-Transit Warehouse</div>
                                    <div className="item-value">{inTransitWarehouseName || warehouse.default_in_transit_warehouse || '—'}</div>
                                </div>
                                <div className="data-item">
                                    <div className="item-label">Account</div>
                                    <div className="item-value">{accountName || warehouse.account || '—'}</div>
                                </div>
                                <div className="data-item">
                                    <div className="item-label">Customer (Subcontracting)</div>
                                    <div className="item-value">{customerName || warehouse.customer || '—'}</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Contact Information */}
                    <div className="info-card">
                        <div className="card-header">
                            <Mail size={18} color="#099268" />
                            Contact Information
                        </div>
                        <div className="card-body">
                            <div className="data-grid">
                                <div className="data-item">
                                    <div className="item-label">Email ID</div>
                                    <div className="item-value">{warehouse.email_id || '—'}</div>
                                </div>
                                <div className="data-item">
                                    <div className="item-label">Phone No</div>
                                    <div className="item-value">{warehouse.phone_no || '—'}</div>
                                </div>
                                <div className="data-item">
                                    <div className="item-label">Mobile No</div>
                                    <div className="item-value">{warehouse.mobile_no || '—'}</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Address */}
                    <div className="info-card">
                        <div className="card-header">
                            <MapPin size={18} color="#099268" />
                            Address
                        </div>
                        <div className="card-body">
                            {warehouse.address_line_1 || warehouse.city ? (
                                <div className="address-block">
                                    {warehouse.address_line_1 && <div>{warehouse.address_line_1}</div>}
                                    {warehouse.address_line_2 && <div>{warehouse.address_line_2}</div>}
                                    <div>
                                        {warehouse.city && <span>{warehouse.city}</span>}
                                        {warehouse.state && <span>{warehouse.state && ', '}{warehouse.state}</span>}
                                        {warehouse.pin && <span> - {warehouse.pin}</span>}
                                    </div>
                                </div>
                            ) : (
                                <div style={{ padding: '40px', textAlign: 'center', color: '#94a3b8' }}>
                                    <MapPin size={32} style={{ margin: '0 auto 8px', display: 'block', opacity: 0.5 }} />
                                    No address provided
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Activity Timeline */}
                    <div className="info-card">
                        <div className="card-header">
                            <Clock size={18} color="#099268" />
                            Activity Timeline
                        </div>
                        <div className="card-body">
                            <div className="timeline">
                                {/* Created Event */}
                                <div className="timeline-item">
                                    <div className="timeline-icon created">
                                        <CheckCircle2 size={14} color="#099268" />
                                    </div>
                                    <div className="timeline-content">
                                        <div className="timeline-title">
                                            <User size={14} color="#099268" />
                                            Warehouse Created
                                            {createdRelative && (
                                                <span className="timeline-relative">{createdRelative}</span>
                                            )}
                                        </div>
                                        <div className="timeline-date">
                                            {createdMonthYear}
                                        </div>
                                        <div className="timeline-detail">
                                            Warehouse "{warehouse.warehouse_name}" was created
                                            {warehouse.created_by && ` by ${warehouse.created_by}`}
                                        </div>
                                    </div>
                                </div>

                                {/* Updated Event - only show if updated_at is different from created_at */}
                                {warehouse.updated_at && warehouse.updated_at !== warehouse.created_at && (
                                    <div className="timeline-item">
                                        <div className="timeline-icon updated">
                                            <RefreshCw size={14} color="#3b82f6" />
                                        </div>
                                        <div className="timeline-content">
                                            <div className="timeline-title">
                                                <Edit3 size={14} color="#3b82f6" />
                                                Last Updated
                                                {updatedRelative && (
                                                    <span className="timeline-relative">{updatedRelative}</span>
                                                )}
                                            </div>
                                            <div className="timeline-date">
                                                {updatedMonthYear}
                                            </div>
                                            <div className="timeline-detail">
                                                Warehouse details were last modified
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {isEditModalOpen && (
                <WarehouseModal
                    isOpen={isEditModalOpen}
                    onClose={() => setIsEditModalOpen(false)}
                    onSubmit={handleUpdate}
                    initialData={warehouse}
                    isEditing={true}
                />
            )}
        </div>
    );
}


