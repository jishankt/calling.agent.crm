/**
 * Shared grid calculation utilities for schema-driven 1-4 column sections.
 */

export function clampColumns(columns, fallback = 2) {
  const parsed = Number.parseInt(columns, 10);
  if (Number.isNaN(parsed)) return fallback;
  return Math.max(1, Math.min(4, parsed));
}

export function normalizeFieldToken(name) {
  return String(name || "")
    .trim()
    .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

export function parseColumnIndex(customColumn, numCols) {
  if (!customColumn || typeof customColumn !== "string") return -1;
  if (!customColumn.startsWith("col_")) return -1;
  const idx = Number.parseInt(customColumn.slice(4), 10);
  if (Number.isNaN(idx) || idx < 0) return -1;
  return idx >= numCols ? numCols - 1 : idx;
}

/**
 * Compute column count, visible fields, companion-filtered fields, and per-column buckets.
 * Preserves column assignments (`custom_column: "col_0".."col_3"`) whenever present.
 */
export function buildSectionGridBuckets(section, options = {}) {
  const {
    companionFieldSet = new Set(),
    propertyOverrides = {},
    defaultColumns = 2,
  } = options;

  const secProps = (section && propertyOverrides?.[`section:${section.key}`]) || {};
  const numCols = clampColumns(secProps.columns ?? section?.columns, defaultColumns);
  const rawFields = Array.isArray(section?.fields) ? section.fields : [];

  const visibleFields = rawFields.filter((f) => {
    if (!f || !f.fieldname) return false;
    const fOverride = propertyOverrides?.[String(f.fieldname).toLowerCase()] || {};
    const isHidden = fOverride.hidden !== undefined ? Boolean(fOverride.hidden) : Boolean(f.hidden);
    if (isHidden) return false;

    const norm = normalizeFieldToken(f.fieldname);
    if (companionFieldSet.has(f.fieldname) || companionFieldSet.has(norm)) {
      return false;
    }
    return true;
  });

  const sortedFields = [...visibleFields].sort((a, b) => {
    const ao = typeof a.order === "number" ? a.order : Number.MAX_SAFE_INTEGER;
    const bo = typeof b.order === "number" ? b.order : Number.MAX_SAFE_INTEGER;
    return ao - bo;
  });

  const isLayoutOrColsCustomized = Boolean(
    secProps.is_columns_customized ||
      secProps.is_layout_customized ||
      section?.is_columns_customized ||
      section?.is_layout_customized ||
      section?.is_custom
  );

  const hasCustomColAssignment =
    isLayoutOrColsCustomized &&
    sortedFields.some((f) => f.custom_column && f.custom_column !== "col_0");

  const useBucketLayout = hasCustomColAssignment || numCols > 2;
  const columnBuckets = Array.from({ length: numCols }, () => []);

  sortedFields.forEach((field, flatIdx) => {
    let colIdx = parseColumnIndex(field.custom_column, numCols);
    if (colIdx < 0) {
      colIdx = flatIdx % numCols;
    }
    columnBuckets[colIdx].push(field);
  });

  return {
    numCols,
    visibleFields: sortedFields,
    columnBuckets,
    useBucketLayout,
    isLayoutOrColsCustomized,
    gridTemplateColumns: `repeat(${numCols}, minmax(0, 1fr))`,
  };
}

export default buildSectionGridBuckets;
