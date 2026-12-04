import React, { useMemo } from "react";
import SchemaFormRenderer, { resolveFormTabs } from "./SchemaFormRenderer";

/**
 * Universal schema-driven form body for any DocType.
 * Consumes `useDocTypeCustomization(doctype)` output (`sections`, `tabs`, `propertyOverrides`,
 * `companionFields`) and delegates rendering to `SchemaFormRenderer` + `widgetRegistry`.
 */
export default function DocTypeFormBody({
  doctype,
  customHook,
  fallbackSections = [],
  formData,
  onFieldChange,
  customFieldValues,
  onCustomFieldChange,
  widgetContext = {},
  readOnly = false,
  activeStep,
  onStepChange,
  includeReviewTab = false,
  onSubmit,
  isSubmitting = false,
  submitLabel = "Save",
  validateStep,
  isStepComplete,
  onValidationError,
  extraAfterSections = null,
  wrapFormColumn = false,
  formColumnId = undefined,
}) {
  const sections = useMemo(() => {
    if (Array.isArray(customHook?.sections) && customHook.sections.length > 0) {
      return customHook.sections;
    }
    if (Array.isArray(customHook?.savedLayout) && customHook.savedLayout.length > 0) {
      return customHook.savedLayout;
    }
    return fallbackSections;
  }, [customHook?.sections, customHook?.savedLayout, fallbackSections]);

  const tabs = useMemo(() => {
    if (Array.isArray(customHook?.tabs) && customHook.tabs.length > 0) {
      return customHook.tabs;
    }
    return [];
  }, [customHook?.tabs]);

  const companionFields =
    customHook?.companionFields || customHook?.metadata?.companion_fields || {};

  return (
    <SchemaFormRenderer
      doctype={doctype}
      sections={sections}
      tabs={tabs}
      companionFields={companionFields}
      propertyOverrides={customHook?.propertyOverrides || {}}
      formData={formData || {}}
      customFieldValues={customFieldValues || {}}
      onFieldChange={onFieldChange}
      onCustomFieldChange={onCustomFieldChange}
      widgetContext={widgetContext}
      readOnly={readOnly}
      activeStep={activeStep}
      onStepChange={onStepChange}
      includeReviewTab={includeReviewTab}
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

export { resolveFormTabs };
