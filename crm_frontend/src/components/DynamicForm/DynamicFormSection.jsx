import React, { useState } from 'react';
import DynamicFormField from './DynamicFormField';
import { ChevronDown, ChevronRight } from 'lucide-react';

/**
 * DynamicFormSection
 * Renders a single section of a DocType layout, supporting:
 * - 1, 2, or 3 columns
 * - Section header and optional collapse
 * - Child field grid
 * - Read-only and hidden state inheritance
 */
export default function DynamicFormSection({
  section,
  formData = {},
  customFieldValues = {},
  onFieldChange = () => {},
  errors = {},
  disabled = false,
  collapsible = false,
  className = "",
  style = {}
}) {
  if (!section || section.hidden) return null;

  const [collapsed, setCollapsed] = useState(Boolean(section.collapsed));
  const cols = Math.min(Math.max(section.columns || 2, 1), 4);
  const isSecReadOnly = disabled || Boolean(section.read_only);

  const fields = (section.fields || []).filter(f => f && !f.hidden);
  if (fields.length === 0) return null;

  const gridStyle = {
    display: 'grid',
    gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
    gap: '16px 20px',
    marginTop: section.label ? '16px' : '0'
  };

  return (
    <div
      className={`dynamic-form-section-card ${className}`}
      style={{
        background: '#ffffff',
        border: '1px solid #e2e8f0',
        borderRadius: '12px',
        padding: '24px',
        marginBottom: '20px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
        ...style
      }}
      data-section-key={section.key}
    >
      {section.label && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            cursor: collapsible ? 'pointer' : 'default',
            userSelect: 'none',
            paddingBottom: collapsed ? '0' : '12px',
            borderBottom: collapsed ? 'none' : '1px solid #f1f5f9'
          }}
          onClick={() => collapsible && setCollapsed(!collapsed)}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 600, color: '#1e293b' }}>
              {section.label}
            </h3>
            {section.is_custom && (
              <span style={{ fontSize: '10px', background: '#e0f2fe', color: '#0369a1', padding: '2px 6px', borderRadius: '4px', fontWeight: 600 }}>
                CUSTOM
              </span>
            )}
          </div>
          {collapsible && (
            <button
              type="button"
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}
            >
              {collapsed ? <ChevronRight size={18} /> : <ChevronDown size={18} />}
            </button>
          )}
        </div>
      )}

      {!collapsed && (
        <div style={gridStyle}>
          {fields.map(field => {
            const fn = field.fieldname;
            const val = field.is_custom
              ? (customFieldValues[fn] ?? formData[fn])
              : (formData[fn] ?? customFieldValues[fn]);

            return (
              <DynamicFormField
                key={fn}
                field={{
                  ...field,
                  read_only: isSecReadOnly || field.read_only
                }}
                value={val}
                onChange={(newVal) => onFieldChange(fn, newVal, Boolean(field.is_custom))}
                disabled={isSecReadOnly}
                error={errors[fn]}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
