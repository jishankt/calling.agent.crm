import { useEffect, useRef, useState, useCallback } from 'react';
import { getClientScriptsForDocType } from './scriptLoader';
import { initializeClientScripts, scriptRegistry } from './ClientScriptEngine';
import { createFrm } from './frm';

/**
 * Universal React Hook that connects any CRM form component to the ERPNext-style Client Script Engine.
 * 
 * @param {Object} config
 * @param {string} config.doctype - The DocType name (e.g., 'Lead', 'Quotation', 'Sales Order')
 * @param {Object} config.doc - Current document state
 * @param {Function} config.setDoc - React state setter for the document
 * @param {Function} [config.setFieldProperty] - From useCustomFormLayout (optional)
 * @param {boolean} [config.isNew=false] - Whether the document is new
 * @param {boolean} [config.isDirty=false] - Whether the document has unsaved edits
 * @param {Function} [config.notify] - Universal toast notification function
 * 
 * @returns {Object} {
 *   frm: Object,                         // The frm controller
 *   customButtons: Array,                // Script-injected action buttons for header
 *   loadingScripts: boolean,             // Whether scripts are being loaded
 *   triggerField: Function,              // Call when an input changes
 *   triggerEvent: Function,              // Trigger arbitrary lifecycle events
 *   validateForm: Function               // Run before saving (returns boolean)
 * }
 */
export function useClientScript({
  doctype,
  doc,
  setDoc,
  setFieldProperty,
  isNew = false,
  isDirty = false,
  notify
}) {
  const [loadingScripts, setLoadingScripts] = useState(true);
  const [customButtons, setCustomButtons] = useState([]);
  const hasTriggeredOnload = useRef(false);
  const docRef = useRef(doc);
  docRef.current = doc;

  // Custom button handlers
  const handleAddCustomButton = useCallback((button) => {
    setCustomButtons((prev) => {
      // Avoid duplicate labels in same group
      const exists = prev.some(
        (b) => b.label === button.label && b.group === button.group
      );
      if (exists) return prev;
      return [...prev, button];
    });
  }, []);

  const handleClearCustomButtons = useCallback(() => {
    setCustomButtons([]);
  }, []);

  // Trigger field change helper
  const handleTriggerField = useCallback(
    async (dt, fieldname, value) => {
      if (!frmRef.current) return;
      await scriptRegistry.trigger(dt, fieldname, frmRef.current);
    },
    []
  );

  // Initialize the `frm` controller instance
  const frmRef = useRef(null);
  frmRef.current = createFrm({
    doctype,
    doc,
    setDoc,
    setFieldProperty,
    onTriggerField: handleTriggerField,
    addCustomButton: handleAddCustomButton,
    clearCustomButtons: handleClearCustomButtons,
    isNew,
    isDirty,
    notify
  });

  // Load and initialize scripts when doctype mounts
  useEffect(() => {
    let isMounted = true;
    if (!doctype) {
      setLoadingScripts(false);
      return;
    }

    async function loadAndExecuteScripts() {
      try {
        setLoadingScripts(true);
        const scripts = await getClientScriptsForDocType(doctype, 'Form');

        if (!isMounted) return;

        if (scripts.length > 0) {
          initializeClientScripts(scripts, doctype);

          // Trigger setup & onload once
          if (!hasTriggeredOnload.current && frmRef.current) {
            hasTriggeredOnload.current = true;
            await scriptRegistry.trigger(doctype, 'setup', frmRef.current);
            await scriptRegistry.trigger(doctype, 'onload', frmRef.current);
          }

          // Trigger refresh event on data load / mount
          if (frmRef.current) {
            await scriptRegistry.trigger(doctype, 'refresh', frmRef.current);
          }
        }
      } catch (err) {
        console.error(`[useClientScript] Error initializing scripts for ${doctype}:`, err);
      } finally {
        if (isMounted) setLoadingScripts(false);
      }
    }

    loadAndExecuteScripts();

    return () => {
      isMounted = false;
      handleClearCustomButtons();
      scriptRegistry.clear(doctype);
    };
  }, [doctype, handleClearCustomButtons]);

  /**
   * Helper to execute arbitrary events (e.g. 'refresh', 'on_submit')
   */
  const triggerEvent = useCallback(
    async (eventName, cdt = null, cdn = null) => {
      if (!frmRef.current) return true;
      return await scriptRegistry.trigger(doctype, eventName, frmRef.current, cdt, cdn);
    },
    [doctype]
  );

  /**
   * Helper to trigger field-level scripts from form onChange handlers
   */
  const triggerField = useCallback(
    async (fieldname, value) => {
      if (!frmRef.current) return;
      await scriptRegistry.trigger(doctype, fieldname, frmRef.current);
    },
    [doctype]
  );

  /**
   * Run before form save/submit operations.
   * Returns true if valid, or false if a script halted execution via frm.throw().
   */
  const validateForm = useCallback(async () => {
    if (!frmRef.current) return true;
    const isValid = await scriptRegistry.trigger(doctype, 'validate', frmRef.current);
    if (!isValid) return false;
    return await scriptRegistry.trigger(doctype, 'before_save', frmRef.current);
  }, [doctype]);

  return {
    frm: frmRef.current,
    customButtons,
    loadingScripts,
    triggerField,
    triggerEvent,
    validateForm
  };
}

