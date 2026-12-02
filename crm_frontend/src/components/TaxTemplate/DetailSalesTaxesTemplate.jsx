import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ChevronLeft, ChevronRight, ChevronDown, Menu, MoreVertical, Printer, Save, Plus, X, Trash2, Edit2, Check, AlertCircle } from 'lucide-react';
import { API_BASE_URL } from '../../config';
import RecordSidebar from '../common/RecordSidebar';
import '../../styles/clp-theme.css';
import ToggleSwitch from '../common/ToggleSwitch';
const DetailSalesTaxesTemplate = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [template, setTemplate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('Details');
  const [collapsed, setCollapsed] = useState({ main: false });
  const [assignedTo, setAssignedTo] = useState("");
  
  // Editable fields
  const [form, setForm] = useState({
    title: '',
    company: '',
    tax_category: '',
    is_default: false,
    disabled: false,
    is_inter_state: false
  });
  const [taxes, setTaxes] = useState([]);
  
  // For inline adding/editing tax rows
  const [editingTaxId, setEditingTaxId] = useState(null);
  const [newTaxRow, setNewTaxRow] = useState({ type: '', account_head: '', tax_rate: 0, amount: 0, total: 0 });

  useEffect(() => {
    fetchTemplate();
  }, [id]);

  const fetchTemplate = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('access_token');
      const response = await axios.get(`${API_BASE_URL}/sales-taxes-templates/${id}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      const data = response.data;
      setTemplate(data);
      setForm({
        title: data.title || '',
        company: data.company || '',
        tax_category: data.tax_category || '',
        is_default: data.is_default || false,
        disabled: data.disabled || false,
        is_inter_state: data.is_inter_state || false
      });
      setTaxes(data.taxes || []);
      setIsDirty(false);
    } catch (err) {
      console.error("Error fetching template:", err);
      setError(err.response?.data?.detail || "Failed to load template");
    } finally {
      setLoading(false);
    }
  };

  const handleFormChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
    setIsDirty(true);
  };

  const handleTaxChange = (index, field, value) => {
    const updated = [...taxes];
    updated[index][field] = value;
    setTaxes(updated);
    setIsDirty(true);
  };

  const addTaxRow = () => {
    if (newTaxRow.type && newTaxRow.account_head) {
      setTaxes([...taxes, { ...newTaxRow }]);
      setNewTaxRow({ type: '', account_head: '', tax_rate: 0, amount: 0, total: 0 });
      setIsDirty(true);
    } else {
      alert("Please fill Type and Account Head before adding.");
    }
  };

  const removeTaxRow = (index) => {
    if (window.confirm("Remove this tax row?")) {
      const updated = taxes.filter((_, i) => i !== index);
      setTaxes(updated);
      setIsDirty(true);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    try {
      const token = localStorage.getItem('access_token');
      const cleanedTaxes = taxes.map(({ id, ...rest }) => ({
        ...rest,
        tax_rate: parseFloat(rest.tax_rate) || 0,
        amount: parseFloat(rest.amount) || 0,
        total: parseFloat(rest.total) || 0
      }));

      const payload = {
        ...form,
        taxes: cleanedTaxes
      };
      const response = await axios.put(`${API_BASE_URL}/sales-taxes-templates/${id}`, payload, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTemplate(response.data);
      setIsDirty(false);
      alert("Template saved successfully!");
    } catch (err) {
      console.error("Save error:", err);
      setError(err.response?.data?.detail || "Failed to save template");
    } finally {
      setSaving(false);
    }
  };

  const toggleSection = (key) => {
    setCollapsed(prev => ({ ...prev, [key]: !prev[key] }));
  };

  // Time formatting helpers
  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    const d = new Date(dateStr);
    return d.toLocaleDateString();
  };
  const timeAgo = (dateStr) => {
    if (!dateStr) return '';
    const diff = new Date() - new Date(dateStr);
    const days = Math.floor(diff / (1000*60*60*24));
    if (days > 30) return `${Math.floor(days/30)} month${Math.floor(days/30)>1?'s':''} ago`;
    if (days > 0) return `${days} day${days>1?'s':''} ago`;
    const hours = Math.floor(diff/(1000*60*60));
    if (hours > 0) return `${hours} hour${hours>1?'s':''} ago`;
    const mins = Math.floor(diff/(1000*60));
    if (mins > 0) return `${mins} minute${mins>1?'s':''} ago`;
    return 'just now';
  };

  // Styles (matching LeadScreen)
  const styles = `
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
    :root {
      --primary-color: #099268;
      --primary-hover: #087f5b;
      --bg-main: #f8f9fc;
      --card-bg: rgba(255,255,255,0.9);
      --border-color: #e2e8f0;
      --text-main: #1e293b;
      --text-muted: #64748b;
      --shadow-sm: 0 1px 3px rgba(0,0,0,0.1);
      --shadow-md: 0 4px 6px -1px rgba(0,0,0,0.1);
      --radius-md: 12px;
      --radius-lg: 16px;
    }
    * { margin: 0; padding: 0; box-sizing: border-box; }
    Body { font-family: 'Inter', sans-serif; background: var(--bg-main); color: var(--text-main); }
    .lead-page { display: flex; flex-direction: column; height: 100vh; overflow: hidden; }
    .topbar { height: 72px; background: #fff; border-bottom: 1px solid var(--border-color); display: flex; align-items: center; justify-content: space-between; padding: 0 32px; flex-shrink: 0; }
    .topbar-left { display: flex; align-items: center; gap: 16px; }
    .menu-icon { background: #f1f5f9; border: none; cursor: pointer; width: 40px; height: 40px; border-radius: 10px; display: flex; align-items: center; justify-content: center; }
    .lead-title { font-size: 20px; font-weight: 700; color: var(--text-main); }
    .not-saved-badge { font-size: 12px; color: #d97706; background: #fffbeb; border: 1px solid #fef3c7; border-radius: 20px; padding: 4px 12px; font-weight: 600; }
    .topbar-right { display: flex; gap: 12px; align-items: center; }
    .tb-btn-icon { width: 40px; height: 40px; border: 1px solid var(--border-color); border-radius: 10px; background: white; display: flex; align-items: center; justify-content: center; cursor: pointer; color: var(--text-muted); }
    .tb-btn-icon:hover { border-color: var(--primary-color); color: var(--primary-color); }
    .save-btn { padding: 10px 28px; background: var(--primary-color); color: white; border: none; border-radius: 10px; font-size: 14px; font-weight: 700; cursor: pointer; transition: all 0.2s; box-shadow: 0 4px 12px rgba(67,97,238,0.2); }
    .save-btn:hover { background: var(--primary-hover); transform: translateY(-1px); }
    .body-wrap { display: flex; flex: 1; overflow: hidden; }
    .left-panel { width: 280px; background: white; border-right: 1px solid var(--border-color); display: flex; flex-direction: column; overflow-y: auto; }
    .avatar-box { padding: 32px 24px; display: flex; flex-direction: column; align-items: center; gap: 16px; border-bottom: 1px solid var(--border-color); }
    .avatar-circle { width: 100px; height: 100px; background: linear-gradient(135deg, #099268, #0a6b50); border-radius: 24px; display: flex; align-items: center; justify-content: center; font-size: 36px; font-weight: 700; color: white; box-shadow: 0 10px 25px rgba(9,146,104,0.2); }
    .meta-items { padding: 24px 0; flex: 1; }
    .meta-row { display: flex; align-items: center; justify-content: space-between; padding: 12px 24px; cursor: pointer; color: var(--text-main); font-size: 14px; font-weight: 500; }
    .meta-row:hover { background: #f8fafc; color: var(--primary-color); }
    .meta-row-left { display: flex; align-items: center; gap: 12px; }
    .meta-add { background: #f1f5f9; border: none; cursor: pointer; width: 28px; height: 28px; border-radius: 8px; display: flex; align-items: center; justify-content: center; color: var(--text-muted); }
    .meta-add:hover { background: var(--primary-color); color: white; }
    .meta-divider { height: 1px; background: #f1f3f5; margin: 10px 24px; }
    .meta-footer { padding: 24px; background: #f8fafc; border-top: 1px solid var(--border-color); }
    .follow-btn { width: 100%; padding: 10px; background: white; border: 1px solid var(--border-color); border-radius: 10px; font-size: 13px; font-weight: 700; cursor: pointer; text-align: center; }
    .right-area { flex: 1; overflow-y: auto; background: var(--bg-main); }
    .tabs-bar { background: rgba(255,255,255,0.8); backdrop-filter: blur(10px); border-bottom: 1px solid var(--border-color); padding: 0 32px; display: flex; gap: 8px; position: sticky; top: 0; z-index: 10; }
    .tab { padding: 16px 24px; font-size: 14px; font-weight: 600; color: var(--text-muted); cursor: pointer; background: none; border: none; border-bottom: 3px solid transparent; transition: all 0.2s; }
    .tab.active { color: var(--primary-color); border-bottom-color: var(--primary-color); }
    .form-content { padding: 32px; display: flex; flex-direction: column; gap: 24px; }
    .form-section-card { background: white; border: 1px solid #e2e8f0; border-radius: 12px; overflow: visible; box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04); }
    .section-header-row { padding: 14px 20px; display: flex; align-items: center; justify-content: space-between; cursor: pointer; background: #fcfdff; border-bottom: 1px solid #f1f5f9; border-radius: 12px 12px 0 0; }
    .section-header-left { display: flex; align-items: center; gap: 12px; }
    .clp-section-number-badge { display: inline-flex; align-items: center; justify-content: center; width: 28px; height: 28px; border-radius: 8px; background: #eff6ff; color: #2563eb; font-size: 12px; font-weight: 700; flex-shrink: 0; border: 1px solid #dbeafe; }
    .section-title { font-size: 14.5px; font-weight: 700; color: #0f172a; }
    .section-body { padding: 24px; }
    .two-column-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px 32px; }
    .form-group { display: flex; flex-direction: column; gap: 8px; }
    .field-label { font-size: 11px; font-weight: 700; color: #475569; text-transform: uppercase; letter-spacing: 0.8px; }
    .field-input, .field-select { height: 44px; padding: 0 16px; border: 1px solid #cbd5e1; border-radius: 8px; font-size: 14px; font-family: 'Inter', sans-serif; background: white; transition: all 0.2s; outline: none; width: 100%; }
    .field-input:focus, .field-select:focus { border-color: #099268; box-shadow: 0 0 0 3px rgba(9,146,104,0.15); }
    .checkbox-row { display: flex; align-items: center; gap: 10px; padding: 8px 0; cursor: pointer; font-size: 14px; }
    .checkbox-row input { width: 16px; height: 16px; accent-color: #099268; cursor: pointer; }
    .table-container { border: 1px solid var(--border-color); border-radius: 12px; overflow-x: auto; margin-top: 16px; }
    .tax-table { width: 100%; border-collapse: collapse; font-size: 13px; }
    .tax-table th { background: #f8fafc; padding: 12px 12px; text-align: left; font-weight: 600; color: #475569; border-bottom: 1px solid var(--border-color); }
    .tax-table td { padding: 10px 12px; border-bottom: 1px solid #f1f5f9; vertical-align: middle; }
    .tax-table input, .tax-table select { width: 100%; padding: 8px 10px; border: 1px solid #e2e8f0; border-radius: 8px; font-size: 13px; }
    .text-end { text-align: right; }
    .remove-btn { background: none; border: none; cursor: pointer; color: #94a3b8; font-size: 18px; padding: 0 6px; }
    .remove-btn:hover { color: #ef4444; }
    .add-row-btn { margin-top: 16px; background: white; border: 1.5px dashed #cbd5e1; border-radius: 40px; padding: 8px 20px; font-size: 13px; font-weight: 600; color: #475569; cursor: pointer; display: inline-flex; align-items: center; gap: 8px; }
    .add-row-btn:hover { border-color: #099268; background: #f0fdf4; color: #099268; }
    .error-banner { margin: 16px 32px; padding: 12px 20px; background: #fef2f2; color: #991b1b; border-radius: 12px; border-left: 4px solid #ef4444; display: flex; justify-content: space-between; align-items: center; }
    @media (max-width: 768px) { .left-panel { display: none; } .two-column-grid { grid-template-columns: 1fr; } .form-content { padding: 16px; } }
  `;

  if (loading) {
    return (
      <>
        <style>{styles}</style>
        <div className="lead-page"><div className="center" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}><div className="spinner" style={{ width: 40, height: 40, border: '3px solid #f1f5f9', borderTopColor: '#099268', borderRadius: '50%', animation: 'spin 1s linear infinite' }} /></div></div>
      </>
    );
  }

  if (error && !template) {
    return (
      <>
        <style>{styles}</style>
        <div className="lead-page">
          <div className="error-container" style={{ padding: 40, textAlign: 'center' }}>
            <p style={{ color: '#c5221f', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}><AlertCircle size={16} /> {error}</p>
            <button className="retry-btn" onClick={fetchTemplate} style={{ marginTop: 16, padding: '8px 16px', background: '#099268', color: 'white', border: 'none', borderRadius: 8 }}>Retry</button>
          </div>
        </div>
      </>
    );
  }

  const initials = form.title ? form.title.substring(0, 2).toUpperCase() : 'TX';

  return (
    <>
      <style>{styles}</style>
      <div className="lead-page">
        {/* Top Bar */}
        <div className="topbar">
          <div className="topbar-left">
            <button className="menu-icon" onClick={() => navigate('/sales-taxes-templates')}><Menu size={20} /></button>
            <span className="lead-title">{form.title || "Sales Tax Template"}</span>
            {isDirty && <span className="not-saved-badge">Not Saved</span>}
          </div>
          <div className="topbar-right">
            <button className="tb-btn-icon" onClick={() => navigate(-1)}><ChevronLeft size={18} /></button>
            <button className="tb-btn-icon" onClick={() => navigate(1)}><ChevronRight size={18} /></button>
            <button className="tb-btn-icon" onClick={() => window.print()}><Printer size={18} /></button>
            <button className="tb-btn-icon"><MoreVertical size={18} /></button>
            <button className="save-btn" onClick={handleSave} disabled={saving}>
              {saving ? "Saving..." : "Save"}
            </button>
          </div>
        </div>

        {/* body */}
        <div className="body-wrap">
          {/* Left Panel */}
          <div className="left-panel">
            <div className="avatar-box">
              <div className="avatar-circle">{initials}</div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontWeight: 700 }}>{form.title}</div>
                <div style={{ fontSize: 12, color: '#64748b' }}>Template</div>
              </div>
            </div>
            <RecordSidebar
              doctype="sales-taxes-templates"
              docId={id || "new"}
              assignedTo={assignedTo}
              onAssignedTo={setAssignedTo}
              ownerOptions={[]}
              created_by={localStorage.getItem('user_email') || 'Unknown User'}
              updated_at={template?.updated_at}
              onFollowToggle={() => {}}
              isFollowing={false}
            />
          </div>

          {/* Right area */}
          <div className="right-area">
            <div className="tabs-bar">
              {['Details', 'Connections', 'Comments', 'Activity'].map(tab => (
                <button key={tab} className={`tab ${activeTab === tab ? 'active' : ''}`} onClick={() => setActiveTab(tab)}>{tab}</button>
              ))}
            </div>

            {error && <div className="error-banner"><span>⚠️ {error}</span><button onClick={() => setError(null)} style={{ background: 'none', border: 'none', color: '#991b1b', cursor: 'pointer' }}>✕</button></div>}

            {activeTab === 'Details' && (
              <div className="form-content">
                {/* Main Information Section */}
                <div className="form-section-card">
                  <div className="section-header-row" onClick={() => toggleSection('main')}>
                    <div className="section-header-left">
                      <span className="clp-section-number-badge">01</span>
                      <span className="section-title">Template Information</span>
                    </div>
                    <span>{collapsed.main ? <ChevronRight size={18} /> : <ChevronDown size={18} />}</span>
                  </div>
                  {!collapsed.main && (
                    <div className="section-body">
                      <div className="two-column-grid">
                        <div className="form-group">
                          <label className="field-label">Title <span style={{ color: '#ef4444' }}>*</span></label>
                          <input className="field-input" value={form.title} onChange={e => handleFormChange('title', e.target.value)} placeholder="e.g., Standard VAT" />
                        </div>
                        <div className="form-group">
                          <label className="field-label">Company</label>
                          <input className="field-input" value={form.company} onChange={e => handleFormChange('company', e.target.value)} />
                        </div>
                        <div className="form-group">
                          <label className="field-label">Tax Category</label>
                          <input className="field-input" value={form.tax_category} onChange={e => handleFormChange('tax_category', e.target.value)} placeholder="e.g., Goods" />
                        </div>
                        <div className="form-group" style={{ gap: 12 }}>
                          <ToggleSwitch
                            checked={form.is_default}
                            onChange={e => handleFormChange('is_default', e.target.checked)}
                            label="Default Template"
                          />
                          <ToggleSwitch
                            checked={form.disabled}
                            onChange={e => handleFormChange('disabled', e.target.checked)}
                            label="Disabled"
                          />
                          <ToggleSwitch
                            checked={form.is_inter_state}
                            onChange={e => handleFormChange('is_inter_state', e.target.checked)}
                            label="Is Inter State"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Taxes Table Section */}
                <div className="form-section-card">
                  <div className="section-header-row" onClick={() => toggleSection('taxes')}>
                    <div className="section-header-left">
                      <span className="clp-section-number-badge">02</span>
                      <span className="section-title">Sales Taxes and Charges</span>
                    </div>
                    <span>{collapsed.taxes ? <ChevronRight size={18} /> : <ChevronDown size={18} />}</span>
                  </div>
                  {!collapsed.taxes && (
                    <div className="section-body">
                      <div className="table-container">
                        <table className="tax-table">
                          <thead>
                            <tr><th>#</th><th>Type *</th><th>Account Head *</th><th className="text-end">Tax Rate (%)</th><th className="text-end">Amount</th><th className="text-end">Total</th><th>✕</th></tr>
                          </thead>
                          <tbody>
                            {taxes.map((tax, idx) => (
                              <tr key={idx}>
                                <td>{idx+1}</td>
                                <td><select value={tax.type} onChange={e => handleTaxChange(idx, 'type', e.target.value)}><option value="">Select...</option><option value="Actual">Actual</option><option value="On Net Total">On Net Total</option></select></td>
                                <td><input type="text" value={tax.account_head} onChange={e => handleTaxChange(idx, 'account_head', e.target.value)} placeholder="e.g., CGST" /></td>
                                <td className="text-end"><input type="number" value={tax.tax_rate} onChange={e => handleTaxChange(idx, 'tax_rate', parseFloat(e.target.value))} step="any" style={{ textAlign: 'right' }} /></td>
                                <td className="text-end"><input type="number" value={tax.amount} onChange={e => handleTaxChange(idx, 'amount', parseFloat(e.target.value))} step="any" style={{ textAlign: 'right' }} /></td>
                                <td className="text-end"><input type="number" value={tax.total} onChange={e => handleTaxChange(idx, 'total', parseFloat(e.target.value))} step="any" style={{ textAlign: 'right' }} /></td>
                                <td className="text-center"><button className="remove-btn" onClick={() => removeTaxRow(idx)}>✕</button></td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      {/* Inline add row */}
                      <div style={{ marginTop: 20, display: 'flex', gap: 12, alignItems: 'flex-end', flexWrap: 'wrap' }}>
                        <div style={{ minWidth: 120 }}><input placeholder="Type" value={newTaxRow.type} onChange={e => setNewTaxRow({...newTaxRow, type: e.target.value})} className="field-input" style={{ height: 40 }} /></div>
                        <div style={{ minWidth: 150 }}><input placeholder="Account Head" value={newTaxRow.account_head} onChange={e => setNewTaxRow({...newTaxRow, account_head: e.target.value})} className="field-input" style={{ height: 40 }} /></div>
                        <div><input type="number" placeholder="Tax Rate" value={newTaxRow.tax_rate} onChange={e => setNewTaxRow({...newTaxRow, tax_rate: parseFloat(e.target.value)})} className="field-input" style={{ width: 100, height: 40 }} /></div>
                        <div><input type="number" placeholder="Amount" value={newTaxRow.amount} onChange={e => setNewTaxRow({...newTaxRow, amount: parseFloat(e.target.value)})} className="field-input" style={{ width: 100, height: 40 }} /></div>
                        <div><input type="number" placeholder="Total" value={newTaxRow.total} onChange={e => setNewTaxRow({...newTaxRow, total: parseFloat(e.target.value)})} className="field-input" style={{ width: 100, height: 40 }} /></div>
                        <button onClick={addTaxRow} className="add-row-btn" style={{ margin: 0 }}><Plus size={14} /> Add Row</button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'Connections' && (
              <div className="form-content">
                <div className="form-section-card">
                  <div className="section-body">
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px,1fr))', gap: 12 }}>
                      {['Sales Invoice', 'Quotation', 'Delivery Note', 'POS Profile', 'Subscription', 'Tax Rule'].map(conn => (
                        <div key={conn} style={{ border: '1px solid #e2e8f0', borderRadius: 12, padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc' }}>
                          <span>{conn}</span>
                          <Plus size={16} style={{ color: '#94a3b8', cursor: 'pointer' }} />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'Comments' && (
              <div className="form-content">
                <div className="form-section-card">
                  <div className="section-body">
                    <textarea className="field-input" rows={3} placeholder="Write a comment..." style={{ marginBottom: 12 }}></textarea>
                    <button className="save-btn" style={{ padding: '8px 20px' }}>Post Comment</button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'Activity' && (
              <div className="form-content">
                <div className="form-section-card">
                  <div className="section-body">
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#e9ecef', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>A</div>
                        <div><strong>{localStorage.getItem('user_email') || 'Unknown User'}</strong> created this template <span style={{ color: '#64748b', fontSize: 12 }}>{timeAgo(template?.created_at)}</span></div>
                      </div>
                      {template?.updated_at && template?.updated_at !== template?.created_at && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#e9ecef', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>U</div>
                          <div><strong>{localStorage.getItem('user_email') || 'Unknown User'}</strong> updated this template <span style={{ color: '#64748b', fontSize: 12 }}>{timeAgo(template?.updated_at)}</span></div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default DetailSalesTaxesTemplate;



