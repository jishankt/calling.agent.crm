import React from "react";
import DynamicCustomField from "../../common/DynamicCustomField";
import DynamicTableField from "../../common/DynamicTableField";
import ToggleSwitch from "../../common/ToggleSwitch";
import SearchableSelect from "../../common/SearchableSelect";
import { getWidgetEntry } from "../widgets/widgetRegistry";
import { normalizeFieldToken } from "../grid/getSectionGridProps";
import { getCurrencyDecimals } from "../../../hooks/useCompanyCurrency";

/**
 * Resolve field value seamlessly whether form state uses snake_case (DB authoritative)
 * or camelCase (legacy page state).
 */
export function readFieldValue(formData, customFieldValues, field) {
  const fn = field?.fieldname;
  if (!fn) return "";

  if (field?.is_custom && customFieldValues && customFieldValues[fn] !== undefined) {
    return customFieldValues[fn];
  }
  if (formData && formData[fn] !== undefined) {
    return formData[fn];
  }

  const camel = fn.replace(/_([a-z0-9])/g, (_, ch) => ch.toUpperCase());
  if (formData && formData[camel] !== undefined) {
    return formData[camel];
  }

  const customNested = formData?.custom_fields;
  if (customNested && customNested[fn] !== undefined) {
    return customNested[fn];
  }
  return "";
}

function parseSelectOptions(rawOptions, dynamicOptions) {
  if (Array.isArray(dynamicOptions) && dynamicOptions.length > 0) {
    return dynamicOptions.map((opt) =>
      typeof opt === "string"
        ? { label: opt, value: opt }
        : { label: opt?.label ?? String(opt?.value ?? ""), value: opt?.value ?? opt?.label ?? "" }
    );
  }
  if (Array.isArray(rawOptions)) {
    return rawOptions.map((opt) =>
      typeof opt === "string"
        ? { label: opt.trim(), value: opt.trim() }
        : { label: opt?.label ?? String(opt?.value ?? ""), value: opt?.value ?? opt?.label ?? "" }
    );
  }
  if (typeof rawOptions === "string") {
    return rawOptions
      .split("\n")
      .map((o) => o.trim())
      .filter(Boolean)
      .map((o) => ({ label: o, value: o }));
  }
  return [];
}

/**
 * Generic, metadata-driven single field renderer.
 * Zero DocType conditionals: bespoke controls come exclusively from widgetRegistry or context hooks.
 */
export default function SchemaFieldRenderer({
  doctype,
  field,
  formData,
  customFieldValues,
  onFieldChange,
  onCustomFieldChange,
  sectionReadOnly = false,
  companionFieldSet = new Set(),
  propertyOverrides = {},
  widgetContext = {},
}) {
  if (!field || !field.fieldname) return null;

  const fn = field.fieldname;
  const norm = normalizeFieldToken(fn);
  if (companionFieldSet.has(fn) || companionFieldSet.has(norm)) {
    return null;
  }

  const override =
    propertyOverrides?.[fn.toLowerCase()] ||
    propertyOverrides?.[norm] ||
    {};

  const isHidden = override.hidden !== undefined ? Boolean(override.hidden) : Boolean(field.hidden);
  if (isHidden) return null;

  const finalLabel = override.label || field.label || fn;
  const finalRequired =
    override.required !== undefined ? Boolean(override.required) : Boolean(field.required);
  const finalReadOnly =
    Boolean(sectionReadOnly) ||
    (override.read_only !== undefined ? Boolean(override.read_only) : Boolean(field.read_only));

  const fieldMeta = {
    ...field,
    label: finalLabel,
    required: finalRequired,
    read_only: finalReadOnly,
  };

  const value = readFieldValue(formData, customFieldValues, fieldMeta);
  const handleValueChange = (nextVal) => {
    if (fieldMeta.is_custom && typeof onCustomFieldChange === "function") {
      onCustomFieldChange(fn, nextVal);
    } else if (typeof onFieldChange === "function") {
      onFieldChange(fn, nextVal, fieldMeta);
    }
  };

  // 1. Check composite widget registry first ("DocType.fieldname")
  const widgetEntry = getWidgetEntry(doctype, fn);
  if (widgetEntry && widgetEntry.component) {
    const WidgetComponent = widgetEntry.component;
    return (
      <div
        data-fieldname={fn}
        data-required={finalRequired ? "true" : "false"}
        data-readonly={finalReadOnly ? "true" : "false"}
        style={{
          display: "contents",
          ...(widgetEntry.fullWidth ? { gridColumn: "1 / -1" } : {}),
        }}
      >
        <WidgetComponent
          doctype={doctype}
          field={fieldMeta}
          value={value}
          onChange={handleValueChange}
          formData={formData}
          onFieldChange={onFieldChange}
          readOnly={finalReadOnly}
          required={finalRequired}
          label={finalLabel}
          context={widgetContext}
        />
      </div>
    );
  }

  // 1b. Optional page-supplied renderer callback for Link/Date/custom UI overrides
  const camelFn = fn.replace(/_([a-z0-9])/g, (_, ch) => ch.toUpperCase());
  const customRenderer =
    widgetContext?.fieldRenderers?.[fn] ||
    widgetContext?.fieldRenderers?.[camelFn] ||
    widgetContext?.fieldRenderers?.[norm];
  if (typeof customRenderer === "function") {
    const renderedOverride = customRenderer({
      fieldname: fn,
      field: fieldMeta,
      label: finalLabel,
      required: finalRequired,
      readOnly: finalReadOnly,
      value,
      onChange: handleValueChange,
    });
    if (renderedOverride !== undefined && renderedOverride !== null) {
      return (
        <div
          data-fieldname={fn}
          data-fieldtype={fieldMeta.fieldtype || "Data"}
          data-required={finalRequired ? "true" : "false"}
          data-readonly={finalReadOnly ? "true" : "false"}
          style={{ display: "contents" }}
        >
          {renderedOverride}
        </div>
      );
    }
  }

  // 2. Dynamic Custom Fields delegate to shared DynamicCustomField
  if (fieldMeta.is_custom) {
    return (
      <DynamicCustomField
        key={fn}
        field={fieldMeta}
        value={value}
        onChange={handleValueChange}
        disabled={finalReadOnly}
      />
    );
  }

  const readOnlyInputStyle = finalReadOnly
    ? { backgroundColor: "#f1f5f9", cursor: "not-allowed", color: "#64748b" }
    : {};
  const fieldtype = String(fieldMeta.fieldtype || "Data");
  const lowerType = fieldtype.toLowerCase();
  const fieldCtx = widgetContext?.fieldConfig?.[fn] || widgetContext?.fieldConfig?.[norm] || {};
  const dynamicOptions = widgetContext?.fieldOptions?.[fn] ?? widgetContext?.fieldOptions?.[norm];
  const onCreateNew = widgetContext?.fieldCreateHandlers?.[fn] ?? widgetContext?.fieldCreateHandlers?.[norm];
  const errorText = widgetContext?.fieldErrors?.[fn] ?? widgetContext?.fieldErrors?.[norm];
  const placeholder = fieldCtx.placeholder || fieldMeta.placeholder || finalLabel;

  const renderStandardControl = () => {
    // Child Table
    if (lowerType === "table") {
      return (
        <DynamicTableField
          field={fieldMeta}
          value={Array.isArray(value) ? value : []}
          onChange={handleValueChange}
          disabled={finalReadOnly}
        />
      );
    }

    // Boolean Check -> Pill ToggleSwitch
    if (lowerType === "check" || lowerType === "checkbox") {
      return (
        <div className="clp-toggle-box" style={{ height: "100%" }}>
          <ToggleSwitch
            id={`schema-toggle-${doctype}-${fn}`}
            name={fn}
            checked={Boolean(value)}
            onChange={(e) => handleValueChange(e.target.checked)}
            disabled={finalReadOnly}
            label={
              <span>
                {finalLabel}
                {finalRequired && <span className="clp-required-star">*</span>}
              </span>
            }
          />
        </div>
      );
    }

    // Searchable Link / Select when rich options or create handler are provided
    if (
      (lowerType === "link" || lowerType === "select") &&
      (Array.isArray(dynamicOptions) || typeof onCreateNew === "function")
    ) {
      const opts = parseSelectOptions(fieldMeta.options, dynamicOptions);
      if (fieldCtx.useNativeSelect) {
        return (
          <div className="clp-form-group" key={fn}>
            <label className="clp-label">
              <span>
                {finalLabel}
                {finalRequired && <span className="clp-required-star">*</span>}
              </span>
            </label>
            <select
              className="clp-select"
              value={value ?? ""}
              onChange={(e) => handleValueChange(e.target.value)}
              disabled={finalReadOnly || Boolean(fieldCtx.loading)}
              style={readOnlyInputStyle}
            >
              <option value="">{fieldCtx.loading ? "Loading..." : placeholder}</option>
              {opts.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        );
      }

      return (
        <div className="clp-form-group" key={fn}>
          <label className="clp-label">
            <span>
              {finalLabel}
              {finalRequired && <span className="clp-required-star">*</span>}
            </span>
          </label>
          <SearchableSelect
            name={fn}
            fieldname={fn}
            className="clp-select"
            value={value ?? ""}
            onChange={handleValueChange}
            options={opts}
            placeholder={placeholder}
            disabled={finalReadOnly}
            isReadOnly={finalReadOnly}
            onCreateNew={onCreateNew}
            createNewText={fieldCtx.createNewText}
          />
        </div>
      );
    }

    // Standard Select
    if (lowerType === "select") {
      const opts = parseSelectOptions(fieldMeta.options, dynamicOptions);
      return (
        <div className="clp-form-group" key={fn}>
          <label className="clp-label">
            <span>
              {finalLabel}
              {finalRequired && <span className="clp-required-star">*</span>}
            </span>
          </label>
          <select
            className="clp-select"
            value={value ?? ""}
            onChange={(e) => handleValueChange(e.target.value)}
            disabled={finalReadOnly}
            style={readOnlyInputStyle}
          >
            <option value="">{fieldCtx.emptyLabel || `Select ${finalLabel}...`}</option>
            {opts.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      );
    }

    // Multiline Text / Text Editor
    if (["text", "small text", "long text", "text editor"].includes(lowerType)) {
      return (
        <div className="clp-form-group" key={fn} style={{ gridColumn: "1 / -1" }}>
          <label className="clp-label">
            <span>
              {finalLabel}
              {finalRequired && <span className="clp-required-star">*</span>}
            </span>
          </label>
          <textarea
            className="clp-textarea"
            rows={fieldCtx.rows || 3}
            value={value ?? ""}
            onChange={(e) => handleValueChange(e.target.value)}
            placeholder={placeholder}
            disabled={finalReadOnly}
            readOnly={finalReadOnly}
            style={readOnlyInputStyle}
          />
        </div>
      );
    }

    // Currency / Number input (supports optional currency prefix badge)
    if (["int", "float", "currency", "percent"].includes(lowerType)) {
      const currencyDecimals =
        lowerType === "currency"
          ? fieldCtx.decimals ??
          getCurrencyDecimals(
            fieldCtx.currency ||
            formData?.currency ||
            localStorage.getItem("company_currency") ||
            "INR"
          )
          : 2;
      return (
        <div className="clp-form-group" key={fn}>
          <label className="clp-label">
            <span>
              {finalLabel}
              {finalRequired && <span className="clp-required-star">*</span>}
            </span>
          </label>
          <div style={{ display: "flex", width: "100%", alignItems: "stretch" }}>
            {fieldCtx.prefix && (
              <span
                className="clp-input-prefix"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  padding: "0 10px",
                  border: "1px solid var(--clp-border, #e2e8f0)",
                  borderRight: "none",
                  borderRadius: "8px 0 0 8px",
                  fontSize: "13px",
                  fontWeight: 600,
                  backgroundColor: "var(--clp-surface-2, #f8fafc)",
                }}
              >
                {fieldCtx.prefix}
              </span>
            )}
            <input
              type="number"
              step={
                lowerType === "int"
                  ? "1"
                  : lowerType === "currency"
                    ? currencyDecimals === 3
                      ? "0.001"
                      : "0.01"
                    : "any"
              }
              className="clp-input"
              value={value ?? ""}
              onFocus={() => {
                if (
                  lowerType === "currency" &&
                  value !== "" &&
                  value !== null &&
                  value !== undefined &&
                  Number(value) === 0
                ) {
                  handleValueChange("");
                }
              }}
              onBlur={(e) => {
                if (lowerType === "currency") {
                  const raw = String(e.target.value ?? "").trim();
                  if (raw === "") {
                    handleValueChange((0).toFixed(currencyDecimals));
                  } else if (!isNaN(Number(raw))) {
                    handleValueChange(Number(raw).toFixed(currencyDecimals));
                  }
                }
              }}
              onChange={(e) => handleValueChange(e.target.value)}
              placeholder={placeholder}
              disabled={finalReadOnly}
              readOnly={finalReadOnly}
              style={{
                ...(fieldCtx.prefix ? { borderRadius: "0 8px 8px 0" } : {}),
                ...(lowerType === "currency" ? { textAlign: "right" } : {}),
                ...(fieldCtx.inputStyle || {}),
                ...readOnlyInputStyle,
              }}
            />
          </div>
        </div>
      );
    }

    // Date / Datetime / Email / Phone / Standard Text
    const inputType =
      lowerType === "date"
        ? "date"
        : lowerType === "datetime"
          ? "datetime-local"
          : lowerType === "email" || fn === "email"
            ? "email"
            : "text";

    return (
      <div className="clp-form-group" key={fn}>
        <label className="clp-label">
          <span>
            {finalLabel}
            {finalRequired && <span className="clp-required-star">*</span>}
          </span>
        </label>
        <input
          type={inputType}
          className="clp-input"
          value={value ?? ""}
          onChange={(e) => handleValueChange(e.target.value)}
          placeholder={placeholder}
          required={finalRequired}
          disabled={finalReadOnly}
          readOnly={finalReadOnly}
          style={readOnlyInputStyle}
        />
        {errorText && (
          <span className="clp-field-error" style={{ color: "#ef4444", fontSize: "12px", marginTop: "4px" }}>
            {errorText}
          </span>
        )}
      </div>
    );
  };

  const rendered = renderStandardControl();
  if (!rendered) return null;

  return (
    <div
      data-fieldname={fn}
      data-fieldtype={fieldtype}
      data-required={finalRequired ? "true" : "false"}
      data-readonly={finalReadOnly ? "true" : "false"}
      style={{ display: "contents" }}
    >
      {rendered}
    </div>
  );
}