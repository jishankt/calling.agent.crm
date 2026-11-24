import { toSnake } from './metaEngine';

/**
 * Universal Global Layout Discovery Engine.
 *
 * Inspects the actual rendered React DOM tree of any bespoke DocType form
 * and extracts its living layout structure in exact DOM document tree order:
 * - Sections and tabs (identified by [data-section]) in DOM order.
 * - Section keys, labels, and original section positions.
 * - Fields belonging to each section in their exact DOM rendering order.
 * - Field names, labels, types, options, required, read-only, section_order, and global_order.
 *
 * This makes the bespoke React JSX the single source of truth for UI layouts,
 * completely eliminating hardcoded JSON files, registries, and manifests.
 *
 * @param {HTMLElement|Document} rootElement - DOM container of the form
 * @returns {Array<Object>} Discovered sections and their fields
 */
export function discoverFormLayoutFromDOM(rootElement = document) {
  if (!rootElement) return [];

  // 1. Locate all sections annotated with data-section or data-section-key in document tree order
  const rootMatches = (rootElement && typeof rootElement.matches === 'function' && rootElement.matches('[data-section], [data-section-key]')) ? [rootElement] : [];
  const sectionElements = [...rootMatches, ...Array.from(rootElement.querySelectorAll('[data-section], [data-section-key]'))];

  if (sectionElements.length === 0) {
    // Fallback: If no data-section exists, search for forms or panels
    const fallbackForms = Array.from(rootElement.querySelectorAll('form, .pl-form-container, .form-container'));
    if (fallbackForms.length > 0) {
      const globalCounter = { value: 0 };
      return [{
        _uid: 'discovered_sec_main_0',
        key: 'main',
        label: 'Main Details',
        columns: 2,
        section_order: 1,
        hidden: false,
        read_only: false,
        mandatory: false,
        is_custom: false,
        fields: scanFieldsFromElement(fallbackForms[0], 'main', new Set(), globalCounter)
      }];
    }
    return [];
  }

  const discoveredSections = [];
  const seenSections = new Set();
  const seenFieldnames = new Set();
  const globalCounter = { value: 0 };

  const IGNORED_SECTION_KEYS = new Set([
    'review_save', 'review', 'review_finalize', 'review_and_save', 'summary'
  ]);

  sectionElements.forEach((secEl, secIdx) => {
    const rawKey = secEl.getAttribute('data-section') || secEl.getAttribute('data-section-key');
    if (!rawKey || seenSections.has(rawKey.toLowerCase()) || IGNORED_SECTION_KEYS.has(rawKey.toLowerCase())) return;
    seenSections.add(rawKey.toLowerCase());

    const label = secEl.getAttribute('data-section-label') ||
      secEl.querySelector('.pl-section-title, .section-title, .so-card-title, .clp-section-title, h3, h4')?.textContent?.trim() ||
      formatSectionLabel(rawKey);

    const columns = parseInt(secEl.getAttribute('data-section-columns') || '2', 10);

    // Check if this section container contains multiple distinct card sub-containers
    // (e.g. .pl-form-container, .clp-card, .form-card, .so-card) that each have a title
    const childCards = Array.from(
      secEl.querySelectorAll('.pl-form-container, .clp-card, .form-card, .so-card')
    ).filter(c => c.closest('[data-section]') === secEl);

    const cardsWithTitles = childCards.filter(c => 
      c.querySelector('.pl-section-title, .section-title, .so-card-title, .clp-section-title, h2, h3, h4')
    );

    if (cardsWithTitles.length > 1) {
      cardsWithTitles.forEach((cardEl, cardIdx) => {
        const titleEl = cardEl.querySelector('.pl-section-title, .section-title, .so-card-title, .clp-section-title, h2, h3, h4');
        const cardTitle = titleEl?.textContent?.trim() || `Card ${cardIdx + 1}`;
        const cardKey = cardEl.getAttribute('data-section') || 
                        cardEl.getAttribute('data-section-key') || 
                        `${rawKey}_${toSnake(cardTitle) || cardIdx + 1}`;

        try {
          cardEl.setAttribute('data-section-key', cardKey);
          cardEl.setAttribute('data-section-label', cardTitle);
          cardEl.setAttribute('data-parent-section', rawKey);
        } catch (e) {}

        if (seenSections.has(cardKey.toLowerCase())) return;
        seenSections.add(cardKey.toLowerCase());

        const cardColsAttr = cardEl.getAttribute('data-section-columns') || 
                             (cardEl.querySelector('.pl-grid-3, .clp-form-grid-3, [class*="grid-3"]') ? '3' : null) ||
                             (cardEl.querySelector('.pl-grid-1, .clp-form-grid-1, [class*="grid-1"]') ? '1' : null);
        const cardColumns = cardColsAttr ? parseInt(cardColsAttr, 10) : columns;

        const fields = scanFieldsFromElement(cardEl, cardKey, seenFieldnames, globalCounter);
        if (fields.length > 0) {
          discoveredSections.push({
            _uid: `discovered_sec_${cardKey}_${discoveredSections.length}`,
            key: cardKey,
            parent_key: rawKey,
            label: cardTitle,
            columns: isNaN(cardColumns) ? 2 : cardColumns,
            section_order: discoveredSections.length + 1,
            hidden: false,
            read_only: false,
            mandatory: false,
            is_custom: false,
            fields
          });
        }
      });
      return;
    }

    const fields = scanFieldsFromElement(secEl, rawKey, seenFieldnames, globalCounter);

    const parentSecEl = secEl.parentElement?.closest('[data-section], [data-section-key]');
    const parentKey = secEl.getAttribute('data-parent-section') || 
                      (parentSecEl ? (parentSecEl.getAttribute('data-section') || parentSecEl.getAttribute('data-section-key')) : null);
    const isSubSection = Boolean(parentKey || secEl.getAttribute('data-is-sub-section') === 'true');

    discoveredSections.push({
      _uid: `discovered_sec_${rawKey}_${secIdx}`,
      key: rawKey,
      parent_key: parentKey || null,
      is_sub_section: isSubSection,
      label,
      columns: isNaN(columns) ? 2 : columns,
      section_order: secIdx + 1,
      hidden: false,
      read_only: false,
      mandatory: false,
      is_custom: false,
      fields
    });
  });

  return discoveredSections;
}

/**
 * Scans all field elements inside a section DOM container in exact document tree order.
 * Handles both CustomFormField wrappers ([data-fieldname]) and native inputs/selects/textareas.
 * Prevents double-counting fields inside nested containers or wrapper elements.
 */
function scanFieldsFromElement(container, sectionKey, seenFieldnames = new Set(), globalCounter = { value: 0 }) {
  const fields = [];

  // Single unified query in document order:
  // Finds custom field containers and standard unannotated input/select/textarea controls
  const candidates = Array.from(
    container.querySelectorAll(
      '[data-fieldname], input:not([type="hidden"]):not([type="button"]):not([type="submit"]):not([type="reset"]), select, textarea'
    )
  );

  candidates.forEach((el) => {
    // Prevent double-counting fields inside nested sub-sections (e.g. additional_discount inside totals)
    const closestSection = el.closest('[data-section], [data-section-key]');
    if (closestSection && closestSection !== container) {
      return; // Belongs to an inner/nested section container
    }

    // ── Case A: Element is explicitly annotated with [data-fieldname] ──
    if (el.hasAttribute('data-fieldname')) {
      const rawFn = el.getAttribute('data-fieldname');
      if (!rawFn) return;
      const fn = toSnake(rawFn);
      if (seenFieldnames.has(fn)) return;

      seenFieldnames.add(fn);
      globalCounter.value++;

      const labelEl = el.querySelector('label, .pl-field-label, .form-label');
      const inputEl = el.querySelector('input:not([type="hidden"]):not([type="button"]):not([type="submit"]):not([type="reset"]), select, textarea');

      const isCustomAttr = el.getAttribute('data-is-custom');
      const isCustom = isCustomAttr === 'true' || el.hasAttribute('data-custom') || Boolean(el.closest('[data-custom-section="true"]'));
      const originalLabel = el.getAttribute('data-original-label');
      const labelText = originalLabel || (labelEl ? cleanLabelText(labelEl.textContent) : formatFieldLabel(fn));
      const isRequired = Boolean(
        el.getAttribute('data-original-required') === 'true' ||
        el.getAttribute('data-required') === 'true' ||
        el.querySelector('.req, .required-star, [data-required="true"]') ||
        inputEl?.hasAttribute('required') ||
        inputEl?.required
      );
      const isReadOnly = Boolean(
        el.getAttribute('data-readonly') === 'true' ||
        el.querySelector('[data-readonly="true"]') ||
        inputEl?.hasAttribute('readonly') ||
        inputEl?.hasAttribute('disabled') ||
        inputEl?.disabled
      );
      const isPinned = el.hasAttribute('data-pinned') || el.getAttribute('data-is-pinned') === 'true';
      const fieldtype = el.getAttribute('data-fieldtype') || inferFieldType(inputEl);
      const options = el.getAttribute('data-options') || extractOptionsFromSelect(inputEl);
      const originalSecKey = el.getAttribute('data-original-section') || sectionKey;
      const customCol = inferFieldColumn(el, container);

      const orderInSec = fields.length + 1;

      fields.push({
        fieldname: fn,
        label: labelText,
        fieldtype,
        options,
        required: isRequired,
        read_only: isReadOnly,
        hidden: false,
        is_pinned: isPinned,
        is_default: !isCustom,
        is_custom: isCustom,
        custom_column: customCol,
        section_key: originalSecKey,
        section_order: orderInSec,
        global_order: globalCounter.value,
        default_order: orderInSec
      });
      return;
    }

    // ── Case B: Unannotated native input, select, or textarea ──
    // If this control is inside an ancestor that has [data-fieldname], skip it
    // because that parent field has already been processed in document order.
    const parentAnnotated = el.closest('[data-fieldname]');
    if (parentAnnotated && parentAnnotated !== el) {
      return;
    }

    let rawName = el.getAttribute('name') || el.getAttribute('id');
    if (!rawName) {
      const parentGroup = el.closest('.pl-field-group, .form-group, .field-wrapper') || el.closest('div');
      const labelEl = parentGroup ? parentGroup.querySelector('label, .pl-field-label, .form-label') : null;
      if (labelEl) {
        const clean = cleanLabelText(labelEl.textContent);
        if (clean) rawName = clean;
      }
    }
    if (!rawName) return;

    const fn = toSnake(rawName);
    if (!fn || seenFieldnames.has(fn) || isInternalFieldName(fn)) return;

    seenFieldnames.add(fn);
    globalCounter.value++;

    const parentGroup = el.closest('.pl-field-group, .form-group, .field-wrapper') || el.closest('div');
    const labelEl = parentGroup ? parentGroup.querySelector('label, .pl-field-label, .form-label') : null;
    const labelText = labelEl ? cleanLabelText(labelEl.textContent) : formatFieldLabel(fn);

    const isRequired = Boolean(
      el.hasAttribute('required') ||
      el.required ||
      parentGroup?.querySelector('.req, .required-star')
    );
    const isReadOnly = Boolean(
      el.hasAttribute('readonly') ||
      el.hasAttribute('disabled') ||
      el.disabled
    );

    const fieldtype = inferFieldType(el);
    const options = extractOptionsFromSelect(el);
    const customCol = inferFieldColumn(el, container);
    const orderInSec = fields.length + 1;

    fields.push({
      fieldname: fn,
      label: labelText,
      fieldtype,
      options,
      required: isRequired,
      read_only: isReadOnly,
      hidden: false,
      is_pinned: false,
      is_default: true,
      is_custom: false,
      custom_column: customCol,
      section_key: sectionKey,
      section_order: orderInSec,
      global_order: globalCounter.value,
      default_order: orderInSec
    });
  });

  return fields;
}

/**
 * Infers DocType fieldtype from a DOM input/select/textarea element.
 */
function inferFieldType(inputEl) {
  if (!inputEl) return 'Data';
  const tag = (inputEl.tagName || '').toLowerCase();
  const type = (inputEl.getAttribute('type') || '').toLowerCase();

  if (tag === 'select') return 'Select';
  if (tag === 'textarea') return 'Text';
  if (type === 'checkbox') return 'Check';
  if (type === 'number') return 'Float';
  if (type === 'date') return 'Date';
  if (type === 'datetime-local') return 'Datetime';
  if (type === 'email') return 'Data';
  if (type === 'password') return 'Password';

  // Check parent wrapper for custom data-fieldtype annotations
  const parent = inputEl.closest('[data-fieldtype]');
  if (parent) return parent.getAttribute('data-fieldtype');

  return 'Data';
}

function extractOptionsFromSelect(selectEl) {
  if (!selectEl || selectEl.tagName?.toLowerCase() !== 'select') return '';
  const opts = Array.from(selectEl.options || [])
    .map(o => (o.value || o.text || '').trim())
    .filter(v => Boolean(v) && !v.toLowerCase().includes('select'));
  return opts.join('\n');
}

function cleanLabelText(text) {
  if (!text) return '';
  return text.replace(/\*/g, '').replace(/[\r\n\t]+/g, ' ').trim();
}

function formatSectionLabel(key) {
  if (!key) return 'Section';
  return key
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, l => l.toUpperCase());
}

const KNOWN_LABELS = {
  hsn_sac_code: "HSN/SAC Code",
  sku: "SKU",
  qr_code: "QR Code",
  barcode: "Primary Barcode",
  barcode_type: "Primary Barcode Type",
  tags: "Tags / Keywords",
  end_of_life: "End of Life",
  gstin: "GSTIN",
  vat: "VAT",
  trn: "TRN",
  pan: "PAN",
  uom: "UOM",
  id: "ID",
  tc_name: "Terms",
  term_details: "Terms and Conditions Details",
  series: "Naming Series",
  quotation_to: "Quotation To",
  customer: "Customer Name",
  valid_till: "Valid Till",
  order_type: "Order Type",
  exchange_rate: "Exchange Rate",
  scan_barcode: "Scan Barcode",
  tax_category: "Tax Category",
  shipping_rule: "Shipping Rule",
  incoterm: "Incoterm",
  tax_template: "Sales Taxes Template",
  disable_rounded_total: "Rounding",
  net_total: "Net Total",
  total_taxes: "Total Taxes",
  grand_total: "Grand Total",
  in_words: "In Words",
  apply_discount_on: "Apply Discount On",
  coupon_code: "Coupon Code",
  additional_discount_percentage: "Additional Discount %",
  additional_discount_amount: "Additional Discount Amount",
  discount_amount: "Additional Discount Amount",
  referral_sales_partner: "Referral Sales Partner",
  payment_terms_template: "Payment Terms Template",
  lost_reasons: "Lost Reasons",
  competitors: "Competitors",
  supplier_quotation: "Supplier Quotation"
};

function formatFieldLabel(key) {
  if (!key) return 'Field';
  const clean = String(key).trim().toLowerCase();
  if (KNOWN_LABELS[clean]) return KNOWN_LABELS[clean];
  return key
    .replace(/_id$/i, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, l => l.toUpperCase());
}

function isInternalFieldName(fn) {
  const internal = new Set([
    'searchquery', 'addresssearchquery', 'territorysearchquery',
    'suppliergroupsearchquery', 'currencysearchquery', 'paymenttermssearchquery',
    'id', 'csrf_token', '_token'
  ]);
  return internal.has(fn.toLowerCase());
}

/**
 * Infers the visual column track ('col_0', 'col_1', etc.) for a field element
 * based on its physical placement in its enclosing grid or row container.
 */
function inferFieldColumn(el, container) {
  if (!el) return null;

  // 1. Explicit original column attributes (never read saved data-custom-column overrides during default DOM discovery)
  const explicitCol = el.getAttribute('data-original-column');
  if (explicitCol && explicitCol.startsWith('col_')) return explicitCol;

  // 2. Walk up to locate the immediate grid container within the section container
  let curr = el;
  let gridParent = null;

  while (curr && curr !== container && curr !== document.body) {
    const parent = curr.parentElement;
    if (!parent) break;

    const pCls = String(parent.className || '');
    const pStyle = String(parent.getAttribute('style') || '');

    const isGrid = pCls.includes('grid') ||
      pCls.includes('cols-') ||
      pStyle.includes('display: grid') ||
      pStyle.includes('display:grid');

    if (isGrid) {
      gridParent = parent;
      break;
    }
    curr = parent;
  }

  if (!gridParent) return null;

  // Determine number of columns in the grid
  let numCols = 2;
  const cls = String(gridParent.className || '');
  const gridStyle = String(gridParent.getAttribute('style') || '');
  const parentSecCols = gridParent.closest('[data-section-columns]')?.getAttribute('data-section-columns') ||
                        gridParent.getAttribute('data-columns') ||
                        gridParent.getAttribute('data-section-columns');

  if (parentSecCols) {
    numCols = parseInt(parentSecCols, 10) || 2;
  } else if (typeof window !== 'undefined' && window.getComputedStyle) {
    try {
      const comp = window.getComputedStyle(gridParent);
      const colsStr = comp.gridTemplateColumns || '';
      const splitCols = colsStr.trim().split(/\s+/).filter(Boolean);
      if (splitCols.length >= 1 && splitCols.length <= 6) {
        numCols = splitCols.length;
      }
    } catch (_) {}
  } else if (gridStyle.includes('repeat(3') || cls.includes('3')) {
    numCols = 3;
  } else if (gridStyle.includes('repeat(4') || cls.includes('4')) {
    numCols = 4;
  } else if (gridStyle.includes('repeat(1') || cls.includes('1')) {
    numCols = 1;
  } else if (cls.includes('grid-cols-3') || cls.includes('cols-3')) {
    numCols = 3;
  } else if (cls.includes('grid-cols-4') || cls.includes('cols-4')) {
    numCols = 4;
  } else if (cls.includes('grid-cols-1') || cls.includes('cols-1')) {
    numCols = 1;
  } else {
    numCols = 2;
  }

  // Trace child items flow in the original DOM order (ignore runtime saved CSS order so defaults stay clean)
  const directItem = curr; // The element that is a direct child of gridParent
  const orderedChildren = Array.from(gridParent.children)
    .filter((child) => {
      if (
        child.classList?.contains('section-dynamic-slot') ||
        child.tagName?.toLowerCase() === 'template'
      ) {
        return false;
      }
      if (child.style?.display === 'contents' && child !== directItem && !child.hasAttribute('data-fieldname')) {
        return false;
      }
      return true;
    })
    .map((child, idx) => ({ child, idx }));

  let currentCol = 0;

  for (const { child } of orderedChildren) {

    const spansFull = Boolean(
      child.style?.gridColumn?.includes('span') ||
      child.style?.gridColumn?.includes('-1') ||
      child.classList?.contains('col-span-2') ||
      child.classList?.contains('col-span-3') ||
      child.classList?.contains('col-span-4') ||
      child.classList?.contains('col-span-full')
    );

    if (child === directItem) {
      return spansFull ? null : `col_${currentCol}`;
    }

    if (spansFull) {
      currentCol = 0;
    } else {
      currentCol = (currentCol + 1) % numCols;
    }
  }

  return null;
}
