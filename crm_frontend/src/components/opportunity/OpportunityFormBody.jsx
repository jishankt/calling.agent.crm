import React, { useMemo } from "react";
import { Building, DollarSign, Edit3, Layers, MapPin, User } from "lucide-react";
import SchemaFormRenderer, { resolveFormTabs } from "../customization/renderer/SchemaFormRenderer";
import { readFieldValue } from "../customization/renderer/SchemaFieldRenderer";
import { registerOpportunityWidgets } from "../customization/widgets/OpportunityWidgets";

registerOpportunityWidgets();

const REVIEW_SECTION_ICONS = {
  main_info: User,
  deal_info: DollarSign,
  org_info: Building,
  addresses_section: MapPin,
  items_section: Layers,
  items_locations: Layers,
};

const PROBABILITY_LABELS = {
  "25": "Cool (25%)",
  "50": "Warm (50%)",
  "75": "Hot (75%)",
};

/**
 * Shared Opportunity Form Body powered by SchemaFormRenderer + widgetRegistry ("Opportunity.*").
 * Used by both CreateOpportunityPage and DetailOppurtunityPage so the layout resolution,
 * section order, tabs, columns, and custom fields are driven 100% from DB customization metadata.
 */
export default function OpportunityFormBody({
  oppCustom,
  fallbackSections = [],
  formData,
  onFieldChange,
  customFieldValues,
  onCustomFieldChange,
  widgetContext = {},
  readOnly = false,
  activeStep,
  onStepChange,
  includeReviewTab = true,
  hideStepFooter = false,
  onSubmit,
  isSubmitting = false,
  submitLabel = "Save Opportunity",
  validateStep,
  isStepComplete,
  onValidationError,
  extraAfterSections = null,
  wrapFormColumn = true,
  formColumnId = "opportunity-form",
}) {
  const sections = useMemo(() => {
    if (Array.isArray(oppCustom?.sections) && oppCustom.sections.length > 0) {
      return oppCustom.sections;
    }
    if (Array.isArray(oppCustom?.savedLayout) && oppCustom.savedLayout.length > 0) {
      return oppCustom.savedLayout;
    }
    return fallbackSections;
  }, [oppCustom?.sections, oppCustom?.savedLayout, fallbackSections]);

  const tabs = useMemo(() => {
    if (Array.isArray(oppCustom?.tabs) && oppCustom.tabs.length > 0) {
      return oppCustom.tabs;
    }
    return [];
  }, [oppCustom?.tabs]);

  // Keep snake_case aliases synchronized with camelCase fields on formData
  const enrichedFormData = useMemo(() => {
    if (!formData) return {};
    return {
      ...formData,
      source: formData.leadSource || formData.source || "",
      assigned_to: formData.assignedTo || formData.assigned_to || "",
      market_segment: formData.marketSegment || formData.market_segment || "",
    };
  }, [formData]);

  const companionFields = oppCustom?.companionFields || oppCustom?.metadata?.companion_fields || {};

  const renderReviewSection = ({ step, visibleSections, onEditStep, footer }) => {
    const companionSet = new Set(Object.keys(companionFields || {}));

    return (
      <section id="sec-review_save" className="clp-section-card" style={{ order: 1 }}>
        <div className="clp-section-header">
          <div className="clp-section-header-left">
            <div className="clp-section-number-badge">{step.num}</div>
            <div className="clp-section-title-wrap">
              <h2 className="clp-section-title">Review &amp; Finalize Opportunity</h2>
              <p className="clp-section-desc">
                Verify all details before creating or updating the record
              </p>
            </div>
          </div>
        </div>

        <div className="clp-section-body">
          <div className="clp-review-grid">
            {visibleSections.map((sec) => {
              const IconComp = REVIEW_SECTION_ICONS[sec.key] || User;
              const isAddresses = sec.key === "addresses_section";
              const isItems = sec.key === "items_section";

              if (isAddresses || isItems) {
                const count = isAddresses
                  ? (widgetContext?.addresses || []).length
                  : (widgetContext?.items || []).filter((i) => i.item_code).length;
                return (
                  <div className="clp-review-card" key={sec.key}>
                    <div className="clp-review-card-header">
                      <span className="clp-review-card-title">
                        <IconComp size={14} /> {sec.label}
                      </span>
                      <button
                        type="button"
                        className="clp-review-edit-btn"
                        onClick={() => onEditStep(sec.tab_key || sec.key)}
                      >
                        <Edit3 size={12} /> Edit
                      </button>
                    </div>
                    <div className="clp-review-row">
                      <span className="clp-review-label">
                        {isAddresses ? "Mapped Addresses:" : "Configured Items:"}
                      </span>
                      <span className="clp-review-value">
                        {count} {isAddresses ? "location(s)" : "item(s)"}
                      </span>
                    </div>
                    {isItems && (
                      <div className="clp-review-row">
                        <span className="clp-review-label">Expected Revenue:</span>
                        <span className="clp-review-value">
                          {enrichedFormData.dealValue && enrichedFormData.probability
                            ? `${enrichedFormData.currency || ""} ${(
                              (parseFloat(enrichedFormData.dealValue) *
                                parseFloat(enrichedFormData.probability)) /
                              100
                            ).toLocaleString()}`
                            : "--"}
                        </span>
                      </div>
                    )}
                  </div>
                );
              }

              const reviewFields = (sec.fields || [])
                .filter((f) => f && f.fieldname && !f.hidden && !companionSet.has(f.fieldname))
                .slice(0, 6);

              return (
                <div className="clp-review-card" key={sec.key}>
                  <div className="clp-review-card-header">
                    <span className="clp-review-card-title">
                      <IconComp size={14} /> {sec.label}
                    </span>
                    <button
                      type="button"
                      className="clp-review-edit-btn"
                      onClick={() => onEditStep(sec.tab_key || sec.key)}
                    >
                      <Edit3 size={12} /> Edit
                    </button>
                  </div>
                  {reviewFields.map((f) => {
                    const val = readFieldValue(enrichedFormData, customFieldValues, f);
                    let displayVal = "--";
                    if (f.fieldname === "probability" && val !== undefined && val !== null && val !== "") {
                      displayVal = PROBABILITY_LABELS[String(val)] || `${val}%`;
                    } else if (typeof val === "boolean") {
                      displayVal = val ? "Yes" : "No";
                    } else if (val !== undefined && val !== null && val !== "") {
                      displayVal = String(val);
                    }
                    return (
                      <div className="clp-review-row" key={f.fieldname}>
                        <span className="clp-review-label">{f.label || f.fieldname}:</span>
                        <span className="clp-review-value">{displayVal}</span>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>

          {footer}
        </div>
      </section>
    );
  };

  // Expose tabs calculation if caller uses SchemaFormRenderer directly vs OpportunityFormBody
  return (
    <SchemaFormRenderer
      doctype="Opportunity"
      sections={sections}
      tabs={tabs}
      companionFields={companionFields}
      propertyOverrides={oppCustom?.propertyOverrides || {}}
      formData={enrichedFormData}
      customFieldValues={customFieldValues}
      onFieldChange={onFieldChange}
      onCustomFieldChange={onCustomFieldChange}
      widgetContext={widgetContext}
      readOnly={readOnly}
      activeStep={activeStep}
      onStepChange={onStepChange}
      includeReviewTab={includeReviewTab}
      renderReviewSection={includeReviewTab ? renderReviewSection : undefined}
      onSubmit={hideStepFooter ? undefined : onSubmit}
      isSubmitting={isSubmitting}
      submitLabel={submitLabel}
      validateStep={validateStep}
      isStepComplete={isStepComplete}
      onValidationError={onValidationError}
      extraAfterSections={extraAfterSections}
      wrapFormColumn={wrapFormColumn}
      formColumnId={formColumnId}
    />
  );
}

export { resolveFormTabs };
