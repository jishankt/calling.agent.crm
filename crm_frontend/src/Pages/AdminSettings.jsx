import React, { useState, useEffect } from 'react';
import { API_BASE_URL } from '../config';
import DocFieldsBuilder from '../components/Admin/DocFieldsBuilder';

const AdminSettings = () => {
    const [modules, setModules] = useState([]);
    const [doctypes, setDoctypes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedDocType, setSelectedDocType] = useState(null);
    
    const [showModuleForm, setShowModuleForm] = useState(false);
    const [newModuleName, setNewModuleName] = useState('');
    
    const [showDocTypeForm, setShowDocTypeForm] = useState(false);
    const [newDocType, setNewDocType] = useState({ name: '', module_id: '' });
    
    const [isModulesExpanded, setIsModulesExpanded] = useState(false);
    const [isDocTypesExpanded, setIsDocTypesExpanded] = useState(false);

    const fetchData = () => {
        setLoading(true);
        const token = localStorage.getItem('token') || localStorage.getItem('access_token');
        const headers = token ? { 'Authorization': `Bearer ${token}` } : {};

        Promise.all([
            fetch(`${API_BASE_URL}/modules/`, { headers }).then(r => r.json()),
            fetch(`${API_BASE_URL}/doctypes/`, { headers })
                .then(r => r.json())
                .catch(() => [])
        ]).then(([mods, docs]) => {
            setModules(Array.isArray(mods) ? mods : []);
            setDoctypes(Array.isArray(docs) ? docs : []);
            setLoading(false);
        }).catch(err => {
            console.error(err);
            setLoading(false);
        });
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleCreateModule = (e) => {
        e.preventDefault();
        const token = localStorage.getItem('token') || localStorage.getItem('access_token');
        fetch(`${API_BASE_URL}/modules/`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                ...(token && { 'Authorization': `Bearer ${token}` })
            },
            body: JSON.stringify({ 
                name: newModuleName.toLowerCase().replace(/\s+/g, '_'), 
                label: newModuleName 
            })
        }).then(res => res.json())
        .then(() => {
            setNewModuleName('');
            setShowModuleForm(false);
            fetchData();
        });
    };

    const handleCreateDocType = (e) => {
        e.preventDefault();
        
        const payload = {
            ...newDocType,
            name: newDocType.name,
            label: newDocType.name, 
            table_name: newDocType.name.toLowerCase().replace(/\s+/g, '_')
        };

        const token = localStorage.getItem('token') || localStorage.getItem('access_token');
        fetch(`${API_BASE_URL}/doctypes/`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                ...(token && { 'Authorization': `Bearer ${token}` })
            },
            body: JSON.stringify(payload)
        }).then(res => res.json())
        .then(() => {
            setNewDocType({ name: '', module_id: '' });
            setShowDocTypeForm(false);
            fetchData();
        });
    };

    const handleDeleteModule = async (moduleId, moduleName) => {
        if (!window.confirm(`Are you sure you want to delete the module "${moduleName}"?`)) return;
        try {
            const token = localStorage.getItem('token') || localStorage.getItem('access_token');
            const headers = token ? { 'Authorization': `Bearer ${token}` } : {};
            const res = await fetch(`${API_BASE_URL}/modules/${moduleId}`, { method: 'DELETE', headers });
            const data = await res.json();
            if (!res.ok) {
                alert(data.detail || "Failed to delete module.");
            } else {
                fetchData();
            }
        } catch (err) {
            console.error(err);
            alert("An error occurred while deleting the module.");
        }
    };

    const handleDeleteDocType = async (doctypeId, doctypeName) => {
        if (!window.confirm(`WARNING: Deleting "${doctypeName}" will also permanently delete ALL records and fields associated with it.\n\nAre you absolutely sure?`)) return;
        try {
            const token = localStorage.getItem('token') || localStorage.getItem('access_token');
            const headers = token ? { 'Authorization': `Bearer ${token}` } : {};
            const res = await fetch(`${API_BASE_URL}/doctypes/${doctypeId}`, { method: 'DELETE', headers });
            const data = await res.json();
            if (!res.ok) {
                alert(data.detail || "Failed to delete DocType.");
            } else {
                if (selectedDocType?.id === doctypeId) setSelectedDocType(null);
                fetchData();
            }
        } catch (err) {
            console.error(err);
            alert("An error occurred while deleting the DocType.");
        }
    };

    return (
        <div style={{ padding: '32px', color: '#1e293b', display: 'flex', gap: '32px', height: 'calc(100vh - 64px)', background: '#f4f5fa', fontFamily: "'DM Sans', sans-serif" }}>
            
            {/* LEFT PANE: List of DocTypes & Modules */}
            <div style={{ width: '320px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                    <h1 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '8px', fontFamily: "'Sora', sans-serif" }}>Metadata Admin</h1>
                    <p style={{ color: '#64748b', fontSize: '14px', margin: 0 }}>Manage CRM structure.</p>
                </div>
                
                {/* Module Creation */}
                <div style={{ background: '#ffffff', padding: '20px', borderRadius: '12px', border: '1px solid #e9ecf2', boxShadow: '0 4px 6px rgba(0,0,0,0.02)' }}>
                    <div 
                        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
                        onClick={() => setIsModulesExpanded(!isModulesExpanded)}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <h3 style={{ margin: 0, fontSize: '15px', fontWeight: '600' }}>Modules ({modules.length})</h3>
                            <svg style={{ transform: isModulesExpanded ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s', color: '#64748b' }} fill="none" stroke="currentColor" viewBox="0 0 24 24" width="16"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                        </div>
                        <button onClick={(e) => { e.stopPropagation(); setShowModuleForm(!showModuleForm); setIsModulesExpanded(true); }} style={{ background: '#099268', color: 'white', padding: '6px 12px', borderRadius: '6px', border: 'none', cursor: 'pointer', fontSize: '12px', fontWeight: '600' }}>
                            {showModuleForm ? 'Cancel' : '+ New Module'}
                        </button>
                    </div>
                    {isModulesExpanded && (
                        <>
                            {showModuleForm && (
                                <form onSubmit={handleCreateModule} style={{ marginTop: '16px', display: 'flex', gap: '8px' }}>
                                    <input 
                                        required 
                                        value={newModuleName} 
                                        onChange={e => setNewModuleName(e.target.value)} 
                                        placeholder="e.g. Sales" 
                                        style={{ flex: 1, padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#ffffff', color: '#1e293b', outline: 'none', fontSize: '13px' }} 
                                    />
                                    <button type="submit" style={{ background: '#099268', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', padding: '0 16px', fontWeight: '600', fontSize: '13px' }}>Add</button>
                                </form>
                            )}
                            
                            <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '150px', overflowY: 'auto', paddingRight: '4px' }}>
                                {modules.map(m => (
                                    <div key={m.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px', color: '#475569', padding: '6px 8px', background: '#f8fafc', borderRadius: '6px' }}>
                                        <span>{m.name}</span>
                                        {!m.is_system && (
                                            <button onClick={() => handleDeleteModule(m.id, m.name)} style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer' }} title="Delete Custom Module">
                                                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="14"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                            </button>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </>
                    )}
                </div>

                {/* DocType List & Creation */}
                <div style={{ flex: isDocTypesExpanded ? 1 : 'none', background: '#ffffff', borderRadius: '12px', overflow: 'hidden', display: 'flex', flexDirection: 'column', border: '1px solid #e9ecf2', boxShadow: '0 4px 6px rgba(0,0,0,0.02)', transition: 'flex 0.2s' }}>
                    <div 
                        style={{ padding: '20px', borderBottom: isDocTypesExpanded ? '1px solid #e9ecf2' : 'none', background: '#fafbfc', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
                        onClick={() => setIsDocTypesExpanded(!isDocTypesExpanded)}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '600' }}>DocTypes</h3>
                            <svg style={{ transform: isDocTypesExpanded ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s', color: '#64748b' }} fill="none" stroke="currentColor" viewBox="0 0 24 24" width="16"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                        </div>
                        <button onClick={(e) => { e.stopPropagation(); setShowDocTypeForm(!showDocTypeForm); setIsDocTypesExpanded(true); }} style={{ background: '#099268', color: 'white', padding: '6px 12px', borderRadius: '6px', border: 'none', cursor: 'pointer', fontSize: '12px', fontWeight: '600' }}>
                            {showDocTypeForm ? 'Cancel' : '+ Add DocType'}
                        </button>
                    </div>
                    
                    {isDocTypesExpanded && (
                        <>
                            {showDocTypeForm && (
                                <form onSubmit={handleCreateDocType} style={{ padding: '16px', background: '#f8fafc', borderBottom: '1px solid #e9ecf2', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                    <input 
                                        required 
                                        value={newDocType.name} 
                                        onChange={e => setNewDocType({...newDocType, name: e.target.value})} 
                                        placeholder="DocType Name (e.g. Lead)" 
                                        style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#ffffff', color: '#1e293b', outline: 'none', fontSize: '13px' }} 
                                    />
                                    <select 
                                        required 
                                        value={newDocType.module_id} 
                                        onChange={e => setNewDocType({...newDocType, module_id: e.target.value})} 
                                        style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#ffffff', color: '#1e293b', outline: 'none', fontSize: '13px' }}
                                    >
                                        <option value="">-- Select Module --</option>
                                        {modules.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                                    </select>
                                    <button type="submit" style={{ background: '#099268', color: 'white', padding: '8px', border: 'none', borderRadius: '6px', cursor: 'pointer', marginTop: '4px', fontWeight: '600', fontSize: '13px' }}>Create DocType</button>
                                </form>
                            )}

                            <div style={{ overflowY: 'auto', flex: 1 }}>
                                {loading ? (
                                    <div style={{ padding: '24px', color: '#64748b', textAlign: 'center' }}>Loading DocTypes...</div>
                                ) : doctypes.length === 0 ? (
                                    <div style={{ padding: '24px', color: '#64748b', textAlign: 'center' }}>No DocTypes found.</div>
                                ) : (
                                    <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                                        {doctypes.map(dt => {
                                            const mod = modules.find(m => m.id === dt.module_id);
                                            return (
                                                <li 
                                                    key={dt.id}
                                                    onClick={() => setSelectedDocType(dt)}
                                                    style={{ 
                                                        padding: '16px 20px', 
                                                        cursor: 'pointer', 
                                                        borderBottom: '1px solid #f1f5f9',
                                                        background: selectedDocType?.id === dt.id ? '#f0fdf4' : 'transparent',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: '14px',
                                                        transition: 'background 0.2s'
                                                    }}
                                                >
                                                    <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: selectedDocType?.id === dt.id ? '#099268' : '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background 0.2s' }}>
                                                        <span style={{ color: selectedDocType?.id === dt.id ? 'white' : '#64748b', fontWeight: 'bold', fontSize: '16px' }}>{dt.name.charAt(0)}</span>
                                                    </div>
                                                    <div style={{ flex: 1 }}>
                                                        <div style={{ fontWeight: '600', color: selectedDocType?.id === dt.id ? '#099268' : '#1e293b', fontSize: '14px' }}>{dt.name}</div>
                                                        <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>Module: {mod ? mod.name : 'Unknown'}</div>
                                                    </div>
                                                    {!dt.is_system && (
                                                        <button 
                                                            onClick={(e) => { e.stopPropagation(); handleDeleteDocType(dt.id, dt.name); }}
                                                            style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '4px' }}
                                                            title="Delete Custom DocType"
                                                        >
                                                            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="16"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                                        </button>
                                                    )}
                                                </li>
                                            );
                                        })}
                                    </ul>
                                )}
                            </div>
                        </>
                    )}
                </div>
            </div>

            {/* RIGHT PANE: Field Builder */}
            <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
                {selectedDocType ? (
                    <DocFieldsBuilder doctype={selectedDocType} />
                ) : (
                    <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b', background: '#ffffff', borderRadius: '12px', border: '1px dashed #cbd5e1' }}>
                        <div style={{ textAlign: 'center', maxWidth: '300px' }}>
                            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="48" style={{ marginBottom: '16px', opacity: 0.5, color: '#94a3b8' }}><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" /></svg>
                            <p style={{ fontSize: '16px', fontWeight: '600', color: '#475569', marginBottom: '8px', fontFamily: "'Sora', sans-serif" }}>Select a DocType</p>
                            <p style={{ fontSize: '14px', lineHeight: '1.5' }}>Choose a DocType from the left panel to start configuring its dynamic fields.</p>
                        </div>
                    </div>
                )}
            </div>

        </div>
    );
};

export default AdminSettings;
