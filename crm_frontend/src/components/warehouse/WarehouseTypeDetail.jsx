import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
    Trash2,
    Printer,
    MoreVertical
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import ActivityLog from "../common/ActivityLog";
import "../../styles/clp-theme.css";

export default function WarehouseTypeDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [warehouseType, setWarehouseType] = useState(null);
    const [loading, setLoading] = useState(true);
    const [editName, setEditName] = useState('');
    const [editDescription, setEditDescription] = useState('');
    const [saving, setSaving] = useState(false);
    const [activityRefreshKey, setActivityRefreshKey] = useState(0);
    const [showMoreMenu, setShowMoreMenu] = useState(false);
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
                setEditName(data.warehouse_type_name || '');
                setEditDescription(data.description || '');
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

    const handleSave = async () => {
        if (!editName.trim()) {
            alert("Warehouse Type Name is required");
            return;
        }
        setSaving(true);
        try {
            const res = await fetch(`${API_BASE_URL}/warehouse-types/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    warehouse_type_name: editName.trim(),
                    description: editDescription
                })
            });
            if (res.ok) {
                const updated = await res.json();
                setWarehouseType(updated);
                setActivityRefreshKey((k) => k + 1);
                alert("Warehouse Type updated successfully");
            } else {
                const err = await res.json().catch(() => ({}));
                alert(err.detail || "Failed to update warehouse type");
            }
        } catch (err) {
            console.error(err);
            alert("Error updating warehouse type");
        } finally {
            setSaving(false);
        }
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
        <div className="prj-container clp-page" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 'calc(100vh - 56px)' }}>
            <div style={{ fontSize: 15, color: 'var(--clp-text-secondary, #64748b)' }}>Loading Warehouse Type...</div>
        </div>
    );

    if (!warehouseType) return null;

    return (
        <div className="prj-container clp-page">
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap');
                .prj-container { width: 100%; max-width: 100%; margin: 0; display: flex; flex-direction: column; min-height: calc(100vh - 56px); background: var(--clp-bg, #f3f7fa); color: var(--clp-text-primary, #1e293b); font-family: 'Inter', sans-serif; }
                .prj-topbar { display: flex; justify-content: space-between; align-items: center; padding: 16px 24px; background: var(--clp-card-bg, #fff); border-bottom: 1px solid var(--clp-border, #e2e8f0); border-top-left-radius: 8px; border-top-right-radius: 8px; }
                .prj-title-area { display: flex; align-items: center; gap: 12px; }
                .prj-title { font-size: 18px; font-weight: 600; color: var(--clp-text-primary, #1e293b); }
                .prj-badge-edit { background: var(--clp-primary-tint, #dbeafe); color: var(--clp-primary, #1e40af); font-size: 11px; padding: 3px 8px; border-radius: 4px; font-weight: 500; border: 1px solid var(--clp-border, #bfdbfe); }
                .prj-btn-save { background: #2563eb; color: #fff; border: none; padding: 8px 20px; border-radius: 6px; font-size: 13px; font-weight: 600; cursor: pointer; transition: 0.2s; }
                .prj-btn-save:hover { background: #1d4ed8; }
                .prj-btn-save:disabled { background: #94a3b8; cursor: not-allowed; }
                .uiverse-back-btn { position: relative; height: 36px; width: 108px; background: var(--clp-card-bg, #fff); border: 1px solid var(--clp-border, #e2e8f0); border-radius: 10px; display: inline-flex; align-items: center; justify-content: flex-end; padding-right: 12px; cursor: pointer; outline: none; overflow: hidden; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04); transition: border-color 0.3s ease, box-shadow 0.3s ease; flex-shrink: 0; }
                .uiverse-back-btn:hover { border-color: #2563eb; box-shadow: 0 3px 10px rgba(37, 99, 235, 0.15); }
                .uiverse-back-btn .green-box { position: absolute; left: 3px; top: 3px; height: 28px; width: 28px; background: #2563eb; border-radius: 7px; display: flex; align-items: center; justify-content: flex-start; padding-left: 7px; box-sizing: border-box; color: #fff; font-size: 14px; transition: width 0.35s cubic-bezier(0.22, 1, 0.36, 1); z-index: 1; }
                .uiverse-back-btn:hover .green-box { width: calc(100% - 6px); }
                .uiverse-back-btn .btn-label { position: relative; font-size: 13px; font-weight: 600; color: var(--clp-text-primary, #0f172a); transition: color 0.25s ease; z-index: 2; }
                .uiverse-back-btn:hover .btn-label { color: #fff; }
                .uiverse-back-btn .back-arrow-icon { width: 14px; height: 14px; }
                .wt-topbar-actions { display: flex; align-items: center; gap: 10px; }
                .wt-icon-btn { width: 34px; height: 34px; border-radius: 6px; border: 1px solid var(--clp-border, #e2e8f0); background: var(--clp-card-bg, #fff); color: var(--clp-text-secondary, #64748b); display: inline-flex; align-items: center; justify-content: center; cursor: pointer; }
                .wt-delete-btn { display: inline-flex; align-items: center; gap: 6px; padding: 8px 14px; border-radius: 6px; border: none; background: #ef4444; color: #fff; font-size: 13px; font-weight: 600; cursor: pointer; }
                .wt-delete-btn:hover { background: #dc2626; }
                .prj-form-area { flex: 1; overflow-y: auto; background: var(--clp-card-bg, #fff); border-bottom-left-radius: 8px; border-bottom-right-radius: 8px; padding: 24px; box-shadow: 0 1px 3px rgba(0,0,0,0.05); }
                .prj-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px 32px; margin-bottom: 24px; }
                .prj-fg { display: flex; flex-direction: column; gap: 6px; }
                .prj-label { font-size: 12px; font-weight: 500; color: var(--clp-text-secondary, #64748b); }
                .prj-star { color: #ef4444; }
                .prj-input, .prj-textarea { width: 100%; height: 36px; padding: 0 12px; border: 1px solid var(--clp-input-border, #cbd5e1); border-radius: 6px; font-family: 'Inter', sans-serif; font-size: 13px; color: var(--clp-text-primary, #1e293b); background: var(--clp-input-bg, #fff); outline: none; transition: border-color 0.2s; box-sizing: border-box; }
                .prj-textarea { height: 96px; padding: 10px 12px; resize: vertical; }
                .prj-section { margin-bottom: 24px; border-top: 1px solid var(--clp-border-subtle, #f1f5f9); padding-top: 24px; }
                .prj-section-header { display: flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 600; color: var(--clp-text-primary, #1e293b); margin-bottom: 16px; }
            `}</style>

            <div className="prj-topbar">
                <div className="prj-title-area">
                    <button
                        type="button"
                        className="uiverse-back-btn"
                        onClick={() => navigate('/warehouse-types')}
                        title="Go Back"
                    >
                        <div className="green-box">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" className="back-arrow-icon">
                                <path d="M224 480h640a32 32 0 1 1 0 64H224a32 32 0 0 1 0-64z" fill="#ffffff" />
                                <path d="m237.248 512 265.408 265.344a32 32 0 0 1-45.312 45.312l-288-288a32 32 0 0 1 0-45.312l288-288a32 32 0 1 1 45.312 45.312L237.248 512z" fill="#ffffff" />
                            </svg>
                        </div>
                        <span className="btn-label">Go Back</span>
                    </button>
                    <span className="prj-title">{warehouseType.warehouse_type_name}</span>
                    <span className="prj-badge-edit">Warehouse Type</span>
                </div>
                <div className="wt-topbar-actions">
                    <div style={{ position: 'relative' }}>
                        <button
                            type="button"
                            className="wt-icon-btn"
                            onClick={() => setShowMoreMenu((prev) => !prev)}
                            title="More Actions"
                        >
                            <MoreVertical size={15} />
                        </button>
                        {showMoreMenu && (
                            <div style={{
                                position: 'absolute',
                                top: 'calc(100% + 6px)',
                                right: 0,
                                minWidth: '150px',
                                background: 'var(--clp-card-bg, #ffffff)',
                                border: '1px solid var(--clp-border, #e2e8f0)',
                                borderRadius: '8px',
                                boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.12)',
                                padding: '4px',
                                zIndex: 100
                            }}>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowMoreMenu(false);
                                        navigate(`/print/Warehouse%20Type/${id}`);
                                    }}
                                    style={{
                                        width: '100%',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px',
                                        padding: '8px 12px',
                                        background: 'transparent',
                                        border: 'none',
                                        borderRadius: '6px',
                                        fontSize: '13px',
                                        fontWeight: 500,
                                        color: 'var(--clp-text-primary, #1e293b)',
                                        cursor: 'pointer',
                                        textAlign: 'left'
                                    }}
                                >
                                    <Printer size={14} />
                                    <span>Print</span>
                                </button>
                            </div>
                        )}
                    </div>
                    {permissionsLoaded && canDelete && (
                        <button type="button" className="wt-delete-btn" onClick={handleDelete}>
                            <Trash2 size={15} /> Delete
                        </button>
                    )}
                    <button type="button" className="prj-btn-save" onClick={handleSave} disabled={saving}>
                        {saving ? 'Saving...' : 'Update Details'}
                    </button>
                </div>
            </div>

            <div className="prj-form-area">
                <div className="prj-grid">
                    <div className="prj-fg">
                        <label className="prj-label">
                            Warehouse Type Name <span className="prj-star">*</span>
                        </label>
                        <input
                            type="text"
                            className="prj-input"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                        />
                    </div>
                    <div className="prj-fg">
                        <label className="prj-label">Created</label>
                        <input
                            type="text"
                            className="prj-input"
                            readOnly
                            value={warehouseType.created_at
                                ? new Date(warehouseType.created_at).toLocaleDateString()
                                : '—'}
                            style={{ background: 'var(--clp-card-subtle, #f8fafc)', color: 'var(--clp-text-secondary, #64748b)' }}
                        />
                    </div>
                </div>

                <div className="prj-section">
                    <div className="prj-section-header">Description</div>
                    <div className="prj-fg">
                        <textarea
                            className="prj-textarea"
                            value={editDescription}
                            onChange={(e) => setEditDescription(e.target.value)}
                            placeholder="Enter a description for this warehouse type..."
                        />
                    </div>
                </div>

                <div className="prj-section">
                    <ActivityLog doctype="Warehouse Type" docId={id} refreshKey={activityRefreshKey} />
                </div>
            </div>
        </div>
    );
}