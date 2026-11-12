import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../config';
import { matchesFieldname, toSnake, DOCTYPE_DEFAULT_LAYOUTS } from '../utils/doctypeLayouts';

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
  // If the document has its own saved creation layout snapshot, use that exact snapshot!
  const docLayoutSnapshot = options?.layout || options?.custom_fields?._form_layout || options?.customFields?._form_layout;
  const hasSnapshot = Array.isArray(docLayoutSnapshot) && docLayoutSnapshot.length > 0;

  // In Frappe / ERPNext, submitted documents lock values (read_only),
  // but they ALWAYS preserve the customized layout (columns, custom fields, labels, and sections)!
  const isSubmitted = Boolean(
    options?.isSubmitted ||
    options?.docstatus === 1 ||
    options?.docstatus > 0 ||
    String(options?.docstatus).toLowerCase() === 'submitted' ||
    String(options?.doc_status).toLowerCase() === 'submitted' ||
    String(options?.status).toLowerCase() === 'submitted' ||
    String(options?.status).toLowerCase() === 'converted' ||
    String(options?.status).toLowerCase() === 'ordered'
  );
  const [savedLayout, setSavedLayout] = useState(hasSnapshot ? docLayoutSnapshot : null);
  const [customFields, setCustomFields] = useState([]);
  const [loading, setLoading] = useState(true);

  const token = typeof window !== 'undefined'
    ? localStorage.getItem('access_token') || localStorage.getItem('token')
    : null;

  const fetchLayout = useCallback(async () => {
    if (hasSnapshot) {
      setSavedLayout(docLayoutSnapshot);
      return;
    }
    if (!doctype) {
      setSavedLayout(null);
      return;
    }
    try {
      let record = null;
      const targetFieldname = `${doctype.toLowerCase().replace(/\s+/g, '_')}_form_layout`;
      const docTypeVariants = [
        encodeURIComponent(doctype),
        doctype.replace(/\s+/g, '_'),
        doctype.toLowerCase().replace(/\s+/g, '_'),
        doctype
      ];

      // Check dedicated form-layouts API first (ERPNext architecture)
      try {
        const flRes = await axios.get(`${API_BASE_URL}/form-layouts/${encodeURIComponent(doctype)}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (flRes.data) {
          const rawLayout = typeof flRes.data === 'string' ? JSON.parse(flRes.data) : flRes.data;
          if (Array.isArray(rawLayout) && rawLayout.length > 0) {
            record = { options: JSON.stringify(rawLayout) };
          }
        }
      } catch (e) {
        // Fallback to legacy custom-fields table
      }

      if (!record) {
        for (const variant of docTypeVariants) {
          if (record) break;
          try {
            const res = await axios.get(`${API_BASE_URL}/custom-fields/${variant}_form_layout`, {
              headers: { Authorization: `Bearer ${token}` }
            });
            const data = Array.isArray(res.data) ? res.data : (res.data?.data || []);
            record = data.find(f =>
              f.fieldname === targetFieldname ||
              matchesFieldname(f.fieldname, `${doctype}_form_layout`) ||
              f.fieldname === `${doctype.toLowerCase()}_form_layout` ||
              f.doctype === `${doctype}_form_layout`
            );
          } catch (e) {
            // Continue to next variant
          }
        }
      }

      if (record && record.options) {
        try {
          const parsed = JSON.parse(record.options);
          if (Array.isArray(parsed) && parsed.length > 0) {
            // Find default blueprint for this doctype to ensure all standard sections are represented
            const blueprint = DOCTYPE_DEFAULT_LAYOUTS[doctype] || [];
            if (blueprint.length > 0) {
              const fullLayout = [...parsed];
              blueprint.forEach(bpSec => {
                const exists = fullLayout.some(s =>
                  matchesFieldname(s.key, bpSec.key) ||
                  (s.label && s.label.toLowerCase() === bpSec.label?.toLowerCase())
                );
                if (!exists) {
                  // Find relative insertion position based on blueprint order
                  const bpIdx = blueprint.findIndex(b => b.key === bpSec.key);
                  let insertAt = fullLayout.length;
                  for (let i = bpIdx + 1; i < blueprint.length; i++) {
                    const nextBp = blueprint[i];
                    const nextFoundIdx = fullLayout.findIndex(s => matchesFieldname(s.key, nextBp.key));
                    if (nextFoundIdx !== -1) {
                      insertAt = nextFoundIdx;
                      break;
                    }
                  }
                  fullLayout.splice(insertAt, 0, {
                    key: bpSec.key,
                    label: bpSec.label,
                    columns: bpSec.columns || 2,
                    hidden: false,
                    read_only: false,
                    mandatory: false,
                    is_custom: false,
                    fields: bpSec.fields || []
                  });
                }
              });
              setSavedLayout(fullLayout);
            } else {
              setSavedLayout(parsed);
            }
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
  }, [doctype, token, isSubmitted, hasSnapshot, docLayoutSnapshot]);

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

    const handleLayoutUpdate = (e) => {
      if (!e.detail?.doctype || e.detail.doctype.toLowerCase() === String(doctype || '').toLowerCase()) {
        refresh();
      }
    };
    window.addEventListener("crm:layout_updated", handleLayoutUpdate);
    return () => window.removeEventListener("crm:layout_updated", handleLayoutUpdate);
  }, [refresh, doctype]);

  // Keep savedLayout synced when an existing record's snapshot loads asynchronously
  useEffect(() => {
    if (docLayoutSnapshot) {
      if (Array.isArray(docLayoutSnapshot) && docLayoutSnapshot.length > 0) {
        setSavedLayout(docLayoutSnapshot);
      } else if (typeof docLayoutSnapshot === 'string') {
        try {
          const parsed = JSON.parse(docLayoutSnapshot);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setSavedLayout(parsed);
          }
        } catch (e) {
          // ignore invalid json
        }
      }
    }
  }, [docLayoutSnapshot]);

  const [fieldOverrides, setFieldOverrides] = useState({});

  /**
   * Listen to global frm.set_df_property / frm.toggle_display events across all forms
   */
  useEffect(() => {
    const handleFieldOverride = (e) => {
      const { doctype: targetDt, fieldname, property, value } = e.detail || {};
      if (
        !targetDt ||
        targetDt.toLowerCase() === String(doctype || '').toLowerCase()
      ) {
        if (fieldname && property) {
          setFieldOverrides(prev => ({
            ...prev,
            [fieldname]: {
              ...(prev[fieldname] || {}),
              [property]: value
            }
          }));
        }
      }
    };

    window.addEventListener('crm:field_override', handleFieldOverride);
    return () => window.removeEventListener('crm:field_override', handleFieldOverride);
  }, [doctype]);

  /**
   * Dynamically override field properties at runtime (used by Client Scripts / frm.set_df_property)
   */
  const setFieldProperty = useCallback((fieldname, property, value) => {
    if (!fieldname || !property) return;
    setFieldOverrides(prev => ({
      ...prev,
      [fieldname]: {
        ...(prev[fieldname] || {}),
        [property]: value
      }
    }));
  }, []);

  /**
   * Check field properties (hidden, required, read_only, label, custom_column)
   */
  const getFieldProperty = useCallback((fieldname, defaultVal = {}) => {
    const override = fieldOverrides[fieldname] || {};
    let base = defaultVal;

    if (savedLayout && Array.isArray(savedLayout)) {
      for (const sec of savedLayout) {
        if (Array.isArray(sec.fields)) {
          const found = sec.fields.find(f => matchesFieldname(f.fieldname, fieldname));
          if (found) {
            const isTermsMismatch = (fieldname === 'terms' && found.label === 'Payment Terms Template');
            const resolvedLabel = isTermsMismatch ? (defaultVal.label || 'Terms') : (found.label || defaultVal.label);
            base = {
              hidden: found.hidden !== undefined ? found.hidden : defaultVal.hidden,
              required: found.required !== undefined ? found.required : defaultVal.required,
              read_only: isSubmitted ? true : (found.read_only !== undefined ? found.read_only : defaultVal.read_only),
              label: resolvedLabel,
              custom_column: found.custom_column
            };
            break;
          }
        }
      }
    }

    return {
      hidden: override.hidden !== undefined ? override.hidden : base.hidden,
      required: override.required !== undefined ? override.required : base.required,
      read_only: override.read_only !== undefined ? override.read_only : (isSubmitted ? true : base.read_only),
      label: override.label !== undefined ? override.label : base.label,
      custom_column: override.custom_column !== undefined ? override.custom_column : base.custom_column
    };
  }, [savedLayout, isSubmitted, fieldOverrides]);

  /**
   * Check if an entire section is hidden in savedLayout
   */
  const isSectionHidden = useCallback((sectionKeyOrLabel) => {
    if (!savedLayout || !Array.isArray(savedLayout)) return false;
    const rawTarget = String(sectionKeyOrLabel || '');
    const targetNorm = rawTarget.toLowerCase().replace(/[^a-z0-9]/g, '');
    const sec = savedLayout.find(s => {
      const sKeyNorm = String(s.key || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      const sLabelNorm = String(s.label || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      return sKeyNorm === targetNorm || sLabelNorm === targetNorm || matchesFieldname(s.key, rawTarget);
    });
    return sec ? Boolean(sec.hidden) : false;
  }, [savedLayout]);

  /**
   * Get section properties: { hidden, read_only, mandatory, label, columns, emptyCols }
   */
  const getSectionProperty = useCallback((sectionKeyOrLabel, defaultVal = {}) => {
    if (!savedLayout || !Array.isArray(savedLayout)) return defaultVal;
    const rawTarget = String(sectionKeyOrLabel || '');
    const targetNorm = rawTarget.toLowerCase().replace(/[^a-z0-9]/g, '');
    const sec = savedLayout.find(s => {
      const sKeyNorm = String(s.key || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      const sLabelNorm = String(s.label || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      return sKeyNorm === targetNorm || sLabelNorm === targetNorm || matchesFieldname(s.key, rawTarget);
    });
    if (!sec) return defaultVal;
    return {
      hidden: sec.hidden !== undefined ? sec.hidden : defaultVal.hidden,
      read_only: isSubmitted ? true : (sec.read_only !== undefined ? sec.read_only : defaultVal.read_only),
      mandatory: sec.mandatory !== undefined ? sec.mandatory : defaultVal.mandatory,
      columns: sec.columns !== undefined ? sec.columns : defaultVal.columns,
      emptyCols: sec.emptyCols !== undefined ? sec.emptyCols : defaultVal.emptyCols,
      label: sec.label || defaultVal.label
    };
  }, [savedLayout, isSubmitted]);

  /**
   * Get dynamic sequential section number badge (e.g. '01', '02', '03')
   * based on the visible (non-hidden) sections in savedLayout.
   */
  /**
   * Get dynamic sequential section number badge (e.g. '01', '02', '03')
   * based on the visible (non-hidden) sections in savedLayout.
   */
  const getSectionNumber = useCallback((sectionKeyOrLabel, defaultNumber = null) => {
    if (!savedLayout || !Array.isArray(savedLayout)) {
      return defaultNumber !== null ? String(defaultNumber).padStart(2, '0') : null;
    }
    const rawTarget = String(sectionKeyOrLabel || '');
    const targetNorm = rawTarget.toLowerCase().replace(/[^a-z0-9]/g, '');

    const visibleSections = savedLayout.filter(s => s && !s.hidden);
    const visibleIdx = visibleSections.findIndex(s => {
      const sKeyNorm = String(s.key || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      const sLabelNorm = String(s.label || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      return sKeyNorm === targetNorm || sLabelNorm === targetNorm || matchesFieldname(s.key, rawTarget);
    });

    if (visibleIdx !== -1) {
      return String(visibleIdx + 1).padStart(2, '0');
    }
    return defaultNumber !== null ? String(defaultNumber).padStart(2, '0') : null;
  }, [savedLayout]);

  /**
   * Get all custom fields belonging to a section with flexible normalization
   */
  const getSectionCustomFields = useCallback((sectionKeyOrLabel) => {
    const list = [];
    const added = new Set();
    const rawTarget = String(sectionKeyOrLabel || '');
    const targetNorm = rawTarget.toLowerCase().replace(/[^a-z0-9]/g, '');

    const hasSavedLayout = savedLayout && Array.isArray(savedLayout) && savedLayout.length > 0;

    // 1. From savedLayout (the authoritative source of truth for customized layouts)
    if (hasSavedLayout) {
      const sec = savedLayout.find(s => {
        const sKeyNorm = String(s.key || '').toLowerCase().replace(/[^a-z0-9]/g, '');
        const sLabelNorm = String(s.label || '').toLowerCase().replace(/[^a-z0-9]/g, '');
        return sKeyNorm === targetNorm || sLabelNorm === targetNorm || matchesFieldname(s.key, rawTarget);
      });
      if (sec && Array.isArray(sec.fields)) {
        sec.fields.forEach(f => {
          if (f.is_custom && !added.has(toSnake(f.fieldname))) {
            list.push({ ...f, read_only: isSubmitted ? true : (f.read_only || false) });
            added.add(toSnake(f.fieldname));
          }
        });
      }
    }

    // 2. From customFields backend definitions (Only used if NO savedLayout exists, or field is brand new and not in any saved section)
    const allSavedFieldnames = new Set();
    if (hasSavedLayout) {
      savedLayout.forEach(s => {
        (s.fields || []).forEach(f => {
          allSavedFieldnames.add(toSnake(f.fieldname));
        });
      });
    }

    (customFields || []).forEach(cf => {
      const snk = toSnake(cf.fieldname);
      // If a savedLayout exists, do NOT resurrect fields that are absent from the entire layout
      if (hasSavedLayout && !allSavedFieldnames.has(snk)) {
        return;
      }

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

      if (matchesSection && !added.has(snk)) {
        let isReadOnly = isSubmitted ? true : (cf.read_only || false);
        if (hasSavedLayout) {
          for (const s of savedLayout) {
            const foundInLayout = (s.fields || []).find(f => matchesFieldname(f.fieldname, snk));
            if (foundInLayout && foundInLayout.read_only !== undefined) {
              isReadOnly = isSubmitted ? true : foundInLayout.read_only;
              break;
            }
          }
        }
        list.push({ ...cf, is_custom: true, read_only: isReadOnly });
        added.add(snk);
      }
    });

    return list;
  }, [savedLayout, customFields, isSubmitted]);

  /**
   * Get all ordered fields (standard + custom) configured for a section.
   * If a custom order is saved, it returns the fields in that exact order.
   */
  const getSectionFields = useCallback((sectionKeyOrLabel) => {
    if (!savedLayout || !Array.isArray(savedLayout)) return null;
    const targetKey = String(sectionKeyOrLabel || '').toLowerCase();
    const sec = savedLayout.find(s =>
      matchesFieldname(s.key, targetKey) ||
      (s.label && s.label.toLowerCase() === targetKey)
    );
    if (sec && Array.isArray(sec.fields)) {
      return sec.fields;
    }
    return null;
  }, [savedLayout]);

  /**
   * Helper to get CSS order property for standard form fields so that
   * CSS flex/grid layout respects the drag-and-drop order saved by the user!
   */
  const getFieldOrder = useCallback((fieldname, defaultOrder = 0) => {
    if (!savedLayout || !Array.isArray(savedLayout)) return defaultOrder;
    for (const sec of savedLayout) {
      if (Array.isArray(sec.fields)) {
        const idx = sec.fields.findIndex(f => matchesFieldname(f.fieldname, fieldname));
        if (idx !== -1) return idx + 1;
      }
    }
    return defaultOrder;
  }, [savedLayout]);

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

  /**
   * Return any custom sections created by the user (is_custom === true or key not standard)
   * that are not marked as hidden.
   */
  const getCustomSections = useCallback(() => {
    if (!savedLayout || !Array.isArray(savedLayout)) return [];
    const KNOWN_SYSTEM_SECTIONS = [
      "main", "contact", "organization", "address", "qualification", "additional",
      "address_contacts", "contact_info", "additional_info", "details", "main_info",
      "opp_details", "deal_info", "org_info", "items_locations", "items_section",
      "customer_details", "shipping", "terms", "more_info", "currency_exchange", "taxes", "totals"
    ];
    return savedLayout.filter(s => {
      if (!s || s.hidden) return false;
      if (s.is_custom === true) return true;
      const sKey = String(s.key || '').toLowerCase().replace(/[^a-z0-9_]/g, '');
      return !KNOWN_SYSTEM_SECTIONS.includes(sKey);
    });
  }, [savedLayout]);

  /**
   * Return any custom sections that immediately follow a given section key in savedLayout.
   * If secKey is '__start__', returns custom sections positioned before the first standard section.
   */
  const getCustomSectionsAfter = useCallback((secKey) => {
    if (!savedLayout || !Array.isArray(savedLayout)) return [];
    const KNOWN_SYSTEM_SECTIONS = [
      "main", "contact", "organization", "address", "qualification", "additional",
      "address_contacts", "contact_info", "additional_info", "details", "main_info",
      "opp_details", "deal_info", "org_info", "items_locations", "items_section",
      "customer_details", "shipping", "terms", "more_info", "currency_exchange", "taxes", "totals"
    ];

    const isCustomSec = (s) => {
      if (!s || s.hidden) return false;
      if (s.is_custom === true) return true;
      const sKey = String(s.key || '').toLowerCase().replace(/[^a-z0-9_]/g, '');
      return !KNOWN_SYSTEM_SECTIONS.includes(sKey);
    };

    if (secKey === '__start__') {
      const startCustoms = [];
      for (let i = 0; i < savedLayout.length; i++) {
        const s = savedLayout[i];
        if (isCustomSec(s)) {
          startCustoms.push({ ...s, layoutIndex: i, layoutOrder: i + 1 });
        } else {
          break;
        }
      }
      return startCustoms;
    }
    const rawTarget = String(secKey || '');
    const targetNorm = rawTarget.toLowerCase().replace(/[^a-z0-9]/g, '');
    const secIdx = savedLayout.findIndex(s => {
      const sKeyNorm = String(s.key || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      const sLabelNorm = String(s.label || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      return sKeyNorm === targetNorm || sLabelNorm === targetNorm || matchesFieldname(s.key, rawTarget);
    });

    if (secIdx === -1) return [];

    const followingCustoms = [];
    for (let i = secIdx + 1; i < savedLayout.length; i++) {
      const s = savedLayout[i];
      if (isCustomSec(s)) {
        followingCustoms.push({ ...s, layoutIndex: i, layoutOrder: i + 1 });
      } else {
        break;
      }
    }
    return followingCustoms;
  }, [savedLayout, isSubmitted]);

  /**
   * Universal Multi-Column & Custom Column Grid Helper
   * Distributes standard and custom fields into dynamic column buckets (1, 2, 3 or more columns)
   * exactly matching the Customize Form column layout (col_0, col_1, col_2).
   */
  const getSectionGridProps = useCallback((sectionKeyOrLabel, standardFields = []) => {
    const secProps = getSectionProperty(sectionKeyOrLabel, { columns: 2 });
    const numCols = secProps.columns || 2;
    const customFieldsForSec = getSectionCustomFields(sectionKeyOrLabel).filter(f => !f.hidden);

    const rawTarget = String(sectionKeyOrLabel || '');
    const targetNorm = rawTarget.toLowerCase().replace(/[^a-z0-9]/g, '');

    // Look up the specific section in savedLayout if present
    let savedSec = null;
    if (savedLayout && Array.isArray(savedLayout)) {
      savedSec = savedLayout.find(s => {
        const sKeyNorm = String(s.key || '').toLowerCase().replace(/[^a-z0-9]/g, '');
        const sLabelNorm = String(s.label || '').toLowerCase().replace(/[^a-z0-9]/g, '');
        return sKeyNorm === targetNorm || sLabelNorm === targetNorm || matchesFieldname(s.key, rawTarget);
      });
    }

    // Build standard fields map for fast lookup
    const stdMap = new Map();
    standardFields.forEach((std) => {
      const fn = std.fieldname || std.key;
      stdMap.set(toSnake(fn), std);
      stdMap.set(fn, std);
    });

    // Build custom fields map
    const customMap = new Map();
    customFieldsForSec.forEach((cf) => {
      customMap.set(toSnake(cf.fieldname), cf);
      customMap.set(cf.fieldname, cf);
    });

    const allItems = [];
    const addedKeys = new Set();

    if (savedSec && Array.isArray(savedSec.fields)) {
      // 1. If savedSec exists, iterate in the exact order saved in the Customize Form modal!
      savedSec.fields.forEach((layoutField, layoutIdx) => {
        const fn = layoutField.fieldname;
        const snk = toSnake(fn);
        if (layoutField.hidden) return;

        const std = stdMap.get(snk) || stdMap.get(fn);
        if (std) {
          const fProp = getFieldProperty(fn, { hidden: false });
          allItems.push({
            ...std,
            fieldname: fn,
            order: layoutIdx + 1,
            custom_column: layoutField.custom_column,
            is_custom: false,
            hidden: Boolean(layoutField.hidden || fProp.hidden)
          });
          addedKeys.add(snk);
          addedKeys.add(fn);
        } else {
          // Custom field
          const cf = customMap.get(snk) || customMap.get(fn) || layoutField;
          allItems.push({
            key: fn,
            fieldname: fn,
            label: layoutField.label || cf.label,
            order: layoutIdx + 1,
            custom_column: layoutField.custom_column,
            is_custom: true,
            field: cf,
            hidden: Boolean(layoutField.hidden)
          });
          addedKeys.add(snk);
          addedKeys.add(fn);
        }
      });
    }

    // 2. Append any standard fields not yet present in layout (e.g. newly added system fields)
    standardFields.forEach((std, stdIdx) => {
      const fn = std.fieldname || std.key;
      const snk = toSnake(fn);
      if (!addedKeys.has(snk) && !addedKeys.has(fn)) {
        const fProp = getFieldProperty(fn, { hidden: false });
        allItems.push({
          ...std,
          fieldname: fn,
          order: 100 + stdIdx,
          custom_column: null,
          is_custom: false,
          hidden: Boolean(fProp.hidden)
        });
        addedKeys.add(snk);
        addedKeys.add(fn);
      }
    });

    // 3. Append any custom fields not yet in savedLayout
    customFieldsForSec.forEach((cf, cfIdx) => {
      const snk = toSnake(cf.fieldname);
      if (!addedKeys.has(snk) && !addedKeys.has(cf.fieldname)) {
        allItems.push({
          key: cf.fieldname,
          fieldname: cf.fieldname,
          label: cf.label,
          order: 200 + cfIdx,
          custom_column: cf.custom_column,
          is_custom: true,
          field: cf,
          hidden: false
        });
        addedKeys.add(snk);
        addedKeys.add(cf.fieldname);
      }
    });

    // Distribute into column buckets preserving original design slots
    const columnBuckets = Array.from({ length: numCols }, () => []);
    allItems.forEach((item, flatIdx) => {
      let cIdx = -1;
      if (item.custom_column && item.custom_column.startsWith("col_")) {
        cIdx = parseInt(item.custom_column.replace("col_", ""), 10);
      }
      if (isNaN(cIdx) || cIdx < 0 || cIdx >= numCols) {
        cIdx = flatIdx % Math.min(2, numCols);
      }
      columnBuckets[cIdx].push(item);
    });

    return {
      numCols,
      columnBuckets,
      allItems,
      secProps
    };
  }, [savedLayout, isSubmitted, getSectionProperty, getFieldProperty, getFieldOrder, getSectionCustomFields]);

  /**
   * Universal Dynamic Stepper Builder:
   * Merges default system steps with user-created custom sections in the exact order
   * saved in Customize Form, assigning sequential numbers '01', '02', etc.
   */
  const getDynamicStepConfig = useCallback((defaultSteps = [], options = {}) => {
    const { includeReview = true, reviewId = "review_save", reviewTitle = "Review & Save" } = options;
    const customSecs = getCustomSections();

    if (!customSecs || customSecs.length === 0) {
      return defaultSteps;
    }

    // Separate review step if present
    const mainSteps = defaultSteps.filter(s => s.id !== reviewId);
    const reviewStep = defaultSteps.find(s => s.id === reviewId);

    // Build unified step list
    const combined = [];
    const addedKeys = new Set();

    // If savedLayout is present, walk savedLayout order
    if (savedLayout && Array.isArray(savedLayout)) {
      savedLayout.forEach((sec) => {
        if (!sec || sec.hidden) return;
        const matchingDef = mainSteps.find(s => matchesFieldname(s.id, sec.key) || matchesFieldname(s.id, sec.label));
        if (matchingDef) {
          combined.push(matchingDef);
          addedKeys.add(matchingDef.id);
        } else if (sec.is_custom || !mainSteps.some(s => matchesFieldname(s.id, sec.key))) {
          combined.push({
            id: sec.key,
            title: sec.label || 'Custom Section',
            desc: sec.desc || 'Custom fields',
            is_custom: true,
            section: sec
          });
          addedKeys.add(sec.key);
        }
      });
    }

    // Append any default steps that weren't in savedLayout
    mainSteps.forEach(s => {
      if (!addedKeys.has(s.id)) {
        combined.push(s);
        addedKeys.add(s.id);
      }
    });

    // Re-index sequential numbers ('01', '02', '03')
    const finalSteps = combined.map((s, idx) => ({
      ...s,
      num: String(idx + 1).padStart(2, "0")
    }));

    // Re-attach review step at the end if desired
    if (includeReview) {
      finalSteps.push({
        ...(reviewStep || {}),
        id: reviewId,
        num: String(finalSteps.length + 1).padStart(2, "0"),
        title: reviewStep?.title || reviewTitle,
        desc: reviewStep?.desc || "Verify summary"
      });
    }

    return finalSteps;
  }, [savedLayout, getCustomSections]);

  return {
    savedLayout,
    customFields,
    loading,
    refresh,
    getFieldProperty,
    setFieldProperty,
    isSectionHidden,
    getSectionProperty,
    getSectionCustomFields,
    getSectionFields,
    getFieldOrder,
    validateForm,
    getCustomSections,
    getCustomSectionsAfter,
    getSectionNumber,
    getSectionGridProps,
    getDynamicStepConfig
  };
}

export { resolveDocumentLayout, mergeMetadata } from '../utils/metaEngine';

