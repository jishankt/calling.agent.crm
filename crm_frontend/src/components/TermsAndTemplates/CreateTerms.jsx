import "../../styles/clp-theme.css";
import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import CustomizeFormModal from "../CustomizeFormModal";
import { discoverFormLayoutFromDOM } from "../../utils/globalLayoutDiscovery";
import { useDocTypeCustomization } from "../../hooks/useDocTypeCustomization";
import {
  CheckCircle2,
  AlertCircle,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  List,
  ListOrdered,
  Outdent,
  Indent,
  AlignLeft,
  AlignCenter,
  AlignRight,
  MoreVertical,
  Settings
} from "lucide-react";

const CreateTerms = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: "",
    terms_and_conditions: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [discoveredSections, setDiscoveredSections] = useState([]);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const moreMenuRef = useRef(null);

  useDocTypeCustomization("Terms and Conditions", {
    form: formData,
    setForm: setFormData,
  });

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setIsMoreMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleOpenCustomize = () => {
    const discovered = discoverFormLayoutFromDOM();
    if (discovered && discovered.length > 0) {
      setDiscoveredSections(discovered);
    }
    setShowCustomizeModal(true);
  };

  const [tcActiveFormats, setTcActiveFormats] = useState({
    bold: false,
    italic: false,
    underline: false,
    strikeThrough: false,
  });
  const tcEditorRef = useRef(null);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const execTcFormat = (cmd, val = null) => {
    document.execCommand(cmd, false, val);
    tcEditorRef.current?.focus();
    updateTcFormats();
  };

  const updateTcFormats = () => {
    setTcActiveFormats({
      bold: document.queryCommandState("bold"),
      italic: document.queryCommandState("italic"),
      underline: document.queryCommandState("underline"),
      strikeThrough: document.queryCommandState("strikeThrough"),
    });
  };

  const handleSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();

    // Get content from editor
    const content = tcEditorRef.current?.innerHTML || formData.terms_and_conditions;

    if (!formData.title || !content || content === "<br>") {
      setMessage({ type: "error", text: "Please fill out all required fields." });
      return;
    }

    setIsSubmitting(true);
    setMessage({ type: "", text: "" });

    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/terms`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: formData.title,
          terms_and_conditions: content,
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.detail || "Failed to create Terms and Conditions");
      }

      setMessage({
        type: "success",
        text: "Terms and Conditions saved successfully!",
      });
      sessionStorage.setItem("newlyCreatedTerms", formData.title);

      setTimeout(() => {
        navigate(-1);
      }, 1000);
    } catch (error) {
      setMessage({
        type: "error",
        text: error.message || "An unexpected error occurred.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div className="clp-page">
        {/* ── 1. STICKY PAGE TOP HEADER (48px standard) ── */}
        <header className="clp-header">
          <div className="clp-header-left">
            <button
              type="button"
              className="uiverse-back-btn"
              onClick={() => navigate(-1)}
              title="Go Back"
            >
              <div className="green-box">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 1024 1024"
                  className="back-arrow-icon"
                >
                  <path
                    d="M224 480h640a32 32 0 1 1 0 64H224a32 32 0 0 1 0-64z"
                    fill="#ffffff"
                  />
                  <path
                    d="m237.248 512 265.408 265.344a32 32 0 0 1-45.312 45.312l-288-288a32 32 0 0 1 0-45.312l288-288a32 32 0 1 1 45.312 45.312L237.248 512z"
                    fill="#ffffff"
                  />
                </svg>
              </div>
              <span className="btn-label">Go Back</span>
            </button>

            <div className="clp-title-row">
              <h1 className="clp-title">
                New {getDoctypeAlias("Terms & Conditions")}
              </h1>
              <span className="clp-status-pill warning">
                <span className="clp-status-dot" />
                Not Saved
              </span>
            </div>
          </div>

          <div
            className="clp-header-actions"
            style={{ display: "flex", alignItems: "center", gap: "8px" }}
          >
            <button
              type="button"
              className="clp-btn clp-btn-ghost"
              onClick={() => navigate(-1)}
              disabled={isSubmitting}
            >
              Cancel
            </button>

            <button
              type="button"
              className="primary-btn-3d clp-save-btn-compact"
              onClick={handleSubmit}
              disabled={isSubmitting}
              title="Save Terms & Conditions"
            >
              <span className="button-outer">
                <span className="button-inner">
                  <span>
                    {isSubmitting ? (
                      <>
                        <div
                          className="clp-spinner"
                          style={{
                            width: "13px",
                            height: "13px",
                            border: "2px solid rgba(255,255,255,0.3)",
                            borderRadius: "50%",
                            borderTopColor: "#fff",
                            animation: "spin 0.8s linear infinite",
                            display: "inline-block",
                          }}
                        />
                        <span className="save-text-desktop">Saving...</span>
                        <span className="save-text-mobile">Saving...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 size={13} strokeWidth={2.5} />
                        <span className="save-text-desktop">Save</span>
                        <span className="save-text-mobile">Save</span>
                      </>
                    )}
                  </span>
                </span>
              </span>
            </button>

            <div style={{ position: "relative" }} ref={moreMenuRef} data-has-customize-form="true">
              <button
                type="button"
                className="clp-btn clp-btn-ghost"
                style={{ padding: "8px", display: "flex", alignItems: "center", justifyContent: "center" }}
                onClick={() => setIsMoreMenuOpen((prev) => !prev)}
                title="More Options"
              >
                <MoreVertical size={16} />
              </button>
              {isMoreMenuOpen && (
                <div
                  style={{
                    position: "absolute",
                    right: 0,
                    top: "100%",
                    marginTop: "4px",
                    background: "var(--clp-card-bg, #fff)",
                    border: "1px solid var(--clp-border, #e2e8f0)",
                    borderRadius: "8px",
                    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
                    zIndex: 50,
                    minWidth: "160px",
                    overflow: "hidden",
                  }}
                >
                  <button
                    type="button"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      width: "100%",
                      padding: "10px 14px",
                      border: "none",
                      background: "none",
                      cursor: "pointer",
                      fontSize: "13px",
                      color: "var(--clp-text-primary, #374151)",
                      textAlign: "left",
                    }}
                    onClick={() => {
                      setIsMoreMenuOpen(false);
                      handleOpenCustomize();
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = "var(--clp-card-hover, #f3f4f6)")}
                    onMouseLeave={(e) => (e.currentTarget.style.background = "none")}
                  >
                    <Settings size={14} />
                    <span>Customize Form</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* ── 2. WORKSPACE / MAIN BODY ── */}
        <div className="clp-workspace">
          <div className="clp-container">
            <div className="clp-main-content-layout">
              <div className="clp-form-column">
                {message.text && (
                  <div
                    style={{
                      padding: "10px 14px",
                      borderRadius: "8px",
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                      fontSize: "13px",
                      marginBottom: "16px",
                      background:
                        message.type === "error" ? "#fef2f2" : "#f0fdf4",
                      border:
                        message.type === "error"
                          ? "1px solid #fecaca"
                          : "1px solid #bbf7d0",
                      color:
                        message.type === "error" ? "#991b1b" : "#166534",
                    }}
                  >
                    {message.type === "error" ? (
                      <AlertCircle size={16} />
                    ) : (
                      <CheckCircle2 size={16} />
                    )}
                    <span style={{ flex: 1 }}>{message.text}</span>
                    <button
                      type="button"
                      onClick={() => setMessage({ type: "", text: "" })}
                      style={{
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        color: "inherit",
                        fontSize: "14px",
                      }}
                    >
                      ✕
                    </button>
                  </div>
                )}

                <form
                  className="clp-form-cards-wrapper"
                  onSubmit={handleSubmit}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "16px",
                    width: "100%",
                  }}
                >
                  {/* ── SECTION 01: GENERAL DETAILS ── */}
                  <div className="clp-section-card">
                    <div className="clp-section-header">
                      <div className="clp-section-header-left">
                        <div className="clp-section-number-badge">01</div>
                        <div className="clp-section-title-wrap">
                          <h3 className="clp-section-title">
                            {getDoctypeAlias("General")} Details
                          </h3>
                          <p className="clp-section-desc">
                            Define terms and conditions title and template identifier
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="clp-section-body">
                      <div className="clp-form-group">
                        <label className="clp-label">
                          Title <span className="clp-required-star">*</span>
                        </label>
                        <input
                          type="text"
                          id="title"
                          name="title"
                          value={formData.title}
                          onChange={handleInputChange}
                          required
                          className="clp-input"
                          placeholder="e.g., Standard Payment & Delivery Terms"
                        />
                      </div>
                    </div>
                  </div>

                  {/* ── SECTION 02: TERMS CONTENT ── */}
                  <div className="clp-section-card">
                    <div className="clp-section-header">
                      <div className="clp-section-header-left">
                        <div className="clp-section-number-badge">02</div>
                        <div className="clp-section-title-wrap">
                          <h3 className="clp-section-title">Terms Content</h3>
                          <p className="clp-section-desc">
                            Compose agreement clause definitions, formatting, and legal terms
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="clp-section-body">
                      <div className="clp-form-group">
                        <label className="clp-label">
                          Terms and Conditions Body <span className="clp-required-star">*</span>
                        </label>

                        <div
                          style={{
                            border: "1px solid var(--clp-border, #cbd5e1)",
                            borderRadius: "8px",
                            overflow: "hidden",
                            background: "var(--clp-card-bg, #ffffff)",
                            transition: "border-color 0.15s ease, box-shadow 0.15s ease",
                          }}
                        >
                          {/* Rich Text Toolbar */}
                          <div
                            style={{
                              background: "var(--clp-card-subtle, #f8fafc)",
                              padding: "6px 10px",
                              borderBottom: "1px solid var(--clp-border, #e2e8f0)",
                              display: "flex",
                              alignItems: "center",
                              gap: "5px",
                              flexWrap: "wrap",
                            }}
                          >
                            <select
                              className="clp-input"
                              style={{
                                height: "28px",
                                fontSize: "12px",
                                width: "auto",
                                padding: "2px 8px",
                                borderRadius: "5px",
                              }}
                              onChange={(e) => execTcFormat("formatBlock", e.target.value)}
                              defaultValue="p"
                            >
                              <option value="p">Paragraph</option>
                              <option value="h1">Heading 1</option>
                              <option value="h2">Heading 2</option>
                              <option value="h3">Heading 3</option>
                            </select>

                            <div
                              style={{
                                width: "1px",
                                height: "18px",
                                background: "var(--clp-border, #e2e8f0)",
                                margin: "0 3px",
                              }}
                            />

                            {[
                              {
                                cmd: "bold",
                                icon: <Bold size={13} strokeWidth={2.5} />,
                                title: "Bold",
                                active: tcActiveFormats.bold,
                              },
                              {
                                cmd: "italic",
                                icon: <Italic size={13} strokeWidth={2.5} />,
                                title: "Italic",
                                active: tcActiveFormats.italic,
                              },
                              {
                                cmd: "underline",
                                icon: <Underline size={13} strokeWidth={2.5} />,
                                title: "Underline",
                                active: tcActiveFormats.underline,
                              },
                              {
                                cmd: "strikeThrough",
                                icon: <Strikethrough size={13} strokeWidth={2.5} />,
                                title: "Strikethrough",
                                active: tcActiveFormats.strikeThrough,
                              },
                            ].map(({ cmd, icon, title, active }) => (
                              <button
                                key={cmd}
                                type="button"
                                title={title}
                                onMouseDown={(e) => {
                                  e.preventDefault();
                                  execTcFormat(cmd);
                                }}
                                style={{
                                  width: "28px",
                                  height: "28px",
                                  border: active
                                    ? "1px solid var(--clp-primary, #2563eb)"
                                    : "1px solid transparent",
                                  borderRadius: "5px",
                                  background: active
                                    ? "var(--clp-primary-tint, #eff6ff)"
                                    : "transparent",
                                  color: active
                                    ? "var(--clp-primary, #2563eb)"
                                    : "var(--clp-text-secondary, #475569)",
                                  cursor: "pointer",
                                  display: "inline-flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  transition: "all 0.15s ease",
                                }}
                              >
                                {icon}
                              </button>
                            ))}

                            <div
                              style={{
                                width: "1px",
                                height: "18px",
                                background: "var(--clp-border, #e2e8f0)",
                                margin: "0 3px",
                              }}
                            />

                            {[
                              {
                                cmd: "insertUnorderedList",
                                icon: <List size={13} strokeWidth={2.5} />,
                                title: "Bullet List",
                              },
                              {
                                cmd: "insertOrderedList",
                                icon: <ListOrdered size={13} strokeWidth={2.5} />,
                                title: "Numbered List",
                              },
                            ].map(({ cmd, icon, title }) => (
                              <button
                                key={cmd}
                                type="button"
                                title={title}
                                onMouseDown={(e) => {
                                  e.preventDefault();
                                  execTcFormat(cmd);
                                }}
                                style={{
                                  width: "28px",
                                  height: "28px",
                                  border: "1px solid transparent",
                                  borderRadius: "5px",
                                  background: "transparent",
                                  color: "var(--clp-text-secondary, #475569)",
                                  cursor: "pointer",
                                  display: "inline-flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  transition: "all 0.15s ease",
                                }}
                              >
                                {icon}
                              </button>
                            ))}

                            <div
                              style={{
                                width: "1px",
                                height: "18px",
                                background: "var(--clp-border, #e2e8f0)",
                                margin: "0 3px",
                              }}
                            />

                            {[
                              {
                                cmd: "outdent",
                                icon: <Outdent size={13} strokeWidth={2.5} />,
                                title: "Outdent",
                              },
                              {
                                cmd: "indent",
                                icon: <Indent size={13} strokeWidth={2.5} />,
                                title: "Indent",
                              },
                            ].map(({ cmd, icon, title }) => (
                              <button
                                key={cmd}
                                type="button"
                                title={title}
                                onMouseDown={(e) => {
                                  e.preventDefault();
                                  execTcFormat(cmd);
                                }}
                                style={{
                                  width: "28px",
                                  height: "28px",
                                  border: "1px solid transparent",
                                  borderRadius: "5px",
                                  background: "transparent",
                                  color: "var(--clp-text-secondary, #475569)",
                                  cursor: "pointer",
                                  display: "inline-flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  transition: "all 0.15s ease",
                                }}
                              >
                                {icon}
                              </button>
                            ))}

                            <div
                              style={{
                                width: "1px",
                                height: "18px",
                                background: "var(--clp-border, #e2e8f0)",
                                margin: "0 3px",
                              }}
                            />

                            {[
                              {
                                cmd: "justifyLeft",
                                icon: <AlignLeft size={13} strokeWidth={2.5} />,
                                title: "Align Left",
                              },
                              {
                                cmd: "justifyCenter",
                                icon: <AlignCenter size={13} strokeWidth={2.5} />,
                                title: "Align Center",
                              },
                              {
                                cmd: "justifyRight",
                                icon: <AlignRight size={13} strokeWidth={2.5} />,
                                title: "Align Right",
                              },
                            ].map(({ cmd, icon, title }) => (
                              <button
                                key={cmd}
                                type="button"
                                title={title}
                                onMouseDown={(e) => {
                                  e.preventDefault();
                                  execTcFormat(cmd);
                                }}
                                style={{
                                  width: "28px",
                                  height: "28px",
                                  border: "1px solid transparent",
                                  borderRadius: "5px",
                                  background: "transparent",
                                  color: "var(--clp-text-secondary, #475569)",
                                  cursor: "pointer",
                                  display: "inline-flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  transition: "all 0.15s ease",
                                }}
                              >
                                {icon}
                              </button>
                            ))}
                          </div>

                          {/* Editable Content */}
                          <div
                            ref={tcEditorRef}
                            contentEditable
                            suppressContentEditableWarning
                            onInput={updateTcFormats}
                            onKeyUp={updateTcFormats}
                            onMouseUp={updateTcFormats}
                            style={{
                              minHeight: "260px",
                              padding: "16px 18px",
                              fontSize: "13.5px",
                              fontFamily: "var(--clp-font-family, inherit)",
                              color: "var(--clp-text-primary, #0f172a)",
                              outline: "none",
                              lineHeight: 1.7,
                              cursor: "text",
                              background: "var(--clp-card-bg, #ffffff)",
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>

      <CustomizeFormModal
        isOpen={showCustomizeModal}
        onClose={() => setShowCustomizeModal(false)}
        doctype="Terms and Conditions"
        defaultSections={discoveredSections}
      />
    </>
  );
};

export default CreateTerms;
