import React, { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import { API_BASE_URL } from '../../config';
import ToggleSwitch from '../common/ToggleSwitch';

const DocFieldsBuilder = ({ doctype }) => {
    const [fields, setFields] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    
    // New field form state
    const [newField, setNewField] = useState({
        fieldname: '',
        fieldtype: 'Data',
        label: '',
        reqd: false,
        options: '',
        doctype_id: doctype.id
    });

    const fetchFields = () => {
        setLoading(true);
        const token = localStorage.getItem('token') || localStorage.getItem('access_token');
        const headers = token ? { 'Authorization': `Bearer ${token}` } : {};
        fetch(`${API_BASE_URL}/docfields/by_doctype/${doctype.id}`, { headers })
            .then(res => res.json())
            .then(data => {
                setFields(data);
                setLoading(false);
            })
            .catch(err => {
                // console.error(err);
                setLoading(false);
            });
    };

    useEffect(() => {
        fetchFields();
        setNewField(prev => ({ ...prev, doctype_id: doctype.id }));
        setShowForm(false);
    }, [doctype]);

    const handleSaveField = (e) => {
        e.preventDefault();
        const token = localStorage.getItem('token') || localStorage.getItem('access_token');
        fetch(`${API_BASE_URL}/docfields/`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                ...(token && { 'Authorization': `Bearer ${token}` })
            },
            body: JSON.stringify(newField)
        })
        .then(res => res.json())
        .then(data => {
            fetchFields();
            setShowForm(false);
            setNewField({
                fieldname: '',
                fieldtype: 'Data',
                label: '',
                reqd: false,
                options: '',
                doctype_id: doctype.id
            });
        })
        // .catch(err => console.error("Error saving field", err));
    };

    const handleDelete = (fieldId) => {
        if(window.confirm("Are you sure you want to delete this field?")) {
            const token = localStorage.getItem('token') || localStorage.getItem('access_token');
            const headers = token ? { 'Authorization': `Bearer ${token}` } : {};
            fetch(`${API_BASE_URL}/docfields/${fieldId}`, { method: 'DELETE', headers })
                .then(() => fetchFields())
                // .catch(err => console.error(err));
        }
    };

    if (loading) return <div style={{ color: 'var(--clp-text-secondary, #64748b)', padding: '24px' }}>Loading fields...</div>;

    return (
        <div
            className="ma-card"
            style={{
                background: 'var(--clp-card-bg, #ffffff)',
                padding: '28px',
                borderRadius: '6px',
                border: '1px solid var(--clp-border, #e2e8f0)',
                boxShadow: '0 4px 16px -2px rgba(15, 23, 42, 0.05), 0 2px 4px -1px rgba(15, 23, 42, 0.03)',
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
            }}
        >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', paddingBottom: '16px', borderBottom: '1px solid var(--clp-border, #e2e8f0)' }}>
                <h2 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--clp-text-primary, #0f172a)', margin: 0, fontFamily: "'Sora', sans-serif" }}>
                    Fields for <span style={{ color: 'var(--clp-primary, #2563eb)' }}>{doctype.name}</span>
                </h2>
                {showForm ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <button
                            type="button"
                            className="ma-cancel-btn"
                            onClick={() => setShowForm(false)}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            form="docfields-add-form"
                            className="primary-btn-3d"
                        >
                            <div className="button-outer">
                                <div className="button-inner">
                                    <span>Save Field</span>
                                </div>
                            </div>
                        </button>
                    </div>
                ) : (
                    <button
                        type="button"
                        className="primary-btn-3d"
                        onClick={() => setShowForm(true)}
                    >
                        <div className="button-outer">
                            <div className="button-inner">
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                                    <Plus size={14} strokeWidth={2.5} />
                                    Add Field
                                </span>
                            </div>
                        </div>
                    </button>
                )}
            </div>

            {showForm && (
                <form id="docfields-add-form" onSubmit={handleSaveField} style={{ background: 'var(--clp-card-subtle, #f8fafc)', padding: '20px', borderRadius: '6px', marginBottom: '24px', display: 'flex', flexDirection: 'column', gap: '16px', border: '1px solid var(--clp-border, #e2e8f0)' }}>
                    <div style={{ display: 'flex', gap: '16px' }}>
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            <label style={{ fontSize: '12px', color: 'var(--clp-text-secondary, #475569)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Label <span style={{ color: '#ef4444' }}>*</span></label>
                            <input 
                                required
                                value={newField.label}
                                onChange={e => setNewField({...newField, label: e.target.value, fieldname: e.target.value.toLowerCase().replace(/[^a-z0-9]/g, '_')})}
                                style={{ padding: '10px 14px', borderRadius: '6px', border: '1px solid var(--clp-input-border, #cbd5e1)', background: 'var(--clp-input-bg, #ffffff)', color: 'var(--clp-text-primary, #0f172a)', fontSize: '13.5px', outline: 'none' }} 
                                placeholder="e.g. Phone Number"
                            />
                        </div>
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            <label style={{ fontSize: '12px', color: 'var(--clp-text-secondary, #475569)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Field Name (DB Column) <span style={{ color: '#ef4444' }}>*</span></label>
                            <input 
                                required
                                value={newField.fieldname}
                                onChange={e => setNewField({...newField, fieldname: e.target.value})}
                                style={{ padding: '10px 14px', borderRadius: '6px', border: '1px solid var(--clp-input-border, #cbd5e1)', background: 'var(--clp-card-subtle, #f1f5f9)', color: 'var(--clp-text-primary, #0f172a)', fontSize: '13.5px', outline: 'none' }} 
                                placeholder="e.g. phone_number"
                                readOnly
                            />
                        </div>
                    </div>
                    
                    <div style={{ display: 'flex', gap: '16px' }}>
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            <label style={{ fontSize: '12px', color: 'var(--clp-text-secondary, #475569)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Field Type</label>
                            <select 
                                value={newField.fieldtype}
                                onChange={e => setNewField({...newField, fieldtype: e.target.value})}
                                style={{ padding: '10px 14px', borderRadius: '6px', border: '1px solid var(--clp-input-border, #cbd5e1)', background: 'var(--clp-input-bg, #ffffff)', color: 'var(--clp-text-primary, #0f172a)', fontSize: '13.5px', outline: 'none' }}
                            >
                                <option value="Data">Data (Short Text)</option>
                                <option value="Text">Text (Long Text)</option>
                                <option value="Select">Select (Dropdown)</option>
                                <option value="Int">Integer</option>
                                <option value="Date">Date</option>
                                <option value="Checkbox">Checkbox</option>
                            </select>
                        </div>
                        <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '12px', paddingTop: '22px' }}>
                            <ToggleSwitch
                                id="docfield-reqd-toggle"
                                name="reqd"
                                checked={newField.reqd}
                                onChange={e => setNewField({...newField, reqd: e.target.checked})}
                            />
                            <label htmlFor="docfield-reqd-toggle" style={{ fontSize: '13.5px', color: 'var(--clp-text-primary, #0f172a)', fontWeight: '500', cursor: 'pointer' }}>Mandatory (Required Field)</label>
                        </div>
                    </div>

                    {newField.fieldtype === 'Select' && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            <label style={{ fontSize: '12px', color: 'var(--clp-text-secondary, #475569)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Options (One per line)</label>
                            <textarea 
                                rows={3}
                                value={newField.options}
                                onChange={e => setNewField({...newField, options: e.target.value})}
                                style={{ padding: '10px 14px', borderRadius: '6px', border: '1px solid var(--clp-input-border, #cbd5e1)', background: 'var(--clp-input-bg, #ffffff)', color: 'var(--clp-text-primary, #0f172a)', fontSize: '13.5px', outline: 'none' }} 
                                placeholder="Option 1\nOption 2\nOption 3"
                            />
                        </div>
                    )}
                </form>
            )}

            {fields.length === 0 ? (
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--clp-text-secondary, #64748b)', background: 'var(--clp-card-subtle, #f8fafc)', borderRadius: '6px', border: '1px dashed var(--clp-input-border, #cbd5e1)' }}>
                    No fields added yet.
                </div>
            ) : (
                <div style={{ border: '1px solid var(--clp-border, #e2e8f0)', borderRadius: '6px', overflow: 'hidden' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead style={{ background: 'var(--clp-card-subtle, #f8fafc)', borderBottom: '1px solid var(--clp-border, #e2e8f0)' }}>
                            <tr>
                                <th style={{ padding: '14px 18px', color: 'var(--clp-text-secondary, #64748b)', fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Label</th>
                                <th style={{ padding: '14px 18px', color: 'var(--clp-text-secondary, #64748b)', fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Field Name</th>
                                <th style={{ padding: '14px 18px', color: 'var(--clp-text-secondary, #64748b)', fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Type</th>
                                <th style={{ padding: '14px 18px', color: 'var(--clp-text-secondary, #64748b)', fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Mandatory</th>
                                <th style={{ padding: '14px 18px', textAlign: 'right', color: 'var(--clp-text-secondary, #64748b)' }}>✕</th>
                            </tr>
                        </thead>
                        <tbody>
                            {fields.map((f, i) => (
                                <tr key={f.id} style={{ borderBottom: i === fields.length - 1 ? 'none' : '1px solid var(--clp-border-subtle, #f1f5f9)', background: 'var(--clp-card-bg, #ffffff)', transition: 'background 0.2s' }}>
                                    <td style={{ padding: '14px 18px', color: 'var(--clp-text-primary, #0f172a)', fontWeight: '600', fontSize: '13.5px' }}>{f.label}</td>
                                    <td style={{ padding: '14px 18px', color: 'var(--clp-text-secondary, #64748b)', fontSize: '13.5px', fontFamily: 'monospace' }}>{f.fieldname}</td>
                                    <td style={{ padding: '14px 18px' }}>
                                        <span style={{ background: 'var(--clp-card-subtle, #f1f5f9)', color: 'var(--clp-text-primary, #475569)', padding: '4px 8px', borderRadius: '6px', fontSize: '12px', fontWeight: '600' }}>
                                            {f.fieldtype}
                                        </span>
                                    </td>
                                    <td style={{ padding: '14px 18px' }}>
                                        {f.reqd ? (
                                            <span style={{ color: 'var(--clp-primary, #2563eb)', fontWeight: '600', fontSize: '13px' }}>Yes</span>
                                        ) : (
                                            <span style={{ color: 'var(--clp-text-muted, #94a3b8)', fontSize: '13px' }}>No</span>
                                        )}
                                    </td>
                                    <td style={{ padding: '14px 18px', textAlign: 'right' }}>
                                        <button 
                                            onClick={() => handleDelete(f.id)} 
                                            style={{ background: '#fee2e2', color: '#dc2626', border: '1px solid #fecaca', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: '600', transition: 'all 0.2s' }}
                                        >
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default DocFieldsBuilder;




