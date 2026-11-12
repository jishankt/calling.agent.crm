/**
 * Sandboxed execution environment for administrator Client Scripts.
 * 
 * Security Architecture:
 * 1. Blocks direct access to sensitive browser globals (window, document, localStorage,
 *    sessionStorage, cookie, indexedDB, fetch, XMLHttpRequest).
 * 2. Wraps execution in an isolated scope with a Proxy-based whitelist jail.
 * 3. Provides secure, standardized ERPNext namespaces:
 *    - frappe.ui.form.on(doctype, handlers)
 *    - crm.ui.form.on(doctype, handlers)
 * 4. Captures errors gracefully with line references without halting the host React app.
 */

/**
 * Creates a secure sandbox context for evaluating user scripts.
 * @param {Object} injectedContext - Explicitly permitted APIs and objects (e.g. frappe, crm, console).
 * @returns {Proxy} The sandboxed global object.
 */
function createSandboxScope(injectedContext) {
  // Blacklist of dangerous browser globals
  const blockedGlobals = [
    'window',
    'document',
    'globalThis',
    'self',
    'top',
    'parent',
    'frames',
    'localStorage',
    'sessionStorage',
    'indexedDB',
    'cookieStore',
    'fetch',
    'XMLHttpRequest',
    'WebSocket',
    'Worker',
    'SharedWorker',
    'Notification',
    'navigator',
    'location',
    'history',
    'eval',
    'Function'
  ];

  const jail = Object.create(null);

  // Block sensitive globals
  blockedGlobals.forEach((key) => {
    jail[key] = undefined;
  });

  // Inject allowed safe APIs
  Object.assign(jail, injectedContext);

  // Whitelist safe built-in JavaScript constructors & math
  const safeBuiltins = {
    Math,
    Date,
    Number,
    String,
    Boolean,
    Array,
    Object,
    RegExp,
    JSON,
    parseInt,
    parseFloat,
    isNaN,
    isFinite,
    encodeURI,
    decodeURI,
    encodeURIComponent,
    decodeURIComponent
  };
  Object.assign(jail, safeBuiltins);

  // Proxy intercepts all variable lookups
  return new Proxy(jail, {
    has(target, prop) {
      // Return true to trap all lookups inside the sandbox
      return true;
    },
    get(target, prop) {
      if (prop === Symbol.unscopables) {
        return undefined;
      }
      if (prop in target) {
        return target[prop];
      }
      // If undefined in jail, return undefined rather than leaking to global scope
      return undefined;
    },
    set(target, prop, value) {
      target[prop] = value;
      return true;
    }
  });
}

/**
 * Executes a client script string inside the sandboxed environment.
 * @param {string} code - The JavaScript source code of the Client Script.
 * @param {Object} injectedContext - Context providing { frappe, crm, console, ... }.
 * @param {string} scriptName - Debugging label for error reporting.
 */
export function executeInSandbox(code, injectedContext = {}, scriptName = 'ClientScript') {
  if (!code || typeof code !== 'string' || !code.trim()) {
    return { success: true };
  }

  try {
    const sandboxScope = createSandboxScope(injectedContext);

    // Using `with (sandboxScope)` ensures identifier lookups resolve within the sandbox scope first
    const runner = new Function(
      'sandboxScope',
      `
      with (sandboxScope) {
        return (function() {
          "use strict";
          ${code}
        })();
      }
      `
    );

    runner(sandboxScope);
    return { success: true };
  } catch (err) {
    console.error(`[ClientScript Sandbox Error] in script "${scriptName}":`, err);
    return {
      success: false,
      error: err.message || String(err)
    };
  }
}

