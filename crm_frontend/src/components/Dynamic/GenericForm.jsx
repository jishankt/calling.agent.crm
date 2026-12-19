import React, { useState, useEffect } from 'react';
import { API_BASE_URL } from '../../config';
import { useDocTypePermissions } from '../../hooks/usePermissions';
import DynamicTableField from '../common/DynamicTableField';

const SYSTEM_AUDIT_FIELDS = new Set([
    'id', 'created_at', 'updated_at', 'created_by', 'updated_by', 'company_id'
]);

const modalCss = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600;700&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  .modal-container {
    background: #f4f5fa;
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    font-family: 'DM Sans', sans-serif;
    position: relative;
  }

  .modal-header {
    height: 58px;
    padding: 0 40px;
    border-bottom: 1px solid #e2e8f0;
    background: #ffffff;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
    z-index: 10;
  }

  .modal-header h2 {
    font-family: 'Sora', sans-serif;
    font-size: 18px;
    color: #0f172a;
  }

  .modal-body-wrapper {
    display: flex;
    flex: 1;
    overflow: hidden;
    background: #f4f5fa;
  }

  .modal-content-area {
    flex: 1;
    overflow-y: auto;
    padding: 24px 32px;
    background: #f4f5fa;
  }

  .form-section-card {
    background: #ffffff;
    border: 1px solid #e9ecf2;
    border-radius: 16px;
    padding: 28px;
    margin-bottom: 24px;
    box-shadow: 0 10px 25px rgba(15, 14, 30, 0.02);
  }

  .section-title-wrapper {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 24px;
    padding-bottom: 16px;
    border-bottom: 1px solid #f1f5f9;
  }

  .section-title-wrapper h3 {
    font-family: 'Sora', sans-serif;
    font-size: 16px;
    color: #1e293b;
  }

  .four-col-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 18px 24px;
  }

  .form-group {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .form-group label {
    font-size: 11px;
    font-weight: 700;
    color: #475569;
    text-transform: uppercase;
    letter-spacing: 0.8px;
    display: flex;
    align-items: center;
    gap: 4px;
  }

  .required-star {
    color: #ef4444;
    font-size: 14px;
    font-weight: 700;
  }

  .form-group input,
  .form-group select,
  .form-group textarea {
    height: 44px;
    padding: 0 16px;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    font-size: 14px;
    font-family: 'DM Sans', sans-serif;
    color: #1e293b;
    background: #ffffff;
    transition: all 0.2s ease;
    outline: none;
    width: 100%;
  }

  .form-group textarea {
    height: auto;
    padding: 12px 16px;
  }

  .form-group input:focus,
  .form-group select:focus,
  .form-group textarea:focus {
    border-color: #099268;
    box-shadow: 0 0 0 3px rgba(9, 146, 104, 0.15);
  }

  .modal-footer {
    height: 76px;
    padding: 0 40px;
    border-top: 1px solid #e2e8f0;
    background: #ffffff;
    display: flex;
    align-items: center;
    justify-content: flex-end;
    flex-shrink: 0;
    z-index: 10;
    gap: 12px;
  }

  .btn {
    height: 44px;
    padding: 0 24px;
    border-radius: 8px;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    font-family: 'DM Sans', sans-serif;
    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    border: none;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    outline: none;
  }

  .btn-secondary {
    background: #ffffff;
    border: 1px solid #cbd5e1;
    color: #475569;
  }

  .btn-secondary:hover {
    background: #f8fafc;
    border-color: #94a3b8;
    color: #0f172a;
  }

  .btn-primary {
    background: #099268;
    color: #ffffff;
    font-family: 'Sora', sans-serif;
    box-shadow: 0 4px 12px rgba(9, 146, 104, 0.2);
  }

  .btn-primary:hover {
    background: #087f5b;
    box-shadow: 0 6px 16px rgba(9, 146, 104, 0.3);
    transform: translateY(-1px);
  }

  .form-group:has(input[type="checkbox"]) {
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: flex-start;
    padding-top: 24px; /* Align with other inputs visually */
  }

  .form-group input[type="checkbox"] {
    width: 20px;
    height: 20px;
    accent-color: #099268;
    cursor: pointer;
    margin: 0;
    padding: 0;
  }
`;

/**
 * GenericForm automatically renders a form based on the fields defined in the database
 * for a specific DocType. It fetches the fields via API and maps them to standard inputs.
 */
const GenericForm = ({ doctype, docId, initialData = {}, onSubmit, onCancel }) => {
    const { canCreate, canWrite, isAdmin } = useDocTypePermissions(doctype);
    const isEdit = docId && docId !== 'new';
    const canSave = isAdmin || (isEdit ? canWrite : canCreate);
    const isWriteDenied = isEdit && !isAdmin && !canWrite;

    const [fields, setFields] = useState([]);
    const [formData, setFormData] = useState(initialData);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        // Fetch the DocFields for this doctype from the backend API
        fetch(`${API_BASE_URL}/docfields/by_doctype_name/${doctype}`)
            .then(res => {
                if (!res.ok) throw new Error("Failed to fetch fields from backend. Ensure DocType and fields exist.");
                return res.json();
            })
            .then(async (data) => {
                // If docId is provided, fetch the existing document
                let docData = {};
                if (docId && docId !== 'new') {
                    try {
                        const token = localStorage.getItem('access_token') || localStorage.getItem('token');
                        const docRes = await fetch(`${API_BASE_URL}/generic_docs/${doctype}/${docId}`, {
                            headers: token ? { Authorization: `Bearer ${token}` } : {}
                        });
                        if (docRes.ok) {
                            const doc = await docRes.json();
                            docData = doc.data || {};
                        }
                    } catch (e) {
                        console.error("Failed to load existing document", e);
                    }
                }

                // Initialize form data with default values or existing data
                const initial = { ...initialData, ...docData };
                data.forEach(field => {
                    if (initial[field.fieldname] === undefined) {
                        initial[field.fieldname] = field.fieldtype === 'Table' ? [] : (field.default_value || '');
                    }
                });
                setFormData(initial);
                setFields(data);
                setLoading(false);
            })
            .catch(err => {
                setError(err.message);
                setLoading(false);
            });
    }, [doctype]);

    const handleChange = (e, field) => {
        const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
        setFormData(prev => ({ ...prev, [field.fieldname]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        try {
            const isEdit = docId && docId !== 'new';
            const url = isEdit 
                ? `${API_BASE_URL}/generic_docs/${doctype}/${docId}`
                : `${API_BASE_URL}/generic_docs/${doctype}`;
                
            const token = localStorage.getItem('access_token') || localStorage.getItem('token');
            const response = await fetch(url, {
                method: isEdit ? 'PUT' : 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...(token ? { Authorization: `Bearer ${token}` } : {})
                },
                body: JSON.stringify({
                    doctype: doctype,
                    data: formData
                })
            });

            if (!response.ok) throw new Error("Failed to save document.");
            
            const savedDoc = await response.json();
            
            if (onSubmit) onSubmit(savedDoc);
        } catch (err) {
            console.error(err);
            alert(`Error saving ${doctype}: ` + err.message);
        }
    };

    if (loading) return <div style={{ padding: '2rem', color: '#64748b' }}>Loading form fields for {doctype}...</div>;
    if (error) return <div style={{ padding: '2rem', color: '#ef4444' }}>Error: {error}</div>;
    if (fields.length === 0) return <div style={{ padding: '2rem', color: '#64748b' }}>No fields configured in database for {doctype}.</div>;

    return (
        <>
            <style>{modalCss}</style>
            <div className="modal-container">
                <div className="modal-header">
                    <h2>{docId && docId !== 'new' ? 'Edit' : 'New'} {doctype}</h2>
                </div>
                
                <form id="generic-form" onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
                    <div className="modal-body-wrapper">
                        <div className="modal-content-area">
                            <div className="form-section-card">
                                <div className="section-title-wrapper">
                                    <h3>Basic Information</h3>
                                </div>
                                <div className="four-col-grid">
                                    {fields.map(field => {
                                        if (field.hidden || SYSTEM_AUDIT_FIELDS.has(String(field.fieldname || '').toLowerCase())) return null;

                                        if (field.fieldtype === 'Table') {
                                            return (
                                                <DynamicTableField
                                                    key={field.id || field.fieldname}
                                                    field={field}
                                                    value={formData[field.fieldname] || []}
                                                    onChange={(nextRows) => setFormData(prev => ({ ...prev, [field.fieldname]: nextRows }))}
                                                    disabled={field.read_only || isWriteDenied}
                                                />
                                            );
                                        }
                                        
                                        return (
                                            <div key={field.id} className="form-group">
                                                <label>
                                                    {field.label} {field.reqd && <span className="required-star">*</span>}
                                                </label>
                                                
                                                {field.fieldtype === 'Select' ? (
                                                    <select 
                                                        value={formData[field.fieldname] || ''} 
                                                        onChange={(e) => handleChange(e, field)}
                                                        required={field.reqd}
                                                        disabled={field.read_only}
                                                    >
                                                        <option value="">Select...</option>
                                                        {field.options && field.options.split('\n').map((opt, i) => (
                                                            <option key={i} value={opt.trim()}>{opt.trim()}</option>
                                                        ))}
                                                    </select>
                                                ) : field.fieldtype === 'Checkbox' ? (
                                                    <input 
                                                        type="checkbox"
                                                        checked={!!formData[field.fieldname]}
                                                        onChange={(e) => handleChange(e, field)}
                                                        disabled={field.read_only}
                                                    />
                                                ) : field.fieldtype === 'Text' ? (
                                                    <textarea 
                                                        value={formData[field.fieldname] || ''} 
                                                        onChange={(e) => handleChange(e, field)}
                                                        required={field.reqd}
                                                        disabled={field.read_only || isWriteDenied}
                                                        rows={3}
                                                    />
                                                ) : (
                                                    <input 
                                                        type={field.fieldtype === 'Date' ? 'date' : field.fieldtype === 'Int' ? 'number' : 'text'}
                                                        value={formData[field.fieldname] || ''} 
                                                        onChange={(e) => handleChange(e, field)}
                                                        required={field.reqd}
                                                        disabled={field.read_only || isWriteDenied}
                                                    />
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div className="modal-footer">
                        {onCancel && (
                            <button 
                                type="button" 
                                className="btn btn-secondary"
                                onClick={onCancel}
                            >
                                Cancel
                            </button>
                        )}
                        {canSave && (
                            <button 
                                type="submit" 
                                className="btn btn-primary"
                            >
                                Save {doctype}
                            </button>
                        )}
                    </div>
                </form>
            </div>
        </>
    );
};

export default GenericForm;



