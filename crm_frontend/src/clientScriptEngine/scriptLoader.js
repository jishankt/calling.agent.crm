import axios from 'axios';
import { API_BASE_URL } from '../config';

const scriptCache = new Map();

/**
 * Fetches and caches active Client Scripts for a given DocType.
 * @param {string} doctype - DocType name (e.g. 'Lead', 'Quotation')
 * @param {string} view - View filter: 'Form' or 'List' (default 'Form')
 * @param {boolean} forceRefresh - If true, bypasses in-memory cache
 * @returns {Promise<Array>} List of client script records
 */
export async function getClientScriptsForDocType(doctype, view = 'Form', forceRefresh = false) {
  if (!doctype) return [];

  const cacheKey = `${doctype.trim().toLowerCase()}_${view ? view.trim().toLowerCase() : 'all'}`;

  if (!forceRefresh && scriptCache.has(cacheKey)) {
    return scriptCache.get(cacheKey);
  }

  try {
    const token = typeof window !== 'undefined'
      ? localStorage.getItem('access_token') || localStorage.getItem('token')
      : null;

    const url = `${API_BASE_URL}/client-scripts/doctype/${encodeURIComponent(doctype.trim())}${view ? `?view=${encodeURIComponent(view)}` : ''}`;

    const res = await axios.get(url, {
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    });

    const scripts = Array.isArray(res.data) ? res.data : [];
    scriptCache.set(cacheKey, scripts);
    return scripts;
  } catch (error) {
    // If backend returns 404 or fails, gracefully return empty list so the form continues uninterrupted
    console.warn(`[ClientScriptLoader] Could not load scripts for ${doctype}:`, error?.message || error);
    return [];
  }
}

/**
 * Invalidates the in-memory cache for a DocType or all DocTypes.
 * Called when an admin creates or edits a script.
 * @param {string} [doctype] - Specific DocType to invalidate, or null to clear all.
 */
export function invalidateScriptCache(doctype = null) {
  if (doctype) {
    const prefix = `${doctype.trim().toLowerCase()}_`;
    for (const key of scriptCache.keys()) {
      if (key.startsWith(prefix)) {
        scriptCache.delete(key);
      }
    }
  } else {
    scriptCache.clear();
  }
}

