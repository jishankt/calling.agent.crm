/**
 * @deprecated Legacy hook decommissioned in Stage 3.
 * Form layout resolution is now handled globally and universally by `useDocTypeCustomization`
 * backed by the central backend resolver (/api/customisation/resolve/{doctype}).
 *
 * This shim transparently delegates all calls to `useDocTypeCustomization` to preserve backward
 * compatibility for any external consumers.
 */

import { useDocTypeCustomization } from './useDocTypeCustomization';
import {
  resolveDocumentLayout,
  mergeMetadata,
  toCamel,
  toSnake,
  matchesFieldname,
  getChildDocTypesForParent
} from '../utils/metaEngine';

export function useCustomFormLayout(doctype, options = {}) {
  return useDocTypeCustomization(doctype, options);
}

export {
  useDocTypeCustomization,
  resolveDocumentLayout,
  mergeMetadata,
  toCamel,
  toSnake,
  matchesFieldname,
  getChildDocTypesForParent
};

export default useCustomFormLayout;
