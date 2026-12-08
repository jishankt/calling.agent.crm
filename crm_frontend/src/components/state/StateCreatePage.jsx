import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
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

  .pl-form-shell.as-modal {
    position: fixed;
    top: 64px;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 99999;
    width: 100%;
    min-height: calc(100vh - 64px);
    max-height: calc(100vh - 64px);
    border-radius: 0;
    border: none;
    transform: none;
    overflow-y: auto;
  }

  .pl-form-shell .clp-section-header {
    justify-content: flex-start !important;
    gap: 10px !important;
  }

  /* ================================================================
     THEME TOKENS: DARK THEME (APPLIED WHEN [data-theme="dark"])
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

  /* Header (Matching BOM Create Page) */
  .clp-header, .pl-header {
    height: 48px;
    min-height: 48px;
    background: #ffffff;
    border-bottom: 1px solid #e2e8f0;
    padding: 0 24px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
    z-index: 40;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.02);
    width: 100%;
    box-sizing: border-box;
  }
  html[data-theme="dark"] .clp-header,
  [data-theme="dark"] .clp-header,
  html[data-theme="dark"] .pl-header,
  [data-theme="dark"] .pl-header {
    background: #0D141D;
    border-color: #263445;
  }

  .clp-header-left, .pl-header-left {
    display: flex;
    align-items: center;
    gap: 16px;
    min-width: 0;
    flex: 1 1 auto;
  }

  /* Back Button (Matching BOM Create Page) */
  .uiverse-back-btn {
    position: relative;
    height: 30px;
    width: 96px;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 7px;
    display: inline-flex;
    align-items: center;
    justify-content: flex-end;
    padding-right: 11px;
    cursor: pointer;
    outline: none;
    overflow: hidden;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
    transition: border-color 0.3s ease, box-shadow 0.3s ease;
    flex-shrink: 0;
    box-sizing: border-box;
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
    color: #1e293b;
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
  .clp-status-dot {
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: #f59e0b;
    flex-shrink: 0;
  }
  html[data-theme="dark"] .clp-status-pill,
  [data-theme="dark"] .clp-status-pill,
  html[data-theme="dark"] .pl-status-pill,
  [data-theme="dark"] .pl-status-pill {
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
  [data-theme="light"] .clp-save-btn-compact,
  :root:not([data-theme="dark"]) .clp-save-btn-compact {
    background-color: rgba(37, 99, 235, 0.15) !important;
    box-shadow: -0.06em -0.06em 0.06em -0.03em rgba(37, 99, 235, 0.18), 0.025em 0.025em 0.04em 0 rgba(15, 23, 42, 0.1) !important;
  }
  html[data-theme="light"] .clp-save-btn-compact .button-outer,
  [data-theme="light"] .clp-save-btn-compact .button-outer,
  :root:not([data-theme="dark"]) .clp-save-btn-compact .button-outer {
    box-shadow: 0 0.025em 0.025em -0.01em rgba(30, 58, 138, 0.28), 0 0.01em 0.01em -0.01em rgba(30, 58, 138, 0.18), 0.05em 0.1em 0.06em -0.01em rgba(37, 99, 235, 0.12) !important;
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
    box-shadow: 0 1px 3px rgba(37, 99, 235, 0.18), inset 0 1px 1px rgba(255, 255, 255, 0.4), inset 0 -1px 1px rgba(15, 23, 42, 0.12) !important;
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

  /* Stepper / Tab Bar (Matching BOM Create Page) */
  .clp-stepper-bar {
    width: 100%;
    background: transparent;
    padding: 4px 0 16px 0 !important;
    border-bottom: none;
    display: flex;
    align-items: center;
    justify-content: flex-start;
    gap: 10px;
    position: relative;
    box-sizing: border-box;
    overflow: visible !important;
    flex-shrink: 0;
  }
  .clp-step-item {
    min-width: 200px;
    height: 38px !important;
    min-height: 38px !important;
    max-height: 38px !important;
    display: inline-flex;
    align-items: center;
    justify-content: flex-start;
    gap: 9px;
    padding: 0 14px;
    border-radius: 9px;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    cursor: default;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
    box-sizing: border-box !important;
    transition: all 0.15s ease;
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
    flex-shrink: 0;
  }
  .clp-step-item.active .clp-step-badge {
    background: #2563eb !important;
    color: #ffffff !important;
  }
  .clp-step-info {
    min-width: 0;
    overflow: hidden;
    display: flex !important;
    flex-direction: column;
  }
  .clp-step-title {
    display: inline-block !important;
    font-size: 13px;
    font-weight: 600;
    color: #0f172a;
    font-family: 'DM Sans', sans-serif;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .clp-step-item.active .clp-step-title {
    color: #1d4ed8 !important;
    font-weight: 700;
  }

  html[data-theme="dark"] .clp-step-item,
  [data-theme="dark"] .clp-step-item {
    background: #111726;
    border-color: #1e293b;
    box-shadow: 0 1px 3px rgba(0,0,0,0.2);
  }
  html[data-theme="dark"] .clp-step-item.active,
  [data-theme="dark"] .clp-step-item.active {
    background: rgba(0, 168, 120, 0.15) !important;
    border: 1px solid #00A878 !important;
    box-shadow: 0 2px 8px rgba(0, 168, 120, 0.25) !important;
  }
  html[data-theme="dark"] .clp-step-badge,
  [data-theme="dark"] .clp-step-badge {
    background: #1e293b;
    color: #94a3b8;
  }
  html[data-theme="dark"] .clp-step-item.active .clp-step-badge,
  [data-theme="dark"] .clp-step-item.active .clp-step-badge {
    background: #00A878 !important;
    color: #ffffff !important;
  }
  html[data-theme="dark"] .clp-step-title,
  [data-theme="dark"] .clp-step-title {
    color: #f1f5f9;
  }
  html[data-theme="dark"] .clp-step-item.active .clp-step-title,
  [data-theme="dark"] .clp-step-item.active .clp-step-title {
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
    background: var(--pl-card-bg);
    border: 1px solid var(--pl-card-border);
    border-radius: 12px;
    padding: 0;
    box-shadow: var(--pl-card-shadow);
    box-sizing: border-box;
    width: 100%;
    max-width: 100%;
    overflow: visible;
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
    font-size: 13.5px;
    font-weight: 700;
    color: var(--pl-card-title-color);
    margin-bottom: 18px;
    font-family: 'DM Sans', sans-serif;
  }

  .pl-grid-2 {
    display: grid;
    grid-template-columns: 1fr 1fr;
    column-gap: 36px;
    row-gap: 20px;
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
    line-height: 1.35;
    margin-top: 2px;
  }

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
  }
  .pl-input:focus, .pl-select:focus {
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15);
  }
  .pl-input:disabled, .pl-input[readonly] {
    background: #f8fafc;
    color: #475569;
    cursor: not-allowed;
    border-color: #e2e8f0;
  }
  html[data-theme="dark"] .pl-input:disabled,
  html[data-theme="dark"] .pl-input[readonly],
  [data-theme="dark"] .pl-input:disabled,
  [data-theme="dark"] .pl-input[readonly] {
    background: #0b0e17;
    color: #94a3b8;
    border-color: #1e293b;
  }

  /* Error Banner */
  .pl-banner-error {
    background: #fee2e2;
    border: 1px solid #fca5a5;
    color: #b91c1c;
    padding: 10px 14px;
    border-radius: 8px;
    font-size: 12.5px;
    display: flex;
    align-items: center;
    gap: 8px;
  }
  html[data-theme="dark"] .pl-banner-error,
  [data-theme="dark"] .pl-banner-error {
    background: rgba(239, 68, 68, 0.15);
    border-color: rgba(239, 68, 68, 0.3);
    color: #f87171;
  }

  /* Searchable Dropdown (Matching BOM Create Page) */
  .status-dropdown-menu {
    position: absolute;
    top: calc(100% + 4px);
    left: 0;
    width: 100%;
    z-index: 99999;
    background: var(--pl-card-bg);
    border: 1px solid var(--pl-card-border);
    border-radius: 8px;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
    overflow: hidden;
  }
  html[data-theme="dark"] .status-dropdown-menu,
  [data-theme="dark"] .status-dropdown-menu {
    background: #111726;
    border-color: #1e293b;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.5);
  }
  .status-dropdown-list {
    overflow-y: auto;
    max-height: 240px;
    display: block;
  }
  .status-dropdown-list::-webkit-scrollbar { width: 5px; }
  .status-dropdown-list::-webkit-scrollbar-thumb {
    background: var(--pl-scrollbar-thumb);
    border-radius: 4px;
  }
  .status-dropdown-option {
    padding: 8px 12px;
    font-size: 13px;
    line-height: 1.4;
    min-height: 34px;
    cursor: pointer;
    color: var(--pl-text);
    transition: background 0.15s, color 0.15s;
    background: transparent;
    white-space: nowrap;
    text-align: left;
    overflow: hidden;
    text-overflow: ellipsis;
    display: flex;
    align-items: center;
    box-sizing: border-box;
    border-bottom: 1px solid var(--pl-card-border);
  }
  .status-dropdown-option:last-child {
    border-bottom: none;
  }
  .status-dropdown-option:hover {
    background: rgba(37, 99, 235, 0.08);
    color: #2563eb;
  }
  .status-dropdown-option.selected {
    background: #eff6ff;
    color: #2563eb;
    font-weight: 600;
  }
  html[data-theme="dark"] .status-dropdown-option {
    border-bottom-color: #1e293b;
  }
  html[data-theme="dark"] .status-dropdown-option:hover {
    background: rgba(59, 130, 246, 0.15);
    color: #60a5fa;
  }
  html[data-theme="dark"] .status-dropdown-option.selected,
  [data-theme="dark"] .status-dropdown-option.selected {
    background: rgba(59, 130, 246, 0.2);
    color: #60a5fa;
  }

  /* Responsive Rules (Matching BOM Create Page) */
  @media (max-width: 1024px) {
    .clp-header, .pl-header { padding: 0 16px; }
    .pl-body { padding: 16px 16px 36px; }
    .pl-form-container { padding: 20px 22px; }
    .pl-grid-2 { column-gap: 24px; }
  }

  @media (max-width: 768px) {
    .pl-form-shell.as-modal {
      top: 0;
      width: 100%;
      min-height: 100vh;
      max-height: 100vh;
      z-index: 99999;
    }
    .clp-header, .pl-header {
      height: 48px !important;
      min-height: 48px !important;
      padding: 0 14px !important;
      display: flex !important;
      flex-direction: row !important;
      align-items: center !important;
      justify-content: space-between !important;
      flex-wrap: nowrap !important;
      gap: 8px !important;
    }
    .clp-header-left, .pl-header-left {
      flex: 1 1 auto !important;
      min-width: 0 !important;
      width: auto !important;
      display: flex !important;
      align-items: center !important;
      flex-wrap: nowrap !important;
      gap: 8px !important;
      overflow: hidden !important;
    }
    .clp-title-row, .pl-title-row {
      flex-wrap: nowrap !important;
      min-width: 0 !important;
      display: flex !important;
      align-items: center !important;
      gap: 8px !important;
      overflow: hidden !important;
    }
    .clp-header-actions, .pl-header-actions {
      flex: 0 0 auto !important;
      width: auto !important;
      margin-left: auto !important;
      display: flex !important;
      align-items: center !important;
      justify-content: flex-end !important;
      gap: 6px !important;
    }
    .clp-title, .pl-title {
      font-size: 13px !important;
      white-space: nowrap !important;
      overflow: hidden !important;
      text-overflow: ellipsis !important;
      min-width: 0 !important;
      flex-shrink: 1 !important;
    }
    .clp-status-pill, .pl-status-pill {
      flex-shrink: 0 !important;
    }
    .uiverse-back-btn {
      flex-shrink: 0 !important;
    }
    .pl-grid-2 {
      grid-template-columns: 1fr !important;
      column-gap: 0 !important;
      row-gap: 14px;
    }
    .pl-body {
      padding: 12px 10px 32px !important;
      gap: 12px;
    }
    .pl-form-container {
      padding: 16px 12px !important;
      border-radius: 10px;
    }
  }

  @media (max-width: 480px) {
    .clp-header, .pl-header {
      padding: 0 10px !important;
      height: 44px !important;
      min-height: 44px !important;
      gap: 6px !important;
      flex-wrap: nowrap !important;
    }
    .uiverse-back-btn {
      width: 74px !important;
      height: 26px !important;
      padding-right: 6px !important;
    }
    .uiverse-back-btn .btn-label {
      font-size: 10px !important;
      padding-left: 14px !important;
    }
    .uiverse-back-btn .green-box,
    .uiverse-back-btn .back-arrow-box {
      width: 19px !important;
      height: 19px !important;
      padding-left: 4px !important;
    }
    .clp-title, .pl-title {
      font-size: 12px !important;
      max-width: 120px !important;
    }
    .clp-status-pill, .pl-status-pill {
      padding: 1.5px 5px !important;
      font-size: 8.5px !important;
    }
    .clp-header-actions, .pl-header-actions {
      flex: 0 0 auto !important;
      width: auto !important;
      margin-left: auto !important;
    }
  }
`;

// -- Searchable Country Dropdown Component matching BOM StatusStyleDropdown --
function StatusStyleDropdown({
  label,
  value,
  options = [],
  placeholder = "Select or search country...",
  onChange,
  required = false,
  helpText,
  loading = false,
}) {
  const [open, setOpen] = useState(false);
  const [inputValue, setInputValue] = useState(value || "");
  const [isEditingText, setIsEditingText] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    setInputValue(value || "");
    setIsEditingText(false);
  }, [value]);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
        setIsEditingText(false);
        setInputValue(value || "");
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [value]);

  const filteredOptions = (options || []).filter((opt) => {
    if (!isEditingText && inputValue === value) return true;
    const q = (inputValue || "").trim().toLowerCase();
    if (!q) return true;
    const labelStr = typeof opt === "string" ? opt : (opt.label || opt.value || "");
    return labelStr.toLowerCase().includes(q);
  });

  return (
    <div
      className="pl-field-group"
      ref={ref}
      style={{ position: "relative", width: "100%", zIndex: open ? 9999 : 1 }}
    >
      {label && (
        <label className="pl-field-label">
          {label} {required && <span className="req">*</span>}
        </label>
      )}

      <div style={{ position: "relative", width: "100%" }}>
        <input
          type="text"
          className="pl-input"
          value={inputValue}
          placeholder={loading ? "Loading countries..." : placeholder}
          disabled={loading}
          onChange={(e) => {
            const val = e.target.value;
            setInputValue(val);
            setIsEditingText(true);
            if (!open) setOpen(true);
          }}
          onFocus={(e) => {
            if (!loading) {
              setOpen(true);
              setIsEditingText(false);
              e.target.select();
            }
          }}
          onClick={() => {
            if (!loading && !open) {
              setOpen(true);
            }
          }}
          style={{
            paddingRight: inputValue ? "28px" : "10px",
          }}
        />
        {Boolean(inputValue) && (
          <span
            onClick={(e) => {
              e.stopPropagation();
              setInputValue("");
              setIsEditingText(true);
              onChange("");
              if (!open) setOpen(true);
            }}
            style={{
              position: "absolute",
              right: "8px",
              top: "50%",
              transform: "translateY(-50%)",
              cursor: "pointer",
              color: "var(--pl-text-muted)",
              fontSize: "16px",
              lineHeight: 1,
              zIndex: 2,
              padding: "2px",
            }}
            title="Clear"
          >
            ×
          </span>
        )}
      </div>

      {open && !loading && (
        <div className="status-dropdown-menu">
          <div className="status-dropdown-list">
            {filteredOptions.length === 0 ? (
              <div
                style={{
                  padding: "12px 14px",
                  fontSize: "12px",
                  color: "var(--pl-text-muted)",
                  textAlign: "center",
                }}
              >
                No matching countries found
              </div>
            ) : (
              filteredOptions.map((opt, i) => {
                const optVal = typeof opt === "string" ? opt : opt.value;
                const optLabel = typeof opt === "string" ? opt : (opt.label || opt.value);
                const isSelected = String(optVal) === String(value);
                return (
                  <div
                    key={optVal || i}
                    className={`status-dropdown-option ${isSelected ? "selected" : ""}`}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      setInputValue(optLabel);
                      setIsEditingText(false);
                      onChange(optVal);
                      setOpen(false);
                    }}
                  >
                    <span>{optLabel}</span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
      {helpText && <span className="pl-field-help">{helpText}</span>}
    </div>
  );
}

// -- Main Component --
export default function StateCreatePage({
  isOpen = true,
  onClose,
  close,
  onSuccess,
  isEditing,
  initialData,
  defaultCountry,
}) {
  const navigate = useNavigate();
  const location = useLocation();

  const [stateName, setStateName] = useState(initialData?.state_name || "");
  const [selectedCountryName, setSelectedCountryName] = useState("");
  const [countriesRaw, setCountriesRaw] = useState([]);
  const [saving, setSaving] = useState(false);
  const [countriesLoading, setCountriesLoading] = useState(true);
  const [error, setError] = useState("");

  const isRoutePage = location?.pathname === "/states/new" || location?.pathname?.startsWith("/states/new");
  const shellClass = isRoutePage ? "pl-form-shell" : "pl-form-shell as-modal";

  useEffect(() => {
    if (isOpen || isRoutePage) {
      setStateName(initialData?.state_name || "");
      setError("");
      fetchCountries();
    }
  }, [isOpen, initialData, isRoutePage]);

  // Sync initial data mapping once raw database items are resolved
  useEffect(() => {
    const effectiveDefaultCountry = defaultCountry || location.state?.defaultCountry || "";
    if (countriesRaw.length > 0) {
      if (initialData?.country_id) {
        const found = countriesRaw.find((c) => c.id === initialData.country_id);
        if (found) setSelectedCountryName(found.country_name || found.name || "");
      } else if (effectiveDefaultCountry) {
        setSelectedCountryName(effectiveDefaultCountry);
      } else {
        setSelectedCountryName("");
      }
    }
  }, [countriesRaw, initialData, defaultCountry, location.state?.defaultCountry]);

  const fetchCountries = async () => {
    setCountriesLoading(true);
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token") || "";
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const response = await fetch(`${API_BASE_URL}/countries`, { headers });
      if (response.ok) {
        const data = await response.json();
        const list = Array.isArray(data) ? data : (data.items || data.data || []);
        setCountriesRaw(list);
      }
    } catch (err) {
      console.error("Error fetching countries:", err);
    } finally {
      setCountriesLoading(false);
    }
  };

  const handleClose = () => {
    setStateName("");
    setSelectedCountryName("");
    setError("");
    const returnTarget = location.state?.returnUrl || location.state?.returnTo;
    if (onClose) {
      onClose();
    } else if (close) {
      close();
    } else if (returnTarget) {
      navigate(returnTarget, { replace: true });
    } else if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate("/states");
    }
  };

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    if (saving) return;

    if (!selectedCountryName || !selectedCountryName.trim()) {
      const msg = "Please select a Sovereign Country.";
      setError(msg);
      alert(msg);
      return;
    }

    const targetCountry = countriesRaw.find(
      (c) => (c.country_name || c.name) === selectedCountryName
    );

    if (!targetCountry) {
      const msg = "Please select a valid Sovereign Country from the list.";
      setError(msg);
      alert(msg);
      return;
    }

    if (!stateName || !stateName.trim()) {
      const msg = "Please enter the Jurisdiction Name.";
      setError(msg);
      alert(msg);
      return;
    }

    const cleanedName = stateName.trim();
    const token = localStorage.getItem("access_token") || localStorage.getItem("token") || "";
    const headers = token ? { Authorization: `Bearer ${token}` } : {};

    // Frontend validation: Check duplicate for selected country (case-insensitive & whitespace trimmed)
    try {
      const countryQuery = targetCountry.country_name || targetCountry.name || selectedCountryName;
      const checkRes = await fetch(`${API_BASE_URL}/states?country=${encodeURIComponent(countryQuery)}`, { headers });
      if (checkRes.ok) {
        const existingStates = await checkRes.json();
        const normalizedNew = cleanedName.toLowerCase();
        const isDuplicate = Array.isArray(existingStates) && existingStates.some((s) => {
          const sName = (s.state_name || "").trim().toLowerCase();
          const isSameId = isEditing && initialData?.id && String(s.id) === String(initialData.id);
          return sName === normalizedNew && !isSameId;
        });

        if (isDuplicate) {
          const msg = "This state already exists for the selected country.";
          setError(msg);
          alert(msg);
          return;
        }
      }
    } catch (e) {
      console.warn("Could not check duplicate states on frontend:", e);
    }

    setSaving(true);
    setError("");

    try {
      const url = isEditing ? `${API_BASE_URL}/states/${initialData.id}` : `${API_BASE_URL}/states`;
      const method = isEditing ? "PUT" : "POST";

      const response = await fetch(url, {
        method: method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          state_name: cleanedName,
          country_id: parseInt(targetCountry.id, 10),
        }),
      });

      if (response.ok) {
        const saved = await response.json();
        const createdName = saved.state_name || stateName;
        const returnTarget = location.state?.returnUrl || location.state?.returnTo;
        if (onSuccess) {
          onSuccess(createdName);
          handleClose();
        } else if (returnTarget) {
          sessionStorage.setItem("newlyCreatedState", createdName);
          navigate(returnTarget, { state: { ...location.state, newState: createdName }, replace: true });
        } else {
          navigate("/states");
          handleClose();
        }
      } else {
        const errData = await response.json();
        const msg = errData.detail
          ? (typeof errData.detail === "string" ? errData.detail : JSON.stringify(errData.detail))
          : "Failed to save state.";
        throw new Error(msg);
      }
    } catch (err) {
      const errorMsg = err.message || "Failed to save state.";
      setError(errorMsg);
      alert(errorMsg);
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen && !isRoutePage) return null;

  return (
    <>
      <style>{css}</style>
      <div className={shellClass}>
        {/* Header (Matching BOM Create Page Standards) */}
        <div className="clp-header pl-header">
          <div className="clp-header-left pl-header-left">
            <div className="clp-title-row pl-title-row">
              <button
                type="button"
                className="uiverse-back-btn"
                onClick={handleClose}
                title="Go Back"
              >
                <div className="green-box">
                  <svg className="back-arrow-icon" viewBox="0 0 1024 1024">
                    <path d="M872 474H286.9l255.1-255c16.6-16.6 16.6-43.7 0-60.3-16.6-16.6-43.7-16.6-60.3 0L123.3 481.1c-8.3 8.3-12.5 19.2-12.5 30.1s4.2 21.8 12.5 30.1l358.4 358.4c16.6 16.6 43.7 16.6 60.3 0 16.6-16.6 16.6-43.7 0-60.3L286.9 550H872c23.2 0 42-18.8 42-42s-18.8-34-42-34z" />
                  </svg>
                </div>
                <span className="btn-label">Go Back</span>
              </button>

              <h1 className="clp-title pl-title">
                {isEditing ? (initialData?.state_name || "Edit State") : "New State"}
              </h1>

              <div className="clp-status-pill pl-status-pill">
                <div
                  className="clp-status-dot pl-status-dot"
                  style={{
                    background: isEditing ? "#10b981" : "#f59e0b",
                  }}
                />
                {isEditing ? "Saved" : "Not Saved"}
              </div>
            </div>
          </div>

          <div className="clp-header-actions pl-header-actions">
            <button
              type="button"
              className="primary-btn-3d clp-save-btn-compact"
              onClick={handleSave}
              disabled={saving}
              title={isEditing ? "Update State" : "Save State"}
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
                    {saving ? (isEditing ? "Updating..." : "Saving...") : (isEditing ? "Update" : "Save")}
                  </span>
                </div>
              </div>
            </button>
          </div>
        </div>

        {/* Form Body */}
        <div className="pl-body">
          {/* Form Container */}
          <div className="pl-form-container">
            <div className="clp-section-header">
              <span className="clp-section-number-badge">01</span>
              <h3 className="clp-section-title">Administrative Details</h3>
            </div>
            <div className="clp-section-body">
              <div className="pl-grid-2">
                {/* Left Column: Sovereign Country */}
                <div className="pl-col">
                  <StatusStyleDropdown
                    label="Sovereign Country"
                    required={true}
                    value={selectedCountryName}
                    placeholder="Select or search country..."
                    options={countriesRaw
                      .map((c) => ({
                        value: c.country_name || c.name,
                        label: c.country_name || c.name,
                      }))
                      .filter((c) => Boolean(c.value))}
                    onChange={(val) => {
                      setSelectedCountryName(val);
                      if (error) setError("");
                    }}
                    loading={countriesLoading}
                    helpText="Select the sovereign parent country for this jurisdiction"
                  />
                </div>

                {/* Right Column: Jurisdiction Name */}
                <div className="pl-col">
                  <div className="pl-field-group">
                    <label className="pl-field-label">
                      Jurisdiction Name <span className="req">*</span>
                    </label>
                    <input
                      type="text"
                      className="pl-input"
                      value={stateName}
                      onChange={(e) => {
                        setStateName(e.target.value);
                        if (error) setError("");
                      }}
                      placeholder="e.g., California, Karnataka, Bavaria"
                    />
                    <span className="pl-field-help">
                      State, province, or regional division name
                    </span>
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


