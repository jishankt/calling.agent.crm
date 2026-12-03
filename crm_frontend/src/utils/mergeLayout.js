/**
 * Normalizes fieldnames, section keys, or labels for comparison:
 * lowercase and strip every non-alphanumeric character (e.g. firstName == first_name).
 *
 * @param {string} str
 * @returns {string}
 */
function normalizeKey(str) {
  if (!str) return '';
  return String(str).toLowerCase().replace(/[^a-z0-9]/g, '');
}

/**
 * Merge an in-code base layout with a saved layout and custom fields.
 *
 * Rules:
 * 1. Treat null / non-array inputs as empty arrays.
 * 2. "Known" fields = every field in base plus every custom field.
 * 3. Sort saved sections by section_order (missing = 0).
 * 4. For each saved section: keep its fields in saved order, but drop any field that
 *    is not known (removed from code) and drop duplicates (a field may be placed only
 *    once across all sections). Output section = { ...matching base section (same key), ...saved section, fields: filtered list }.
 * 5. For each base section: if not in the output yet, add it with a copy of its fields.
 *    Then append every base field not yet placed.
 * 6. For each custom field not yet placed: put it in the output section whose key or label
 *    matches custom_field.section (normalized). If none matches, use a section with key
 *    "custom_fields" (create it with label "Custom Fields", columns 2 if missing).
 *    Add it as { fieldname, label, fieldtype, options, required, read_only, is_custom: true }.
 * 7. Return the output sections.
 *
 * Does not mutate inputs.
 *
 * @param {Array<Object>} [base]
 * @param {Array<Object>} [saved]
 * @param {Array<Object>} [customFields]
 * @returns {Array<Object>}
 */
export function mergeLayout(base, saved, customFields) {
  // Rule 1: Treat null / non-array inputs as empty arrays.
  const safeBase = Array.isArray(base) ? base : [];
  const safeSaved = Array.isArray(saved) ? saved : [];
  const safeCustomFields = Array.isArray(customFields) ? customFields : [];

  // Build base lookup by normalized section key
  const baseSectionMap = new Map();
  safeBase.forEach(sec => {
    if (sec && sec.key) {
      baseSectionMap.set(normalizeKey(sec.key), sec);
    }
  });

  // Rule 2: "Known" fields = every field in base plus every custom field.
  const knownFieldsMap = new Map();
  safeBase.forEach(sec => {
    (sec.fields || []).forEach(f => {
      const fn = f?.fieldname || f?.key;
      if (fn) {
        const norm = normalizeKey(fn);
        if (!knownFieldsMap.has(norm)) {
          knownFieldsMap.set(norm, { ...f, fieldname: fn });
        }
      }
    });
  });

  safeCustomFields.forEach(cf => {
    const fn = cf?.fieldname || cf?.key;
    if (fn) {
      const norm = normalizeKey(fn);
      if (!knownFieldsMap.has(norm)) {
        knownFieldsMap.set(norm, {
          fieldname: fn,
          label: cf.label || fn,
          fieldtype: cf.fieldtype || 'Data',
          options: cf.options || '',
          placeholder: cf.placeholder || '',
          default_value: cf.default_value ?? '',
          required: Boolean(cf.required),
          read_only: Boolean(cf.read_only),
          custom_column: cf.custom_column || null,
          section: cf.section || null,
          is_custom: true
        });
      }
    }
  });

  // Set to track placed fields across all sections
  const placedFields = new Set();
  const outputSections = [];

  // Rule 3: Sort saved sections by section_order (preserve saved array sequence if order not specified).
  const sortedSaved = [...safeSaved].sort((a, b) => {
    const orderA = a?.section_order ?? a?.order;
    const orderB = b?.section_order ?? b?.order;
    if (orderA !== undefined && orderA !== null && orderB !== undefined && orderB !== null) {
      return Number(orderA) - Number(orderB);
    }
    return 0;
  });

  // Rule 4: Process saved sections
  sortedSaved.forEach(savedSec => {
    if (!savedSec) return;
    const normSecKey = normalizeKey(savedSec.key);
    const matchingBaseSec = baseSectionMap.get(normSecKey) || {};

    const filteredFields = [];
    (savedSec.fields || []).forEach(f => {
      const fn = f?.fieldname || f?.key;
      if (!fn) return;
      const normFn = normalizeKey(fn);

      // Drop if not known or already placed
      if (knownFieldsMap.has(normFn) && !placedFields.has(normFn)) {
        placedFields.add(normFn);
        const knownDef = knownFieldsMap.get(normFn);
        // Canonical in-code fieldname takes precedence so form state handlers (e.g. firstName) match
        const canonicalFieldname = knownDef?.fieldname || fn;
        const resolvedIsCustom = Boolean(f.is_custom || f.isCustom || knownDef?.is_custom);
        const keepSavedColumn = Boolean(
          savedSec?.is_columns_customized ||
          savedSec?.is_layout_customized ||
          savedSec?.is_custom ||
          resolvedIsCustom
        );
        filteredFields.push({
          ...f,
          fieldname: canonicalFieldname,
          is_custom: resolvedIsCustom,
          custom_column: keepSavedColumn ? (f.custom_column || knownDef?.custom_column || null) : (knownDef?.custom_column || null)
        });
      }
    });

    const resolvedOrder = savedSec?.section_order ?? savedSec?.order ?? (matchingBaseSec?.section_order ?? matchingBaseSec?.order);

    outputSections.push({
      ...matchingBaseSec,
      ...savedSec,
      tab: savedSec.tab || matchingBaseSec.tab || null,
      tab_key: savedSec.tab_key || matchingBaseSec.tab_key || null,
      section_order: resolvedOrder,
      order: resolvedOrder,
      columns: Math.max(1, parseInt(savedSec.columns, 10) || parseInt(matchingBaseSec.columns, 10) || 2),
      parent_key: savedSec.parent_key || matchingBaseSec.parent_key || null,
      is_sub_section: Boolean(savedSec.is_sub_section || savedSec.parent_key || matchingBaseSec.is_sub_section || matchingBaseSec.parent_key),
      fields: filteredFields
    });
  });

  // Rule 5: For each base section: if no saved layout exists, add it with a copy of its fields.
  // If a saved layout exists, do not re-add base sections that the user removed or merged.
  safeBase.forEach(baseSec => {
    if (!baseSec) return;
    const normSecKey = normalizeKey(baseSec.key);
    let targetOutSec = outputSections.find(s => normalizeKey(s.key) === normSecKey);

    if (!targetOutSec) {
      if (safeSaved.length > 0) {
        return;
      }
      targetOutSec = {
        ...baseSec,
        fields: []
      };
      outputSections.push(targetOutSec);
    }

    // Append base fields not yet placed
    (baseSec.fields || []).forEach(f => {
      const fn = f?.fieldname || f?.key;
      if (!fn) return;
      const normFn = normalizeKey(fn);
      if (!placedFields.has(normFn)) {
        placedFields.add(normFn);
        targetOutSec.fields.push({ ...f, fieldname: fn });
      }
    });
  });

  // Rule 6: For each custom field not yet placed: put it in the output section whose key or label matches custom_field.section.
  // If none matches, use a section with key "custom_fields" (create it with label "Custom Fields", columns 2 if missing).
  safeCustomFields.forEach(cf => {
    const fn = cf?.fieldname || cf?.key;
    if (!fn) return;
    const normFn = normalizeKey(fn);
    if (placedFields.has(normFn)) return;

    const normTargetSec = normalizeKey(cf.section);
    let matchedSec = null;
    if (normTargetSec) {
      matchedSec = outputSections.find(s => normalizeKey(s.key) === normTargetSec || normalizeKey(s.label) === normTargetSec);
    }

    if (!matchedSec) {
      matchedSec = outputSections.find(s => normalizeKey(s.key) === 'customfields');
      if (!matchedSec) {
        matchedSec = {
          key: 'custom_fields',
          label: 'Custom Fields',
          columns: 2,
          fields: []
        };
        outputSections.push(matchedSec);
      }
    }

    placedFields.add(normFn);
    matchedSec.fields.push({
      fieldname: fn,
      label: cf.label || fn,
      fieldtype: cf.fieldtype || 'Data',
      options: cf.options || '',
      placeholder: cf.placeholder || '',
      default_value: cf.default_value ?? '',
      required: Boolean(cf.required),
      read_only: Boolean(cf.read_only),
      custom_column: cf.custom_column || null,
      is_custom: true
    });
  });

  // Rule 7: Return the output sections with normalized sequential order.
  return outputSections.map((sec, idx) => ({
    ...sec,
    section_order: sec.section_order ?? (idx + 1),
    order: sec.order ?? sec.section_order ?? (idx + 1)
  }));
}

export function sanitizeLeadSavedLayout(savedSections, baseSections = []) {
  if (!Array.isArray(savedSections) || savedSections.length === 0) return savedSections;
  const syntheticAlias = {
    primary_details: 'main_info',
    lead_details: 'main_info',
    contact_address: 'contact_info',
    more_info: 'additional_info',
    additional_information: 'additional_info',
    financial_details: 'main_info'
  };
  const baseKeys = new Set((baseSections || []).map(s => String(s?.key || '').toLowerCase()).filter(Boolean));
  const hasAnyBase = savedSections.some(s => baseKeys.has(String(s?.key || '').toLowerCase()));
  const mergedByTarget = new Map();
  const rescuedFromSynthetic = [];

  savedSections.forEach(s => {
    if (!s || typeof s !== 'object') return;
    const kLow = String(s.key || '').toLowerCase();
    const isSynthetic = Boolean(syntheticAlias[kLow]);

    if (hasAnyBase && isSynthetic) {
      const targetKey = syntheticAlias[kLow];
      const customOnlyFields = (s.fields || []).filter(f => Boolean(f?.is_custom || f?.isCustom));
      if (customOnlyFields.length > 0) {
        rescuedFromSynthetic.push({ targetKey, s, customOnlyFields });
      }
      return;
    }

    const targetKey = (!hasAnyBase && isSynthetic)
      ? syntheticAlias[kLow]
      : (baseKeys.has(kLow) || s.is_custom || !isSynthetic ? s.key : null);
    if (!targetKey) return;
    if (!mergedByTarget.has(targetKey)) {
      const baseMatch = (baseSections || []).find(b => b.key === targetKey);
      mergedByTarget.set(targetKey, {
        ...s,
        key: targetKey,
        label: baseMatch ? (isSynthetic ? baseMatch.label : (s.label || baseMatch.label)) : s.label,
        fields: [...(s.fields || [])]
      });
    } else {
      const existing = mergedByTarget.get(targetKey);
      const seen = new Set(existing.fields.map(f => String(f?.fieldname || '').toLowerCase()));
      (s.fields || []).forEach(f => {
        const fn = String(f?.fieldname || '').toLowerCase();
        if (fn && !seen.has(fn)) {
          seen.add(fn);
          existing.fields.push(f);
        }
      });
    }
  });

  if (rescuedFromSynthetic.length > 0) {
    // Ensure canonical base sections exist in baseSections order before attaching rescued custom fields
    (baseSections || []).forEach(b => {
      if (b?.key && !mergedByTarget.has(b.key)) {
        mergedByTarget.set(b.key, { ...b, fields: [...(b.fields || [])] });
      }
    });
    rescuedFromSynthetic.forEach(({ targetKey, s, customOnlyFields }) => {
      if (!mergedByTarget.has(targetKey)) {
        mergedByTarget.set(targetKey, { ...s, key: targetKey, fields: [...customOnlyFields] });
        return;
      }
      const existing = mergedByTarget.get(targetKey);
      const seen = new Set(existing.fields.map(f => String(f?.fieldname || '').toLowerCase()));
      customOnlyFields.forEach(f => {
        const fn = String(f?.fieldname || '').toLowerCase();
        if (fn && !seen.has(fn)) {
          seen.add(fn);
          existing.fields.push(f);
        }
      });
    });
  }

  return Array.from(mergedByTarget.values());
}

export default mergeLayout;
