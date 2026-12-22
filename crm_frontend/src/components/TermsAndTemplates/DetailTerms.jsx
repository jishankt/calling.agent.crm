import "../../styles/clp-theme.css";
import React, { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  CheckCircle2,
  AlertCircle,
  MoreVertical,
  Trash2,
  List,
  ListOrdered,
  Outdent,
  Indent,
  AlignLeft,
  AlignCenter,
  AlignRight,
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import PermissionGuard from "../PermissionGuard";
import { usePermissions } from "../../hooks/usePermissions";

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Sora:wght@400;600;700;800&display=swap');

  :root,
  html[data-theme="light"],
  [data-theme="light"] {
    --tc-bg-main: #f8fafc;
    --tc-bg-header: #ffffff;
    --tc-bg-card: #ffffff;
    --tc-bg-input: #ffffff;
    --tc-border: #E8ECF2;
    --tc-border-subtle: #EEF1F6;
    --tc-border-input: #cbd5e1;
    --tc-text-primary: #0f172a;
    --tc-text-secondary: #475569;
    --tc-text-muted: #94a3b8;
    --tc-accent-soft: #eff6ff;
    --tc-accent-soft-text: #2563eb;
    --tc-card-shadow: 0 1px 3px rgba(15, 23, 42, 0.04), 0 1px 2px rgba(15, 23, 42, 0.02);
  }

  [data-theme="dark"],
  html[data-theme="dark"] {
    --tc-bg-main: #0B1118;
    --tc-bg-header: #080D13;
    --tc-bg-card: #151D27;
    --tc-bg-input: #1B2634;
    --tc-border: #293646;
    --tc-border-subtle: #202C39;
    --tc-border-input: #293646;
    --tc-text-primary: #F1F5F9;
    --tc-text-secondary: #94A3B8;
    --tc-text-muted: #718096;
    --tc-accent-soft: rgba(0, 168, 120, 0.12);
    --tc-accent-soft-text: #34d399;
    --tc-card-shadow: 0 4px 20px rgba(0, 0, 0, 0.25);
  }

  .tc-detail-page {
    width: 100%;
    height: calc(100vh - 64px);
    max-height: calc(100vh - 64px);
    display: flex;
    flex-direction: column;
    background: var(--tc-bg-main);
    color: var(--tc-text-primary);
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    overflow: hidden;
  }

  .tc-detail-page .clp-header {
    min-height: 48px;
    height: 48px;
    background: var(--tc-bg-header);
    border-bottom: 1px solid var(--tc-border);
    padding: 0 24px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
    z-index: 40;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.02);
    width: 100%;
    box-sizing: border-box;
  }

  .tc-detail-page .clp-header-left {
    display: flex;
    align-items: center;
    gap: 12px;
    min-width: 0;
  }

  .tc-detail-page .clp-workspace {
    flex: 1;
    overflow-y: auto;
    overflow-x: hidden;
    padding: 16px 24px 32px;
    box-sizing: border-box;
    width: 100%;
    min-width: 0;
    background: var(--tc-bg-main);
  }

  .tc-detail-page .clp-container {
    width: 100%;
    max-width: 100%;
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 14px;
    box-sizing: border-box;
    min-width: 0;
  }

  .tc-detail-page .clp-alert-box {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 10px 14px;
    border-radius: 8px;
    font-size: 12.5px;
    font-weight: 500;
  }

  .tc-detail-page .clp-alert-error {
    background: #fef2f2;
    border: 1px solid #fecaca;
    color: #b91c1c;
  }

  .tc-detail-page .clp-alert-success {
    background: #ecfdf5;
    border: 1px solid #a7f3d0;
    color: #047857;
  }

  [data-theme="dark"] .tc-detail-page .clp-alert-error {
    background: rgba(239, 68, 68, 0.12);
    border-color: rgba(239, 68, 68, 0.3);
    color: #f87171;
  }

  [data-theme="dark"] .tc-detail-page .clp-alert-success {
    background: rgba(16, 185, 129, 0.12);
    border-color: rgba(16, 185, 129, 0.3);
    color: #34d399;
  }

  .tc-detail-page .clp-section-card {
    background: var(--tc-bg-card);
    border: 1px solid var(--tc-border);
    border-radius: 12px;
    overflow: hidden;
    box-shadow: var(--tc-card-shadow);
  }

  .tc-detail-page .clp-section-header {
    padding: 16px 20px;
    background: var(--tc-bg-card);
    border-bottom: 1px solid var(--tc-border);
    display: flex;
    align-items: center;
    justify-content: space-between;
    user-select: none;
  }

  .tc-detail-page .clp-section-header-left {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .tc-detail-page .clp-section-number-badge {
    width: 24px;
    height: 24px;
    border-radius: 6px;
    background: var(--tc-accent-soft);
    color: var(--tc-accent-soft-text);
    font-size: 11.5px;
    font-weight: 800;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .tc-detail-page .clp-section-title-wrap {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .tc-detail-page .clp-section-title {
    font-family: 'Sora', sans-serif;
    font-size: 14px;
    font-weight: 700;
    color: var(--tc-text-primary);
    margin: 0;
  }

  .tc-detail-page .clp-section-desc {
    font-size: 12px;
    color: var(--tc-text-muted);
    margin: 0;
  }

  .tc-detail-page .clp-section-body {
    padding: 20px;
  }

  .tc-detail-page .clp-form-group {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .tc-detail-page .clp-label {
    font-size: 11.5px;
    font-weight: 600;
    color: var(--tc-text-secondary);
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .tc-detail-page .clp-required-star {
    color: #ef4444;
    margin-left: 2px;
  }

  .tc-detail-page .clp-input {
    height: 38px;
    padding: 0 12px;
    background: var(--tc-bg-input);
    border: 1px solid var(--tc-border-input);
    border-radius: 8px;
    font-size: 13px;
    color: var(--tc-text-primary);
    outline: none;
    transition: all 0.15s ease;
    width: 100%;
    box-sizing: border-box;
    font-family: 'Inter', sans-serif;
  }

  .tc-detail-page .clp-input:focus {
    border-color: #2563eb;
    box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.15);
  }

  .tc-hint-subtle {
    font-size: 12px;
    color: var(--tc-text-muted);
    margin-top: 2px;
    display: block;
    line-height: 1.4;
  }

  .tc-editor-wrapper {
    border: 1px solid var(--tc-border-input);
    border-radius: 8px;
    overflow: hidden;
    background: var(--tc-bg-input);
    transition: border-color 0.15s, box-shadow 0.15s;
  }

  .tc-editor-wrapper:focus-within {
    border-color: #2563eb;
    box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.15);
  }

  .tc-editor-toolbar {
    background: var(--tc-bg-main);
    padding: 8px 10px;
    border-bottom: 1px solid var(--tc-border);
    display: flex;
    align-items: center;
    gap: 4px;
    flex-wrap: wrap;
  }

  .tc-editor-toolbar select {
    height: 28px;
    font-size: 12px;
    border: 1px solid var(--tc-border-input);
    border-radius: 6px;
    background: var(--tc-bg-card);
    color: var(--tc-text-primary);
    padding: 0 8px;
    cursor: pointer;
    outline: none;
  }

  .tc-editor-toolbar .divider {
    width: 1px;
    height: 18px;
    background: var(--tc-border);
    margin: 0 4px;
  }

  .tc-editor-toolbar button {
    width: 28px;
    height: 28px;
    border: 1px solid transparent;
    border-radius: 6px;
    background: transparent;
    color: var(--tc-text-secondary);
    cursor: pointer;
    font-size: 12.5px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: all 0.15s;
  }

  .tc-editor-toolbar button:hover:not(:disabled) {
    background: var(--tc-accent-soft);
    color: var(--tc-accent-soft-text);
  }

  .tc-editor-toolbar button.active {
    background: var(--tc-accent-soft);
    color: var(--tc-accent-soft-text);
  }

  .tc-editor-toolbar button:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }

  .tc-editor-content {
    min-height: 280px;
    padding: 14px 16px;
    font-size: 13.5px;
    font-family: 'Inter', sans-serif;
    color: var(--tc-text-primary);
    outline: none;
    line-height: 1.7;
    cursor: text;
    background: var(--tc-bg-input);
  }

  .tc-editor-content:empty::before {
    content: 'Enter your terms and conditions here...';
    color: var(--tc-text-muted);
  }

  .tc-editor-content ul,
  .tc-editor-content ol {
    padding-left: 22px;
    margin: 8px 0;
  }
`;

const DetailTerms = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const moreMenuRef = useRef(null);
  const tcEditorRef = useRef(null);

  const { permissionsLoaded, hasPermission } = usePermissions();
  const canWrite = !permissionsLoaded || hasPermission("TermsAndConditions", "write");

  const [term, setTerm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    terms_and_conditions: "",
  });
  const [tcActiveFormats, setTcActiveFormats] = useState({
    bold: false,
    italic: false,
    underline: false,
    strikeThrough: false,
  });

  useEffect(() => {
    const onClickOutside = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("access_token");
    fetch(`${API_BASE_URL}/terms/${id}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then((res) => {
        if (!res.ok) throw new Error("Term not found");
        return res.json();
      })
      .then((data) => {
        setTerm(data);
        setFormData({
          title: data.title || "",
          terms_and_conditions: data.terms_and_conditions || "",
        });
        setIsDirty(false);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
        navigate("/terms");
      });
  }, [id, navigate]);

  useEffect(() => {
    if (!loading && tcEditorRef.current && term) {
      if (tcEditorRef.current.innerHTML !== (formData.terms_and_conditions || "")) {
        tcEditorRef.current.innerHTML = formData.terms_and_conditions || "";
      }
    }
  }, [loading, term]);

  const execTcFormat = (cmd, value = null) => {
    if (!canWrite) return;
    document.execCommand(cmd, false, value);
    tcEditorRef.current?.focus();
    updateTcFormats();
    setIsDirty(true);
  };

  const updateTcFormats = () => {
    setTcActiveFormats({
      bold: document.queryCommandState("bold"),
      italic: document.queryCommandState("italic"),
      underline: document.queryCommandState("underline"),
      strikeThrough: document.queryCommandState("strikeThrough"),
    });
  };

  const handleUpdate = async (e) => {
    if (e?.preventDefault) e.preventDefault();
    setError("");
    setSuccess("");

    const content = tcEditorRef.current?.innerHTML ?? formData.terms_and_conditions;
    const stripped = String(content || "").replace(/<[^>]*>/g, "").trim();

    if (!formData.title?.trim() || !stripped) {
      setError("Please fill out Title and Terms and Conditions content.");
      return;
    }

    setIsSubmitting(true);
    try {
      const token = localStorage.getItem("access_token");
      const response = await fetch(`${API_BASE_URL}/terms/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          title: formData.title.trim(),
          terms_and_conditions: content.trim(),
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.detail || "Failed to update term");
      }

      const updatedData = await response.json();
      setTerm(updatedData);
      setFormData({
        title: updatedData.title || "",
        terms_and_conditions: updatedData.terms_and_conditions || "",
      });
      setIsDirty(false);
      setSuccess("Terms & Conditions updated successfully.");
    } catch (err) {
      setError(err.message || "Failed to update term.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    setMenuOpen(false);
    if (!window.confirm(`Delete "${formData.title || `TC-${id}`}"?`)) return;
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(`${API_BASE_URL}/terms/${id}`, {
        method: "DELETE",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        setError(errData.detail || "Failed to delete term.");
        return;
      }
      navigate("/terms");
    } catch {
      setError("Network error while deleting term.");
    }
  };

  if (loading) {
    return (
      <>
        <style>{css}</style>
        <div className="tc-detail-page" style={{ alignItems: "center", justifyContent: "center" }}>
          <span style={{ fontSize: 13, color: "var(--tc-text-muted)" }}>
            Loading terms &amp; conditions...
          </span>
        </div>
      </>
    );
  }

  return (
    <>
      <style>{css}</style>
      <div className="tc-detail-page">
        {/* Compact 48px Top Header (Matching TerritoryDetailPage) */}
        <header className="clp-header">
          <div className="clp-header-left">
            <button
              type="button"
              className="uiverse-back-btn"
              onClick={() => navigate("/terms")}
              title="Go Back"
            >
              <div className="green-box">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" className="back-arrow-icon">
                  <path d="M224 480h640a32 32 0 1 1 0 64H224a32 32 0 0 1 0-64z" fill="#ffffff" />
                  <path d="m237.248 512 265.408 265.344a32 32 0 0 1-45.312 45.312l-288-288a32 32 0 0 1 0-45.312l288-288a32 32 0 1 1 45.312 45.312L237.248 512z" fill="#ffffff" />
                </svg>
              </div>
              <span className="btn-label">Go Back</span>
            </button>

            <div className="clp-title-row">
              <h1 className="clp-title">{formData.title || "Terms & Conditions"}</h1>
              <span className="clp-status-pill" style={{ borderRadius: "6px" }}>
                <span
                  className="clp-status-dot"
                  style={{
                    background: isDirty ? "#f59e0b" : "#10B981",
                    boxShadow: isDirty ? "none" : "0 0 8px #10B981",
                  }}
                />
                {isDirty ? "Not Saved" : "Saved"}
              </span>
              <span className="clp-status-pill" style={{ borderRadius: "6px", color: "var(--tc-text-secondary)" }}>
                TC-{term?.id || id}
              </span>
            </div>
          </div>

          <div className="clp-header-actions">
            <PermissionGuard doctype="TermsAndConditions" action="delete">
              <div style={{ position: "relative" }} ref={moreMenuRef}>
                <button
                  type="button"
                  className="clp-more-menu-btn"
                  onClick={() => setMenuOpen((prev) => !prev)}
                  aria-label="More options"
                  title="More Options"
                >
                  <MoreVertical size={14} />
                </button>

                {menuOpen && (
                  <div className="clp-more-dropdown-menu">
                    <div
                      role="button"
                      tabIndex={0}
                      className="clp-more-dropdown-item"
                      style={{ color: "#ef4444" }}
                      onClick={handleDelete}
                    >
                      <Trash2 size={14} />
                      <span>Delete</span>
                    </div>
                  </div>
                )}
              </div>
            </PermissionGuard>

            <PermissionGuard doctype="TermsAndConditions" action="write">
              <button
                type="button"
                className="primary-btn-3d clp-save-btn-compact"
                onClick={handleUpdate}
                disabled={isSubmitting}
              >
                <div className="button-outer">
                  <div className="button-inner">
                    <span>
                      <CheckCircle2 size={13} strokeWidth={2.5} />
                      <span>{isSubmitting ? "Saving..." : "Save Terms"}</span>
                    </span>
                  </div>
                </div>
              </button>
            </PermissionGuard>
          </div>
        </header>

        {/* Main Workspace */}
        <div className="clp-workspace">
          <div className="clp-container">
            {error && (
              <div className="clp-alert-box clp-alert-error">
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <AlertCircle size={16} />
                  <span>{error}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setError("")}
                  style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", fontWeight: 700 }}
                >
                  ✕
                </button>
              </div>
            )}

            {success && (
              <div className="clp-alert-box clp-alert-success">
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <CheckCircle2 size={16} />
                  <span>{success}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setSuccess("")}
                  style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", fontWeight: 700 }}
                >
                  ✕
                </button>
              </div>
            )}

            {/* Section 01: Primary Information */}
            <div className="clp-section-card">
              <div className="clp-section-header">
                <div className="clp-section-header-left">
                  <div className="clp-section-number-badge">01</div>
                  <div className="clp-section-title-wrap">
                    <h2 className="clp-section-title">Primary Information</h2>
                    <p className="clp-section-desc">
                      Title and identifier for this Terms &amp; Conditions template
                    </p>
                  </div>
                </div>
              </div>

              <div className="clp-section-body">
                <div className="clp-form-group" style={{ maxWidth: "560px" }}>
                  <label className="clp-label">
                    <span>
                      Title <span className="clp-required-star">*</span>
                    </span>
                  </label>
                  <input
                    type="text"
                    className="clp-input"
                    name="title"
                    value={formData.title}
                    onChange={(e) => {
                      setFormData((prev) => ({ ...prev, title: e.target.value }));
                      setIsDirty(true);
                    }}
                    placeholder="e.g. Standard Sales Terms, Warranty Policy"
                    disabled={!canWrite}
                    required
                  />
                  <span className="tc-hint-subtle">
                    Displayed in Terms &amp; Conditions selectors across Quotations, Sales Orders, and Purchase documents.
                  </span>
                </div>
              </div>
            </div>

            {/* Section 02: Terms & Conditions Content */}
            <div className="clp-section-card">
              <div className="clp-section-header">
                <div className="clp-section-header-left">
                  <div className="clp-section-number-badge">02</div>
                  <div className="clp-section-title-wrap">
                    <h2 className="clp-section-title">Terms &amp; Conditions Content</h2>
                    <p className="clp-section-desc">
                      Rich text clauses and legal conditions included on printed and emailed documents
                    </p>
                  </div>
                </div>
              </div>

              <div className="clp-section-body">
                <div className="clp-form-group">
                  <label className="clp-label">
                    <span>
                      Terms and Conditions Body <span className="clp-required-star">*</span>
                    </span>
                  </label>

                  <div className="tc-editor-wrapper">
                    <div className="tc-editor-toolbar">
                      <select
                        onChange={(e) => execTcFormat("formatBlock", e.target.value)}
                        defaultValue="p"
                        disabled={!canWrite}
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
                          onMouseDown={(e) => {
                            e.preventDefault();
                            execTcFormat(cmd);
                          }}
                          className={tcActiveFormats[cmd] ? "active" : ""}
                          style={style}
                          disabled={!canWrite}
                        >
                          {icon}
                        </button>
                      ))}

                      <div className="divider" />

                      <button
                        type="button"
                        title="Bullet List"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          execTcFormat("insertUnorderedList");
                        }}
                        disabled={!canWrite}
                      >
                        <List size={14} />
                      </button>
                      <button
                        type="button"
                        title="Ordered List"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          execTcFormat("insertOrderedList");
                        }}
                        disabled={!canWrite}
                      >
                        <ListOrdered size={14} />
                      </button>

                      <div className="divider" />

                      <button
                        type="button"
                        title="Outdent"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          execTcFormat("outdent");
                        }}
                        disabled={!canWrite}
                      >
                        <Outdent size={14} />
                      </button>
                      <button
                        type="button"
                        title="Indent"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          execTcFormat("indent");
                        }}
                        disabled={!canWrite}
                      >
                        <Indent size={14} />
                      </button>

                      <div className="divider" />

                      <button
                        type="button"
                        title="Align Left"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          execTcFormat("justifyLeft");
                        }}
                        disabled={!canWrite}
                      >
                        <AlignLeft size={14} />
                      </button>
                      <button
                        type="button"
                        title="Align Center"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          execTcFormat("justifyCenter");
                        }}
                        disabled={!canWrite}
                      >
                        <AlignCenter size={14} />
                      </button>
                      <button
                        type="button"
                        title="Align Right"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          execTcFormat("justifyRight");
                        }}
                        disabled={!canWrite}
                      >
                        <AlignRight size={14} />
                      </button>
                    </div>

                    <div
                      ref={tcEditorRef}
                      contentEditable={canWrite}
                      suppressContentEditableWarning
                      onInput={() => {
                        updateTcFormats();
                        setIsDirty(true);
                      }}
                      onKeyUp={updateTcFormats}
                      onMouseUp={updateTcFormats}
                      className="tc-editor-content"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default DetailTerms;
