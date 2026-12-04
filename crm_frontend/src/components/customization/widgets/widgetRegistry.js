import { normalizeFieldToken } from "../grid/getSectionGridProps";

/**
 * Centralized composite widget registry keyed by "<DocType>.<fieldname>".
 * Allows bespoke composite components (e.g. phone+country_code, async owner dropdown,
 * item/tax tables) to own multiple DB fields without polluting generic schema renderers
 * with DocType-specific conditionals.
 */
const registry = new Map();

function buildKey(doctype, fieldname) {
  return `${String(doctype || "").trim().toLowerCase()}::${normalizeFieldToken(fieldname)}`;
}

/**
 * Register a widget entry under `"DocType.fieldname"` (or separate doctype, fieldname).
 * @param {string} compositeKey e.g. "Lead.mobile_no"
 * @param {Object} entry { component, ownsFields?: string[], companionFields?: string[], fullWidth?: boolean }
 */
export function registerWidget(compositeKey, entry) {
  if (!compositeKey || !entry || !entry.component) return;
  const dotIdx = compositeKey.indexOf(".");
  if (dotIdx === -1) return;
  const doctype = compositeKey.slice(0, dotIdx);
  const fieldname = compositeKey.slice(dotIdx + 1);
  registry.set(buildKey(doctype, fieldname), {
    component: entry.component,
    ownsFields: Array.isArray(entry.ownsFields) ? entry.ownsFields : [fieldname],
    companionFields: Array.isArray(entry.companionFields) ? entry.companionFields : [],
    fullWidth: Boolean(entry.fullWidth),
  });
}

export function registerWidgets(entriesMap = {}) {
  Object.entries(entriesMap).forEach(([key, entry]) => {
    registerWidget(key, entry);
  });
}

export function getWidgetEntry(doctype, fieldname) {
  if (!doctype || !fieldname) return null;
  return registry.get(buildKey(doctype, fieldname)) || null;
}

/**
 * Collect all companion field names (normalized tokens + raw names) owned by registered
 * widgets for a DocType, plus any backend-declared `companion_fields` map.
 */
export function buildCompanionSet(doctype, backendCompanions = {}) {
  const companions = new Set();
  const dtPrefix = `${String(doctype || "").trim().toLowerCase()}::`;

  for (const [key, entry] of registry.entries()) {
    if (key.startsWith(dtPrefix)) {
      (entry.companionFields || []).forEach((fn) => {
        if (fn) {
          companions.add(fn);
          companions.add(normalizeFieldToken(fn));
        }
      });
    }
  }

  if (backendCompanions && typeof backendCompanions === "object") {
    Object.keys(backendCompanions).forEach((fn) => {
      if (fn) {
        companions.add(fn);
        companions.add(normalizeFieldToken(fn));
      }
    });
  }

  return companions;
}

export default {
  registerWidget,
  registerWidgets,
  getWidgetEntry,
  buildCompanionSet,
};
