/**
 * Developer Field Inspector Overlay
 * 
 * Press and hold `Alt` (or toggle with `Alt + F`) to show badges next to every field
 * displaying its exact programmatic fieldname (e.g. `customer_name`, `supplier`, `commission_rate`).
 * 
 * Clicking any badge copies the fieldname to the clipboard for instant pasting into Client Scripts!
 */

let inspectorActive = false;
let isPinned = false;
let badgeContainer = null;

function ensureBadgeContainer() {
  if (!badgeContainer || !document.body.contains(badgeContainer)) {
    badgeContainer = document.createElement('div');
    badgeContainer.id = 'crm-field-inspector-container';
    badgeContainer.style.position = 'absolute';
    badgeContainer.style.top = '0';
    badgeContainer.style.left = '0';
    badgeContainer.style.width = '100%';
    badgeContainer.style.height = '100%';
    badgeContainer.style.pointerEvents = 'none';
    badgeContainer.style.zIndex = '999998';
    document.body.appendChild(badgeContainer);
  }
  return badgeContainer;
}

export function showFieldInspectorBadges() {
  if (inspectorActive) return;
  inspectorActive = true;

  const container = ensureBadgeContainer();
  container.innerHTML = '';

  const inputs = Array.from(document.querySelectorAll('input, select, textarea, .searchable-select-wrapper'));

  const seenFields = new Set();

  inputs.forEach((inp) => {
    // Determine the fieldname
    let fieldname = inp.getAttribute('name') || inp.getAttribute('data-fieldname') || inp.getAttribute('id');

    const wrapper = inp.closest(
      '.clp-form-group, .sp-form-group, .pl-field-group, .info-field, .salesstage-group, .cc-form-group, div[class*="form-group"], div[class*="field-group"], div[class$="-field"]'
    );

    if (!fieldname && wrapper) {
      const lbl = wrapper.querySelector('label, [class*="label"], .clp-label, .pl-field-label, .info-label');
      if (lbl) {
        fieldname = (lbl.innerText || lbl.textContent || '')
          .replace(/\*/g, '')
          .replace(/:/g, '')
          .trim()
          .toLowerCase()
          .replace(/\s+/g, '_');
      }
    }

    if (!fieldname || seenFields.has(fieldname)) return;
    seenFields.add(fieldname);

    const targetEl = wrapper || inp;
    const rect = targetEl.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0 || rect.top < -500) return;

    const badge = document.createElement('div');
    badge.className = 'crm-field-inspector-badge';
    badge.textContent = fieldname;
    badge.title = `Click to copy '${fieldname}' to clipboard`;

    Object.assign(badge.style, {
      position: 'absolute',
      top: `${rect.top + window.scrollY - 10}px`,
      left: `${rect.left + window.scrollX + Math.max(10, rect.width - 160)}px`,
      backgroundColor: 'transparent',
      color: '#64748b',
      fontSize: '11px',
      fontFamily: 'monospace',
      fontWeight: '600',
      padding: '0',
      borderRadius: '0',
      boxShadow: 'none',
      border: 'none',
      pointerEvents: 'auto',
      cursor: 'pointer',
      zIndex: '999999',
      transition: 'color 0.15s',
      userSelect: 'none',
      whiteSpace: 'nowrap'
    });

    badge.addEventListener('mouseenter', () => {
      badge.style.color = '#0f172a';
      badge.style.textDecoration = 'underline';
    });

    badge.addEventListener('mouseleave', () => {
      badge.style.color = '#64748b';
      badge.style.textDecoration = 'none';
    });

    badge.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      navigator.clipboard.writeText(fieldname);

      badge.textContent = `✓ Copied!`;
      badge.style.color = '#059669';
      setTimeout(() => {
        badge.textContent = fieldname;
        badge.style.color = '#64748b';
      }, 1200);
    });

    container.appendChild(badge);
  });
}

export function hideFieldInspectorBadges(force = false) {
  if (isPinned && !force) return;
  inspectorActive = false;
  if (badgeContainer) {
    badgeContainer.innerHTML = '';
  }
}

/**
 * Initializes global keyboard listeners for Alt and Alt+F.
 */
export function initFieldInspector() {
  if (typeof window === 'undefined') return;

  window.addEventListener('keydown', (e) => {
    // Alt + F toggles permanent pinned mode
    if (e.altKey && (e.key === 'f' || e.key === 'F')) {
      e.preventDefault();
      isPinned = !isPinned;
      if (isPinned) {
        showFieldInspectorBadges();
      } else {
        hideFieldInspectorBadges(true);
      }
      return;
    }

    // Holding Alt temporarily shows badges
    if (e.key === 'Alt') {
      showFieldInspectorBadges();
    }
  });

  window.addEventListener('keyup', (e) => {
    if (e.key === 'Alt' && !isPinned) {
      hideFieldInspectorBadges();
    }
  });

  window.addEventListener('scroll', () => {
    if (inspectorActive) {
      hideFieldInspectorBadges(true);
      showFieldInspectorBadges();
    }
  }, { passive: true });
}

