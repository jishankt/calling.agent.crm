import React, { useRef, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function TermsandCondition({
  tcName,
  onTcNameChange,
  tcDetails,
  onTcDetailsChange,
  termsList,
  isReadOnly = false,
}) {
  const navigate = useNavigate();
  const tcEditorRef = useRef(null);
  const [tcActiveFormats, setTcActiveFormats] = useState({ bold: false, italic: false, underline: false });

  const execTcFormat = (cmd) => {
    document.execCommand(cmd, false, null);
    tcEditorRef.current?.focus();
    updateTcFormats();
  };

  const updateTcFormats = () => {
    setTcActiveFormats({
      bold: document.queryCommandState("bold"),
      italic: document.queryCommandState("italic"),
      underline: document.queryCommandState("underline"),
    });
  };

  // Sync initial or updated tcDetails when it changes from outside (e.g. loading an existing order)
  useEffect(() => {
    if (tcEditorRef.current && tcEditorRef.current.innerHTML !== tcDetails) {
      tcEditorRef.current.innerHTML = tcDetails || "";
    }
  }, [tcDetails]);

  return (
    <div>
      <p style={{ fontFamily: "'Sora', sans-serif", fontSize: 14, fontWeight: 700, color: "#1e293b", marginBottom: 16 }}>
        Terms &amp; Conditions
      </p>
      
      <div className="so-fg" style={{ maxWidth: 380, marginBottom: 20 }}>
        <label className="so-label" style={{ textTransform: "none", fontSize: 12, color: "#64748b", fontWeight: 500, marginBottom: 6, display: "block" }}>
          Terms
        </label>
        <select
          className="so-select"
          name="tc_name"
          value={tcName || ""}
          onChange={(e) => {
            if (e.target.value === "CREATE_NEW") {
              navigate("/terms/new");
            } else {
              onTcNameChange(e.target.value);
              const selectedTerm = termsList.find(t => (t.title || t.name || t.id).toString() === e.target.value);
              if (selectedTerm && selectedTerm.terms_and_conditions) {
                onTcDetailsChange(selectedTerm.terms_and_conditions);
                if (tcEditorRef.current) {
                  tcEditorRef.current.innerHTML = selectedTerm.terms_and_conditions;
                }
              }
            }
          }}
          disabled={isReadOnly}
        >
          <option value="" disabled>Select Terms...</option>
          {termsList.map((term) => (
            <option key={term.id} value={term.title}>
              {term.title}
            </option>
          ))}
          <option value="CREATE_NEW" style={{ fontWeight: "bold", color: "#099268" }}>
            + Create a new Terms and Conditions
          </option>
        </select>
      </div>

      <div className="so-fg">
        <label className="so-label" style={{ textTransform: "none", fontSize: 12, color: "#64748b", fontWeight: 500, marginBottom: 8, display: "block" }}>
          Terms and Conditions Details
        </label>
        <div style={{ border: "1px solid #cbd5e1", borderRadius: "7px 7px 0 0", background: "#f8fafc", padding: "6px 10px", display: "flex", alignItems: "center", gap: 2, flexWrap: "wrap", borderBottom: "1px solid #e2e8f0" }}>
          <select 
            style={{ height: 26, fontSize: 12, border: "1px solid #e2e8f0", borderRadius: 4, background: "#fff", color: "#475569", padding: "0 6px", cursor: "pointer", outline: "none" }}
            onChange={e => { document.execCommand("formatBlock", false, e.target.value); tcEditorRef.current?.focus(); }} 
            defaultValue="p"
            disabled={isReadOnly}
          >
            <option value="p">Normal</option>
            <option value="h1">Heading 1</option>
            <option value="h2">Heading 2</option>
            <option value="h3">Heading 3</option>
          </select>
          <div style={{ width: 1, height: 18, background: "#e2e8f0", margin: "0 4px" }} />
          {[
            { cmd: "bold", icon: "B", style: { fontWeight: 700 }, title: "Bold" },
            { cmd: "italic", icon: "I", style: { fontStyle: "italic" }, title: "Italic" },
            { cmd: "underline", icon: "U", style: { textDecoration: "underline" }, title: "Underline" },
            { cmd: "strikeThrough", icon: "S", style: { textDecoration: "line-through" }, title: "Strikethrough" },
          ].map(({ cmd, icon, style, title }) => (
            <button key={cmd} type="button" title={title}
              onMouseDown={e => { e.preventDefault(); execTcFormat(cmd); }}
              disabled={isReadOnly}
              style={{ width: 26, height: 26, border: "1px solid transparent", borderRadius: 4, background: tcActiveFormats[cmd] ? "#e0f2fe" : "transparent", color: tcActiveFormats[cmd] ? "#0284c7" : "#475569", cursor: isReadOnly ? "not-allowed" : "pointer", fontSize: 12.5, display: "flex", alignItems: "center", justifyContent: "center", ...style }}>
              {icon}
            </button>
          ))}
          <div style={{ width: 1, height: 18, background: "#e2e8f0", margin: "0 4px" }} />
          {[
            { cmd: "insertUnorderedList", icon: "≡", title: "Bullet List" },
            { cmd: "insertOrderedList", icon: "1.", title: "Ordered List" },
          ].map(({ cmd, icon, title }) => (
            <button key={cmd} type="button" title={title}
              onMouseDown={e => { e.preventDefault(); document.execCommand(cmd, false, null); tcEditorRef.current?.focus(); }}
              disabled={isReadOnly}
              style={{ width: 26, height: 26, border: "1px solid transparent", borderRadius: 4, background: "transparent", color: "#475569", cursor: isReadOnly ? "not-allowed" : "pointer", fontSize: 13, display: "flex", alignItems: "center", justifyContent: "center" }}>
              {icon}
            </button>
          ))}
          <div style={{ width: 1, height: 18, background: "#e2e8f0", margin: "0 4px" }} />
          {[
            { cmd: "outdent", icon: "←", title: "Outdent" },
            { cmd: "indent", icon: "→", title: "Indent" },
          ].map(({ cmd, icon, title }) => (
            <button key={cmd} type="button" title={title}
              onMouseDown={e => { e.preventDefault(); document.execCommand(cmd, false, null); tcEditorRef.current?.focus(); }}
              disabled={isReadOnly}
              style={{ width: 26, height: 26, border: "1px solid transparent", borderRadius: 4, background: "transparent", color: "#475569", cursor: isReadOnly ? "not-allowed" : "pointer", fontSize: 13, display: "flex", alignItems: "center", justifyContent: "center" }}>
              {icon}
            </button>
          ))}
          <div style={{ width: 1, height: 18, background: "#e2e8f0", margin: "0 4px" }} />
          {[
            { cmd: "justifyLeft", icon: "⬅", title: "Align Left" },
            { cmd: "justifyCenter", icon: "↔", title: "Center" },
            { cmd: "justifyRight", icon: "➡", title: "Align Right" },
          ].map(({ cmd, icon, title }) => (
            <button key={cmd} type="button" title={title}
              onMouseDown={e => { e.preventDefault(); document.execCommand(cmd, false, null); tcEditorRef.current?.focus(); }}
              disabled={isReadOnly}
              style={{ width: 26, height: 26, border: "1px solid transparent", borderRadius: 4, background: "transparent", color: "#475569", cursor: isReadOnly ? "not-allowed" : "pointer", fontSize: 13, display: "flex", alignItems: "center", justifyContent: "center" }}>
              {icon}
            </button>
          ))}
        </div>
        <div
          ref={tcEditorRef}
          contentEditable={!isReadOnly} 
          suppressContentEditableWarning
          onInput={e => onTcDetailsChange(e.currentTarget.innerHTML)}
          onKeyUp={updateTcFormats}
          onMouseUp={updateTcFormats}
          style={{ minHeight: 200, border: "1px solid #cbd5e1", borderTop: "none", borderRadius: "0 0 7px 7px", padding: "12px 14px", fontSize: 13.5, fontFamily: "'DM Sans', sans-serif", color: "#1e293b", background: isReadOnly ? "#f8fafc" : "#ffffff", outline: "none", lineHeight: 1.7, cursor: isReadOnly ? "default" : "text" }}
          onFocus={e => { 
            if (!isReadOnly) {
              e.currentTarget.style.borderColor = "#099268"; 
              e.currentTarget.style.boxShadow = "0 0 0 3px rgba(9,146,104,0.08)"; 
            }
          }}
          onBlur={e => { 
            if (!isReadOnly) {
              e.currentTarget.style.borderColor = "#cbd5e1"; 
              e.currentTarget.style.boxShadow = "none"; 
            }
          }}
        />
      </div>
    </div>
  );
}
