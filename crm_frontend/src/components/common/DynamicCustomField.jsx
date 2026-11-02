import React from "react";

/**
 * Universal Custom Field Renderer for Any DocType
 *
 * @param {Object} props
 * @param {Object} props.field - Field definition { fieldname, label, fieldtype, options, required, placeholder }
 * @param {any} props.value - Current value of the field
 * @param {Function} props.onChange - (val) => void
 * @param {Boolean} [props.disabled] - Whether the field is disabled
 * @param {String} [props.className] - Optional custom class
 */
export default function DynamicCustomField({
  field,
  value,
  onChange,
  disabled = false,
  className = ""
}) {
  if (!field) return null;

  const fn = field.fieldname;
  const label = field.label || fn;
  const fieldtype = field.fieldtype || "Data";
  const required = !!field.required;
  const isReadOnly = disabled || !!field.read_only;
  const placeholder = field.placeholder || label;
  const val = value !== undefined && value !== null ? value : "";
  const readOnlyStyle = isReadOnly ? { backgroundColor: "#f1f5f9", cursor: "not-allowed" } : {};

  // 1. Select / Dropdown
  if (fieldtype === "Select") {
    const rawOpts = field.options;
    const options = Array.isArray(rawOpts)
      ? rawOpts
      : typeof rawOpts === "string"
        ? rawOpts.split("\n").filter(Boolean).map(o => o.trim())
        : [];

    return (
      <div className={`clp-form-group dynamic-custom-field ${className}`} key={fn}>
        <label className="clp-label">
          <span>{label}{required && <span className="clp-required-star" style={{ color: "#ef4444" }}> *</span>}</span>
        </label>
        <select
          className="clp-select"
          value={val}
          onChange={(e) => onChange(e.target.value)}
          disabled={isReadOnly}
          style={readOnlyStyle}
        >
          <option value="">Select {label}...</option>
          {options.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      </div>
    );
  }

  // 2. Check / Checkbox / Switch
  if (fieldtype === "Check") {
    const isChecked = val === true || val === "true" || val === 1 || val === "1";
    return (
      <div
        className={`clp-form-group dynamic-custom-field ${className}`}
        key={fn}
        style={{ display: "flex", alignItems: "center", minHeight: "60px", paddingTop: "18px" }}
      >
        <label style={{ display: "inline-flex", alignItems: "center", gap: "8px", fontWeight: 500, cursor: isReadOnly ? "not-allowed" : "pointer", fontSize: "13px" }}>
          <input
            type="checkbox"
            checked={isChecked}
            onChange={(e) => onChange(e.target.checked)}
            disabled={isReadOnly}
            style={{ width: 17, height: 17, accentColor: "#00A878", cursor: isReadOnly ? "not-allowed" : "pointer" }}
          />
          <span>{label}{required && <span style={{ color: "#ef4444" }}> *</span>}</span>
        </label>
      </div>
    );
  }

  // 3. Date
  if (fieldtype === "Date") {
    return (
      <div className={`clp-form-group dynamic-custom-field ${className}`} key={fn}>
        <label className="clp-label">
          <span>{label}{required && <span className="clp-required-star" style={{ color: "#ef4444" }}> *</span>}</span>
        </label>
        <input
          type="date"
          className="clp-input"
          value={val}
          onChange={(e) => onChange(e.target.value)}
          disabled={isReadOnly}
          readOnly={isReadOnly}
          style={readOnlyStyle}
        />
      </div>
    );
  }

  // 4. Text / Multiline
  if (fieldtype === "Text" || fieldtype === "Small Text") {
    return (
      <div className={`clp-form-group dynamic-custom-field ${className}`} key={fn} style={{ gridColumn: "span 2" }}>
        <label className="clp-label">
          <span>{label}{required && <span className="clp-required-star" style={{ color: "#ef4444" }}> *</span>}</span>
        </label>
        <textarea
          className="clp-input"
          rows={3}
          value={val}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          disabled={isReadOnly}
          readOnly={isReadOnly}
          style={{ resize: "vertical", ...readOnlyStyle }}
        />
      </div>
    );
  }

  // 5. Number (Int / Float / Currency)
  if (fieldtype === "Int" || fieldtype === "Float" || fieldtype === "Currency") {
    return (
      <div className={`clp-form-group dynamic-custom-field ${className}`} key={fn}>
        <label className="clp-label">
          <span>{label}{required && <span className="clp-required-star" style={{ color: "#ef4444" }}> *</span>}</span>
        </label>
        <input
          type="number"
          step={fieldtype === "Int" ? "1" : "any"}
          className="clp-input"
          value={val}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          disabled={isReadOnly}
          readOnly={isReadOnly}
          style={readOnlyStyle}
        />
      </div>
    );
  }

  // 6. Default: Text / Link / Data
  return (
    <div className={`clp-form-group dynamic-custom-field ${className}`} key={fn}>
      <label className="clp-label">
        <span>{label}{required && <span className="clp-required-star" style={{ color: "#ef4444" }}> *</span>}</span>
      </label>
      <input
        type="text"
        className="clp-input"
        value={val}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={isReadOnly}
        readOnly={isReadOnly}
        style={readOnlyStyle}
      />
    </div>
  );
}
