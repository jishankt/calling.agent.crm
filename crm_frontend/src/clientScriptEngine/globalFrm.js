import axios from 'axios';
import { API_BASE_URL } from '../config.js';
import { DOCTYPE_DEFAULT_LAYOUTS } from '../utils/doctypeLayouts.js';

const DOCTYPE_FIELD_LABEL_MAP = (() => {
  const map = new Map();
  Object.entries(DOCTYPE_DEFAULT_LAYOUTS || {}).forEach(([dt, sections]) => {
    const dtMap = new Map();
    (sections || []).forEach((sec) => {
      (sec.fields || []).forEach((f) => {
        if (f && f.fieldname && f.label) {
          dtMap.set(String(f.fieldname).toLowerCase(), String(f.label).toLowerCase().trim());
        }
      });
    });
    map.set(dt.toLowerCase(), dtMap);
  });
  return map;
})();

function getLayoutFieldLabel(doctype, fieldname) {
  if (!doctype || !fieldname) return null;
  const dtMap = DOCTYPE_FIELD_LABEL_MAP.get(String(doctype).trim().toLowerCase());
  if (!dtMap) return null;
  const lower = String(fieldname).trim().toLowerCase();
  return dtMap.get(lower) || dtMap.get(lower.replace(/\s+/g, '_')) || null;
}

// Global map of active field property overrides by DocType
// doctype.toLowerCase() -> { [fieldname]: { hidden, read_only, required, label } }
const activeFieldOverrides = new Map();
let dynamicStyleTag = null;
let globalDOMObserver = null;

export function getActiveFieldOverrides(doctype) {
  if (!doctype) return {};
  return activeFieldOverrides.get(doctype.trim().toLowerCase()) || {};
}

function syncDynamicStyleTag() {
  if (typeof document === 'undefined') return;
  if (!dynamicStyleTag) {
    dynamicStyleTag = document.getElementById('crm-dynamic-client-script-css');
    if (!dynamicStyleTag) {
      dynamicStyleTag = document.createElement('style');
      dynamicStyleTag.id = 'crm-dynamic-client-script-css';
      document.head.appendChild(dynamicStyleTag);
    }
  }

  const rules = [];
  activeFieldOverrides.forEach((overrides, dt) => {
    Object.entries(overrides).forEach(([fn, props]) => {
      if (props.hidden === true) {
        const lower = fn.toLowerCase();
        const snake = lower.replace(/\s+/g, '_');
        const camel = lower.replace(/_([a-z])/g, (_, g) => g.toUpperCase());

        rules.push(`[data-fieldname="${fn}"] { display: none !important; }`);
        rules.push(`[data-fieldname="${snake}"] { display: none !important; }`);
        rules.push(`[data-fieldname="${camel}"] { display: none !important; }`);
        rules.push(`[name="${fn}"] { display: none !important; }`);
        rules.push(`[name="${snake}"] { display: none !important; }`);
        rules.push(`[name="${camel}"] { display: none !important; }`);

        // Hide containing single-field group via modern CSS :has selector
        // IMPORTANT: Must NOT match row containers (like .fu-form-row or form-row) or it would hide the whole row!
        const groupSelectors = [
          '.clp-form-group',
          '.pl-field-group',
          '.salesstage-group',
          '.fu-field',
          '.cc-form-group',
          '.currency-group',
          '.contact-group',
          '.form-group',
          '.field-group',
          '.input-group',
          'div[class*="field-group"]',
          'div[class*="form-group"]',
          'div[class$="-field"]',
          'div[class*="-field "]'
        ];

        for (const grp of groupSelectors) {
          rules.push(`${grp}:has([name="${fn}"]) { display: none !important; }`);
          rules.push(`${grp}:has([name="${snake}"]) { display: none !important; }`);
          rules.push(`${grp}:has([name="${camel}"]) { display: none !important; }`);
          rules.push(`${grp}:has([data-fieldname="${fn}"]) { display: none !important; }`);
          rules.push(`${grp}:has([data-fieldname="${snake}"]) { display: none !important; }`);
          rules.push(`${grp}:has([data-fieldname="${camel}"]) { display: none !important; }`);
          rules.push(`${grp}:has([data-field="${fn}"]) { display: none !important; }`);
          rules.push(`${grp}:has([data-field="${snake}"]) { display: none !important; }`);
          rules.push(`${grp}:has([id="${fn}"]) { display: none !important; }`);
          rules.push(`${grp}:has([id="${snake}"]) { display: none !important; }`);
        }

        rules.push(`[data-cs-hidden-field="${snake}"] { display: none !important; }`);
      }
    });
  });

  dynamicStyleTag.textContent = rules.join('\n');
}

/**
 * Sweeps the DOM to apply all active field overrides (hidden, read_only, required, label).
 * Works across ALL 224 DocTypes automatically without editing individual DocType forms.
 */
export function applyActiveOverridesToDOM(doctype = null) {
  if (typeof document === 'undefined') return;

  const entries = doctype
    ? [[doctype.trim().toLowerCase(), activeFieldOverrides.get(doctype.trim().toLowerCase())]]
    : Array.from(activeFieldOverrides.entries());

  for (const [dt, overrides] of entries) {
    if (!overrides) continue;

    for (const [fn, props] of Object.entries(overrides)) {
      const container = findFieldContainerGlobal(fn, dt);
      const input = findInputElementGlobal(fn, container, dt);

      if (props.hidden !== undefined) {
        const isHidden = Boolean(props.hidden);
        const snake = fn.toLowerCase().replace(/\s+/g, '_');
        if (container) {
          if (isHidden) {
            if (!container.hasAttribute('data-cs-orig-display')) {
              container.setAttribute('data-cs-orig-display', container.style.display || '');
            }
            container.style.setProperty('display', 'none', 'important');
            container.setAttribute('data-cs-hidden-field', snake);
          } else {
            const origDisplay = container.getAttribute('data-cs-orig-display');
            if (origDisplay) {
              container.style.display = origDisplay;
            } else {
              container.style.removeProperty('display');
            }
            container.removeAttribute('data-cs-orig-display');
            container.removeAttribute('data-cs-hidden-field');
          }
        }
      }

      if (props.read_only !== undefined && input) {
        input.disabled = Boolean(props.read_only);
        input.readOnly = Boolean(props.read_only);
        if (props.read_only) {
          input.style.backgroundColor = '#f1f5f9';
          input.style.cursor = 'not-allowed';
        } else {
          input.style.backgroundColor = '';
          input.style.cursor = '';
        }
      }

      if (props.required !== undefined) {
        if (input) {
          input.required = Boolean(props.required);
        }
        if (container) {
          const lbl = container.querySelector('label, [class*="label"]');
          if (lbl) {
            let reqStar = lbl.querySelector('.cs-req-star');
            if (props.required) {
              if (!reqStar && !lbl.textContent.includes('*')) {
                reqStar = document.createElement('span');
                reqStar.className = 'cs-req-star';
                reqStar.style.color = '#ef4444';
                reqStar.style.marginLeft = '4px';
                reqStar.textContent = '*';
                lbl.appendChild(reqStar);
              }
            } else if (reqStar) {
              reqStar.remove();
            }
          }
        }
      }

      if (props.label && container) {
        const lbl = container.querySelector('label, .clp-label');
        if (lbl) lbl.textContent = props.label;
      }
    }
  }
}

const FIELD_GROUP_SELECTORS = '.clp-form-group, .pl-field-group, .salesstage-group, .fu-field, .cc-form-group, .currency-group, .contact-group, .form-group, .field-group, .input-group, div[class*="field-group"], div[class*="form-group"], div[class$="-field"], div[class*="-field "]';

function safeParentFieldContainer(el) {
  const parent = el?.parentElement;
  if (!parent) return el;
  // Never climb up into a multi-field column/grid/section container
  const siblingControls = parent.querySelectorAll('input:not([type="hidden"]), select, textarea, [data-fieldname]');
  return siblingControls.length <= 1 ? parent : el;
}

/**
 * Universal finder for field containers across ANY DocType form in the CRM.
 */
function findFieldContainerGlobal(fieldname, doctype = null) {
  if (!fieldname) return null;
  const lower = fieldname.toLowerCase().trim();
  const snake = lower.replace(/\s+/g, '_');
  const camel = lower.replace(/_([a-z])/g, (_, g) => g.toUpperCase());
  const spaced = lower.replace(/_/g, ' ');
  const normTarget = lower.replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim();
  const layoutLabel = getLayoutFieldLabel(doctype, fieldname);
  const normLayoutLabel = layoutLabel ? layoutLabel.replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim() : null;

  // 1. Exact attribute matches
  const selectors = [
    `[data-fieldname="${fieldname}"]`,
    `[data-fieldname="${snake}"]`,
    `[data-fieldname="${camel}"]`,
    `[data-field="${fieldname}"]`,
    `[data-field="${snake}"]`,
    `[name="${fieldname}"]`,
    `[name="${snake}"]`,
    `[name="${camel}"]`,
    `[id="${fieldname}"]`,
    `[id="${snake}"]`
  ];

  for (const sel of selectors) {
    const el = document.querySelector(sel);
    if (el) {
      const group = el.closest(FIELD_GROUP_SELECTORS);
      if (group) return group;
      // Outer wrappers like <div data-fieldname="..." style={{ display: "contents" }}> hold .clp-form-group inside
      if (el.hasAttribute('data-fieldname') || el.hasAttribute('data-field')) {
        const innerGroup = el.querySelector(FIELD_GROUP_SELECTORS);
        return innerGroup || el;
      }
      return safeParentFieldContainer(el);
    }
  }

  // 2. Search by label text (handles any element matching label or class containing label)
  const labels = Array.from(document.querySelectorAll('label, [class*="label"], span, div')).filter(el => {
    // Only elements whose class contains 'label' or tag is LABEL
    return el.tagName === 'LABEL' || (typeof el.className === 'string' && el.className.toLowerCase().includes('label'));
  });
  for (const lbl of labels) {
    const raw = (lbl.innerText || lbl.textContent || '').trim().toLowerCase();
    const clean = raw.replace(/\*/g, '').replace(/:/g, '').trim();
    const normLabel = clean.replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim();
    if (
      clean === lower ||
      clean === snake ||
      clean === spaced ||
      normLabel === normTarget ||
      (layoutLabel && (clean === layoutLabel || normLabel === normLayoutLabel)) ||
      raw === lower ||
      raw === spaced ||
      raw.startsWith(lower + ' *') ||
      raw.startsWith(spaced + ' *') ||
      raw.startsWith(snake + ' *') ||
      raw.startsWith(lower + '*') ||
      raw.startsWith(spaced + '*')
    ) {
      const group = lbl.closest(FIELD_GROUP_SELECTORS);
      if (group) return group;
      return safeParentFieldContainer(lbl);
    }
  }

  // 3. Search by input placeholder text
  const inputs = Array.from(document.querySelectorAll('input, select, textarea'));
  for (const inp of inputs) {
    const ph = (inp.getAttribute('placeholder') || '').toLowerCase().trim();
    if (ph && (ph.includes(lower) || ph.includes(spaced))) {
      const group = inp.closest(FIELD_GROUP_SELECTORS);
      if (group) return group;
      return safeParentFieldContainer(inp);
    }
  }

  // 4. Search by section card header / title (supports hiding whole sections via toggle_display)
  const sectionHeaders = Array.from(document.querySelectorAll('.clp-section-card, .info-card, .form-section, section, div[class*="section"]'));
  for (const sec of sectionHeaders) {
    const titleEl = sec.querySelector('.clp-section-title, h3, h4, .card-header, legend');
    if (titleEl) {
      const titleText = (titleEl.innerText || titleEl.textContent || '').trim().toLowerCase();
      const cleanTitle = titleText.replace(/&amp;/g, '&').replace(/&/g, ' and ').replace(/[^a-z0-9]/g, ' ').replace(/\s+/g, ' ').trim();
      const cleanTarget = lower.replace(/&amp;/g, '&').replace(/&/g, ' and ').replace(/[^a-z0-9]/g, ' ').replace(/\s+/g, ' ').trim();

      if (cleanTitle === cleanTarget || cleanTitle.includes(cleanTarget) || cleanTarget.includes(cleanTitle)) {
        return sec;
      }
    }
  }

  return null;
}

function findInputElementGlobal(fieldname, knownContainer = null, doctype = null) {
  if (knownContainer) {
    const inp = knownContainer.querySelector('input, select, textarea');
    if (inp) return inp;
  }
  const container = findFieldContainerGlobal(fieldname, doctype);
  return container ? container.querySelector('input, select, textarea') : null;
}

export function clearActiveClientScriptRules(doctype = null) {
  if (doctype) {
    activeFieldOverrides.delete(doctype.trim().toLowerCase());
  } else {
    activeFieldOverrides.clear();
  }
  syncDynamicStyleTag();
}

/**
 * Starts a global MutationObserver that watches for DOM changes (React re-renders)
 * and keeps client-script field overrides active across the entire app.
 */
export function startGlobalDOMObserver(doctype) {
  if (typeof document === 'undefined') return;

  if (globalDOMObserver) {
    globalDOMObserver.disconnect();
  }

  globalDOMObserver = new MutationObserver(() => {
    applyActiveOverridesToDOM(doctype);
  });

  globalDOMObserver.observe(document.body, {
    childList: true,
    subtree: true
  });
}

export function stopGlobalDOMObserver() {
  if (globalDOMObserver) {
    globalDOMObserver.disconnect();
    globalDOMObserver = null;
  }
}

/**
 * Creates a global Form Controller (frm) that operates directly on any visible DOM form
 * and dispatches native React events, allowing scripts to execute across ANY DocType automatically.
 */
export function createGlobalFrm(doctype, options = {}) {
  const { view = 'Form', isNew = true } = options;

  let validationCancelled = false;
  let validationMessage = null;

  // Helper to find a field container in DOM
  const findFieldContainer = (fieldname) => findFieldContainerGlobal(fieldname, doctype);

  // Helper to find the input element itself
  const findInputElement = (fieldname) => {
    if (!fieldname) return null;
    const lower = fieldname.toLowerCase();
    const snake = lower.replace(/\s+/g, '_');
    const camel = lower.replace(/_([a-z])/g, (_, g) => g.toUpperCase());

    const selectors = [
      `input[name="${fieldname}"]`,
      `input[name="${snake}"]`,
      `input[name="${camel}"]`,
      `select[name="${fieldname}"]`,
      `select[name="${snake}"]`,
      `textarea[name="${fieldname}"]`,
      `[data-fieldname="${fieldname}"] input`,
      `[data-fieldname="${fieldname}"] select`,
      `[data-fieldname="${fieldname}"] textarea`
    ];

    for (const sel of selectors) {
      const el = document.querySelector(sel);
      if (el) return el;
    }

    const container = findFieldContainer(fieldname);
    if (container) {
      return container.querySelector('input, select, textarea');
    }

    return null;
  };

  // Helper to extract current live form values from DOM into frm.doc
  const readCurrentDocFromDOM = () => {
    const docData = {};
    const inputs = Array.from(document.querySelectorAll('input, select, textarea'));
    for (const inp of inputs) {
      let name = inp.getAttribute('name') || inp.getAttribute('data-fieldname') || inp.getAttribute('id');
      
      // If input has no name attribute (like SearchableSelect), check its parent container label
      if (!name) {
        const container = inp.closest('div[class*="group"], div[class*="field"], div[class*="-fg"], .clp-form-group, .sp-form-group, .pl-field-group, .so-fg, .info-field');
        if (container) {
          const lbl = container.querySelector('label, [class*="label"], .pl-field-label, .so-label');
          if (lbl) {
            name = (lbl.innerText || lbl.textContent || '').replace(/\*/g, '').replace(/:/g, '').trim().toLowerCase().replace(/\s+/g, '_');
          }
        }
      }

      if (name) {
        const val = inp.type === 'checkbox' ? inp.checked : inp.value;
        docData[name] = val;
        const snake = name.toLowerCase().replace(/\s+/g, '_');
        docData[snake] = val;
        // Also map without _id suffix (e.g. employee_id -> employee)
        if (snake.endsWith('_id')) {
          docData[snake.replace(/_id$/, '')] = val;
        } else {
          docData[`${snake}_id`] = val;
        }
      }
    }
    return docData;
  };

  const globalFrm = {
    doctype,
    get doc() {
      const activeRecord = (typeof window !== 'undefined' && window.__activeRecordData) ? window.__activeRecordData : {};
      return { doctype, ...activeRecord, ...readCurrentDocFromDOM(), ...globalFrm._internal_doc };
    },
    _internal_doc: {},

    _reset_validation() {
      validationCancelled = false;
      validationMessage = null;
    },

    _is_validation_cancelled() {
      return validationCancelled;
    },

    is_new() {
      return Boolean(isNew || window.location.pathname.includes('/new'));
    },

    /**
     * Updates an input value in DOM and dispatches native React change events
     */
    set_value(fieldname, value) {
      globalFrm._internal_doc[fieldname] = value;
      const el = findInputElement(fieldname);
      if (el) {
        const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
          window.HTMLInputElement.prototype,
          'value'
        )?.set || Object.getOwnPropertyDescriptor(
          window.HTMLSelectElement.prototype,
          'value'
        )?.set;

        if (nativeInputValueSetter) {
          nativeInputValueSetter.call(el, value);
        } else {
          el.value = value;
        }

        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));

        // If field is a SearchableSelect, select matching option directly if dropdown items exist
        const container = findFieldContainer(fieldname);
        if (container) {
          const matchingOption = Array.from(container.querySelectorAll('.searchable-select-item')).find(item => {
            const t = (item.textContent || '').trim().toLowerCase();
            return t === String(value).toLowerCase();
          });
          if (matchingOption) {
            matchingOption.click();
          }
        }
      }
    },

    /**
     * Sets multiple field values
     */
    set_values(valuesObj) {
      if (!valuesObj || typeof valuesObj !== 'object') return;
      Object.entries(valuesObj).forEach(([fn, val]) => {
        globalFrm.set_value(fn, val);
      });
    },

    /**
     * Dynamically updates field properties (hidden, read_only, required, label)
     */
    set_df_property(fieldname, property, value) {
      // 1. Dispatch custom event for React state hooks (e.g. useCustomFormLayout)
      try {
        window.dispatchEvent(
          new CustomEvent('crm:field_override', {
            detail: { doctype, fieldname, property, value }
          })
        );
      } catch (err) {
        console.warn('[globalFrm] error dispatching field override event:', err);
      }

      // 2. Register property override in active registry and sync dynamic CSS
      const dtKey = (doctype || '').trim().toLowerCase();
      if (!activeFieldOverrides.has(dtKey)) {
        activeFieldOverrides.set(dtKey, {});
      }
      const dtOverrides = activeFieldOverrides.get(dtKey);
      if (!dtOverrides[fieldname]) {
        dtOverrides[fieldname] = {};
      }

      const propKey = property === 'reqd' || property === 'mandatory' ? 'required' : property;
      dtOverrides[fieldname][propKey] = value;

      syncDynamicStyleTag();

      // 3. Immediately sweep and apply to DOM
      applyActiveOverridesToDOM(doctype);
    },

    toggle_display(fieldname, isVisible) {
      globalFrm.set_df_property(fieldname, 'hidden', !isVisible);
    },

    toggle_reqd(fieldname, isRequired) {
      globalFrm.set_df_property(fieldname, 'reqd', Boolean(isRequired));
    },

    toggle_enable(fieldname, isEnabled) {
      globalFrm.set_df_property(fieldname, 'read_only', !isEnabled);
    },

    /**
     * Injects an action button into the active form header bar or a dropdown menu group (e.g., 'Create')
     */
    add_custom_button(label, onClick, group = null) {
      if (!label || typeof onClick !== 'function') return;

      const groupNormalized = group ? String(group).trim().toLowerCase() : null;

      // When group is 'Create' (or 'Actions'), attach inside the Create dropdown menu
      if (groupNormalized === 'create') {
        const createMenuWrap = document.querySelector('.top-create-menu-wrap');
        if (createMenuWrap) {
          const insertOptionIntoMenu = (menuDropdown) => {
            const optId = `cs-create-opt-${label.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;
            if (menuDropdown.querySelector(`#${optId}`)) return;

            const item = document.createElement('div');
            item.id = optId;
            item.style.cssText = 'padding: 8px 12px; font-size: 13px; cursor: pointer; border-radius: 6px; display: flex; align-items: center; gap: 8px; color: var(--lp-dropdown-text, #1e293b);';
            item.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#0284c7" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg> <span>${label}</span>`;

            item.addEventListener('mouseenter', () => { item.style.background = 'var(--lp-dropdown-hover, #f1f5f9)'; });
            item.addEventListener('mouseleave', () => { item.style.background = 'transparent'; });
            item.addEventListener('click', (e) => {
              e.preventDefault();
              e.stopPropagation();
              onClick();
            });

            menuDropdown.appendChild(item);
          };

          // Watch for when Create dropdown is clicked/opened
          const observer = new MutationObserver(() => {
            const dropdown = createMenuWrap.querySelector('div[style*="position: absolute"]');
            if (dropdown) insertOptionIntoMenu(dropdown);
          });
          observer.observe(createMenuWrap, { childList: true, subtree: true });

          // Also inject immediately if dropdown is currently open
          const existingDropdown = createMenuWrap.querySelector('div[style*="position: absolute"]');
          if (existingDropdown) insertOptionIntoMenu(existingDropdown);
          return;
        }
      }

      const actionBars = [
        document.querySelector('.clp-header-actions'),
        document.querySelector('.page-action-bar .action-group'),
        document.querySelector('.page-action-bar'),
        document.querySelector('.modal-header .actions'),
        document.querySelector('.cs-ed-actions')
      ].filter(Boolean);

      const targetBar = actionBars[0];
      if (!targetBar) return;

      // Prevent duplicate buttons
      const btnId = `cs-btn-${label.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;
      if (document.getElementById(btnId)) return;

      const btn = document.createElement('button');
      btn.id = btnId;
      btn.type = 'button';
      btn.className = 'clp-btn';
      btn.style.height = '30px';
      btn.style.padding = '0 12px';
      btn.style.fontSize = '12px';
      btn.style.fontWeight = '600';
      btn.style.borderRadius = '8px';
      btn.style.border = '1px solid #cbd5e1';
      btn.style.background = '#ffffff';
      btn.style.color = '#1e293b';
      btn.style.cursor = 'pointer';
      btn.style.display = 'inline-flex';
      btn.style.alignItems = 'center';
      btn.style.gap = '6px';
      btn.style.marginRight = '8px';
      btn.textContent = label;

      btn.addEventListener('click', (e) => {
        e.preventDefault();
        onClick();
      });

      targetBar.insertBefore(btn, targetBar.firstChild);
    },

    msgprint(message, title = 'Notification') {
      const text = typeof message === 'object' ? JSON.stringify(message) : String(message);
      alert(`[${title}]\n${text}`);
    },

    throw(errorMessage) {
      validationCancelled = true;
      validationMessage = errorMessage || 'Operation cancelled by Client Script validation.';
      alert(`Validation Error: ${validationMessage}`);
      throw new Error(`[ClientScript Validation] ${validationMessage}`);
    },

    async call(endpoint, data = {}, method = 'POST') {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const url = endpoint.startsWith('http')
        ? endpoint
        : `${API_BASE_URL}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;

      const config = {
        method,
        url,
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      };

      if (method.toUpperCase() === 'GET') config.params = data;
      else config.data = data;

      const res = await axios(config);
      return res.data;
    }
  };

  return globalFrm;
}

