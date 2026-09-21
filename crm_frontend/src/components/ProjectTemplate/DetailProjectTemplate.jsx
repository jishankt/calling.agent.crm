import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import { Pencil } from "lucide-react";

const DetailProjectTemplate = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [template, setTemplate] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    project_type: "",
  });
  const [tasks, setTasks] = useState([]);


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

  const [activeSection, setActiveSection] = useState("details");
  const [expandedSidebarItems, setExpandedSidebarItems] = useState({ 
    assignedTo: false, 
    attachments: false, 
    tags: false, 
    share: false 
  });

  const toggleSidebarItem = (key) => setExpandedSidebarItems(prev => ({ ...prev, [key]: !prev[key] }));

  useEffect(() => {
    const fetchTemplate = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/project-templates/${id}`);
        if (response.ok) {
          const data = await response.json();
          setTemplate(data);
          setFormData({
            name: data.name || "",
            project_type: data.project_type || "",
          });
          setTasks(data.tasks || []);
        } else {
          alert("Template not found");
          navigate("/project-templates");
        }
      } catch (error) {
        console.error("Failed to fetch template details", error);
      }
    };
    fetchTemplate();
  }, [id, navigate]);

  const handleFormChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleTaskChange = (index, field, value) => {
    const updatedTasks = [...tasks];
    updatedTasks[index][field] = value;
    setTasks(updatedTasks);
  };

  const addTaskRow = () => {
    setTasks([...tasks, { task: "", subject: "" }]);
  };

  const removeTaskRow = (index) => {
    if (tasks.length > 1) {
      setTasks(tasks.filter((_, i) => i !== index));
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    
    const payload = {
      name: formData.name,
      project_type: formData.project_type,
      tasks: tasks.filter(t => t.task.trim() !== "")
    };

    try {
      const response = await fetch(`${API_BASE_URL}/project-templates/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        const updatedData = await response.json();
        setTemplate(updatedData);
        setIsEditing(false);
        alert("Template updated successfully!");
      } else {
        const errorData = await response.json();
        alert(`Update Error: ${JSON.stringify(errorData)}`);
      }
    } catch (error) {
      console.error("Network error:", error);
      alert("Failed to connect to the server.");
    } finally {
      setIsLoading(false);
    }
  };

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
    .pt-btn-warning { background: #f59e0b; color: #ffffff; border: 1px solid transparent; }
    .pt-btn-warning:hover { background: #d97706; }
    .pt-btn-danger { background: #ef4444; color: #ffffff; border: 1px solid transparent; }
    .pt-btn-danger:hover { background: #dc2626; }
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
    .pt-two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 16px 20px; }
    .pt-fg { display: flex; flex-direction: column; gap: 6px; }
    .pt-label { font-size: 11px; font-weight: 700; color: #475569; text-transform: uppercase; letter-spacing: 0.5px; }
    .pt-star { color: #ef4444; }
    .pt-input { height: 38px; padding: 0 11px; border: 1px solid #cbd5e1; border-radius: 7px; font-size: 13.5px; font-family: 'DM Sans', sans-serif; color: #1e293b; background: #ffffff; outline: none; width: 100%; transition: border-color 0.15s, box-shadow 0.15s; }
    .pt-input:focus { border-color: #099268; box-shadow: 0 0 0 3px rgba(9,146,104,0.08); }
    .pt-input:disabled { background: #f8fafc; color: #64748b; cursor: not-allowed; }
    .pt-table-wrap { border: 1px solid #e2e8f0; border-radius: 8px; overflow-x: auto; }
    .pt-table { min-width: 400px; width: 100%; border-collapse: collapse; }
    .pt-table th { background: #f8fafc; padding: 10px 13px; font-size: 11.5px; font-weight: 600; color: #475569; border-bottom: 1px solid #e2e8f0; white-space: nowrap; text-align: left; }
    .pt-table td { padding: 7px 10px; border-bottom: 1px solid #f1f5f9; vertical-align: middle; }
    .pt-table tr:last-child td { border-bottom: none; }
    .pt-ti { width: 100%; height: 32px; padding: 0 9px; border: 1px solid transparent; border-radius: 6px; font-size: 13px; font-family: 'DM Sans', sans-serif; background: transparent; outline: none; color: #1e293b; transition: border-color 0.15s; }
    .pt-ti:hover, .pt-ti:focus { border-color: #cbd5e1; background: #ffffff; }
    .pt-ti:disabled { background: #f8fafc; color: #64748b; cursor: not-allowed; }
    .pt-table-actions { display: flex; justify-content: space-between; align-items: center; margin-top: 14px; flex-wrap: wrap; gap: 10px; }
    .pt-btn-ghost { background: #ffffff; border: 1px solid #e2e8f0; color: #475569; padding: 5px 13px; border-radius: 6px; font-size: 12.5px; font-weight: 500; cursor: pointer; transition: all 0.15s; font-family: 'DM Sans', sans-serif; }
    .pt-btn-ghost:hover { background: #f8fafc; border-color: #94a3b8; }
    .pt-btn-ghost:disabled { opacity: 0.5; cursor: not-allowed; }
    .pt-footer { height: 62px; padding: 0 32px; border-top: 1px solid #e2e8f0; background: #ffffff; display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; }
    .pt-footer-hint { font-size: 12px; color: #94a3b8; font-weight: 500; }
    .pt-del-btn { cursor: pointer; color: #cbd5e1; font-size: 15px; font-weight: 700; display: flex; align-items: center; justify-content: center; transition: color 0.15s; background: none; border: none; padding: 4px; border-radius: 4px; }
    .pt-del-btn:hover { color: #ef4444; background: #fef2f2; }
    .pt-del-btn:disabled { opacity: 0.3; cursor: not-allowed; }
    .pt-status-badge { display: inline-flex; align-items: center; gap: 6px; padding: 4px 12px; border-radius: 20px; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.3px; }
    .pt-status-badge.view { background: #e0f2fe; color: #0284c7; }
    .pt-status-badge.edit { background: #fef3c7; color: #d97706; }
    .pt-spinner { display: inline-block; width: 16px; height: 16px; border: 2px solid #ffffff; border-top-color: transparent; border-radius: 50%; animation: pt-spin 0.6s linear infinite; }
    @keyframes pt-spin { to { transform: rotate(360deg); } }
    @media (max-width: 768px) { 
      .pt-sidebar { display: none; } 
      .pt-main { padding: 16px; }
      .pt-two-col { grid-template-columns: 1fr; }
      .pt-topbar-title { font-size: 13px; }
      .pt-topbar-sub { display: none; }
    }
  `;

  // Loading state - render after all hooks are declared
  if (!template) {
    return (
      <>
        <style>{css}</style>
        <div className="pt-shell">
          <div className="pt-main" style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "60vh" }}>
            <div style={{ textAlign: "center", color: "#94a3b8" }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>📦</div>
              <div style={{ fontSize: 16, fontWeight: 500 }}>Loading template details...</div>
            </div>
          </div>
        </div>
      </>
    );
  }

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
              {isEditing ? `Edit ${getDoctypeAlias('Project Template')}` : `${getDoctypeAlias('Project Template')} Details`}
              <span className="pt-topbar-sub">
                {isEditing ? "— Update fields" : `— #${template.id}`}
              </span>
            </span>
          </div>

          <div className="pt-topbar-right">
            {!isEditing ? (
              <>
                <button 
                  type="button" 
                  className="pt-btn pt-btn-warning" 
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
                  className="pt-btn pt-btn-secondary" 
                  onClick={() => navigate("/project-templates")}
                >
                  Back
                </button>
              </>
            ) : (
              <>
                <span className="pt-status-badge edit" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}><Pencil size={12} /> Editing</span>
                <button 
                  type="button" 
                  className="pt-btn pt-btn-secondary" 
                  onClick={() => {
                    setIsEditing(false);
                    setFormData({
                      name: template.name || "",
                      project_type: template.project_type || "",
                    });
                    setTasks(template.tasks || []);
                  }}
                  disabled={isLoading}
                >
                  Cancel
                </button>
                <button 
                  type="button" 
                  className="pt-btn pt-btn-primary" 
                  onClick={handleUpdate}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <span className="pt-spinner"></span>
                      Saving...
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
            <button type="button" className="pt-btn-icon">✕</button>
            <button type="button" className="pt-btn-icon" onClick={() => navigate("/project-templates")}>✕</button>
          </div>
        </div>

        {/* body */}
        <div className="pt-body">

          {/* SIDEBAR */}
          <aside className="pt-sidebar">
            <div className="pt-avatar-block">
              <div className="pt-avatar">{getInitials(formData.name || template.name)}</div>
              <div className="pt-avatar-name">{formData.name || template.name}</div>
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
            <form onSubmit={handleUpdate}>
              {/* 1. General Details */}
              <div className="pt-card">
                <div className="pt-card-header">
                  <div className="pt-section-badge">1</div>
                  <span className="pt-card-title"> {getDoctypeAlias('General')} Details </span>
                  <span style={{ marginLeft: "auto", fontSize: 11, color: "#94a3b8" }}>
                    Template #{template.id}
                  </span>
                </div>
                <div className="pt-two-col">
                  <div className="pt-fg">
                    <label className="pt-label">Name <span className="pt-star">*</span></label>
                    <input
                      type="text"
                      name="name"
                      required
                      value={formData.name}
                      onChange={handleFormChange}
                      disabled={!isEditing}
                      className="pt-input"
                      placeholder="Enter template name..."
                    />
                  </div>
                  <div className="pt-fg">
                    <label className="pt-label">Project Type</label>
                    <input
                      type="text"
                      name="project_type"
                      value={formData.project_type}
                      onChange={handleFormChange}
                      disabled={!isEditing}
                      className="pt-input"
                      placeholder="e.g., Development, Design, Marketing..."
                    />
                  </div>
                </div>
              </div>

              {/* 2. Template Tasks */}
              <div className="pt-card">
                <div className="pt-card-header">
                  <div className="pt-section-badge">2</div>
                  <span className="pt-card-title">Template Tasks</span>
                  <span style={{ marginLeft: "auto", fontSize: 11, color: "#94a3b8" }}>
                    {tasks.length} task{tasks.length > 1 ? 's' : ''}
                  </span>
                </div>
                <div className="pt-table-wrap">
                  <table className="pt-table">
                    <thead>
                      <tr>
                        <th style={{ width: "45%" }}>Task <span className="pt-star">*</span></th>
                        <th style={{ width: "45%" }}>Subject</th>
                        <th style={{ width: "10%", textAlign: "center" }}>✕</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tasks.map((row, index) => (
                        <tr key={index}>
                          <td>
                            <input
                              type="text"
                              required
                              value={row.task || ""}
                              onChange={(e) => handleTaskChange(index, "task", e.target.value)}
                              disabled={!isEditing}
                              className="pt-ti"
                              placeholder="Task Name"
                            />
                          </td>
                          <td>
                            <input
                              type="text"
                              value={row.subject || ""}
                              onChange={(e) => handleTaskChange(index, "subject", e.target.value)}
                              disabled={!isEditing}
                              className="pt-ti"
                              placeholder="Optional Subject"
                            />
                          </td>
                          <td style={{ textAlign: "center" }}>
                            <button
                              type="button"
                              onClick={() => removeTaskRow(index)}
                              disabled={!isEditing || tasks.length <= 1}
                              className="pt-del-btn"
                            >
                              ?
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="pt-table-actions">
                  <button
                    type="button"
                    className="pt-btn-ghost"
                    onClick={addTaskRow}
                    disabled={!isEditing}
                  >
                    + Add Task Row
                  </button>
                  {isEditing && (
                    <span className="pt-footer-hint">Add or remove tasks as needed</span>
                  )}
                  {!isEditing && (
                    <span className="pt-footer-hint">Click "Edit" to modify tasks</span>
                  )}
                </div>
              </div>
            </form>
          </main>
        </div>

        {/* FOOTER */}
        <div className="pt-footer">
          <span className="pt-footer-hint">
            {isEditing ? "Make changes and click Update" : "Press Ctrl+E to edit"}
          </span>
          <div style={{ display: "flex", gap: "10px" }}>
            {!isEditing ? (
              <>
                <button 
                  type="button" 
                  className="pt-btn pt-btn-secondary" 
                  onClick={() => navigate("/project-templates")}
                >
                  ? Back to List
                </button>
                <button 
                  type="button" 
                  className="pt-btn pt-btn-warning" 
                  onClick={() => setIsEditing(true)}
                >
                  ?? Edit Template
                </button>
              </>
            ) : (
              <>
                <button 
                  type="button" 
                  className="pt-btn pt-btn-secondary" 
                  onClick={() => {
                    setIsEditing(false);
                    setFormData({
                      name: template.name || "",
                      project_type: template.project_type || "",
                    });
                    setTasks(template.tasks || []);
                  }}
                  disabled={isLoading}
                >
                  Cancel
                </button>
                <button 
                  type="button" 
                  className="pt-btn pt-btn-primary" 
                  onClick={handleUpdate}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <span className="pt-spinner"></span>
                      Updating...
                    </>
                  ) : (
                    <>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}>
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      Update Template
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

export default DetailProjectTemplate;



