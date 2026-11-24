import React from "react";

/**
 * FixedBlock: Declarative container for non-field elements
 *
 * Used for child tables (item tables, tax tables), totals blocks,
 * action bars, hints, or any custom markup that must not be moved
 * field-by-field.
 *
 * Props:
 * - visible: boolean (default true)
 * - children: ReactNode
 */
export default function FixedBlock(_props) {
  return null;
}

FixedBlock.__isFixedBlock = true;
