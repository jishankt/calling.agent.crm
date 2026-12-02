import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import ReactDOM from "react-dom";
import { useLocation } from "react-router-dom";
import {
    Columns,
    Columns3,
    Search,
    Check,
    X,
    RotateCcw,
    ArrowUp,
    ArrowDown,
    Plus,
    AlertCircle,
    GripVertical,
    Maximize2,
    Minimize2
} from "lucide-react";
import { API_BASE_URL } from "../../config";
import { getDoctypeAlias } from "../../utils/doctypeAliases";

// Universal in-memory cache for records across DocTypes
const rowRecordCache = new Map();
let latestListRecords = [];

/**
 * Helper to index a list record into rowRecordCache under multiple possible keys
 */
function indexRecord(item) {
    if (!item || typeof item !== "object") return;
    if (item.id !== undefined && item.id !== null) {
        rowRecordCache.set(String(item.id), item);
    }
    if (item.customer_code) {
        rowRecordCache.set(String(item.customer_code).trim(), item);
    }
    if (item.item_code) {
        rowRecordCache.set(String(item.item_code).trim(), item);
    }
    if (item.series) {
        rowRecordCache.set(String(item.series).trim(), item);
    }
    if (item.name) {
        rowRecordCache.set(String(item.name).trim(), item);
    }
    if (item.code) {
        rowRecordCache.set(String(item.code).trim(), item);
    }
    if (item.lead_id) {
        rowRecordCache.set(String(item.lead_id).trim(), item);
    }
    if (item.erp_lead_id) {
        rowRecordCache.set(String(item.erp_lead_id).trim(), item);
    }
}

// 1. Intercept window.fetch to automatically cache JSON records across all List Screens
if (typeof window !== "undefined" && !window.__crm_col_fetch_intercepted) {
    window.__crm_col_fetch_intercepted = true;
    const originalFetch = window.fetch;
    window.fetch = async function (...args) {
        const response = await originalFetch.apply(this, args);
        try {
            const clone = response.clone();
            const contentType = clone.headers.get("content-type");
            if (contentType && contentType.includes("application/json")) {
                clone.json().then((data) => {
                    if (!data) return;
                    const items = Array.isArray(data)
                        ? data
                        : Array.isArray(data.data)
                            ? data.data
                            : Array.isArray(data.items)
                                ? data.items
                                : null;

                    if (items && Array.isArray(items)) {
                        latestListRecords = items;
                        items.forEach(indexRecord);
                    }
                }).catch(() => { });
            }
        } catch (e) { }
        return response;
    };
}

// 2. Intercept XMLHttpRequest to capture axios responses across all List Screens
if (typeof window !== "undefined" && !window.__crm_col_xhr_intercepted) {
    window.__crm_col_xhr_intercepted = true;
    const originalOpen = XMLHttpRequest.prototype.open;
    const originalSend = XMLHttpRequest.prototype.send;

    XMLHttpRequest.prototype.open = function (...args) {
        this._url = args[1];
        return originalOpen.apply(this, args);
    };

    XMLHttpRequest.prototype.send = function (...args) {
        this.addEventListener("load", function () {
            try {
                const responseType = this.responseType;
                if (responseType === "" || responseType === "text" || responseType === "json") {
                    const text = responseType === "json" ? JSON.stringify(this.response) : this.responseText;
                    if (text && text.startsWith("[") || (text && text.startsWith("{"))) {
                        const parsed = responseType === "json" ? this.response : JSON.parse(text);
                        const items = Array.isArray(parsed)
                            ? parsed
                            : Array.isArray(parsed.data)
                                ? parsed.data
                                : Array.isArray(parsed.items)
                                    ? parsed.items
                                    : null;

                        if (items && Array.isArray(items)) {
                            latestListRecords = items;
                            items.forEach(indexRecord);
                        }
                    }
                }
            } catch (e) { }
        });
        return originalSend.apply(this, args);
    };
}

/**
 * Robust URL builder that prevents duplicate "/api" prefixes
 */
function buildApiUrl(endpoint) {
    const base = (API_BASE_URL || "/api").replace(/\/+$/, "");
    const cleanEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;

    if (base.endsWith("/api") && cleanEndpoint.startsWith("/api/")) {
        return `${base}${cleanEndpoint.slice(4)}`;
    }
    return `${base}${cleanEndpoint}`;
}

/**
 * Filter out internal IDs, security fields, and unsupported layout breaks
 */
function isDisplayableField(field) {
    if (!field || !field.fieldname) return false;
    const name = field.fieldname.toLowerCase();
    if (["id", "company_id", "password", "password_hash"].includes(name)) return false;

    const type = (field.fieldtype || "").toLowerCase();
    if (["table", "section break", "column break", "tab break", "html"].includes(type)) return false;
    return true;
}

/**
 * Maps header text to field key by matching against schema fields
 */
function matchHeaderToFieldKey(thText, availableFields) {
    const clean = (thText || "").toLowerCase().replace(/[^a-z0-9]/g, "");
    if (!clean) return null;

    for (const f of availableFields) {
        const fNameClean = f.fieldname.toLowerCase().replace(/[^a-z0-9]/g, "");
        const fLabelClean = (f.label || "").toLowerCase().replace(/[^a-z0-9]/g, "");
        if (clean === fNameClean || clean === fLabelClean) {
            return f.fieldname;
        }
    }

    // Common fallbacks
    if (clean === "code") {
        const f = availableFields.find((x) => x.fieldname.includes("code"));
        if (f) return f.fieldname;
    }
    if (clean === "created" || clean === "date" || clean === "createddate") {
        const f = availableFields.find((x) => x.fieldname === "created_at" || x.fieldname.includes("date") || x.fieldname.includes("since"));
        if (f) return f.fieldname;
    }
    if (clean === "name") {
        const f = availableFields.find((x) => x.fieldname.includes("name"));
        if (f) return f.fieldname;
    }
    if (clean === "type") {
        const f = availableFields.find((x) => x.fieldname.includes("type"));
        if (f) return f.fieldname;
    }
    if (clean === "status") {
        const f = availableFields.find((x) => x.fieldname === "status");
        if (f) return f.fieldname;
    }

    return clean;
}

/**
 * Extract actual record field value supporting fieldname variations, aliases, and nested objects
 */
function extractRecordFieldValue(record, colKey) {
    if (!record || typeof record !== "object") return null;

    // Direct match
    if (record[colKey] !== undefined && record[colKey] !== null) {
        return record[colKey];
    }

    // Case-insensitive match
    const lower = colKey.toLowerCase();
    for (const k of Object.keys(record)) {
        if (k.toLowerCase() === lower && record[k] !== undefined && record[k] !== null) {
            return record[k];
        }
    }

    // Common aliases & relationships across CRM DocTypes
    const ALIAS_MAP = {
        email: ["email_id", "contact_email", "company_email"],
        email_id: ["email", "contact_email", "company_email"],
        mobile: ["mobile_no", "contact_phone", "phone_no", "phone", "personal_mobile_number"],
        mobile_no: ["mobile", "contact_phone", "phone_no", "phone", "personal_mobile_number"],
        phone: ["phone_no", "mobile_no", "contact_phone", "mobile"],
        phone_no: ["phone", "mobile_no", "contact_phone", "mobile"],
        territory: ["territory_name", "territory_id"],
        territory_name: ["territory"],
        customer_group: ["customer_group_name", "customer_group_id"],
        customer_group_name: ["customer_group"],
        item_group: ["item_group_name", "item_group_id"],
        created_at: ["customer_since", "date", "creation", "created_date"],
        date: ["created_at", "transaction_date", "posting_date"],
        lead_name: ["customer_name", "party_name", "organization_name", "title"],
        customer_name: ["lead_name", "organization_name", "name"],
        deal_value: ["amount", "grand_total", "total_amount", "net_total"],
        amount: ["deal_value", "grand_total", "total_amount", "net_total"],
        stage: ["sales_stage", "workflow_state"],
        sales_stage: ["stage", "workflow_state"],
        source: ["lead_source"],
        lead_source: ["source"],
        status: ["docstatus", "doc_status", "workflow_state"]
    };

    if (ALIAS_MAP[colKey]) {
        for (const alt of ALIAS_MAP[colKey]) {
            if (record[alt] !== undefined && record[alt] !== null && record[alt] !== "") {
                return record[alt];
            }
        }
    }

    // Nested object lookup (e.g. record.territory = { name: "North" })
    if (record[colKey] && typeof record[colKey] === "object") {
        return record[colKey].name || record[colKey].title || record[colKey].label || null;
    }

    return null;
}

/**
 * Safely format cell content for display in table cells
 */
function renderCellContent(td, val, colKey) {
    td.innerHTML = "";
    if (val === undefined || val === null || val === "") {
        td.textContent = "—";
        td.style.color = "#64748b";
    } else if (typeof val === "boolean") {
        td.textContent = val ? "Yes" : "No";
    } else if (typeof val === "object") {
        td.textContent = val.name || val.title || JSON.stringify(val);
    } else if (colKey.includes("date") || colKey.includes("_at") || colKey.includes("_since")) {
        try {
            const d = new Date(val);
            td.textContent = isNaN(d.getTime()) ? String(val) : d.toLocaleDateString();
        } catch (e) {
            td.textContent = String(val);
        }
    } else if (colKey === "status" || colKey.includes("status")) {
        const badge = document.createElement("span");
        badge.className = "status-badge";
        badge.textContent = String(val);
        badge.style.padding = "2px 8px";
        badge.style.borderRadius = "4px";
        badge.style.fontSize = "11px";
        badge.style.fontWeight = "600";
        badge.style.background = "rgba(16, 185, 129, 0.15)";
        badge.style.color = "#10b981";
        td.appendChild(badge);
    } else if (typeof val === "number") {
        td.textContent = Number.isInteger(val) ? String(val) : val.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    } else {
        td.textContent = String(val);
    }
}

/**
 * Universal Scoped Styles for Table Layout, Horizontal Scrolling, Modal & Drag-and-Drop
 */
const STYLES = `
/* ==========================================================================
   Table Alignment & Horizontal Scrolling Styles
   ========================================================================== */

/* Table Scroll Containers */
.table-scroll-container,
.table-wrapper,
.table-card,
.customer-list-page .table-card,
.lead-list-page .table-card,
.crm-table-container {
  overflow-x: auto !important;
  max-width: 100% !important;
  -webkit-overflow-scrolling: touch !important;
  box-sizing: border-box !important;
}

/* Base table architecture: expands to max-content to prevent awkward column shrinking */
.table-scroll-container table,
.table-wrapper table,
table.data-table,
.report-table {
  width: max-content !important;
  min-width: 100% !important;
  table-layout: auto !important;
  border-collapse: separate !important;
  border-spacing: 0 !important;
}

/* Header and Data cells consistent sizing & alignment */
.table-scroll-container table th,
.table-scroll-container table td,
table.data-table th,
table.data-table td,
.report-table th,
.report-table td {
  box-sizing: border-box !important;
  white-space: nowrap !important;
  min-width: 140px !important;
  padding: 11px 16px !important;
  vertical-align: middle !important;
}

/* Checkbox column width */
.table-scroll-container table th.col-checkbox,
.table-scroll-container table td.col-checkbox,
table.data-table th.col-checkbox,
table.data-table td.col-checkbox,
th:has(input[type="checkbox"]),
td:has(input[type="checkbox"]) {
  width: 48px !important;
  min-width: 48px !important;
  max-width: 48px !important;
  text-align: center !important;
  padding: 8px !important;
}

/* Actions column width */
.table-scroll-container table th:last-child,
.table-scroll-container table td:last-child,
table.data-table th:last-child,
table.data-table td:last-child {
  min-width: 90px !important;
  text-align: center !important;
}

/* Custom Injected Column Headings */
th.universal-custom-col {
  font-weight: 600 !important;
  font-size: 12px !important;
  letter-spacing: 0.02em !important;
  color: #94a3b8 !important;
  text-align: left !important;
  user-select: none !important;
}
html[data-theme="light"] th.universal-custom-col {
  color: #475569 !important;
}

/* Custom Injected Column Data Cells */
td.universal-custom-col {
  font-size: 13px !important;
  color: #f1f5f9 !important;
  text-align: left !important;
}
html[data-theme="light"] td.universal-custom-col {
  color: #1e293b !important;
}

/* ==========================================================================
   Customize Columns Trigger Button & Modal Dialog
   ========================================================================== */

/* Button trigger inside list action bar */
.universal-customize-col-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 28px;
  min-width: 28px;
  padding: 0 7px;
  font-size: 11.5px;
  font-weight: 600;
  color: #94a3b8;
  background: #151b2b;
  border: 1px solid #263044;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  box-sizing: border-box;
  white-space: nowrap;
}
.universal-customize-col-btn:hover {
  color: #ffffff;
  background: #1a2236;
  border-color: #d946ef;
  transform: translateY(-1px);
}
.universal-customize-col-btn:focus,
.universal-customize-col-btn:focus-visible {
  outline: none;
  border-color: #d946ef;
  box-shadow: 0 0 0 2px rgba(217, 70, 239, 0.25);
}
html[data-theme="light"] .universal-customize-col-btn {
  background: #ffffff;
  color: #475569;
  border-color: #cbd5e1;
}
html[data-theme="light"] .universal-customize-col-btn:hover {
  background: #f8fafc;
  color: #0f172a;
  border-color: #d946ef;
}
html[data-theme="light"] .universal-customize-col-btn:focus,
html[data-theme="light"] .universal-customize-col-btn:focus-visible {
  border-color: #d946ef;
  box-shadow: 0 0 0 2px rgba(217, 70, 239, 0.25);
}

/* Drawer Backdrop Overlay */
.universal-col-modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.62);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
  z-index: 99999;
  display: flex;
  justify-content: flex-end;
  align-items: center;
  padding: 0;
  overflow: hidden;
  animation: universalFadeIn 0.2s ease-out;
}
.universal-col-modal-overlay.is-expanded {
  align-items: stretch;
  justify-content: flex-start;
}

@keyframes universalFadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes universalSlideInRight {
  from { transform: translateX(100%); }
  to { transform: translateX(0); }
}

/* Right-anchored Drawer Container (Comfortable reduced height) */
.universal-col-modal-card {
  width: 74vw;
  max-width: 940px;
  min-width: 580px;
  height: calc(100vh - 80px);
  max-height: calc(100vh - 80px);
  margin: 0 24px 0 0;
  border-radius: 18px;
  border: 1px solid #222d42;
  box-shadow: 0 25px 60px -15px rgba(0, 0, 0, 0.55), 0 0 0 1px rgba(255, 255, 255, 0.05);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  animation: universalSlideInRight 0.25s cubic-bezier(0.16, 1, 0.3, 1);
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  color: #f1f5f9;
  background: #0f1422;
  box-sizing: border-box;
  transition: width 0.25s cubic-bezier(0.16, 1, 0.3, 1), height 0.25s cubic-bezier(0.16, 1, 0.3, 1), margin 0.25s ease, border-radius 0.25s ease;
}
html[data-theme="light"] .universal-col-modal-card {
  background: #ffffff;
  border-color: #e2e8f0;
  color: #0f172a;
  box-shadow: 0 25px 50px -12px rgba(15, 23, 42, 0.16), 0 0 0 1px rgba(15, 23, 42, 0.05);
}

/* Full Page Expanded State */
.universal-col-modal-card.is-expanded {
  position: fixed !important;
  inset: 0 !important;
  width: 100vw !important;
  height: 100vh !important;
  max-width: none !important;
  max-height: none !important;
  margin: 0 !important;
  border-radius: 0 !important;
  border: none !important;
  box-shadow: none !important;
  z-index: 100000;
  animation: none !important;
}

@media (max-width: 768px) {
  .universal-col-modal-card {
    width: 100vw;
    min-width: 100vw;
    height: 100vh;
    max-height: 100vh;
    margin: 0;
    border-radius: 0;
    border: none;
  }
}

/* Header Expand / Collapse Button */
.universal-expand-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 30px;
  padding: 0 11px;
  font-size: 12px;
  font-weight: 600;
  color: #94a3b8;
  background: #172033;
  border: 1px solid #28354f;
  border-radius: 7px;
  cursor: pointer;
  transition: all 0.15s ease;
  user-select: none;
}
.universal-expand-btn:hover {
  color: #ffffff;
  background: #1e293b;
  border-color: #10b981;
}
html[data-theme="light"] .universal-expand-btn {
  background: #ffffff;
  border-color: #cbd5e1;
  color: #475569;
}
html[data-theme="light"] .universal-expand-btn:hover {
  background: #f8fafc;
  color: #0f172a;
  border-color: #2563eb;
}

/* Header */
.universal-col-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 18px 26px;
  border-bottom: 1px solid #1e293b;
  background: rgba(15, 23, 42, 0.5);
}
html[data-theme="light"] .universal-col-header {
  background: #ffffff;
  border-bottom-color: #e2e8f0;
}
.universal-col-title-group {
  display: flex;
  align-items: center;
  gap: 12px;
}
.universal-col-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: rgba(16, 185, 129, 0.15);
  color: #34d399;
  border: 1px solid rgba(16, 185, 129, 0.35);
  padding: 5px 11px;
  border-radius: 20px;
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 0.02em;
  text-transform: uppercase;
}
html[data-theme="dark"] .universal-col-badge {
  background: rgba(16, 185, 129, 0.15);
  color: #34d399;
  border-color: rgba(16, 185, 129, 0.35);
}
html[data-theme="light"] .universal-col-badge {
  background: #eff6ff;
  color: #2563eb;
  border-color: #bfdbfe;
}
.universal-col-title {
  font-size: 18px;
  font-weight: 700;
  margin: 0;
  color: inherit;
}
.universal-col-close-btn {
  background: transparent;
  border: none;
  color: #94a3b8;
  cursor: pointer;
  padding: 6px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}
.universal-col-close-btn:hover {
  background: rgba(255, 255, 255, 0.08);
  color: #ffffff;
}
html[data-theme="light"] .universal-col-close-btn {
  color: #64748b;
}
html[data-theme="light"] .universal-col-close-btn:hover {
  background: #f1f5f9;
  color: #0f172a;
}

/* Search bar */
.universal-col-search-bar {
  padding: 14px 26px;
  border-bottom: 1px solid #1e293b;
  display: flex;
  align-items: center;
  gap: 10px;
  background: rgba(11, 15, 25, 0.4);
}
html[data-theme="light"] .universal-col-search-bar {
  background: #ffffff;
  border-bottom-color: #f1f5f9;
}
.universal-col-search-input {
  flex: 1;
  background: #172033;
  border: 1px solid #28354f;
  border-radius: 8px;
  padding: 10px 14px 10px 38px;
  font-size: 13.5px;
  color: #f1f5f9;
  outline: none;
  transition: all 0.2s;
}
html[data-theme="light"] .universal-col-search-input {
  background: #f8fafc;
  border-color: #cbd5e1;
  color: #0f172a;
}
.universal-col-search-input:focus {
  border-color: #10b981;
  box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.2);
}
html[data-theme="light"] .universal-col-search-input:focus {
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.18);
}

/* Two-column Body */
.universal-col-body {
  display: grid;
  grid-template-columns: 1fr 1fr;
  flex: 1 1 0%;
  overflow: hidden;
  min-height: 0;
}
@media (max-width: 768px) {
  .universal-col-body {
    grid-template-columns: 1fr;
    height: auto;
    overflow-y: auto;
  }
}
.universal-col-pane {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-right: 1px solid #1e293b;
}
.universal-col-pane:last-child {
  border-right: none;
}
html[data-theme="light"] .universal-col-pane {
  border-right-color: #e2e8f0;
}

.universal-pane-header {
  padding: 12px 18px;
  background: #131929;
  font-size: 11.5px;
  font-weight: 700;
  text-transform: uppercase;
  color: #94a3b8;
  letter-spacing: 0.05em;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid #1e293b;
}
html[data-theme="light"] .universal-pane-header {
  background: #f8fafc;
  color: #64748b;
  border-bottom-color: #e2e8f0;
}
.universal-pane-subtitle {
  font-size: 11px;
  color: #34d399;
  text-transform: none;
  font-weight: 600;
}
html[data-theme="dark"] .universal-pane-subtitle {
  color: #34d399;
}
html[data-theme="light"] .universal-pane-subtitle {
  color: #2563eb;
}

.universal-field-list {
  flex: 1;
  overflow-y: auto;
  padding: 10px 14px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

/* Loading spinner */
.universal-loading-spinner {
  width: 24px;
  height: 24px;
  border: 2.5px solid rgba(16, 185, 129, 0.2);
  border-top-color: #10b981;
  border-radius: 50%;
  animation: universalSpin 0.7s linear infinite;
}
html[data-theme="light"] .universal-loading-spinner {
  border-color: rgba(37, 99, 235, 0.2);
  border-top-color: #2563eb;
}
@keyframes universalSpin {
  to { transform: rotate(360deg); }
}

/* Field item in available list */
.universal-field-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 9px 14px;
  border-radius: 8px;
  background: rgba(23, 32, 51, 0.4);
  border: 1px solid transparent;
  transition: all 0.15s;
  cursor: pointer;
  font-size: 12.5px;
}
html[data-theme="light"] .universal-field-item {
  background: #ffffff;
  border-color: #f1f5f9;
}
.universal-field-item:hover {
  background: #1e293b;
  border-color: #334155;
  transform: translateX(2px);
}
html[data-theme="light"] .universal-field-item:hover {
  background: #f8fafc;
  border-color: #cbd5e1;
}
.universal-field-item.is-selected {
  opacity: 0.5;
  cursor: default;
}
.universal-field-name {
  font-weight: 600;
  color: #f1f5f9;
}
html[data-theme="light"] .universal-field-name {
  color: #0f172a;
}
.universal-field-meta {
  font-size: 11px;
  color: #64748b;
  margin-top: 2px;
}

/* Add / Added buttons */
.universal-added-badge {
  font-size: 11.5px;
  color: #34d399;
  font-weight: 600;
}
html[data-theme="dark"] .universal-added-badge {
  color: #34d399;
}
html[data-theme="light"] .universal-added-badge {
  color: #2563eb;
}

.universal-field-add-btn {
  background: rgba(16, 185, 129, 0.15);
  border: 1px solid rgba(16, 185, 129, 0.35);
  color: #34d399;
  border-radius: 5px;
  padding: 3px 9px;
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 4px;
  transition: all 0.15s ease;
}
.universal-field-add-btn:hover {
  background: rgba(16, 185, 129, 0.25);
  border-color: #10b981;
  color: #6ee7b7;
}
html[data-theme="dark"] .universal-field-add-btn {
  background: rgba(16, 185, 129, 0.15);
  border-color: rgba(16, 185, 129, 0.35);
  color: #34d399;
}
html[data-theme="dark"] .universal-field-add-btn:hover {
  background: rgba(16, 185, 129, 0.25);
  border-color: #10b981;
  color: #6ee7b7;
}
html[data-theme="light"] .universal-field-add-btn {
  background: #eff6ff;
  border-color: #bfdbfe;
  color: #2563eb;
}
html[data-theme="light"] .universal-field-add-btn:hover {
  background: #dbeafe;
  border-color: #93c5fd;
  color: #1d4ed8;
}

/* Selected Column Item with Drag Support */
.universal-selected-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  border-radius: 8px;
  background: #172033;
  border: 1px solid #222d42;
  transition: background 0.15s, border-color 0.15s, transform 0.15s, opacity 0.15s;
  user-select: none;
}
html[data-theme="light"] .universal-selected-item {
  background: #ffffff;
  border-color: #e2e8f0;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
}
.universal-selected-item[draggable="true"] {
  cursor: grab;
}
.universal-selected-item.is-dragging {
  opacity: 0.4;
  border: 1px dashed #10b981;
  background: rgba(16, 185, 129, 0.08);
}
html[data-theme="light"] .universal-selected-item.is-dragging {
  border-color: #2563eb;
  background: rgba(37, 99, 235, 0.08);
}
.universal-selected-item.is-drag-over {
  border-top: 2px solid #10b981;
  box-shadow: 0 -4px 10px rgba(16, 185, 129, 0.25);
  transform: translateY(-1px);
}
html[data-theme="light"] .universal-selected-item.is-drag-over {
  border-top-color: #2563eb;
  box-shadow: 0 -4px 10px rgba(37, 99, 235, 0.25);
}
.universal-selected-item:hover:not(.is-dragging) {
  border-color: #10b981;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.12);
}
html[data-theme="light"] .universal-selected-item:hover:not(.is-dragging) {
  border-color: #93c5fd;
}
.universal-drag-handle {
  display: flex;
  align-items: center;
  color: #64748b;
  cursor: grab;
  padding: 2px;
  border-radius: 4px;
}
.universal-drag-handle:hover {
  color: #10b981;
}
html[data-theme="light"] .universal-drag-handle:hover {
  color: #2563eb;
}
.universal-selected-item:active .universal-drag-handle {
  cursor: grabbing;
}
.universal-order-badge {
  font-size: 10.5px;
  font-weight: 700;
  color: #94a3b8;
  background: rgba(255, 255, 255, 0.06);
  padding: 2px 7px;
  border-radius: 4px;
  min-width: 16px;
  text-align: center;
}
html[data-theme="light"] .universal-order-badge {
  color: #64748b;
  background: #f1f5f9;
}
.universal-item-actions {
  display: flex;
  align-items: center;
  gap: 2px;
  margin-left: auto;
}
.universal-icon-action {
  background: transparent;
  border: none;
  color: #94a3b8;
  padding: 4px;
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s;
}
.universal-icon-action:hover:not(:disabled) {
  color: #10b981;
  background: rgba(16, 185, 129, 0.1);
}
html[data-theme="light"] .universal-icon-action {
  color: #64748b;
}
html[data-theme="light"] .universal-icon-action:hover:not(:disabled) {
  color: #2563eb;
  background: #eff6ff;
}
.universal-icon-action:disabled {
  opacity: 0.25;
  cursor: not-allowed;
}
.universal-remove-btn:hover {
  color: #ef4444 !important;
  background: rgba(239, 68, 68, 0.12) !important;
}

/* Footer */
.universal-col-footer {
  padding: 16px 26px;
  border-top: 1px solid #1e293b;
  background: rgba(15, 23, 42, 0.5);
  display: flex;
  align-items: center;
  justify-content: space-between;
}
html[data-theme="light"] .universal-col-footer {
  background: #ffffff;
  border-top-color: #e2e8f0;
}
.universal-btn-secondary {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  font-size: 13px;
  font-weight: 600;
  color: #94a3b8;
  background: #172033;
  border: 1px solid #28354f;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
}
html[data-theme="light"] .universal-btn-secondary {
  background: #ffffff;
  border-color: #cbd5e1;
  color: #475569;
}
.universal-btn-secondary:hover {
  color: #ffffff;
  background: #1e293b;
  border-color: #10b981;
}
html[data-theme="light"] .universal-btn-secondary:hover {
  background: #f8fafc;
  color: #0f172a;
  border-color: #94a3b8;
}

/* Primary Button (Green in Dark Theme, Blue in Light Theme) */
.universal-btn-primary {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 9px 20px;
  font-size: 13px;
  font-weight: 600;
  color: #ffffff;
  background: #10b981;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(16, 185, 129, 0.28);
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}
.universal-btn-primary:hover {
  background: #059669;
  transform: translateY(-1px);
  box-shadow: 0 6px 16px rgba(16, 185, 129, 0.38);
}
.universal-btn-primary:active {
  transform: translateY(0);
  background: #047857;
}
html[data-theme="dark"] .universal-btn-primary {
  background: #10b981;
  box-shadow: 0 4px 12px rgba(16, 185, 129, 0.28);
}
html[data-theme="dark"] .universal-btn-primary:hover {
  background: #059669;
  box-shadow: 0 6px 16px rgba(16, 185, 129, 0.38);
}
html[data-theme="dark"] .universal-btn-primary:active {
  background: #047857;
}
html[data-theme="light"] .universal-btn-primary {
  background: #2563eb;
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.28);
}
html[data-theme="light"] .universal-btn-primary:hover {
  background: #1d4ed8;
  box-shadow: 0 6px 16px rgba(37, 99, 235, 0.38);
}
html[data-theme="light"] .universal-btn-primary:active {
  background: #1e40af;
}
`;

/**
 * Normalizes any route path into a canonical DocType name dynamically
 */
function resolveDocTypeFromPath(pathname) {
    if (!pathname || pathname === "/" || pathname === "/login") return null;

    const parts = pathname.split("/").filter(Boolean);
    if (parts.length === 0) return null;

    // Ignore non-DocType pages (Dashboard, Reports, Settings, etc.)
    const ignoredSlugs = [
        "dashboard",
        "reports",
        "analytics",
        "settings",
        "profile",
        "user-documentation",
        "documentation",
        "notifications",
        "onboarding",
        "client-scripts",
        "client scripts",
        "client_scripts"
    ];
    if (ignoredSlugs.includes(parts[0].toLowerCase())) {
        return null;
    }

    // Ignore form creation or specific detail pages
    if (parts.includes("new") || parts.includes("create") || parts.includes("edit")) {
        return null;
    }
    const lastPart = parts[parts.length - 1];
    if (/^[0-9]+$/.test(lastPart) || /^[0-9a-f-]{36}$/i.test(lastPart)) {
        return null;
    }

    let slug = parts[0];
    if (slug === "app" && parts.length >= 2) {
        slug = parts[parts.length - 1];
    }

    let clean = slug.toLowerCase();
    if (clean === "items") return "ItemMaster";
    if (clean === "leadlist" || clean === "leads") return "Lead";

    // Strip "-list" / "_list" route suffixes (e.g. /contact-list -> Contact, /supplier-list -> Supplier)
    // while preserving genuine DocTypes whose names end with "list"
    const listDocTypes = ["price-list", "pick-list", "leave-block-list", "packing-list"];
    if ((clean.endsWith("-list") || clean.endsWith("_list")) && !listDocTypes.includes(clean)) {
        clean = clean.slice(0, -5);
    }

    // Common singularizations
    if (clean.endsWith("ies")) {
        clean = clean.slice(0, -3) + "y";
    } else if (clean.endsWith("es") && (clean.endsWith("shes") || clean.endsWith("ches") || clean.endsWith("xes"))) {
        clean = clean.slice(0, -2);
    } else if (clean.endsWith("s") && !clean.endsWith("ss") && !clean.endsWith("status")) {
        clean = clean.slice(0, -1);
    }

    // Convert kebab/snake case to Title Case
    const words = clean.split(/[-_]/).map((w) => w.charAt(0).toUpperCase() + w.slice(1));
    return words.join(" ");
}

/**
 * Universal Customize Columns Component
 */
export default function UniversalCustomizeColumns() {
    const location = useLocation();
    const [isOpen, setIsOpen] = useState(false);
    const [isExpanded, setIsExpanded] = useState(false);
    const [portalTarget, setPortalTarget] = useState(null);

    // Active DocType resolution
    const activeDocType = useMemo(() => {
        return resolveDocTypeFromPath(location.pathname);
    }, [location.pathname]);

    // Schema & Fields
    const [availableFields, setAvailableFields] = useState([]);
    const [selectedColumns, setSelectedColumns] = useState([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [loading, setLoading] = useState(false);
    const [fetchError, setFetchError] = useState(null);
    const [hasCustomPrefs, setHasCustomPrefs] = useState(false);

    // Drag and Drop State
    const [draggedIndex, setDraggedIndex] = useState(null);
    const [dragOverIndex, setDragOverIndex] = useState(null);

    // User storage key for local persistence
    const storageKey = useMemo(() => {
        if (!activeDocType) return null;
        const token = localStorage.getItem("token") || localStorage.getItem("access_token") || "";
        let userId = "user";
        let companyId = "public";
        try {
            const payload = JSON.parse(atob(token.split(".")[1]));
            userId = payload.user_id || payload.sub || "user";
            companyId = payload.company_id || "public";
        } catch (e) { }
        return `${companyId}_${userId}_${activeDocType}_columns`;
    }, [activeDocType]);


    // Find action bar slot to mount "Customize Columns" button via React Portal
    useEffect(() => {
        if (!activeDocType) {
            setPortalTarget(null);
            return;
        }

        const findTarget = () => {
            const target =
                document.querySelector(".page-action-bar .action-group") ||
                document.querySelector(".page-action-bar") ||
                document.querySelector(".filter-bar .filter-group-right");
            if (target) {
                setPortalTarget(target);
            }
        };

        findTarget();
        const interval = setInterval(findTarget, 500);
        return () => clearInterval(interval);
    }, [activeDocType, location.pathname]);

    // Fetch schema and user preferences
    const fetchDocTypeSchemaAndPreferences = useCallback(async () => {
        if (!activeDocType) return;
        setLoading(true);
        setFetchError(null);

        try {
            const token = localStorage.getItem("token") || localStorage.getItem("access_token");
            const headers = token ? { Authorization: `Bearer ${token}` } : {};

            // 1. Fetch available fields from dynamic schema
            const schemaUrl = buildApiUrl(`/api/system/schema/${encodeURIComponent(activeDocType)}`);
            let schemaFields = [];
            try {
                const schemaRes = await fetch(schemaUrl, { headers });
                if (schemaRes.ok) {
                    const schemaData = await schemaRes.json();
                    if (Array.isArray(schemaData)) {
                        schemaFields = schemaData;
                    } else if (Array.isArray(schemaData.fields)) {
                        schemaFields = schemaData.fields;
                    } else if (schemaData.data && Array.isArray(schemaData.data.fields)) {
                        schemaFields = schemaData.data.fields;
                    } else if (schemaData.data && Array.isArray(schemaData.data)) {
                        schemaFields = schemaData.data;
                    }
                } else {
                    setFetchError(`Failed to load fields (HTTP ${schemaRes.status})`);
                }
            } catch (err) {
                setFetchError("Network error loading fields");
            }

            // Filter to displayable table columns
            let validFields = schemaFields.filter(isDisplayableField);

            // Resilient fallback: if schema returned no fields, infer fields from current table headers
            if (validFields.length === 0) {
                const table = document.querySelector(".table-scroll-container table, table.data-table, .report-table");
                const inferred = [];
                if (table) {
                    const ths = Array.from(table.querySelectorAll("thead tr th"));
                    ths.forEach((th) => {
                        const isCheckbox = th.classList.contains("col-checkbox") || !!th.querySelector('input[type="checkbox"]');
                        const isActions = th.textContent.trim().toLowerCase() === "actions" || th.style.textAlign === "center";
                        if (!isCheckbox && !isActions && th.textContent.trim()) {
                            const label = th.textContent.trim();
                            const fieldname = label.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
                            if (fieldname && !inferred.some((f) => f.fieldname === fieldname)) {
                                inferred.push({
                                    fieldname,
                                    label,
                                    fieldtype: "Data"
                                });
                            }
                        }
                    });
                }
                if (inferred.length > 0) {
                    validFields = inferred;
                    setFetchError(null);
                }
            }

            setAvailableFields(validFields);

            // 2. Fetch saved column preferences from backend / localStorage
            let savedCols = null;
            try {
                const prefUrl = buildApiUrl(`/api/preferences/columns/${encodeURIComponent(activeDocType)}`);
                const prefRes = await fetch(prefUrl, { headers });
                if (prefRes.ok) {
                    const prefData = await prefRes.json();
                    if (Array.isArray(prefData.columns) && prefData.columns.length > 0) {
                        savedCols = prefData.columns;
                    }
                }
            } catch (err) { }

            // Fallback to localStorage
            if (!savedCols && storageKey) {
                try {
                    const cached = localStorage.getItem(storageKey);
                    if (cached) savedCols = JSON.parse(cached);
                } catch (e) { }
            }

            if (savedCols && savedCols.length > 0) {
                setSelectedColumns(savedCols);
                setHasCustomPrefs(true);
            } else {
                // Inspect current table header to detect initial columns
                const table = document.querySelector(".table-scroll-container table, table.data-table, .report-table");
                let initialCols = [];
                if (table) {
                    const ths = Array.from(table.querySelectorAll("thead tr th"));
                    ths.forEach((th) => {
                        const isCheckbox = th.classList.contains("col-checkbox") || !!th.querySelector('input[type="checkbox"]');
                        const isActions = th.textContent.trim().toLowerCase() === "actions" || th.style.textAlign === "center";
                        if (!isCheckbox && !isActions) {
                            const matched = matchHeaderToFieldKey(th.textContent, validFields);
                            if (matched && !initialCols.includes(matched)) {
                                initialCols.push(matched);
                            }
                        }
                    });
                }

                if (initialCols.length === 0) {
                    initialCols = validFields.slice(0, 6).map((f) => f.fieldname);
                }

                setSelectedColumns(initialCols);
                setHasCustomPrefs(false);
            }
        } finally {
            setLoading(false);
        }
    }, [activeDocType, storageKey]);

    // Initial fetch on route load if valid activeDocType
    useEffect(() => {
        if (activeDocType) {
            fetchDocTypeSchemaAndPreferences();
        }
    }, [activeDocType, fetchDocTypeSchemaAndPreferences]);

    // Re-fetch when modal opens if fields were not loaded
    useEffect(() => {
        if (isOpen && activeDocType && availableFields.length === 0) {
            fetchDocTypeSchemaAndPreferences();
        }
    }, [isOpen, activeDocType, availableFields.length, fetchDocTypeSchemaAndPreferences]);

    // Restore native DOM table when custom columns are disabled / reset
    const restoreNativeDomTable = useCallback(() => {
        const table = document.querySelector(".table-scroll-container table, table.data-table, .report-table");
        if (!table) return;

        // Remove injected custom columns
        table.querySelectorAll("th.universal-custom-col").forEach((th) => th.remove());
        table.querySelectorAll("td.universal-custom-col").forEach((td) => td.remove());

        // Restore original order and visibility
        const theadTr = table.querySelector("thead tr");
        if (theadTr) {
            const origThs = Array.from(theadTr.querySelectorAll("th[data-orig-index]"));
            origThs.sort((a, b) => Number(a.getAttribute("data-orig-index")) - Number(b.getAttribute("data-orig-index")));
            origThs.forEach((th) => {
                th.style.display = "";
                theadTr.appendChild(th);
            });
            theadTr.removeAttribute("data-custom-cols");
        }

        const rows = table.querySelectorAll("tbody tr");
        rows.forEach((row) => {
            const origTds = Array.from(row.querySelectorAll("td[data-orig-index]"));
            origTds.sort((a, b) => Number(a.getAttribute("data-orig-index")) - Number(b.getAttribute("data-orig-index")));
            origTds.forEach((td) => {
                td.style.display = "";
                row.appendChild(td);
            });
            row.removeAttribute("data-custom-cols");
        });
    }, []);

    /**
     * Synchronizes both <th> and <td> elements to guarantee headers and data ALWAYS match.
     * Universal, dynamic, supports newly added fields, proper order, alignment, and horizontal scrolling.
     */
    const applyColumnsToDomTable = useCallback(() => {
        if (!activeDocType || !hasCustomPrefs || selectedColumns.length === 0) return;

        const table = document.querySelector(".table-scroll-container table, table.data-table, .report-table");
        if (!table) return;

        const thead = table.querySelector("thead tr");
        if (!thead) return;

        const currentColsSignature = selectedColumns.join(",");

        // 1. Tag initial columns with their original index and field key (done once per table render)
        const allThs = Array.from(thead.querySelectorAll("th:not(.universal-custom-col)"));
        if (allThs.length === 0) return;

        allThs.forEach((th, idx) => {
            if (!th.hasAttribute("data-orig-index")) {
                th.setAttribute("data-orig-index", String(idx));
            }
            const isCheckbox = idx === 0 && (th.classList.contains("col-checkbox") || !!th.querySelector('input[type="checkbox"]'));
            const isActions = idx === allThs.length - 1 && (th.textContent.trim().toLowerCase() === "actions" || th.style.textAlign === "center");

            if (isCheckbox) th.setAttribute("data-col-role", "checkbox");
            if (isActions) th.setAttribute("data-col-role", "actions");

            if (!isCheckbox && !isActions && !th.hasAttribute("data-col-key")) {
                const key = matchHeaderToFieldKey(th.textContent, availableFields);
                if (key) th.setAttribute("data-col-key", key);
            }
        });

        const checkboxTh = thead.querySelector('th[data-col-role="checkbox"]') || allThs.find((th) => th.getAttribute("data-col-role") === "checkbox");
        const actionsTh = thead.querySelector('th[data-col-role="actions"]') || allThs.find((th) => th.getAttribute("data-col-role") === "actions");

        // Tag corresponding TDs in every row
        const tbody = table.querySelector("tbody");
        if (tbody) {
            const rows = Array.from(tbody.querySelectorAll("tr"));
            rows.forEach((row) => {
                if (row.querySelector(".empty-state") || row.cells.length <= 1) return;
                const tds = Array.from(row.querySelectorAll("td:not(.universal-custom-col)"));
                tds.forEach((td, idx) => {
                    if (!td.hasAttribute("data-orig-index")) {
                        td.setAttribute("data-orig-index", String(idx));
                    }
                    const correspondingTh = allThs[idx];
                    if (correspondingTh) {
                        const role = correspondingTh.getAttribute("data-col-role");
                        if (role) td.setAttribute("data-col-role", role);
                        const key = correspondingTh.getAttribute("data-col-key");
                        if (key) td.setAttribute("data-col-key", key);
                    }
                });
            });
        }

        // Map of available field definitions
        const fieldMap = new Map();
        availableFields.forEach((f) => fieldMap.set(f.fieldname, f));

        // 2. REORDER AND INJECT THEAD COLUMNS
        const existingHeaderSignature = thead.getAttribute("data-custom-cols");
        if (existingHeaderSignature !== currentColsSignature) {
            // Remove any previously injected custom th elements
            thead.querySelectorAll("th.universal-custom-col").forEach((th) => th.remove());

            // Track original THs by colKey
            const thByKey = new Map();
            allThs.forEach((th) => {
                const key = th.getAttribute("data-col-key");
                if (key) thByKey.set(key, th);
            });

            // Hide all non-selected original data ths
            thByKey.forEach((th, key) => {
                if (!selectedColumns.includes(key)) {
                    th.style.display = "none";
                }
            });

            // Clear inline width percentages that would distort dynamic alignment
            allThs.forEach((th) => {
                if (!th.getAttribute("data-col-role")) {
                    th.style.width = "";
                }
            });

            // Re-append in the exact selected order
            if (checkboxTh) thead.appendChild(checkboxTh);

            selectedColumns.forEach((colKey) => {
                let th = thByKey.get(colKey);
                if (th) {
                    th.style.display = "";
                    thead.appendChild(th);
                } else {
                    // Newly selected field: create new dynamic TH
                    const fieldMeta = fieldMap.get(colKey);
                    th = document.createElement("th");
                    th.className = "universal-custom-col";
                    th.textContent = fieldMeta?.label || colKey.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
                    th.setAttribute("data-col-key", colKey);
                    thead.appendChild(th);
                }
            });

            if (actionsTh) thead.appendChild(actionsTh);
            thead.setAttribute("data-custom-cols", currentColsSignature);
        }

        // 3. REORDER AND INJECT TBODY ROW DATA CELLS
        if (!tbody) return;
        const rows = Array.from(tbody.querySelectorAll("tr"));

        rows.forEach((row, rowIndex) => {
            if (row.querySelector(".empty-state") || row.cells.length <= 1) return;

            const existingRowCols = row.getAttribute("data-custom-cols");
            if (existingRowCols === currentColsSignature) return;

            const allTds = Array.from(row.querySelectorAll("td:not(.universal-custom-col)"));
            if (allTds.length === 0) return;

            // Remove previously injected custom tds
            row.querySelectorAll("td.universal-custom-col").forEach((td) => td.remove());

            // Map original TDs by column key
            const tdByKey = new Map();
            allTds.forEach((td) => {
                const key = td.getAttribute("data-col-key");
                if (key) tdByKey.set(key, td);
            });

            const checkboxTd = row.querySelector('td[data-col-role="checkbox"]') || allTds[0];
            const actionsTd = row.querySelector('td[data-col-role="actions"]') || allTds[allTds.length - 1];

            // Hide unselected original TDs
            tdByKey.forEach((td, key) => {
                if (!selectedColumns.includes(key)) {
                    td.style.display = "none";
                }
            });

            // Clear inline width percentages
            allTds.forEach((td) => {
                if (!td.getAttribute("data-col-role")) {
                    td.style.width = "";
                }
            });

            // Resolve actual record for this row using multi-tier strategy
            let rowData = null;

            // Strategy A: React Fiber key match (React passes key={record.id} to host TR)
            const fiberKey = Object.keys(row).find((k) => k.startsWith("__reactFiber$") || k.startsWith("__reactInternalInstance$"));
            if (fiberKey && row[fiberKey]) {
                let fiber = row[fiberKey];
                if (fiber.key && rowRecordCache.has(String(fiber.key))) {
                    rowData = rowRecordCache.get(String(fiber.key));
                }

                // Search fiber props for record object
                if (!rowData) {
                    for (let depth = 0; depth < 8 && fiber; depth++) {
                        if (fiber.memoizedProps) {
                            const props = fiber.memoizedProps;
                            for (const candidateKey of ["customer", "lead", "item", "quotation", "order", "data", "row", "itemData", "record"]) {
                                if (props[candidateKey] && typeof props[candidateKey] === "object") {
                                    rowData = props[candidateKey];
                                    break;
                                }
                            }
                        }
                        if (rowData) break;
                        fiber = fiber.return;
                    }
                }
            }

            // Strategy B: Match by text content in Code/ID cells
            if (!rowData) {
                const textSnippets = Array.from(row.querySelectorAll("span, a, div"))
                    .map((el) => el.textContent.trim())
                    .filter((t) => t.length >= 2 && t.length <= 50);

                for (const snippet of textSnippets) {
                    if (rowRecordCache.has(snippet)) {
                        rowData = rowRecordCache.get(snippet);
                        break;
                    }
                }
            }

            // Strategy C: Check row index in latest list records
            if (!rowData && latestListRecords[rowIndex]) {
                rowData = latestListRecords[rowIndex];
            }

            // Re-append TDs in the EXACT same selected column order
            if (checkboxTd) row.appendChild(checkboxTd);

            selectedColumns.forEach((colKey) => {
                let td = tdByKey.get(colKey);
                if (td) {
                    td.style.display = "";
                    row.appendChild(td);
                } else {
                    // Newly selected field: create new dynamic TD with actual data
                    td = document.createElement("td");
                    td.className = "universal-custom-col";
                    td.setAttribute("data-col-key", colKey);

                    const val = extractRecordFieldValue(rowData, colKey);
                    renderCellContent(td, val, colKey);
                    row.appendChild(td);
                }
            });

            if (actionsTd) row.appendChild(actionsTd);
            row.setAttribute("data-custom-cols", currentColsSignature);
        });
    }, [activeDocType, hasCustomPrefs, selectedColumns, availableFields]);

    // MutationObserver to maintain column customization across pagination, filter, and sort updates
    useEffect(() => {
        if (!hasCustomPrefs) return;
        applyColumnsToDomTable();

        const tableContainer = document.querySelector(".table-scroll-container, .table-wrapper, .customer-list-page, .app-container");
        if (!tableContainer) return;

        const observer = new MutationObserver(() => {
            applyColumnsToDomTable();
        });

        observer.observe(tableContainer, { childList: true, subtree: true });
        return () => observer.disconnect();
    }, [hasCustomPrefs, applyColumnsToDomTable]);

    // Drag and Drop Handlers for Reordering
    const handleDragStart = (index, e) => {
        setDraggedIndex(index);
        e.dataTransfer.effectAllowed = "move";
        try {
            e.dataTransfer.setData("text/plain", String(index));
        } catch (err) { }
    };

    const handleDragOver = (index, e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
        if (dragOverIndex !== index) {
            setDragOverIndex(index);
        }
    };

    const handleDrop = (index, e) => {
        e.preventDefault();
        if (draggedIndex === null || draggedIndex === index) {
            setDraggedIndex(null);
            setDragOverIndex(null);
            return;
        }

        setSelectedColumns((prev) => {
            const copy = [...prev];
            const [movedItem] = copy.splice(draggedIndex, 1);
            copy.splice(index, 0, movedItem);
            return copy;
        });

        setDraggedIndex(null);
        setDragOverIndex(null);
    };

    const handleDragEnd = () => {
        setDraggedIndex(null);
        setDragOverIndex(null);
    };

    // Button Reorder Handlers (Alternative to Drag)
    const handleToggleColumn = (fieldname) => {
        setSelectedColumns((prev) => {
            if (prev.includes(fieldname)) {
                if (prev.length <= 1) return prev; // At least one column required
                return prev.filter((c) => c !== fieldname);
            } else {
                return [...prev, fieldname];
            }
        });
    };

    const handleMoveUp = (index) => {
        if (index <= 0) return;
        setSelectedColumns((prev) => {
            const copy = [...prev];
            const temp = copy[index - 1];
            copy[index - 1] = copy[index];
            copy[index] = temp;
            return copy;
        });
    };

    const handleMoveDown = (index) => {
        if (index >= selectedColumns.length - 1) return;
        setSelectedColumns((prev) => {
            const copy = [...prev];
            const temp = copy[index + 1];
            copy[index + 1] = copy[index];
            copy[index] = temp;
            return copy;
        });
    };

    const handleApplyAndSave = async () => {
        if (!activeDocType || selectedColumns.length === 0) return;

        // 1. Save to localStorage immediately
        if (storageKey) {
            localStorage.setItem(storageKey, JSON.stringify(selectedColumns));
        }

        // 2. Persist to Backend API
        try {
            const token = localStorage.getItem("token") || localStorage.getItem("access_token");
            const postUrl = buildApiUrl("/api/preferences/columns");
            await fetch(postUrl, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    doctype: activeDocType,
                    columns: selectedColumns
                })
            });
        } catch (err) {
            console.warn("[UniversalCustomizeColumns] Failed to persist preferences to backend", err);
        }

        setHasCustomPrefs(true);
        setIsOpen(false);
        setIsExpanded(false);

        // Apply column projections immediately to the DOM
        requestAnimationFrame(() => {
            applyColumnsToDomTable();
        });
        setTimeout(() => {
            applyColumnsToDomTable();
        }, 50);
    };

    const handleResetToDefault = async () => {
        if (!activeDocType) return;

        // 1. Clear local persistence
        if (storageKey) {
            localStorage.removeItem(storageKey);
        }

        // 2. Clear backend preference
        try {
            const token = localStorage.getItem("token") || localStorage.getItem("access_token");
            const delUrl = buildApiUrl(`/api/preferences/columns/${encodeURIComponent(activeDocType)}`);
            fetch(delUrl, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` }
            }).catch(() => { });
        } catch (e) { }

        // 3. Immediately restore native DOM table headings and rows in place
        restoreNativeDomTable();
        requestAnimationFrame(() => {
            restoreNativeDomTable();
        });

        // 4. Reset modal selected columns to the native table's default columns
        const table = document.querySelector(".table-scroll-container table, table.data-table, .report-table");
        let defaultCols = [];
        if (table) {
            const origThs = Array.from(table.querySelectorAll("thead tr th[data-orig-index]"));
            origThs.sort((a, b) => Number(a.getAttribute("data-orig-index")) - Number(b.getAttribute("data-orig-index")));
            origThs.forEach((th) => {
                const key = th.getAttribute("data-col-key");
                if (key && !defaultCols.includes(key)) {
                    defaultCols.push(key);
                }
            });
        }
        if (defaultCols.length === 0 && availableFields.length > 0) {
            defaultCols = availableFields.slice(0, 6).map((f) => f.fieldname);
        }
        setSelectedColumns(defaultCols);

        // 5. Deactivate custom preference flag and close modal without page reload
        setHasCustomPrefs(false);
        setIsOpen(false);
        setIsExpanded(false);
    };

    // Filter available fields by search term
    const filteredAvailableFields = useMemo(() => {
        const q = searchQuery.toLowerCase().trim();
        if (!q) return availableFields;
        return availableFields.filter(
            (f) =>
                f.fieldname.toLowerCase().includes(q) ||
                (f.label && f.label.toLowerCase().includes(q))
        );
    }, [availableFields, searchQuery]);

    if (!activeDocType) return null;

    return (
        <>
            <style>{STYLES}</style>

            {/* Render Trigger Button into List Header Action Group via Portal */}
            {portalTarget &&
                ReactDOM.createPortal(
                    <button
                        type="button"
                        className="universal-customize-col-btn"
                        onClick={() => setIsOpen(true)}
                        title="Customize Columns"
                        aria-label="Customize Columns"
                        id="btn-universal-customize-columns"
                    >
                        <Columns3 size={15} strokeWidth={1.9} />
                    </button>,
                    portalTarget
                )}

            {/* Customize Columns Modal Dialog */}
            {isOpen && (
                <div
                    className={`universal-col-modal-overlay ${isExpanded ? "is-expanded" : ""}`}
                    onClick={() => {
                        setIsOpen(false);
                        setIsExpanded(false);
                    }}
                >
                    <div
                        className={`universal-col-modal-card ${isExpanded ? "is-expanded" : ""}`}
                        onClick={(e) => e.stopPropagation()}
                        role="dialog"
                        aria-modal="true"
                    >
                        {/* Modal Header */}
                        <div className="universal-col-header">
                            <div className="universal-col-title-group">
                                <span className="universal-col-badge">
                                    <Columns size={12} />
                                    {getDoctypeAlias(activeDocType)}
                                </span>
                                <h3 className="universal-col-title">Customize Columns</h3>
                            </div>
                            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                <button
                                    type="button"
                                    className="universal-expand-btn"
                                    onClick={() => setIsExpanded((prev) => !prev)}
                                    title={isExpanded ? "Collapse to drawer" : "Expand to full page"}
                                    aria-label={isExpanded ? "Collapse" : "Expand"}
                                >
                                    {isExpanded ? (
                                        <>
                                            <Minimize2 size={13} />
                                            <span>Collapse</span>
                                        </>
                                    ) : (
                                        <>
                                            <Maximize2 size={13} />
                                            <span>Expand</span>
                                        </>
                                    )}
                                </button>
                                <button
                                    type="button"
                                    className="universal-col-close-btn"
                                    onClick={() => {
                                        setIsOpen(false);
                                        setIsExpanded(false);
                                    }}
                                    title="Close"
                                    aria-label="Close"
                                >
                                    <X size={18} />
                                </button>
                            </div>
                        </div>

                        {/* Search Bar */}
                        <div className="universal-col-search-bar">
                            <div style={{ position: "relative", width: "100%", display: "flex", alignItems: "center" }}>
                                <Search
                                    size={15}
                                    style={{ position: "absolute", left: 11, color: "#64748b", pointerEvents: "none" }}
                                />
                                <input
                                    type="text"
                                    className="universal-col-search-input"
                                    placeholder="Search available fields..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    autoFocus
                                />
                                {searchQuery && (
                                    <button
                                        type="button"
                                        onClick={() => setSearchQuery("")}
                                        style={{
                                            position: "absolute",
                                            right: 10,
                                            background: "transparent",
                                            border: "none",
                                            color: "#94a3b8",
                                            cursor: "pointer"
                                        }}
                                    >
                                        <X size={14} />
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Modal Body: Available vs Selected */}
                        <div className="universal-col-body">
                            {/* Left Column: Available Fields */}
                            <div className="universal-col-pane">
                                <div className="universal-pane-header">
                                    <span>
                                        Available Fields {loading ? "" : `(${filteredAvailableFields.length})`}
                                    </span>
                                </div>
                                <div className="universal-field-list">
                                    {loading ? (
                                        <div
                                            style={{
                                                display: "flex",
                                                flexDirection: "column",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                padding: "50px 16px",
                                                gap: "12px",
                                                color: "#94a3b8"
                                            }}
                                        >
                                            <div className="universal-loading-spinner" />
                                            <span style={{ fontSize: "12px" }}>
                                                Loading {getDoctypeAlias(activeDocType)} fields...
                                            </span>
                                        </div>
                                    ) : fetchError ? (
                                        <div
                                            style={{
                                                display: "flex",
                                                flexDirection: "column",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                padding: "40px 16px",
                                                gap: "10px",
                                                textAlign: "center"
                                            }}
                                        >
                                            <AlertCircle size={24} style={{ color: "#ef4444" }} />
                                            <span style={{ fontSize: "12px", color: "#f87171" }}>{fetchError}</span>
                                            <button
                                                type="button"
                                                className="universal-btn-secondary"
                                                onClick={fetchDocTypeSchemaAndPreferences}
                                                style={{ padding: "6px 12px", fontSize: "11.5px" }}
                                            >
                                                <RotateCcw size={12} /> Retry
                                            </button>
                                        </div>
                                    ) : filteredAvailableFields.length === 0 ? (
                                        <div style={{ padding: "30px 16px", textAlign: "center", color: "#64748b", fontSize: "12px" }}>
                                            {searchQuery ? "No matching fields found." : "No fields available for this DocType."}
                                        </div>
                                    ) : (
                                        filteredAvailableFields.map((f) => {
                                            const isSelected = selectedColumns.includes(f.fieldname);
                                            return (
                                                <div
                                                    key={f.fieldname}
                                                    className={`universal-field-item ${isSelected ? "is-selected" : ""}`}
                                                    onClick={() => !isSelected && handleToggleColumn(f.fieldname)}
                                                >
                                                    <div>
                                                        <div className="universal-field-name">{f.label || f.fieldname}</div>
                                                        <div className="universal-field-meta">
                                                            {f.fieldname} • {f.fieldtype || "Data"}
                                                        </div>
                                                    </div>
                                                    <div>
                                                        {isSelected ? (
                                                            <span className="universal-added-badge">Added</span>
                                                        ) : (
                                                            <button
                                                                type="button"
                                                                className="universal-field-add-btn"
                                                            >
                                                                <Plus size={11} /> Add
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        })
                                    )}
                                </div>
                            </div>

                            {/* Right Column: Selected & Reorderable Columns (with Drag & Drop) */}
                            <div className="universal-col-pane">
                                <div className="universal-pane-header">
                                    <span>Selected Columns ({selectedColumns.length})</span>
                                    <span className="universal-pane-subtitle">
                                        Drag handle or use arrows
                                    </span>
                                </div>
                                <div className="universal-field-list">
                                    {selectedColumns.length === 0 ? (
                                        <div style={{ padding: "30px 16px", textAlign: "center", color: "#64748b", fontSize: "12px" }}>
                                            No columns selected. Click "Add" on any field from the left.
                                        </div>
                                    ) : (
                                        selectedColumns.map((colKey, index) => {
                                            const fieldMeta = availableFields.find((f) => f.fieldname === colKey);
                                            const isDragging = draggedIndex === index;
                                            const isDragOver = dragOverIndex === index;

                                            return (
                                                <div
                                                    key={colKey}
                                                    className={`universal-selected-item ${isDragging ? "is-dragging" : ""} ${isDragOver ? "is-drag-over" : ""}`}
                                                    draggable={true}
                                                    onDragStart={(e) => handleDragStart(index, e)}
                                                    onDragOver={(e) => handleDragOver(index, e)}
                                                    onDrop={(e) => handleDrop(index, e)}
                                                    onDragEnd={handleDragEnd}
                                                >
                                                    <div className="universal-drag-handle" title="Drag to reorder">
                                                        <GripVertical size={14} />
                                                    </div>
                                                    <span className="universal-order-badge">{index + 1}</span>
                                                    <div style={{ flex: 1, minWidth: 0 }}>
                                                        <div
                                                            style={{
                                                                fontSize: "12.5px",
                                                                fontWeight: 600,
                                                                whiteSpace: "nowrap",
                                                                overflow: "hidden",
                                                                textOverflow: "ellipsis"
                                                            }}
                                                        >
                                                            {fieldMeta?.label || colKey}
                                                        </div>
                                                        <div style={{ fontSize: "10.5px", color: "#64748b" }}>{colKey}</div>
                                                    </div>

                                                    <div className="universal-item-actions">
                                                        <button
                                                            type="button"
                                                            className="universal-icon-action"
                                                            title="Move Up"
                                                            disabled={index === 0}
                                                            onClick={() => handleMoveUp(index)}
                                                        >
                                                            <ArrowUp size={13} />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            className="universal-icon-action"
                                                            title="Move Down"
                                                            disabled={index === selectedColumns.length - 1}
                                                            onClick={() => handleMoveDown(index)}
                                                        >
                                                            <ArrowDown size={13} />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            className="universal-icon-action universal-remove-btn"
                                                            title="Remove"
                                                            onClick={() => handleToggleColumn(colKey)}
                                                        >
                                                            <X size={13} />
                                                        </button>
                                                    </div>
                                                </div>
                                            );
                                        })
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Modal Footer */}
                        <div className="universal-col-footer">
                            <button
                                type="button"
                                className="universal-btn-secondary"
                                onClick={handleResetToDefault}
                                title="Restore default table columns"
                            >
                                <RotateCcw size={13} />
                                <span>Reset to Default</span>
                            </button>

                            <div style={{ display: "flex", gap: "10px" }}>
                                <button
                                    type="button"
                                    className="universal-btn-secondary"
                                    onClick={() => {
                                        setIsOpen(false);
                                        setIsExpanded(false);
                                    }}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    className="universal-btn-primary"
                                    onClick={handleApplyAndSave}
                                >
                                    <Check size={14} />
                                    <span>Apply & Save</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
