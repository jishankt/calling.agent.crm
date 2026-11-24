import React from "react";

/**
 * FormSection: Declarative Section Container
 *
 * Props:
 * - name: string (section key/identifier)
 * - label: string (section title)
 * - desc: string (optional subtitle or description)
 * - columns: number (1-4, default 2)
 * - visible: boolean (default true)
 * - children: ReactNode (CField, FixedBlock, or direct children)
 *
 * Standalone render returns null; consumed by FormLayout.
 */
export default function FormSection(_props) {
  return null;
}

FormSection.__isFormSection = true;
