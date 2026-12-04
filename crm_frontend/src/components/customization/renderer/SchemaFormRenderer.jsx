import React, { useEffect, useMemo, useState } from "react";
import { Check, ChevronLeft, ChevronRight } from "lucide-react";
import SchemaSectionRenderer from "./SchemaSectionRenderer";
import { buildCompanionSet } from "../widgets/widgetRegistry";
import { normalizeFieldToken } from "../grid/getSectionGridProps";

/**
 * Derive authoritative step/tab list purely from backend `tabs` & `sections`.
 * Never hardcodes DocType tabs or step definitions.
 */
export function resolveFormTabs(sections = [], tabs = [], options = {}) {
  const { includeReviewTab = true, reviewTabTitle = "Review & Save" } = options;
  const visibleSections = (Array.isArray(sections) ? sections : []).filter((s) => s && !s.hidden);
  const visibleByKey = new Map();
  visibleSections.forEach((s) => visibleByKey.set(normalizeFieldToken(s.key), s));

  const steps = [];
  const usedTabTokens = new Set();

  if (Array.isArray(tabs) && tabs.length > 0) {
    tabs.forEach((tab) => {
      if (!tab || tab.hidden) return;
      const tabKey = tab.key || tab.id;
      const tabTok = normalizeFieldToken(tabKey);
      const linkedKeys = Array.isArray(tab.section_keys) ? tab.section_keys : [];
      const matchingSecs = visibleSections.filter((s) => {
        const sKeyTok = normalizeFieldToken(s.key);
        const sTabTok = normalizeFieldToken(s.tab_key || s.tab);
        if (linkedKeys.some((k) => normalizeFieldToken(k) === sKeyTok)) return true;
        if (sTabTok && sTabTok === tabTok) return true;
        return sKeyTok === tabTok;
      });
      if (matchingSecs.length === 0) return;
      usedTabTokens.add(tabTok);
      matchingSecs.forEach((s) => usedTabTokens.add(normalizeFieldToken(s.key)));

      steps.push({
        id: tabKey,
        title: tab.label || tab.title || matchingSecs[0]?.label || tabKey,
        desc: tab.desc || matchingSecs[0]?.desc || "Section details",
        sectionKeys: matchingSecs.map((s) => s.key),
      });
    });
  }

  // Append any remaining visible sections not yet covered by a tab
  visibleSections.forEach((sec) => {
    const secKeyTok = normalizeFieldToken(sec.key);
    const secTabTok = normalizeFieldToken(sec.tab_key || sec.tab);
    if (usedTabTokens.has(secKeyTok) || (secTabTok && usedTabTokens.has(secTabTok))) {
      return;
    }
    usedTabTokens.add(secKeyTok);
    steps.push({
      id: sec.key,
      title: sec.label || sec.key,
      desc: sec.desc || (sec.is_custom ? "Custom fields" : "Section details"),
      sectionKeys: [sec.key],
    });
  });

  if (includeReviewTab) {
    steps.push({
      id: "review_save",
      title: reviewTabTitle,
      desc: "Verify summary",
      sectionKeys: [],
    });
  }

  return steps.map((step, idx) => ({
    ...step,
    num: String(idx + 1).padStart(2, "0"),
  }));
}

export function doesSectionBelongToStep(section, activeStepObj) {
  if (!section || !activeStepObj) return false;
  if (Array.isArray(activeStepObj.sectionKeys) && activeStepObj.sectionKeys.includes(section.key)) {
    return true;
  }
  const secTok = normalizeFieldToken(section.key);
  const tabTok = normalizeFieldToken(section.tab_key || section.tab);
  const stepTok = normalizeFieldToken(activeStepObj.id);
  const titleTok = normalizeFieldToken(activeStepObj.title);
  return secTok === stepTok || (tabTok && (tabTok === stepTok || tabTok === titleTok));
}

/**
 * Pure metadata-driven wizard form renderer.
 * Zero DocType conditionals: layout, tabs, sections, columns, and widget lookup all flow from metadata + registry.
 */
export default function SchemaFormRenderer({
  doctype,
  sections = [],
  tabs = [],
  companionFields = {},
  propertyOverrides = {},
  formData,
  customFieldValues,
  onFieldChange,
  onCustomFieldChange,
  widgetContext = {},
  readOnly = false,
  activeStep: controlledActiveStep,
  onStepChange,
  includeReviewTab = true,
  renderReviewSection = null,
  onSubmit,
  isSubmitting = false,
  submitLabel = "Save",
  validateStep = null,
  isStepComplete = null,
  onValidationError = null,
  extraAfterSections = null,
  renderStepBar = true,
  wrapFormColumn = true,
  formColumnId = undefined,
}) {
  const resolvedSteps = useMemo(
    () => resolveFormTabs(sections, tabs, { includeReviewTab }),
    [sections, tabs, includeReviewTab]
  );

  const [internalStep, setInternalStep] = useState(() => resolvedSteps[0]?.id || "");
  const activeStep = controlledActiveStep !== undefined ? controlledActiveStep : internalStep;
  const setActiveStep = (nextId) => {
    if (typeof onStepChange === "function") onStepChange(nextId);
    if (controlledActiveStep === undefined) setInternalStep(nextId);
  };

  // Auto-sync activeStep when resolved tabs change (e.g., tab hidden or loaded from DB)
  useEffect(() => {
    if (resolvedSteps.length === 0) return;
    const exists = resolvedSteps.some((s) => s.id === activeStep);
    if (!exists) {
      setActiveStep(resolvedSteps[0].id);
    }
  }, [resolvedSteps, activeStep]);

  const companionFieldSet = useMemo(
    () => buildCompanionSet(doctype, companionFields),
    [doctype, companionFields]
  );

  const activeStepIndex = Math.max(
    0,
    resolvedSteps.findIndex((s) => s.id === activeStep)
  );
  const activeStepObj = resolvedSteps[activeStepIndex] || resolvedSteps[0] || null;
  const isFirstStep = activeStepIndex === 0;
  const isLastStep = activeStepIndex === resolvedSteps.length - 1;

  const visibleOrderedSections = useMemo(
    () =>
      (Array.isArray(sections) ? sections : [])
        .filter((s) => s && !s.hidden)
        .sort(
          (a, b) =>
            (a.section_order ?? a.order ?? Number.MAX_SAFE_INTEGER) -
            (b.section_order ?? b.order ?? Number.MAX_SAFE_INTEGER)
        ),
    [sections]
  );

  const visibleInActiveTab = useMemo(
    () => visibleOrderedSections.filter((sec) => doesSectionBelongToStep(sec, activeStepObj)),
    [visibleOrderedSections, activeStepObj]
  );
  const lastVisibleKeyInTab = visibleInActiveTab[visibleInActiveTab.length - 1]?.key;

  const handleStepSelect = (targetId) => {
    if (typeof validateStep === "function") {
      const targetIdx = resolvedSteps.findIndex((s) => s.id === targetId);
      if (targetIdx > activeStepIndex) {
        for (let i = activeStepIndex; i < targetIdx; i++) {
          const stepObj = resolvedSteps[i];
          const err = validateStep(stepObj?.id, stepObj?.sectionKeys || []);
          if (err) {
            setActiveStep(stepObj?.id);
            if (typeof onValidationError === "function") onValidationError(err);
            return;
          }
        }
      }
    }
    setActiveStep(targetId);
  };

  const handlePrev = () => {
    if (!isFirstStep) {
      setActiveStep(resolvedSteps[activeStepIndex - 1].id);
    }
  };

  const handleNext = () => {
    if (typeof validateStep === "function") {
      const err = validateStep(activeStepObj?.id, activeStepObj?.sectionKeys || []);
      if (err) {
        if (typeof onValidationError === "function") onValidationError(err);
        return;
      }
    }
    if (!isLastStep) {
      setActiveStep(resolvedSteps[activeStepIndex + 1].id);
    }
  };

  const renderNavigationFooter = () => (
    <div className="clp-section-footer">
      <button
        type="button"
        className="clp-btn clp-btn-primary"
        onClick={handlePrev}
        disabled={isFirstStep}
        style={{
          visibility: isFirstStep ? "hidden" : "visible",
          display: "inline-flex",
          alignItems: "center",
          gap: "6px",
        }}
      >
        <ChevronLeft size={16} />
        Previous
      </button>

      {isLastStep && typeof onSubmit === "function" ? (
        <button
          type="button"
          className="clp-btn clp-btn-primary"
          onClick={onSubmit}
          disabled={isSubmitting || readOnly}
        >
          {isSubmitting ? (
            "Saving..."
          ) : (
            <>
              <Check size={16} strokeWidth={2.5} />
              {submitLabel}
            </>
          )}
        </button>
      ) : (
        <button
          type="button"
          className="clp-btn clp-btn-primary"
          onClick={handleNext}
          disabled={isLastStep}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "6px",
          }}
        >
          Next
          <ChevronRight size={15} />
        </button>
      )}
    </div>
  );

  const sectionNodes = (
    <>
      {activeStepObj?.id === "review_save" && typeof renderReviewSection === "function"
        ? renderReviewSection({
            step: activeStepObj,
            visibleSections: visibleOrderedSections,
            steps: resolvedSteps,
            onEditStep: setActiveStep,
            footer: renderNavigationFooter(),
          })
        : null}

      {visibleOrderedSections.map((section, idx) => {
        const isVisible =
          activeStepObj?.id !== "review_save" && doesSectionBelongToStep(section, activeStepObj);
        const isLastInTab = section.key === lastVisibleKeyInTab;
        const stepMatch = resolvedSteps.find(
          (st) => st.id === section.key || (st.sectionKeys && st.sectionKeys.includes(section.key))
        );

        return (
          <SchemaSectionRenderer
            key={section.key}
            doctype={doctype}
            section={section}
            sectionIndex={idx}
            sectionNumber={stepMatch?.num || String(idx + 1).padStart(2, "0")}
            isComplete={
              typeof isStepComplete === "function" ? Boolean(isStepComplete(section.key)) : false
            }
            isVisible={isVisible}
            marginBottom={isLastInTab ? 0 : "16px"}
            formData={formData}
            customFieldValues={customFieldValues}
            onFieldChange={onFieldChange}
            onCustomFieldChange={onCustomFieldChange}
            companionFieldSet={companionFieldSet}
            propertyOverrides={propertyOverrides}
            widgetContext={widgetContext}
            readOnly={readOnly}
            footer={isLastInTab ? renderNavigationFooter() : null}
          />
        );
      })}

      {extraAfterSections}
    </>
  );

  return (
    <>
      {renderStepBar && (
        <div className="clp-stepper-bar" style={{ order: 0 }}>
          {resolvedSteps.map((step) => {
            const complete =
              typeof isStepComplete === "function" ? Boolean(isStepComplete(step.id, step.sectionKeys || [])) : false;
            const isActive = activeStepObj?.id === step.id;
            return (
              <div
                key={step.id}
                className={`clp-step-item ${isActive ? "active" : ""} ${complete ? "completed" : ""}`}
                onClick={() => handleStepSelect(step.id)}
              >
                <div className="clp-step-badge">
                  {complete ? <Check size={14} /> : step.num}
                </div>
                <div className="clp-step-info">
                  <span className="clp-step-title">{step.title}</span>
                  <span className="clp-step-desc">{step.desc}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {wrapFormColumn ? (
        <div id={formColumnId} className="clp-form-column" style={{ order: 1 }}>
          {sectionNodes}
        </div>
      ) : (
        sectionNodes
      )}
    </>
  );
}
