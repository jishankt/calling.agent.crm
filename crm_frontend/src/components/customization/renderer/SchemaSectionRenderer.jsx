import React from "react";
import { Check } from "lucide-react";
import SchemaFieldRenderer from "./SchemaFieldRenderer";
import { buildSectionGridBuckets } from "../grid/getSectionGridProps";

/**
 * Pure metadata-driven Section renderer supporting 1-4 columns and Check-toggle grouping.
 */
export default function SchemaSectionRenderer({
  doctype,
  section,
  sectionIndex = 0,
  sectionNumber,
  isComplete = false,
  isVisible = true,
  marginBottom = "16px",
  formData,
  customFieldValues,
  onFieldChange,
  onCustomFieldChange,
  companionFieldSet,
  propertyOverrides = {},
  widgetContext = {},
  readOnly = false,
  footer = null,
}) {
  if (!section || section.hidden) return null;

  const {
    numCols,
    visibleFields,
    useBucketLayout,
    isLayoutOrColsCustomized,
    gridTemplateColumns,
  } = buildSectionGridBuckets(section, {
    companionFieldSet,
    propertyOverrides,
    defaultColumns: 2,
  });

  const secReadOnly = Boolean(readOnly || section.read_only);
  const displayNum = sectionNumber || String(sectionIndex + 1).padStart(2, "0");

  // When a section is NOT using explicit multi-column bucketing and has >= 2 Check fields,
  // group the trailing switches cleanly into `.clp-additional-toggles-grid` (matching form UX).
  const checkFields = visibleFields.filter(
    (f) => String(f.fieldtype || "").toLowerCase() === "check"
  );
  const groupToggles = !useBucketLayout && !isLayoutOrColsCustomized && checkFields.length >= 2;
  const gridFields = groupToggles
    ? visibleFields.filter((f) => String(f.fieldtype || "").toLowerCase() !== "check")
    : visibleFields;

  const renderField = (field) => (
    <SchemaFieldRenderer
      key={field.fieldname}
      doctype={doctype}
      field={field}
      formData={formData}
      customFieldValues={customFieldValues}
      onFieldChange={onFieldChange}
      onCustomFieldChange={onCustomFieldChange}
      sectionReadOnly={secReadOnly}
      companionFieldSet={companionFieldSet}
      propertyOverrides={propertyOverrides}
      widgetContext={widgetContext}
    />
  );

  const renderFieldsGrid = (list) => {
    if (!list || list.length === 0) return null;

    if (useBucketLayout) {
      const buckets = buildSectionGridBuckets(
        { ...section, fields: list },
        { companionFieldSet, propertyOverrides, defaultColumns: numCols }
      ).columnBuckets;

      return (
        <div
          className="clp-multi-column-grid"
          style={{
            display: "grid",
            gridTemplateColumns,
            gap: "16px",
            alignItems: "start",
            width: "100%",
          }}
        >
          {buckets.map((colFields, cIdx) => (
            <div
              key={`col-${cIdx}`}
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "16px",
                minWidth: 0,
                width: "100%",
              }}
            >
              {colFields.map(renderField)}
            </div>
          ))}
        </div>
      );
    }

    return (
      <div
        className={`clp-grid-${numCols}`}
        style={{
          width: "100%",
          display: "grid",
          gridTemplateColumns,
          gap: "12px 16px",
        }}
      >
        {list.map(renderField)}
      </div>
    );
  };

  return (
    <section
      id={`sec-${section.key}`}
      data-section={section.key}
      data-section-label={section.label}
      data-section-columns={numCols}
      className="clp-section-card"
      style={{
        display: isVisible ? "block" : "none",
        marginBottom,
        order: section.section_order ?? section.order ?? sectionIndex + 1,
      }}
    >
      <div className="clp-section-header">
        <div className="clp-section-header-left">
          <div className="clp-section-number-badge">
            {isComplete ? <Check size={14} /> : displayNum}
          </div>
          <div className="clp-section-title-wrap">
            <h2 className="clp-section-title">[ {displayNum} ] {section.label}</h2>
            <p className="clp-section-desc">
              {section.desc || section.description || `Enter details for ${section.label}`}
            </p>
          </div>
        </div>
      </div>

      <div className="clp-section-body">
        <div
          id={`slot-section-${section.key}`}
          className="section-dynamic-slot"
          style={{ display: "contents" }}
        />

        {groupToggles ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "16px", width: "100%" }}>
            {renderFieldsGrid(gridFields)}
            {checkFields.length > 0 && (
              <div className="clp-additional-toggles-grid">
                {checkFields.map(renderField)}
              </div>
            )}
          </div>
        ) : (
          renderFieldsGrid(visibleFields)
        )}

        {footer}
      </div>
    </section>
  );
}
