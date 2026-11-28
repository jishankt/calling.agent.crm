import React from "react";
import DynamicTableField from "./DynamicTableField";

/**
 * Universal Custom Field Renderer for Any DocType
 * Supports all 11 standard field types:
 * Data, Int, Float, Currency, Check, Date, Datetime, Text, Text Editor, Select, Link
 *
 * @param {Object} props
 * @param {Object} props.field - Field definition { fieldname, label, fieldtype, options, required, placeholder, hidden, read_only }
 * @param {any} props.value - Current value of the field
 * @param {Function} props.onChange - (val) => void
 * @param {Boolean} [props.disabled] - Whether the field is disabled
 * @param {String} [props.className] - Optional custom wrapper class
 * @param {String} [props.labelClassName] - Optional label class
 * @param {String} [props.inputClassName] - Optional input class
 */
export default function DynamicCustomField({
  field,
  value,
  onChange,
  disabled = false,
  className = "",
  labelClassName = "",
  inputClassName = "",
  style = {},
  hideLabel = false
}) {
  if (!field || field.hidden) return null;

  const fn = field.fieldname;
  const label = field.label || fn;
  const fieldtype = field.fieldtype || "Data";
  const required = Boolean(field.required);
  const isReadOnly = disabled || Boolean(field.read_only);
  const placeholder = field.placeholder || label;
  const val = value !== undefined && value !== null ? value : "";
  const readOnlyStyle = isReadOnly ? { backgroundColor: "#f1f5f9", cursor: "not-allowed" } : {};

  const orderStyle = field.order !== undefined && field.order !== null && field.order !== 0 ? { order: field.order } : {};
  const wrapperStyle = {
    width: "100%",
    maxWidth: "100%",
    minWidth: 0,
    boxSizing: "border-box",
    ...orderStyle,
    ...style
  };

  const grpClass = `clp-form-group dynamic-custom-field ${className}`.trim();
  const lblClass = `clp-label ${labelClassName}`.trim();
  const inpClass = `clp-input ${inputClassName}`.trim();
  const selClass = `clp-select ${inputClassName}`.trim();

  // 0. Table / Child Table Grid: reuse native Create Page table when present; fallback only for pure dynamic DocTypes
  if (String(fieldtype).toLowerCase() === "table") {
    if (typeof document !== "undefined") {
      const hasNativeDomTable = Boolean(
        document.querySelector(
          `[data-fieldname="${fn}"][data-fieldtype="Table"], [data-relocated-table="${String(fn).toLowerCase().replace(/[^a-z0-9]/g, "")}"]`
        )
      );
      if (hasNativeDomTable) {
        return null;
      }
    }
    return (
      <DynamicTableField
        field={field}
        value={value}
        onChange={onChange}
        disabled={isReadOnly}
        className={className}
        style={wrapperStyle}
        hideLabel={hideLabel}
      />
    );
  }

  // 1. Select / Dropdown
  if (fieldtype === "Select") {
    const rawOpts = field.options;
    const options = Array.isArray(rawOpts)
      ? rawOpts
      : typeof rawOpts === "string"
        ? rawOpts.split("\n").filter(Boolean).map(o => o.trim())
        : [];

    return (
      <div
        className={grpClass}
        key={fn}
        style={wrapperStyle}
        data-fieldname={fn}
        data-fieldtype={fieldtype}
        data-is-custom="true"
        data-required={required ? "true" : "false"}
        data-readonly={isReadOnly ? "true" : "false"}
        data-options={field.options || ""}
      >
        {!hideLabel && (
          <label className={lblClass}>
            <span>{label}{required && <span className="clp-required-star" style={{ color: "#ef4444" }}> *</span>}</span>
          </label>
        )}
        <select
          className={selClass}
          name={fn}
          value={val}
          onChange={(e) => onChange(e.target.value)}
          disabled={isReadOnly}
          style={readOnlyStyle}
        >
          <option value="">Select {label}...</option>
          {options.map((opt) => {
            const optVal = typeof opt === "object" ? (opt.value || opt.label || opt.name) : opt;
            const optLbl = typeof opt === "object" ? (opt.label || opt.name || opt.value) : opt;
            return (
              <option key={optVal} value={optVal}>
                {optLbl}
              </option>
            );
          })}
        </select>
      </div>
    );
  }

  // 2. Check / Checkbox / Switch
  if (fieldtype === "Check" || fieldtype === "Checkbox") {
    const isChecked = val === true || val === "true" || val === 1 || val === "1";
    return (
      <div
        className={grpClass}
        key={fn}
        style={{ display: "flex", alignItems: "center", minHeight: "56px", paddingTop: "14px", ...wrapperStyle }}
        data-fieldname={fn}
        data-fieldtype={fieldtype}
        data-is-custom="true"
        data-required={required ? "true" : "false"}
        data-readonly={isReadOnly ? "true" : "false"}
      >
        <label style={{ display: "inline-flex", alignItems: "flex-start", gap: "8px", fontWeight: 500, cursor: isReadOnly ? "not-allowed" : "pointer", fontSize: "13px", maxWidth: "100%", minWidth: 0 }}>
          <input
            type="checkbox"
            name={fn}
            checked={isChecked}
            onChange={(e) => onChange(e.target.checked)}
            disabled={isReadOnly}
            style={{ width: 17, height: 17, flexShrink: 0, marginTop: "2px", accentColor: "#00A878", cursor: isReadOnly ? "not-allowed" : "pointer" }}
          />
          <span className={lblClass} style={{ whiteSpace: "normal", overflowWrap: "break-word", wordBreak: "break-word", minWidth: 0 }}>{label}{required && <span style={{ color: "#ef4444" }}> *</span>}</span>
        </label>
      </div>
    );
  }

  // 3. Date
  if (fieldtype === "Date") {
    return (
      <div
        className={grpClass}
        key={fn}
        style={wrapperStyle}
        data-fieldname={fn}
        data-fieldtype={fieldtype}
        data-is-custom="true"
        data-required={required ? "true" : "false"}
        data-readonly={isReadOnly ? "true" : "false"}
      >
        {!hideLabel && (
          <label className={lblClass}>
            <span>{label}{required && <span className="clp-required-star" style={{ color: "#ef4444" }}> *</span>}</span>
          </label>
        )}
        <input
          type="date"
          name={fn}
          className={inpClass}
          value={val}
          onChange={(e) => onChange(e.target.value)}
          disabled={isReadOnly}
          readOnly={isReadOnly}
          style={readOnlyStyle}
        />
      </div>
    );
  }

  // 4. Datetime
  if (fieldtype === "Datetime" || fieldtype === "DateTime") {
    // Format value for datetime-local input (YYYY-MM-DDTHH:mm)
    let dtVal = val;
    if (dtVal && typeof dtVal === 'string' && dtVal.includes(' ') && !dtVal.includes('T')) {
      dtVal = dtVal.replace(' ', 'T').slice(0, 16);
    }
    return (
      <div
        className={grpClass}
        key={fn}
        style={wrapperStyle}
        data-fieldname={fn}
        data-fieldtype={fieldtype}
        data-is-custom="true"
        data-required={required ? "true" : "false"}
        data-readonly={isReadOnly ? "true" : "false"}
      >
        {!hideLabel && (
          <label className={lblClass}>
            <span>{label}{required && <span className="clp-required-star" style={{ color: "#ef4444" }}> *</span>}</span>
          </label>
        )}
        <input
          type="datetime-local"
          name={fn}
          className={inpClass}
          value={dtVal}
          onChange={(e) => onChange(e.target.value)}
          disabled={isReadOnly}
          readOnly={isReadOnly}
          style={readOnlyStyle}
        />
      </div>
    );
  }

  // 5. Text / Small Text / Long Text
  if (fieldtype === "Text" || fieldtype === "Small Text" || fieldtype === "Long Text") {
    return (
      <div
        className={grpClass}
        key={fn}
        style={{ ...(field.custom_column ? {} : { gridColumn: "span 2" }), ...wrapperStyle }}
        data-fieldname={fn}
        data-fieldtype={fieldtype}
        data-is-custom="true"
        data-required={required ? "true" : "false"}
        data-readonly={isReadOnly ? "true" : "false"}
      >
        {!hideLabel && (
          <label className={lblClass}>
            <span>{label}{required && <span className="clp-required-star" style={{ color: "#ef4444" }}> *</span>}</span>
          </label>
        )}
        <textarea
          className={inpClass}
          name={fn}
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

  // 6. Text Editor
  if (fieldtype === "Text Editor" || fieldtype === "HTML Editor") {
    return (
      <div
        className={grpClass}
        key={fn}
        style={{ ...(field.custom_column ? {} : { gridColumn: "span 2" }), ...wrapperStyle }}
        data-fieldname={fn}
        data-fieldtype={fieldtype}
        data-is-custom="true"
        data-required={required ? "true" : "false"}
        data-readonly={isReadOnly ? "true" : "false"}
      >
        {!hideLabel && (
          <label className={lblClass}>
            <span>{label}{required && <span className="clp-required-star" style={{ color: "#ef4444" }}> *</span>}</span>
          </label>
        )}
        <textarea
          className={inpClass}
          name={fn}
          rows={5}
          value={val}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          disabled={isReadOnly}
          readOnly={isReadOnly}
          style={{ resize: "vertical", fontFamily: "monospace", fontSize: "12px", ...readOnlyStyle }}
        />
      </div>
    );
  }

  // 7. Number (Int / Float / Currency)
  if (fieldtype === "Int" || fieldtype === "Float" || fieldtype === "Currency") {
    return (
      <div
        className={grpClass}
        key={fn}
        style={wrapperStyle}
        data-fieldname={fn}
        data-fieldtype={fieldtype}
        data-is-custom="true"
        data-required={required ? "true" : "false"}
        data-readonly={isReadOnly ? "true" : "false"}
      >
        {!hideLabel && (
          <label className={lblClass}>
            <span>{label}{required && <span className="clp-required-star" style={{ color: "#ef4444" }}> *</span>}</span>
          </label>
        )}
        <div style={{ position: "relative" }}>
          {fieldtype === "Currency" && (
            <span style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#64748b", fontSize: "13px", fontWeight: 600 }}>
              $
            </span>
          )}
          <input
            type="number"
            name={fn}
            step={fieldtype === "Int" ? "1" : "any"}
            className={inpClass}
            value={val}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            disabled={isReadOnly}
            readOnly={isReadOnly}
            style={{ ...(fieldtype === "Currency" ? { paddingLeft: "26px" } : {}), ...readOnlyStyle }}
          />
        </div>
      </div>
    );
  }

  // 8. Link
  if (fieldtype === "Link") {
    const rawOpts = field.options;
    const options = Array.isArray(rawOpts)
      ? rawOpts
      : typeof rawOpts === "string" && rawOpts.includes("\n")
        ? rawOpts.split("\n").filter(Boolean).map(o => o.trim())
        : null;

    if (options && options.length > 0) {
      return (
        <div
          className={grpClass}
          key={fn}
          style={wrapperStyle}
          data-fieldname={fn}
          data-fieldtype={fieldtype}
          data-is-custom="true"
          data-required={required ? "true" : "false"}
          data-readonly={isReadOnly ? "true" : "false"}
          data-options={field.options || ""}
        >
          {!hideLabel && (
            <label className={lblClass}>
              <span>{label}{required && <span className="clp-required-star" style={{ color: "#ef4444" }}> *</span>}</span>
            </label>
          )}
          <select
            className={selClass}
            name={fn}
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

    return (
      <div
        className={grpClass}
        key={fn}
        style={wrapperStyle}
        data-fieldname={fn}
        data-fieldtype={fieldtype}
        data-is-custom="true"
        data-required={required ? "true" : "false"}
        data-readonly={isReadOnly ? "true" : "false"}
      >
        {!hideLabel && (
          <label className={lblClass}>
            <span>{label}{required && <span className="clp-required-star" style={{ color: "#ef4444" }}> *</span>}</span>
          </label>
        )}
        <input
          type="text"
          name={fn}
          className={inpClass}
          value={val}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder || `Link to ${field.options || label}`}
          disabled={isReadOnly}
          readOnly={isReadOnly}
          style={readOnlyStyle}
        />
      </div>
    );
  }

  // 9. Default: Data / String
  return (
    <div
      className={grpClass}
      key={fn}
      style={wrapperStyle}
      data-fieldname={fn}
      data-fieldtype={fieldtype}
      data-is-custom="true"
      data-required={required ? "true" : "false"}
      data-readonly={isReadOnly ? "true" : "false"}
    >
      {!hideLabel && (
        <label className={lblClass}>
          <span>{label}{required && <span className="clp-required-star" style={{ color: "#ef4444" }}> *</span>}</span>
        </label>
      )}
      <input
        type="text"
        name={fn}
        className={inpClass}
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

/**
 * Reusable Section Custom Fields Renderer Helper
 * Renders all custom fields belonging to a section key or list.
 */
export function SectionCustomFieldsRenderer({
  customFields = [],
  getFieldValue,
  setFieldValue,
  className = "",
  fieldClassName = "",
  labelClassName = "",
  inputClassName = "",
  disabled = false
}) {
  if (!customFields || !Array.isArray(customFields) || customFields.length === 0) {
    return null;
  }

  const visibleFields = customFields.filter(f => f && !f.hidden);
  if (visibleFields.length === 0) return null;

  return (
    <div className={`dynamic-custom-fields-grid ${className}`} style={{ display: "contents" }}>
      {visibleFields.map(f => (
        <DynamicCustomField
          key={f.fieldname}
          field={f}
          value={getFieldValue ? getFieldValue(f.fieldname) : undefined}
          onChange={(val) => setFieldValue && setFieldValue(f.fieldname, val)}
          disabled={disabled || f.read_only}
          className={fieldClassName}
          labelClassName={labelClassName}
          inputClassName={inputClassName}
        />
      ))}
    </div>
  );
}
