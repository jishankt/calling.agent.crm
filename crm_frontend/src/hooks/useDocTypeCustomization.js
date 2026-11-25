
import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../config';
import { matchesFieldname, toSnake, isMatchingSection } from '../utils/metaEngine';
import { getActiveFieldOverrides } from '../clientScriptEngine/globalFrm';
import { useDocTypePermissions } from './usePermissions';




/**

 * Universal Global DocType Customisation Hook.

 * Works for EVERY DocType (Customer, Item, Lead, Opportunity, Quotation, Sales Order, Sales Invoice, etc.)

 *

 * Responsibilities:

 * - Fetches resolved customisation metadata from central resolver (/api/customisation/resolve/{doctype})

 * - Exposes resolved fields, sections, custom fields, layouts, and property overrides

 * - Manages custom field values with getFieldValue / setFieldValue

 * - Prepares custom field payloads for submission

 * - Provides field-level helper methods (getFieldProps, isFieldHidden, isFieldRequired, isFieldReadOnly)

 * - Provides backward-compatible layout helpers (getSectionCustomFields, validateForm, etc.)

 */

const docTypeMetadataCache = new Map();
const docTypeInFlightPromises = new Map();

export function invalidateDocTypeCustomizationCache(doctype = null) {
  if (doctype) {
    const key = String(doctype).toLowerCase().replace(/[\s_]+/g, '');
    docTypeMetadataCache.delete(key);
  } else {
    docTypeMetadataCache.clear();
  }
}

export function useDocTypeCustomization(doctype, options = {}) {

  const docLayoutSnapshot = options?.layout || options?.custom_fields?._form_layout || options?.customFields?._form_layout;

  const hasSnapshot = Array.isArray(docLayoutSnapshot) && docLayoutSnapshot.length > 0;



  const SUBMITTABLE_DOCTYPES = useMemo(() => new Set([

    'quotation', 'salesorder', 'salesinvoice', 'deliverynote',

    'purchaseorder', 'purchaseinvoice', 'purchasereceipt',

    'salesreturn', 'stockentry', 'journalentry'

  ]), []);



  const cleanDt = String(doctype || '').toLowerCase().replace(/[\s_]+/g, '');

  const {
    canRead,
    canWrite,
    canCreate,
    canDelete,
    canSubmit,
    canCancel,
    canAmend,
    isAdmin,
    loaded: permissionsLoaded,
    loading: permissionsLoading,
    hasPermission,
    refreshPermissions
  } = useDocTypePermissions(doctype);

  const isExplicitlyNotNew = (
    options?.isNew === false ||
    options?.isEdit === true ||
    options?.isEditing === true ||
    options?.mode === 'edit' ||
    Boolean(options?.entityId)
  );
  const pathname = (typeof window !== 'undefined' && window.location?.pathname) ? window.location.pathname.toLowerCase() : '';
  const pathSegments = pathname.split('/').filter(Boolean);
  const isCreationRoute = (
    pathname.endsWith('/new') ||
    pathname.includes('/new/') ||
    pathname.includes('/create-') ||
    pathname.includes('/create') ||
    pathSegments.length <= 1
  );
  const isNewRecord = !isExplicitlyNotNew && Boolean(
    options?.isNew === true ||
    options?.mode === 'create' ||
    options?.isCreate === true ||
    isCreationRoute
  );
  const isChildTable = Boolean(
    options?.isChildTable ||
    options?.isChild ||
    (
      (
        cleanDt.endsWith('item') ||
        cleanDt.endsWith('items') ||
        cleanDt.endsWith('tax') ||
        cleanDt.endsWith('taxes') ||
        cleanDt.endsWith('taxesandcharges') ||
        cleanDt.endsWith('schedule') ||
        cleanDt.endsWith('team') ||
        cleanDt.endsWith('detail') ||
        cleanDt.includes('child') ||
        cleanDt.includes('table')
      ) &&
      cleanDt !== 'item' &&
      cleanDt !== 'itemmaster' &&
      cleanDt !== 'itemattribute' &&
      cleanDt !== 'itemgroup' &&
      cleanDt !== 'taxcategory' &&
      cleanDt !== 'salestaxestemplate' &&
      cleanDt !== 'purchasetaxestemplate'
    )
  );

  const isWriteDenied = permissionsLoaded && !isAdmin && !isChildTable && (
    isNewRecord ? !canCreate : !canWrite
  );

  const isSubmitted = Boolean(
    options?.isSubmitted === true ||
    options?.readOnly === true ||
    isWriteDenied ||
    (options?.docstatus === 1 || options?.docstatus === '1' || String(options?.docstatus).toLowerCase() === 'submitted') ||
    (SUBMITTABLE_DOCTYPES.has(cleanDt) && (
      String(options?.status).toLowerCase() === 'submitted' ||
      String(options?.status).toLowerCase() === 'ordered'
    ))
  );



  const [loading, setLoading] = useState(true);

  const [error, setError] = useState(null);

  const [metadata, setMetadata] = useState(null);

  const [savedLayout, setSavedLayout] = useState(null);

  const [customFieldValues, setCustomFieldValues] = useState(options?.initialCustomValues || options?.custom_fields || {});

  // Optional external standard field and section registry for cross-section rendering
  const registeredStandardFields = options?.standardFields || options?.registeredFields || null;
  const dynamicStandardFieldsRef = useRef(registeredStandardFields || []);
  const dynamicRegisteredSectionsRef = useRef([]);

  const registerStandardSections = useCallback((secs) => {
    if (!secs) return;
    const arr = Array.isArray(secs) ? secs : [secs];
    const existing = dynamicRegisteredSectionsRef.current || [];
    const seen = new Set(existing.map(s => String(s?.key || s?.id || '').toLowerCase().replace(/[^a-z0-9]/g, '')));
    let updated = false;
    arr.forEach(s => {
      if (!s) return;
      const key = s.key || s.id;
      if (key) {
        const norm = String(key).toLowerCase().replace(/[^a-z0-9]/g, '');
        if (!seen.has(norm)) {
          seen.add(norm);
          existing.push(s);
          updated = true;
        }
      }
    });
    if (updated) {
      dynamicRegisteredSectionsRef.current = [...existing];
    }
  }, []);

  const registerStandardFields = useCallback((fields) => {
    if (!fields) return;
    const arr = Array.isArray(fields) ? fields : [fields];
    const existing = dynamicStandardFieldsRef.current || [];
    const seen = new Set(existing.map(f => String(f?.fieldname || f?.key || '').toLowerCase().replace(/[^a-z0-9]/g, '')));
    let updated = false;
    arr.forEach(f => {
      if (!f) return;
      const fn = f.fieldname || f.key;
      if (fn) {
        const norm = String(fn).toLowerCase().replace(/[^a-z0-9]/g, '');
        if (!seen.has(norm)) {
          seen.add(norm);
          existing.push(f);
          updated = true;
        } else {
          const idx = existing.findIndex(e => String(e?.fieldname || e?.key || '').toLowerCase().replace(/[^a-z0-9]/g, '') === norm);
          if (idx !== -1) {
            existing[idx] = { ...existing[idx], ...f };
            if (f.render) {
              existing[idx].render = f.render;
            }
            updated = true;
          }
        }
      }
    });
    if (updated) {
      dynamicStandardFieldsRef.current = [...existing];
    }
  }, []);

  /**
   * Discovers the complete layout directly from registered standard fields & sections.
   * This is 100% immune to inactive tabs, collapsed DOM elements, and CSS display:none!
   */
  const getDiscoveredLayout = useCallback(() => {
    const regSecs = dynamicRegisteredSectionsRef.current || [];
    const regFields = dynamicStandardFieldsRef.current || [];

    // Group fields by their declared section
    const secMap = new Map();

    regSecs.forEach((sec, idx) => {
      const key = sec.key || sec.id;
      if (!key) return;
      secMap.set(String(key).toLowerCase(), {
        _uid: `sec_${key}_${idx}`,
        key: key,
        label: sec.label || sec.title || key,
        columns: sec.columns || 2,
        hidden: Boolean(sec.hidden),
        read_only: Boolean(sec.read_only),
        fields: []
      });
    });

    regFields.forEach((f, fIdx) => {
      const secKey = f.section || f.defaultSection || 'main';
      const secKeyLower = String(secKey).toLowerCase();
      if (!secMap.has(secKeyLower)) {
        secMap.set(secKeyLower, {
          _uid: `sec_${secKey}_${secMap.size}`,
          key: secKey,
          label: secKey.charAt(0).toUpperCase() + secKey.slice(1).replace(/_/g, ' '),
          columns: 2,
          hidden: false,
          read_only: false,
          fields: []
        });
      }
      const targetSec = secMap.get(secKeyLower);
      targetSec.fields.push({
        fieldname: f.fieldname || f.key,
        label: f.label || f.fieldname || f.key,
        fieldtype: f.fieldtype || 'Data',
        options: f.options || '',
        required: Boolean(f.required || f.reqd),
        read_only: Boolean(f.read_only || f.readOnly),
        is_custom: Boolean(f.is_custom),
        custom_column: f.custom_column || null
      });
    });

    return Array.from(secMap.values());
  }, []);

  const [fieldOverrides, setFieldOverrides] = useState(() => (doctype ? getActiveFieldOverrides(doctype) : {}));

  useEffect(() => {
    setFieldOverrides(doctype ? getActiveFieldOverrides(doctype) : {});
    const handleFieldOverride = (e) => {
      const { doctype: targetDt, fieldname, property, value } = e.detail || {};
      if (!targetDt || targetDt.trim().toLowerCase() === String(doctype || '').trim().toLowerCase()) {
        if (fieldname && property) {
          const fnLower = String(fieldname).trim().toLowerCase();
          setFieldOverrides(prev => ({
            ...prev,
            [fnLower]: {
              ...(prev[fnLower] || {}),
              [property]: value
            }
          }));
        }
      }
    };
    window.addEventListener('crm:field_override', handleFieldOverride);
    return () => window.removeEventListener('crm:field_override', handleFieldOverride);
  }, [doctype]);

  const setFieldProperty = useCallback((fieldname, property, value) => {
    if (!fieldname || !property) return;
    const fnLower = String(fieldname).trim().toLowerCase();
    setFieldOverrides(prev => ({
      ...prev,
      [fnLower]: {
        ...(prev[fnLower] || {}),
        [property]: value
      }
    }));
  }, []);



  const token = typeof window !== 'undefined'

    ? localStorage.getItem('access_token') || localStorage.getItem('token')

    : null;



  // Central Metadata Fetcher
  const fetchMetadata = useCallback(async () => {
    if (!doctype) {
      setLoading(false);
      return;
    }

    const cacheKey = cleanDt;
    if (docTypeMetadataCache.has(cacheKey)) {
      const cached = docTypeMetadataCache.get(cacheKey);
      setMetadata(cached);
      if (cached.has_saved_layout && (cached.layout?.length > 0 || cached.sections?.length > 0)) {
        setLayoutRestored(false);
        setSavedLayout(cached.layout || cached.sections);
      } else {
        setSavedLayout(null);
      }
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const authToken = typeof window !== 'undefined'
        ? localStorage.getItem('access_token') || localStorage.getItem('token')
        : token;

      const endpoint = `${API_BASE_URL}/customisation/resolve/${encodeURIComponent(doctype)}`;
      
      let fetchPromise;
      if (docTypeInFlightPromises.has(cacheKey)) {
        fetchPromise = docTypeInFlightPromises.get(cacheKey);
      } else {
        fetchPromise = axios.get(endpoint, {
          headers: authToken ? { Authorization: `Bearer ${authToken}` } : {}
        }).then(res => res.data || {}).finally(() => {
          docTypeInFlightPromises.delete(cacheKey);
        });
        docTypeInFlightPromises.set(cacheKey, fetchPromise);
      }

      const data = await fetchPromise;
      docTypeMetadataCache.set(cacheKey, data);
      setMetadata(data);

      if (data.has_saved_layout && (data.layout?.length > 0 || data.sections?.length > 0)) {
        setLayoutRestored(false);
        setSavedLayout(data.layout || data.sections);
      } else {
        setSavedLayout(null);
      }
    } catch (err) {
      console.warn(`[useDocTypeCustomization] Could not fetch resolver for ${doctype}:`, err);
      setError(err?.response?.data?.detail || err.message || 'Failed to resolve DocType customisation');

      

      // Fallback: If resolver fails, initialize empty metadata without fabricating layout

      setMetadata({

        doctype,

        fields: [],

        custom_fields: [],

        sections: [],

        property_overrides: {},

        layout: null,

        has_saved_layout: false,

        capabilities: {

          supports_custom_fields_persistence: false,

          has_custom_fields_column: false

        }

      });

    } finally {

      setLoading(false);

    }

  }, [doctype, token, hasSnapshot]);



  const [layoutRestored, setLayoutRestored] = useState(false);

  useEffect(() => {

    fetchMetadata();



    const handleLayoutUpdate = (e) => {
      const targetDt = e.detail?.doctype;
      const cleanTarget = String(targetDt || '').toLowerCase().replace(/[\s_]+/g, '');
      const cleanCurrent = String(doctype || '').toLowerCase().replace(/[\s_]+/g, '');
      if (!targetDt || !cleanTarget || cleanTarget === cleanCurrent) {
        if (e.detail?.restored) {
          setLayoutRestored(true);
          setSavedLayout(null);
          lastSectionOrderCache.current.clear();
        } else {
          setLayoutRestored(false);
          if (Array.isArray(e.detail?.sections) && e.detail.sections.length > 0) {
            setSavedLayout(e.detail.sections);
          }
        }
        fetchMetadata();
      }
    };



    window.addEventListener('crm:layout_updated', handleLayoutUpdate);

    return () => window.removeEventListener('crm:layout_updated', handleLayoutUpdate);

  }, [fetchMetadata, doctype]);



  // Central Global DocType Customization is the authoritative layout for ALL records of this DocType.
  // Historical record snapshots (_form_layout inside custom_fields) must NEVER override the global DocType customization.



  // Sync initial custom field values if passed via options

  useEffect(() => {

    const incoming = options?.custom_fields || options?.initialCustomValues;

    if (incoming && typeof incoming === 'object' && Object.keys(incoming).length > 0) {

      setCustomFieldValues(prev => ({ ...incoming, ...prev }));

    }

  }, [options?.custom_fields, options?.initialCustomValues]);



  // Resolved entities

  const fields = useMemo(() => metadata?.fields || [], [metadata]);

  const customFields = useMemo(() => metadata?.custom_fields || [], [metadata]);

  const rawSections = useMemo(() => savedLayout || metadata?.sections || [], [savedLayout, metadata]);

  const sections = useMemo(() => {

    if (!rawSections || !Array.isArray(rawSections)) return [];

    const deduped = [];

    rawSections.forEach(sec => {

      if (!sec) return;

      const isSecCustom = Boolean(sec.is_custom || String(sec.key || '').startsWith('custom_') || String(sec.key || '').startsWith('sec_custom'));

      const existing = deduped.find(ex => {

        const isExCustom = Boolean(ex.is_custom || String(ex.key || '').startsWith('custom_') || String(ex.key || '').startsWith('sec_custom'));

        if (isSecCustom || isExCustom) {

          return String(ex.key || '').toLowerCase() === String(sec.key || '').toLowerCase();

        }

        return isMatchingSection(ex, sec.key) || isMatchingSection(ex, sec.label);

      });

      if (existing) {

        const exFns = new Set((existing.fields || []).map(f => String(f.fieldname || '').toLowerCase()));

        (sec.fields || []).forEach(f => {

          if (f && f.fieldname && !exFns.has(String(f.fieldname).toLowerCase())) {

            existing.fields.push(f);

            exFns.add(String(f.fieldname).toLowerCase());

          }

        });

      } else {

        deduped.push(sec);

      }

    });

    return deduped;

  }, [rawSections]);

  const hasSavedLayout = Boolean(
    !layoutRestored && (
      metadata?.has_saved_layout ||
      (Array.isArray(savedLayout) && savedLayout.length > 0)
    )
  );

  const propertyOverrides = useMemo(() => metadata?.property_overrides || {}, [metadata]);

  const capabilities = useMemo(() => metadata?.capabilities || {

    supports_custom_fields_persistence: true,

    has_custom_fields_column: true

  }, [metadata]);



  /**

   * Field Property Resolver:

   * Resolves properties with strict precedence:

   * PropertySetter > SavedLayout > BaseMetadata > DefaultValue

   */

  const getFieldProperty = useCallback((fieldname, defaultVal = {}) => {

    if (!fieldname) return defaultVal;



    const fnKey = String(fieldname).trim().toLowerCase();

    const cleanFn = fnKey.replace(/_/g, '');

    const snakeFn = toSnake(fnKey);
    const csOverride = fieldOverrides[fnKey] || fieldOverrides[snakeFn] || fieldOverrides[cleanFn] || {};



    // 1. PropertySetter override (highest priority)

    const psOverrides = {
      ...(propertyOverrides[fnKey] || propertyOverrides[cleanFn] || {}),
      ...csOverride
    };



    // 2. Saved layout definition

    let layoutField = null;

    let parentSection = null;

    if (sections && Array.isArray(sections)) {

      for (const sec of sections) {

        if (Array.isArray(sec.fields)) {

          const found = sec.fields.find(f => matchesFieldname(f.fieldname, fieldname));

          if (found) {

            layoutField = found;

            parentSection = sec;

            break;

          }

        }

      }

    }



    if (!parentSection && defaultVal.section && sections && Array.isArray(sections)) {

      const targetSecNorm = String(defaultVal.section).toLowerCase().replace(/[^a-z0-9]/g, '');

      parentSection = sections.find(s => {

        const sKeyNorm = String(s.key || '').toLowerCase().replace(/[^a-z0-9]/g, '');

        const sLabelNorm = String(s.label || '').toLowerCase().replace(/[^a-z0-9]/g, '');

        return sKeyNorm === targetSecNorm || sLabelNorm === targetSecNorm;

      });

    }



    // 3. Base field metadata

    const baseField = fields.find(f => matchesFieldname(f.fieldname, fieldname));



    const hidden = psOverrides.hidden !== undefined

      ? Boolean(psOverrides.hidden === true || psOverrides.hidden === '1' || psOverrides.hidden === 1 || String(psOverrides.hidden).toLowerCase() === 'true')

      : (layoutField?.hidden !== undefined ? Boolean(layoutField.hidden) : (baseField?.hidden !== undefined ? Boolean(baseField.hidden) : Boolean(defaultVal.hidden)));



    const hasExplicitLayout = Boolean(metadata?.has_saved_layout);
    const required = psOverrides.required !== undefined
      ? Boolean(psOverrides.required === true || psOverrides.required === '1' || psOverrides.required === 1 || String(psOverrides.required).toLowerCase() === 'true')
      : (hasExplicitLayout && layoutField?.required !== undefined
          ? Boolean(layoutField.required)
          : (defaultVal.required !== undefined
              ? Boolean(defaultVal.required)
              : (layoutField?.required !== undefined
                  ? Boolean(layoutField.required)
                  : (baseField?.required !== undefined ? Boolean(baseField.required) : false))));



    const isSectionRo = Boolean(parentSection?.read_only || defaultVal?.sectionReadOnly);

    const hasPsRo = psOverrides.read_only !== undefined;

    const isPsRo = hasPsRo

      ? Boolean(psOverrides.read_only === true || psOverrides.read_only === '1' || psOverrides.read_only === 1 || String(psOverrides.read_only).toLowerCase() === 'true')

      : false;



    const read_only = isSubmitted || isSectionRo
      ? true
      : (hasPsRo
        ? isPsRo
        : (layoutField?.read_only !== undefined 
            ? Boolean(layoutField.read_only) 
            : (defaultVal.read_only !== undefined 
                ? Boolean(defaultVal.read_only) 
                : (baseField?.read_only !== undefined ? Boolean(baseField.read_only) : false))));



    const label = psOverrides.label ||
      (layoutField?.is_label_customized && layoutField?.label ? layoutField.label : null) ||
      defaultVal.label ||
      (typeof defaultVal === 'string' ? defaultVal : null) ||
      (baseField?.is_custom ? baseField.label : null) ||
      (layoutField?.is_custom ? layoutField.label : null) ||
      null;

    const custom_column = psOverrides.custom_column || layoutField?.custom_column || defaultVal.custom_column || baseField?.custom_column;

    const placeholder = psOverrides.placeholder || layoutField?.placeholder || defaultVal.placeholder || baseField?.placeholder;

    const default_value = psOverrides.default_value !== undefined

      ? psOverrides.default_value

      : (layoutField?.default_value !== undefined ? layoutField.default_value : (baseField?.default_value !== undefined ? baseField.default_value : defaultVal.default_value));

    const fieldtype = layoutField?.fieldtype || baseField?.fieldtype || defaultVal.fieldtype || 'Data';

    const optionsProp = psOverrides.options || layoutField?.options || baseField?.options || defaultVal.options;



    return {

      hidden,

      required,

      read_only,

      label,

      custom_column,

      placeholder,

      default_value,

      fieldtype,

      options: optionsProp,

      is_custom: Boolean(baseField?.is_custom || layoutField?.is_custom)

    };

  }, [fields, sections, propertyOverrides, fieldOverrides, isSubmitted]);



  /**

   * Helper returning complete standard input props for any field

   */

  const getFieldProps = useCallback((fieldname, defaultProps = {}) => {

    const prop = getFieldProperty(fieldname, defaultProps);

    return {

      id: fieldname,

      name: fieldname,

      label: prop.label,

      hidden: prop.hidden,

      required: prop.required,

      readOnly: prop.read_only,

      read_only: prop.read_only,

      disabled: prop.read_only,

      placeholder: prop.placeholder,

      defaultValue: prop.default_value,

      options: prop.options,

      fieldtype: prop.fieldtype,

      type: prop.fieldtype === 'Check' || prop.fieldtype === 'Checkbox' ? 'checkbox' : (prop.fieldtype === 'Date' ? 'date' : 'text'),

      isCustom: prop.is_custom,

      is_custom: prop.is_custom,

      customColumn: prop.custom_column,

      custom_column: prop.custom_column

    };

  }, [getFieldProperty]);



  const isFieldHidden = useCallback((fieldname) => {

    return Boolean(getFieldProperty(fieldname).hidden);

  }, [getFieldProperty]);



  const isFieldRequired = useCallback((fieldname) => {

    return Boolean(getFieldProperty(fieldname).required);

  }, [getFieldProperty]);



  const isFieldReadOnly = useCallback((fieldname) => {

    return Boolean(getFieldProperty(fieldname).read_only);

  }, [getFieldProperty]);



  const getFieldLabel = useCallback((fieldname, defaultLabel = '') => {

    const prop = getFieldProperty(fieldname, { label: defaultLabel });

    return prop?.label || defaultLabel || '';

  }, [getFieldProperty]);



  // Custom Field Values Management

  const getFieldValue = useCallback((fieldname) => {

    if (!fieldname) return '';

    const snk = toSnake(fieldname);

    if (customFieldValues[fieldname] !== undefined) return customFieldValues[fieldname];

    if (customFieldValues[snk] !== undefined) return customFieldValues[snk];

    const defProp = getFieldProperty(fieldname);

    return defProp.default_value !== undefined && defProp.default_value !== null ? defProp.default_value : '';

  }, [customFieldValues, getFieldProperty]);



  const setFieldValue = useCallback((fieldname, value) => {

    if (!fieldname) return;

    setCustomFieldValues(prev => ({

      ...prev,

      [fieldname]: value

    }));

  }, []);



  /**

   * Prepares sanitized custom fields dictionary ready for API submission

   */

  const prepareCustomFieldsForSave = useCallback((existing = {}) => {

    const payload = { ...(existing || {}) };

    const addedKeys = new Set();



    (customFields || []).forEach(cf => {

      const fn = cf.fieldname;

      const val = getFieldValue(fn);

      if (val !== undefined && val !== null) {

        payload[fn] = val;

        addedKeys.add(fn);

      }

    });



    // Also include any user-provided custom field values not explicitly declared in custom_fields

    Object.keys(customFieldValues || {}).forEach(k => {

      if (!addedKeys.has(k) && !k.startsWith('_')) {

        payload[k] = customFieldValues[k];

      }

    });



    return {

      custom_fields: payload,

      supports_persistence: capabilities.supports_custom_fields_persistence,

      warning: capabilities.supports_custom_fields_persistence ? null : `DocType '${doctype}' does not currently have a custom_fields column in the database.`

    };

  }, [customFields, customFieldValues, getFieldValue, capabilities, doctype]);



  // Backward compatibility helpers

  const getSectionProperty = useCallback((sectionKeyOrLabel, defaultVal = {}) => {

    if (!sections || !Array.isArray(sections)) return defaultVal;

    const rawTarget = String(sectionKeyOrLabel || '');

    const targetNorm = rawTarget.toLowerCase().replace(/[^a-z0-9]/g, '');

    // Exact key or label match first so 'main' never fuzzy matches 'main_2'
    let sec = sections.find(s => {
      const sKeyNorm = String(s.key || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      const sLabelNorm = String(s.label || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      return sKeyNorm === targetNorm || sLabelNorm === targetNorm;
    });

    if (!sec) {
      sec = sections.find(s => matchesFieldname(s.key, rawTarget) || isMatchingSection(s, rawTarget));
    }

    if (!sec) return defaultVal;

    return {

      hidden: sec.hidden !== undefined ? sec.hidden : defaultVal.hidden,

      read_only: isSubmitted ? true : (sec.read_only !== undefined ? sec.read_only : defaultVal.read_only),

      mandatory: sec.mandatory !== undefined ? sec.mandatory : defaultVal.mandatory,

      columns: sec.columns !== undefined ? sec.columns : defaultVal.columns,

      emptyCols: sec.emptyCols !== undefined ? sec.emptyCols : defaultVal.emptyCols,

      label: sec.label || defaultVal.label

    };

  }, [sections, isSubmitted]);



  const isSectionReadOnly = useCallback((sectionKeyOrLabel) => {

    return Boolean(getSectionProperty(sectionKeyOrLabel).read_only);

  }, [getSectionProperty]);



  const isSectionHidden = useCallback((sectionKeyOrLabel) => {

    return Boolean(getSectionProperty(sectionKeyOrLabel).hidden);

  }, [getSectionProperty]);



  const getSectionLabel = useCallback((sectionKeyOrLabel, fallback = '') => {

    const prop = getSectionProperty(sectionKeyOrLabel);

    return prop?.label || fallback || sectionKeyOrLabel;

  }, [getSectionProperty]);



  const getSectionCustomFields = useCallback((sectionKeyOrLabel) => {

    const list = [];

    const added = new Set();

    const rawTarget = String(sectionKeyOrLabel || '').trim();

    const targetNorm = rawTarget.toLowerCase().replace(/[^a-z0-9]/g, '');



    let isSecRo = false;

    let matchedSec = null;

    if (sections && Array.isArray(sections)) {

      // Match exact key or label first to avoid card vs tab collisions
      matchedSec = sections.find(s => {
        const sKeyNorm = String(s.key || '').toLowerCase().replace(/[^a-z0-9]/g, '');
        const sLabelNorm = String(s.label || '').toLowerCase().replace(/[^a-z0-9]/g, '');
        return sKeyNorm === targetNorm || sLabelNorm === targetNorm;
      });

      if (!matchedSec) {
        matchedSec = sections.find(s => matchesFieldname(s.key, rawTarget) || isMatchingSection(s, rawTarget));
      }

      if (matchedSec) {

        isSecRo = Boolean(matchedSec.read_only);

        if (Array.isArray(matchedSec.fields)) {

          matchedSec.fields.forEach(f => {

            if ((f.is_custom || (matchedSec.is_custom && !f.is_default)) && !added.has(toSnake(f.fieldname))) {

              list.push({ ...f, read_only: isSubmitted ? true : (isSecRo || Boolean(f.read_only)) });

              added.add(toSnake(f.fieldname));

            }

          });

        }

      }

    }



    (customFields || []).forEach(cf => {

      const snk = toSnake(cf.fieldname);

      const cfSec = String(cf.section || 'main');

      const cfSecNorm = cfSec.toLowerCase().replace(/[^a-z0-9]/g, '');

      let matchesThisSection = false;
      if (cfSecNorm === targetNorm) {
        matchesThisSection = true;
      } else if (matchedSec && (String(matchedSec.key || '').toLowerCase().replace(/[^a-z0-9]/g, '') === cfSecNorm || String(matchedSec.label || '').toLowerCase().replace(/[^a-z0-9]/g, '') === cfSecNorm)) {
        matchesThisSection = true;
      } else if (!matchedSec) {
        matchesThisSection = isMatchingSection({ key: rawTarget, label: rawTarget }, cfSec);
      }



      if (matchesThisSection && !added.has(snk)) {

        list.push({ ...cf, is_custom: true, read_only: isSubmitted ? true : (isSecRo || Boolean(cf.read_only)) });

        added.add(snk);

      }

    });



    return list;

  }, [sections, customFields, isSubmitted]);



  const getSectionFields = useCallback((sectionKeyOrLabel) => {

    if (!sections || !Array.isArray(sections)) return null;

    const targetKey = String(sectionKeyOrLabel || '').trim();
    const targetNorm = targetKey.toLowerCase().replace(/[^a-z0-9]/g, '');

    // 1. Exact key or label match first
    let sec = sections.find(s => {
      const sKeyNorm = String(s.key || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      const sLabelNorm = String(s.label || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      return sKeyNorm === targetNorm || sLabelNorm === targetNorm;
    });

    // 2. Canonical section matcher (handles sec-1 <-> organization, sec-2-addr <-> address, sec-4 <-> tax_legal, etc.)
    if (!sec) {
      sec = sections.find(s => isMatchingSection(s, sectionKeyOrLabel) || matchesFieldname(s.key, targetKey));
    }

    return sec && Array.isArray(sec.fields) ? sec.fields : null;

  }, [sections]);



  const getFieldOrder = useCallback((fieldname, defaultOrder = 0) => {

    if (!hasSavedLayout || !sections || !Array.isArray(sections)) return defaultOrder;

    for (const sec of sections) {

      if (Array.isArray(sec.fields)) {

        const idx = sec.fields.findIndex(f => matchesFieldname(f.fieldname, fieldname));

        if (idx !== -1) return idx + 1;

      }

    }

    return defaultOrder;

  }, [hasSavedLayout, sections]);



  const validateForm = useCallback((formData = {}, customValues = {}) => {

    if (!sections || !Array.isArray(sections)) return { valid: true };



    for (const sec of sections) {

      if (sec.hidden) continue;

      for (const field of (sec.fields || [])) {

        if (field.hidden) continue;

        if (field.required) {

          const fn = field.fieldname;

          const snk = toSnake(fn);

          const cml = fn.replace(/_([a-z0-9])/gi, (_, l) => l.toUpperCase());



          let val = formData[cml] !== undefined ? formData[cml] : formData[fn];

          if (val === undefined && formData[snk] !== undefined) val = formData[snk];

          if ((val === undefined || val === null || val === '') && (snk === 'status' || fn === 'status' || (field.label || '').toLowerCase() === 'status')) {
            val = formData.status || 'Draft';
          }



          // Check all keys in formData using universal matchesFieldname

          if (val === undefined || val === null || val === '') {

            for (const [k, v] of Object.entries(formData || {})) {

              if (matchesFieldname(k, fn) && v !== undefined && v !== null && v !== '') {

                val = v;

                break;

              }

            }

          }



          if (val === undefined || val === null || val === '') {

            if (customValues[fn] !== undefined) val = customValues[fn];

            else if (customValues[snk] !== undefined) val = customValues[snk];

            else if (customFieldValues[fn] !== undefined) val = customFieldValues[fn];

            else if (customFieldValues[snk] !== undefined) val = customFieldValues[snk];

          }



          // If still not found, check customValues and customFieldValues using matchesFieldname

          if (val === undefined || val === null || val === '') {

            for (const [k, v] of Object.entries(customValues || {})) {

              if (matchesFieldname(k, fn) && v !== undefined && v !== null && v !== '') {

                val = v;

                break;

              }

            }

          }

          if (val === undefined || val === null || val === '') {

            for (const [k, v] of Object.entries(customFieldValues || {})) {

              if (matchesFieldname(k, fn) && v !== undefined && v !== null && v !== '') {

                val = v;

                break;

              }

            }

          }



          if (val === undefined || val === null || String(val).trim() === '') {
            if (snk === 'status' || fn === 'status' || (field.label || '').toLowerCase() === 'status') {
              val = formData?.status || 'Draft';
              continue;
            }

            // Auto-managed / Server-generated identifiers should not block creation
            const autoGeneratedFields = new Set([
              'customer_code', 'supplier_code', 'series', 'naming_series', 'id'
            ]);
            const labelLower = (field.label || '').toLowerCase().trim();
            if (
              autoGeneratedFields.has(snk) ||
              autoGeneratedFields.has(fn) ||
              labelLower === 'customer code' ||
              labelLower === 'supplier code' ||
              labelLower === 'series' ||
              labelLower === 'naming series'
            ) {
              continue;
            }

            const errStr = `"${field.label || fn}" is required and cannot be empty.`;
            return {
              valid: false,
              isValid: false,
              error: errStr,
              message: errStr,
              errors: [errStr]
            };
          }

        }

      }

    }

    return { valid: true, isValid: true, errors: [] };

  }, [sections, customFieldValues]);

  const validateRequiredFields = useCallback((formPayload = options?.form || {}) => {
    const res = validateForm(formPayload, options?.custom_fields || customFieldValues);
    if (!res?.valid && res?.error) {
      return [res.error];
    }
    return [];
  }, [validateForm, options, customFieldValues]);



  const getFieldSection = useCallback((fieldname) => {

    if (!sections || !Array.isArray(sections)) return null;

    for (const sec of sections) {

      if (Array.isArray(sec.fields)) {

        const found = sec.fields.find(f => matchesFieldname(f.fieldname, fieldname));

        if (found) return sec;

      }

    }

    return null;

  }, [sections]);



  const getGlobalFieldOrder = useCallback((fieldname, defaultOrder = 0) => {

    if (!sections || !Array.isArray(sections)) return defaultOrder;

    let counter = 0;

    for (const sec of sections) {

      if (Array.isArray(sec.fields)) {

        for (const f of sec.fields) {

          counter++;

          if (matchesFieldname(f.fieldname, fieldname)) {

            return counter;

          }

        }

      }

    }

    return defaultOrder;

  }, [sections]);



  const KNOWN_SYSTEM_SECTIONS = useMemo(() => new Set([

    'main', 'contact', 'organization', 'address', 'qualification', 'additional',

    'address_contacts', 'contact_info', 'additional_info', 'details', 'main_info',

    'lead_details', 'leaddetails', 'lead_info', 'leadinfo',

    'organization_details', 'organizationdetails', 'org_details', 'orgdetails',

    'address_location', 'addresslocation', 'address_details', 'addressdetails',

    'contact_information', 'contactinformation', 'additional_information', 'additionalinformation',

    'opp_details', 'deal_info', 'org_info', 'items_locations', 'items_section',

    'opp_party', 'deal_financials', 'org_source', 'locations_items',

    'opportunity_party', 'opportunityparty', 'deal_financials', 'dealfinancials',

    'customer_details', 'customerdetails', 'customer_info', 'customerinfo',

    'billing_settings', 'shipping', 'terms', 'more_info', 'moreinfo',

    'currency_exchange', 'taxes', 'totals', 'item_details', 'itemdetails', 'item_info', 'iteminfo',

    'quotation_details', 'quotationdetails', 'sales_order_details', 'salesorderdetails',

    'sales_invoice_details', 'salesinvoicedetails',

    'sec-1', 'sec-2', 'sec-3', 'sec-4', 'sec-5', 'sec-6', 'sec-7', 'sec-8', 'sec-9', 'sec-10',

    'custom_fields', 'customfields', 'identity', 'financial', 'procurement', 'address_compliance', 'accounting', 'settings',

    'tax_legal', 'taxlegal', 'crm_sales', 'crmsales', 'documents_kyc', 'documentskyc', 'internal_controls', 'internalcontrols',
    'basic', 'basic_info', 'basicinfo', 'inventory', 'variants', 'purchasing', 'sales', 'pricing', 'tax', 'manufacturing', 'quality', 'accounting',
    'territory_details', 'territorydetails', 'primary_information', 'primaryinformation', 'primary_info', 'primaryinfo', 'territory_targets', 'territorytargets'
  ]), []);



  const isCustomSec = useCallback((s) => {

    if (!s) return false;

    // Sub-cards belonging to a parent section are NOT new top-level custom tabs
    if (s.parent_key) return false;

    const rawKey = String(s.key || '').toLowerCase().replace(/[^a-z0-9_-]/g, '');

    const rawLabel = String(s.label || '').toLowerCase().replace(/[^a-z0-9_-]/g, '');



    // 1. Structural system section IDs (sec-1, sec-2, custom_fields) are NEVER custom sections

    if (/^sec-[0-9]+$/.test(rawKey) || rawKey === 'custom_fields' || rawKey === 'customfields') {

      return false;

    }



    // 2. Explicit custom flag - ALWAYS custom if flagged is_custom === true

    if (s.is_custom === true) return true;



    // 3. Custom key prefix generated by Customize Form

    if (rawKey.startsWith('custom_') || rawKey.startsWith('sec_custom') || rawKey.startsWith('custom-sec')) {

      return true;

    }



    // 4. Known system sections are never custom

    if (KNOWN_SYSTEM_SECTIONS.has(rawKey) || KNOWN_SYSTEM_SECTIONS.has(rawLabel)) {

      return false;

    }



    // 5. Standard system sections default to false

    return false;

  }, [KNOWN_SYSTEM_SECTIONS]);



  const getCustomSections = useCallback(() => {

    if (!sections || !Array.isArray(sections)) return [];

    return sections.filter(s => isCustomSec(s)).map((s, idx) => {

      const isSecRo = Boolean(s.read_only);

      const resolvedFields = (s.fields || []).map(f => ({

        ...f,

        read_only: isSubmitted ? true : (isSecRo || Boolean(f.read_only))

      }));

      const resolvedKey = s.key || s.name || `custom_section_${idx + 1}`;
      const resolvedName = s.name || s.key || resolvedKey;
      const resolvedLabel = s.label || s.title || s.name || `Custom Section ${idx + 1}`;

      return {
        ...s,
        key: resolvedKey,
        name: resolvedName,
        label: resolvedLabel,
        title: resolvedLabel,
        fields: resolvedFields
      };

    });

  }, [sections, isCustomSec, isSubmitted]);



  const getCustomSectionsAfter = useCallback((secKey) => {

    if (!sections || !Array.isArray(sections)) return [];



    const mapSec = (s, i) => {

      const isSecRo = Boolean(s.read_only);

      const resolvedFields = (s.fields || []).map(f => ({

        ...f,

        read_only: isSubmitted ? true : (isSecRo || Boolean(f.read_only))

      }));

      return { ...s, fields: resolvedFields, layoutIndex: i, layoutOrder: i + 1 };

    };



    if (secKey === '__start__') {

      const startCustoms = [];

      for (let i = 0; i < sections.length; i++) {

        const s = sections[i];

        if (isCustomSec(s)) {

          startCustoms.push(mapSec(s, i));

        } else {

          break;

        }

      }

      return startCustoms;

    }



    const secIdx = sections.findIndex(s => matchesFieldname(s.key, secKey) || matchesFieldname(s.label, secKey));

    if (secIdx === -1) return [];



    const followingCustoms = [];

    for (let i = secIdx + 1; i < sections.length; i++) {

      const s = sections[i];

      if (isCustomSec(s)) {

        followingCustoms.push(mapSec(s, i));

      } else {

        break;

      }

    }

    return followingCustoms;

  }, [sections, isCustomSec, isSubmitted]);



  const getSectionNumber = useCallback((sectionKeyOrLabel, defaultNumber = null) => {

    if (!sections || !Array.isArray(sections)) {

      return defaultNumber !== null ? String(defaultNumber).padStart(2, '0') : null;

    }

    const rawTarget = String(sectionKeyOrLabel || '');

    const targetNorm = rawTarget.toLowerCase().replace(/[^a-z0-9]/g, '');



    const visibleSections = sections.filter(s => s && !s.hidden);

    const visibleIdx = visibleSections.findIndex(s => {

      const sKeyNorm = String(s.key || '').toLowerCase().replace(/[^a-z0-9]/g, '');

      const sLabelNorm = String(s.label || '').toLowerCase().replace(/[^a-z0-9]/g, '');

      return sKeyNorm === targetNorm || sLabelNorm === targetNorm || matchesFieldname(s.key, rawTarget) || isMatchingSection(s, rawTarget);

    });



    if (visibleIdx !== -1) {

      return String(visibleIdx + 1).padStart(2, '0');

    }

    return defaultNumber !== null ? String(defaultNumber).padStart(2, '0') : null;

  }, [sections]);



  const getSectionGridProps = useCallback((sectionKeyOrLabel, defaultCols = 2, standardFields = []) => {

    // Flexible signature: getSectionGridProps(secKey, standardFields) OR getSectionGridProps(secKey, defaultCols, standardFields)

    let actualDefaultCols = typeof defaultCols === 'number' ? defaultCols : 2;

    let actualStandardFields = Array.isArray(defaultCols)

      ? defaultCols

      : (Array.isArray(standardFields) ? standardFields : []);



    const secProps = getSectionProperty(sectionKeyOrLabel, { columns: actualDefaultCols, hidden: false, read_only: false });

    const numCols = Math.min(Math.max(secProps.columns || actualDefaultCols, 1), 4);



    const customFieldsForSec = getSectionCustomFields(sectionKeyOrLabel);

    const configuredFields = hasSavedLayout ? getSectionFields(sectionKeyOrLabel) : null;



    const allItems = [];

    const addedKeys = new Set();



    // Map provided standardFields with render functions by fieldname
    const stdFieldMap = new Map();
    actualStandardFields.forEach(std => {
      if (!std) return;
      const fn = std.fieldname || std.key;
      if (fn) {
        stdFieldMap.set(fn, std);
        stdFieldMap.set(toSnake(fn), std);
        stdFieldMap.set(fn.toLowerCase(), std);
        stdFieldMap.set(String(fn).toLowerCase().replace(/[^a-z0-9]/g, ''), std);
      }
    });

    // Automatically accumulate provided standardFields into global dynamic registry
    if (actualStandardFields && actualStandardFields.length > 0) {
      const existing = dynamicStandardFieldsRef.current || [];
      const seenFns = new Set(existing.map(s => String(s?.fieldname || s?.key || '').toLowerCase().replace(/[^a-z0-9]/g, '')));
      let updated = false;
      actualStandardFields.forEach(std => {
        if (!std) return;
        const fn = std.fieldname || std.key;
        if (fn) {
          const normKey = String(fn).toLowerCase().replace(/[^a-z0-9]/g, '');
          if (!seenFns.has(normKey)) {
            seenFns.add(normKey);
            existing.push({ ...std, originalSection: sectionKeyOrLabel });
            updated = true;
          }
        }
      });
      if (updated) {
        dynamicStandardFieldsRef.current = existing;
      }
    }

    // If configuredFields exist (from saved layout or backend sections)
    if (configuredFields && Array.isArray(configuredFields) && configuredFields.length > 0) {
      configuredFields.forEach((item, idx) => {
        if (!item || (!item.fieldname && !item.key)) return;
        const fn = item.fieldname || item.key;
        const snk = toSnake(fn);
        const normKey = String(fn).toLowerCase().replace(/[^a-z0-9]/g, '');

        if (!addedKeys.has(snk) && !addedKeys.has(fn)) {
          const fProp = getFieldProperty(fn, { hidden: item.hidden, read_only: item.read_only, label: item.label });
          if (fProp.hidden) return;

          const sourceStd = (dynamicStandardFieldsRef.current && dynamicStandardFieldsRef.current.length > 0)
            ? dynamicStandardFieldsRef.current
            : (Array.isArray(registeredStandardFields) ? registeredStandardFields : []);
          const fnLower = fn.toLowerCase();
          const globalMatch = sourceStd.find(s => {
            const k = s?.fieldname || s?.key;
            if (!k) return false;
            const kLower = String(k).toLowerCase();
            return k === fn || toSnake(k) === snk || kLower === fnLower || kLower.replace(/[^a-z0-9]/g, '') === normKey;
          });
          const matchingStd = stdFieldMap.get(fn) || stdFieldMap.get(snk) || stdFieldMap.get(fnLower) || stdFieldMap.get(normKey) || globalMatch;

          const isCustomField = item.is_custom !== undefined ? item.is_custom : (fProp.is_custom || false);

          const finalRender = matchingStd?.render || item.render || null;

          allItems.push({
            ...matchingStd,
            ...item,
            ...fProp,
            render: finalRender, // PRESERVE render function with fallback!
            fieldname: fn,
            order: getFieldOrder(fn, matchingStd?.order || (idx + 1)),
            custom_column: fProp.custom_column || item.custom_column || matchingStd?.custom_column,
            is_custom: isCustomField,
            field: matchingStd?.field || item.field || { ...item, ...fProp, fieldname: fn, is_custom: isCustomField }
          });

          addedKeys.add(snk);

          addedKeys.add(fn);

        }

      });

    }



    // Always include any standardFields with render functions not already registered

    actualStandardFields.forEach((std, stdIdx) => {

      const fn = std.fieldname || std.key;

      const snk = toSnake(fn);

      if (!addedKeys.has(snk) && !addedKeys.has(fn)) {

        // If field has been moved to another section in savedLayout, do not render it here
        const targetSec = hasSavedLayout ? getFieldSection(fn) : null;
        if (targetSec && !isMatchingSection(targetSec, sectionKeyOrLabel)) {
          return;
        }

        const fProp = getFieldProperty(fn, { hidden: false });

        if (fProp.hidden) return;

        allItems.push({

          ...std,

          ...fProp,

          render: std.render, // PRESERVE render function!

          fieldname: fn,

          order: std.order || (100 + stdIdx),

          custom_column: fProp.custom_column || std.custom_column || null,

          is_custom: false

        });

        addedKeys.add(snk);

        addedKeys.add(fn);

      }

    });



    // Custom fields for this section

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

          field: cf

        });

        addedKeys.add(snk);

        addedKeys.add(cf.fieldname);

      }

    });



    // Sort items by resolved order

    allItems.sort((a, b) => (a.order || 0) - (b.order || 0));



    const columnBuckets = Array.from({ length: numCols }, () => []);

    allItems.forEach((item, flatIdx) => {

      let cIdx = -1;

      if (item.custom_column && item.custom_column.startsWith('col_')) {

        cIdx = parseInt(item.custom_column.replace('col_', ''), 10);

      }

      if (isNaN(cIdx) || cIdx < 0 || cIdx >= numCols) {

        cIdx = flatIdx % numCols;

      }

      columnBuckets[cIdx].push(item);

    });



    return {

      numCols,

      columnBuckets,

      allItems,

      secProps

    };

  }, [hasSavedLayout, getSectionProperty, getSectionCustomFields, getSectionFields, getFieldProperty, getFieldOrder]);



  const lastSectionOrderCache = useRef(new Map());

  const getSectionOrder = useCallback((sectionKeyOrLabel, defaultOrder = 0) => {
    const rawTarget = String(sectionKeyOrLabel || '');
    if (!hasSavedLayout || layoutRestored) {
      return defaultOrder;
    }
    const activeSecs = (savedLayout && savedLayout.length > 0) ? savedLayout : (sections && sections.length > 0 ? sections : null);
    if (!activeSecs || !Array.isArray(activeSecs) || activeSecs.length === 0) {
      return defaultOrder;
    }

    const targetNorm = rawTarget.toLowerCase().replace(/[^a-z0-9]/g, '');

    // Exact key or label match first so 'main' never fuzzy matches 'main_2'
    let idx = activeSecs.findIndex(s => {
      const sKeyNorm = String(s.key || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      const sLabelNorm = String(s.label || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      return sKeyNorm === targetNorm || sLabelNorm === targetNorm;
    });

    if (idx === -1) {
      idx = activeSecs.findIndex(s => matchesFieldname(s.key, rawTarget) || isMatchingSection(s, rawTarget));
    }

    return idx !== -1 ? idx + 1 : defaultOrder;
  }, [hasSavedLayout, layoutRestored, savedLayout, sections]);



  const getDynamicStepConfig = useCallback((defaultSteps = [], stepOptions = {}) => {

    if (!defaultSteps || !Array.isArray(defaultSteps)) return [];



    const {

      reviewId = 'review_save',

      reviewTitle = 'Review & Save'

    } = stepOptions;



    const hasReviewInDefault = defaultSteps.some(s => s.id === reviewId || s.key === reviewId);

    const shouldIncludeReview = stepOptions.includeReview !== undefined

      ? Boolean(stepOptions.includeReview)

      : hasReviewInDefault;



    const reviewStep = defaultSteps.find(s => s.id === reviewId || s.key === reviewId);

    const mainSteps = defaultSteps.filter(s => s.id !== reviewId && s.key !== reviewId);



    // 1. Filter out hidden steps using isSectionHidden

    const visibleSteps = mainSteps.filter(s => {

      const stepKey = s.id || s.key || s.value || s.fieldname;

      const stepTitle = s.title || s.label || s.name;

      return !isSectionHidden(stepKey) && !isSectionHidden(stepTitle);

    });



    // 2. Append truly custom top-level sections (exclude sub-cards with parent_key)
    const allCandidateSteps = [...visibleSteps];
    const customSecs = getCustomSections();
    if (customSecs && Array.isArray(customSecs) && customSecs.length > 0) {
      customSecs.forEach((sec, idx) => {
        if (sec.hidden || sec.parent_key) return;
        const secKey = String(sec.key || '').toLowerCase().replace(/[^a-z0-9]/g, '');
        const secLabel = String(sec.label || '').toLowerCase().replace(/[^a-z0-9]/g, '');
        const alreadyExists = allCandidateSteps.some(s => {
          const sKey = String(s.id || s.key || '').toLowerCase().replace(/[^a-z0-9]/g, '');
          const sLabel = String(s.title || s.label || '').toLowerCase().replace(/[^a-z0-9]/g, '');
          return sKey === secKey || sLabel === secLabel;
        });
        if (!alreadyExists) {
          allCandidateSteps.push({
            id: sec.key || `custom_sec_${idx}`,
            key: sec.key || `custom_sec_${idx}`,
            title: sec.label || `Custom Section ${idx + 1}`,
            label: sec.label || `Custom Section ${idx + 1}`,
            desc: sec.desc || 'Custom fields',
            is_custom: true,
            section: sec
          });
        }
      });
    }

    // 3. For DocTypes with predefined tabs, preserve their established tab names:
    // Only update title/label if the top-level section explicitly matches s.id/s.key AND has a custom user label
    // Never allow inner sub-card labels to overwrite top-level tabs.
    let sortedSteps = [...allCandidateSteps];

    // Helper to find a section's index in the layout for steps
    const findSectionLayoutIndex = (step) => {
      if (!sections || !Array.isArray(sections) || sections.length === 0) return -1;
      const stepKey = step.id || step.key || step.value || step.fieldname;
      const stepTitle = step.title || step.label || step.name;
      const normKey = String(stepKey || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      const normTitle = String(stepTitle || '').toLowerCase().replace(/[^a-z0-9]/g, '');

      // Standard section aliases across models and forms
      const STEP_ALIASES = {
        'sec1': ['sec1', 'organization', 'org', 'primaryinformation', 'primaryinfo', 'maininformation', 'maininfo', 'basicinfo'],
        'sec2': ['sec2', 'sec2addr', 'sec2contact', 'address', 'contact', 'addresscontact', 'addressandcontact', 'addressesterms'],
        'sec4': ['sec4', 'taxlegal', 'taxandlegal', 'tax', 'legal'],
        'sec5': ['sec5', 'financial', 'financialdetails', 'accounts', 'accounting'],
        'sec6': ['sec6', 'crmsales', 'crmandsales', 'sales', 'crm'],
        'sec7': ['sec7', 'documentskyc', 'documentsandkyc', 'documents', 'kyc'],
        'sec8': ['sec8', 'internalcontrols', 'internalcontrol', 'controls', 'settings'],
        'sec9': ['sec9', 'additionalinfo', 'additionalinformation', 'moreinfo']
      };

      const stepAliases = STEP_ALIASES[normKey] || [normKey];

      // 1. Check exact key or alias match
      let idx = sections.findIndex(sec => {
        if (sec.parent_key) return false;
        const sKey = String(sec.key || '').toLowerCase().replace(/[^a-z0-9]/g, '');
        return stepAliases.includes(sKey) || matchesFieldname(sec.key, stepKey);
      });
      if (idx !== -1) return idx;

      // 2. Check title / label match
      if (normTitle) {
        idx = sections.findIndex(sec => {
          if (sec.parent_key) return false;
          const sLabel = String(sec.label || '').toLowerCase().replace(/[^a-z0-9]/g, '');
          if (sLabel === normTitle) return true;
          if (normTitle === 'addressandcontact' && (sLabel === 'address' || sLabel === 'contact')) return true;
          return false;
        });
        if (idx !== -1) return idx;
      }

      return -1;
    };

    if (hasSavedLayout && !layoutRestored && sections && Array.isArray(sections) && sections.length > 0) {
      sortedSteps.sort((a, b) => {
        const idxA = findSectionLayoutIndex(a);
        const idxB = findSectionLayoutIndex(b);

        if (idxA !== -1 && idxB !== -1) return idxA - idxB;
        if (idxA !== -1) return -1;
        if (idxB !== -1) return 1;

        const origIdxA = defaultSteps.findIndex(s => (s.id || s.key) === (a.id || a.key));
        const origIdxB = defaultSteps.findIndex(s => (s.id || s.key) === (b.id || b.key));
        if (origIdxA !== -1 && origIdxB !== -1) return origIdxA - origIdxB;
        return 0;
      });
    } else {
      // Default layout or layout restored: strictly preserve original defaultSteps sequence!
      sortedSteps.sort((a, b) => {
        const origIdxA = defaultSteps.findIndex(s => (s.id || s.key) === (a.id || a.key));
        const origIdxB = defaultSteps.findIndex(s => (s.id || s.key) === (b.id || b.key));
        if (origIdxA !== -1 && origIdxB !== -1) return origIdxA - origIdxB;
        if (origIdxA !== -1) return -1;
        if (origIdxB !== -1) return 1;
        return 0;
      });
    }

    // 5. Assign sequential numbers & badges matching visible sequence

    const finalSteps = sortedSteps.map((s, idx) => {

      const seqStr = String(idx + 1).padStart(2, '0');

      return {

        ...s,

        num: seqStr,

        badge: seqStr,

        order: idx + 1

      };

    });



    // 6. Append review step if requested and not hidden

    if (shouldIncludeReview && (!reviewStep || !isSectionHidden(reviewId))) {

      const reviewNum = String(finalSteps.length + 1).padStart(2, '0');

      finalSteps.push({

        ...(reviewStep || {}),

        id: reviewId,

        key: reviewId,

        num: reviewNum,

        badge: reviewNum,

        order: finalSteps.length + 1,

        title: reviewStep?.title || reviewStep?.label || reviewTitle,

        label: reviewStep?.label || reviewStep?.title || reviewTitle,

        desc: reviewStep?.desc || 'Verify summary'

      });

    }



    return finalSteps;

  }, [sections, isSectionHidden, getCustomSections]);

  // ─── Universal Automated DOM Layout Engine ────────────────────────────────
  // Automatically enforces:
  // 1. Rearranging field between sections (teleportation into target section slots)
  // 2. Rearranging sections (CSS flex order + tab reordering)
  // 3. Making sections hide (display: none on section cards and nav tabs)
  // 4. Rearranging fields within section (CSS flex/grid order)
  // 5. Hide fields (display: none on field wrappers)
  // 6. Mark mandatory (required attribute + dynamic red asterisk)
  // 7. Mark read-only (disabled + readOnly + aria-disabled)
  // 8. Reset default (clean restoration of all styles, orders, and teleported fields)
  useEffect(() => {
    if (typeof document === 'undefined') return;

    // Clean up any legacy DOM mutation inline styles, overrides, or classes that may have been previously injected
    const cleanupLegacyDomStyles = () => {
      document.querySelectorAll('[data-custom-hidden="true"]').forEach(el => {
        el.style.removeProperty('display');
        el.removeAttribute('data-custom-hidden');
      });
      document.querySelectorAll('[data-custom-field-hidden="true"]').forEach(el => {
        el.style.removeProperty('display');
        el.removeAttribute('data-custom-field-hidden');
      });
      document.querySelectorAll('.clp-custom-readonly').forEach(el => {
        el.classList.remove('clp-custom-readonly');
        el.querySelectorAll('input, select, textarea').forEach(inp => {
          inp.disabled = false;
          inp.readOnly = false;
          inp.removeAttribute('aria-disabled');
        });
      });
      document.querySelectorAll('.clp-custom-star').forEach(s => s.remove());
      document.querySelectorAll('.clp-step-item, .nav-tab, button[role="tab"], .so-step-btn').forEach(btn => {
        btn.style.removeProperty('order');
      });
      document.querySelectorAll('[data-custom-flex-parent="true"]').forEach(parent => {
        parent.style.removeProperty('display');
        parent.style.removeProperty('flex-direction');
        parent.removeAttribute('data-custom-flex-parent');
      });
      document.querySelectorAll('[data-custom-column-override="true"], [data-custom-order-override="true"]').forEach(el => {
        el.style.removeProperty('order');
        el.style.removeProperty('grid-column');
        el.style.removeProperty('grid-row');
        el.removeAttribute('data-custom-column-override');
        el.removeAttribute('data-custom-order-override');
      });
      document.querySelectorAll('[data-custom-grid-override="true"]').forEach(el => {
        el.style.removeProperty('grid-auto-flow');
        el.style.removeProperty('grid-template-columns');
        el.removeAttribute('data-custom-grid-override');
      });
    };

    cleanupLegacyDomStyles();
  }, [doctype, hasSavedLayout]);

  return {

    loading,

    error,

    doctype,

    fields,

    sections,

    customFields,

    layout: savedLayout,

    savedLayout,

    hasSavedLayout,

    has_saved_layout: hasSavedLayout,

    metadata,

    propertyOverrides,

    propertySetters: metadata?.property_setters || [],

    capabilities,

    customFieldValues,

    setCustomFieldValues,

    getFieldValue,

    setFieldValue,

    getFieldProps,

    getFieldProperty,

    setFieldProperty,

    canRead,
    canWrite,
    canCreate,
    canDelete,
    canSubmit,
    canCancel,
    canAmend,
    isAdmin,
    permissionsLoaded,
    permissionsLoading,
    hasPermission,
    refreshPermissions,

    getFieldLabel,

    isFieldHidden,
    isFieldVisible: (fieldname) => !isFieldHidden(fieldname),
    isFieldRequired,
    isFieldReadOnly,
    prepareCustomFieldsForSave,

    refresh: fetchMetadata,
    refreshCustomization: fetchMetadata,
    refreshLayout: fetchMetadata,
    refreshCustomLayout: fetchMetadata,
    refetchCustomFields: fetchMetadata,
    refetchCustomization: fetchMetadata,
    refetch: fetchMetadata,

    isSectionReadOnly,
    isSectionHidden,
    isSectionVisible: (sectionKeyOrLabel) => !isSectionHidden(sectionKeyOrLabel),

    getSectionProperty,

    getSectionLabel,

    getSectionCustomFields,

    getCustomFieldsForSection: getSectionCustomFields,

    getSectionFields,

    getFieldOrder,

    getGlobalFieldOrder,

    getFieldSection,

    validateForm,
    validateRequiredFields,

    getCustomSections,

    getCustomSectionsAfter,

    getSectionNumber,

    getSectionGridProps,

    getSectionOrder,

    registerStandardFields,
    registerStandardSections,
    getDiscoveredLayout,

    getOrderedTabs: getDynamicStepConfig,

    getDynamicStepConfig,

    canonicalSections: [],

    registeredSections: []

  };

}



export default useDocTypeCustomization;

