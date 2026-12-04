import React from "react";
import { buildCompanionSet } from "../widgets/widgetRegistry";
import { normalizeFieldToken } from "../grid/getSectionGridProps";

/**
 * Derive authoritative list columns from resolved `/api/customisation/resolve/{doctype}` metadata.
 * Honors custom fields (`in_list_view`), property setter label overrides, and hidden flags.
 */
export function resolveSchemaListColumns({
  doctype,
  metadata = null,
  baseColumns = [],
  includeCustomListFields = true,
}) {
  const overrides = metadata?.property_overrides || {};
  const companionSet = buildCompanionSet(doctype, metadata?.companion_fields || {});
  const metaFieldMap = new Map();

  [...(metadata?.fields || []), ...(metadata?.custom_fields || [])].forEach((f) => {
    if (f?.fieldname) {
      metaFieldMap.set(f.fieldname, f);
      metaFieldMap.set(normalizeFieldToken(f.fieldname), f);
    }
  });

  const resolved = [];
  const seen = new Set();

  baseColumns.forEach((col) => {
    const fn = col.fieldname || col.key;
    if (!fn) return;
    const norm = normalizeFieldToken(fn);
    if (companionSet.has(fn) || companionSet.has(norm)) return;

    const meta = metaFieldMap.get(fn) || metaFieldMap.get(norm);
    const ov = overrides?.[fn.toLowerCase()] || overrides?.[norm] || {};
    const isHidden = ov.hidden !== undefined ? Boolean(ov.hidden) : Boolean(meta?.hidden);
    if (isHidden && !col.alwaysVisible) return;

    seen.add(fn);
    seen.add(norm);
    resolved.push({
      ...col,
      fieldname: fn,
      label: ov.label || meta?.label || col.label || fn,
    });
  });

  if (includeCustomListFields && Array.isArray(metadata?.custom_fields)) {
    metadata.custom_fields.forEach((cf) => {
      if (!cf?.fieldname) return;
      const norm = normalizeFieldToken(cf.fieldname);
      if (seen.has(cf.fieldname) || seen.has(norm)) return;
      if (companionSet.has(cf.fieldname) || companionSet.has(norm)) return;

      const ov = overrides?.[cf.fieldname.toLowerCase()] || overrides?.[norm] || {};
      const isHidden = ov.hidden !== undefined ? Boolean(ov.hidden) : Boolean(cf.hidden);
      if (isHidden) return;
      if (!cf.in_list_view) return;

      seen.add(cf.fieldname);
      seen.add(norm);
      resolved.push({
        fieldname: cf.fieldname,
        label: ov.label || cf.label || cf.fieldname,
        fieldtype: cf.fieldtype || "Data",
        is_custom: true,
      });
    });
  }

  return resolved;
}

/**
 * Reusable metadata-driven table list renderer for any DocType.
 */
export default function SchemaListRenderer({
  columns = [],
  rows = [],
  selectedIds = [],
  onSelectAll,
  onSelectRow,
  onRowClick,
  renderCell,
  renderActions,
  emptyState = null,
}) {
  const allSelected = rows.length > 0 && selectedIds.length === rows.length;

  return (
    <table className="data-table">
      <thead>
        <tr>
          {typeof onSelectRow === "function" && (
            <th>
              <input
                type="checkbox"
                className="row-checkbox"
                checked={allSelected}
                onChange={onSelectAll}
              />
            </th>
          )}
          {columns.map((col) => (
            <th key={col.fieldname || col.label}>{col.label}</th>
          ))}
          {typeof renderActions === "function" && <th>Actions</th>}
        </tr>
      </thead>
      <tbody>
        {rows.length === 0 && emptyState ? (
          <tr>
            <td
              colSpan={
                columns.length +
                (typeof onSelectRow === "function" ? 1 : 0) +
                (typeof renderActions === "function" ? 1 : 0)
              }
            >
              {emptyState}
            </td>
          </tr>
        ) : (
          rows.map((row) => (
            <tr
              key={row.id}
              className={selectedIds.includes(row.id) ? "selected-row" : ""}
              onClick={() => onRowClick && onRowClick(row)}
            >
              {typeof onSelectRow === "function" && (
                <td onClick={(e) => e.stopPropagation()}>
                  <input
                    type="checkbox"
                    className="row-checkbox"
                    checked={selectedIds.includes(row.id)}
                    onChange={(e) => onSelectRow(row.id, e)}
                  />
                </td>
              )}
              {columns.map((col) => (
                <td key={col.fieldname || col.label}>
                  {typeof renderCell === "function"
                    ? renderCell(row, col)
                    : row?.[col.fieldname] ?? row?.custom_fields?.[col.fieldname] ?? "—"}
                </td>
              ))}
              {typeof renderActions === "function" && (
                <td onClick={(e) => e.stopPropagation()}>{renderActions(row)}</td>
              )}
            </tr>
          ))
        )}
      </tbody>
    </table>
  );
}
