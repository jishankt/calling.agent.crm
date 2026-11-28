import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import { Eye, Edit3, ArrowLeft } from "lucide-react";

const DetailTerms = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [term, setTerm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    terms_and_conditions: ""
  });
  const [tcActiveFormats, setTcActiveFormats] = useState({ 
    bold: false, 
    italic: false, 
    underline: false 
  });
  const tcEditorRef = useRef(null);


  useEffect(() => {
    const token = localStorage.getItem('access_token');
    fetch(`${API_BASE_URL}/terms/${id}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => {
        if (!res.ok) throw new Error("Term not found");
        return res.json();
      })
      .then(data => {
        setTerm(data);
        setFormData({
          title: data.title || "",
          terms_and_conditions: data.terms_and_conditions || ""
        });
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
        navigate("/terms");
      });
  }, [id, navigate]);

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const execTcFormat = (cmd) => { 
    document.execCommand(cmd, false, null); 
    tcEditorRef.current?.focus(); 
    updateTcFormats(); 
  };

  const updateTcFormats = () => setTcActiveFormats({ 
    bold: document.queryCommandState("bold"), 
    italic: document.queryCommandState("italic"), 
    underline: document.queryCommandState("underline") 
  });

  const handleUpdate = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const content = tcEditorRef.current?.innerHTML || formData.terms_and_conditions;

    if (!formData.title || !content || content === '<br>') {
      alert("Please fill out all required fields.");
      setIsSubmitting(false);
      return;
    }

    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/terms/${id}`, {
        method: "PUT",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          title: formData.title.trim(),
          terms_and_conditions: content.trim()
        }),
      });

      if (!response.ok) throw new Error("Failed to update term");

      const updatedData = await response.json();
      setTerm(updatedData);
      setFormData({
        title: updatedData.title || "",
        terms_and_conditions: updatedData.terms_and_conditions || ""
      });
      setIsEditing(false);
      alert("Terms updated successfully!");
    } catch (error) {
      console.error("Error:", error);
      alert("Failed to update term: " + error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Get initials for avatar
  const getInitials = (name) => {
    if (!name) return "TC";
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

  if (loading) {
    return (
      <div className="dt-shell">
        <div className="dt-main" style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "60vh" }}>
          <div style={{ textAlign: "center", color: "#94a3b8" }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>📦</div>
            <div style={{ fontSize: 16, fontWeight: 500 }}>Loading term details...</div>
          </div>
        </div>
      </div>
    );
  }

  if (!term) {
    return (
      <div className="dt-shell">
        <div className="dt-main" style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "60vh" }}>
          <div style={{ textAlign: "center", color: "#94a3b8" }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>📦</div>
            <div style={{ fontSize: 16, fontWeight: 500 }}>Term not found</div>
            <button 
              className="dt-btn dt-btn-primary" 
              onClick={() => navigate("/terms")}
              style={{ marginTop: 16 }}
            >
              Back to List
            </button>
          </div>
        </div>
      </div>
    );
  }

  const css = `
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600;700&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    .dt-shell { background: #f4f5fa; min-height: 100vh; display: flex; flex-direction: column; font-family: 'DM Sans', sans-serif; }
    .dt-topbar { height: 58px; padding: 0 24px; border-bottom: 1px solid #e2e8f0; background: #ffffff; display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; z-index: 20; }
    .dt-topbar-left { display: flex; align-items: center; gap: 12px; }
    .dt-topbar-icon { width: 32px; height: 32px; border-radius: 8px; background: linear-gradient(135deg, #0e8a66, #0a6b50); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .dt-topbar-title { font-family: 'Sora', sans-serif; font-size: 15px; font-weight: 600; color: #1c1b2e; }
    .dt-topbar-sub { font-size: 12px; color: #9b98b8; font-weight: 400; margin-left: 6px; }
    .dt-topbar-right { display: flex; align-items: center; gap: 10px; }
    .dt-btn { height: 36px; padding: 0 18px; border-radius: 7px; font-size: 13.5px; font-weight: 600; cursor: pointer; font-family: 'DM Sans', sans-serif; transition: all 0.18s; border: none; display: flex; align-items: center; gap: 7px; outline: none; }
    .dt-btn-secondary { background: #ffffff; border: 1px solid #cbd5e1; color: #475569; }
    .dt-btn-secondary:hover { background: #f8fafc; border-color: #94a3b8; }
    .dt-btn-primary { background: #099268; color: #ffffff; border: 1px solid transparent; }
    .dt-btn-primary:hover { background: #087f5b; }
    .dt-btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }
    .dt-btn-warning { background: #f59e0b; color: #ffffff; border: 1px solid transparent; }
    .dt-btn-warning:hover { background: #d97706; }
    .dt-btn-icon { width: 36px; height: 36px; padding: 0; border-radius: 7px; background: #ffffff; border: 1px solid #e2e8f0; color: #64748b; font-size: 17px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.18s; }
    .dt-btn-icon:hover { background: #f8fafc; color: #1e293b; }
    .dt-body { flex: 1; display: flex; overflow: hidden; }
    .dt-sidebar { width: 220px; flex-shrink: 0; background: #ffffff; border-right: 1px solid #e2e8f0; display: flex; flex-direction: column; overflow-y: auto; padding-bottom: 24px; }
    .dt-sidebar::-webkit-scrollbar { width: 4px; }
    .dt-sidebar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 4px; }
    .dt-avatar-block { padding: 28px 20px 20px; display: flex; flex-direction: column; align-items: center; gap: 8px; border-bottom: 1px solid #f1f5f9; }
    .dt-avatar { width: 80px; height: 80px; border-radius: 16px; background: #e2e8f0; display: flex; align-items: center; justify-content: center; font-family: 'Sora', sans-serif; font-size: 22px; font-weight: 700; color: #64748b; letter-spacing: 1px; flex-shrink: 0; }
    .dt-avatar-name { font-size: 12.5px; font-weight: 600; color: #475569; text-align: center; word-break: break-all; }
    .dt-nav { padding: 14px 10px 0; }
    .dt-nav-link { display: flex; align-items: center; gap: 9px; padding: 9px 12px; border-radius: 8px; font-size: 13.5px; font-weight: 500; color: #64748b; cursor: pointer; transition: all 0.15s; border: none; background: transparent; width: 100%; text-align: left; position: relative; }
    .dt-nav-link:hover { background: #f8fafc; color: #1e293b; }
    .dt-nav-link.active { background: #f0fdf9; color: #099268; font-weight: 600; }
    .dt-nav-link.active::before { content: ''; position: absolute; left: 0; top: 6px; bottom: 6px; width: 3px; background: #099268; border-radius: 0 3px 3px 0; }
    .dt-nav-link-dot { width: 6px; height: 6px; border-radius: 50%; background: currentColor; flex-shrink: 0; opacity: 0.5; }
    .dt-nav-link.active .dt-nav-link-dot { opacity: 1; }
    .dt-meta-divider { height: 1px; background: #f1f5f9; margin: 14px 10px; }
    .dt-meta-item { display: flex; align-items: center; justify-content: space-between; padding: 8px 14px; cursor: pointer; transition: background 0.15s; border-radius: 8px; margin: 1px 6px; }
    .dt-meta-item:hover { background: #f8fafc; }
    .dt-meta-item-left { display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 500; color: #475569; }
    .dt-meta-add { width: 22px; height: 22px; border-radius: 6px; background: #f1f5f9; display: flex; align-items: center; justify-content: center; color: #64748b; font-size: 14px; font-weight: 700; transition: all 0.15s; flex-shrink: 0; border: none; cursor: pointer; }
    .dt-meta-add:hover { background: #e2e8f0; color: #1e293b; }
    .dt-meta-expand { padding: 6px 20px 10px; font-size: 12px; color: #94a3b8; font-style: italic; }
    .dt-main { flex: 1; overflow-y: auto; padding: 28px 32px 40px; background: #f4f5fa; }
    .dt-main::-webkit-scrollbar { width: 6px; }
    .dt-main::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
    .dt-card { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px; box-shadow: 0 1px 3px rgba(15,23,42,0.04); margin-bottom: 16px; overflow: visible; }
    .dt-card-header { display: flex; align-items: center; gap: 12px; margin-bottom: 20px; padding-bottom: 14px; border-bottom: 1px solid #f1f5f9; }
    .dt-section-badge { background: #eff6ff; color: #2563eb; border: 1px solid #dbeafe; width: 28px; height: 28px; border-radius: 8px; font-size: 12px; font-weight: 700; font-family: 'Sora', sans-serif; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .dt-card-title { font-family: 'Sora', sans-serif; font-size: 14.5px; font-weight: 700; color: #0f172a; }
    .dt-fg { display: flex; flex-direction: column; gap: 6px; }
    .dt-label { font-size: 11px; font-weight: 700; color: #475569; text-transform: uppercase; letter-spacing: 0.5px; }
    .dt-star { color: #ef4444; }
    .dt-input { height: 38px; padding: 0 11px; border: 1px solid #cbd5e1; border-radius: 7px; font-size: 13.5px; font-family: 'DM Sans', sans-serif; color: #1e293b; background: #ffffff; outline: none; width: 100%; transition: border-color 0.15s, box-shadow 0.15s; }
    .dt-input:focus { border-color: #099268; box-shadow: 0 0 0 3px rgba(9,146,104,0.08); }
    .dt-input:disabled { background: #f8fafc; color: #64748b; cursor: not-allowed; }
    .dt-editor-wrapper { border: 1px solid #cbd5e1; border-radius: 7px; overflow: hidden; transition: border-color 0.15s, box-shadow 0.15s; }
    .dt-editor-wrapper:focus-within { border-color: #099268; box-shadow: 0 0 0 3px rgba(9,146,104,0.08); }
    .dt-editor-wrapper.disabled { opacity: 0.7; cursor: not-allowed; }
    .dt-editor-toolbar { background: #f8fafc; padding: 6px 10px; border-bottom: 1px solid #e2e8f0; display: flex; align-items: center; gap: 4px; flex-wrap: wrap; }
    .dt-editor-toolbar select { height: 26px; font-size: 12px; border: 1px solid #e2e8f0; border-radius: 4px; background: #fff; color: #475569; padding: 0 6px; cursor: pointer; outline: none; }
    .dt-editor-toolbar select:focus { border-color: #099268; }
    .dt-editor-toolbar .divider { width: 1px; height: 18px; background: #e2e8f0; margin: 0 4px; }
    .dt-editor-toolbar button { width: 26px; height: 26px; border: 1px solid transparent; border-radius: 4px; background: transparent; color: #475569; cursor: pointer; font-size: 12.5px; display: flex; align-items: center; justify-content: center; transition: all 0.15s; }
    .dt-editor-toolbar button:hover { background: #e0f2fe; color: #0284c7; }
    .dt-editor-toolbar button.active { background: #e0f2fe; color: #0284c7; }
    .dt-editor-toolbar button:disabled { opacity: 0.4; cursor: not-allowed; }
    .dt-editor-content { min-height: 250px; padding: 12px 14px; font-size: 13.5px; font-family: 'DM Sans', sans-serif; color: #1e293b; outline: none; line-height: 1.7; cursor: text; background: #ffffff; }
    .dt-editor-content:empty::before { content: 'Enter your terms and conditions here...'; color: #94a3b8; }
    .dt-editor-content:disabled { background: #f8fafc; cursor: not-allowed; }
    .dt-editor-content ul, .dt-editor-content ol { padding-left: 20px; margin: 8px 0; }
    .dt-editor-content h1 { font-size: 24px; font-weight: 700; margin: 12px 0 8px; }
    .dt-editor-content h2 { font-size: 20px; font-weight: 600; margin: 10px 0 6px; }
    .dt-editor-content h3 { font-size: 17px; font-weight: 600; margin: 8px 0 4px; }
    .dt-footer { height: 62px; padding: 0 32px; border-top: 1px solid #e2e8f0; background: #ffffff; display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; }
    .dt-footer-hint { font-size: 12px; color: #94a3b8; font-weight: 500; }
    .dt-status-badge { display: inline-flex; align-items: center; gap: 6px; padding: 4px 12px; border-radius: 20px; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.3px; }
    .dt-status-badge.view { background: #e0f2fe; color: #0284c7; }
    .dt-status-badge.edit { background: #fef3c7; color: #d97706; }
    .dt-spinner { display: inline-block; width: 16px; height: 16px; border: 2px solid #ffffff; border-top-color: transparent; border-radius: 50%; animation: spin 0.6s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
    @media (max-width: 768px) { 
      .dt-sidebar { display: none; } 
      .dt-main { padding: 16px; }
      .dt-topbar-title { font-size: 13px; }
      .dt-topbar-sub { display: none; }
    }
  `;

  return (
    <>
      <style>{css}</style>
      <div className="dt-shell">

        {/* TOP BAR */}
        <div className="dt-topbar">
          <div className="dt-topbar-left">
            <div className="dt-topbar-icon">
              <svg viewBox="0 0 24 24" style={{ width: 15, height: 15, stroke: "#fff", fill: "none", strokeWidth: 2 }}>
                <path d="M9 11l3 3L22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
              </svg>
            </div>
            <span className="dt-topbar-title">
              {isEditing ? "Edit Terms & Conditions" : "Terms & Conditions Details"}
              <span className="dt-topbar-sub">
                {isEditing ? "— Update fields" : `— #${term.id}`}
              </span>
            </span>
          </div>

          <div className="dt-topbar-right">
            {!isEditing ? (
              <>
                <span className="dt-status-badge view"><Eye size={16} /> View Mode</span>
                <button 
                  type="button" 
                  className="dt-btn dt-btn-warning" 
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
                  className="dt-btn dt-btn-secondary" 
                  onClick={() => navigate("/terms")}
                >
                  Back
                </button>
              </>
            ) : (
              <>
                <span className="dt-status-badge edit"><Edit3 size={16} /> Editing</span>
                <button 
                  type="button" 
                  className="dt-btn dt-btn-secondary" 
                  onClick={() => {
                    setIsEditing(false);
                    setFormData({
                      title: term.title || "",
                      terms_and_conditions: term.terms_and_conditions || ""
                    });
                    if (tcEditorRef.current) {
                      tcEditorRef.current.innerHTML = term.terms_and_conditions || "";
                    }
                  }}
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button 
                  type="button" 
                  className="dt-btn dt-btn-primary" 
                  onClick={handleUpdate}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <span className="dt-spinner"></span>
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
            <button type="button" className="dt-btn-icon">✕</button>
            <button type="button" className="dt-btn-icon" onClick={() => navigate("/terms")}>✕</button>
          </div>
        </div>

        {/* body */}
        <div className="dt-body">

          {/* SIDEBAR */}
          <aside className="dt-sidebar">
            <div className="dt-avatar-block">
              <div className="dt-avatar">{getInitials(formData.title || term.title)}</div>
              <div className="dt-avatar-name">{formData.title || term.title}</div>
            </div>
            <div className="dt-nav">
              {navLinks.map(link => (
                <button
                  key={link.key}
                  className={`dt-nav-link${activeSection === link.key ? " active" : ""}`}
                  onClick={() => setActiveSection(link.key)}
                >
                  <span className="dt-nav-link-dot" />
                  {link.label}
                </button>
              ))}
            </div>
            <div className="dt-meta-divider" />
            {metaItems.map(item => (
              <div key={item.key}>
                <div className="dt-meta-item" onClick={() => toggleSidebarItem(item.key)}>
                  <div className="dt-meta-item-left">{item.label}</div>
                  <button className="dt-meta-add" onClick={e => { e.stopPropagation(); toggleSidebarItem(item.key); }}>
                    {expandedSidebarItems[item.key] ? "-" : "+"}
                  </button>
                </div>
                {expandedSidebarItems[item.key] && (
                  <div className="dt-meta-expand">No {item.label.toLowerCase()} yet.</div>
                )}
              </div>
            ))}
          </aside>

          {/* MAIN */}
          <main className="dt-main">
            <form onSubmit={handleUpdate}>
              {/* 1. General Details */}
              <div className="dt-card">
                <div className="dt-card-header">
                  <div className="dt-section-badge">01</div>
                  <span className="dt-card-title"> {getDoctypeAlias('General')} Details </span>
                  <span style={{ marginLeft: "auto", fontSize: 11, color: "#94a3b8" }}>
                    Term #{term.id}
                  </span>
                </div>
                <div className="dt-fg">
                  <label className="dt-label">Title <span className="dt-star">*</span></label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleFormChange}
                    disabled={!isEditing}
                    className="dt-input"
                    placeholder="Enter term title..."
                  />
                </div>
              </div>

              {/* 2. Terms Content */}
              <div className="dt-card">
                <div className="dt-card-header">
                  <div className="dt-section-badge">02</div>
                  <span className="dt-card-title">Terms Content</span>
                  <span style={{ marginLeft: "auto", fontSize: 11, color: "#94a3b8" }}>
                    {isEditing ? "Edit mode" : "View mode"}
                  </span>
                </div>
                <div className="dt-fg">
                  <label className="dt-label">Terms and Conditions Body <span className="dt-star">*</span></label>
                  
                  <div className={`dt-editor-wrapper ${!isEditing ? 'disabled' : ''}`}>
                    {/* Toolbar */}
                    <div className="dt-editor-toolbar">
                      <select 
                        onChange={e => { 
                          document.execCommand("formatBlock", false, e.target.value); 
                          tcEditorRef.current?.focus(); 
                        }} 
                        defaultValue="p"
                        disabled={!isEditing}
                      >
                        <option value="p">Normal</option>
                        <option value="h1">Heading 1</option>
                        <option value="h2">Heading 2</option>
                        <option value="h3">Heading 3</option>
                      </select>
                      
                      <div className="divider" />
                      
                      {[
                        { cmd: "bold", icon: "B", style: { fontWeight: 700 }, title: "Bold" },
                        { cmd: "italic", icon: "I", style: { fontStyle: "italic" }, title: "Italic" },
                        { cmd: "underline", icon: "U", style: { textDecoration: "underline" }, title: "Underline" },
                        { cmd: "strikeThrough", icon: "S", style: { textDecoration: "line-through" }, title: "Strikethrough" },
                      ].map(({ cmd, icon, style, title }) => (
                        <button
                          key={cmd}
                          type="button"
                          title={title}
                          onMouseDown={e => { e.preventDefault(); if (isEditing) execTcFormat(cmd); }}
                          className={tcActiveFormats[cmd] ? "active" : ""}
                          style={{ ...style }}
                          disabled={!isEditing}
                        >
                          {icon}
                        </button>
                      ))}
                      
                      <div className="divider" />
                      
                      {[
                        { cmd: "insertUnorderedList", icon: "=", title: "Bullet List" },
                        { cmd: "insertOrderedList", icon: "1.", title: "Ordered List" },
                      ].map(({ cmd, icon, title }) => (
                        <button
                          key={cmd}
                          type="button"
                          title={title}
                          onMouseDown={e => { e.preventDefault(); if (isEditing) document.execCommand(cmd, false, null); tcEditorRef.current?.focus(); }}
                          disabled={!isEditing}
                        >
                          {icon}
                        </button>
                      ))}
                      
                      <div className="divider" />
                      
                      {[
                        { cmd: "outdent", icon: "?", title: "Outdent" },
                        { cmd: "indent", icon: "?", title: "Indent" },
                      ].map(({ cmd, icon, title }) => (
                        <button
                          key={cmd}
                          type="button"
                          title={title}
                          onMouseDown={e => { e.preventDefault(); if (isEditing) document.execCommand(cmd, false, null); tcEditorRef.current?.focus(); }}
                          disabled={!isEditing}
                        >
                          {icon}
                        </button>
                      ))}
                      
                      <div className="divider" />
                      
                      {[
                        { cmd: "justifyLeft", icon: "?", title: "Align Left" },
                        { cmd: "justifyCenter", icon: "?", title: "Center" },
                        { cmd: "justifyRight", icon: "?", title: "Align Right" },
                      ].map(({ cmd, icon, title }) => (
                        <button
                          key={cmd}
                          type="button"
                          title={title}
                          onMouseDown={e => { e.preventDefault(); if (isEditing) document.execCommand(cmd, false, null); tcEditorRef.current?.focus(); }}
                          disabled={!isEditing}
                        >
                          {icon}
                        </button>
                      ))}
                    </div>
                    
                    {/* Editor Content */}
                    <div
                      ref={tcEditorRef}
                      contentEditable={isEditing}
                      suppressContentEditableWarning
                      onInput={updateTcFormats}
                      onKeyUp={updateTcFormats}
                      onMouseUp={updateTcFormats}
                      className="dt-editor-content"
                      onFocus={e => { e.currentTarget.parentElement.style.borderColor = "#099268"; }}
                      onBlur={e => { e.currentTarget.parentElement.style.borderColor = "#cbd5e1"; }}
                      dangerouslySetInnerHTML={{ __html: formData.terms_and_conditions }}
                    />
                  </div>
                </div>
              </div>
            </form>
          </main>
        </div>

        {/* FOOTER */}
        <div className="dt-footer">
          <span className="dt-footer-hint">
            {isEditing ? "Make changes and click Update" : "Click Edit to modify this term"}
          </span>
          <div style={{ display: "flex", gap: "10px" }}>
            {!isEditing ? (
              <>
                <button 
                  type="button" 
                  className="dt-btn dt-btn-secondary" 
                  onClick={() => navigate("/terms")}
                >
                  <ArrowLeft size={16} /> Back to List
                </button>
                <button 
                  type="button" 
                  className="dt-btn dt-btn-warning" 
                  onClick={() => setIsEditing(true)}
                >
                  <Edit3 size={16} /> Edit Term
                </button>
              </>
            ) : (
              <>
                <button 
                  type="button" 
                  className="dt-btn dt-btn-secondary" 
                  onClick={() => {
                    setIsEditing(false);
                    setFormData({
                      title: term.title || "",
                      terms_and_conditions: term.terms_and_conditions || ""
                    });
                    if (tcEditorRef.current) {
                      tcEditorRef.current.innerHTML = term.terms_and_conditions || "";
                    }
                  }}
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button 
                  type="button" 
                  className="dt-btn dt-btn-primary" 
                  onClick={handleUpdate}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <span className="dt-spinner"></span>
                      Updating...
                    </>
                  ) : (
                    <>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 14, height: 14 }}>
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      Update Term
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

export default DetailTerms;



