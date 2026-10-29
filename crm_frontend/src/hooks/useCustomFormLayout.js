import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../config';
import { matchesFieldname, toSnake } from '../utils/doctypeLayouts';

/**
 * Universal Customization Hook for any DocType.
 * Handles:
 * - Fetching custom layout saved in database ({doctype}_form_layout)
 * - Fetching user-created custom fields (/custom-fields/{doctype})
 * - Providing getFieldProperty(fieldname) for { hidden, required, read_only, label }
 * - Providing getSectionCustomFields(sectionKeyOrLabel)
 * - Providing renderCustomFieldInput(cf, values, onChange)
 */
export function useCustomFormLayout(doctype, options = {}) {
  const isSubmitted = Boolean(
    options?.isSubmitted ||
    options?.docstatus === 1 ||
    options?.docstatus > 0 ||
    String(options?.docstatus).toLowerCase() === 'submitted' ||
    String(options?.doc_status).toLowerCase() === 'submitted' ||
    String(options?.status).toLowerCase() === 'submitted'
  );
  const [savedLayout, setSavedLayout] = useState(null);
  const [customFields, setCustomFields] = useState([]);
  const [loading, setLoading] = useState(true);

  const token = typeof window !== 'undefined'
    ? localStorage.getItem('access_token') || localStorage.getItem('token')
    : null;

  const fetchLayout = useCallback(async () => {
    if (!doctype || isSubmitted) {
      setSavedLayout(null);
      return;
    }
    try {
      let record = null;
      try {
        const res = await axios.get(`${API_BASE_URL}/custom-fields/${doctype}_form_layout`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = Array.isArray(res.data) ? res.data : (res.data?.data || []);
        record = data.find(f => matchesFieldname(f.fieldname, `${doctype}_form_layout`) || f.fieldname === `${doctype.toLowerCase()}_form_layout`);
      } catch (e) {
        // Fallback to lowercase
      }

      if (!record) {
        try {
          const res2 = await axios.get(`${API_BASE_URL}/custom-fields/${doctype.toLowerCase()}_form_layout`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          const data2 = Array.isArray(res2.data) ? res2.data : (res2.data?.data || []);
          record = data2.find(f => matchesFieldname(f.fieldname, `${doctype}_form_layout`) || f.fieldname === `${doctype.toLowerCase()}_form_layout`);
        } catch (e2) {}
      }

      if (record && record.options) {
        try {
          const parsed = JSON.parse(record.options);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setSavedLayout(parsed);
          } else {
            setSavedLayout(null);
          }
        } catch (e) {
          console.error(`Error parsing layout for ${doctype}:`, e);
        }
      } else {
        setSavedLayout(null);
      }
    } catch (err) {
      console.warn(`Could not fetch layout for ${doctype}:`, err);
    }
  }, [doctype, token, isSubmitted]);

  const fetchFields = useCallback(async () => {
    if (!doctype) return;
    try {
      const res = await axios.get(`${API_BASE_URL}/custom-fields/${doctype}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const list = Array.isArray(res.data) ? res.data : (res.data?.data || []);
      setCustomFields(list);
    } catch (err) {
      console.warn(`Could not fetch custom fields for ${doctype}:`, err);
    }
  }, [doctype, token]);

  const refresh = useCallback(async () => {
    setLoading(true);
    await Promise.all([fetchLayout(), fetchFields()]);
    setLoading(false);
  }, [fetchLayout, fetchFields]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  /**
   * Check field properties (hidden, required, read_only, label)
   * If document is submitted, customization does NOT take effect (returns defaultVal).
   */
  const getFieldProperty = useCallback((fieldname, defaultVal = {}) => {
    if (isSubmitted || !savedLayout || !Array.isArray(savedLayout)) return defaultVal;
    for (const sec of savedLayout) {
      if (Array.isArray(sec.fields)) {
        const found = sec.fields.find(f => matchesFieldname(f.fieldname, fieldname));
        if (found) {
          return {
            hidden: found.hidden !== undefined ? found.hidden : defaultVal.hidden,
            required: found.required !== undefined ? found.required : defaultVal.required,
            read_only: found.read_only !== undefined ? found.read_only : defaultVal.read_only,
            label: found.label || defaultVal.label
          };
        }
      }
    }
    return defaultVal;
  }, [savedLayout, isSubmitted]);

  /**
   * Get all custom fields belonging to a section with flexible normalization
   */
  const getSectionCustomFields = useCallback((sectionKeyOrLabel) => {
    const list = [];
    const added = new Set();
    const rawTarget = String(sectionKeyOrLabel || '');
    const targetNorm = rawTarget.toLowerCase().replace(/[^a-z0-9]/g, '');

    // 1. From savedLayout
    if (savedLayout && Array.isArray(savedLayout)) {
      const sec = savedLayout.find(s => {
        const sKeyNorm = String(s.key || '').toLowerCase().replace(/[^a-z0-9]/g, '');
        const sLabelNorm = String(s.label || '').toLowerCase().replace(/[^a-z0-9]/g, '');
        return sKeyNorm === targetNorm || sLabelNorm === targetNorm || matchesFieldname(s.key, rawTarget);
      });
      if (sec && Array.isArray(sec.fields)) {
        sec.fields.forEach(f => {
          if (f.is_custom && !added.has(toSnake(f.fieldname))) {
            list.push({ ...f, read_only: f.read_only || false });
            added.add(toSnake(f.fieldname));
          }
        });
      }
    }

    // 2. From customFields backend definitions
    (customFields || []).forEach(cf => {
      const cfSec = String(cf.section || 'main');
      const cfSecNorm = cfSec.toLowerCase().replace(/[^a-z0-9]/g, '');
      const matchesSection = (
        cfSecNorm === targetNorm ||
        (targetNorm.includes('main') && cfSecNorm.includes('main')) ||
        (targetNorm.includes('deal') && cfSecNorm.includes('deal')) ||
        (targetNorm.includes('org') && cfSecNorm.includes('org')) ||
        (targetNorm.includes('shipping') && cfSecNorm.includes('shipping')) ||
        (targetNorm.includes('term') && cfSecNorm.includes('term')) ||
        (targetNorm.includes('more') && cfSecNorm.includes('more'))
      );

      const snk = toSnake(cf.fieldname);
      if (matchesSection && !added.has(snk)) {
        // Check if savedLayout defines read_only for this field
        let isReadOnly = cf.read_only || false;
        if (savedLayout && Array.isArray(savedLayout)) {
          for (const s of savedLayout) {
            const foundInLayout = (s.fields || []).find(f => matchesFieldname(f.fieldname, snk));
            if (foundInLayout && foundInLayout.read_only !== undefined) {
              isReadOnly = foundInLayout.read_only;
              break;
            }
          }
        }
        list.push({ ...cf, is_custom: true, read_only: isReadOnly });
        added.add(snk);
      }
    });

    return list;
  }, [savedLayout, customFields]);

  /**
   * Get all ordered fields (standard + custom) configured for a section.
   * If a custom order is saved, it returns the fields in that exact order.
   */
  const getSectionFields = useCallback((sectionKeyOrLabel) => {
    if (isSubmitted || !savedLayout || !Array.isArray(savedLayout)) return null;
    const targetKey = String(sectionKeyOrLabel || '').toLowerCase();
    const sec = savedLayout.find(s =>
      matchesFieldname(s.key, targetKey) ||
      (s.label && s.label.toLowerCase() === targetKey)
    );
    if (sec && Array.isArray(sec.fields)) {
      return sec.fields;
    }
    return null;
  }, [savedLayout, isSubmitted]);

  /**
   * Helper to get CSS order property for standard form fields so that
   * CSS flex/grid layout respects the drag-and-drop order saved by the user!
   */
  const getFieldOrder = useCallback((fieldname, defaultOrder = 0) => {
    if (isSubmitted || !savedLayout || !Array.isArray(savedLayout)) return defaultOrder;
    for (const sec of savedLayout) {
      if (Array.isArray(sec.fields)) {
        const idx = sec.fields.findIndex(f => matchesFieldname(f.fieldname, fieldname));
        if (idx !== -1) return idx + 1;
      }
    }
    return defaultOrder;
  }, [savedLayout, isSubmitted]);

  /**
   * Universal Form Validator:
   * Validates that all fields marked as required (standard or custom) are populated.
   * Returns { valid: boolean, error?: string }
   */
  const validateForm = useCallback((formData = {}, customValues = {}) => {
    if (!savedLayout || !Array.isArray(savedLayout)) return { valid: true };

    for (const sec of savedLayout) {
      if (sec.hidden) continue;
      for (const field of (sec.fields || [])) {
        if (field.hidden) continue;
        if (field.required) {
          const fn = field.fieldname;
          const snk = toSnake(fn);
          const cml = fn.replace(/_([a-z0-9])/gi, (_, l) => l.toUpperCase());

          let val = formData[cml] !== undefined ? formData[cml] : formData[fn];
          if (val === undefined && formData[snk] !== undefined) val = formData[snk];

          if (val === undefined || val === null || val === "") {
            if (customValues[fn] !== undefined) val = customValues[fn];
            else if (customValues[snk] !== undefined) val = customValues[snk];
          }

          if (val === undefined || val === null || String(val).trim() === "") {
            return {
              valid: false,
              error: `"${field.label || fn}" is required and cannot be empty.`
            };
          }
        }
      }
    }
    return { valid: true };
  }, [savedLayout]);

  return {
    savedLayout,
    customFields,
    loading,
    refresh,
    getFieldProperty,
    getSectionCustomFields,
    getSectionFields,
    getFieldOrder,
    validateForm
  };
}
