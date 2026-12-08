import React, { useRef, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import SearchableSelect from "../common/SearchableSelect";

export default function TermsandCondition({
  tcName,
  onTcNameChange,
  tcDetails,
  onTcDetailsChange,
  termsList,
  isReadOnly = false,
  termsFieldProp = {},
  detailsFieldProp = {},
  onCreateNew,
}) {
  const navigate = useNavigate();
  const tcEditorRef = useRef(null);
  const [tcActiveFormats, setTcActiveFormats] = useState({ bold: false, italic: false, underline: false });

  const isTermsHidden = Boolean(termsFieldProp.hidden);
  // If the user hides "terms", hide the entire terms block (dropdown and description editor)
  const isDetailsHidden = isTermsHidden || Boolean(detailsFieldProp.hidden);
  const isTermsReadOnly = isReadOnly || Boolean(termsFieldProp.read_only);
  const isDetailsReadOnly = isReadOnly || Boolean(detailsFieldProp.read_only);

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

  // Fallback: If we have a tcName but NO tcDetails (e.g. an older record saved before tc_details was added to the backend payload),
  // auto-fetch the terms and populate the details so the user doesn't see an empty box!
  useEffect(() => {
    if (tcName && !tcDetails && termsList && termsList.length > 0) {
      const selectedTerm = termsList.find(t => (t.title || t.name || t.id).toString() === tcName);
      if (selectedTerm && selectedTerm.terms_and_conditions) {
        onTcDetailsChange(selectedTerm.terms_and_conditions);
      }
    }
  }, [tcName, tcDetails, termsList, onTcDetailsChange]);

  // Auto-select newly created terms from sessionStorage
  useEffect(() => {
    const newlyCreatedTerm = sessionStorage.getItem('newlyCreatedTerms');
    if (newlyCreatedTerm && termsList && termsList.length > 0) {
      const selectedTerm = termsList.find(t => (t.title || t.name || t.id).toString() === newlyCreatedTerm);
      if (selectedTerm) {
        onTcNameChange(newlyCreatedTerm);
        const content = selectedTerm.terms_and_conditions || "";
        onTcDetailsChange(content);
        if (tcEditorRef.current) {
          tcEditorRef.current.innerHTML = content;
        }
        sessionStorage.removeItem('newlyCreatedTerms');
      }
    }
  }, [termsList, onTcNameChange, onTcDetailsChange]);


  if (isTermsHidden && isDetailsHidden) {
    return null;
  }

  return (
    <div>
      <p style={{ fontFamily: "'Sora', sans-serif", fontSize: 13.5, fontWeight: 700, color: "var(--clp-text-primary, var(--lp-text-primary, #1e293b))", marginBottom: 10 }}>
        Terms &amp; Conditions
      </p>

      {!isTermsHidden && (
        <div className="so-fg" style={{ maxWidth: 380, marginBottom: 12 }}>
          <label className="so-label" style={{ textTransform: "none", fontSize: 12, color: "var(--clp-text-secondary, var(--lp-text-secondary, #64748b))", fontWeight: 500, marginBottom: 4, display: "block" }}>
            {(termsFieldProp.label && termsFieldProp.label !== "Payment Terms Template") ? termsFieldProp.label : "Terms"}
            {termsFieldProp.required && <span style={{ color: "#ef4444", marginLeft: 4 }}>*</span>}
          </label>
          <SearchableSelect
            value={tcName || ""}
            options={termsList.map((term) => ({ value: term.title, label: term.title }))}
            onChange={(val) => {
              onTcNameChange(val);
              const selectedTerm = termsList.find(t => (t.title || t.name || t.id).toString() === val);
              if (selectedTerm) {
                const content = selectedTerm.terms_and_conditions || "";
                onTcDetailsChange(content);
                if (tcEditorRef.current) {
                  tcEditorRef.current.innerHTML = content;
                }
              } else if (val === "") {
                onTcDetailsChange("");
                if (tcEditorRef.current) {
                  tcEditorRef.current.innerHTML = "";
                }
              }
            }}
            isReadOnly={isTermsReadOnly}
            placeholder="Select Terms..."
            onCreateNew={onCreateNew || (() => navigate("/terms/new"))}
            createNewText="+ Create a new Terms and Conditions"
          />
        </div>
      )}

      {!isDetailsHidden && (
        <div className="so-fg">
          <label className="so-label" style={{ textTransform: "none", fontSize: 12, color: "var(--clp-text-secondary, var(--lp-text-secondary, #64748b))", fontWeight: 500, marginBottom: 4, display: "block" }}>
            {detailsFieldProp.label || "Terms and Conditions Details"}
            {detailsFieldProp.required && <span style={{ color: "#ef4444", marginLeft: 4 }}>*</span>}
          </label>
          <div className="tc-toolbar" style={{ border: "1px solid var(--clp-border, var(--lp-border, #cbd5e1))", borderRadius: "7px 7px 0 0", background: "var(--clp-card-subtle, var(--lp-bg-card, #f8fafc))", padding: "4px 8px", display: "flex", alignItems: "center", gap: 2, flexWrap: "wrap", borderBottom: "1px solid var(--clp-border-subtle, var(--lp-border-subtle, #e2e8f0))" }}>
            <select
              className="tc-select"
              style={{ height: 26, fontSize: 12, border: "1px solid var(--clp-border, var(--lp-border, #e2e8f0))", borderRadius: 4, background: "var(--clp-input-bg, var(--lp-bg-input, #fff))", color: "var(--clp-text-primary, var(--lp-text-primary, #475569))", padding: "0 6px", cursor: "pointer", outline: "none" }}
              onChange={e => { document.execCommand("formatBlock", false, e.target.value); tcEditorRef.current?.focus(); }}
              defaultValue="p"
              disabled={isDetailsReadOnly}
            >
              <option value="p">Normal</option>
              <option value="h1">Heading 1</option>
              <option value="h2">Heading 2</option>
              <option value="h3">Heading 3</option>
            </select>
            <div style={{ width: 1, height: 18, background: "var(--clp-border-subtle, var(--lp-border-subtle, #e2e8f0))", margin: "0 4px" }} />
            {[
              { cmd: "bold", icon: "B", style: { fontWeight: 700 }, title: "Bold" },
              { cmd: "italic", icon: "I", style: { fontStyle: "italic" }, title: "Italic" },
              { cmd: "underline", icon: "U", style: { textDecoration: "underline" }, title: "Underline" },
              { cmd: "strikeThrough", icon: "S", style: { textDecoration: "line-through" }, title: "Strikethrough" },
            ].map(({ cmd, icon, style, title }) => (
              <button key={cmd} type="button" title={title}
                onMouseDown={e => { e.preventDefault(); execTcFormat(cmd); }}
                disabled={isReadOnly}
                style={{ width: 26, height: 26, border: "1px solid transparent", borderRadius: 4, background: tcActiveFormats[cmd] ? "var(--clp-primary-tint, var(--lp-accent-soft, #e0f2fe))" : "transparent", color: tcActiveFormats[cmd] ? "var(--clp-primary, var(--lp-accent-primary, #0284c7))" : "var(--clp-text-secondary, var(--lp-text-secondary, #475569))", cursor: isReadOnly ? "not-allowed" : "pointer", fontSize: 12.5, display: "flex", alignItems: "center", justifyContent: "center", ...style }}>
                {icon}
              </button>
            ))}
            <div style={{ width: 1, height: 18, background: "var(--clp-border-subtle, var(--lp-border-subtle, #e2e8f0))", margin: "0 4px" }} />
            {[
              { cmd: "insertUnorderedList", icon: "≡", title: "Bullet List" },
              { cmd: "insertOrderedList", icon: "1.", title: "Ordered List" },
            ].map(({ cmd, icon, title }) => (
              <button key={cmd} type="button" title={title}
                onMouseDown={e => { e.preventDefault(); document.execCommand(cmd, false, null); tcEditorRef.current?.focus(); }}
                disabled={isReadOnly}
                style={{ width: 26, height: 26, border: "1px solid transparent", borderRadius: 4, background: "transparent", color: "var(--clp-text-secondary, var(--lp-text-secondary, #475569))", cursor: isReadOnly ? "not-allowed" : "pointer", fontSize: 13, display: "flex", alignItems: "center", justifyContent: "center" }}>
                {icon}
              </button>
            ))}
            <div style={{ width: 1, height: 18, background: "var(--clp-border-subtle, var(--lp-border-subtle, #e2e8f0))", margin: "0 4px" }} />
            {[
              { cmd: "outdent", icon: "←", title: "Outdent" },
              { cmd: "indent", icon: "→", title: "Indent" },
            ].map(({ cmd, icon, title }) => (
              <button key={cmd} type="button" title={title}
                onMouseDown={e => { e.preventDefault(); document.execCommand(cmd, false, null); tcEditorRef.current?.focus(); }}
                disabled={isReadOnly}
                style={{ width: 26, height: 26, border: "1px solid transparent", borderRadius: 4, background: "transparent", color: "var(--clp-text-secondary, var(--lp-text-secondary, #475569))", cursor: isReadOnly ? "not-allowed" : "pointer", fontSize: 13, display: "flex", alignItems: "center", justifyContent: "center" }}>
                {icon}
              </button>
            ))}
            <div style={{ width: 1, height: 18, background: "var(--clp-border-subtle, var(--lp-border-subtle, #e2e8f0))", margin: "0 4px" }} />
            {[
              { cmd: "justifyLeft", icon: "⬅", title: "Align Left" },
              { cmd: "justifyCenter", icon: "↔", title: "Center" },
              { cmd: "justifyRight", icon: "➡", title: "Align Right" },
            ].map(({ cmd, icon, title }) => (
              <button key={cmd} type="button" title={title}
                onMouseDown={e => { e.preventDefault(); document.execCommand(cmd, false, null); tcEditorRef.current?.focus(); }}
                disabled={isReadOnly}
                style={{ width: 26, height: 26, border: "1px solid transparent", borderRadius: 4, background: "transparent", color: "var(--clp-text-secondary, var(--lp-text-secondary, #475569))", cursor: isReadOnly ? "not-allowed" : "pointer", fontSize: 13, display: "flex", alignItems: "center", justifyContent: "center" }}>
                {icon}
              </button>
            ))}
          </div>
          <div
            ref={tcEditorRef}
            className="tc-editor"
            contentEditable={!isDetailsReadOnly}
            suppressContentEditableWarning
            onInput={e => onTcDetailsChange(e.currentTarget.innerHTML)}
            onKeyUp={updateTcFormats}
            onMouseUp={updateTcFormats}
            style={{
              minHeight: 110,
              border: "1px solid var(--clp-border, var(--lp-border, #cbd5e1))",
              borderTop: "none",
              borderRadius: "0 0 7px 7px",
              padding: "10px 12px",
              fontSize: 13,
              fontFamily: "'DM Sans', sans-serif",
              color: "var(--clp-text-primary, var(--lp-text-primary, #1e293b))",
              background: isDetailsReadOnly ? "var(--clp-card-subtle, var(--lp-bg-input, #f8fafc))" : "var(--clp-input-bg, var(--lp-bg-input, #ffffff))",
              outline: "none",
              lineHeight: 1.6,
              cursor: isDetailsReadOnly ? "default" : "text"
            }}
            onFocus={e => {
              if (!isDetailsReadOnly) {
                e.currentTarget.style.borderColor = "var(--clp-primary, var(--lp-accent-primary, #099268))";
                e.currentTarget.style.boxShadow = "0 0 0 3px var(--clp-primary-glow, rgba(9,146,104,0.08))";
              }
            }}
            onBlur={e => {
              if (!isDetailsReadOnly) {
                e.currentTarget.style.borderColor = "var(--clp-border, var(--lp-border, #cbd5e1))";
                e.currentTarget.style.boxShadow = "none";
              }
            }}
          />
        </div>
      )}
    </div>
  );
}