import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import { Pencil } from "lucide-react";

const DetailProjectType = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [projectType, setProjectType] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    project_type: "",
    description: ""
  });
  const [activeSection, setActiveSection] = useState("details");
  const [expandedSidebarItems, setExpandedSidebarItems] = useState({ 
    assignedTo: false, 
    attachments: false, 
    tags: false, 
    share: false 
  });
  const toggleSidebarItem = (key) => setExpandedSidebarItems(prev => ({ ...prev, [key]: !prev[key] }));

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/project-types/${id}`);
        if (!response.ok) {
          if (response.status === 404) throw new Error("Project Type not found.");
          throw new Error("Failed to fetch detail");
        }
        const data = await response.json();
        setProjectType(data);
        setFormData({
          project_type: data.project_type || "",
          description: data.description || ""
        });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDetail();
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleUpdate = async () => {
    if (!formData.project_type.trim()) {
      setError("Project Type is required.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/project-types/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        throw new Error(`Error: ${response.status} - Failed to update project type`);
      }

      const updatedData = await response.json();
      setProjectType(updatedData);
      setIsEditing(false);
      alert("Project Type updated successfully!");
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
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

  if (loading) {
    return (
      <div className="dpt-shell">
        <div className="dpt-main" style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "60vh" }}>
          <div style={{ textAlign: "center", color: "#94a3b8" }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>📦</div>
            <div style={{ fontSize: 16, fontWeight: 500 }}>Loading project type details...</div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dpt-shell">
        <div className="dpt-main" style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "60vh" }}>
          <div style={{ textAlign: "center", color: "#ef4444" }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>📦</div>
            <div style={{ fontSize: 16, fontWeight: 500 }}>{error}</div>
            <button 
              className="dpt-btn dpt-btn-primary" 
              onClick={() => navigate("/project-types")}
              style={{ marginTop: 16 }}
            >
              Back to List
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!projectType) return null;

  const css = `
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600;700&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    .dpt-shell { background: #f4f5fa; min-height: 100vh; display: flex; flex-direction: column; font-family: 'DM Sans', sans-serif; }
    .dpt-topbar { height: 58px; padding: 0 24px; border-bottom: 1px solid #e2e8f0; background: #ffffff; display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; z-index: 20; }
    .dpt-topbar-left { display: flex; align-items: center; gap: 12px; }
    .dpt-topbar-icon { width: 32px; height: 32px; border-radius: 8px; background: linear-gradient(135deg, #0e8a66, #0a6b50); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .dpt-topbar-title { font-family: 'Sora', sans-serif; font-size: 15px; font-weight: 600; color: #1c1b2e; }
    .dpt-topbar-sub { font-size: 12px; color: #9b98b8; font-weight: 400; margin-left: 6px; }
    .dpt-topbar-right { display: flex; align-items: center; gap: 10px; }
    .dpt-btn { height: 36px; padding: 0 18px; border-radius: 7px; font-size: 13.5px; font-weight: 600; cursor: pointer; font-family: 'DM Sans', sans-serif; transition: all 0.18s; border: none; display: flex; align-items: center; gap: 7px; outline: none; }
    .dpt-btn-secondary { background: #ffffff; border: 1px solid #cbd5e1; color: #475569; }
    .dpt-btn-secondary:hover { background: #f8fafc; border-color: #94a3b8; }
    .dpt-btn-primary { background: #099268; color: #ffffff; border: 1px solid transparent; }
    .dpt-btn-primary:hover { background: #087f5b; }
    .dpt-btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }
    .dpt-btn-warning { background: #f59e0b; color: #ffffff; border: 1px solid transparent; }
    .dpt-btn-warning:hover { background: #d97706; }
    .dpt-btn-icon { width: 36px; height: 36px; padding: 0; border-radius: 7px; background: #ffffff; border: 1px solid #e2e8f0; color: #64748b; font-size: 17px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.18s; }
    .dpt-btn-icon:hover { background: #f8fafc; color: #1e293b; }
    .dpt-body { flex: 1; display: flex; overflow: hidden; }
    .dpt-sidebar { width: 220px; flex-shrink: 0; background: #ffffff; border-right: 1px solid #e2e8f0; display: flex; flex-direction: column; overflow-y: auto; padding-bottom: 24px; }
    .dpt-sidebar::-webkit-scrollbar { width: 4px; }
    .dpt-sidebar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 4px; }
    .dpt-avatar-block { padding: 28px 20px 20px; display: flex; flex-direction: column; align-items: center; gap: 8px; border-bottom: 1px solid #f1f5f9; }
    .dpt-avatar { width: 80px; height: 80px; border-radius: 16px; background: #e2e8f0; display: flex; align-items: center; justify-content: center; font-family: 'Sora', sans-serif; font-size: 22px; font-weight: 700; color: #64748b; letter-spacing: 1px; flex-shrink: 0; }
    .dpt-avatar-name { font-size: 12.5px; font-weight: 600; color: #475569; text-align: center; word-break: break-all; }
    .dpt-nav { padding: 14px 10px 0; }
    .dpt-nav-link { display: flex; align-items: center; gap: 9px; padding: 9px 12px; border-radius: 8px; font-size: 13.5px; font-weight: 500; color: #64748b; cursor: pointer; transition: all 0.15s; border: none; background: transparent; width: 100%; text-align: left; position: relative; }
    .dpt-nav-link:hover { background: #f8fafc; color: #1e293b; }
    .dpt-nav-link.active { background: #f0fdf9; color: #099268; font-weight: 600; }
    .dpt-nav-link.active::before { content: ''; position: absolute; left: 0; top: 6px; bottom: 6px; width: 3px; background: #099268; border-radius: 0 3px 3px 0; }
    .dpt-nav-link-dot { width: 6px; height: 6px; border-radius: 50%; background: currentColor; flex-shrink: 0; opacity: 0.5; }
    .dpt-nav-link.active .dpt-nav-link-dot { opacity: 1; }
    .dpt-meta-divider { height: 1px; background: #f1f5f9; margin: 14px 10px; }
    .dpt-meta-item { display: flex; align-items: center; justify-content: space-between; padding: 8px 14px; cursor: pointer; transition: background 0.15s; border-radius: 8px; margin: 1px 6px; }
    .dpt-meta-item:hover { background: #f8fafc; }
    .dpt-meta-item-left { display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 500; color: #475569; }
    .dpt-meta-add { width: 22px; height: 22px; border-radius: 6px; background: #f1f5f9; display: flex; align-items: center; justify-content: center; color: #64748b; font-size: 14px; font-weight: 700; transition: all 0.15s; flex-shrink: 0; border: none; cursor: pointer; }
    .dpt-meta-add:hover { background: #e2e8f0; color: #1e293b; }
    .dpt-meta-expand { padding: 6px 20px 10px; font-size: 12px; color: #94a3b8; font-style: italic; }
    .dpt-main { flex: 1; overflow-y: auto; padding: 28px 32px 40px; background: #f4f5fa; }
    .dpt-main::-webkit-scrollbar { width: 6px; }
    .dpt-main::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
    .dpt-card { background: #ffffff; border: 1px solid #e9ecf2; border-radius: 12px; padding: 24px; box-shadow: 0 2px 8px rgba(15,14,30,0.03); margin-bottom: 20px; }
    .dpt-card-header { display: flex; align-items: center; gap: 12px; margin-bottom: 22px; padding-bottom: 14px; border-bottom: 1px solid #f1f5f9; }
    .dpt-section-badge { background: #099268; color: #fff; width: 24px; height: 24px; border-radius: 50%; font-size: 12px; font-weight: 700; font-family: 'Sora', sans-serif; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .dpt-card-title { font-family: 'Sora', sans-serif; font-size: 14.5px; font-weight: 700; color: #0f172a; }
    .dpt-fg { display: flex; flex-direction: column; gap: 6px; margin-bottom: 16px; }
    .dpt-label { font-size: 11px; font-weight: 700; color: #475569; text-transform: uppercase; letter-spacing: 0.5px; }
    .dpt-star { color: #ef4444; }
    .dpt-input { height: 38px; padding: 0 11px; border: 1px solid #cbd5e1; border-radius: 7px; font-size: 13.5px; font-family: 'DM Sans', sans-serif; color: #1e293b; background: #ffffff; outline: none; width: 100%; transition: border-color 0.15s, box-shadow 0.15s; }
    .dpt-input:focus { border-color: #099268; box-shadow: 0 0 0 3px rgba(9,146,104,0.08); }
    .dpt-input:disabled { background: #f8fafc; color: #64748b; cursor: not-allowed; }
    .dpt-textarea { min-height: 120px; padding: 11px; border: 1px solid #cbd5e1; border-radius: 7px; font-size: 13.5px; font-family: 'DM Sans', sans-serif; color: #1e293b; background: #ffffff; outline: none; width: 100%; resize: vertical; transition: border-color 0.15s, box-shadow 0.15s; }
    .dpt-textarea:focus { border-color: #099268; box-shadow: 0 0 0 3px rgba(9,146,104,0.08); }
    .dpt-textarea:disabled { background: #f8fafc; color: #64748b; cursor: not-allowed; }
    .dpt-error { padding: 12px 16px; border-radius: 8px; font-size: 13px; font-weight: 500; background: #fef2f2; border: 1px solid #fecaca; color: #991b1b; margin-bottom: 20px; }
    .dpt-status-badge { display: inline-flex; align-items: center; gap: 6px; padding: 4px 12px; border-radius: 20px; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.3px; }
    .dpt-status-badge.view { background: #e0f2fe; color: #0284c7; }
    .dpt-status-badge.edit { background: #fef3c7; color: #d97706; }
    .dpt-spinner { display: inline-block; width: 14px; height: 14px; border: 2px solid #ffffff; border-top-color: transparent; border-radius: 50%; animation: spin 0.6s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
    .dpt-footer { height: 62px; padding: 0 32px; border-top: 1px solid #e2e8f0; background: #ffffff; display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; }
    .dpt-footer-hint { font-size: 12px; color: #94a3b8; font-weight: 500; }
    .dpt-view-desc { background: #f8fafc; border-radius: 7px; padding: 16px; border: 1px solid #e2e8f0; color: #475569; font-size: 14px; line-height: 1.7; white-space: pre-wrap; min-height: 100px; }
    .dpt-view-desc-empty { color: #94a3b8; font-style: italic; }
    @media (max-width: 768px) { 
      .dpt-sidebar { display: none; } 
      .dpt-main { padding: 16px; }
      .dpt-topbar-title { font-size: 13px; }
      .dpt-topbar-sub { display: none; }
    }
  `;

  return (
    <>
      <style>{css}</style>
      <div className="dpt-shell">

        {/* TOP BAR */}
        <div className="dpt-topbar">
          <div className="dpt-topbar-left">
            <div className="dpt-topbar-icon">
              <svg viewBox="0 0 24 24" style={{ width: 15, height: 15, stroke: "#fff", fill: "none", strokeWidth: 2 }}>
                <path d="M9 11l3 3L22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
              </svg>
            </div>
            <span className="dpt-topbar-title">
              {isEditing ? "Edit {getDoctypeAlias('Project')} Type" : "Project Type Details"}
              <span className="dpt-topbar-sub">
                {isEditing ? "— Update fields" : `— #${projectType.id}`}
              </span>
            </span>
          </div>

          <div className="dpt-topbar-right">
            {!isEditing ? (
              <>
                <span className="dpt-status-badge view">??? View Mode</span>
                <button 
                  type="button" 
                  className="dpt-btn dpt-btn-warning" 
                  onClick={() => setIsEditing(true)}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}>
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                  </svg>
                  Edit
                </button>
                <button 
                  type="button" 
                  className="dpt-btn dpt-btn-secondary" 
                  onClick={() => navigate("/project-types")}
                >
                  Back
                </button>
              </>
            ) : (
              <>
                <span className="dpt-status-badge edit" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}><Pencil size={12} /> Editing</span>
                <button 
                  type="button" 
                  className="dpt-btn dpt-btn-secondary" 
                  onClick={() => {
                    setIsEditing(false);
                    setFormData({
                      project_type: projectType.project_type || "",
                      description: projectType.description || ""
                    });
                  }}
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button 
                  type="button" 
                  className="dpt-btn dpt-btn-primary" 
                  onClick={handleUpdate}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <span className="dpt-spinner"></span>
                      Updating...
                    </>
                  ) : (
                    <>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}>
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      Update
                    </>
                  )}
                </button>
              </>
            )}
            <button type="button" className="dpt-btn-icon">✕</button>
            <button type="button" className="dpt-btn-icon" onClick={() => navigate("/project-types")}>✕</button>
          </div>
        </div>

        {/* body */}
        <div className="dpt-body">

          {/* SIDEBAR */}
          <aside className="dpt-sidebar">
            <div className="dpt-avatar-block">
              <div className="dpt-avatar">{getInitials(formData.project_type || projectType.project_type)}</div>
              <div className="dpt-avatar-name">{formData.project_type || projectType.project_type}</div>
            </div>
            <div className="dpt-nav">
              {navLinks.map(link => (
                <button
                  key={link.key}
                  className={`dpt-nav-link${activeSection === link.key ? " active" : ""}`}
                  onClick={() => setActiveSection(link.key)}
                >
                  <span className="dpt-nav-link-dot" />
                  {link.label}
                </button>
              ))}
            </div>
            <div className="dpt-meta-divider" />
            {metaItems.map(item => (
              <div key={item.key}>
                <div className="dpt-meta-item" onClick={() => toggleSidebarItem(item.key)}>
                  <div className="dpt-meta-item-left">{item.label}</div>
                  <button className="dpt-meta-add" onClick={e => { e.stopPropagation(); toggleSidebarItem(item.key); }}>
                    {expandedSidebarItems[item.key] ? "-" : "+"}
                  </button>
                </div>
                {expandedSidebarItems[item.key] && (
                  <div className="dpt-meta-expand">No {item.label.toLowerCase()} yet.</div>
                )}
              </div>
            ))}
          </aside>

          {/* MAIN */}
          <main className="dpt-main">
            {error && (
              <div className="dpt-error">
                {error}
              </div>
            )}

            <form onSubmit={(e) => { e.preventDefault(); handleUpdate(); }}>
              {/* 1. General Details */}
              <div className="dpt-card">
                <div className="dpt-card-header">
                  <div className="dpt-section-badge">1</div>
                  <span className="dpt-card-title"> {getDoctypeAlias('General')} Details </span>
                  <span style={{ marginLeft: "auto", fontSize: 11, color: "#94a3b8" }}>
                    Type #{projectType.id}
                  </span>
                </div>

                {/* Project Type Field */}
                <div className="dpt-fg">
                  <label htmlFor="project_type" className="dpt-label">
                    Project Type <span className="dpt-star">*</span>
                  </label>
                  {isEditing ? (
                    <input
                      type="text"
                      id="project_type"
                      name="project_type"
                      value={formData.project_type}
                      onChange={handleChange}
                      placeholder="e.g., Internal Setup, Client Onboarding"
                      className="dpt-input"
                      required
                    />
                  ) : (
                    <div style={{ padding: "8px 0", fontSize: "15px", fontWeight: 500, color: "#0f172a" }}>
                      {projectType.project_type}
                    </div>
                  )}
                </div>

                {/* Description Field */}
                <div className="dpt-fg" style={{ marginTop: 16 }}>
                  <label htmlFor="description" className="dpt-label">
                    Description
                  </label>
                  {isEditing ? (
                    <textarea
                      id="description"
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                      rows={6}
                      placeholder="Briefly describe this project type..."
                      className="dpt-textarea"
                    />
                  ) : (
                    <div className="dpt-view-desc">
                      {projectType.description ? (
                        projectType.description
                      ) : (
                        <span className="dpt-view-desc-empty">No description provided.</span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </form>
          </main>
        </div>

        {/* FOOTER */}
        <div className="dpt-footer">
          <span className="dpt-footer-hint">
            {isEditing ? "Make changes and click Update" : "Click Edit to modify this type"}
          </span>
          <div style={{ display: "flex", gap: "10px" }}>
            {!isEditing ? (
              <>
                <button 
                  type="button" 
                  className="dpt-btn dpt-btn-secondary" 
                  onClick={() => navigate("/project-types")}
                >
                  ? Back to List
                </button>
                <button 
                  type="button" 
                  className="dpt-btn dpt-btn-warning" 
                  onClick={() => setIsEditing(true)}
                >
                  ?? Edit Type
                </button>
              </>
            ) : (
              <>
                <button 
                  type="button" 
                  className="dpt-btn dpt-btn-secondary" 
                  onClick={() => {
                    setIsEditing(false);
                    setFormData({
                      project_type: projectType.project_type || "",
                      description: projectType.description || ""
                    });
                  }}
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button 
                  type="button" 
                  className="dpt-btn dpt-btn-primary" 
                  onClick={handleUpdate}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <span className="dpt-spinner"></span>
                      Updating...
                    </>
                  ) : (
                    <>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}>
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      Update Type
                    </>
                  )}
                </button>
              </>
            )}
          </div>
        </div>

      </div>
    </>
  );
};

export default DetailProjectType;




