import { getDoctypeAlias } from "../../utils/doctypeAliases";
import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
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
     HEADER: MATCHING ShippingRuleDetail & CreateShippingRule EXACTLY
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

  /* UIverse Style Animated Back Button (Matching CreateBankAccount exactly) */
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
  .clp-status-dot.disabled {
    background: #ef4444;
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

  /* ================================================================
     BODY & 2-COLUMN LAYOUT (Matching ShippingRuleDetail)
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

  /* Section Card (Matching CreateBankAccount exactly) */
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

  .bank-checkbox-label {
    font-size: 12px !important;
    font-weight: 600 !important;
    font-family: 'Inter', sans-serif !important;
    color: var(--pl-text);
  }

  .bank-helper-text {
    font-size: 11px !important;
    font-family: 'Inter', sans-serif !important;
    color: var(--pl-text-muted) !important;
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

  /* Bottom Actions */
  .clp-section-footer {
    display: flex;
    justify-content: flex-end;
    margin-top: 4px;
  }

  /* ================================================================
     LIVE SUMMARY SIDEBAR (Matching ShippingRuleDetail Exactly)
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
    max-width: 85px;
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
  /* Remove outer box from RecordSidebar in Live Summary */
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
     RESPONSIVE BREAKPOINTS (Matching ShippingRuleDetail Exactly)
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
      padding: 0 10px !important;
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
      padding: 1px 5px !important;
    }
    .uiverse-back-btn {
      width: 94px !important;
      min-width: 94px !important;
      height: 28px !important;
      min-height: 28px !important;
      flex-shrink: 0 !important;
    }
    .uiverse-back-btn .btn-label {
      font-size: 11px !important;
      white-space: nowrap !important;
    }
    .clp-header-actions, .pl-header-actions {
      width: auto !important;
      flex-shrink: 0 !important;
    }
    .clp-save-btn-compact .button-inner {
      height: 26px !important;
      min-height: 26px !important;
      padding: 0 9px !important;
    }
    .clp-save-btn-compact .button-inner span {
      font-size: 10.5px !important;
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

const DetailsBankAccount = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  const [formData, setFormData] = useState({
    account_name: "",
    company_account: "",
    company: "",
    bank: "",
    account_type: "",
    account_subtype: "",
    disabled: false,
    is_default_account: false,
    is_company_account: false,
    iban: "",
    branch_code: "",
    bank_account_no: "",
    last_integration_date: ""
  });

  // Original snapshot for change detection
  const originalDataRef = useRef(null);

  // Record sidebar states & Raw Record (Matching ShippingRuleDetail)
  const [rawRecord, setRawRecord] = useState(null);
  const [assignedTo, setAssignedTo] = useState("");
  const [tags, setTags] = useState([]);
  const [ownerOptions, setOwnerOptions] = useState([]);

  // Lookups
  const [accounts, setAccounts] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [banksList, setBanksList] = useState([]);
  const [bankAccountTypes, setBankAccountTypes] = useState([]);
  const [bankAccountSubtypes, setBankAccountSubtypes] = useState([]);

  // Live Summary Accordion State (Matching ShippingRuleDetail)
  const [openSections, setOpenSections] = useState({
    general: true,
    banking: false,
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

  // Fetch Users for Record Actions (Matching ShippingRuleDetail)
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

  // Fetch Details & Lookups
  useEffect(() => {
    const token = localStorage.getItem("access_token") || localStorage.getItem("token");
    const headers = {
      ...(token && { "Authorization": `Bearer ${token}` })
    };

    // 1. Fetch details
    const fetchDetails = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/bank-accounts/${id}`, { headers });
        if (res.ok) {
          const data = await res.json();
          setRawRecord(data);
          if (data?.assigned_to) setAssignedTo(data.assigned_to);
          if (data?.tags) {
            setTags(Array.isArray(data.tags) ? data.tags : data.tags.split(',').map(t => t.trim()).filter(Boolean));
          }
          const formatted = {
            account_name: data.account_name || "",
            company_account: data.company_account || "",
            company: data.company || "",
            bank: data.bank || "",
            account_type: data.account_type || "",
            account_subtype: data.account_subtype || "",
            disabled: Boolean(data.disabled),
            is_default_account: Boolean(data.is_default_account),
            is_company_account: Boolean(data.is_company_account),
            iban: data.iban || "",
            branch_code: data.branch_code || "",
            bank_account_no: data.bank_account_no || "",
            last_integration_date: data.last_integration_date ? data.last_integration_date.split("T")[0] : ""
          };
          setFormData(formatted);
          originalDataRef.current = JSON.parse(JSON.stringify(formatted));
        } else {
          alert("Failed to fetch bank account details");
          navigate("/bank-accounts");
        }
      } catch (err) {
        console.error("Error fetching bank account:", err);
        alert("Network error while fetching bank account details");
      } finally {
        setFetching(false);
      }
    };

      fetchDetails();

      // 2. Fetch lookups
      fetch(`${API_BASE_URL}/accounts`, { headers })
        .then(res => res.ok ? res.json() : [])
        .then(data => setAccounts(Array.isArray(data) ? data : data.data || []))
        .catch(err => console.error("Error fetching accounts:", err));

      fetch(`${API_BASE_URL}/companies`, { headers })
        .then(res => res.ok ? res.json() : [])
        .then(data => setCompanies(Array.isArray(data) ? data : data.data || []))
        .catch(err => console.error("Error fetching companies:", err));

      fetch(`${API_BASE_URL}/banks/`, { headers })
        .then(res => res.ok ? res.json() : [])
        .then(data => setBanksList(Array.isArray(data) ? data : []))
        .catch(err => console.error("Error fetching banks:", err));

      fetch(`${API_BASE_URL}/bank-account-types/`, { headers })
        .then(res => res.ok ? res.json() : [])
        .then(data => setBankAccountTypes(Array.isArray(data) ? data : []))
        .catch(err => console.error("Error fetching account types:", err));

      fetch(`${API_BASE_URL}/bank-account-subtypes/`, { headers })
        .then(res => res.ok ? res.json() : [])
        .then(data => setBankAccountSubtypes(Array.isArray(data) ? data : []))
        .catch(err => console.error("Error fetching account subtypes:", err));

    }, [id, navigate]);

    // Check newly created lookups from returnUrl
    useEffect(() => {
      const newlyCreatedAccount = sessionStorage.getItem("newlyCreatedAccount");
      if (newlyCreatedAccount) {
        setFormData(prev => ({ ...prev, company_account: newlyCreatedAccount }));
        sessionStorage.removeItem("newlyCreatedAccount");
      }

      const newlyCreatedCompany = sessionStorage.getItem("newlyCreatedCompany");
      if (newlyCreatedCompany) {
        setFormData(prev => ({ ...prev, company: newlyCreatedCompany }));
        sessionStorage.removeItem("newlyCreatedCompany");
      }

      const newlyCreatedBank = sessionStorage.getItem("newlyCreatedBank");
      if (newlyCreatedBank) {
        setFormData(prev => ({ ...prev, bank: newlyCreatedBank }));
        sessionStorage.removeItem("newlyCreatedBank");
      }

      const newlyCreatedAccountType = sessionStorage.getItem("newlyCreatedBankAccountType");
      if (newlyCreatedAccountType) {
        setFormData(prev => ({ ...prev, account_type: newlyCreatedAccountType }));
        sessionStorage.removeItem("newlyCreatedBankAccountType");
      }

      const newlyCreatedAccountSubtype = sessionStorage.getItem("newlyCreatedBankAccountSubtype");
      if (newlyCreatedAccountSubtype) {
        setFormData(prev => ({ ...prev, account_subtype: newlyCreatedAccountSubtype }));
        sessionStorage.removeItem("newlyCreatedBankAccountSubtype");
      }
    }, []);

    // Change Detection
    const checkHasChanges = useCallback(() => {
      if (!originalDataRef.current) return false;
      const o = originalDataRef.current;
      const c = formData;
      return (
        (c.account_name || "").trim() !== (o.account_name || "").trim() ||
        (c.company_account || "") !== (o.company_account || "") ||
        (c.company || "") !== (o.company || "") ||
        (c.bank || "") !== (o.bank || "") ||
        (c.account_type || "") !== (o.account_type || "") ||
        (c.account_subtype || "") !== (o.account_subtype || "") ||
        Boolean(c.disabled) !== Boolean(o.disabled) ||
        Boolean(c.is_default_account) !== Boolean(o.is_default_account) ||
        Boolean(c.is_company_account) !== Boolean(o.is_company_account) ||
        (c.iban || "").trim() !== (o.iban || "").trim() ||
        (c.branch_code || "").trim() !== (o.branch_code || "").trim() ||
        (c.bank_account_no || "").trim() !== (o.bank_account_no || "").trim() ||
        (c.last_integration_date || "") !== (o.last_integration_date || "")
      );
    }, [formData]);

    const handleChange = (e) => {
      const { name, value, type, checked } = e.target;

      if (value === "CREATE_NEW") {
        if (name === "company_account") {
          navigate("/accounts/new", { state: { returnUrl: location.pathname, returnTo: location.pathname } });
          return;
        }
        if (name === "company") {
          navigate("/companies/new", { state: { returnUrl: location.pathname, returnTo: location.pathname } });
          return;
        }
        if (name === "bank") {
          navigate("/banks/new", { state: { returnUrl: location.pathname, returnTo: location.pathname } });
          return;
        }
        if (name === "account_type") {
          navigate("/bank-account-types/new", { state: { returnUrl: location.pathname, returnTo: location.pathname } });
          return;
        }
        if (name === "account_subtype") {
          navigate("/bank-account-subtypes/new", { state: { returnUrl: location.pathname, returnTo: location.pathname } });
          return;
        }
      }

      setFormData(prev => {
        const next = {
          ...prev,
          [name]: type === "checkbox" ? checked : value
        };
        // If is_company_account unchecked, clear company
        if (name === "is_company_account" && !checked) {
          next.company = "";
        }
        return next;
      });
    };

    const handleUpdate = async () => {
      // Change detection
      if (!checkHasChanges()) {
        alert("No changes to save.");
        return;
      }

      if (!formData.account_name || !formData.account_name.trim()) {
        alert("Account Name is required.");
        return;
      }
      if (!formData.company_account) {
        alert("Company Account is required.");
        return;
      }
      if (!formData.bank) {
        alert("Bank is required.");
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
        account_name: formData.account_name.trim(),
        company_account: formData.company_account,
        company: formData.is_company_account && formData.company ? formData.company : null,
        bank: formData.bank,
        account_type: formData.account_type || null,
        account_subtype: formData.account_subtype || null,
        disabled: Boolean(formData.disabled),
        is_default_account: Boolean(formData.is_default_account),
        is_company_account: Boolean(formData.is_company_account),
        iban: formData.iban || null,
        branch_code: formData.branch_code || null,
        bank_account_no: formData.bank_account_no || null,
        last_integration_date: formData.last_integration_date || null
      };

      try {
        const res = await fetch(`${API_BASE_URL}/bank-accounts/${id}`, {
          method: "PUT",
          headers: headers,
          body: JSON.stringify(payload)
        });

        if (res.ok) {
          alert("Bank Account updated successfully!");
          navigate('/bank-accounts');
        } else {
          const err = await res.json();
          alert(`Failed to update: ${err.detail || JSON.stringify(err)}`);
        }
      } catch (error) {
        console.error("Error updating bank account:", error);
        alert("Network error while updating Bank Account.");
      } finally {
        setLoading(false);
      }
    };

    if (fetching) {
      return (
        <>
          <style dangerouslySetInnerHTML={{ __html: css }} />
          <div className="pl-form-shell" style={{ alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ color: '#94a3b8', fontSize: '14px', fontWeight: 500 }}>
              Loading Bank Account...
            </div>
          </div>
        </>
      );
    }

    return (
      <>
        <style dangerouslySetInnerHTML={{ __html: css }} />
        <div className="pl-form-shell">
          {/* STICKY TOP HEADER (Matching ShippingRuleDetail) */}
          <header className="clp-header pl-header">
            <div className="clp-header-left pl-header-left">
              <button
                type="button"
                className="uiverse-back-btn"
                onClick={() => navigate('/bank-accounts')}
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
                  {formData.account_name || "Bank Account"}
                </h1>
                <div className="clp-status-pill pl-status-pill">
                  <div className={`clp-status-dot ${formData.disabled ? 'disabled' : ''}`} />
                  {formData.disabled ? "Disabled" : "Active"}
                </div>
              </div>
            </div>

            <div className="clp-header-actions pl-header-actions">
              {/* 3D Compact Save Button */}
              <button
                type="button"
                className="primary-btn-3d clp-save-btn-compact"
                onClick={handleUpdate}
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
              {/* LEFT COLUMN: EDITABLE FORM SECTIONS (Matching CreateBankAccount) */}
              <div className="pl-main-column">
                <form
                  onSubmit={(e) => { e.preventDefault(); handleUpdate(); }}
                  style={{ margin: 0, padding: 0, width: '100%', display: 'flex', flexDirection: 'column', gap: '16px' }}
                >
                  {/* SECTION 01: BASIC DETAILS */}
                  <div className="clp-section-card" data-section-key="details">
                    <div className="clp-section-header">
                      <div className="clp-section-header-left">
                        <div className="clp-section-number-badge">01</div>
                        <div className="clp-section-title-wrap">
                          <h3 className="clp-section-title">Details</h3>
                          <p className="clp-section-desc">Primary bank and linked account identification</p>
                        </div>
                      </div>
                    </div>
                    <div className="clp-section-body">
                      <div className="clp-grid-2">
                        {/* Account Name */}
                        <div className="clp-form-group">
                          <label className="clp-label">
                            Account Name <span className="clp-required-star">*</span>
                          </label>
                          <input
                            type="text"
                            className="clp-input"
                            name="account_name"
                            value={formData.account_name}
                            onChange={handleChange}
                            placeholder="Enter Account Name"
                            required
                          />
                        </div>

                        {/* Company Account */}
                        <div className="clp-form-group">
                          <label className="clp-label">
                            Company Account <span className="clp-required-star">*</span>
                          </label>
                          <select
                            className="clp-select"
                            name="company_account"
                            value={formData.company_account}
                            onChange={handleChange}
                            required
                          >
                            <option value="">Select Company Account...</option>
                            {formData.company_account && formData.company_account !== "CREATE_NEW" && !accounts.some(acc => (acc.name || acc.account_name || acc.id) === formData.company_account) && (
                              <option value={formData.company_account}>{formData.company_account}</option>
                            )}
                            {(Array.isArray(accounts) ? accounts : []).map((acc, aIdx) => (
                              <option key={acc.id || aIdx} value={acc.name || acc.account_name || acc.id}>
                                {acc.name || acc.account_name || acc.id}
                              </option>
                            ))}
                            <option value="CREATE_NEW" style={{ fontWeight: "600", color: "#2563eb" }}>
                              + Create a new Account
                            </option>
                          </select>
                        </div>

                        {/* Bank */}
                        <div className="clp-form-group">
                          <label className="clp-label">
                            Bank <span className="clp-required-star">*</span>
                          </label>
                          <select
                            className="clp-select"
                            name="bank"
                            value={formData.bank}
                            onChange={handleChange}
                            required
                          >
                            <option value="">Select Bank...</option>
                            {formData.bank && formData.bank !== "CREATE_NEW" && !banksList.some(b => (b.bank_name || b.id) === formData.bank) && (
                              <option value={formData.bank}>{formData.bank}</option>
                            )}
                            {(Array.isArray(banksList) ? banksList : []).map((b, bIdx) => (
                              <option key={b.id || bIdx} value={b.bank_name || b.id}>
                                {b.bank_name || b.id}
                              </option>
                            ))}
                            <option value="CREATE_NEW" style={{ fontWeight: "600", color: "#2563eb" }}>
                              + Create a new Bank
                            </option>
                          </select>
                        </div>

                        {/* Account Type */}
                        <div className="clp-form-group">
                          <label className="clp-label">Account Type</label>
                          <select
                            className="clp-select"
                            name="account_type"
                            value={formData.account_type}
                            onChange={handleChange}
                          >
                            <option value="">Select Account Type...</option>
                            {formData.account_type && formData.account_type !== "CREATE_NEW" && !bankAccountTypes.some(t => (t.account_type || t.id) === formData.account_type) && (
                              <option value={formData.account_type}>{formData.account_type}</option>
                            )}
                            {(Array.isArray(bankAccountTypes) ? bankAccountTypes : []).map((t, tIdx) => (
                              <option key={t.id || tIdx} value={t.account_type || t.id}>
                                {t.account_type || t.id}
                              </option>
                            ))}
                            <option value="CREATE_NEW" style={{ fontWeight: "600", color: "#2563eb" }}>
                              + Create a new Account Type
                            </option>
                          </select>
                        </div>

                        {/* Account Subtype */}
                        <div className="clp-form-group">
                          <label className="clp-label">Account Subtype</label>
                          <select
                            className="clp-select"
                            name="account_subtype"
                            value={formData.account_subtype}
                            onChange={handleChange}
                          >
                            <option value="">Select Account Subtype...</option>
                            {formData.account_subtype && formData.account_subtype !== "CREATE_NEW" && !bankAccountSubtypes.some(s => (s.account_subtype || s.id) === formData.account_subtype) && (
                              <option value={formData.account_subtype}>{formData.account_subtype}</option>
                            )}
                            {(Array.isArray(bankAccountSubtypes) ? bankAccountSubtypes : []).map((s, sIdx) => (
                              <option key={s.id || sIdx} value={s.account_subtype || s.id}>
                                {s.account_subtype || s.id}
                              </option>
                            ))}
                            <option value="CREATE_NEW" style={{ fontWeight: "600", color: "#2563eb" }}>
                              + Create a new Account Subtype
                            </option>
                          </select>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* SECTION 02: ACCOUNT DETAILS */}
                  <div className="clp-section-card" data-section-key="account_details">
                    <div className="clp-section-header">
                      <div className="clp-section-header-left">
                        <div className="clp-section-number-badge">02</div>
                        <div className="clp-section-title-wrap">
                          <h3 className="clp-section-title">{getDoctypeAlias('Account')} Details</h3>
                          <p className="clp-section-desc">IBAN, branch code, and bank account number</p>
                        </div>
                      </div>
                    </div>
                    <div className="clp-section-body">
                      <div className="clp-grid-2">
                        {/* IBAN */}
                        <div className="clp-form-group">
                          <label className="clp-label">IBAN</label>
                          <input
                            type="text"
                            className="clp-input"
                            name="iban"
                            value={formData.iban}
                            onChange={handleChange}
                            placeholder="Enter IBAN"
                          />
                        </div>

                        {/* Branch Code */}
                        <div className="clp-form-group">
                          <label className="clp-label">Branch Code</label>
                          <input
                            type="text"
                            className="clp-input"
                            name="branch_code"
                            value={formData.branch_code}
                            onChange={handleChange}
                            placeholder="Enter Branch Code"
                          />
                        </div>

                        {/* Bank Account No */}
                        <div className="clp-form-group">
                          <label className="clp-label">Bank Account No</label>
                          <input
                            type="text"
                            className="clp-input"
                            name="bank_account_no"
                            value={formData.bank_account_no}
                            onChange={handleChange}
                            placeholder="Enter Bank Account No"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* SECTION 03: SETTINGS & COMPANY LINK */}
                  <div className="clp-section-card" data-section-key="settings">
                    <div className="clp-section-header">
                      <div className="clp-section-header-left">
                        <div className="clp-section-number-badge">03</div>
                        <div className="clp-section-title-wrap">
                          <h3 className="clp-section-title">Settings &amp; Company Link</h3>
                          <p className="clp-section-desc">Account status, reconciliation settings, and company association</p>
                        </div>
                      </div>
                    </div>
                    <div className="clp-section-body">
                      <div className="clp-grid-2">
                        {/* Checkboxes Group */}
                        <div className="clp-form-group">
                          <label className="clp-label" style={{ marginBottom: '4px' }}>Account Status &amp; Type</label>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <input
                                type="checkbox"
                                id="bank_account_disabled"
                                name="disabled"
                                checked={formData.disabled}
                                onChange={handleChange}
                              />
                              <label htmlFor="bank_account_disabled" className="bank-checkbox-label" style={{ cursor: 'pointer' }}>
                                Disabled
                              </label>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <input
                                type="checkbox"
                                id="bank_account_default"
                                name="is_default_account"
                                checked={formData.is_default_account}
                                onChange={handleChange}
                              />
                              <label htmlFor="bank_account_default" className="bank-checkbox-label" style={{ cursor: 'pointer' }}>
                                Is Default Account
                              </label>
                            </div>

                            <div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <input
                                  type="checkbox"
                                  id="bank_account_is_company"
                                  name="is_company_account"
                                  checked={formData.is_company_account}
                                  onChange={handleChange}
                                />
                                <label htmlFor="bank_account_is_company" className="bank-checkbox-label" style={{ cursor: 'pointer' }}>
                                  Is Company Account
                                </label>
                              </div>
                              <div className="bank-helper-text" style={{ marginLeft: '24px', marginTop: '3px' }}>
                                Setting the account as a Company Account is necessary for Bank Reconciliation
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Company (if is_company_account) */}
                        {formData.is_company_account && (
                          <div className="clp-form-group">
                            <label className="clp-label">Company</label>
                            <select
                              className="clp-select"
                              name="company"
                              value={formData.company || ""}
                              onChange={handleChange}
                            >
                              <option value="">Select Company...</option>
                              {formData.company && formData.company !== "CREATE_NEW" && !companies.some(comp => (comp.company_name || comp.id) === formData.company) && (
                                <option value={formData.company}>{formData.company}</option>
                              )}
                              {(Array.isArray(companies) ? companies : []).map(comp => (
                                <option key={comp.id} value={comp.company_name || comp.id}>
                                  {comp.company_name || comp.id}
                                </option>
                              ))}
                              <option value="CREATE_NEW" style={{ fontWeight: "600", color: "#2563eb" }}>
                                + Create a new Company
                              </option>
                            </select>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* SECTION 04: INTEGRATION DETAILS */}
                  <div className="clp-section-card" data-section-key="integration_details">
                    <div className="clp-section-header">
                      <div className="clp-section-header-left">
                        <div className="clp-section-number-badge">04</div>
                        <div className="clp-section-title-wrap">
                          <h3 className="clp-section-title">{getDoctypeAlias('Integration')} Details</h3>
                          <p className="clp-section-desc">External synchronization and integration scheduling</p>
                        </div>
                      </div>
                    </div>
                    <div className="clp-section-body">
                      <div className="clp-grid-2">
                        <div className="clp-form-group">
                          <label className="clp-label">Last Integration Date</label>
                          <input
                            type="date"
                            className="clp-input"
                            name="last_integration_date"
                            value={formData.last_integration_date || ""}
                            onChange={handleChange}
                          />
                          <div className="bank-helper-text" style={{ marginTop: '4px' }}>
                            Change this date manually to setup the next synchronization start date
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>


                </form>
              </div>

            {/* RIGHT COLUMN: LIVE SUMMARY SIDEBAR (Matching ShippingRuleDetail) */}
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
                  <span className="ls-panel-id" title={formData.account_name || id}>
                    {formData.account_name || id}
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
                      <span className="ls-row-preview" style={{ color: formData.disabled ? '#ef4444' : '#10b981' }}>
                        {formData.disabled ? 'Disabled' : 'Active'}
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
                        <span className="ls-v" style={{ color: formData.disabled ? '#ef4444' : '#10b981' }}>
                          {formData.disabled ? 'Disabled' : 'Active'}
                        </span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Account Name</span>
                        <span className="ls-v">{formData.account_name || '—'}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Bank</span>
                        <span className="ls-v">{formData.bank || '—'}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Account Type</span>
                        <span className="ls-v">{formData.account_type || '—'}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Subtype</span>
                        <span className="ls-v">{formData.account_subtype || '—'}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Default Account</span>
                        <span className="ls-v">{formData.is_default_account ? 'Yes' : 'No'}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Accordion 2: Banking & Company Details */}
                <div className="ls-section">
                  <div className="ls-row" onClick={() => toggleSection('banking')}>
                    <div className="ls-row-left">
                      <div className="ls-row-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2" style={{ width: 12, height: 12 }}>
                          <path d="M3 21h18M3 10h18M5 6l7-3 7 3M4 10v11M20 10v11M8 14v3M12 14v3M16 14v3" />
                        </svg>
                      </div>
                      <span className="ls-row-label">Banking &amp; Company</span>
                    </div>
                    <div className="ls-row-right">
                      <span className="ls-row-preview" title={formData.company_account || ""}>
                        {formData.company_account || '—'}
                      </span>
                      <svg className={`ls-chevron${openSections.banking ? ' open' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </div>
                  </div>
                  <div className={`ls-body${openSections.banking ? ' open' : ''}`}>
                    <div className="ls-body-inner">
                      <div className="ls-kv">
                        <span className="ls-k">Company Account</span>
                        <span className="ls-v">{formData.company_account || '—'}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Company</span>
                        <span className="ls-v">
                          {formData.is_company_account ? (formData.company || '—') : 'N/A'}
                        </span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Account No</span>
                        <span className="ls-v">{formData.bank_account_no || '—'}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">IBAN</span>
                        <span className="ls-v">{formData.iban || '—'}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Branch Code</span>
                        <span className="ls-v">{formData.branch_code || '—'}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Default Account</span>
                        <span className="ls-v">{formData.is_default_account ? 'Yes' : 'No'}</span>
                      </div>
                      <div className="ls-kv">
                        <span className="ls-k">Company Account</span>
                        <span className="ls-v">{formData.is_company_account ? 'Yes' : 'No'}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Accordion 3: System Information (Matching ShippingRuleDetail Exactly) */}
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

                {/* Record Actions (Matching ShippingRuleDetail Exactly) */}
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
                      doctype="bank-accounts"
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

export default DetailsBankAccount;
