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
    Clock,
    Layers,
    AlertCircle,
    Tag
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import PaymentTermsTemplateModal from "./PaymentTermsTemplateModal";

export default function PaymentTermsTemplateDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [template, setTemplate] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [canWrite, setCanWrite] = useState(false);
    const [canDelete, setCanDelete] = useState(false);
    const [permissionsLoaded, setPermissionsLoaded] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const token = localStorage.getItem('access_token') || localStorage.getItem('token');

    const fetchTemplate = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/payment-terms-templates/${id}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                console.log("Fetched template data:", data); // Debug log
                setTemplate(data);
            }
        } catch (error) {
            console.error("Error fetching template:", error);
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
                const perm = data.permissions?.find(p => p.doctype === "PaymentTermsTemplate");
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
        if (id === 'new') {
            setTemplate({
                template_name: 'New Template',
                is_active: true,
                description: '',
                rows: []
            });
            setIsEditing(true);
            setLoading(false);
        } else {
            fetchTemplate();
        }
    }, [id]);

    const handleDelete = async () => {
        if (!window.confirm("Are you sure you want to delete this payment template?")) return;
        try {
            const res = await fetch(`${API_BASE_URL}/payment-terms-templates/${id}`, {
                method: "DELETE",
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                navigate('/payment-terms-templates');
            }
        } catch (error) {
            console.error(error);
        }
    };

    const getDueDateLabel = (type) => {
        switch (type) {
            case "Day(s) after invoice date": return "Days from invoice date";
            case "Day(s) after the end of the invoice month": return "Days after month end";
            case "Month(s) after the end of the invoice month": return "Months after month end";
            default: return type;
        }
    };

    // FIXED: Properly parse invoice_portion as numbers
    const totalPortion = template?.rows?.reduce((sum, row) => {
        const portion = typeof row.invoice_portion === 'string' 
            ? parseFloat(row.invoice_portion) 
            : row.invoice_portion;
        return sum + (portion || 0);
    }, 0) || 0;

    // Format portion for display
    const formatPortion = (portion) => {
        const num = typeof portion === 'string' ? parseFloat(portion) : portion;
        return num !== undefined && !isNaN(num) ? num.toFixed(2).replace(/\.00$/, '') : '0';
    };

    if (loading) return (
        <div className="loading-screen">
            <div className="spinner"></div>
        </div>
    );

    if (!template) return null;

    return (
        <div className="template-detail-page">
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

                .template-detail-page {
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

                .template-avatar {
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

                .template-avatar svg {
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

                /* Table Styles */
                .terms-table-container {
                    overflow-x: auto;
                }

                .terms-table {
                    width: 100%;
                    border-collapse: collapse;
                }

                .terms-table th {
                    text-align: left;
                    padding: 12px 8px;
                    background: #f8fafc;
                    color: #64748b;
                    font-weight: 600;
                    font-size: 11px;
                    text-transform: uppercase;
                    border-bottom: 1px solid #e2e8f0;
                }

                .terms-table td {
                    padding: 12px 8px;
                    border-bottom: 1px solid #f1f5f9;
                    vertical-align: top;
                }

                .term-name {
                    font-weight: 600;
                    color: #1e293b;
                }

                .portion-badge {
                    display: inline-flex;
                    align-items: center;
                    gap: 4px;
                    padding: 4px 12px;
                    background: #e0f2e9;
                    color: #0a6b50;
                    border-radius: 20px;
                    font-size: 13px;
                    font-weight: 600;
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

                .total-summary {
                    margin-top: 20px;
                    padding: 16px;
                    background: #f8fafc;
                    border-radius: 12px;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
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
                    <div className="template-avatar">
                        <Layers size={42} />
                    </div>
                    <div style={{ textAlign: 'center' }}>
                        <div style={{ fontWeight: 700, fontSize: '18px', color: '#1e293b' }}>{template.template_name}</div>
                        <div style={{ fontSize: '12px', color: '#64748b' }}>ID: {id}</div>
                    </div>
                </div>
            </div>

            <div className="main-content">
                <div className="topbar">
                    <div className="topbar-left">
                        <button className="icon-btn" onClick={() => navigate('/payment-terms-templates')}>
                            <ChevronLeft size={18} />
                        </button>
                        <span className="page-title">{template.template_name}</span>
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
                            <button className="edit-btn" onClick={() => setIsEditing(true)}>
                                <Edit3 size={18} /> Edit
                            </button>
                        )}
                    </div>
                </div>

                <div className="scroll-area">
                    {/* Basic Information */}
                    <div className="info-card">
                        <div className="card-header">
                            <Layers size={18} color="#0e8a66" />
                            Template Information
                        </div>
                        <div className="card-body">
                            <div className="data-grid">
                                <div className="data-item">
                                    <div className="item-label">Template Name</div>
                                    <div className="item-value">{template.template_name}</div>
                                </div>
                                <div className="data-item">
                                    <div className="item-label">Status</div>
                                    <div className="item-value">
                                        <span className={`status-badge ${template.is_active ? 'status-active' : 'status-inactive'}`}>
                                            {template.is_active ? <><CheckCircle2 size={14} /> Active</> : <><XCircle size={14} /> Inactive</>}
                                        </span>
                                    </div>
                                </div>
                                <div className="data-item">
                                    <div className="item-label">Allocate Payment Based On Terms</div>
                                    <div className="item-value">
                                        {template.allocate_payment_based_on_terms ? 'Enabled' : 'Disabled'}
                                    </div>
                                </div>
                                <div className="data-item">
                                    <div className="item-label">Description</div>
                                    <div className="item-value">{template.description || 'No description'}</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Payment Terms */}
                    <div className="info-card">
                        <div className="card-header">
                            <Clock size={18} color="#0e8a66" />
                            Payment Terms
                        </div>
                        <div className="card-body">
                            <div className="terms-table-container">
                                <table className="terms-table">
                                    <thead>
                                        <tr>
                                            <th style={{ width: '40px' }}>#</th>
                                            <th>Payment Term</th>
                                            <th>Invoice Portion</th>
                                            <th>Due Date Based On</th>
                                            <th>Credit Days</th>
                                            <th>Discount</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {template.rows?.map((row, index) => (
                                            <tr key={row.id}>
                                                <td>{index + 1}</td>
                                                <td>
                                                    <div className="term-name">{row.payment_term?.term_name || 'N/A'}</div>
                                                    {row.payment_term?.description && (
                                                        <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
                                                            {row.payment_term.description}
                                                        </div>
                                                    )}
                                                </td>
                                                <td>
                                                    <span className="portion-badge">
                                                        <Percent size={12} />
                                                        {formatPortion(row.invoice_portion)}%
                                                    </span>
                                                </td>
                                                <td>
                                                    {row.payment_term?.due_date_based_on 
                                                        ? getDueDateLabel(row.payment_term.due_date_based_on)
                                                        : '—'}
                                                </td>
                                                <td>
                                                    {row.payment_term?.credit_days 
                                                        ? `${row.payment_term.credit_days} days`
                                                        : '—'}
                                                </td>
                                                <td>
                                                    {row.payment_term?.discount_value > 0 ? (
                                                        <span className="info-chip" style={{ padding: '4px 8px' }}>
                                                            <Tag size={12} />
                                                            {row.payment_term.discount_value}
                                                            {row.payment_term.discount_type === "Percentage" ? "%" : " fixed"}
                                                        </span>
                                                    ) : (
                                                        'No discount'
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            <div className="total-summary">
                                <span style={{ fontWeight: 600, color: '#1e293b' }}>Total Portion:</span>
                                <span style={{ 
                                    fontSize: '20px', 
                                    fontWeight: 700,
                                    color: totalPortion === 100 ? '#10b981' : '#ef4444'
                                }}>
                                    {totalPortion.toFixed(2).replace(/\.00$/, '')}%
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Edit Modal */}
            {isEditing && (
                <PaymentTermsTemplateModal
                    isOpen={isEditing}
                    onClose={() => {
                        setIsEditing(false);
                        if (id === 'new') {
                            navigate('/payment-terms-templates');
                        } else {
                            fetchTemplate();
                        }
                    }}
                    initialData={id === 'new' ? null : template}
                    isEditing={id !== 'new'}
                />
            )}
        </div>
    );
}


