import React, { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { resolveDocTypeFromPath } from './urlDocTypeResolver';
import { getClientScriptsForDocType } from './scriptLoader';
import { initializeClientScripts, scriptRegistry } from './ClientScriptEngine';
import {
  createGlobalFrm,
  clearActiveClientScriptRules,
  startGlobalDOMObserver,
  stopGlobalDOMObserver,
  applyActiveOverridesToDOM,
  getActiveFieldOverrides
} from './globalFrm';
import { initFieldInspector, hideFieldInspectorBadges } from './fieldInspector';

// Initialize keyboard listener once
if (typeof window !== 'undefined') {
  initFieldInspector();
}

/**
 * Universal Global Client Script Provider:
 * Automatically runs Client Scripts across all 224 DocTypes based on the current active URL.
 * Injects `window.cur_frm` and executes `setup`, `onload`, and `refresh` hooks seamlessly.
 */
export function GlobalClientScriptProvider({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const currentDocTypeRef = useRef(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.__appNavigate = navigate;
    }
  }, [navigate]);

  useEffect(() => {
    let isMounted = true;
    const resolved = resolveDocTypeFromPath(location.pathname);

    if (!resolved || !resolved.doctype) {
      currentDocTypeRef.current = null;
      return;
    }

    const { doctype, view } = resolved;
    currentDocTypeRef.current = doctype;

    async function loadAndRunGlobalScripts() {
      try {
        // Query both requested view and view-agnostic scripts
        let scripts = await getClientScriptsForDocType(doctype, view);
        if (!scripts || scripts.length === 0) {
          // If view was 'List' (e.g. /territories modal opening on list page) or 'Form', try without view filter
          scripts = await getClientScriptsForDocType(doctype, null, true);
        }
        if (!isMounted || !scripts || scripts.length === 0) return;

        initializeClientScripts(scripts, doctype);

        // Start DOM observer to keep client-script styles persistent across all re-renders
        startGlobalDOMObserver(doctype);

        let hasFiredLifecycle = false;
        const runHooks = async (isInitial = false) => {
          if (!isMounted || currentDocTypeRef.current !== doctype) return;

          const frm = createGlobalFrm(doctype, { view, isNew: location.pathname.includes('/new') });
          window.cur_frm = frm;
          window.frm = frm;

          // Only trigger setup, onload, and refresh on initial load, not repeatedly on timeouts
          if (isInitial || !hasFiredLifecycle) {
            hasFiredLifecycle = true;
            await scriptRegistry.trigger(doctype, 'setup', frm);
            await scriptRegistry.trigger(doctype, 'onload', frm);
            await scriptRegistry.trigger(doctype, 'refresh', frm);
          }

          // Sweep DOM to apply field overrides across asynchronous React render ticks
          applyActiveOverridesToDOM(doctype);
        };

        // Fire lifecycle once, then sweep DOM to guarantee catching late asynchronous React render updates
        runHooks(true);
        setTimeout(() => runHooks(false), 80);
        setTimeout(() => runHooks(false), 250);
        setTimeout(() => runHooks(false), 600);
        setTimeout(() => runHooks(false), 1200);
      } catch (err) {
        console.warn(`[GlobalClientScriptProvider] Error executing scripts for ${doctype}:`, err);
      }
    }

    loadAndRunGlobalScripts();

    // Global click listener to intercept Save / Submit buttons and run 'validate' hook
    const handleGlobalSaveIntercept = async (e) => {
      if (!currentDocTypeRef.current) return;
      const target = e.target;
      const btn = target.closest('button, [role="button"], input[type="submit"]');
      if (!btn) return;

      const text = (btn.innerText || btn.textContent || btn.value || '').trim().toLowerCase();
      const isSaveBtn =
        text === 'save' ||
        text === 'update' ||
        text.startsWith('save ') ||
        text.startsWith('update ') ||
        btn.classList.contains('clp-save-btn') ||
        btn.classList.contains('btn-save') ||
        btn.classList.contains('btn-primary');

      if (!isSaveBtn) return;

      const frm = window.cur_frm || createGlobalFrm(currentDocTypeRef.current, { isNew: location.pathname.includes('/new') });

      // Check required fields set by frm.toggle_reqd(...)
      const activeOverrides = getActiveFieldOverrides(currentDocTypeRef.current);
      for (const [fn, props] of Object.entries(activeOverrides)) {
        if (props.required) {
          const val = frm.doc[fn];
          if (!val || String(val).trim() === '') {
            alert(`Mandatory Field Required:\nPlease fill in ${fn.replace(/_/g, ' ')}`);
            e.preventDefault();
            e.stopPropagation();
            e.stopImmediatePropagation();
            return;
          }
        }
      }

      const isValid = await scriptRegistry.trigger(currentDocTypeRef.current, 'validate', frm);
      if (!isValid) {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
      }
    };

    // Global listener to dispatch field change events (e.g. commission_rate(frm))
    let changeDebounceTimer = null;
    const handleGlobalFieldChange = (e) => {
      if (!currentDocTypeRef.current) return;
      const target = e.target;
      if (!target || !['INPUT', 'SELECT', 'TEXTAREA'].includes(target.tagName)) return;

      let fieldname = target.getAttribute('name') || target.getAttribute('data-fieldname') || target.getAttribute('id');
      if (!fieldname) {
        const container = target.closest('div[class*="group"], div[class*="field"], div[class*="-fg"], .clp-form-group, .sp-form-group, .info-field, .pl-field-group, .so-fg');
        if (container) {
          const lbl = container.querySelector('label, [class*="label"], .pl-field-label, .so-label');
          if (lbl) {
            fieldname = (lbl.innerText || lbl.textContent || '').replace(/\*/g, '').replace(/:/g, '').trim().toLowerCase().replace(/\s+/g, '_');
          }
        }
      }

      if (!fieldname) return;

      const normField = fieldname.toLowerCase().replace(/\s+/g, '_');
      const frm = window.cur_frm || createGlobalFrm(currentDocTypeRef.current, { isNew: location.pathname.includes('/new') });

      clearTimeout(changeDebounceTimer);
      changeDebounceTimer = setTimeout(async () => {
        // Trigger field handler by exact name or snake_case name
        await scriptRegistry.trigger(currentDocTypeRef.current, normField, frm);
        if (normField !== fieldname) {
          await scriptRegistry.trigger(currentDocTypeRef.current, fieldname, frm);
        }
      }, 150);
    };

    window.addEventListener('click', handleGlobalSaveIntercept, true);
    window.addEventListener('input', handleGlobalFieldChange, true);
    window.addEventListener('change', handleGlobalFieldChange, true);

    return () => {
      isMounted = false;
      window.removeEventListener('click', handleGlobalSaveIntercept, true);
      window.removeEventListener('input', handleGlobalFieldChange, true);
      window.removeEventListener('change', handleGlobalFieldChange, true);
      clearTimeout(changeDebounceTimer);
      stopGlobalDOMObserver();
      clearActiveClientScriptRules();
      if (doctype) {
        scriptRegistry.clear(doctype);
      }
    };
  }, [location.pathname]);

  return <>{children}</>;
}

