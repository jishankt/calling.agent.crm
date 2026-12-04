import React, { useMemo } from "react";
import { Building, Edit3, MapPin, Phone, User } from "lucide-react";
import SchemaFormRenderer, { resolveFormTabs } from "../customization/renderer/SchemaFormRenderer";
import { readFieldValue } from "../customization/renderer/SchemaFieldRenderer";
import { registerLeadWidgets } from "../customization/widgets/LeadWidgets";

registerLeadWidgets();

const REVIEW_SECTION_ICONS = {
  main_info: User,
  organization: Building,
  organization_details: Building,
  address_contacts: MapPin,
  address_info: MapPin,
  contact_info: Phone,
};

/**
 * Shared Lead Form Body powered by SchemaFormRenderer + widgetRegistry ("Lead.*").
 * Used by both CreateLeadPage (create/edit modal/page) and LeadScreen (detail page).
 */
export default function LeadFormBody({
  leadCustom,
  fallbackSections = [],
  formData,
  onFieldChange,
  customFieldValues,
  onCustomFieldChange,
  widgetContext = {},
  readOnly = false,
  activeStep,
  onStepChange,
  onSubmit,
  isSubmitting = false,
  submitLabel = "Save Lead",
  validateStep,
  isStepComplete,
  onValidationError,
  extraAfterSections = null,
  wrapFormColumn = true,
  formColumnId = undefined,
}) {
  const sections = useMemo(() => {
    if (Array.isArray(leadCustom?.sections) && leadCustom.sections.length > 0) {
      return leadCustom.sections;
    }
    if (Array.isArray(leadCustom?.savedLayout) && leadCustom.savedLayout.length > 0) {
      return leadCustom.savedLayout;
    }
    return fallbackSections;
  }, [leadCustom?.sections, leadCustom?.savedLayout, fallbackSections]);

  const tabs = useMemo(() => {
    if (Array.isArray(leadCustom?.tabs) && leadCustom.tabs.length > 0) {
      return leadCustom.tabs;
    }
    return [];
  }, [leadCustom?.tabs]);

  const resolvedSteps = useMemo(
    () => resolveFormTabs(sections, tabs, { includeReviewTab: true }),
    [sections, tabs]
  );

  const companionFields = leadCustom?.companionFields || leadCustom?.metadata?.companion_fields || {
    country_code: "mobile_no",
    whatsapp_code: "whatsapp",
    primary_contact_code: "primary_contact_number",
  };

  const renderReviewSection = ({ step, visibleSections, onEditStep, footer }) => {
    const companionSet = new Set(Object.keys(companionFields || {}));

    return (
      <section id="sec-review_save" className="clp-section-card" style={{ order: 1 }}>
        <div className="clp-section-header">
          <div className="clp-section-header-left">
            <div className="clp-section-number-badge">{step.num}</div>
            <div className="clp-section-title-wrap">
              <h2 className="clp-section-title">[ {step.num} ] Review & Save Summary</h2>
              <p className="clp-section-desc">
                Verify entered information before saving changes
              </p>
            </div>
          </div>
        </div>

        <div className="clp-section-body">
          <div className="clp-review-grid">
            {visibleSections.map((sec) => {
              const IconComp = REVIEW_SECTION_ICONS[sec.key] || User;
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
                    const val = readFieldValue(formData, customFieldValues, f);
                    const displayVal =
                      typeof val === "boolean"
                        ? val
                          ? "Yes"
                          : "No"
                        : val !== undefined && val !== null && val !== ""
                          ? String(val)
                          : "--";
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

  return (
    <SchemaFormRenderer
      doctype="Lead"
      sections={sections}
      tabs={tabs}
      companionFields={companionFields}
      propertyOverrides={leadCustom?.propertyOverrides || {}}
      formData={formData}
      customFieldValues={customFieldValues}
      onFieldChange={onFieldChange}
      onCustomFieldChange={onCustomFieldChange}
      widgetContext={widgetContext}
      readOnly={readOnly}
      activeStep={activeStep}
      onStepChange={onStepChange}
      includeReviewTab={true}
      renderReviewSection={renderReviewSection}
      onSubmit={onSubmit}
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
