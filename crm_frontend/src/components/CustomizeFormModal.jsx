import { useState, useEffect } from "react";
import { API_BASE_URL } from "../config";


export default function CustomizeFormModal({ isOpen, onClose, doctype, onSave }) {
  const [fields, setFields] = useState([]);
  const [newField, setNewField] = useState({ section: "Main Information", label: "", fieldname: "", fieldtype: "Data", options: "", idx: 0 });

  useEffect(() => {
    if (isOpen) fetchFields();
  }, [isOpen]);

  const fetchFields = async () => {
    const res = await fetch(`${API_BASE_URL}/api/custom-fields/${doctype}`);
    if (res.ok) setFields(await res.json());
  };

  const handleAddField = async () => {
    if(!newField.label || !newField.section) return alert("Label and Section required");
    // Generate snake case fieldname
    const fieldname = newField.label.toLowerCase().replace(/ /g, '_');
    
    const payload = { ...newField, fieldname, doctype, idx: fields.length };
    
    const token = localStorage.getItem('access_token');
    await fetch(`${API_BASE_URL}/api/custom-fields`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
      body: JSON.stringify(payload)
    });
    
    setNewField({ ...newField, label: "", options: "" });
    fetchFields();
    onSave(); // Refresh parent
  };

  const handleDelete = async (id) => {
    const token = localStorage.getItem('access_token');
    await fetch(`${API_BASE_URL}/api/custom-fields/${id}`, { method: "DELETE", headers: { "Authorization": `Bearer ${token}` } });
    fetchFields();
    onSave();
  };

  if (!isOpen) return null;

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000 }}>
      <div style={{ background: '#fff', width: '700px', borderRadius: '12px', padding: '24px', maxHeight: '90vh', overflowY: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
          <h2>Customize Form: {doctype}</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer' }}>×</button>
        </div>

        <div style={{ background: '#f8f9fa', padding: '16px', borderRadius: '8px', marginBottom: '24px' }}>
          <h4>Add New Field</h4>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginTop: '12px' }}>
            <input type="text" placeholder="Section Name (e.g. Additional Info)" value={newField.section} onChange={e => setNewField({...newField, section: e.target.value})} style={{ padding: '8px', borderRadius: '6px', border: '1px solid #ddd' }} />
            <input type="text" placeholder="Field Label (e.g. Skype ID)" value={newField.label} onChange={e => setNewField({...newField, label: e.target.value})} style={{ padding: '8px', borderRadius: '6px', border: '1px solid #ddd' }} />
            <select value={newField.fieldtype} onChange={e => setNewField({...newField, fieldtype: e.target.value})} style={{ padding: '8px', borderRadius: '6px', border: '1px solid #ddd' }}>
              <option value="Data">Text (Data)</option>
              <option value="Select">Dropdown (Select)</option>
              <option value="Date">Date</option>
              <option value="Check">Checkbox</option>
            </select>
            {newField.fieldtype === 'Select' && (
              <input type="text" placeholder="Options (comma separated)" value={newField.options} onChange={e => setNewField({...newField, options: e.target.value})} style={{ padding: '8px', borderRadius: '6px', border: '1px solid #ddd' }} />
            )}
          </div>
          <button onClick={handleAddField} style={{ marginTop: '12px', background: '#111827', color: 'white', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer' }}>Add Field</button>
        </div>

        <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
          <thead><tr style={{ borderBottom: '2px solid #eee' }}><th>Section</th><th>Label</th><th>Type</th><th>Action</th></tr></thead>
          <tbody>
            {fields.map(f => (
              <tr key={f.id} style={{ borderBottom: '1px solid #eee' }}>
                <td style={{ padding: '8px 0' }}>{f.section}</td>
                <td>{f.label}</td>
                <td>{f.fieldtype}</td>
                <td><button onClick={() => handleDelete(f.id)} style={{ color: 'red', background: 'none', border: 'none', cursor: 'pointer' }}>Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}