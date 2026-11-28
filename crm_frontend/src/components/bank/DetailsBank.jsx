import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import RecordSidebar from "../common/RecordSidebar";
import { API_BASE_URL } from "../../config";

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=DM+Sans:wght@400;500;600;700&display=swap');

  *, *::before, *::after { box-sizing: border-box; }

  /* ================================================================
     THEME TOKENS: LIGHT THEME (DEFAULT)
     ================================================================ */
  .pl-form-shell {
    --pl-bg: #f8fafc;
    --pl-header-bg: #ffffff;
    --pl-header-border: #e2e8f0;
    --pl-card-bg: #ffffff;
    --pl-card-border: #e2e8f0;
    --pl-card-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
    --pl-card-title-color: #0f172a;
    --pl-text: #0f172a;
    --pl-text-muted: #64748b;
    --pl-field-label: #475569;
    --pl-input-bg: #ffffff;
    --pl-input-border: #cbd5e1;
    --pl-input-text: #0f172a;
    --pl-input-focus-border: #3b82f6;
    --pl-input-focus-shadow: rgba(59, 130, 246, 0.15);
    --pl-save-btn-bg: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%);
    --pl-scrollbar-thumb: #cbd5e1;

    display: flex;
    flex-direction: column;
    height: 100%;
    min-height: 100%;
    background: var(--pl-bg);
    color: var(--pl-text);
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    font-size: 13.5px;
    overflow: hidden;
  }

  /* ================================================================
     THEME TOKENS: DARK THEME
     ================================================================ */
  html[data-theme="dark"] .pl-form-shell,
  [data-theme="dark"] .pl-form-shell {
    --pl-bg: #0b0e17;
    --pl-header-bg: #111A24;
    --pl-header-border: #1e293b;
    --pl-card-bg: #151b2b;
    --pl-card-border: #1e2638;
    --pl-card-shadow: 0 4px 16px rgba(0, 0, 0, 0.35);
    --pl-card-title-color: #f8fafc;
    --pl-text: #f8fafc;
    --pl-text-muted: #94a3b8;
    --pl-field-label: #cbd5e1;
    --pl-input-bg: #0b0e17;
    --pl-input-border: #263044;
    --pl-input-text: #f8fafc;
    --pl-input-focus-border: #00A878;
    --pl-input-focus-shadow: rgba(0, 168, 120, 0.25);
    --pl-save-btn-bg: linear-gradient(135deg, #1e293b, #0f172a);
    --pl-scrollbar-thumb: #334155;
  }

  /* ================================================================
     HEADER: MATCHING DetailsBankAccount EXACTLY
     ================================================================ */
  .clp-header, .pl-header {
    height: 48px !important;
    min-height: 48px !important;
    max-height: 48px !important;
    padding: 0 24px !important;
    background: var(--pl-header-bg);
    border-bottom: 1px solid var(--pl-header-border);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    flex-shrink: 0;
    z-index: 100;
    position: sticky;
    top: 0;
  }

  .clp-header-left, .pl-header-left {
    display: flex;
    align-items: center;
    gap: 12px;
    min-width: 0;
    flex: 1 1 auto;
  }

  /* UIverse Style Animated Back Button */
  .uiverse-back-btn {
    all: unset;
    cursor: pointer;
    position: relative;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: flex-end !important;
    height: 28px !important;
    min-height: 28px !important;
    width: 94px !important;
    min-width: 94px !important;
    border-radius: 7px !important;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    padding-left: 0 !important;
    padding-right: 10px !important;
    overflow: hidden !important;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
    transition: border-color 0.3s ease, box-shadow 0.3s ease;
    box-sizing: border-box !important;
    flex-shrink: 0 !important;
    white-space: nowrap !important;
  }
  .uiverse-back-btn:hover {
    border-color: #2563eb;
    box-shadow: 0 2px 8px rgba(37, 99, 235, 0.2);
  }
  .uiverse-back-btn .green-box,
  .uiverse-back-btn .back-arrow-box {
    position: absolute;
    left: 2.5px !important;
    top: 2.5px !important;
    height: 21px !important;
    width: 21px !important;
    border-radius: 5px !important;
    background: #2563eb;
    display: flex;
    align-items: center;
    justify-content: flex-start;
    padding-left: 4.5px !important;
    transition: width 0.35s cubic-bezier(0.4, 0, 0.2, 1), background 0.3s ease;
    z-index: 1;
    box-sizing: border-box;
    pointer-events: none;
  }
  .uiverse-back-btn:hover .green-box,
  .uiverse-back-btn:hover .back-arrow-box {
    width: calc(100% - 5px) !important;
    background: #2563eb;
  }
  .uiverse-back-btn .back-arrow-icon {
    width: 11px !important;
    height: 11px !important;
    fill: #ffffff;
    stroke: none;
    flex-shrink: 0;
  }
  .uiverse-back-btn:hover .back-arrow-icon {
    transform: translateX(1px);
  }
  .uiverse-back-btn .btn-label {
    position: relative;
    z-index: 10;
    font-size: 11px !important;
    font-weight: 600 !important;
    color: #334155;
    letter-spacing: -0.01em;
    transition: color 0.2s ease;
    user-select: none;
    pointer-events: none;
    font-family: 'DM Sans', sans-serif !important;
    white-space: nowrap !important;
    display: inline-block !important;
    line-height: 1 !important;
    padding: 0 !important;
    margin: 0 !important;
  }
  .uiverse-back-btn:hover .btn-label {
    color: #ffffff !important;
  }
  html[data-theme="dark"] .uiverse-back-btn,
  [data-theme="dark"] .uiverse-back-btn {
    background: #111A24;
    border-color: #263445;
  }
  html[data-theme="dark"] .uiverse-back-btn:hover,
  [data-theme="dark"] .uiverse-back-btn:hover {
    border-color: #00A878;
    box-shadow: 0 2px 8px rgba(0, 168, 120, 0.25);
  }
  html[data-theme="dark"] .uiverse-back-btn .green-box,
  [data-theme="dark"] .uiverse-back-btn .green-box,
  html[data-theme="dark"] .uiverse-back-btn .back-arrow-box,
  [data-theme="dark"] .uiverse-back-btn .back-arrow-box {
    background: #00A878;
  }
  html[data-theme="dark"] .uiverse-back-btn:hover .green-box,
  [data-theme="dark"] .uiverse-back-btn:hover .green-box,
  html[data-theme="dark"] .uiverse-back-btn:hover .back-arrow-box,
  [data-theme="dark"] .uiverse-back-btn:hover .back-arrow-box {
    background: #00A878;
  }
  html[data-theme="dark"] .uiverse-back-btn .btn-label,
  [data-theme="dark"] .uiverse-back-btn .btn-label {
    color: #CBD5E1;
  }
  html[data-theme="dark"] .uiverse-back-btn:hover .btn-label,
  [data-theme="dark"] .uiverse-back-btn:hover .btn-label {
    color: #ffffff !important;
  }

  .clp-title-row, .pl-title-row {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
    flex: 1 1 auto;
  }
  .clp-title, .pl-title {
    font-size: 14.5px;
    font-weight: 700;
    color: var(--pl-text);
    letter-spacing: -0.01em;
    margin: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    font-family: 'DM Sans', sans-serif;
  }

  .clp-status-pill, .pl-status-pill {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 2px 7px;
    border-radius: 9999px;
    font-size: 9.5px;
    font-weight: 700;
    background: #f1f5f9;
    color: #475569;
    border: 1px solid #e2e8f0;
    letter-spacing: 0.03em;
    text-transform: uppercase;
    flex-shrink: 0;
  }
  .clp-status-dot {
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: #10b981;
    flex-shrink: 0;
  }
  html[data-theme="dark"] .clp-status-pill,
  [data-theme="dark"] .clp-status-pill {
    background: #1e293b;
    border-color: #334155;
    color: #94a3b8;
  }

  .clp-header-actions, .pl-header-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
  }

  /* 3D Compact Save Button */
  .primary-btn-3d {
    all: unset;
    cursor: pointer;
    position: relative;
    border-radius: 6px;
    background-color: rgba(0, 0, 0, 0.5);
    box-shadow:
      -0.1em -0.1em 0.1em -0.05em rgba(5, 5, 5, 0.18),
      0.025em 0.025em 0.05em 0 rgba(5, 5, 5, 0.08);
    display: inline-block;
    flex-shrink: 0 !important;
  }
  .primary-btn-3d .button-outer {
    position: relative;
    z-index: 1;
    border-radius: inherit;
    transition: box-shadow 300ms ease;
  }
  .primary-btn-3d .button-inner {
    position: relative;
    z-index: 1;
    border-radius: inherit;
    padding: 0 11px !important;
    height: 27px !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    box-sizing: border-box !important;
    white-space: nowrap !important;
    background-image: var(--pl-save-btn-bg);
    border: 1px solid rgba(255, 255, 255, 0.25);
    transition: all 250ms ease;
  }
  .primary-btn-3d .button-inner span {
    font-family: 'Inter', sans-serif;
    font-size: 11px !important;
    font-weight: 600 !important;
    color: #ffffff;
    display: flex;
    align-items: center;
    gap: 5px !important;
    white-space: nowrap !important;
    user-select: none;
  }
  .primary-btn-3d:hover:not(:disabled) .button-inner span {
    transform: scale(0.98);
  }
  .primary-btn-3d:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .save-text-desktop {
    display: inline !important;
  }
  .save-text-mobile {
    display: none !important;
  }

  /* ================================================================
     BODY & 2-COLUMN LAYOUT (Matching DetailsBankAccount)
     ================================================================ */
  .pl-body {
    flex: 1;
    overflow-y: auto;
    padding: 20px 24px 40px;
    display: flex;
    flex-direction: column;
    gap: 16px;
    width: 100%;
    max-width: 100%;
    margin: 0;
    box-sizing: border-box;
  }
  .pl-body::-webkit-scrollbar { width: 6px; }
  .pl-body::-webkit-scrollbar-thumb { background: var(--pl-scrollbar-thumb); border-radius: 3px; }

  .pl-layout {
    display: flex;
    gap: 24px;
    width: 100%;
    align-items: flex-start;
    box-sizing: border-box;
  }

  .pl-main-column {
    flex: 1 1 0;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .pl-summary-column {
    flex: 0 0 320px;
    min-width: 300px;
    position: sticky;
    top: 0;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  /* Section Card */
  .clp-section-card {
    background: var(--pl-card-bg);
    border: 1px solid var(--pl-card-border);
    border-radius: 12px;
    box-shadow: var(--pl-card-shadow);
    overflow: hidden;
  }

  .clp-section-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 8px 18px !important;
    border-bottom: 1px solid var(--pl-card-border);
  }

  .clp-section-header-left {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .clp-section-number-badge {
    width: 20px;
    height: 20px;
    border-radius: 5px;
    background: rgba(37, 99, 235, 0.12);
    color: #2563eb;
    font-size: 10px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: 'Inter', sans-serif;
  }
  html[data-theme="dark"] .clp-section-number-badge,
  [data-theme="dark"] .clp-section-number-badge {
    background: rgba(0, 168, 120, 0.2);
    color: #34D399;
  }

  .clp-section-title-wrap {
    display: flex;
    flex-direction: column;
    gap: 1px;
  }

  .clp-section-title {
    font-size: 13px !important;
    font-weight: 700 !important;
    color: var(--pl-card-title-color) !important;
    font-family: 'DM Sans', sans-serif !important;
    margin: 0;
  }

  .clp-section-desc {
    font-size: 11px !important;
    color: var(--pl-text-muted) !important;
    margin: 0;
    font-family: 'Inter', sans-serif;
  }

  .clp-section-body {
    padding: 20px 24px;
  }

  .clp-grid-2 {
    display: grid;
    grid-template-columns: 1fr 1fr;
    column-gap: 32px;
    row-gap: 16px;
  }

  .clp-form-group {
    display: flex;
    flex-direction: column;
    gap: 5px;
  }

  .clp-label {
    font-size: 11.5px !important;
    font-weight: 600 !important;
    color: var(--pl-field-label) !important;
    font-family: 'Inter', sans-serif !important;
    letter-spacing: 0.01em;
  }

  .clp-required-star {
    font-size: 11.5px !important;
    margin-left: 2px;
    color: #ef4444 !important;
  }

  .clp-input,
  .clp-select {
    height: 32px !important;
    padding: 0 10px !important;
    border-radius: 7px !important;
    font-size: 12px !important;
    font-family: 'Inter', sans-serif !important;
    background: var(--pl-input-bg) !important;
    border: 1px solid var(--pl-input-border) !important;
    color: var(--pl-input-text) !important;
    outline: none;
    transition: all 0.2s ease;
    box-sizing: border-box;
    width: 100%;
  }
  .clp-input:focus,
  .clp-select:focus {
    border-color: var(--pl-input-focus-border) !important;
    box-shadow: 0 0 0 3px var(--pl-input-focus-shadow) !important;
  }

  /* Custom Bank Mapping Table */
  .bank-mapping-table-wrap {
    border: 1px solid var(--pl-card-border);
    border-radius: 8px;
    overflow-x: auto;
    margin-top: 8px;
    background: var(--pl-card-bg);
  }
  .bank-mapping-table {
    width: 100%;
    min-width: 500px;
    border-collapse: collapse;
    font-size: 12px;
    text-align: left;
  }
  .bank-mapping-table th {
    background: var(--pl-bg);
    color: var(--pl-text-muted);
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    padding: 9px 12px;
    border-bottom: 1px solid var(--pl-card-border);
  }
  .bank-mapping-table td {
    padding: 6px 10px;
    border-bottom: 1px solid var(--pl-card-border);
    vertical-align: middle;
    color: var(--pl-text);
  }
  .bank-mapping-table tr:last-child td {
    border-bottom: none;
  }
  .bank-mapping-input {
    width: 100%;
    height: 28px;
    padding: 0 8px;
    border: 1px solid var(--pl-input-border);
    border-radius: 6px;
    font-size: 12px;
    font-family: 'Inter', sans-serif;
    background: var(--pl-input-bg);
    color: var(--pl-input-text);
    outline: none;
    box-sizing: border-box;
    transition: border-color 0.15s, box-shadow 0.15s;
  }
  .bank-mapping-input:focus {
    border-color: var(--pl-input-focus-border) !important;
    box-shadow: 0 0 0 2px var(--pl-input-focus-shadow) !important;
  }

  input[type="checkbox"] {
    width: 15px !important;
    height: 15px !important;
    accent-color: #2563eb !important;
    border-radius: 4px;
    cursor: pointer;
  }
  html[data-theme="dark"] input[type="checkbox"],
  [data-theme="dark"] input[type="checkbox"] {
    accent-color: #00A878 !important;
  }

  /* ================================================================
     LIVE SUMMARY SIDEBAR (Matching DetailsBankAccount Exactly)
     ================================================================ */
  .ls-panel {
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    overflow-y: auto;
    max-height: calc(100vh - 120px);
    box-shadow: 0 1px 4px rgba(15, 23, 42, 0.06);
    scrollbar-width: none;
    -ms-overflow-style: none;
  }
  .ls-panel::-webkit-scrollbar { display: none; }
  .ls-panel-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 13px 16px 11px;
    border-bottom: 1px solid #f1f5f9;
  }
  .ls-panel-title-wrap {
    display: flex;
    align-items: center;
    gap: 7px;
  }
  .ls-panel-icon {
    width: 24px;
    height: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 6px;
    flex-shrink: 0;
  }
  .ls-panel-heading {
    font-size: 11px;
    font-weight: 800;
    color: #0f172a;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    font-family: 'DM Sans', sans-serif;
  }
  .ls-panel-id {
    font-size: 11px;
    font-weight: 600;
    color: #94a3b8;
    letter-spacing: 0.02em;
    font-family: 'DM Sans', sans-serif;
    max-width: 150px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    text-align: right;
  }

  .ls-section {
    border-bottom: 1px solid #f1f5f9;
  }
  .ls-section:last-child {
    border-bottom: none;
  }
  .ls-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 14px;
    cursor: pointer;
    transition: background 0.15s ease;
    gap: 8px;
    user-select: none;
    min-width: 0;
  }
  .ls-row:hover {
    background: #f8fafc;
  }
  .ls-row-left {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
    flex: 1 1 auto;
    overflow: hidden;
  }
  .ls-row-icon {
    width: 22px;
    height: 22px;
    border-radius: 5px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .ls-row-label {
    font-size: 12px;
    font-weight: 600;
    color: #334155;
    font-family: 'DM Sans', sans-serif;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    min-width: 0;
  }
  .ls-row-right {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-shrink: 0;
    margin-left: auto;
  }
  .ls-row-preview {
    font-size: 11px;
    font-weight: 600;
    color: #64748b;
    white-space: nowrap;
    max-width: 95px;
    overflow: hidden;
    text-overflow: ellipsis;
    text-align: right;
  }
  .ls-chevron {
    width: 14px;
    height: 14px;
    color: #94a3b8;
    flex-shrink: 0;
    transition: transform 0.22s cubic-bezier(0.4, 0, 0.2, 1);
  }
  .ls-chevron.open {
    transform: rotate(90deg);
  }

  .ls-body {
    overflow: hidden;
    max-height: 0;
    transition: max-height 0.28s cubic-bezier(0.4, 0, 0.2, 1);
  }
  .ls-body.open {
    max-height: 500px;
  }
  .ls-body-inner {
    padding: 10px 14px 14px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    background: #ffffff;
    border-top: 1px solid #f1f5f9;
  }
  .ls-kv {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
    font-size: 12px;
  }
  .ls-k {
    color: #64748b;
    font-weight: 500;
    flex-shrink: 0;
  }
  .ls-v {
    color: #0f172a;
    font-weight: 600;
    text-align: right;
    word-break: break-word;
  }

  /* Record Actions in Live Summary */
  .ls-record-wrap {
    border-top: 1px solid #f1f5f9;
    padding: 12px 14px 16px;
    background: #ffffff;
  }
  .ls-record-head {
    display: flex;
    align-items: center;
    gap: 7px;
    margin-bottom: 6px;
  }
  .ls-record-heading {
    font-size: 11px;
    font-weight: 800;
    color: #0f172a;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    font-family: 'DM Sans', sans-serif;
  }
  .ls-record-body {
    display: flex;
    flex-direction: column;
  }
  .ls-record-body .record-sidebar-root,
  .ls-record-body > div,
  .ls-panel .record-sidebar-root,
  html[data-theme="dark"] .ls-record-body .record-sidebar-root,
  [data-theme="dark"] .ls-record-body .record-sidebar-root,
  html[data-theme="dark"] .ls-panel .record-sidebar-root,
  [data-theme="dark"] .ls-panel .record-sidebar-root,
  html[data-theme="dark"] .ls-record-body > div,
  [data-theme="dark"] .ls-record-body > div {
    background: transparent !important;
    background-color: transparent !important;
    border: none !important;
    border-radius: 0 !important;
    box-shadow: none !important;
    padding: 0 !important;
  }
  .ls-record-body .record-sidebar-row {
    padding: 9px 0 !important;
    background: transparent !important;
    background-color: transparent !important;
  }

  /* Dark Mode Live Summary overrides */
  html[data-theme="dark"] .ls-panel {
    background: #111726;
    border-color: #1e293b;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  }
  html[data-theme="dark"] .ls-panel-head {
    border-color: #1e293b;
    background: #111726;
  }
  html[data-theme="dark"] .ls-panel-heading,
  [data-theme="dark"] .ls-panel-heading {
    color: #f1f5f9;
  }
  html[data-theme="dark"] .ls-panel-icon,
  html[data-theme="dark"] .ls-row-icon,
  [data-theme="dark"] .ls-panel-icon,
  [data-theme="dark"] .ls-row-icon {
    background: rgba(0, 168, 120, 0.18) !important;
  }
  html[data-theme="dark"] .ls-panel-icon svg,
  html[data-theme="dark"] .ls-row-icon svg,
  [data-theme="dark"] .ls-panel-icon svg,
  [data-theme="dark"] .ls-row-icon svg,
  html[data-theme="dark"] .ls-panel-icon svg *,
  html[data-theme="dark"] .ls-row-icon svg *,
  [data-theme="dark"] .ls-panel-icon svg *,
  [data-theme="dark"] .ls-row-icon svg * {
    stroke: #00A878 !important;
  }
  html[data-theme="dark"] .ls-section {
    border-color: #1e293b;
  }
  html[data-theme="dark"] .ls-row:hover {
    background: #151d30;
  }
  html[data-theme="dark"] .ls-row-label {
    color: #cbd5e1;
  }
  html[data-theme="dark"] .ls-row-preview {
    color: #94a3b8;
  }
  html[data-theme="dark"] .ls-body-inner {
    background: #111726 !important;
    border-color: #1e293b;
  }
  html[data-theme="dark"] .ls-k {
    color: #94a3b8;
  }
  html[data-theme="dark"] .ls-v {
    color: #f1f5f9;
  }
  html[data-theme="dark"] .ls-record-wrap {
    background: #111726 !important;
    border-color: #1e293b;
  }
  html[data-theme="dark"] .ls-record-heading {
    color: #f1f5f9;
  }
  html[data-theme="dark"] .ls-record-body .record-sidebar-root,
  [data-theme="dark"] .ls-record-body .record-sidebar-root,
  html[data-theme="dark"] .ls-panel .record-sidebar-root,
  [data-theme="dark"] .ls-panel .record-sidebar-root,
  html[data-theme="dark"] .ls-record-body > div,
  [data-theme="dark"] .ls-record-body > div {
    background: transparent !important;
    background-color: transparent !important;
    border: none !important;
    border-radius: 0 !important;
    box-shadow: none !important;
    padding: 0 !important;
  }
  html[data-theme="dark"] .ls-record-body .record-sidebar-row,
  [data-theme="dark"] .ls-record-body .record-sidebar-row {
    border-bottom-color: #1e293b !important;
    background: transparent !important;
    background-color: transparent !important;
  }
  html[data-theme="dark"] .ls-record-body .record-sidebar-row:last-child,
  [data-theme="dark"] .ls-record-body .record-sidebar-row:last-child {
    border-bottom: none !important;
  }
  html[data-theme="dark"] .ls-record-body .record-sidebar-section,
  [data-theme="dark"] .ls-record-body .record-sidebar-section {
    border-bottom-color: #1e293b !important;
    background: transparent !important;
  }
  html[data-theme="dark"] .ls-record-body span,
  [data-theme="dark"] .ls-record-body span {
    color: #cbd5e1 !important;
  }
  html[data-theme="dark"] .ls-record-body svg,
  [data-theme="dark"] .ls-record-body svg {
    stroke: #94a3b8 !important;
  }
  html[data-theme="dark"] .ls-record-body button,
  [data-theme="dark"] .ls-record-body button {
    background: #1e293b !important;
  }

  /* ================================================================
     RESPONSIVE BREAKPOINTS (Matching DetailsBankAccount Exactly)
     ================================================================ */
  @media (max-width: 1080px) {
    .clp-header, .pl-header {
      position: sticky !important;
      top: 0 !important;
      z-index: 100 !important;
    }
    .pl-layout {
      flex-direction: column !important;
      gap: 16px !important;
    }
    .pl-main-column {
      width: 100% !important;
    }
    .pl-summary-column {
      flex: 1 1 auto !important;
      width: 100% !important;
      min-width: 0 !important;
      position: static !important;
    }
    .ls-panel {
      max-height: none !important;
    }
  }

  @media (max-width: 768px) {
    .clp-header, .pl-header {
      height: 48px !important;
      min-height: 48px !important;
      padding: 0 14px !important;
      flex-wrap: nowrap !important;
      align-items: center !important;
      justify-content: space-between !important;
      gap: 10px !important;
      position: sticky !important;
      top: 0 !important;
      z-index: 100 !important;
    }
    .clp-header-left, .pl-header-left {
      display: flex !important;
      flex-direction: row !important;
      flex-wrap: nowrap !important;
      gap: 10px !important;
      min-width: 0 !important;
      flex: 1 1 auto !important;
      width: auto !important;
      align-items: center !important;
      justify-content: flex-start !important;
      overflow: hidden !important;
    }
    .clp-title-row, .pl-title-row {
      display: flex !important;
      align-items: center !important;
      flex-wrap: nowrap !important;
      gap: 8px !important;
      min-width: 0 !important;
      flex: 1 1 auto !important;
      width: auto !important;
      overflow: hidden !important;
    }
    .clp-title, .pl-title {
      font-size: 13.5px !important;
      white-space: nowrap !important;
      overflow: hidden !important;
      text-overflow: ellipsis !important;
      min-width: 0 !important;
      flex-shrink: 1 !important;
    }
    .clp-status-pill, .pl-status-pill {
      flex-shrink: 0 !important;
      white-space: nowrap !important;
    }
    .clp-header-actions, .pl-header-actions {
      display: flex !important;
      width: auto !important;
      justify-content: flex-end !important;
      align-items: center !important;
      flex-shrink: 0 !important;
      gap: 8px !important;
      margin: 0 0 0 auto !important;
      flex-wrap: nowrap !important;
    }
    .save-text-desktop {
      display: none !important;
    }
    .save-text-mobile {
      display: inline !important;
    }
    .pl-body {
      padding: 12px 10px 30px !important;
      gap: 12px !important;
    }
    .clp-section-body {
      padding: 16px 14px !important;
    }
    .clp-grid-2 {
      grid-template-columns: 1fr !important;
      column-gap: 0 !important;
      row-gap: 14px !important;
    }
  }

  @media (max-width: 480px) {
    .clp-header, .pl-header {
      height: 44px !important;
      min-height: 44px !important;
      padding: 0 8px !important;
      flex-wrap: nowrap !important;
      position: sticky !important;
      top: 0 !important;
      z-index: 100 !important;
    }
    .clp-title, .pl-title {
      font-size: 12.5px !important;
      max-width: 140px !important;
    }
    .clp-status-pill, .pl-status-pill {
      font-size: 8.5px !important;
      padding: 1.5px 5.5px !important;
    }
    .uiverse-back-btn {
      width: 78px !important;
      min-width: 78px !important;
      max-width: 78px !important;
      height: 26px !important;
      min-height: 26px !important;
      padding-right: 6px !important;
      flex-shrink: 0 !important;
    }
    .uiverse-back-btn .btn-label {
      font-size: 10px !important;
      line-height: 1 !important;
    }
    .uiverse-back-btn .green-box {
      height: 20px !important;
      width: 20px !important;
      left: 2.5px !important;
      top: 2.5px !important;
      border-radius: 4px !important;
      padding-left: 4px !important;
    }
    .uiverse-back-btn .back-arrow-icon {
      width: 10px !important;
      height: 10px !important;
    }
    .clp-header-actions, .pl-header-actions {
      width: auto !important;
      flex-shrink: 0 !important;
      gap: 4px !important;
    }
    .primary-btn-3d {
      border-radius: 5px !important;
    }
    .primary-btn-3d .button-inner {
      height: 25px !important;
      min-height: 25px !important;
      padding: 0 8px !important;
      border-radius: 5px !important;
    }
    .primary-btn-3d .button-inner span {
      font-size: 10.5px !important;
      gap: 3.5px !important;
    }
    .pl-body {
      padding: 8px 6px 24px !important;
    }
    .pl-layout {
      gap: 12px !important;
    }
    .pl-summary-column {
      width: 100% !important;
      min-width: 0 !important;
    }
  }
`;

const DetailsBank = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [isDataImportOpen, setIsDataImportOpen] = useState(true);

  const [formData, setFormData] = useState({
    bank_name: "",
    website: "",
    swift_number: "",
    transaction_mapping: []
  });

  // Original snapshot for change detection
  const originalDataRef = useRef(null);

  // Record sidebar states & Raw Record
  const [rawRecord, setRawRecord] = useState(null);
  const [assignedTo, setAssignedTo] = useState("");
  const [tags, setTags] = useState([]);
  const [ownerOptions, setOwnerOptions] = useState([]);

  // Live Summary Accordion State
  const [openSections, setOpenSections] = useState({
    general: true,
    dataImport: false,
    system: false
  });

  const toggleSection = (key) => {
    setOpenSections(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "—";
    try {
      const d = new Date(dateStr);
      return isNaN(d.getTime()) ? "—" : d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
    } catch {
      return "—";
    }
  };

  // Fetch Users for Record Actions
  useEffect(() => {
    const token = localStorage.getItem("access_token") || localStorage.getItem("token");
    fetch(`${API_BASE_URL}/users`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    })
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setOwnerOptions(data);
        else if (data && Array.isArray(data.data)) setOwnerOptions(data.data);
      })
      .catch(() => { });
  }, []);

  // Fetch Bank Details
  const fetchBankDetails = useCallback(async () => {
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const headers = {
        ...(token && { "Authorization": `Bearer ${token}` })
      };
      const response = await fetch(`${API_BASE_URL}/banks/${id}`, { headers });

      if (response.ok) {
        const data = await response.json();
        setRawRecord(data);
        if (data?.assigned_to) setAssignedTo(data.assigned_to);
        if (data?.tags) {
          setTags(Array.isArray(data.tags) ? data.tags : data.tags.split(',').map(t => t.trim()).filter(Boolean));
        }

        const rawMappings = data.transaction_mappings || data.transaction_mapping || [];
        const formatted = {
          bank_name: data.bank_name || "",
          website: data.website || "",
          swift_number: data.swift_number || "",
          transaction_mapping: rawMappings.map(m => ({
            ...m,
            selected: false,
            id: m.id || Date.now() + Math.random(),
            field_in_bank_transaction: m.field_in_bank_transaction || "",
            column_in_bank_file: m.column_in_bank_file || ""
          }))
        };

        setFormData(formatted);
        originalDataRef.current = JSON.parse(JSON.stringify(formatted));
      } else {
        alert("Failed to fetch Bank details.");
        navigate("/banks");
      }
    } catch (error) {
      console.error("Error fetching bank:", error);
      alert("Network error fetching bank.");
    } finally {
      setFetching(false);
    }
  }, [id, navigate]);

  useEffect(() => {
    fetchBankDetails();
  }, [fetchBankDetails]);

  // Change Detection
  const checkHasChanges = useCallback(() => {
    if (!originalDataRef.current) return false;
    const o = originalDataRef.current;
    const c = formData;

    if ((c.bank_name || "").trim() !== (o.bank_name || "").trim()) return true;
    if ((c.website || "").trim() !== (o.website || "").trim()) return true;
    if ((c.swift_number || "").trim() !== (o.swift_number || "").trim()) return true;

    const oMapping = o.transaction_mapping || [];
    const cMapping = c.transaction_mapping || [];
    if (oMapping.length !== cMapping.length) return true;

    for (let i = 0; i < cMapping.length; i++) {
      if ((cMapping[i].field_in_bank_transaction || "").trim() !== (oMapping[i].field_in_bank_transaction || "").trim()) return true;
      if ((cMapping[i].column_in_bank_file || "").trim() !== (oMapping[i].column_in_bank_file || "").trim()) return true;
    }

    return false;
  }, [formData]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const handleMappingChange = (index, field, value) => {
    const newMapping = [...formData.transaction_mapping];
    newMapping[index][field] = value;
    setFormData({ ...formData, transaction_mapping: newMapping });
  };

  const addRow = () => {
    setFormData(prev => ({
      ...prev,
      transaction_mapping: [
        ...prev.transaction_mapping,
        { id: Date.now(), selected: false, field_in_bank_transaction: "", column_in_bank_file: "" }
      ]
    }));
  };

  const deleteRow = (index) => {
    setFormData(prev => ({
      ...prev,
      transaction_mapping: prev.transaction_mapping.filter((_, idx) => idx !== index)
    }));
  };

  const deleteSelectedRows = () => {
    setFormData(prev => ({
      ...prev,
      transaction_mapping: prev.transaction_mapping.filter(row => !row.selected)
    }));
  };

  const handleToggleAllRows = (e) => {
    const checked = e.target.checked;
    setFormData(prev => ({
      ...prev,
      transaction_mapping: prev.transaction_mapping.map(row => ({
        ...row,
        selected: checked
      }))
    }));
  };

  const handleSave = async () => {
    // Change detection check
    if (!checkHasChanges()) {
      alert("No changes to save.");
      return;
    }

    if (!formData.bank_name || !formData.bank_name.trim()) {
      alert("Please fill in the required field: Bank Name.");
      return;
    }

    if (!window.confirm("Save changes?")) {
      return;
    }

    setLoading(true);
    const token = localStorage.getItem("access_token") || localStorage.getItem("token");
    const headers = {
      "Content-Type": "application/json",
      ...(token && { "Authorization": `Bearer ${token}` })
    };

    const payload = {
      ...formData,
      bank_name: formData.bank_name.trim(),
      website: formData.website?.trim() || "",
      swift_number: formData.swift_number?.trim() || "",
      transaction_mapping: formData.transaction_mapping.map(m => ({
        ...(m.id && typeof m.id === 'number' && m.id < 1000000000 ? { id: m.id } : {}),
        field_in_bank_transaction: m.field_in_bank_transaction,
        column_in_bank_file: m.column_in_bank_file
      }))
    };

    try {
      const res = await fetch(`${API_BASE_URL}/banks/${id}`, {
        method: "PUT",
        headers: headers,
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        alert("Bank Updated Successfully!");
        navigate('/banks');
      } else {
        const err = await res.json().catch(() => ({}));
        alert(`Failed to save: ${err.detail || JSON.stringify(err)}`);
      }
    } catch (error) {
      console.error("Error saving bank:", error);
      alert("Network error while saving Bank.");
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    if (location.state && location.state.returnUrl) {
      navigate(location.state.returnUrl);
    } else {
      navigate('/banks');
    }
  };

  if (fetching) {
    return (
      <>
        <style dangerouslySetInnerHTML={{ __html: css }} />
        <div className="pl-form-shell" style={{ alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ color: '#94a3b8', fontSize: '14px', fontWeight: 500 }}>
            Loading {getDoctypeAlias('Bank')} Details...
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="pl-form-shell">
        {/* STICKY TOP HEADER (Matching DetailsBankAccount) */}
        <header className="clp-header pl-header">
          <div className="clp-header-left pl-header-left">
            <button
              type="button"
              className="uiverse-back-btn"
              onClick={handleBack}
              title="Go Back"
            >
              <div className="green-box">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" className="back-arrow-icon">
                  <path d="M224 480h640a32 32 0 1 1 0 64H224a32 32 0 0 1 0-64z" fill="#ffffff" />
                  <path d="m237.248 512 265.408 265.344a32 32 0 0 1-45.312 45.312l-288-288a32 32 0 0 1 0-45.312l288-288a32 32 0 1 1 45.312 45.312L237.248 512z" fill="#ffffff" />
                </svg>
              </div>
              <span className="btn-label">Go Back</span>
            </button>

            <div className="clp-title-row pl-title-row">
              <h1 className="clp-title pl-title">
                {formData.bank_name || "Bank Details"}
              </h1>
              <div className="clp-status-pill pl-status-pill">
                <div className="clp-status-dot" />
                Active
              </div>
            </div>
          </div>

          <div className="clp-header-actions pl-header-actions">
            {/* 3D Compact Save Button */}
            <button
              type="button"
              className="primary-btn-3d clp-save-btn-compact"
              onClick={handleSave}
              disabled={loading}
            >
              <div className="button-outer">
                <div className="button-inner">
                  <span>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 11, height: 11 }} strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    <span className="save-text-desktop">{loading ? "Saving..." : "Save"}</span>
                    <span className="save-text-mobile">{loading ? "Saving..." : "Save"}</span>
                  </span>
                </div>
              </div>
            </button>
          </div>
        </header>

        {/* FORM BODY WITH 2-COLUMN LAYOUT */}
        <div className="pl-body">
          <div className="pl-layout">
            {/* LEFT COLUMN: EDITABLE FORM SECTIONS */}
            <div className="pl-main-column">
              <form
                onSubmit={(e) => { e.preventDefault(); handleSave(); }}
                style={{ margin: 0, padding: 0, width: '100%', display: 'flex', flexDirection: 'column', gap: '16px' }}
              >
                {/* SECTION 01: BASIC DETAILS */}
                <div className="clp-section-card" data-section-key="details">
                  <div className="clp-section-header">
                    <div className="clp-section-header-left">
                      <div className="clp-section-number-badge">01</div>
                      <div className="clp-section-title-wrap">
                        <h3 className="clp-section-title">{getDoctypeAlias('Bank')} Details</h3>
                        <p className="clp-section-desc">Primary bank identification, website, and SWIFT number</p>
                      </div>
                    </div>
                  </div>
                  <div className="clp-section-body">
                    <div className="clp-grid-2">
                      {/* Bank Name */}
                      <div className="clp-form-group">
                        <label className="clp-label">
                          Bank Name <span className="clp-required-star">*</span>
                        </label>
                        <input
                          type="text"
                          className="clp-input"
                          name="bank_name"
                          value={formData.bank_name}
                          onChange={handleChange}
                          placeholder="Enter Bank Name"
                          required
                        />
                      </div>

                      {/* Website */}
                      <div className="clp-form-group">
                        <label className="clp-label">Website</label>
                        <input
                          type="text"
                          className="clp-input"
                          name="website"
                          value={formData.website}
                          onChange={handleChange}
                          placeholder="e.g. https://www.bank.com"
                        />
                      </div>

                      {/* SWIFT Number */}
                      <div className="clp-form-group">
                        <label className="clp-label">SWIFT Number</label>
                        <input
                          type="text"
                          className="clp-input"
                          name="swift_number"
                          value={formData.swift_number}
                          onChange={handleChange}
                          placeholder="Enter SWIFT Number"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* SECTION 02: DATA IMPORT CONFIGURATION */}
                <div className="clp-section-card" data-section-key="data_import">
                  <div
                    className="clp-section-header"
                    onClick={() => setIsDataImportOpen(!isDataImportOpen)}
                    style={{ cursor: 'pointer', userSelect: 'none' }}
                  >
                    <div className="clp-section-header-left">
                      <div className="clp-section-number-badge">02</div>
                      <div className="clp-section-title-wrap">
                        <h3 className="clp-section-title">Data Import Configuration</h3>
                        <p className="clp-section-desc">Bank transaction field mapping for automated imports</p>
                      </div>
                    </div>
                    <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center' }}>
                      <svg
                        viewBox="0 0 24 24"
                        width="16"
                        height="16"
                        stroke="currentColor"
                        fill="none"
                        strokeWidth="2"
                        style={{
                          transform: isDataImportOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                          transition: 'transform 0.2s',
                          color: '#64748b'
                        }}
                      >
                        <polyline points="6 9 12 15 18 9" />
                      </svg>
                    </div>
                  </div>

                  {isDataImportOpen && (
                    <div className="clp-section-body">
                      <div className="clp-label" style={{ marginBottom: "6px" }}>
                        Bank Transaction Mapping
                      </div>
                      <div className="bank-mapping-table-wrap">
                        <table className="bank-mapping-table">
                          <thead>
                            <tr>
                              <th style={{ width: "36px", textAlign: "center" }}>
                                <input
                                  type="checkbox"
                                  checked={formData.transaction_mapping.length > 0 && formData.transaction_mapping.every(r => r.selected)}
                                  onChange={handleToggleAllRows}
                                />
                              </th>
                              <th style={{ width: "45px", textAlign: "center" }}>No.</th>
                              <th>Field in Bank Transaction <span className="clp-required-star">*</span></th>
                              <th>Column in Bank File <span className="clp-required-star">*</span></th>
                              <th style={{ width: "50px", textAlign: "center" }}>Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {formData.transaction_mapping.map((row, idx) => (
                              <tr key={row.id}>
                                <td style={{ textAlign: "center" }}>
                                  <input
                                    type="checkbox"
                                    checked={Boolean(row.selected)}
                                    onChange={(e) => handleMappingChange(idx, 'selected', e.target.checked)}
                                  />
                                </td>
                                <td style={{ textAlign: "center", color: "var(--pl-text-muted)", fontWeight: 600 }}>
                                  {idx + 1}
                                </td>
                                <td>
                                  <input
                                    type="text"
                                    className="bank-mapping-input"
                                    value={row.field_in_bank_transaction}
                                    onChange={(e) => handleMappingChange(idx, 'field_in_bank_transaction', e.target.value)}
                                    placeholder="unallocated_amount"
                                  />
                                </td>
                                <td>
                                  <input
                                    type="text"
                                    className="bank-mapping-input"
                                    value={row.column_in_bank_file}
                                    onChange={(e) => handleMappingChange(idx, 'column_in_bank_file', e.target.value)}
                                    placeholder="Column in Bank File"
                                  />
                                </td>
                                <td style={{ textAlign: "center" }}>
                                  <button
                                    type="button"
                                    title="Delete row"
                                    onClick={() => deleteRow(idx)}
                                    style={{
                                      background: 'none',
                                      border: 'none',
                                      color: 'var(--pl-text-muted)',
                                      cursor: 'pointer',
                                      padding: '4px',
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      borderRadius: '4px'
                                    }}
                                  >
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: 14, height: 14 }}>
                                      <polyline points="3 6 5 6 21 6" />
                                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                                    </svg>
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      <div style={{ display: 'flex', gap: '8px', marginTop: '12px', alignItems: 'center' }}>
                        <button
                          type="button"
                          onClick={addRow}
                          style={{
                            height: '28px',
                            padding: '0 12px',
                            fontSize: '11.5px',
                            fontWeight: 600,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                            borderRadius: '6px',
                            border: '1px solid var(--pl-input-border)',
                            background: 'var(--pl-card-bg)',
                            color: 'var(--pl-text)',
                            cursor: 'pointer'
                          }}
                        >
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="12" y1="5" x2="12" y2="19" />
                            <line x1="5" y1="12" x2="19" y2="12" />
                          </svg>
                          Add Row
                        </button>
                        {formData.transaction_mapping.some(r => r.selected) && (
                          <button
                            type="button"
                            onClick={deleteSelectedRows}
                            style={{
                              height: '28px',
                              padding: '0 12px',
                              fontSize: '11.5px',
                              fontWeight: 600,
                              color: '#ef4444',
                              borderColor: 'rgba(239, 68, 68, 0.3)',
                              background: 'rgba(239, 68, 68, 0.08)',
                              borderRadius: '6px',
                              border: '1px solid rgba(239, 68, 68, 0.3)',
                              cursor: 'pointer'
                            }}
                          >
                            Delete Selected
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </form>
            </div>

            {/* RIGHT COLUMN: LIVE SUMMARY SIDEBAR (Matching DetailsBankAccount Exactly) */}
            <aside className="pl-summary-column">
              <div className="ls-panel">
                <div className="ls-panel-head">
                  <div className="ls-panel-title-wrap">
                    <div className="ls-panel-icon" style={{ background: '#eff6ff' }}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2.5" style={{ width: 13, height: 13 }}>
                        <rect x="3" y="3" width="18" height="18" rx="3" />
                        <path d="M9 9h6M9 12h6M9 15h4" />
                      </svg>
                    </div>
                    <span className="ls-panel-heading">Live Summary</span>
                  </div>
                  <span className="ls-panel-id" title={formData.bank_name || id}>
                    {formData.bank_name || id}
                  </span>
                </div>

                {/* Accordion 1: General Details */}
                <div className="ls-section">
                  <div className="ls-row" onClick={() => toggleSection('general')}>
                    <div className="ls-row-left">
                      <div className="ls-row-icon" style={{ background: '#eff6ff' }}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2" style={{ width: 12, height: 12 }}>
                          <circle cx="12" cy="12" r="10" />
                          <polyline points="12 6 12 12 16 14" />
                        </svg>
                      </div>
                      <span className="ls-row-label">General Details</span>
                    </div>
                    <div className="ls-row-right">
                      <span className="ls-row-preview" style={{ color: '#10b981' }}>
                        Active
                      </span>
                      <svg className={`ls-chevron${openSections.general ? ' open' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </div>
                  </div>
                  <div className={`ls-body${openSections.general ? ' open' : ''}`}>
                    <div className="ls-body-inner">
                      <div className="ls-kv">
                        <span className="ls-k">Status</span>
                        <span className="ls-v" style={{ color: '#10b981' }}>
                          Active
                        </span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Bank Name</span>
                        <span className="ls-v">{formData.bank_name || '—'}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Website</span>
                        <span className="ls-v" style={{ color: formData.website ? '#2563eb' : 'inherit' }}>
                          {formData.website || '—'}
                        </span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">SWIFT Number</span>
                        <span className="ls-v">{formData.swift_number || '—'}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Accordion 2: Data Import Summary */}
                <div className="ls-section">
                  <div className="ls-row" onClick={() => toggleSection('dataImport')}>
                    <div className="ls-row-left">
                      <div className="ls-row-icon" style={{ background: '#eff6ff' }}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2" style={{ width: 12, height: 12 }}>
                          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                          <polyline points="14 2 14 8 20 8" />
                          <line x1="12" y1="18" x2="12" y2="12" />
                          <line x1="9" y1="15" x2="15" y2="15" />
                        </svg>
                      </div>
                      <span className="ls-row-label">Data Import</span>
                    </div>
                    <div className="ls-row-right">
                      <span className="ls-row-preview">
                        {formData.transaction_mapping?.length || 0} mapping(s)
                      </span>
                      <svg className={`ls-chevron${openSections.dataImport ? ' open' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </div>
                  </div>
                  <div className={`ls-body${openSections.dataImport ? ' open' : ''}`}>
                    <div className="ls-body-inner">
                      <div className="ls-kv">
                        <span className="ls-k">Total Mappings</span>
                        <span className="ls-v">{formData.transaction_mapping?.length || 0}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Mapping Status</span>
                        <span className="ls-v">
                          {formData.transaction_mapping?.length > 0 ? "Configured" : "None"}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Accordion 3: System Information */}
                <div className="ls-section">
                  <div className="ls-row" onClick={() => toggleSection('system')}>
                    <div className="ls-row-left">
                      <div className="ls-row-icon" style={{ background: '#eff6ff' }}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2" style={{ width: 12, height: 12 }}>
                          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                          <polyline points="14 2 14 8 20 8" />
                          <line x1="16" y1="13" x2="8" y2="13" />
                          <line x1="16" y1="17" x2="8" y2="17" />
                        </svg>
                      </div>
                      <span className="ls-row-label">System Information</span>
                    </div>
                    <div className="ls-row-right">
                      <span className="ls-row-preview">{formatDate(rawRecord?.created_at || rawRecord?.creation)}</span>
                      <svg className={`ls-chevron${openSections.system ? ' open' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </div>
                  </div>
                  <div className={`ls-body${openSections.system ? ' open' : ''}`}>
                    <div className="ls-body-inner">
                      <div className="ls-kv">
                        <span className="ls-k">Record ID</span>
                        <span className="ls-v" style={{ fontFamily: 'monospace', fontSize: 11 }}>{id}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Created By</span>
                        <span className="ls-v">{rawRecord?.created_by || rawRecord?.owner || 'System'}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Created Date</span>
                        <span className="ls-v">{formatDate(rawRecord?.created_at || rawRecord?.creation)}</span>
                      </div>
                      {(rawRecord?.updated_at || rawRecord?.modified) && (
                        <div className="ls-kv">
                          <span className="ls-k">Last Updated</span>
                          <span className="ls-v">{formatDate(rawRecord?.updated_at || rawRecord?.modified)}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Record Actions */}
                <div className="ls-record-wrap">
                  <div className="ls-record-head">
                    <div className="ls-panel-icon" style={{ background: '#eff6ff' }}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2.5" style={{ width: 13, height: 13 }}>
                        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                        <circle cx="9" cy="7" r="4" />
                        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                      </svg>
                    </div>
                    <span className="ls-record-heading">Record Actions</span>
                  </div>
                  <div className="ls-record-body">
                    <RecordSidebar
                      doctype="banks"
                      docId={id}
                      assignedTo={assignedTo || ""}
                      onAssignedTo={(email) => setAssignedTo(email)}
                      ownerOptions={ownerOptions}
                      tags={Array.isArray(tags) ? tags.join(", ") : (tags || "")}
                      onTagsChange={(newTags) => {
                        setTags(typeof newTags === 'string' ? newTags.split(",").map(t => t.trim()).filter(Boolean) : newTags);
                      }}
                    />
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </>
  );
};

export default DetailsBank;
