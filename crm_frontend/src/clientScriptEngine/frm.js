import axios from 'axios';
import { API_BASE_URL } from '../config';

/**
 * Creates an ERPNext-compliant `frm` object that bridges the host React form state
 * with the Client Script runtime environment.
 * 
 * @param {Object} options
 * @param {string} options.doctype - Target DocType name (e.g., "Lead", "Quotation")
 * @param {Object} options.doc - Current document state object
 * @param {Function} options.setDoc - React setState function for the document
 * @param {Function} [options.setFieldProperty] - Optional function from useCustomFormLayout (hidden, required, read_only)
 * @param {Function} [options.onTriggerField] - Callback invoked when frm.set_value modifies a field
 * @param {Function} [options.addCustomButton] - Callback to mount a button in the form header
 * @param {Function} [options.clearCustomButtons] - Callback to clear script-injected buttons
 * @param {boolean} [options.isNew] - Whether the document is new/unsaved
 * @param {boolean} [options.isDirty] - Whether the document has unsaved edits
 * @param {Function} [options.notify] - Universal toast / message notification callback
 */
export function createFrm(options) {
  const {
    doctype,
    doc,
    setDoc,
    setFieldProperty,
    onTriggerField,
    addCustomButton,
    clearCustomButtons,
    isNew = false,
    isDirty = false,
    notify
  } = options;

  // Track dynamic field property overrides locally if setFieldProperty is not provided
  const fieldProperties = {};
  const customButtons = [];
  let validationCancelled = false;
  let validationMessage = null;

  const frm = {
    doctype,
    doc: { ...doc },

    /**
     * Checks if the document is being newly created
     */
    is_new() {
      return Boolean(isNew || !frm.doc.id || !frm.doc.name);
    },

    /**
     * Checks if the document has unsaved modifications
     */
    is_dirty() {
      return Boolean(isDirty);
    },

    /**
     * Sets a field value and triggers downstream field change listeners
     * @param {string} fieldname - Field name (e.g., "rate", "status")
     * @param {*} value - New value
     * @param {boolean} [silent=false] - If true, updates value without triggering change listener
     */
    set_value(fieldname, value, silent = false) {
      if (!fieldname) return;
      frm.doc[fieldname] = value;

      if (typeof setDoc === 'function') {
        setDoc((prev) => {
          if (!prev) return { [fieldname]: value };
          return { ...prev, [fieldname]: value };
        });
      }

      if (!silent && typeof onTriggerField === 'function') {
        onTriggerField(doctype, fieldname, value);
      }
    },

    /**
     * Sets multiple field values at once
     * @param {Object} valuesObj - Key-value map of field updates
     */
    set_values(valuesObj) {
      if (!valuesObj || typeof valuesObj !== 'object') return;
      Object.entries(valuesObj).forEach(([fn, val]) => {
        frm.set_value(fn, val, true);
      });
      if (typeof setDoc === 'function') {
        setDoc((prev) => ({ ...prev, ...valuesObj }));
      }
    },

    /**
     * Dynamically sets a field property (e.g., hidden, read_only, reqd, label)
     * @param {string} fieldname - Field name
     * @param {string} property - "hidden" | "read_only" | "reqd" | "mandatory" | "label"
     * @param {*} value - Property value (boolean or string)
     */
    set_df_property(fieldname, property, value) {
      if (!fieldname || !property) return;
      if (!fieldProperties[fieldname]) {
        fieldProperties[fieldname] = {};
      }
      fieldProperties[fieldname][property] = value;

      if (typeof setFieldProperty === 'function') {
        let normProp = property;
        if (normProp === 'reqd' || normProp === 'mandatory') normProp = 'required';
        setFieldProperty(fieldname, normProp, value);
      }
    },

    /**
     * Toggles whether a field is mandatory (required)
     */
    toggle_reqd(fieldname, isRequired) {
      frm.set_df_property(fieldname, 'reqd', Boolean(isRequired));
    },

    /**
     * Toggles field visibility
     */
    toggle_display(fieldname, isVisible) {
      frm.set_df_property(fieldname, 'hidden', !isVisible);
    },

    /**
     * Toggles whether a field is editable or read-only
     */
    toggle_enable(fieldname, isEnabled) {
      frm.set_df_property(fieldname, 'read_only', !isEnabled);
    },

    /**
     * Adds a custom action button to the form header
     * @param {string} label - Button label
     * @param {Function} onClick - Action handler
     * @param {string} [group] - Optional group dropdown name
     */
    add_custom_button(label, onClick, group = null) {
      const btn = { label, onClick: () => onClick(frm), group };
      customButtons.push(btn);
      if (typeof addCustomButton === 'function') {
        addCustomButton(btn);
      }
    },

    /**
     * Clears script-added custom buttons
     */
    clear_custom_buttons() {
      customButtons.length = 0;
      if (typeof clearCustomButtons === 'function') {
        clearCustomButtons();
      }
    },

    /**
     * Displays a notification / message to the user
     * @param {string} message - Message text
     * @param {string} [title] - Optional title
     */
    msgprint(message, title = 'Notification') {
      if (typeof notify === 'function') {
        notify({ message, title, type: 'info' });
      } else if (typeof window !== 'undefined' && window.alert) {
        window.alert(message);
      } else {
        console.log(`[frm.msgprint] ${title}: ${message}`);
      }
    },

    /**
     * Halts form submission / validation and alerts the user with an error
     * @param {string} message - Error description
     */
    throw(message) {
      validationCancelled = true;
      validationMessage = message;
      if (typeof notify === 'function') {
        notify({ message, title: 'Validation Error', type: 'error' });
      } else if (typeof window !== 'undefined' && window.alert) {
        window.alert(`Error: ${message}`);
      } else {
        console.error(`[frm.throw] ${message}`);
      }
      throw new Error(`[ClientScript Validation] ${message}`);
    },

    /**
     * Resets any previous throw() cancellation state
     */
    _reset_validation() {
      validationCancelled = false;
      validationMessage = null;
    },

    /**
     * Checks if form submission was cancelled by frm.throw()
     */
    _is_validation_cancelled() {
      return validationCancelled;
    },

    _get_validation_message() {
      return validationMessage;
    },

    /**
     * Makes an authenticated API call via the backend proxy
     * @param {string} endpoint - API path (e.g. "/api/leads/verify-email")
     * @param {Object} [data] - Request payload
     * @param {string} [method="POST"] - HTTP method
     */
    async call(endpoint, data = {}, method = 'POST') {
      const token = typeof window !== 'undefined'
        ? localStorage.getItem('access_token') || localStorage.getItem('token')
        : null;

      const url = endpoint.startsWith('http')
        ? endpoint
        : `${API_BASE_URL}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;

      const config = {
        method,
        url,
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      };

      if (method.toUpperCase() === 'GET') {
        config.params = data;
      } else {
        config.data = data;
      }

      const res = await axios(config);
      return res.data;
    }
  };

  return frm;
}

