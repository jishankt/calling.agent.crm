import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";

const CreateProjectType = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    project_type: '',
    description: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeSection, setActiveSection] = useState("details");
  const [expandedSidebarItems, setExpandedSidebarItems] = useState({ 
    assignedTo: false, 
    attachments: false, 
    tags: false, 
    share: false 
  });
  const toggleSidebarItem = (key) => setExpandedSidebarItems(prev => ({ ...prev, [key]: !prev[key] }));

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSave = async () => {
    if (!formData.project_type.trim()) {
      setError("Project Type is required.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/project-types/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        throw new Error(`Error: ${response.status} - Failed to save project type`);
      }

      alert("Project Type saved successfully!");
      setFormData({ project_type: '', description: '' });
      navigate("/project-types");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Get initials for avatar
  const getInitials = (name) => {
    if (!name) return "PT";
    return name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
  };

  const navLinks = [
    { key: "details", label: "Details" }
  ];

  const metaItems = [
    { key: "assignedTo", label: "Assigned To" },
    { key: "attachments", label: "Attachments" },
    { key: "tags", label: "Tags" },
    { key: "share", label: "Share" },
  ];

  const css = `
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600;700&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    .pt-shell { background: #f4f5fa; min-height: 100vh; display: flex; flex-direction: column; font-family: 'DM Sans', sans-serif; }
    .pt-topbar { height: 58px; padding: 0 24px; border-bottom: 1px solid #e2e8f0; background: #ffffff; display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; z-index: 20; }
    .pt-topbar-left { display: flex; align-items: center; gap: 12px; }
    .pt-topbar-icon { width: 32px; height: 32px; border-radius: 8px; background: linear-gradient(135deg, #0e8a66, #0a6b50); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .pt-topbar-title { font-family: 'Sora', sans-serif; font-size: 15px; font-weight: 600; color: #1c1b2e; }
    .pt-topbar-sub { font-size: 12px; color: #9b98b8; font-weight: 400; margin-left: 6px; }
    .pt-topbar-right { display: flex; align-items: center; gap: 10px; }
    .pt-btn { height: 36px; padding: 0 18px; border-radius: 7px; font-size: 13.5px; font-weight: 600; cursor: pointer; font-family: 'DM Sans', sans-serif; transition: all 0.18s; border: none; display: flex; align-items: center; gap: 7px; outline: none; }
    .pt-btn-secondary { background: #ffffff; border: 1px solid #cbd5e1; color: #475569; }
    .pt-btn-secondary:hover { background: #f8fafc; border-color: #94a3b8; }
    .pt-btn-primary { background: #099268; color: #ffffff; border: 1px solid transparent; }
    .pt-btn-primary:hover { background: #087f5b; }
    .pt-btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }
    .pt-btn-icon { width: 36px; height: 36px; padding: 0; border-radius: 7px; background: #ffffff; border: 1px solid #e2e8f0; color: #64748b; font-size: 17px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.18s; }
    .pt-btn-icon:hover { background: #f8fafc; color: #1e293b; }
    .pt-body { flex: 1; display: flex; overflow: hidden; }
    .pt-sidebar { width: 220px; flex-shrink: 0; background: #ffffff; border-right: 1px solid #e2e8f0; display: flex; flex-direction: column; overflow-y: auto; padding-bottom: 24px; }
    .pt-sidebar::-webkit-scrollbar { width: 4px; }
    .pt-sidebar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 4px; }
    .pt-avatar-block { padding: 28px 20px 20px; display: flex; flex-direction: column; align-items: center; gap: 8px; border-bottom: 1px solid #f1f5f9; }
    .pt-avatar { width: 80px; height: 80px; border-radius: 16px; background: #e2e8f0; display: flex; align-items: center; justify-content: center; font-family: 'Sora', sans-serif; font-size: 22px; font-weight: 700; color: #64748b; letter-spacing: 1px; flex-shrink: 0; }
    .pt-avatar-name { font-size: 12.5px; font-weight: 600; color: #475569; text-align: center; word-break: break-all; }
    .pt-nav { padding: 14px 10px 0; }
    .pt-nav-link { display: flex; align-items: center; gap: 9px; padding: 9px 12px; border-radius: 8px; font-size: 13.5px; font-weight: 500; color: #64748b; cursor: pointer; transition: all 0.15s; border: none; background: transparent; width: 100%; text-align: left; position: relative; }
    .pt-nav-link:hover { background: #f8fafc; color: #1e293b; }
    .pt-nav-link.active { background: #f0fdf9; color: #099268; font-weight: 600; }
    .pt-nav-link.active::before { content: ''; position: absolute; left: 0; top: 6px; bottom: 6px; width: 3px; background: #099268; border-radius: 0 3px 3px 0; }
    .pt-nav-link-dot { width: 6px; height: 6px; border-radius: 50%; background: currentColor; flex-shrink: 0; opacity: 0.5; }
    .pt-nav-link.active .pt-nav-link-dot { opacity: 1; }
    .pt-meta-divider { height: 1px; background: #f1f5f9; margin: 14px 10px; }
    .pt-meta-item { display: flex; align-items: center; justify-content: space-between; padding: 8px 14px; cursor: pointer; transition: background 0.15s; border-radius: 8px; margin: 1px 6px; }
    .pt-meta-item:hover { background: #f8fafc; }
    .pt-meta-item-left { display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 500; color: #475569; }
    .pt-meta-add { width: 22px; height: 22px; border-radius: 6px; background: #f1f5f9; display: flex; align-items: center; justify-content: center; color: #64748b; font-size: 14px; font-weight: 700; transition: all 0.15s; flex-shrink: 0; border: none; cursor: pointer; }
    .pt-meta-add:hover { background: #e2e8f0; color: #1e293b; }
    .pt-meta-expand { padding: 6px 20px 10px; font-size: 12px; color: #94a3b8; font-style: italic; }
    .pt-main { flex: 1; overflow-y: auto; padding: 28px 32px 40px; background: #f4f5fa; }
    .pt-main::-webkit-scrollbar { width: 6px; }
    .pt-main::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
    .pt-card { background: #ffffff; border: 1px solid #e9ecf2; border-radius: 12px; padding: 24px; box-shadow: 0 2px 8px rgba(15,14,30,0.03); margin-bottom: 20px; }
    .pt-card-header { display: flex; align-items: center; gap: 12px; margin-bottom: 22px; padding-bottom: 14px; border-bottom: 1px solid #f1f5f9; }
    .pt-section-badge { background: #099268; color: #fff; width: 24px; height: 24px; border-radius: 50%; font-size: 12px; font-weight: 700; font-family: 'Sora', sans-serif; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .pt-card-title { font-family: 'Sora', sans-serif; font-size: 14.5px; font-weight: 700; color: #0f172a; }
    .pt-fg { display: flex; flex-direction: column; gap: 6px; margin-bottom: 16px; }
    .pt-label { font-size: 11px; font-weight: 700; color: #475569; text-transform: uppercase; letter-spacing: 0.5px; }
    .pt-star { color: #ef4444; }
    .pt-input { height: 38px; padding: 0 11px; border: 1px solid #cbd5e1; border-radius: 7px; font-size: 13.5px; font-family: 'DM Sans', sans-serif; color: #1e293b; background: #ffffff; outline: none; width: 100%; transition: border-color 0.15s, box-shadow 0.15s; }
    .pt-input:focus { border-color: #099268; box-shadow: 0 0 0 3px rgba(9,146,104,0.08); }
    .pt-textarea { min-height: 120px; padding: 11px; border: 1px solid #cbd5e1; border-radius: 7px; font-size: 13.5px; font-family: 'DM Sans', sans-serif; color: #1e293b; background: #ffffff; outline: none; width: 100%; resize: vertical; transition: border-color 0.15s, box-shadow 0.15s; }
    .pt-textarea:focus { border-color: #099268; box-shadow: 0 0 0 3px rgba(9,146,104,0.08); }
    .pt-error { padding: 12px 16px; border-radius: 8px; font-size: 13px; font-weight: 500; background: #fef2f2; border: 1px solid #fecaca; color: #991b1b; margin-bottom: 20px; }
    .pt-footer { height: 62px; padding: 0 32px; border-top: 1px solid #e2e8f0; background: #ffffff; display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; }
    .pt-footer-hint { font-size: 12px; color: #94a3b8; font-weight: 500; }
    .pt-spinner { display: inline-block; width: 14px; height: 14px; border: 2px solid #ffffff; border-top-color: transparent; border-radius: 50%; animation: spin 0.6s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
    @media (max-width: 768px) { 
      .pt-sidebar { display: none; } 
      .pt-main { padding: 16px; }
      .pt-topbar-title { font-size: 13px; }
      .pt-topbar-sub { display: none; }
    }
  `;

  return (
    <>
      <style>{css}</style>
      <div className="pt-shell">

        {/* TOP BAR */}
        <div className="pt-topbar">
          <div className="pt-topbar-left">
            <div className="pt-topbar-icon">
              <svg viewBox="0 0 24 24" style={{ width: 15, height: 15, stroke: "#fff", fill: "none", strokeWidth: 2 }}>
                <path d="M9 11l3 3L22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
              </svg>
            </div>
            <span className="pt-topbar-title">
              Create Project Type
              <span className="pt-topbar-sub">— Fill all required fields</span>
            </span>
          </div>

          <div className="pt-topbar-right">
            <button type="button" className="pt-btn pt-btn-secondary" onClick={() => navigate(-1)}>
              Cancel
            </button>
            <button 
              type="button" 
              className="pt-btn pt-btn-primary" 
              onClick={handleSave}
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="pt-spinner"></span>
                  Saving...
                </>
              ) : (
                <>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}>
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  Save
                </>
              )}
            </button>
            <button type="button" className="pt-btn-icon">✕</button>
            <button type="button" className="pt-btn-icon" onClick={() => navigate(-1)}>✕</button>
          </div>
        </div>

        {/* body */}
        <div className="pt-body">

          {/* SIDEBAR */}
          <aside className="pt-sidebar">
            <div className="pt-avatar-block">
              <div className="pt-avatar">{getInitials(formData.project_type)}</div>
              <div className="pt-avatar-name">{formData.project_type || "New Type"}</div>
            </div>
            <div className="pt-nav">
              {navLinks.map(link => (
                <button
                  key={link.key}
                  className={`pt-nav-link${activeSection === link.key ? " active" : ""}`}
                  onClick={() => setActiveSection(link.key)}
                >
                  <span className="pt-nav-link-dot" />
                  {link.label}
                </button>
              ))}
            </div>
            <div className="pt-meta-divider" />
            {metaItems.map(item => (
              <div key={item.key}>
                <div className="pt-meta-item" onClick={() => toggleSidebarItem(item.key)}>
                  <div className="pt-meta-item-left">{item.label}</div>
                  <button className="pt-meta-add" onClick={e => { e.stopPropagation(); toggleSidebarItem(item.key); }}>
                    {expandedSidebarItems[item.key] ? "-" : "+"}
                  </button>
                </div>
                {expandedSidebarItems[item.key] && (
                  <div className="pt-meta-expand">No {item.label.toLowerCase()} yet.</div>
                )}
              </div>
            ))}
          </aside>

          {/* MAIN */}
          <main className="pt-main">
            {error && (
              <div className="pt-error">
                {error}
              </div>
            )}

            <form onSubmit={(e) => { e.preventDefault(); handleSave(); }}>
              {/* 1. General Details */}
              <div className="pt-card">
                <div className="pt-card-header">
                  <div className="pt-section-badge">1</div>
                  <span className="pt-card-title"> {getDoctypeAlias('General')} Details </span>
                </div>

                {/* Project Type Field */}
                <div className="pt-fg">
                  <label htmlFor="project_type" className="pt-label">
                    Project Type <span className="pt-star">*</span>
                  </label>
                  <input
                    type="text"
                    id="project_type"
                    name="project_type"
                    value={formData.project_type}
                    onChange={handleChange}
                    placeholder="e.g., Internal Setup, Client Onboarding"
                    className="pt-input"
                    required
                  />
                </div>

                {/* Description Field */}
                <div className="pt-fg" style={{ marginTop: 16 }}>
                  <label htmlFor="description" className="pt-label">
                    Description
                  </label>
                  <textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows={6}
                    placeholder="Briefly describe this project type..."
                    className="pt-textarea"
                  />
                </div>
              </div>
            </form>
          </main>
        </div>

        {/* FOOTER */}
        <div className="pt-footer">
          <span className="pt-footer-hint">Press Ctrl+S to save</span>
          <div style={{ display: "flex", gap: "10px" }}>
            <button 
              type="button" 
              className="pt-btn pt-btn-secondary" 
              onClick={() => navigate(-1)}
            >
              Cancel
            </button>
            <button 
              type="button" 
              className="pt-btn pt-btn-primary" 
              onClick={handleSave}
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="pt-spinner"></span>
                  Saving...
                </>
              ) : (
                <>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}>
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  Save Type
                </>
              )}
            </button>
          </div>
        </div>

      </div>
    </>
  );
};

export default CreateProjectType;





