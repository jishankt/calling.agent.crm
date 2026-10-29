import { useState, useEffect, useCallback } from "react";
import { API_BASE_URL } from "../config";
import { toSnake, toCamel } from "./doctypeLayouts";

/**
 * Universal hook to fetch custom fields and form layout for ANY DocType.
 *
 * @param {String} doctype - DocType name (e.g., 'Lead', 'Opportunity', 'Quotation', 'Customer', 'Supplier')
 * @returns {Object} { customFields, savedLayout, loading, refreshLayout, getCustomFieldsForSection }
 */
export function useDocTypeLayout(doctype) {
  const [customFields, setCustomFields] = useState([]);
  const [savedLayout, setSavedLayout] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchLayoutAndFields = useCallback(async () => {
    if (!doctype) return;
    setLoading(true);
    const token = localStorage.getItem("access_token") || localStorage.getItem("token");
    const headers = token ? { Authorization: `Bearer ${token}` } : {};

    try {
      // 1. Fetch custom fields for this DocType
      let fields = [];
      try {
        const fieldsRes = await fetch(`${API_BASE_URL}/custom-fields/${doctype}`, { headers });
        if (fieldsRes.ok) {
          fields = await fieldsRes.json();
          setCustomFields(fields || []);
        }
      } catch (err) {
        console.warn(`Could not load custom fields for ${doctype}:`, err);
      }

      // 2. Fetch saved layout for this DocType
      try {
        const layoutRes = await fetch(`${API_BASE_URL}/custom-fields/${doctype}_form_layout`, { headers });
        if (layoutRes.ok) {
          const layoutData = await layoutRes.json();
          const targetFieldname = `${doctype.toLowerCase()}_form_layout`;
          const record = (layoutData || []).find(
            (f) => f.fieldname === targetFieldname || f.fieldname === `${doctype}_form_layout`
          );
          if (record && record.options) {
            try {
              const parsed = JSON.parse(record.options);
              if (Array.isArray(parsed) && parsed.length > 0) {
                setSavedLayout(parsed);
              }
            } catch (e) {
              console.error(`Error parsing ${doctype} layout options:`, e);
            }
          }
        }
      } catch (err) {
        console.warn(`Could not load layout for ${doctype}:`, err);
      }
    } finally {
      setLoading(false);
    }
  }, [doctype]);

  useEffect(() => {
    fetchLayoutAndFields();
  }, [fetchLayoutAndFields]);

  /**
   * Helper to retrieve all custom fields belonging to a specific section
   */
  const getCustomFieldsForSection = useCallback(
    (sectionKeyOrLabel) => {
      if (!sectionKeyOrLabel || !Array.isArray(customFields)) return [];
      const normTarget = sectionKeyOrLabel.toLowerCase().replace(/[^a-z0-9]/g, "");

      return customFields.filter((cf) => {
        const cfSec = (cf.section || "").toLowerCase().replace(/[^a-z0-9]/g, "");
        return cfSec === normTarget;
      });
    },
    [customFields]
  );

  return {
    customFields,
    savedLayout,
    loading,
    refreshLayout: fetchLayoutAndFields,
    getCustomFieldsForSection,
  };
}
