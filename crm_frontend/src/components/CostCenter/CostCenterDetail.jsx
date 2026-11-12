import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Tag,
  User,
  Paperclip,
  Plus,
  Share2,
  Heart,
  MessageSquare,
  ChevronDown,
  X
} from 'lucide-react';
import { API_BASE_URL } from '../../config';
import CustomizeFormModal from '../CustomizeFormModal';

// =============================================
// CSS
// =============================================
const pageCss = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  .cc-page-container {
    background: #f4f5fa;
    width: 100%;
    height: 100vh;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    font-family: 'Inter', sans-serif;
    line-height: 1.5;
    position: relative;
  }

  .cc-page-header {
    height: 64px;
    padding: 0 24px;
    background: #ffffff;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
    z-index: 10;
  }

  .cc-back-btn {
    width: 36px;
    height: 36px;
    border-radius: 8px;
    background: #f8fafc;
    border: 1px solid #cbd5e1;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    color: #64748b;
    font-weight: 700;
    transition: all 0.2s ease;
  }

  .cc-back-btn:hover {
    background: #f1f5f9;
    color: #0f172a;
    transform: translateX(-2px);
    border-color: #94a3b8;
  }

  .cc-left-panel {
    width: 280px;
    background: white;
    border-right: 1px solid #e2e8f0;
    display: flex;
    flex-direction: column;
    flex-shrink: 0;
    height: calc(100vh - 64px);
    position: sticky;
    top: 0;
    overflow-y: auto;
  }

  .cc-avatar-box { 
    padding: 40px 24px 32px; 
    display: flex; 
    flex-direction: column; 
    align-items: center; 
    gap: 16px; 
    border-bottom: 1px solid #e2e8f0; 
  }

  .cc-avatar-circle { 
    width: 140px; 
    height: 140px; 
    background: linear-gradient(135deg, #e2e8f0, #cbd5e1); 
    border-radius: 24px; 
    display: flex; 
    align-items: center; 
    justify-content: center; 
    font-size: 48px; 
    font-weight: 700; 
    color: #64748b; 
    box-shadow: 0 4px 12px rgba(0,0,0,0.08); 
    flex-direction: column; 
    gap: 10px; 
  }

  .cc-sidebar-tabs {
    display: flex;
    flex-direction: column;
    padding: 16px 24px 0px 24px;
    gap: 8px;
  }
  
  .cc-sidebar-tab-button {
    background: transparent;
    border: none;
    padding: 12px 16px;
    font-size: 14px;
    font-weight: 500;
    color: #64748b;
    cursor: pointer;
    font-family: 'Inter', sans-serif;
    text-align: left;
    border-radius: 8px;
    transition: all 0.2s ease;
  }
  
  .cc-sidebar-tab-button:hover {
    background: #f8fafc;
    color: #0f172a;
  }
  
  .cc-sidebar-tab-button.active {
    background: #ecfdf5;
    color: #099268;
  }

  .cc-meta-items { padding: 16px 0; flex: 1; }
  .cc-meta-row { 
    display: flex; 
    align-items: center; 
    justify-content: space-between; 
    padding: 12px 24px; 
    cursor: pointer; 
    transition: all 0.2s; 
    color: #1e293b; 
    font-size: 14px; 
    font-weight: 500; 
  }
  .cc-meta-row:hover { background: #f8fafc; }
  .cc-meta-row-left { display: flex; align-items: center; gap: 12px; }
  .cc-meta-add { 
    background: #f1f5f9; 
    border: none; 
    cursor: pointer; 
    color: #64748b; 
    width: 28px; 
    height: 28px; 
    display: flex; 
    align-items: center; 
    justify-content: center; 
    border-radius: 8px; 
    transition: all 0.2s; 
  }
  .cc-meta-add:hover { background: #099268; color: white; }
  .cc-meta-divider { height: 1px; background: #f1f3f5; margin: 8px 24px; }
  .cc-meta-footer { padding: 20px 24px; background: #f8fafc; border-top: 1px solid #e2e8f0; }

  .cc-page-body {
    flex: 1;
    overflow-y: auto;
    padding: 24px;
    scroll-behavior: smooth;
    background: #f4f5fa;
  }

  .cc-page-body::-webkit-scrollbar { width: 6px; }
  .cc-page-body::-webkit-scrollbar-track { background: transparent; }
  .cc-page-body::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }

  .cc-form-section-card {
    background: #ffffff;
    border: 1px solid #e9ecf2;
    border-radius: 16px;
    padding: 24px;
    box-shadow: 0 10px 25px rgba(15, 14, 30, 0.02);
    margin-bottom: 24px;
  }

  .cc-section-title-wrapper {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 20px;
    padding-bottom: 14px;
    border-bottom: 1px solid #f1f5f9;
  }

  .cc-section-icon {
    width: 26px;
    height: 26px;
    border-radius: 50%;
    background: #099268;
    color: #ffffff;
    font-family: 'Inter', sans-serif;
    font-size: 13px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    box-shadow: 0 2px 6px rgba(9, 146, 104, 0.2);
  }

  .cc-section-title {
    font-family: 'Inter', sans-serif;
    font-size: 18px;
    font-weight: 600;
    color: #0f172a;
    letter-spacing: -0.3px;
  }

  .cc-grid-2col {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 24px 32px;
  }

  .cc-full-width { grid-column: span 2; }

  .cc-form-group {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .cc-form-group label {
    font-family: 'Inter', sans-serif;
    font-size: 14px;
    font-weight: 500;
    color: #334155;
    display: flex;
    align-items: center;
    gap: 4px;
  }

  .cc-required-star { color: #ef4444; font-size: 14px; font-weight: 700; }

  .cc-input {
    height: 44px;
    padding: 0 16px;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    font-size: 14px;
    font-family: 'Inter', sans-serif;
    font-weight: 400;
    color: #1e293b;
    background: #ffffff;
    transition: all 0.2s ease;
    outline: none;
    width: 100%;
  }

  .cc-input:focus {
    border-color: #099268;
    box-shadow: 0 0 0 3px rgba(9, 146, 104, 0.15);
  }

  .cc-checkbox-group { display: flex; align-items: center; gap: 24px; padding-top: 8px; flex-wrap: wrap; }
  .cc-checkbox-label {
    display: flex; align-items: center; gap: 10px;
    cursor: pointer; font-size: 14px; font-weight: 500; color: #2d2a44;
  }
  .cc-checkbox-label input { width: 18px; height: 18px; accent-color: #099268; cursor: pointer; }

  @media (max-width: 1024px) { 
    .cc-grid-2col { grid-template-columns: 1fr; }
    .cc-page-body { padding: 20px; }
    .cc-page-header { padding: 0 20px; }
  }
`;

// =============================================
// MAIN COMPONENT
// =============================================
export default function CostCenterDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const token = localStorage.getItem('access_token') || localStorage.getItem('token');

  const [costCenter, setCostCenter] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [activeTab, setActiveTab] = useState("Details");

  // Per-field editing state
  const [editingField, setEditingField] = useState(null);
  const inputRef = useRef(null);

  // Data for lookups
  const [companiesData, setCompaniesData] = useState([]);

  const [formData, setFormData] = useState({
    cost_center_name: "",
    cost_center_number: "",
    parent_cost_center_id: null,
    company_id: "",
    is_group: false,
    disabled: false,
  });

  const [initialFormData, setInitialFormData] = useState(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Helper to get initials
  const getInitials = (name) => {
    if (!name) return "CC";
    return name.split(" ").map(n => n[0]).join("").substring(0, 2).toUpperCase();
  };

  const fetchCompanies = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/companies?limit=500`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        const dataArray = Array.isArray(data) ? data : data.data || [];
        setCompaniesData(dataArray);
      }
    } catch (e) { console.error("Failed to fetch companies:", e); }
  };

  const fetchCostCenter = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/cost-centers/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setCostCenter(data);
        const newFormData = {
          cost_center_name: data.cost_center_name || "",
          cost_center_number: data.cost_center_number || "",
          parent_cost_center_id: data.parent_cost_center_id || null,
          company_id: data.company_id || "",
          is_group: data.is_group || false,
          disabled: data.disabled || false,
        };
        setFormData(newFormData);
        setInitialFormData(newFormData);
      } else {
        navigate('/cost-centers');
      }
    } catch (err) {
      console.error(err);
      navigate('/cost-centers');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
    fetchCostCenter();
  }, [id]);

  useEffect(() => {
    if (!initialFormData) return;
    const formChanged = JSON.stringify(formData) !== JSON.stringify(initialFormData);
    setHasUnsavedChanges(formChanged);
  }, [formData, initialFormData]);

  // Auto-focus input when editing starts
  useEffect(() => {
    if (editingField && inputRef.current) {
      inputRef.current.focus();
    }
  }, [editingField]);

  const handleFieldClick = (fieldName) => {
    setEditingField(fieldName);
  };

  const handleFieldChange = (e, fieldName) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormData(prev => ({ ...prev, [fieldName]: value }));
  };

  const handleFieldBlur = (fieldName) => {
    if (editingField === fieldName) {
      setEditingField(null);
      // Only save if there are actual changes
      if (hasUnsavedChanges) {
        handleSave();
      }
    }
  };

  const handleFieldKeyDown = (e, fieldName) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      setEditingField(null);
      if (hasUnsavedChanges) {
        handleSave();
      }
    }
    if (e.key === 'Escape') {
      // Revert to initial data and exit edit mode
      setFormData(initialFormData);
      setEditingField(null);
      setHasUnsavedChanges(false);
    }
  };

  const handleSave = async () => {
    if (!formData.cost_center_name) {
      alert("Cost Center Name is required.");
      return;
    }
    setIsSaving(true);
    try {
      const payload = {
        cost_center_name: formData.cost_center_name.trim(),
        cost_center_number: formData.cost_center_number?.trim() || null,
        parent_cost_center_id: formData.parent_cost_center_id || null,
        company_id: String(formData.company_id).trim(),
        is_group: Boolean(formData.is_group),
        disabled: Boolean(formData.disabled),
      };

      const res = await fetch(`${API_BASE_URL}/cost-centers/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        await fetchCostCenter();
        setHasUnsavedChanges(false);
        // Re-fetch to get the fresh data
        setFormData(initialFormData);
      } else {
        const err = await res.json();
        console.error("Backend Validation Error:", err);
        alert(err.detail || "Failed to update cost center.");
      }
    } catch (err) {
      console.error(err);
      alert("Network error.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData(initialFormData);
    setEditingField(null);
    setHasUnsavedChanges(false);
  };

  if (loading) return <div style={{ padding: '40px', textAlign: 'center', color: '#94a3b8' }}>Loading Cost Center...</div>;
  if (!costCenter) return <div style={{ padding: '40px', textAlign: 'center' }}>Cost Center not found.</div>;

  return (
    <>
      <style>{pageCss}</style>
      <div className="cc-page-container">

        {/* HEADER */}
        <div className="cc-page-header">
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <button type="button" className="cc-back-btn" onClick={() => navigate('/cost-centers')}>
              <ArrowLeft size={18} />
            </button>
            <h2 style={{ fontFamily: "'Inter', sans-serif", fontSize: "20px", fontWeight: 700, color: "#0f172a", margin: 0, display: "flex", alignItems: "center", gap: "10px" }}> {getDoctypeAlias('Cost Center')} Details <span style={{ fontSize: "14px", color: "#64748b", fontWeight: 400, borderLeft: "1px solid #cbd5e1", paddingLeft: "10px" }}>
              {costCenter.cost_center_name}
            </span>
            </h2>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            {!hasUnsavedChanges && (
              <>
                {/* More Menu */}
                <div style={{ position: "relative" }}>
                  <button
                    type="button"
                    onClick={() => setIsMoreMenuOpen(!isMoreMenuOpen)}
                    style={{
                      display: "flex", alignItems: "center", justifyContent: "center",
                      height: "38px", width: "38px", background: "#ffffff",
                      border: "1px solid #cbd5e1", borderRadius: "8px",
                      color: "#475569", cursor: "pointer", transition: "all 0.2s"
                    }}
                    onMouseEnter={e => { e.currentTarget.style.background = "#f8fafc"; e.currentTarget.style.borderColor = "#94a3b8"; }}
                    onMouseLeave={e => { e.currentTarget.style.background = "#ffffff"; e.currentTarget.style.borderColor = "#cbd5e1"; }}
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="1"></circle>
                      <circle cx="12" cy="5" r="1"></circle>
                      <circle cx="12" cy="19" r="1"></circle>
                    </svg>
                  </button>

                  {isMoreMenuOpen && (
                    <>
                      <div onClick={() => setIsMoreMenuOpen(false)} style={{ position: "fixed", inset: 0, zIndex: 99998 }}></div>
                      <div style={{
                        position: "absolute", top: "100%", right: 0, marginTop: "8px",
                        background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "8px",
                        boxShadow: "0 10px 25px rgba(0,0,0,0.15)", minWidth: "160px",
                        zIndex: 99999, overflow: "hidden", display: "flex", flexDirection: "column"
                      }}>
                        <div onClick={() => { setIsMoreMenuOpen(false); setShowCustomizeModal(true); }}
                          style={{ padding: "12px 16px", fontSize: "14px", fontWeight: "500", color: "#1e293b", cursor: "pointer", display: "flex", alignItems: "center", gap: "8px" }}
                          onMouseEnter={e => e.target.style.background = "#f8fafc"}
                          onMouseLeave={e => e.target.style.background = "transparent"}
                        >
                          <span>⚙️</span> Customize Form
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </>
            )}

            {hasUnsavedChanges && (
              <>
                <button type="button" onClick={handleCancel} style={{
                  height: '38px', padding: '0 16px', fontSize: '13px',
                  background: '#f8fafc', color: '#475569', border: '1px solid #cbd5e1',
                  borderRadius: '8px', fontWeight: '500', cursor: 'pointer',
                }}>
                  Cancel
                </button>
                <button type="button" onClick={handleSave} disabled={isSaving} style={{
                  height: '38px', padding: '0 16px', fontSize: '13px',
                  background: '#099268', color: '#fff', border: 'none',
                  borderRadius: '8px', fontWeight: '600', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: '6px'
                }}>
                  {isSaving ? "Saving..." : <><CheckCircle2 size={16} /> Save</>}
                </button>
              </>
            )}
          </div>
        </div>

        {/* body WRAPPER */}
        <div style={{ display: 'flex', flex: 1, minHeight: '0' }}>

          {/* LEFT SIDEBAR */}
          <div className="cc-left-panel">
            <div className="cc-avatar-box">
              <div className="cc-avatar-circle">
                <div style={{ fontSize: '44px', fontWeight: 700, lineHeight: 1 }}>
                  {getInitials(costCenter.cost_center_name)}
                </div>
                <div style={{ fontSize: '12px', fontWeight: 500, maxWidth: '120px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginTop: '4px' }}>
                  {costCenter.cost_center_name.substring(0, 16)}
                </div>
              </div>
            </div>

            <div className="cc-sidebar-tabs">
              {['Details', 'Connections'].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  className={`cc-sidebar-tab-button ${activeTab === tab ? 'active' : ''}`}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Meta Items */}
            <div className="cc-meta-items">
              <div className="cc-meta-row">
                <div className="cc-meta-row-left">
                  <User size={18} />
                  <span>Active Status</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '12px', fontWeight: 600, color: costCenter.disabled ? '#dc2626' : '#166534' }}>
                    {costCenter.disabled ? 'Disabled' : 'Active'}
                  </span>
                </div>
              </div>

              <div className="cc-meta-row" style={{ flexDirection: 'column', alignItems: 'stretch', padding: '12px 24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <div className="cc-meta-row-left">
                    <Paperclip size={18} />
                    <span>Attachments</span>
                  </div>
                  <button className="cc-meta-add">
                    <Plus size={16} />
                  </button>
                </div>
                <div style={{ fontSize: '12px', color: '#94a3b8', textAlign: 'center', padding: '8px' }}>
                  No attachments yet
                </div>
              </div>

              <div className="cc-meta-row">
                <div className="cc-meta-row-left">
                  <Tag size={18} />
                  <span>Tags</span>
                </div>
                <button className="cc-meta-add">
                  <Plus size={16} />
                </button>
              </div>

              <div className="cc-meta-row">
                <div className="cc-meta-row-left">
                  <Share2 size={18} />
                  <span>Share</span>
                </div>
                <button className="cc-meta-add">
                  <Plus size={16} />
                </button>
              </div>

              <div className="cc-meta-divider" />

              <div className="cc-meta-footer">
                <div style={{ display: 'flex', gap: '20px', fontSize: '14px', color: '#64748b' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Heart size={16} />
                    <span>0</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <MessageSquare size={16} />
                    <span>0</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* MAIN CONTENT area */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflowY: 'auto', height: 'calc(100vh - 64px)' }}>

            <div className="cc-page-body">
              {activeTab === "Details" ? (
                <div>
                  {/* Section 1: {getDoctypeAlias('Cost Center')} Details */}
                  <div className="cc-form-section-card">
                    <div className="cc-section-title-wrapper">
                      <div className="cc-section-icon">1</div>
                      <div className="cc-section-title"> {getDoctypeAlias('Cost Center')} Details </div>
                    </div>
                    <div className="cc-grid-2col">

                      {/* Cost Center Name */}
                      <div className="cc-form-group">
                        <label>Cost Center Name <span className="cc-required-star">*</span></label>
                        {editingField === 'cost_center_name' ? (
                          <input
                            ref={inputRef}
                            className="cc-input"
                            value={formData.cost_center_name}
                            onChange={(e) => handleFieldChange(e, 'cost_center_name')}
                            onBlur={() => handleFieldBlur('cost_center_name')}
                            onKeyDown={(e) => handleFieldKeyDown(e, 'cost_center_name')}
                            placeholder="e.g., Marketing, R&D, Admin"
                            autoFocus
                          />
                        ) : (
                          <div
                            style={{ padding: '10px 0', fontSize: '15px', fontWeight: 500, color: '#0f172a', cursor: 'pointer' }}
                            onClick={() => handleFieldClick('cost_center_name')}
                          >
                            {costCenter.cost_center_name}
                          </div>
                        )}
                      </div>

                      {/* Cost Center Number */}
                      <div className="cc-form-group">
                        <label>Cost Center Number</label>
                        {editingField === 'cost_center_number' ? (
                          <input
                            ref={inputRef}
                            className="cc-input"
                            value={formData.cost_center_number}
                            onChange={(e) => handleFieldChange(e, 'cost_center_number')}
                            onBlur={() => handleFieldBlur('cost_center_number')}
                            onKeyDown={(e) => handleFieldKeyDown(e, 'cost_center_number')}
                            placeholder="Optional unique identifier"
                            autoFocus
                          />
                        ) : (
                          <div
                            style={{ padding: '10px 0', fontSize: '15px', color: '#64748b', cursor: 'pointer' }}
                            onClick={() => handleFieldClick('cost_center_number')}
                          >
                            {costCenter.cost_center_number || '-'}
                          </div>
                        )}
                      </div>

                      {/* Flags */}
                      <div className="cc-form-group cc-full-width">
                        <label>Flags</label>
                        {editingField === 'is_group' || editingField === 'disabled' ? (
                          <div className="cc-checkbox-group">
                            <label className="cc-checkbox-label">
                              <input
                                type="checkbox"
                                checked={formData.is_group}
                                onChange={(e) => handleFieldChange(e, 'is_group')}
                                onBlur={() => handleFieldBlur('is_group')}
                              />
                              Is Group
                            </label>
                            <label className="cc-checkbox-label">
                              <input
                                type="checkbox"
                                checked={formData.disabled}
                                onChange={(e) => handleFieldChange(e, 'disabled')}
                                onBlur={() => handleFieldBlur('disabled')}
                              />
                              Disabled
                            </label>
                          </div>
                        ) : (
                          <div
                            style={{ display: 'flex', gap: '16px', paddingTop: '4px', cursor: 'pointer' }}
                            onClick={() => handleFieldClick('is_group')}
                          >
                            <span style={{ background: costCenter.is_group ? '#dcfce7' : '#f1f5f9', color: costCenter.is_group ? '#166534' : '#64748b', padding: '4px 12px', borderRadius: '12px', fontSize: '12px', fontWeight: 600 }}>
                              {costCenter.is_group ? 'Is Group' : 'Not Group'}
                            </span>
                            <span style={{ background: costCenter.disabled ? '#fee2e2' : '#f1f5f9', color: costCenter.disabled ? '#991b1b' : '#64748b', padding: '4px 12px', borderRadius: '12px', fontSize: '12px', fontWeight: 600 }}>
                              {costCenter.disabled ? 'Disabled' : 'Active'}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Section 2: Relationships - Read Only */}
                  <div className="cc-form-section-card">
                    <div className="cc-section-title-wrapper">
                      <div className="cc-section-icon">2</div>
                      <div className="cc-section-title">Hierarchy &amp; Company</div>
                    </div>
                    <div className="cc-grid-2col">
                      <div className="cc-form-group">
                        <label>Parent Cost Center</label>
                        <div style={{ padding: '10px 0', fontSize: '15px', color: '#64748b' }}>
                          {costCenter.parent ? costCenter.parent.cost_center_name : '-'}
                        </div>
                      </div>
                      <div className="cc-form-group">
                        <label>Company <span className="cc-required-star">*</span></label>
                        <div style={{ padding: '10px 0', fontSize: '15px', color: '#64748b' }}>
                          {companiesData.find(c => c.id === costCenter.company_id)?.company_name || '-'}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : activeTab === "Connections" ? (
                <div className="cc-form-section-card">
                  <div className="cc-section-title-wrapper">
                    <div className="cc-section-icon">1</div>
                    <div className="cc-section-title">Connections</div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ fontSize: '15px', fontWeight: 500, color: '#1e293b' }}></div>
                    </div>
                    <div style={{ color: '#64748b', fontSize: '14px' }}>
                      No connected records yet.
                    </div>
                  </div>
                </div>
              ) : null}
            </div>

          </div>
        </div>
      </div>

      {showCustomizeModal && (
        <CustomizeFormModal
          isOpen={showCustomizeModal}
          onClose={() => setShowCustomizeModal(false)}
          doctype="Cost Center"
          docType="Cost Center"
        />
      )}
    </>
  );
}