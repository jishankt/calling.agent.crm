import React from 'react';
import ReactDOM from 'react-dom';
import { isMatchingSection, toSnake, matchesFieldname } from '../../utils/metaEngine';

/**
 * Recursively checks if the children tree contains a <label> or a component that renders its own label.
 */
function hasInternalLabel(node) {
  if (!node) return false;
  if (typeof node === 'function') return false;
  if (Array.isArray(node)) {
    return node.some(hasInternalLabel);
  }
  if (!React.isValidElement(node)) return false;

  // Direct label HTML tag
  if (node.type === 'label') return true;

  // Self-labeling components
  const typeName = typeof node.type === 'string'
    ? node.type
    : (node.type?.displayName || node.type?.name || '');
  if (typeName === 'label' || typeName === 'DynamicCustomField' || typeName === 'CustomFormField') {
    return true;
  }

  // Recurse into child element props
  if (node.props && node.props.children && typeof node.props.children !== 'function') {
    return hasInternalLabel(node.props.children);
  }

  return false;
}

/**
 * Updates nested label text if custom label is configured
 */
function updateNestedLabel(node, newLabel, isReq) {
  if (!node) return node;
  if (Array.isArray(node)) {
    return React.Children.map(node, child => updateNestedLabel(child, newLabel, isReq));
  }
  if (!React.isValidElement(node)) return node;

  if (node.type === 'label') {
    if (node.props?.className?.includes('label') || !node.props?.htmlFor) {
      return React.cloneElement(node, {
        ...node.props,
        children: (
          <>
            {newLabel}
            {isReq && <span className="clp-required-star" style={{ color: "#ef4444", marginLeft: "3px" }}> *</span>}
          </>
        )
      });
    }
    return node;
  }

  if (node.props && node.props.children && typeof node.props.children !== 'function') {
    return React.cloneElement(node, {
      ...node.props,
      children: updateNestedLabel(node.props.children, newLabel, isReq)
    });
  }

  return node;
}

/**
 * Universal CustomFormField Component.
 * Connects bespoke form fields to the Global DocType Customisation Engine.
 *
 * Capabilities:
 * - Hidden: Hides the field without leaving broken labels or layout gaps.
 * - Required: Shows dynamic (*) required indicator and marks inputs as required.
 * - Read-Only: Prevents editing when field is set to read-only via PropertySetter or layout.
 *   Works with standard inputs, textareas, selects, and custom widgets like SearchableSelect.
 * - Label: Displays user-configured label override from Customize Form.
 * - Ordering: Only applies CSS flex/grid order if explicitly requested (applyOrder === true) to protect bespoke grid alignment.
 * - Cross-Section Movement: Teleportation is opt-in (allowTeleport === true) to protect bespoke layouts from section mismatch warping.
 * - Automatic Discovery: Emits [data-fieldname], [data-fieldtype], [data-required], [data-readonly].
 *
 * @param {Object} props
 * @param {string} props.fieldname - Fieldname matching DocType schema (e.g. "customer_name", "credit_limit")
 * @param {string} [props.section=null] - Enclosing section key (e.g. "identity", "financial")
 * @param {Object} props.customization - Instance returned by useDocTypeCustomization(doctype)
 * @param {string} [props.label] - Default fallback label if not overridden in metadata
 * @param {number} [props.defaultOrder=0] - Fallback order if not configured in layout
 * @param {boolean} [props.required=false] - Default static required state
 * @param {boolean} [props.readOnly=false] - Default static readOnly state
 * @param {boolean} [props.hidden=false] - Default static hidden state
 * @param {string} [props.className="form-group"] - Wrapper CSS class
 * @param {string} [props.labelClassName=""] - Label CSS class
 * @param {Object} [props.style={}] - Additional wrapper styles
 * @param {string} [props.error=null] - Validation error message to display
 * @param {boolean} [props.showLabel=null] - Whether to render the label header (auto-detected if null)
 * @param {boolean} [props.applyOrder=false] - Whether to apply CSS order (disabled by default to preserve bespoke grid layout)
 * @param {boolean} [props.allowTeleport=false] - Whether cross-section teleportation is enabled
 * @param {React.ReactNode|Function} props.children - Child input or render function
 */
export default function CustomFormField({
  fieldname,
  section = null,
  customization,
  label,
  defaultOrder = 0,
  required = false,
  readOnly = false,
  hidden = false,
  isCustom = false,
  className = "form-group",
  labelClassName = "",
  style = {},
  error = null,
  showLabel = null,
  applyOrder = null,
  allowTeleport = null,
  column = null,
  children
}) {
  if (!fieldname) {
    return <div className={className} style={style}>{children}</div>;
  }

  // 1. Resolve dynamic properties from customization hook
  const prop = customization && typeof customization.getFieldProperty === 'function'
    ? customization.getFieldProperty(fieldname, { label, required, read_only: readOnly, hidden, section })
    : { label, required, read_only: readOnly, hidden };

  const isCustomField = Boolean(
    isCustom ||
    prop.is_custom ||
    (customization && Array.isArray(customization.customFields) && customization.customFields.some(cf => matchesFieldname(cf.fieldname, fieldname)))
  );

  // 2. Hidden enforcement
  const isHidden = customization && typeof customization.isFieldHidden === 'function'
    ? customization.isFieldHidden(fieldname)
    : Boolean(hidden || prop.hidden);

  if (isHidden) {
    return null;
  }

  // 3. Required enforcement
  const isReq = customization && typeof customization.isFieldRequired === 'function'
    ? customization.isFieldRequired(fieldname)
    : Boolean(required || prop.required);

  // 4. Read-Only enforcement
  const isRo = customization && typeof customization.isFieldReadOnly === 'function'
    ? customization.isFieldReadOnly(fieldname)
    : Boolean(readOnly || prop.read_only);

  // 5. Label override
  const displayLabel = prop.label || label;

  // 6. Visual order enforcement
  // Only apply CSS flex/grid order if customized savedLayout exists (or explicitly enabled)
  const hasSavedLayout = Boolean(
    customization?.hasSavedLayout ?? customization?.has_saved_layout ?? customization?.metadata?.has_saved_layout
  );

  const shouldApplyOrder = applyOrder !== null ? Boolean(applyOrder) : Boolean(hasSavedLayout);
  const shouldTeleport = allowTeleport !== null ? Boolean(allowTeleport) : Boolean(hasSavedLayout);

  const order = (shouldApplyOrder && customization && typeof customization.getFieldOrder === 'function')
    ? customization.getFieldOrder(fieldname, defaultOrder)
    : defaultOrder;

  const mergedStyle = {
    ...style,
    ...(shouldApplyOrder && order !== undefined && order !== null && order !== 0 ? { order } : {})
  };

  // 7. Cross-section movement resolution
  // Teleportation across sections activates when a valid saved layout places this field in a different section.
  const effectiveSection = section || prop.section || prop.original_section;
  const configuredSectionObj = customization && typeof customization.getFieldSection === 'function' && hasSavedLayout
    ? customization.getFieldSection(fieldname)
    : null;
  const targetSectionKey = configuredSectionObj
    ? (configuredSectionObj.key || configuredSectionObj)
    : effectiveSection;

  const isSameSection = (
    !targetSectionKey || !effectiveSection ||
    String(targetSectionKey).toLowerCase() === String(effectiveSection).toLowerCase() ||
    isMatchingSection({ key: effectiveSection, label: effectiveSection }, targetSectionKey) ||
    isMatchingSection({ key: targetSectionKey, label: targetSectionKey }, effectiveSection) ||
    (configuredSectionObj && (isMatchingSection(configuredSectionObj, effectiveSection) || isMatchingSection(configuredSectionObj, { key: effectiveSection, label: effectiveSection })))
  );

  const isCrossSectionMoved = Boolean(
    shouldTeleport && hasSavedLayout && targetSectionKey && effectiveSection && !isSameSection
  );

  const [teleportTarget, setTeleportTarget] = React.useState(null);

  React.useEffect(() => {
    if (!isCrossSectionMoved || typeof document === 'undefined') {
      setTeleportTarget(null);
      return;
    }
    const findTarget = () => {
      const rawTarget = String(targetSectionKey || '');
      const snkTarget = toSnake(rawTarget);
      const slot = document.getElementById(`slot-section-${rawTarget}`) ||
        document.getElementById(`slot-section-${snkTarget}`) ||
        document.querySelector(`[data-section="${rawTarget}"] .section-dynamic-slot`) ||
        document.querySelector(`[data-section="${snkTarget}"] .section-dynamic-slot`) ||
        document.querySelector(`[data-section-label="${rawTarget}"] .section-dynamic-slot`) ||
        document.querySelector(`[id="sec-${rawTarget}"] .section-dynamic-slot`) ||
        document.querySelector(`[id="sec-${snkTarget}"] .section-dynamic-slot`) ||
        document.querySelector(`[data-section="${rawTarget}"] .clp-form-grid`) ||
        document.querySelector(`[data-section="${rawTarget}"] .form-grid`) ||
        document.querySelector(`[data-section="${rawTarget}"]`);
      if (slot) {
        setTeleportTarget(slot);
      }
    };
    findTarget();
    const t = setTimeout(findTarget, 50);
    const t2 = setTimeout(findTarget, 200);
    return () => {
      clearTimeout(t);
      clearTimeout(t2);
    };
  }, [isCrossSectionMoved, targetSectionKey]);

  // Check if children already contains an internal label
  const childrenHaveLabel = hasInternalLabel(children);
  const shouldRenderLabel = (showLabel !== null && showLabel !== undefined)
    ? Boolean(showLabel)
    : !childrenHaveLabel;

  // 8. Inject readOnly, disabled, required, and placeholder into child input/component
  const renderChildren = () => {
    if (!children) return null;

    if (typeof children === 'function') {
      return children({
        disabled: isRo,
        readOnly: isRo,
        isReadOnly: isRo,
        required: isReq,
        placeholder: prop.placeholder,
        label: displayLabel,
        isFieldHidden: isHidden,
        order
      });
    }

    const isLabelCustomized = Boolean(prop.label && label && prop.label !== label);

    return React.Children.map(children, (child) => {
      if (!React.isValidElement(child)) return child;

      let processedChild = child;
      if (!shouldRenderLabel && isLabelCustomized) {
        processedChild = updateNestedLabel(child, displayLabel, isReq);
      }

      const childProps = {};
      if (isRo) {
        childProps.disabled = true;
        childProps.readOnly = true;
        childProps.isReadOnly = true; // Required by SearchableSelect and custom dropdowns
      }
      if (prop.placeholder && !child.props.placeholder) {
        childProps.placeholder = prop.placeholder;
      }
      if (isReq && child.props.required === undefined) {
        childProps.required = true;
      }

      return React.cloneElement(processedChild, childProps);
    });
  };

  const fieldElement = (
    <div
      className={isCrossSectionMoved ? `${className} cross-section-moved-field` : className}
      style={{
        ...(isCrossSectionMoved ? { width: '100%', minWidth: 0 } : {}),
        ...mergedStyle
      }}
      data-fieldname={fieldname}
      data-original-label={label || displayLabel}
      data-original-required={required ? 'true' : 'false'}
      data-original-section={section}
      data-fieldtype={prop.fieldtype || 'Data'}
      data-required={isReq ? 'true' : 'false'}
      data-readonly={isRo ? 'true' : 'false'}
      data-is-custom={isCustomField ? 'true' : 'false'}
      data-custom={isCustomField ? 'true' : undefined}
      data-custom-column={prop.custom_column || column || undefined}
      data-column={prop.custom_column || column || undefined}
      data-original-column={column || undefined}
    >
      {shouldRenderLabel && displayLabel && (
        <label className={labelClassName}>
          {displayLabel}
          {isReq && <span className="required-star" style={{ color: "#ef4444", marginLeft: "3px" }}>*</span>}
        </label>
      )}
      {renderChildren()}
      {error && <div className="field-error-msg" style={{ color: "#ef4444", fontSize: "11px", marginTop: "2px" }}>{error}</div>}
    </div>
  );

  // If moved to a different section, teleport into that section's designated target slot
  if (isCrossSectionMoved && typeof document !== 'undefined') {
    const rawTarget = String(targetSectionKey || '');
    const snkTarget = toSnake(rawTarget);
    const targetSlot = teleportTarget ||
      document.getElementById(`slot-section-${rawTarget}`) ||
      document.getElementById(`slot-section-${snkTarget}`) ||
      document.querySelector(`[data-section="${rawTarget}"] .section-dynamic-slot`) ||
      document.querySelector(`[data-section="${snkTarget}"] .section-dynamic-slot`) ||
      document.querySelector(`[data-section-label="${rawTarget}"] .section-dynamic-slot`) ||
      document.querySelector(`[id="sec-${rawTarget}"] .section-dynamic-slot`) ||
      document.querySelector(`[id="sec-${snkTarget}"] .section-dynamic-slot`) ||
      document.querySelector(`[data-section="${rawTarget}"] .clp-form-grid`) ||
      document.querySelector(`[data-section="${rawTarget}"] .form-grid`) ||
      document.querySelector(`[data-section="${rawTarget}"]`);
    if (targetSlot) {
      return ReactDOM.createPortal(fieldElement, targetSlot);
    }
    // Prevent rendering in origin section while destination slot is resolving
    return null;
  }

  return fieldElement;
}
