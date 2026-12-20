import "../../styles/clp-theme.css";
import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import {
  Upload,
  Trash2,
  Loader2,
  Code,
  MoreVertical,
  Settings,
  Check,
  ExternalLink,
} from "lucide-react";
import {
  fetchLetterHeadById,
  createLetterHead,
  updateLetterHead,
  uploadLetterHeadImage,
  fetchCompanies,
} from "../../services/letterHeadService";
import LetterHeadPreview from "./LetterHeadPreview";
import ToggleSwitch from "../common/ToggleSwitch";
import SearchableSelect from "../common/SearchableSelect";
import CustomizeFormModal from "../CustomizeFormModal";
import PermissionGuard from "../PermissionGuard";

const pageCss = `
  .clp-lh-page .clp-status-pill {
    border-radius: 6px !important;
  }
  .clp-lh-page .clp-save-btn-compact,
  .clp-lh-page .clp-save-btn-compact .button-outer,
  .clp-lh-page .clp-save-btn-compact .button-inner,
  .clp-lh-page .clp-btn,
  .clp-lh-page .clp-more-menu-btn {
    border-radius: 6px !important;
  }
  .lh-form-grid {
    display: grid;
    grid-template-columns: 1.1fr 0.9fr;
    gap: 20px;
    align-items: start;
  }
  @media (max-width: 1024px) {
    .lh-form-grid {
      grid-template-columns: 1fr;
    }
  }
  .lh-radio-row {
    display: flex;
    gap: 12px;
    margin-bottom: 14px;
    flex-wrap: wrap;
  }
  .lh-radio-pill {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 6px 12px;
    border-radius: 6px;
    border: 1px solid var(--clp-border, #e2e8f0);
    background: var(--clp-card-subtle, #f8fafc);
    font-size: 12.5px;
    font-weight: 600;
    cursor: pointer;
    color: var(--clp-text-primary, #0f172a);
  }
  .lh-radio-pill.active {
    border-color: #2563eb;
    background: #eff6ff;
    color: #1d4ed8;
  }
`;

function RichHtmlEditor({ value, onChange, placeholder }) {
  const [sourceMode, setSourceMode] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);
  const editorRef = useRef(null);
  const imageInputRef = useRef(null);

  useEffect(() => {
    if (!sourceMode && editorRef.current && editorRef.current.innerHTML !== (value || "")) {
      editorRef.current.innerHTML = value || "";
    }
  }, [value, sourceMode]);

  const exec = (cmd, arg = null) => {
    if (sourceMode) return;
    document.execCommand(cmd, false, arg);
    if (editorRef.current) onChange(editorRef.current.innerHTML);
  };

  const insertTable = () => {
    if (sourceMode) return;
    const tbl = `<table style="width:100%;border-collapse:collapse;"><tr><td style="padding:4px;">Left</td><td style="padding:4px;text-align:right;">Right</td></tr></table>`;
    document.execCommand("insertHTML", false, tbl);
    if (editorRef.current) onChange(editorRef.current.innerHTML);
  };

  const handleInsertImage = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploadingImg(true);
    try {
      const data = await uploadLetterHeadImage(file);
      if (!data?.url && !data?.data_url) {
        alert("Failed to upload image");
        return;
      }
      const imgSrc = data.url || data.data_url;
      const imgHtml = `<img src="${imgSrc}" alt="Logo" style="max-height:80px;width:auto;display:inline-block;" />`;
      if (sourceMode) {
        onChange((value || "") + imgHtml);
      } else {
        editorRef.current?.focus();
        document.execCommand("insertHTML", false, imgHtml);
        if (editorRef.current) onChange(editorRef.current.innerHTML);
      }
    } catch (err) {
      console.error("Failed to upload letterhead image:", err);
      alert(err.message || "Error uploading image");
    } finally {
      setUploadingImg(false);
    }
  };

  return (
    <div style={{ border: "1px solid var(--clp-input-border, #cbd5e1)", borderRadius: "6px", overflow: "hidden", background: "var(--clp-card-bg, #ffffff)" }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "4px", padding: "6px 8px", background: "var(--clp-card-subtle, #f8fafc)", borderBottom: "1px solid var(--clp-border, #e2e8f0)", alignItems: "center" }}>
        {!sourceMode && (
          <>
            <button type="button" onClick={() => exec("bold")} style={{ padding: "3px 7px", border: "1px solid #cbd5e1", borderRadius: "4px", background: "#fff", fontWeight: 700, fontSize: "12px", cursor: "pointer" }}>B</button>
            <button type="button" onClick={() => exec("italic")} style={{ padding: "3px 7px", border: "1px solid #cbd5e1", borderRadius: "4px", background: "#fff", fontStyle: "italic", fontSize: "12px", cursor: "pointer" }}>I</button>
            <button type="button" onClick={() => exec("underline")} style={{ padding: "3px 7px", border: "1px solid #cbd5e1", borderRadius: "4px", background: "#fff", textDecoration: "underline", fontSize: "12px", cursor: "pointer" }}>U</button>
            <button type="button" onClick={() => exec("justifyLeft")} style={{ padding: "3px 7px", border: "1px solid #cbd5e1", borderRadius: "4px", background: "#fff", fontSize: "11px", cursor: "pointer" }}>Left</button>
            <button type="button" onClick={() => exec("justifyCenter")} style={{ padding: "3px 7px", border: "1px solid #cbd5e1", borderRadius: "4px", background: "#fff", fontSize: "11px", cursor: "pointer" }}>Center</button>
            <button type="button" onClick={() => exec("justifyRight")} style={{ padding: "3px 7px", border: "1px solid #cbd5e1", borderRadius: "4px", background: "#fff", fontSize: "11px", cursor: "pointer" }}>Right</button>
            <select onChange={(e) => { if (e.target.value) exec("fontSize", e.target.value); e.target.value = ""; }} style={{ padding: "3px 5px", border: "1px solid #cbd5e1", borderRadius: "4px", fontSize: "11px" }}>
              <option value="">Size</option>
              <option value="2">Small</option>
              <option value="3">Normal</option>
              <option value="4">Medium</option>
              <option value="5">Large</option>
            </select>
            <input type="color" title="Text Color" onChange={(e) => exec("foreColor", e.target.value)} style={{ width: "24px", height: "24px", border: "none", padding: 0, cursor: "pointer" }} />
            <button type="button" onClick={insertTable} style={{ padding: "3px 7px", border: "1px solid #cbd5e1", borderRadius: "4px", background: "#fff", fontSize: "11px", cursor: "pointer" }}>Table</button>
          </>
        )}
        <input
          ref={imageInputRef}
          type="file"
          accept="image/png,image/jpeg,image/jpg,image/gif,image/webp"
          onChange={handleInsertImage}
          style={{ display: "none" }}
        />
        <button
          type="button"
          onClick={() => imageInputRef.current?.click()}
          disabled={uploadingImg}
          style={{ padding: "3px 7px", border: "1px solid #cbd5e1", borderRadius: "4px", background: "#fff", fontSize: "11px", cursor: uploadingImg ? "not-allowed" : "pointer" }}
          title="Upload and insert image (PNG/JPG/WEBP)"
        >
          {uploadingImg ? "Uploading..." : "Image"}
        </button>
        <button type="button" onClick={() => setSourceMode(!sourceMode)} style={{ marginLeft: "auto", padding: "3px 8px", border: "1px solid #cbd5e1", borderRadius: "4px", background: sourceMode ? "#2563eb" : "#fff", color: sourceMode ? "#fff" : "#334155", fontSize: "11px", fontWeight: 600, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "4px" }}>
          <Code size={12} /> {sourceMode ? "Visual" : "HTML"}
        </button>
        <button type="button" onClick={() => onChange("")} style={{ padding: "3px 8px", border: "1px solid #fecaca", borderRadius: "4px", background: "#fff", color: "#dc2626", fontSize: "11px", cursor: "pointer" }}>Clear</button>
      </div>
      {sourceMode ? (
        <textarea
          rows={5}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          style={{ width: "100%", padding: "10px", border: "none", outline: "none", fontFamily: "monospace", fontSize: "12.5px", boxSizing: "border-box" }}
        />
      ) : (
        <div
          ref={editorRef}
          contentEditable
          onInput={(e) => onChange(e.currentTarget.innerHTML)}
          style={{ minHeight: "100px", padding: "10px", outline: "none", fontSize: "13px" }}
        />
      )}
    </div>
  );
}

export default function LetterHeadForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const isEdit = Boolean(id);
  const returnUrl = location.state?.returnUrl || "/letter-head";
  const moreMenuRef = useRef(null);

  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState("");
  const [error, setError] = useState("");
  const [keepHeaderRatio, setKeepHeaderRatio] = useState(true);
  const [headerRatio, setHeaderRatio] = useState(null);
  const [keepFooterRatio, setKeepFooterRatio] = useState(true);
  const [footerRatio, setFooterRatio] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);

  const preserved = location.state?.preservedState;

  const [form, setForm] = useState(() => ({
    letter_head_name: preserved?.letter_head_name || "",
    company_id: preserved?.company_id || "",
    is_default: Boolean(preserved?.is_default),
    is_disabled: Boolean(preserved?.is_disabled),
    header_type: preserved?.header_type || "image",
    header_image: preserved?.header_image || "",
    header_html: preserved?.header_html || "",
    image_height: preserved?.image_height ?? "",
    image_width: preserved?.image_width ?? "",
    image_alignment: preserved?.image_alignment || "left",
    footer_type: preserved?.footer_type || "none",
    footer_image: preserved?.footer_image || "",
    footer_html: preserved?.footer_html || "",
    footer_height: preserved?.footer_height ?? "",
    footer_width: preserved?.footer_width ?? "",
    footer_alignment: preserved?.footer_alignment || "left",
  }));

  useEffect(() => {
    fetchCompanies()
      .then((list) => {
        const compList = Array.isArray(list) ? list : [];
        setCompanies(compList);
        if (!isEdit && compList.length === 1) {
          setForm((prev) => ({
            ...prev,
            company_id: prev.company_id || String(compList[0].id),
          }));
        }
      })
      .catch(() => { });

    if (isEdit && !preserved) {
      fetchLetterHeadById(id)
        .then((data) => {
          setForm({
            letter_head_name: data.letter_head_name || "",
            company_id: data.company_id ? String(data.company_id) : "",
            is_default: Boolean(data.is_default),
            is_disabled: Boolean(data.is_disabled),
            header_type: data.header_type || "image",
            header_image: data.header_image || "",
            header_html: data.header_html || "",
            image_height: data.image_height ?? "",
            image_width: data.image_width ?? "",
            image_alignment: data.image_alignment || "left",
            footer_type: data.footer_type || "none",
            footer_image: data.footer_image || "",
            footer_html: data.footer_html || "",
            footer_height: data.footer_height ?? "",
            footer_width: data.footer_width ?? "",
            footer_alignment: data.footer_alignment || "left",
          });
        })
        .catch((err) => setError(err.message || "Failed to load Letter Head"))
        .finally(() => setLoading(false));
    } else if (isEdit && preserved) {
      setLoading(false);
    }
  }, [id, isEdit, preserved]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const handleImageUpload = async (e, targetField) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploading(targetField);
      setError("");
      const res = await uploadLetterHeadImage(file);
      const img = new Image();
      img.onload = () => {
        if (img.width && img.height) {
          if (targetField === "header_image") setHeaderRatio(img.width / img.height);
          else setFooterRatio(img.width / img.height);
        }
      };
      img.src = res.data_url;
      setForm((prev) => ({ ...prev, [targetField]: res.data_url }));
    } catch (err) {
      const msg = err.message || "Image upload failed";
      setError(msg);
      alert(msg);
    } finally {
      setUploading("");
    }
  };

  const handleHeaderDimChange = (dim, val) => {
    if (dim === "width") {
      const w = val;
      const h = keepHeaderRatio && headerRatio && w ? Math.round(Number(w) / headerRatio) : form.image_height;
      setForm((p) => ({ ...p, image_width: w, image_height: h }));
    } else {
      const h = val;
      const w = keepHeaderRatio && headerRatio && h ? Math.round(Number(h) * headerRatio) : form.image_width;
      setForm((p) => ({ ...p, image_height: h, image_width: w }));
    }
  };

  const handleFooterDimChange = (dim, val) => {
    if (dim === "width") {
      const w = val;
      const h = keepFooterRatio && footerRatio && w ? Math.round(Number(w) / footerRatio) : form.footer_height;
      setForm((p) => ({ ...p, footer_width: w, footer_height: h }));
    } else {
      const h = val;
      const w = keepFooterRatio && footerRatio && h ? Math.round(Number(h) * footerRatio) : form.footer_width;
      setForm((p) => ({ ...p, footer_height: h, footer_width: w }));
    }
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!form.letter_head_name.trim()) {
      setError("Letter Head Name is required");
      return;
    }
    if (form.header_type === "image" && !form.header_image) {
      setError("Please upload a Header Image or switch Header Type to HTML");
      return;
    }
    if (form.header_type === "html" && !form.header_html.trim()) {
      setError("Please enter Header HTML content");
      return;
    }
    if (form.footer_type === "image" && !form.footer_image) {
      setError("Please upload a Footer Image or switch Footer Type");
      return;
    }
    try {
      setSaving(true);
      setError("");
      const payload = {
        ...form,
        company_id: form.company_id || null,
        image_height: form.image_height ? Number(form.image_height) : null,
        image_width: form.image_width ? Number(form.image_width) : null,
        footer_height: form.footer_height ? Number(form.footer_height) : null,
        footer_width: form.footer_width ? Number(form.footer_width) : null,
      };
      if (isEdit) {
        await updateLetterHead(id, payload);
      } else {
        await createLetterHead(payload);
      }
      navigate(returnUrl);
    } catch (err) {
      setError(err.message || "Failed to save Letter Head");
    } finally {
      setSaving(false);
    }
  };

  const companyOptions = [
    { value: "", label: "All Companies (Tenant-wide)" },
    ...companies.map((c) => ({
      value: String(c.id),
      label: c.company_name || c.name || String(c.id),
    })),
  ];

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "60vh", gap: "10px", color: "#64748b" }}>
        <Loader2 className="animate-spin" size={20} color="#2563eb" /> Loading...
      </div>
    );
  }

  return (
    <>
      <style>{pageCss}</style>
      <div className="clp-page clp-lh-page">
        {/* Sticky Top Header */}
        <header className="clp-header">
          <div className="clp-header-left">
            <button
              type="button"
              className="uiverse-back-btn"
              onClick={() => navigate(returnUrl)}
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
              <h1 className="clp-title">
                {isEdit ? form.letter_head_name || "Edit Letter Head" : "New Letter Head"}
              </h1>
              <span className={`clp-status-pill ${isEdit ? "saved" : "not-saved"}`}>
                <span className="clp-status-dot" />
                {isEdit ? "Saved" : "Not Saved"}
              </span>
            </div>
          </div>

          <div className="clp-header-actions">
            <div style={{ position: "relative" }} ref={moreMenuRef}>
              <button
                type="button"
                className="clp-more-menu-btn"
                onClick={() => setMenuOpen((prev) => !prev)}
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
                    onClick={() => {
                      setMenuOpen(false);
                      setShowCustomizeModal(true);
                    }}
                  >
                    <Settings size={14} />
                    <span>Customize Form</span>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              className="clp-btn clp-btn-ghost"
              onClick={() => navigate(returnUrl)}
            >
              Discard
            </button>

            <PermissionGuard doctype="LetterHead" action={isEdit ? "write" : "create"}>
              <button
                type="button"
                className="primary-btn-3d clp-save-btn-compact"
                onClick={handleSubmit}
                disabled={saving}
              >
                <div className="button-outer">
                  <div className="button-inner">
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                      <Check size={14} strokeWidth={2.5} />
                      {saving ? "Saving..." : "Save Letter Head"}
                    </span>
                  </div>
                </div>
              </button>
            </PermissionGuard>
          </div>
        </header>

        {/* Main Body */}
        <main className="clp-workspace">
          <div className="clp-container">
            {error && (
              <div style={{ background: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c", padding: "10px 14px", borderRadius: "6px", marginBottom: "16px", fontSize: "13px" }}>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="lh-form-grid">
                <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                  {/* Section 01: General Settings */}
                  <section className="clp-section-card">
                    <div className="clp-section-header">
                      <div className="clp-section-header-left">
                        <div className="clp-section-number-badge">01</div>
                        <div className="clp-section-title-wrap">
                          <h2 className="clp-section-title">General Settings</h2>
                          <p className="clp-section-desc">Configure letter head name, company scope, and status</p>
                        </div>
                      </div>
                    </div>
                    <div className="clp-section-body">
                      <div className="clp-grid-2">
                        <div className="clp-form-group">
                          <label className="clp-label">
                            Letter Head Name <span style={{ color: "#ef4444" }}>*</span>
                          </label>
                          <input
                            required
                            type="text"
                            className="clp-input"
                            value={form.letter_head_name}
                            onChange={(e) => setForm({ ...form, letter_head_name: e.target.value })}
                            placeholder="e.g. Standard Company Header"
                          />
                        </div>

                        <div className="clp-form-group">
                          <label className="clp-label" style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                            <span>Company</span>
                            {form.company_id && (
                              <button
                                type="button"
                                onClick={() =>
                                  navigate(`/company/${form.company_id}`, {
                                    state: { returnUrl: location.pathname, preservedState: form },
                                  })
                                }
                                style={{
                                  background: "none",
                                  border: "none",
                                  color: "#2563eb",
                                  fontSize: "11.5px",
                                  fontWeight: 600,
                                  cursor: "pointer",
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: "4px",
                                  padding: 0,
                                }}
                                title="Open Company"
                              >
                                View Company <ExternalLink size={12} />
                              </button>
                            )}
                          </label>
                          <SearchableSelect
                            value={form.company_id}
                            onChange={(val) => setForm({ ...form, company_id: val })}
                            options={companyOptions}
                            placeholder="All Companies (Tenant-wide)"
                            onCreateNew={() =>
                              navigate("/companies/new", {
                                state: { returnUrl: location.pathname, preservedState: form },
                              })
                            }
                            createNewText="+ Create a new Company"
                          />
                        </div>
                      </div>

                      <div style={{ display: "flex", gap: "24px", marginTop: "14px", flexWrap: "wrap" }}>
                        <ToggleSwitch
                          checked={form.is_default}
                          onChange={(e) => setForm({ ...form, is_default: e.target.checked })}
                          label="Default Letter Head"
                        />
                        <ToggleSwitch
                          checked={form.is_disabled}
                          onChange={(e) => setForm({ ...form, is_disabled: e.target.checked, is_default: e.target.checked ? false : form.is_default })}
                          label="Disabled"
                        />
                      </div>
                    </div>
                  </section>

                  {/* Section 02: Header Configuration */}
                  <section className="clp-section-card">
                    <div className="clp-section-header">
                      <div className="clp-section-header-left">
                        <div className="clp-section-number-badge">02</div>
                        <div className="clp-section-title-wrap">
                          <h2 className="clp-section-title">Header Configuration</h2>
                          <p className="clp-section-desc">Upload an image or compose custom HTML for the document header</p>
                        </div>
                      </div>
                    </div>
                    <div className="clp-section-body">
                      <div className="lh-radio-row">
                        {["image", "html"].map((t) => (
                          <label key={t} className={`lh-radio-pill ${form.header_type === t ? "active" : ""}`}>
                            <input
                              type="radio"
                              name="header_type"
                              checked={form.header_type === t}
                              onChange={() => setForm({ ...form, header_type: t })}
                            />
                            {t.toUpperCase()}
                          </label>
                        ))}
                      </div>

                      {form.header_type === "image" ? (
                        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                            <label style={{ padding: "7px 12px", borderRadius: "6px", border: "1px solid #cbd5e1", background: "#f8fafc", cursor: "pointer", fontSize: "12.5px", fontWeight: 600, display: "inline-flex", alignItems: "center", gap: "6px" }}>
                              <Upload size={14} /> {uploading === "header_image" ? "Uploading..." : form.header_image ? "Replace Image" : "Upload Image"}
                              <input type="file" accept="image/png,image/jpeg,image/gif,image/webp" onChange={(e) => handleImageUpload(e, "header_image")} style={{ display: "none" }} />
                            </label>
                            {form.header_image && (
                              <button type="button" onClick={() => setForm({ ...form, header_image: "" })} style={{ padding: "7px 10px", borderRadius: "6px", border: "1px solid #fecaca", background: "#fff", color: "#dc2626", cursor: "pointer", fontSize: "12px", display: "inline-flex", alignItems: "center", gap: "4px" }}>
                                <Trash2 size={13} /> Remove
                              </button>
                            )}
                            <div style={{ marginLeft: "auto" }}>
                              <ToggleSwitch
                                checked={keepHeaderRatio}
                                onChange={(e) => setKeepHeaderRatio(e.target.checked)}
                                label="Maintain aspect ratio"
                                labelStyle={{ fontSize: "12px", color: "#475569" }}
                              />
                            </div>
                          </div>
                          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "10px" }}>
                            <div className="clp-form-group">
                              <label className="clp-label">Height (px)</label>
                              <input type="number" min="1" max="2000" className="clp-input" value={form.image_height} onChange={(e) => handleHeaderDimChange("height", e.target.value)} />
                            </div>
                            <div className="clp-form-group">
                              <label className="clp-label">Width (px)</label>
                              <input type="number" min="1" max="2000" className="clp-input" value={form.image_width} onChange={(e) => handleHeaderDimChange("width", e.target.value)} />
                            </div>
                            <div className="clp-form-group">
                              <label className="clp-label">Alignment</label>
                              <select className="clp-input" value={form.image_alignment} onChange={(e) => setForm({ ...form, image_alignment: e.target.value })}>
                                <option value="left">Left</option>
                                <option value="center">Center</option>
                                <option value="right">Right</option>
                              </select>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <RichHtmlEditor value={form.header_html} onChange={(v) => setForm({ ...form, header_html: v })} placeholder="<div>Company Header</div>" />
                      )}
                    </div>
                  </section>

                  {/* Section 03: Footer Configuration */}
                  <section className="clp-section-card">
                    <div className="clp-section-header">
                      <div className="clp-section-header-left">
                        <div className="clp-section-number-badge">03</div>
                        <div className="clp-section-title-wrap">
                          <h2 className="clp-section-title">Footer Configuration</h2>
                          <p className="clp-section-desc">Optionally add an HTML or image footer to printed documents</p>
                        </div>
                      </div>
                    </div>
                    <div className="clp-section-body">
                      <div className="lh-radio-row">
                        {["none", "html", "image"].map((t) => (
                          <label key={t} className={`lh-radio-pill ${form.footer_type === t ? "active" : ""}`}>
                            <input
                              type="radio"
                              name="footer_type"
                              checked={form.footer_type === t}
                              onChange={() => setForm({ ...form, footer_type: t })}
                            />
                            {t.toUpperCase()}
                          </label>
                        ))}
                      </div>

                      {form.footer_type === "html" && (
                        <RichHtmlEditor value={form.footer_html} onChange={(v) => setForm({ ...form, footer_html: v })} placeholder="<div>Thank you for your business</div>" />
                      )}

                      {form.footer_type === "image" && (
                        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                            <label style={{ padding: "7px 12px", borderRadius: "6px", border: "1px solid #cbd5e1", background: "#f8fafc", cursor: "pointer", fontSize: "12.5px", fontWeight: 600, display: "inline-flex", alignItems: "center", gap: "6px" }}>
                              <Upload size={14} /> {uploading === "footer_image" ? "Uploading..." : form.footer_image ? "Replace Image" : "Upload Image"}
                              <input type="file" accept="image/png,image/jpeg,image/gif,image/webp" onChange={(e) => handleImageUpload(e, "footer_image")} style={{ display: "none" }} />
                            </label>
                            {form.footer_image && (
                              <button type="button" onClick={() => setForm({ ...form, footer_image: "" })} style={{ padding: "7px 10px", borderRadius: "6px", border: "1px solid #fecaca", background: "#fff", color: "#dc2626", cursor: "pointer", fontSize: "12px", display: "inline-flex", alignItems: "center", gap: "4px" }}>
                                <Trash2 size={13} /> Remove
                              </button>
                            )}
                            <div style={{ marginLeft: "auto" }}>
                              <ToggleSwitch
                                checked={keepFooterRatio}
                                onChange={(e) => setKeepFooterRatio(e.target.checked)}
                                label="Maintain aspect ratio"
                                labelStyle={{ fontSize: "12px", color: "#475569" }}
                              />
                            </div>
                          </div>
                          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "10px" }}>
                            <div className="clp-form-group">
                              <label className="clp-label">Height (px)</label>
                              <input type="number" min="1" max="2000" className="clp-input" value={form.footer_height} onChange={(e) => handleFooterDimChange("height", e.target.value)} />
                            </div>
                            <div className="clp-form-group">
                              <label className="clp-label">Width (px)</label>
                              <input type="number" min="1" max="2000" className="clp-input" value={form.footer_width} onChange={(e) => handleFooterDimChange("width", e.target.value)} />
                            </div>
                            <div className="clp-form-group">
                              <label className="clp-label">Alignment</label>
                              <select className="clp-input" value={form.footer_alignment} onChange={(e) => setForm({ ...form, footer_alignment: e.target.value })}>
                                <option value="left">Left</option>
                                <option value="center">Center</option>
                                <option value="right">Right</option>
                              </select>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </section>
                </div>

                {/* Section 04: Live A4 Preview */}
                <section className="clp-section-card">
                  <div className="clp-section-header">
                    <div className="clp-section-header-left">
                      <div className="clp-section-number-badge">04</div>
                      <div className="clp-section-title-wrap">
                        <h2 className="clp-section-title">Live A4 Preview</h2>
                        <p className="clp-section-desc">Real-time preview of header and footer placement</p>
                      </div>
                    </div>
                  </div>
                  <div className="clp-section-body">
                    <LetterHeadPreview
                      letterHeadName={form.letter_head_name}
                      headerType={form.header_type}
                      headerImage={form.header_image}
                      headerHtml={form.header_html}
                      imageHeight={form.image_height}
                      imageWidth={form.image_width}
                      imageAlignment={form.image_alignment}
                      footerType={form.footer_type}
                      footerImage={form.footer_image}
                      footerHtml={form.footer_html}
                      footerHeight={form.footer_height}
                      footerWidth={form.footer_width}
                      footerAlignment={form.footer_alignment}
                    />
                  </div>
                </section>
              </div>
            </form>
          </div>
        </main>

        {showCustomizeModal && (
          <CustomizeFormModal
            isOpen={showCustomizeModal}
            onClose={() => setShowCustomizeModal(false)}
            doctypeName="Letter Head"
            baseSections={[
              {
                key: "general",
                label: "General Settings",
                order: 1,
                columns: 2,
                fields: [
                  { fieldname: "letter_head_name", label: "Letter Head Name", fieldtype: "Data", reqd: 1, order: 1 },
                  { fieldname: "company_id", label: "Company", fieldtype: "Link", options: "Company", order: 2 },
                  { fieldname: "is_default", label: "Default Letter Head", fieldtype: "Check", order: 3 },
                  { fieldname: "is_disabled", label: "Disabled", fieldtype: "Check", order: 4 },
                ],
              },
              {
                key: "header",
                label: "Header Configuration",
                order: 2,
                columns: 2,
                fields: [
                  { fieldname: "header_type", label: "Header Type", fieldtype: "Select", order: 1 },
                  { fieldname: "header_image", label: "Header Image", fieldtype: "Attach Image", order: 2 },
                  { fieldname: "header_html", label: "Header HTML", fieldtype: "HTML", order: 3 },
                ],
              },
              {
                key: "footer",
                label: "Footer Configuration",
                order: 3,
                columns: 2,
                fields: [
                  { fieldname: "footer_type", label: "Footer Type", fieldtype: "Select", order: 1 },
                  { fieldname: "footer_image", label: "Footer Image", fieldtype: "Attach Image", order: 2 },
                  { fieldname: "footer_html", label: "Footer HTML", fieldtype: "HTML", order: 3 },
                ],
              },
            ]}
          />
        )}
      </div>
    </>
  );
}
