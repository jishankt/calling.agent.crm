import React, { useState, useEffect } from "react";

const GENERIC_GRID_STYLE_ID = "generic-custom-form-containment-styles";
let genericFormMountCount = 0;

const getEffectiveCols = (numCols, viewportWidth) => {
  const safeCols = Math.max(1, parseInt(numCols, 10) || 2);
  if (viewportWidth <= 768) return 1;
  if (viewportWidth < 1024) return Math.min(safeCols, 2);
  return safeCols;
};

const adaptColumnBuckets = (columnBuckets, effectiveCols) => {
  if (!Array.isArray(columnBuckets) || effectiveCols >= columnBuckets.length || effectiveCols < 1) {
    return columnBuckets;
  }
  const maxRows = columnBuckets.reduce((maxLen, col) => Math.max(maxLen, col.length), 0);
  const ordered = [];
  for (let r = 0; r < maxRows; r++) {
    for (let c = 0; c < columnBuckets.length; c++) {
      if (columnBuckets[c][r]) {
        ordered.push(columnBuckets[c][r]);
      }
    }
  }
  const adapted = Array.from({ length: effectiveCols }, () => []);
  ordered.forEach((item, idx) => {
    adapted[idx % effectiveCols].push(item);
  });
  return adapted;
};
import DynamicCustomField from "./DynamicCustomField";
import { Check } from "lucide-react";

/**
 * GenericCustomForm:
 * A reusable, robust component that renders any DocType's sections and fields.
 * Supports:
 * - Dynamic Stepper navigation with smooth horizontal scroll on overflow
 * - Collapsible section cards
 * - 1, 2, or 3-column responsive field grids
 * - Custom field rendering via DynamicCustomField
 * - Native form field rendering via custom renderField callback
 * - Wizard Next/Previous buttons
 *
 * @param {Object} props
 * @param {Array} props.layout - Array of sections: [{ key, label, desc, fields: [...], columns }]
 * @param {Object} props.formData - Standard document values
 * @param {Function} props.onFieldChange - (fieldname, value) => void
 * @param {Object} [props.customFieldValues] - User-created custom field values
 * @param {Function} [props.onCustomFieldChange] - (fieldname, value) => void
 * @param {Function} [props.renderField] - Optional custom renderer: (field, value, onChange) => ReactNode
 * @param {Boolean} [props.readOnly] - View mode vs edit mode
 * @param {Boolean} [props.showStepper] - Whether to show the top stepper navigation bar (default: true)
 * @param {String} [props.activeStep] - Controlled active section key
 * @param {Function} [props.onStepChange] - Callback when active section tab changes
 * @param {Function} [props.isSectionComplete] - (sectionKey) => boolean
 */
export default function GenericCustomForm({
  layout = [],
  formData = {},
  onFieldChange = () => {},
  customFieldValues = {},
  onCustomFieldChange = () => {},
  renderField,
  readOnly = false,
  showStepper = true,
  activeStep: controlledActiveStep,
  onStepChange,
  isSectionComplete
}) {
  const [viewportWidth, setViewportWidth] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth : 1280
  );

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const handleResize = () => setViewportWidth(window.innerWidth);
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return undefined;
    genericFormMountCount += 1;
    let styleEl = document.getElementById(GENERIC_GRID_STYLE_ID);
    if (!styleEl) {
      styleEl = document.createElement("style");
      styleEl.id = GENERIC_GRID_STYLE_ID;
      styleEl.textContent = `
        [data-generic-custom-form-grid="true"] > * {
          width: 100%;
          max-width: 100%;
          min-width: 0;
          box-sizing: border-box;
        }
        [data-generic-custom-form-grid="true"] [data-fieldname],
        [data-generic-custom-form-grid="true"] .clp-form-group,
        [data-generic-custom-form-grid="true"] .clp-form-group > * {
          max-width: 100%;
          min-width: 0;
          box-sizing: border-box;
        }
        [data-generic-custom-form-grid="true"] .clp-form-group {
          width: 100%;
        }
        [data-generic-custom-form-grid="true"] .clp-label,
        [data-generic-custom-form-grid="true"] label,
        [data-generic-custom-form-grid="true"] label > span,
        [data-generic-custom-form-grid="true"] .terr-hint-subtle,
        [data-generic-custom-form-grid="true"] small,
        [data-generic-custom-form-grid="true"] p {
          max-width: 100%;
          min-width: 0;
          white-space: normal;
          overflow-wrap: break-word;
          word-break: break-word;
          line-height: 1.35;
        }
        [data-generic-custom-form-grid="true"] .clp-label {
          flex-wrap: wrap;
        }
        [data-generic-custom-form-grid="true"] input:not([type="checkbox"]):not([type="radio"]),
        [data-generic-custom-form-grid="true"] select,
        [data-generic-custom-form-grid="true"] textarea,
        [data-generic-custom-form-grid="true"] .clp-input,
        [data-generic-custom-form-grid="true"] .clp-select,
        [data-generic-custom-form-grid="true"] .clp-textarea,
        [data-generic-custom-form-grid="true"] .searchable-input,
        [data-generic-custom-form-grid="true"] .so-select {
          width: 100%;
          max-width: 100%;
          min-width: 0;
          box-sizing: border-box;
        }
      `;
      (document.head || document.documentElement).appendChild(styleEl);
    }
    return () => {
      genericFormMountCount = Math.max(0, genericFormMountCount - 1);
      if (genericFormMountCount === 0) {
        document.getElementById(GENERIC_GRID_STYLE_ID)?.remove();
      }
    };
  }, []);

  const visibleSections = (layout || []).filter(s => s && !s.hidden);
  const [internalActiveStep, setInternalActiveStep] = useState(
    visibleSections[0]?.key || ""
  );

  const activeKey = controlledActiveStep !== undefined ? controlledActiveStep : internalActiveStep;
  const setActiveKey = (newKey) => {
    if (onStepChange) onStepChange(newKey);
    else setInternalActiveStep(newKey);
  };

  const activeSection = visibleSections.find(s => s.key === activeKey) || visibleSections[0];
  const activeSectionIdx = visibleSections.findIndex(s => s.key === activeSection?.key);

  const handleNextStep = () => {
    if (activeSectionIdx < visibleSections.length - 1) {
      setActiveKey(visibleSections[activeSectionIdx + 1].key);
    }
  };

  const handlePrevStep = () => {
    if (activeSectionIdx > 0) {
      setActiveKey(visibleSections[activeSectionIdx - 1].key);
    }
  };

  const defaultIsComplete = (key) => {
    if (typeof isSectionComplete === "function") {
      return isSectionComplete(key);
    }
    const sec = visibleSections.find(s => s.key === key);
    if (!sec || !sec.fields) return false;
    const requiredFields = sec.fields.filter(f => f.required);
    if (requiredFields.length === 0) return false;
    return requiredFields.every(f => {
      const val = formData[f.fieldname] ?? customFieldValues[f.fieldname];
      return val !== undefined && val !== null && String(val).trim() !== "";
    });
  };

  return (
    <div className="generic-custom-form-wrapper" style={{ width: "100%", display: "flex", flexDirection: "column", gap: "14px" }}>
      {/* ── 1. RESPONSIVE HORIZONTAL STEPPER ── */}
      {showStepper && visibleSections.length > 0 && (
        <div className="clp-stepper-bar">
          {visibleSections.map((sec, idx) => {
            const num = String(idx + 1).padStart(2, "0");
            const isActive = sec.key === activeSection?.key;
            const complete = defaultIsComplete(sec.key);

            return (
              <div
                key={sec.key}
                className={`clp-step-item ${isActive ? "active" : ""} ${complete ? "completed" : ""}`}
                onClick={() => setActiveKey(sec.key)}
              >
                <div className="clp-step-badge">
                  {complete ? <Check size={14} /> : num}
                </div>
                <div className="clp-step-info">
                  <span className="clp-step-title">{sec.label || `Section ${num}`}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── 2. ACTIVE SECTION CARD ── */}
      {activeSection && (() => {
        const sectionNum = String(activeSectionIdx + 1).padStart(2, "0");
        const complete = defaultIsComplete(activeSection.key);
        const numCols = activeSection.columns || 2;
        const visibleFields = (activeSection.fields || []).filter(f => f && !f.hidden);

        return (
          <section key={activeSection.key} id={`sec-${activeSection.key}`} className="clp-section-card">
            {/* Section Header */}
            <div className="clp-section-header">
              <div className="clp-section-header-left">
                <div className="clp-section-number-badge">
                  {complete ? <Check size={14} /> : sectionNum}
                </div>
                <div className="clp-section-title-wrap">
                  <h2 className="clp-section-title">
                    [ {sectionNum} ] {activeSection.label}
                  </h2>
                  <p className="clp-section-desc">
                    {activeSection.desc || `Enter details for ${activeSection.label}`}
                  </p>
                </div>
              </div>
            </div>

            {/* Section Body */}
            <div className="clp-section-body">
              {(() => {
                const columnBuckets = Array.from({ length: numCols }, () => []);
                visibleFields.forEach((field, flatIdx) => {
                  let cIdx = -1;
                  if (field.custom_column && field.custom_column.startsWith("col_")) {
                    cIdx = parseInt(field.custom_column.replace("col_", ""), 10);
                  }
                  if (isNaN(cIdx) || cIdx < 0 || cIdx >= numCols) {
                    cIdx = flatIdx % numCols;
                  }
                  columnBuckets[cIdx].push(field);
                });

                return (
                  <div
                    className="clp-multi-column-grid"
                    data-generic-custom-form-grid="true"
                    data-custom-columns={getEffectiveCols(numCols, viewportWidth)}
                    style={{
                      display: "grid",
                      gridTemplateColumns: `repeat(${getEffectiveCols(numCols, viewportWidth)}, minmax(0, 1fr))`,
                      columnGap: getEffectiveCols(numCols, viewportWidth) >= 5 ? "12px" : "16px",
                      rowGap: "14px",
                      alignItems: "start",
                      width: "100%",
                      maxWidth: "100%",
                      minWidth: 0,
                      boxSizing: "border-box"
                    }}
                  >
                    {adaptColumnBuckets(columnBuckets, getEffectiveCols(numCols, viewportWidth)).map((colFields, cIdx) => (
                      <div
                        key={`col-${cIdx}`}
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: "14px",
                          minWidth: 0,
                          maxWidth: "100%",
                          width: "100%",
                          boxSizing: "border-box"
                        }}
                      >
                        {colFields.map(field => {
                          const fn = field.fieldname;
                          const isCustom = field.is_custom || Object.prototype.hasOwnProperty.call(customFieldValues, fn);
                          const val = isCustom ? customFieldValues[fn] : formData[fn];
                          const onChange = (newVal) => {
                            if (isCustom) onCustomFieldChange(fn, newVal);
                            else onFieldChange(fn, newVal);
                          };

                          if (typeof renderField === "function") {
                            const customRendered = renderField(field, val, onChange);
                            if (customRendered) return <React.Fragment key={fn}>{customRendered}</React.Fragment>;
                          }

                          return (
                            <DynamicCustomField
                              key={fn}
                              field={field}
                              value={val}
                              onChange={onChange}
                              disabled={readOnly || !!field.read_only}
                            />
                          );
                        })}
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>

              {/* Wizard Footer Navigation */}
              <div className="clp-section-footer">
                <button
                  type="button"
                  className="clp-btn clp-btn-ghost"
                  onClick={handlePrevStep}
                  disabled={activeSectionIdx === 0}
                  style={{
                    visibility: activeSectionIdx === 0 ? "hidden" : "visible",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px"
                  }}
                >
                  Previous
                </button>

                {activeSectionIdx < visibleSections.length - 1 && (
                  <button
                    type="button"
                    className="clp-btn clp-btn-primary"
                    onClick={handleNextStep}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "6px"
                    }}
                  >
                    Next
                  </button>
                )}
              </div>
          </section>
        );
      })()}
    </div>
  );
}
