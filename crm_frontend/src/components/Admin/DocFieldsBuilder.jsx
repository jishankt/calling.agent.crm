import React, { useState, useEffect } from 'react';
import { API_BASE_URL } from '../../config';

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
                console.error(err);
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
        .catch(err => console.error("Error saving field", err));
    };

    const handleDelete = (fieldId) => {
        if(window.confirm("Are you sure you want to delete this field?")) {
            const token = localStorage.getItem('token') || localStorage.getItem('access_token');
            const headers = token ? { 'Authorization': `Bearer ${token}` } : {};
            fetch(`${API_BASE_URL}/docfields/${fieldId}`, { method: 'DELETE', headers })
                .then(() => fetchFields())
                .catch(err => console.error(err));
        }
    };

    if (loading) return <div style={{ color: '#64748b' }}>Loading fields...</div>;

    return (
        <div style={{ background: '#ffffff', padding: '32px', borderRadius: '12px', border: '1px solid #e9ecf2', boxShadow: '0 4px 6px rgba(0,0,0,0.02)', flex: 1, display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', paddingBottom: '16px', borderBottom: '1px solid #f1f5f9' }}>
                <h2 style={{ fontSize: '20px', color: '#1e293b', margin: 0, fontFamily: "'Sora', sans-serif" }}>Fields for <span style={{ color: '#099268' }}>{doctype.name}</span></h2>
                <button 
                    onClick={() => setShowForm(!showForm)}
                    style={{ background: '#099268', color: 'white', padding: '10px 20px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: '600', fontSize: '13px', display: 'flex', gap: '6px', alignItems: 'center', boxShadow: '0 4px 12px rgba(9, 146, 104, 0.2)' }}
                >
                    {showForm ? 'Cancel' : '+ Add Field'}
                </button>
            </div>

            {showForm && (
                <form onSubmit={handleSaveField} style={{ background: '#f8fafc', padding: '24px', borderRadius: '12px', marginBottom: '32px', display: 'flex', flexDirection: 'column', gap: '16px', border: '1px solid #e2e8f0' }}>
                    <div style={{ display: 'flex', gap: '16px' }}>
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            <label style={{ fontSize: '12px', color: '#475569', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Label <span style={{ color: '#ef4444' }}>*</span></label>
                            <input 
                                required
                                value={newField.label}
                                onChange={e => setNewField({...newField, label: e.target.value, fieldname: e.target.value.toLowerCase().replace(/[^a-z0-9]/g, '_')})}
                                style={{ padding: '12px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff', color: '#1e293b', fontSize: '14px', outline: 'none' }} 
                                placeholder="e.g. Phone Number"
                            />
                        </div>
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            <label style={{ fontSize: '12px', color: '#475569', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Field Name (DB Column) <span style={{ color: '#ef4444' }}>*</span></label>
                            <input 
                                required
                                value={newField.fieldname}
                                onChange={e => setNewField({...newField, fieldname: e.target.value})}
                                style={{ padding: '12px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#f1f5f9', color: '#1e293b', fontSize: '14px', outline: 'none' }} 
                                placeholder="e.g. phone_number"
                                readOnly
                            />
                        </div>
                    </div>
                    
                    <div style={{ display: 'flex', gap: '16px' }}>
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            <label style={{ fontSize: '12px', color: '#475569', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Field Type</label>
                            <select 
                                value={newField.fieldtype}
                                onChange={e => setNewField({...newField, fieldtype: e.target.value})}
                                style={{ padding: '12px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff', color: '#1e293b', fontSize: '14px', outline: 'none' }}
                            >
                                <option value="Data">Data (Short Text)</option>
                                <option value="Text">Text (Long Text)</option>
                                <option value="Select">Select (Dropdown)</option>
                                <option value="Int">Integer</option>
                                <option value="Date">Date</option>
                                <option value="Checkbox">Checkbox</option>
                            </select>
                        </div>
                        <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '10px', paddingTop: '22px' }}>
                            <input 
                                type="checkbox" 
                                checked={newField.reqd}
                                onChange={e => setNewField({...newField, reqd: e.target.checked})}
                                style={{ width: '20px', height: '20px', accentColor: '#099268', cursor: 'pointer' }}
                            />
                            <label style={{ fontSize: '14px', color: '#1e293b', fontWeight: '500', cursor: 'pointer' }} onClick={() => setNewField({...newField, reqd: !newField.reqd})}>Mandatory (Required Field)</label>
                        </div>
                    </div>

                    {newField.fieldtype === 'Select' && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            <label style={{ fontSize: '12px', color: '#475569', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Options (One per line)</label>
                            <textarea 
                                rows={3}
                                value={newField.options}
                                onChange={e => setNewField({...newField, options: e.target.value})}
                                style={{ padding: '12px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff', color: '#1e293b', fontSize: '14px', outline: 'none' }} 
                                placeholder="Option 1\nOption 2\nOption 3"
                            />
                        </div>
                    )}

                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '8px' }}>
                        <button type="submit" style={{ background: '#1e293b', color: 'white', padding: '12px 24px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: '600', fontSize: '13px', transition: 'background 0.2s' }}>
                            Save Field
                        </button>
                    </div>
                </form>
            )}

            {fields.length === 0 ? (
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', background: '#f8fafc', borderRadius: '8px', border: '1px dashed #cbd5e1' }}>
                    No fields added yet.
                </div>
            ) : (
                <div style={{ border: '1px solid #e2e8f0', borderRadius: '12px', overflow: 'hidden' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                            <tr>
                                <th style={{ padding: '16px 20px', color: '#64748b', fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Label</th>
                                <th style={{ padding: '16px 20px', color: '#64748b', fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Field Name</th>
                                <th style={{ padding: '16px 20px', color: '#64748b', fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Type</th>
                                <th style={{ padding: '16px 20px', color: '#64748b', fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Mandatory</th>
                                <th style={{ padding: '16px 20px', textAlign: 'right' }}>✕</th>
                            </tr>
                        </thead>
                        <tbody>
                            {fields.map((f, i) => (
                                <tr key={f.id} style={{ borderBottom: i === fields.length - 1 ? 'none' : '1px solid #f1f5f9', background: 'white', transition: 'background 0.2s' }}>
                                    <td style={{ padding: '16px 20px', color: '#0f172a', fontWeight: '600', fontSize: '14px' }}>{f.label}</td>
                                    <td style={{ padding: '16px 20px', color: '#64748b', fontSize: '14px', fontFamily: 'monospace' }}>{f.fieldname}</td>
                                    <td style={{ padding: '16px 20px' }}>
                                        <span style={{ background: '#f1f5f9', color: '#475569', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: '600' }}>
                                            {f.fieldtype}
                                        </span>
                                    </td>
                                    <td style={{ padding: '16px 20px' }}>
                                        {f.reqd ? (
                                            <span style={{ color: '#099268', fontWeight: '600', fontSize: '13px' }}>Yes</span>
                                        ) : (
                                            <span style={{ color: '#94a3b8', fontSize: '13px' }}>No</span>
                                        )}
                                    </td>
                                    <td style={{ padding: '16px 20px', textAlign: 'right' }}>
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




