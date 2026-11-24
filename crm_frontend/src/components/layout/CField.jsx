import React from "react";

/**
 * CField: Declarative Form Field
 *
 * Props:
 * - name: string (fieldname, typically snake_case or matching form field identifier)
 * - label: string (field display label)
 * - required: boolean
 * - readOnly: boolean
 * - visible: boolean
 * - showLabel: boolean (default true; false for checkboxes/switches with internal label)
 * - children: ReactNode | (({ readOnly, required, label }) => ReactNode)
 *
 * Standalone render returns null; consumed by FormLayout.
 */
export default function CField(_props) {
  return null;
}

CField.__isCField = true;
