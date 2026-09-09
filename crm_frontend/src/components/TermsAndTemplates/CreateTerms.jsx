import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";

const CreateTerms = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    terms_and_conditions: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [activeSection, setActiveSection] = useState("details");
  const [expandedSidebarItems, setExpandedSidebarItems] = useState({ 
    assignedTo: false, 
    attachments: false, 
    tags: false, 
    share: false 
  });
  const [tcActiveFormats, setTcActiveFormats] = useState({ 
    bold: false, 
    italic: false, 
    underline: false 
  });
  const tcEditorRef = useRef(null);


  const toggleSidebarItem = (key) => setExpandedSidebarItems(prev => ({ ...prev, [key]: !prev[key] }));

  const handleInputChange = (e) => {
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

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    
    // Get content from editor
    const content = tcEditorRef.current?.innerHTML || formData.terms_and_conditions;
    
    if (!formData.title || !content || content === '<br>') {
      setMessage({ type: 'error', text: 'Please fill out all required fields.' });
      return;
    }

    setIsSubmitting(true);
    setMessage({ type: '', text: '' });

    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`${API_BASE_URL}/terms/`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({
          title: formData.title,
          terms_and_conditions: content
        }),
      });

      if (!response.ok) throw new Error('Failed to create Terms and Conditions');

      setMessage({ type: 'success', text: 'Terms and Conditions saved successfully!' });
      sessionStorage.setItem('newlyCreatedTerms', formData.title);
      
      setTimeout(() => {
        navigate(-1);
      }, 1500);
    } catch (error) {
      setMessage({ type: 'error', text: error.message || 'An unexpected error occurred.' });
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

  const css = `
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=DM+Sans:wght@400;500;600;700&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    .tc-shell { background: #f4f5fa; min-height: 100vh; display: flex; flex-direction: column; font-family: 'DM Sans', sans-serif; }
    .tc-topbar { height: 58px; padding: 0 24px; border-bottom: 1px solid #e2e8f0; background: #ffffff; display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; z-index: 20; }
    .tc-topbar-left { display: flex; align-items: center; gap: 12px; }
    .tc-topbar-icon { width: 32px; height: 32px; border-radius: 8px; background: linear-gradient(135deg, #0e8a66, #0a6b50); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .tc-topbar-title { font-family: 'Sora', sans-serif; font-size: 15px; font-weight: 600; color: #1c1b2e; }
    .tc-topbar-sub { font-size: 12px; color: #9b98b8; font-weight: 400; margin-left: 6px; }
    .tc-topbar-right { display: flex; align-items: center; gap: 10px; }
    .tc-btn { height: 36px; padding: 0 18px; border-radius: 7px; font-size: 13.5px; font-weight: 600; cursor: pointer; font-family: 'DM Sans', sans-serif; transition: all 0.18s; border: none; display: flex; align-items: center; gap: 7px; outline: none; }
    .tc-btn-secondary { background: #ffffff; border: 1px solid #cbd5e1; color: #475569; }
    .tc-btn-secondary:hover { background: #f8fafc; border-color: #94a3b8; }
    .tc-btn-primary { background: #099268; color: #ffffff; border: 1px solid transparent; }
    .tc-btn-primary:hover { background: #087f5b; }
    .tc-btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }
    .tc-btn-icon { width: 36px; height: 36px; padding: 0; border-radius: 7px; background: #ffffff; border: 1px solid #e2e8f0; color: #64748b; font-size: 17px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.18s; }
    .tc-btn-icon:hover { background: #f8fafc; color: #1e293b; }
    .tc-body { flex: 1; display: flex; overflow: hidden; }
    .tc-sidebar { width: 220px; flex-shrink: 0; background: #ffffff; border-right: 1px solid #e2e8f0; display: flex; flex-direction: column; overflow-y: auto; padding-bottom: 24px; }
    .tc-sidebar::-webkit-scrollbar { width: 4px; }
    .tc-sidebar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 4px; }
    .tc-avatar-block { padding: 28px 20px 20px; display: flex; flex-direction: column; align-items: center; gap: 8px; border-bottom: 1px solid #f1f5f9; }
    .tc-avatar { width: 80px; height: 80px; border-radius: 16px; background: #e2e8f0; display: flex; align-items: center; justify-content: center; font-family: 'Sora', sans-serif; font-size: 22px; font-weight: 700; color: #64748b; letter-spacing: 1px; flex-shrink: 0; }
    .tc-avatar-name { font-size: 12.5px; font-weight: 600; color: #475569; text-align: center; word-break: break-all; }
    .tc-nav { padding: 14px 10px 0; }
    .tc-nav-link { display: flex; align-items: center; gap: 9px; padding: 9px 12px; border-radius: 8px; font-size: 13.5px; font-weight: 500; color: #64748b; cursor: pointer; transition: all 0.15s; border: none; background: transparent; width: 100%; text-align: left; position: relative; }
    .tc-nav-link:hover { background: #f8fafc; color: #1e293b; }
    .tc-nav-link.active { background: #f0fdf9; color: #099268; font-weight: 600; }
    .tc-nav-link.active::before { content: ''; position: absolute; left: 0; top: 6px; bottom: 6px; width: 3px; background: #099268; border-radius: 0 3px 3px 0; }
    .tc-nav-link-dot { width: 6px; height: 6px; border-radius: 50%; background: currentColor; flex-shrink: 0; opacity: 0.5; }
    .tc-nav-link.active .tc-nav-link-dot { opacity: 1; }
    .tc-meta-divider { height: 1px; background: #f1f5f9; margin: 14px 10px; }
    .tc-meta-item { display: flex; align-items: center; justify-content: space-between; padding: 8px 14px; cursor: pointer; transition: background 0.15s; border-radius: 8px; margin: 1px 6px; }
    .tc-meta-item:hover { background: #f8fafc; }
    .tc-meta-item-left { display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 500; color: #475569; }
    .tc-meta-add { width: 22px; height: 22px; border-radius: 6px; background: #f1f5f9; display: flex; align-items: center; justify-content: center; color: #64748b; font-size: 14px; font-weight: 700; transition: all 0.15s; flex-shrink: 0; border: none; cursor: pointer; }
    .tc-meta-add:hover { background: #e2e8f0; color: #1e293b; }
    .tc-meta-expand { padding: 6px 20px 10px; font-size: 12px; color: #94a3b8; font-style: italic; }
    .tc-main { flex: 1; overflow-y: auto; padding: 28px 32px 40px; background: #f4f5fa; }
    .tc-main::-webkit-scrollbar { width: 6px; }
    .tc-main::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
    .tc-card { background: #ffffff; border: 1px solid #e9ecf2; border-radius: 12px; padding: 24px; box-shadow: 0 2px 8px rgba(15,14,30,0.03); margin-bottom: 20px; }
    .tc-card-header { display: flex; align-items: center; gap: 12px; margin-bottom: 22px; padding-bottom: 14px; border-bottom: 1px solid #f1f5f9; }
    .tc-section-badge { background: #099268; color: #fff; width: 24px; height: 24px; border-radius: 50%; font-size: 12px; font-weight: 700; font-family: 'Sora', sans-serif; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .tc-card-title { font-family: 'Sora', sans-serif; font-size: 14.5px; font-weight: 700; color: #0f172a; }
    .tc-fg { display: flex; flex-direction: column; gap: 6px; margin-bottom: 16px; }
    .tc-label { font-size: 11px; font-weight: 700; color: #475569; text-transform: uppercase; letter-spacing: 0.5px; }
    .tc-star { color: #ef4444; }
    .tc-input { height: 38px; padding: 0 11px; border: 1px solid #cbd5e1; border-radius: 7px; font-size: 13.5px; font-family: 'DM Sans', sans-serif; color: #1e293b; background: #ffffff; outline: none; width: 100%; transition: border-color 0.15s, box-shadow 0.15s; }
    .tc-input:focus { border-color: #099268; box-shadow: 0 0 0 3px rgba(9,146,104,0.08); }
    .tc-input:disabled { background: #f8fafc; color: #64748b; cursor: not-allowed; }
    .tc-editor-wrapper { border: 1px solid #cbd5e1; border-radius: 7px; overflow: hidden; transition: border-color 0.15s, box-shadow 0.15s; }
    .tc-editor-wrapper:focus-within { border-color: #099268; box-shadow: 0 0 0 3px rgba(9,146,104,0.08); }
    .tc-editor-toolbar { background: #f8fafc; padding: 6px 10px; border-bottom: 1px solid #e2e8f0; display: flex; align-items: center; gap: 4px; flex-wrap: wrap; }
    .tc-editor-toolbar select { height: 26px; font-size: 12px; border: 1px solid #e2e8f0; border-radius: 4px; background: #fff; color: #475569; padding: 0 6px; cursor: pointer; outline: none; }
    .tc-editor-toolbar select:focus { border-color: #099268; }
    .tc-editor-toolbar .divider { width: 1px; height: 18px; background: #e2e8f0; margin: 0 4px; }
    .tc-editor-toolbar button { width: 26px; height: 26px; border: 1px solid transparent; border-radius: 4px; background: transparent; color: #475569; cursor: pointer; font-size: 12.5px; display: flex; align-items: center; justify-content: center; transition: all 0.15s; }
    .tc-editor-toolbar button:hover { background: #e0f2fe; color: #0284c7; }
    .tc-editor-toolbar button.active { background: #e0f2fe; color: #0284c7; }
    .tc-editor-content { min-height: 250px; padding: 12px 14px; font-size: 13.5px; font-family: 'DM Sans', sans-serif; color: #1e293b; outline: none; line-height: 1.7; cursor: text; background: #ffffff; }
    .tc-editor-content:empty::before { content: 'Enter your terms and conditions here...'; color: #94a3b8; }
    .tc-editor-content ul, .tc-editor-content ol { padding-left: 20px; margin: 8px 0; }
    .tc-editor-content h1 { font-size: 24px; font-weight: 700; margin: 12px 0 8px; }
    .tc-editor-content h2 { font-size: 20px; font-weight: 600; margin: 10px 0 6px; }
    .tc-editor-content h3 { font-size: 17px; font-weight: 600; margin: 8px 0 4px; }
    .tc-message { padding: 12px 16px; border-radius: 8px; font-size: 13px; font-weight: 500; margin-bottom: 20px; }
    .tc-message.success { background: #ecfdf5; border: 1px solid #a7f3d0; color: #065f46; }
    .tc-message.error { background: #fef2f2; border: 1px solid #fecaca; color: #991b1b; }
    .tc-footer { height: 62px; padding: 0 32px; border-top: 1px solid #e2e8f0; background: #ffffff; display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; }
    .tc-footer-hint { font-size: 12px; color: #94a3b8; font-weight: 500; }
    @media (max-width: 768px) { 
      .tc-sidebar { display: none; } 
      .tc-main { padding: 16px; }
      .tc-topbar-title { font-size: 13px; }
      .tc-topbar-sub { display: none; }
    }
  `;

  return (
    <>
      <style>{css}</style>
      <div className="tc-shell">

        {/* TOP BAR */}
        <div className="tc-topbar">
          <div className="tc-topbar-left">
            <div className="tc-topbar-icon">
              <svg viewBox="0 0 24 24" style={{ width: 15, height: 15, stroke: "#fff", fill: "none", strokeWidth: 2 }}>
                <path d="M9 11l3 3L22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
              </svg>
            </div>
            <span className="tc-topbar-title">
              Create Terms &amp; Conditions
              <span className="tc-topbar-sub">— Fill all required fields</span>
            </span>
          </div>

          <div className="tc-topbar-right">
            <button type="button" className="tc-btn tc-btn-secondary" onClick={() => navigate(-1)}>
              Cancel
            </button>
            <button type="button" className="tc-btn tc-btn-primary" onClick={handleSubmit} disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <span className="tc-spinner" style={{ display: 'inline-block', width: 14, height: 14, border: '2px solid #fff', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.6s linear infinite' }}></span>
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
            <button type="button" className="tc-btn-icon">✕</button>
            <button type="button" className="tc-btn-icon" onClick={() => navigate(-1)}>✕</button>
          </div>
        </div>

        {/* body */}
        <div className="tc-body">

          {/* SIDEBAR */}
          <aside className="tc-sidebar">
            <div className="tc-avatar-block">
              <div className="tc-avatar">{getInitials(formData.title)}</div>
              <div className="tc-avatar-name">{formData.title || "New Terms"}</div>
            </div>
            <div className="tc-nav">
              {navLinks.map(link => (
                <button
                  key={link.key}
                  className={`tc-nav-link${activeSection === link.key ? " active" : ""}`}
                  onClick={() => setActiveSection(link.key)}
                >
                  <span className="tc-nav-link-dot" />
                  {link.label}
                </button>
              ))}
            </div>
            <div className="tc-meta-divider" />
            {metaItems.map(item => (
              <div key={item.key}>
                <div className="tc-meta-item" onClick={() => toggleSidebarItem(item.key)}>
                  <div className="tc-meta-item-left">{item.label}</div>
                  <button className="tc-meta-add" onClick={e => { e.stopPropagation(); toggleSidebarItem(item.key); }}>
                    {expandedSidebarItems[item.key] ? "-" : "+"}
                  </button>
                </div>
                {expandedSidebarItems[item.key] && (
                  <div className="tc-meta-expand">No {item.label.toLowerCase()} yet.</div>
                )}
              </div>
            ))}
          </aside>

          {/* MAIN */}
          <main className="tc-main">
            {message.text && (
              <div className={`tc-message ${message.type}`}>
                {message.text}
              </div>
            )}

            <form onSubmit={handleSubmit}>

              {/* 1. General Details */}
              <div className="tc-card">
                <div className="tc-card-header">
                  <div className="tc-section-badge">1</div>
                  <span className="tc-card-title"> {getDoctypeAlias('General')} Details </span>
                </div>
                <div className="tc-fg">
                  <label className="tc-label">Title <span className="tc-star">*</span></label>
                  <input
                    type="text"
                    id="title"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    required
                    className="tc-input"
                    placeholder="e.g., Standard Service Level Terms"
                  />
                </div>
              </div>

              {/* 2. Terms Content */}
              <div className="tc-card">
                <div className="tc-card-header">
                  <div className="tc-section-badge">2</div>
                  <span className="tc-card-title">Terms Content</span>
                </div>
                <div className="tc-fg">
                  <label className="tc-label">Terms and Conditions Body <span className="tc-star">*</span></label>
                  
                  <div className="tc-editor-wrapper">
                    {/* Toolbar */}
                    <div className="tc-editor-toolbar">
                      <select 
                        onChange={e => { 
                          document.execCommand("formatBlock", false, e.target.value); 
                          tcEditorRef.current?.focus(); 
                        }} 
                        defaultValue="p"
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
                          onMouseDown={e => { e.preventDefault(); execTcFormat(cmd); }}
                          className={tcActiveFormats[cmd] ? "active" : ""}
                          style={{ ...style }}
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
                          onMouseDown={e => { e.preventDefault(); document.execCommand(cmd, false, null); tcEditorRef.current?.focus(); }}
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
                          onMouseDown={e => { e.preventDefault(); document.execCommand(cmd, false, null); tcEditorRef.current?.focus(); }}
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
                          onMouseDown={e => { e.preventDefault(); document.execCommand(cmd, false, null); tcEditorRef.current?.focus(); }}
                        >
                          {icon}
                        </button>
                      ))}
                    </div>
                    
                    {/* Editor Content */}
                    <div
                      ref={tcEditorRef}
                      contentEditable
                      suppressContentEditableWarning
                      onInput={updateTcFormats}
                      onKeyUp={updateTcFormats}
                      onMouseUp={updateTcFormats}
                      className="tc-editor-content"
                      onFocus={e => { e.currentTarget.parentElement.style.borderColor = "#099268"; }}
                      onBlur={e => { e.currentTarget.parentElement.style.borderColor = "#cbd5e1"; }}
                    />
                  </div>
                </div>
              </div>

            </form>
          </main>
        </div>

    

        <style>{`
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}</style>

      </div>
    </>
  );
};

export default CreateTerms;




