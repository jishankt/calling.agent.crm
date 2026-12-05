import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&display=swap');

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
    --pl-table-wrapper-bg: #ffffff;
    --pl-table-wrapper-border: #e2e8f0;
    --pl-th-bg: #f8fafc;
    --pl-th-color: #475569;
    --pl-th-border: #e2e8f0;
    --pl-td-border: #f1f5f9;
    --pl-td-color: #334155;
    --pl-td-hover: #f8fafc;
    --pl-table-input-bg: #ffffff;
    --pl-table-input-border: #cbd5e1;
    --pl-table-input-text: #0f172a;
    --pl-btn-secondary-bg: #ffffff;
    --pl-btn-secondary-border: #cbd5e1;
    --pl-btn-secondary-text: #334155;
    --pl-btn-secondary-hover-bg: #f1f5f9;
    --pl-back-bg: #ffffff;
    --pl-back-border: #cbd5e1;
    --pl-back-label: #0f172a;
    --pl-checkbox-title: #0f172a;
    --pl-checkbox-desc: #64748b;
    --pl-scrollbar-thumb: #cbd5e1;

    background: var(--pl-bg);
    min-height: calc(100vh - 72px);
    display: flex;
    flex-direction: column;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    color: var(--pl-text);
    font-size: 13.5px;
  }

  /* ================================================================
     THEME TOKENS: DARK THEME
     ================================================================ */
  html[data-theme="dark"] .pl-form-shell,
  [data-theme="dark"] .pl-form-shell {
    --pl-bg: #0b0f19;
    --pl-header-bg: #111726;
    --pl-header-border: #1e293b;
    --pl-card-bg: #111726;
    --pl-card-border: #1e293b;
    --pl-card-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
    --pl-card-title-color: #ffffff;
    --pl-text: #f1f5f9;
    --pl-text-muted: #94a3b8;
    --pl-field-label: #94a3b8;
    --pl-input-bg: #0b0e17;
    --pl-input-border: #263445;
    --pl-input-text: #ffffff;
    --pl-table-wrapper-bg: #0b0e17;
    --pl-table-wrapper-border: #1e293b;
    --pl-th-bg: #151d30;
    --pl-th-color: #94a3b8;
    --pl-th-border: #1e293b;
    --pl-td-border: #172033;
    --pl-td-color: #cbd5e1;
    --pl-td-hover: #151e33;
    --pl-table-input-bg: #111726;
    --pl-table-input-border: #263445;
    --pl-table-input-text: #ffffff;
    --pl-btn-secondary-bg: #151d30;
    --pl-btn-secondary-border: #263445;
    --pl-btn-secondary-text: #cbd5e1;
    --pl-btn-secondary-hover-bg: #1c2744;
    --pl-back-bg: #151d30;
    --pl-back-border: #263445;
    --pl-back-label: #cbd5e1;
    --pl-checkbox-title: #e2e8f0;
    --pl-checkbox-desc: #64748b;
    --pl-scrollbar-thumb: #334155;
  }

  /* Header (Matching ShippingRuleDetail) */
  .pl-form-shell .clp-header,
  .pl-form-shell .pl-header {
    height: 48px !important;
    min-height: 48px !important;
    position: sticky;
    top: 0;
    z-index: 100;
    background: #ffffff;
    border-bottom: 1px solid #e2e8f0;
    padding: 0 24px;
    display: flex !important;
    flex-direction: row !important;
    flex-wrap: nowrap !important;
    align-items: center !important;
    justify-content: space-between !important;
    flex-shrink: 0;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.02);
    width: 100%;
    box-sizing: border-box;
  }
  html[data-theme="dark"] .pl-form-shell .clp-header,
  [data-theme="dark"] .pl-form-shell .clp-header,
  html[data-theme="dark"] .pl-form-shell .pl-header,
  [data-theme="dark"] .pl-form-shell .pl-header {
    background: #0D141D;
    border-color: #263445;
  }

  .pl-form-shell .clp-header-left,
  .pl-form-shell .pl-header-left {
    display: flex !important;
    align-items: center !important;
    gap: 12px !important;
    min-width: 0 !important;
    flex: 1 1 auto !important;
    width: auto !important;
  }

  .uiverse-back-btn {
    position: relative;
    height: 28px !important;
    min-height: 28px !important;
    width: 94px !important;
    min-width: 94px !important;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 7px;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: flex-end !important;
    padding-right: 10px !important;
    cursor: pointer;
    outline: none;
    overflow: hidden !important;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
    transition: border-color 0.3s ease, box-shadow 0.3s ease;
    flex-shrink: 0 !important;
    box-sizing: border-box !important;
    white-space: nowrap !important;
  }
  .uiverse-back-btn:hover {
    border-color: #2563eb;
    box-shadow: 0 2px 8px rgba(37, 99, 235, 0.2);
  }
  .uiverse-back-btn .green-box,
  .uiverse-back-btn .back-arrow-box {
    position: absolute;
    left: 2.5px;
    top: 2.5px;
    height: 21px;
    width: 21px;
    background: #2563eb;
    border-radius: 5px;
    display: flex;
    align-items: center;
    justify-content: flex-start;
    padding-left: 4.5px;
    transition: width 0.35s cubic-bezier(0.4, 0, 0.2, 1), background 0.3s ease;
    z-index: 1;
    pointer-events: none;
  }
  .uiverse-back-btn:hover .green-box,
  .uiverse-back-btn:hover .back-arrow-box {
    width: calc(100% - 5px);
    background: #2563eb;
  }
  .uiverse-back-btn .back-arrow-icon {
    width: 11px;
    height: 11px;
    color: #ffffff;
    stroke: #ffffff;
    flex-shrink: 0;
    transition: transform 0.35s cubic-bezier(0.4, 0, 0.2, 1);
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
    font-family: 'DM Sans', sans-serif;
    white-space: nowrap !important;
    display: inline-block !important;
    line-height: 1 !important;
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
    color: #0f172a;
    letter-spacing: -0.01em;
    margin: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    font-family: 'DM Sans', sans-serif;
  }
  html[data-theme="dark"] .clp-title,
  [data-theme="dark"] .clp-title,
  html[data-theme="dark"] .pl-title,
  [data-theme="dark"] .pl-title {
    color: #ffffff;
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
  .clp-status-dot.not-saved {
    background: #f59e0b;
  }
  .clp-status-dot.disabled {
    background: #ef4444;
  }
  html[data-theme="dark"] .clp-status-pill,
  [data-theme="dark"] .clp-status-pill,
  html[data-theme="dark"] .pl-status-pill,
  [data-theme="dark"] .pl-status-pill {
    background: #1e293b;
    border-color: #334155;
    color: #94a3b8;
  }

  .pl-form-shell .clp-header-actions,
  .pl-form-shell .pl-header-actions {
    display: flex !important;
    align-items: center !important;
    gap: 8px !important;
    flex-shrink: 0 !important;
    width: auto !important;
    margin-left: auto !important;
  }

  /* 3D Primary Button (Exact from ShippingRuleDetail) */
  .primary-btn-3d {
    all: unset;
    cursor: pointer;
    position: relative;
    border-radius: 6px;
    background-color: rgba(0, 0, 0, 0.5);
    box-shadow: -0.1em -0.1em 0.1em -0.05em rgba(5, 5, 5, 0.18), 0.025em 0.025em 0.05em 0 rgba(5, 5, 5, 0.08);
    display: inline-block;
    flex-shrink: 0 !important;
    white-space: nowrap !important;
  }
  .primary-btn-3d::after {
    content: "";
    position: absolute;
    z-index: 0;
    width: calc(100% + 0.3em);
    height: calc(100% + 0.3em);
    top: -0.15em;
    left: -0.15em;
    border-radius: inherit;
    background: linear-gradient(-135deg, rgba(5, 5, 5, 0.5), transparent 20%, transparent 100%);
    filter: blur(0.0125em);
    opacity: 0.15;
    mix-blend-mode: multiply;
  }
  .primary-btn-3d .button-outer {
    position: relative;
    z-index: 1;
    border-radius: inherit;
    transition: box-shadow 300ms ease;
    box-shadow: 0 0.04em 0.04em -0.01em rgba(5, 5, 5, 0.7), 0 0.01em 0.01em -0.01em rgba(5, 5, 5, 0.35), 0.1em 0.2em 0.08em -0.01em rgba(5, 5, 5, 0.18);
  }
  .primary-btn-3d:hover .button-outer {
    box-shadow: 0 0 0 0 rgba(5, 5, 5, 1), 0 0 0 0 rgba(5, 5, 5, 0.5), 0 0 0 0 rgba(5, 5, 5, 0.25);
  }
  .primary-btn-3d .button-inner {
    position: relative;
    z-index: 1;
    border-radius: inherit;
    padding: 0 11px !important;
    height: 27px !important;
    min-height: 27px !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    box-sizing: border-box !important;
    white-space: nowrap !important;
    background-image: linear-gradient(135deg, #1e293b, #0f172a);
    border: 1px solid rgba(255, 255, 255, 0.15);
    transition: box-shadow 300ms ease, clip-path 250ms ease, background-image 250ms ease, transform 250ms ease;
    overflow: clip;
    clip-path: inset(0 0 0 0 round 6px);
  }
  .primary-btn-3d:hover .button-inner {
    clip-path: inset(clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) clamp(1px, 0.0625em, 2px) round 6px);
  }
  .primary-btn-3d .button-inner span {
    position: relative;
    z-index: 4;
    font-family: "Inter", sans-serif;
    letter-spacing: -0.01em;
    font-weight: 600;
    font-size: 11px;
    color: #ffffff;
    display: flex;
    align-items: center;
    gap: 5px;
    white-space: nowrap !important;
    text-shadow: rgba(0, 0, 0, 0.5) 0 1px 2px;
  }
  .primary-btn-3d:hover .button-inner span {
    transform: scale(0.975);
  }
  .primary-btn-3d:active .button-inner {
    transform: scale(0.975);
  }

  .clp-save-btn-compact .button-inner {
    height: 27px !important;
    min-height: 27px !important;
    padding: 0 11px !important;
  }
  .clp-save-btn-compact .button-inner span {
    font-size: 11px !important;
    gap: 5px !important;
    font-weight: 600 !important;
  }

  html[data-theme="light"] .clp-save-btn-compact,
  [data-theme="light"] .clp-save-btn-compact,
  :root:not([data-theme="dark"]) .clp-save-btn-compact {
    background-color: rgba(37, 99, 235, 0.25) !important;
    box-shadow: -0.08em -0.08em 0.08em -0.04em rgba(37, 99, 235, 0.2), 0.025em 0.025em 0.05em 0 rgba(15, 23, 42, 0.12) !important;
  }
  html[data-theme="light"] .clp-save-btn-compact .button-outer,
  [data-theme="light"] .clp-save-btn-compact .button-outer,
  :root:not([data-theme="dark"]) .clp-save-btn-compact .button-outer {
    box-shadow: 0 0.03em 0.03em -0.01em rgba(30, 58, 138, 0.35), 0 0.01em 0.01em -0.01em rgba(30, 58, 138, 0.25), 0.08em 0.15em 0.08em -0.01em rgba(37, 99, 235, 0.15) !important;
  }
  html[data-theme="light"] .clp-save-btn-compact:hover .button-outer,
  [data-theme="light"] .clp-save-btn-compact:hover .button-outer,
  :root:not([data-theme="dark"]) .clp-save-btn-compact:hover .button-outer {
    box-shadow: 0 0 0 0 rgba(30, 58, 138, 0.6), 0 0 0 0 rgba(30, 58, 138, 0.4), 0 0 0 0 rgba(37, 99, 235, 0.25) !important;
  }
  html[data-theme="light"] .clp-save-btn-compact .button-inner,
  [data-theme="light"] .clp-save-btn-compact .button-inner,
  :root:not([data-theme="dark"]) .clp-save-btn-compact .button-inner {
    height: 27px !important;
    min-height: 27px !important;
    padding: 0 11px !important;
    background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%) !important;
    border: 1px solid rgba(255, 255, 255, 0.45) !important;
    box-shadow: 0 1px 4px rgba(37, 99, 235, 0.22), inset 0 1px 1px rgba(255, 255, 255, 0.5), inset 0 -1px 1px rgba(15, 23, 42, 0.18) !important;
  }
  html[data-theme="light"] .clp-save-btn-compact .button-inner span,
  [data-theme="light"] .clp-save-btn-compact .button-inner span,
  :root:not([data-theme="dark"]) .clp-save-btn-compact .button-inner span {
    font-size: 11px !important;
    gap: 5px !important;
    color: #ffffff !important;
    text-shadow: 0 1px 2px rgba(15, 23, 42, 0.45) !important;
    font-weight: 600 !important;
  }

  .pl-btn-secondary {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 5px;
    height: 27px;
    min-height: 27px;
    padding: 0 10px;
    border-radius: 6px;
    border: 1px solid var(--pl-btn-secondary-border);
    background: var(--pl-btn-secondary-bg);
    color: var(--pl-btn-secondary-text);
    font-size: 11px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.15s ease;
    outline: none;
    white-space: nowrap;
    user-select: none;
  }
  .pl-btn-secondary:hover:not(:disabled) {
    background: var(--pl-btn-secondary-hover-bg);
    border-color: #94a3b8;
  }
  .pl-btn-secondary:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  .pl-btn-secondary.danger {
    color: #ef4444;
    border-color: #fecaca;
    background: #fef2f2;
  }
  .pl-btn-secondary.danger:hover:not(:disabled) {
    background: #fee2e2;
    border-color: #ef4444;
  }
  html[data-theme="dark"] .pl-btn-secondary.danger,
  [data-theme="dark"] .pl-btn-secondary.danger {
    background: rgba(239, 68, 68, 0.12);
    border-color: rgba(239, 68, 68, 0.3);
    color: #f87171;
  }
  html[data-theme="dark"] .pl-btn-secondary.danger:hover:not(:disabled),
  [data-theme="dark"] .pl-btn-secondary.danger:hover:not(:disabled) {
    background: rgba(239, 68, 68, 0.22);
    border-color: #ef4444;
    color: #ffffff;
  }

  /* Form Body & 2-Column Layout */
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

  /* Form Container */
  .pl-form-container {
    background: transparent;
    border: none;
    border-radius: 0;
    padding: 0;
    box-shadow: none;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .clp-section-card {
    background: var(--pl-card-bg);
    border: 1px solid var(--pl-card-border);
    border-radius: 12px;
    box-shadow: var(--pl-card-shadow);
    overflow: visible;
    width: 100%;
    box-sizing: border-box;
  }

  .clp-section-header {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 14px 22px;
    border-bottom: 1px solid var(--pl-card-border);
  }

  .clp-section-number-badge {
    width: 24px;
    height: 24px;
    border-radius: 6px;
    background: #eff6ff;
    color: #2563eb;
    border: 1px solid #bfdbfe;
    font-size: 11px;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    font-family: 'DM Sans', sans-serif;
  }

  html[data-theme="dark"] .clp-section-number-badge,
  [data-theme="dark"] .clp-section-number-badge {
    background: rgba(0, 168, 120, 0.14);
    color: #34d399;
    border-color: rgba(0, 168, 120, 0.35);
  }

  .clp-section-title {
    font-size: 13.5px;
    font-weight: 700;
    color: var(--pl-card-title-color);
    margin: 0;
    font-family: 'DM Sans', sans-serif;
  }

  .clp-section-body {
    padding: 20px 24px 22px;
  }

  .pl-section-title {
    font-size: 13px;
    font-weight: 700;
    color: var(--pl-card-title-color);
    margin-bottom: 14px;
    font-family: 'DM Sans', sans-serif;
    letter-spacing: -0.01em;
  }

  .pl-section-divider {
    border-top: 1px solid var(--pl-card-border);
    margin: 22px 0;
  }

  .pl-grid-2 {
    display: grid;
    grid-template-columns: 1fr 1fr;
    column-gap: 36px;
    row-gap: 16px;
  }

  @media (max-width: 768px) {
    .pl-grid-2 { grid-template-columns: 1fr !important; column-gap: 0 !important; }
    .pl-body { padding: 14px; }
    .pl-form-container { padding: 16px 14px; }
  }

  .pl-col {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .pl-field-group {
    display: flex;
    flex-direction: column;
    gap: 5px;
  }
  .pl-field-label {
    font-size: 11.5px;
    font-weight: 600;
    color: var(--pl-field-label);
  }
  .pl-field-label .req {
    color: #ef4444;
    margin-left: 2px;
  }

  .pl-input, .pl-select, .pl-textarea {
    background: var(--pl-input-bg);
    border: 1px solid var(--pl-input-border);
    border-radius: 7px;
    padding: 0 10px;
    color: var(--pl-input-text);
    font-size: 12px;
    outline: none;
    transition: border-color 0.2s, box-shadow 0.2s;
    width: 100%;
    box-sizing: border-box;
    font-family: 'Inter', sans-serif;
  }
  .pl-input, .pl-select {
    height: 32px;
  }
  .pl-textarea {
    padding: 8px 10px;
    resize: vertical;
    min-height: 94px;
    line-height: 1.5;
  }
  /* Focus Glow / Border Shade: Green in Dark Theme, Blue in Light Theme */
  .pl-input:focus,
  .pl-select:focus,
  .pl-textarea:focus,
  html[data-theme="dark"] .pl-input:focus,
  html[data-theme="dark"] .pl-select:focus,
  html[data-theme="dark"] .pl-textarea:focus,
  [data-theme="dark"] .pl-input:focus,
  [data-theme="dark"] .pl-select:focus,
  [data-theme="dark"] .pl-textarea:focus,
  html:not([data-theme="light"]) .pl-input:focus,
  html:not([data-theme="light"]) .pl-select:focus,
  html:not([data-theme="light"]) .pl-textarea:focus,
  :root:not([data-theme="light"]) .pl-input:focus,
  :root:not([data-theme="light"]) .pl-select:focus,
  :root:not([data-theme="light"]) .pl-textarea:focus {
    border-color: #00A878 !important;
    box-shadow: 0 0 0 3px rgba(0, 168, 120, 0.25) !important;
    outline: none !important;
  }

  html[data-theme="light"] .pl-input:focus,
  html[data-theme="light"] .pl-select:focus,
  html[data-theme="light"] .pl-textarea:focus,
  [data-theme="light"] .pl-input:focus,
  [data-theme="light"] .pl-select:focus,
  [data-theme="light"] .pl-textarea:focus {
    border-color: #3b82f6 !important;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15) !important;
    outline: none !important;
  }
  .pl-input:disabled, .pl-select:disabled, .pl-textarea:disabled {
    opacity: 0.7;
    cursor: not-allowed;
    background: var(--pl-bg);
  }
  .pl-select option { background: var(--pl-input-bg); color: var(--pl-input-text); }

  .pl-field-hint {
    font-size: 11px;
    color: var(--pl-text-muted);
    margin-top: 2px;
    line-height: 1.4;
  }

  /* ================================================================
     RESPONSIVE HEADER FIX: KEEP SAVE BUTTON ON TOP IN SINGLE ROW
     ================================================================ */
  @media (max-width: 768px) {
    .pl-form-shell .clp-header,
    .pl-form-shell .pl-header {
      height: 48px !important;
      min-height: 48px !important;
      padding: 0 12px !important;
      flex-direction: row !important;
      flex-wrap: nowrap !important;
      align-items: center !important;
      justify-content: space-between !important;
      gap: 8px !important;
    }
    .pl-form-shell .clp-header-left,
    .pl-form-shell .pl-header-left {
      width: auto !important;
      flex: 1 1 auto !important;
      min-width: 0 !important;
      gap: 8px !important;
      justify-content: flex-start !important;
    }
    .pl-form-shell .clp-title-row,
    .pl-form-shell .pl-title-row {
      width: auto !important;
      flex: 1 1 auto !important;
      min-width: 0 !important;
      gap: 6px !important;
    }
    .pl-form-shell .uiverse-back-btn {
      width: 82px !important;
      min-width: 82px !important;
      height: 28px !important;
      padding-right: 8px !important;
    }
    .pl-form-shell .uiverse-back-btn .btn-label {
      font-size: 10px !important;
    }
    .pl-form-shell .clp-title,
    .pl-form-shell .pl-title {
      font-size: 13px !important;
      max-width: 140px !important;
    }
    .pl-form-shell .clp-status-pill,
    .pl-form-shell .pl-status-pill {
      padding: 2px 5px !important;
      font-size: 8.5px !important;
      gap: 4px !important;
    }
    .pl-form-shell .clp-header-actions,
    .pl-form-shell .pl-header-actions {
      width: auto !important;
      justify-content: flex-end !important;
      flex-shrink: 0 !important;
      margin-left: auto !important;
    }
    .pl-form-shell .primary-btn-3d {
      flex: none !important;
      width: auto !important;
    }
    .pl-form-shell .clp-save-btn-compact .button-inner {
      height: 27px !important;
      min-height: 27px !important;
      padding: 0 9px !important;
    }
    .pl-form-shell .clp-save-btn-compact .button-inner span {
      font-size: 10.5px !important;
      gap: 4px !important;
    }
  }

  @media (max-width: 440px) {
    .pl-form-shell .clp-header,
    .pl-form-shell .pl-header {
      padding: 0 8px !important;
      gap: 6px !important;
    }
    .pl-form-shell .clp-header-left,
    .pl-form-shell .pl-header-left {
      gap: 6px !important;
    }
    .pl-form-shell .clp-title-row,
    .pl-form-shell .pl-title-row {
      gap: 5px !important;
    }
    .pl-form-shell .uiverse-back-btn {
      width: 78px !important;
      min-width: 78px !important;
      height: 27px !important;
      padding-right: 6px !important;
    }
    .pl-form-shell .clp-title,
    .pl-form-shell .pl-title {
      font-size: 12.5px !important;
      max-width: 105px !important;
    }
    .pl-form-shell .clp-status-pill,
    .pl-form-shell .pl-status-pill {
      padding: 2px 4px !important;
      font-size: 8px !important;
    }
    .pl-form-shell .clp-save-btn-compact .button-inner {
      padding: 0 8px !important;
    }
    .pl-form-shell .clp-save-btn-compact .button-inner span {
      font-size: 10px !important;
    }
  }
`;

export default function CountryDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  // Role permissions
  const [canWrite, setCanWrite] = useState(false);
  const [canDelete, setCanDelete] = useState(false);
  const [permissionsLoaded, setPermissionsLoaded] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    id: "",
    country_name: "",
    date_format: "dd-mm-yyyy",
    time_format: "HH:mm:ss",
    time_zones: "",
    phone_code: "",
    code: "",
    created_at: null,
    updated_at: null,
  });

  // Original snapshot for dirty check
  const originalDataRef = useRef(null);

  // Check Role Permissions
  useEffect(() => {
    const checkPermissions = async () => {
      const token = localStorage.getItem("access_token");
      if (!token) return;
      try {
        const decoded = JSON.parse(atob(token.split(".")[1]));
        const res = await fetch(`${API_BASE_URL}/role-permissions/${decoded.role}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        const perm = data.permissions?.find((p) => p.doctype === "Country");
        setCanWrite(perm?.can_write ?? true);
        setCanDelete(perm?.can_delete ?? true);
        setPermissionsLoaded(true);
      } catch (err) {
        console.error("Permission check failed:", err);
        setCanWrite(true);
        setCanDelete(true);
        setPermissionsLoaded(true);
      }
    };
    checkPermissions();
  }, []);

  // Fetch Country Details
  const fetchCountryDetails = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem("access_token");
      const response = await fetch(`${API_BASE_URL}/countries`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const countries = await response.json();
        const currentData = countries.find((c) => String(c.id) === String(id));
        if (currentData) {
          const initial = {
            id: currentData.id,
            country_name: currentData.country_name || "",
            date_format: currentData.date_format || "dd-mm-yyyy",
            time_format: currentData.time_format || "HH:mm:ss",
            time_zones: currentData.time_zones || "",
            phone_code: currentData.phone_code || "",
            code: currentData.code || "",
            created_at: currentData.created_at,
            updated_at: currentData.updated_at,
          };
          setFormData(initial);
          originalDataRef.current = { ...initial };
        } else {
          setError("Country not found");
        }
      } else {
        setError("Failed to fetch country details");
      }
    } catch (err) {
      console.error("Fetch country details error:", err);
      setError("An error occurred while loading country details");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchCountryDetails();
  }, [fetchCountryDetails]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  // Check if modified
  const isDirty = useMemo(() => {
    if (!originalDataRef.current) return false;
    return (
      formData.country_name !== originalDataRef.current.country_name ||
      (formData.code || "") !== (originalDataRef.current.code || "") ||
      (formData.phone_code || "") !== (originalDataRef.current.phone_code || "") ||
      formData.date_format !== originalDataRef.current.date_format ||
      formData.time_format !== originalDataRef.current.time_format ||
      (formData.time_zones || "") !== (originalDataRef.current.time_zones || "")
    );
  }, [formData]);

  const handleGoBack = () => {
    if (sessionStorage.getItem("navigatingFromCompanyModal") === "true") {
      navigate(-1);
    } else {
      navigate("/countries");
    }
  };

  // Save changes
  const handleUpdate = async (e) => {
    if (e) e.preventDefault();

    // If no changes, prompt "No changes to save." and navigate if OK
    if (!isDirty) {
      const confirmNav = window.confirm("No changes to save.");
      if (confirmNav) {
        navigate("/countries");
      }
      return;
    }

    // If there are changes, confirm with user
    const confirmSave = window.confirm("Are you sure want to save changes?");
    if (!confirmSave) {
      return;
    }

    // If OK, proceed with save validation
    if (!formData.country_name || !formData.country_name.trim()) {
      alert("Country Name is required.");
      return;
    }

    setSaving(true);
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const payload = {
        country_name: formData.country_name.trim(),
        date_format: formData.date_format || "dd-mm-yyyy",
        time_format: formData.time_format || "HH:mm:ss",
        time_zones: formData.time_zones || "",
        phone_code: formData.phone_code ? formData.phone_code.trim() : "",
        code: formData.code ? formData.code.trim().toUpperCase() : "",
      };

      const response = await fetch(`${API_BASE_URL}/countries/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        // Saved successfully -> notify & navigate to list page
        alert("Country updated successfully!");
        navigate("/countries");
      } else {
        const errorData = await response.json().catch(() => ({}));
        alert(errorData.detail || "Failed to update country.");
      }
    } catch (err) {
      console.error("Update country error:", err);
      alert("An error occurred while updating the country.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <>
        <style dangerouslySetInnerHTML={{ __html: css }} />
        <div
          className="pl-form-shell"
          style={{ alignItems: "center", justifyContent: "center" }}
        >
          <div style={{ color: "#94a3b8", fontSize: 13, fontWeight: 600 }}>
            Loading Country Details...
          </div>
        </div>
      </>
    );
  }

  if (error || !formData.country_name) {
    return (
      <>
        <style dangerouslySetInnerHTML={{ __html: css }} />
        <div className="pl-form-shell">
          <div className="clp-header pl-header">
            <div className="clp-header-left pl-header-left">
              <button
                type="button"
                className="uiverse-back-btn"
                onClick={handleGoBack}
              >
                <div className="green-box">
                  <svg
                    className="back-arrow-icon"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M19 12H5M12 19l-7-7 7-7" />
                  </svg>
                </div>
                <span className="btn-label">Go Back</span>
              </button>
              <h1 className="clp-title pl-title">Country Details</h1>
            </div>
          </div>
          <div className="pl-body">
            <div
              className="pl-form-container"
              style={{ textAlign: "center", padding: "40px" }}
            >
              <div
                style={{
                  color: "#ef4444",
                  fontSize: 14,
                  fontWeight: 600,
                  marginBottom: 16,
                }}
              >
                {error || "Country not found."}
              </div>
              <button
                type="button"
                className="uiverse-back-btn"
                style={{
                  margin: "0 auto",
                  width: "110px",
                  paddingRight: "14px",
                }}
                onClick={handleGoBack}
              >
                <div className="green-box">
                  <svg
                    className="back-arrow-icon"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M19 12H5M12 19l-7-7 7-7" />
                  </svg>
                </div>
                <span className="btn-label">Back to List</span>
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="pl-form-shell">
        {/* Sticky Header matching ShippingRuleDetail */}
        <div className="clp-header pl-header">
          <div className="clp-header-left pl-header-left">
            <div className="clp-title-row pl-title-row">
              <button
                type="button"
                className="uiverse-back-btn"
                onClick={handleGoBack}
              >
                <div className="green-box">
                  <svg
                    className="back-arrow-icon"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M19 12H5M12 19l-7-7 7-7" />
                  </svg>
                </div>
                <span className="btn-label">Go Back</span>
              </button>

              <h1 className="clp-title pl-title">
                {formData.country_name || "Country"}
              </h1>

              <div className="clp-status-pill pl-status-pill">
                <div
                  className={`clp-status-dot ${isDirty ? "not-saved" : ""}`}
                />
                {isDirty ? "Not Saved" : "Saved"}
              </div>
            </div>
          </div>

          <div className="clp-header-actions pl-header-actions">

            {permissionsLoaded && canWrite && (
              <button
                type="button"
                className="primary-btn-3d clp-save-btn-compact"
                onClick={handleUpdate}
                disabled={saving}
              >
                <div className="button-outer">
                  <div className="button-inner">
                    <span>
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        style={{ width: 11, height: 11 }}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      {saving ? "Saving..." : "Save"}
                    </span>
                  </div>
                </div>
              </button>
            )}
          </div>
        </div>

        {/* Form Body */}
        <div className="pl-body">
          <div className="pl-form-container">
            {/* SECTION 1: COUNTRY IDENTITY */}
            <div className="clp-section-card">
              <div className="clp-section-header">
                <span className="clp-section-number-badge">01</span>
                <h3 className="clp-section-title">Country Identity</h3>
              </div>
              <div className="clp-section-body">
                <div className="pl-grid-2">
                  {/* Left Column: Country Name * */}
                  <div className="pl-col">
                    <div className="pl-field-group">
                      <label className="pl-field-label">
                        Country Name <span className="req">*</span>
                      </label>
                      <input
                        type="text"
                        className="pl-input"
                        placeholder="e.g. United States, India, Germany"
                        value={formData.country_name}
                        onChange={(e) =>
                          handleChange("country_name", e.target.value)
                        }
                        disabled={!canWrite}
                        required
                      />
                      <span className="pl-field-hint">
                        Official international name of the country.
                      </span>
                    </div>
                  </div>

                  {/* Right Column: Code & Phone Code */}
                  <div className="pl-col">
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr",
                        gap: "12px",
                      }}
                    >
                      <div className="pl-field-group">
                        <label className="pl-field-label">ISO Code</label>
                        <input
                          type="text"
                          className="pl-input"
                          placeholder="e.g. US, IN, DE"
                          maxLength={10}
                          value={formData.code || ""}
                          onChange={(e) =>
                            handleChange("code", e.target.value.toUpperCase())
                          }
                          disabled={!canWrite}
                        />
                        <span className="pl-field-hint">
                          Two or three-letter country code.
                        </span>
                      </div>

                      <div className="pl-field-group">
                        <label className="pl-field-label">Phone Code</label>
                        <input
                          type="text"
                          className="pl-input"
                          placeholder="e.g. +1, +91"
                          maxLength={15}
                          value={formData.phone_code || ""}
                          onChange={(e) =>
                            handleChange("phone_code", e.target.value)
                          }
                          disabled={!canWrite}
                        />
                        <span className="pl-field-hint">
                          International calling prefix.
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* SECTION 2: REGIONAL & LOCALIZATION SETTINGS */}
            <div className="clp-section-card">
              <div className="clp-section-header">
                <span className="clp-section-number-badge">02</span>
                <h3 className="clp-section-title">Regional &amp; Localization Settings</h3>
              </div>
              <div className="clp-section-body">
                <div className="pl-grid-2">
                  {/* Left Column: Date & Time Formats */}
                  <div className="pl-col">
                    <div className="pl-field-group">
                      <label className="pl-field-label">Date Format</label>
                      <select
                        className="pl-select"
                        value={formData.date_format || "dd-mm-yyyy"}
                        onChange={(e) =>
                          handleChange("date_format", e.target.value)
                        }
                        disabled={!canWrite}
                      >
                        <option value="dd-mm-yyyy">
                          dd-mm-yyyy (e.g. 29-10-2026)
                        </option>
                        <option value="yyyy-mm-dd">
                          yyyy-mm-dd (e.g. 2026-10-29)
                        </option>
                        <option value="dd/mm/yyyy">
                          dd/mm/yyyy (e.g. 29/10/2026)
                        </option>
                        <option value="mm/dd/yyyy">
                          mm/dd/yyyy (e.g. 10/29/2026)
                        </option>
                        <option value="dd.mm.yyyy">
                          dd.mm.yyyy (e.g. 29.10.2026)
                        </option>
                      </select>
                      <span className="pl-field-hint">
                        Default date display format for this region.
                      </span>
                    </div>

                    <div className="pl-field-group">
                      <label className="pl-field-label">Time Format</label>
                      <select
                        className="pl-select"
                        value={formData.time_format || "HH:mm:ss"}
                        onChange={(e) =>
                          handleChange("time_format", e.target.value)
                        }
                        disabled={!canWrite}
                      >
                        <option value="HH:mm:ss">
                          HH:mm:ss (24-hour, e.g. 14:30:00)
                        </option>
                        <option value="hh:mm:ss a">
                          hh:mm:ss a (12-hour, e.g. 02:30:00 PM)
                        </option>
                        <option value="HH:mm">
                          HH:mm (24-hour, e.g. 14:30)
                        </option>
                        <option value="hh:mm a">
                          hh:mm a (12-hour, e.g. 02:30 PM)
                        </option>
                      </select>
                      <span className="pl-field-hint">
                        Default time display format for this region.
                      </span>
                    </div>
                  </div>

                  {/* Right Column: Time Zones */}
                  <div className="pl-col">
                    <div className="pl-field-group">
                      <label className="pl-field-label">Time Zones</label>
                      <textarea
                        className="pl-textarea"
                        rows={4}
                        placeholder={
                          "America/New_York\nAmerica/Los_Angeles\nAmerica/Chicago"
                        }
                        value={formData.time_zones || ""}
                        onChange={(e) =>
                          handleChange("time_zones", e.target.value)
                        }
                        disabled={!canWrite}
                      />
                      <span className="pl-field-hint">
                        Enter multiple time zones separated by new lines.
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
