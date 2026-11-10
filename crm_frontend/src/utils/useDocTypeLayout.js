/**
 * @deprecated Obsolete hook decommissioned in Stage 3.
 * Transparently delegates to `useDocTypeCustomization`.
 */
import { useDocTypeCustomization } from '../hooks/useDocTypeCustomization';

export function useDocTypeLayout(doctype) {
  const result = useDocTypeCustomization(doctype);
  return {
    customFields: result.customFields,
    savedLayout: result.savedLayout,
    loading: result.loading,
    refreshLayout: result.refresh,
    getCustomFieldsForSection: result.getSectionCustomFields
  };
}

export default useDocTypeLayout;
