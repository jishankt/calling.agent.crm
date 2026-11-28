import React, { useMemo, useEffect, useRef, useState, useImperativeHandle, forwardRef } from "react";
import { mergeLayout } from "../../utils/mergeLayout";
import DynamicCustomField from "../common/DynamicCustomField";

const norm = (str) => String(str || "").toLowerCase().replace(/[^a-z0-9]/g, "");

/**
 * Validates required visible fields against current form values and customization.
 * Returns the label of the first missing required field, or null.
 */
// eslint-disable-next-line react-refresh/only-export-components
export function validateRequired(customization, entries = []) {
  if (!entries || !Array.isArray(entries)) return null;

  for (const entry of entries) {
    if (entry.visible === false) continue;
    const fn = entry.fieldname;
    const prop = customization?.getFieldProperty
      ? customization.getFieldProperty(fn, {
        label: entry.label,
        required: entry.required,
        read_only: entry.readOnly
      })
      : { label: entry.label, required: entry.required, hidden: false };

    if (prop.hidden) continue;
    if (prop.required) {
      const val = entry.value !== undefined ? entry.value : entry.getValue?.();
      const isEmpty = val === undefined || val === null || String(val).trim() === "";
      if (isEmpty) {
        return `${prop.label || entry.label || fn}`;
      }
    }
  }
  return null;
}

/**
 * FormLayout: Declarative Layout Engine
 *
 * Walks children (<FormSection>, <CField>, <FixedBlock>), extracts base metadata,
 * merges with saved customization and custom fields, and renders fields and sections
 * into resolved responsive columns and order.
 */
const FormLayout = forwardRef(function FormLayout(
  {
    customization = {},
    onBaseLayout,
    classNames = {},
    children
  },
  ref
) {
  const [viewportWidth, setViewportWidth] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth : 1280
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    const handleResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // A. COLLECT: walk children
  const collected = useMemo(() => {
    const sections = [];
    const topNodes = [];
    const bottomNodes = [];
    let seenFirstSection = false;

    const flattenNodes = (nodes) => {
      const res = [];
      React.Children.forEach(nodes, (child) => {
        if (!child) return;
        if (child.type === React.Fragment) {
          res.push(...flattenNodes(child.props.children));
        } else if (Array.isArray(child)) {
          res.push(...flattenNodes(child));
        } else {
          res.push(child);
        }
      });
      return res;
    };

    const flatChildren = flattenNodes(children);

    flatChildren.forEach((child) => {
      const isSec = child?.type?.name === "FormSection" || child?.type?.__isFormSection;
      if (isSec) {
        seenFirstSection = true;
        const secProps = child.props || {};
        const secFields = [];
        const secFixed = [];
        const cols = Number(secProps.columns) || 2;

        const secChildren = flattenNodes(secProps.children);
        let fieldIdx = 0;

        secChildren.forEach((item) => {
          if (!item) return;
          const isField = item?.type?.name === "CField" || item?.type?.__isCField;
          const isFixed = item?.type?.name === "FixedBlock" || item?.type?.__isFixedBlock;

          if (isField) {
            const fProps = item.props || {};
            const colIndex = fieldIdx % cols;
            secFields.push({
              fieldname: fProps.name,
              label: fProps.label || fProps.name,
              required: Boolean(fProps.required),
              readOnly: Boolean(fProps.readOnly),
              visible: fProps.visible !== false,
              showLabel: fProps.showLabel !== false,
              custom_column: `col_${colIndex}`,
              element: fProps.children
            });
            fieldIdx++;
          } else if (isFixed) {
            const fxProps = item.props || {};
            secFixed.push({
              visible: fxProps.visible !== false,
              children: fxProps.children
            });
          } else {
            console.warn(`[FormLayout] Direct non-CField child in section "${secProps.name || secProps.label}":`, item);
            secFixed.push({
              visible: true,
              children: item
            });
          }
        });

        sections.push({
          key: secProps.name,
          label: secProps.label || secProps.name,
          desc: secProps.desc,
          columns: cols,
          visible: secProps.visible !== false,
          fields: secFields,
          fixed: secFixed
        });
      } else {
        if (!seenFirstSection) {
          topNodes.push(child);
        } else {
          // If nodes appear after the first section but before another or after all
          // If no more FormSections follow, they are bottomNodes; else wrapped into preceding section
          const remainingHasSection = flatChildren
            .slice(flatChildren.indexOf(child) + 1)
            .some((c) => c?.type?.name === "FormSection" || c?.type?.__isFormSection);

          if (!remainingHasSection) {
            bottomNodes.push(child);
          } else {
            if (sections.length > 0) {
              console.warn("[FormLayout] Stray node between FormSections; wrapping into previous section:", child);
              sections[sections.length - 1].fixed.push({
                visible: true,
                children: child
              });
            } else {
              topNodes.push(child);
            }
          }
        }
      }
    });

    return { sections, topNodes, bottomNodes };
  }, [children]);

  // B. BASE LAYOUT
  const baseLayout = useMemo(() => {
    return collected.sections.map((s, idx) => ({
      key: s.key,
      label: s.label,
      desc: s.desc,
      columns: s.columns,
      section_order: idx + 1,
      visible: s.visible,
      fields: s.fields.map((f) => ({
        fieldname: f.fieldname,
        label: f.label,
        required: f.required,
        read_only: f.readOnly,
        visible: f.visible,
        custom_column: f.custom_column
      }))
    }));
  }, [collected.sections]);

  const prevBaseLayoutJson = useRef("");
  useEffect(() => {
    const json = JSON.stringify(baseLayout);
    if (json !== prevBaseLayoutJson.current) {
      prevBaseLayoutJson.current = json;
      if (typeof onBaseLayout === "function") {
        onBaseLayout(baseLayout);
      }
    }
  }, [baseLayout, onBaseLayout]);

  // C. MERGE
  const mergedSections = useMemo(() => {
    const saved = customization.hasSavedLayout
      ? Array.isArray(customization.sections) && customization.sections.length > 0
        ? customization.sections
        : customization.savedLayout
      : null;

    const res = mergeLayout(baseLayout, saved, customization.customFields || []);
    return (res || []).sort((a, b) => {
      const orderA = a?.section_order ?? a?.order ?? 0;
      const orderB = b?.section_order ?? b?.order ?? 0;
      return Number(orderA) - Number(orderB);
    });
  }, [baseLayout, customization.hasSavedLayout, customization.sections, customization.savedLayout, customization.customFields]);

  // Map of collected CFields by normalized fieldname
  const fieldRegistry = useMemo(() => {
    const map = new Map();
    collected.sections.forEach((sec) => {
      sec.fields.forEach((f) => {
        map.set(norm(f.fieldname), { ...f, sectionKey: sec.key });
      });
    });
    return map;
  }, [collected.sections]);

  // Map of collected fixed blocks by section key
  const fixedRegistry = useMemo(() => {
    const map = new Map();
    collected.sections.forEach((sec) => {
      map.set(norm(sec.key), sec.fixed || []);
    });
    return map;
  }, [collected.sections]);

  // Expose registry for imperative validation
  useImperativeHandle(ref, () => ({
    getFields: () => Array.from(fieldRegistry.values()),
    getBaseLayout: () => baseLayout,
    getMergedSections: () => mergedSections
  }), [fieldRegistry, baseLayout, mergedSections]);

  const warnedMissing = useRef(new Set());

  // Helper to render an individual field
  const renderField = (fieldMeta, sectionReadOnly = false) => {
    const fn = fieldMeta.fieldname;
    const fnNorm = norm(fn);
    const isCustom = Boolean(fieldMeta.is_custom || fieldMeta.isCustom);

    if (isCustom) {
      const prop = customization.getFieldProperty
        ? customization.getFieldProperty(fn, {
          label: fieldMeta.label,
          required: fieldMeta.required,
          read_only: fieldMeta.read_only || sectionReadOnly
        })
        : { label: fieldMeta.label, required: fieldMeta.required, hidden: false, read_only: fieldMeta.read_only };

      if (prop.hidden || fieldMeta.hidden) return null;

      const finalLabel = prop.label || fieldMeta.label || fn;
      const finalRequired = prop.required !== undefined ? prop.required : Boolean(fieldMeta.required);
      const finalReadOnly = Boolean(prop.read_only || fieldMeta.read_only || sectionReadOnly);
      const customValues = customization.customFieldValues || {};
      const setCustomValues = customization.setCustomFieldValues || (() => { });

      return (
        <DynamicCustomField
          key={fn}
          field={{
            ...fieldMeta,
            label: finalLabel,
            required: finalRequired,
            read_only: finalReadOnly,
            placeholder: prop.placeholder ?? fieldMeta.placeholder,
            default_value: prop.default_value ?? fieldMeta.default_value,
            options: prop.options ?? fieldMeta.options
          }}
          value={customValues[fn] !== undefined ? customValues[fn] : ""}
          onChange={(val) => setCustomValues((prev) => ({ ...prev, [fn]: val }))}
          disabled={finalReadOnly}
        />
      );
    }

    const cfield = fieldRegistry.get(fnNorm);
    if (!cfield) {
      if (!warnedMissing.current.has(fnNorm)) {
        warnedMissing.current.add(fnNorm);
        console.warn(`[FormLayout] No CField declaration found for field "${fn}"`);
      }
      return null;
    }

    if (cfield.visible === false || fieldMeta.visible === false) {
      return null;
    }

    const prop = customization.getFieldProperty
      ? customization.getFieldProperty(fn, {
        label: cfield.label,
        required: cfield.required,
        read_only: cfield.readOnly || sectionReadOnly
      })
      : { label: cfield.label, required: cfield.required, hidden: false, read_only: cfield.readOnly };

    if (prop.hidden) return null;

    const finalLabel = prop.label || cfield.label || fn;
    const finalRequired = prop.required !== undefined ? prop.required : cfield.required;
    const finalReadOnly = Boolean(prop.read_only || cfield.readOnly || sectionReadOnly);

    const content = typeof cfield.element === "function"
      ? cfield.element({
        readOnly: finalReadOnly,
        required: finalRequired,
        label: finalLabel,
        placeholder: prop.placeholder,
        defaultValue: prop.default_value,
        options: prop.options
      })
      : cfield.element;

    return (
      <div
        key={fn}
        className="clp-form-group"
        data-fieldname={fn}
        style={{ width: "100%", maxWidth: "100%", minWidth: 0, boxSizing: "border-box" }}
      >
        {cfield.showLabel && (
          <label
            className="clp-label"
            style={{
              whiteSpace: "normal",
              overflowWrap: "break-word",
              wordBreak: "break-word",
              maxWidth: "100%"
            }}
          >
            <span>
              {finalLabel}
              {finalRequired && <span className="clp-required-star" style={{ color: "#ef4444" }}> *</span>}
            </span>
          </label>
        )}
        {content}
      </div>
    );
  };

  return (
    <div className={`form-layout-root ${classNames.root || ""}`.trim()}>
      {collected.topNodes}

      {mergedSections.map((sec) => {
        const secKey = sec.key;
        const secNorm = norm(secKey);
        const isHidden = customization.isSectionHidden
          ? customization.isSectionHidden(secKey)
          : Boolean(sec.hidden);

        if (isHidden || sec.visible === false) return null;

        const secLabel = customization.getSectionLabel
          ? customization.getSectionLabel(secKey, sec.label)
          : (sec.label || secKey);

        const secReadOnly = customization.isSectionReadOnly
          ? customization.isSectionReadOnly(secKey)
          : Boolean(sec.read_only || sec.readOnly);
        const cols = Math.max(1, parseInt(sec.columns, 10) || 2);
        const effectiveCols = viewportWidth < 640
          ? 1
          : (viewportWidth < 1024 ? Math.min(cols, 2) : cols);

        // Group fields into column buckets based on custom_column or index % cols
        const colBuckets = Array.from({ length: cols }, () => []);
        const fields = sec.fields || [];

        fields.forEach((fieldMeta, fIdx) => {
          const propCol = customization.getFieldProperty
            ? customization.getFieldProperty(fieldMeta.fieldname)?.custom_column
            : null;
          const colToken = propCol || fieldMeta.custom_column;
          let cIdx = fIdx % cols;
          if (colToken && colToken.startsWith("col_")) {
            const parsed = parseInt(colToken.replace("col_", ""), 10);
            if (!isNaN(parsed) && parsed >= 0 && parsed < cols) {
              cIdx = parsed;
            }
          }
          colBuckets[cIdx].push(fieldMeta);
        });

        let renderBuckets = colBuckets;
        if (effectiveCols < cols) {
          renderBuckets = Array.from({ length: effectiveCols }, () => []);
          const maxLen = Math.max(0, ...colBuckets.map((b) => b.length));
          let flatOrder = 0;
          for (let r = 0; r < maxLen; r++) {
            for (let c = 0; c < cols; c++) {
              if (colBuckets[c][r]) {
                renderBuckets[flatOrder % effectiveCols].push(colBuckets[c][r]);
                flatOrder++;
              }
            }
          }
        }

        const fixedBlocks = fixedRegistry.get(secNorm) || [];

        return (
          <div
            key={secKey}
            className={`form-section-card ${classNames.section || "clp-card"}`}
            data-section={secKey}
          >
            {(secLabel || sec.desc) && (
              <div className={`form-section-header ${classNames.header || "clp-card-header"}`}>
                {secLabel && <h3 className={`form-section-title ${classNames.title || "clp-card-title"}`}>{secLabel}</h3>}
                {sec.desc && <p className="form-section-desc clp-card-desc" style={{ margin: 0, fontSize: "12px", color: "#64748b" }}>{sec.desc}</p>}
              </div>
            )}

            <div
              className={`form-section-body ${classNames.body || "clp-card-body"}`}
              style={{ minWidth: 0, maxWidth: "100%", boxSizing: "border-box" }}
            >
              {fields.length > 0 && (
                <div
                  className={`form-section-grid ${classNames.grid || ""}`}
                  data-section-grid="true"
                  data-custom-columns={effectiveCols}
                  style={{
                    display: "grid",
                    gridTemplateColumns: `repeat(${effectiveCols}, minmax(0, 1fr))`,
                    columnGap: effectiveCols >= 5 ? "12px" : "16px",
                    rowGap: "14px",
                    width: "100%",
                    maxWidth: "100%",
                    minWidth: 0,
                    boxSizing: "border-box",
                    alignItems: "start"
                  }}
                >
                  {renderBuckets.map((bucket, bIdx) => (
                    <div
                      key={`col-${bIdx}`}
                      className={`form-section-column ${classNames.column || ""}`}
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "14px",
                        width: "100%",
                        maxWidth: "100%",
                        minWidth: 0,
                        boxSizing: "border-box"
                      }}
                    >
                      {bucket.map((fieldMeta) => renderField(fieldMeta, secReadOnly))}
                    </div>
                  ))}
                </div>
              )}

              {fixedBlocks.map((fb, fbIdx) => {
                if (fb.visible === false) return null;
                return (
                  <div
                    key={`fixed-${fbIdx}`}
                    className="form-section-fixed-block"
                    style={{ width: "100%", marginTop: fields.length > 0 ? "16px" : 0 }}
                  >
                    {fb.children}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}

      {collected.bottomNodes}
    </div>
  );
});

export default FormLayout;
