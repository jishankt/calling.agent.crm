import { useState, useMemo, useRef, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import ToggleSwitch from "../common/ToggleSwitch";
import "../../styles/clp-theme.css";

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
    min-height: calc(100vh - 64px);
    display: flex;
    flex-direction: column;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    color: var(--pl-text);
    font-size: 13.5px;
    width: 100%;
    box-sizing: border-box;
  }

  .pl-form-shell.as-modal {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 99999;
    overflow-y: auto;
    min-height: 100vh;
  }

  /* ================================================================
     THEME TOKENS: DARK THEME
     ================================================================ */
  html[data-theme="dark"] .pl-form-shell,
  [data-theme="dark"] .pl-form-shell,
  html:not([data-theme="light"]) .pl-form-shell {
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

  html[data-theme="light"] .pl-form-shell,
  [data-theme="light"] .pl-form-shell {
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
  }

  /* Header (Matching BOM Create Page) */
  .clp-header, .pl-header {
    height: 48px;
    min-height: 48px;
    background: var(--pl-header-bg);
    border-bottom: 1px solid var(--pl-header-border);
    padding: 0 24px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
    z-index: 40;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.02);
    width: 100%;
    box-sizing: border-box;
    position: sticky;
    top: 0;
  }

  .clp-header-left, .pl-header-left {
    display: flex !important;
    align-items: center !important;
    justify-content: flex-start !important;
    gap: 12px !important;
    min-width: 0 !important;
    flex: 0 1 auto !important;
    width: auto !important;
  }

  /* Back Button (Matching BOM Create Page) */
  .uiverse-back-btn {
    position: relative;
    height: 30px;
    width: 96px;
    background: var(--pl-back-bg);
    border: 1px solid var(--pl-back-border);
    border-radius: 7px;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: flex-end !important;
    padding-right: 11px;
    cursor: pointer;
    outline: none;
    overflow: hidden;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
    transition: border-color 0.3s ease, box-shadow 0.3s ease;
    flex-shrink: 0 !important;
    box-sizing: border-box;
    visibility: visible !important;
    opacity: 1 !important;
    z-index: 10;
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
    bottom: 2.5px;
    height: calc(100% - 5px);
    width: 23px;
    background: #2563eb;
    border-radius: 5px;
    display: flex;
    align-items: center;
    justify-content: flex-start;
    padding-left: 5.5px;
    transition: width 0.35s cubic-bezier(0.4, 0, 0.2, 1), background 0.3s ease;
    z-index: 10;
    box-sizing: border-box;
  }
  .uiverse-back-btn:hover .green-box,
  .uiverse-back-btn:hover .back-arrow-box {
    width: calc(100% - 5px);
    background: #2563eb;
  }
  .uiverse-back-btn .back-arrow-icon {
    width: 11px;
    height: 11px;
    fill: #ffffff;
    stroke: none;
    flex-shrink: 0;
  }
  .uiverse-back-btn .btn-label {
    font-size: 11px;
    font-weight: 600;
    color: var(--pl-back-label);
    z-index: 11;
    transition: color 0.3s ease;
    user-select: none;
    position: relative;
    pointer-events: none;
    padding-left: 20px;
    font-family: 'DM Sans', sans-serif;
  }
  .uiverse-back-btn:hover .btn-label {
    color: #ffffff;
  }

  html[data-theme="dark"] .uiverse-back-btn,
  [data-theme="dark"] .uiverse-back-btn,
  html:not([data-theme="light"]) .uiverse-back-btn {
    background: #111A24;
    border-color: #263445;
  }
  html[data-theme="dark"] .uiverse-back-btn:hover,
  [data-theme="dark"] .uiverse-back-btn:hover,
  html:not([data-theme="light"]) .uiverse-back-btn:hover {
    border-color: #00A878;
    box-shadow: 0 2px 8px rgba(0, 168, 120, 0.25);
  }
  html[data-theme="dark"] .uiverse-back-btn .green-box,
  [data-theme="dark"] .uiverse-back-btn .green-box,
  html:not([data-theme="light"]) .uiverse-back-btn .green-box {
    background: #00A878;
  }
  html[data-theme="dark"] .uiverse-back-btn:hover .green-box,
  [data-theme="dark"] .uiverse-back-btn:hover .green-box,
  html:not([data-theme="light"]) .uiverse-back-btn:hover .green-box {
    background: #00A878;
  }
  html[data-theme="dark"] .uiverse-back-btn .btn-label,
  [data-theme="dark"] .uiverse-back-btn .btn-label,
  html:not([data-theme="light"]) .uiverse-back-btn .btn-label {
    color: #CBD5E1;
  }
  html[data-theme="dark"] .uiverse-back-btn:hover .btn-label,
  [data-theme="dark"] .uiverse-back-btn:hover .btn-label,
  html:not([data-theme="light"]) .uiverse-back-btn:hover .btn-label {
    color: #ffffff;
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
    color: var(--pl-card-title-color);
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
    border-radius: 6px;
    font-size: 9.5px;
    font-weight: 700;
    background: #f1f5f9;
    color: #475569;
    border: 1px solid #e2e8f0;
    letter-spacing: 0.03em;
    text-transform: uppercase;
    flex-shrink: 0;
  }
  .clp-status-dot, .pl-status-dot {
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: #f59e0b;
    flex-shrink: 0;
  }
  html[data-theme="dark"] .clp-status-pill,
  [data-theme="dark"] .clp-status-pill,
  html:not([data-theme="light"]) .clp-status-pill {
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
  .clp-btn-ghost, .pl-btn-secondary {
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
  }
  .clp-btn-ghost:hover, .pl-btn-secondary:hover:not(:disabled) {
    background: var(--pl-btn-secondary-hover-bg);
    border-color: #94a3b8;
  }
  .clp-btn-ghost:disabled, .pl-btn-secondary:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  /* 3D Primary Button (Exact from BOM Create Page) */
  .primary-btn-3d {
    all: unset;
    cursor: pointer;
    position: relative;
    border-radius: 6px;
    background-color: rgba(0, 0, 0, 0.35);
    box-shadow: -0.06em -0.06em 0.06em -0.03em rgba(5, 5, 5, 0.12), 0.025em 0.025em 0.05em 0 rgba(5, 5, 5, 0.06);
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
    box-shadow: 0 0.03em 0.03em -0.01em rgba(5, 5, 5, 0.45), 0 0.01em 0.01em -0.01em rgba(5, 5, 5, 0.25), 0.06em 0.12em 0.06em -0.01em rgba(5, 5, 5, 0.12);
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

  /* Blue 3D in Light Mode */
  html[data-theme="light"] .clp-save-btn-compact,
  [data-theme="light"] .clp-save-btn-compact {
    background-color: rgba(37, 99, 235, 0.15) !important;
    box-shadow: -0.06em -0.06em 0.06em -0.03em rgba(37, 99, 235, 0.18), 0.025em 0.025em 0.04em 0 rgba(15, 23, 42, 0.1) !important;
  }
  html[data-theme="light"] .clp-save-btn-compact .button-outer,
  [data-theme="light"] .clp-save-btn-compact .button-outer {
    box-shadow: 0 0.025em 0.025em -0.01em rgba(30, 58, 138, 0.28), 0 0.01em 0.01em -0.01em rgba(30, 58, 138, 0.18), 0.05em 0.1em 0.06em -0.01em rgba(37, 99, 235, 0.12) !important;
  }
  html[data-theme="light"] .clp-save-btn-compact:hover .button-outer,
  [data-theme="light"] .clp-save-btn-compact:hover .button-outer {
    box-shadow: 0 0 0 0 rgba(30, 58, 138, 0.6), 0 0 0 0 rgba(30, 58, 138, 0.4), 0 0 0 0 rgba(37, 99, 235, 0.25) !important;
  }
  html[data-theme="light"] .clp-save-btn-compact .button-inner,
  [data-theme="light"] .clp-save-btn-compact .button-inner {
    height: 27px !important;
    min-height: 27px !important;
    padding: 0 11px !important;
    background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%) !important;
    border: 1px solid rgba(255, 255, 255, 0.45) !important;
    box-shadow: 0 1px 3px rgba(37, 99, 235, 0.18), inset 0 1px 1px rgba(255, 255, 255, 0.4), inset 0 -1px 1px rgba(15, 23, 42, 0.12) !important;
  }
  html[data-theme="light"] .clp-save-btn-compact .button-inner span,
  [data-theme="light"] .clp-save-btn-compact .button-inner span {
    font-size: 11px !important;
    gap: 5px !important;
    color: #ffffff !important;
    text-shadow: 0 1px 2px rgba(15, 23, 42, 0.45) !important;
    font-weight: 600 !important;
  }

  /* ================================================================
     HORIZONTAL TABS / STEPPER BAR (Matching BOM Create Page)
     ================================================================ */
  .clp-stepper-bar {
    width: 100%;
    background: transparent;
    padding: 4px 0 16px 0 !important;
    border-bottom: none;
    display: flex !important;
    align-items: center !important;
    justify-content: flex-start !important;
    gap: 8px !important;
    position: relative;
    box-sizing: border-box;
    overflow-x: auto !important;
    flex-wrap: nowrap !important;
    -webkit-overflow-scrolling: touch;
    flex-shrink: 0;
    scrollbar-width: thin !important;
  }
  .clp-stepper-bar::-webkit-scrollbar {
    height: 4px;
  }
  .clp-stepper-bar::-webkit-scrollbar-thumb {
    background: var(--pl-scrollbar-thumb);
    border-radius: 4px;
  }
  .clp-step-item {
    flex: 1 1 auto !important;
    min-width: max-content !important;
    height: 38px !important;
    min-height: 38px !important;
    max-height: 38px !important;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    gap: 8px !important;
    padding: 0 14px !important;
    border-radius: 9px;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    cursor: pointer;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
    box-sizing: border-box !important;
    transform: none !important;
    transition: all 0.15s ease;
    white-space: nowrap !important;
    flex-shrink: 0 !important;
  }
  .clp-step-item:not(.active):hover {
    background: #f8fafc !important;
    border-color: #cbd5e1 !important;
  }
  .clp-step-item.active {
    background: #eff6ff !important;
    border: 1px solid #93c5fd !important;
    box-shadow: 0 2px 6px rgba(37, 99, 235, 0.15) !important;
  }
  .clp-step-badge {
    width: 20px;
    height: 20px;
    border-radius: 50%;
    background: #f1f5f9;
    color: #64748b;
    font-size: 10.5px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: 'DM Sans', sans-serif;
    flex-shrink: 0 !important;
  }
  .clp-step-item.active .clp-step-badge {
    background: #2563eb !important;
    color: #ffffff !important;
  }
  .clp-step-info {
    min-width: max-content !important;
    flex-shrink: 0 !important;
    overflow: visible !important;
    display: flex !important;
    flex-direction: column;
  }
  .clp-step-title {
    display: inline-block !important;
    font-size: 13px;
    font-weight: 600;
    color: #0f172a;
    font-family: 'DM Sans', sans-serif;
    white-space: nowrap !important;
    overflow: visible !important;
    text-overflow: clip !important;
  }
  .clp-step-item.active .clp-step-title {
    color: #1d4ed8 !important;
    font-weight: 700;
  }

  /* Stepper Bar in Dark Mode */
  html[data-theme="dark"] .clp-step-item,
  [data-theme="dark"] .clp-step-item,
  html:not([data-theme="light"]) .clp-step-item {
    background: #111726;
    border-color: #1e293b;
    box-shadow: 0 1px 3px rgba(0,0,0,0.2);
  }
  html[data-theme="dark"] .clp-step-item:not(.active):hover,
  [data-theme="dark"] .clp-step-item:not(.active):hover,
  html:not([data-theme="light"]) .clp-step-item:not(.active):hover {
    background: #151d30 !important;
    border-color: #263445 !important;
  }
  html[data-theme="dark"] .clp-step-item:not(.active):hover .clp-step-title,
  [data-theme="dark"] .clp-step-item:not(.active):hover .clp-step-title,
  html:not([data-theme="light"]) .clp-step-item:not(.active):hover .clp-step-title {
    color: #f1f5f9 !important;
  }
  html[data-theme="dark"] .clp-step-item:not(.active):hover .clp-step-badge,
  [data-theme="dark"] .clp-step-item:not(.active):hover .clp-step-badge,
  html:not([data-theme="light"]) .clp-step-item:not(.active):hover .clp-step-badge {
    background: #1e293b !important;
    color: #94a3b8 !important;
  }
  html[data-theme="dark"] .clp-step-item.active,
  [data-theme="dark"] .clp-step-item.active,
  html:not([data-theme="light"]) .clp-step-item.active {
    background: rgba(0, 168, 120, 0.15) !important;
    border: 1px solid #00A878 !important;
    box-shadow: 0 2px 8px rgba(0, 168, 120, 0.25) !important;
  }
  html[data-theme="dark"] .clp-step-badge,
  [data-theme="dark"] .clp-step-badge,
  html:not([data-theme="light"]) .clp-step-badge {
    background: #1e293b;
    color: #94a3b8;
  }
  html[data-theme="dark"] .clp-step-item.active .clp-step-badge,
  [data-theme="dark"] .clp-step-item.active .clp-step-badge,
  html:not([data-theme="light"]) .clp-step-item.active .clp-step-badge {
    background: #00A878 !important;
    color: #ffffff !important;
  }
  html[data-theme="dark"] .clp-step-title,
  [data-theme="dark"] .clp-step-title,
  html:not([data-theme="light"]) .clp-step-title {
    color: #f1f5f9;
  }
  html[data-theme="dark"] .clp-step-item.active .clp-step-title,
  [data-theme="dark"] .clp-step-item.active .clp-step-title,
  html:not([data-theme="light"]) .clp-step-item.active .clp-step-title {
    color: #34D399 !important;
    font-weight: 700;
  }

  /* Form Body & Container */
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

  .pl-form-container {
    background: transparent;
    border: none;
    border-radius: 0;
    padding: 0;
    box-shadow: none;
    box-sizing: border-box;
    width: 100%;
    max-width: 100%;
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
    justify-content: flex-start;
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

  .pl-section-divider {
    display: none;
  }

  .pl-section-title {
    font-size: 13px;
    font-weight: 700;
    color: var(--pl-card-title-color);
    margin-bottom: 14px;
    font-family: 'DM Sans', sans-serif;
  }

  .pl-grid-2 {
    display: grid;
    grid-template-columns: 1fr 1fr;
    column-gap: 36px;
    row-gap: 16px;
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
  .pl-field-help {
    font-size: 10.5px;
    color: var(--pl-checkbox-desc);
    margin-left: 22px;
    line-height: 1.35;
  }

  /* Input & Select (Matching BOM Create Page: 32px height, 12px font, 7px radius) */
  .pl-input, .pl-select {
    height: 32px;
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
    font-family: inherit;
  }
  .pl-input:focus, .pl-select:focus {
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15);
  }
  .pl-input.err, .pl-select.err {
    border-color: #ef4444 !important;
    background: #fef2f2;
  }
  html[data-theme="dark"] .pl-input.err,
  html[data-theme="dark"] .pl-select.err,
  [data-theme="dark"] .pl-input.err,
  [data-theme="dark"] .pl-select.err,
  html:not([data-theme="light"]) .pl-input.err,
  html:not([data-theme="light"]) .pl-select.err {
    background: rgba(239, 68, 68, 0.1);
  }
  .pl-err-msg {
    font-size: 11px;
    color: #ef4444;
    margin-top: 2px;
    font-weight: 500;
  }

  .pl-input::placeholder {
    color: var(--pl-text-muted);
    font-size: 12px;
  }
  .pl-select option {
    background: var(--pl-input-bg);
    color: var(--pl-input-text);
  }

  /* Checkbox styling (Matching BOM Create Page) */
  .pl-checkbox-group {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .pl-checkbox-label {
    display: flex;
    align-items: center;
    gap: 7px;
    cursor: pointer;
    font-size: 12px;
    font-weight: 600;
    color: var(--pl-checkbox-title);
    user-select: none;
  }
  .pl-checkbox {
    width: 15px;
    height: 15px;
    cursor: pointer;
    accent-color: #2563eb;
    border-radius: 4px;
    margin: 0;
  }
  html[data-theme="dark"] .pl-checkbox,
  [data-theme="dark"] .pl-checkbox,
  html:not([data-theme="light"]) .pl-checkbox {
    accent-color: #00A878 !important;
  }

  /* Error Banner */
  .pl-banner-error {
    background: #fef2f2;
    border: 1px solid #fecaca;
    color: #991b1b;
    padding: 10px 14px;
    border-radius: 8px;
    font-size: 12px;
    margin-bottom: 4px;
    display: flex;
    align-items: center;
    gap: 8px;
    box-sizing: border-box;
    width: 100%;
  }
  html[data-theme="dark"] .pl-banner-error,
  [data-theme="dark"] .pl-banner-error,
  html:not([data-theme="light"]) .pl-banner-error {
    background: rgba(239, 68, 68, 0.15);
    border-color: rgba(239, 68, 68, 0.3);
    color: #f87171;
  }

  /* Custom Floating Searchable Dropdown (Matching BOM Create Page) */
  .status-dropdown-compact-wrap {
    position: relative;
    width: 100%;
  }
  .status-dropdown-trigger { 
    width: 100%; 
    height: 32px; 
    padding: 0 10px; 
    border: 1px solid var(--pl-input-border); 
    border-radius: 7px; 
    font-size: 12px; 
    background: var(--pl-input-bg); 
    display: flex; 
    align-items: center; 
    justify-content: space-between; 
    cursor: pointer; 
    box-sizing: border-box; 
    transition: border-color 0.2s, box-shadow 0.2s; 
    user-select: none;
    color: var(--pl-input-text);
  }
  .status-dropdown-trigger:hover {
    border-color: #94a3b8;
  }
  .status-dropdown-trigger.open { 
    border-color: #3b82f6 !important; 
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15) !important;
    background: var(--pl-input-bg) !important; 
    outline: none;
  }
  .status-dropdown-text { 
    font-weight: 500; 
    white-space: nowrap; 
    overflow: hidden; 
    text-overflow: ellipsis; 
    color: var(--pl-input-text);
    font-size: 12px;
  }
  .status-dropdown-menu { 
    position: absolute; 
    top: calc(100% + 4px); 
    left: 0;
    min-width: 100%;
    z-index: 9999; 
    background: var(--pl-card-bg); 
    border: 1px solid var(--pl-card-border); 
    border-radius: 8px; 
    box-shadow: 0 8px 24px rgba(0,0,0,0.15); 
    overflow: hidden;
    display: flex; 
    flex-direction: column; 
  }
  html[data-theme="dark"] .status-dropdown-menu,
  [data-theme="dark"] .status-dropdown-menu,
  html:not([data-theme="light"]) .status-dropdown-menu {
    box-shadow: 0 8px 24px rgba(0,0,0,0.5);
  }
  .status-dropdown-list {
    overflow-y: auto; 
    max-height: 220px;
    display: flex;
    flex-direction: column;
  }
  .status-dropdown-list::-webkit-scrollbar {
    width: 5px;
  }
  .status-dropdown-list::-webkit-scrollbar-thumb {
    background: var(--pl-scrollbar-thumb);
    border-radius: 4px;
  }
  .status-dropdown-search-box {
    padding: 8px;
    border-bottom: 1px solid var(--pl-card-border);
    background: var(--pl-bg);
  }
  .status-dropdown-search-input {
    width: 100%;
    height: 30px;
    padding: 0 10px;
    border: 1px solid var(--pl-input-border);
    border-radius: 6px;
    font-size: 12px;
    background: var(--pl-input-bg);
    color: var(--pl-input-text);
    outline: none;
    box-sizing: border-box;
    transition: border-color 0.2s, box-shadow 0.2s;
  }
  .status-dropdown-search-input:focus {
    border-color: #3b82f6;
    box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.15);
  }
  .status-dropdown-option { 
    padding: 7px 10px; 
    font-size: 12px; 
    cursor: pointer; 
    color: var(--pl-td-color); 
    transition: background 0.15s; 
    background: transparent; 
    white-space: nowrap; 
    text-align: left;
    overflow: hidden; 
    text-overflow: ellipsis; 
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .status-dropdown-option:hover { 
    background: var(--pl-td-hover); 
    color: var(--pl-text);
  }
  .status-dropdown-option.selected { 
    background: #eff6ff; 
    color: #2563eb; 
    font-weight: 600;
  }
  html[data-theme="dark"] .status-dropdown-option.selected,
  [data-theme="dark"] .status-dropdown-option.selected,
  html:not([data-theme="light"]) .status-dropdown-option.selected {
    background: rgba(59, 130, 246, 0.2);
    color: #60a5fa;
  }
  .status-dropdown-create-btn {
    display: flex;
    align-items: center;
    gap: 7px;
    padding: 8px 12px;
    border-top: 1px solid var(--pl-card-border);
    background: var(--pl-bg);
    color: #2563eb;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.15s, color 0.15s;
    user-select: none;
  }
  .status-dropdown-create-btn:hover {
    background: rgba(37, 99, 235, 0.08);
    color: #1d4ed8;
  }
  html[data-theme="dark"] .status-dropdown-create-btn,
  [data-theme="dark"] .status-dropdown-create-btn,
  html:not([data-theme="light"]) .status-dropdown-create-btn {
    color: #60a5fa;
  }

  /* Advanced Search Modal */
  .ls-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0,0,0,0.6);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 10000;
  }
  .ls-modal {
    background: var(--pl-card-bg);
    border: 1px solid var(--pl-card-border);
    border-radius: 12px;
    width: 90%;
    max-width: 520px;
    max-height: 80vh;
    display: flex;
    flex-direction: column;
    box-shadow: 0 20px 45px rgba(0,0,0,0.3);
    animation: fadeUp 0.18s ease;
  }
  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(8px); }
    to { opacity: 1; transform: translateY(0); }
  }
  .ls-modal-hdr {
    padding: 14px 20px;
    border-bottom: 1px solid var(--pl-card-border);
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .ls-modal-hdr h3 {
    font-size: 14px;
    font-weight: 700;
    margin: 0;
    color: var(--pl-card-title-color);
    font-family: 'DM Sans', sans-serif;
  }
  .ls-modal-close {
    background: none;
    border: none;
    font-size: 18px;
    color: var(--pl-text-muted);
    cursor: pointer;
    padding: 4px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 4px;
  }
  .ls-modal-close:hover {
    color: var(--pl-text);
  }
  .ls-modal-search {
    padding: 12px 20px;
    border-bottom: 1px solid var(--pl-card-border);
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .ls-modal-search label {
    font-size: 11px;
    font-weight: 600;
    color: var(--pl-field-label);
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }
  .ls-modal-search .hint {
    font-size: 10.5px;
    color: var(--pl-text-muted);
  }
  .ls-modal-list {
    flex: 1;
    overflow-y: auto;
    max-height: 300px;
  }
  .ls-modal-list::-webkit-scrollbar {
    width: 5px;
  }
  .ls-modal-list::-webkit-scrollbar-thumb {
    background: var(--pl-scrollbar-thumb);
    border-radius: 4px;
  }
  .ls-modal-opt {
    padding: 9px 20px;
    cursor: pointer;
    border-bottom: 1px solid var(--pl-card-border);
    font-size: 12.5px;
    color: var(--pl-td-color);
    display: flex;
    justify-content: space-between;
    align-items: center;
    transition: background 0.12s;
  }
  .ls-modal-opt:hover {
    background: var(--pl-td-hover);
    color: var(--pl-text);
  }
  .ls-modal-opt.sel {
    background: rgba(37, 99, 235, 0.1);
    color: #2563eb;
    font-weight: 600;
  }
  html[data-theme="dark"] .ls-modal-opt.sel,
  [data-theme="dark"] .ls-modal-opt.sel,
  html:not([data-theme="light"]) .ls-modal-opt.sel {
    background: rgba(0, 168, 120, 0.15);
    color: #34D399;
  }
  .ls-modal-ftr {
    padding: 12px 20px;
    border-top: 1px solid var(--pl-card-border);
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    background: var(--pl-bg);
  }

  /* Responsive styles for Tablet and Mobile Only */
  @media (max-width: 900px) {
    .clp-stepper-bar {
      display: flex !important;
      flex-wrap: nowrap !important;
      overflow-x: auto !important;
      -webkit-overflow-scrolling: touch;
      padding-bottom: 6px !important;
      gap: 8px !important;
      scrollbar-width: thin !important;
      width: 100% !important;
      justify-content: flex-start !important;
    }
    .clp-stepper-bar::-webkit-scrollbar {
      height: 4px;
    }
    .clp-stepper-bar::-webkit-scrollbar-thumb {
      background: rgba(148, 163, 184, 0.4);
      border-radius: 4px;
    }
    .clp-step-item {
      flex: 0 0 auto !important;
      min-width: max-content !important;
      white-space: nowrap !important;
      padding: 0 12px !important;
      height: 32px !important;
      gap: 7px !important;
    }
    .clp-step-info {
      min-width: max-content !important;
      flex-shrink: 0 !important;
      overflow: visible !important;
    }
    .clp-step-title {
      font-size: 11.5px !important;
      white-space: nowrap !important;
      overflow: visible !important;
    }
    .clp-step-badge {
      width: 18px !important;
      height: 18px !important;
      font-size: 10px !important;
      flex-shrink: 0 !important;
    }
  }

  @media (max-width: 768px) {
    .clp-header, .pl-header {
      padding: 0 14px !important;
      height: 48px !important;
      min-height: 48px !important;
      display: flex !important;
      align-items: center !important;
      justify-content: space-between !important;
      flex-wrap: nowrap !important;
      gap: 8px !important;
      overflow: visible !important;
    }
    .clp-header-left, .pl-header-left {
      flex: 0 1 auto !important;
      min-width: 0 !important;
      display: flex !important;
      align-items: center !important;
      gap: 8px !important;
      overflow: visible !important;
    }
    .clp-title-row, .pl-title-row {
      display: flex !important;
      align-items: center !important;
      gap: 6px !important;
      min-width: 0 !important;
      overflow: hidden !important;
    }
    .clp-title, .pl-title {
      font-size: 13px !important;
      white-space: nowrap !important;
      overflow: hidden !important;
      text-overflow: ellipsis !important;
      min-width: 0 !important;
    }
    .clp-status-pill, .pl-status-pill {
      flex-shrink: 0 !important;
    }
    .clp-header-actions, .pl-header-actions {
      flex: 0 0 auto !important;
      margin-left: auto !important;
      display: flex !important;
      align-items: center !important;
      gap: 6px !important;
    }
    .clp-header-actions .pl-btn-secondary {
      display: none !important;
    }
    .uiverse-back-btn {
      flex-shrink: 0 !important;
      display: inline-flex !important;
      visibility: visible !important;
      opacity: 1 !important;
      width: 76px !important;
      height: 26px !important;
    }
    .uiverse-back-btn .btn-label {
      font-size: 10.5px !important;
      padding-left: 14px !important;
    }
    .pl-body {
      padding: 14px 12px 32px !important;
      gap: 12px !important;
      width: 100% !important;
      max-width: 100% !important;
      box-sizing: border-box !important;
    }
    .pl-form-container {
      padding: 18px 14px !important;
      border-radius: 10px !important;
      width: 100% !important;
      max-width: 100% !important;
      box-sizing: border-box !important;
    }
    .pl-grid-2 {
      grid-template-columns: 1fr !important;
      column-gap: 0 !important;
      row-gap: 14px !important;
    }
    .pl-col {
      gap: 14px !important;
      width: 100% !important;
      min-width: 0 !important;
    }
    .pl-field-group {
      gap: 4px !important;
      width: 100% !important;
      min-width: 0 !important;
    }
    .pl-input, .pl-select {
      height: 30px !important;
      font-size: 12px !important;
      padding: 0 8px !important;
      border-radius: 5px !important;
      width: 100% !important;
      box-sizing: border-box !important;
    }
    .uiverse-back-btn {
      flex-shrink: 0 !important;
      width: 76px !important;
      height: 26px !important;
    }
    .uiverse-back-btn .btn-label {
      font-size: 10.5px !important;
      padding-left: 14px !important;
    }
  }

  @media (max-width: 480px) {
    .clp-header, .pl-header {
      padding: 0 10px !important;
      height: 44px !important;
      min-height: 44px !important;
      gap: 6px !important;
    }
    .uiverse-back-btn {
      width: 72px !important;
      height: 26px !important;
      padding-right: 6px !important;
      flex-shrink: 0 !important;
    }
    .uiverse-back-btn .btn-label {
      font-size: 10px !important;
      padding-left: 12px !important;
    }
    .uiverse-back-btn .green-box,
    .uiverse-back-btn .back-arrow-box {
      width: 19px !important;
      height: 19px !important;
      padding-left: 4px !important;
    }
    .clp-title, .pl-title {
      font-size: 12px !important;
      max-width: 110px !important;
    }
    .clp-status-pill, .pl-status-pill {
      font-size: 10px !important;
      padding: 2px 6px !important;
    }
    .primary-btn-3d .button-inner {
      height: 28px !important;
      min-height: 28px !important;
      padding: 0 10px !important;
    }
    .primary-btn-3d span {
      font-size: 11px !important;
    }
    .pl-body {
      padding: 10px 8px 24px !important;
      gap: 10px !important;
    }
    .pl-form-container {
      padding: 14px 10px !important;
      border-radius: 8px !important;
    }
    .ls-modal {
      width: 95% !important;
      max-width: 95% !important;
      max-height: 85vh !important;
    }
  }
`;

const ALL_LANGUAGES = [
  { code: "en", name: "English" }, { code: "en-US", name: "English (United States)" },
  { code: "en-GB", name: "English (United Kingdom)" }, { code: "af", name: "Afrikaans" },
  { code: "am", name: "Amharic" }, { code: "ar", name: "Arabic" },
  { code: "bg", name: "Bulgarian" }, { code: "bn", name: "Bengali" },
  { code: "bs", name: "Bosnian" }, { code: "ca", name: "Catalan" },
  { code: "cs", name: "Czech" }, { code: "da", name: "Danish" },
  { code: "de", name: "German" }, { code: "el", name: "Greek" },
  { code: "eo", name: "Esperanto" }, { code: "es", name: "Spanish" },
  { code: "es-AR", name: "Spanish (Argentina)" }, { code: "es-MX", name: "Spanish (Mexico)" },
  { code: "et", name: "Estonian" }, { code: "fa", name: "Persian" },
  { code: "fi", name: "Finnish" }, { code: "fil", name: "Filipino" },
  { code: "fr", name: "French" }, { code: "fr-CA", name: "French (Canada)" },
  { code: "gu", name: "Gujarati" }, { code: "he", name: "Hebrew" },
  { code: "hi", name: "Hindi" }, { code: "hr", name: "Croatian" },
  { code: "hu", name: "Hungarian" }, { code: "id", name: "Indonesian" },
  { code: "it", name: "Italian" }, { code: "ja", name: "Japanese" },
  { code: "kn", name: "Kannada" }, { code: "ko", name: "Korean" },
  { code: "lt", name: "Lithuanian" }, { code: "lv", name: "Latvian" },
  { code: "ml", name: "Malayalam" }, { code: "mr", name: "Marathi" },
  { code: "ms", name: "Malay" }, { code: "my", name: "Burmese" },
  { code: "nl", name: "Dutch" }, { code: "no", name: "Norwegian" },
  { code: "pl", name: "Polish" }, { code: "pt", name: "Portuguese" },
  { code: "pt-BR", name: "Portuguese (Brazil)" }, { code: "ro", name: "Romanian" },
  { code: "ru", name: "Russian" }, { code: "si", name: "Sinhala" },
  { code: "sk", name: "Slovak" }, { code: "sl", name: "Slovene" },
  { code: "sq", name: "Albanian" }, { code: "sr", name: "Serbian" },
  { code: "sv", name: "Swedish" }, { code: "sw", name: "Swahili" },
  { code: "ta", name: "Tamil" }, { code: "te", name: "Telugu" },
  { code: "th", name: "Thai" }, { code: "tr", name: "Turkish" },
  { code: "uk", name: "Ukrainian" }, { code: "ur", name: "Urdu" },
  { code: "uz", name: "Uzbek" }, { code: "vi", name: "Vietnamese" },
  { code: "zh", name: "Chinese (Simplified)" }, { code: "zh-TW", name: "Chinese (Traditional)" },
];

function LanguageSelector({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [modalSearch, setModalSearch] = useState("");
  const ref = useRef(null);

  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const quickList = useMemo(() => {
    if (!search.trim()) return ALL_LANGUAGES.slice(0, 8);
    const t = search.toLowerCase();
    return ALL_LANGUAGES.filter(l => l.name.toLowerCase().includes(t) || l.code.toLowerCase().includes(t));
  }, [search]);

  const modalList = useMemo(() => {
    if (!modalSearch.trim()) return ALL_LANGUAGES;
    const t = modalSearch.toLowerCase();
    return ALL_LANGUAGES.filter(l => l.name.toLowerCase().includes(t) || l.code.toLowerCase().includes(t));
  }, [modalSearch]);

  const pick = (name) => { onChange(name); setOpen(false); setSearch(""); };

  return (
    <div className="status-dropdown-compact-wrap" ref={ref}>
      <div
        className={`status-dropdown-trigger ${open ? "open" : ""}`}
        onMouseDown={(e) => { e.preventDefault(); setOpen(o => !o); }}
      >
        <span className="status-dropdown-text">
          {value || "Select Language"}
        </span>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: "var(--pl-text-muted)", flexShrink: 0 }}>
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </div>

      {open && (
        <div className="status-dropdown-menu">
          <div className="status-dropdown-search-box">
            <input
              className="status-dropdown-search-input"
              placeholder="Search language..."
              value={search}
              autoFocus
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <div className="status-dropdown-list">
            {quickList.length === 0 ? (
              <div style={{ padding: "10px 12px", color: "var(--pl-text-muted)", fontSize: "12px", textAlign: "center" }}>
                No languages found
              </div>
            ) : (
              quickList.map(l => (
                <div
                  key={l.code}
                  className={`status-dropdown-option ${value === l.name ? "selected" : ""}`}
                  onMouseDown={() => pick(l.name)}
                >
                  <span style={{ fontWeight: value === l.name ? 600 : 500 }}>{l.name}</span>
                  <span style={{ fontSize: "10.5px", color: "var(--pl-text-muted)", marginLeft: "8px" }}>({l.code})</span>
                </div>
              ))
            )}
          </div>
          <div
            className="status-dropdown-create-btn"
            onMouseDown={(e) => {
              e.stopPropagation();
              setOpen(false);
              setModalOpen(true);
              setModalSearch("");
            }}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <span>Advanced Search</span>
          </div>
        </div>
      )}

      {modalOpen && (
        <div className="ls-overlay" onClick={() => setModalOpen(false)}>
          <div className="ls-modal" onClick={e => e.stopPropagation()}>
            <div className="ls-modal-hdr">
              <h3>Select Language</h3>
              <button type="button" className="ls-modal-close" onClick={() => setModalOpen(false)}>✕</button>
            </div>
            <div className="ls-modal-search">
              <label>Search Languages</label>
              <input
                autoFocus
                className="pl-input"
                placeholder="Type language name or code..."
                value={modalSearch}
                onChange={e => setModalSearch(e.target.value)}
              />
              <div className="hint">You can use wildcard % for partial matching</div>
            </div>
            <div className="ls-modal-list">
              {modalList.length === 0
                ? <div style={{ padding: "32px", textAlign: "center", color: "var(--pl-text-muted)" }}>No languages found</div>
                : modalList.map(l => (
                  <div key={l.code} className={`ls-modal-opt ${value === l.name ? "sel" : ""}`} onClick={() => { onChange(l.name); setModalOpen(false); }}>
                    <span>{l.name}</span>
                    <span style={{ fontSize: 11, color: "var(--pl-text-muted)", fontFamily: "monospace" }}>{l.code}</span>
                  </div>
                ))
              }
            </div>
            <div className="ls-modal-ftr">
              <button type="button" className="pl-btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
              <button type="button" className="primary-btn-3d clp-save-btn-compact" onClick={() => setModalOpen(false)}>
                <div className="button-outer">
                  <div className="button-inner">
                    <span>Confirm</span>
                  </div>
                </div>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const EyeIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'block' }}>
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const EyeOffIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'block' }}>
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
    <line x1="1" y1="1" x2="23" y2="23" />
  </svg>
);

// Complete list of all timezones
const ALL_TIMEZONES = [
  { value: "UTC-12:00", label: "UTC-12:00 (Baker Island Time)", offset: -12 },
  { value: "UTC-11:00", label: "UTC-11:00 (American Samoa Time)", offset: -11 },
  { value: "UTC-10:00", label: "UTC-10:00 (Hawaii-Aleutian Time)", offset: -10 },
  { value: "UTC-09:30", label: "UTC-09:30 (Marquesas Time)", offset: -9.5 },
  { value: "UTC-09:00", label: "UTC-09:00 (Alaska Time)", offset: -9 },
  { value: "UTC-08:00", label: "UTC-08:00 (Pacific Time)", offset: -8 },
  { value: "UTC-07:00", label: "UTC-07:00 (Mountain Time)", offset: -7 },
  { value: "UTC-06:00", label: "UTC-06:00 (Central Time)", offset: -6 },
  { value: "UTC-05:00", label: "UTC-05:00 (Eastern Time)", offset: -5 },
  { value: "UTC-04:00", label: "UTC-04:00 (Atlantic Time)", offset: -4 },
  { value: "UTC-03:30", label: "UTC-03:30 (Newfoundland Time)", offset: -3.5 },
  { value: "UTC-03:00", label: "UTC-03:00 (Brasilia Time)", offset: -3 },
  { value: "UTC-02:00", label: "UTC-02:00 (South Georgia Time)", offset: -2 },
  { value: "UTC-01:00", label: "UTC-01:00 (Cape Verde Time)", offset: -1 },
  { value: "UTC+00:00", label: "UTC+00:00 (Greenwich Mean Time)", offset: 0 },
  { value: "UTC+01:00", label: "UTC+01:00 (Central European Time)", offset: 1 },
  { value: "UTC+02:00", label: "UTC+02:00 (Eastern European Time)", offset: 2 },
  { value: "UTC+03:00", label: "UTC+03:00 (Moscow Time)", offset: 3 },
  { value: "UTC+03:30", label: "UTC+03:30 (Iran Time)", offset: 3.5 },
  { value: "UTC+04:00", label: "UTC+04:00 (Gulf Standard Time)", offset: 4 },
  { value: "UTC+04:30", label: "UTC+04:30 (Afghanistan Time)", offset: 4.5 },
  { value: "UTC+05:00", label: "UTC+05:00 (Pakistan Time)", offset: 5 },
  { value: "UTC+05:30", label: "UTC+05:30 (Indian Standard Time)", offset: 5.5 },
  { value: "UTC+05:45", label: "UTC+05:45 (Nepal Time)", offset: 5.75 },
  { value: "UTC+06:00", label: "UTC+06:00 (Bangladesh Time)", offset: 6 },
  { value: "UTC+06:30", label: "UTC+06:30 (Cocos Islands Time)", offset: 6.5 },
  { value: "UTC+07:00", label: "UTC+07:00 (Indochina Time)", offset: 7 },
  { value: "UTC+08:00", label: "UTC+08:00 (Singapore Time)", offset: 8 },
  { value: "UTC+08:45", label: "UTC+08:45 (Eucla Time)", offset: 8.75 },
  { value: "UTC+09:00", label: "UTC+09:00 (Japan Standard Time)", offset: 9 },
  { value: "UTC+09:30", label: "UTC+09:30 (Australian Central Time)", offset: 9.5 },
  { value: "UTC+10:00", label: "UTC+10:00 (Australian Eastern Time)", offset: 10 },
  { value: "UTC+10:30", label: "UTC+10:30 (Lord Howe Time)", offset: 10.5 },
  { value: "UTC+11:00", label: "UTC+11:00 (Solomon Islands Time)", offset: 11 },
  { value: "UTC+12:00", label: "UTC+12:00 (New Zealand Time)", offset: 12 },
  { value: "UTC+12:45", label: "UTC+12:45 (Chatham Islands Time)", offset: 12.75 },
  { value: "UTC+13:00", label: "UTC+13:00 (Tonga Time)", offset: 13 },
  { value: "UTC+14:00", label: "UTC+14:00 (Line Islands Time)", offset: 14 }
];

const POPULAR_TIMEZONES = [
  "UTC-08:00", "UTC-05:00", "UTC+00:00", "UTC+01:00", "UTC+02:00",
  "UTC+03:00", "UTC+04:00", "UTC+05:30", "UTC+08:00", "UTC+09:00"
];

function TimezoneSelector({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [modalSearch, setModalSearch] = useState("");
  const ref = useRef(null);

  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const quickList = useMemo(() => {
    if (!search.trim()) {
      const popular = POPULAR_TIMEZONES.map(tzVal => ALL_TIMEZONES.find(tz => tz.value === tzVal)).filter(Boolean);
      const others = ALL_TIMEZONES.filter(tz => !POPULAR_TIMEZONES.includes(tz.value));
      return [...popular, ...others].slice(0, 10);
    }
    const t = search.toLowerCase();
    return ALL_TIMEZONES.filter(tz =>
      tz.label.toLowerCase().includes(t) ||
      tz.value.toLowerCase().includes(t)
    ).slice(0, 10);
  }, [search]);

  const modalList = useMemo(() => {
    if (!modalSearch.trim()) return ALL_TIMEZONES;
    const t = modalSearch.toLowerCase();
    return ALL_TIMEZONES.filter(tz =>
      tz.label.toLowerCase().includes(t) ||
      tz.value.toLowerCase().includes(t)
    );
  }, [modalSearch]);

  const pick = (tzValue) => { onChange(tzValue); setOpen(false); setSearch(""); };

  const getDisplayLabel = () => {
    const selected = ALL_TIMEZONES.find(tz => tz.value === value);
    if (selected) return selected.label;
    return value || "Select Timezone";
  };

  return (
    <div className="status-dropdown-compact-wrap" ref={ref}>
      <div
        className={`status-dropdown-trigger ${open ? "open" : ""}`}
        onMouseDown={(e) => { e.preventDefault(); setOpen(o => !o); }}
      >
        <span className="status-dropdown-text">
          {getDisplayLabel()}
        </span>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: "var(--pl-text-muted)", flexShrink: 0 }}>
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </div>

      {open && (
        <div className="status-dropdown-menu">
          <div className="status-dropdown-search-box">
            <input
              className="status-dropdown-search-input"
              placeholder="Search timezone..."
              value={search}
              autoFocus
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <div className="status-dropdown-list">
            {quickList.map(tz => (
              <div
                key={tz.value}
                className={`status-dropdown-option ${value === tz.value ? "selected" : ""}`}
                onMouseDown={() => pick(tz.value)}
              >
                <span style={{ fontWeight: value === tz.value ? 600 : 500 }}>{tz.label}</span>
              </div>
            ))}
          </div>
          <div
            className="status-dropdown-create-btn"
            onMouseDown={(e) => {
              e.stopPropagation();
              setOpen(false);
              setModalOpen(true);
              setModalSearch("");
            }}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <span>Browse All Timezones</span>
          </div>
        </div>
      )}

      {modalOpen && (
        <div className="ls-overlay" onClick={() => setModalOpen(false)}>
          <div className="ls-modal" onClick={e => e.stopPropagation()}>
            <div className="ls-modal-hdr">
              <h3>Select Timezone</h3>
              <button type="button" className="ls-modal-close" onClick={() => setModalOpen(false)}>✕</button>
            </div>
            <div className="ls-modal-search">
              <label>Search Timezones</label>
              <input
                autoFocus
                className="pl-input"
                placeholder="Type timezone name or UTC offset..."
                value={modalSearch}
                onChange={e => setModalSearch(e.target.value)}
              />
              <div className="hint">Example: "Eastern", "UTC+05:30", "India"</div>
            </div>
            <div className="ls-modal-list">
              {modalList.length === 0
                ? <div style={{ padding: "32px", textAlign: "center", color: "var(--pl-text-muted)" }}>No timezones found</div>
                : modalList.map(tz => (
                  <div
                    key={tz.value}
                    className={`ls-modal-opt ${value === tz.value ? "sel" : ""}`}
                    onClick={() => { onChange(tz.value); setModalOpen(false); }}
                  >
                    <span>{tz.label}</span>
                    <span style={{ fontSize: 11, color: "var(--pl-text-muted)", fontFamily: "monospace" }}>{tz.value}</span>
                  </div>
                ))
              }
            </div>
            <div className="ls-modal-ftr">
              <button type="button" className="pl-btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
              <button type="button" className="primary-btn-3d clp-save-btn-compact" onClick={() => setModalOpen(false)}>
                <div className="button-outer">
                  <div className="button-inner">
                    <span>Confirm</span>
                  </div>
                </div>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const POPULAR_COUNTRIES = [
  "India", "United States", "United Kingdom", "United Arab Emirates",
  "Australia", "Canada", "Singapore", "Germany", "France", "Saudi Arabia"
];

function CountrySelector({ value, onChange, countries = [], loading = false }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [modalSearch, setModalSearch] = useState("");
  const ref = useRef(null);

  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const getCountryName = (country) => country.country_name || country.name;
  const getDialCode = (country) => country.phone_code || country.dial_code || "";

  const quickList = useMemo(() => {
    if (!search.trim()) {
      const popular = POPULAR_COUNTRIES.map(countryName =>
        countries.find(c => getCountryName(c) === countryName)
      ).filter(Boolean);
      const others = countries.filter(c => !POPULAR_COUNTRIES.includes(getCountryName(c)));
      return [...popular, ...others].slice(0, 10);
    }
    const t = search.toLowerCase();
    return countries.filter(c =>
      getCountryName(c).toLowerCase().includes(t) ||
      getDialCode(c).toLowerCase().includes(t)
    ).slice(0, 10);
  }, [search, countries]);

  const modalList = useMemo(() => {
    if (!modalSearch.trim()) return countries;
    const t = modalSearch.toLowerCase();
    return countries.filter(c =>
      getCountryName(c).toLowerCase().includes(t) ||
      getDialCode(c).toLowerCase().includes(t)
    );
  }, [modalSearch, countries]);

  const pick = (country) => {
    onChange(getCountryName(country));
    setOpen(false);
    setSearch("");
  };

  const getDisplayValue = () => {
    if (!value) return "Select Country";
    const selected = countries.find(c => getCountryName(c) === value);
    if (selected) {
      const dialCode = getDialCode(selected);
      return `${getCountryName(selected)} ${dialCode ? `(${dialCode})` : ""}`;
    }
    return value;
  };

  if (loading) {
    return (
      <div className="status-dropdown-compact-wrap">
        <div className="status-dropdown-trigger" style={{ cursor: "wait", color: "var(--pl-text-muted)" }}>
          Loading countries...
        </div>
      </div>
    );
  }

  return (
    <div className="status-dropdown-compact-wrap" ref={ref}>
      <div
        className={`status-dropdown-trigger ${open ? "open" : ""}`}
        onMouseDown={(e) => { e.preventDefault(); setOpen(o => !o); }}
      >
        <span className="status-dropdown-text">
          {getDisplayValue()}
        </span>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: "var(--pl-text-muted)", flexShrink: 0 }}>
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </div>

      {open && (
        <div className="status-dropdown-menu">
          <div className="status-dropdown-search-box">
            <input
              className="status-dropdown-search-input"
              placeholder="Search country..."
              value={search}
              autoFocus
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <div className="status-dropdown-list">
            {quickList.map(country => {
              const countryName = getCountryName(country);
              const dialCode = getDialCode(country);
              return (
                <div
                  key={country.id || countryName}
                  className={`status-dropdown-option ${value === countryName ? "selected" : ""}`}
                  onMouseDown={() => pick(country)}
                >
                  <span style={{ fontWeight: value === countryName ? 600 : 500 }}>{countryName}</span>
                  {dialCode && (
                    <span style={{ fontSize: "10.5px", color: "var(--pl-text-muted)", marginLeft: "8px" }}>({dialCode})</span>
                  )}
                </div>
              );
            })}
          </div>
          <div
            className="status-dropdown-create-btn"
            onMouseDown={(e) => {
              e.stopPropagation();
              setOpen(false);
              setModalOpen(true);
              setModalSearch("");
            }}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <span>Browse All Countries</span>
          </div>
        </div>
      )}

      {modalOpen && (
        <div className="ls-overlay" onClick={() => setModalOpen(false)}>
          <div className="ls-modal" onClick={e => e.stopPropagation()}>
            <div className="ls-modal-hdr">
              <h3>Select Country</h3>
              <button type="button" className="ls-modal-close" onClick={() => setModalOpen(false)}>✕</button>
            </div>
            <div className="ls-modal-search">
              <label>Search Countries</label>
              <input
                autoFocus
                className="pl-input"
                placeholder="Type country name or dial code..."
                value={modalSearch}
                onChange={e => setModalSearch(e.target.value)}
              />
              <div className="hint">Example: "India", "+91", "United"</div>
            </div>
            <div className="ls-modal-list">
              {modalList.length === 0
                ? <div style={{ padding: "32px", textAlign: "center", color: "var(--pl-text-muted)" }}>No countries found</div>
                : modalList.map(country => {
                  const countryName = getCountryName(country);
                  const dialCode = getDialCode(country);
                  return (
                    <div
                      key={country.id || countryName}
                      className={`ls-modal-opt ${value === countryName ? "sel" : ""}`}
                      onClick={() => { onChange(countryName); setModalOpen(false); }}
                    >
                      <span>{countryName}</span>
                      <span style={{ fontSize: 11, color: "var(--pl-text-muted)", fontFamily: "monospace" }}>{dialCode}</span>
                    </div>
                  );
                })
              }
            </div>
            <div className="ls-modal-ftr">
              <button type="button" className="pl-btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
              <button type="button" className="primary-btn-3d clp-save-btn-compact" onClick={() => setModalOpen(false)}>
                <div className="button-outer">
                  <div className="button-inner">
                    <span>Confirm</span>
                  </div>
                </div>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CreateUserModal({ isOpen, onClose, close, onSubmit, onSuccess, isEditing, initialData }) {
  const navigate = useNavigate();
  const location = useLocation();
  const finalClose = onClose || close;

  const TABS = [
    { id: "User Details", label: "User Details", badge: 1 },
    { id: "Roles & Permissions", label: "Roles & Permissions", badge: 2 },
    { id: "More Information", label: "More Information", badge: 3 },
    { id: "Settings", label: "Settings", badge: 4 },
  ];
  const [activeTab, setActiveTab] = useState("User Details");

  // Country options from API
  const [countryOptions, setCountryOptions] = useState([]);
  const [countriesLoading, setCountriesLoading] = useState(false);

  const [formData, setFormData] = useState(initialData || {
    enabled: true,
    email: "",
    mobile: "",
    language: "English",
    firstName: "",
    lastName: "",
    middleName: "",
    timezone: "UTC+05:30",
    role: "user",
    employee_type: "Full-time",
    designation: "",
    password: "",
    confirmPassword: "",
    country: "",
    region: "",
    location: "",
    sendWelcomeEmail: true,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [roleOptions, setRoleOptions] = useState([
    { value: "user", label: "User" },
    { value: "admin", label: "Admin" },
    { value: "Administrator", label: "Administrator" },
    { value: "manager", label: "Manager" },
  ]);

  useEffect(() => {
    const draftStr = sessionStorage.getItem("createUserDraft");
    if (draftStr) {
      try {
        setFormData((prev) => ({ ...prev, ...JSON.parse(draftStr) }));
      } catch { /* ignore */ }
      sessionStorage.removeItem("createUserDraft");
    }

    const newlyCreatedRole = sessionStorage.getItem("newlyCreatedRole");
    if (newlyCreatedRole) {
      sessionStorage.removeItem("newlyCreatedRole");
      setRoleOptions((prev) => {
        const exists = prev.some((r) => r.value.toLowerCase() === newlyCreatedRole.toLowerCase() || r.label.toLowerCase() === newlyCreatedRole.toLowerCase());
        return exists ? prev : [...prev, { value: newlyCreatedRole, label: newlyCreatedRole }];
      });
      setFormData((prev) => ({ ...prev, role: newlyCreatedRole }));
    }

    const fetchRoles = async () => {
      try {
        const token = localStorage.getItem("token") || localStorage.getItem("access_token");
        const res = await fetch(`${API_BASE_URL}/roles/`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (!res.ok) return;
        const roleNames = await res.json();
        if (!Array.isArray(roleNames)) return;
        setRoleOptions((prev) => {
          const existing = new Set(prev.flatMap((r) => [r.value.toLowerCase(), r.label.toLowerCase()]));
          const merged = [...prev];
          roleNames.forEach((name) => {
            const clean = String(name || "").trim();
            if (!clean) return;
            if (!existing.has(clean.toLowerCase())) {
              existing.add(clean.toLowerCase());
              merged.push({ value: clean, label: clean });
            }
          });
          return merged;
        });
      } catch (err) {
        console.error("Failed to fetch roles:", err);
      }
    };
    fetchRoles();
  }, []);

  // Fetch countries from API
  const fetchCountries = async () => {
    setCountriesLoading(true);
    try {
      const token = localStorage.getItem("token") || localStorage.getItem("access_token");
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      const response = await fetch(`${API_BASE_URL}/countries`, { headers });

      if (response.ok) {
        const data = await response.json();
        const countries = Array.isArray(data) ? data : (data.countries || []);
        setCountryOptions(countries);
      } else {
        const fallbackCountries = [
          { id: 1, country_name: "India", phone_code: "+91" },
          { id: 2, country_name: "United States", phone_code: "+1" },
          { id: 3, country_name: "United Arab Emirates", phone_code: "+971" },
          { id: 4, country_name: "United Kingdom", phone_code: "+44" },
          { id: 5, country_name: "Australia", phone_code: "+61" },
          { id: 6, country_name: "Canada", phone_code: "+1" },
          { id: 7, country_name: "Singapore", phone_code: "+65" },
          { id: 8, country_name: "Germany", phone_code: "+49" },
          { id: 9, country_name: "France", phone_code: "+33" },
          { id: 10, country_name: "Italy", phone_code: "+39" },
          { id: 11, country_name: "Saudi Arabia", phone_code: "+966" },
          { id: 12, country_name: "Qatar", phone_code: "+974" },
          { id: 13, country_name: "Oman", phone_code: "+968" },
          { id: 14, country_name: "Kuwait", phone_code: "+965" },
          { id: 15, country_name: "Bahrain", phone_code: "+973" },
          { id: 16, country_name: "Sri Lanka", phone_code: "+94" },
          { id: 17, country_name: "Pakistan", phone_code: "+92" },
          { id: 18, country_name: "Bangladesh", phone_code: "+880" },
          { id: 19, country_name: "Nepal", phone_code: "+977" },
          { id: 20, country_name: "Maldives", phone_code: "+960" }
        ];
        setCountryOptions(fallbackCountries);
      }
    } catch (err) {
      console.error("Error fetching countries:", err);
      setCountryOptions([
        { id: 1, country_name: "India", phone_code: "+91" },
        { id: 2, country_name: "United States", phone_code: "+1" },
        { id: 3, country_name: "United Arab Emirates", phone_code: "+971" },
        { id: 4, country_name: "United Kingdom", phone_code: "+44" }
      ]);
    } finally {
      setCountriesLoading(false);
    }
  };

  useEffect(() => {
    fetchCountries();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
    if (fieldErrors[name]) setFieldErrors(prev => ({ ...prev, [name]: "" }));
  };

  const handleCountryChange = (countryName) => {
    const selectedCountryObj = countryOptions.find(c => (c.country_name || c.name) === countryName);

    setFormData(prev => {
      let updatedMobile = prev.mobile || "";
      if (selectedCountryObj) {
        const newDialCode = selectedCountryObj.phone_code || selectedCountryObj.dial_code || "";
        const oldCountryObj = countryOptions.find(c => (c.country_name || c.name) === prev.country);
        if (oldCountryObj) {
          const oldDialCode = oldCountryObj.phone_code || oldCountryObj.dial_code || "";
          if (updatedMobile.startsWith(oldDialCode)) {
            updatedMobile = newDialCode + updatedMobile.slice(oldDialCode.length);
          } else if (!updatedMobile || updatedMobile.trim() === "" || updatedMobile === oldDialCode) {
            updatedMobile = newDialCode;
          } else if (!updatedMobile.startsWith("+")) {
            updatedMobile = newDialCode + " " + updatedMobile;
          }
        } else {
          if (!updatedMobile || updatedMobile.trim() === "") {
            updatedMobile = newDialCode;
          } else if (!updatedMobile.startsWith("+")) {
            updatedMobile = newDialCode + " " + updatedMobile;
          }
        }
      }

      return {
        ...prev,
        country: countryName,
        mobile: updatedMobile
      };
    });
  };

  const validate = () => {
    const errs = {};
    const messages = [];

    if (!formData.email?.trim()) {
      errs.email = "Email is required";
      messages.push("Email is required");
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errs.email = "Enter a valid email";
      messages.push("Enter a valid email");
    }

    if (!formData.firstName?.trim()) {
      errs.firstName = "First name is required";
      messages.push("First name is required");
    }

    if (!formData.lastName?.trim()) {
      errs.lastName = "Last name is required";
      messages.push("Last name is required");
    }

    if (!formData.mobile?.trim()) {
      errs.mobile = "Mobile number is required";
      messages.push("Mobile number is required");
    }

    if (!formData.employee_type) {
      errs.employee_type = "Employee type is required";
      messages.push("Employee type is required");
    }

    if (!isEditing) {
      if (!formData.password?.trim()) {
        errs.password = "Password is required";
        messages.push("Password is required");
      } else if (formData.password.length < 6) {
        errs.password = "Minimum 6 characters for password";
        messages.push("Minimum 6 characters for password");
      }
      if (formData.password !== formData.confirmPassword) {
        errs.confirmPassword = "Passwords do not match";
        messages.push("Passwords do not match");
      }
    }

    setFieldErrors(errs);

    if (messages.length > 0) {
      alert("Please fill all required fields:\n• " + messages.join("\n• "));
      return false;
    }

    return true;
  };

  const handleGoBack = () => {
    if (location.state?.returnUrl) {
      navigate(location.state.returnUrl, { replace: true });
    } else if (finalClose) {
      finalClose();
    } else if (window.history.length > 1) {
      window.history.back();
    } else {
      navigate("/users");
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError("");
    if (!validate()) { setLoading(false); return; }

    const token = localStorage.getItem("token") || localStorage.getItem("access_token");

    if (!token) {
      const msg = "Login session has expired. Please log in again.";
      setError(msg);
      alert(msg);
      setLoading(false);
      setTimeout(() => {
        window.location.href = "/login";
      }, 1500);
      return;
    }

    try {
      const payload = {
        email: formData.email,
        password: formData.password,
        firstName: formData.firstName,
        lastName: formData.lastName || null,
        middleName: formData.middleName || null,
        mobile: formData.mobile,
        language: formData.language || "English",
        timezone: formData.timezone || "UTC+05:30",
        role: formData.role || "user",
        designation: formData.designation || null,
        employee_type: formData.employee_type,
        country: formData.country || null,
        region: formData.region || null,
        location: formData.location || null,
      };

      Object.keys(payload).forEach(k => {
        if (payload[k] === null || payload[k] === "") delete payload[k];
      });

      const url = isEditing && initialData?.id
        ? `${API_BASE_URL}/users/${initialData.id}`
        : `${API_BASE_URL}/create-user`;

      const res = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errorData = await res.json();
        const errorMsg = errorData.detail || "Failed to save user";
        throw new Error(errorMsg);
      }

      const result = await res.json();
      if (onSubmit) onSubmit(result);
      if (onSuccess) onSuccess(result);

      if (location.state?.returnUrl) {
        navigate(location.state.returnUrl, { state: { newUser: result.id || result.email }, replace: true });
      } else if (finalClose) {
        finalClose();
      } else if (window.history.length > 1) {
        window.history.back();
      } else {
        navigate("/users");
      }
    } catch (err) {
      console.error("Error:", err);
      const errorMsg = err.message || "Failed to save user";
      setError(errorMsg);
      alert(`Error: ${errorMsg}`);
    } finally {
      setLoading(false);
    }
  };

  const isRoutePage = location.pathname === "/users/create" || location.pathname.startsWith("/users/create");
  const shellClass = isRoutePage ? "pl-form-shell" : "pl-form-shell as-modal";

  if (!isOpen && !isRoutePage) return null;

  return (
    <>
      <style>{css}</style>
      <div className={shellClass}>
        {/* Header (Matching BOM Create Page Standards) */}
        <div className="clp-header pl-header">
          <div className="clp-header-left pl-header-left">
            <button
              type="button"
              className="uiverse-back-btn"
              onClick={handleGoBack}
              title="Go Back"
            >
              <div className="green-box">
                <svg className="back-arrow-icon" viewBox="0 0 1024 1024">
                  <path d="M872 474H286.9l255.1-255c16.6-16.6 16.6-43.7 0-60.3-16.6-16.6-43.7-16.6-60.3 0L123.3 481.1c-8.3 8.3-12.5 19.2-12.5 30.1s4.2 21.8 12.5 30.1l358.4 358.4c16.6 16.6 43.7 16.6 60.3 0 16.6-16.6 16.6-43.7 0-60.3L286.9 550H872c23.2 0 42-18.8 42-42s-18.8-34-42-34z" />
                </svg>
              </div>
              <span className="btn-label">Go Back</span>
            </button>

            <div className="clp-title-row pl-title-row">
              <h1 className="clp-title pl-title">
                {isEditing ? "Edit User" : "New User"}
              </h1>

              <div className="clp-status-pill pl-status-pill">
                <div
                  className="clp-status-dot pl-status-dot"
                  style={{
                    background: isEditing ? "#10b981" : "#f59e0b",
                  }}
                />
                {isEditing ? "Active" : "Not Saved"}
              </div>
            </div>
          </div>

          <div className="clp-header-actions pl-header-actions">
            <button type="button" className="pl-btn-secondary">Create User Email</button>
            <button type="button" className="pl-btn-secondary">Impersonate</button>

            <button
              type="button"
              className="primary-btn-3d clp-save-btn-compact"
              onClick={handleSubmit}
              disabled={loading}
              title={isEditing ? "Update User" : "Save User"}
            >
              <div className="button-outer">
                <div className="button-inner">
                  <span>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 11, height: 11 }} strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    {loading ? (isEditing ? "Updating..." : "Saving...") : (isEditing ? "Update" : "Save")}
                  </span>
                </div>
              </div>
            </button>
          </div>
        </div>

        {/* Form Body */}
        <div className="pl-body">
          {/* Error Banner */}
          {error && (
            <div className="pl-banner-error">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ flexShrink: 0 }}>
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <span>{error}</span>
            </div>
          )}

          {/* Stepper Tabs Bar (Matching BOM Create Page) */}
          <div className="clp-stepper-bar">
            {TABS.map((tab) => (
              <div
                key={tab.id}
                className={`clp-step-item ${activeTab === tab.id ? "active" : ""}`}
                onClick={() => setActiveTab(tab.id)}
                role="tab"
                aria-selected={activeTab === tab.id}
              >
                <div className="clp-step-badge">{tab.badge}</div>
                <div className="clp-step-info">
                  <span className="clp-step-title">{tab.label}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Form Container */}
          <div className="pl-form-container">
            {activeTab === "User Details" ? (
              <>
                <div className="clp-section-card">
                  <div className="clp-section-header">
                    <span className="clp-section-number-badge">01</span>
                    <h3 className="clp-section-title">Basic Information</h3>
                  </div>
                  <div className="clp-section-body">
                    {/* Enabled Status Row */}
                    <div className="pl-checkbox-group" style={{ marginBottom: "20px", paddingBottom: "14px", borderBottom: "1px solid var(--pl-card-border)" }}>
                      <ToggleSwitch
                        id="fu-enabled"
                        name="enabled"
                        checked={formData.enabled}
                        onChange={handleChange}
                        label="Enabled"
                        labelClassName="pl-checkbox-label"
                      />
                    </div>

                    {/* Section 1: Basic Information */}
                    <div className="pl-grid-2">
                  {/* Left Column */}
                  <div className="pl-col">
                    <div className="pl-field-group">
                      <label className="pl-field-label">
                        Email Address <span className="req">*</span>
                      </label>
                      <input
                        className={`pl-input ${fieldErrors.email ? "err" : ""}`}
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="user@company.com"
                      />
                      {fieldErrors.email && <div className="pl-err-msg">{fieldErrors.email}</div>}
                    </div>

                    <div className="pl-field-group">
                      <label className="pl-field-label">
                        First Name <span className="req">*</span>
                      </label>
                      <input
                        className={`pl-input ${fieldErrors.firstName ? "err" : ""}`}
                        type="text"
                        name="firstName"
                        value={formData.firstName}
                        onChange={handleChange}
                        placeholder="John"
                      />
                      {fieldErrors.firstName && <div className="pl-err-msg">{fieldErrors.firstName}</div>}
                    </div>

                    <div className="pl-field-group">
                      <label className="pl-field-label">Middle Name</label>
                      <input
                        className="pl-input"
                        type="text"
                        name="middleName"
                        value={formData.middleName || ""}
                        onChange={handleChange}
                        placeholder="Optional"
                      />
                    </div>

                    <div className="pl-field-group">
                      <label className="pl-field-label">
                        Last Name <span className="req">*</span>
                      </label>
                      <input
                        className={`pl-input ${fieldErrors.lastName ? "err" : ""}`}
                        type="text"
                        name="lastName"
                        value={formData.lastName || ""}
                        onChange={handleChange}
                        placeholder="Doe"
                      />
                      {fieldErrors.lastName && <div className="pl-err-msg">{fieldErrors.lastName}</div>}
                    </div>
                  </div>

                  {/* Right Column */}
                  <div className="pl-col">
                    <div className="pl-field-group">
                      <label className="pl-field-label">
                        Mobile Number <span className="req">*</span>
                      </label>
                      <input
                        className={`pl-input ${fieldErrors.mobile ? "err" : ""}`}
                        type="text"
                        name="mobile"
                        value={formData.mobile}
                        onChange={handleChange}
                        placeholder="+91 XXXXX XXXXX"
                      />
                      {fieldErrors.mobile && <div className="pl-err-msg">{fieldErrors.mobile}</div>}
                    </div>

                    <div className="pl-field-group">
                      <label className="pl-field-label">Language</label>
                      <LanguageSelector
                        value={formData.language}
                        onChange={val => setFormData(p => ({ ...p, language: val }))}
                      />
                    </div>

                    <div className="pl-field-group">
                      <label className="pl-field-label">Time Zone</label>
                      <TimezoneSelector
                        value={formData.timezone}
                        onChange={val => setFormData(p => ({ ...p, timezone: val }))}
                      />
                    </div>
                  </div>
                </div>
                </div>
                </div>

                {/* Section 2: Role & Employment */}
                <div className="clp-section-card">
                  <div className="clp-section-header">
                    <span className="clp-section-number-badge">02</span>
                    <h3 className="clp-section-title">Role & Employment</h3>
                  </div>
                  <div className="clp-section-body">
                <div className="pl-grid-2">
                  {/* Left Column */}
                  <div className="pl-col">
                    <div className="pl-field-group">
                      <label className="pl-field-label">Role</label>
                      <select
                        className="pl-select"
                        name="role"
                        value={formData.role}
                        onChange={(e) => {
                          if (e.target.value === "__CREATE_NEW__") {
                            sessionStorage.setItem("createUserDraft", JSON.stringify(formData));
                            navigate("/roles/new", { state: { returnTo: location.pathname } });
                            return;
                          }
                          handleChange(e);
                        }}
                      >
                        {roleOptions.map((r) => (
                          <option key={r.value} value={r.value}>
                            {r.label}
                          </option>
                        ))}
                        <option value="__CREATE_NEW__">+ Create New Role</option>
                      </select>
                    </div>

                    <div className="pl-field-group">
                      <label className="pl-field-label">
                        Employee Type <span className="req">*</span>
                      </label>
                      <select
                        className={`pl-select ${fieldErrors.employee_type ? "err" : ""}`}
                        name="employee_type"
                        value={formData.employee_type}
                        onChange={handleChange}
                      >
                        <option value="Full-time">Full-time</option>
                        <option value="Part-time">Part-time</option>
                        <option value="Contract">Contract</option>
                        <option value="Intern">Intern</option>
                        <option value="Freelancer">Freelancer</option>
                      </select>
                      {fieldErrors.employee_type && <div className="pl-err-msg">{fieldErrors.employee_type}</div>}
                    </div>

                    <div className="pl-field-group">
                      <label className="pl-field-label">Designation</label>
                      <input
                        className="pl-input"
                        type="text"
                        name="designation"
                        value={formData.designation || ""}
                        onChange={handleChange}
                        placeholder="e.g., Sales Manager, Software Engineer"
                      />
                    </div>
                  </div>

                  {/* Right Column */}
                  <div className="pl-col">
                    <div className="pl-field-group">
                      <label className="pl-field-label">Region</label>
                      <input
                        className="pl-input"
                        type="text"
                        name="region"
                        value={formData.region || ""}
                        onChange={handleChange}
                        placeholder="e.g., North America, APAC"
                      />
                    </div>

                    <div className="pl-field-group">
                      <label className="pl-field-label">Country</label>
                      <CountrySelector
                        value={formData.country}
                        onChange={handleCountryChange}
                        countries={countryOptions}
                        loading={countriesLoading}
                      />
                    </div>

                    <div className="pl-field-group">
                      <label className="pl-field-label">Location</label>
                      <input
                        className="pl-input"
                        type="text"
                        name="location"
                        value={formData.location || ""}
                        onChange={handleChange}
                        placeholder="e.g., Dubai, Kerala"
                      />
                    </div>
                  </div>
                </div>
                  </div>
                </div>

                {/* Section 3: Security & Notifications */}
                {!isEditing ? (
                  <div className="clp-section-card">
                    <div className="clp-section-header">
                      <span className="clp-section-number-badge">03</span>
                      <h3 className="clp-section-title">Security & Notifications</h3>
                    </div>
                    <div className="clp-section-body">
                    <div className="pl-grid-2">
                      <div className="pl-col">
                        <div className="pl-field-group">
                          <label className="pl-field-label">
                            Password <span className="req">*</span>
                          </label>
                          <div style={{ position: "relative", width: "100%" }}>
                            <input
                              className={`pl-input ${fieldErrors.password ? "err" : ""}`}
                              type={showPassword ? "text" : "password"}
                              name="password"
                              value={formData.password}
                              onChange={handleChange}
                              placeholder="Minimum 6 characters"
                              style={{ paddingRight: "36px" }}
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword(!showPassword)}
                              style={{
                                position: "absolute",
                                right: "8px",
                                top: "50%",
                                transform: "translateY(-50%)",
                                background: "none",
                                border: "none",
                                cursor: "pointer",
                                color: "var(--pl-text-muted)",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                padding: "4px"
                              }}
                            >
                              {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                            </button>
                          </div>
                          {fieldErrors.password && <div className="pl-err-msg">{fieldErrors.password}</div>}
                        </div>

                        <div className="pl-field-group">
                          <label className="pl-field-label">
                            Confirm Password <span className="req">*</span>
                          </label>
                          <div style={{ position: "relative", width: "100%" }}>
                            <input
                              className={`pl-input ${fieldErrors.confirmPassword ? "err" : ""}`}
                              type={showConfirmPassword ? "text" : "password"}
                              name="confirmPassword"
                              value={formData.confirmPassword}
                              onChange={handleChange}
                              placeholder="Re-enter password"
                              style={{ paddingRight: "36px" }}
                            />
                            <button
                              type="button"
                              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                              style={{
                                position: "absolute",
                                right: "8px",
                                top: "50%",
                                transform: "translateY(-50%)",
                                background: "none",
                                border: "none",
                                cursor: "pointer",
                                color: "var(--pl-text-muted)",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                padding: "4px"
                              }}
                            >
                              {showConfirmPassword ? <EyeOffIcon /> : <EyeIcon />}
                            </button>
                          </div>
                          {fieldErrors.confirmPassword && <div className="pl-err-msg">{fieldErrors.confirmPassword}</div>}
                        </div>
                      </div>

                      <div className="pl-col">
                        <div className="pl-checkbox-group" style={{ marginTop: "18px" }}>
                          <ToggleSwitch
                            id="fu-swe"
                            name="sendWelcomeEmail"
                            checked={formData.sendWelcomeEmail}
                            onChange={handleChange}
                            label="Send Welcome Email"
                            labelClassName="pl-checkbox-label"
                          />
                          <span className="pl-field-help">Notify the user about their account credentials</span>
                        </div>
                      </div>
                    </div>
                    </div>
                  </div>
                ) : (
                  <div className="clp-section-card">
                    <div className="clp-section-header">
                      <span className="clp-section-number-badge">03</span>
                      <h3 className="clp-section-title">Notifications</h3>
                    </div>
                    <div className="clp-section-body">
                    <div className="pl-grid-2">
                      <div className="pl-col">
                        <div className="pl-checkbox-group">
                          <ToggleSwitch
                            id="fu-swe-edit"
                            name="sendWelcomeEmail"
                            checked={formData.sendWelcomeEmail}
                            onChange={handleChange}
                            label="Send Welcome Email"
                            labelClassName="pl-checkbox-label"
                          />
                          <span className="pl-field-help">Notify the user about account updates</span>
                        </div>
                      </div>
                    </div>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="clp-section-card" style={{
                padding: "60px 16px",
                textAlign: "center",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: "10px",
                borderRadius: "10px"
              }}>
                <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="var(--pl-text-muted)" strokeWidth="1.5">
                  <rect x="4" y="3" width="16" height="18" rx="3" />
                  <line x1="8" y1="8" x2="16" y2="8" />
                  <line x1="8" y1="12" x2="16" y2="12" />
                  <line x1="8" y1="16" x2="12" y2="16" />
                </svg>
                <div style={{ fontSize: "14px", fontWeight: 600, color: "var(--pl-card-title-color)", fontFamily: "'DM Sans', sans-serif" }}>
                  {activeTab}
                </div>
                <span style={{ fontSize: "12px", color: "var(--pl-text-muted)" }}>
                  This section is coming soon.
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
