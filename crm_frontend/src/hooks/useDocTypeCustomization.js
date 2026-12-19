
import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../config';
import { matchesFieldname, toSnake, isMatchingSection } from '../utils/metaEngine';
import { sanitizeLeadSavedLayout } from '../utils/mergeLayout';
import { getActiveFieldOverrides } from '../clientScriptEngine/globalFrm';
import { useDocTypePermissions } from './usePermissions';




/**

 * Universal Global DocType Customisation Hook.

 * Works globally for ANY DocType dynamically (master, transaction, child table).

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
const activeDomSyncOwners = new Map(); // cleanDt -> instance symbol

const normalizeCacheKey = (dt) => String(dt || '').toLowerCase().replace(/[^a-z0-9]/g, '');
const normToken = (v) => String(v || '').toLowerCase().replace(/[^a-z0-9]/g, '');
const SYSTEM_AUDIT_FIELDS = new Set(['id', 'created_at', 'updated_at', 'created_by', 'updated_by', 'company_id']);
const isSystemAuditSection = (sec) => {
  if (!sec || sec.is_custom) return false;
  const k = normToken(sec.key);
  const l = normToken(sec.label || sec.title);
  return k === 'systemaudit' || k === 'auditinfo' || k === 'audit' || l === 'systemaudit' || l === 'auditinfo';
};
const LEAD_CANONICAL_SECTIONS = [
  { key: 'main_info' },
  { key: 'additional_info' },
  { key: 'organization_details' },
  { key: 'address_info' },
  { key: 'contact_info' },
];
const sanitizeFormSections = (secs, dt = '') => {
  if (!Array.isArray(secs)) return secs;
  const working = normalizeCacheKey(dt) === 'lead'
    ? sanitizeLeadSavedLayout(secs, LEAD_CANONICAL_SECTIONS)
    : secs;
  return working
    .filter((sec) => sec && !isSystemAuditSection(sec))
    .map((sec) => {
      const cleanedSec = {
        ...sec,
        fields: Array.isArray(sec.fields)
          ? sec.fields.filter((f) => {
            if (!f || !f.fieldname) return false;
            return Boolean(f.is_custom) || !SYSTEM_AUDIT_FIELDS.has(toSnake(f.fieldname));
          })
          : []
      };
      if (!cleanedSec.is_custom && !cleanedSec.is_columns_customized && !cleanedSec.is_layout_customized) {
        delete cleanedSec.custom_column;
      }
      return cleanedSec;
    });
};

const getCompanyCacheScope = () => {
  if (typeof window === 'undefined') return 'ssr';
  try {
    const token = localStorage.getItem('access_token') || localStorage.getItem('token');
    if (!token) return 'anon';
    const parts = token.split('.');
    if (parts.length !== 3) return 'anon';
    const base64Url = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padLen = (4 - (base64Url.length % 4)) % 4;
    const decoded = JSON.parse(atob(base64Url + '='.repeat(padLen)));
    const cid = decoded?.company_id ? String(decoded.company_id).trim() : 'default';
    const uid = decoded?.user_id || decoded?.sub || 'anon';
    return `${cid}:${uid}`;
  } catch {
    return 'anon';
  }
};

const getScopedCacheKey = (dt) => {
  const clean = normalizeCacheKey(dt);
  return clean ? `${getCompanyCacheScope()}::${clean}` : '';
};

export function invalidateDocTypeCustomizationCache(doctype = null) {
  if (doctype) {
    const scopePrefix = `${getCompanyCacheScope()}::`;
    const key = normalizeCacheKey(doctype);
    const scopedKey = `${scopePrefix}${key}`;
    docTypeMetadataCache.delete(scopedKey);
    docTypeInFlightPromises.delete(scopedKey);
    // Remove matching alias entries strictly for the active company scope
    for (const [k, v] of Array.from(docTypeMetadataCache.entries())) {
      if (k.startsWith(scopePrefix) && (k === scopedKey || normalizeCacheKey(v?.doctype) === key)) {
        docTypeMetadataCache.delete(k);
        docTypeInFlightPromises.delete(k);
      }
    }
  } else {
    docTypeMetadataCache.clear();
    docTypeInFlightPromises.clear();
  }
}

export function primeDocTypeCustomizationCache(doctype, data) {
  if (!data || typeof data !== 'object') return;
  const scopePrefix = `${getCompanyCacheScope()}::`;
  const keys = new Set([normalizeCacheKey(doctype), normalizeCacheKey(data.doctype)]);
  keys.forEach((k) => {
    if (k) {
      const scopedKey = `${scopePrefix}${k}`;
      docTypeInFlightPromises.delete(scopedKey);
      docTypeMetadataCache.set(scopedKey, data);
    }
  });
}

export function useDocTypeCustomization(doctype, options = {}) {



  const cleanDt = normalizeCacheKey(doctype);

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
    options?.is_child_table ||
    cleanDt.includes('child') ||
    cleanDt.includes('table')
  );

  const isWriteDenied = permissionsLoaded && !isAdmin && !isChildTable && (
    isNewRecord ? !canCreate : !canWrite
  );

  const isSubmitted = Boolean(
    options?.isSubmitted === true ||
    options?.readOnly === true ||
    isWriteDenied ||
    (options?.docstatus === 1 || options?.docstatus === '1' || String(options?.docstatus).toLowerCase() === 'submitted') ||
    String(options?.status).toLowerCase() === 'submitted' ||
    String(options?.status).toLowerCase() === 'ordered'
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
        tab: sec.tab || sec.tab_label || null,
        tab_key: sec.tab_key || sec.tabKey || null,
        parent_key: sec.parent_key || sec.parentKey || null,
        columns: sec.columns || 2,
        hidden: Boolean(sec.hidden),
        read_only: Boolean(sec.read_only),
        fields: []
      });
    });

    regFields.forEach((f) => {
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



  const metadataRef = useRef(null);
  metadataRef.current = metadata;
  const fetchSeqRef = useRef(0);

  // Central Metadata Fetcher
  const fetchMetadata = useCallback(async (force = false) => {
    if (!doctype) {
      setLoading(false);
      return null;
    }

    const forceRefresh = force === true;
    const cacheKey = getScopedCacheKey(doctype);
    const seq = ++fetchSeqRef.current;

    if (forceRefresh) {
      invalidateDocTypeCustomizationCache(doctype);
      setMetadata(null);
      setSavedLayout(null);
    } else if (docTypeMetadataCache.has(cacheKey)) {
      const cached = docTypeMetadataCache.get(cacheKey);
      setMetadata(cached);
      if (cached.has_saved_layout && (cached.sections?.length > 0 || cached.layout?.length > 0)) {
        setLayoutRestored(false);
        setSavedLayout(cached.sections?.length > 0 ? cached.sections : cached.layout);
      } else {
        setSavedLayout(null);
      }
      setLoading(false);
      return cached;
    }

    if (!metadataRef.current) {
      setLoading(true);
    }
    setError(null);

    try {
      const authToken = typeof window !== 'undefined'
        ? localStorage.getItem('access_token') || localStorage.getItem('token')
        : token;

      const endpoint = `${API_BASE_URL}/customisation/resolve/${encodeURIComponent(doctype)}`;

      let fetchPromise;
      if (!forceRefresh && docTypeInFlightPromises.has(cacheKey)) {
        fetchPromise = docTypeInFlightPromises.get(cacheKey);
      } else {
        fetchPromise = axios.get(endpoint, {
          headers: {
            ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
            'Cache-Control': 'no-cache'
          },
          params: forceRefresh ? { _t: Date.now() } : undefined
        }).then(res => res.data || {}).finally(() => {
          docTypeInFlightPromises.delete(cacheKey);
        });
        docTypeInFlightPromises.set(cacheKey, fetchPromise);
      }

      const data = await fetchPromise;
      if (seq !== fetchSeqRef.current) return data;

      primeDocTypeCustomizationCache(doctype, data);
      setMetadata(data);

      if (data.has_saved_layout && (data.sections?.length > 0 || data.layout?.length > 0)) {
        setLayoutRestored(false);
        setSavedLayout(data.sections?.length > 0 ? data.sections : data.layout);
      } else {
        setSavedLayout(null);
      }
      return data;
    } catch (err) {
      if (seq !== fetchSeqRef.current) return null;
      console.warn(`[useDocTypeCustomization] Could not fetch resolver for ${doctype}:`, err);
      setError(err?.response?.data?.detail || err.message || 'Failed to resolve DocType customisation');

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
      return null;
    } finally {
      if (seq === fetchSeqRef.current) {
        setLoading(false);
      }
    }
  }, [doctype, cleanDt, token]);

  const forceRefreshMetadata = useCallback(() => fetchMetadata(true), [fetchMetadata]);

  const [layoutRestored, setLayoutRestored] = useState(false);

  useEffect(() => {
    fetchMetadata(false);

    const handleLayoutUpdate = (e) => {
      const targetDt = e.detail?.doctype;
      const cleanTarget = normalizeCacheKey(targetDt);
      const cleanMetaDt = normalizeCacheKey(metadataRef.current?.doctype);
      const cleanResolvedDt = normalizeCacheKey(e.detail?.resolvedData?.doctype);
      if (
        !targetDt ||
        !cleanTarget ||
        cleanTarget === cleanDt ||
        (cleanMetaDt && cleanTarget === cleanMetaDt) ||
        (cleanResolvedDt && cleanResolvedDt === cleanDt)
      ) {
        invalidateDocTypeCustomizationCache(doctype);
        if (targetDt) invalidateDocTypeCustomizationCache(targetDt);

        if (e.detail?.restored) {
          setLayoutRestored(true);
          setSavedLayout(null);
          lastSectionOrderCache.current.clear();
          fetchMetadata(true);
        } else if (e.detail?.resolvedData && typeof e.detail.resolvedData === 'object') {
          const fresh = e.detail.resolvedData;
          fetchSeqRef.current += 1;
          primeDocTypeCustomizationCache(doctype, fresh);
          if (targetDt) primeDocTypeCustomizationCache(targetDt, fresh);
          setLayoutRestored(false);
          setError(null);
          setMetadata(fresh);
          if (fresh.has_saved_layout && (fresh.sections?.length > 0 || fresh.layout?.length > 0)) {
            setSavedLayout(fresh.sections?.length > 0 ? fresh.sections : fresh.layout);
          } else if (Array.isArray(fresh.sections) && fresh.sections.length > 0) {
            setSavedLayout(fresh.sections);
          } else {
            setSavedLayout(null);
          }
          setLoading(false);
        } else {
          setLayoutRestored(false);
          if (Array.isArray(e.detail?.sections) && e.detail.sections.length > 0) {
            setSavedLayout(e.detail.sections);
          }
          if (Array.isArray(e.detail?.tabs) && e.detail.tabs.length > 0) {
            setMetadata(prev => prev ? { ...prev, tabs: e.detail.tabs } : { tabs: e.detail.tabs });
          }
          fetchMetadata(true);
        }
      }
    };

    window.addEventListener('crm:layout_updated', handleLayoutUpdate);
    return () => window.removeEventListener('crm:layout_updated', handleLayoutUpdate);
  }, [fetchMetadata, doctype, cleanDt]);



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

  const isSchemaV2 = Boolean(
    Number(metadata?.schema_version || 1) >= 2 &&
    (metadata?.layout_type === 'canonical' || metadata?.has_canonical_layout)
  );

  const sanitizedSavedLayout = useMemo(
    () => (Array.isArray(savedLayout)
      ? (isSchemaV2 ? savedLayout : sanitizeFormSections(savedLayout, doctype))
      : savedLayout),
    [savedLayout, doctype, isSchemaV2]
  );

  const rawSections = useMemo(() => sanitizedSavedLayout || metadata?.sections || [], [sanitizedSavedLayout, metadata]);

  const sections = useMemo(() => {

    if (!rawSections || !Array.isArray(rawSections)) return [];

    if (isSchemaV2) {
      return rawSections.filter(Boolean);
    }

    const deduped = [];

    sanitizeFormSections(rawSections, doctype).forEach(sec => {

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

  }, [rawSections, isSchemaV2, doctype]);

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
    const isSectionMandatory = Boolean(parentSection?.mandatory);
    const required = isSectionMandatory
      ? true
      : (psOverrides.required !== undefined
        ? Boolean(psOverrides.required === true || psOverrides.required === '1' || psOverrides.required === 1 || String(psOverrides.required).toLowerCase() === 'true')
        : (hasExplicitLayout && layoutField?.required !== undefined
          ? Boolean(layoutField.required)
          : (defaultVal.required !== undefined
            ? Boolean(defaultVal.required)
            : (layoutField?.required !== undefined
              ? Boolean(layoutField.required)
              : (baseField?.required !== undefined ? Boolean(baseField.required) : false)))));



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

  }, [fields, sections, propertyOverrides, fieldOverrides, isSubmitted, metadata?.has_saved_layout]);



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



  const isFieldRequired = useCallback((fieldname, defaultRequired) => {

    const prop = defaultRequired !== undefined

      ? getFieldProperty(fieldname, { required: Boolean(defaultRequired) })

      : getFieldProperty(fieldname);

    return Boolean(prop.required);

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

      label: sec.label || defaultVal.label,

      is_custom: Boolean(sec.is_custom),

      is_columns_customized: Boolean(sec.is_columns_customized),

      is_layout_customized: Boolean(sec.is_layout_customized)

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
            if (!f?.fieldname) return;
            const snk = toSnake(f.fieldname);
            if ((f.is_custom || (matchedSec.is_custom && !f.is_default)) && !added.has(snk)) {
              const fProp = getFieldProperty(f.fieldname, f);
              added.add(snk);
              if (fProp.hidden || (!f.is_custom && SYSTEM_AUDIT_FIELDS.has(snk))) return;
              list.push({
                ...f,
                label: fProp.label || f.label,
                placeholder: fProp.placeholder ?? f.placeholder,
                default_value: fProp.default_value ?? f.default_value,
                options: fProp.options ?? f.options,
                required: fProp.required !== undefined ? fProp.required : Boolean(f.required),
                hidden: false,
                custom_column: fProp.custom_column || f.custom_column || null,
                read_only: isSubmitted ? true : (isSecRo || Boolean(fProp.read_only))
              });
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
        const fProp = getFieldProperty(cf.fieldname, cf);
        added.add(snk);
        if (fProp.hidden || (!cf.is_custom && SYSTEM_AUDIT_FIELDS.has(snk))) return;
        list.push({
          ...cf,
          is_custom: true,
          label: fProp.label || cf.label,
          placeholder: fProp.placeholder ?? cf.placeholder,
          default_value: fProp.default_value ?? cf.default_value,
          options: fProp.options ?? cf.options,
          required: fProp.required !== undefined ? fProp.required : Boolean(cf.required),
          hidden: false,
          custom_column: fProp.custom_column || cf.custom_column || null,
          read_only: isSubmitted ? true : (isSecRo || Boolean(fProp.read_only))
        });
      }
    });

    // For child table DocTypes whose saved layout uses a single 'main' section,
    // surface unplaced 'main' custom fields in the primary row-modal section (e.g. 'item_details' / 'details' / 'main')
    if (
      (isChildTable || (sections.length === 1 && normToken(sections[0]?.key) === 'main')) &&
      (targetNorm === 'itemdetails' || targetNorm === 'main' || targetNorm === 'details' || targetNorm === 'basicinfo')
    ) {
      (customFields || []).forEach(cf => {
        if (!cf?.fieldname) return;
        const snk = toSnake(cf.fieldname);
        if (added.has(snk)) return;
        const cfSecNorm = normToken(cf.section || 'main');
        if (cfSecNorm !== 'main' && cfSecNorm !== 'details') return;
        const fProp = getFieldProperty(cf.fieldname, cf);
        added.add(snk);
        if (fProp.hidden) return;
        list.push({
          ...cf,
          is_custom: true,
          label: fProp.label || cf.label,
          placeholder: fProp.placeholder ?? cf.placeholder,
          default_value: fProp.default_value ?? cf.default_value,
          options: fProp.options ?? cf.options,
          required: fProp.required !== undefined ? fProp.required : Boolean(cf.required),
          hidden: false,
          custom_column: fProp.custom_column || cf.custom_column || null,
          read_only: isSubmitted ? true : (isSecRo || Boolean(fProp.read_only))
        });
      });
    }

    return list;
  }, [sections, customFields, isSubmitted, isChildTable, getFieldProperty]);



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
            const fnStripped = String(fn || '').toLowerCase().replace(/_/g, '');
            for (const [k, v] of Object.entries(formData || {})) {
              const kStripped = String(k || '').toLowerCase().replace(/_/g, '');
              if ((matchesFieldname(k, fn) || (fnStripped && kStripped === fnStripped)) && v !== undefined && v !== null && v !== '') {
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
            const labelLower = (field.label || '').toLowerCase().trim();
            const isAutoIdentifier = (
              snk === 'id' || fn === 'id' ||
              snk === 'code' || fn === 'code' ||
              snk.endsWith('_code') || fn.endsWith('_code') ||
              snk.includes('series') || fn.includes('series') ||
              labelLower.endsWith('code') ||
              labelLower.includes('series')
            );
            if (isAutoIdentifier) {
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



  const isCustomSec = useCallback((s) => {
    if (!s) return false;

    // Sub-cards belonging to a parent section are NOT new top-level custom tabs
    if (s.parent_key) return false;
    if (isSystemAuditSection(s)) return false;

    const rawKey = String(s.key || '').toLowerCase().replace(/[^a-z0-9_-]/g, '');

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

    // 4. Standard system sections default to false
    return false;
  }, []);



  const getCustomSections = useCallback(() => {

    if (!sections || !Array.isArray(sections)) return [];

    return sections.filter(s => isCustomSec(s)).map((s, idx) => {

      const isSecRo = Boolean(s.read_only);

      const resolvedFields = (s.fields || [])
        .map(f => {
          const fnLow = toSnake(f.fieldname || '');
          if (!f.is_custom && SYSTEM_AUDIT_FIELDS.has(fnLow)) return null;
          const fProp = getFieldProperty(f.fieldname, f);
          if (fProp.hidden) return null;
          return {
            ...f,
            label: fProp.label || f.label,
            placeholder: fProp.placeholder ?? f.placeholder,
            default_value: fProp.default_value ?? f.default_value,
            options: fProp.options ?? f.options,
            required: fProp.required !== undefined ? fProp.required : Boolean(f.required),
            hidden: false,
            custom_column: fProp.custom_column || f.custom_column || null,
            read_only: isSubmitted ? true : (isSecRo || Boolean(fProp.read_only))
          };
        })
        .filter(Boolean);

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

  }, [sections, isCustomSec, isSubmitted, getFieldProperty]);



  const getCustomSectionsAfter = useCallback((secKey) => {

    if (!sections || !Array.isArray(sections)) return [];



    const mapSec = (s, i) => {

      const isSecRo = Boolean(s.read_only);

      const resolvedFields = (s.fields || [])
        .filter(f => f && f.fieldname && (Boolean(f.is_custom) || !SYSTEM_AUDIT_FIELDS.has(toSnake(f.fieldname))))
        .map(f => ({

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

  const doesSectionBelongToTab = useCallback((sec, tabTarget) => {
    if (!sec || !tabTarget) return false;
    const rawTargets = typeof tabTarget === 'object'
      ? [tabTarget.id, tabTarget.key, tabTarget.title, tabTarget.label, tabTarget.name, ...(Array.isArray(tabTarget.aliases) ? tabTarget.aliases : [])]
      : [tabTarget];
    const targetTokens = new Set(rawTargets.map(normToken).filter(Boolean));
    if (targetTokens.size === 0) return false;

    const tabKeyTok = normToken(sec.tab_key || '');
    const tabLblTok = normToken(sec.tab || '');
    if (tabKeyTok || tabLblTok) {
      return (tabKeyTok && targetTokens.has(tabKeyTok)) || (tabLblTok && targetTokens.has(tabLblTok));
    }

    const secKeyTok = normToken(sec.key || sec.id || '');
    const secLblTok = normToken(sec.label || sec.title || '');
    return (secKeyTok && targetTokens.has(secKeyTok)) || (secLblTok && targetTokens.has(secLblTok));
  }, []);

  const getSectionsForTab = useCallback((tabTarget) => {
    return getCustomSections().filter((sec) => sec && !sec.hidden && !sec.parent_key && doesSectionBelongToTab(sec, tabTarget));
  }, [getCustomSections, doesSectionBelongToTab]);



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

    const numCols = Math.max(1, parseInt(secProps.columns || actualDefaultCols, 10) || 2);



    const customFieldsForSec = getSectionCustomFields(sectionKeyOrLabel);

    const configuredFields = hasSavedLayout ? getSectionFields(sectionKeyOrLabel) : null;

    const honorSavedCols = Boolean(secProps.is_columns_customized || secProps.is_layout_customized || secProps.is_custom);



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
            custom_column: (honorSavedCols || isCustomField)
              ? (fProp.custom_column || item.custom_column || matchingStd?.custom_column)
              : (matchingStd?.custom_column || null),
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

          custom_column: honorSavedCols
            ? (fProp.custom_column || std.custom_column || null)
            : (std.custom_column || null),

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
    if (!hasSavedLayout || !savedLayout || !Array.isArray(savedLayout) || savedLayout.length === 0) {
      return defaultOrder;
    }
    const activeSecs = savedLayout;

    const targetNorm = rawTarget.toLowerCase().replace(/[^a-z0-9]/g, '');

    // Exact key or label match first so 'main' never fuzzy matches 'main_2'
    let foundSec = activeSecs.find(s => {
      const sKeyNorm = String(s.key || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      const sLabelNorm = String(s.label || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      return sKeyNorm === targetNorm || sLabelNorm === targetNorm;
    });

    if (!foundSec) {
      foundSec = activeSecs.find(s => matchesFieldname(s.key, rawTarget) || isMatchingSection(s, rawTarget));
    }

    if (foundSec) {
      const idx = activeSecs.indexOf(foundSec);
      return foundSec.section_order ?? foundSec.order ?? (idx + 1);
    }
    return defaultOrder;
  }, [hasSavedLayout, layoutRestored, savedLayout, sections]);



  const getDynamicStepConfig = useCallback((defaultSteps = [], stepOptions = {}) => {
    if (!defaultSteps || !Array.isArray(defaultSteps)) return [];

    const isStringArray = defaultSteps.length > 0 && typeof defaultSteps[0] === 'string';
    const effectiveSteps = defaultSteps.map(s =>
      typeof s === 'string'
        ? { id: s, key: s, title: s, label: s, name: s, _isRawString: true }
        : s
    );

    const {
      reviewId = 'review_save',
      reviewTitle = 'Review & Save'
    } = stepOptions;

    const hasReviewInDefault = effectiveSteps.some(s => s.id === reviewId || s.key === reviewId);
    const shouldIncludeReview = stepOptions.includeReview !== undefined
      ? Boolean(stepOptions.includeReview)
      : hasReviewInDefault;

    const reviewStep = effectiveSteps.find(s => s.id === reviewId || s.key === reviewId);
    const mainSteps = effectiveSteps.filter(s => s.id !== reviewId && s.key !== reviewId);

    // 1. Filter out hidden steps using isSectionHidden
    const visibleSteps = mainSteps.filter(s => {
      const stepKey = s.id || s.key || s.value || s.fieldname;
      const stepTitle = s.title || s.label || s.name;
      return !isSectionHidden(stepKey) && !isSectionHidden(stepTitle);
    });



    // 2. Append truly custom top-level sections/tabs (keep inside-tab custom sections inside their parent tab)
    const allCandidateSteps = [...visibleSteps];
    const stepMatchesTokens = (step, tokens) => {
      if (!step || !tokens || tokens.size === 0) return false;
      const sKey = normToken(step.id || step.key || '');
      const sLabel = normToken(step.title || step.label || step.name || '');
      return (sKey && tokens.has(sKey)) || (sLabel && tokens.has(sLabel));
    };

    const customSecs = getCustomSections();
    if (customSecs && Array.isArray(customSecs) && customSecs.length > 0) {
      customSecs.forEach((sec, idx) => {
        if (sec.hidden || sec.parent_key) return;
        const secKeyTok = normToken(sec.key || '');
        const secLabelTok = normToken(sec.label || '');
        const tabKeyTok = normToken(sec.tab_key || '');
        const tabLabelTok = normToken(sec.tab || '');
        if (!secKeyTok && !secLabelTok && !tabKeyTok && !tabLabelTok) return;

        const matchTokens = new Set([secKeyTok, secLabelTok, tabKeyTok, tabLabelTok].filter(Boolean));
        const pool = [...allCandidateSteps, ...mainSteps, ...(reviewStep ? [reviewStep] : [])];
        if (pool.some((s) =>
          stepMatchesTokens(s, matchTokens) ||
          isMatchingSection({ key: s.id || s.key, label: s.title || s.label }, sec.key) ||
          isMatchingSection({ key: s.id || s.key, label: s.title || s.label }, sec.label)
        )) {
          return;
        }

        const hasExplicitTab = Boolean(tabKeyTok || tabLabelTok);
        const stepId = hasExplicitTab ? (sec.tab_key || sec.key || `custom_tab_${idx}`) : (sec.key || `custom_sec_${idx}`);
        const stepLabel = hasExplicitTab ? (sec.tab || sec.label || `Custom Tab ${idx + 1}`) : (sec.label || `Custom Section ${idx + 1}`);
        allCandidateSteps.push({
          id: stepId,
          key: stepId,
          title: stepLabel,
          label: stepLabel,
          desc: sec.desc || (hasExplicitTab ? 'Custom tab' : 'Custom fields'),
          is_custom: true,
          is_custom_tab: hasExplicitTab,
          section: sec
        });
      });
    }

    const savedCustomTabs = Array.isArray(metadata?.tabs) ? metadata.tabs : [];
    if (savedCustomTabs.length > 0) {
      savedCustomTabs.forEach((t, idx) => {
        if (!t || typeof t !== 'object' || t.hidden) return;
        const tKey = t.key || t.id || '';
        const tLabel = t.label || t.title || '';
        const tKeyTok = normToken(tKey);
        const tLblTok = normToken(tLabel);
        if ((!tKeyTok && !tLblTok) || tKeyTok === normToken(reviewId) || tLblTok === normToken(reviewTitle)) return;
        if (isSectionHidden(tKey) || isSectionHidden(tLabel)) return;
        // Skip synthetic default container tab only if there are multiple real steps
        if (tKeyTok === 'default' && mainSteps.length > 0) return;

        const tabTokens = new Set([tKeyTok, tLblTok].filter(Boolean));
        const pool = [...allCandidateSteps, ...mainSteps, ...(reviewStep ? [reviewStep] : [])];
        if (pool.some((s) => stepMatchesTokens(s, tabTokens))) return;

        allCandidateSteps.push({
          id: tKey || `custom_tab_${idx}`,
          key: tKey || `custom_tab_${idx}`,
          title: tLabel || tKey || `Tab ${idx + 1}`,
          label: tLabel || tKey || `Tab ${idx + 1}`,
          desc: 'Custom tab',
          is_custom: true,
          is_custom_tab: true
        });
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

      // 1. Check exact key or token match
      let idx = sections.findIndex(sec => {
        if (sec.parent_key) return false;
        const sKey = String(sec.key || '').toLowerCase().replace(/[^a-z0-9]/g, '');
        return (normKey && (sKey === normKey || sKey.includes(normKey) || normKey.includes(sKey))) || matchesFieldname(sec.key, stepKey);
      });
      if (idx !== -1) return idx;

      // 2. Check title / label match
      if (normTitle) {
        idx = sections.findIndex(sec => {
          if (sec.parent_key) return false;
          const sLabel = String(sec.label || '').toLowerCase().replace(/[^a-z0-9]/g, '');
          if (sLabel === normTitle) return true;
          if (sLabel && normTitle && (sLabel.includes(normTitle) || normTitle.includes(sLabel))) return true;
          return false;
        });
        if (idx !== -1) return idx;
      }

      return -1;
    };

    const customTabs = Array.isArray(metadata?.tabs) ? metadata.tabs : [];
    const findTabIndex = (step) => {
      if (!customTabs.length) return -1;
      const sKey = normToken(step.id || step.key || '');
      const sLabel = normToken(step.title || step.label || step.name || '');
      return customTabs.findIndex(t => {
        const tKey = normToken(t.id || t.key || '');
        const tLabel = normToken(t.label || t.title || '');
        return (sKey && (sKey === tKey || sKey === tLabel)) ||
          (sLabel && (sLabel === tLabel || sLabel === tKey));
      });
    };

    if (hasSavedLayout && !layoutRestored) {
      sortedSteps.sort((a, b) => {
        const tabA = findTabIndex(a);
        const tabB = findTabIndex(b);
        if (tabA !== -1 && tabB !== -1) return tabA - tabB;
        if (tabA !== -1) return -1;
        if (tabB !== -1) return 1;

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



    if (isStringArray) {
      return finalSteps.map(s => s.label || s.title || s.id || s.key);
    }

    return finalSteps;

  }, [sections, isSectionHidden, getCustomSections, metadata, hasSavedLayout, layoutRestored]);

  const instanceTokenRef = useRef(Symbol('useDocTypeCustomization'));
  const skipDomSync = Boolean(options?.skipDomSync);

  // ─── Universal Automated DOM Column & Field Placement Engine ────────────────
  // Synchronizes dynamic column counts (1..N), exact column/row field placement,
  // section/field visibility, and section order onto bespoke Create/Edit/Detail DOM
  // sections without mutating React parent-child ownership or FormLayout-managed grids.
  useEffect(() => {
    if (typeof document === 'undefined' || isChildTable || skipDomSync || !cleanDt) return undefined;

    // Ensure at most one hook instance per DocType runs DOM synchronization at a time
    const myToken = instanceTokenRef.current;
    if (activeDomSyncOwners.has(cleanDt) && activeDomSyncOwners.get(cleanDt) !== myToken) {
      return undefined;
    }
    activeDomSyncOwners.set(cleanDt, myToken);

    let isDestroyed = false;
    let isApplying = false;
    let rafId = null;

    const CUSTOM_GRID_STYLE_ID = 'crm-custom-grid-containment-styles';
    const syncCustomGridContainmentStyles = (shouldEnable) => {
      const existingStyle = document.getElementById(CUSTOM_GRID_STYLE_ID);
      if (!shouldEnable) {
        const hasRemainingOverrides = Boolean(document.querySelector('[data-custom-grid-override="true"]'));
        if (!hasRemainingOverrides && existingStyle) {
          existingStyle.remove();
        }
        return;
      }
      if (existingStyle) return;
      const styleEl = document.createElement('style');
      styleEl.id = CUSTOM_GRID_STYLE_ID;
      styleEl.textContent = `
        [data-custom-grid-override="true"] {
          align-items: start;
          box-sizing: border-box;
        }
        [data-custom-grid-override="true"] > * {
          width: 100%;
          max-width: 100%;
          min-width: 0;
          box-sizing: border-box;
        }
        [data-custom-grid-override="true"][data-custom-columns="5"],
        [data-custom-grid-override="true"][data-custom-dense="true"] {
          column-gap: 12px;
          row-gap: 12px;
        }
        [data-custom-grid-override="true"] [data-fieldname],
        [data-custom-grid-override="true"] .clp-form-group,
        [data-custom-grid-override="true"] .clp-form-group > *,
        [data-custom-grid-override="true"] [data-custom-column-override="true"] {
          max-width: 100%;
          min-width: 0;
          box-sizing: border-box;
        }
        [data-custom-grid-override="true"] .clp-form-group,
        [data-custom-grid-override="true"] [data-custom-column-override="true"] {
          width: 100%;
        }
        [data-custom-grid-override="true"] .clp-label,
        [data-custom-grid-override="true"] label,
        [data-custom-grid-override="true"] label > span,
        [data-custom-grid-override="true"] .terr-hint-subtle,
        [data-custom-grid-override="true"] small,
        [data-custom-grid-override="true"] p {
          max-width: 100%;
          min-width: 0;
          white-space: normal;
          overflow-wrap: break-word;
          word-break: break-word;
          line-height: 1.35;
        }
        [data-custom-grid-override="true"] .clp-label {
          flex-wrap: wrap;
        }
        [data-custom-grid-override="true"] input:not([type="checkbox"]):not([type="radio"]),
        [data-custom-grid-override="true"] select,
        [data-custom-grid-override="true"] textarea,
        [data-custom-grid-override="true"] .clp-input,
        [data-custom-grid-override="true"] .clp-select,
        [data-custom-grid-override="true"] .clp-textarea,
        [data-custom-grid-override="true"] .searchable-input,
        [data-custom-grid-override="true"] .so-select {
          width: 100%;
          max-width: 100%;
          min-width: 0;
          box-sizing: border-box;
        }
      `;
      (document.head || document.documentElement).appendChild(styleEl);
    };

    const cleanupLegacyDomStyles = () => {
      document.querySelectorAll('[data-custom-hidden="true"]').forEach(el => {
        if (el.closest('.cfm-modal-backdrop')) return;
        el.style.removeProperty('display');
        el.removeAttribute('data-custom-hidden');
      });
      document.querySelectorAll('[data-custom-field-hidden="true"]').forEach(el => {
        if (el.closest('.cfm-modal-backdrop')) return;
        el.style.removeProperty('display');
        el.removeAttribute('data-custom-field-hidden');
      });
      document.querySelectorAll('.clp-custom-readonly').forEach(el => {
        if (el.closest('.cfm-modal-backdrop')) return;
        el.classList.remove('clp-custom-readonly');
        el.querySelectorAll('input, select, textarea').forEach(inp => {
          inp.disabled = false;
          inp.readOnly = false;
          inp.removeAttribute('aria-disabled');
        });
      });
      document.querySelectorAll('.clp-custom-star').forEach(s => s.remove());
      // Restore any relocated live original Table blocks back to their exact original DOM positions
      document.querySelectorAll('[data-table-origin-marker]').forEach(marker => {
        const key = marker.getAttribute('data-table-origin-marker');
        const parent = marker.parentNode;
        if (key && parent) {
          document.querySelectorAll(`[data-relocated-table="${key}"]`).forEach(node => {
            node.style.removeProperty('grid-column');
            node.style.removeProperty('order');
            node.removeAttribute('data-relocated-table');
            parent.insertBefore(node, marker);
          });
        }
        marker.remove();
      });
      // Restore CSS flex order on step/tab items without mutating React-owned DOM order
      document.querySelectorAll('[data-orig-index]').forEach(stepEl => {
        stepEl.style.removeProperty('order');
        stepEl.removeAttribute('data-orig-index');
        stepEl.removeAttribute('data-custom-order-override');
      });
      document.querySelectorAll('[data-orig-badge]').forEach(badgeEl => {
        if (!badgeEl.querySelector('svg') && badgeEl.childElementCount === 0) {
          badgeEl.textContent = badgeEl.getAttribute('data-orig-badge');
        }
        badgeEl.removeAttribute('data-orig-badge');
      });
      document.querySelectorAll('.clp-step-item, .nav-tab, button[role="tab"], .so-step-btn').forEach(btn => {
        btn.style.removeProperty('order');
      });
      document.querySelectorAll('[data-custom-flex-parent="true"]').forEach(parent => {
        parent.style.removeProperty('display');
        parent.style.removeProperty('flex-direction');
        parent.removeAttribute('data-custom-flex-parent');
      });
      document.querySelectorAll('[data-custom-column-override="true"], [data-custom-order-override="true"]').forEach(el => {
        if (el.closest('.cfm-modal-backdrop')) return;
        el.style.removeProperty('order');
        el.style.removeProperty('grid-column');
        el.style.removeProperty('grid-row');
        el.style.removeProperty('width');
        el.style.removeProperty('max-width');
        el.style.removeProperty('min-width');
        el.style.removeProperty('box-sizing');
        el.removeAttribute('data-custom-column-override');
        el.removeAttribute('data-custom-column');
        el.removeAttribute('data-custom-order-override');
      });
      document.querySelectorAll('[data-custom-grid-override="true"]').forEach(el => {
        if (el.closest('.cfm-modal-backdrop')) return;
        el.style.removeProperty('display');
        el.style.removeProperty('grid-auto-flow');
        el.style.removeProperty('grid-template-columns');
        el.style.removeProperty('gap');
        el.style.removeProperty('column-gap');
        el.style.removeProperty('row-gap');
        el.style.removeProperty('width');
        el.style.removeProperty('max-width');
        el.style.removeProperty('min-width');
        el.style.removeProperty('box-sizing');
        el.style.removeProperty('align-items');
        el.style.removeProperty('overflow-x');
        el.removeAttribute('data-custom-grid-override');
        el.removeAttribute('data-custom-columns');
        el.removeAttribute('data-custom-dense');
      });
      syncCustomGridContainmentStyles(false);
    };

    const normToken = (v) => String(v || '').toLowerCase().replace(/[^a-z0-9]/g, '');

    const findConfiguredSectionForDom = (elKey, elLabel) => {
      const keyNorm = normToken(elKey);
      const labelNorm = normToken(elLabel);
      let idx = sections.findIndex(s => s && keyNorm && normToken(s.key) === keyNorm);
      if (idx !== -1) return { sec: sections[idx], idx };
      idx = sections.findIndex(s => s && labelNorm && normToken(s.label) === labelNorm);
      if (idx !== -1) return { sec: sections[idx], idx };
      idx = sections.findIndex(s =>
        s && (
          (elKey && isMatchingSection(s, elKey)) ||
          (elLabel && isMatchingSection(s, elLabel))
        )
      );
      return idx !== -1 ? { sec: sections[idx], idx } : null;
    };

    const extractChildFieldname = (el) => {
      if (!el) return '';
      const direct = el.getAttribute('data-fieldname');
      if (direct) return direct;
      const nested = el.querySelector?.('[data-fieldname]');
      if (nested) return nested.getAttribute('data-fieldname') || '';
      const ctrl = el.querySelector?.('input[name]:not([type="hidden"]), select[name], textarea[name]');
      return ctrl?.getAttribute('name') || '';
    };

    const applyColumnLayoutEngine = () => {
      if (isDestroyed || isApplying) return;
      if (!options?.enableDomEngine || options?.disableDomEngine || !hasSavedLayout || layoutRestored || !Array.isArray(sections) || sections.length === 0) {
        isApplying = true;
        try {
          cleanupLegacyDomStyles();
        } finally {
          isApplying = false;
        }
        return;
      }

      isApplying = true;
      try {
        const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
        const isMobileNarrow = vw < 640;
        const isTabletMid = vw >= 640 && vw < 1024;
        const sectionElements = Array.from(document.querySelectorAll('[data-section], [data-section-key]')).filter(el => {
          if (el.closest('.cfm-modal-backdrop, .universal-col-modal')) return false;
          if (el.classList?.contains('form-section-card')) return false;
          if (el.querySelector(':scope > .form-section-body > .form-section-grid')) return false;
          if (el.querySelector('.clp-multi-column-grid')) return false;
          return true;
        });

        sectionElements.forEach((secEl) => {
          const elKey = secEl.getAttribute('data-section') || secEl.getAttribute('data-section-key') || '';
          const titleEl = secEl.querySelector('.clp-section-title, .so-card-title, .pl-section-title, h3, h4');
          const elLabel = secEl.getAttribute('data-section-label') || titleEl?.textContent?.trim() || '';
          const matched = findConfiguredSectionForDom(elKey, elLabel);
          if (!matched || !matched.sec) return;

          const { sec, idx: secIdx } = matched;

          // 1. Section visibility
          if (sec.hidden) {
            secEl.style.setProperty('display', 'none', 'important');
            secEl.setAttribute('data-custom-hidden', 'true');
            return;
          }
          if (secEl.getAttribute('data-custom-hidden') === 'true') {
            secEl.style.removeProperty('display');
            secEl.removeAttribute('data-custom-hidden');
          }

          // 2. Section ordering inside flex column stacks & multi-section container parents
          // Never override `display: none` on React-controlled inactive wizard tab wrappers!
          const secOrder = sec.section_order ?? sec.order ?? (secIdx + 1);
          const parent = secEl.parentElement;
          if (parent) {
            const computedParentDisplay = typeof window !== 'undefined' ? window.getComputedStyle(parent).display : '';
            const isHiddenWrapper = computedParentDisplay === 'none' || parent.style?.display === 'none';
            const isMultiSectionContainer = Boolean(parent.children && parent.children.length > 1);
            if (!isHiddenWrapper) {
              secEl.style.order = String(secOrder);
              secEl.setAttribute('data-custom-order-override', 'true');
              if (isMultiSectionContainer && computedParentDisplay !== 'flex' && computedParentDisplay !== 'inline-flex' && computedParentDisplay !== 'grid') {
                parent.style.display = 'flex';
                parent.style.flexDirection = 'column';
                parent.setAttribute('data-custom-flex-parent', 'true');
              }
            }
          }

          // 3. Locate field grids scoped directly to this section element
          const explicitGrids = Array.from(secEl.querySelectorAll('[data-section-grid="true"]')).filter(
            g => g.closest('[data-section], [data-section-key]') === secEl
          );
          const candidateGrids = explicitGrids.length > 0
            ? explicitGrids
            : Array.from(secEl.querySelectorAll('.clp-section-body > div, .so-card-body > div, .pl-form-container > div, .form-card > div')).filter(div => {
              if (div.closest('[data-section], [data-section-key]') !== secEl) return false;
              if (div.classList?.contains('clp-multi-column-grid') || div.classList?.contains('form-section-grid')) return false;
              if (div.querySelector('table')) return false;
              const hasField = Boolean(div.querySelector('[data-fieldname]'));
              if (!hasField) return false;
              const cls = String(div.className || '');
              const computedDisplay = typeof window !== 'undefined' ? window.getComputedStyle(div).display : '';
              return cls.includes('clp-grid') || cls.includes('pl-grid') || cls.includes('so-grid') || div.style?.display === 'grid' || computedDisplay === 'grid';
            });

          if (candidateGrids.length === 0) return;

          const numCols = Math.max(1, parseInt(sec.columns, 10) || 2);
          const buckets = Array.from({ length: numCols }, () => []);
          const visibleConfigFields = (sec.fields || []).filter(f => {
            if (!f || !f.fieldname) return false;
            const fProp = getFieldProperty(f.fieldname, { hidden: f.hidden });
            return !fProp.hidden && !f.hidden;
          });

          // Preserve original Create Form CSS widths, columns, alignment, and spacing unless explicitly customized
          const shouldOverrideGrid = Boolean(sec.is_columns_customized || sec.is_layout_customized);
          if (!shouldOverrideGrid) {
            candidateGrids.forEach((gridEl) => {
              Array.from(gridEl.children).forEach(node => {
                const fn = extractChildFieldname(node);
                if (!fn) return;
                const fProp = getFieldProperty(fn, {});
                if (fProp.hidden) {
                  node.style.setProperty('display', 'none', 'important');
                  node.setAttribute('data-custom-field-hidden', 'true');
                } else if (node.getAttribute('data-custom-field-hidden') === 'true') {
                  node.style.removeProperty('display');
                  node.removeAttribute('data-custom-field-hidden');
                }
              });
            });
            return;
          }

          visibleConfigFields.forEach((f, flatIdx) => {
            const fProp = getFieldProperty(f.fieldname, f);
            const rawCol = fProp.custom_column || f.custom_column;
            let cIdx = flatIdx % numCols;
            if (rawCol && String(rawCol).startsWith('col_')) {
              const parsed = parseInt(String(rawCol).replace('col_', ''), 10);
              if (!Number.isNaN(parsed) && parsed >= 0 && parsed < numCols) {
                cIdx = parsed;
              }
            }
            buckets[cIdx].push(f);
          });

          const fieldPosMap = new Map();
          buckets.forEach((colFields, colIdx) => {
            colFields.forEach((f, rowIdx) => {
              const pos = { col: colIdx + 1, row: rowIdx + 1, seqOrder: rowIdx * numCols + colIdx + 1 };
              const snk = toSnake(f.fieldname).toLowerCase();
              const nrm = normToken(f.fieldname);
              if (snk) fieldPosMap.set(snk, pos);
              if (nrm) fieldPosMap.set(nrm, pos);
            });
          });

          const effectiveCols = isMobileNarrow
            ? 1
            : (isTabletMid ? Math.min(numCols, 2) : numCols);
          const isWrappedMode = effectiveCols < numCols;
          const colGapPx = effectiveCols >= 5 ? '12px' : '16px';
          const rowGapPx = '14px';

          candidateGrids.forEach((gridEl) => {
            gridEl.setAttribute('data-custom-grid-override', 'true');
            gridEl.setAttribute('data-custom-columns', String(effectiveCols));
            if (effectiveCols >= 5) {
              gridEl.setAttribute('data-custom-dense', 'true');
            } else {
              gridEl.removeAttribute('data-custom-dense');
            }
            gridEl.style.setProperty('display', 'grid', 'important');
            gridEl.style.setProperty('align-items', 'start', 'important');
            gridEl.style.setProperty('width', '100%', 'important');
            gridEl.style.setProperty('max-width', '100%', 'important');
            gridEl.style.setProperty('min-width', '0', 'important');
            gridEl.style.setProperty('box-sizing', 'border-box', 'important');
            gridEl.style.setProperty('column-gap', colGapPx, 'important');
            gridEl.style.setProperty('row-gap', rowGapPx, 'important');
            gridEl.style.setProperty(
              'grid-template-columns',
              `repeat(${effectiveCols}, minmax(0, 1fr))`,
              'important'
            );
            gridEl.style.removeProperty('overflow-x');

            const directFieldNodes = [];
            Array.from(gridEl.children).forEach(child => {
              if (child.classList?.contains('dynamic-custom-fields-grid')) {
                Array.from(child.children).forEach(inner => directFieldNodes.push(inner));
              } else {
                directFieldNodes.push(child);
              }
            });

            const colHeights = Array(numCols).fill(0);
            const unmappedVisible = [];

            directFieldNodes.forEach(node => {
              const fn = extractChildFieldname(node);
              if (!fn) return;
              const snk = toSnake(fn).toLowerCase();
              const nrm = normToken(fn);
              const fProp = getFieldProperty(fn, {});

              if (fProp.hidden) {
                node.style.setProperty('display', 'none', 'important');
                node.setAttribute('data-custom-field-hidden', 'true');
                node.style.removeProperty('grid-column');
                node.style.removeProperty('grid-row');
                return;
              }

              if (node.getAttribute('data-custom-field-hidden') === 'true') {
                node.style.removeProperty('display');
                node.removeAttribute('data-custom-field-hidden');
              }

              node.style.setProperty('width', '100%', 'important');
              node.style.setProperty('max-width', '100%', 'important');
              node.style.setProperty('min-width', '0', 'important');
              node.style.setProperty('box-sizing', 'border-box', 'important');

              const pos = fieldPosMap.get(snk) || fieldPosMap.get(nrm);
              if (!pos) {
                unmappedVisible.push(node);
                return;
              }

              // Keep Table fields spanning full grid width so child tables are never squished into a narrow column
              const isTableNode = node.getAttribute('data-fieldtype') === 'Table' || Boolean(node.querySelector('table'));
              if (isTableNode) {
                node.style.removeProperty('order');
                node.style.setProperty('grid-column', '1 / -1', 'important');
                node.style.setProperty('grid-row', String(pos.row), 'important');
                return;
              }

              colHeights[pos.col - 1] = Math.max(colHeights[pos.col - 1], pos.row);
              node.setAttribute('data-custom-column-override', 'true');
              node.setAttribute('data-custom-column', `col_${pos.col - 1}`);

              if (isWrappedMode) {
                node.style.setProperty('grid-column', 'auto', 'important');
                node.style.setProperty('grid-row', 'auto', 'important');
                node.style.setProperty('order', String(pos.seqOrder), 'important');
              } else {
                node.style.removeProperty('order');
                node.style.setProperty('grid-column', String(pos.col), 'important');
                node.style.setProperty('grid-row', String(pos.row), 'important');
              }
            });

            unmappedVisible.forEach((node, extraIdx) => {
              node.style.setProperty('width', '100%', 'important');
              node.style.setProperty('max-width', '100%', 'important');
              node.style.setProperty('min-width', '0', 'important');
              node.style.setProperty('box-sizing', 'border-box', 'important');

              if (isWrappedMode) {
                node.style.setProperty('grid-column', 'auto', 'important');
                node.style.setProperty('grid-row', 'auto', 'important');
                node.style.setProperty('order', String(1000 + extraIdx), 'important');
                return;
              }
              let shortestCol = 0;
              for (let c = 1; c < numCols; c++) {
                if (colHeights[c] < colHeights[shortestCol]) {
                  shortestCol = c;
                }
              }
              colHeights[shortestCol] += 1;
              node.setAttribute('data-custom-column-override', 'true');
              node.setAttribute('data-custom-column', `col_${shortestCol}`);
              node.style.removeProperty('order');
              node.style.setProperty('grid-column', String(shortestCol + 1), 'important');
              node.style.setProperty('grid-row', String(colHeights[shortestCol]), 'important');
            });
          });
        });

        // 4. Preserve & position live original Table blocks according to Customize Form layout (without altering their UI/CSS/handlers)
        const configuredTableEntries = [];
        sections.forEach((sec, secIdx) => {
          (sec?.fields || []).forEach((f, fIdx) => {
            if (f && String(f.fieldtype || '').toLowerCase() === 'table') {
              configuredTableEntries.push({ sec, secIdx, field: f, fieldIdx: fIdx });
            }
          });
        });

        if (configuredTableEntries.length > 0) {
          const domTables = Array.from(document.querySelectorAll('table')).filter(
            tbl => !tbl.closest('.cfm-modal-backdrop, .universal-col-modal')
          );

          const liveTableBlocks = domTables.map((tbl, tIdx) => {
            const wrapper = tbl.closest('.pl-table-wrapper, .table-wrapper, .table-scroll-container, [data-fieldtype="Table"]') || tbl;
            const nodes = [wrapper];
            const nextSib = wrapper.nextElementSibling;
            if (
              nextSib &&
              !nextSib.querySelector('table') &&
              !nextSib.matches('[data-section], [data-section-key]') &&
              (
                String(nextSib.className || '').toLowerCase().includes('table-footer') ||
                String(nextSib.className || '').toLowerCase().includes('footer') ||
                /\badd row\b|\badd multiple\b/i.test(nextSib.textContent || '')
              )
            ) {
              nodes.push(nextSib);
            }
            const secEl = wrapper.closest('[data-section], [data-section-key], .clp-section-card');
            const secKeyAttr = secEl?.getAttribute('data-section') || secEl?.getAttribute('data-section-key') || '';
            const cardTitle = secEl?.querySelector('.pl-section-title, .section-title, .so-card-title, .clp-section-title, h3, h4')?.textContent?.trim() || '';
            const rawFn = wrapper.getAttribute('data-fieldname') || tbl.getAttribute('data-fieldname') || tbl.getAttribute('id') || secKeyAttr || `table_${tIdx}`;
            return {
              tbl,
              wrapper,
              nodes,
              secEl,
              secKeyAttr,
              cardTitle,
              fnNorm: normToken(rawFn),
              secNorm: normToken(secKeyAttr),
              titleNorm: normToken(cardTitle)
            };
          });

          const usedBlocks = new Set();
          configuredTableEntries.forEach(({ sec, field, fieldIdx }) => {
            const fProp = getFieldProperty(field.fieldname, field);
            const fNorm = normToken(field.fieldname);
            const fOrigSecNorm = normToken(field.section_key || '');
            const fLabelNorm = normToken(field.label || '');

            const matchedBlock = liveTableBlocks.find((b) => {
              if (usedBlocks.has(b)) return false;
              return (
                (fNorm && (b.fnNorm === fNorm || matchesFieldname(b.fnNorm, field.fieldname))) ||
                (fOrigSecNorm && b.secNorm === fOrigSecNorm) ||
                (fLabelNorm && b.titleNorm && (b.titleNorm === fLabelNorm || b.titleNorm.includes(fLabelNorm) || fLabelNorm.includes(b.titleNorm)))
              );
            });
            if (!matchedBlock) return;
            usedBlocks.add(matchedBlock);

            const isHidden = Boolean(fProp.hidden || field.hidden);
            matchedBlock.nodes.forEach((n) => {
              if (isHidden) {
                n.style.setProperty('display', 'none', 'important');
                n.setAttribute('data-custom-field-hidden', 'true');
              } else if (n.getAttribute('data-custom-field-hidden') === 'true') {
                n.style.removeProperty('display');
                n.removeAttribute('data-custom-field-hidden');
              }
            });
            if (isHidden) return;

            // Find target section DOM element for this Table field
            const targetSecEl = sectionElements.find((el) => {
              const k = el.getAttribute('data-section') || el.getAttribute('data-section-key') || '';
              const lbl = el.getAttribute('data-section-label') || el.querySelector('.clp-section-title, .so-card-title, .pl-section-title, h3, h4')?.textContent?.trim() || '';
              const m = findConfiguredSectionForDom(k, lbl);
              return m && m.sec && normToken(m.sec.key) === normToken(sec.key);
            });

            if (targetSecEl && matchedBlock.secEl && targetSecEl !== matchedBlock.secEl) {
              const targetContainer = targetSecEl.querySelector('.clp-section-body, .so-card-body, .pl-form-container') || targetSecEl;
              const markerKey = fNorm || `tbl_${usedBlocks.size}`;
              const existingMarker = document.querySelector(`[data-table-origin-marker="${markerKey}"]`);
              if (!existingMarker && matchedBlock.wrapper.parentNode) {
                const marker = document.createElement('span');
                marker.setAttribute('data-table-origin-marker', markerKey);
                marker.style.display = 'none';
                matchedBlock.wrapper.parentNode.insertBefore(marker, matchedBlock.wrapper);
              }
              matchedBlock.nodes.forEach((n) => {
                n.setAttribute('data-relocated-table', markerKey);
                if (n.parentNode !== targetContainer) {
                  targetContainer.appendChild(n);
                }
                if (targetContainer.getAttribute('data-custom-grid-override') === 'true' || window.getComputedStyle(targetContainer).display === 'grid') {
                  n.style.setProperty('grid-column', '1 / -1', 'important');
                }
              });
            } else {
              // Same section: preserve order if inside a customized grid
              matchedBlock.nodes.forEach((n) => {
                const p = n.parentElement;
                if (p && (p.getAttribute('data-custom-grid-override') === 'true' || window.getComputedStyle(p).display === 'grid')) {
                  n.style.setProperty('grid-column', '1 / -1', 'important');
                  n.style.setProperty('order', String((fieldIdx + 1) * 10), 'important');
                }
              });
            }
          });
        }

        // Reorder step items / tabs in stepper bar to match custom section order or custom tab order
        const stepItems = Array.from(document.querySelectorAll(
          '.clp-step-item, .so-step-btn, .nav-tab, button[role="tab"], div[role="tab"], a[role="tab"], .step-item'
        )).filter(el => !el.closest('.cfm-modal-backdrop, .universal-col-modal'));

        if (stepItems.length > 0) {
          const customTabs = Array.isArray(metadata?.tabs) ? metadata.tabs : [];

          // Group step items by their parent container
          const parentMap = new Map();
          stepItems.forEach((el) => {
            const p = el.parentElement;
            if (!p) return;
            if (!parentMap.has(p)) parentMap.set(p, []);
            parentMap.get(p).push(el);
          });

          parentMap.forEach((groupItems, parentEl) => {
            if (groupItems.length < 2) return;

            const itemsWithOrder = groupItems.map((stepEl, origIdx) => {
              const badgeEl = stepEl.querySelector(
                '.clp-step-badge, .so-step-num, .badge, .step-number, .step-badge, .number-badge, .clp-section-number-badge'
              );
              const titleEl = stepEl.querySelector(
                '.clp-step-title, .so-step-title, .nav-link, .tab-title, .step-title, .title, span:not(.clp-step-badge):not(.so-step-num):not(.badge):not(.step-number)'
              );

              let rawText = (titleEl?.textContent || stepEl.textContent || '').trim();
              if (badgeEl && (!titleEl || titleEl === stepEl)) {
                const bText = badgeEl.textContent.trim();
                if (rawText.startsWith(bText)) {
                  rawText = rawText.slice(bText.length).trim();
                }
              }
              const cleanText = rawText.replace(/^\d+[\s.:\-_]*/, '').trim();
              const stepId = stepEl.getAttribute('data-step') || stepEl.getAttribute('data-tab') || stepEl.id || '';

              const idNorm = normToken(stepId);
              const cleanNorm = normToken(cleanText);
              const rawNorm = normToken(rawText).replace(/^\d+/, '');
              const wholeNorm = normToken(stepEl.textContent).replace(/^\d+/, '');

              let targetOrder = -1;
              if (customTabs.length > 0) {
                const tIdx = customTabs.findIndex(t => {
                  const tKey = normToken(t.id || t.key || '');
                  const tLabel = normToken(t.label || t.title || '');
                  return (
                    (idNorm && (idNorm === tKey || idNorm === tLabel)) ||
                    (cleanNorm && (cleanNorm === tLabel || cleanNorm === tKey)) ||
                    (rawNorm && (rawNorm === tLabel || rawNorm === tKey)) ||
                    (wholeNorm && (wholeNorm === tLabel || wholeNorm === tKey))
                  );
                });
                if (tIdx !== -1) {
                  targetOrder = tIdx;
                }
              }

              if (targetOrder === -1) {
                const matchedSec = findConfiguredSectionForDom(stepId, cleanText || rawText);
                if (matchedSec && matchedSec.sec) {
                  const sOrder = matchedSec.sec.section_order ?? matchedSec.sec.order ?? (matchedSec.idx + 1);
                  targetOrder = Number(sOrder) - 1;
                }
              }

              return {
                stepEl,
                badgeEl,
                targetOrder,
                origIdx
              };
            });

            const hasAnyTarget = itemsWithOrder.some(i => i.targetOrder !== -1);
            if (!hasAnyTarget) return;

            const sorted = [...itemsWithOrder].sort((a, b) => {
              const ordA = a.targetOrder !== -1 ? a.targetOrder : 9999 + a.origIdx;
              const ordB = b.targetOrder !== -1 ? b.targetOrder : 9999 + b.origIdx;
              return ordA - ordB;
            });

            // Ensure parent container supports flex ordering
            const computedParent = typeof window !== 'undefined' ? window.getComputedStyle(parentEl).display : '';
            if (computedParent !== 'flex' && computedParent !== 'inline-flex' && computedParent !== 'grid') {
              parentEl.style.display = 'flex';
              parentEl.setAttribute('data-custom-flex-parent', 'true');
            }

            sorted.forEach((item, newIdx) => {
              const { stepEl, badgeEl, origIdx } = item;
              if (!stepEl.hasAttribute('data-orig-index')) {
                stepEl.setAttribute('data-orig-index', String(origIdx));
              }
              if (badgeEl && !badgeEl.hasAttribute('data-orig-badge') && !badgeEl.querySelector('svg') && badgeEl.childElementCount === 0) {
                badgeEl.setAttribute('data-orig-badge', badgeEl.textContent.trim());
              }

              // Use CSS flex order only (never parentEl.appendChild) so React's virtual DOM ownership stays intact
              stepEl.style.order = String(newIdx + 1);
              stepEl.setAttribute('data-custom-order-override', 'true');

              // Update sequential badge numbers only for plain numeric badges (never overwrite icons)
              if (badgeEl && !badgeEl.querySelector('svg') && badgeEl.childElementCount === 0) {
                badgeEl.textContent = String(newIdx + 1).padStart(2, '0');
              }
            });
          });
        }

        syncCustomGridContainmentStyles(
          Boolean(document.querySelector('[data-custom-grid-override="true"]'))
        );
      } finally {
        isApplying = false;
      }
    };

    const scheduleApply = () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        rafId = null;
        applyColumnLayoutEngine();
      });
    };

    applyColumnLayoutEngine();
    scheduleApply();

    const handleResize = () => scheduleApply();
    if (typeof window !== 'undefined') {
      window.addEventListener('resize', handleResize);
    }

    let observer = null;
    if (hasSavedLayout && !layoutRestored && typeof MutationObserver !== 'undefined' && document.body) {
      observer = new MutationObserver((mutations) => {
        if (isApplying) return;
        const hasRelevantAddition = mutations.some(m =>
          m.type === 'childList' &&
          Array.from(m.addedNodes).some(n =>
            n.nodeType === 1 &&
            !n.closest?.('.cfm-modal-backdrop') &&
            (n.matches?.('[data-section], [data-section-key], [data-fieldname]') || n.querySelector?.('[data-section], [data-fieldname]'))
          )
        );
        if (hasRelevantAddition) {
          scheduleApply();
        }
      });
      observer.observe(document.body, { childList: true, subtree: true });
    }

    return () => {
      isDestroyed = true;
      if (activeDomSyncOwners.get(cleanDt) === myToken) {
        activeDomSyncOwners.delete(cleanDt);
      }
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (typeof window !== 'undefined') {
        window.removeEventListener('resize', handleResize);
      }
      if (observer) observer.disconnect();
      cleanupLegacyDomStyles();
    };
  }, [doctype, cleanDt, skipDomSync, isChildTable, hasSavedLayout, layoutRestored, sections, propertyOverrides, getFieldProperty, metadata]);

  // Global Child Table Editing Row Modal Sync:
  // Automatically reflects saved child DocType customizations (added, edited, hidden, reordered fields)
  // in ANY existing bespoke "Editing Row" modal without modifying individual row-modal components.
  useEffect(() => {
    if (isChildTable || typeof document === 'undefined') return;
    const childTables = Array.isArray(metadata?.child_tables) ? metadata.child_tables : [];
    if (childTables.length === 0) return;

    let lastClickedTableCtx = null;
    const rowCustomValuesStore = new Map(); // `${childDt}::${rowKey}` -> { [fn]: val }

    const handleTableClickCapture = (e) => {
      const tbl = e.target?.closest?.('table');
      if (!tbl || tbl.closest('.cfm-modal-backdrop, .universal-col-modal')) return;
      const wrapper = tbl.closest('[data-fieldname][data-fieldtype="Table"], [data-section], [data-section-key], .clp-section-card');
      const rawFn = wrapper?.getAttribute('data-fieldname') || tbl.getAttribute('data-fieldname') || tbl.getAttribute('id') || wrapper?.getAttribute('data-section') || '';
      const titleEl = wrapper?.querySelector('.clp-section-title, .so-card-title, .pl-section-title, h3, h4');
      lastClickedTableCtx = {
        fnNorm: normToken(rawFn),
        labelNorm: normToken(titleEl?.textContent || '')
      };
    };

    const resolveTargetChildDoctype = () => {
      if (childTables.length === 1) return childTables[0]?.target_doctype || null;
      if (lastClickedTableCtx) {
        const matched = childTables.find((ct) => {
          const ctFn = normToken(ct.fieldname);
          const ctLbl = normToken(ct.label);
          return (
            (lastClickedTableCtx.fnNorm && (ctFn === lastClickedTableCtx.fnNorm || lastClickedTableCtx.fnNorm.includes(ctFn))) ||
            (lastClickedTableCtx.labelNorm && ctLbl && (ctLbl === lastClickedTableCtx.labelNorm || lastClickedTableCtx.labelNorm.includes(ctLbl)))
          );
        });
        if (matched?.target_doctype) return matched.target_doctype;
      }
      return childTables[0]?.target_doctype || null;
    };

    const fetchChildMeta = async (childDt) => {
      const scopedKey = getScopedCacheKey(childDt);
      if (scopedKey && docTypeMetadataCache.has(scopedKey)) {
        return docTypeMetadataCache.get(scopedKey);
      }
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}/customisation/resolve/${encodeURIComponent(childDt)}`, {
        cache: 'no-store',
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      if (!res.ok) return null;
      const data = await res.json();
      if (scopedKey && data) docTypeMetadataCache.set(scopedKey, data);
      return data;
    };

    const applyToEditingRowModal = async (modalRoot) => {
      if (!modalRoot || modalRoot.getAttribute('data-crm-child-synced') === 'true') return;
      const headingMatch = (modalRoot.innerText || '').match(/Editing\s+Row\s*#?(\d+)/i);
      if (!headingMatch) return;
      modalRoot.setAttribute('data-crm-child-synced', 'true');

      const childDt = resolveTargetChildDoctype();
      if (!childDt) return;
      const childMeta = await fetchChildMeta(childDt);
      if (!childMeta) return;

      const overrides = childMeta.property_overrides || {};
      const customFieldsList = Array.isArray(childMeta.custom_fields) ? childMeta.custom_fields : [];
      const savedSecs = Array.isArray(childMeta.sections) ? childMeta.sections : [];

      // Build ordered list of fields from saved layout / sections + custom_fields
      const orderedFields = [];
      const seenFns = new Set();
      const pushCf = (f) => {
        if (!f || !f.fieldname) return;
        const fn = toSnake(f.fieldname).toLowerCase();
        if (seenFns.has(fn)) return;
        seenFns.add(fn);
        const ov = overrides[fn] || overrides[normToken(fn)] || {};
        orderedFields.push({
          ...f,
          fieldname: fn,
          label: ov.label !== undefined ? ov.label : (f.label || fn),
          fieldtype: ov.fieldtype || f.fieldtype || 'Data',
          options: ov.options !== undefined ? ov.options : (f.options ?? ''),
          placeholder: ov.placeholder !== undefined ? ov.placeholder : (f.placeholder ?? ''),
          default_value: ov.default_value !== undefined ? ov.default_value : (f.default_value ?? ''),
          hidden: ov.hidden !== undefined ? Boolean(ov.hidden) : Boolean(f.hidden),
          read_only: ov.read_only !== undefined ? Boolean(ov.read_only) : Boolean(f.read_only),
          required: ov.required !== undefined ? Boolean(ov.required) : Boolean(f.required),
          is_custom: Boolean(f.is_custom)
        });
      };
      savedSecs.forEach((s) => (s?.fields || []).forEach(pushCf));
      customFieldsList.forEach((cf) => pushCf({ ...cf, is_custom: true }));

      // 1. Apply hidden / label / read_only overrides to matching existing field groups in the modal
      const fieldGroups = Array.from(modalRoot.querySelectorAll('.cr-fg, .form-group, .clp-form-group'));
      const matchedCustomFns = new Set();
      fieldGroups.forEach((fg) => {
        const lblEl = fg.querySelector('label, .cr-label, .clp-label');
        const ctrlEl = fg.querySelector('input, select, textarea');
        const ctrlName = ctrlEl?.getAttribute('name') || fg.getAttribute('data-fieldname') || '';
        const lblNorm = normToken((lblEl?.textContent || '').replace(/\*/g, ''));
        const nameNorm = normToken(ctrlName);
        const match = orderedFields.find(
          (f) => (nameNorm && normToken(f.fieldname) === nameNorm) || (lblNorm && normToken(f.label) === lblNorm)
        );
        if (!match) return;
        if (match.is_custom) matchedCustomFns.add(match.fieldname);
        if (match.hidden) {
          fg.style.setProperty('display', 'none', 'important');
        } else {
          if (lblEl && match.label) {
            lblEl.textContent = match.label + (match.required ? ' *' : '');
          }
          if (ctrlEl && match.read_only) {
            ctrlEl.disabled = true;
          }
        }
      });

      // 2. Render any newly added custom child fields not already present in the modal
      const unrenderedCustom = orderedFields.filter(
        (f) => f.is_custom && !f.hidden && !matchedCustomFns.has(f.fieldname)
      );
      if (unrenderedCustom.length === 0) return;

      const bodyContainer =
        modalRoot.querySelector('.cr-body') ||
        modalRoot.querySelector('[style*="overflow"]') ||
        modalRoot;
      if (!bodyContainer || bodyContainer.querySelector('[data-crm-injected-child-fields="true"]')) return;

      const rowKey = `${childDt}::row_${headingMatch[1]}`;
      const rowVals = rowCustomValuesStore.get(rowKey) || {};
      rowCustomValuesStore.set(rowKey, rowVals);

      const secDiv = document.createElement('div');
      secDiv.setAttribute('data-crm-injected-child-fields', 'true');
      secDiv.style.cssText = 'margin-top:16px;padding-top:14px;border-top:1px solid rgba(148,163,184,0.28);';

      const secTitle = document.createElement('div');
      secTitle.textContent = 'Custom Fields';
      secTitle.style.cssText = 'font-size:13px;font-weight:700;margin-bottom:12px;color:inherit;';
      secDiv.appendChild(secTitle);

      const gridDiv = document.createElement('div');
      gridDiv.style.cssText = 'display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px 16px;';

      unrenderedCustom.forEach((cf) => {
        const fg = document.createElement('div');
        fg.style.cssText = 'display:flex;flex-direction:column;gap:5px;min-width:0;';
        const lbl = document.createElement('label');
        lbl.style.cssText = 'font-size:12px;font-weight:600;color:inherit;opacity:0.85;';
        lbl.textContent = cf.label + (cf.required ? ' *' : '');
        fg.appendChild(lbl);

        const initialVal = rowVals[cf.fieldname] !== undefined ? rowVals[cf.fieldname] : (cf.default_value ?? '');
        let inputEl;
        if (cf.fieldtype === 'Select') {
          inputEl = document.createElement('select');
          const emptyOpt = document.createElement('option');
          emptyOpt.value = '';
          emptyOpt.textContent = 'Select...';
          inputEl.appendChild(emptyOpt);
          String(cf.options || '').split('\n').map((o) => o.trim()).filter(Boolean).forEach((optText) => {
            const opt = document.createElement('option');
            opt.value = optText;
            opt.textContent = optText;
            inputEl.appendChild(opt);
          });
          inputEl.value = initialVal;
        } else if (['Text', 'Small Text', 'Long Text', 'Text Editor'].includes(cf.fieldtype)) {
          inputEl = document.createElement('textarea');
          inputEl.rows = 2;
          inputEl.value = initialVal;
          fg.style.gridColumn = '1 / -1';
        } else if (cf.fieldtype === 'Check' || cf.fieldtype === 'Checkbox') {
          inputEl = document.createElement('input');
          inputEl.type = 'checkbox';
          inputEl.checked = Boolean(initialVal);
          inputEl.style.cssText = 'width:16px;height:16px;accent-color:#00A878;';
        } else {
          inputEl = document.createElement('input');
          inputEl.type = cf.fieldtype === 'Date' ? 'date' : cf.fieldtype === 'Datetime' ? 'datetime-local' : ['Int', 'Float', 'Currency', 'Percent'].includes(cf.fieldtype) ? 'number' : 'text';
          inputEl.value = initialVal;
        }

        if (inputEl.type !== 'checkbox') {
          inputEl.style.cssText = 'width:100%;padding:7px 10px;border-radius:6px;border:1px solid rgba(148,163,184,0.45);background:transparent;color:inherit;font-size:13px;box-sizing:border-box;';
          if (cf.placeholder) inputEl.placeholder = cf.placeholder;
        }
        if (cf.read_only) inputEl.disabled = true;
        inputEl.addEventListener('input', () => {
          rowVals[cf.fieldname] = inputEl.type === 'checkbox' ? inputEl.checked : inputEl.value;
        });
        inputEl.addEventListener('change', () => {
          rowVals[cf.fieldname] = inputEl.type === 'checkbox' ? inputEl.checked : inputEl.value;
        });
        fg.appendChild(inputEl);
        gridDiv.appendChild(fg);
      });

      secDiv.appendChild(gridDiv);
      bodyContainer.appendChild(secDiv);
    };

    document.addEventListener('click', handleTableClickCapture, true);
    const modalObserver = new MutationObserver((mutations) => {
      mutations.forEach((m) => {
        if (m.type !== 'childList') return;
        m.addedNodes.forEach((node) => {
          if (node.nodeType !== 1 || node.closest?.('.cfm-modal-backdrop')) return;
          const candidate = node.matches?.('.cr-modal-content, .cr-modal-overlay, [role="dialog"]')
            ? node
            : node.querySelector?.('.cr-modal-content, [role="dialog"]') || node;
          if (/Editing\s+Row\s*#\d+/i.test(candidate.innerText || '')) {
            applyToEditingRowModal(candidate);
          }
        });
      });
    });
    modalObserver.observe(document.body, { childList: true, subtree: true });

    return () => {
      document.removeEventListener('click', handleTableClickCapture, true);
      modalObserver.disconnect();
    };
  }, [isChildTable, metadata]);

  return {

    loading,

    error,

    doctype,

    fields,

    sections,

    tabs: metadata?.tabs || [],

    savedTabs: metadata?.tabs || [],

    customFields,

    layout: sanitizedSavedLayout,

    savedLayout: sanitizedSavedLayout,

    hasSavedLayout,

    has_saved_layout: hasSavedLayout,

    metadata,

    schemaVersion: metadata?.schema_version ?? 1,

    layoutVersion: metadata?.layout_version ?? 1,

    layoutRevision: metadata?.layout_revision ?? 0,

    layoutType: metadata?.layout_type || 'legacy',

    companionFields: metadata?.companion_fields || {},

    widgets: metadata?.widgets || {},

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

    refresh: forceRefreshMetadata,
    refreshCustomization: forceRefreshMetadata,
    refreshLayout: forceRefreshMetadata,
    refreshCustomLayout: forceRefreshMetadata,
    refetchCustomFields: forceRefreshMetadata,
    refetchCustomization: forceRefreshMetadata,
    refetch: forceRefreshMetadata,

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

    doesSectionBelongToTab,

    getSectionsForTab,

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

