import React, { useState, useMemo } from 'react';
import DynamicFormSection from './DynamicFormSection';
import { useDocTypeCustomization } from '../../hooks/useDocTypeCustomization';
import { AlertCircle, Loader2 } from 'lucide-react';

/**
 * DynamicFormRenderer
 * Universal, declarative React Dynamic Form Engine.
 * 
 * Capabilities:
 * - Consumes configuration from useDocTypeCustomization (`GET /api/customisation/resolve/{doctype}`).
 * - Renders sections, tabs, columns, standard fields, and custom fields.
 * - Respects layout accuracy tiers: exact, partial, generated.
 * - Respects field behavior: required, hidden, read-only, label overrides, defaults.
 * - Graceful degradation on API or configuration errors without crashing.
 * 
 * @param {Object} props
 * @param {string} props.doctype - Canonical or registered DocType name
 * @param {Object} [props.formData] - Document field values
 * @param {Function} [props.onChange] - (fieldname, value, isCustom) => void
 * @param {Object} [props.errors] - Field validation errors { [fieldname]: "Error message" }
 * @param {boolean} [props.readOnly=false] - Global form view mode
 * @param {boolean} [props.showTabs=true] - Render tab navigation when tabs exist
 * @param {string} [props.activeTab] - Controlled active tab name
 * @param {Function} [props.onTabChange] - Callback on tab switch
 * @param {React.ReactNode} [props.header] - Optional custom header elements
 * @param {React.ReactNode} [props.footer] - Optional custom footer / submit buttons
 */
export default function DynamicFormRenderer({
  doctype,
  formData = {},
  onChange = () => {},
  errors = {},
  readOnly = false,
  showTabs = true,
  activeTab: controlledTab,
  onTabChange,
  header = null,
  footer = null,
  className = "",
  style = {}
}) {
  const customization = useDocTypeCustomization(doctype, {
    readOnly
  });

  const {
    loading,
    error,
    resolvedSections,
    customFieldValues,
    setFieldValue,
    isFieldHidden,
    isFieldRequired,
    isFieldReadOnly,
    getFieldLabel
  } = customization;

  // Tabs handling
  const tabs = customization?.metadata?.tabs || [];
  const hasTabs = showTabs && Array.isArray(tabs) && tabs.length > 0;

  const [internalTab, setInternalTab] = useState(tabs[0]?.name || '');
  const activeTabName = controlledTab !== undefined ? controlledTab : (internalTab || tabs[0]?.name || '');

  const handleTabClick = (tabName) => {
    if (onTabChange) onTabChange(tabName);
    else setInternalTab(tabName);
  };

  // Group sections by tab if tabs exist
  const displayedSections = useMemo(() => {
    const rawSections = resolvedSections || customization?.metadata?.sections || [];
    if (!Array.isArray(rawSections)) return [];

    const visible = rawSections.filter(s => s && !s.hidden);

    if (!hasTabs || !activeTabName) {
      return visible;
    }

    // Filter sections assigned to this tab (if tab mapping exists)
    const currentTabObj = tabs.find(t => t.name === activeTabName);
    if (currentTabObj && Array.isArray(currentTabObj.sections) && currentTabObj.sections.length > 0) {
      const allowedKeys = new Set(currentTabObj.sections.map(s => String(s).toLowerCase()));
      return visible.filter(s => allowedKeys.has(String(s.key).toLowerCase()));
    }

    return visible;
  }, [resolvedSections, customization?.metadata?.sections, hasTabs, activeTabName, tabs]);

  const handleFieldChange = (fieldname, value, isCustom) => {
    if (isCustom && setFieldValue) {
      setFieldValue(fieldname, value);
    }
    onChange(fieldname, value, isCustom);
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '48px', color: '#64748b', gap: '8px' }}>
        <Loader2 className="animate-spin" size={20} />
        <span>Loading {doctype} configuration...</span>
      </div>
    );
  }

  if (error && (!displayedSections || displayedSections.length === 0)) {
    return (
      <div style={{ padding: '24px', background: '#fef2f2', border: '1px solid #fee2e2', borderRadius: '8px', color: '#b91c1c', display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
        <AlertCircle size={20} style={{ flexShrink: 0, marginTop: '2px' }} />
        <div>
          <h4 style={{ margin: '0 0 4px', fontSize: '14px', fontWeight: 600 }}>Customization Error</h4>
          <p style={{ margin: 0, fontSize: '13px' }}>{String(error)}</p>
        </div>
      </div>
    );
  }

  const accuracy = customization?.metadata?.layout_accuracy || 'generated';

  return (
    <div className={`dynamic-form-renderer-container ${className}`} style={{ width: '100%', ...style }}>
      {header}

      {/* Tabs bar */}
      {hasTabs && (
        <div
          className="dynamic-form-tabs-bar"
          style={{
            display: 'flex',
            gap: '8px',
            borderBottom: '1px solid #e2e8f0',
            marginBottom: '20px',
            overflowX: 'auto',
            paddingBottom: '2px'
          }}
        >
          {tabs.map(t => {
            const isActive = t.name === activeTabName;
            return (
              <button
                key={t.name}
                type="button"
                onClick={() => handleTabClick(t.name)}
                style={{
                  padding: '10px 16px',
                  background: 'none',
                  border: 'none',
                  borderBottom: isActive ? '2px solid #00A878' : '2px solid transparent',
                  color: isActive ? '#00A878' : '#64748b',
                  fontWeight: isActive ? 600 : 500,
                  fontSize: '14px',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  transition: 'all 0.2s'
                }}
              >
                {t.label || t.name}
              </button>
            );
          })}
        </div>
      )}

      {/* Sections render */}
      <div className="dynamic-form-sections-wrapper">
        {displayedSections.map(sec => (
          <DynamicFormSection
            key={sec.key}
            section={sec}
            formData={formData}
            customFieldValues={customFieldValues}
            onFieldChange={handleFieldChange}
            errors={errors}
            disabled={readOnly}
          />
        ))}

        {displayedSections.length === 0 && (
          <div style={{ padding: '32px', textAlign: 'center', color: '#94a3b8', fontSize: '14px' }}>
            No visible fields configured for this view.
          </div>
        )}
      </div>

      {footer}
    </div>
  );
}
