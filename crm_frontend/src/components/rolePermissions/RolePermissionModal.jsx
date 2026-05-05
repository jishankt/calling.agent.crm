import { useState, useEffect } from "react";
import { API_BASE_URL } from "../../config";


const DOCTYPES = ['Lead', 'Opportunity', 'Contact', 'Company', 'User'];
const ACTIONS = ['Read', 'Create', 'Write', 'Delete', 'Submit', 'Cancel'];

export default function RolePermissionModal({ roleName, onClose }) {
    const [permissions, setPermissions] = useState({});
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        fetchPermissions();
    }, [roleName]);

    const fetchPermissions = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token') || localStorage.getItem('access_token');
            const res = await fetch(`${API_BASE_URL}/api/role-permissions/${roleName}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await res.json();
            const permsObj = {};
            data.permissions.forEach(p => { permsObj[p.doctype] = p; });
            setPermissions(permsObj);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const togglePermission = (doctype, action, isOwner = false) => {
        const key = isOwner ? `${action.toLowerCase()}_if_owner` : `can_${action.toLowerCase()}`;
        setPermissions(prev => ({
            ...prev,
            [doctype]: {
                ...prev[doctype],
                doctype,
                [key]: !prev[doctype]?.[key]
            }
        }));
    };

    const savePermissions = async () => {
        setSaving(true);
        try {
            const token = localStorage.getItem('token') || localStorage.getItem('access_token');
            const permissionsList = DOCTYPES.map(doctype => {
                const p = permissions[doctype] || {};
                return {
                    doctype,
                    can_create: p.can_create || false,
                    can_read: p.can_read || false,
                    can_write: p.can_write || false,
                    can_delete: p.can_delete || false,
                    can_submit: p.can_submit || false,
                    can_cancel: p.can_cancel || false,
                    create_if_owner: p.create_if_owner || false,
                    read_if_owner: p.read_if_owner || false,
                    write_if_owner: p.write_if_owner || false,
                    delete_if_owner: p.delete_if_owner || false,
                    submit_if_owner: p.submit_if_owner || false,
                    cancel_if_owner: p.cancel_if_owner || false,
                };
            });

            const res = await fetch(`${API_BASE_URL}/api/role-permissions/bulk`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ role_name: roleName, permissions: permissionsList })
            });

            if (res.ok) {
                alert('Permissions saved!');
                onClose();
            }
        } finally {
            setSaving(false);
        }
    };

    return (
        // Backdrop
        <div
            onClick={onClose}
            style={{
                position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                zIndex: 1000,
            }}
        >
            {/* Modal box - INCREASED SIZE */}
            <div
                onClick={e => e.stopPropagation()}
                style={{
                    background: 'white', borderRadius: '12px', width: '95%',
                    maxWidth: '1400px', maxHeight: '90vh', display: 'flex',
                    flexDirection: 'column', overflow: 'hidden',
                    boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
                }}
            >
                {/* Modal header */}
                <div style={{
                    padding: '20px 28px', borderBottom: '1px solid #e2e8f0',
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                }}>
                    <div>
                        <h2 style={{ fontSize: '18px', fontWeight: '600', color: '#0f172a', margin: 0 }}>
                            {roleName}
                        </h2>
                        <p style={{ fontSize: '13px', color: '#94a3b8', margin: '4px 0 0' }}>
                            Role Permissions Manager
                        </p>
                    </div>
                    <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                        <button
                            onClick={savePermissions}
                            disabled={saving}
                            style={{
                                padding: '8px 20px', background: '#1e293b', color: 'white',
                                border: 'none', borderRadius: '6px', cursor: 'pointer',
                                fontSize: '14px', fontWeight: '500',
                            }}
                        >
                            {saving ? 'Saving...' : 'Save'}
                        </button>
                        <button
                            onClick={onClose}
                            style={{
                                padding: '8px 16px', background: 'white',
                                border: '1px solid #e2e8f0', borderRadius: '6px',
                                cursor: 'pointer', fontSize: '14px', color: '#64748b',
                            }}
                        >
                            ✕
                        </button>
                    </div>
                </div>

                {/* Table */}
                <div style={{ overflowY: 'auto', flex: 1 }}>
                    {loading ? (
                        <div style={{ padding: '40px', textAlign: 'center', color: '#94a3b8' }}>
                            Loading permissions...
                        </div>
                    ) : (
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                            <thead style={{ position: 'sticky', top: 0, zIndex: 1 }}>
                                {/* Action group headers */}
                                <tr style={{ background: '#f8fafc' }}>
                                    <th style={{ padding: '12px 20px', border: '1px solid #e2e8f0', textAlign: 'left', fontWeight: '600', color: '#475569', minWidth: '160px' }}>
                                        Document Type
                                    </th>
                                    {ACTIONS.map(action => (
                                        <th key={action} colSpan={2}
                                            style={{ padding: '12px 8px', border: '1px solid #e2e8f0', textAlign: 'center', fontWeight: '600', color: '#475569' }}>
                                            {action}
                                        </th>
                                    ))}
                                </tr>
                                {/* Allow / If Owner sub-headers */}
                                <tr style={{ background: '#f1f5f9' }}>
                                    <th style={{ padding: '8px 20px', border: '1px solid #e2e8f0' }} />
                                    {ACTIONS.map(action => (
                                        <>
                                            <th key={`${action}-allow`}
                                                style={{ padding: '8px 12px', border: '1px solid #e2e8f0', textAlign: 'center', fontSize: '12px', color: '#64748b', fontWeight: '500' }}>
                                                Allow
                                            </th>
                                            <th key={`${action}-owner`}
                                                style={{ padding: '8px 12px', border: '1px solid #e2e8f0', textAlign: 'center', fontSize: '12px', color: '#64748b', fontWeight: '500' }}>
                                                If Owner
                                            </th>
                                        </>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {DOCTYPES.map((doctype, i) => {
                                    const perm = permissions[doctype] || {};
                                    return (
                                        <tr key={doctype} style={{ background: i % 2 === 0 ? 'white' : '#fafafa' }}>
                                            <td style={{ padding: '12px 20px', border: '1px solid #e2e8f0', fontWeight: '500', color: '#1e293b' }}>
                                                {doctype}
                                            </td>
                                            {ACTIONS.map(action => {
                                                const baseKey = `can_${action.toLowerCase()}`;
                                                const ownerKey = `${action.toLowerCase()}_if_owner`;
                                                const isAllowed = perm[baseKey] || false;
                                                const isOwnerOnly = perm[ownerKey] || false;

                                                return (
                                                    <>
                                                        {/* Allow checkbox */}
                                                        <td key={`${action}-allow`}
                                                            style={{ padding: '12px', border: '1px solid #e2e8f0', textAlign: 'center' }}>
                                                            <input
                                                                type="checkbox"
                                                                checked={isAllowed}
                                                                onChange={() => togglePermission(doctype, action, false)}
                                                                style={{ width: '16px', height: '16px', accentColor: '#2490ef', cursor: 'pointer' }}
                                                            />
                                                        </td>
                                                        {/* If Owner checkbox */}
                                                        <td key={`${action}-owner`}
                                                            style={{ padding: '12px', border: '1px solid #e2e8f0', textAlign: 'center' }}>
                                                            <input
                                                                type="checkbox"
                                                                checked={isOwnerOnly}
                                                                disabled={!isAllowed}
                                                                onChange={() => togglePermission(doctype, action, true)}
                                                                style={{
                                                                    width: '16px', height: '16px',
                                                                    accentColor: '#2490ef',
                                                                    cursor: isAllowed ? 'pointer' : 'not-allowed',
                                                                    opacity: isAllowed ? 1 : 0.4,
                                                                }}
                                                            />
                                                        </td>
                                                    </>
                                                );
                                            })}
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
}