import React from 'react';
import DynamicCustomField from '../common/DynamicCustomField';

/**
 * DynamicFormField
 * Universal field renderer for standard and custom fields in the Dynamic Form Engine.
 * 
 * Supports:
 * - Data, Text, Small Text, Long Text, Text Editor, HTML Editor
 * - Int, Float, Currency, Percent
 * - Check / Checkbox
 * - Date, Datetime
 * - Select
 * - Link
 * - Table / Child Table placeholder/indicator
 * - Password, Email, Phone
 */
export default function DynamicFormField({
  field,
  value,
  onChange,
  disabled = false,
  error = null,
  className = "",
  style = {}
}) {
  if (!field || field.hidden) return null;

  const fn = field.fieldname;
  const label = field.label || fn;
  const fieldtype = field.fieldtype || 'Data';
  const required = Boolean(field.required);
  const isReadOnly = disabled || Boolean(field.read_only);
  const placeholder = field.placeholder || label;
  const val = value !== undefined && value !== null ? value : '';

  // Delegate standard supported types to DynamicCustomField
  const handledTypes = new Set([
    'Select', 'Check', 'Checkbox', 'Date', 'Datetime', 'DateTime',
    'Text', 'Small Text', 'Long Text', 'Text Editor', 'HTML Editor',
    'Int', 'Float', 'Currency', 'Link', 'Data'
  ]);

  if (handledTypes.has(fieldtype)) {
    return (
      <div className={`dynamic-form-field-wrapper ${className}`} style={style}>
        <DynamicCustomField
          field={field}
          value={val}
          onChange={onChange}
          disabled={isReadOnly}
        />
        {error && (
          <span style={{ color: '#ef4444', fontSize: '11px', marginTop: '4px', display: 'block' }}>
            {error}
          </span>
        )}
      </div>
    );
  }

  // Percent
  if (fieldtype === 'Percent') {
    return (
      <div className={`clp-form-group ${className}`} style={style} data-fieldname={fn} data-fieldtype={fieldtype}>
        <label className="clp-label">
          <span>{label}{required && <span style={{ color: '#ef4444' }}> *</span>}</span>
        </label>
        <div style={{ position: 'relative' }}>
          <input
            type="number"
            step="any"
            className="clp-input"
            value={val}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            disabled={isReadOnly}
            readOnly={isReadOnly}
            style={isReadOnly ? { backgroundColor: '#f1f5f9', cursor: 'not-allowed' } : {}}
          />
          <span style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', color: '#64748b', fontSize: '13px', fontWeight: 600 }}>
            %
          </span>
        </div>
        {error && <span style={{ color: '#ef4444', fontSize: '11px', marginTop: '4px', display: 'block' }}>{error}</span>}
      </div>
    );
  }

  // Email / Phone / Password
  if (['Email', 'Phone', 'Password'].includes(fieldtype)) {
    const inputType = fieldtype === 'Email' ? 'email' : fieldtype === 'Password' ? 'password' : 'tel';
    return (
      <div className={`clp-form-group ${className}`} style={style} data-fieldname={fn} data-fieldtype={fieldtype}>
        <label className="clp-label">
          <span>{label}{required && <span style={{ color: '#ef4444' }}> *</span>}</span>
        </label>
        <input
          type={inputType}
          className="clp-input"
          value={val}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          disabled={isReadOnly}
          readOnly={isReadOnly}
          style={isReadOnly ? { backgroundColor: '#f1f5f9', cursor: 'not-allowed' } : {}}
        />
        {error && <span style={{ color: '#ef4444', fontSize: '11px', marginTop: '4px', display: 'block' }}>{error}</span>}
      </div>
    );
  }

  // Child Table / Table reference
  if (fieldtype === 'Table') {
    return (
      <div className={`clp-form-group clp-table-reference ${className}`} style={{ gridColumn: '1 / -1', ...style }} data-fieldname={fn} data-fieldtype={fieldtype}>
        <label className="clp-label">
          <span>{label}</span>
        </label>
        <div style={{ padding: '12px 16px', background: '#f8fafc', border: '1px dashed #cbd5e1', borderRadius: '8px', color: '#64748b', fontSize: '13px' }}>
          Child Table: <strong>{field.options || fn}</strong> (Managed via table editor)
        </div>
      </div>
    );
  }

  // Default Fallback
  return (
    <div className={`clp-form-group ${className}`} style={style} data-fieldname={fn} data-fieldtype={fieldtype}>
      <label className="clp-label">
        <span>{label}{required && <span style={{ color: '#ef4444' }}> *</span>}</span>
      </label>
      <input
        type="text"
        className="clp-input"
        value={val}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={isReadOnly}
        readOnly={isReadOnly}
        style={isReadOnly ? { backgroundColor: '#f1f5f9', cursor: 'not-allowed' } : {}}
      />
      {error && <span style={{ color: '#ef4444', fontSize: '11px', marginTop: '4px', display: 'block' }}>{error}</span>}
    </div>
  );
}
