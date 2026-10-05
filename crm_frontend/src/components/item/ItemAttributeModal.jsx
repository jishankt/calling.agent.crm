import { getDoctypeAlias } from "../../utils/doctypeAliases";
import { useState, useEffect } from "react";
import { useNavigate } from 'react-router-dom';
import { 
  Tag, X, Save, AlertCircle, CheckCircle2, 
  Trash2, Plus, ChevronUp, ChevronDown, List
} from "lucide-react";
import { API_BASE_URL } from "../../config";

const INITIAL_FORM = {
  attribute_name: "",
  description: "",
  is_numeric: false,
  is_active: true,
  values: [] // Stores the table rows
};

// CollapsibleSection component (exact copy from ItemGroup)
function CollapsibleSection({ number, title, badge, children, defaultExpanded = true }) {
  const [expanded, setExpanded] = useState(defaultExpanded);

  return (
    <div className="itemgroup-card">
      <div className="itemgroup-card-header" onClick={() => setExpanded(!expanded)}>
        <div className="itemgroup-card-header-left">
          <div className="itemgroup-card-number">{number}</div>
          <div className="itemgroup-card-title">{title}</div>
          {badge && <span className="itemgroup-card-badge">{badge}</span>}
        </div>
        {expanded ? <ChevronUp size={18} color="#64748b" /> : <ChevronDown size={18} color="#64748b" />}
      </div>
      <div className={`itemgroup-card-body ${expanded ? '' : 'collapsed'}`}>
        {children}
      </div>
    </div>
  );
}

export default function ItemAttributeModal({ isOpen, onClose, onSuccess, initialData, isEditing }) {
  const navigate = useNavigate();
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const token = localStorage.getItem('access_token') || localStorage.getItem('token');

  useEffect(() => {
    if (isOpen) {
      if (initialData && isEditing) {
        setFormData({
          attribute_name: initialData.attribute_name || "",
          description: initialData.description || "",
          is_numeric: initialData.is_numeric || false,
          is_active: initialData.is_active !== false,
          values: (initialData.values || []).map(v => typeof v === 'string' ? { value: v, abbreviation: '' } : v)
        });
      } else {
        setFormData(INITIAL_FORM);
      }
      setError("");
      setSuccess("");
    }
  }, [isOpen, initialData, isEditing]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    if (!formData.attribute_name.trim()) {
      setError("Attribute Name is required");
      setLoading(false);
      return;
    }

    try {
      const url = isEditing
        ? `${API_BASE_URL}/item-attributes/${initialData.id}`
        : `${API_BASE_URL}/item-attributes/`;
      const method = isEditing ? "PUT" : "POST";

      const requestData = {
        ...formData
      };

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(requestData)
      });

      if (response.ok) {
        const result = await response.json();
        setSuccess(isEditing ? "Attribute updated successfully!" : "Attribute created successfully!");
        setTimeout(() => {
          onSuccess && onSuccess(result);
          onClose();
        }, 1500);
      } else {
        const errData = await response.json();
        let errMsg = "Failed to save attribute";
        if (errData.detail) {
          if (Array.isArray(errData.detail)) {
            errMsg = errData.detail.map(d => `${d.loc ? d.loc.join('.') : 'Field'}: ${d.msg}`).join(', ');
          } else if (typeof errData.detail === 'string') {
            errMsg = errData.detail;
          } else {
            errMsg = JSON.stringify(errData.detail);
          }
        }
        setError(errMsg);
      }
    } catch (err) {
      console.error("Error:", err);
      setError("Error connecting to server");
    } finally {
      setLoading(false);
    }
  };

  const addTableRow = () => {
    setFormData(prev => ({
      ...prev,
      values: [...prev.values, { value: '', abbreviation: '' }]
    }));
  };

  const updateTableRow = (index, field, value) => {
    const updatedValues = [...formData.values];
    updatedValues[index][field] = value;
    setFormData(prev => ({ ...prev, values: updatedValues }));
  };

  const removeTableRow = (index) => {
    const updatedValues = formData.values.filter((_, i) => i !== index);
    setFormData(prev => ({ ...prev, values: updatedValues }));
  };

  if (!isOpen) return null;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600;700&display=swap');

        .itemgroup-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(15, 14, 30, 0.55);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 9999;
          backdrop-filter: blur(5px);
        }

        .itemgroup-modal {
          background: #f4f5fa;
          width: 100%;
          height: 100%;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          font-family: 'DM Sans', sans-serif;
          animation: itemgroupSlide 0.22s cubic-bezier(0.16, 1, 0.3, 1);
        }

        @keyframes itemgroupSlide {
          from { opacity: 0; transform: translateY(14px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .itemgroup-header {
          height: 68px;
          padding: 0 32px;
          border-bottom: 1px solid #e2e8f0;
          background: #fff;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-shrink: 0;
          z-index: 100;
        }

        .itemgroup-header-left {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .itemgroup-header-icon {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          background: linear-gradient(135deg, #10b981, #059669);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .itemgroup-header-icon svg {
          width: 18px;
          height: 18px;
          stroke: #fff;
          stroke-width: 2;
        }

        .itemgroup-title {
          font-family: 'Sora', sans-serif;
          font-size: 18px;
          font-weight: 600;
          color: #1c1b2e;
          margin: 0;
        }

        .itemgroup-subtitle {
          font-size: 12px;
          color: #9b98b8;
          margin-left: 8px;
          font-weight: 400;
        }

        .itemgroup-not-saved {
          font-family: 'DM Sans', sans-serif;
          font-size: 11px;
          font-weight: 600;
          color: #b45309;
          background: #ffedd5;
          padding: 2px 10px;
          border-radius: 20px;
          letter-spacing: 0.3px;
          margin-left: 10px;
        }

        .itemgroup-close {
          width: 34px;
          height: 34px;
          border-radius: 8px;
          background: #f5f4fb;
          border: 1px solid #e4e2f0;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          font-size: 20px;
          color: #7a788e;
          transition: all 0.15s;
        }

        .itemgroup-close:hover {
          background: #edeaf8;
          color: #1c1b2e;
          border-color: #c0bde0;
        }

        .itemgroup-body {
          flex: 1;
          overflow-y: auto;
          padding: 28px 32px;
          background: #f4f5fa;
        }

        .itemgroup-body::-webkit-scrollbar {
          width: 6px;
        }
        .itemgroup-body::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 10px;
        }

        .itemgroup-card {
          background: #fff;
          border: 1px solid #e9ecf2;
          border-radius: 16px;
          overflow: visible !important;
          margin-bottom: 24px;
          box-shadow: 0 10px 25px rgba(15, 14, 30, 0.02);
          position: relative;
        }

        .itemgroup-card-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 18px 24px;
          border-bottom: 2px solid #f1f5f9;
          background: #fefefe;
          cursor: pointer;
          user-select: none;
        }

        .itemgroup-card-header-left {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .itemgroup-card-number {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: #10b981;
          color: #fff;
          font-family: 'Sora', sans-serif;
          font-size: 13px;
          font-weight: 700;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .itemgroup-card-title {
          font-family: 'Sora', sans-serif;
          font-size: 14px;
          font-weight: 600;
          color: #0f172a;
        }

        .itemgroup-card-badge {
          font-size: 11px;
          color: #10b981;
          background: #ecfdf5;
          padding: 4px 10px;
          border-radius: 20px;
          font-weight: 600;
        }

        .itemgroup-card-body {
          padding: 24px;
          overflow: visible !important;
          transition: all 0.3s ease;
        }

        .itemgroup-card-body.collapsed {
          display: none;
        }

        .itemgroup-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 24px;
          overflow: visible;
        }

        .itemgroup-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
          overflow: visible;
          position: relative;
        }

        .itemgroup-label {
          font-size: 12px;
          font-weight: 700;
          color: #475569;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .itemgroup-label-required::after {
          content: ' *';
          color: #ef4444;
        }

        .itemgroup-input {
          height: 46px;
          padding: 0 18px;
          border: 1.5px solid #e2e8f0;
          border-radius: 12px;
          font-size: 15px;
          font-family: 'DM Sans', sans-serif;
          color: #1e293b;
          background: #fff;
          outline: none;
          transition: all 0.2s;
          width: 100%;
        }

        .itemgroup-input:focus {
          border-color: #10b981;
          box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.1);
        }

        .itemgroup-textarea {
          height: auto;
          padding: 12px 18px;
          resize: vertical;
          min-height: 80px;
        }

        .itemgroup-checkbox {
          display: flex;
          align-items: center;
          gap: 12px;
          cursor: pointer;
          background: #faf9fd;
          padding: 12px 16px;
          border-radius: 10px;
          border: 1.5px solid #e2e8f0;
          transition: all 0.15s;
          height: 46px;
          box-sizing: border-box;
        }

        .itemgroup-checkbox:hover {
          background: #f5f4fb;
          border-color: #c0bde0;
        }

        .itemgroup-checkbox input {
          width: 18px;
          height: 18px;
          accent-color: #10b981;
          cursor: pointer;
        }

        .itemgroup-checkbox span {
          font-size: 13px;
          font-weight: 500;
          color: #2d2a44;
        }

        .child-table-container {
          border: 1.5px solid #e2e8f0;
          border-radius: 12px;
          overflow: visible !important;
        }

        .child-table {
          width: 100%;
          border-collapse: collapse;
        }

        .child-table th {
          padding: 12px 16px;
          background: #f8fafc;
          text-align: left;
          font-size: 11px;
          font-weight: 700;
          color: #475569;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          border-bottom: 1px solid #e2e8f0;
        }

        .child-table td {
          padding: 0 16px;
          font-size: 13px;
          color: #1c1b2e;
          border-bottom: 1px solid #f1f5f9;
          overflow: visible !important;
          position: relative;
        }

        .child-table tr:last-child td {
          border-bottom: none;
        }

        .child-table td.child-table-checkbox {
          width: 40px;
          padding: 12px 16px;
          text-align: center;
        }

        .child-table td.child-table-number {
          width: 40px;
          padding: 12px 16px;
          text-align: center;
          color: #9b98b8;
        }

        .child-table td.child-table-actions {
          width: 50px;
          padding: 12px 16px;
          text-align: center;
        }

        .child-table-input {
          width: 100%;
          height: 46px;
          padding: 0 16px;
          border: none;
          outline: none;
          font-size: 13px;
          font-family: 'DM Sans', sans-serif;
          background: transparent;
        }
        .child-table-input:focus {
          background: #f0fdf4;
          box-shadow: inset 0 0 0 2px #10b981;
        }
        .child-table-input::placeholder {
          color: #94a3b8;
        }

        .child-btn {
          padding: 4px 8px;
          border-radius: 6px;
          border: none;
          background: transparent;
          cursor: pointer;
          transition: all 0.15s;
          color: #94a3b8;
        }

        .child-btn:hover {
          background: #f1f5f9;
          color: #10b981;
        }

        .child-btn-delete:hover {
          background: #fef2f2;
          color: #e11d48;
        }

        .child-table-empty {
          padding: 60px 20px;
          text-align: center;
          color: #94a3b8;
        }

        .child-empty-icon-wrapper {
          display: flex;
          justify-content: center;
          margin-bottom: 12px;
        }

        .child-empty-icon {
          width: 48px;
          height: 48px;
          border: 2px solid #e2e8f0;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #94a3b8;
        }

        .add-row-btn {
          margin-top: 16px;
          padding: 10px 18px;
          background: #ffffff;
          border: 1.5px dashed #10b981;
          border-radius: 10px;
          font-size: 13px;
          font-weight: 600;
          color: #10b981;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          transition: all 0.2s ease;
        }

        .add-row-btn:hover {
          background: #ecfdf5;
          border-color: #059669;
          color: #059669;
          transform: translateY(-1px);
        }

        .itemgroup-footer {
          padding: 18px 32px;
          border-top: 1px solid #e2e8f0;
          background: #fff;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          flex-shrink: 0;
        }

        .itemgroup-footer-hint {
          font-size: 14px;
          color: #64748b;
          font-weight: 500;
        }

        .itemgroup-footer-hint span {
          color: #ef4444;
        }

        .itemgroup-footer-actions {
          display: flex;
          gap: 14px;
        }

        .itemgroup-btn {
          height: 46px;
          padding: 0 32px;
          border-radius: 12px;
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          transition: all 0.2s;
          font-family: 'DM Sans', sans-serif;
          border: none;
        }

        .itemgroup-btn-secondary {
          background: #fff;
          border: 1.5px solid #e2e8f0;
          color: #475569;
        }

        .itemgroup-btn-secondary:hover {
          background: #f8fafc;
          border-color: #94a3b8;
        }

        .itemgroup-btn-primary {
          background: linear-gradient(135deg, #10b981, #059669);
          color: #fff;
          font-family: 'Sora', sans-serif;
          box-shadow: 0 4px 12px rgba(16, 185, 129, 0.25);
        }

        .itemgroup-btn-primary:hover:not(:disabled) {
          background: #059669;
          transform: translateY(-1px);
        }

        .itemgroup-btn-primary:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .itemgroup-spinner {
          width: 18px;
          height: 18px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.6s linear infinite;
        }

        .error-banner {
          background: #fef2f2;
          color: #991b1b;
          padding: 14px 18px;
          border-radius: 12px;
          border-left: 4px solid #ef4444;
          margin-bottom: 24px;
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .success-banner {
          background: #ecfdf5;
          color: #065f46;
          padding: 14px 18px;
          border-radius: 12px;
          border-left: 4px solid #10b981;
          margin-bottom: 24px;
          display: flex;
          align-items: center;
          gap: 12px;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        @media (max-width: 1024px) {
          .itemgroup-grid {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 768px) {
          .itemgroup-header {
            padding: 0 20px;
          }
          .itemgroup-body {
            padding: 20px;
          }
          .itemgroup-footer {
            padding: 16px 20px;
            flex-direction: column-reverse;
          }
          .itemgroup-footer-actions {
            width: 100%;
          }
          .itemgroup-btn {
            flex: 1;
            justify-content: center;
          }
          .itemgroup-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <div className="itemgroup-overlay" onClick={onClose}>
        <div className="itemgroup-modal" onClick={e => e.stopPropagation()}>
          <div className="itemgroup-header">
            <div className="itemgroup-header-left">
              <div className="itemgroup-header-icon">
                <Tag size={18} />
              </div>
              <h2 className="itemgroup-title">
                {isEditing ? `Edit ${getDoctypeAlias('Item Attribute')}` : "New Item Attribute"}
                <span className="itemgroup-subtitle">— {isEditing ? "Modify existing attribute" : "Create new attribute"}</span>
                <span className="itemgroup-not-saved">Not Saved</span>
              </h2>
            </div>
            <button className="itemgroup-close" onClick={onClose}>—</button>
          </div>

          <div className="itemgroup-body">
            {error && (
              <div className="error-banner">
                <AlertCircle size={18} />
                <div style={{ fontSize: '13px', flex: 1 }}>{error}</div>
                <button onClick={() => setError('')} style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', fontSize: '18px' }}>—</button>
              </div>
            )}
            {success && (
              <div className="success-banner">
                <CheckCircle2 size={18} />
                <div style={{ flex: 1 }}>{success}</div>
                <button onClick={() => setSuccess('')} style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', fontSize: '18px' }}>—</button>
              </div>
            )}

            {/* Section 1: General Settings */}
            <CollapsibleSection number="1" title="Attribute Details" defaultExpanded={true}>
              <div className="itemgroup-grid">
                <div className="itemgroup-group">
                  <label className="itemgroup-label itemgroup-label-required">Attribute Name</label>
                  <input
                    type="text"
                    className="itemgroup-input"
                    required
                    value={formData.attribute_name}
                    onChange={e => handleChange("attribute_name", e.target.value)}
                    placeholder="e.g., Color, Size, Material"
                  />
                </div>

                <div className="itemgroup-group" style={{ display: 'flex', flexDirection: 'row', gap: '16px', alignItems: 'stretch' }}>
                  <label className="itemgroup-checkbox">
                    <input
                      type="checkbox"
                      checked={formData.is_numeric}
                      onChange={e => handleChange("is_numeric", e.target.checked)}
                    />
                    <span>Numeric Values</span>
                  </label>
                  
                  <label className="itemgroup-checkbox">
                    <input
                      type="checkbox"
                      checked={!formData.is_active}
                      onChange={e => handleChange("is_active", !e.target.checked)}
                    />
                    <span>Disabled</span>
                  </label>
                </div>
              </div>

              <div className="itemgroup-group" style={{ marginTop: '16px' }}>
                <label className="itemgroup-label">Description</label>
                <textarea
                  className="itemgroup-input itemgroup-textarea"
                  rows="3"
                  value={formData.description}
                  onChange={e => handleChange("description", e.target.value)}
                  placeholder="Brief description of this attribute..."
                />
              </div>
            </CollapsibleSection>

            {/* Section 2: Attribute Values Table */}
            <CollapsibleSection number="2" title="Item Attribute Values" defaultExpanded={true}>
              <div className="child-table-container">
                <table className="child-table">
                  <thead>
                    <tr>
                      <th className="child-table-checkbox">✕</th>
                      <th className="child-table-number">No.</th>
                      <th>Attribute Value <span style={{ color: '#ef4444' }}>*</span></th>
                      <th>Abbreviation <span style={{ color: '#ef4444' }}>*</span></th>
                      <th className="child-table-actions">✕</th>
                    </tr>
                  </thead>
                  <tbody>
                    {formData.values.length > 0 ? (
                      formData.values.map((row, index) => (
                        <tr key={index}>
                          <td className="child-table-checkbox">
                            <input type="checkbox" style={{ accentColor: '#10b981', width: '16px', height: '16px' }} />
                          </td>
                          <td className="child-table-number">{index + 1}</td>
                          <td>
                            <input
                              type="text"
                              className="child-table-input"
                              value={row.value}
                              onChange={e => updateTableRow(index, 'value', e.target.value)}
                              placeholder="Enter value"
                            />
                          </td>
                          <td>
                            <input
                              type="text"
                              className="child-table-input"
                              value={row.abbreviation}
                              onChange={e => updateTableRow(index, 'abbreviation', e.target.value)}
                              placeholder="Enter abbreviation"
                            />
                          </td>
                          <td className="child-table-actions">
                            <button
                              className="child-btn child-btn-delete"
                              onClick={() => removeTableRow(index)}
                            >
                              <Trash2 size={16} />
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="5">
                          <div className="child-table-empty">
                            <div className="child-empty-icon-wrapper">
                              <div className="child-empty-icon">
                                <List size={20} />
                              </div>
                            </div>
                            No Data
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <button className="add-row-btn" onClick={addTableRow}>
                <Plus size={14} /> Add Row
              </button>
            </CollapsibleSection>
          </div>

          <div className="itemgroup-footer">
            <div className="itemgroup-footer-hint">
              Fields marked <span>*</span> are required
            </div>
            <div className="itemgroup-footer-actions">
              <button type="button" className="itemgroup-btn itemgroup-btn-secondary" onClick={onClose}>
                Cancel
              </button>
              <button type="button" className="itemgroup-btn itemgroup-btn-primary" onClick={handleSubmit} disabled={loading}>
                {loading ? (
                  <>
                    <div className="itemgroup-spinner"></div>
                    Saving...
                  </>
                ) : (
                  <>
                    <Save size={16} />
                    {isEditing ? "Update Attribute" : "Create Attribute"}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}




