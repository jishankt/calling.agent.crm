import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Save, Upload, Trash2, Loader2, Code } from "lucide-react";
import {
  fetchLetterHeadById,
  createLetterHead,
  updateLetterHead,
  uploadLetterHeadImage,
  fetchCompanies,
} from "../../services/letterHeadService";
import LetterHeadPreview from "./LetterHeadPreview";
import "../../styles/clp-theme.css";
import ToggleSwitch from "../common/ToggleSwitch";

function RichHtmlEditor({ value, onChange, placeholder }) {
  const [sourceMode, setSourceMode] = useState(false);
  const editorRef = useRef(null);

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

  return (
    <div style={{ border: "1px solid #cbd5e1", borderRadius: "8px", overflow: "hidden", background: "#fff" }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "4px", padding: "6px 8px", background: "#f8fafc", borderBottom: "1px solid #e2e8f0", alignItems: "center" }}>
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
  const isEdit = Boolean(id);

  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState("");
  const [error, setError] = useState("");
  const [keepHeaderRatio, setKeepHeaderRatio] = useState(true);
  const [headerRatio, setHeaderRatio] = useState(null);
  const [keepFooterRatio, setKeepFooterRatio] = useState(true);
  const [footerRatio, setFooterRatio] = useState(null);

  const [form, setForm] = useState({
    letter_head_name: "",
    company_id: "",
    is_default: false,
    is_disabled: false,
    header_type: "image",
    header_image: "",
    header_html: "",
    image_height: "",
    image_width: "",
    image_alignment: "left",
    footer_type: "none",
    footer_image: "",
    footer_html: "",
    footer_height: "",
    footer_width: "",
    footer_alignment: "left",
  });

  useEffect(() => {
    fetchCompanies().then(setCompanies).catch(() => {});
    if (isEdit) {
      fetchLetterHeadById(id)
        .then((data) => {
          setForm({
            letter_head_name: data.letter_head_name || "",
            company_id: data.company_id || "",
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
    }
  }, [id, isEdit]);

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
      setError(err.message || "Image upload failed");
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
    e.preventDefault();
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
      navigate("/letter-head");
    } catch (err) {
      setError(err.message || "Failed to save Letter Head");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "60vh", gap: "10px", color: "#64748b" }}>
        <Loader2 className="animate-spin" size={20} color="#2563eb" /> Loading...
      </div>
    );
  }

  return (
    <div style={{ padding: "24px 28px", width: "100%", boxSizing: "border-box", background: "#f8fafc", minHeight: "100vh", fontFamily: "Inter, sans-serif" }}>
      <form onSubmit={handleSubmit}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <button type="button" onClick={() => navigate("/letter-head")} style={{ padding: "7px 12px", borderRadius: "8px", border: "1px solid #e2e8f0", background: "#fff", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "13px", fontWeight: 600 }}>
              <ArrowLeft size={15} /> Back
            </button>
            <h1 style={{ fontFamily: "Sora, sans-serif", fontSize: "22px", fontWeight: 800, color: "#0f172a", margin: 0 }}>
              {isEdit ? "Edit Letter Head" : "New Letter Head"}
            </h1>
          </div>
          <button type="submit" disabled={saving} style={{ height: "34px", padding: "0 16px", borderRadius: "8px", border: "none", background: "#2563eb", color: "#fff", fontSize: "13px", fontWeight: 600, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "6px" }}>
            <Save size={15} /> {saving ? "Saving..." : "Save Letter Head"}
          </button>
        </div>

        {error && (
          <div style={{ background: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c", padding: "10px 14px", borderRadius: "8px", marginBottom: "16px", fontSize: "13px" }}>
            {error}
          </div>
        )}

        <div style={{ display: "grid", gridTemplateColumns: "1.1fr 0.9fr", gap: "20px", alignItems: "start" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {/* A. General Settings */}
            <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "18px" }}>
              <h3 style={{ margin: "0 0 14px 0", fontSize: "14px", fontWeight: 700, color: "#0f172a" }}>General Settings</h3>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                <div>
                  <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "#475569", marginBottom: "4px" }}>Letter Head Name *</label>
                  <input required type="text" value={form.letter_head_name} onChange={(e) => setForm({ ...form, letter_head_name: e.target.value })} style={{ width: "100%", padding: "8px 10px", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "13px", boxSizing: "border-box" }} />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "#475569", marginBottom: "4px" }}>Company</label>
                  <select value={form.company_id} onChange={(e) => setForm({ ...form, company_id: e.target.value })} style={{ width: "100%", padding: "8px 10px", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "13px" }}>
                    <option value="">All Companies (Tenant-wide)</option>
                    {companies.map((c) => <option key={c.id} value={c.id}>{c.company_name || c.name}</option>)}
                  </select>
                </div>
              </div>
              <div style={{ display: "flex", gap: "20px", marginTop: "12px" }}>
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

            {/* B. Header Configuration */}
            <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "18px" }}>
              <h3 style={{ margin: "0 0 12px 0", fontSize: "14px", fontWeight: 700, color: "#0f172a" }}>Header Configuration</h3>
              <div style={{ display: "flex", gap: "12px", marginBottom: "14px" }}>
                {["image", "html"].map((t) => (
                  <label key={t} style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "13px", cursor: "pointer" }}>
                    <input type="radio" name="header_type" checked={form.header_type === t} onChange={() => setForm({ ...form, header_type: t })} /> {t.toUpperCase()}
                  </label>
                ))}
              </div>
              {form.header_type === "image" ? (
                <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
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
                    <div>
                      <label style={{ display: "block", fontSize: "12px", color: "#475569", marginBottom: "4px" }}>Height (px)</label>
                      <input type="number" min="1" max="2000" value={form.image_height} onChange={(e) => handleHeaderDimChange("height", e.target.value)} style={{ width: "100%", padding: "7px", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "12.5px", boxSizing: "border-box" }} />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "12px", color: "#475569", marginBottom: "4px" }}>Width (px)</label>
                      <input type="number" min="1" max="2000" value={form.image_width} onChange={(e) => handleHeaderDimChange("width", e.target.value)} style={{ width: "100%", padding: "7px", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "12.5px", boxSizing: "border-box" }} />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "12px", color: "#475569", marginBottom: "4px" }}>Alignment</label>
                      <select value={form.image_alignment} onChange={(e) => setForm({ ...form, image_alignment: e.target.value })} style={{ width: "100%", padding: "7px", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "12.5px" }}>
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

            {/* C. Footer Configuration */}
            <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "18px" }}>
              <h3 style={{ margin: "0 0 12px 0", fontSize: "14px", fontWeight: 700, color: "#0f172a" }}>Footer Configuration</h3>
              <div style={{ display: "flex", gap: "12px", marginBottom: "14px" }}>
                {["none", "html", "image"].map((t) => (
                  <label key={t} style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "13px", cursor: "pointer" }}>
                    <input type="radio" name="footer_type" checked={form.footer_type === t} onChange={() => setForm({ ...form, footer_type: t })} /> {t.toUpperCase()}
                  </label>
                ))}
              </div>
              {form.footer_type === "html" && (
                <RichHtmlEditor value={form.footer_html} onChange={(v) => setForm({ ...form, footer_html: v })} placeholder="<div>Thank you for your business</div>" />
              )}
              {form.footer_type === "image" && (
                <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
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
                    <div>
                      <label style={{ display: "block", fontSize: "12px", color: "#475569", marginBottom: "4px" }}>Height (px)</label>
                      <input type="number" min="1" max="2000" value={form.footer_height} onChange={(e) => handleFooterDimChange("height", e.target.value)} style={{ width: "100%", padding: "7px", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "12.5px", boxSizing: "border-box" }} />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "12px", color: "#475569", marginBottom: "4px" }}>Width (px)</label>
                      <input type="number" min="1" max="2000" value={form.footer_width} onChange={(e) => handleFooterDimChange("width", e.target.value)} style={{ width: "100%", padding: "7px", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "12.5px", boxSizing: "border-box" }} />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "12px", color: "#475569", marginBottom: "4px" }}>Alignment</label>
                      <select value={form.footer_alignment} onChange={(e) => setForm({ ...form, footer_alignment: e.target.value })} style={{ width: "100%", padding: "7px", borderRadius: "6px", border: "1px solid #cbd5e1", fontSize: "12.5px" }}>
                        <option value="left">Left</option>
                        <option value="center">Center</option>
                        <option value="right">Right</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* D. Live A4 Preview */}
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
      </form>
    </div>
  );
}
