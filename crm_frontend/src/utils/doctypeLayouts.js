import {
  toCamel,
  toSnake,
  matchesFieldname,
  getChildDocTypesForParent,
  generateFallbackSections,
  resolveDocumentLayout,
  mergeMetadata
} from './metaEngine';

/**
 * Deprecated: the legacy layout manifest has been eliminated.
 * The mounted bespoke React form is the single source of truth for original UI layout (via discoverFormLayoutFromDOM).
 * The database (form_layouts) is the single source of truth for saved customized layouts.
 */
export const DOCTYPE_DEFAULT_LAYOUTS = Object.freeze({});

export const getCanonicalDocTypeSections = (doctype) => {
  return [];
};

export const doctypeLayouts = {};

export {
  toCamel,
  toSnake,
  matchesFieldname,
  getChildDocTypesForParent,
  generateFallbackSections,
  resolveDocumentLayout,
  mergeMetadata
};

export default DOCTYPE_DEFAULT_LAYOUTS;
