import { executeInSandbox } from './sandbox';

// Shared sandbox state for frappe namespace across scripts
let globalFrappeValidated = true;

class ClientScriptRegistry {
  constructor() {
    // handlers map: doctype.toLowerCase() -> array of handler objects
    this.handlers = new Map();
  }

  /**
   * Registers event handlers for a DocType.
   * Mirrors `frappe.ui.form.on(doctype, handlers)`
   * 
   * @param {string} doctype - Target DocType
   * @param {Object} handlerMap - Event callbacks:
   *   {
   *     setup: (frm) => {},
   *     onload: (frm) => {},
   *     refresh: (frm) => {},
   *     validate: (frm) => {},
   *     before_save: (frm) => {},
   *     after_save: (frm) => {},
   *     on_submit: (frm) => {},
   *     before_cancel: (frm) => {},
   *     [fieldname]: (frm, cdt, cdn) => {}
   *   }
   */
  register(doctype, handlerMap) {
    if (!doctype || !handlerMap || typeof handlerMap !== 'object') return;
    const dt = doctype.trim().toLowerCase();
    if (!this.handlers.has(dt)) {
      this.handlers.set(dt, []);
    }
    this.handlers.get(dt).push(handlerMap);
  }

  /**
   * Clears handlers for a DocType or all DocTypes.
   */
  clear(doctype = null) {
    if (doctype) {
      this.handlers.delete(doctype.trim().toLowerCase());
    } else {
      this.handlers.clear();
    }
  }

  /**
   * Dispatches an event to all registered scripts for the DocType.
   * @param {string} doctype - DocType name
   * @param {string} eventName - Lifecycle event or fieldname
   * @param {Object} frm - The frm controller
   * @param {string} [cdt] - Child DocType name if child event
   * @param {string} [cdn] - Child DocName or index if child event
   * @returns {Promise<boolean>} True if all handlers succeeded; False if cancelled via frm.throw()
   */
  async trigger(doctype, eventName, frm, cdt = null, cdn = null) {
    if (!doctype || !eventName) return true;
    const dt = doctype.trim().toLowerCase();
    const handlerList = this.handlers.get(dt) || [];

    frm._reset_validation();
    globalFrappeValidated = true;

    for (const h of handlerList) {
      const fn = h[eventName];
      if (typeof fn === 'function') {
        try {
          const res = fn(frm, cdt, cdn);
          if (res instanceof Promise) {
            await res;
          }
        } catch (err) {
          // If cancelled via frm.throw or frappe.validated = false, stop execution and signal validation failure
          if (frm._is_validation_cancelled() || globalFrappeValidated === false) {
            return false;
          }
          console.error(`[ClientScript Engine Error] in ${doctype}.${eventName}:`, err);
        }
      }
    }

    return !frm._is_validation_cancelled() && globalFrappeValidated !== false;
  }
}

/**
 * Singleton Registry Instance
 */
export const scriptRegistry = new ClientScriptRegistry();

/**
 * Initializes and executes loaded client scripts for a DocType.
 * Registers `frappe.ui.form.on` and `crm.ui.form.on` inside the sandbox.
 * 
 * @param {Array} scriptRecords - Array of script objects [{ name, script, dt, ... }]
 * @param {string} targetDocType - The DocType being rendered
 */
export function initializeClientScripts(scriptRecords, targetDocType) {
  if (!Array.isArray(scriptRecords) || scriptRecords.length === 0) {
    return;
  }

  // Clear existing handlers for this DocType to avoid stale duplicates
  scriptRegistry.clear(targetDocType);

  // Build the sandboxed `frappe` and `crm` namespaces
  const formOnHandler = (doctype, handlerMap) => {
    scriptRegistry.register(doctype, handlerMap);
  };

  const sandboxFrappe = {
    get validated() {
      return globalFrappeValidated;
    },
    set validated(val) {
      globalFrappeValidated = Boolean(val);
    },
    set_route: (...args) => {
      let route = '';
      let state = {};

      if (args.length === 1 && typeof args[0] === 'string') {
        route = args[0];
      } else if (args.length === 1 && Array.isArray(args[0])) {
        const parts = args[0];
        route = '/' + parts.map(p => String(p).toLowerCase().replace(/\s+/g, '-')).join('/');
      } else if (args.length >= 2 && Array.isArray(args[0])) {
        const parts = args[0];
        route = '/' + parts.map(p => String(p).toLowerCase().replace(/\s+/g, '-')).join('/');
        if (typeof args[1] === 'object') {
          state = args[1];
        }
      } else if (args.length >= 2 && typeof args[0] === 'string' && typeof args[1] === 'object') {
        route = args[0];
        state = args[1];
      } else if (args.length > 1) {
        route = '/' + args.filter(a => typeof a === 'string').map(p => String(p).toLowerCase().replace(/\s+/g, '-')).join('/');
      }

      if (!route.startsWith('/')) route = '/' + route;

      if (typeof window !== 'undefined' && typeof window.__appNavigate === 'function') {
        window.__appNavigate(route, { state });
      } else if (typeof window !== 'undefined') {
        window.location.href = route;
      }
    },
    ui: {
      form: {
        on: formOnHandler
      }
    },
    msgprint: (msg) => {
      const text = typeof msg === 'object' ? (msg.message || JSON.stringify(msg)) : String(msg);
      if (typeof window !== 'undefined' && window.alert) window.alert(text);
    },
    show_alert: (message, duration = 5) => {
      let text = '';
      let indicator = 'blue';

      if (typeof message === 'object' && message !== null) {
        text = message.message || JSON.stringify(message);
        if (message.indicator) indicator = String(message.indicator).toLowerCase();
      } else {
        text = String(message);
      }

      const colorMap = {
        green: { bg: '#059669', dot: '#a7f3d0' },
        red: { bg: '#dc2626', dot: '#fecaca' },
        orange: { bg: '#d97706', dot: '#fde68a' },
        yellow: { bg: '#ca8a04', dot: '#fef08a' },
        blue: { bg: '#2563eb', dot: '#bfdbfe' },
        purple: { bg: '#7c3aed', dot: '#ddd6fe' }
      };

      const theme = colorMap[indicator] || { bg: '#0f172a', dot: '#38bdf8' };

      if (typeof window !== 'undefined') {
        const existing = document.querySelector('.frappe-alert-toast');
        if (existing) {
          existing.remove();
        }

        const toast = document.createElement('div');
        toast.className = 'frappe-alert-toast';

        // Add indicator dot + text
        toast.innerHTML = `<span style="display:inline-block;width:8px;height:8px;border-radius:50%;background-color:${theme.dot};margin-right:10px;vertical-align:middle;box-shadow:0 0 6px ${theme.dot};"></span><span style="vertical-align:middle;">${text}</span>`;

        Object.assign(toast.style, {
          position: 'fixed',
          top: '24px',
          right: '24px',
          backgroundColor: theme.bg,
          color: '#ffffff',
          padding: '12px 20px',
          borderRadius: '8px',
          boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.25), 0 8px 10px -6px rgba(0, 0, 0, 0.15)',
          fontSize: '14px',
          fontWeight: '500',
          zIndex: '999999',
          display: 'flex',
          alignItems: 'center',
          transition: 'all 0.3s ease',
          opacity: '0',
          transform: 'translateY(-10px)'
        });
        document.body.appendChild(toast);
        requestAnimationFrame(() => {
          toast.style.opacity = '1';
          toast.style.transform = 'translateY(0)';
        });
        setTimeout(() => {
          toast.style.opacity = '0';
          toast.style.transform = 'translateY(-10px)';
          setTimeout(() => toast.remove(), 300);
        }, (duration || 5) * 1000);
      }
    },
    throw: (msg) => {
      globalFrappeValidated = false;
      if (typeof window !== 'undefined' && window.alert) window.alert(msg);
      throw new Error(msg);
    },
    // Standard ERPNext client utilities
    call: async (opts) => {
      if (window.cur_frm && typeof window.cur_frm.call === 'function') {
        return window.cur_frm.call(opts.method || opts.endpoint, opts.args || opts.data, opts.type || 'POST');
      }
    },
    db: {
      get_value: async (doctype, name, fieldname) => {
        if (window.cur_frm && typeof window.cur_frm.call === 'function') {
          return window.cur_frm.call(`/api/resource/${encodeURIComponent(doctype)}/${encodeURIComponent(name)}`, {}, 'GET');
        }
        return null;
      }
    },
    datetime: {
      nowdate: () => new Date().toISOString().split('T')[0],
      now_datetime: () => new Date().toISOString(),
      get_today: () => new Date().toISOString().split('T')[0]
    }
  };

  const sandboxCrm = {
    ui: {
      form: {
        on: formOnHandler
      }
    }
  };

  // Safe console for logging inside sandboxed scripts
  const sandboxConsole = {
    log: (...args) => console.log(`[ClientScript: ${targetDocType}]`, ...args),
    warn: (...args) => console.warn(`[ClientScript: ${targetDocType}]`, ...args),
    error: (...args) => console.error(`[ClientScript: ${targetDocType}]`, ...args)
  };

  scriptRecords.forEach((rec) => {
    if (!rec.script || !rec.enabled) return;

    executeInSandbox(
      rec.script,
      {
        frappe: sandboxFrappe,
        crm: sandboxCrm,
        console: sandboxConsole
      },
      rec.name || targetDocType
    );
  });
}

