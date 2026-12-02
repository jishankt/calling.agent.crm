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
/**
 * Extracts actual Create Page / Form Tabs from the DOM (.clp-stepper-bar / [role="tablist"]).
 * Returns an empty array [] if the form does not define any tabs.
 *
 * @param {HTMLElement|Document} rootElement
 * @returns {Array<{ key: string, label: string, index: number, isActive: boolean }>}
 */
export function discoverFormTabsFromDOM(rootElement = document) {
  if (!rootElement || typeof rootElement.querySelectorAll !== 'function') return [];

  let tablists = Array.from(
    rootElement.querySelectorAll('.clp-stepper-bar, [role="tablist"], .so-stepper-bar, .stepper-bar, .nav-tabs, .steps-container, .pl-stepper-bar')
  ).filter((el) => !el.closest('.cfm-modal-backdrop, .universal-col-modal'));

  if (tablists.length === 0) {
    const rawStepItems = Array.from(
      rootElement.querySelectorAll('.clp-step-item, .so-step-btn, .nav-tab, button[role="tab"], div[role="tab"], a[role="tab"], .step-item')
    ).filter((el) => !el.closest('.cfm-modal-backdrop, .universal-col-modal'));

    const seenParents = new Set();
    rawStepItems.forEach((item) => {
      if (item.parentElement && !seenParents.has(item.parentElement)) {
        seenParents.add(item.parentElement);
        tablists.push(item.parentElement);
      }
    });
  }

  for (const listEl of tablists) {
    const items = Array.from(
      listEl.querySelectorAll('.clp-step-item, .so-step-btn, .nav-tab, [role="tab"], .step-item')
    ).filter((el) => !el.closest('.cfm-modal-backdrop, .universal-col-modal'));

    if (items.length === 0) continue;

    const tabs = [];
    const seenKeys = new Set();
    const seenLabels = new Set();
    items.forEach((item) => {
      const titleEl =
        item.querySelector('.clp-step-title, .so-step-title, .po-step-title, .step-title, .nav-link, .tab-title') ||
        item.querySelector('span:not(.clp-step-badge):not(.so-step-num):not(.po-step-badge):not(.badge):not(.step-number):not(.clp-step-desc):not(.so-step-desc):not(.step-desc):not(.desc)');
      let label = (
        item.getAttribute('data-tab-label') ||
        item.getAttribute('data-step-title') ||
        titleEl?.textContent ||
        ''
      ).trim();

      if (!label) {
        // Fallback: clone and remove badge/subtitle elements if present
        const clone = item.cloneNode(true);
        clone.querySelectorAll('.clp-step-badge, .so-step-num, .po-step-badge, .step-badge, .badge, .step-number, .clp-step-desc, .so-step-desc, .step-desc, .desc').forEach((b) => b.remove());
        label = (clone.textContent || '').trim();
      }
      label = label.replace(/^\d+[\s.:\-_]*/, '').trim();
      if (!label) return;

      const rawKey = (
        item.getAttribute('data-tab') ||
        item.getAttribute('data-tab-key') ||
        item.getAttribute('data-step-id') ||
        item.getAttribute('data-key') ||
        label
      ).trim();

      const norm = rawKey.toLowerCase().replace(/[^a-z0-9]/g, '');
      const labelNorm = label.toLowerCase().replace(/[^a-z0-9]/g, '');
      // Skip wizard summary step (Review & Save) — not an editable form section tab
      if (norm === 'reviewsave' || labelNorm === 'reviewsave' || norm === 'reviewandsave' || labelNorm === 'reviewandsave') return;
      if (!norm || seenKeys.has(norm) || (labelNorm && seenLabels.has(labelNorm))) return;
      seenKeys.add(norm);
      if (labelNorm) seenLabels.add(labelNorm);

      const isActive = Boolean(
        item.classList.contains('active') ||
        item.getAttribute('aria-selected') === 'true'
      );

      tabs.push({
        key: rawKey,
        label,
        index: tabs.length,
        isActive
      });
    });

    if (tabs.length > 0) return tabs;
  }

  return [];
}

/**
 * Discovers sections and fields across ALL tabs of a multi-tab Create Form,
 * even when React conditionally mounts only the active tab's DOM at a time.
 * Restores the originally active tab after scanning.
 */
let activeAllTabsDiscoveryPromise = null;

export async function discoverAllTabsLayoutFromDOM(rootElement = document) {
  if (activeAllTabsDiscoveryPromise) {
    return activeAllTabsDiscoveryPromise;
  }
  activeAllTabsDiscoveryPromise = (async () => {
    try {
      return await _discoverAllTabsLayoutFromDOMImpl(rootElement);
    } finally {
      activeAllTabsDiscoveryPromise = null;
    }
  })();
  return activeAllTabsDiscoveryPromise;
}

async function _discoverAllTabsLayoutFromDOMImpl(rootElement = document) {
  if (!rootElement || typeof rootElement.querySelectorAll !== 'function') return [];

  const tabs = discoverFormTabsFromDOM(rootElement);
  const initialSections = discoverFormLayoutFromDOM(rootElement);
  if (tabs.length <= 1) {
    return initialSections;
  }

  // Check if all tabs are already mounted simultaneously in the DOM
  const initialTabKeys = new Set(
    initialSections.map((s) => String(s.tab_key || s.tab || '').toLowerCase().replace(/[^a-z0-9]/g, '')).filter(Boolean)
  );
  if (initialTabKeys.size >= tabs.length) {
    return initialSections;
  }

  // Locate clickable tab elements from the exact same tablist container used by discoverFormTabsFromDOM
  const tablists = Array.from(
    rootElement.querySelectorAll('.clp-stepper-bar, [role="tablist"], .so-stepper-bar, .stepper-bar, .nav-tabs, .steps-container, .pl-stepper-bar')
  ).filter((el) => !el.closest('.cfm-modal-backdrop, .universal-col-modal'));

  let tabElements = [];
  for (const listEl of tablists) {
    const items = Array.from(
      listEl.querySelectorAll('.clp-step-item, .so-step-btn, .nav-tab, [role="tab"], .step-item')
    ).filter((el) => !el.closest('.cfm-modal-backdrop, .universal-col-modal'));
    if (items.length >= tabs.length) {
      tabElements = items;
      break;
    }
  }
  if (tabElements.length < 2) {
    tabElements = Array.from(
      rootElement.querySelectorAll('.clp-step-item, .so-step-btn, .nav-tab, [role="tab"], .step-item')
    ).filter((el) => !el.closest('.cfm-modal-backdrop, .universal-col-modal')).slice(0, tabs.length);
  }

  if (tabElements.length < 2) {
    return initialSections;
  }

  const origActiveIdx = Math.max(0, tabs.findIndex((t) => t.isActive));
  const collectedSections = [];
  const seenSectionKeys = new Set();

  const normTabStr = (s) => String(s || '').replace(/^\d+[\s.:\-_]*/, '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const findTabElementForMeta = (tabMeta, fallbackIdx) => {
    const tKeyNorm = normTabStr(tabMeta.key);
    const tLblNorm = normTabStr(tabMeta.label);
    const matched = tabElements.find((el) => {
      const attrNorm = normTabStr(
        el.getAttribute('data-tab') || el.getAttribute('data-tab-key') || el.getAttribute('data-tab-label') || ''
      );
      if (attrNorm && (attrNorm === tKeyNorm || attrNorm === tLblNorm)) return true;
      const clone = el.cloneNode(true);
      clone.querySelectorAll('.clp-step-badge, .so-step-num, .po-step-badge, .step-badge, .badge, .step-number').forEach((b) => b.remove());
      const txtNorm = normTabStr(clone.textContent || el.textContent || '');
      return txtNorm && (txtNorm === tLblNorm || txtNorm === tKeyNorm);
    });
    return matched || tabElements[fallbackIdx] || null;
  };

  const waitFrame = () =>
    new Promise((resolve) => {
      if (typeof requestAnimationFrame === 'function') {
        requestAnimationFrame(() => setTimeout(resolve, 90));
      } else {
        setTimeout(resolve, 100);
      }
    });

  // Record initial active tab's sections first
  const origTab = tabs[origActiveIdx] || tabs[0];
  initialSections.forEach((sec) => {
    const sk = String(sec.key || '').toLowerCase();
    if (!sk || seenSectionKeys.has(sk)) return;
    seenSectionKeys.add(sk);
    collectedSections.push({
      ...sec,
      tab: origTab.label,
      tab_key: origTab.key,
      section_order: collectedSections.length + 1
    });
  });

  // Temporarily visit each inactive tab to discover its conditionally mounted sections
  for (let i = 0; i < tabs.length; i++) {
    if (i === origActiveIdx) continue;
    const tabMeta = tabs[i];
    const tabEl = findTabElementForMeta(tabMeta, i);
    if (!tabEl || typeof tabEl.click !== 'function') continue;

    try {
      tabEl.click();
      await waitFrame();
      const tabSecs = discoverFormLayoutFromDOM(rootElement);
      tabSecs.forEach((sec) => {
        const sk = String(sec.key || '').toLowerCase();
        if (!sk || seenSectionKeys.has(sk)) return;
        seenSectionKeys.add(sk);
        collectedSections.push({
          ...sec,
          _uid: `discovered_sec_${sk}_${collectedSections.length}`,
          tab: tabMeta.label,
          tab_key: tabMeta.key,
          section_order: collectedSections.length + 1
        });
      });
    } catch {
      /* ignore tab click errors */
    }
  }

  // Restore original active tab
  try {
    const origEl = findTabElementForMeta(origTab, origActiveIdx);
    if (origEl && typeof origEl.click === 'function') {
      origEl.click();
      await waitFrame();
    }
  } catch {
    /* ignore restore errors */
  }

  return collectedSections.length > 0 ? collectedSections : initialSections;
}

/**
 * Resolves the tab object for each [data-section] element when tabs exist in the DOM.
 */
function buildSectionTabLookup(rootElement, sectionElements, tabs) {
  const map = new Map();
  if (!Array.isArray(tabs) || tabs.length === 0 || !Array.isArray(sectionElements) || sectionElements.length === 0) {
    return map;
  }

  // 1. Direct [data-tab] / [data-tab-label] / [data-tab-key] attribute on section or ancestor
  let allTagged = true;
  sectionElements.forEach((secEl) => {
    const taggedEl = secEl.closest('[data-tab], [data-tab-key], [data-tab-label]');
    if (taggedEl && !taggedEl.closest('.cfm-modal-backdrop')) {
      const rawTab = (
        taggedEl.getAttribute('data-tab-key') ||
        taggedEl.getAttribute('data-tab') ||
        taggedEl.getAttribute('data-tab-label') ||
        ''
      ).trim();
      const norm = rawTab.toLowerCase().replace(/[^a-z0-9]/g, '');
      const matched = tabs.find(
        (t) =>
          t.key.toLowerCase().replace(/[^a-z0-9]/g, '') === norm ||
          t.label.toLowerCase().replace(/[^a-z0-9]/g, '') === norm
      );
      if (matched) {
        map.set(secEl, matched);
        return;
      }
    }
    allTagged = false;
  });
  if (allTagged) return map;

  // 2. Group by explicit tab panels (.clp-form-column, [role="tabpanel"]) or sibling containers
  const panelContainers = [];
  const elToPanel = new Map();

  // Find lowest common ancestor of all sectionElements
  let lca = sectionElements[0]?.parentElement || null;
  while (lca && lca !== document.body) {
    if (sectionElements.every((s) => lca.contains(s))) break;
    lca = lca.parentElement;
  }

  sectionElements.forEach((secEl) => {
    if (map.has(secEl)) return;
    let panel = secEl.closest('[role="tabpanel"], [data-tab-panel], [data-tab-content]');
    if (!panel && lca && lca !== document.body) {
      let cur = secEl;
      while (cur && cur.parentElement !== lca) {
        cur = cur.parentElement;
      }
      if (cur && cur !== secEl && !cur.classList.contains('clp-form-column')) {
        panel = cur;
      }
    }
    if (panel) {
      if (!panelContainers.includes(panel)) {
        panelContainers.push(panel);
      }
      elToPanel.set(secEl, panel);
    }
  });

  if (panelContainers.length > 1) {
    // Map each tabpanel container to its matching tab (by attribute first, then DOM order)
    sectionElements.forEach((secEl) => {
      if (map.has(secEl)) return;
      const panel = elToPanel.get(secEl);
      if (!panel) return;
      const pAttr = (
        panel.getAttribute('data-tab-key') ||
        panel.getAttribute('data-tab') ||
        panel.getAttribute('data-tab-label') ||
        panel.getAttribute('aria-labelledby') ||
        panel.getAttribute('id') ||
        ''
      ).toLowerCase().replace(/[^a-z0-9]/g, '');
      const attrMatch = pAttr
        ? tabs.find(
            (t) =>
              t.key.toLowerCase().replace(/[^a-z0-9]/g, '') === pAttr ||
              t.label.toLowerCase().replace(/[^a-z0-9]/g, '') === pAttr
          )
        : null;
      if (attrMatch) {
        map.set(secEl, attrMatch);
      } else {
        const pIdx = panelContainers.indexOf(panel);
        if (pIdx >= 0 && tabs[pIdx]) {
          map.set(secEl, tabs[pIdx]);
        }
      }
    });
  } else if (panelContainers.length === 1) {
    // Conditional rendering: only the active tab's sections are mounted inside this panel
    const activeTab = tabs.find((t) => t.isActive) || tabs[0];
    const activePanel = panelContainers[0];
    sectionElements.forEach((secEl) => {
      if (!map.has(secEl) && activeTab && activePanel && activePanel.contains(secEl)) {
        map.set(secEl, activeTab);
      }
    });
  }

  return map;
}

export function discoverFormLayoutFromDOM(rootElement = document) {
  if (!rootElement) return [];

  const discoveredTabs = discoverFormTabsFromDOM(rootElement);

  // 1. Locate all sections annotated with data-section or data-section-key in document tree order,
  // excluding anything inside the CustomizeFormModal overlay itself.
  const rootMatches = (
    rootElement &&
    typeof rootElement.matches === 'function' &&
    rootElement.matches('[data-section], [data-section-key]') &&
    !rootElement.closest?.('.cfm-modal-backdrop')
  ) ? [rootElement] : [];
  const sectionElements = [
    ...rootMatches,
    ...Array.from(rootElement.querySelectorAll('[data-section], [data-section-key]')).filter(
      (el) => !el.closest('.cfm-modal-backdrop')
    )
  ];

  if (sectionElements.length === 0) {
    // Fallback: If no data-section exists, search for card containers or form panels
    const fallbackCards = Array.from(
      rootElement.querySelectorAll('.so-card, .clp-section-card, .pl-form-container, .form-card, .form-container, form')
    ).filter((el) => !el.closest('.cfm-modal-backdrop, .universal-col-modal'));
    if (fallbackCards.length > 0) {
      const globalCounter = { value: 0 };
      const seenFns = new Set();
      const fallbackSecs = [];
      const activeTab = discoveredTabs.find((t) => t.isActive) || discoveredTabs[0] || null;
      fallbackCards.forEach((cardEl, idx) => {
        if (cardEl.tagName === 'FORM' && fallbackCards.some((other) => other !== cardEl && cardEl.contains(other))) {
          return;
        }
        const titleText = cardEl.querySelector('.pl-section-title, .section-title, .so-card-title, .clp-section-title, h2, h3, h4')?.textContent?.trim();
        const secKey = toSnake(titleText || `section_${idx + 1}`) || `section_${idx + 1}`;
        const secFields = scanFieldsFromElement(cardEl, secKey, seenFns, globalCounter);
        if (secFields.length > 0) {
          fallbackSecs.push({
            _uid: `discovered_sec_${secKey}_${fallbackSecs.length}`,
            key: secKey,
            tab: activeTab ? activeTab.label : null,
            tab_key: activeTab ? activeTab.key : null,
            label: titleText || 'Main Details',
            columns: 2,
            section_order: fallbackSecs.length + 1,
            hidden: false,
            read_only: false,
            mandatory: false,
            is_custom: false,
            fields: secFields
          });
        }
      });
      if (fallbackSecs.length > 0) return fallbackSecs;
    }
    return [];
  }

  const discoveredSections = [];
  const seenSections = new Set();
  const seenFieldnames = new Set();
  const globalCounter = { value: 0 };
  const sectionTabMap = buildSectionTabLookup(rootElement, sectionElements, discoveredTabs);

  const IGNORED_SECTION_KEYS = new Set([
    'review_save', 'review', 'review_finalize', 'review_and_save', 'summary'
  ]);

  sectionElements.forEach((secEl, secIdx) => {
    const rawKey = secEl.getAttribute('data-section') || secEl.getAttribute('data-section-key');
    if (!rawKey || seenSections.has(rawKey.toLowerCase()) || IGNORED_SECTION_KEYS.has(rawKey.toLowerCase())) return;
    seenSections.add(rawKey.toLowerCase());
    const matchedTab = sectionTabMap.get(secEl) || null;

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
        } catch {
          /* ignore read-only DOM attribute errors */
        }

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
            tab: matchedTab ? matchedTab.label : null,
            tab_key: matchedTab ? matchedTab.key : null,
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
      tab: matchedTab ? matchedTab.label : null,
      tab_key: matchedTab ? matchedTab.key : null,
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

    // Never scan individual inputs inside a child <table> as top-level flat form fields
    const enclosingTable = el.closest('table');
    if (enclosingTable && el.getAttribute('data-fieldtype') !== 'Table') {
      return;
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

  // Discover unannotated child <table> grids inside this section as single Table fields
  const tablesInSec = Array.from(container.querySelectorAll('table')).filter((tbl) => {
    const closestSec = tbl.closest('[data-section], [data-section-key]');
    if (closestSec && closestSec !== container) return false;
    if (tbl.closest('[data-fieldname][data-fieldtype="Table"]')) return false;
    return true;
  });

  tablesInSec.forEach((tbl) => {
    const rawName = tbl.getAttribute('data-fieldname') || tbl.getAttribute('id') || sectionKey || 'items';
    const fn = toSnake(rawName);
    if (!fn || seenFieldnames.has(fn)) return;
    seenFieldnames.add(fn);
    globalCounter.value++;
    const orderInSec = fields.length + 1;
    const cardHeader = tbl.closest('.pl-form-container, .clp-card, .so-card, .form-card, [data-section], [data-section-key]')
      ?.querySelector('.pl-section-title, .section-title, .so-card-title, .clp-section-title, h3, h4')?.textContent?.trim();
    const headerCols = Array.from(tbl.querySelectorAll('thead th'))
      .map((th) => cleanLabelText(th.textContent))
      .filter((txt) => txt && !/^(no\.?|#|sr\.?\s*no\.?|actions?)$/i.test(txt))
      .map((txt) => ({
        fieldname: toSnake(txt),
        label: txt,
        fieldtype: 'Data',
        required: false,
        read_only: false,
        hidden: false
      }))
      .filter((c) => Boolean(c.fieldname));
    fields.push({
      fieldname: fn,
      label: tbl.getAttribute('data-label') || cardHeader || formatFieldLabel(fn),
      fieldtype: 'Table',
      options: tbl.getAttribute('data-options') || '',
      columns: headerCols,
      required: false,
      read_only: false,
      hidden: false,
      is_pinned: false,
      is_default: true,
      is_custom: false,
      custom_column: 'col_0',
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

const ACRONYMS = new Set(['id', 'sku', 'uom', 'pan', 'vat', 'gstin', 'trn', 'qr', 'hsn', 'sac']);

function formatFieldLabel(key) {
  if (!key) return 'Field';
  const clean = String(key)
    .replace(/_id$/i, '')
    .replace(/[_-]+/g, ' ')
    .trim();

  return clean
    .split(/\s+/)
    .map(word => {
      const lower = word.toLowerCase();
      if (ACRONYMS.has(lower)) return lower.toUpperCase();
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(' ');
}

function isInternalFieldName(fn) {
  if (!fn) return true;
  const clean = String(fn).toLowerCase();
  return (
    clean === 'id' ||
    clean.startsWith('_') ||
    clean.includes('csrf') ||
    clean.includes('token') ||
    clean.includes('searchquery') ||
    clean.includes('search_query')
  );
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
  } else if (typeof window !== 'undefined' && window.getComputedStyle && !gridParent.hasAttribute('data-custom-grid-override')) {
    try {
      const comp = window.getComputedStyle(gridParent);
      const colsStr = comp.gridTemplateColumns || '';
      const splitCols = colsStr.trim().split(/\s+/).filter(Boolean);
      if (splitCols.length >= 1) {
        numCols = splitCols.length;
      }
    } catch {
      /* ignore getComputedStyle errors */
    }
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
